/* ==========================================================
   Stagemetry v5.3 — Tracción delantera, trasera e integral
   Módulo puro (sin Three.js): reparte el peso entre ejes según
   la aceleración y dice cuánta fuerza puede poner cada tipo de
   tracción en el piso y cómo altera el giro del auto.
   Ficha del auto: driveType ("AWD" | "FWD" | "RWD"),
   frontWeight (0..1, peso sobre el eje delantero) y cgHeight (m).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  var LABELS = { AWD: "Integral", FWD: "Delantera", RWD: "Trasera" };

  function resolve(spec) {
    spec = spec || {};
    var t = String(spec.driveType || "AWD").toUpperCase();
    if (t === "4WD" || t === "4X4") t = "AWD";
    if (t !== "FWD" && t !== "RWD") t = "AWD";
    var rearBias = spec.centerDiffRearBias !== undefined ? spec.centerDiffRearBias : 0.5;
    return {
      type: t,
      label: LABELS[t],
      // Parte del par que va al eje delantero
      frontShare: t === "FWD" ? 1 : (t === "RWD" ? 0 : clamp(1 - rearBias, 0.2, 0.8)),
      frontWeight: clamp(spec.frontWeight !== undefined ? spec.frontWeight : 0.56, 0.35, 0.68),
      cgHeight: spec.cgHeight !== undefined ? spec.cgHeight : 0.50,
      wheelbase: spec.wheelbase || 2.55
    };
  }

  // Fracción del peso sobre cada eje. aLongG > 0 acelerando (carga atrás), < 0 frenando.
  function axleShares(d, aLongG) {
    var shift = clamp((d.cgHeight / d.wheelbase) * (aLongG || 0), -0.30, 0.30);
    var front = clamp(d.frontWeight - shift, 0.12, 0.88);
    return { front: front, rear: 1 - front };
  }

  // Fracción del peso total que sirve para traccionar.
  // Integral: los dos ejes. Delantera o trasera: sólo el eje motriz.
  function tractionShare(d, aLongG) {
    var sh = axleShares(d, aLongG);
    if (d.type === "FWD") return sh.front;
    if (d.type === "RWD") return sh.rear;
    return 1;
  }

  // Cómo cambia el comportamiento en curva.
  //   usage: fuerza pedida / fuerza que el piso aguanta (>1 = patina)
  //   Devuelve multiplicadores y un empuje de giro (signo = hacia donde apunta el volante).
  function cornering(d, throttle, usage, steerAbs, speedMs) {
    var out = { agility: 1, latGrip: 1, yawKick: 0, exitPull: 1, spin: 0 };
    var spd = clamp((speedMs - 4) / 14, 0, 1);
    var load = clamp(usage, 0, 1.6) * clamp(throttle, 0, 1);
    out.spin = clamp(usage - 1, 0, 1) * clamp(throttle, 0, 1);

    if (d.type === "FWD") {
      // Acelerando doblado, las delanteras traccionan y doblan a la vez: abre la trayectoria.
      out.agility = 1 - 0.34 * load * steerAbs * spd;
      // Soltando el gas el peso va adelante y la cola acompaña.
      if (throttle < 0.08 && steerAbs > 0.25) { out.agility = 1 + 0.14 * spd; out.latGrip = 0.90; }
      out.exitPull = 0.55;
    } else if (d.type === "RWD") {
      // Pasado de gas, las traseras pierden agarre lateral y la cola se va.
      var over = clamp(load - 0.62, 0, 1) * spd;
      out.latGrip = 1 - 0.46 * over;
      out.yawKick = 1.25 * over * steerAbs;
      out.agility = 1 + 0.10 * over;
      out.exitPull = 0;
    } else {
      // Integral: cuanto más par atrás, más rota acelerando.
      var rearShare = 1 - d.frontShare;
      out.agility = 1 + (rearShare - 0.5) * 0.30 * load * steerAbs;
    }
    return out;
  }

  window.CMR.Drivetrain = {
    resolve: resolve,
    axleShares: axleShares,
    tractionShare: tractionShare,
    cornering: cornering,
    LABELS: LABELS
  };
})();
