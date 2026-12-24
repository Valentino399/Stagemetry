/* ==========================================================
   CMR 04 PRO v2.1 — Input Manager (Teclado Ágil + Gamepad)
   Respuesta rápida al doblar con teclado y contra-volanteo directo.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var keys = {};
  var prevButtons = {};
  var splitMode = false;
  var touchSteerVal = null; // null = inactivo; -1..+1 cuando el deslizador táctil está en uso
  var touchActiveNow = false;
  var smoothedSteer = 0;
  var smoothedThrottle = 0;
  var smoothedBrake = 0;
  var smoothedSteer2 = 0;
  var smoothedThrottle2 = 0;
  var smoothedBrake2 = 0;

  var state = {
    throttle: 0,
    brake: 0,
    steer: 0,        // -1 = Izquierda, +1 = Derecha
    handbrake: 0,
    lookBack: false,
    mode: "TECLADO"
  };
  var state2 = {
    throttle: 0,
    brake: 0,
    steer: 0,
    handbrake: 0,
    lookBack: false,
    mode: "TECLADO"
  };

  function onKeyDown(e) {
    if (e.repeat) return;
    var code = e.code;
    keys[code] = true;

    if (code === "Space" || code === "ArrowUp" || code === "ArrowDown" ||
        code === "ArrowLeft" || code === "ArrowRight") {
      e.preventDefault();
    }

    var ev = window.CMR.Events;
    var tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
    if (splitMode && tag !== "INPUT" && tag !== "TEXTAREA") {
      if (code === "Backspace") e.preventDefault();
      if (code === "Numpad0" || code === "Period") ev.emit("input:cameraNextP2");
      if (code === "Backspace" || code === "NumpadEnter") ev.emit("input:resetCarP2");
    }
    if (code === "KeyC") ev.emit("input:cameraNext");
    if (code === "KeyR") ev.emit("input:resetCar");
    if (code === "KeyM") ev.emit("input:toggleTransmission");
    if (code === "KeyX") ev.emit("input:toggleAbs");
    if (code === "KeyZ") ev.emit("input:toggleHandlingMode");
    if (code === "KeyE" || code === "ShiftLeft") ev.emit("input:gearUp");
    if (code === "KeyQ" || code === "ControlLeft") ev.emit("input:gearDown");
    if (code === "KeyT") ev.emit("input:toggleTelemetry");
    if (code === "KeyH") ev.emit("input:toggleHelp");
    if (code === "Digit1") ev.emit("input:teleportZone", "gravel");
    if (code === "Digit2") ev.emit("input:teleportZone", "tarmac");
    if (code === "Digit3") ev.emit("input:teleportZone", "snow");
    if (code === "Digit4") ev.emit("input:teleportZone", "speed");
    if (code === "Escape") {
      e.preventDefault();
      if (document.activeElement && document.activeElement.blur) {
        try { document.activeElement.blur(); } catch (errBlur) {}
      }
      ev.emit("input:pause");
    }
  }

  function onKeyUp(e) { keys[e.code] = false; }

  function applyDeadzone(val, dz) {
    if (Math.abs(val) < dz) return 0;
    var s = val < 0 ? -1 : 1;
    var n = (Math.abs(val) - dz) / (1 - dz);
    return s * Math.pow(n, 1.25);
  }

  function pollGamepads() {
    var out = [];
    if (!navigator.getGamepads) return out;
    var pads = navigator.getGamepads();
    for (var i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) out.push(pads[i]);
    }
    return out;
  }

  function pollGamepad() {
    var list = pollGamepads();
    return list.length ? list[0] : null;
  }

  function buttonEdge(pad, idx, eventName, prefix) {
    var pressed = !!(pad.buttons[idx] && pad.buttons[idx].pressed);
    var k = (prefix || "p0") + "_b_" + idx;
    if (pressed && !prevButtons[k]) window.CMR.Events.emit(eventName);
    prevButtons[k] = pressed;
  }

  function approach(cur, target, rate, dt) {
    var d = target - cur;
    var step = rate * dt;
    if (Math.abs(d) <= step) return target;
    return cur + Math.sign(d) * step;
  }

  window.CMR.Input = {
    state: state,
    state2: state2,
    setSplitMode: function (flag) {
      splitMode = !!flag;
      smoothedSteer = smoothedThrottle = smoothedBrake = 0;
      smoothedSteer2 = smoothedThrottle2 = smoothedBrake2 = 0;
      prevButtons = {};
    },
    isSplitMode: function () { return splitMode; },
    updateSplit: function (dt, speedKmh1, speedKmh2) {
      var pads = pollGamepads();
      // --- P1: WASD + Space + KeyV or pads[0] ---
      var t1 = keys["KeyW"] ? 1 : 0;
      var b1 = keys["KeyS"] ? 1 : 0;
      var l1 = keys["KeyA"] ? 1 : 0;
      var r1 = keys["KeyD"] ? 1 : 0;
      var h1 = keys["Space"] ? 1 : 0;
      smoothedThrottle = approach(smoothedThrottle, t1, t1 ? 10.5 : 14.0, dt);
      smoothedBrake    = approach(smoothedBrake,    b1, b1 ? 11.0 : 16.0, dt);
      var raw1 = r1 - l1;
      var sf1 = (speedKmh1 <= 260) ? Math.max(0.68, 1.0 - (speedKmh1 / 260) * 0.32) : Math.max(0.42, 0.68 - ((speedKmh1 - 260) / 140) * 0.26);
      var sr1 = raw1 !== 0 ? (11.5 * sf1) : 14.5;
      if (raw1 !== 0 && Math.sign(raw1) !== Math.sign(smoothedSteer)) sr1 *= 1.85;
      smoothedSteer = approach(smoothedSteer, raw1, sr1, dt);
      state.throttle = smoothedThrottle; state.brake = smoothedBrake; state.steer = smoothedSteer;
      state.handbrake = h1; state.lookBack = !!keys["KeyV"]; state.mode = "TECLADO";
      var pad1 = pads[0] || null;
      if (pad1) {
        var ax1 = applyDeadzone(pad1.axes[0] || 0, 0.11);
        var rt1 = pad1.buttons[7] ? pad1.buttons[7].value : 0;
        var lt1 = pad1.buttons[6] ? pad1.buttons[6].value : 0;
        var ba1 = pad1.buttons[0] && pad1.buttons[0].pressed ? 1 : 0;
        var bb1 = pad1.buttons[1] && pad1.buttons[1].pressed ? 1 : 0;
        var bx1 = pad1.buttons[2] && pad1.buttons[2].pressed ? 1 : 0;
        buttonEdge(pad1, 3, "input:cameraNext", "p0");
        buttonEdge(pad1, 8, "input:resetCar", "p0");
        if (Math.abs(ax1) > 0.02 || rt1 > 0.05 || lt1 > 0.05 || ba1 || bb1 || bx1) {
          state.steer = ax1; state.throttle = Math.max(rt1, ba1); state.brake = Math.max(lt1, bx1);
          state.handbrake = bb1; state.lookBack = !!(pad1.buttons[10] && pad1.buttons[10].pressed);
          state.mode = "GAMEPAD 1";
        }
      }
      // --- P2: Arrows + ShiftRight + ControlRight/Slash or pads[1] ---
      var t2 = keys["ArrowUp"] ? 1 : 0;
      var b2 = keys["ArrowDown"] ? 1 : 0;
      var l2 = keys["ArrowLeft"] ? 1 : 0;
      var r2 = keys["ArrowRight"] ? 1 : 0;
      var h2 = keys["ShiftRight"] ? 1 : 0;
      smoothedThrottle2 = approach(smoothedThrottle2, t2, t2 ? 10.5 : 14.0, dt);
      smoothedBrake2    = approach(smoothedBrake2,    b2, b2 ? 11.0 : 16.0, dt);
      var raw2 = r2 - l2;
      var sf2 = (speedKmh2 <= 260) ? Math.max(0.68, 1.0 - (speedKmh2 / 260) * 0.32) : Math.max(0.42, 0.68 - ((speedKmh2 - 260) / 140) * 0.26);
      var sr2 = raw2 !== 0 ? (11.5 * sf2) : 14.5;
      if (raw2 !== 0 && Math.sign(raw2) !== Math.sign(smoothedSteer2)) sr2 *= 1.85;
      smoothedSteer2 = approach(smoothedSteer2, raw2, sr2, dt);
      state2.throttle = smoothedThrottle2; state2.brake = smoothedBrake2; state2.steer = smoothedSteer2;
      state2.handbrake = h2; state2.lookBack = !!(keys["ControlRight"] || keys["Slash"]); state2.mode = "TECLADO";
      var pad2 = pads[1] || null;
      if (pad2) {
        var ax2 = applyDeadzone(pad2.axes[0] || 0, 0.11);
        var rt2 = pad2.buttons[7] ? pad2.buttons[7].value : 0;
        var lt2 = pad2.buttons[6] ? pad2.buttons[6].value : 0;
        var ba2 = pad2.buttons[0] && pad2.buttons[0].pressed ? 1 : 0;
        var bb2 = pad2.buttons[1] && pad2.buttons[1].pressed ? 1 : 0;
        var bx2 = pad2.buttons[2] && pad2.buttons[2].pressed ? 1 : 0;
        buttonEdge(pad2, 3, "input:cameraNextP2", "p1");
        buttonEdge(pad2, 8, "input:resetCarP2", "p1");
        if (Math.abs(ax2) > 0.02 || rt2 > 0.05 || lt2 > 0.05 || ba2 || bb2 || bx2) {
          state2.steer = ax2; state2.throttle = Math.max(rt2, ba2); state2.brake = Math.max(lt2, bx2);
          state2.handbrake = bb2; state2.lookBack = !!(pad2.buttons[10] && pad2.buttons[10].pressed);
          state2.mode = "GAMEPAD 2";
        }
      }
      return { p1: state, p2: state2 };
    },
    // v5.4 / v5.26 — Teclas virtuales y dirección proporcional para controles táctiles (misma física!)
    setKey: function (code, down) {
      keys[code] = !!down;
      if (down) touchActiveNow = true;
    },
    setTouchSteer: function (val) {
      if (val === null || val === undefined || !isFinite(val)) {
        touchSteerVal = null;
      } else {
        touchSteerVal = Math.max(-1, Math.min(1, val));
        touchActiveNow = true;
      }
    },
    releaseAll: function () {
      keys = {};
      touchSteerVal = null;
      touchActiveNow = false;
    },
    init: function () {
      window.addEventListener("keydown", onKeyDown, { passive: false });
      window.addEventListener("keyup", onKeyUp);
      window.addEventListener("blur", function () { keys = {}; touchSteerVal = null; touchActiveNow = false; });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) { keys = {}; touchSteerVal = null; touchActiveNow = false; }
      });
    },
    update: function (dt, speedKmh) {
      var kbThr = (keys["KeyW"] || keys["ArrowUp"]) ? 1 : 0;
      var kbBrk = (keys["KeyS"] || keys["ArrowDown"]) ? 1 : 0;
      var kbL   = (keys["KeyA"] || keys["ArrowLeft"]) ? 1 : 0;
      var kbR   = (keys["KeyD"] || keys["ArrowRight"]) ? 1 : 0;
      var kbHbk = keys["Space"] ? 1 : 0;
      var kbBack = !!keys["KeyV"];

      // Rampa rápida de acelerador y freno
      smoothedThrottle = approach(smoothedThrottle, kbThr, kbThr ? 10.5 : 14.0, dt);
      smoothedBrake    = approach(smoothedBrake,    kbBrk, kbBrk ? 11.0 : 16.0, dt);

      // Dirección ágil (teclado o deslizador táctil proporcional con misma respuesta física!)
      var rawSteer = (touchSteerVal !== null) ? touchSteerVal : (kbR - kbL); // -1 izq, +1 der
      var speedFactor = (speedKmh <= 260)
        ? Math.max(0.68, 1.0 - (speedKmh / 260) * 0.32)
        : Math.max(0.42, 0.68 - ((speedKmh - 260) / 140) * 0.26);
      var steerRate = (touchSteerVal !== null)
        ? (16.0 * speedFactor)
        : (rawSteer !== 0 ? (11.5 * speedFactor) : 14.5);
      if (rawSteer !== 0 && Math.sign(rawSteer) !== Math.sign(smoothedSteer)) {
        steerRate *= 1.85; // contra-volanteo instantáneo
      }
      smoothedSteer = approach(smoothedSteer, rawSteer, steerRate, dt);

      var pad = pollGamepad();
      var padActive = false;
      if (pad) {
        var ax = applyDeadzone(pad.axes[0] || 0, 0.11);
        var rt = pad.buttons[7] ? pad.buttons[7].value : 0;
        var lt = pad.buttons[6] ? pad.buttons[6].value : 0;
        var a  = pad.buttons[0] && pad.buttons[0].pressed ? 1 : 0;
        var b  = pad.buttons[1] && pad.buttons[1].pressed ? 1 : 0;
        var x  = pad.buttons[2] && pad.buttons[2].pressed ? 1 : 0;

        buttonEdge(pad, 3, "input:cameraNext");
        buttonEdge(pad, 5, "input:gearUp");
        buttonEdge(pad, 4, "input:gearDown");
        buttonEdge(pad, 8, "input:resetCar");

        if (Math.abs(ax) > 0.02 || rt > 0.05 || lt > 0.05 || a || b || x) {
          padActive = true;
          state.mode = "GAMEPAD";
        }
        if (state.mode === "GAMEPAD") {
          state.steer = ax;
          state.throttle = Math.max(rt, a);
          state.brake = Math.max(lt, x);
          state.handbrake = b;
          state.lookBack = !!(pad.buttons[10] && pad.buttons[10].pressed);
        }
      }

      if (kbThr || kbBrk || kbL || kbR || kbHbk || touchSteerVal !== null) {
        state.mode = touchActiveNow ? "TÁCTIL" : "TECLADO";
      }
      if (state.mode === "TECLADO" || state.mode === "TÁCTIL" || !pad) {
        state.mode = padActive ? "GAMEPAD" : (touchActiveNow ? "TÁCTIL" : "TECLADO");
        if (!padActive) {
          state.steer = smoothedSteer;
          state.throttle = smoothedThrottle;
          state.brake = smoothedBrake;
          state.handbrake = kbHbk;
          state.lookBack = kbBack;
        }
      }

      return state;
    }
  };
})();
