/* ==========================================================
   STAGEMETRY v5.120 — Sistema de Flashback (Rebobinado)
   - Buffer circular ultraliviano pre-asignado (0 GC spikes):
     20 Hz (cada 50 ms) x 8.0 s = 160 snapshots reutilizables.
   - Guarda jugador (physics_rigid), daños (damage.js), cronómetro
     (StageManager + Engine lapMeta) y rivales IA completos (circuit_ai.js).
   - Máximo 3 usos por tramo/carrera (reinicia al cargar/reiniciar).
   - Atajos en fase de captura: [B] / [Backspace] abre sin interferir
     con el copiloto; en rebobinado [A]/[←], [D]/[→], [Enter]/[Espacio],
     [ESC] cancela sin gastar uso ni abrir pausa.
   - Efecto de impacto fuerte: destello de viñeta roja/oscura + blur ~0.3s
     y aviso flotante durante 2.5s si quedan usos disponibles.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var MAX_FLASHBACKS = 3;
  var SAMPLE_INTERVAL = 0.05; // 20 Hz
  var MAX_STATES = 160;       // 8.0 s
  var MAX_WINDOW_SEC = 8.0;
  var MIN_RECORDED_SEC = 1.0;
  var MAX_AI_SLOTS = 12;
  var MAX_LAP_TIMES = 12;

  var STRONG_IMPACT_SPEED = 5.6;
  var SUDDEN_DECEL_MS = 8.0;
  var IMPACT_COOLDOWN_MS = 750;
  var IMPACT_FX_MS = 300;
  var IMPACT_HINT_MS = 2500;

  // --- Utilidades matemáticas sin asignaciones ---
  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpAngle(a, b, t) {
    var d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }

  function createAiSlot() {
    return {
      dist: 0, lat: 0, targetLat: 0, speed: 0,
      yaw: 0, pitch: 0, roll: 0, bodyPitch: 0, steer: 0, wheelRot: 0, braking: false,
      latVel: 0, spinVel: 0, spinAngle: 0,
      offTrackTimer: 0, recoverTimer: 0, overtakeTimer: 0, launchTimer: 0,
      x: 0, y: 0, z: 0
    };
  }

  function createSlot() {
    var aiArr = new Array(MAX_AI_SLOTS);
    for (var i = 0; i < MAX_AI_SLOTS; i++) aiArr[i] = createAiSlot();
    var lapTimesArr = new Array(MAX_LAP_TIMES);
    for (var j = 0; j < MAX_LAP_TIMES; j++) lapTimesArr[j] = 0;

    return {
      recTime: 0,
      // Jugador
      px: 0, py: 0, pz: 0,
      vx: 0, vy: 0, vz: 0,
      qx: 0, qy: 0, qz: 0, qw: 1,
      heading: 0, pitch: 0, roll: 0,
      yawRate: 0, pitchRate: 0, rollRate: 0,
      speedMs: 0, forwardSpeed: 0, lateralSpeed: 0,
      steerAngle: 0, gear: 1, rpm: 1150, turboBar: 0, shiftCooldown: 0,
      grounded: true, groundedCount: 4, airTime: 0, isFlipped: false, flipTimer: 0,
      wOmega: [0, 0, 0, 0],
      wSpin: [0, 0, 0, 0],
      wComp: [0.12, 0.12, 0.12, 0.12],
      // Daños
      dmg: {
        engine: 100, turbo: 100, steering: 100, brakes: 100, body: 100, steeringBias: 0,
        wheels: { fl: 100, fr: 100, rl: 100, rr: 100 },
        zones: { front: 0, rear: 0, left: 0, right: 0 },
        headlights: { left: 100, right: 100 }
      },
      // Cronómetro y progreso de StageManager
      timing: {
        stageTime: 0, currentDistance: 0, currentProgress: 0, maxProgressReached: 0,
        stageRunning: false, stageFinished: false,
        s1Trig: false, s2Trig: false, s1Time: null, s2Time: null,
        circuitMode: false, circuitLap: 1, circuitTotalLaps: 3,
        circuitLapTime: 0, circuitBestLap: null,
        lapTimesLen: 0, lapTimes: lapTimesArr,
        circuitPassedS1: false, circuitPassedS2: false,
        circuitPrevSigned: -1, circuitCrossCooldown: 0
      },
      // Meta de vuelta interna de engine.js
      engMeta: { lap: 1, lapTime: 0, bestLap: null, lastProg: 0, passedHalf: false },
      // Rivales IA
      aiCount: 0,
      aiPlayerCrossed: false,
      ai: aiArr
    };
  }

  // --- Buffer circular pre-asignado (0 GC en conducción) ---
  var ring = new Array(MAX_STATES);
  for (var ri = 0; ri < MAX_STATES; ri++) ring[ri] = createSlot();
  var entrySnap = createSlot();

  var _qA = (typeof THREE !== "undefined") ? new THREE.Quaternion() : null;
  var _qB = (typeof THREE !== "undefined") ? new THREE.Quaternion() : null;
  var _eul = (typeof THREE !== "undefined") ? new THREE.Euler(0, 0, 0, "YXZ") : null;
  var _idleInput = { throttle: 0, brake: 0, handbrake: 0, steer: 0 };

  // --- Estado general ---
  var ctxRef = null;
  var head = 0;          // próximo índice de escritura
  var count = 0;         // cantidad de slots válidos (0..MAX_STATES)
  var sampleAccum = 0;
  var recClock = 0;
  var remaining = MAX_FLASHBACKS;
  var lastAvail = false;

  var isOpen = false;
  var cancelGuardUntil = 0;
  var cancelGuardFrames = 0;
  var escLatch = false;
  var dirtyFrames = 0;
  var scrubCursor = 0;
  var smoothCursor = 0;
  var lastPreviewIdx = -1;
  var rewHeld = false;
  var fwdHeld = false;
  var holdDur = 0;

  function isCancelGuarded() {
    return escLatch || cancelGuardFrames > 0 || Date.now() < cancelGuardUntil;
  }

  // --- Impacto fuerte ---
  var prevSpeedMs = null;
  var lastImpactMs = 0;
  var impactFxTimer = null;
  var impactHintTimer = null;

  // --- Referencias DOM ---
  var overlayEl = null;
  var trackEl = null;
  var rangeFillEl = null;
  var playFillEl = null;
  var playheadEl = null;
  var offsetEl = null;
  var metaEl = null;
  var usesTxtEl = null;
  var usesPipsEl = null;
  var btnRewEl = null;
  var btnFwdEl = null;
  var impactFxEl = null;
  var impactHintEl = null;
  var dragPointerId = null;

  function getEngineCtx() {
    if (window.CMR.Engine && window.CMR.Engine.getContext) return window.CMR.Engine.getContext();
    return ctxRef;
  }

  function oldestPhys() {
    return (head - count + MAX_STATES) % MAX_STATES;
  }

  function getSlot(logicalIdx) {
    var clamped = Math.max(0, Math.min(count - 1, logicalIdx));
    return ring[(oldestPhys() + clamped) % MAX_STATES];
  }

  function getRecordedSeconds() {
    if (count < 2) return 0;
    var span = getSlot(count - 1).recTime - getSlot(0).recTime;
    return Math.max(0, Math.min(MAX_WINDOW_SEC, span));
  }

  function isInMenus() {
    var C = window.CMR;
    if (C.Menus && C.Menus.isMenuOpen && C.Menus.isMenuOpen()) return true;
    if (C.Menus && C.Menus.isConfirmOpen && C.Menus.isConfirmOpen()) return true;
    if (C.Menus && C.Menus.isLoading && C.Menus.isLoading()) return true;
    if (C.GarageSetup && C.GarageSetup.isOpen && C.GarageSetup.isOpen()) return true;
    if (C.Championship && C.Championship.isOverlayOpen && C.Championship.isOverlayOpen()) return true;
    if (C.SaveManager && C.SaveManager.isPanelOpen && C.SaveManager.isPanelOpen()) return true;
    if (C.StageManager && C.StageManager.isFinishModalOpen && C.StageManager.isFinishModalOpen()) return true;
    if (C.StageManager && C.StageManager.isStageModalOpen && C.StageManager.isStageModalOpen()) return true;
    return false;
  }

  function isActivelyDriving() {
    if (isOpen) return false;
    var ctx = getEngineCtx();
    if (!ctx || !ctx.physics || !ctx.track) return false;
    if (ctx.isPaused && ctx.isPaused()) return false;
    if (ctx.isStartHold && ctx.isStartHold()) return false;
    if (ctx.isPhotoMode && ctx.isPhotoMode()) return false;
    if (ctx.isReplayMode && ctx.isReplayMode()) return false;
    var C = window.CMR;
    if (C.PhotoMode && C.PhotoMode.isOpen && C.PhotoMode.isOpen()) return false;
    if (C.TVReplay && C.TVReplay.isPlaying && C.TVReplay.isPlaying()) return false;
    if (C.SplitScreen && C.SplitScreen.isActive && C.SplitScreen.isActive()) return false;
    if (C.PitStopHD && ((C.PitStopHD.isActive && C.PitStopHD.isActive()) || (C.PitStopHD.isAutopilot && C.PitStopHD.isAutopilot()))) return false;
    if (C.StageManager && C.StageManager.isStageFinished && C.StageManager.isStageFinished()) return false;
    if (isInMenus()) return false;
    return true;
  }

  function canOpen() {
    return isActivelyDriving() && remaining > 0 && getRecordedSeconds() >= (MIN_RECORDED_SEC - 0.02);
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || !isFinite(sec)) return "00:00.00";
    var s = Math.max(0, sec);
    var m = Math.floor(s / 60);
    var r = Math.floor(s % 60);
    var cs = Math.floor((s - Math.floor(s)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r + "." + (cs < 10 ? "0" : "") + cs;
  }

  function emitState() {
    var avail = canOpen();
    lastAvail = avail;
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("flashback:changed", {
        remaining: remaining,
        max: MAX_FLASHBACKS,
        recordedSec: getRecordedSeconds(),
        available: avail,
        isOpen: isOpen
      });
    }
  }

  // --- Captura sin asignaciones ---
  function captureIntoSlot(slot) {
    var ctx = getEngineCtx();
    if (!ctx || !ctx.physics || !slot) return;
    var phys = ctx.physics;
    slot.recTime = recClock;

    slot.px = phys.pos.x; slot.py = phys.pos.y; slot.pz = phys.pos.z;
    slot.vx = phys.vel.x; slot.vy = phys.vel.y; slot.vz = phys.vel.z;
    if (phys.quat) {
      slot.qx = phys.quat.x; slot.qy = phys.quat.y; slot.qz = phys.quat.z; slot.qw = phys.quat.w;
    } else {
      slot.qx = 0; slot.qy = 0; slot.qz = 0; slot.qw = 1;
    }
    slot.heading = phys.heading || 0;
    slot.pitch = phys.pitch || 0;
    slot.roll = phys.roll || 0;
    slot.yawRate = phys.yawRate || 0;
    slot.pitchRate = phys.pitchRate || 0;
    slot.rollRate = phys.rollRate || 0;
    slot.speedMs = phys.speedMs || 0;
    slot.forwardSpeed = phys.forwardSpeed || 0;
    slot.lateralSpeed = phys.lateralSpeed || 0;
    slot.steerAngle = phys.steerAngle || 0;
    slot.gear = phys.gear !== undefined ? phys.gear : 1;
    slot.rpm = phys.rpm || 1150;
    slot.turboBar = phys.turboBar || 0;
    slot.shiftCooldown = phys.shiftCooldown || 0;
    slot.grounded = !!phys.grounded;
    slot.groundedCount = phys.groundedCount !== undefined ? phys.groundedCount : 4;
    slot.airTime = phys.airTime || 0;
    slot.isFlipped = !!phys.isFlipped;
    slot.flipTimer = phys.flipTimer || 0;

    if (phys.wheels) {
      for (var wi = 0; wi < 4; wi++) {
        var wh = phys.wheels[wi];
        if (!wh) continue;
        slot.wOmega[wi] = wh.omega || 0;
        slot.wSpin[wi] = wh.spinAngle || 0;
        slot.wComp[wi] = wh.compression !== undefined ? wh.compression : 0.12;
      }
    }

    if (window.CMR.DamageSystem && window.CMR.DamageSystem.copyRawStateTo) {
      window.CMR.DamageSystem.copyRawStateTo(slot.dmg);
    }
    if (window.CMR.StageManager && window.CMR.StageManager.captureTimingState) {
      window.CMR.StageManager.captureTimingState(slot.timing);
    }
    if (ctx.getEngineLapMeta) {
      ctx.getEngineLapMeta(slot.engMeta);
    }

    var AI = window.CMR.CircuitAI;
    if (AI && AI.getRacers) {
      var list = AI.getRacers();
      var n = Math.min(MAX_AI_SLOTS, list ? list.length : 0);
      slot.aiCount = n;
      slot.aiPlayerCrossed = AI.hasPlayerCrossedStart ? !!AI.hasPlayerCrossedStart() : false;
      for (var i = 0; i < n; i++) {
        var r = list[i];
        var d = slot.ai[i];
        d.dist = r.dist || 0;
        d.lat = r.lat || 0;
        d.targetLat = r.targetLat || 0;
        d.speed = r.speed || 0;
        d.yaw = r.yaw || 0;
        d.pitch = r.pitch || 0;
        d.roll = r.roll || 0;
        d.bodyPitch = r.bodyPitch || 0;
        d.steer = r.steer || 0;
        d.wheelRot = r.wheelRot || 0;
        d.braking = !!r.braking;
        d.latVel = r.latVel || 0;
        d.spinVel = r.spinVel || 0;
        d.spinAngle = r.spinAngle || 0;
        d.offTrackTimer = r.offTrackTimer || 0;
        d.recoverTimer = r.recoverTimer || 0;
        d.overtakeTimer = r.overtakeTimer || 0;
        d.launchTimer = r.launchTimer || 0;
        d.x = r.x || 0;
        d.y = r.y || 0;
        d.z = r.z || 0;
      }
    } else {
      slot.aiCount = 0;
      slot.aiPlayerCrossed = false;
    }
  }

  function pushSnapshot() {
    captureIntoSlot(ring[head]);
    head = (head + 1) % MAX_STATES;
    if (count < MAX_STATES) count++;
  }

  // --- Aplicación de snapshot (interpolado o exacto) ---
  function safeElevation(ctx, x, y, z) {
    if (!ctx || !ctx.track || !ctx.track.query || !ctx.physics) return y;
    var q = ctx.track.query(x, z);
    if (q && isFinite(q.elevation)) {
      var sp = ctx.physics.spec || {};
      var minSafeY = q.elevation + ((sp.suspRestLen || 0.5) - 0.12) + (sp.wheelRadius || 0.33) - (sp.suspAttachY || 0);
      if (y < minSafeY) return minSafeY;
    }
    return y;
  }

  function applyInterpolatedPose(sA, sB, f, fullPhysics) {
    var ctx = getEngineCtx();
    if (!ctx || !ctx.physics || !sA) return;
    var phys = ctx.physics;
    var b = sB || sA;

    var px = lerp(sA.px, b.px, f);
    var py = lerp(sA.py, b.py, f);
    var pz = lerp(sA.pz, b.pz, f);
    if (fullPhysics) py = safeElevation(ctx, px, py, pz);
    phys.pos.set(px, py, pz);

    phys.heading = lerpAngle(sA.heading, b.heading, f);
    phys.pitch = lerp(sA.pitch, b.pitch, f);
    phys.roll = lerp(sA.roll, b.roll, f);
    if (phys.quat) {
      if (_qA && _qB) {
        _qA.set(sA.qx, sA.qy, sA.qz, sA.qw);
        _qB.set(b.qx, b.qy, b.qz, b.qw);
        phys.quat.copy(_qA).slerp(_qB, f);
      } else if (_eul) {
        _eul.set(phys.pitch, phys.heading, phys.roll, "YXZ");
        phys.quat.setFromEuler(_eul);
      }
    }

    phys.speedMs = lerp(sA.speedMs, b.speedMs, f);
    phys.speedKmh = phys.speedMs * 3.6;
    phys.steerAngle = lerp(sA.steerAngle, b.steerAngle, f);
    phys.rpm = lerp(sA.rpm, b.rpm, f);
    phys.gear = f < 0.5 ? sA.gear : b.gear;
    phys.turboBar = lerp(sA.turboBar, b.turboBar, f);

    if (phys.wheels) {
      for (var wi = 0; wi < 4; wi++) {
        var wh = phys.wheels[wi];
        if (!wh) continue;
        wh.spinAngle = lerp(sA.wSpin[wi], b.wSpin[wi], f);
        wh.compression = lerp(sA.wComp[wi], b.wComp[wi], f);
        if (fullPhysics) wh.omega = lerp(sA.wOmega[wi], b.wOmega[wi], f);
      }
    }

    if (fullPhysics) {
      phys.vel.set(lerp(sA.vx, b.vx, f), lerp(sA.vy, b.vy, f), lerp(sA.vz, b.vz, f));
      phys.yawRate = lerp(sA.yawRate, b.yawRate, f);
      phys.pitchRate = lerp(sA.pitchRate, b.pitchRate, f);
      phys.rollRate = lerp(sA.rollRate, b.rollRate, f);
      phys.forwardSpeed = lerp(sA.forwardSpeed, b.forwardSpeed, f);
      phys.lateralSpeed = lerp(sA.lateralSpeed, b.lateralSpeed, f);
      phys.shiftCooldown = lerp(sA.shiftCooldown, b.shiftCooldown, f);
      var near = f < 0.5 ? sA : b;
      phys.grounded = near.grounded;
      phys.groundedCount = near.groundedCount;
      phys.airTime = near.airTime;
      phys.isFlipped = near.isFlipped;
      phys.flipTimer = near.flipTimer;
      if (phys.angVel) phys.angVel.set(0, phys.yawRate, 0);
      if (phys.prevVel) phys.prevVel.copy(phys.vel);
      phys.impactCooldown = 0.28;
    }

    if (ctx.carVisual) {
      if (ctx.carVisual.chassisGroup) {
        ctx.carVisual.chassisGroup.position.copy(phys.pos);
        if (phys.quat) ctx.carVisual.chassisGroup.quaternion.copy(phys.quat);
      }
      if (ctx.carVisual.updateVisuals) {
        ctx.carVisual.updateVisuals(phys, _idleInput);
      }
    }

    // Rivales IA
    var AI = window.CMR.CircuitAI;
    if (AI && AI.getRacers) {
      var list = AI.getRacers();
      var nAi = Math.min(list ? list.length : 0, Math.min(sA.aiCount, b.aiCount));
      for (var i = 0; i < nAi; i++) {
        var r = list[i];
        var a = sA.ai[i];
        var bb = b.ai[i];
        r.x = lerp(a.x, bb.x, f);
        r.y = lerp(a.y, bb.y, f);
        r.z = lerp(a.z, bb.z, f);
        r.pitch = lerp(a.pitch, bb.pitch, f);
        r.yaw = lerpAngle(a.yaw, bb.yaw, f);
        r.roll = lerp(a.roll, bb.roll, f);
        r.bodyPitch = lerp(a.bodyPitch, bb.bodyPitch, f);
        r.steer = lerp(a.steer, bb.steer, f);
        r.wheelRot = lerp(a.wheelRot, bb.wheelRot, f);
        r.braking = f < 0.5 ? a.braking : bb.braking;
        if (fullPhysics) {
          r.dist = lerp(a.dist, bb.dist, f);
          r.lat = lerp(a.lat, bb.lat, f);
          r.targetLat = lerp(a.targetLat, bb.targetLat, f);
          r.speed = lerp(a.speed, bb.speed, f);
          r.latVel = lerp(a.latVel, bb.latVel, f);
          r.spinVel = lerp(a.spinVel, bb.spinVel, f);
          r.spinAngle = lerp(a.spinAngle, bb.spinAngle, f);
          r.offTrackTimer = lerp(a.offTrackTimer, bb.offTrackTimer, f);
          r.recoverTimer = lerp(a.recoverTimer, bb.recoverTimer, f);
          r.overtakeTimer = lerp(a.overtakeTimer, bb.overtakeTimer, f);
          r.launchTimer = lerp(a.launchTimer, bb.launchTimer, f);
        }
        if (AI.syncRacerVisual) AI.syncRacerVisual(r);
      }
      if (fullPhysics && AI.setPlayerCrossedStart) {
        AI.setPlayerCrossedStart(f < 0.5 ? sA.aiPlayerCrossed : b.aiPlayerCrossed);
      }
    }
  }

  // --- UI Efecto de Impacto y Aviso Inteligente ---
  function ensureImpactEls() {
    if (!impactFxEl) {
      impactFxEl = document.createElement("div");
      impactFxEl.id = "cmr-impact-fx";
      impactFxEl.className = "cr-impact-fx";
      document.body.appendChild(impactFxEl);
    }
    if (!impactHintEl) {
      impactHintEl = document.createElement("div");
      impactHintEl.id = "cmr-fb-impact-hint";
      impactHintEl.className = "cr-fb-impact-hint hidden";
      impactHintEl.setAttribute("role", "status");
      impactHintEl.innerHTML = '<span class="cr-fb-impact-dot"></span><span>IMPACTO FUERTE — PRESIONÁ <kbd>[B]</kbd> PARA FLASHBACK</span>';
      impactHintEl.addEventListener("click", function () { open(); });
      document.body.appendChild(impactHintEl);
    }
  }

  function hideImpactEffects() {
    clearTimeout(impactFxTimer);
    clearTimeout(impactHintTimer);
    impactFxTimer = null;
    impactHintTimer = null;
    document.body.classList.remove("cr-impact-hit");
    if (impactFxEl) impactFxEl.classList.remove("is-active");
    if (impactHintEl) impactHintEl.classList.add("hidden");
  }

  function triggerStrongImpact() {
    var now = Date.now();
    if (now - lastImpactMs < IMPACT_COOLDOWN_MS) return;
    lastImpactMs = now;
    ensureImpactEls();

    document.body.classList.remove("cr-impact-hit");
    impactFxEl.classList.remove("is-active");
    // Forzar reflow leve para reiniciar la animación en impactos consecutivos
    void impactFxEl.offsetWidth;
    document.body.classList.add("cr-impact-hit");
    impactFxEl.classList.add("is-active");
    clearTimeout(impactFxTimer);
    impactFxTimer = setTimeout(function () {
      document.body.classList.remove("cr-impact-hit");
      if (impactFxEl) impactFxEl.classList.remove("is-active");
    }, IMPACT_FX_MS);

    if (remaining > 0 && !isOpen) {
      impactHintEl.classList.remove("hidden");
      clearTimeout(impactHintTimer);
      impactHintTimer = setTimeout(function () {
        if (impactHintEl) impactHintEl.classList.add("hidden");
      }, IMPACT_HINT_MS);
    }
  }

  // --- UI Overlay de Rebobinado ---
  function bindHoldButton(btn, isRewind) {
    if (!btn) return;
    var activePid = null;
    var downAt = 0;

    function start(e) {
      e.preventDefault();
      activePid = e.pointerId;
      downAt = Date.now();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      btn.classList.add("is-down");
      dirtyFrames = 4;
      if (isRewind) { rewHeld = true; scrubCursor = Math.max(0, scrubCursor - 2); }
      else { fwdHeld = true; scrubCursor = Math.min(count - 1, scrubCursor + 2); }
    }
    function stop(e) {
      if (activePid !== null && e.pointerId !== undefined && e.pointerId !== activePid) return;
      if (activePid !== null && (Date.now() - downAt) < 200) {
        scrubCursor = clamp(scrubCursor + (isRewind ? -4 : 4), 0, Math.max(0, count - 1));
        dirtyFrames = 4;
      }
      activePid = null;
      btn.classList.remove("is-down");
      if (isRewind) rewHeld = false;
      else fwdHeld = false;
    }

    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", stop);
    btn.addEventListener("pointercancel", stop);
    btn.addEventListener("lostpointercapture", stop);
  }

  function scrubFromClientX(clientX) {
    if (!trackEl || count < 2) return;
    var rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    var fracAxis = clamp((clientX - rect.left) / rect.width, 0, 1);
    var targetRelSec = -MAX_WINDOW_SEC * (1 - fracAxis); // -8.0 .. 0.0
    var newestT = getSlot(count - 1).recTime;
    var oldestT = getSlot(0).recTime;
    var targetAbsT = clamp(newestT + targetRelSec, oldestT, newestT);
    var span = Math.max(0.001, newestT - oldestT);
    scrubCursor = clamp(((targetAbsT - oldestT) / span) * (count - 1), 0, count - 1);
    dirtyFrames = 4;
  }

  function buildOverlay() {
    if (overlayEl) return;
    overlayEl = document.createElement("div");
    overlayEl.id = "cmr-flashback-overlay";
    overlayEl.className = "hidden";
    overlayEl.innerHTML = [
      '<div class="cr-fb-vignette" aria-hidden="true"></div>',
      '<div class="cr-fb-panel" role="dialog" aria-modal="true" aria-label="Flashback rebobinado">',
      '  <div class="cr-fb-head">',
      '    <div class="cr-fb-brand">',
      '      <span class="cr-fb-dot"></span>',
      '      <span class="cr-fb-title">FLASHBACK // REBOBINADO</span>',
      '    </div>',
      '    <div class="cr-fb-meta" id="cr-fb-meta">00:00.00 · 0 KM/H</div>',
      '    <div class="cr-fb-uses">',
      '      <span class="cr-fb-pips" id="cr-fb-uses-pips"><i></i><i></i><i></i></span>',
      '      <strong id="cr-fb-uses-txt">3/3</strong>',
      '    </div>',
      '  </div>',
      '  <div class="cr-fb-timeline-wrap">',
      '    <div class="cr-fb-track" id="cr-fb-track">',
      '      <div class="cr-fb-range-fill" id="cr-fb-range-fill"></div>',
      '      <div class="cr-fb-play-fill" id="cr-fb-play-fill"></div>',
      '      <div class="cr-fb-playhead" id="cr-fb-playhead"><span id="cr-fb-offset">0.0s</span></div>',
      '    </div>',
      '    <div class="cr-fb-ticks"><span>-8.0s</span><span>-4.0s</span><span>0.0s</span></div>',
      '  </div>',
      '  <div class="cr-fb-actions">',
      '    <button type="button" class="cr-fb-btn" id="btn-fb-rew"><span>&laquo; REBOBINAR</span><kbd>A / &larr;</kbd></button>',
      '    <button type="button" class="cr-fb-btn" id="btn-fb-fwd"><span>AVANZAR &raquo;</span><kbd>D / &rarr;</kbd></button>',
      '    <button type="button" class="cr-fb-btn cancel" id="btn-fb-cancel"><span>CANCELAR</span><kbd>ESC</kbd></button>',
      '    <button type="button" class="cr-fb-btn primary" id="btn-fb-resume"><span>REANUDAR AQUÍ</span><kbd>ENTER / ESPACIO</kbd></button>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.appendChild(overlayEl);

    trackEl = document.getElementById("cr-fb-track");
    rangeFillEl = document.getElementById("cr-fb-range-fill");
    playFillEl = document.getElementById("cr-fb-play-fill");
    playheadEl = document.getElementById("cr-fb-playhead");
    offsetEl = document.getElementById("cr-fb-offset");
    metaEl = document.getElementById("cr-fb-meta");
    usesTxtEl = document.getElementById("cr-fb-uses-txt");
    usesPipsEl = document.getElementById("cr-fb-uses-pips");
    btnRewEl = document.getElementById("btn-fb-rew");
    btnFwdEl = document.getElementById("btn-fb-fwd");

    bindHoldButton(btnRewEl, true);
    bindHoldButton(btnFwdEl, false);
    document.getElementById("btn-fb-cancel").addEventListener("click", function () { cancel(); });
    document.getElementById("btn-fb-resume").addEventListener("click", function () { confirmResume(); });

    trackEl.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      dragPointerId = e.pointerId;
      try { trackEl.setPointerCapture(e.pointerId); } catch (err) {}
      scrubFromClientX(e.clientX);
    });
    trackEl.addEventListener("pointermove", function (e) {
      if (e.pointerId !== dragPointerId) return;
      e.preventDefault();
      scrubFromClientX(e.clientX);
    });
    function endDrag(e) {
      if (e.pointerId !== dragPointerId) return;
      dragPointerId = null;
    }
    trackEl.addEventListener("pointerup", endDrag);
    trackEl.addEventListener("pointercancel", endDrag);
    trackEl.addEventListener("lostpointercapture", endDrag);
  }

  function updateTimelineUI(slotA, slotB, f) {
    if (!overlayEl || count < 1) return;
    var newestT = getSlot(count - 1).recTime;
    var oldestT = getSlot(0).recTime;
    var recSec = Math.max(0, Math.min(MAX_WINDOW_SEC, newestT - oldestT));
    var curT = lerp(slotA.recTime, (slotB || slotA).recTime, f);
    var relSec = Math.max(-MAX_WINDOW_SEC, Math.min(0, curT - newestT));

    var startPct = ((MAX_WINDOW_SEC - recSec) / MAX_WINDOW_SEC) * 100;
    var curPct = ((MAX_WINDOW_SEC + relSec) / MAX_WINDOW_SEC) * 100;
    startPct = clamp(startPct, 0, 100);
    curPct = clamp(curPct, startPct, 100);

    if (rangeFillEl) {
      rangeFillEl.style.left = startPct.toFixed(2) + "%";
      rangeFillEl.style.width = (100 - startPct).toFixed(2) + "%";
    }
    if (playFillEl) {
      playFillEl.style.left = startPct.toFixed(2) + "%";
      playFillEl.style.width = Math.max(0, curPct - startPct).toFixed(2) + "%";
    }
    if (playheadEl) {
      playheadEl.style.left = curPct.toFixed(2) + "%";
    }
    if (offsetEl) {
      offsetEl.textContent = (relSec <= -0.05 ? relSec.toFixed(1) : "0.0") + "s";
    }

    var near = f < 0.5 ? slotA : (slotB || slotA);
    if (metaEl) {
      var tDisp = near.timing.circuitMode ? near.timing.circuitLapTime : near.timing.stageTime;
      var spdDisp = Math.round(lerp(slotA.speedMs, (slotB || slotA).speedMs, f) * 3.6);
      metaEl.textContent = formatTime(tDisp) + " · " + spdDisp + " KM/H";
    }
    if (usesTxtEl) usesTxtEl.textContent = remaining + "/" + MAX_FLASHBACKS;
    if (usesPipsEl) {
      var pips = usesPipsEl.children;
      for (var i = 0; i < pips.length; i++) {
        pips[i].classList.toggle("on", i < remaining);
      }
    }
  }

  function closeInternal() {
    isOpen = false;
    rewHeld = false;
    fwdHeld = false;
    holdDur = 0;
    dragPointerId = null;
    if (btnRewEl) btnRewEl.classList.remove("is-down");
    if (btnFwdEl) btnFwdEl.classList.remove("is-down");
    if (overlayEl) overlayEl.classList.add("hidden");
    document.body.classList.remove("cr-flashback-open");
    var ctx = getEngineCtx();
    if (ctx && ctx.setFlashbackMode) ctx.setFlashbackMode(false);
    if (window.CMR.Input && window.CMR.Input.releaseAll) window.CMR.Input.releaseAll();
    if (window.CMR.TouchControls && window.CMR.TouchControls.sync) window.CMR.TouchControls.sync();
  }

  // --- API Principal: abrir, actualizar, reanudar, cancelar ---
  function open() {
    var ctx = getEngineCtx();
    if (!ctx || !isActivelyDriving()) return false;
    if (remaining <= 0) {
      if (ctx.showToast) ctx.showToast("SIN FLASHBACKS DISPONIBLES (0/" + MAX_FLASHBACKS + ")");
      return false;
    }
    if (getRecordedSeconds() < (MIN_RECORDED_SEC - 0.02)) {
      if (ctx.showToast) ctx.showToast("FLASHBACK — CONDUCÍ AL MENOS 1s");
      return false;
    }

    hideImpactEffects();
    captureIntoSlot(entrySnap);
    if (sampleAccum > 0.001 || count === 0) {
      pushSnapshot();
      sampleAccum = 0;
    } else {
      captureIntoSlot(getSlot(count - 1));
    }

    isOpen = true;
    dirtyFrames = 4;
    scrubCursor = count - 1;
    smoothCursor = count - 1;
    lastPreviewIdx = count - 1;
    rewHeld = false;
    fwdHeld = false;
    holdDur = 0;

    if (window.CMR.Input && window.CMR.Input.releaseAll) window.CMR.Input.releaseAll();
    if (window.CMR.TouchControls && window.CMR.TouchControls.releaseAll) window.CMR.TouchControls.releaseAll();

    buildOverlay();
    overlayEl.classList.remove("hidden");
    document.body.classList.add("cr-flashback-open");
    if (ctx.setFlashbackMode) ctx.setFlashbackMode(true);

    var curSlot = getSlot(count - 1);
    updateTimelineUI(curSlot, curSlot, 0);
    emitState();
    return true;
  }

  function update(dt) {
    if (!isOpen || count < 1) return;
    var stepDt = Math.min(0.05, Math.max(0, dt || 0.016));
    var dir = (fwdHeld ? 1 : 0) - (rewHeld ? 1 : 0);
    if (dir !== 0) {
      holdDur += stepDt;
      var rate = 44 + Math.min(28, holdDur * 22); // ~2.2x -> ~3.6x tiempo real
      scrubCursor = clamp(scrubCursor + dir * rate * stepDt, 0, count - 1);
    } else {
      holdDur = 0;
    }

    var moving = (rewHeld || fwdHeld || dragPointerId !== null || Math.abs(scrubCursor - smoothCursor) > 0.001);
    if (moving) {
      dirtyFrames = 3;
    } else if (dirtyFrames > 0) {
      dirtyFrames--;
    } else {
      return;
    }

    if (Math.abs(scrubCursor - smoothCursor) < 0.002) {
      smoothCursor = scrubCursor;
    } else {
      smoothCursor += (scrubCursor - smoothCursor) * Math.min(1, stepDt * 24);
    }

    var i0 = Math.floor(smoothCursor);
    var i1 = Math.min(count - 1, i0 + 1);
    var f = smoothCursor - i0;
    var sA = getSlot(i0);
    var sB = getSlot(i1);

    applyInterpolatedPose(sA, sB, f, false);

    var ctx = getEngineCtx();
    if (ctx && ctx.camRig) {
      ctx.camRig.shakeTime = 0;
      ctx.camRig.shakeMag = 0;
      ctx.camRig.update(Math.min(0.05, stepDt * 3.0), ctx.physics, false, ctx.track ? ctx.track.query : null);
    }

    var nearest = Math.round(smoothCursor);
    if (nearest !== lastPreviewIdx) {
      lastPreviewIdx = nearest;
      var ns = getSlot(nearest);
      if (window.CMR.DamageSystem && window.CMR.DamageSystem.restoreState) {
        window.CMR.DamageSystem.restoreState(ns.dmg);
      }
      if (window.CMR.StageManager && window.CMR.StageManager.restoreTimingState) {
        window.CMR.StageManager.restoreTimingState(ns.timing, true);
      }
      if (ctx && ctx.setEngineLapMeta) ctx.setEngineLapMeta(ns.engMeta);
      if (ctx && ctx.refreshHudStatic) ctx.refreshHudStatic();
    }

    updateTimelineUI(sA, sB, f);
  }

  function confirmResume() {
    if (!isOpen || count < 1) return;
    var ctx = getEngineCtx();
    if (!ctx || !ctx.physics) { closeInternal(); return; }

    var i0 = Math.floor(smoothCursor);
    var i1 = Math.min(count - 1, i0 + 1);
    var f = smoothCursor - i0;
    var sA = getSlot(i0);
    var sB = getSlot(i1);
    var nearest = Math.round(smoothCursor);
    var ns = getSlot(nearest);

    applyInterpolatedPose(sA, sB, f, true);
    if (window.CMR.DamageSystem && window.CMR.DamageSystem.restoreState) {
      window.CMR.DamageSystem.restoreState(ns.dmg);
    }
    if (window.CMR.StageManager && window.CMR.StageManager.restoreTimingState) {
      window.CMR.StageManager.restoreTimingState(ns.timing, false);
    }
    if (ctx.setEngineLapMeta) ctx.setEngineLapMeta(ns.engMeta);

    var qNow = (ctx.track && ctx.track.query) ? ctx.track.query(ctx.physics.pos.x, ctx.physics.pos.z) : null;
    if (window.CMR.CircuitAI && window.CMR.CircuitAI.sanitizeAfterFlashback) {
      window.CMR.CircuitAI.sanitizeAfterFlashback(ctx.physics, qNow);
    }

    // Truncar snapshots posteriores al punto reanudado sin reasignar el array
    var keepCount = Math.max(1, Math.floor(smoothCursor) + 1);
    var baseOld = oldestPhys();
    head = (baseOld + keepCount) % MAX_STATES;
    count = keepCount;
    var tailSlot = getSlot(count - 1);
    recClock = tailSlot.recTime;
    sampleAccum = 0;
    captureIntoSlot(tailSlot);

    remaining = Math.max(0, remaining - 1);
    lastImpactMs = Date.now();
    prevSpeedMs = ctx.physics.speedMs || 0;

    closeInternal();
    if (ctx.camRig) {
      ctx.camRig.shakeTime = 0;
      ctx.camRig.shakeMag = 0;
      ctx.camRig.snapTo(ctx.physics);
    }
    if (ctx.refreshHudStatic) ctx.refreshHudStatic();
    if (ctx.showToast) ctx.showToast("FLASHBACK APLICADO (" + remaining + "/" + MAX_FLASHBACKS + ")");

    emitState();
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("flashback:applied", {
        remaining: remaining,
        stageTime: (window.CMR.StageManager && window.CMR.StageManager.getStageTime) ? window.CMR.StageManager.getStageTime() : 0
      });
    }
  }

  function cancel() {
    if (!isOpen) return;
    cancelGuardFrames = 6;
    cancelGuardUntil = Date.now() + 350;
    var ctx = getEngineCtx();
    if (ctx && ctx.physics) {
      applyInterpolatedPose(entrySnap, entrySnap, 0, true);
      if (window.CMR.DamageSystem && window.CMR.DamageSystem.restoreState) {
        window.CMR.DamageSystem.restoreState(entrySnap.dmg);
      }
      if (window.CMR.StageManager && window.CMR.StageManager.restoreTimingState) {
        window.CMR.StageManager.restoreTimingState(entrySnap.timing, false);
      }
      if (ctx.setEngineLapMeta) ctx.setEngineLapMeta(entrySnap.engMeta);
      prevSpeedMs = ctx.physics.speedMs || 0;
    }
    closeInternal();
    if (ctx && ctx.camRig && ctx.physics) {
      ctx.camRig.shakeTime = 0;
      ctx.camRig.shakeMag = 0;
      ctx.camRig.snapTo(ctx.physics);
    }
    if (ctx && ctx.refreshHudStatic) ctx.refreshHudStatic();
    emitState();
  }

  function resetForStage(preserved) {
    hideImpactEffects();
    prevSpeedMs = null;
    cancelGuardFrames = 0;
    cancelGuardUntil = 0;
    escLatch = false;
    dirtyFrames = 0;
    if (isOpen) closeInternal();
    if (!preserved) {
      remaining = MAX_FLASHBACKS;
      head = 0;
      count = 0;
      sampleAccum = 0;
      recClock = 0;
    }
    emitState();
  }

  // --- Loop de grabación a 20 Hz + desaceleración brusca ---
  function onFrame(payload) {
    if (!payload || !payload.physics) return;
    if (!isActivelyDriving()) {
      prevSpeedMs = null;
      return;
    }
    if (cancelGuardFrames > 0) cancelGuardFrames--;
    var phys = payload.physics;
    var dt = Math.min(0.1, Math.max(0, payload.dt || 0.016));

    if (prevSpeedMs !== null && dt > 0 && dt < 0.12 && (prevSpeedMs - phys.speedMs) >= SUDDEN_DECEL_MS) {
      triggerStrongImpact();
    }
    prevSpeedMs = phys.speedMs || 0;

    if (count === 0) {
      recClock = 0;
      sampleAccum = 0;
      pushSnapshot();
    } else {
      sampleAccum += dt;
      recClock += dt;
      if (sampleAccum >= SAMPLE_INTERVAL) {
        sampleAccum = Math.min(SAMPLE_INTERVAL, sampleAccum - SAMPLE_INTERVAL);
        pushSnapshot();
      }
    }

    var availNow = (remaining > 0 && getRecordedSeconds() >= (MIN_RECORDED_SEC - 0.02));
    if (availNow !== lastAvail) emitState();
  }

  // --- Teclado en FASE DE CAPTURA (evita conflitos con codriver.js KeyB y pausa ESC) ---
  var BLOCKED_WHILE_OPEN = {
    Escape: 1, Enter: 1, NumpadEnter: 1, Space: 1,
    KeyA: 1, ArrowLeft: 1, KeyD: 1, ArrowRight: 1,
    KeyB: 1, Backspace: 1, KeyW: 1, KeyS: 1, ArrowUp: 1, ArrowDown: 1,
    KeyR: 1, KeyC: 1, KeyP: 1, KeyN: 1, F8: 1, F9: 1,
    KeyM: 1, KeyT: 1, KeyG: 1
  };

  function isEditableTarget() {
    var el = document.activeElement;
    if (!el || !el.tagName) return false;
    var t = el.tagName.toUpperCase();
    return (t === "INPUT" || t === "TEXTAREA" || t === "SELECT");
  }

  function onKeyDownCapture(e) {
    if (isEditableTarget()) return;
    var code = e.code || "";
    var key = e.key || "";
    var isEsc = (code === "Escape" || key === "Escape" || key === "Esc");

    if (!isOpen && isEsc && isCancelGuarded()) {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return;
    }

    if (isOpen) {
      if (key !== "Tab" && code !== "F12") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
      if (code === "KeyA" || code === "ArrowLeft" || key === "a" || key === "A" || key === "ArrowLeft") {
        rewHeld = true;
        dirtyFrames = 4;
        if (!e.repeat) scrubCursor = Math.max(0, scrubCursor - 2);
      } else if (code === "KeyD" || code === "ArrowRight" || key === "d" || key === "D" || key === "ArrowRight") {
        fwdHeld = true;
        dirtyFrames = 4;
        if (!e.repeat) scrubCursor = Math.min(Math.max(0, count - 1), scrubCursor + 2);
      } else if (!e.repeat && (code === "Space" || code === "Enter" || code === "NumpadEnter" || key === " " || key === "Enter")) {
        confirmResume();
      } else if (isEsc) {
        escLatch = true;
        cancelGuardFrames = 6;
        cancelGuardUntil = Date.now() + 350;
        if (!e.repeat) cancel();
      }
      return;
    }

    if ((code === "KeyB" || code === "Backspace" || key === "b" || key === "B" || key === "Backspace") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (!isInMenus()) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        if (!e.repeat && isActivelyDriving()) {
          open();
        }
      }
    }
  }

  function onKeyUpCapture(e) {
    var code = e.code || "";
    var key = e.key || "";
    var isEsc = (code === "Escape" || key === "Escape" || key === "Esc");
    if (isEsc && (isOpen || isCancelGuarded())) {
      escLatch = false;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return;
    }
    if (!isOpen) return;
    if (code === "KeyA" || code === "ArrowLeft" || key === "a" || key === "A" || key === "ArrowLeft") {
      rewHeld = false;
      e.stopPropagation();
    } else if (code === "KeyD" || code === "ArrowRight" || key === "d" || key === "D" || key === "ArrowRight") {
      fwdHeld = false;
      e.stopPropagation();
    }
  }

  window.addEventListener("keydown", onKeyDownCapture, true);
  window.addEventListener("keyup", onKeyUpCapture, true);
  window.addEventListener("resize", function () { if (isOpen) dirtyFrames = 4; });
  window.addEventListener("blur", function () { rewHeld = false; fwdHeld = false; dragPointerId = null; escLatch = false; });

  // --- Registro público y eventos ---
  window.CMR.Flashback = {
    MAX_FLASHBACKS: MAX_FLASHBACKS,
    open: open,
    close: cancel,
    cancel: cancel,
    confirm: confirmResume,
    update: update,
    isOpen: function () { return isOpen; },
    wasJustCancelled: isCancelGuarded,
    needsRender: function () {
      return !isOpen || dirtyFrames > 0 || rewHeld || fwdHeld || dragPointerId !== null || Math.abs(scrubCursor - smoothCursor) > 0.001;
    },
    isSettling: function () {
      return isOpen && dirtyFrames > 0 && dirtyFrames <= 2;
    },
    canOpen: canOpen,
    getRemaining: function () { return remaining; },
    getMax: function () { return MAX_FLASHBACKS; },
    getRecordedSeconds: getRecordedSeconds,
    getState: function () {
      return {
        remaining: remaining,
        max: MAX_FLASHBACKS,
        recordedSec: getRecordedSeconds(),
        available: canOpen(),
        isOpen: isOpen
      };
    },
    triggerImpactFx: triggerStrongImpact
  };

  if (window.CMR.Events) {
    window.CMR.Events.on("engine:ready", function (ctx) {
      ctxRef = ctx;
      ensureImpactEls();
      emitState();
    });
    window.CMR.Events.on("engine:frame", onFrame);
    window.CMR.Events.on("stage:loaded", function (data) {
      resetForStage(!!(data && data.preserved));
    });
    window.CMR.Events.on("physics:impact", function (d) {
      if (!isActivelyDriving() || !d || d.soft) return;
      if ((d.speed || 0) >= STRONG_IMPACT_SPEED) triggerStrongImpact();
    });
    window.CMR.Events.on("input:flashback", function () {
      if (isOpen) return;
      if (isActivelyDriving()) open();
    });
    window.CMR.Events.on("engine:pauseChanged", function (st) {
      if (st && (st.paused || st.photo || st.replay) && !isOpen) {
        hideImpactEffects();
      }
    });
  }
})();
