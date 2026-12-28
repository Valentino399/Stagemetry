/* ==========================================================
   STAGEMETRY v6.2.16 — Carrocerías Individuales: RALLY (7 autos)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  function hatchFront(d, noseDropH) {
    var L = d.lenScale;
    return [
      [d.cabFrontZ, d.floorY], [d.cabFrontZ, d.sillTopY],
      [1.34 * L, 0.72], [1.72 * L, 0.62],
      [d.fz - 0.04, noseDropH || 0.47], [d.fz + 0.08, 0.34], [d.fz + 0.02, d.floorY]
    ];
  }
  function hatchRear(d, deckH) {
    return [
      [d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.45],
      [d.rz - 0.02, 0.70], [d.rz + 0.22, deckH || 0.78],
      [d.cabRearZ, d.sillTopY], [d.cabRearZ, d.floorY]
    ];
  }

  CB.register("akira_gr_rally1", {
    mirrorStyle: "rally_wrc", mirrorMatKey: "carbon", finish: "satin", caliper: 0xd92020,
    optics: { head: "gt_angular", tail: "c_shape_rally" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.02 * L, rz: -1.96 * L, cabFrontZ: 0.80 * L, cabRearZ: -0.92 * L, sillTopY: 0.76, cabBaseW: 1.54 * b.widthScale, cabTumble: 0.23, noseTaper: 0.14, noseCurve: 0.15, tailTaper: 0.12, tailCurve: 0.12, bPillarZ: -0.16 * L, flareOut: 0.068, flareDepth: 0.17 }; },
    frontProfile: function (d) { return hatchFront(d, 0.48); },
    rearProfile: function (d) { return hatchRear(d, 0.79); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.16, 0.75], rearTop: [d.rz + 0.56, 1.24], frontTop: [0.30 * L, 1.24], frontBot: [0.98 * L, 0.73], roofCrown: 0.030 }; },
    buildCustom: function (ctx) {
      if (ctx.isAi || ctx.isEntryMob) return;
      CB.addFlushHoodVent(ctx.dims, 0.42, 1.28 * ctx.dims.lenScale, 0.24, 0.30, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
      CB.addFlushHoodVent(ctx.dims, -0.42, 1.28 * ctx.dims.lenScale, 0.24, 0.30, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
      CB.addHoodPins(ctx.dims, 0.46, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
    }
  });

  CB.register("calder_kestrel_rally1", {
    mirrorStyle: "rally_wrc", mirrorMatKey: "carbon", finish: "gloss", caliper: 0xd92020,
    optics: { head: "gt_angular", tail: "c_shape_rally" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.08 * L, rz: -1.98 * L, cabFrontZ: 0.80 * L, cabRearZ: -0.94 * L, sillTopY: 0.78, cabBaseW: 1.56 * b.widthScale, cabTumble: 0.21, noseTaper: 0.16, noseCurve: 0.17, tailTaper: 0.13, tailCurve: 0.13, bPillarZ: -0.18 * L, flareOut: 0.070, flareDepth: 0.17 }; },
    frontProfile: function (d) { return hatchFront(d, 0.52); },
    rearProfile: function (d) { return hatchRear(d, 0.81); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.18, 0.77], rearTop: [d.rz + 0.62, 1.26], frontTop: [0.28 * L, 1.26], frontBot: [0.98 * L, 0.75], roofCrown: 0.032 }; },
    buildCustom: function (ctx) {
      if (ctx.isAi || ctx.isEntryMob) return;
      CB.addFlushHoodVent(ctx.dims, 0, 1.38 * ctx.dims.lenScale, 0.44, 0.26, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
      CB.addHoodPins(ctx.dims, 0.48, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
    }
  });

  CB.register("haneul_n20_rally1", {
    mirrorStyle: "rally_wrc", mirrorMatKey: "carbon", finish: "satin", caliper: 0xd92020,
    optics: { head: "slim_led", tail: "lightbar_continuous" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.04 * L, rz: -1.96 * L, cabFrontZ: 0.82 * L, cabRearZ: -0.94 * L, sillTopY: 0.76, cabBaseW: 1.55 * b.widthScale, cabTumble: 0.22, noseTaper: 0.13, noseCurve: 0.14, tailTaper: 0.11, tailCurve: 0.11, bPillarZ: -0.16 * L, flareOut: 0.068, flareDepth: 0.17 }; },
    frontProfile: function (d) { return hatchFront(d, 0.46); },
    rearProfile: function (d) { return hatchRear(d, 0.78); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.15, 0.75], rearTop: [d.rz + 0.54, 1.23], frontTop: [0.34 * L, 1.24], frontBot: [1.02 * L, 0.73], roofCrown: 0.028 }; },
    buildCustom: function (ctx) {
      if (ctx.isAi || ctx.isEntryMob) return;
      CB.addFlushHoodVent(ctx.dims, 0.38, 1.32 * ctx.dims.lenScale, 0.22, 0.28, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
      CB.addFlushHoodVent(ctx.dims, -0.38, 1.32 * ctx.dims.lenScale, 0.22, 0.28, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
      CB.addHoodPins(ctx.dims, 0.46, 0.20, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
    }
  });

  CB.register("hoshino_kaze_wrc98", {
    rearBumperMatKey: "paint",
    mirrorStyle: "rally_wrc", mirrorMatKey: "paint", finish: "gloss", caliper: 0xe0a810,
    optics: { head: "rally_pro", tail: "classic_block" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.14 * L, rz: -2.06 * L, cabFrontZ: 0.76 * L, cabRearZ: -1.06 * L, sillTopY: 0.74, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.21, noseTaper: 0.09, noseCurve: 0.10, tailTaper: 0.08, tailCurve: 0.08, bPillarZ: -0.20 * L, aPillarW: 0.060, bPillarW: 0.068, cPillarW: 0.105, flareOut: 0.064, flareDepth: 0.16 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.74], [1.44 * L, 0.72], [1.88 * L, 0.66], [d.fz + 0.02, 0.53], [d.fz + 0.09, 0.34], [d.fz + 0.03, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.42], [d.rz - 0.02, 0.67], [-1.46, 0.72], [d.cabRearZ, 0.74], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.44, 0.71], rearTop: [-0.76, 1.20], frontTop: [0.28, 1.20], frontBot: [0.96, 0.71], roofCrown: 0.024 }; },
    buildCustom: function (ctx) {
      var d = ctx.dims, m = ctx.mats;
      // Dos extractores laterales clásicos del capó GC8 WRC98
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(d,  0.48, 1.26 * d.lenScale, 0.24, 0.26, m.dark, ctx.parts.hood, 3, m.paint);
        CB.addFlushHoodVent(d, -0.48, 1.26 * d.lenScale, 0.24, 0.26, m.dark, ctx.parts.hood, 3, m.paint);
        CB.addHoodPins(d, 0.50, 0.20, m.chrome, m.dark, ctx.parts.hood);
        // Tapas de faros antiniebla redondos/ovalados WRC en las esquinas del paragolpes frontal
        var fogMat = new THREE.MeshStandardMaterial({ color: CB.lin(0x0c3890), roughness: 0.35, metalness: 0.3 });
        for (var fs = -1; fs <= 1; fs += 2) {
          var fx = fs * 0.62 * d.widthScale;
          var fzF = CB.sampleNoseZ(d, fx) + 0.055;
          var fog = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.092, 0.024, 14), fogMat);
          fog.rotation.x = Math.PI * 0.5;
          fog.position.set(fx, d.floorY + 0.19, fzF);
          ctx.parts.frontBumper.add(fog);
        }
      }
    }
  });

  CB.register("lumiere_c3_rally2_rossi", {
    hideDefaultGrille: true,
    hideDefaultTaillights: true,
    rearBumperMatKey: "sec",
    bumperBevel: 0.026,
    frontBumperProfile: function (d) {
      return [
        [d.fz - 0.14, d.floorY - 0.02],
        [d.fz - 0.14, 0.45],
        [d.fz + 0.13, 0.44],
        [d.fz + 0.17, 0.22],
        [d.fz + 0.15, d.floorY - 0.02]
      ];
    },
    rearBumperProfile: function (d) {
      return [
        [d.rz - 0.14, d.floorY - 0.01],
        [d.rz - 0.16, 0.22],
        [d.rz - 0.13, 0.45],
        [d.rz + 0.12, 0.45],
        [d.rz + 0.12, d.floorY - 0.01]
      ];
    },
    mirrorStyle: "rally_wrc", mirrorMatKey: "carbon", finish: "satin", caliper: 0x8f1116,
    optics: { head: "modern_split", tail: "skip_c3" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.02 * L, rz: -1.94 * L, cabFrontZ: 0.80 * L, cabRearZ: -0.92 * L, sillTopY: 0.76, cabBaseW: 1.56 * b.widthScale, cabTumble: 0.21, noseTaper: 0.14, noseCurve: 0.14, tailTaper: 0.11, tailCurve: 0.10, bPillarZ: -0.14 * L, flareOut: 0.064, flareDepth: 0.16, pillarMatKey: "sec" }; },
    frontProfile: function (d) { return hatchFront(d, 0.46); },
    rearProfile: function (d) { return hatchRear(d, 0.79); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.16, 0.75], rearTop: [d.rz + 0.54, 1.24], frontTop: [0.34 * L, 1.25], frontBot: [1.02 * L, 0.73], roofCrown: 0.032 }; },
    buildCustom: function (ctx) {
      if (ctx.isAi || ctx.isEntryMob) return;
      CB.addHoodPins(ctx.dims, 0.46, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
    }
  });

  CB.register("nordwerk_s1_e2", {
    rearBumperMatKey: "paint",
    mirrorStyle: "a70_retro", mirrorMatKey: "paint", finish: "gloss", caliper: 0xd92020,
    optics: { head: "twin_round", tail: "classic_block" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.08 * L, rz: -1.94 * L, cabFrontZ: 0.68 * L, cabRearZ: -0.96 * L, sillTopY: 0.75, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.16, noseTaper: 0.03, noseCurve: 0.04, tailTaper: 0.03, tailCurve: 0.04, bodyTumble: 0.045, bPillarZ: -0.14 * L, aPillarW: 0.068, bPillarW: 0.095, cPillarW: 0.16, flareOut: 0.056, flareDepth: 0.16 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.75], [1.48 * L, 0.74], [1.92 * L, 0.69], [d.fz + 0.04, 0.55], [d.fz + 0.07, 0.34], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.42], [d.rz - 0.02, 0.69], [-1.34, 0.74], [d.cabRearZ, 0.75], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.32, 0.73], rearTop: [-0.68, 1.21], frontTop: [0.34, 1.21], frontBot: [0.88, 0.73], roofCrown: 0.016 }; },
    buildCustom: function (ctx) {
      var d = ctx.dims, m = ctx.mats;
      var qBoxMat = m.paint;
      var qDark = m.dark;
      // Guardabarros cuadrados widebox icónicos del Sport Quattro S1 E2 (delanteros y traseros con salidas de aire)
      for (var s = -1; s <= 1; s += 2) {
        var gp = (s > 0) ? ctx.parts.leftPanel : ctx.parts.rightPanel;
        var bx = s * (d.halfW + 0.052);
        // Caja trasera ancha con ducto de refrigeración
        CB.box(0.14, 0.24, 0.86, qBoxMat, bx, d.sillTopY - 0.15, -d.halfBase + 0.02, gp);
        CB.box(0.11, 0.16, 0.04, qDark, bx, d.sillTopY - 0.16, -d.halfBase + 0.45, gp);
        // Caja delantera ancha con salida trasera de aire
        CB.box(0.13, 0.22, 0.82, qBoxMat, bx, d.sillTopY - 0.17, d.halfBase - 0.02, gp);
        CB.box(0.10, 0.15, 0.04, qDark, bx, d.sillTopY - 0.18, d.halfBase - 0.43, gp);
      }
      if (!ctx.isAi && !ctx.isEntryMob) {
        // 3 ranuras clásicas Sport Quattro en el borde frontal del capó
        for (var i = -1; i <= 1; i++) {
          CB.addFlushHoodVent(d, i * 0.26, d.fz - 0.12, 0.20, 0.085, qDark, ctx.parts.hood, 0);
        }
        CB.addFlushHoodVent(d, 0, 1.24 * d.lenScale, 0.46, 0.26, m.carbon, ctx.parts.hood, 3, qDark);
        CB.addHoodPins(d, 0.52, 0.20, m.chrome, qDark, ctx.parts.hood);
        // Panel negro de parrilla frontal continua + listones horizontales
        var gZ = CB.sampleNoseZ(d, 0) - 0.005;
        CB.box(d.fullW * 0.72, 0.14, 0.036, qDark, 0, 0.50, gZ, ctx.parts.frontBumper);
        for (var gi = -1; gi <= 1; gi++) {
          CB.box(d.fullW * 0.46, 0.012, 0.042, m.chrome, 0, 0.50 + gi * 0.032, gZ + 0.006, ctx.parts.frontBumper);
        }
        // Panel negro trasero entre pilotos (clásico Audi Sport Quattro)
        var rZ = CB.sampleRearZ(d, 0) - 0.006;
        CB.box(d.fullW * 0.86, 0.155, 0.028, qDark, 0, 0.60, rZ, ctx.parts.rearBumper);
      }
    }
  });

  CB.register("valois_t16_evo2", {
    mirrorStyle: "a70_retro", mirrorMatKey: "paint", finish: "gloss", caliper: 0xd92020,
    optics: { head: "rally_pro", tail: "classic_block" },
    dims: function (b) { var L = b.lenScale; return { fz: 1.98 * L, rz: -1.94 * L, cabFrontZ: 0.76 * L, cabRearZ: -0.96 * L, sillTopY: 0.74, cabBaseW: 1.54 * b.widthScale, cabTumble: 0.18, noseTaper: 0.06, noseCurve: 0.07, tailTaper: 0.06, tailCurve: 0.06, bodyTumble: 0.055, bPillarZ: -0.14 * L, flareOut: 0.068, flareDepth: 0.18, cPillarW: 0.13 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, d.sillTopY], [1.38 * L, 0.69], [1.78 * L, 0.59], [d.fz + 0.02, 0.46], [d.fz + 0.07, 0.32], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return hatchRear(d, 0.77); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.12, 0.74], rearTop: [d.rz + 0.48, 1.22], frontTop: [0.32 * L, 1.22], frontBot: [0.96 * L, 0.72], roofCrown: 0.020 }; },
    buildCustom: function (ctx) {
      if (ctx.isAi || ctx.isEntryMob) return;
      CB.addFlushHoodVent(ctx.dims, 0, 1.32 * ctx.dims.lenScale, 0.48, 0.24, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
      CB.addHoodPins(ctx.dims, 0.46, 0.20, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
    }
  });
})();
