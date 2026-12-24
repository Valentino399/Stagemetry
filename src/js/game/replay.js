/* ==========================================================
   STAGEMETRY v5.129 — Repetición Estilo TV (TV Replay Director)
   - Graba automáticamente cada 2 frames (~30 Hz) durante la etapa:
     posición, rotación (pitch/heading/roll), dirección, giro de
     ruedas, 4 suspensiones, luces, frenos, backfire, daños y superficie.
   - Reproducción interpolada con Director de Cámaras TV automático:
     1) TRACKSIDE: cámara fija a ras de suelo en las curvas que sigue
        al auto con `lookAt` y zoom telescópico suave.
     2) HELI: cámara aérea montada en el helicóptero TV siguiendo la carrera.
     3) BUMPER: cámara baja sobre el capó / parachoques delantero.
   - Controles en pantalla: Play/Pausa [Espacio], Velocidad [0.5x/1x/2x],
     barra de línea de tiempo interactiva, Cámara [C] y Salir [ESC].
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var MAX_FRAMES = 10800; // ~6 minutos a 30 Hz (< 500 KB RAM!)
  var frames = [];
  var recTick = 0;

  var playing = false;
  var paused = false;
  var playTime = 0;
  var playSpeed = 1.0;
  var duration = 0;
  var replayCam = null;

  // Director de Cámaras TV
  var CAM_MODES = ["AUTO", "TRACKSIDE", "HELI", "BUMPER"];
  var userCamMode = "AUTO";
  var activeShot = "TRACKSIDE";
  var shotTimer = 0;
  var tracksidePos = new THREE.Vector3();
  var tracksideValid = false;

  var uiEl = null;
  var savedHudDisplay = "";
  var savedCarState = null;
  var savedAiState = null;

  var _euler = new THREE.Euler(0, 0, 0, "YXZ");
  var _mockQuat = new THREE.Quaternion();
  var _mockPos = new THREE.Vector3();
  var _mockVel = new THREE.Vector3();
  var _tmpLook = new THREE.Vector3();

  function shortestAngleDiff(a, b) {
    var d = b - a;
    while (d >  Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function formatTime(sec) {
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    var cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  function injectStyles() {
    if (document.getElementById("cmr-tv-replay-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-tv-replay-styles";
    s.textContent = [
      "#cmr-tv-replay-ui { position: fixed; inset: 0; pointer-events: none; z-index: 690; font-family: var(--font-mono); }",
      ".tv-bug { position: fixed; top: 20px; left: 24px; display: flex; align-items: center; gap: 10px; background: rgba(12,14,18,0.86); border: 1px solid rgba(255,255,255,0.16); border-left: 4px solid #c81e1e; padding: 7px 14px; }",
      ".tv-rec-dot { width: 9px; height: 9px; border-radius: 50%; background: #e02828; box-shadow: 0 0 8px #e02828; }",
      ".tv-title { font-size: 12px; font-weight: 900; color: #f6f4ee; letter-spacing: 1.6px; }",
      ".tv-shot { font-size: 10px; color: #f4c41c; font-weight: 800; letter-spacing: 1px; margin-top: 2px; }",
      ".tv-speed-badge { position: fixed; top: 20px; right: 24px; background: rgba(12,14,18,0.86); border: 1px solid rgba(255,255,255,0.16); border-right: 4px solid #c81e1e; padding: 7px 14px; color: #f6f4ee; font-size: 13px; font-weight: 900; letter-spacing: 1px; }",
      ".tv-bar { position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%); width: min(760px, 94vw); background: rgba(12,14,18,0.93); border: 1px solid rgba(255,255,255,0.16); border-top: 3px solid #c81e1e; padding: 12px 16px; pointer-events: auto; box-shadow: 0 18px 46px rgba(0,0,0,0.72); }",
      ".tv-scrub-row { display: flex; align-items: center; gap: 12px; margin-bottom: 10px; font-size: 11px; color: #cbd5e1; font-weight: 800; }",
      ".tv-scrub-row input[type=range] { flex: 1; accent-color: #c81e1e; cursor: pointer; }",
      ".tv-controls { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }",
      ".tv-btn-grp { display: flex; gap: 6px; flex-wrap: wrap; }",
      ".tv-btn { cursor: pointer; background: rgba(255,255,255,0.07); color: #f4f2ec; border: 1px solid rgba(255,255,255,0.18); padding: 7px 12px; font-family: var(--font-mono); font-size: 10px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; transition: background 0.12s, border-color 0.12s; }",
      ".tv-btn:hover { background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.4); }",
      ".tv-btn.primary { background: #c81e1e; border-color: #c81e1e; color: #ffffff; }",
      ".tv-btn.primary:hover { background: #9f1515; }",
      ".tv-btn.active { background: #f4f2ec; color: #16181c; border-color: #f4f2ec; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  // ----------------------------------------------------------
  // 1. GRABACIÓN LIGERA DURANTE LA CARRERA (cada 2 frames)
  // ----------------------------------------------------------
  function clearRecording() {
    frames.length = 0;
    recTick = 0;
    duration = 0;
  }

  function recordFrame(payload) {
    if (playing || !payload || !payload.physics) return;
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
    var phys = payload.physics;
    var input = payload.input;
    var info = payload.trackInfo;

    // No empezar a grabar hasta que el auto comience a moverse
    if (frames.length === 0 && (phys.speedKmh || 0) < 2.5) return;

    recTick++;
    if (recTick % 2 !== 0) return;
    if (frames.length >= MAX_FRAMES) return;

    var tNow = frames.length === 0 ? 0 : (frames[frames.length - 1].t + Math.min(0.08, payload.dt * 2));
    var dmg = window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : null;
    var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var lightsOn = !!(engCtx && engCtx.carVisual && engCtx.carVisual.isLightPodOn && engCtx.carVisual.isLightPodOn());
    var aiSnap = (window.CMR.CircuitAI && window.CMR.CircuitAI.captureReplayFrame) ? window.CMR.CircuitAI.captureReplayFrame() : null;

    frames.push({
      t: tNow,
      x: phys.pos.x, y: phys.pos.y, z: phys.pos.z,
      vx: phys.vel.x, vy: phys.vel.y, vz: phys.vel.z,
      pitch: phys.pitch, heading: phys.heading, roll: phys.roll,
      steer: phys.steerAngle,
      spin: phys.wheels[0] ? phys.wheels[0].spinAngle : 0,
      c0: phys.wheels[0] ? phys.wheels[0].compression : 0.12,
      c1: phys.wheels[1] ? phys.wheels[1].compression : 0.12,
      c2: phys.wheels[2] ? phys.wheels[2].compression : 0.12,
      c3: phys.wheels[3] ? phys.wheels[3].compression : 0.12,
      spd: phys.speedKmh || 0,
      rpm: phys.rpm || 1200,
      gear: phys.gear || 1,
      brk: (input && (input.brake > 0.12 || input.handbrake > 0.12)) ? 1 : 0,
      hb: (input && input.handbrake > 0.12) ? 1 : 0,
      thr: input ? input.throttle : 0,
      bf: phys.backfireTimer > 0 ? 1 : 0,
      lights: lightsOn ? 1 : 0,
      slip: phys.slipAngleDeg || 0,
      inBr: phys.inBridge ? 1 : 0,
      fDepth: phys.fordDepth || 0,
      surf: (phys.surface && phys.surface.id) ? phys.surface.id : "gravel",
      dFront: dmg ? dmg.zones.front : 0,
      dRear:  dmg ? dmg.zones.rear  : 0,
      dEng:   dmg ? dmg.engine      : 100,
      hlL:    (dmg && dmg.headlights) ? dmg.headlights.left  : 100,
      hlR:    (dmg && dmg.headlights) ? dmg.headlights.right : 100,
      ai:     aiSnap
    });
    duration = tNow;
  }

  // ----------------------------------------------------------
  // 2. DIRECTOR DE CÁMARAS TV & INTERPOLACIÓN DE FRAMES
  // ----------------------------------------------------------
  function pickTracksideCamera(curFrame, ctx) {
    var track = ctx.track;
    var aheadDist = Math.max(24, Math.min(58, curFrame.spd * 0.42));
    var sinH = Math.sin(curFrame.heading), cosH = Math.cos(curFrame.heading);
    var sideSign = (Math.random() < 0.5) ? 1 : -1;

    var px = curFrame.x + sinH * aheadDist + cosH * sideSign * 9.5;
    var pz = curFrame.z + cosH * aheadDist - sinH * sideSign * 9.5;
    var py = curFrame.y + 1.85;

    if (track && track.query) {
      var q = track.query(px, pz);
      if (q && q.inTunnel) {
        // Dentro de túneles, montar cámara pegada a la pared interior del túnel!
        px = curFrame.x + sinH * 28 + cosH * sideSign * 4.2;
        pz = curFrame.z + cosH * 28 - sinH * sideSign * 4.2;
        py = q.elevation + 2.2;
      } else if (q) {
        py = Math.max(q.elevation + 1.55, curFrame.y + 1.2);
      }
    }
    tracksidePos.set(px, py, pz);
    tracksideValid = true;
  }

  function sampleInterpolatedFrame(t) {
    if (frames.length === 0) return null;
    if (frames.length === 1 || t <= 0) {
      return Object.assign({}, frames[0], { aiA: frames[0].ai || null, aiB: null, aiK: 0 });
    }
    if (t >= duration) {
      var lastF = frames[frames.length - 1];
      return Object.assign({}, lastF, { aiA: lastF.ai || null, aiB: null, aiK: 0 });
    }

    // Búsqueda binaria rápida O(log N)
    var lo = 0, hi = frames.length - 1;
    while (lo < hi - 1) {
      var mid = (lo + hi) >> 1;
      if (frames[mid].t <= t) lo = mid;
      else hi = mid;
    }
    var a = frames[lo], b = frames[hi];
    var span = (b.t - a.t) || 1e-4;
    var k = Math.max(0, Math.min(1, (t - a.t) / span));

    return {
      t: t,
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      z: a.z + (b.z - a.z) * k,
      vx: a.vx + (b.vx - a.vx) * k,
      vy: a.vy + (b.vy - a.vy) * k,
      vz: a.vz + (b.vz - a.vz) * k,
      pitch:   a.pitch   + shortestAngleDiff(a.pitch,   b.pitch)   * k,
      heading: a.heading + shortestAngleDiff(a.heading, b.heading) * k,
      roll:    a.roll    + shortestAngleDiff(a.roll,    b.roll)    * k,
      steer: a.steer + (b.steer - a.steer) * k,
      spin:  a.spin  + (b.spin  - a.spin)  * k,
      c0: a.c0 + (b.c0 - a.c0) * k,
      c1: a.c1 + (b.c1 - a.c1) * k,
      c2: a.c2 + (b.c2 - a.c2) * k,
      c3: a.c3 + (b.c3 - a.c3) * k,
      spd: a.spd + (b.spd - a.spd) * k,
      rpm: a.rpm + (b.rpm - a.rpm) * k,
      gear: k < 0.5 ? a.gear : b.gear,
      brk: a.brk || b.brk,
      hb:  a.hb  || b.hb,
      thr: a.thr + (b.thr - a.thr) * k,
      bf:  a.bf  || b.bf,
      lights: a.lights,
      slip: a.slip + (b.slip - a.slip) * k,
      inBr: a.inBr,
      fDepth: a.fDepth + (b.fDepth - a.fDepth) * k,
      surf: a.surf,
      dFront: a.dFront, dRear: a.dRear, dEng: a.dEng,
      hlL: a.hlL, hlR: a.hlR,
      aiA: a.ai || null, aiB: b.ai || null, aiK: k
    };
  }

  function renderUI() {
    if (!uiEl) return;
    var shotLabel = (userCamMode === "AUTO") ? ("DIRECTOR TV: " + activeShot) : ("CÁMARA: " + userCamMode);
    uiEl.innerHTML = [
      '<div class="tv-bug">',
      '  <div class="tv-rec-dot"></div>',
      '  <div><div class="tv-title">STAGEMETRY TV // REPLAY</div><div class="tv-shot" id="tv-shot-lbl">' + shotLabel + '</div></div>',
      '</div>',
      '<div class="tv-speed-badge" id="tv-spd-lbl">0 KM/H • G1</div>',
      '<div class="tv-bar">',
      '  <div class="tv-scrub-row">',
      '    <span id="tv-t-cur">' + formatTime(playTime) + '</span>',
      '    <input id="tv-scrub" type="range" min="0" max="' + Math.max(0.1, duration).toFixed(2) + '" step="0.05" value="' + playTime.toFixed(2) + '">',
      '    <span>' + formatTime(duration) + '</span>',
      '  </div>',
      '  <div class="tv-controls">',
      '    <div class="tv-btn-grp">',
      '      <button class="tv-btn primary" id="tv-play">' + (paused ? "REPRODUCIR" : "PAUSAR") + '</button>',
      '      <button class="tv-btn' + (playSpeed === 0.5 ? ' active' : '') + '" id="tv-spd-05">0.5X</button>',
      '      <button class="tv-btn' + (playSpeed === 1.0 ? ' active' : '') + '" id="tv-spd-10">1X</button>',
      '      <button class="tv-btn' + (playSpeed === 2.0 ? ' active' : '') + '" id="tv-spd-20">2X</button>',
      '      <button class="tv-btn" id="tv-cam">CÁMARA [C]: ' + userCamMode + '</button>',
      '    </div>',
      '    <button class="tv-btn" id="tv-exit" style="border-color:#c81e1e;">SALIR REPLAY [ESC]</button>',
      '  </div>',
      '</div>'
    ].join("\n");

    document.getElementById("tv-play").addEventListener("click", function () {
      paused = !paused;
      window.CMR.Events.emit("replay:pauseChanged", paused);
      renderUI();
    });
    document.getElementById("tv-spd-05").addEventListener("click", function () { playSpeed = 0.5; renderUI(); });
    document.getElementById("tv-spd-10").addEventListener("click", function () { playSpeed = 1.0; renderUI(); });
    document.getElementById("tv-spd-20").addEventListener("click", function () { playSpeed = 2.0; renderUI(); });
    document.getElementById("tv-cam").addEventListener("click", cycleCameraMode);
    document.getElementById("tv-exit").addEventListener("click", function () { stop(false); });

    var scr = document.getElementById("tv-scrub");
    if (scr) {
      scr.addEventListener("input", function () {
        playTime = parseFloat(this.value) || 0;
        tracksideValid = false;
      });
    }
  }

  function cycleCameraMode() {
    var idx = (CAM_MODES.indexOf(userCamMode) + 1) % CAM_MODES.length;
    userCamMode = CAM_MODES[idx];
    if (userCamMode !== "AUTO") activeShot = userCamMode;
    tracksideValid = false;
    renderUI();
  }

  function start() {
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.physics || !ctx.carVisual) return;
    if (frames.length < 15) {
      if (ctx.showToast) ctx.showToast("RECORRÉ UNOS METROS ANTES DE VER LA REPETICIÓN TV");
      return;
    }

    injectStyles();
    playing = true;
    paused = false;
    playTime = 0;
    playSpeed = 1.0;
    userCamMode = "AUTO";
    activeShot = "TRACKSIDE";
    shotTimer = 0;
    tracksideValid = false;

    // Guardar snapshot COMPLETO del vehículo real para restaurarlo 100% exacto al salir del Replay!
    var p = ctx.physics;
    var savedWheels = [];
    for (var sw = 0; sw < (p.wheels ? p.wheels.length : 0); sw++) {
      var ww = p.wheels[sw];
      savedWheels.push({
        compression: ww.compression,
        steerAngle: ww.steerAngle,
        spinAngle: ww.spinAngle,
        contact: ww.contact,
        surface: ww.surface,
        combinedSlip: ww.combinedSlip,
        worldContact: ww.worldContact ? ww.worldContact.clone() : new THREE.Vector3()
      });
    }
    savedCarState = {
      pos: p.pos.clone(),
      vel: p.vel.clone(),
      quat: p.quat.clone(),
      heading: p.heading,
      pitch: p.pitch,
      roll: p.roll,
      steerAngle: p.steerAngle,
      speedKmh: p.speedKmh,
      speedMs: p.speedMs,
      rpm: p.rpm,
      gear: p.gear,
      slipAngleDeg: p.slipAngleDeg,
      backfireTimer: p.backfireTimer,
      inBridge: p.inBridge,
      inFord: p.inFord,
      fordDepth: p.fordDepth,
      grounded: p.grounded,
      surface: p.surface,
      wheels: savedWheels,
      lightsOn: !!(ctx.carVisual && ctx.carVisual.isLightPodOn && ctx.carVisual.isLightPodOn()),
      damageSnap: (window.CMR.DamageSystem && window.CMR.DamageSystem.getState) ? window.CMR.DamageSystem.getState() : null
    };

    if (!replayCam) {
      replayCam = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.15, 1600);
    }
    replayCam.aspect = window.innerWidth / window.innerHeight;
    replayCam.updateProjectionMatrix();

    var hudRoot = document.getElementById("hud-root");
    if (hudRoot) {
      savedHudDisplay = hudRoot.style.display;
      hudRoot.style.display = "none";
    }

    if (!uiEl) {
      uiEl = document.createElement("div");
      uiEl.id = "cmr-tv-replay-ui";
      document.body.appendChild(uiEl);
    }
    uiEl.classList.remove("hidden");
    renderUI();

    savedAiState = (window.CMR.CircuitAI && window.CMR.CircuitAI.saveReplaySnapshot) ? window.CMR.CircuitAI.saveReplaySnapshot() : null;
    if (window.CMR.ParticlesHD && window.CMR.ParticlesHD.clear) window.CMR.ParticlesHD.clear();
    if (ctx.setReplayMode) ctx.setReplayMode(true, replayCam);
  }

  function stop(skipRestore) {
    if (!playing) return;
    // CRÍTICO: solo omitir restauración si se pasó estrictamente `true` (evita que un MouseEvent de clic saltee la restauración!)
    var shouldSkip = (skipRestore === true);
    playing = false;
    paused = false;

    var hudRoot = document.getElementById("hud-root");
    if (hudRoot) hudRoot.style.display = savedHudDisplay || "";
    if (uiEl) uiEl.classList.add("hidden");

    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx) {
      if (!shouldSkip && savedCarState && ctx.physics && ctx.carVisual) {
        var p = ctx.physics;
        p.pos.copy(savedCarState.pos);
        p.vel.copy(savedCarState.vel);
        p.quat.copy(savedCarState.quat);
        p.heading = savedCarState.heading;
        p.pitch = savedCarState.pitch;
        p.roll = savedCarState.roll;
        p.steerAngle = savedCarState.steerAngle;
        p.speedKmh = savedCarState.speedKmh;
        p.speedMs = savedCarState.speedMs;
        p.rpm = savedCarState.rpm;
        p.gear = savedCarState.gear;
        p.slipAngleDeg = savedCarState.slipAngleDeg;
        p.backfireTimer = savedCarState.backfireTimer;
        p.inBridge = savedCarState.inBridge;
        p.inFord = savedCarState.inFord;
        p.fordDepth = savedCarState.fordDepth;
        p.grounded = savedCarState.grounded;
        if (savedCarState.surface) p.surface = savedCarState.surface;
        if (savedCarState.wheels && p.wheels) {
          for (var w = 0; w < Math.min(p.wheels.length, savedCarState.wheels.length); w++) {
            var sw = savedCarState.wheels[w];
            p.wheels[w].compression = sw.compression;
            p.wheels[w].steerAngle = sw.steerAngle;
            p.wheels[w].spinAngle = sw.spinAngle;
            p.wheels[w].contact = sw.contact;
            p.wheels[w].surface = sw.surface;
            p.wheels[w].combinedSlip = sw.combinedSlip;
            if (p.wheels[w].worldContact && sw.worldContact) p.wheels[w].worldContact.copy(sw.worldContact);
          }
        }
        if (ctx.carVisual.setLightPod) ctx.carVisual.setLightPod(savedCarState.lightsOn);
        if (savedCarState.damageSnap && ctx.carVisual.applyDamageVisuals) {
          ctx.carVisual.applyDamageVisuals(savedCarState.damageSnap);
        }
        ctx.carVisual.chassisGroup.position.copy(savedCarState.pos);
        ctx.carVisual.chassisGroup.quaternion.copy(savedCarState.quat);
        if (ctx.carVisual.updateVisuals) {
          ctx.carVisual.updateVisuals(p, { throttle: 0, brake: 0, handbrake: 0, steer: 0 });
        }
        if (savedAiState && window.CMR.CircuitAI && window.CMR.CircuitAI.restoreReplaySnapshot) {
          window.CMR.CircuitAI.restoreReplaySnapshot(savedAiState);
        }
        if (ctx.camRig && ctx.camRig.snapTo) ctx.camRig.snapTo(p);
      }
      if (ctx.setReplayMode) ctx.setReplayMode(false, null);
      if (!shouldSkip && ctx.renderer && ctx.scene && ctx.camera) {
        ctx.renderer.render(ctx.scene, ctx.camera);
      }
    }
    savedCarState = null;
    savedAiState = null;
    window.CMR.Events.emit("replay:pauseChanged", false);

    // Si salió manualmente tras terminar el tramo, reabrir el modal de Meta
    if (!shouldSkip && window.CMR.StageManager && window.CMR.StageManager.isStageFinished && window.CMR.StageManager.isStageFinished()) {
      if (window.CMR.StageManager.reopenFinishModal) {
        window.CMR.StageManager.reopenFinishModal();
      }
    }
  }

  function update(frameDt) {
    if (!playing || !replayCam) return;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.carVisual || !ctx.physics) return;

    var stepDt = paused ? 0 : (frameDt * playSpeed);
    playTime += stepDt;
    if (playTime > duration) {
      playTime = 0; // Loop limpio de la repetición
      tracksideValid = false;
    }

    var fr = sampleInterpolatedFrame(playTime);
    if (!fr) return;

    // 1. Aplicar pose interpolada al auto 3D y a los daños/luces/ruedas
    _mockPos.set(fr.x, fr.y, fr.z);
    _mockVel.set(fr.vx, fr.vy, fr.vz);
    _euler.set(fr.pitch, fr.heading, fr.roll, "YXZ");
    _mockQuat.setFromEuler(_euler);

    var phys = ctx.physics;
    phys.pos.copy(_mockPos);
    phys.vel.copy(_mockVel);
    phys.quat.copy(_mockQuat);
    phys.heading = fr.heading;
    phys.pitch = fr.pitch;
    phys.roll = fr.roll;
    phys.steerAngle = fr.steer;
    phys.speedKmh = fr.spd;
    phys.speedMs = fr.spd / 3.6;
    phys.rpm = fr.rpm;
    phys.gear = fr.gear;
    phys.slipAngleDeg = fr.slip;
    phys.backfireTimer = fr.bf ? 0.12 : 0;
    phys.inBridge = !!fr.inBr;
    phys.inFord = fr.fDepth > 0.04;
    phys.fordDepth = fr.fDepth;
    phys.grounded = true;
    if (window.CMR.Config && window.CMR.Config.SURFACES[fr.surf]) {
      phys.surface = window.CMR.Config.SURFACES[fr.surf];
    }

    var comps = [fr.c0, fr.c1, fr.c2, fr.c3];
    for (var w = 0; w < phys.wheels.length; w++) {
      phys.wheels[w].compression = comps[w];
      phys.wheels[w].steerAngle = phys.wheels[w].isFront ? fr.steer : 0;
      phys.wheels[w].spinAngle = fr.spin;
      phys.wheels[w].contact = true;
      phys.wheels[w].surface = phys.surface;
      phys.wheels[w].combinedSlip = Math.min(1, Math.abs(fr.slip) / 18 + (fr.hb ? 0.6 : 0));
      phys.wheels[w].worldContact.copy(phys.wheels[w].localAttach).applyQuaternion(_mockQuat).add(_mockPos);
      phys.wheels[w].worldContact.y -= 0.45;
    }

    if (ctx.carVisual.setLightPod) ctx.carVisual.setLightPod(!!fr.lights);
    if (ctx.carVisual.applyDamageVisuals) {
      ctx.carVisual.applyDamageVisuals({
        engine: fr.dEng,
        zones: { front: fr.dFront, rear: fr.dRear, left: 0, right: 0 },
        headlights: { left: fr.hlL, right: fr.hlR }
      });
    }

    var mockInput = { throttle: fr.thr, brake: fr.brk, handbrake: fr.hb, steer: 0 };
    ctx.carVisual.updateVisuals(phys, mockInput);
    if (fr.aiA && window.CMR.CircuitAI && window.CMR.CircuitAI.applyReplayFrame) {
      window.CMR.CircuitAI.applyReplayFrame(fr.aiA, fr.aiB, fr.aiK || 0, phys);
    }

    // 2. Emitir partículas reales + actualizar helicóptero TV y escena durante la repetición!
    var info = ctx.track && ctx.track.query ? ctx.track.query(fr.x, fr.z) : null;
    if (!paused) {
      window.CMR.Events.emit("engine:frame", { dt: stepDt, physics: phys, input: mockInput, trackInfo: info });
    }

    // 3. Director Automático de Cámaras TV (cambia de plano cada ~4.8s!)
    if (userCamMode === "AUTO") {
      shotTimer += frameDt;
      if (shotTimer > 4.8) {
        shotTimer = 0;
        var seq = ["TRACKSIDE", "HELI", "BUMPER"];
        activeShot = seq[(seq.indexOf(activeShot) + 1) % seq.length];
        tracksideValid = false;
        var sLbl = document.getElementById("tv-shot-lbl");
        if (sLbl) sLbl.textContent = "DIRECTOR TV: " + activeShot;
      }
    } else {
      activeShot = userCamMode;
    }

    if (activeShot === "TRACKSIDE") {
      if (!tracksideValid || tracksidePos.distanceTo(_mockPos) > 78) {
        pickTracksideCamera(fr, ctx);
      }
      replayCam.position.copy(tracksidePos);
      var distToCar = replayCam.position.distanceTo(_mockPos);
      // Zoom telescópico suave tipo cámara de televisión WRC!
      var targetFov = Math.max(24, Math.min(54, 58 - distToCar * 0.55));
      replayCam.fov += (targetFov - replayCam.fov) * Math.min(1, frameDt * 5.0);
      replayCam.updateProjectionMatrix();
      _tmpLook.set(fr.x, fr.y + 0.45, fr.z);
      replayCam.lookAt(_tmpLook);
    } else if (activeShot === "HELI") {
      var hPos = (window.CMR.TVHelicopter && window.CMR.TVHelicopter.getPosition)
        ? window.CMR.TVHelicopter.getPosition()
        : new THREE.Vector3(fr.x + 18, fr.y + 22, fr.z - 16);
      replayCam.position.set(hPos.x, hPos.y - 1.2, hPos.z);
      replayCam.fov += (36 - replayCam.fov) * Math.min(1, frameDt * 5.0);
      replayCam.updateProjectionMatrix();
      _tmpLook.set(fr.x, fr.y + 0.3, fr.z);
      replayCam.lookAt(_tmpLook);
    } else {
      // BUMPER / CAPÓ cinematográfico
      var sinH = Math.sin(fr.heading), cosH = Math.cos(fr.heading);
      replayCam.position.set(fr.x + sinH * 1.45, fr.y + 0.65, fr.z + cosH * 1.45);
      replayCam.fov += (66 - replayCam.fov) * Math.min(1, frameDt * 6.0);
      replayCam.updateProjectionMatrix();
      _tmpLook.set(fr.x + sinH * 28, fr.y + 0.45 - Math.sin(fr.pitch) * 28, fr.z + cosH * 28);
      replayCam.lookAt(_tmpLook);
    }

    // 4. Actualizar barra de tiempo y velocímetro TV
    var curEl = document.getElementById("tv-t-cur");
    if (curEl) curEl.textContent = formatTime(playTime);
    var scrEl = document.getElementById("tv-scrub");
    if (scrEl && document.activeElement !== scrEl) scrEl.value = playTime.toFixed(2);
    var spdEl = document.getElementById("tv-spd-lbl");
    if (spdEl) spdEl.textContent = Math.round(fr.spd) + " KM/H • " + (fr.gear === -1 ? "R" : ("G" + fr.gear));
  }

  // Atajos de teclado en TV Replay: F9 abre/cierra, C cambia cámara, Espacio pausa, ESC sale
  window.addEventListener("keydown", function (e) {
    if (e.code === "F9" && !e.repeat) {
      e.preventDefault();
      if (playing) stop(); else start();
      return;
    }
    if (!playing) return;
    if (e.code === "Space" && !e.repeat) { e.preventDefault(); paused = !paused; window.CMR.Events.emit("replay:pauseChanged", paused); renderUI(); }
    else if (e.code === "KeyC" && !e.repeat) { e.preventDefault(); cycleCameraMode(); }
  });

  window.addEventListener("resize", function () {
    if (replayCam) {
      replayCam.aspect = window.innerWidth / window.innerHeight;
      replayCam.updateProjectionMatrix();
    }
  });

  window.CMR.TVReplay = {
    start: start,
    stop: stop,
    update: update,
    clear: clearRecording,
    isPlaying: function () { return playing; },
    isReplaying: function () { return playing; },
    isPaused: function () { return paused; },
    getFrameCount: function () { return frames.length; }
  };

  window.CMR.Events.on("engine:frame", recordFrame);
  window.CMR.Events.on("stage:loaded", function () { if (playing) stop(true); clearRecording(); });
})();
