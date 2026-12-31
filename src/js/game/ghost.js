/* ==========================================================
   CMR 04 PRO v2 — Parte 5: Sistema de Auto Fantasma (Ghost Replay)
   - Graba automáticamente cada pasada a 10 Hz (muestras compactas
     [t, x, y, z, pitch, heading, roll, progress]) y persiste tu
     mejor vuelta por tramo en localStorage.
   - Reconstruye en 3D un WRC holográfico translúcido con interpolación
     suave de posición y Quaternion en cada frame (60+ FPS).
   - Muestra el Delta de tiempo en vivo frente a tu récord (verde si
     vas más rápido, rojo si vas atrás) justo bajo el cronómetro.
   - Atajo: tecla O para activar / ocultar el Auto Fantasma.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var SAMPLE_INTERVAL = 0.10; // 10 muestras/seg -> ~800 muestras por tramo (~28 KB)
  var MAX_FRAMES = 2400;

  var ctxRef = null;
  var enabled = true;
  var activeStageId = null;
  var isCircuitStage = false;

  function isCircuitDef(def) {
    return !!(def && (def.isCircuit || def.closed || def.country === "circuit"));
  }

  function resolveIsCircuit(stageId, data) {
    if (data && data.stageDef && isCircuitDef(data.stageDef)) return true;
    if (data && data.track && isCircuitDef(data.track)) return true;
    if (stageId && window.CMR.StageData && window.CMR.StageData.getStageById) {
      var stDef = window.CMR.StageData.getStageById(stageId);
      if (isCircuitDef(stDef)) return true;
    }
    return false;
  }

  // Grabación actual
  var recording = [];
  var lastSampleT = -1;

  // Reproducción del récord guardado
  var playbackData = null; // { time, carId, frames: [[t,x,y,z,p,h,r,u], ...] }
  var ghostMesh = null;
  var deltaEl = null;

  var _eulA = new THREE.Euler(0, 0, 0, "YXZ");
  var _eulB = new THREE.Euler(0, 0, 0, "YXZ");
  var _qA = new THREE.Quaternion();
  var _qB = new THREE.Quaternion();

  function round2(v) { return Math.round(v * 100) / 100; }
  function round3(v) { return Math.round(v * 1000) / 1000; }

  // Construye un WRC holográfico cian translúcido liviano y muy visible en cualquier clima
  function buildGhostMesh(scene) {
    if (ghostMesh) return ghostMesh;

    var grp = new THREE.Group();
    grp.name = "GhostReplayCar";

    var holoMat = new THREE.MeshBasicMaterial({
      color: 0x38d9ff,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    });
    var wireMat = new THREE.MeshBasicMaterial({
      color: 0xa6f2ff,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    var wheelMat = new THREE.MeshBasicMaterial({
      color: 0x18a0c8,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });

    var body = new THREE.Group();
    body.position.y = -0.36;
    grp.add(body);

    function addHoloPart(geo, x, y, z, rx) {
      var m1 = new THREE.Mesh(geo, holoMat);
      m1.position.set(x, y, z);
      if (rx) m1.rotation.x = rx;
      var m2 = new THREE.Mesh(geo, wireMat);
      m2.position.set(x, y, z);
      if (rx) m2.rotation.x = rx;
      body.add(m1, m2);
    }

    addHoloPart(new THREE.BoxGeometry(1.78, 0.52, 4.18), 0, 0.42, 0);
    addHoloPart(new THREE.BoxGeometry(1.44, 0.54, 2.02), 0, 0.94, -0.32);
    addHoloPart(new THREE.BoxGeometry(1.74, 0.08, 0.36), 0, 1.24, -1.92, 0.12);

    var wGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.26, 12);
    wGeo.rotateZ(Math.PI / 2);
    var wPos = [[0.88, -0.38, 1.29], [-0.88, -0.38, 1.29], [0.88, -0.38, -1.29], [-0.88, -0.38, -1.29]];
    for (var i = 0; i < wPos.length; i++) {
      var wm = new THREE.Mesh(wGeo, wheelMat);
      wm.position.set(wPos[i][0], wPos[i][1], wPos[i][2]);
      grp.add(wm);
    }

    // Baliza vertical sutil para ubicar al fantasma en rasantes/curvas
    var beamGeo = new THREE.CylinderGeometry(0.04, 0.08, 2.2, 8);
    var beamMat = new THREE.MeshBasicMaterial({ color: 0x38d9ff, transparent: true, opacity: 0.32, depthWrite: false });
    var beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(0, 1.55, 0);
    grp.add(beam);

    grp.visible = false;
    scene.add(grp);
    ghostMesh = grp;
    return grp;
  }

  function ensureDeltaBadge() {
    if (deltaEl) return deltaEl;
    var timerPanel = document.querySelector(".timer-panel");
    if (!timerPanel) return null;
    deltaEl = document.createElement("div");
    deltaEl.id = "cmr-ghost-delta";
    deltaEl.className = "ghost-delta-row hidden";
    timerPanel.appendChild(deltaEl);
    return deltaEl;
  }

  function updateDeltaDisplay(diffSec) {
    var el = ensureDeltaBadge();
    if (!el) return;
    if (diffSec === null || !enabled || isCircuitStage || !playbackData) {
      el.classList.add("hidden");
      return;
    }
    el.classList.remove("hidden");
    var fast = diffSec <= 0;
    var sign = fast ? "-" : "+";
    el.className = "ghost-delta-row " + (fast ? "fast" : "slow");
    el.innerHTML = '<span>GHOST [O]</span><strong>' + sign + Math.abs(diffSec).toFixed(2) + 's</strong>';
  }

  function updateGhostBarPin(ghostProg) {
    var gPin = document.getElementById("cmr-stage-ghost-pin");
    if (!gPin) return;
    if (ghostProg === null || ghostProg === undefined || !enabled || isCircuitStage || !playbackData) {
      gPin.classList.add("hidden");
      return;
    }
    var pct = Math.max(0, Math.min(100, ghostProg * 100));
    gPin.style.left = pct.toFixed(1) + "%";
    gPin.classList.remove("hidden");
  }

  function resetForStage(stageId, data) {
    isCircuitStage = resolveIsCircuit(stageId, data);
    // El fantasma del mejor tiempo queda deshabilitado en circuitos (solo tramos de rally)
    activeStageId = (!isCircuitStage && stageId && stageId !== "proving_ground") ? stageId : null;
    recording = [];
    lastSampleT = -1;
    playbackData = null;

    if (activeStageId && window.CMR.Storage && window.CMR.Storage.loadGhost) {
      playbackData = window.CMR.Storage.loadGhost(activeStageId);
    }
    if (ghostMesh) ghostMesh.visible = false;
    updateDeltaDisplay(null);
    updateGhostBarPin(null);
  }

  // Busca el tiempo en el que el ghost pasó por un progreso u (para calcular el delta real en segundos)
  function findGhostTimeAtProgress(frames, targetU) {
    if (!frames || frames.length < 2) return null;
    var lo = 0, hi = frames.length - 1;
    if (targetU <= frames[0][7]) return frames[0][0];
    if (targetU >= frames[hi][7]) return frames[hi][0];
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (frames[mid][7] <= targetU) lo = mid;
      else hi = mid;
    }
    var a = frames[lo], b = frames[hi];
    var span = (b[7] - a[7]) || 1e-5;
    var f = Math.max(0, Math.min(1, (targetU - a[7]) / span));
    return a[0] + (b[0] - a[0]) * f;
  }

  function updateGhostPlayback(t, playerProg) {
    if (!ghostMesh) return;
    if (!enabled || isCircuitStage || !playbackData || !playbackData.frames || playbackData.frames.length < 2 || t <= 0.01) {
      ghostMesh.visible = false;
      updateDeltaDisplay(null);
      updateGhostBarPin(null);
      return;
    }

    var frames = playbackData.frames;
    var lastIdx = frames.length - 1;
    if (t >= frames[lastIdx][0]) {
      ghostMesh.visible = false;
      var gtEnd = findGhostTimeAtProgress(frames, playerProg);
      updateDeltaDisplay(gtEnd !== null ? (t - gtEnd) : null);
      updateGhostBarPin(1.0);
      return;
    }

    // Búsqueda binaria por tiempo t
    var lo = 0, hi = lastIdx;
    while (hi - lo > 1) {
      var mid = (lo + hi) >> 1;
      if (frames[mid][0] <= t) lo = mid;
      else hi = mid;
    }
    var a = frames[lo], b = frames[hi];
    var span = (b[0] - a[0]) || 1e-5;
    var f = Math.max(0, Math.min(1, (t - a[0]) / span));

    ghostMesh.position.set(
      a[1] + (b[1] - a[1]) * f,
      a[2] + (b[2] - a[2]) * f,
      a[3] + (b[3] - a[3]) * f
    );
    _eulA.set(a[4], a[5], a[6], "YXZ");
    _eulB.set(b[4], b[5], b[6], "YXZ");
    _qA.setFromEuler(_eulA);
    _qB.setFromEuler(_eulB);
    ghostMesh.quaternion.copy(_qA).slerp(_qB, f);
    ghostMesh.visible = true;

    // Actualizar punto del Ghost (tu mejor pasada) sobre la barra de progreso superior!
    var ghostProgNow = a[7] + (b[7] - a[7]) * f;
    updateGhostBarPin(ghostProgNow);

    // Delta de tiempo real respecto al ghost en tu posición actual del tramo
    var ghostTAtMe = findGhostTimeAtProgress(frames, playerProg);
    updateDeltaDisplay(ghostTAtMe !== null ? (t - ghostTAtMe) : null);
  }

  function onFrame(payload) {
    if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) return;
    if (isCircuitStage || !activeStageId || !payload || !payload.physics || !window.CMR.StageManager) {
      if (ghostMesh) ghostMesh.visible = false;
      updateDeltaDisplay(null);
      updateGhostBarPin(null);
      return;
    }
    var t = window.CMR.StageManager.getStageTime();
    var phys = payload.physics;
    var prog = payload.trackInfo ? (payload.trackInfo.progress || 0) : 0;

    // 1. Grabar muestra cada 0.10s mientras corre el cronómetro
    if (t > 0 && (lastSampleT < 0 || (t - lastSampleT) >= SAMPLE_INTERVAL) && recording.length < MAX_FRAMES) {
      lastSampleT = t;
      recording.push([
        round2(t),
        round2(phys.pos.x), round2(phys.pos.y), round2(phys.pos.z),
        round3(phys.pitch), round3(phys.heading), round3(phys.roll),
        round3(prog)
      ]);
    }

    // 2. Reproducir ghost guardado del mejor tiempo
    updateGhostPlayback(t, prog);
  }

  function onStageFinish(data) {
    if (isCircuitStage || !activeStageId || !data || !recording.length || !window.CMR.Storage) return;
    // Guardar este ghost si es mejor que el ghost existente (o si todavía no había ninguno)
    var existing = window.CMR.Storage.loadGhost(activeStageId);
    if (!existing || data.time < existing.time) {
      var carId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "focus_rs_wrc_04";
      window.CMR.Storage.saveGhost(activeStageId, {
        stageId: activeStageId,
        time: data.time,
        carId: carId,
        frames: recording.slice()
      });
    }
  }

  function setEnabled(val) {
    enabled = !!val;
    if (!enabled && ghostMesh) ghostMesh.visible = false;
    if (!enabled) { updateDeltaDisplay(null); updateGhostBarPin(null); }
  }

  function toggle() {
    if (isCircuitStage) {
      if (ctxRef && ctxRef.showToast) {
        ctxRef.showToast("AUTO FANTASMA: SOLO EN TRAMOS DE RALLY");
      }
      return;
    }
    setEnabled(!enabled);
    if (ctxRef && ctxRef.showToast) {
      ctxRef.showToast(enabled ? "AUTO FANTASMA (GHOST): ON [O]" : "AUTO FANTASMA (GHOST): OFF [O]");
    }
  }

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    if (e.code === "KeyO") {
      if (window.CMR.Menus && window.CMR.Menus.isMenuOpen()) return;
      toggle();
    }
  });

  window.CMR.GhostSystem = {
    isEnabled: function () { return enabled; },
    setEnabled: setEnabled,
    toggle: toggle,
    isAvailable: function () { return !isCircuitStage && !!activeStageId; },
    hasActiveGhost: function () { return !isCircuitStage && !!playbackData; }
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    buildGhostMesh(ctx.scene);
    ensureDeltaBadge();
  });
  window.CMR.Events.on("stage:loaded", function (data) {
    if (data && data.preserved && activeStageId && data.id === activeStageId) return;
    resetForStage(data ? data.id : null, data);
  });
  window.CMR.Events.on("flashback:applied", function (d) {
    if (!d || typeof d.stageTime !== "number" || !recording.length) return;
    while (recording.length > 0 && recording[recording.length - 1][0] > d.stageTime) {
      recording.pop();
    }
    lastSampleT = recording.length ? recording[recording.length - 1][0] : -1;
  });
  window.CMR.Events.on("stage:finish", onStageFinish);
  window.CMR.Events.on("engine:frame", onFrame);
})();
