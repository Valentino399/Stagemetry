/* ==========================================================
   STAGEMETRY v6.2.26 — Sistema Avanzado de Daños y Desprendimiento
   - Estado independiente por vehículo (entityId: "player", "player2", "ai_0"...).
   - Subsistemas: transmisión, radiador, refrigerante y temperatura (°C).
   - Puntos de anclaje por pieza y desprendimiento 3D físico con pool limitado.
   - Integrado con CMR.DamageSystem, physics_rigid.js, cars_hd.js,
     engine.js, circuit_ai.js y championship.js (Parque de Asistencia).
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var MAX_DEBRIS_PC = 24;
  var MAX_DEBRIS_LITE = 10;
  var GRAVITY = -14.8;

  var PARTS_SPEC = {
    frontBumper: { label: "PARAGOLPES DELANTERO", mount: 100, minSev: 14, drag: 0.96, bounce: 0.28, radius: 0.20 },
    rearBumper:  { label: "PARAGOLPES TRASERO",   mount: 100, minSev: 14, drag: 0.96, bounce: 0.26, radius: 0.20 },
    hood:        { label: "CAPÓ",                 mount: 100, minSev: 18, drag: 0.94, bounce: 0.22, radius: 0.16 },
    wing:        { label: "ALERÓN TRASERO",       mount: 100, minSev: 12, drag: 0.92, bounce: 0.34, radius: 0.14 },
    mirrorL:     { label: "RETROVISOR IZQ.",      mount: 100, minSev: 8,  drag: 0.91, bounce: 0.38, radius: 0.08 },
    mirrorR:     { label: "RETROVISOR DER.",      mount: 100, minSev: 8,  drag: 0.91, bounce: 0.38, radius: 0.08 },
    leftPanel:   { label: "LATERAL IZQUIERDO",    mount: 100, minSev: 20, drag: 0.94, bounce: 0.20, radius: 0.22 },
    rightPanel:  { label: "LATERAL DERECHO",      mount: 100, minSev: 20, drag: 0.94, bounce: 0.20, radius: 0.22 },
    wheelFL:     { label: "RUEDA DEL. IZQ.",      mount: 100, minSev: 22, drag: 0.985, bounce: 0.50, radius: 0.32 },
    wheelFR:     { label: "RUEDA DEL. DER.",      mount: 100, minSev: 22, drag: 0.985, bounce: 0.50, radius: 0.32 },
    wheelRL:     { label: "RUEDA TRAS. IZQ.",     mount: 100, minSev: 22, drag: 0.985, bounce: 0.50, radius: 0.32 },
    wheelRR:     { label: "RUEDA TRAS. DER.",     mount: 100, minSev: 22, drag: 0.985, bounce: 0.50, radius: 0.32 }
  };

  var PART_KEYS = Object.keys(PARTS_SPEC);
  var entities = {};
  var debrisPool = [];

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function createEntityState(isAi) {
    var mounts = {};
    var detached = {};
    for (var i = 0; i < PART_KEYS.length; i++) {
      var k = PART_KEYS[i];
      mounts[k] = PARTS_SPEC[k].mount;
      detached[k] = false;
    }
    return {
      isAi: !!isAi,
      transmission: 100,
      radiator: 100,
      coolant: 100,
      tempC: 90,
      mounts: mounts,
      detached: detached,
      warnedOverheat: false,
      warnedTrans: false
    };
  }

  function getEntity(entityId, isAi) {
    var id = entityId || "player";
    if (!entities[id]) entities[id] = createEntityState(isAi);
    return entities[id];
  }

  function removeDebrisAt(idx) {
    var d = debrisPool[idx];
    if (d && d.mesh && d.mesh.parent) {
      d.mesh.parent.remove(d.mesh);
    }
    // Nota: las geometrías y materiales se comparten con el auto base, no se liberan aquí.
    debrisPool.splice(idx, 1);
  }

  function clearDebris() {
    for (var i = debrisPool.length - 1; i >= 0; i--) {
      removeDebrisAt(i);
    }
  }

  function reset(entityId, alsoClearDebris) {
    var id = entityId || "player";
    var wasAi = entities[id] ? entities[id].isAi : false;
    entities[id] = createEntityState(wasAi);
    if (alsoClearDebris) clearDebris();
  }

  function resetAi() {
    var keys = Object.keys(entities);
    for (var i = 0; i < keys.length; i++) {
      if (entities[keys[i]].isAi) delete entities[keys[i]];
    }
  }

  function countDetached(ent) {
    var c = 0;
    for (var i = 0; i < PART_KEYS.length; i++) {
      if (ent.detached[PART_KEYS[i]]) c++;
    }
    return c;
  }

  function spawnDebrisFromVisual(entityId, partKey, impact, scene, visual, isAi) {
    var spec = PARTS_SPEC[partKey];
    if (!spec) return null;
    var mesh = null;
    if (visual && visual.detachPart && scene) {
      mesh = visual.detachPart(partKey, scene);
    }
    if (!mesh) return null;

    while (debrisPool.length >= MAX_DEBRIS_PC) {
      removeDebrisAt(0);
    }

    var nrm = (impact && impact.normal) ? impact.normal : { x: 0, y: 0.4, z: 0 };
    var vel = (impact && impact.vel) ? impact.vel : { x: 0, y: 0, z: 0 };
    var sev = clamp((impact && impact.severity) || 12, 6, 40);
    var kick = 1.8 + sev * 0.16;
    var rnd = function (s) { return (Math.random() - 0.5) * s; };

    var entry = {
      entityId: entityId,
      partKey: partKey,
      isAi: !!isAi,
      mesh: mesh,
      vel: {
        x: (vel.x || 0) * 0.45 + (nrm.x || 0) * kick + rnd(3.2),
        y: Math.max(1.8, (vel.y || 0) * 0.3 + 2.2 + sev * 0.08 + Math.random() * 1.8),
        z: (vel.z || 0) * 0.45 + (nrm.z || 0) * kick + rnd(3.2)
      },
      rotVel: {
        x: rnd(7.5) + (partKey.indexOf("wheel") === 0 ? 6.0 : 1.5),
        y: rnd(6.5),
        z: rnd(7.0)
      },
      age: 0,
      maxAge: isAi ? 12.0 : 28.0,
      spec: spec,
      sleeping: false
    };
    debrisPool.push(entry);

    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("damage:part_detached", {
        entityId: entityId,
        partKey: partKey,
        label: spec.label,
        isAi: !!isAi
      });
    }
    return entry;
  }

  function applyImpact(entityId, impact, scene, visual, isAi) {
    var ent = getEntity(entityId, isAi);
    var sev = Math.max(0, Number(impact && impact.severity) || 0);
    if (sev < 2.5) return null;

    var zone = (impact && impact.zone) || "front";
    var dotLeft = (impact && typeof impact.dotLeft === "number") ? impact.dotLeft : 0;
    var kind = (impact && impact.kind) || "impact";
    var newlyDetached = [];

    // Subsistemas mecánicos
    if (zone === "front") {
      ent.radiator = clamp(ent.radiator - sev * 1.05, 0, 100);
      if (ent.radiator < 65) {
        ent.coolant = clamp(ent.coolant - sev * 0.90, 0, 100);
      }
      ent.transmission = clamp(ent.transmission - sev * 0.30, 0, 100);
    } else if (kind === "landing" || kind === "bottomOut" || zone === "underbody") {
      ent.transmission = clamp(ent.transmission - sev * 0.95, 0, 100);
      ent.radiator = clamp(ent.radiator - sev * 0.35, 0, 100);
    } else if (zone === "rear") {
      ent.transmission = clamp(ent.transmission - sev * 0.25, 0, 100);
    }

    // Selección de piezas según zona y lateralidad
    var candidates = [];
    if (zone === "front") {
      candidates = [
        ["frontBumper", 2.1],
        ["hood", 1.35],
        [dotLeft >= 0 ? "wheelFL" : "wheelFR", 1.15],
        [dotLeft >= 0 ? "mirrorL" : "mirrorR", 0.75]
      ];
    } else if (zone === "rear") {
      candidates = [
        ["rearBumper", 2.0],
        ["wing", 2.25],
        [dotLeft >= 0 ? "wheelRL" : "wheelRR", 1.05]
      ];
    } else if (zone === "left") {
      candidates = [
        ["mirrorL", 2.8],
        ["leftPanel", 1.55],
        ["wheelFL", 1.35],
        ["wheelRL", 1.15]
      ];
    } else if (zone === "right") {
      candidates = [
        ["mirrorR", 2.8],
        ["rightPanel", 1.55],
        ["wheelFR", 1.35],
        ["wheelRR", 1.15]
      ];
    } else if (kind === "bottomOut" && impact.wheelKey) {
      candidates = [["wheel" + String(impact.wheelKey).toUpperCase(), 1.35]];
    } else if (kind === "landing") {
      candidates = [["wheelFL", 0.85], ["wheelFR", 0.85], ["frontBumper", 0.9]];
    }

    var aiScale = isAi ? 0.85 : 1.0;
    for (var i = 0; i < candidates.length; i++) {
      var pk = candidates[i][0];
      var mult = candidates[i][1];
      var spec = PARTS_SPEC[pk];
      if (!spec || ent.detached[pk]) continue;
      ent.mounts[pk] = clamp(ent.mounts[pk] - sev * mult * aiScale, 0, 100);
      if (ent.mounts[pk] <= 0 && sev >= spec.minSev * (isAi ? 1.1 : 0.75)) {
        ent.detached[pk] = true;
        newlyDetached.push(pk);
        spawnDebrisFromVisual(entityId || "player", pk, impact, scene, visual, isAi);
        if (pk.indexOf("wheel") === 0 && window.CMR.Events && window.CMR.Events.emit) {
          window.CMR.Events.emit("damage:wheel_lost", {
            entityId: entityId || "player",
            wheel: pk.slice(5).toLowerCase(),
            isAi: !!isAi
          });
        }
      }
    }

    if (visual && visual.setDetachedState) {
      visual.setDetachedState(ent.detached);
    }

    return {
      detached: newlyDetached,
      radiatorCritical: ent.radiator <= 25,
      transmissionCritical: ent.transmission <= 25
    };
  }

  function stepPhysics(dt, groundHeightFn, isLiteMode, playerPhysics, showToastFn) {
    var stepDt = clamp(dt || 0, 0, 0.05);
    if (stepDt <= 0) return;

    // Termodinámica del radiador/motor por entidad (jugador)
    var pEnt = entities.player;
    if (pEnt) {
      var minCool = Math.min(pEnt.radiator, pEnt.coolant);
      if (minCool < 78) {
        var rpmLoad = (playerPhysics && playerPhysics.spec && playerPhysics.rpm)
          ? clamp(playerPhysics.rpm / Math.max(4000, playerPhysics.spec.redlineRpm || 7500), 0.35, 1.15)
          : 0.7;
        var heatRate = (78 - minCool) * 0.085 * rpmLoad;
        pEnt.tempC = clamp(pEnt.tempC + heatRate * stepDt, 90, 136);
        if (pEnt.radiator < 50) {
          pEnt.coolant = clamp(pEnt.coolant - (50 - pEnt.radiator) * 0.025 * stepDt, 0, 100);
        }
      } else {
        pEnt.tempC = clamp(pEnt.tempC - 4.0 * stepDt, 90, 136);
      }

      if (playerPhysics && playerPhysics.damageMult) {
        var mods = getDrivingModifiers("player");
        playerPhysics.damageMult.transmission = mods.transMult;
        playerPhysics.damageMult.overheat = mods.overheatMult;
      }

      if (pEnt.tempC >= 118 && !pEnt.warnedOverheat) {
        pEnt.warnedOverheat = true;
        if (typeof showToastFn === "function") showToastFn("RADIADOR ROTO — SOBRECALENTAMIENTO");
      } else if (pEnt.tempC < 106) {
        pEnt.warnedOverheat = false;
      }
      if (pEnt.transmission <= 30 && !pEnt.warnedTrans) {
        pEnt.warnedTrans = true;
        if (typeof showToastFn === "function") showToastFn("TRANSMISIÓN CRÍTICA — PÉRDIDA DE POTENCIA");
      } else if (pEnt.transmission > 45) {
        pEnt.warnedTrans = false;
      }
    }

    // Simulación física de restos 3D desprendidos
    var limit = isLiteMode ? MAX_DEBRIS_LITE : MAX_DEBRIS_PC;
    while (debrisPool.length > limit) {
      removeDebrisAt(0);
    }

    for (var i = debrisPool.length - 1; i >= 0; i--) {
      var d = debrisPool[i];
      d.age += stepDt;
      if (d.age >= d.maxAge || !d.mesh || !d.mesh.parent) {
        removeDebrisAt(i);
        continue;
      }
      if (d.sleeping) continue;

      d.vel.y += GRAVITY * stepDt;
      var dragF = Math.pow(d.spec.drag, stepDt * 60);
      d.vel.x *= dragF;
      d.vel.z *= dragF;

      d.mesh.position.x += d.vel.x * stepDt;
      d.mesh.position.y += d.vel.y * stepDt;
      d.mesh.position.z += d.vel.z * stepDt;

      var gy = (typeof groundHeightFn === "function") ? groundHeightFn(d.mesh.position.x, d.mesh.position.z) : 0;
      var floorY = gy + d.spec.radius;
      if (d.mesh.position.y <= floorY) {
        d.mesh.position.y = floorY;
        if (Math.abs(d.vel.y) > 0.9) {
          d.vel.y = -d.vel.y * d.spec.bounce;
          d.vel.x *= 0.72;
          d.vel.z *= 0.72;
          d.rotVel.x *= 0.75;
          d.rotVel.y *= 0.75;
          d.rotVel.z *= 0.75;
        } else {
          d.vel.y = 0;
          d.vel.x *= 0.80;
          d.vel.z *= 0.80;
          d.rotVel.x *= 0.70;
          d.rotVel.y *= 0.70;
          d.rotVel.z *= 0.70;
          if (Math.abs(d.vel.x) + Math.abs(d.vel.z) < 0.12) {
            d.sleeping = true;
          }
        }
      }

      if (!d.sleeping) {
        d.mesh.rotation.x += d.rotVel.x * stepDt;
        d.mesh.rotation.y += d.rotVel.y * stepDt;
        d.mesh.rotation.z += d.rotVel.z * stepDt;
      }
    }
  }

  function getDrivingModifiers(entityId) {
    var ent = getEntity(entityId || "player", false);
    var transMult = ent.transmission < 40
      ? (0.58 + (ent.transmission / 40) * 0.24)
      : (0.82 + ((ent.transmission - 40) / 60) * 0.18);
    var overheatMult = ent.tempC >= 126 ? 0.45
      : (ent.tempC >= 115 ? 0.70
      : (ent.tempC >= 104 ? 0.88 : 1.0));
    var lostWheels = 0;
    if (ent.detached.wheelFL) lostWheels++;
    if (ent.detached.wheelFR) lostWheels++;
    if (ent.detached.wheelRL) lostWheels++;
    if (ent.detached.wheelRR) lostWheels++;
    return {
      transMult: transMult,
      overheatMult: overheatMult,
      powerMult: clamp(transMult * overheatMult, 0.25, 1.0),
      lostWheels: lostWheels,
      drivable: lostWheels < 3,
      overheating: ent.tempC >= 115,
      tempC: Math.round(ent.tempC),
      transmission: Math.round(ent.transmission),
      radiator: Math.round(ent.radiator),
      coolant: Math.round(ent.coolant),
      detachedCount: countDetached(ent),
      detached: ent.detached,
      mounts: ent.mounts
    };
  }

  function getSnapshot(entityId) {
    var ent = getEntity(entityId || "player", false);
    return {
      transmission: Math.round(ent.transmission),
      radiator: Math.round(ent.radiator),
      coolant: Math.round(ent.coolant),
      tempC: Math.round(ent.tempC),
      mounts: Object.assign({}, ent.mounts),
      detached: Object.assign({}, ent.detached),
      detachedCount: countDetached(ent)
    };
  }

  function restoreEntity(entityId, snap) {
    if (!snap || typeof snap !== "object") return;
    var ent = getEntity(entityId || "player", false);
    if (typeof snap.transmission === "number") ent.transmission = clamp(snap.transmission, 0, 100);
    if (typeof snap.radiator === "number") ent.radiator = clamp(snap.radiator, 0, 100);
    if (typeof snap.coolant === "number") ent.coolant = clamp(snap.coolant, 0, 100);
    if (typeof snap.tempC === "number") ent.tempC = clamp(snap.tempC, 90, 136);
    if (snap.mounts) {
      for (var i = 0; i < PART_KEYS.length; i++) {
        var k = PART_KEYS[i];
        if (typeof snap.mounts[k] === "number") ent.mounts[k] = clamp(snap.mounts[k], 0, 100);
      }
    }
    if (snap.detached) {
      for (var j = 0; j < PART_KEYS.length; j++) {
        var k2 = PART_KEYS[j];
        if (typeof snap.detached[k2] === "boolean") ent.detached[k2] = snap.detached[k2];
      }
    }
  }

  function repairEntity(entityId, key, amount) {
    var ent = getEntity(entityId || "player", false);
    var amt = (typeof amount === "number") ? amount : 100;
    if (key === "transmission") {
      ent.transmission = clamp(ent.transmission + amt, 0, 100);
    } else if (key === "radiator") {
      ent.radiator = clamp(ent.radiator + amt, 0, 100);
      ent.coolant = clamp(ent.coolant + amt, 0, 100);
      if (ent.radiator >= 80) ent.tempC = 90;
    } else if (key === "suspension" || key === "wheels") {
      ["wheelFL", "wheelFR", "wheelRL", "wheelRR"].forEach(function (wk) {
        ent.mounts[wk] = clamp(ent.mounts[wk] + amt, 0, 100);
        if (ent.mounts[wk] >= 40) ent.detached[wk] = false;
      });
    } else if (key === "fl" || key === "fr" || key === "rl" || key === "rr") {
      var wKey = "wheel" + key.toUpperCase();
      ent.mounts[wKey] = clamp(ent.mounts[wKey] + amt, 0, 100);
      if (ent.mounts[wKey] >= 40) ent.detached[wKey] = false;
    } else if (key === "body" || key === "mounts" || key === "all") {
      for (var i = 0; i < PART_KEYS.length; i++) {
        var pk = PART_KEYS[i];
        if (key === "body" && pk.indexOf("wheel") === 0) continue;
        ent.mounts[pk] = clamp(ent.mounts[pk] + amt, 0, 100);
        if (ent.mounts[pk] >= 40) ent.detached[pk] = false;
      }
      if (key === "all") {
        ent.transmission = 100;
        ent.radiator = 100;
        ent.coolant = 100;
        ent.tempC = 90;
      }
    }
  }

  function getPartLabel(partKey) {
    return (PARTS_SPEC[partKey] && PARTS_SPEC[partKey].label) ? PARTS_SPEC[partKey].label : partKey;
  }

  window.CMR.DamageAdvanced = {
    PARTS_SPEC: PARTS_SPEC,
    getEntity: getEntity,
    getSnapshot: getSnapshot,
    restoreEntity: restoreEntity,
    repairEntity: repairEntity,
    reset: reset,
    resetAi: resetAi,
    clearDebris: clearDebris,
    applyImpact: applyImpact,
    stepPhysics: stepPhysics,
    getDrivingModifiers: getDrivingModifiers,
    getPartLabel: getPartLabel,
    getDebrisCount: function () { return debrisPool.length; }
  };
})();
