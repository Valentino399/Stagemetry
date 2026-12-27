/* ==========================================================
   STAGEMETRY v6.2.16 — Carrocerías Individuales: DRIFT (5 autos)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  CB.register("bavaria_e46_drift", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xd92020,
    optics: { head: "twin_round", tail: "segmented_led" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.12 * L, rz: -2.06 * L, cabFrontZ: 0.72 * L, cabRearZ: -1.10 * L, sillTopY: 0.74, cabBaseW: 1.54 * b.widthScale, cabTumble: 0.20, noseTaper: 0.11, noseCurve: 0.12, tailTaper: 0.10, tailCurve: 0.10, bPillarZ: -0.20 * L, flareOut: 0.11, flareDepth: 0.21 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.74], [1.34 * L, 0.69], [1.80 * L, 0.60], [d.fz + 0.02, 0.47], [d.fz + 0.08, 0.30], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.42], [d.rz - 0.02, 0.68], [-1.46, 0.73], [d.cabRearZ, 0.74], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.46, 0.72], rearTop: [-0.82, 1.20], frontTop: [0.24, 1.21], frontBot: [0.92, 0.72], roofCrown: 0.026 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0, 1.32 * ctx.dims.lenScale, 0.38, 0.28, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.48, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });

  CB.register("daito_jz_tourer", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xd92020,
    optics: { head: "gt_angular", tail: "segmented_led" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.18 * L, rz: -2.14 * L, cabFrontZ: 0.78 * L, cabRearZ: -1.16 * L, sillTopY: 0.75, cabBaseW: 1.56 * b.widthScale, cabTumble: 0.18, noseTaper: 0.09, noseCurve: 0.10, tailTaper: 0.08, tailCurve: 0.09, bPillarZ: -0.18 * L, flareOut: 0.09, flareDepth: 0.18 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.75], [1.42 * L, 0.71], [1.88 * L, 0.62], [d.fz + 0.02, 0.48], [d.fz + 0.08, 0.31], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.43], [d.rz - 0.02, 0.69], [-1.54, 0.74], [d.cabRearZ, 0.75], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.52, 0.73], rearTop: [-0.88, 1.22], frontTop: [0.30, 1.22], frontBot: [0.98, 0.73], roofCrown: 0.024 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0.36, 1.38 * ctx.dims.lenScale, 0.22, 0.28, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
        CB.addFlushHoodVent(ctx.dims, -0.36, 1.38 * ctx.dims.lenScale, 0.22, 0.28, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.48, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });

  CB.register("hiro_rotor7_fd", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xe02020,
    optics: { head: "slim_led", tail: "quad_round" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.08 * L, rz: -2.02 * L, cabFrontZ: 0.62 * L, cabRearZ: -1.14 * L, sillTopY: 0.62, cabBaseW: 1.48 * b.widthScale, cabTumble: 0.24, noseTaper: 0.17, noseCurve: 0.19, tailTaper: 0.16, tailCurve: 0.17, bPillarZ: -0.24 * L, cPillarW: 0.10 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.62], [1.22 * L, 0.56], [1.70 * L, 0.44], [d.fz + 0.04, 0.32], [d.fz + 0.10, 0.19], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.38], [d.rz - 0.01, 0.60], [-1.44 * L, 0.64], [d.cabRearZ, 0.63], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.48 * L, 0.62], rearTop: [-0.76 * L, 1.04], frontTop: [0.08 * L, 1.04], frontBot: [0.84 * L, 0.61], roofCrown: 0.036 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) CB.addFlushHoodVent(ctx.dims, 0, 1.28 * ctx.dims.lenScale, 0.44, 0.30, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
    }
  });

  CB.register("kuroda_s15_dspec", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xe62020,
    optics: { head: "gt_angular", tail: "segmented_led" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.10 * L, rz: -2.04 * L, cabFrontZ: 0.64 * L, cabRearZ: -1.12 * L, sillTopY: 0.64, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.22, noseTaper: 0.14, noseCurve: 0.15, tailTaper: 0.12, tailCurve: 0.12, bPillarZ: -0.22 * L, flareOut: 0.10, flareDepth: 0.20 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.64], [1.26 * L, 0.59], [1.74 * L, 0.48], [d.fz + 0.04, 0.35], [d.fz + 0.09, 0.20], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.39], [d.rz - 0.01, 0.62], [-1.44 * L, 0.66], [d.cabRearZ, 0.65], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.42 * L, 0.64], rearTop: [-0.74 * L, 1.07], frontTop: [0.14 * L, 1.07], frontBot: [0.88 * L, 0.63], roofCrown: 0.028 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0, 1.30 * ctx.dims.lenScale, 0.42, 0.28, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.46, 0.22, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });

  CB.register("valiant_z08_formula", {
    mirrorStyle: "gt3_aero", mirrorMatKey: "carbon", finish: "satin", caliper: 0xe62020,
    optics: { head: "slim_led", tail: "quad_round" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.20 * L, rz: -2.02 * L, cabFrontZ: 0.48 * L, cabRearZ: -1.24 * L, sillTopY: 0.65, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.24, noseTaper: 0.16, noseCurve: 0.18, tailTaper: 0.14, tailCurve: 0.14, bPillarZ: -0.36 * L }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.65], [1.22 * L, 0.60], [1.76 * L, 0.49], [d.fz + 0.05, 0.34], [d.fz + 0.10, 0.20], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.39], [d.rz - 0.01, 0.63], [-1.52 * L, 0.67], [d.cabRearZ, 0.66], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.56 * L, 0.64], rearTop: [-0.92 * L, 1.06], frontTop: [-0.06 * L, 1.06], frontBot: [0.70 * L, 0.63], roofCrown: 0.028 }; },
    buildCustom: function (ctx) {
      if (!ctx.isAi && !ctx.isEntryMob) {
        CB.addFlushHoodVent(ctx.dims, 0, 1.32 * ctx.dims.lenScale, 0.54, 0.36, ctx.mats.carbon, ctx.parts.hood, 4, ctx.mats.dark);
        CB.addHoodPins(ctx.dims, 0.48, 0.24, ctx.mats.chrome, ctx.mats.dark, ctx.parts.hood);
      }
    }
  });
})();
