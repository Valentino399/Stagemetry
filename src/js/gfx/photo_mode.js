/* ==========================================================
   CMR 04 PRO v2 — Modo Foto Profesional [Tecla F8]
   - Congela física, reloj, partículas, helicóptero TV y fotógrafos
     manteniendo la escena renderizada en vivo a FPS completos.
   - 2 modos de cámara:
     1) ÓRBITA (Auto o Helicóptero TV): arrastrar mouse para orbitar
        360°, rueda para zoom, WASD/QE para desplazar encuadre.
     2) VUELO LIBRE: WASD + Q/E (Shift rápido) + arrastrar mouse.
   - Controles en pantalla: FOV/Zoom, Inclinación (Roll), Contraste,
     Saturación, Brillo, 6 filtros de color, Ocultar HUD [H] y
     descarga directa de captura PNG limpia [Espacio].
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var isOpen = false;
  var hudHidden = false;
  var panelEl = null;
  var hintEl = null;
  var photoCam = null;

  var camMode = "orbit"; // "orbit" | "free"
  var orbitTargetType = "car"; // "car" | "heli"
  var orbitTarget = new THREE.Vector3();
  var orbitYaw = 0.65;
  var orbitPitch = 0.22;
  var orbitDist = 7.2;

  var freePos = new THREE.Vector3();
  var freeYaw = 0;
  var freePitch = 0;

  var settings = {
    fov: 52,
    rollDeg: 0,
    filter: "none",
    contrast: 105,
    saturate: 108,
    brightness: 100
  };

  var FILTER_PRESETS = {
    none:     { label: "NORMAL",        css: "" },
    cine:     { label: "CINE RALLY",    css: "contrast(118%) saturate(116%) sepia(10%)" },
    retro04:  { label: "CMR 2004",      css: "contrast(114%) saturate(92%) sepia(24%) brightness(102%)" },
    highcon:  { label: "ALTO CONTR.",   css: "contrast(138%) saturate(122%)" },
    bw:       { label: "B&W CLÁSICO",   css: "grayscale(100%) contrast(128%)" },
    nordic:   { label: "FRÍO NÓRDICO",  css: "contrast(112%) saturate(96%) hue-rotate(12deg) brightness(104%)" }
  };

  var keysDown = {};
  var dragging = false;
  var dragButton = 0;
  var lastMouseX = 0;
  var lastMouseY = 0;
  var savedHudDisplay = "";
  var _euler = new THREE.Euler(0, 0, 0, "YXZ");
  var _fwd = new THREE.Vector3();
  var _right = new THREE.Vector3();

  function injectStyles() {
    if (document.getElementById("cmr-photo-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-photo-styles";
    s.textContent = [
      /* STAGEMETRY v4.6 — Photo Studio Inspector (Estética Editorial Negro Mate + Carmesí) */
      "#cmr-photo-panel { position: fixed; right: 22px; top: 20px; width: 336px; max-height: calc(100vh - 40px); overflow-y: auto; background: rgba(12,14,18,0.95); border: 1px solid rgba(255,255,255,0.15); border-top: 4px solid #c81e1e; border-radius: 0; padding: 0; z-index: 700; pointer-events: auto; font-family: var(--font-mono); color: #f4f2ec; box-shadow: 0 24px 60px rgba(0,0,0,0.75); user-select: none; }",
      ".pm-head { display: flex; justify-content: space-between; align-items: center; padding: 13px 16px; background: #16181c; border-bottom: 1px solid rgba(255,255,255,0.10); }",
      ".pm-kicker { font-size: 9px; font-weight: 800; letter-spacing: 1.8px; color: #c81e1e; margin-bottom: 2px; }",
      ".pm-head h3 { font-size: 14px; font-weight: 900; letter-spacing: 1.2px; color: #f6f4ee; margin: 0; }",
      ".pm-close-btn { cursor: pointer; background: rgba(255,255,255,0.08); color: #f4f2ec; border: 1px solid rgba(255,255,255,0.20); padding: 5px 10px; font-family: var(--font-mono); font-size: 10px; font-weight: 800; letter-spacing: 1px; }",
      ".pm-close-btn:hover { background: #c81e1e; border-color: #c81e1e; color: #fff; }",
      ".pm-body { padding: 14px 16px 16px; }",
      ".pm-help { font-size: 10px; color: #9ea5b2; line-height: 1.5; margin-bottom: 12px; padding: 7px 10px; background: rgba(255,255,255,0.04); border-left: 2px solid #c81e1e; }",
      ".pm-help b { color: #f4f2ec; }",
      ".pm-sec-lbl { font-size: 9px; font-weight: 800; letter-spacing: 1.6px; color: #8c94a3; margin: 10px 0 6px; text-transform: uppercase; }",
      ".pm-tabs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; border: 1px solid rgba(255,255,255,0.16); margin-bottom: 12px; }",
      ".pm-tab { cursor: pointer; padding: 8px 4px; background: rgba(255,255,255,0.04); border: none; border-right: 1px solid rgba(255,255,255,0.14); color: #b5bcc8; font-family: var(--font-mono); font-size: 9px; font-weight: 800; letter-spacing: 0.8px; transition: all 0.12s; }",
      ".pm-tab:last-child { border-right: none; }",
      ".pm-tab:hover { background: rgba(255,255,255,0.12); color: #fff; }",
      ".pm-tab.active { background: #c81e1e; color: #fff; }",
      ".pm-row { display: flex; align-items: center; gap: 10px; margin-bottom: 9px; font-size: 10px; }",
      ".pm-row label { width: 84px; color: #b5bcc8; font-weight: 700; letter-spacing: 0.5px; }",
      ".pm-row input[type=range] { -webkit-appearance: none; appearance: none; flex: 1; height: 6px; background: linear-gradient(90deg, #c81e1e 0%, #c81e1e var(--val, 50%), rgba(255,255,255,0.16) var(--val, 50%), rgba(255,255,255,0.16) 100%); outline: none; cursor: pointer; }",
      ".pm-row input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 12px; height: 16px; background: #f6f4ee; border: 1px solid #16181c; cursor: pointer; }",
      ".pm-row input[type=range]::-moz-range-thumb { width: 12px; height: 16px; background: #f6f4ee; border: 1px solid #16181c; border-radius: 0; cursor: pointer; }",
      ".pm-row span { width: 44px; text-align: right; color: #f6f4ee; font-weight: 900; }",
      ".pm-filters { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px; margin-bottom: 12px; }",
      ".pm-weather-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-bottom: 6px; }",
      ".pm-light-btn { cursor: pointer; width: 100%; padding: 7px 6px; margin-bottom: 12px; font-family: var(--font-mono); font-size: 9px; font-weight: 800; letter-spacing: 0.8px; background: rgba(255,255,255,0.06); color: #cfd5e0; border: 1px solid rgba(255,255,255,0.16); transition: all 0.12s; }",
      ".pm-light-btn.on { background: rgba(250,204,21,0.18); border-color: #facc15; color: #fef08a; }",
      ".pm-light-btn:hover { background: rgba(255,255,255,0.14); color: #fff; }",
      ".pm-fbtn { cursor: pointer; padding: 7px 4px; font-family: var(--font-mono); font-size: 9px; font-weight: 800; letter-spacing: 0.5px; background: rgba(255,255,255,0.05); color: #cfd5e0; border: 1px solid rgba(255,255,255,0.14); transition: all 0.12s; }",
      ".pm-fbtn:hover { background: rgba(255,255,255,0.14); color: #fff; }",
      ".pm-fbtn.active { background: #f6f4ee; border-color: #f6f4ee; color: #16181c; }",
      ".pm-actions { display: grid; grid-template-columns: 1.5fr 1fr 0.8fr; gap: 6px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.12); }",
      ".pm-act-btn { cursor: pointer; padding: 10px 8px; background: rgba(255,255,255,0.08); color: #f4f2ec; border: 1px solid rgba(255,255,255,0.18); font-family: var(--font-mono); font-size: 10px; font-weight: 800; letter-spacing: 0.8px; text-transform: uppercase; transition: all 0.12s; }",
      ".pm-act-btn:hover { background: rgba(255,255,255,0.18); }",
      ".pm-act-btn.primary { background: #c81e1e; border-color: #c81e1e; color: #ffffff; }",
      ".pm-act-btn.primary:hover { background: #9f1515; }",
      "#cmr-photo-hud-hint { position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); background: rgba(12,14,18,0.86); color: #f4f2ec; border: 1px solid rgba(255,255,255,0.16); border-left: 3px solid #c81e1e; padding: 6px 16px; font-family: var(--font-mono); font-size: 10px; font-weight: 800; letter-spacing: 1px; z-index: 710; pointer-events: none; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  var NIGHT_FILTER_PRESETS = {
    none:     "",
    cine:     "contrast(111%) saturate(110%) sepia(8%) brightness(102%)",
    retro04:  "contrast(109%) saturate(92%) sepia(18%) brightness(103%)",
    highcon:  "contrast(120%) saturate(112%) brightness(103%)",
    bw:       "grayscale(100%) contrast(116%) brightness(104%)",
    nordic:   "contrast(108%) saturate(96%) hue-rotate(10deg) brightness(104%)"
  };

  function buildFilterString() {
    var wPm = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isNightPm = !!(wPm && wPm.time === "night");
    var base = isNightPm
      ? (NIGHT_FILTER_PRESETS[settings.filter] !== undefined ? NIGHT_FILTER_PRESETS[settings.filter] : "")
      : ((FILTER_PRESETS[settings.filter] && FILTER_PRESETS[settings.filter].css) || "");
    var effCon = isNightPm ? Math.min(138, settings.contrast) : settings.contrast;
    var extra = "contrast(" + effCon + "%) saturate(" + settings.saturate + "%) brightness(" + settings.brightness + "%)";
    return (base ? (base + " ") : "") + extra;
  }

  function applyCanvasFilter() {
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.renderer || !ctx.renderer.domElement) return;
    ctx.renderer.domElement.style.filter = isOpen ? buildFilterString() : "";
  }

  function focusTarget(type) {
    orbitTargetType = type;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.physics) return;
    if (type === "heli" && window.CMR.TVHelicopter && window.CMR.TVHelicopter.getPosition) {
      orbitTarget.copy(window.CMR.TVHelicopter.getPosition());
      orbitDist = 14.0;
      orbitPitch = 0.14;
    } else {
      orbitTarget.copy(ctx.physics.pos);
      orbitTarget.y += 0.65;
      orbitDist = 6.8;
      orbitPitch = 0.22;
    }
    syncCameraFromOrbit();
  }

  function syncCameraFromOrbit() {
    if (!photoCam) return;
    var cp = Math.cos(orbitPitch), sp = Math.sin(orbitPitch);
    photoCam.position.set(
      orbitTarget.x + Math.sin(orbitYaw) * cp * orbitDist,
      orbitTarget.y + sp * orbitDist,
      orbitTarget.z + Math.cos(orbitYaw) * cp * orbitDist
    );
    photoCam.lookAt(orbitTarget);
    if (Math.abs(settings.rollDeg) > 0.05) {
      photoCam.rotateZ(THREE.MathUtils.degToRad(settings.rollDeg));
    }
    freePos.copy(photoCam.position);
    _euler.setFromQuaternion(photoCam.quaternion, "YXZ");
    freeYaw = _euler.y;
    freePitch = _euler.x;
  }

  function syncCameraFromFree() {
    if (!photoCam) return;
    photoCam.position.copy(freePos);
    _euler.set(freePitch, freeYaw, THREE.MathUtils.degToRad(settings.rollDeg), "YXZ");
    photoCam.quaternion.setFromEuler(_euler);
  }

  function setHudVisibility(hidden) {
    hudHidden = !!hidden;
    var hudRoot = document.getElementById("hud-root");
    if (hudRoot) hudRoot.style.display = isOpen ? "none" : (savedHudDisplay || "");
    if (panelEl) panelEl.classList.toggle("hidden", !isOpen || hudHidden);
    if (hintEl) hintEl.classList.toggle("hidden", !isOpen || !hudHidden);
  }

  function captureScreenshot() {
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.renderer || !ctx.scene || !photoCam) return;

    // Renderizar 1 frame fresco justo antes de copiar al canvas 2D con el filtro aplicado!
    ctx.renderer.render(ctx.scene, photoCam);
    var src = ctx.renderer.domElement;
    var out = document.createElement("canvas");
    out.width = src.width;
    out.height = src.height;
    var octx = out.getContext("2d");
    octx.filter = buildFilterString();
    octx.drawImage(src, 0, 0);

    try {
      var a = document.createElement("a");
      var ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      a.download = "stagemetry_photo_" + ts + ".png";
      a.href = out.toDataURL("image/png");
      a.click();
      if (ctx.showToast) ctx.showToast("CAPTURA GUARDADA: " + a.download);
    } catch (e) {
      if (ctx.showToast) ctx.showToast("CAPTURA LISTA (USÁ IMPR PANT SI EL NAVEGADOR BLOQUEA DESCARGA)");
    }
  }

  var WEATHER_OPTS = [
    { id: "day", label: "DÍA" },
    { id: "sunset", label: "TARDE" },
    { id: "night", label: "NOCHE" },
    { id: "rain", label: "LLUVIA" }
  ];

  function refreshSceneLighting(ctx) {
    if (!ctx) return;
    if (ctx.sunLight && ctx.physics && window.CMR.SkyDome && window.CMR.SkyDome.getSunDirection) {
      var sDir = window.CMR.SkyDome.getSunDirection();
      if (sDir && sDir.lengthSq() > 0.01) {
        var sy = Math.max(0.28, sDir.y);
        var hSc = Math.sqrt(Math.max(0.05, 1.0 - sy * sy)) / Math.max(0.001, Math.hypot(sDir.x, sDir.z));
        ctx.sunLight.position.set(ctx.physics.pos.x + sDir.x * hSc * 128, ctx.physics.pos.y + sy * 128, ctx.physics.pos.z + sDir.z * hSc * 128);
      }
    }
    if (window.CMR.CircuitDetailsHD) {
      if (window.CMR.CircuitDetailsHD.update && ctx.physics) window.CMR.CircuitDetailsHD.update(0.016, ctx.physics);
      if (window.CMR.CircuitDetailsHD.syncLightsForCamera && photoCam) window.CMR.CircuitDetailsHD.syncLightsForCamera(photoCam);
    }
    if (ctx.carVisual && ctx.carVisual.setLightPod && ctx.carVisual.isLightPodOn) {
      ctx.carVisual.setLightPod(ctx.carVisual.isLightPodOn());
    }
    if (ctx.renderer && ctx.renderer.shadowMap) ctx.renderer.shadowMap.needsUpdate = true;
    applyCanvasFilter();
  }

  function renderPanel() {
    if (!panelEl) return;
    var curW = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId) ? window.CMR.WeatherSystem.getCurrentId() : "day";
    var SDp = window.CMR.StageData;
    var pwPm = (SDp && SDp.parseWeather) ? SDp.parseWeather(curW) : { time: "day", cond: "clear" };
    var tOrdPm = (SDp && SDp.TIME_ORDER) || ["day", "sunset", "night"];
    var cOrdPm = (SDp && SDp.COND_ORDER) || ["clear", "overcast", "fog", "rain", "storm", "snowy", "snow"];
    var tLblPm = (SDp && SDp.TIME_LABELS) || { day: "DÍA", sunset: "ATARDECER", night: "NOCHE" };
    var cLblPm = (SDp && SDp.COND_LABELS) || { clear: "DESPEJADO", overcast: "NUBLADO", fog: "NEBLINA", rain: "LLUVIA", storm: "TORMENTA", snowy: "NEVADO", snow: "NEVANDO" };
    var wBtns = '<div style="grid-column:1/-1;display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-bottom:4px;">';
    for (var ti = 0; ti < tOrdPm.length; ti++) {
      var tk = tOrdPm[ti];
      wBtns += '<button class="pm-fbtn' + (pwPm.time === tk ? ' active' : '') + '" data-pm-time="' + tk + '">' + tLblPm[tk] + '</button>';
    }
    wBtns += '</div>';
    for (var ci = 0; ci < cOrdPm.length; ci++) {
      var ck = cOrdPm[ci];
      wBtns += '<button class="pm-fbtn' + (pwPm.cond === ck ? ' active' : '') + '" data-pm-cond="' + ck + '">' + cLblPm[ck] + '</button>';
    }
    var ctxNow = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var lightsOn = !!(ctxNow && ctxNow.carVisual && ctxNow.carVisual.isLightPodOn && ctxNow.carVisual.isLightPodOn());
    var fBtns = "";
    for (var k in FILTER_PRESETS) {
      fBtns += '<button class="pm-fbtn' + (settings.filter === k ? ' active' : '') + '" data-pm-filter="' + k + '">' + FILTER_PRESETS[k].label + '</button>';
    }

    function pctOf(val, mn, mx) { return Math.max(0, Math.min(100, ((val - mn) / (mx - mn)) * 100)).toFixed(1) + "%"; }

    panelEl.innerHTML = [
      '<div class="pm-head">',
      '  <div><div class="pm-kicker">STAGEMETRY // CAMERA</div><h3>MODO FOTO STUDIO</h3></div>',
      '  <button class="pm-close-btn" id="pm-close">SALIR [ESC]</button>',
      '</div>',
      '<div class="pm-body">',
      '  <div class="pm-help"><b>Mouse:</b> Girar / Zoom &bull; <b>WASD/Q/E:</b> Mover &bull; <b>L:</b> Faros &bull; <b>H:</b> Panel &bull; <b>Espacio:</b> Capturar</div>',
      '  <div class="pm-tabs">',
      '    <button class="pm-tab' + (camMode === "orbit" && orbitTargetType === "car" ? ' active' : '') + '" id="pm-m-car">ÓRBITA AUTO</button>',
      '    <button class="pm-tab' + (camMode === "orbit" && orbitTargetType === "heli" ? ' active' : '') + '" id="pm-m-heli">HELICÓPTERO</button>',
      '    <button class="pm-tab' + (camMode === "free" ? ' active' : '') + '" id="pm-m-free">VUELO LIBRE</button>',
      '  </div>',
      '  <div class="pm-sec-lbl">ÓPTICA &amp; EXPOSICIÓN</div>',
      '  <div class="pm-row"><label>FOV / ZOOM</label><input id="pm-fov" type="range" min="18" max="105" step="1" value="' + settings.fov + '" style="--val:' + pctOf(settings.fov, 18, 105) + ';"><span id="pm-vfov">' + settings.fov + '°</span></div>',
      '  <div class="pm-row"><label>INCLINACIÓN</label><input id="pm-roll" type="range" min="-35" max="35" step="0.5" value="' + settings.rollDeg + '" style="--val:' + pctOf(settings.rollDeg, -35, 35) + ';"><span id="pm-vroll">' + settings.rollDeg.toFixed(1) + '°</span></div>',
      '  <div class="pm-row"><label>CONTRASTE</label><input id="pm-con" type="range" min="70" max="160" step="1" value="' + settings.contrast + '" style="--val:' + pctOf(settings.contrast, 70, 160) + ';"><span id="pm-vcon">' + settings.contrast + '%</span></div>',
      '  <div class="pm-row"><label>SATURACIÓN</label><input id="pm-sat" type="range" min="0" max="170" step="1" value="' + settings.saturate + '" style="--val:' + pctOf(settings.saturate, 0, 170) + ';"><span id="pm-vsat">' + settings.saturate + '%</span></div>',
      '  <div class="pm-row"><label>BRILLO</label><input id="pm-bri" type="range" min="70" max="135" step="1" value="' + settings.brightness + '" style="--val:' + pctOf(settings.brightness, 70, 135) + ';"><span id="pm-vbri">' + settings.brightness + '%</span></div>',
      '  <div class="pm-sec-lbl">ENTORNO &amp; LUCES</div>',
      '  <div class="pm-weather-grid">' + wBtns + '</div>',
      '  <button class="pm-light-btn' + (lightsOn ? ' on' : '') + '" id="pm-lights">FAROS: ' + (lightsOn ? 'ENCENDIDOS' : 'APAGADOS') + ' [L]</button>',
      '  <div class="pm-sec-lbl">PERFIL DE COLOR</div>',
      '  <div class="pm-filters">' + fBtns + '</div>',
      '  <div class="pm-actions">',
      '    <button class="pm-act-btn primary" id="pm-snap">CAPTURAR PNG</button>',
      '    <button class="pm-act-btn" id="pm-hide">HUD [H]</button>',
      '    <button class="pm-act-btn" id="pm-reset">RESET</button>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.getElementById("pm-close").addEventListener("click", close);
    document.getElementById("pm-m-car").addEventListener("click", function () { camMode = "orbit"; focusTarget("car"); renderPanel(); });
    document.getElementById("pm-m-heli").addEventListener("click", function () { camMode = "orbit"; focusTarget("heli"); renderPanel(); });
    document.getElementById("pm-m-free").addEventListener("click", function () { camMode = "free"; renderPanel(); });

    function bind(id, key, valId, suf, cb) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        settings[key] = parseFloat(this.value);
        var mn = parseFloat(this.min), mx = parseFloat(this.max);
        this.style.setProperty("--val", Math.max(0, Math.min(100, ((settings[key] - mn) / Math.max(1e-5, mx - mn)) * 100)).toFixed(1) + "%");
        var vEl = document.getElementById(valId);
        if (vEl) vEl.textContent = (key === "rollDeg" ? settings[key].toFixed(1) : Math.round(settings[key])) + suf;
        if (cb) cb();
      });
    }
    bind("pm-fov",  "fov",        "pm-vfov",  "°", function () { if (photoCam) { photoCam.fov = settings.fov; photoCam.updateProjectionMatrix(); } });
    bind("pm-roll", "rollDeg",    "pm-vroll", "°", function () { if (camMode === "orbit") syncCameraFromOrbit(); else syncCameraFromFree(); });
    bind("pm-con",  "contrast",   "pm-vcon",  "%", applyCanvasFilter);
    bind("pm-sat",  "saturate",   "pm-vsat",  "%", applyCanvasFilter);
    bind("pm-bri",  "brightness", "pm-vbri",  "%", applyCanvasFilter);

    function applyPmWeather(wid) {
      if (window.CMR.WeatherSystem && window.CMR.WeatherSystem.apply) window.CMR.WeatherSystem.apply(wid, false);
      var cW = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      refreshSceneLighting(cW);
      renderPanel();
    }
    var wb = panelEl.querySelectorAll("[data-pm-weather]");
    for (var wi2 = 0; wi2 < wb.length; wi2++) {
      wb[wi2].addEventListener("click", function () { applyPmWeather(this.getAttribute("data-pm-weather")); });
    }
    var tbPm = panelEl.querySelectorAll("[data-pm-time]");
    for (var ti2 = 0; ti2 < tbPm.length; ti2++) {
      tbPm[ti2].addEventListener("click", function () {
        var SD = window.CMR.StageData;
        var cur = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId) ? window.CMR.WeatherSystem.getCurrentId() : "day";
        var pw = (SD && SD.parseWeather) ? SD.parseWeather(cur) : { time: "day", cond: "clear" };
        applyPmWeather(SD && SD.composeWeather ? SD.composeWeather(this.getAttribute("data-pm-time"), pw.cond) : this.getAttribute("data-pm-time"));
      });
    }
    var cbPm = panelEl.querySelectorAll("[data-pm-cond]");
    for (var ci2 = 0; ci2 < cbPm.length; ci2++) {
      cbPm[ci2].addEventListener("click", function () {
        var SD = window.CMR.StageData;
        var cur = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId) ? window.CMR.WeatherSystem.getCurrentId() : "day";
        var pw = (SD && SD.parseWeather) ? SD.parseWeather(cur) : { time: "day", cond: "clear" };
        applyPmWeather(SD && SD.composeWeather ? SD.composeWeather(pw.time, this.getAttribute("data-pm-cond")) : this.getAttribute("data-pm-cond"));
      });
    }
    var lBtn = document.getElementById("pm-lights");
    if (lBtn) {
      lBtn.addEventListener("click", function () {
        if (window.CMR.GarageSetup && window.CMR.GarageSetup.toggleRallyLights) {
          window.CMR.GarageSetup.toggleRallyLights();
        } else {
          var cL = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
          if (cL && cL.carVisual && cL.carVisual.setLightPod && cL.carVisual.isLightPodOn) {
            cL.carVisual.setLightPod(!cL.carVisual.isLightPodOn());
          }
        }
        refreshSceneLighting(window.CMR.Engine ? window.CMR.Engine.getContext() : null);
        renderPanel();
      });
    }

    var fb = panelEl.querySelectorAll("[data-pm-filter]");
    for (var i = 0; i < fb.length; i++) {
      fb[i].addEventListener("click", function () {
        settings.filter = this.getAttribute("data-pm-filter");
        applyCanvasFilter();
        renderPanel();
      });
    }

    document.getElementById("pm-snap").addEventListener("click", captureScreenshot);
    document.getElementById("pm-hide").addEventListener("click", function () { setHudVisibility(true); });
    document.getElementById("pm-reset").addEventListener("click", function () {
      settings.fov = 52; settings.rollDeg = 0; settings.filter = "none";
      settings.contrast = 105; settings.saturate = 108; settings.brightness = 100;
      if (photoCam) { photoCam.fov = settings.fov; photoCam.updateProjectionMatrix(); }
      applyCanvasFilter();
      focusTarget(orbitTargetType);
      renderPanel();
    });
  }

  function open() {
    if (isOpen) return;
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.camera || !ctx.physics) return;

    injectStyles();
    isOpen = true;
    hudHidden = false;
    keysDown = {};

    if (!photoCam) {
      photoCam = new THREE.PerspectiveCamera(settings.fov, window.innerWidth / window.innerHeight, 0.12, 1600);
    }
    photoCam.aspect = window.innerWidth / window.innerHeight;
    photoCam.fov = settings.fov;
    photoCam.far = Math.max(1600, ctx.camera.far || 1600);
    photoCam.updateProjectionMatrix();

    // Iniciar orbitando suavemente desde el ángulo actual del auto
    camMode = "orbit";
    orbitTargetType = "car";
    orbitTarget.copy(ctx.physics.pos);
    orbitTarget.y += 0.65;
    var dx = ctx.camera.position.x - orbitTarget.x;
    var dy = ctx.camera.position.y - orbitTarget.y;
    var dz = ctx.camera.position.z - orbitTarget.z;
    orbitDist = Math.max(3.5, Math.min(28, Math.hypot(dx, dy, dz)));
    orbitYaw = Math.atan2(dx, dz);
    orbitPitch = Math.max(-0.25, Math.min(1.1, Math.asin(Math.max(-0.95, Math.min(0.95, dy / orbitDist)))));
    syncCameraFromOrbit();

    var hudRoot = document.getElementById("hud-root");
    if (hudRoot) {
      savedHudDisplay = hudRoot.style.display;
      hudRoot.style.display = "none";
    }

    if (!panelEl) {
      panelEl = document.createElement("div");
      panelEl.id = "cmr-photo-panel";
      document.body.appendChild(panelEl);
    }
    if (!hintEl) {
      hintEl = document.createElement("div");
      hintEl.id = "cmr-photo-hud-hint";
      hintEl.textContent = "MODO FOTO — HUD OCULTO • [H] Mostrar Panel • [Espacio] Capturar PNG • [F8 / ESC] Salir";
      document.body.appendChild(hintEl);
    }

    renderPanel();
    setHudVisibility(false);
    applyCanvasFilter();

    if (ctx.setPhotoMode) ctx.setPhotoMode(true, photoCam);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    hudHidden = false;
    dragging = false;
    keysDown = {};

    var hudRoot = document.getElementById("hud-root");
    if (hudRoot) hudRoot.style.display = savedHudDisplay || "";
    if (panelEl) panelEl.classList.add("hidden");
    if (hintEl) hintEl.classList.add("hidden");
    applyCanvasFilter();

    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.setPhotoMode) ctx.setPhotoMode(false, null);
  }

  function toggle() { if (isOpen) close(); else open(); }

  function update(dt) {
    if (!isOpen || !photoCam) return;
    var spd = (keysDown["ShiftLeft"] || keysDown["ShiftRight"]) ? 22.0 : 9.0;

    if (camMode === "orbit") {
      // WASD desplaza suavemente el foco de órbita; Q/E sube/baja
      photoCam.getWorldDirection(_fwd);
      _fwd.y = 0; if (_fwd.lengthSq() > 1e-4) _fwd.normalize();
      _right.set(-_fwd.z, 0, _fwd.x);
      var moved = false;
      if (keysDown["KeyW"] || keysDown["ArrowUp"])    { orbitTarget.addScaledVector(_fwd,  spd * 0.55 * dt); moved = true; }
      if (keysDown["KeyS"] || keysDown["ArrowDown"])  { orbitTarget.addScaledVector(_fwd, -spd * 0.55 * dt); moved = true; }
      if (keysDown["KeyD"] || keysDown["ArrowRight"]) { orbitTarget.addScaledVector(_right,  spd * 0.55 * dt); moved = true; }
      if (keysDown["KeyA"] || keysDown["ArrowLeft"])  { orbitTarget.addScaledVector(_right, -spd * 0.55 * dt); moved = true; }
      if (keysDown["KeyE"]) { orbitTarget.y += spd * 0.45 * dt; moved = true; }
      if (keysDown["KeyQ"]) { orbitTarget.y -= spd * 0.45 * dt; moved = true; }
      if (moved) syncCameraFromOrbit();
    } else {
      photoCam.getWorldDirection(_fwd);
      _right.crossVectors(_fwd, photoCam.up).normalize();
      if (keysDown["KeyW"] || keysDown["ArrowUp"])    freePos.addScaledVector(_fwd,  spd * dt);
      if (keysDown["KeyS"] || keysDown["ArrowDown"])  freePos.addScaledVector(_fwd, -spd * dt);
      if (keysDown["KeyD"] || keysDown["ArrowRight"]) freePos.addScaledVector(_right,  spd * dt);
      if (keysDown["KeyA"] || keysDown["ArrowLeft"])  freePos.addScaledVector(_right, -spd * dt);
      if (keysDown["KeyE"] || keysDown["Space"])      freePos.y += spd * 0.65 * dt;
      if (keysDown["KeyQ"] || keysDown["ControlLeft"])freePos.y -= spd * 0.65 * dt;
      syncCameraFromFree();
    }
  }

  // Controles de Teclado & Mouse para Modo Foto
  window.addEventListener("keydown", function (e) {
    if (e.code === "F8" && !e.repeat) {
      e.preventDefault();
      toggle();
      return;
    }
    if (!isOpen) return;
    /* Escape delegado al router centralizado de Stagemetry v4 (menus.js) para evitar doble disparo */
    if (e.code === "KeyH" && !e.repeat) {
      e.preventDefault();
      setHudVisibility(!hudHidden);
      return;
    }
    if (e.code === "KeyL" && !e.repeat) {
      setTimeout(function () {
        if (!isOpen) return;
        refreshSceneLighting(window.CMR.Engine ? window.CMR.Engine.getContext() : null);
        renderPanel();
      }, 0);
      return;
    }
    if (e.code === "Space" && camMode === "orbit" && !e.repeat) {
      e.preventDefault();
      captureScreenshot();
      return;
    }
    keysDown[e.code] = true;
  });

  window.addEventListener("keyup", function (e) {
    keysDown[e.code] = false;
  });

  window.addEventListener("mousedown", function (e) {
    if (!isOpen) return;
    if (panelEl && panelEl.contains(e.target)) return;
    dragging = true;
    dragButton = e.button;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
  });

  window.addEventListener("mouseup", function () { dragging = false; });

  window.addEventListener("mousemove", function (e) {
    if (!isOpen || !dragging) return;
    var dx = e.clientX - lastMouseX;
    var dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;

    if (camMode === "orbit") {
      if (dragButton === 2) {
        photoCam.getWorldDirection(_fwd);
        _right.crossVectors(_fwd, photoCam.up).normalize();
        orbitTarget.addScaledVector(_right, -dx * 0.015);
        orbitTarget.y += dy * 0.015;
      } else {
        orbitYaw   -= dx * 0.0065;
        orbitPitch = Math.max(-0.42, Math.min(1.38, orbitPitch + dy * 0.0055));
      }
      syncCameraFromOrbit();
    } else {
      freeYaw   -= dx * 0.0045;
      freePitch = Math.max(-1.45, Math.min(1.45, freePitch - dy * 0.0045));
      syncCameraFromFree();
    }
  });

  window.addEventListener("wheel", function (e) {
    if (!isOpen) return;
    if (panelEl && panelEl.contains(e.target)) return;
    if (camMode === "orbit") {
      orbitDist = Math.max(2.2, Math.min(55, orbitDist * (1 + Math.sign(e.deltaY) * 0.10)));
      syncCameraFromOrbit();
    } else {
      settings.fov = Math.max(18, Math.min(105, settings.fov + Math.sign(e.deltaY) * 3));
      if (photoCam) { photoCam.fov = settings.fov; photoCam.updateProjectionMatrix(); }
      var fv = document.getElementById("pm-fov"), fvl = document.getElementById("pm-vfov");
      if (fv) fv.value = settings.fov;
      if (fvl) fvl.textContent = Math.round(settings.fov) + "°";
    }
  }, { passive: true });

  window.addEventListener("contextmenu", function (e) { if (isOpen) e.preventDefault(); });
  window.addEventListener("resize", function () {
    if (photoCam) {
      photoCam.aspect = window.innerWidth / window.innerHeight;
      photoCam.updateProjectionMatrix();
    }
  });

  window.CMR.PhotoMode = {
    open: open,
    close: close,
    toggle: toggle,
    update: update,
    isOpen: function () { return isOpen; }
  };
})();
