/* ==========================================================
   CMR 04 PRO v2 — Motor de Colisiones Rígidas 3D + Bancos de Nieve
   Destructibles (SnowbankSystem)
   - Spatial Hash 2D O(1) para 240Hz.
   - Obstáculos rígidos ("tree", "rock", "guardrail") con torque real.
   - Bancos de nieve destructibles ("Snowbanks"):
     * Sin rebote seco de pared: el auto se hunde/atraviesa aplicando
       resistencia progresiva (drag alto en nieve profunda).
     * Cada montículo tocado se aplasta visualmente en Y, se ensancha
       y cambia a tono de nieve removida (InstancedMesh en 1 Draw Call).
     * Dispara ráfagas de polvo de nieve y chunks blancos desde las
       ruedas y el paragolpes delantero.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function numCellKey(cx, cz) {
    return (cx + 32768) * 65536 + (cz + 32768);
  }

  var CELL = 18;
  var grid = new Map();
  var circleColliders = [];
  var segmentColliders = [];
  var _vStamp = 0;

  var _impVec = new THREE.Vector3();
  var _hitPt = new THREE.Vector3();
  var _carSpheres = [
    { offZ:  1.45, radius: 0.90, zone: "front" },
    { offZ:  0.00, radius: 0.92, zone: "mid" },
    { offZ: -1.42, radius: 0.90, zone: "rear" }
  ];

  // ==========================================================
  // SISTEMA DE BANCOS DE NIEVE DESTRUCTIBLES (InstancedMesh 1 Draw Call)
  // ==========================================================
  var SNOW_CELL = 16;
  var snowGrid = new Map();
  var snowMounds = [];
  var _svStamp = 0;
  var snowInstMesh = null;
  var snowDummy = new THREE.Object3D();
  var snowColorTmp = new THREE.Color();
  var snowFxCooldown = 0;
  var snowSoundCooldown = 0;

  function clearSnowbanks() {
    snowGrid.clear();
    snowMounds = [];
    snowInstMesh = null;
    snowFxCooldown = 0;
    snowSoundCooldown = 0;
  }

  function registerSnowbanks(instMesh, moundList) {
    clearSnowbanks();
    snowInstMesh = instMesh;
    snowMounds = moundList || [];
    for (var i = 0; i < snowMounds.length; i++) {
      var m = snowMounds[i];
      m._sv = 0;
      var r = m.radius + 1.5;
      var minX = Math.floor((m.x - r) / SNOW_CELL);
      var maxX = Math.floor((m.x + r) / SNOW_CELL);
      var minZ = Math.floor((m.z - r) / SNOW_CELL);
      var maxZ = Math.floor((m.z + r) / SNOW_CELL);
      for (var cx = minX; cx <= maxX; cx++) {
        for (var cz = minZ; cz <= maxZ; cz++) {
          var k = numCellKey(cx, cz);
          var bk = snowGrid.get(k);
          if (!bk) { bk = []; snowGrid.set(k, bk); }
          bk.push(m);
        }
      }
    }
  }

  function updateMoundVisual(m) {
    if (!snowInstMesh) return;
    var c = m.crush;
    // Al atravesarlo se aplasta en Y (1.0 -> 0.20) y se expande lateralmente como nieve removida
    var curSx = m.sx * (1.0 + 0.32 * c);
    var curSy = m.sy * (1.0 - 0.80 * c);
    var curSz = m.sz * (1.0 + 0.14 * c);

    snowDummy.position.set(m.x, m.y - 0.08 * c, m.z);
    snowDummy.rotation.set(0, m.yaw, 0);
    snowDummy.scale.set(curSx, curSy, curSz);
    snowDummy.updateMatrix();
    snowInstMesh.setMatrixAt(m.id, snowDummy.matrix);
    snowInstMesh.instanceMatrix.needsUpdate = true;

    // Tono ligeramente más azulado/compactado donde la nieve fue removida
    if (snowInstMesh.instanceColor) {
      var shade = 1.0 - 0.16 * c;
      snowColorTmp.setRGB(
        m.baseR * shade * 0.94,
        m.baseG * shade * 0.97,
        m.baseB * shade
      );
      snowInstMesh.setColorAt(m.id, snowColorTmp);
      snowInstMesh.instanceColor.needsUpdate = true;
    }
  }

  function emitSnowBurst(phys, hitX, hitY, hitZ, intensity) {
    var pHD = window.CMR.ParticlesHD;
    if (!pHD) return;

    var sinH = Math.sin(phys.heading);
    var cosH = Math.cos(phys.heading);
    var spd = phys.speedMs || 6;

    // 1. Nubes densas de polvo de nieve saliendo desde el paragolpes y ruedas
    var puffCount = Math.min(8, Math.max(3, Math.floor(3 + intensity * 5)));
    for (var i = 0; i < puffCount; i++) {
      var sideSpray = (Math.random() - 0.5) * 6.5;
      pHD.spawnPuff(
        hitX + (Math.random() - 0.5) * 1.1,
        hitY + 0.20 + Math.random() * 0.45,
        hitZ + (Math.random() - 0.5) * 1.1,
        phys.vel.x * 0.35 + cosH * sideSpray + (Math.random() - 0.5) * 2.5,
        1.4 + Math.random() * (2.2 + spd * 0.12),
        phys.vel.z * 0.35 - sinH * sideSpray + (Math.random() - 0.5) * 2.5,
        0.94, 0.97, 1.0,
        1.15 + Math.random() * 0.75,
        4.2,
        0.64,
        0.75 + Math.random() * 0.45,
        2.1
      );
    }

    // 2. Chunks / terrones blancos de nieve despedidos en arco parabólico
    var chunkCount = Math.min(16, Math.max(5, Math.floor(5 + intensity * 10)));
    for (var j = 0; j < chunkCount; j++) {
      var ang = Math.random() * Math.PI * 2;
      var outSpd = 2.5 + Math.random() * (4.5 + spd * 0.25);
      pHD.spawnChip(
        hitX + (Math.random() - 0.5) * 1.2,
        hitY + 0.18 + Math.random() * 0.40,
        hitZ + (Math.random() - 0.5) * 1.2,
        phys.vel.x * 0.45 + Math.cos(ang) * outSpd,
        2.6 + Math.random() * (3.8 + spd * 0.14),
        phys.vel.z * 0.45 + Math.sin(ang) * outSpd,
        0.95, 0.98, 1.0,
        0.24 + Math.random() * 0.24,
        0.50 + Math.random() * 0.40,
        18.5
      );
    }

    // 3. Chorro extra desde las 4 ruedas que están hundidas en la nieve
    if (phys.wheels) {
      for (var w = 0; w < phys.wheels.length; w++) {
        var wh = phys.wheels[w];
        if (!wh.contact) continue;
        pHD.spawnChip(
          wh.worldContact.x, wh.worldContact.y + 0.15, wh.worldContact.z,
          -sinH * (3.0 + spd * 0.30) + (Math.random() - 0.5) * 4.0,
          2.4 + Math.random() * 3.5,
          -cosH * (3.0 + spd * 0.30) + (Math.random() - 0.5) * 4.0,
          0.96, 0.98, 1.0,
          0.28,
          0.48 + Math.random() * 0.28,
          19.0
        );
      }
    }
  }

  function resolveSnowbanks(phys) {
    if (!snowMounds.length) return;
    var fixedDt = (window.CMR.Config && window.CMR.Config.FIXED_DT) ? window.CMR.Config.FIXED_DT : (1 / 240);
    if (snowFxCooldown > 0) snowFxCooldown -= fixedDt;
    if (snowSoundCooldown > 0) snowSoundCooldown -= fixedDt;

    var sinH = Math.sin(phys.heading);
    var cosH = Math.cos(phys.heading);
    var cx = Math.floor(phys.pos.x / SNOW_CELL);
    var cz = Math.floor(phys.pos.z / SNOW_CELL);

    var maxPen = 0;
    var avgSnowDensity = 0;
    var avgSnowDepth = 0;
    var outerHits = 0;
    var hitCount = 0;
    var sumHitX = 0, sumHitZ = 0;
    var softPushX = 0, softPushZ = 0;
    _svStamp = (_svStamp + 1) | 0;
    if (_svStamp >= 1000000000) {
      _svStamp = 1;
      for (var svi = 0; svi < snowMounds.length; svi++) snowMounds[svi]._sv = 0;
    }
    var svNow = _svStamp;
    var visitedCount = 0;

    for (var ox = -1; ox <= 1; ox++) {
      for (var oz = -1; oz <= 1; oz++) {
        var bucket = snowGrid.get(numCellKey(cx + ox, cz + oz));
        if (!bucket) continue;

        for (var b = 0; b < bucket.length; b++) {
          var m = bucket[b];
          if (m._sv === svNow) continue;
          m._sv = svNow;
          visitedCount++;

          var moundTouched = false;
          var bestMoundPen = 0;

          for (var s = 0; s < _carSpheres.length; s++) {
            var sp = _carSpheres[s];
            var sx = phys.pos.x + sinH * sp.offZ;
            var sz = phys.pos.z + cosH * sp.offZ;
            var dx = sx - m.x;
            var dz = sz - m.z;
            var minDist = sp.radius + m.radius;
            var d2 = dx * dx + dz * dz;

            if (d2 < minDist * minDist && d2 > 1e-6) {
              var d = Math.sqrt(d2);
              var pen = minDist - d;
              moundTouched = true;
              if (pen > bestMoundPen) bestMoundPen = pen;
              if (pen > maxPen) maxPen = pen;
              sumHitX += sx;
              sumHitZ += sz;
              hitCount++;

              // Empuje lateral MUY suave hacia la pista (cero rebote rígido — deja hundirse y atravesar!)
              var snowSoftness = 1.0 - 0.65 * m.crush;
              softPushX += m.inwardX * pen * snowSoftness;
              softPushZ += m.inwardZ * pen * snowSoftness;
            }
          }

          if (moundTouched) {
            var mDepth = (m.depth !== undefined) ? m.depth : 0.65;
            var density = (0.65 + 0.55 * mDepth) * (1.0 - 0.55 * m.crush);
            avgSnowDensity += density;
            avgSnowDepth += mDepth;
            if (m.isOuterCorner) outerHits++;

            // Bancos blandos/bajos se aplastan rápido; bancos densos de curva resisten más antes de romperse
            if (m.crush < 1.0) {
              var speedFactor = 0.6 + Math.min(2.5, phys.speedMs * 0.14);
              var crushRate = (8.2 - 3.0 * mDepth) * speedFactor * Math.min(1.0, bestMoundPen);
              var prevCrush = m.crush;
              m.crush = Math.min(1.0, m.crush + fixedDt * crushRate);
              if (m.crush - prevCrush > 0.002) {
                updateMoundVisual(m);
              }
            }
          }
        }
      }
    }

    if (hitCount > 0) {
      var penNorm = Math.min(1.0, maxPen / 1.45);
      var effDensity = Math.min(1.25, avgSnowDensity / Math.max(1, visitedCount));
      var effDepth   = Math.min(1.0, avgSnowDepth / Math.max(1, visitedCount));
      var speed = phys.speedMs || 0;

      var pushLen = Math.hypot(softPushX, softPushZ) + 1e-6;
      var inX = softPushX / pushLen;
      var inZ = softPushZ / pushLen;

      // Velocidad entrando contra el banco vs deslizando paralelo ("apoyo en banco" estilo Rally de Suecia!)
      var vIntoBank = -(phys.vel.x * inX + phys.vel.z * inZ);
      var slidingSupport = (outerHits > 0 && vIntoBank > 0.2 && vIntoBank < 7.5 && speed > 8.0);

      // 1. RESISTENCIA PROGRESIVA SEGÚN PROFUNDIDAD REAL DE NIEVE
      //    - Apoyo lateral suave en curva exterior: menos frenado, mantiene ritmo de rally!
      //    - Hundimiento profundo o frontal: freno hidrodinámico fuerte en nieve espesa!
      var depthDragMult = 0.72 + effDepth * 0.75;
      var supportRelief = slidingSupport ? 0.62 : 1.0;
      var dragCoeff = (1.55 + 2.75 * effDensity) * (0.30 + 0.70 * penNorm) * depthDragMult * supportRelief;
      var damp = Math.max(0.0, 1.0 - dragCoeff * fixedDt);
      phys.vel.x *= damp;
      phys.vel.z *= damp;

      // 2. Colchón lateral de nieve: más firme en bancos altos exteriores para apoyar la cola sin rebotar
      var cushionBase = slidingSupport ? (4.8 + effDepth * 2.4) : (2.8 + effDepth * 1.6);
      var cushionAcc = cushionBase * Math.min(1.3, Math.hypot(softPushX, softPushZ) / hitCount);
      phys.vel.x += inX * cushionAcc * fixedDt;
      phys.vel.z += inZ * cushionAcc * fixedDt;
      if (slidingSupport && phys.yawRate !== undefined) {
        phys.yawRate *= Math.max(0.0, 1.0 - 2.4 * fixedDt);
      }

      // 3. Leve cabeceo y vibración al cortar la nieve profunda
      if (phys.angVel && speed > 2.5) {
        phys.angVel.x += (Math.random() - 0.5) * 0.55 * penNorm * fixedDt;
        phys.angVel.z += (Math.random() - 0.5) * 0.70 * penNorm * fixedDt;
      }

      var avgX = sumHitX / hitCount;
      var avgZ = sumHitZ / hitCount;

      // 4. Partículas densas de nieve (chunks blancos + polvo desde ruedas y paragolpes)
      if (speed > 2.0 && snowFxCooldown <= 0) {
        snowFxCooldown = 0.036; // ~28 ráfagas/seg mientras atraviesa nieve
        emitSnowBurst(phys, avgX, phys.pos.y - 0.25, avgZ, Math.min(1.0, (speed / 22) * (0.45 + 0.55 * effDensity)));
      }

      // 5. Sonido blando de nieve (sin daño metálico al chasis!)
      if (speed > 4.5 && snowSoundCooldown <= 0) {
        snowSoundCooldown = 0.32;
        window.CMR.Events.emit("physics:impact", {
          speed: Math.min(7.5, speed * 0.30),
          pos: new THREE.Vector3(avgX, phys.pos.y + 0.1, avgZ),
          normal: new THREE.Vector3(softPushX / pushLen, 0.2, softPushZ / pushLen).normalize(),
          obstacleType: "snowbank"
        });
      }
    }
  }

  // ==========================================================
  // COLISIONADORES RÍGIDOS (Árboles, Rocas, Guardarraíles, Túneles)
  // ==========================================================
  function cellKey(cx, cz) { return numCellKey(cx, cz); }

  function addToCell(cx, cz, item) {
    var k = numCellKey(cx, cz);
    var bk = grid.get(k);
    if (!bk) { bk = []; grid.set(k, bk); }
    bk.push(item);
  }

  // ==========================================================
  // v5.40 — OBJETOS GOLPEABLES / DERRIBABLES (Carteles, Conos, Estacas, Hitos)
  //   Física liviana (sin frenarte en seco), vuelo/caída + reseteo al reiniciar tramo!
  // ==========================================================
  var BREAK_CELL = 16;
  var breakGrid = new Map();
  var breakables = [];
  var activeBreakables = [];
  var _bvStamp = 0;
  var _brkInvPivot = new THREE.Matrix4();
  var _brkTmpMat = new THREE.Matrix4();
  var _brkWorldMat = new THREE.Matrix4();
  var _brkDeltaQ = new THREE.Quaternion();
  var _brkDeltaE = new THREE.Euler();
  var _brkOneVec = new THREE.Vector3(1, 1, 1);
  var _brkUnitQ = new THREE.Quaternion();
  var breakSoundCooldown = 0;

  var BREAK_PROFILES = {
    cone:       { drag: 0.008, fwdMult: 1.18, upBase: 3.1, upMult: 0.26, spin: 9.5,  restY: 0.04, shakeScale: 0.06 },
    stake:      { drag: 0.014, fwdMult: 0.94, upBase: 2.3, upMult: 0.19, spin: 7.2,  restY: 0.03, shakeScale: 0.07 },
    delineator: { drag: 0.024, fwdMult: 0.88, upBase: 2.1, upMult: 0.17, spin: 6.4,  restY: 0.04, shakeScale: 0.09 },
    sign:       { drag: 0.042, fwdMult: 0.78, upBase: 1.9, upMult: 0.15, spin: 5.2,  restY: 0.05, shakeScale: 0.12 }
  };

  function clearBreakables() {
    breakGrid.clear();
    breakables = [];
    activeBreakables = [];
    breakSoundCooldown = 0;
  }

  function addBreakable(cfg) {
    if (!cfg || !cfg.parts || !cfg.parts.length) return null;
    var bx = cfg.x, bz = cfg.z;
    var by = (cfg.y !== undefined && isFinite(cfg.y)) ? cfg.y : 0;
    var br = cfg.radius || 0.45;
    var bType = BREAK_PROFILES[cfg.type] ? cfg.type : "sign";

    _brkInvPivot.makeTranslation(-bx, -by, -bz);
    var savedParts = [];
    for (var i = 0; i < cfg.parts.length; i++) {
      var p = cfg.parts[i];
      if (!p) continue;
      if (p.mesh && p.mesh.isInstancedMesh && p.index >= 0) {
        var om = new THREE.Matrix4();
        p.mesh.getMatrixAt(p.index, om);
        var lm = new THREE.Matrix4().multiplyMatrices(_brkInvPivot, om);
        savedParts.push({ mesh: p.mesh, index: p.index, origMat: om, localMat: lm });
      } else if (p.object && p.object.isObject3D) {
        p.object.updateMatrix();
        var omO = p.object.matrix.clone();
        var lmO = new THREE.Matrix4().multiplyMatrices(_brkInvPivot, omO);
        savedParts.push({
          object: p.object,
          origPos: p.object.position.clone(),
          origQuat: p.object.quaternion.clone(),
          origScale: p.object.scale.clone(),
          localMat: lmO
        });
      }
    }
    if (!savedParts.length) return null;

    var rec = {
      x: bx, y: by, z: bz, r: br,
      type: bType,
      parts: savedParts,
      hit: false,
      age: 0,
      _bv: 0,
      pos: new THREE.Vector3(bx, by, bz),
      quat: new THREE.Quaternion(),
      vel: new THREE.Vector3(),
      angVel: new THREE.Vector3()
    };
    breakables.push(rec);
    var minX = Math.floor((bx - br) / BREAK_CELL);
    var maxX = Math.floor((bx + br) / BREAK_CELL);
    var minZ = Math.floor((bz - br) / BREAK_CELL);
    var maxZ = Math.floor((bz + br) / BREAK_CELL);
    for (var cx = minX; cx <= maxX; cx++) {
      for (var cz = minZ; cz <= maxZ; cz++) {
        var k = numCellKey(cx, cz);
        var bb = breakGrid.get(k);
        if (!bb) { bb = []; breakGrid.set(k, bb); }
        bb.push(rec);
      }
    }
    return rec;
  }

  function resolveBreakables(phys, dt) {
    if (!breakables.length) return;
    if (breakSoundCooldown > 0) breakSoundCooldown -= (dt || 0.008);
    var sinH = Math.sin(phys.heading);
    var cosH = Math.cos(phys.heading);
    var cx = Math.floor(phys.pos.x / BREAK_CELL);
    var cz = Math.floor(phys.pos.z / BREAK_CELL);
    _bvStamp = (_bvStamp + 1) | 0;
    if (_bvStamp >= 1000000000) {
      _bvStamp = 1;
      for (var bsi = 0; bsi < breakables.length; bsi++) breakables[bsi]._bv = 0;
    }
    var bvNow = _bvStamp;

    for (var ox = -1; ox <= 1; ox++) {
      for (var oz = -1; oz <= 1; oz++) {
        var bucket = breakGrid.get(numCellKey(cx + ox, cz + oz));
        if (!bucket) continue;
        for (var i = 0; i < bucket.length; i++) {
          var b = bucket[i];
          if (b.hit || b._bv === bvNow) continue;
          b._bv = bvNow;

          var hit = false, nx = 0, nz = 0;
          for (var s = 0; s < _carSpheres.length; s++) {
            var sp = _carSpheres[s];
            var sx = phys.pos.x + sinH * sp.offZ;
            var sz = phys.pos.z + cosH * sp.offZ;
            var dx = b.x - sx, dz = b.z - sz;
            var minD = sp.radius + b.r;
            var d2 = dx * dx + dz * dz;
            if (d2 < minD * minD) {
              var d = Math.sqrt(d2) || 0.001;
              nx = dx / d; nz = dz / d;
              hit = true;
              break;
            }
          }
          if (!hit) continue;

          b.hit = true;
          b.age = 0;
          b.pos.set(b.x, b.y, b.z);
          b.quat.copy(_brkUnitQ);

          var prof = BREAK_PROFILES[b.type] || BREAK_PROFILES.sign;
          var vxC = phys.vel.x || 0, vzC = phys.vel.z || 0;
          var carSpd = Math.hypot(vxC, vzC);
          var dirX = nx, dirZ = nz;
          if (carSpd > 1.5) {
            dirX = (vxC / carSpd) * 0.72 + nx * 0.28 + (Math.random() - 0.5) * 0.28;
            dirZ = (vzC / carSpd) * 0.72 + nz * 0.28 + (Math.random() - 0.5) * 0.28;
            var dl = Math.hypot(dirX, dirZ) || 1.0;
            dirX /= dl; dirZ /= dl;
          }

          var keep = 1.0 - prof.drag * Math.min(1.0, carSpd / 18.0);
          phys.vel.x *= keep;
          phys.vel.z *= keep;
          if (carSpd > 4.0 && phys.pitchRate !== undefined && phys.rollRate !== undefined) {
            phys.pitchRate += (Math.random() - 0.5) * 0.08 * prof.shakeScale * 8.0;
            phys.rollRate  += (Math.random() - 0.5) * 0.10 * prof.shakeScale * 8.0;
          }

          var launchSpd = Math.max(4.2, Math.min(34.0, carSpd));
          b.vel.set(
            dirX * launchSpd * prof.fwdMult,
            prof.upBase + launchSpd * prof.upMult + Math.random() * 1.4,
            dirZ * launchSpd * prof.fwdMult
          );
          var spMag = prof.spin * (0.55 + Math.min(1.2, launchSpd / 20.0));
          b.angVel.set(
            dirZ * spMag + (Math.random() - 0.5) * 3.5,
            (Math.random() - 0.5) * spMag * 0.85,
            -dirX * spMag + (Math.random() - 0.5) * 3.5
          );
          activeBreakables.push(b);

          if (carSpd > 2.0 && breakSoundCooldown <= 0 && !phys.silentEvents) {
            breakSoundCooldown = 0.09;
            window.CMR.Events.emit("physics:impact", {
              speed: Math.min(3.8, launchSpd * prof.shakeScale),
              pos: new THREE.Vector3(b.x, b.y + 0.5, b.z),
              normal: new THREE.Vector3(-nx, 0.25, -nz).normalize(),
              obstacleType: b.type,
              soft: true
            });
          }
        }
      }
    }
  }

  // ==========================================================
  // v5.41 — OSCILACIÓN DE ÁRBOLES AL IMPACTO (resorte amortiguado sobre InstancedMesh!)
  // ==========================================================
  var activeTreeSways = [];
  var _swAxis = new THREE.Vector3();
  var _swPos = new THREE.Vector3();
  var _swQuat = new THREE.Quaternion();
  var _swMat = new THREE.Matrix4();
  var _swTmp = new THREE.Matrix4();
  var _swInv = new THREE.Matrix4();

  function triggerTreeSway(obsItem, dirX, dirZ, impactSpeed) {
    if (!obsItem || !obsItem.parts || !obsItem.parts.length) return;
    var dl = Math.hypot(dirX, dirZ) || 1.0;
    var dx = dirX / dl, dz = dirZ / dl;
    var scale = (obsItem.meta && obsItem.meta.scale) ? obsItem.meta.scale : 1.0;
    var amp = Math.min(0.24, Math.max(0.045, impactSpeed * 0.011 / Math.sqrt(Math.max(0.6, scale))));

    // Si el árbol ya está oscilando, re-excitar sin perder sus matrices originales
    for (var i = 0; i < activeTreeSways.length; i++) {
      var ex = activeTreeSways[i];
      if (ex.collider === obsItem) {
        if (ex.age < 0.14) return;
        ex.dirX = dx; ex.dirZ = dz;
        ex.amp = Math.max(ex.amp * 0.65, amp);
        ex.age = 0;
        return;
      }
    }

    var baseY = (obsItem.meta && obsItem.meta.y !== undefined) ? obsItem.meta.y : 0;
    _swInv.makeTranslation(-obsItem.x, -baseY, -obsItem.z);
    var saved = [];
    for (var p = 0; p < obsItem.parts.length; p++) {
      var pt = obsItem.parts[p];
      if (!pt || !pt.mesh || !pt.mesh.isInstancedMesh || pt.index < 0) continue;
      var om = new THREE.Matrix4();
      pt.mesh.getMatrixAt(pt.index, om);
      var lm = new THREE.Matrix4().multiplyMatrices(_swInv, om);
      saved.push({ mesh: pt.mesh, index: pt.index, origMat: om, localMat: lm });
    }
    if (!saved.length) return;

    activeTreeSways.push({
      collider: obsItem,
      x: obsItem.x, y: baseY, z: obsItem.z,
      dirX: dx, dirZ: dz,
      amp: amp,
      freq: 10.5 + (Math.random() - 0.5) * 1.8,
      damp: 3.4,
      age: 0,
      maxAge: 1.35,
      parts: saved
    });
  }

  function updateTreeSways(stepDt) {
    if (!activeTreeSways.length) return;
    var dirty = [];
    for (var i = activeTreeSways.length - 1; i >= 0; i--) {
      var sw = activeTreeSways[i];
      sw.age += stepDt;
      var done = (sw.age >= sw.maxAge);
      if (done) {
        for (var p0 = 0; p0 < sw.parts.length; p0++) {
          var pt0 = sw.parts[p0];
          pt0.mesh.setMatrixAt(pt0.index, pt0.origMat);
          if (dirty.indexOf(pt0.mesh) < 0) dirty.push(pt0.mesh);
        }
        activeTreeSways.splice(i, 1);
        continue;
      }
      var angle = sw.amp * Math.exp(-sw.damp * sw.age) * Math.sin(sw.freq * sw.age);
      _swAxis.set(sw.dirZ, 0, -sw.dirX).normalize();
      _swQuat.setFromAxisAngle(_swAxis, angle);
      _swPos.set(sw.x, sw.y, sw.z);
      _swMat.compose(_swPos, _swQuat, _brkOneVec);
      for (var p = 0; p < sw.parts.length; p++) {
        var pt = sw.parts[p];
        _swTmp.multiplyMatrices(_swMat, pt.localMat);
        pt.mesh.setMatrixAt(pt.index, _swTmp);
        if (dirty.indexOf(pt.mesh) < 0) dirty.push(pt.mesh);
      }
    }
    for (var d = 0; d < dirty.length; d++) dirty[d].instanceMatrix.needsUpdate = true;
  }

  function resetTreeSways() {
    if (!activeTreeSways.length) return;
    var dirty = [];
    for (var i = 0; i < activeTreeSways.length; i++) {
      var sw = activeTreeSways[i];
      for (var p = 0; p < sw.parts.length; p++) {
        var pt = sw.parts[p];
        pt.mesh.setMatrixAt(pt.index, pt.origMat);
        if (dirty.indexOf(pt.mesh) < 0) dirty.push(pt.mesh);
      }
    }
    activeTreeSways = [];
    for (var d = 0; d < dirty.length; d++) dirty[d].instanceMatrix.needsUpdate = true;
  }

  function updateBreakables(dt) {
    var stepDt = Math.min(0.05, dt || 0.016);
    if (activeTreeSways.length) updateTreeSways(stepDt);
    if (!activeBreakables.length) return;
    var GRAV = 20.5;
    var dirtyMeshes = [];

    for (var i = activeBreakables.length - 1; i >= 0; i--) {
      var b = activeBreakables[i];
      var prof = BREAK_PROFILES[b.type] || BREAK_PROFILES.sign;
      b.age += stepDt;

      b.vel.y -= GRAV * stepDt;
      b.pos.x += b.vel.x * stepDt;
      b.pos.y += b.vel.y * stepDt;
      b.pos.z += b.vel.z * stepDt;

      _brkDeltaE.set(b.angVel.x * stepDt, b.angVel.y * stepDt, b.angVel.z * stepDt, "XYZ");
      _brkDeltaQ.setFromEuler(_brkDeltaE);
      b.quat.premultiply(_brkDeltaQ).normalize();

      var trkB = (window.CMR.Engine && window.CMR.Engine.getContext) ? window.CMR.Engine.getContext().track : null;
      var groundAtB = (trkB && trkB.getTerrainHeight) ? trkB.getTerrainHeight(b.pos.x, b.pos.z) : b.y;
      if (!isFinite(groundAtB)) groundAtB = b.y;
      var floorY = Math.max(b.y, groundAtB) + prof.restY;
      if (b.pos.y <= floorY) {
        b.pos.y = floorY;
        if (Math.abs(b.vel.y) > 1.7) {
          b.vel.y = -b.vel.y * 0.34;
          b.vel.x *= 0.62;
          b.vel.z *= 0.62;
          b.angVel.multiplyScalar(0.64);
        } else {
          b.vel.y = 0;
          b.vel.x *= 0.72;
          b.vel.z *= 0.72;
          b.angVel.multiplyScalar(0.50);
        }
      }

      _brkWorldMat.compose(b.pos, b.quat, _brkOneVec);
      for (var p = 0; p < b.parts.length; p++) {
        var pt = b.parts[p];
        _brkTmpMat.multiplyMatrices(_brkWorldMat, pt.localMat);
        if (pt.mesh) {
          pt.mesh.setMatrixAt(pt.index, _brkTmpMat);
          if (dirtyMeshes.indexOf(pt.mesh) < 0) dirtyMeshes.push(pt.mesh);
        } else if (pt.object) {
          _brkTmpMat.decompose(pt.object.position, pt.object.quaternion, pt.object.scale);
        }
      }

      var spd2 = b.vel.x * b.vel.x + b.vel.y * b.vel.y + b.vel.z * b.vel.z;
      if (b.age > 2.6 || (b.age > 0.45 && spd2 < 0.08 && b.pos.y <= floorY + 0.03)) {
        activeBreakables.splice(i, 1);
      }
    }

    for (var d = 0; d < dirtyMeshes.length; d++) {
      dirtyMeshes[d].instanceMatrix.needsUpdate = true;
    }
  }

  function resetBreakables() {
    resetTreeSways();
    if (!breakables.length) return;
    var dirtyMeshes = [];
    for (var i = 0; i < breakables.length; i++) {
      var b = breakables[i];
      if (!b.hit) continue;
      b.hit = false;
      b.age = 0;
      for (var p = 0; p < b.parts.length; p++) {
        var pt = b.parts[p];
        if (pt.mesh) {
          pt.mesh.setMatrixAt(pt.index, pt.origMat);
          if (dirtyMeshes.indexOf(pt.mesh) < 0) dirtyMeshes.push(pt.mesh);
        } else if (pt.object) {
          pt.object.position.copy(pt.origPos);
          pt.object.quaternion.copy(pt.origQuat);
          pt.object.scale.copy(pt.origScale);
        }
      }
    }
    activeBreakables = [];
    for (var d = 0; d < dirtyMeshes.length; d++) {
      dirtyMeshes[d].instanceMatrix.needsUpdate = true;
    }
  }

  function clear() {
    grid.clear();
    circleColliders = [];
    segmentColliders = [];
    clearSnowbanks();
    clearBreakables();
    activeTreeSways = [];
  }

  function addCircle(x, z, radius, type, meta) {
    var item = { kind: "circle", x: x, z: z, r: radius, type: type || "tree", meta: meta || null, parts: null, _v: 0 };
    circleColliders.push(item);
    var minX = Math.floor((x - radius) / CELL);
    var maxX = Math.floor((x + radius) / CELL);
    var minZ = Math.floor((z - radius) / CELL);
    var maxZ = Math.floor((z + radius) / CELL);
    for (var cx = minX; cx <= maxX; cx++) {
      for (var cz = minZ; cz <= maxZ; cz++) addToCell(cx, cz, item);
    }
    return item;
  }

  function addSegment(x1, z1, x2, z2, thickness, type) {
    var item = { kind: "segment", x1: x1, z1: z1, x2: x2, z2: z2, r: thickness || 0.35, type: type || "guardrail", _v: 0 };
    segmentColliders.push(item);
    var pad = item.r + 1.0;
    var minX = Math.floor((Math.min(x1, x2) - pad) / CELL);
    var maxX = Math.floor((Math.max(x1, x2) + pad) / CELL);
    var minZ = Math.floor((Math.min(z1, z2) - pad) / CELL);
    var maxZ = Math.floor((Math.max(z1, z2) + pad) / CELL);
    for (var cx = minX; cx <= maxX; cx++) {
      for (var cz = minZ; cz <= maxZ; cz++) addToCell(cx, cz, item);
    }
  }

  function resolveContact(phys, hitX, hitZ, nx, nz, pen, obsType, obsItem) {
    var clampedPen = Math.min(pen, 1.35);
    phys.pos.x += nx * clampedPen;
    phys.pos.z += nz * clampedPen;

    var vn = phys.vel.x * nx + phys.vel.z * nz;
    if (vn >= 0) return;

    var impactSpeed = -vn;
    var mass = phys.spec.mass || 1230;

    var restitution = 0.18;
    var tangFriction = 0.22;
    var yawTorqueScale = 1.0;

    if (obsType === "guardrail") {
      // Guardarraíl metálico flexible: bajo rebote y deslizamiento limpio al raspar de costado!
      restitution = 0.09;
      tangFriction = 0.10;
      yawTorqueScale = 0.48;
    } else if (obsType === "stonewall") {
      // Muro de piedra (Monte Carlo / puentes): más seco y abrasivo pero permite deslizar sin engancharse
      restitution = 0.13;
      tangFriction = 0.20;
      yawTorqueScale = 0.62;
    } else if (obsType === "small_rock") {
      // Piedras chicas / troncos bajos: NUNCA traspasan el auto -> sacudida dura de suspensión, brinco y desvío real!
      restitution = 0.16;
      tangFriction = 0.28;
      yawTorqueScale = 0.72;
      if (phys.vel && impactSpeed > 2.2) {
        phys.vel.y = Math.min(4.2, (phys.vel.y || 0) + Math.min(2.4, impactSpeed * 0.12));
      }
    } else if (obsType === "post") {
      restitution = 0.18;
      tangFriction = 0.26;
      yawTorqueScale = 0.78;
    } else if (obsType === "roadblock") {
      // Barrera de bloqueo de desvío (vallas rayadas + barriles + fardos): frena firme sin atravesar ni salir del mapa!
      restitution = 0.14;
      tangFriction = 0.34;
      yawTorqueScale = 0.56;
    } else if (obsType === "tent") {
      restitution = 0.08;
      tangFriction = 0.38;
      yawTorqueScale = 0.42;
    } else if (obsType === "building" || obsType === "vehicle" || obsType === "wood") {
      restitution = 0.18;
      tangFriction = 0.32;
      yawTorqueScale = 0.88;
    } else if (obsType === "rock") {
      restitution = 0.22;
      tangFriction = 0.36;
      yawTorqueScale = 0.92;
    } else if (obsType === "tree") {
      restitution = 0.20;
      tangFriction = 0.34;
      yawTorqueScale = 0.95;
    }

    var tx = -nz, tz = nx;
    var vt = phys.vel.x * tx + phys.vel.z * tz;

    // En roces rasantes contra guardarraíles/muros (impactSpeed bajo y alta velocidad tangencial), suavizar aún más el rebote
    var isGlancingWall = ((obsType === "guardrail" || obsType === "stonewall") && impactSpeed < 4.8 && Math.abs(vt) > 5.0);
    if (isGlancingWall) {
      restitution *= 0.55;
      yawTorqueScale *= 0.65;
    }

    var jn = (1 + restitution) * impactSpeed * mass;
    var jt = -vt * tangFriction * mass * Math.min(1, impactSpeed / 9.0);

    _impVec.set(nx * jn + tx * jt, 0, nz * jn + tz * jt);
    _hitPt.set(hitX, phys.pos.y, hitZ);

    if (phys.applyImpulseAtPoint) {
      var prevYawR = phys.yawRate || 0;
      phys.applyImpulseAtPoint(_impVec, _hitPt);
      if (yawTorqueScale < 0.99 && phys.yawRate !== undefined) {
        phys.yawRate = prevYawR + (phys.yawRate - prevYawR) * yawTorqueScale;
      }
    } else {
      phys.vel.x += _impVec.x / mass;
      phys.vel.z += _impVec.z / mass;
    }

    // Sacudida física sutil de cabeceo/rolido en choques sólidos (inmersión sin volcar!)
    if (impactSpeed > 3.0 && phys.pitchRate !== undefined && phys.rollRate !== undefined) {
      var sinH = Math.sin(phys.heading || 0), cosH = Math.cos(phys.heading || 0);
      var hitFwd  = nx * sinH + nz * cosH;
      var hitLeft = nx * cosH - nz * sinH;
      phys.pitchRate += Math.max(-0.8, Math.min(0.8, hitFwd  * impactSpeed * 0.055));
      phys.rollRate  += Math.max(-0.9, Math.min(0.9, -hitLeft * impactSpeed * 0.070));
    }

    if (obsType === "tree" && impactSpeed > 1.8 && obsItem && obsItem.parts) {
      triggerTreeSway(obsItem, -nx, -nz, impactSpeed);
    }

    var minEmitSpd = (obsType === "small_rock" || obsType === "tent") ? 2.1 : 3.2;
    if (impactSpeed > minEmitSpd && phys.impactCooldown <= 0) {
      phys.impactCooldown = (obsType === "small_rock") ? 0.18 : 0.26;
      var effDmgSpd = (obsType === "tent") ? (impactSpeed * 0.45) : ((obsType === "small_rock") ? (impactSpeed * 0.72) : impactSpeed);
      window.CMR.Events.emit("physics:impact", {
        speed: effDmgSpd,
        pos: new THREE.Vector3(hitX, phys.pos.y + 0.15, hitZ),
        normal: new THREE.Vector3(nx, 0, nz),
        obstacleType: obsType,
        collider: obsItem || null,
        parts: (obsItem && (obsItem.parts || (obsItem.meta && obsItem.meta.parts))) || null,
        meta: (obsItem && obsItem.meta) || null,
        obsRadius: obsItem ? obsItem.r : 0.5,
        obsX: (obsItem && obsItem.kind === "circle") ? obsItem.x : hitX,
        obsZ: (obsItem && obsItem.kind === "circle") ? obsItem.z : hitZ
      });
    }
  }

  function queryAndResolve(phys, dt) {
    // 1. Interacción blanda + destrucción con bancos de nieve
    resolveSnowbanks(phys);

    // 1B. v5.40 — Objetos golpeables/derribables (carteles, conos, estacas, hitos)
    resolveBreakables(phys, dt);

    // 2. Obstáculos rígidos (árboles, rocas, guardarraíles, paredes de túnel) — hasta 2 pasadas para evitar traspasos a alta velocidad
    var sinH = Math.sin(phys.heading);
    var cosH = Math.cos(phys.heading);
    var vLen = phys.vel ? Math.hypot(phys.vel.x, phys.vel.z) : 0;
    var fbNx = (vLen > 0.2) ? (-phys.vel.x / vLen) : -sinH;
    var fbNz = (vLen > 0.2) ? (-phys.vel.z / vLen) : -cosH;

    for (var iter = 0; iter < 2; iter++) {
      var anyHit = false;
      var px = phys.pos.x;
      var pz = phys.pos.z;
      var cx = Math.floor(px / CELL);
      var cz = Math.floor(pz / CELL);
      _vStamp = (_vStamp + 1) | 0;
      if (_vStamp >= 1000000000) {
        _vStamp = 1;
        for (var ci = 0; ci < circleColliders.length; ci++) circleColliders[ci]._v = 0;
        for (var si = 0; si < segmentColliders.length; si++) segmentColliders[si]._v = 0;
      }
      var vNow = _vStamp;

      for (var ox = -1; ox <= 1; ox++) {
        for (var oz = -1; oz <= 1; oz++) {
          var bucket = grid.get(numCellKey(cx + ox, cz + oz));
          if (!bucket) continue;

          for (var b = 0; b < bucket.length; b++) {
            var obs = bucket[b];
            if (obs._v === vNow) continue;
            obs._v = vNow;

            // Seleccionar el contacto más profundo por obstáculo en este substep (evita 3x impulso simultáneo!)
            var bestPen = 0, bestHx = 0, bestHz = 0, bestNx = 0, bestNz = 0;
            for (var s = 0; s < _carSpheres.length; s++) {
              var sp = _carSpheres[s];
              var sx = phys.pos.x + sinH * sp.offZ;
              var sz = phys.pos.z + cosH * sp.offZ;

              if (obs.kind === "circle") {
                var dx = sx - obs.x;
                var dz = sz - obs.z;
                var minDist = sp.radius + obs.r;
                var d2 = dx * dx + dz * dz;
                if (d2 < minDist * minDist) {
                  var d, nxC, nzC;
                  if (d2 > 1e-8) {
                    d = Math.sqrt(d2);
                    nxC = dx / d; nzC = dz / d;
                  } else {
                    d = 0;
                    nxC = fbNx; nzC = fbNz;
                  }
                  var pen = minDist - d;
                  if (pen > bestPen) {
                    bestPen = pen;
                    bestNx = nxC; bestNz = nzC;
                    bestHx = obs.x + bestNx * obs.r; bestHz = obs.z + bestNz * obs.r;
                  }
                }
              } else if (obs.kind === "segment") {
                var abx = obs.x2 - obs.x1;
                var abz = obs.z2 - obs.z1;
                var len2 = abx * abx + abz * abz + 1e-6;
                var t = ((sx - obs.x1) * abx + (sz - obs.z1) * abz) / len2;
                if (t < 0) t = 0;
                else if (t > 1) t = 1;
                var qx = obs.x1 + abx * t;
                var qz = obs.z1 + abz * t;
                var dx2 = sx - qx;
                var dz2 = sz - qz;
                var minD = sp.radius + obs.r;
                var d2s = dx2 * dx2 + dz2 * dz2;
                if (d2s < minD * minD) {
                  var ds, nxS, nzS;
                  if (d2s > 1e-8) {
                    ds = Math.sqrt(d2s);
                    nxS = dx2 / ds; nzS = dz2 / ds;
                  } else {
                    ds = 0;
                    nxS = fbNx; nzS = fbNz;
                  }
                  var pen2 = minD - ds;
                  if (pen2 > bestPen) {
                    bestPen = pen2;
                    bestNx = nxS; bestNz = nzS;
                    bestHx = qx; bestHz = qz;
                  }
                }
              }
            }
            if (bestPen > 0) {
              anyHit = true;
              resolveContact(phys, bestHx, bestHz, bestNx, bestNz, bestPen, obs.type, obs);
            }
          }
        }
      }
      if (!anyHit) break;
    }
  }

  window.CMR.Snowbanks = {
    clear: clearSnowbanks,
    register: registerSnowbanks
  };

  window.CMR.CollisionWorld = {
    clear: clear,
    addCircle: addCircle,
    addSegment: addSegment,
    addBreakable: addBreakable,
    updateBreakables: updateBreakables,
    resetBreakables: resetBreakables,
    queryAndResolve: queryAndResolve,
    getStats: function () {
      return { circles: circleColliders.length, segments: segmentColliders.length, snowbanks: snowMounds.length, breakables: breakables.length };
    }
  };
})();
