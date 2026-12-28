/* ==========================================================
   STAGEMETRY v6.2.21 — BAVARIA E36 DRIFT | LarvaDrift
   Carrocería aislada sedán 4 puertas 90s (marca ficticia BAVARIA)
   ========================================================== */
(function () {
  "use strict";
  if (!window.CMR || !window.CMR.CarBodies) return;
  var CB = window.CMR.CarBodies;

  CB.register("bavaria_e36_larvadrift", {
    ownsAero: true,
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
    hideDefaultHoodVent: true,
    rearBumperMatKey: "paint",
    bumperBevel: 0.024,
    frontBumperProfile: function (d) {
      return [
        [d.fz - 0.14, d.floorY - 0.02],
        [d.fz - 0.14, 0.44],
        [d.fz + 0.14, 0.44],
        [d.fz + 0.16, 0.22],
        [d.fz + 0.15, d.floorY - 0.02]
      ];
    },
    rearBumperProfile: function (d) {
      return [
        [d.rz - 0.14, d.floorY - 0.01],
        [d.rz - 0.15, 0.22],
        [d.rz - 0.14, 0.44],
        [d.rz + 0.12, 0.44],
        [d.rz + 0.12, d.floorY - 0.01]
      ];
    },
    mirrorStyle: "a70_retro",
    mirrorMatKey: "paint",
    finish: "gloss",
    caliper: 0x4b5563,
    cageColor: 0xf2f4f7,
    optics: { head: "skip", tail: "skip" },

    dims: function (b) {
      var L = b.lenScale;
      return {
        fz: 2.12 * L,
        rz: -2.06 * L,
        cabFrontZ: 0.72 * L,
        cabRearZ: -1.10 * L,
        sillTopY: 0.73,
        cabBaseW: 1.52 * b.widthScale,
        cabTumble: 0.19,
        glassCurve: 0.08,
        noseTaper: 0.08,
        noseCurve: 0.08,
        tailTaper: 0.07,
        tailCurve: 0.07,
        bodyTumble: 0.06,
        crownFront: 0.022,
        crownRear: 0.018,
        bPillarZ: -0.20 * L,
        aPillarW: 0.062,
        bPillarW: 0.074,
        cPillarW: 0.155,
        pillarMatKey: "paint",
        bPillarMatKey: "carbon",
        cPillarMatKey: "accent"
      };
    },

    frontProfile: function (d) {
      var L = d.lenScale;
      return [
        [d.cabFrontZ, d.floorY],
        [d.cabFrontZ, 0.73],
        [1.36 * L, 0.69],
        [1.82 * L, 0.61],
        [d.fz + 0.05, 0.59],
        [d.fz + 0.07, 0.36],
        [d.fz, d.floorY]
      ];
    },

    rearProfile: function (d) {
      var L = d.lenScale;
      return [
        [d.rz + 0.02, d.floorY],
        [d.rz - 0.05, 0.43],
        [d.rz - 0.02, 0.68],
        [-1.46 * L, 0.73],
        [d.cabRearZ, 0.73],
        [d.cabRearZ, d.floorY]
      ];
    },

    cab: function (d) {
      var L = d.lenScale;
      return {
        rearBot:  [-1.44 * L, 0.72],
        rearTop:  [-0.82 * L, 1.20],
        frontTop: [ 0.26 * L, 1.20],
        frontBot: [ 0.90 * L, 0.71],
        roofCrown: 0.022
      };
    },

    buildCustom: function (ctx) {
      if (window.CMR.E36LarvaLivery && window.CMR.E36LarvaLivery.decorate) {
        return window.CMR.E36LarvaLivery.decorate(ctx);
      }
      return { wingBuilt: true, activeWing: null };
    }
  });
})();
