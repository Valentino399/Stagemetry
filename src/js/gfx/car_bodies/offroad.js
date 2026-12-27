/* ==========================================================
   STAGEMETRY v6.2.16 — Carrocerías Individuales: OFF-ROAD (6 autos)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  function raidFront(d) {
    var L = d.lenScale;
    return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, d.sillTopY], [1.46 * L, 0.92], [1.90 * L, 0.81], [d.fz + 0.06, 0.64], [d.fz + 0.12, 0.48], [d.fz - 0.04, d.floorY]];
  }
  function raidRear(d, peakY) {
    var L = d.lenScale;
    var py = peakY || 1.30;
    return [[d.rz + 0.02, d.floorY], [d.rz - 0.04, 0.62], [d.rz + 0.02, 1.02], [-1.38 * L, py - 0.08], [d.cabRearZ, py], [d.cabRearZ, d.floorY]];
  }
  function box4x4Front(d) {
    var L = d.lenScale;
    return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, d.sillTopY], [1.55 * L, 1.03], [d.fz + 0.02, 0.98], [d.fz + 0.06, 0.56], [d.fz - 0.02, d.floorY]];
  }
  function box4x4Rear(d) {
    return [[d.rz + 0.02, d.floorY], [d.rz - 0.02, 0.78], [d.rz + 0.04, 1.06], [d.cabRearZ, 1.06], [d.cabRearZ, d.floorY]];
  }

  CB.register("akira_dkr_hiryu_t1", {
    mirrorStyle: "offroad_box", mirrorMatKey: "carbon", finish: "satin", caliper: 0xd92020,
    optics: { head: "slim_led", tail: "segmented_led" },
    frontProfile: raidFront,
    rearProfile: function (d) { return raidRear(d, 1.24); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.02, 0.98], rearTop: [-0.46, 1.50], frontTop: [0.44 * L, 1.50], frontBot: [1.10 * L, 0.96], roofCrown: 0.028 }; },
    buildCustom: function (ctx) { if (!ctx.isAi && !ctx.isEntryMob) CB.addFlushHoodVent(ctx.dims, 0, 1.42 * ctx.dims.lenScale, 0.52, 0.34, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark); }
  });

  CB.register("daito_mpr10_dakar", {
    mirrorStyle: "offroad_box", mirrorMatKey: "carbon", finish: "gloss", caliper: 0xd92020,
    optics: { head: "rally_pro", tail: "classic_block" },
    frontProfile: raidFront,
    rearProfile: function (d) { return raidRear(d, 1.32); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-1.08, 0.98], rearTop: [-0.48, 1.52], frontTop: [0.44 * L, 1.52], frontBot: [1.12 * L, 0.96], roofCrown: 0.030 }; },
    buildCustom: function (ctx) { if (!ctx.isAi && !ctx.isEntryMob) CB.addFlushHoodVent(ctx.dims, 0, 1.38 * ctx.dims.lenScale, 0.46, 0.30, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark); }
  });

  CB.register("sierra_baja_tt1000", {
    mirrorStyle: "offroad_box", mirrorMatKey: "carbon", finish: "matte", caliper: 0xd92020,
    optics: { head: "slim_led", tail: "lightbar_continuous" },
    frontProfile: raidFront,
    rearProfile: function (d) { return raidRear(d, 1.14); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-0.82, 0.98], rearTop: [-0.34, 1.50], frontTop: [0.50 * L, 1.50], frontBot: [1.14 * L, 0.96], roofCrown: 0.026 }; },
    buildCustom: function (ctx) { if (!ctx.isAi && !ctx.isEntryMob) CB.addFlushHoodVent(ctx.dims, 0, 1.48 * ctx.dims.lenScale, 0.56, 0.36, ctx.mats.carbon, ctx.parts.hood, 3, ctx.mats.dark); }
  });

  CB.register("sierra_canyon_4x4", {
    mirrorStyle: "offroad_box", mirrorMatKey: "carbon", finish: "gloss", caliper: 0x991b1b,
    optics: { head: "round_classic", tail: "classic_block" },
    frontProfile: box4x4Front,
    rearProfile: box4x4Rear,
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.14, 1.04], rearTop: [d.rz + 0.22, 1.60], frontTop: [0.64 * L, 1.60], frontBot: [0.90 * L, 1.03], roofCrown: 0.018 }; }
  });

  CB.register("vanguard_sandstorm_buggy", {
    mirrorStyle: "rally_wrc", mirrorMatKey: "carbon", finish: "satin", caliper: 0xd92020,
    optics: { head: "slim_led", tail: "segmented_led" },
    dims: function (b) { return { cabBaseW: 1.40 * b.widthScale, cabTumble: 0.24 }; },
    frontProfile: function (d) { var L = d.lenScale; return [[d.cabFrontZ, d.floorY], [d.cabFrontZ, 0.94], [1.46 * L, 0.84], [1.88 * L, 0.68], [d.fz + 0.08, 0.48], [d.fz - 0.04, d.floorY]]; },
    rearProfile: function (d) { return raidRear(d, 1.18); },
    cab: function (d) { var L = d.lenScale; return { rearBot: [-0.94, 0.96], rearTop: [-0.42, 1.44], frontTop: [0.36 * L, 1.44], frontBot: [1.04 * L, 0.94], roofCrown: 0.032 }; }
  });

  CB.register("warwick_highland_d110", {
    mirrorStyle: "offroad_box", mirrorMatKey: "carbon", finish: "gloss", caliper: 0x991b1b,
    optics: { head: "round_classic", tail: "classic_block" },
    frontProfile: box4x4Front,
    rearProfile: box4x4Rear,
    cab: function (d) { var L = d.lenScale; return { rearBot: [d.rz + 0.10, 1.04], rearTop: [d.rz + 0.16, 1.64], frontTop: [0.68 * L, 1.64], frontBot: [0.94 * L, 1.03], roofCrown: 0.016 }; }
  });
})();
