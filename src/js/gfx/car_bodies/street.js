/* ==========================================================
   STAGEMETRY v6.2.16 — Carrocerías Individuales: STREET (6 autos)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  CB.register("akira_apex_86", {
    mirrorStyle: "a70_retro", mirrorMatKey: "paint", finish: "gloss", caliper: 0x991b1b,
    optics: { head: "classic_rect", tail: "classic_block" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.02 * L, rz: -1.96 * L, cabFrontZ: 0.72 * L, cabRearZ: -1.06 * L, sillTopY: 0.73, cabBaseW: 1.50 * b.widthScale, cabTumble: 0.18, noseTaper: 0.06, noseCurve: 0.07, tailTaper: 0.06, tailCurve: 0.06, bodyTumble: 0.055, bPillarZ: -0.14 * L }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.73], [1.34 * L, 0.67], [1.78 * L, 0.56], [d.fz + 0.02, 0.43], [d.fz + 0.07, 0.29], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.43], [d.rz - 0.01, 0.69], [d.rz + 0.24, 0.75], [d.cabRearZ, 0.73], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.16, 0.73], rearTop: [d.rz + 0.88, 1.19], frontTop: [0.22 * L, 1.19], frontBot: [0.96 * L, 0.71], roofCrown: 0.018 }; }
  });

  CB.register("akira_ns_r", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xd92020,
    optics: { head: "slim_led", tail: "lightbar_continuous" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.14 * L, rz: -2.08 * L, cabFrontZ: 0.92 * L, cabRearZ: -0.78 * L, sillTopY: 0.58, cabBaseW: 1.44 * b.widthScale, cabTumble: 0.24, noseTaper: 0.15, noseCurve: 0.16, tailTaper: 0.12, tailCurve: 0.12, bPillarZ: -0.04 * L, pillarMatKey: "carbon" }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.58], [1.46 * L, 0.50], [1.88 * L, 0.39], [d.fz + 0.05, 0.27], [d.fz + 0.10, 0.16], [d.fz, d.floorY]]; },
    rearProfile: function (d) { var L = d.lenScale; return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.34], [d.rz - 0.01, 0.58], [-1.38 * L, 0.64], [d.cabRearZ, 0.64], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.14 * L, 0.61], rearTop: [-0.46 * L, 0.97], frontTop: [0.36 * L, 0.97], frontBot: [1.10 * L, 0.56], roofCrown: 0.026 }; }
  });

  CB.register("hoshino_kaze_22s", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xe0a810,
    optics: { head: "rally_pro", tail: "classic_block" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.06 * L, rz: -2.02 * L, cabFrontZ: 0.78 * L, cabRearZ: -1.04 * L, sillTopY: 0.75, cabBaseW: 1.54 * b.widthScale, cabTumble: 0.20, noseTaper: 0.10, noseCurve: 0.11, tailTaper: 0.09, tailCurve: 0.09, bPillarZ: -0.18 * L, flareOut: 0.115, flareDepth: 0.21 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.75], [1.38 * L, 0.70], [1.78 * L, 0.61], [d.fz + 0.01, 0.48], [d.fz + 0.08, 0.32], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.43], [d.rz - 0.02, 0.68], [-1.44, 0.74], [d.cabRearZ, 0.75], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.42, 0.73], rearTop: [-0.78, 1.21], frontTop: [0.28, 1.22], frontBot: [0.98, 0.72], roofCrown: 0.026 }; }
  });

  CB.register("kuroda_r34_vspec", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0xd99b00,
    optics: { head: "gt_angular", tail: "quad_round" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.14 * L, rz: -2.08 * L, cabFrontZ: 0.70 * L, cabRearZ: -1.10 * L, sillTopY: 0.74, cabBaseW: 1.54 * b.widthScale, cabTumble: 0.19, noseTaper: 0.08, noseCurve: 0.09, tailTaper: 0.07, tailCurve: 0.08, bPillarZ: -0.20 * L, cPillarW: 0.12 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.74], [1.36 * L, 0.70], [1.84 * L, 0.62], [d.fz + 0.02, 0.48], [d.fz + 0.08, 0.30], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.43], [d.rz - 0.02, 0.69], [-1.48, 0.74], [d.cabRearZ, 0.74], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.46, 0.72], rearTop: [-0.82, 1.21], frontTop: [0.22, 1.21], frontBot: [0.92, 0.72], roofCrown: 0.024 }; }
  });

  CB.register("nordwerk_r32_street", {
    mirrorStyle: "street_sleek", mirrorMatKey: "paint", finish: "gloss", caliper: 0x1d4ed8,
    optics: { head: "twin_round", tail: "segmented_led" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.02 * L, rz: -1.94 * L, cabFrontZ: 0.82 * L, cabRearZ: -0.96 * L, sillTopY: 0.76, cabBaseW: 1.56 * b.widthScale, cabTumble: 0.19, noseTaper: 0.12, noseCurve: 0.13, tailTaper: 0.10, tailCurve: 0.10, bPillarZ: -0.14 * L, cPillarW: 0.14 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.76], [1.38 * L, 0.71], [1.78 * L, 0.61], [d.fz + 0.02, 0.48], [d.fz + 0.08, 0.32], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.05, 0.44], [d.rz - 0.02, 0.70], [d.rz + 0.20, 0.79], [d.cabRearZ, 0.76], [d.cabRearZ, d.floorY]]; },
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.14, 0.75], rearTop: [d.rz + 0.50, 1.24], frontTop: [0.34 * L, 1.24], frontBot: [1.02 * L, 0.73], roofCrown: 0.030 }; }
  });

  CB.register("zuffen_73_rs", {
    mirrorStyle: "street_sleek", mirrorMatKey: "chrome", finish: "gloss", caliper: 0x991b1b,
    optics: { head: "round_classic", tail: "classic_block" },
    dims: function (b) { var L = b.lenScale; return { fz: 2.00 * L, rz: -1.96 * L, cabFrontZ: 0.70 * L, cabRearZ: -1.10 * L, sillTopY: 0.71, cabBaseW: 1.48 * b.widthScale, cabTumble: 0.22, noseTaper: 0.15, noseCurve: 0.16, tailTaper: 0.14, tailCurve: 0.14, bPillarZ: -0.18 * L }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.71], [1.26 * L, 0.61], [1.68 * L, 0.48], [d.fz + 0.02, 0.38], [d.fz + 0.08, 0.26], [d.fz, d.floorY]]; },
    rearProfile: function (d) { return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.42], [d.rz - 0.01, 0.64], [-1.42, 0.70], [d.cabRearZ, 0.70], [d.cabRearZ, d.floorY]]; },
    cab: function () { return { rearBot: [-1.52, 0.68], rearTop: [-0.76, 1.19], frontTop: [0.18, 1.19], frontBot: [0.92, 0.69], roofCrown: 0.032 }; }
  });
})();
