/* ==========================================================
   STAGEMETRY v6.2.16 — Carrocerías Individuales: CIRCUIT (6 autos)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  function addSharkFin(ctx, h, zStart, zEnd) {
    var sh = new THREE.Shape();
    sh.moveTo(zEnd, 0); sh.lineTo(zStart, h); sh.lineTo(zStart - 0.12, h); sh.lineTo(zEnd - 0.04, h * 0.25); sh.lineTo(zEnd, 0); sh.closePath();
    var geo = new THREE.ExtrudeGeometry(sh, { depth: 0.024, bevelEnabled: false });
    geo.translate(0, 0, -0.012); geo.rotateY(-Math.PI * 0.5);
    var fin = new THREE.Mesh(geo, ctx.mats.carbon);
    fin.position.set(0, ctx.dims.sillTopY + 0.16, 0);
    ctx.bodyGroup.add(fin);
  }

  CB.register("akira_gr10_lmh", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "carbon", finish: "gloss", caliper: 0xd92020,
    optics: { head: "slim_led", tail: "lightbar_continuous" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.22 * L, rz: -2.14 * L, cabFrontZ: 1.06 * L, cabRearZ: -0.58 * L, sillTopY: 0.56, cabBaseW: 1.38 * b.widthScale, cabTumble: 0.28, noseTaper: 0.22, noseCurve: 0.24, tailTaper: 0.18, tailCurve: 0.18, bPillarZ: 0.02 * L, pillarMatKey: "carbon" }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.57], [1.54 * L, 0.48], [1.94 * L, 0.36], [d.fz + 0.08, 0.23], [d.fz + 0.12, 0.13], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.32], [d.rz - 0.02, 0.56], [-1.35 * L, 0.72], [d.cabRearZ, 0.78], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-0.96 * L, 0.64], rearTop: [-0.26 * L, 0.96], frontTop: [0.38 * L, 0.96], frontBot: [1.18 * L, 0.55], roofCrown: 0.036 }; },
    buildCustom: function (ctx) {
      addSharkFin(ctx, 0.28, -0.32 * ctx.dims.lenScale, -1.78 * ctx.dims.lenScale);
      if (!ctx.isAi && !ctx.isEntryMob) CB.addFlushHoodVent(ctx.dims, 0, 1.56 * ctx.dims.lenScale, 0.46, 0.32, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
    }
  });

  CB.register("merton_apex_p1r", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "carbon", finish: "gloss", caliper: 0xf2b705,
    optics: { head: "slim_led", tail: "lightbar_continuous" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.18 * L, rz: -2.10 * L, cabFrontZ: 1.00 * L, cabRearZ: -0.66 * L, sillTopY: 0.57, cabBaseW: 1.44 * b.widthScale, cabTumble: 0.26, noseTaper: 0.21, noseCurve: 0.22, tailTaper: 0.17, tailCurve: 0.17, bPillarZ: -0.02 * L, pillarMatKey: "carbon" }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.58], [1.48 * L, 0.49], [1.90 * L, 0.37], [d.fz + 0.06, 0.24], [d.fz + 0.11, 0.14], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.34], [d.rz - 0.01, 0.57], [-1.36 * L, 0.70], [d.cabRearZ, 0.76], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.06 * L, 0.63], rearTop: [-0.34 * L, 0.97], frontTop: [0.36 * L, 0.97], frontBot: [1.14 * L, 0.56], roofCrown: 0.038 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) CB.addFlushHoodVent(ctx.dims, 0, 1.52 * ctx.dims.lenScale, 0.54, 0.30, ctx.mats.carbon, ctx.parts.hood, 2, ctx.mats.dark);
    }
  });

  CB.register("bellini_296_gt3", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "carbon", finish: "gloss", caliper: 0xf2b705,
    optics: { head: "gt_angular", tail: "quad_round" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.12 * L, rz: -2.06 * L, cabFrontZ: 0.80 * L, cabRearZ: -0.96 * L, sillTopY: 0.64, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.24, noseTaper: 0.18, noseCurve: 0.20, tailTaper: 0.14, tailCurve: 0.14, bPillarZ: -0.06 * L, cPillarW: 0.12 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.64], [1.34 * L, 0.56], [1.78 * L, 0.44], [d.fz + 0.04, 0.31], [d.fz + 0.10, 0.18], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.38], [d.rz - 0.01, 0.64], [-1.42 * L, 0.69], [d.cabRearZ, 0.68], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.32 * L, 0.66], rearTop: [-0.62 * L, 1.05], frontTop: [0.22 * L, 1.06], frontBot: [0.98 * L, 0.62], roofCrown: 0.032 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0, 1.44 * ctx.dims.lenScale, 0.50, 0.34, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.48, 0.24, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });

  CB.register("kuroda_r35_time_attack", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "carbon", finish: "gloss", caliper: 0xe62020,
    optics: { head: "gt_angular", tail: "quad_round" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.16 * L, rz: -2.08 * L, cabFrontZ: 0.68 * L, cabRearZ: -1.12 * L, sillTopY: 0.68, cabBaseW: 1.54 * b.widthScale, cabTumble: 0.21, noseTaper: 0.12, noseCurve: 0.13, tailTaper: 0.10, tailCurve: 0.10, bPillarZ: -0.18 * L, cPillarW: 0.13 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.68], [1.28 * L, 0.64], [1.76 * L, 0.54], [d.fz + 0.03, 0.39], [d.fz + 0.09, 0.22], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.40], [d.rz - 0.01, 0.66], [-1.48 * L, 0.70], [d.cabRearZ, 0.68], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.48 * L, 0.67], rearTop: [-0.78 * L, 1.11], frontTop: [0.12 * L, 1.11], frontBot: [0.88 * L, 0.66], roofCrown: 0.028 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0.36, 1.32 * ctx.dims.lenScale, 0.22, 0.32, ctx.mats.carbon, ctx.parts.hood, 4, ctx.mats.dark);
        CB.addFlushHoodVent(ctx.dims, -0.36, 1.32 * ctx.dims.lenScale, 0.22, 0.32, ctx.mats.carbon, ctx.parts.hood, 4, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.50, 0.24, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });

  CB.register("stern_v8_gt3", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "carbon", finish: "satin", caliper: 0xe6b800,
    optics: { head: "gt_angular", tail: "segmented_led" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.20 * L, rz: -2.02 * L, cabFrontZ: 0.46 * L, cabRearZ: -1.24 * L, sillTopY: 0.65, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.24, noseTaper: 0.16, noseCurve: 0.18, tailTaper: 0.15, tailCurve: 0.15, bPillarZ: -0.36 * L, cPillarW: 0.12 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.66], [1.18 * L, 0.61], [1.74 * L, 0.52], [d.fz + 0.04, 0.37], [d.fz + 0.10, 0.21], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.38], [d.rz - 0.01, 0.62], [-1.52 * L, 0.67], [d.cabRearZ, 0.66], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.58 * L, 0.64], rearTop: [-0.94 * L, 1.06], frontTop: [-0.08 * L, 1.06], frontBot: [0.68 * L, 0.64], roofCrown: 0.030 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0, 1.28 * ctx.dims.lenScale, 0.56, 0.38, ctx.mats.carbon, ctx.parts.hood, 4, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.48, 0.24, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });

  CB.register("zuffen_992_gt3", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "paint", finish: "gloss", caliper: 0xf2b705,
    optics: { head: "round_classic", tail: "lightbar_continuous" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.08 * L, rz: -2.06 * L, cabFrontZ: 0.72 * L, cabRearZ: -1.16 * L, sillTopY: 0.64, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.23, noseTaper: 0.18, noseCurve: 0.20, tailTaper: 0.16, tailCurve: 0.16, bPillarZ: -0.18 * L, cPillarW: 0.12 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.64], [1.26 * L, 0.55], [1.72 * L, 0.42], [d.fz + 0.03, 0.29], [d.fz + 0.09, 0.18], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.38], [d.rz - 0.01, 0.60], [-1.48 * L, 0.66], [d.cabRearZ, 0.65], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.58 * L, 0.62], rearTop: [-0.82 * L, 1.07], frontTop: [0.12 * L, 1.07], frontBot: [0.90 * L, 0.62], roofCrown: 0.034 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0.30, 1.36 * ctx.dims.lenScale, 0.20, 0.28, ctx.mats.carbon, ctx.parts.hood, 2, ctx.mats.dark);
        CB.addFlushHoodVent(ctx.dims, -0.30, 1.36 * ctx.dims.lenScale, 0.20, 0.28, ctx.mats.carbon, ctx.parts.hood, 2, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.46, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });
})();
