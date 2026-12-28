/* ==========================================================
   CMR 04 PRO v2 — Parte 3: Sistema de Daños por Rueda y Chasis
   - Daños independientes en las 4 suspensiones/ruedas (FL/FR/RL/RR)
     conectados directamente a phys.wheels[i].suspHealth y gripHealth.
   - Daños en Motor, Turbo, Dirección (con desvío real), Frenos y
     Carrocería (frente/atrás/izq/der).
   - Escucha physics:impact, physics:landing y physics:bottomOut.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  var state = {
    engine: 100,
    turbo: 100,
    steering: 100,
    brakes: 100,
    body: 100,
    steeringBias: 0,
    wheels: { fl: 100, fr: 100, rl: 100, rr: 100 },
    zones: { front: 0, rear: 0, left: 0, right: 0 },
    headlights: { left: 100, right: 100 }
  };

  var enabled = true;
  var ctxRef = null;
  var wDom = {};

  function colorForHp(hp) {
    if (hp >= 75) return "#2ecc71";
    if (hp >= 48) return "#f5a623";
    if (hp >= 22) return "#ff6b2b";
    return "#e62e2d";
  }

  function avgSusp() {
    return (state.wheels.fl + state.wheels.fr + state.wheels.rl + state.wheels.rr) * 0.25;
  }

  function getSnapshot() {
    var susp = avgSusp();
    var adv = (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.getSnapshot)
      ? window.CMR.DamageAdvanced.getSnapshot("player") : null;
    var trans = adv ? adv.transmission : 100;
    var rad = adv ? adv.radiator : 100;
    return {
      engine: Math.round(state.engine),
      turbo: Math.round(state.turbo),
      steering: Math.round(state.steering),
      suspension: Math.round(susp),
      brakes: Math.round(state.brakes),
      body: Math.round(state.body),
      transmission: trans,
      radiator: rad,
      tempC: adv ? adv.tempC : 90,
      detachedCount: adv ? adv.detachedCount : 0,
      detached: adv ? Object.assign({}, adv.detached) : {},
      overall: Math.round((state.engine + state.turbo + state.steering + susp + state.brakes + state.body + trans + rad) / 8),
      wheels: {
        fl: Math.round(state.wheels.fl),
        fr: Math.round(state.wheels.fr),
        rl: Math.round(state.wheels.rl),
        rr: Math.round(state.wheels.rr)
      },
      zones: Object.assign({}, state.zones),
      headlights: Object.assign({}, state.headlights)
    };
  }

  function applyToPhysics() {
    if (!ctxRef || !ctxRef.physics) return;
    var phys = ctxRef.physics;

    phys.damageMult.engine       = 0.48 + 0.52 * (state.engine / 100);
    phys.damageMult.turbo        = 0.42 + 0.58 * (state.turbo / 100);
    phys.damageMult.steering     = 0.60 + 0.40 * (state.steering / 100);
    phys.damageMult.brakes       = 0.55 + 0.45 * (state.brakes / 100);
    phys.damageMult.steeringBias = state.steering < 75 ? ((75 - state.steering) / 75) * state.steeringBias : 0;

    var advMods = (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.getDrivingModifiers)
      ? window.CMR.DamageAdvanced.getDrivingModifiers("player") : null;
    phys.damageMult.transmission = advMods ? advMods.transMult : 1.0;
    phys.damageMult.overheat = advMods ? advMods.overheatMult : 1.0;

    // Daño individual por rueda en el motor v2 240Hz (incluye desprendimiento real)
    for (var i = 0; i < phys.wheels.length; i++) {
      var wh = phys.wheels[i];
      var wDetKey = "wheel" + String(wh.key).toUpperCase();
      var isDet = !!(advMods && advMods.detached && advMods.detached[wDetKey]);
      wh.detached = isDet;
      var hp = state.wheels[wh.key] !== undefined ? state.wheels[wh.key] : 100;
      wh.suspHealth = isDet ? 0.35 : (0.52 + 0.48 * (hp / 100));
      wh.gripHealth = isDet ? 0.05 : (0.68 + 0.32 * (hp / 100));
    }

    var visual = window.CMR.Engine ? window.CMR.Engine.getContext().carVisual : ctxRef.carVisual;
    if (visual && visual.applyDamageVisuals) {
      var visState = Object.assign({}, state, {
        advMounts: advMods ? advMods.mounts : null,
        advDetached: advMods ? advMods.detached : null
      });
      visual.applyDamageVisuals(visState);
    }
    updateWidget();
    window.CMR.Events.emit("damage:updated", getSnapshot());
  }

  function injectDamageWidget() {
    var hud = document.getElementById("hud-root");
    if (!hud || document.getElementById("cmr-damage-widget")) return;

    var el = document.createElement("div");
    el.id = "cmr-damage-widget";
    el.className = "hud-panel cmr-damage-widget";
    el.innerHTML = [
      '<div class="label"><span>ESTADO DEL AUTO</span><span id="dmg-overall-pct">100%</span></div>',
      '<div class="dmg-layout">',
      '  <svg class="dmg-svg" viewBox="0 0 80 128" width="46" height="74">',
      '    <!-- Ejes / transmisión estilizados -->',
      '    <line x1="12" y1="30" x2="68" y2="30" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>',
      '    <line x1="12" y1="96" x2="68" y2="96" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>',
      '    <line x1="40" y1="30" x2="40" y2="96" stroke="rgba(255,255,255,0.16)" stroke-width="2"/>',
      '    <!-- 4 neumáticos rally perfilados -->',
      '    <rect id="dmg-w-fl" x="4"  y="17" width="9" height="25" rx="2" fill="#22c55e" stroke="rgba(0,0,0,0.65)" stroke-width="1.2"/>',
      '    <rect id="dmg-w-fr" x="67" y="17" width="9" height="25" rx="2" fill="#22c55e" stroke="rgba(0,0,0,0.65)" stroke-width="1.2"/>',
      '    <rect id="dmg-w-rl" x="4"  y="84" width="9" height="25" rx="2" fill="#22c55e" stroke="rgba(0,0,0,0.65)" stroke-width="1.2"/>',
      '    <rect id="dmg-w-rr" x="67" y="84" width="9" height="25" rx="2" fill="#22c55e" stroke="rgba(0,0,0,0.65)" stroke-width="1.2"/>',
      '    <!-- Silueta cenital: trompa aerodinámica, laterales, cabina y alerón -->',
      '    <path id="dmg-z-front" d="M21 8 L59 8 Q64 10 64 17 L62 34 L18 34 L16 17 Q16 10 21 8 Z" fill="#22c55e" opacity="0.90" stroke="rgba(0,0,0,0.55)" stroke-width="1.2"/>',
      '    <path id="dmg-z-left"  d="M16 36 L26 36 L26 92 L16 92 Q14 64 16 36 Z" fill="#22c55e" opacity="0.88" stroke="rgba(0,0,0,0.5)" stroke-width="1"/>',
      '    <path id="dmg-z-right" d="M54 36 L64 36 Q66 64 64 92 L54 92 Z" fill="#22c55e" opacity="0.88" stroke="rgba(0,0,0,0.5)" stroke-width="1"/>',
      '    <path id="dmg-z-core"  d="M28 36 L52 36 L52 92 L28 92 Z" fill="#22c55e" opacity="0.34"/>',
      '    <!-- Parabrisas y luneta de referencia técnica -->',
      '    <polygon points="27,40 53,40 49,53 31,53" fill="rgba(10,12,16,0.62)"/>',
      '    <polygon points="31,79 49,79 52,89 28,89" fill="rgba(10,12,16,0.55)"/>',
      '    <path id="dmg-z-rear"  d="M18 94 L62 94 L63 112 Q62 118 56 119 L24 119 Q18 118 17 112 Z" fill="#22c55e" opacity="0.90" stroke="rgba(0,0,0,0.55)" stroke-width="1.2"/>',
      '    <!-- Alerón trasero -->',
      '    <rect x="17" y="114" width="46" height="5" rx="1" fill="rgba(12,14,18,0.82)" stroke="rgba(255,255,255,0.35)" stroke-width="0.9"/>',
      '  </svg>',
      '  <div class="dmg-bars">',
      '    <div class="dmg-row"><span>MOT</span><div class="dmg-track"><div id="dmg-b-eng"></div></div></div>',
      '    <div class="dmg-row"><span>TRB</span><div class="dmg-track"><div id="dmg-b-trb"></div></div></div>',
      '    <div class="dmg-row"><span>DIR</span><div class="dmg-track"><div id="dmg-b-str"></div></div></div>',
      '    <div class="dmg-row"><span>SUS</span><div class="dmg-track"><div id="dmg-b-sus"></div></div></div>',
      '    <div class="dmg-row"><span>FRE</span><div class="dmg-track"><div id="dmg-b-brk"></div></div></div>',
      '    <div class="dmg-row"><span>TRA</span><div class="dmg-track"><div id="dmg-b-tra"></div></div></div>',
      '    <div class="dmg-row"><span>RAD</span><div class="dmg-track"><div id="dmg-b-rad"></div></div></div>',
      '  </div>',
      '</div>'
    ].join("\n");
    hud.appendChild(el);

    wDom = {
      wFL: document.getElementById("dmg-w-fl"),
      wFR: document.getElementById("dmg-w-fr"),
      wRL: document.getElementById("dmg-w-rl"),
      wRR: document.getElementById("dmg-w-rr"),
      zFront: document.getElementById("dmg-z-front"),
      zRear:  document.getElementById("dmg-z-rear"),
      zLeft:  document.getElementById("dmg-z-left"),
      zRight: document.getElementById("dmg-z-right"),
      zCore:  document.getElementById("dmg-z-core"),
      bEng: document.getElementById("dmg-b-eng"),
      bTrb: document.getElementById("dmg-b-trb"),
      bStr: document.getElementById("dmg-b-str"),
      bSus: document.getElementById("dmg-b-sus"),
      bBrk: document.getElementById("dmg-b-brk"),
      bTra: document.getElementById("dmg-b-tra"),
      bRad: document.getElementById("dmg-b-rad")
    };
    updateWidget();
  }

  function updateBar(el, hp) {
    if (!el) return;
    el.style.width = Math.round(hp) + "%";
    el.style.background = colorForHp(hp);
  }

  function updateWidget() {
    if (!wDom.zFront) return;
    var advSnap = (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.getSnapshot)
      ? window.CMR.DamageAdvanced.getSnapshot("player") : null;
    var advTra = advSnap ? advSnap.transmission : 100;
    var advRad = advSnap ? advSnap.radiator : 100;
    var detMap = advSnap ? advSnap.detached : {};
    var paintWheelSvg = function (el, hp, det) {
      el.setAttribute("fill", det ? "rgba(230,46,45,0.25)" : colorForHp(hp));
      el.setAttribute("stroke", det ? "#e62e2d" : "rgba(0,0,0,0.65)");
      el.setAttribute("stroke-dasharray", det ? "2,2" : "");
    };
    paintWheelSvg(wDom.wFL, state.wheels.fl, !!detMap.wheelFL);
    paintWheelSvg(wDom.wFR, state.wheels.fr, !!detMap.wheelFR);
    paintWheelSvg(wDom.wRL, state.wheels.rl, !!detMap.wheelRL);
    paintWheelSvg(wDom.wRR, state.wheels.rr, !!detMap.wheelRR);

    wDom.zFront.setAttribute("fill", colorForHp(100 - state.zones.front));
    wDom.zRear.setAttribute("fill",  colorForHp(100 - state.zones.rear));
    wDom.zLeft.setAttribute("fill",  colorForHp(100 - state.zones.left));
    wDom.zRight.setAttribute("fill", colorForHp(100 - state.zones.right));
    wDom.zCore.setAttribute("fill",  colorForHp(state.body));

    var wBox = document.getElementById("cmr-damage-widget");
    if (wBox) {
      var anyDmg = (state.engine < 98 || state.turbo < 98 || state.steering < 98 || state.brakes < 98 || state.body < 98 ||
                    advTra < 98 || advRad < 98 || (advSnap && advSnap.detachedCount > 0) ||
                    state.wheels.fl < 98 || state.wheels.fr < 98 || state.wheels.rl < 98 || state.wheels.rr < 98);
      wBox.classList.toggle("has-damage", anyDmg);
    }
    var ovPct = document.getElementById("dmg-overall-pct");
    if (ovPct) {
      var ovVal = Math.round((state.engine + state.turbo + state.steering + avgSusp() + state.brakes + state.body + advTra + advRad) / 8);
      ovPct.textContent = ovVal + "%";
      ovPct.style.color = colorForHp(ovVal);
    }
    updateBar(wDom.bEng, state.engine);
    updateBar(wDom.bTrb, state.turbo);
    updateBar(wDom.bStr, state.steering);
    updateBar(wDom.bSus, avgSusp());
    updateBar(wDom.bBrk, state.brakes);
    updateBar(wDom.bTra, advTra);
    updateBar(wDom.bRad, advRad);
  }

  function onImpact(data) {
    if (!enabled || !ctxRef || !data || data.soft) return;
    var phys = ctxRef.physics;
    var speed = data.speed || 0;
    if (speed < 4.2) return;

    var severity = clamp((speed - 3.8) * 2.2, 2, 36);
    var sinH = Math.sin(phys.heading), cosH = Math.cos(phys.heading);
    var nx = data.normal ? data.normal.x : 0;
    var nz = data.normal ? data.normal.z : 0;

    // dotFwd > 0 si golpeó el frente; dotLeft > 0 si golpeó la izquierda (+X local)
    var dotFwd  = -(nx * sinH + nz * cosH);
    var dotLeft = -(nx * cosH - nz * sinH);

    var hitMsg = "IMPACTO EN CARROCERÍA";
    if (Math.abs(dotFwd) >= Math.abs(dotLeft)) {
      if (dotFwd >= 0) {
        state.zones.front = clamp(state.zones.front + severity * 1.35, 0, 100);
        state.engine      = clamp(state.engine - severity * 0.90, 12, 100);
        state.turbo       = clamp(state.turbo - severity * 0.70, 15, 100);
        state.steering    = clamp(state.steering - severity * 0.65, 18, 100);
        state.brakes      = clamp(state.brakes - severity * 0.40, 22, 100);
        if (dotLeft >= 0) {
          state.wheels.fl = clamp(state.wheels.fl - severity * 0.85, 18, 100);
          state.headlights.left = clamp(state.headlights.left - severity * 2.4, 0, 100);
          if (Math.abs(dotLeft) < 0.35) state.headlights.right = clamp(state.headlights.right - severity * 1.4, 0, 100);
        } else {
          state.wheels.fr = clamp(state.wheels.fr - severity * 0.85, 18, 100);
          state.headlights.right = clamp(state.headlights.right - severity * 2.4, 0, 100);
          if (Math.abs(dotLeft) < 0.35) state.headlights.left = clamp(state.headlights.left - severity * 1.4, 0, 100);
        }
        state.steeringBias = clamp(state.steeringBias + (dotLeft >= 0 ? -0.025 : 0.025), -0.08, 0.08);
        hitMsg = (state.headlights.left < 35 || state.headlights.right < 35)
          ? "IMPACTO FRONTAL — FARO ROTO / MOTOR"
          : "IMPACTO FRONTAL — PARAGOLPES / MOTOR";
      } else {
        state.zones.rear = clamp(state.zones.rear + severity * 1.45, 0, 100);
        state.turbo      = clamp(state.turbo - severity * 0.50, 15, 100);
        if (dotLeft >= 0) state.wheels.rl = clamp(state.wheels.rl - severity * 0.80, 18, 100);
        else              state.wheels.rr = clamp(state.wheels.rr - severity * 0.80, 18, 100);
        hitMsg = "IMPACTO TRASERO — ESCAPE / ALERÓN";
      }
    } else {
      if (dotLeft >= 0) {
        state.zones.left = clamp(state.zones.left + severity * 1.35, 0, 100);
        state.wheels.fl  = clamp(state.wheels.fl - severity * 0.90, 18, 100);
        state.wheels.rl  = clamp(state.wheels.rl - severity * 0.70, 18, 100);
        state.steeringBias = clamp(state.steeringBias - 0.025, -0.08, 0.08);
        hitMsg = "GOLPE DEL LADO IZQUIERDO — SUSPENSIÓN";
      } else {
        state.zones.right = clamp(state.zones.right + severity * 1.35, 0, 100);
        state.wheels.fr   = clamp(state.wheels.fr - severity * 0.90, 18, 100);
        state.wheels.rr   = clamp(state.wheels.rr - severity * 0.70, 18, 100);
        state.steeringBias = clamp(state.steeringBias + 0.025, -0.08, 0.08);
        hitMsg = "GOLPE DEL LADO DERECHO — SUSPENSIÓN";
      }
      state.steering = clamp(state.steering - severity * 0.50, 18, 100);
      state.brakes   = clamp(state.brakes - severity * 0.35, 22, 100);
    }

    var hitZone = (Math.abs(dotFwd) >= Math.abs(dotLeft))
      ? (dotFwd >= 0 ? "front" : "rear")
      : (dotLeft >= 0 ? "left" : "right");
    var advRes = null;
    if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.applyImpact) {
      var engC = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
      advRes = window.CMR.DamageAdvanced.applyImpact("player", {
        speed: speed,
        severity: severity,
        zone: hitZone,
        dotFwd: dotFwd,
        dotLeft: dotLeft,
        pos: data.pos,
        normal: data.normal,
        vel: phys.vel,
        obstacleType: data.obstacleType,
        kind: "impact"
      }, engC ? engC.scene : null, engC ? engC.carVisual : null, false);
    }

    var avgZ = (state.zones.front + state.zones.rear + state.zones.left + state.zones.right) * 0.25;
    state.body = clamp(100 - avgZ * 1.15, 0, 100);
    applyToPhysics();
    if (advRes && advRes.detached && advRes.detached.length && ctxRef.showToast) {
      var firstLbl = window.CMR.DamageAdvanced.getPartLabel(advRes.detached[0]);
      ctxRef.showToast("DESPRENDIMIENTO — " + firstLbl);
    } else if (severity > 10 && ctxRef.showToast) {
      ctxRef.showToast(hitMsg);
    }
  }

  function onBottomOut(data) {
    if (!enabled || !data || !data.wheel) return;
    var k = data.wheel;
    if (state.wheels[k] !== undefined && data.intensity > 4.2) {
      var dmg = clamp((data.intensity - 4.0) * 1.4, 0.5, 8);
      state.wheels[k] = clamp(state.wheels[k] - dmg, 20, 100);
      if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.applyImpact && dmg > 3.5) {
        var engB = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
        window.CMR.DamageAdvanced.applyImpact("player", {
          severity: dmg, zone: "underbody", kind: "bottomOut", wheelKey: k,
          vel: engB && engB.physics ? engB.physics.vel : null
        }, engB ? engB.scene : null, engB ? engB.carVisual : null, false);
      }
      applyToPhysics();
    }
  }

  function onLanding(data) {
    if (!enabled || !data) return;
    if (data.force > 11.5) {
      var dmg = clamp((data.force - 11.0) * 1.3, 1, 14);
      state.wheels.fl = clamp(state.wheels.fl - dmg, 20, 100);
      state.wheels.fr = clamp(state.wheels.fr - dmg, 20, 100);
      state.wheels.rl = clamp(state.wheels.rl - dmg * 0.8, 20, 100);
      state.wheels.rr = clamp(state.wheels.rr - dmg * 0.8, 20, 100);
      if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.applyImpact && dmg > 4.0) {
        var engL = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
        window.CMR.DamageAdvanced.applyImpact("player", {
          severity: dmg * 1.2, zone: "underbody", kind: "landing",
          vel: engL && engL.physics ? engL.physics.vel : null
        }, engL ? engL.scene : null, engL ? engL.carVisual : null, false);
      }
      applyToPhysics();
      if (dmg > 6 && ctxRef && ctxRef.showToast) ctxRef.showToast("ATERRIZAJE DURO — SUSPENSIÓN DAÑADA");
    }
  }

  function repairAll(silent) {
    state.engine = 100; state.turbo = 100; state.steering = 100;
    state.brakes = 100; state.body = 100; state.steeringBias = 0;
    state.wheels = { fl: 100, fr: 100, rl: 100, rr: 100 };
    state.zones  = { front: 0, rear: 0, left: 0, right: 0 };
    state.headlights = { left: 100, right: 100 };

    if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.reset) {
      window.CMR.DamageAdvanced.reset("player", true);
    }
    var visual = window.CMR.Engine ? window.CMR.Engine.getContext().carVisual : (ctxRef && ctxRef.carVisual);
    if (visual && visual.resetVisualDamage) visual.resetVisualDamage();
    applyToPhysics();
    if (!silent && ctxRef && ctxRef.showToast) ctxRef.showToast("AUTO REPARADO");
  }

  function repairComponent(key, amount) {
    if (key === "suspension") {
      state.wheels.fl = clamp(state.wheels.fl + amount, 15, 100);
      state.wheels.fr = clamp(state.wheels.fr + amount, 15, 100);
      state.wheels.rl = clamp(state.wheels.rl + amount, 15, 100);
      state.wheels.rr = clamp(state.wheels.rr + amount, 15, 100);
    } else if (state.wheels[key] !== undefined) {
      state.wheels[key] = clamp(state.wheels[key] + amount, 15, 100);
    } else if (state[key] !== undefined) {
      state[key] = clamp(state[key] + amount, 10, 100);
      if (key === "body") {
        state.zones.front = clamp(state.zones.front - amount, 0, 100);
        state.zones.rear  = clamp(state.zones.rear - amount, 0, 100);
        state.zones.left  = clamp(state.zones.left - amount, 0, 100);
        state.zones.right = clamp(state.zones.right - amount, 0, 100);
        state.headlights.left  = clamp(state.headlights.left + amount * 1.5, 0, 100);
        state.headlights.right = clamp(state.headlights.right + amount * 1.5, 0, 100);
      }
      if (key === "steering") state.steeringBias *= 0.4;
    }
    if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.repairEntity) {
      window.CMR.DamageAdvanced.repairEntity("player", key, amount);
    }
    applyToPhysics();
  }

  // Simula daños realistas de rally (capó doblado, paragolpes, alerón, ruedas y motor) para inspeccionar y reparar en el Taller 3D
  function simulateTestDamage() {
    state.engine   = 58;
    state.turbo    = 64;
    state.steering = 62;
    state.brakes   = 70;
    state.steeringBias = 0.04;
    state.wheels = { fl: 48, fr: 72, rl: 84, rr: 54 };
    state.zones  = { front: 72, rear: 68, left: 52, right: 44 };
    state.headlights = { left: 25, right: 85 };
    var avgZ = (state.zones.front + state.zones.rear + state.zones.left + state.zones.right) * 0.25;
    state.body = clamp(100 - avgZ * 1.15, 18, 100);
    applyToPhysics();
  }

  function getRawState() {
    return {
      engine: state.engine, turbo: state.turbo, steering: state.steering,
      brakes: state.brakes, body: state.body, steeringBias: state.steeringBias,
      wheels: Object.assign({}, state.wheels),
      zones: Object.assign({}, state.zones),
      headlights: Object.assign({}, state.headlights),
      adv: (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.getSnapshot)
        ? window.CMR.DamageAdvanced.getSnapshot("player") : null
    };
  }

  function restoreState(snap) {
    if (!snap || typeof snap !== "object") return;
    state.engine = snap.engine !== undefined ? snap.engine : 100;
    state.turbo = snap.turbo !== undefined ? snap.turbo : 100;
    state.steering = snap.steering !== undefined ? snap.steering : 100;
    state.brakes = snap.brakes !== undefined ? snap.brakes : 100;
    state.body = snap.body !== undefined ? snap.body : 100;
    state.steeringBias = snap.steeringBias !== undefined ? snap.steeringBias : 0;
    if (snap.wheels) state.wheels = Object.assign({ fl: 100, fr: 100, rl: 100, rr: 100 }, snap.wheels);
    if (snap.zones) state.zones = Object.assign({ front: 0, rear: 0, left: 0, right: 0 }, snap.zones);
    if (snap.headlights) state.headlights = Object.assign({ left: 100, right: 100 }, snap.headlights);
    if (snap.adv && window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.restoreEntity) {
      window.CMR.DamageAdvanced.restoreEntity("player", snap.adv);
    }
    applyToPhysics();
  }

  function copyRawStateTo(out) {
    if (!out) return;
    out.engine = state.engine;
    out.turbo = state.turbo;
    out.steering = state.steering;
    out.brakes = state.brakes;
    out.body = state.body;
    out.steeringBias = state.steeringBias;
    out.wheels.fl = state.wheels.fl;
    out.wheels.fr = state.wheels.fr;
    out.wheels.rl = state.wheels.rl;
    out.wheels.rr = state.wheels.rr;
    out.zones.front = state.zones.front;
    out.zones.rear = state.zones.rear;
    out.zones.left = state.zones.left;
    out.zones.right = state.zones.right;
    out.headlights.left = state.headlights.left;
    out.headlights.right = state.headlights.right;
    if (window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.getSnapshot) {
      out.adv = window.CMR.DamageAdvanced.getSnapshot("player");
    }
  }

  window.CMR.DamageSystem = {
    getState: getSnapshot,
    getRawState: getRawState,
    copyRawStateTo: copyRawStateTo,
    restoreState: restoreState,
    repairAll: repairAll,
    repairComponent: repairComponent,
    simulateTestDamage: simulateTestDamage,
    setEnabled: function (v) { enabled = !!v; },
    isEnabled: function () { return enabled; }
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    injectDamageWidget();
    applyToPhysics();
  });
  window.CMR.Events.on("physics:impact", onImpact);
  window.CMR.Events.on("physics:landing", onLanding);
  window.CMR.Events.on("physics:bottomOut", onBottomOut);
})();
