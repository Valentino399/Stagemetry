/* ==========================================================
   CMR 04 PRO v2.2 — Modelo de Neumáticos Pacejka Calibrado
   - En aceleración normal en curva, preserva el agarre lateral
     para que el auto muerda la trazada sin irse afuera.
   - Con freno de mano o bloqueo de frenos, libera el agarre lateral
     para rotar limpiamente en horquillas.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function magicFormula(x, B, C, D, E) {
    var bx = B * x;
    return D * Math.sin(C * Math.atan(bx - E * (bx - Math.atan(bx))));
  }

  function computeTireForces(vLong, vLat, omega, radius, fz, surf, gripMult, isFront, handbrakeActive) {
    if (fz <= 1.0) {
      return { fx: 0, fy: 0, slipRatio: 0, slipAngle: 0, combinedSlip: 0 };
    }

    var loadFactor = clamp(1.06 - 0.06 * (fz / 3200), 0.82, 1.10);
    var gMult = (gripMult || 1.0) * loadFactor;

    var maxFx = fz * surf.muLon * gMult;
    // Balance neutro-firme: eje trasero con leve margen extra de agarre lateral para estabilidad acelerando
    var maxFy = fz * surf.muLat * gMult * (isFront ? 1.04 : 1.14);

    var wheelSpeed = omega * radius;
    var denomLon = Math.max(Math.abs(vLong), Math.abs(wheelSpeed), 1.4);
    var slipRatio = clamp((wheelSpeed - vLong) / denomLon, -1.5, 1.5);

    var denomLat = Math.max(Math.abs(vLong), 1.5);
    var slipAngle = Math.atan2(-vLat, denomLat);

    var B = surf.pacejkaB || 8.0;
    var C = surf.pacejkaC || 1.32;
    var E = surf.pacejkaE !== undefined ? surf.pacejkaE : -0.45;

    var fxPure = magicFormula(slipRatio, B * 1.25, C, maxFx, Math.min(E, -0.50));
    var fyPure = magicFormula(slipAngle, B * (isFront ? 1.15 : 1.28), C, maxFy, E);

    var speedTotal = Math.hypot(vLong, vLat);
    if (speedTotal < 1.4) {
      var lowBlend = speedTotal / 1.4;
      var staticLat = clamp(-vLat * fz * 0.58, -maxFy, maxFy);
      fyPure = staticLat * (1 - lowBlend) + fyPure * lowBlend;
    }

    var nx = fxPure / (maxFx + 1e-5);
    var ny = fyPure / (maxFy + 1e-5);
    var mag = Math.hypot(nx, ny);
    var fx = fxPure;
    var fy = fyPure;

    if (mag > 1.0) {
      if (handbrakeActive && !isFront) {
        // Freno de mano: suelta la cola inmediatamente para horquillas
        fx = fxPure / mag;
        fy = (fyPure / mag) * 0.28;
      } else if (slipRatio < -0.50) {
        // Bloqueo de freno sin ABS
        var lockF = clamp((-slipRatio - 0.50) / 0.50, 0, 1);
        fx = fxPure / mag;
        fy = (fyPure / mag) * (1.0 - lockF * (isFront ? 0.34 : 0.45));
      } else {
        // Acelerando en curva: priorizar el agarre lateral para seguir la trayectoria
        // y entregar el resto de la elipse en tracción longitudinal AWD!
        var fyTarget = clamp(fyPure, -maxFy * 0.96, maxFy * 0.96);
        var latUsed = Math.abs(fyTarget) / (maxFy + 1e-5);
        var fxAvail = maxFx * Math.sqrt(Math.max(0.14, 1.0 - latUsed * latUsed));
        fy = fyTarget;
        fx = clamp(fxPure, -fxAvail, fxAvail);
      }
    }

    var combinedSlip = clamp(Math.hypot(slipRatio, Math.sin(slipAngle) * 1.4), 0, 1.5);

    return {
      fx: fx,
      fy: fy,
      slipRatio: slipRatio,
      slipAngle: slipAngle,
      combinedSlip: combinedSlip
    };
  }

  window.CMR.TireModel = {
    compute: computeTireForces
  };
})();
