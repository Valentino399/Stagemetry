/* ==========================================================
   Stagemetry v5.14 — Sistema Unificado de Personas Articuladas
   (Window.CMR.CrowdRig)
   - Estética minimalista estilizada de bajo poligonaje (estilo
     Art of Rally / silueta limpia con gorro cónico, tonos mate y
     cero rostros raros).
   - Cinemática directa (Forward Kinematics) real por articulación:
       Pelvis (agacharse, saltar, balanceo)
       ├─ Cadera I/D -> Muslo -> Rodilla I/D -> Pierna + Calzado
       └─ Torso (inclinación + torsión)
          ├─ Cuello -> Cabeza (sigue el auto) -> Gorro / Gorra
          ├─ Hombro I -> Brazo superior -> Codo I -> Antebrazo + Mano
          └─ Hombro D -> Brazo superior -> Codo D -> Antebrazo + Mano (+ paraguas)
   - 5 comportamientos activos (aplaudir, saltar con flexión de
     rodillas, alentar con puños, filmar con celular, balanceo vivo)
     + reacción de SUSTO y HUIDA corriendo con rodillas y codos
     flexionados cuando el auto se acerca o despista hacia ellos!
   - Cero asignaciones de memoria por frame en el bucle de animación.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};
  if (typeof THREE === "undefined") return;

  // Dimensiones anatómicas estilizadas (m)
  var HIP_Y   = 0.78;
  var THIGH_L = 0.39;
  var SHIN_L  = 0.39;
  var TORSO_H = 0.54;
  var SH_X    = 0.255;
  var SH_Y    = 0.48;
  var UARM_L  = 0.27;
  var FARM_L  = 0.26;

  // Caché de geometrías compartidas (pivote exacto en la articulación!)
  var geoCache = null;

  function mergeFlatGeos(list) {
    var nonIdx = [], totalV = 0;
    for (var i = 0; i < list.length; i++) {
      var ng = list[i].index ? list[i].toNonIndexed() : list[i].clone();
      if (!ng.attributes.normal) ng.computeVertexNormals();
      nonIdx.push(ng);
      totalV += ng.attributes.position.count;
    }
    var pos = new Float32Array(totalV * 3);
    var nrm = new Float32Array(totalV * 3);
    var off = 0;
    for (var j = 0; j < nonIdx.length; j++) {
      var g = nonIdx[j];
      pos.set(g.attributes.position.array, off);
      nrm.set(g.attributes.normal.array, off);
      off += g.attributes.position.array.length;
      g.dispose();
    }
    var out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    out.setAttribute("normal",   new THREE.BufferAttribute(nrm, 3));
    return out;
  }

  function getGeos() {
    if (geoCache) return geoCache;

    // Muslo: origen (0,0,0) en CADERA -> baja a -THIGH_L (RODILLA)
    var thigh = new THREE.BoxGeometry(0.150, THIGH_L + 0.04, 0.165);
    thigh.translate(0, -THIGH_L * 0.5 + 0.01, 0);

    // Pierna + calzado: origen (0,0,0) en RODILLA -> baja a -SHIN_L (PIE)
    var shinBar = new THREE.BoxGeometry(0.132, SHIN_L + 0.02, 0.148);
    shinBar.translate(0, -SHIN_L * 0.5 + 0.005, 0);
    var shoe = new THREE.BoxGeometry(0.138, 0.075, 0.205);
    shoe.translate(0, -SHIN_L + 0.035, 0.032);
    var shin = mergeFlatGeos([shinBar, shoe]);
    shinBar.dispose(); shoe.dispose();

    // Torso limpio estilizado: origen en CINTURA (0,0,0) -> sube a +TORSO_H
    var torso = new THREE.BoxGeometry(0.44, TORSO_H + 0.04, 0.23);
    torso.translate(0, TORSO_H * 0.5 - 0.01, 0);

    // Cuello/bufanda sutil
    var neck = new THREE.BoxGeometry(0.20, 0.07, 0.18);
    neck.translate(0, 0.02, 0);

    // Cabeza limpia estilizada (exacto diseño minimalista Art of Rally!)
    var head = new THREE.BoxGeometry(0.215, 0.225, 0.215);
    head.translate(0, 0.115, 0);

    // Gorro cónico limpio calzando exacto sobre la cabeza (estilo imagen 2!)
    var hat = new THREE.CylinderGeometry(0.084, 0.132, 0.135, 8);
    hat.translate(0, 0.285, 0);

    // Brazo superior: origen en HOMBRO (0,0,0) -> baja a -UARM_L (CODO)
    var uArm = new THREE.BoxGeometry(0.118, UARM_L + 0.03, 0.118);
    uArm.translate(0, -UARM_L * 0.5 + 0.01, 0);

    // Antebrazo + puño: origen en CODO (0,0,0) -> baja a -FARM_L (MANO)
    var fArm = new THREE.BoxGeometry(0.104, FARM_L + 0.02, 0.104);
    fArm.translate(0, -FARM_L * 0.5 + 0.005, 0);

    geoCache = {
      thigh: thigh, shin: shin, torso: torso, neck: neck,
      head: head, hat: hat, uArm: uArm, fArm: fArm
    };
    for (var gk in geoCache) {
      if (geoCache.hasOwnProperty(gk) && geoCache[gk]) {
        geoCache[gk].userData = geoCache[gk].userData || {};
        geoCache[gk].userData.keepShared = true;
      }
    }
    return geoCache;
  }

  // Objetos temporales reutilizados (ZERO garbage collection en el bucle 60 FPS!)
  var _mRoot   = new THREE.Matrix4();
  var _mPelvis = new THREE.Matrix4();
  var _mTorso  = new THREE.Matrix4();
  var _mHead   = new THREE.Matrix4();
  var _mJoint  = new THREE.Matrix4();
  var _mUpper  = new THREE.Matrix4();
  var _mLower  = new THREE.Matrix4();
  var _mLocal  = new THREE.Matrix4();
  var _mUmb    = new THREE.Matrix4();
  var _vPos    = new THREE.Vector3();
  var _vHand   = new THREE.Vector3();
  var _vScl    = new THREE.Vector3(1, 1, 1);
  var _qTmp    = new THREE.Quaternion();
  var _eTmp    = new THREE.Euler(0, 0, 0, "YXZ");

  function setLocalM(mat, x, y, z, rx, ry, rz, sx, sy, sz) {
    _vPos.set(x, y, z);
    _eTmp.set(rx, ry, rz, "YXZ");
    _qTmp.setFromEuler(_eTmp);
    _vScl.set(sx !== undefined ? sx : 1, sy !== undefined ? sy : 1, sz !== undefined ? sz : 1);
    mat.compose(_vPos, _qTmp, _vScl);
  }

  // Calcula ángulos articulares realistas (caderas, rodillas, torso, cabeza, hombros y codos)
  function computePose(p, excite, headRelYaw, isStormNow, out) {
    var ph = p.phase || 0;
    var scare = p.scare || 0;
    var style = p.actStyle || 0; // 0:cheer_jump 1:clap 2:fist_pump 3:phone_film 4:sway_wave

    // Valores base en reposo vivo (NUNCA congelados como estatuas!)
    var jumpY = 0;
    var hipSwayX = Math.sin(ph * 0.5) * 0.025;
    var hipPitchL = 0, kneeL = 0.08;
    var hipPitchR = 0, kneeR = 0.08;
    var torsoPitch = 0.03 + Math.sin(ph * 0.5) * 0.025;
    var torsoYaw = Math.sin(ph * 0.5) * 0.06;
    var torsoRoll = Math.sin(ph * 0.5) * 0.03;
    var headPitch = 0.02 * Math.sin(ph);

    var shXL = -0.06, shZL =  0.10, elXL = -0.22, elZL =  0.0;
    var shXR = -0.06, shZR = -0.10, elXR = -0.22, elZR =  0.0;

    if (scare > 0.14) {
      // MODO SUSTO / HUIDA: carrera con rodillas altas + inclinación + codos muy flexionados cubriendo rostro!
      var runS = Math.sin(ph);
      var runC = Math.cos(ph);
      var stride = 0.52 + scare * 0.34;
      hipPitchL = -runS * stride - 0.16 * scare;
      hipPitchR =  runS * stride - 0.16 * scare;
      // Rodilla se dobla fuerte al levantar la pierna adelante y al impulsar atrás!
      kneeL = Math.max(0.14, 0.25 + Math.max(0, runS) * 0.95 + Math.max(0, -runC) * 0.35) * (0.45 + 0.55 * scare);
      kneeR = Math.max(0.14, 0.25 + Math.max(0, -runS) * 0.95 + Math.max(0, runC) * 0.35) * (0.45 + 0.55 * scare);
      jumpY = Math.abs(runS) * 0.11 * scare - 0.12 * scare;

      torsoPitch = -0.22 * scare + Math.sin(ph * 2.0) * 0.05; // Se agacha / inclina protegiéndose
      torsoYaw   = runS * 0.18 * scare;
      torsoRoll  = runS * 0.08 * scare;
      headPitch  = 0.28 * scare;

      // Brazos doblados por el codo levantados delante de la cara cubriéndose!
      shXL = -1.42 * scare - 0.18; shZL =  0.22 + Math.sin(ph) * 0.10;
      elXL = -1.62 * scare - 0.15; elZL = -0.44 * scare;
      shXR = -1.42 * scare - 0.18; shZR = -0.22 + Math.cos(ph) * 0.10;
      elXR = -1.62 * scare - 0.15; elZR =  0.44 * scare;
    } else if (style === 0) {
      // 0. SALTO DE FESTEJO CON ANTICIPACIÓN DE RODILLAS (flexiona -> salta -> amortigua!)
      var sWave = Math.sin(ph);
      var crouch = Math.max(0, -sWave) * (0.14 + excite * 0.36);
      var air    = Math.max(0,  sWave) * (0.04 + excite * 0.26);
      hipPitchL = -crouch - air * 0.55;
      hipPitchR = -crouch - air * 0.45;
      kneeL = crouch * 2.0 + air * 1.15;
      kneeR = crouch * 2.0 + air * 1.05;
      jumpY = air - THIGH_L * 2.0 * (1.0 - Math.cos(crouch));

      torsoPitch = crouch * 0.35 - air * 0.14;
      torsoYaw   = Math.sin(ph * 0.5) * 0.10;
      torsoRoll  = Math.cos(ph * 0.5) * 0.06;
      headPitch  = -air * 0.20;

      // Brazos arriba bombeando con codos flexionados (nunca palos rectos!)
      var pumpL = Math.sin(ph + 0.4) * (0.28 + excite * 0.32);
      var pumpR = Math.sin(ph + 1.1) * (0.28 + excite * 0.32);
      shXL = -1.85 - excite * 0.65 + pumpL * 0.5; shZL =  0.34 + excite * 0.26;
      elXL = -0.55 - Math.max(0, -pumpL) * 0.85;  elZL = -0.22;
      shXR = -1.85 - excite * 0.65 + pumpR * 0.5; shZR = -0.34 - excite * 0.26;
      elXR = -0.55 - Math.max(0, -pumpR) * 0.85;  elZR =  0.22;
    } else if (style === 1) {
      // 1. APLAUSO RÍTMICO CON CODOS DOBLADOS FRENTE AL PECHO + BALANCEO DE RODILLAS
      var clap = Math.sin(ph * 2.1);
      var bounce = Math.abs(Math.sin(ph * 1.05));
      var cBend = 0.08 + bounce * (0.12 + excite * 0.14);
      hipPitchL = -cBend; kneeL = cBend * 2.0;
      hipPitchR = -cBend * 0.85; kneeR = cBend * 1.7;
      jumpY = -THIGH_L * 2.0 * (1.0 - Math.cos(cBend)) + bounce * 0.03 * excite;

      torsoPitch = 0.06 + bounce * 0.07 * excite;
      torsoYaw   = Math.sin(ph * 0.6) * 0.09;
      headPitch  = Math.sin(ph * 2.1) * 0.08;

      var clapIn = (clap * 0.5 + 0.5); // 0 = abierto, 1 = palmas juntas!
      shXL = -0.68 - excite * 0.22; shZL =  0.14 - clapIn * 0.28;
      elXL = -1.25 - clapIn * 0.18; elZL = -0.22 - clapIn * 0.52;
      shXR = -0.68 - excite * 0.22; shZR = -0.14 + clapIn * 0.28;
      elXR = -1.25 - clapIn * 0.18; elZR =  0.22 + clapIn * 0.52;
    } else if (style === 2) {
      // 2. PUÑO ALENTANDO ALTERNADO (estilo hinchada de rally!)
      var alt = Math.sin(ph * 1.25);
      var shift = Math.sin(ph * 0.625);
      var bL = 0.08 + Math.max(0,  shift) * (0.14 + excite * 0.16);
      var bR = 0.08 + Math.max(0, -shift) * (0.14 + excite * 0.16);
      hipPitchL = -bL; kneeL = bL * 2.0;
      hipPitchR = -bR; kneeR = bR * 2.0;
      jumpY = -THIGH_L * 2.0 * (1.0 - Math.cos(Math.max(bL, bR))) + Math.max(0, Math.abs(alt) - 0.5) * 0.08 * excite;

      torsoPitch = 0.05 + excite * 0.06;
      torsoYaw   = alt * (0.12 + excite * 0.14);
      torsoRoll  = shift * 0.07;

      var upL = Math.max(0,  alt);
      var upR = Math.max(0, -alt);
      shXL = -0.45 - upL * (1.55 + excite * 0.55); shZL =  0.22 + upL * 0.22;
      elXL = -0.75 - (1.0 - upL) * 0.65;           elZL = -0.18;
      shXR = -0.45 - upR * (1.55 + excite * 0.55); shZR = -0.22 - upR * 0.22;
      elXR = -0.75 - (1.0 - upR) * 0.65;           elZR =  0.18;
    } else if (style === 3) {
      // 3. FILMANDO / SACANDO FOTOS CON CELULAR SIGUIENDO EL AUTO
      var sway = Math.sin(ph * 0.55);
      var bF = 0.10 + excite * 0.12;
      hipPitchL = -bF; kneeL = bF * 2.0;
      hipPitchR = -bF * 0.9; kneeR = bF * 1.8;
      jumpY = -THIGH_L * 2.0 * (1.0 - Math.cos(bF));

      torsoPitch = 0.08 + excite * 0.06;
      torsoYaw   = headRelYaw * 0.55; // El torso gira siguiendo la cámara!
      torsoRoll  = sway * 0.03;

      shXL = -1.02 - excite * 0.18; shZL = -0.10;
      elXL = -1.32;                 elZL = -0.28;
      shXR = -1.02 - excite * 0.18; shZR =  0.10;
      elXR = -1.32;                 elZR =  0.28;
    } else {
      // 4. SALUDO ASIMÉTRICO CON CODO FLEXIONADO + BALANCEO DE CADERA
      var wv = Math.sin(ph * 1.5);
      var sw = Math.sin(ph * 0.55);
      var bS = 0.08 + Math.abs(sw) * 0.12;
      hipPitchL = -bS; kneeL = bS * 2.0;
      hipPitchR = -bS * 0.8; kneeR = bS * 1.6;
      jumpY = -THIGH_L * 2.0 * (1.0 - Math.cos(bS));

      torsoPitch = 0.04;
      torsoYaw   = sw * 0.12 + headRelYaw * 0.25;
      torsoRoll  = sw * 0.05;

      // Mano izquierda saluda doblando el codo, mano derecha apoyada relajada en la cintura!
      shXL = -1.55 - excite * 0.65; shZL =  0.40 + wv * 0.16;
      elXL = -0.65 + wv * 0.42;     elZL = -0.25 + wv * 0.30;
      shXR = -0.18;                 shZR = -0.34;
      elXR = -0.95;                 elZR =  0.42;
    }

    // v5.113 — Pose sentada en butacas de tribuna (mantiene torso/cabeza/brazos y fotos activos!)
    if (p.seated && scare <= 0.14) {
      hipPitchL = -1.48;
      hipPitchR = -1.45;
      kneeL = 1.46;
      kneeR = 1.44;
      jumpY = -0.34 + Math.sin(ph * 0.75) * 0.015;
      torsoPitch = Math.max(-0.08, Math.min(0.18, torsoPitch * 0.65));
    }

    // v5.15 — Si sostiene paraguas en tormenta (incluso al asustarse/correr):
    // el brazo derecho lo sostiene firme a la altura del pecho/hombro (el izquierdo sigue cubriendo la cara!)
    if (isStormNow && p.umbSlot >= 0) {
      shXR = -0.82 - scare * 0.20;
      shZR = -0.06 - scare * 0.04;
      elXR = -1.16 + Math.sin(ph * 0.6) * 0.05 + scare * 0.10;
      elZR =  0.14;
    }

    // v6.2.3 — Si sostiene una bengala: brazo derecho en alto agitándola suavemente
    if (p.flareHold) {
      jumpY *= 0.25;
      shXR = -2.68 + Math.sin(ph * 0.85) * 0.14;
      shZR = -0.20 + Math.cos(ph * 0.72) * 0.12;
      elXR = -0.18 + Math.sin(ph * 0.85) * 0.06;
      elZR =  0.08;
    }

    out.jumpY      = jumpY;
    out.hipSwayX   = hipSwayX;
    out.hipPitchL  = hipPitchL; out.kneeL = kneeL;
    out.hipPitchR  = hipPitchR; out.kneeR = kneeR;
    out.torsoPitch = torsoPitch; out.torsoYaw = torsoYaw; out.torsoRoll = torsoRoll;
    out.headPitch  = headPitch;
    out.shXL = shXL; out.shZL = shZL; out.elXL = elXL; out.elZL = elZL;
    out.shXR = shXR; out.shZR = shZR; out.elXR = elXR; out.elZR = elZR;
  }

  var _mZero   = new THREE.Matrix4().makeScale(0, 0, 0);
  var _pose = {};

  function writeArticulatedSpectator(L, idx, p, excite, headRelYaw, isStormNow) {
    if (p.nightOnly && !L._isNight) {
      L.thighLInst.setMatrixAt(idx, _mZero);
      L.shinLInst.setMatrixAt(idx, _mZero);
      L.thighRInst.setMatrixAt(idx, _mZero);
      L.shinRInst.setMatrixAt(idx, _mZero);
      L.torsoInst.setMatrixAt(idx, _mZero);
      L.headInst.setMatrixAt(idx, _mZero);
      L.uArmLInst.setMatrixAt(idx, _mZero);
      L.fArmLInst.setMatrixAt(idx, _mZero);
      L.uArmRInst.setMatrixAt(idx, _mZero);
      L.fArmRInst.setMatrixAt(idx, _mZero);
      if (p.hatSlot >= 0 && L.hatInst) L.hatInst.setMatrixAt(p.hatSlot, _mZero);
      if (p.umbSlot >= 0 && L.umbPoleInst && L.umbCanopyInst) {
        L.umbPoleInst.setMatrixAt(p.umbSlot, _mZero);
        L.umbCanopyInst.setMatrixAt(p.umbSlot, _mZero);
      }
      return;
    }
    var s = p.scale || p.sc || 1.0;
    var curX = p.x + (p.fleeX || 0);
    var curZ = p.z + (p.fleeZ || 0);
    var curY = (p.curY !== undefined) ? p.curY : p.y;
    var bodyYaw = (p.bodyYaw !== undefined) ? p.bodyYaw : p.yaw;

    computePose(p, excite, headRelYaw, isStormNow, _pose);

    // 1. Raíz del personaje en el suelo (posición + giro + escala uniforme)
    setLocalM(_mRoot, curX, curY, curZ, 0, bodyYaw, 0, s, s, s);

    // 2. Pelvis (sube al saltar, baja al flexionar rodillas, leve balanceo lateral)
    setLocalM(_mLocal, _pose.hipSwayX, HIP_Y + _pose.jumpY, 0, 0, 0, 0);
    _mPelvis.multiplyMatrices(_mRoot, _mLocal);

    // 3. Pierna Izquierda: Pelvis -> Cadera I -> Muslo -> Rodilla I -> Pierna + Calzado
    setLocalM(_mLocal, 0.108, 0, 0, _pose.hipPitchL, 0, 0);
    _mUpper.multiplyMatrices(_mPelvis, _mLocal);
    L.thighLInst.setMatrixAt(idx, _mUpper);

    setLocalM(_mLocal, 0, -THIGH_L, 0, _pose.kneeL, 0, 0);
    _mLower.multiplyMatrices(_mUpper, _mLocal);
    L.shinLInst.setMatrixAt(idx, _mLower);

    // 4. Pierna Derecha: Pelvis -> Cadera D -> Muslo -> Rodilla D -> Pierna + Calzado
    setLocalM(_mLocal, -0.108, 0, 0, _pose.hipPitchR, 0, 0);
    _mUpper.multiplyMatrices(_mPelvis, _mLocal);
    L.thighRInst.setMatrixAt(idx, _mUpper);

    setLocalM(_mLocal, 0, -THIGH_L, 0, _pose.kneeR, 0, 0);
    _mLower.multiplyMatrices(_mUpper, _mLocal);
    L.shinRInst.setMatrixAt(idx, _mLower);

    // 5. Torso articulado desde la cintura (inclinación + torsión + balanceo)
    setLocalM(_mLocal, 0, 0.02, 0, _pose.torsoPitch, _pose.torsoYaw, _pose.torsoRoll);
    _mTorso.multiplyMatrices(_mPelvis, _mLocal);
    L.torsoInst.setMatrixAt(idx, _mTorso);

    // 6. Cabeza y Gorro articulados desde el cuello (siguen el auto suavemente!)
    var remHeadYaw = Math.max(-0.85, Math.min(0.85, headRelYaw - _pose.torsoYaw));
    setLocalM(_mLocal, 0, TORSO_H + 0.01, 0, _pose.headPitch, remHeadYaw, 0);
    _mHead.multiplyMatrices(_mTorso, _mLocal);
    L.headInst.setMatrixAt(idx, _mHead);
    if (p.hatSlot >= 0 && L.hatInst) {
      L.hatInst.setMatrixAt(p.hatSlot, _mHead);
    }

    // 7. Brazo Izquierdo: Torso -> Hombro I -> Brazo superior -> Codo I -> Antebrazo
    setLocalM(_mLocal, SH_X, SH_Y, 0, _pose.shXL, 0, _pose.shZL);
    _mUpper.multiplyMatrices(_mTorso, _mLocal);
    L.uArmLInst.setMatrixAt(idx, _mUpper);

    setLocalM(_mLocal, 0, -UARM_L, 0, _pose.elXL, 0, _pose.elZL);
    _mLower.multiplyMatrices(_mUpper, _mLocal);
    L.fArmLInst.setMatrixAt(idx, _mLower);

    // 8. Brazo Derecho: Torso -> Hombro D -> Brazo superior -> Codo D -> Antebrazo
    setLocalM(_mLocal, -SH_X, SH_Y, 0, _pose.shXR, 0, _pose.shZR);
    _mUpper.multiplyMatrices(_mTorso, _mLocal);
    L.uArmRInst.setMatrixAt(idx, _mUpper);

    setLocalM(_mLocal, 0, -UARM_L, 0, _pose.elXR, 0, _pose.elZR);
    _mLower.multiplyMatrices(_mUpper, _mLocal);
    L.fArmRInst.setMatrixAt(idx, _mLower);

    // 9. v5.15 — Paraguas anclado EXACTO a la posición mundial de la mano derecha pero SIEMPRE vertical
    //    sobre la cabeza (nunca hereda el giro invertido del antebrazo ni atraviesa la tela con el palo!)
    if (p.flareObj) {
      _vHand.set(0, -FARM_L, 0).applyMatrix4(_mLower);
      var fo = p.flareObj;
      var tipX = _vHand.x;
      var tipY = _vHand.y + 0.26 * s;
      var tipZ = _vHand.z;
      if (fo.stick) {
        fo.stick.position.set(_vHand.x, _vHand.y + 0.13 * s, _vHand.z);
      }
      if (fo.sprite) fo.sprite.position.set(tipX, tipY, tipZ);
      if (fo.aura) fo.aura.position.set(tipX, tipY + 0.95, tipZ);
      if (fo.pos) fo.pos.set(tipX, tipY, tipZ);
    }

    if (p.umbSlot >= 0 && L.umbCanopyInst && L.umbPoleInst) {
      _vHand.set(0, -FARM_L, 0).applyMatrix4(_mLower);
      var scareU   = p.scare || 0;
      var windSway = Math.sin((p.phase || 0) * 0.7) * 0.05;
      var baseTilt = Math.max(-0.12, Math.min(0.12, p.umbTilt || 0));
      var uPitch   = -0.22 + scareU * 0.16 + windSway * 0.5;
      var uRoll    = -0.16 + baseTilt + windSway;

      setLocalM(_mUmb, _vHand.x, _vHand.y, _vHand.z, uPitch, bodyYaw, uRoll, s, s, s);
      L.umbPoleInst.setMatrixAt(p.umbSlot, _mUmb);

      // Lona montada en el tope superior del palo (y=0.80 -> borde a 0.69, cúspide a 0.91, punta del palo en 0.90!)
      setLocalM(_mLocal, 0, 0.80, 0, 0, 0, 0);
      _mJoint.multiplyMatrices(_mUmb, _mLocal);
      L.umbCanopyInst.setMatrixAt(p.umbSlot, _mJoint);
    }
  }

  function buildSingleCrowdChunk(list, parentGrp, sharedMats, opts) {
    var g = getGeos();
    var n = list.length;
    var pantsMat = sharedMats.pants;
    var shirtMat = sharedMats.shirt;
    var headMat  = sharedMats.head;
    var hatMat   = sharedMats.hat;

    var L = {
      list: list,
      grp: parentGrp,
      _isNight: !!opts.initNight,
      _isStorm: !!opts.initStorm,
      _chunkVis: true,
      mats: sharedMats,
      thighLInst: new THREE.InstancedMesh(g.thigh, pantsMat, n),
      shinLInst:  new THREE.InstancedMesh(g.shin,  pantsMat, n),
      thighRInst: new THREE.InstancedMesh(g.thigh, pantsMat, n),
      shinRInst:  new THREE.InstancedMesh(g.shin,  pantsMat, n),
      torsoInst:  new THREE.InstancedMesh(g.torso, shirtMat, n),
      headInst:   new THREE.InstancedMesh(g.head,  headMat,  n),
      uArmLInst:  new THREE.InstancedMesh(g.uArm,  shirtMat, n),
      fArmLInst:  new THREE.InstancedMesh(g.fArm,  shirtMat, n),
      uArmRInst:  new THREE.InstancedMesh(g.uArm,  shirtMat, n),
      fArmRInst:  new THREE.InstancedMesh(g.fArm,  shirtMat, n),
      hatInst: null,
      umbCanopyInst: null,
      umbPoleInst: null,
      armRInst: null
    };
    L.armRInst = L.uArmRInst;

    var hatsIdx = [], umbIdx = [];
    for (var i = 0; i < n; i++) {
      var p = list[i];
      if (p.phase === undefined) p.phase = ((i * 1.618) % 1) * 6.283;
      if (p.scale === undefined) p.scale = p.sc || 1.0;
      if (p.actStyle === undefined) {
        p.actStyle = (p.hasPhone) ? 3 : ((i * 7 + Math.floor(p.phase * 10)) % 5);
      }
      if (p.hasHat === undefined) p.hasHat = ((i % 3) !== 0);
      if (p.hasHat) hatsIdx.push(i);
      if (opts.includeUmbrellas && p.hasUmbrella) umbIdx.push(i);
    }

    if (hatsIdx.length > 0) L.hatInst = new THREE.InstancedMesh(g.hat, hatMat, hatsIdx.length);
    if (umbIdx.length > 0 && opts.umbCanopyMat && opts.umbPoleMat) {
      var poleG = new THREE.CylinderGeometry(0.014, 0.016, 0.96, 6);
      poleG.translate(0, 0.42, 0);
      L.umbPoleInst   = new THREE.InstancedMesh(poleG, opts.umbPoleMat, umbIdx.length);
      L.umbCanopyInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.64, 0.22, 10), opts.umbCanopyMat, umbIdx.length);
    }

    var cTmp = new THREE.Color();
    var hatColors = [0xd46a6a, 0x262c36, 0x3b6696, 0xd8a63c, 0x3a6e4c, 0x7a4452, 0xc4ccd4];
    var hatMap = {}, umbMap = {};
    for (var hi = 0; hi < hatsIdx.length; hi++) {
      var spH = list[hatsIdx[hi]];
      hatMap[hatsIdx[hi]] = hi;
      cTmp.setHex(spH.hatCol !== undefined ? spH.hatCol : hatColors[hi % hatColors.length]);
      L.hatInst.setColorAt(hi, cTmp);
    }
    for (var ui = 0; ui < umbIdx.length; ui++) {
      umbMap[umbIdx[ui]] = ui;
      cTmp.setHex(list[umbIdx[ui]].umbCol || 0xe02828);
      L.umbCanopyInst.setColorAt(ui, cTmp);
    }

    var initStorm = !!opts.initStorm;
    for (var k = 0; k < n; k++) {
      var pk = list[k];
      pk.hatSlot = (hatMap[k] !== undefined) ? hatMap[k] : -1;
      pk.umbSlot = (umbMap[k] !== undefined) ? umbMap[k] : -1;
      cTmp.setHex(pk.shirtCol !== undefined ? pk.shirtCol : (pk.shirt !== undefined ? pk.shirt : 0xe5e0c8));
      L.torsoInst.setColorAt(k, cTmp);
      L.uArmLInst.setColorAt(k, cTmp);
      L.fArmLInst.setColorAt(k, cTmp);
      L.uArmRInst.setColorAt(k, cTmp);
      L.fArmRInst.setColorAt(k, cTmp);
      cTmp.setHex(pk.skinCol !== undefined ? pk.skinCol : (pk.skin !== undefined ? pk.skin : 0xeec6a4));
      L.headInst.setColorAt(k, cTmp);
      writeArticulatedSpectator(L, k, pk, 0.22, 0, initStorm);
    }

    var meshes = [
      L.thighLInst, L.shinLInst, L.thighRInst, L.shinRInst,
      L.torsoInst, L.headInst, L.uArmLInst, L.fArmLInst, L.uArmRInst, L.fArmRInst
    ];
    if (L.hatInst) meshes.push(L.hatInst);
    if (L.umbPoleInst && L.umbCanopyInst) meshes.push(L.umbPoleInst, L.umbCanopyInst);
    for (var mi = 0; mi < meshes.length; mi++) {
      meshes[mi].instanceMatrix.needsUpdate = true;
      if (meshes[mi].instanceColor) meshes[mi].instanceColor.needsUpdate = true;
      meshes[mi].frustumCulled = false;
      if (meshes[mi] === L.umbPoleInst || meshes[mi] === L.umbCanopyInst) {
        meshes[mi].visible = initStorm;
      }
      parentGrp.add(meshes[mi]);
    }
    L._allMeshes = meshes;
    return L;
  }

  function createInstancedCrowd(list, parentGrp, opts) {
    if (!list || !list.length || (window.CMR && window.CMR._noPeople)) return null;
    opts = opts || {};
    var useFastMat = !!(opts.fastMat || (window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile()));
    var sharedMats = {
      pants: useFastMat ? new THREE.MeshLambertMaterial({ color: 0x222938 }) : new THREE.MeshStandardMaterial({ color: 0x222938, roughness: 0.92 }),
      shirt: useFastMat ? new THREE.MeshLambertMaterial({ color: 0xffffff }) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.90 }),
      head:  useFastMat ? new THREE.MeshLambertMaterial({ color: 0xffffff }) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 }),
      hat:   useFastMat ? new THREE.MeshLambertMaterial({ color: 0xffffff }) : new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.90 })
    };
    if (opts.initNight) {
      sharedMats.shirt.color.setHex(0xb6becb);
      sharedMats.head.color.setHex(0xc8cfd9);
      sharedMats.hat.color.setHex(0xbcc4d0);
    }

    if (list.length <= 60) {
      return buildSingleCrowdChunk(list, parentGrp, sharedMats, opts);
    }

    var CHUNK = 340;
    var buckets = {}, bKeys = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      var bk = Math.floor(p.x / CHUNK) + "," + Math.floor(p.z / CHUNK);
      var b = buckets[bk];
      if (!b) {
        b = { list: [], minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, minZ: 1e9, maxZ: -1e9 };
        buckets[bk] = b; bKeys.push(bk);
      }
      b.list.push(p);
      if (p.x < b.minX) b.minX = p.x; if (p.x > b.maxX) b.maxX = p.x;
      if (p.y < b.minY) b.minY = p.y; if (p.y > b.maxY) b.maxY = p.y;
      if (p.z < b.minZ) b.minZ = p.z; if (p.z > b.maxZ) b.maxZ = p.z;
    }

    var chunks = [];
    for (var ki = 0; ki < bKeys.length; ki++) {
      var bo = buckets[bKeys[ki]];
      var subL = buildSingleCrowdChunk(bo.list, parentGrp, sharedMats, opts);
      var cx = (bo.minX + bo.maxX) * 0.5;
      var cy = (bo.minY + bo.maxY) * 0.5;
      var cz = (bo.minZ + bo.maxZ) * 0.5;
      var rad = Math.hypot((bo.maxX - bo.minX) * 0.5, (bo.maxY - bo.minY) * 0.5, (bo.maxZ - bo.minZ) * 0.5) + 8.0;
      chunks.push({ cx: cx, cz: cz, rad: rad, sphere: new THREE.Sphere(new THREE.Vector3(cx, cy, cz), rad), chunk: subL });
    }
    var first = chunks[0].chunk;
    return {
      list: list,
      grp: parentGrp,
      _isNight: !!opts.initNight,
      _isStorm: !!opts.initStorm,
      _chunks: chunks,
      mats: sharedMats,
      armRInst: first.armRInst,
      umbCanopyInst: first.umbCanopyInst,
      umbPoleInst: first.umbPoleInst
    };
  }

  function setChunkMeshesVis(ch, vis, isStorm) {
    if (ch._chunkVis === vis) return;
    ch._chunkVis = vis;
    if (!ch._allMeshes) return;
    for (var m = 0; m < ch._allMeshes.length; m++) {
      var mesh = ch._allMeshes[m];
      if (mesh === ch.umbPoleInst || mesh === ch.umbCanopyInst) {
        mesh.visible = vis && !!isStorm;
      } else {
        mesh.visible = vis;
      }
    }
  }

  function sampleFootY(getEl, x, z, fallbackY) {
    if (!getEl) return fallbackY || 0;
    var y0 = getEl(x, z);
    var y1 = getEl(x + 0.18, z), y2 = getEl(x - 0.18, z);
    var y3 = getEl(x, z + 0.18), y4 = getEl(x, z - 0.18);
    var ym = y0;
    if (y1 > ym) ym = y1;
    if (y2 > ym) ym = y2;
    if (y3 > ym) ym = y3;
    if (y4 > ym) ym = y4;
    return isFinite(ym) ? ym : (fallbackY || 0);
  }

  function animateCrowd(L, dt, px, pz, vxCar, vzCar, carSpd, rightXCar, rightZCar, stormOn, getElevationAt, opts) {
    if (!L || !L.list || !L.list.length) return { score: 0, panAcc: 0, weight: 0 };
    if (L._chunks && L._chunks.length) {
      var propDistC = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("propSmallDist") || 280) : 280;
      var engCh = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var p2Ch = (engCh && engCh.isSplitScreen && engCh.isSplitScreen() && engCh.physics2) ? engCh.physics2 : null;
      var totScore = 0, totPan = 0, totW = 0;
      for (var ci = 0; ci < L._chunks.length; ci++) {
        var cRec = L._chunks[ci];
        var cdx = cRec.cx - px, cdz = cRec.cz - pz;
        var cd2 = cdx * cdx + cdz * cdz;
        if (p2Ch) {
          var cdx2 = cRec.cx - p2Ch.pos.x, cdz2 = cRec.cz - p2Ch.pos.z;
          var cd2_2 = cdx2 * cdx2 + cdz2 * cdz2;
          if (cd2_2 < cd2) cd2 = cd2_2;
        }
        var cLim = propDistC + cRec.rad;
        if (cd2 > cLim * cLim) {
          setChunkMeshesVis(cRec.chunk, false, stormOn);
          continue;
        }
        setChunkMeshesVis(cRec.chunk, true, stormOn);
        var cr = animateCrowd(cRec.chunk, dt, px, pz, vxCar, vzCar, carSpd, rightXCar, rightZCar, stormOn, getElevationAt, opts);
        totScore += cr.score; totPan += cr.panAcc; totW += cr.weight;
      }
      if (!L._lastAudioRes) L._lastAudioRes = { score: 0, panAcc: 0, weight: 0 };
      L._lastAudioRes.score = totScore;
      L._lastAudioRes.panAcc = totPan;
      L._lastAudioRes.weight = totW;
      return L._lastAudioRes;
    }
    opts = opts || {};
    var isMobC = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    // v5.27 — LOD por distancia sin saltos: público cercano (<58m) SIEMPRE fluido a 60Hz; lejano cada 3 cuadros!
    L._lodTick = (L._lodTick || 0) + 1;
    var updateFar = ((L._lodTick % 3) === 0);
    var nearLodSq = isMobC ? 2704 : 3600; // 52m móvil / 60m PC
    var maxDistSq = isMobC ? Math.min(opts.maxDistSq || 11025, 11025) : (opts.maxDistSq || 19600);
    var allowFlee = (opts.allowFlee !== false);
    var engC = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var p2 = (engC && engC.isSplitScreen && engC.isSplitScreen() && engC.physics2) ? engC.physics2 : null;
    var p2x = p2 ? p2.pos.x : 0, p2z = p2 ? p2.pos.z : 0;
    var vx2 = (p2 && p2.vel) ? (p2.vel.x || 0) : 0;
    var vz2 = (p2 && p2.vel) ? (p2.vel.z || 0) : 0;
    var spd2 = p2 ? (p2.speedMs || Math.hypot(vx2, vz2)) : 0;
    var rX2 = p2 ? -Math.cos(p2.heading || 0) : 0;
    var rZ2 = p2 ? Math.sin(p2.heading || 0) : 0;

    var dirty = false;
    var score = 0, panAcc = 0, weight = 0;
    var list = L.list;

    for (var i = 0; i < list.length; i++) {
      var sp = list[i];
      if (sp.nightOnly && !L._isNight) continue;
      var curX = sp.x + (sp.fleeX || 0);
      var curZ = sp.z + (sp.fleeZ || 0);
      var dx = px - curX, dz = pz - curZ;
      var d2 = dx * dx + dz * dz;
      var useP2 = false;
      var aPx = px, aPz = pz, aVx = vxCar, aVz = vzCar, aSpd = carSpd, aRx = rightXCar, aRz = rightZCar;
      if (p2) {
        var dx2 = p2x - curX, dz2 = p2z - curZ;
        var d2_2 = dx2 * dx2 + dz2 * dz2;
        if (d2_2 < d2) {
          useP2 = true;
          dx = dx2; dz = dz2; d2 = d2_2;
          aPx = p2x; aPz = p2z; aVx = vx2; aVz = vz2; aSpd = spd2; aRx = rX2; aRz = rZ2;
        }
      }

      if (d2 < maxDistSq) {
        if (d2 > nearLodSq && !updateFar) {
          sp._farDt = (sp._farDt || 0) + dt;
          continue;
        }
        var effDt = dt + (sp._farDt || 0);
        sp._farDt = 0;
        var d = Math.sqrt(d2) + 1e-4;
        var nearExcite = Math.max(0, 1.0 - d / 82.0);

        if (opts.reportAudio && !useP2 && d < 62.0) {
          var wC = Math.pow(1.0 - d / 62.0, 1.35);
          score += wC;
          var relR = (curX - px) * rightXCar + (curZ - pz) * rightZCar;
          panAcc += Math.max(-1, Math.min(1, relR / 14.0)) * wC;
          weight += wC;
        }

        // Detección de peligro (susto + carrera articulada lejos del auto más cercano!)
        var danger = 0.0;
        var awayX = -dx / d, awayZ = -dz / d;
        if (allowFlee && !sp.noFlee) {
          var approachVel = (aVx * awayX + aVz * awayZ);
          if (d < 6.8) {
            danger = Math.min(1.0, (6.8 - d) / 4.2 + 0.38);
          } else if (d < 14.5 && (aSpd > 5.0 || approachVel > 3.0)) {
            danger = Math.min(1.0, ((14.5 - d) / 9.5) * (0.45 + Math.max(0, approachVel) / 18.0));
          } else if (d < 24.0 && approachVel > 10.5) {
            var latMiss = Math.abs((curX - aPx) * (aVz / (aSpd + 1e-4)) - (curZ - aPz) * (aVx / (aSpd + 1e-4)));
            if (latMiss < 6.8) danger = Math.min(1.0, (1.0 - latMiss / 6.8) * ((24.0 - d) / 14.0));
          }
        }

        var curScare = sp.scare || 0;
        if (danger > curScare) curScare += (danger - curScare) * Math.min(1, dt * 13.0);
        else curScare = Math.max(0, curScare - dt * 0.58);
        sp.scare = curScare;

        if (curScare > 0.14) {
          var fx = sp.fleeX || 0, fz = sp.fleeZ || 0;
          var curFleeDist = Math.hypot(fx, fz);
          var maxFlee = 2.6 + curScare * 0.85;
          if (curFleeDist < maxFlee && d < 16.5) {
            var runSpd = (3.4 + curScare * 4.2) * dt;
            fx += awayX * runSpd; fz += awayZ * runSpd;
            var nf = Math.hypot(fx, fz);
            if (nf > maxFlee) { fx *= maxFlee / nf; fz *= maxFlee / nf; }
            sp.fleeX = fx; sp.fleeZ = fz;
            if (getElevationAt) sp.curY = sampleFootY(getElevationAt, sp.x + fx, sp.z + fz, sp.y);
          }
          if (danger > 0.55 && d < 12.5 && window.CMR.SoundEngine && window.CMR.SoundEngine.playCrowdGasp) {
            var gPan = Math.max(-0.9, Math.min(0.9, ((curX - aPx) * aRx + (curZ - aPz) * aRz) / 12.0));
            window.CMR.SoundEngine.playCrowdGasp(Math.min(1.0, danger), gPan);
          }
        } else if (sp.fleeX || sp.fleeZ) {
          sp.fleeX *= Math.max(0, 1.0 - dt * 1.1);
          sp.fleeZ *= Math.max(0, 1.0 - dt * 1.1);
          if (Math.hypot(sp.fleeX, sp.fleeZ) < 0.04) {
            sp.fleeX = 0; sp.fleeZ = 0; sp.curY = sp.y;
          } else if (getElevationAt) {
            sp.curY = sampleFootY(getElevationAt, sp.x + sp.fleeX, sp.z + sp.fleeZ, sp.y);
          }
        }

        var excite = (curScare > 0.14) ? 0.0 : (0.22 + nearExcite * 0.78);
        var rate = (curScare > 0.14) ? (13.5 + curScare * 7.5) : (3.4 + nearExcite * 5.8);
        sp.phase = (sp.phase || 0) + effDt * rate;

        var toCarYaw = Math.atan2(dx, dz);
        sp.bodyYaw = (curScare > 0.28) ? Math.atan2(awayX, awayZ) : sp.yaw;
        var headRel = toCarYaw - sp.bodyYaw;
        while (headRel >  Math.PI) headRel -= Math.PI * 2;
        while (headRel < -Math.PI) headRel += Math.PI * 2;
        headRel = Math.max(-0.95, Math.min(0.95, headRel));

        writeArticulatedSpectator(L, i, sp, excite, headRel, stormOn);
        sp.wasActive = true;
        dirty = true;
      } else if (sp.wasActive) {
        sp.scare = 0; sp.fleeX = 0; sp.fleeZ = 0; sp.curY = sp.y; sp.bodyYaw = sp.yaw;
        writeArticulatedSpectator(L, i, sp, 0.18, 0, stormOn);
        sp.wasActive = false;
        dirty = true;
      }
    }

    if (dirty && L._allMeshes) {
      for (var m = 0; m < L._allMeshes.length; m++) {
        var curM = L._allMeshes[m];
        // No subir matrices de paraguas cuando no llueve/nieva (ahorra 2 subidas GPU por cuadro!)
        if (!stormOn && (curM === L.umbPoleInst || curM === L.umbCanopyInst)) continue;
        curM.instanceMatrix.needsUpdate = true;
      }
    }
    if (!L._lastAudioRes) L._lastAudioRes = { score: 0, panAcc: 0, weight: 0 };
    L._lastAudioRes.score = score;
    L._lastAudioRes.panAcc = panAcc;
    L._lastAudioRes.weight = weight;
    return L._lastAudioRes;
  }

  // Actor individual jerárquico (Comisarios de bandera amarilla y comisarios de cruce STOP)
  // con exactamente el mismo estilo limpio + articulación completa de cadera, rodillas, torso, cuello, hombros y codos!
  function createArticulatedActor(opts) {
    opts = opts || {};
    if (window.CMR && window.CMR._noPeople) {
      return {
        root: new THREE.Group(), pelvis: new THREE.Group(), torso: new THREE.Group(), head: new THREE.Group(),
        legL: { hip: new THREE.Group(), knee: new THREE.Group() },
        legR: { hip: new THREE.Group(), knee: new THREE.Group() },
        armL: { shoulder: new THREE.Group(), elbow: new THREE.Group(), hand: new THREE.Group() },
        armR: { shoulder: new THREE.Group(), elbow: new THREE.Group(), hand: new THREE.Group() }
      };
    }
    var g = getGeos();
    var root = new THREE.Group();

    var pantsMat = new THREE.MeshStandardMaterial({ color: opts.pantsHex || 0x202736, roughness: 0.90 });
    var vestMat  = new THREE.MeshStandardMaterial({
      color: opts.vestHex || 0xff7b14,
      emissive: opts.vestEmissive || 0x000000,
      emissiveIntensity: opts.vestEmissive ? 0.25 : 0.0,
      roughness: 0.72
    });
    var sleeveMat = new THREE.MeshStandardMaterial({ color: opts.sleeveHex || 0x222938, roughness: 0.86 });
    var skinMat   = new THREE.MeshStandardMaterial({ color: opts.skinHex || 0xf0c69e, roughness: 0.78 });
    var hatMat    = new THREE.MeshStandardMaterial({ color: opts.hatHex || 0x1b202b, roughness: 0.82 });

    var pelvis = new THREE.Group();
    pelvis.position.y = HIP_Y;
    root.add(pelvis);

    function makeLeg(sideX) {
      var hip = new THREE.Group(); hip.position.set(sideX, 0, 0);
      var th  = new THREE.Mesh(g.thigh, pantsMat);
      var knee = new THREE.Group(); knee.position.set(0, -THIGH_L, 0);
      var sh  = new THREE.Mesh(g.shin, pantsMat);
      knee.add(sh);
      hip.add(th, knee);
      pelvis.add(hip);
      return { hip: hip, knee: knee };
    }
    var legL = makeLeg( 0.108);
    var legR = makeLeg(-0.108);

    var torsoGrp = new THREE.Group();
    torsoGrp.position.y = 0.02;
    torsoGrp.add(new THREE.Mesh(g.torso, vestMat));
    pelvis.add(torsoGrp);

    var headGrp = new THREE.Group();
    headGrp.position.set(0, TORSO_H + 0.01, 0);
    headGrp.add(new THREE.Mesh(g.head, skinMat), new THREE.Mesh(g.hat, hatMat));
    torsoGrp.add(headGrp);

    function makeArm(sideX) {
      var sh = new THREE.Group(); sh.position.set(sideX, SH_Y, 0);
      sh.rotation.order = "YXZ";
      sh.add(new THREE.Mesh(g.uArm, sleeveMat));
      var el = new THREE.Group(); el.position.set(0, -UARM_L, 0);
      el.rotation.order = "YXZ";
      el.add(new THREE.Mesh(g.fArm, sleeveMat));
      var hand = new THREE.Group(); hand.position.set(0, -FARM_L, 0);
      el.add(hand);
      sh.add(el);
      torsoGrp.add(sh);
      return { shoulder: sh, elbow: el, hand: hand };
    }
    var armL = makeArm( SH_X);
    var armR = makeArm(-SH_X);

    return {
      root: root, pelvis: pelvis, torso: torsoGrp, head: headGrp,
      legL: legL, legR: legR, armL: armL, armR: armR
    };
  }

  function animateMarshal(actor, animT, phase, dx, dz, baseYaw, mode) {
    if (!actor || !actor.pelvis || !actor.torso || (window.CMR && window.CMR._noPeople)) return;
    if (!actor) return;
    var t = animT * 4.2 + (phase || 0);
    var d = Math.hypot(dx, dz) + 1e-4;
    var near = Math.max(0, 1.0 - d / 55.0);
    var scare = (d < 8.5) ? Math.min(1.0, (8.5 - d) / 4.5) : 0.0;

    // Flexión suave de rodillas cambiando el peso de un pie al otro!
    var sw = Math.sin(t * 0.55);
    var bL = 0.08 + Math.max(0,  sw) * 0.14 + scare * 0.28;
    var bR = 0.08 + Math.max(0, -sw) * 0.14 + scare * 0.28;
    actor.legL.hip.rotation.x = -bL; actor.legL.knee.rotation.x = bL * 2.0;
    actor.legR.hip.rotation.x = -bR; actor.legR.knee.rotation.x = bR * 2.0;
    actor.pelvis.position.y = HIP_Y - THIGH_L * 2.0 * (1.0 - Math.cos(Math.max(bL, bR)));
    actor.pelvis.position.x = sw * 0.025;

    var toCarYaw = Math.atan2(dx, dz);
    var relYaw = toCarYaw - (baseYaw || 0);
    while (relYaw >  Math.PI) relYaw -= Math.PI * 2;
    while (relYaw < -Math.PI) relYaw += Math.PI * 2;
    relYaw = Math.max(-0.95, Math.min(0.95, relYaw));

    actor.torso.rotation.set(0.06 - scare * 0.30, relYaw * 0.35 + sw * 0.08, sw * 0.04);
    actor.head.rotation.set(scare * 0.25, relYaw * 0.65, 0);

    if (scare > 0.2) {
      // Si el auto se le viene encima, levanta el brazo izquierdo en defensa y se agacha!
      actor.armL.shoulder.rotation.set(-1.35 * scare, 0, 0.30);
      actor.armL.elbow.rotation.set(-1.35 * scare, 0, -0.30);
      actor.armR.shoulder.rotation.set(-1.25, 0, -0.35);
      actor.armR.elbow.rotation.set(-0.95, 0, 0.25);
    } else if (mode === "flag") {
      // Agitar bandera amarilla con hombro + latigazo real de codo!
      var wv = Math.sin(t * (1.7 + near * 0.9));
      var wvEl = Math.cos(t * (1.7 + near * 0.9));
      actor.armR.shoulder.rotation.set(-1.95 - near * 0.25, 0, -0.35 + wv * 0.42);
      actor.armR.elbow.rotation.set(-0.45 + wvEl * 0.42, 0, 0.15 + wv * 0.28);
      actor.armL.shoulder.rotation.set(-0.18, 0, 0.28);
      actor.armL.elbow.rotation.set(-0.85, 0, -0.38);
    } else {
      // Comisario de cruce sosteniendo y marcando ALTO con la paleta STOP (hombro + codo flexionado!)
      var pulse = Math.sin(t * 1.1);
      actor.armR.shoulder.rotation.set(-1.65 - pulse * 0.16, 0, -0.18 + pulse * 0.14);
      actor.armR.elbow.rotation.set(-0.55 + pulse * 0.22, 0, 0.12);
      actor.armL.shoulder.rotation.set(-0.32 - near * 0.25, 0, 0.22);
      actor.armL.elbow.rotation.set(-0.88 - near * 0.22, 0, -0.20);
    }
  }

  function setNightTint(L, isNight) {
    if (!L || !L.mats) return;
    if (L.mats.shirt) L.mats.shirt.color.setHex(isNight ? 0xb6becb : 0xffffff);
    if (L.mats.head)  L.mats.head.color.setHex(isNight ? 0xc8cfd9 : 0xffffff);
    if (L.mats.hat)   L.mats.hat.color.setHex(isNight ? 0xbcc4d0 : 0xffffff);
  }

  function applyNightModeSingle(L, isNight) {
    if (!L || !L.list) return;
    var nextN = !!isNight;
    var changed = (L._isNight !== nextN);
    L._isNight = nextN;
    if (!changed) return;
    var dirty = false;
    for (var i = 0; i < L.list.length; i++) {
      var p = L.list[i];
      if (!p.nightOnly) continue;
      writeArticulatedSpectator(L, i, p, 0.18, 0, !!L._isStorm);
      dirty = true;
    }
    if (dirty && L._allMeshes) {
      for (var m = 0; m < L._allMeshes.length; m++) {
        L._allMeshes[m].instanceMatrix.needsUpdate = true;
      }
    }
  }

  function setNightMode(L, isNight) {
    if (!L) return;
    L._isNight = !!isNight;
    setNightTint(L, isNight);
    if (L._chunks && L._chunks.length) {
      for (var c = 0; c < L._chunks.length; c++) {
        applyNightModeSingle(L._chunks[c].chunk, isNight);
      }
    } else {
      applyNightModeSingle(L, isNight);
    }
  }

  function setStormVisible(L, visible) {
    if (!L) return;
    var vis = !!visible;
    L._isStorm = vis;
    if (L._chunks && L._chunks.length) {
      for (var c = 0; c < L._chunks.length; c++) {
        var ch = L._chunks[c].chunk;
        ch._isStorm = vis;
        if (ch.umbCanopyInst) ch.umbCanopyInst.visible = vis && ch._chunkVis !== false;
        if (ch.umbPoleInst) ch.umbPoleInst.visible = vis && ch._chunkVis !== false;
      }
    } else {
      if (L.umbCanopyInst) L.umbCanopyInst.visible = vis;
      if (L.umbPoleInst) L.umbPoleInst.visible = vis;
    }
  }

  function refreshStormPoseSingle(L, isStorm) {
    if (!L || !L.list) return;
    L._isStorm = !!isStorm;
    for (var k = 0; k < L.list.length; k++) {
      writeArticulatedSpectator(L, k, L.list[k], 0, 0, !!isStorm);
    }
    if (L.armRInst) L.armRInst.instanceMatrix.needsUpdate = true;
    if (L.umbCanopyInst && L.umbPoleInst) {
      L.umbCanopyInst.instanceMatrix.needsUpdate = true;
      L.umbPoleInst.instanceMatrix.needsUpdate = true;
    }
  }

  function refreshStormPose(L, isStorm) {
    if (!L) return;
    L._isStorm = !!isStorm;
    if (L._chunks && L._chunks.length) {
      for (var c = 0; c < L._chunks.length; c++) {
        refreshStormPoseSingle(L._chunks[c].chunk, isStorm);
      }
    } else {
      refreshStormPoseSingle(L, isStorm);
    }
  }

  function cullForCamera(L, cam) {
    if (!L || !L._chunks || !L._chunks.length || !cam) return;
    var propDistC = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("propSmallDist") || 280) : 280;
    var cx = cam.position.x, cz = cam.position.z;
    for (var i = 0; i < L._chunks.length; i++) {
      var cRec = L._chunks[i];
      var dx = cRec.cx - cx, dz = cRec.cz - cz;
      var lim = propDistC + cRec.rad;
      setChunkMeshesVis(cRec.chunk, (dx * dx + dz * dz) < lim * lim, !!L._isStorm);
    }
  }

  window.CMR.CrowdRig = {
    createInstancedCrowd: createInstancedCrowd,
    animateCrowd: animateCrowd,
    cullForCamera: cullForCamera,
    setNightTint: setNightTint,
    setNightMode: setNightMode,
    setStormVisible: setStormVisible,
    refreshStormPose: refreshStormPose,
    writeArticulatedSpectator: writeArticulatedSpectator,
    createArticulatedActor: createArticulatedActor,
    animateMarshal: animateMarshal,
    dispose: function () {}
  };
})();
