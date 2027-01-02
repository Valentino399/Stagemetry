/* ==========================================================
   STAGEMETRY v6.2.39 — Diagnostic Overlay (?perf=1)
   Activates ONLY when location.search contains perf=1.
   Zero DOM creation and zero frame-loop overhead otherwise.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var active = false;
  try {
    var sp = new URLSearchParams(window.location.search || "");
    active = sp.get("perf") === "1";
  } catch (eSp) {
    active = /[?&]perf=1(?:&|$)/.test(String(window.location.search || ""));
  }

  var panelEl = null;
  var dom = {};
  var peakMs = 0;
  var peakResetTimer = 0;
  var uiAccumMs = 0;
  var frameCount = 0;
  var frameSumMs = 0;
  var lastRawMs = 0;
  var lastFps = 0;
  var lastAvgMs = 0;
  var lastCalls = 0;
  var lastTris = 0;
  var lastProgs = 0;
  var lastGeos = 0;
  var lastTexs = 0;
  var lastLights = 0;
  var lastShadowLights = 0;
  var lastQual = "";
  var lastWeather = "";
  var lastFar = 0;
  var lastStage = "";
  var lastGpuTier = "-";
  var lastPr = 1.0;
  var frameStartNow = 0;

  var PEAK_AUTO_RESET_MS = 4000;
  var UI_REFRESH_MS = 165; // ~6 Hz
  var SPIKE_MS = 28;

  function countSceneLights(scene) {
    var dyn = 0, sh = 0;
    if (!scene || !scene.traverse) return;
    scene.traverse(function (o) {
      if (!o || !o.isLight || !o.visible) return;
      if (o.isPointLight || o.isSpotLight) {
        dyn++;
        if (o.castShadow) sh++;
      } else if (o.isDirectionalLight && o.castShadow) {
        sh++;
      }
    });
    lastLights = dyn;
    lastShadowLights = sh;
  }

  function ensurePanel() {
    if (!active || panelEl || !document.body) return;
    var el = document.createElement("div");
    el.id = "cmr-perf-overlay";
    el.style.cssText = [
      "position:fixed",
      "top:10px",
      "right:10px",
      "z-index:99999",
      "pointer-events:auto",
      "font:600 11px/1.38 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
      "background:rgba(8,10,14,0.88)",
      "border:1px solid rgba(255,255,255,0.20)",
      "border-left:3px solid #38bdf8",
      "border-radius:4px",
      "padding:7px 10px",
      "color:#e2e8f0",
      "min-width:214px",
      "box-shadow:0 6px 20px rgba(0,0,0,0.45)",
      "user-select:none"
    ].join(";");

    el.innerHTML = [
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:3px">',
      '  <span style="color:#38bdf8;letter-spacing:0.06em">PERF ?perf=1</span>',
      '  <button type="button" id="cmr-perf-reset" style="font:700 10px/1 monospace;background:rgba(255,255,255,0.12);color:#f8fafc;border:1px solid rgba(255,255,255,0.25);border-radius:2px;padding:2px 5px;cursor:pointer">RESET [F9]</button>',
      '</div>',
      '<div>FPS: <strong id="cmr-pf-fps">0</strong> &nbsp; AVG: <strong id="cmr-pf-avg">0.0</strong>ms</div>',
      '<div>MAX: <strong id="cmr-pf-max">0.0</strong>ms <span id="cmr-pf-spike" style="color:#f87171;font-weight:700"></span></div>',
      '<div style="margin-top:3px;border-top:1px solid rgba(255,255,255,0.10);padding-top:3px">CALLS: <strong id="cmr-pf-calls">0</strong> &nbsp; TRIS: <strong id="cmr-pf-tris">0</strong></div>',
      '<div>PROG: <strong id="cmr-pf-progs">0</strong> &nbsp; GEO: <strong id="cmr-pf-geos">0</strong> &nbsp; TEX: <strong id="cmr-pf-texs">0</strong></div>',
      '<div>LGT: <strong id="cmr-pf-lgt">0</strong> (SH:<strong id="cmr-pf-sh">0</strong>) &nbsp; FAR: <strong id="cmr-pf-far">0</strong>m</div>',
      '<div style="color:#94a3b8;font-size:10px;margin-top:2px" id="cmr-pf-meta">-</div>'
    ].join("");

    document.body.appendChild(el);
    panelEl = el;
    dom.fps = document.getElementById("cmr-pf-fps");
    dom.avg = document.getElementById("cmr-pf-avg");
    dom.max = document.getElementById("cmr-pf-max");
    dom.spike = document.getElementById("cmr-pf-spike");
    dom.calls = document.getElementById("cmr-pf-calls");
    dom.tris = document.getElementById("cmr-pf-tris");
    dom.progs = document.getElementById("cmr-pf-progs");
    dom.geos = document.getElementById("cmr-pf-geos");
    dom.texs = document.getElementById("cmr-pf-texs");
    dom.lgt = document.getElementById("cmr-pf-lgt");
    dom.sh = document.getElementById("cmr-pf-sh");
    dom.far = document.getElementById("cmr-pf-far");
    dom.meta = document.getElementById("cmr-pf-meta");

    var btn = document.getElementById("cmr-perf-reset");
    if (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        resetPeak();
      });
    }
  }

  function resetPeak() {
    peakMs = 0;
    peakResetTimer = 0;
    if (dom.max) {
      dom.max.textContent = "0.0";
      dom.max.style.color = "#e2e8f0";
    }
    if (dom.spike) dom.spike.textContent = "";
  }

  function beginFrame(renderer) {
    if (!active) return;
    if (renderer && renderer.info) {
      renderer.info.autoReset = false;
      renderer.info.reset();
    }
    frameStartNow = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  }

  function recordFrame(rawDtMs, renderer, scene, camera) {
    if (!active) return;
    ensurePanel();
    var workMs = frameStartNow > 0
      ? (((typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now()) - frameStartNow)
      : rawDtMs;
    var sampleMs = (typeof rawDtMs === "number" && isFinite(rawDtMs) && rawDtMs > 0 && rawDtMs < 2000) ? rawDtMs : workMs;
    lastRawMs = sampleMs;
    if (sampleMs > peakMs) peakMs = sampleMs;

    frameCount++;
    frameSumMs += sampleMs;
    peakResetTimer += sampleMs;
    uiAccumMs += sampleMs;

    if (renderer && renderer.info) {
      lastCalls = renderer.info.render.calls || 0;
      lastTris = renderer.info.render.triangles || 0;
      lastProgs = renderer.info.programs ? renderer.info.programs.length : 0;
      lastGeos = renderer.info.memory.geometries || 0;
      lastTexs = renderer.info.memory.textures || 0;
    }

    if (uiAccumMs >= UI_REFRESH_MS) {
      lastAvgMs = frameCount > 0 ? (frameSumMs / frameCount) : sampleMs;
      lastFps = lastAvgMs > 0.01 ? Math.round(1000 / lastAvgMs) : 0;
      frameCount = 0;
      frameSumMs = 0;
      uiAccumMs = 0;

      countSceneLights(scene);
      lastQual = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "-";
      lastWeather = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId) ? window.CMR.WeatherSystem.getCurrentId() : "-";
      lastFar = (camera && camera.far) ? Math.round(camera.far) : 0;
      var stDef = (window.CMR.StageManager && window.CMR.StageManager.getCurrentStageDef) ? window.CMR.StageManager.getCurrentStageDef() : null;
      lastStage = stDef && stDef.id ? stDef.id : "-";
      lastGpuTier = (window.CMR.Perf && window.CMR.Perf.getGpuTier) ? window.CMR.Perf.getGpuTier() : "-";
      lastPr = (renderer && renderer.getPixelRatio) ? renderer.getPixelRatio() : 1.0;

      if (panelEl) {
        dom.fps.textContent = String(lastFps);
        dom.avg.textContent = lastAvgMs.toFixed(1);
        dom.max.textContent = peakMs.toFixed(1);
        var isSpike = peakMs > SPIKE_MS;
        dom.max.style.color = isSpike ? "#f87171" : "#86efac";
        dom.spike.textContent = isSpike ? "SPIKE" : "";
        dom.calls.textContent = String(lastCalls);
        dom.tris.textContent = lastTris >= 1000 ? ((lastTris / 1000).toFixed(1) + "k") : String(lastTris);
        dom.progs.textContent = String(lastProgs);
        dom.geos.textContent = String(lastGeos);
        dom.texs.textContent = String(lastTexs);
        dom.lgt.textContent = String(lastLights);
        dom.sh.textContent = String(lastShadowLights);
        dom.far.textContent = String(lastFar);
        dom.meta.textContent = lastQual + " (" + lastGpuTier + " " + lastPr.toFixed(2) + "x) | " + lastStage + " | " + lastWeather;
      }
    }

    if (peakResetTimer >= PEAK_AUTO_RESET_MS) {
      peakResetTimer = 0;
      peakMs = 0;
    }
  }

  function getSnapshot() {
    return {
      active: active,
      fps: lastFps,
      avgMs: lastAvgMs,
      lastMs: lastRawMs,
      peakMs: peakMs,
      calls: lastCalls,
      triangles: lastTris,
      programs: lastProgs,
      geometries: lastGeos,
      textures: lastTexs,
      dynamicLights: lastLights,
      shadowLights: lastShadowLights,
      quality: lastQual,
      gpuTier: lastGpuTier,
      pixelRatio: lastPr,
      weather: lastWeather,
      stageId: lastStage,
      far: lastFar
    };
  }

  if (active) {
    window.addEventListener("keydown", function (e) {
      if (e.code === "F9" && !e.repeat) {
        e.preventDefault();
        resetPeak();
      }
    });
    if (document.body) ensurePanel();
    else window.addEventListener("DOMContentLoaded", ensurePanel);
  }

  window.CMR.PerfOverlay = {
    isActive: function () { return active; },
    beginFrame: beginFrame,
    recordFrame: recordFrame,
    resetPeak: resetPeak,
    getSnapshot: getSnapshot
  };
})();
