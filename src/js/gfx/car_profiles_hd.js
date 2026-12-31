/* ==========================================================
   STAGEMETRY v6.2.14 — Next-Gen Vehicle Profiles, Stance & 3D Optics
   Compatible con Three.js r128 (sin APIs r150+).
   - Calibración visual de postura (bodyOffsetY, archWellR, camber)
     sin alterar la física real de physics_rigid.js.
   - Siluetas orgánicas diferenciadas por chasis y por modelo.
   - Ópticas delanteras y traseras 3D multi-elemento (reflectores,
     proyectores, DRL LED, intermitentes, lentes curvas).
   - Detalles automotrices en geometría: relieves de capó, rejillas,
     cierres, líneas de panel, manijas, marcos de vidrio, tapa de
     combustible y moldeados de baúl/portón.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var GRAVITY = 14.5;

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  function evalStaticSag(spec) {
    var mass = (spec && spec.mass) ? spec.mass : 1230;
    var spF = (spec && spec.springFront) ? spec.springFront : 40000;
    var spR = (spec && spec.springRear) ? spec.springRear : 38000;
    var maxT = (spec && spec.suspMaxTravel) ? spec.suspMaxTravel : 0.28;
    var raw = (mass * 0.25 * GRAVITY) / Math.max(10000, (spF + spR) * 0.5);
    return clamp(raw, 0.04, maxT * 0.88);
  }

  // Calcula la postura VISUAL exacta a partir del equilibrio estático real (cero cambios en física!)
  function computeStance(spec) {
    spec = spec || {};
    var cat = String(spec.category || "rally").toLowerCase();
    var ch  = String(spec.chassisType || "");
    var isOff = ch === "offroad_4x4";
    var isRaid = ch === "raid_mpr10" || isOff;
    var isGt = ch === "coupe_gt";
    var isHyp = ch === "hyper_mid";

    var sAtt = (spec.suspAttachY !== undefined) ? spec.suspAttachY : -0.02;
    var sRest = (spec.suspRestLen !== undefined) ? spec.suspRestLen : 0.46;
    var wR = spec.wheelRadius || 0.33;
    var sag = evalStaticSag(spec);
    var hubY = sAtt - (sRest - sag); // centro de rueda respecto al CG
    var tireBot = hubY - wR;         // suelo respecto al CG
    var tireTop = hubY + wR;         // tope de goma respecto al CG

    var baseFloorY = isHyp ? 0.11 : (isGt ? 0.14 : (isOff ? 0.38 : (isRaid ? 0.34 : 0.20)));
    var stCfg = (spec.stance && typeof spec.stance === "object" && !isRaid) ? spec.stance : {};
    var floorDrop = Math.max(0, Math.min(0.34, stCfg.floorDrop || 0));

    // Objetivos realistas de despeje al suelo (m) y luz entre goma y pasarrueda (m)
    var targetClr = 0.195;
    var targetGap = 0.072;
    var camberF = -0.012;
    var camberR = -0.008;

    if (cat === "offroad" || isRaid) {
      if (!stCfg.floorDrop) floorDrop = isOff ? 0.16 : 0.18;
      targetClr = isOff ? 0.310 : 0.340;
      targetGap = isOff ? 0.112 : 0.115;
      camberF = -0.005;
      camberR = -0.004;
    } else if (cat === "circuit" || (isHyp && !spec.isStreet)) {
      targetClr = isHyp ? 0.062 : 0.070;
      targetGap = isHyp ? 0.036 : 0.040;
      camberF = -0.032; // ~ -1.8 deg
      camberR = -0.022;
    } else if (cat === "drift") {
      targetClr = 0.074;
      targetGap = 0.034;
      camberF = -0.046; // ~ -2.6 deg postura drift real
      camberR = -0.018;
    } else if (cat === "street" || spec.isStreet) {
      targetClr = isHyp ? 0.095 : 0.108;
      targetGap = isHyp ? 0.046 : 0.054;
      camberF = -0.009;
      camberR = -0.006;
    } else {
      // Rally: bajar el piso (floorDrop = 0.22) para que la altura lateral de carrocería sea real (~0.77m)
      // y los arcos de rueda queden bien por debajo del capó y el baúl (sin sobresalir!)
      if (!stCfg.floorDrop) floorDrop = 0.22;
      targetClr = (ch === "hatch_205t16" || ch === "coupe_quattro") ? 0.185 : 0.195;
      targetGap = 0.072;
      camberF = -0.018;
      camberR = -0.014;
    }

    var localFloorY = baseFloorY - floorDrop;
    var bodyOffsetY = (tireBot + targetClr) - localFloorY;
    // Centrar el arco verticalmente con respecto a la rueda en reposo, ajustando archWellR al gap objetivo
    var archWellR = wR + targetGap;
    var archCenterY = (tireTop + targetGap) - archWellR - bodyOffsetY;
    // Asegurar que archCenterY no quede demasiado bajo respecto al piso
    var minArchC = localFloorY - 0.10;
    if (archCenterY < minArchC) archCenterY = minArchC;

    return {
      sag: sag,
      hubY: hubY,
      floorDrop: floorDrop,
      floorY: localFloorY,
      bodyOffsetY: bodyOffsetY,
      archWellR: archWellR,
      archCenterY: archCenterY,
      camberFront: camberF,
      camberRear: camberR,
      targetClr: targetClr,
      targetGap: targetGap
    };
  }

  // Malla plana curvada en Z y Y para adherir ópticas y decals sin bordes flotantes
  function createCurvedPlane(w, h, segX, segY, curveZ, curveY) {
    var geo = new THREE.PlaneGeometry(w, h, segX || 8, segY || 4);
    var pos = geo.attributes.position;
    var hw = Math.max(0.01, w * 0.5);
    var hh = Math.max(0.01, h * 0.5);
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i);
      var nx = x / hw;
      var ny = y / hh;
      var dz = -(curveZ || 0) * (nx * nx) - (curveY || 0) * (ny * ny);
      pos.setZ(i, dz);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  }

  // Firma visual y estilo de ópticas/acabado por modelo
  var CAR_VISUAL_STYLE = {
    akira_gr10_lmh:          { head: "slim_led",     tail: "lightbar_continuous", finish: "gloss", hoodVents: true,  pins: true,  dome: 0.022, caliper: 0xd92020, spokes: "twin" },
    merton_apex_p1r:         { head: "slim_led",     tail: "lightbar_continuous", finish: "gloss", hoodVents: true,  pins: true,  dome: 0.026, caliper: 0xf2b705, spokes: "twin" },
    bellini_296_gt3:         { head: "gt_angular",   tail: "quad_round",          finish: "gloss", hoodVents: true,  pins: true,  dome: 0.020, caliper: 0xf2b705, spokes: "twin" },
    kuroda_r35_time_attack:  { head: "gt_angular",   tail: "quad_round",          finish: "gloss", hoodVents: true,  pins: true,  dome: 0.028, caliper: 0xe62020, spokes: "twin" },
    stern_v8_gt3:            { head: "gt_angular",   tail: "segmented_led",       finish: "satin", hoodVents: true,  pins: true,  dome: 0.030, caliper: 0xe6b800, spokes: "multi" },
    zuffen_992_gt3:          { head: "round_classic",tail: "lightbar_continuous", finish: "gloss", hoodVents: true,  pins: true,  dome: 0.014, caliper: 0xf2b705, spokes: "twin" },
    akira_a70_kurokaze:      { head: "skip",         tail: "skip",                finish: "matte", hoodVents: false, pins: false, dome: 0.0,   caliper: 0xb01818, spokes: "star3pc" },
    bavaria_e36_larvadrift:  { head: "skip",         tail: "skip",                finish: "gloss", hoodVents: false, pins: false, dome: 0.0,   caliper: 0x4b5563, spokes: "multi" },
    bavaria_e46_drift:       { head: "twin_round",   tail: "segmented_led",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.024, caliper: 0xd92020, spokes: "twin" },
    daito_jz_tourer:         { head: "gt_angular",   tail: "segmented_led",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.020, caliper: 0xd92020, spokes: "twin" },
    hiro_rotor7_fd:          { head: "slim_led",     tail: "quad_round",          finish: "gloss", hoodVents: true,  pins: false, dome: 0.022, caliper: 0xe02020, spokes: "twin" },
    kuroda_s15_dspec:        { head: "gt_angular",   tail: "segmented_led",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.022, caliper: 0xe62020, spokes: "twin" },
    valiant_z08_formula:     { head: "slim_led",     tail: "quad_round",          finish: "satin", hoodVents: true,  pins: true,  dome: 0.032, caliper: 0xe62020, spokes: "twin" },
    akira_gr_rally1:         { head: "gt_angular",   tail: "c_shape_rally",       finish: "satin", hoodVents: true,  pins: true,  dome: 0.018, caliper: 0xd92020, spokes: "multi" },
    calder_kestrel_rally1:   { head: "gt_angular",   tail: "c_shape_rally",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.018, caliper: 0xd92020, spokes: "multi" },
    haneul_n20_rally1:       { head: "slim_led",     tail: "lightbar_continuous", finish: "satin", hoodVents: true,  pins: true,  dome: 0.018, caliper: 0xd92020, spokes: "multi" },
    hoshino_kaze_wrc98:      { head: "rally_pro",    tail: "classic_block",       finish: "gloss", hoodVents: false, pins: true,  dome: 0.0,   caliper: 0xe0a810, spokes: "multi" },
    lumiere_c3_rally2_rossi: { head: "modern_split", tail: "skip_c3",             finish: "satin", hoodVents: false, pins: true,  dome: 0.016, caliper: 0x8f1116, spokes: "multi" },
    nordwerk_s1_e2:          { head: "twin_round",   tail: "classic_block",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.020, caliper: 0xd92020, spokes: "turbo" },
    valois_t16_evo2:         { head: "rally_pro",    tail: "classic_block",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.016, caliper: 0xd92020, spokes: "turbo" },
    akira_apex_86:           { head: "classic_rect", tail: "classic_block",       finish: "gloss", hoodVents: false, pins: false, dome: 0.010, caliper: 0x991b1b, spokes: "multi" },
    akira_ns_r:              { head: "slim_led",     tail: "lightbar_continuous", finish: "gloss", hoodVents: false, pins: false, dome: 0.014, caliper: 0xd92020, spokes: "twin" },
    hoshino_kaze_22s:        { head: "rally_pro",    tail: "classic_block",       finish: "gloss", hoodVents: false, pins: false, dome: 0.0,   caliper: 0xe0a810, spokes: "multi" },
    kuroda_r34_vspec:        { head: "gt_angular",   tail: "quad_round",          finish: "gloss", hoodVents: false, pins: false, dome: 0.018, caliper: 0xd99b00, spokes: "twin" },
    nordwerk_r32_street:     { head: "twin_round",   tail: "segmented_led",       finish: "gloss", hoodVents: false, pins: false, dome: 0.014, caliper: 0x1d4ed8, spokes: "multi" },
    zuffen_73_rs:            { head: "round_classic",tail: "classic_block",       finish: "gloss", hoodVents: false, pins: false, dome: 0.008, caliper: 0x991b1b, spokes: "turbo" },
    akira_dkr_hiryu_t1:      { head: "slim_led",     tail: "segmented_led",       finish: "satin", hoodVents: true,  pins: true,  dome: 0.028, caliper: 0xd92020, spokes: "raid" },
    daito_mpr10_dakar:       { head: "rally_pro",    tail: "classic_block",       finish: "gloss", hoodVents: true,  pins: true,  dome: 0.026, caliper: 0xd92020, spokes: "raid" },
    sierra_baja_tt1000:      { head: "slim_led",     tail: "lightbar_continuous", finish: "matte", hoodVents: true,  pins: true,  dome: 0.032, caliper: 0xd92020, spokes: "raid" },
    sierra_canyon_4x4:       { head: "round_classic",tail: "classic_block",       finish: "gloss", hoodVents: false, pins: false, dome: 0.024, caliper: 0x991b1b, spokes: "raid" },
    vanguard_sandstorm_buggy:{ head: "slim_led",     tail: "segmented_led",       finish: "satin", hoodVents: true,  pins: true,  dome: 0.022, caliper: 0xd92020, spokes: "raid" },
    warwick_highland_d110:   { head: "round_classic",tail: "classic_block",       finish: "gloss", hoodVents: false, pins: false, dome: 0.020, caliper: 0x991b1b, spokes: "raid" }
  };

  function getStyle(spec) {
    var id = String((spec && spec.id) || "");
    var st = CAR_VISUAL_STYLE[id];
    var bd = (window.CMR.CarBodies && window.CMR.CarBodies.get) ? window.CMR.CarBodies.get(id) : null;
    if (st) {
      if (bd && (bd.hideDefaultHeadlights || bd.hideDefaultTaillights || bd.optics)) {
        st = Object.assign({}, st);
        if (bd.hideDefaultHeadlights || (bd.optics && bd.optics.head)) st.head = bd.hideDefaultHeadlights ? "skip" : bd.optics.head;
        if (bd.hideDefaultTaillights || (bd.optics && bd.optics.tail)) st.tail = bd.hideDefaultTaillights ? "skip" : bd.optics.tail;
      }
      return st;
    }
    if (bd && (bd.hideDefaultHeadlights || bd.hideDefaultTaillights || bd.optics)) {
      var catB = String((spec && spec.category) || "rally").toLowerCase();
      return {
        head: bd.hideDefaultHeadlights ? "skip" : ((bd.optics && bd.optics.head) || (catB === "circuit" ? "slim_led" : "rally_pro")),
        tail: bd.hideDefaultTaillights ? "skip" : ((bd.optics && bd.optics.tail) || (catB === "circuit" ? "segmented_led" : "c_shape_rally")),
        finish: bd.finish || ((spec && spec.paintFinish) ? spec.paintFinish : "gloss"),
        hoodVents: false, pins: false, dome: 0.0, caliper: bd.caliper || 0xcc1818, spokes: "multi"
      };
    }
    var cat = String((spec && spec.category) || "rally").toLowerCase();
    return {
      head: (cat === "circuit") ? "slim_led" : "rally_pro",
      tail: (cat === "circuit") ? "segmented_led" : "c_shape_rally",
      finish: (spec && spec.paintFinish) ? spec.paintFinish : "gloss",
      hoodVents: cat === "rally" || cat === "circuit",
      pins: cat === "rally" || cat === "circuit",
      dome: 0.016,
      caliper: 0xcc1818,
      spokes: "multi"
    };
  }

  // Perfiles orgánicos multi-punto (reemplazan polígonos rectos de 5 vértices!)
  function getProfiles(spec, d) {
    var id = String((spec && spec.id) || "");
    var fz = d.fz, rz = d.rz, L = d.lenScale;
    var floorY = d.floorY, sill = d.sillTopY;
    var cfZ = d.cabFrontZ, crZ = d.cabRearZ;
    var isHyp = d.isHyper, isGt = d.isGt, isOff = d.isOffroad, isRaid = d.isRaid, isHatch = d.isHatch;
    var fProf = null, rProf = null, cProf = null;
    var bulge = 0.028, waist = 0.018;

    if (isHyp) {
      fProf = [
        [cfZ, floorY], [cfZ, sill + 0.02],
        [cfZ + (fz - cfZ) * 0.25, sill - 0.03],
        [cfZ + (fz - cfZ) * 0.52, sill - 0.10],
        [cfZ + (fz - cfZ) * 0.78, 0.36],
        [fz + 0.04, 0.26], [fz + 0.11, 0.17], [fz + 0.09, floorY + 0.02], [fz, floorY]
      ];
      rProf = [
        [rz + 0.02, floorY], [rz - 0.04, floorY + 0.14], [rz - 0.05, 0.42],
        [rz - 0.01, 0.58], [rz + 0.24, 0.67], [-1.32 * L, 0.74], [crZ, 0.79], [crZ, floorY]
      ];
      cProf = (id === "akira_ns_r")
        ? [[-1.18 * L, 0.61], [-0.46 * L, 0.96], [0.36 * L, 0.97], [1.14 * L, 0.55]]
        : [[-1.08 * L, 0.62], [-0.52 * L, 0.90], [-0.18 * L, 0.96], [0.32 * L, 0.96], [0.68 * L, 0.80], [1.22 * L, 0.54]];
      bulge = 0.036; waist = 0.026;
    } else if (isGt) {
      var is992 = (id === "zuffen_992_gt3");
      var is296 = (id === "bellini_296_gt3");
      var isR35 = (id === "kuroda_r35_time_attack");
      var isLong = (id === "stern_v8_gt3" || id === "valiant_z08_formula");
      fProf = [
        [cfZ, floorY], [cfZ, sill + 0.02],
        [cfZ + (fz - cfZ) * 0.24, sill - 0.01],
        [cfZ + (fz - cfZ) * 0.54, isR35 ? 0.56 : 0.52],
        [cfZ + (fz - cfZ) * 0.80, is992 ? 0.40 : (is296 ? 0.41 : 0.45)],
        [fz + 0.02, is992 ? 0.30 : 0.35], [fz + 0.09, 0.21], [fz + 0.06, floorY + 0.02], [fz, floorY]
      ];
      rProf = [
        [rz + 0.02, floorY], [rz - 0.04, floorY + 0.18], [rz - 0.03, 0.48],
        [rz - 0.01, is992 ? 0.60 : 0.64],
        [rz + 0.24, is296 ? 0.68 : 0.67],
        [crZ, sill + 0.01], [crZ, floorY]
      ];
      if (is992) {
        cProf = [[-1.56 * L, 0.63], [-1.04 * L, 0.94], [-0.54 * L, 1.08], [0.12 * L, 1.07], [0.58 * L, 0.86], [0.92 * L, 0.63]];
      } else if (isLong) {
        cProf = [[-1.54 * L, 0.64], [-0.94 * L, 1.05], [-0.14 * L, 1.06], [0.40 * L, 0.85], [0.76 * L, 0.64]];
      } else {
        cProf = [[-1.46 * L, 0.63], [-0.88 * L, 1.02], [-0.36 * L, 1.08], [0.14 * L, 1.07], [0.56 * L, 0.86], [0.92 * L, 0.63]];
      }
      bulge = 0.034; waist = 0.024;
    } else if (isOff) {
      fProf = [
        [cfZ, floorY], [cfZ, sill + 0.02],
        [cfZ + (fz - cfZ) * 0.35, sill + 0.01],
        [cfZ + (fz - cfZ) * 0.72, sill - 0.03],
        [fz + 0.01, 0.96], [fz + 0.06, 0.72], [fz + 0.04, floorY + 0.06], [fz - 0.04, floorY]
      ];
      rProf = [
        [rz + 0.04, floorY], [rz - 0.02, 0.56], [rz - 0.01, 0.88],
        [rz + 0.06, 1.06], [crZ, 1.06], [crZ, floorY]
      ];
      cProf = [[rz + 0.12, 1.04], [rz + 0.22, 1.60], [0.10 * L, 1.62], [0.64 * L, 1.59], [0.92 * L, 1.03]];
      bulge = 0.016; waist = 0.008;
    } else if (isRaid) {
      fProf = [
        [cfZ, floorY], [cfZ, sill + 0.02],
        [cfZ + (fz - cfZ) * 0.32, 0.94],
        [cfZ + (fz - cfZ) * 0.66, 0.84],
        [fz + 0.02, 0.68], [fz + 0.11, 0.50], [fz + 0.05, floorY + 0.06], [fz - 0.04, floorY]
      ];
      rProf = [
        [rz + 0.04, floorY], [rz - 0.04, 0.62], [rz + 0.00, 0.96],
        [rz + 0.22, 1.12], [-1.32 * L, 1.24], [crZ, 1.31], [crZ, floorY]
      ];
      cProf = [[-1.08, 0.98], [-0.52, 1.50], [0.02, 1.53], [0.44 * L, 1.50], [0.80 * L, 1.24], [1.12 * L, 0.96]];
      bulge = 0.026; waist = 0.014;
    } else if (isHatch) {
      var isC3 = (id === "lumiere_c3_rally2_rossi");
      var is86 = (id === "akira_apex_86");
      fProf = [
        [cfZ, floorY], [cfZ, sill + 0.02],
        [cfZ + (fz - cfZ) * 0.28, isC3 ? 0.74 : 0.73],
        [cfZ + (fz - cfZ) * 0.60, isC3 ? 0.66 : 0.64],
        [cfZ + (fz - cfZ) * 0.84, isC3 ? 0.55 : 0.54],
        [fz + 0.01, isC3 ? 0.44 : 0.46], [fz + 0.08, 0.32], [fz + 0.04, floorY + 0.02], [fz - 0.02, floorY]
      ];
      rProf = [
        [rz + 0.02, floorY], [rz - 0.05, 0.42], [rz - 0.03, 0.64],
        [rz + 0.06, 0.76], [rz + 0.26, 0.80], [crZ, sill + 0.01], [crZ, floorY]
      ];
      if (is86) {
        // Liftback clásico más tendido
        cProf = [[rz + 0.14, 0.74], [rz + 0.82, 1.20], [0.22 * L, 1.22], [0.68 * L, 0.96], [1.02 * L, 0.73]];
      } else {
        cProf = [[rz + 0.14, 0.74], [rz + 0.36, 1.06], [rz + 0.58, 1.24], [-0.08 * L, 1.26], [0.34 * L, 1.24], [0.72 * L, 0.98], [1.04 * L, 0.73]];
      }
      bulge = 0.030; waist = 0.018;
    } else {
      // Sedanes y coupés clásicos (Impreza, R34, E46, JZ, Quattro, 73 RS)
      var is73 = (id === "zuffen_73_rs");
      var isR34 = (id === "kuroda_r34_vspec" || id === "bavaria_e46_drift");
      fProf = [
        [cfZ, floorY], [cfZ, sill + 0.02],
        [cfZ + (fz - cfZ) * 0.28, sill],
        [cfZ + (fz - cfZ) * 0.62, is73 ? 0.60 : (isR34 ? 0.68 : 0.65)],
        [cfZ + (fz - cfZ) * 0.86, is73 ? 0.49 : 0.56],
        [fz + 0.01, is73 ? 0.40 : 0.46], [fz + 0.08, 0.32], [fz + 0.04, floorY + 0.02], [fz - 0.02, floorY]
      ];
      rProf = [
        [rz + 0.02, floorY], [rz - 0.05, 0.42], [rz - 0.03, 0.64],
        [rz + 0.02, 0.72], [rz + 0.28, 0.75], [-1.35 * L, 0.76], [crZ, sill + 0.01], [crZ, floorY]
      ];
      if (is73) {
        cProf = [[-1.58 * L, 0.70], [-1.02 * L, 1.06], [-0.52 * L, 1.21], [0.16 * L, 1.21], [0.64 * L, 0.96], [1.00 * L, 0.72]];
      } else {
        cProf = [[-1.44 * L, 0.73], [-1.08 * L, 1.04], [-0.76 * L, 1.22], [-0.12 * L, 1.24], [0.32 * L, 1.22], [0.70 * L, 0.96], [1.04 * L, 0.72]];
      }
      bulge = 0.026; waist = 0.016;
    }

    return {
      frontProfile: fProf,
      rearProfile: rProf,
      cabProfile: cProf,
      shoulderBulge: bulge,
      cokeWaist: waist,
      style: getStyle(spec)
    };
  }

  // Construye ópticas 3D multi-elemento y detalles de carrocería adheridos
  function decorateCar(ctx) {
    var spec = ctx.spec;
    var st = getStyle(spec);
    var d = ctx.dims;
    var parts = ctx.parts;
    var bodyGroup = ctx.bodyGroup;
    var m = ctx.mats;
    var isMob = !!ctx.isMobCar;
    var isEntry = !!ctx.isEntryMob;
    var isAi = !!ctx.isAi;
    var aeroCfg = ctx.aeroCfg;

    var out = { customHead: false, customTail: false };
    var fz = d.fz, rz = d.rz, halfW = d.halfW, sill = d.sillTopY, roofY = d.roofY;
    var L = d.lenScale, ws = d.widthScale;
    var isHyp = d.isHyper, isGt = d.isGt, isRaid = d.isRaid, isHatch = d.isHatch;
    var env = m.envMap;

    var darkRecess = new THREE.MeshStandardMaterial({ color: 0x0a0c10, roughness: 0.78, metalness: 0.25 });
    var reflectorMat = new THREE.MeshStandardMaterial({ color: 0xe6ecf5, roughness: 0.12, metalness: 0.94, envMap: env, envMapIntensity: 1.25 });
    var lensMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.05, metalness: 0.12, transparent: true, opacity: 0.26, depthWrite: false,
      envMap: env, envMapIntensity: 1.4, polygonOffset: true, polygonOffsetFactor: -1
    });
    var tailLensMat = new THREE.MeshStandardMaterial({
      color: 0x3a060a, roughness: 0.05, metalness: 0.16, transparent: true, opacity: 0.22, depthWrite: false,
      envMap: env, envMapIntensity: 1.4, polygonOffset: true, polygonOffsetFactor: -1
    });
    var drlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe8f4ff, emissiveIntensity: 1.15, roughness: 0.12 });
    var amberMat = new THREE.MeshStandardMaterial({ color: 0xd97706, emissive: 0xff6a00, emissiveIntensity: 0.12, roughness: 0.16 });
    var trimMat = new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.82, metalness: 0.15 });
    var seamMat = new THREE.MeshBasicMaterial({ color: 0x07080a, transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: -2 });

    // ------------------------------------------------------------------
    // 1. FAROS DELANTEROS 3D MULTI-ELEMENTO
    // ------------------------------------------------------------------
    if (st.head !== "skip" && !(aeroCfg && aeroCfg.popups === "a70") && !d.isManta && ctx.hlGrpL && ctx.hlGrpR) {
      out.customHead = true;
      var hlW = isHyp ? 0.34 : (isGt ? 0.38 : 0.36);
      var hlH = isHyp ? 0.095 : (isGt ? 0.115 : (st.head === "modern_split" ? 0.13 : 0.145));
      var buildHeadUnit = function (sideSign, headMat) {
        var g = new THREE.Group();
        // Carcasa interior oscura hundida
        var bucket = new THREE.Mesh(new THREE.BoxGeometry(hlW, hlH, 0.09), darkRecess);
        bucket.position.z = -0.025;
        g.add(bucket);

        if (st.head === "round_classic" || st.head === "twin_round") {
          var cnt = (st.head === "twin_round") ? 2 : 1;
          var rBowl = (cnt === 2) ? (hlH * 0.42) : (hlH * 0.48);
          for (var ri = 0; ri < cnt; ri++) {
            var rx = (cnt === 2) ? ((ri === 0 ? -1 : 1) * hlW * 0.23) : 0;
            var bowl = new THREE.Mesh(new THREE.CylinderGeometry(rBowl, rBowl * 0.72, 0.04, isMob ? 10 : 16), reflectorMat);
            bowl.rotation.x = Math.PI * 0.5; bowl.position.set(rx, 0, 0.004);
            var proj = new THREE.Mesh(new THREE.SphereGeometry(rBowl * 0.56, isMob ? 8 : 12, 8), headMat);
            proj.scale.set(1, 1, 0.55); proj.position.set(rx, 0, 0.018);
            var ring = new THREE.Mesh(new THREE.TorusGeometry(rBowl * 0.90, 0.008, 6, isMob ? 10 : 18), drlMat);
            ring.position.set(rx, 0, 0.026);
            g.add(bowl, proj, ring);
          }
        } else {
          // Reflectores dobles + proyectores + ceja DRL LED
          var refl = new THREE.Mesh(new THREE.BoxGeometry(hlW * 0.90, hlH * 0.74, 0.025), reflectorMat);
          refl.position.z = 0.002;
          g.add(refl);
          var pR = hlH * 0.30;
          for (var pi = -1; pi <= 1; pi += 2) {
            var prj = new THREE.Mesh(new THREE.SphereGeometry(pR, isMob ? 8 : 12, 8), headMat);
            prj.scale.set(1.05, 0.92, 0.52);
            prj.position.set(pi * hlW * 0.22, -hlH * 0.04, 0.016);
            g.add(prj);
          }
          // Tira DRL LED (ceja superior o en L)
          var drl = new THREE.Mesh(new THREE.BoxGeometry(hlW * 0.92, 0.014, 0.014), drlMat);
          drl.position.set(0, hlH * 0.34, 0.025);
          g.add(drl);
          if (st.head === "gt_angular" || st.head === "slim_led") {
            var drlSide = new THREE.Mesh(new THREE.BoxGeometry(0.016, hlH * 0.48, 0.014), drlMat);
            drlSide.position.set(sideSign * hlW * 0.44, hlH * 0.12, 0.025);
            g.add(drlSide);
          }
        }
        // Intermitente ámbar exterior
        var amb = new THREE.Mesh(new THREE.BoxGeometry(0.028, hlH * 0.46, 0.014), amberMat);
        amb.position.set(sideSign * hlW * 0.44, -hlH * 0.14, 0.022);
        g.add(amb);

        // Lente exterior curva transparente
        var lens = new THREE.Mesh(createCurvedPlane(hlW * 0.98, hlH * 0.96, 6, 3, 0.018, 0.006), lensMat);
        lens.position.z = 0.036;
        g.add(lens);
        return g;
      };
      ctx.hlGrpL.add(buildHeadUnit(1, m.headL));
      ctx.hlGrpR.add(buildHeadUnit(-1, m.headR));
    }

    // ------------------------------------------------------------------
    // 2. PILOTOS TRASEROS 3D DIFERENCIADOS
    // ------------------------------------------------------------------
    if (st.tail !== "skip" && st.tail !== "skip_c3" && !(aeroCfg && aeroCfg.tailBar === "a70") && spec.chassisType !== "hatch_focus") {
      out.customTail = true;
      var tlY = isHyp ? 0.46 : (isGt ? 0.52 : (d.isOffroad ? 0.86 : (isRaid ? 0.78 : 0.60)));
      var tlZ = rz - 0.035;
      var tlW = isHyp ? 0.42 : 0.40;
      var tlH = isHyp ? 0.088 : (isGt ? 0.11 : 0.135);
      var tlX = 0.50 * ws;

      var buildTailUnit = function (sideSign) {
        var tg = new THREE.Group();
        var buck = new THREE.Mesh(new THREE.BoxGeometry(tlW, tlH, 0.06), darkRecess);
        buck.position.z = 0.012;
        tg.add(buck);

        if (st.tail === "quad_round") {
          for (var qi = 0; qi < 2; qi++) {
            var qx = (qi === 0 ? -1 : 1) * tlW * 0.24;
            var qr = (qi === 0 ? 0.36 : 0.42) * tlH;
            var ringT = new THREE.Mesh(new THREE.TorusGeometry(qr, 0.012, 6, isMob ? 10 : 16), m.brake);
            ringT.position.set(qx, 0, -0.020);
            var coreT = new THREE.Mesh(new THREE.CircleGeometry(qr * 0.45, isMob ? 8 : 12), m.brake);
            coreT.rotation.y = Math.PI; coreT.position.set(qx, 0, -0.016);
            tg.add(ringT, coreT);
          }
        } else if (st.tail === "c_shape_rally") {
          var topB = new THREE.Mesh(new THREE.BoxGeometry(tlW * 0.82, 0.018, 0.014), m.brake);
          topB.position.set(0, tlH * 0.30, -0.020);
          var botB = topB.clone(); botB.position.y = -tlH * 0.30;
          var outB = new THREE.Mesh(new THREE.BoxGeometry(0.020, tlH * 0.64, 0.014), m.brake);
          outB.position.set(sideSign * tlW * 0.38, 0, -0.020);
          tg.add(topB, botB, outB);
        } else {
          // segmented_led / lightbar_continuous / classic_block
          var segN = (st.tail === "segmented_led") ? 4 : 2;
          var segW = (tlW * 0.78) / segN;
          for (var si = 0; si < segN; si++) {
            var sx = -tlW * 0.39 + (si + 0.5) * segW;
            var bar = new THREE.Mesh(new THREE.BoxGeometry(segW * 0.80, tlH * 0.42, 0.014), m.brake);
            bar.position.set(sx, tlH * 0.14, -0.020);
            tg.add(bar);
          }
          var revS = new THREE.Mesh(new THREE.BoxGeometry(tlW * 0.34, tlH * 0.22, 0.012), m.rev);
          revS.position.set(-sideSign * tlW * 0.20, -tlH * 0.24, -0.018);
          var ambS = new THREE.Mesh(new THREE.BoxGeometry(tlW * 0.34, tlH * 0.22, 0.012), amberMat);
          ambS.position.set(sideSign * tlW * 0.20, -tlH * 0.24, -0.018);
          tg.add(revS, ambS);
        }

        var tLens = new THREE.Mesh(createCurvedPlane(tlW * 0.98, tlH * 0.96, 6, 3, 0.016, 0.005), tailLensMat);
        tLens.rotation.y = Math.PI;
        tLens.position.z = -0.032;
        tg.add(tLens);
        return tg;
      };

      var tL = buildTailUnit(1);  tL.position.set( tlX, tlY, tlZ); tL.rotation.y = -0.12;
      var tR = buildTailUnit(-1); tR.position.set(-tlX, tlY, tlZ); tR.rotation.y =  0.12;
      parts.rearBumper.add(tL, tR);
      out.tailFlarePos = [[tlX, tlY, tlZ - 0.055], [-tlX, tlY, tlZ - 0.055]];

      if (st.tail === "lightbar_continuous") {
        var bridge = new THREE.Mesh(new THREE.BoxGeometry(tlX * 1.42, 0.020, 0.024), m.brake);
        bridge.position.set(0, tlY + tlH * 0.12, tlZ - 0.020);
        parts.rearBumper.add(bridge);
      }
    }

    // En AI o móviles de gama baja omitir micro-detalles para mantener 60 FPS
    if (isAi || isEntry) return out;

    // ------------------------------------------------------------------
    // 3. RELIEVES 3D DEL CAPÓ, TOMAS DE AIRE Y CIERRES (solo si el auto no tiene CarBodies propio!)
    // ------------------------------------------------------------------
    var hasBodyDef = !!(window.CMR.CarBodies && window.CMR.CarBodies.get && window.CMR.CarBodies.get(spec.id));
    if (!hasBodyDef && st.dome > 0 && spec.chassisType !== "sedan_impreza" && spec.chassisType !== "sedan_evo" && spec.liveryStyle !== "c3_rossi") {
      var hLen = (fz - d.cabFrontZ) * 0.72;
      var hZ = d.cabFrontZ + hLen * 0.56;
      var hY = (isHyp ? 0.50 : (isGt ? 0.59 : (isRaid ? 0.96 : 0.72))) + st.dome * 0.5;
      var domeGeo = new THREE.BoxGeometry(halfW * 0.86, st.dome, hLen);
      // Usar pintura lisa (m.paint) para no estirar ni duplicar la textura completa del capó sobre el relieve
      var dome = new THREE.Mesh(domeGeo, m.paint || m.top);
      dome.position.set(0, hY, hZ);
      dome.rotation.x = isHyp ? 0.18 : (isGt ? 0.14 : 0.11);
      parts.hood.add(dome);
    }
    if (!hasBodyDef && st.hoodVents && !(aeroCfg && aeroCfg.hoodLouvers === "a70")) {
      var vZ = d.cabFrontZ + (fz - d.cabFrontZ) * 0.44;
      var vY = (isHyp ? 0.52 : (isGt ? 0.61 : (isRaid ? 0.97 : 0.735)));
      var vGeo = new THREE.BoxGeometry(0.24, 0.018, 0.30);
      for (var vs = -1; vs <= 1; vs += 2) {
        var vent = new THREE.Mesh(vGeo, m.carbon);
        vent.position.set(vs * halfW * 0.48, vY, vZ);
        vent.rotation.x = isHyp ? 0.18 : 0.12;
        parts.hood.add(vent);
      }
    }
    if (!hasBodyDef && st.pins) {
      var pZ = fz - 0.18;
      var pY = isHyp ? 0.34 : (isGt ? 0.44 : (isRaid ? 0.78 : 0.58));
      var pinGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.010, 8);
      for (var ps = -1; ps <= 1; ps += 2) {
        var pin = new THREE.Mesh(pinGeo, m.chrome);
        pin.position.set(ps * halfW * 0.56, pY, pZ);
        parts.hood.add(pin);
      }
    }

    // ------------------------------------------------------------------
    // 4. LÍNEAS DE SEPARACIÓN, MANIJAS 3D, MARCOS DE VIDRIO Y TAPA COMBUSTIBLE
    // ------------------------------------------------------------------
    var bodyDefP = hasBodyDef ? window.CMR.CarBodies.get(spec.id) : null;
    if (bodyDefP && bodyDefP.ownsAero) return out;
    var beltLen = (d.cabFrontZ - d.cabRearZ) + 0.08;
    var beltZ = (d.cabFrontZ + d.cabRearZ) * 0.5;
    for (var s = -1; s <= 1; s += 2) {
      var sideX = s * (halfW * (1.0 - d.bodyTumble * 0.85) + 0.008);
      // Sello negro de cintura de ventanilla
      var belt = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.020, beltLen), trimMat);
      belt.position.set(s * (d.halfCabBot + 0.005), sill + 0.01, beltZ);
      bodyGroup.add(belt);

      // Manija de puerta delantera 3D (y trasera si es 4/5 puertas)
      var hdl = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.028, 0.12), trimMat);
      hdl.position.set(sideX + s * 0.008, sill - 0.11, -0.06 * L);
      (s > 0 ? parts.leftPanel : parts.rightPanel).add(hdl);
      if (isHatch || spec.chassisType === "sedan_impreza" || spec.chassisType === "sedan_evo") {
        var hdlR = hdl.clone();
        hdlR.position.z = -0.68 * L;
        (s > 0 ? parts.leftPanel : parts.rightPanel).add(hdlR);
      }

      // Líneas finas de corte de puerta (verticales)
      var seamF = new THREE.Mesh(new THREE.BoxGeometry(0.008, sill - d.floorY - 0.10, 0.008), seamMat);
      seamF.position.set(sideX, (sill + d.floorY) * 0.5 + 0.02, d.cabFrontZ - 0.02);
      var seamR = seamF.clone();
      seamR.position.z = d.cabRearZ + 0.06;
      (s > 0 ? parts.leftPanel : parts.rightPanel).add(seamF, seamR);
    }

    // Tapa de combustible embutida (lado derecho -X)
    if (!(aeroCfg && aeroCfg.fuelCap) && spec.liveryStyle !== "c3_rossi") {
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.008, 12), trimMat);
      cap.rotation.z = Math.PI * 0.5;
      cap.position.set(-(halfW * (1.0 - d.bodyTumble * 0.72) + 0.006), sill - 0.12, -d.halfBase + 0.08);
      parts.rightPanel.add(cap);
    }

    // Tapa de baúl / moldura trasera sutil (sedanes/coupés)
    if (!isHatch && !isRaid && spec.liveryStyle !== "c3_rossi") {
      var trunkLip = new THREE.Mesh(new THREE.BoxGeometry(halfW * 1.38, 0.020, 0.024), trimMat);
      trunkLip.position.set(0, (isGt ? 0.64 : 0.72), rz + 0.01);
      parts.rearBumper.add(trunkLip);
    }

    return out;
  }

  window.CMR.CarProfilesHD = {
    evalStaticSag: evalStaticSag,
    computeStance: computeStance,
    createCurvedPlane: createCurvedPlane,
    getStyle: getStyle,
    getProfiles: getProfiles,
    decorateCar: decorateCar
  };
})();
