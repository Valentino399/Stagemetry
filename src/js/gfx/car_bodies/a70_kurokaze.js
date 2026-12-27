/* ==========================================================
   STAGEMETRY v6.2.17 — AKIRA A70 KUROKAZE TURBO | StGarage
   Diseño exclusivo fiel a las fotos reales (marca ficticia AKIRA)
   - Colores convertidos a espacio lineal (CB.lin) para matte charcoal real
   - Capó brillante con normales +Y (cero transparencia) y power bulge alto
   - Emblema frontal apoyado en el nose panel (sin flotar)
   - Trasera Mk3 Supra completa (pilotos ahumados/rubí, panel central,
     sin patente trasera, ducktail con laterales curvos,
     spats ajustados, gancho rojo y escape titanio quemado izquierdo)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  CB.register("akira_a70_kurokaze", {
    ownsAero: true,
    customBPillar: true,
    rearBumperMatKey: "paint",
    hideDefaultFlares: true,
    hideDefaultSkirts: true,
    hideDefaultSplitter: true,
    hideDefaultGrille: true,
    hideDefaultDiffuser: true,
    hideDefaultHeadlights: true,
    hideDefaultTaillights: true,
    hideDefaultWing: true,
    hideDefaultExhaust: true,
    hideDefaultRoofScoop: true,
    hideDefaultAntennas: true,
    mirrorStyle: "a70_retro",
    mirrorMatKey: "paint",
    finish: "matte",
    caliper: 0x52575e,
    capText: "ST",
    capBg: "#6e563b",
    capFg: "#14110e",
    boltColor: 0x5b462e,
    optics: { head: "skip", tail: "skip" },

    dims: function (base) {
      var L = base.lenScale;
      return {
        fz: 2.18 * L,
        rz: -2.06 * L,
        cabFrontZ: 0.90 * L,
        cabRearZ: -1.16 * L,
        sillTopY: 0.64,
        cabBaseW: 1.50 * base.widthScale,
        cabTumble: 0.21,
        glassCurve: 0.085,
        noseTaper: 0.08,
        noseCurve: 0.09,
        tailTaper: 0.07,
        tailCurve: 0.09,
        bodyTumble: 0.065,
        crownFront: 0.022,
        crownRear: 0.018,
        bPillarZ: -0.06 * L,
        aPillarW: 0.066,
        cPillarW: 0.095,
        pillarMatKey: "paint"
      };
    },

    frontProfile: function (d) {
      var L = d.lenScale;
      return [
        [d.cabFrontZ, d.floorY],
        [d.cabFrontZ, d.sillTopY],
        [1.36 * L, 0.59],
        [1.76 * L, 0.51],
        [d.fz - 0.10, 0.42],
        [d.fz + 0.06, 0.34],
        [d.fz + 0.11, 0.18],
        [d.fz + 0.09, d.floorY + 0.01],
        [d.fz, d.floorY]
      ];
    },

    rearProfile: function (d) {
      var L = d.lenScale;
      return [
        [d.rz + 0.02, d.floorY],
        [d.rz - 0.06, d.floorY + 0.14],
        [d.rz - 0.08, 0.42],
        [d.rz - 0.03, 0.61],
        [d.rz + 0.18, 0.66],
        [-1.48 * L, 0.66],
        [d.cabRearZ, d.sillTopY],
        [d.cabRearZ, d.floorY]
      ];
    },

    cab: function (d) {
      var L = d.lenScale;
      return {
        rearBot:  [-1.56 * L, 0.64],
        rearTop:  [-0.64 * L, 1.07],
        frontTop: [ 0.24 * L, 1.07],
        frontBot: [ 0.94 * L, 0.63],
        roofCrown: 0.024
      };
    },

    buildCustom: function (ctx) {
      var d = ctx.dims;
      var m = ctx.mats;
      var P = ctx.parts;
      var bg = ctx.bodyGroup;
      var fB = P.frontBumper;
      var rB = P.rearBumper;
      var Wg = P.wing;
      var L = d.lenScale;
      var ws = d.widthScale;
      var env = m.envMap;
      var useCC = (!ctx.isMobCar && !ctx.isLowCar && typeof THREE.MeshPhysicalMaterial === "function");

      // Todos los colores en espacio lineal (CB.lin) para que el grafito mate no se vea gris claro!
      var bodyMat = m.paint;
      var darkMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x0d0e11), roughness: 0.90, metalness: 0.05 });
      var charcoalMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x23262b), roughness: 0.80, metalness: 0.08, envMap: env, envMapIntensity: 0.18 });
      var trimMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x1b1d22), roughness: 0.68, metalness: 0.15 });
      var pinStripeMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x4b5059), roughness: 0.48, metalness: 0.35 });
      var nosePanelMat = new THREE.MeshStandardMaterial({
        color: CB.lin(0x3a3e45), roughness: 0.56, metalness: 0.18, envMap: env, envMapIntensity: 0.32
      });
      var glossHoodMat = useCC
        ? new THREE.MeshPhysicalMaterial({
            color: CB.lin(0x16181d), roughness: 0.08, metalness: 0.46,
            clearcoat: 1.0, clearcoatRoughness: 0.04,
            envMap: env, envMapIntensity: 1.35
          })
        : new THREE.MeshStandardMaterial({
            color: CB.lin(0x16181d), roughness: 0.14, metalness: 0.50,
            envMap: env, envMapIntensity: 1.05
          });
      glossHoodMat.userData = { targetEnvInt: useCC ? 1.35 : 1.05 };
      var rivetMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x8c939e), roughness: 0.34, metalness: 0.78 });
      var redTowMat = new THREE.MeshStandardMaterial({ color: CB.lin(0xb91c1c), roughness: 0.36, metalness: 0.38 });

      // Helpers de cara frontal/trasera real de fBump/rBump y rearMesh (incluyendo bevel + curvatura)
      function fBumpOuterZ(x) {
        var u = CB.clamp(Math.abs(x) / (0.90 * ws), 0, 1);
        return (d.fz + 0.242) - (d.noseCurve || 0.09) * (u * u);
      }
      function rearMeshOuterZ(x) {
        var u = CB.clamp(Math.abs(x) / Math.max(0.1, d.halfW), 0, 1);
        return (d.rz - 0.132) + (d.tailCurve || 0.09) * (u * u);
      }
      function rBumpOuterZ(x) {
        var u = CB.clamp(Math.abs(x) / (0.89 * ws), 0, 1);
        return (d.rz - 0.212) + (d.tailCurve || 0.09) * (u * u);
      }

      // 1. CAPÓ BRILLANTE CON POWER BULGE CENTRAL ALTO + 4 LAMAS EXTRACTORAS POR LADO
      var hzBack = d.cab.frontBot[0] - 0.02;
      var hzFront = d.fz - 0.24;
      var puX = 0.56 * ws;
      var puZ = d.fz - 0.18;
      var puW = 0.35;

      var hoodHalf = function (tz) {
        var zr = hzBack + (hzFront - hzBack) * tz;
        var baseH = CB.bodyHalfAt(d, zr) * 0.72 - tz * 0.025;
        if (tz > 0.70) {
          var nt = CB.clamp((tz - 0.70) / 0.22, 0, 1);
          baseH = baseH + (0.37 * ws - baseH) * nt;
        }
        return baseH;
      };
      CB.buildHoodPatch(d, function (tz) { return hoodHalf(tz) + 0.014; }, hzBack - 0.01, hzFront + 0.01, 16, 10, function () { return 0.005; }, darkMat, P.hood);
      CB.buildHoodPatch(
        d, hoodHalf, hzBack, hzFront, ctx.isMobCar ? 16 : 26, ctx.isMobCar ? 12 : 18,
        function (tx, tz, x) {
          var ax = Math.abs(x);
          var bulgeW = 0.255 * ws - tz * 0.045;
          var lift = 0.011;
          if (ax < bulgeW) {
            var u = ax / bulgeW;
            var edge = u < 0.68 ? 1.0 : Math.cos(((u - 0.68) / 0.32) * Math.PI * 0.5);
            var frontFade = 1.0 - Math.pow(tz, 1.85) * 0.76;
            var backStep = tz < 0.05 ? (tz / 0.05) : 1.0;
            lift += 0.072 * Math.pow(edge, 0.85) * frontFade * backStep;
          }
          return lift;
        },
        glossHoodMat, P.hood
      );

      for (var vs = -1; vs <= 1; vs += 2) {
        var vzMid = hzBack + (hzFront - hzBack) * 0.44;
        var vxMid = vs * 0.39 * ws;
        var vLen = (hzFront - hzBack) * 0.46;
        var vW = 0.22 * ws;
        CB.addFlushHoodVent(d, vxMid, vzMid, vW, vLen, darkMat, P.hood, 4, glossHoodMat);
      }

      // 2. NOSE PANEL GRIS SATINADO + EMBLEMA AKIRA OVALADO (corregido: interp real, nunca flota!)
      var npZ0 = hzFront + 0.006;
      var npZ1 = d.fz - 0.01;
      CB.buildHoodPatch(d, function () { return 0.37 * ws; }, npZ0, npZ1, 10, 4, function () { return 0.010; }, nosePanelMat, fB);
      var embZ = npZ0 + (npZ1 - npZ0) * 0.55;
      var embP = CB.sampleHoodPt(d, 0, embZ, 0.013);
      var embP2 = CB.sampleHoodPt(d, 0, Math.min(npZ1, embZ + 0.05), 0.013);
      var embSlope = -Math.atan2(embP2[1] - embP[1], Math.max(0.01, embP2[2] - embP[2]));
      var embRing = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0045, 6, 16), m.chrome);
      embRing.scale.set(1.45, 0.92, 1.0);
      embRing.position.set(0, embP[1] + 0.002, embP[2]);
      embRing.rotation.x = Math.PI * 0.5 + embSlope;
      fB.add(embRing);

      // 3. FAROS ESCAMOTEABLES SLEEPY-EYE + TIRA LED BLANCA
      var ledBarMat = new THREE.MeshStandardMaterial({ color: 0xf8fbff, emissive: 0xeef6ff, emissiveIntensity: 1.35, roughness: 0.14 });
      var podH = 0.068, podD = 0.24;
      for (var ps = -1; ps <= 1; ps += 2) {
        var pp = CB.sampleHoodPt(d, ps * puX, puZ, 0.008);
        var py = pp[1] + podH * 0.42;
        var pg = new THREE.Group();
        pg.position.set(ps * puX, py, pp[2] + 0.015);
        pg.rotation.y = ps * -0.04;
        CB.box(puW + 0.016, 0.020, podD + 0.02, bodyMat, 0, podH * 0.48, -podD * 0.42, pg, 0.14);
        CB.box(puW - 0.01, podH, podD - 0.03, darkMat, 0, -0.004, -podD * 0.42, pg, 0.06);
        CB.box(0.018, podH + 0.008, podD, bodyMat,  puW * 0.5, -0.002, -podD * 0.42, pg);
        CB.box(0.018, podH + 0.008, podD, bodyMat, -puW * 0.5, -0.002, -podD * 0.42, pg);
        CB.box(puW * 0.80, 0.024, 0.018, ledBarMat, 0, -0.002, 0.012, pg);
        fB.add(pg);
        var hGrp = (ps > 0) ? ctx.hlGrpL : ctx.hlGrpR;
        if (hGrp) {
          hGrp.position.set(ps * puX, py - 0.002, pp[2] + 0.03);
          hGrp.rotation.set(0, 0, 0);
        }
      }

      // 4. FRANJA FRONTAL CONTINUA (DRL BLANCAS + GIROS ÁMBAR + SIDE MARKERS)
      var ambMat = new THREE.MeshStandardMaterial({ color: CB.lin(0xff8c1a), emissive: 0xff6e00, emissiveIntensity: 0.78, roughness: 0.22 });
      var drlMat = new THREE.MeshStandardMaterial({ color: 0xf4f7fb, emissive: 0xfff5dc, emissiveIntensity: 0.70, roughness: 0.18 });
      var sigY = 0.295;
      for (var ss = -1; ss <= 1; ss += 2) {
        var sx1 = ss * 0.42 * ws;
        var sx2 = ss * 0.68 * ws;
        var sz1 = CB.sampleNoseZ(d, sx1) + 0.018;
        var sz2 = CB.sampleNoseZ(d, sx2) + 0.014;
        CB.box(0.28, 0.044, 0.034, darkMat, sx1, sigY, sz1, fB, -0.08, ss * -0.08);
        CB.box(0.22, 0.044, 0.034, darkMat, sx2, sigY, sz2, fB, -0.08, ss * -0.18);
        CB.box(0.20, 0.022, 0.018, drlMat, sx1 + ss * 0.02, sigY, sz1 + 0.014, fB, -0.08, ss * -0.08);
        CB.box(0.18, 0.028, 0.018, ambMat, sx2 - ss * 0.01, sigY, sz2 + 0.014, fB, -0.08, ss * -0.18);
        var mkZ = d.halfBase + d.archWellR + 0.16;
        var mkX = ss * (CB.bodyHalfAtY(d, mkZ, sigY) + 0.008);
        CB.box(0.020, 0.030, 0.145, ambMat, mkX, sigY, mkZ, fB);
      }

      // 5. INTERCOOLER ALUMINIO + 2 DUCTOS BAJOS + LABIO INFERIOR (siempre por fuera de fBump!)
      var icMat = new THREE.MeshStandardMaterial({
        map: CB.createIntercoolerTexture(), color: 0xe4eaf2, roughness: 0.26, metalness: 0.80,
        envMap: env, envMapIntensity: 0.95
      });
      var mouthW = 0.92 * ws, mouthH = 0.120, mouthY = d.floorY + 0.125;
      var mZ = fBumpOuterZ(0) - 0.005;
      CB.box(mouthW + 0.06, mouthH + 0.026, 0.05, darkMat, 0, mouthY, mZ - 0.012, fB);
      CB.box(mouthW - 0.04, mouthH - 0.012, 0.024, icMat, 0, mouthY, mZ + 0.010, fB);
      for (var ds = -1; ds <= 1; ds += 2) {
        var dkX = ds * 0.60 * ws;
        var dkY = d.floorY + 0.052;
        var dkZ = fBumpOuterZ(dkX) - 0.006;
        CB.box(0.23, 0.048, 0.045, darkMat, dkX, dkY, dkZ, fB, 0, ds * -0.15);
      }
      CB.box(d.fullW * 0.95, 0.036, 0.22, charcoalMat, 0, d.floorY + 0.008, d.fz + 0.10, fB);

      // 6. MOLDURA LATERAL DOBLE FILETE + MANIJAS AL RAS + FALDONES SUAVES + PILAR B ÚNICO
      var dZ0 = -d.halfBase + d.archWellR + 0.02;
      var dZ1 =  d.halfBase - d.archWellR - 0.02;
      var dMid = (dZ0 + dZ1) * 0.5;
      var dLen = Math.max(0.6, dZ1 - dZ0);
      var mdY = 0.295;
      for (var ms = -1; ms <= 1; ms += 2) {
        var mp = (ms > 0) ? P.leftPanel : P.rightPanel;
        var xSide = ms * (CB.bodyHalfAtY(d, dMid, mdY) + 0.005);
        CB.box(0.020, 0.044, dLen, trimMat, xSide, mdY, dMid, mp);
        CB.box(0.022, 0.006, dLen, pinStripeMat, xSide + ms * 0.002, mdY + 0.016, dMid, mp);
        CB.box(0.022, 0.006, dLen, pinStripeMat, xSide + ms * 0.002, mdY - 0.016, dMid, mp);
        // Faldón lateral suave en color carrocería (grafito mate real)
        CB.box(0.095, 0.115, dLen + 0.04, bodyMat, ms * (d.halfW - 0.012), d.floorY + 0.055, dMid, mp);
        CB.box(0.050, 0.022, dLen + 0.04, charcoalMat, ms * (d.halfW + 0.022), d.floorY + 0.010, dMid, mp);
        // Manija negra rectangular al ras
        var dhZ = -0.34 * L, dhY = d.sillTopY - 0.135;
        var dhX = ms * (CB.bodyHalfAtY(d, dhZ, dhY) + 0.003);
        CB.box(0.022, 0.042, 0.145, darkMat, dhX, dhY, dhZ, mp);
        CB.box(0.024, 0.016, 0.105, pinStripeMat, dhX + ms * 0.002, dhY + 0.004, dhZ, mp);
        // Pilar B sólido grueso (color grafito mate oscuro, sin duplicar el de cars_hd.js!)
        CB.addSolidPillarStrip(d, ms, -0.06 * L, d.sillTopY, -0.08 * L, d.cab.frontTop[1] + 0.01, 0.15, 0.12, charcoalMat, bg);
      }

      // 7. TAPA DE COMBUSTIBLE DERECHA + ANTENA CORTA + LIMPIAPARABRISAS TRASERO
      var fcZ = -1.52 * L, fcY = d.sillTopY - 0.14;
      var fcX = -(CB.bodyHalfAtY(d, fcZ, fcY) + 0.004);
      CB.box(0.018, 0.14, 0.15, darkMat, fcX + 0.003, fcY, fcZ, P.rightPanel);
      CB.box(0.018, 0.125, 0.135, bodyMat, fcX - 0.002, fcY, fcZ, P.rightPanel);
      var raZ = d.rz + 0.42;
      var raP = CB.sampleDeckPt(d, -CB.bodyHalfAt(d, raZ) * 0.72, raZ, 0.006);
      var antBase = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.016, 0.048, 8), darkMat);
      antBase.position.set(raP[0], raP[1] + 0.022, raP[2]);
      bg.add(antBase);
      var rwP = CB.sampleDeckPt(d, -0.08, -1.42 * L, 0.03);
      CB.box(0.36, 0.014, 0.016, darkMat, rwP[0] + 0.14, rwP[1] + 0.02, rwP[2] - 0.02, bg, 0.42, 0.08, -0.10);

      // 8. ALERÓN DUCKTAIL / WHALE-TAIL MOLDEADO CON LATERALES ENVOLVENTES (FIJO, SIN PATA CENTRAL)
      var dkHalf = CB.bodyHalfAt(d, d.rz + 0.14) * 0.94;
      var waSpan = dkHalf * 2 + 0.04;
      var waZ = d.rz + 0.12;
      var waDeckY = CB.sampleDeckPt(d, 0, waZ, 0.0)[1] - 0.008;
      var waSh = new THREE.Shape();
      waSh.moveTo(0.28, -0.015);
      waSh.quadraticCurveTo(0.10, 0.016, -0.06, 0.056);
      waSh.quadraticCurveTo(-0.22, 0.108, -0.30, 0.165);
      waSh.lineTo(-0.33, 0.150);
      waSh.quadraticCurveTo(-0.22, 0.068, -0.06, -0.008);
      waSh.quadraticCurveTo(0.08, -0.028, 0.28, -0.015);
      waSh.closePath();
      var waGeo = new THREE.ExtrudeGeometry(waSh, { depth: waSpan, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014, bevelSegments: 2, curveSegments: 12 });
      waGeo.translate(0, 0, -waSpan * 0.5);
      waGeo.rotateY(-Math.PI / 2);
      var wp = waGeo.attributes.position;
      for (var wi = 0; wi < wp.count; wi++) {
        var wx = wp.getX(wi), wy = wp.getY(wi), wz = wp.getZ(wi);
        var wu = Math.abs(wx) / (waSpan * 0.5);
        wz += (d.tailCurve || 0.09) * 0.72 * wu * wu;
        wp.setXYZ(wi, wx, wy, wz);
      }
      waGeo.computeVertexNormals();
      var waMesh = new THREE.Mesh(waGeo, bodyMat);
      waMesh.position.set(0, waDeckY, waZ);
      waMesh.castShadow = !ctx.isShadowLite;
      Wg.add(waMesh);

      // Laterales envolventes bajando suaves hacia los guardabarros traseros
      for (var wsS = -1; wsS <= 1; wsS += 2) {
        var sideSh = new THREE.Shape();
        sideSh.moveTo(0.28, -0.02);
        sideSh.lineTo(0.28, 0.04);
        sideSh.quadraticCurveTo(0.02, 0.075, -0.29, 0.155);
        sideSh.lineTo(-0.22, -0.02);
        sideSh.closePath();
        var sGeo = new THREE.ExtrudeGeometry(sideSh, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 8 });
        sGeo.translate(0, 0, -0.018);
        sGeo.rotateY(-Math.PI / 2);
        var sMesh = new THREE.Mesh(sGeo, bodyMat);
        sMesh.position.set(wsS * (waSpan * 0.5 - 0.018), waDeckY - 0.004, waZ + (d.tailCurve || 0.09) * 0.68);
        Wg.add(sMesh);
      }

      // 9. PILOTOS TRASEROS MK3 SUPRA 3 PIEZAS AHUMADOS/RUBÍ (estrictamente FUERA de rearMesh!)
      var tlY = 0.515;
      var cZ = rearMeshOuterZ(0) - 0.012;
      var smokeMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x1e1820), roughness: 0.14, metalness: 0.45, envMap: env, envMapIntensity: 0.85 });
      var rubyMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x8e0e16), emissive: 0xb8101a, emissiveIntensity: 0.65, roughness: 0.16, metalness: 0.25 });
      var redTrimMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x6b1218), emissive: 0x3b0609, emissiveIntensity: 0.4, roughness: 0.3 });
      // Panel central limpio grafito mate entre ópticas
      CB.box(0.74 * ws, 0.160, 0.030, charcoalMat, 0, tlY, cZ + 0.006, rB);
      CB.box(0.72 * ws, 0.014, 0.012, redTrimMat, 0, tlY - 0.068, cZ - 0.010, rB);
      CB.box(0.72 * ws, 0.010, 0.012, darkMat, 0, tlY + 0.074, cZ - 0.010, rB);
      for (var ts = -1; ts <= 1; ts += 2) {
        var tx = ts * 0.55 * ws;
        var tz = rearMeshOuterZ(tx) - 0.014;
        var yaw = ts * 0.09;
        var tg = new THREE.Group();
        tg.position.set(tx, tlY, tz);
        tg.rotation.y = yaw;
        CB.box(0.40, 0.162, 0.036, darkMat, 0, 0, 0.006, tg);
        // Lente rubí exterior (freno/posición)
        CB.box(0.20, 0.128, 0.022, rubyMat, ts * 0.082, 0.002, -0.010, tg);
        // Segmento interno superior ahumado (giro) + inferior reversa
        CB.box(0.14, 0.062, 0.020, smokeMat, -ts * 0.105, 0.034, -0.010, tg);
        CB.box(0.14, 0.056, 0.020, m.rev, -ts * 0.105, -0.030, -0.010, tg);
        // Líneas divisorias oscuras clásicas Mk3
        CB.box(0.38, 0.008, 0.024, darkMat, 0, 0.002, -0.012, tg);
        CB.box(0.010, 0.140, 0.024, darkMat, -ts * 0.025, 0.0, -0.012, tg);
        rB.add(tg);
      }

      // 10. Paragolpes trasero limpio (sin patente) + gancho de remolque rojo (centro-derecha)
      var tow = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.012, 6, 12), redTowMat);
      tow.rotation.x = Math.PI * 0.5;
      tow.position.set(-0.18, d.floorY + 0.018, d.rz - 0.19);
      rB.add(tow);

      // Escape único de titanio quemado (lado izquierdo +X)
      var btMat = new THREE.MeshStandardMaterial({
        map: CB.createBurntTiTexture(), roughness: 0.22, metalness: 0.88,
        envMap: env, envMapIntensity: 1.05, side: THREE.DoubleSide
      });
      var exX = 0.48 * ws, exY = d.floorY + 0.040, exZ = rBumpOuterZ(exX) - 0.02;
      var tipGeo = new THREE.CylinderGeometry(0.056, 0.054, 0.18, 14, 1, true);
      tipGeo.rotateX(Math.PI * 0.5);
      var tip = new THREE.Mesh(tipGeo, btMat);
      tip.position.set(exX, exY, exZ);
      rB.add(tip);
      var bore = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.18, 12), darkMat);
      bore.rotation.x = Math.PI * 0.5;
      bore.position.set(exX, exY, exZ + 0.01);
      rB.add(bore);

      // Spats traseros pegados y en grafito mate oscuro (sin sobresalir ni brillar gris claro!)
      var spZ0 = d.rz - 0.08, spZ1 = -d.halfBase - d.archWellR - 0.02;
      var spLen = Math.max(0.28, spZ1 - spZ0), spMid = (spZ0 + spZ1) * 0.5;
      var rivGeo = new THREE.SphereGeometry(0.007, 6, 4);
      for (var rss = -1; rss <= 1; rss += 2) {
        var spX = rss * (CB.bodyHalfAtY(d, spMid, d.floorY + 0.08) - 0.008);
        CB.box(0.048, 0.155, spLen, charcoalMat, spX, d.floorY + 0.082, spMid, rB);
        for (var rvi = 0; rvi < 6; rvi++) {
          var rzR = spZ0 + 0.03 + (rvi / 5) * (spLen - 0.06);
          var rxR = rss * (CB.bodyHalfAtY(d, rzR, d.floorY + 0.142) + 0.018);
          var rv = new THREE.Mesh(rivGeo, rivetMat);
          rv.position.set(rxR, d.floorY + 0.142, rzR);
          rB.add(rv);
        }
      }

      return { wingBuilt: true, activeWing: null, exhaustPos: new THREE.Vector3(exX, exY, exZ - 0.10) };
    }
  });
})();
