// ==========================================================
// Stagemetry v5.6 — Datos del garaje (piezas sin DOM)
// Clase de cada auto, barras de la ficha, cuadrante de comportamiento
// (tierra/asfalto × estable/derrape) y silueta de perfil para la tira.
// ==========================================================
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  // v5.121 — Garaje con exactamente 5 categorías (IDs fijos: rally, circuit, drift, street, offroad)
  var GARAGE_CATEGORIES = [
    { id: "rally",   name: "RALLY",                  desc: "AWD · Tierra, nieve y asfalto roto · Suspensión larga" },
    { id: "circuit", name: "CIRCUITO / PISTA",       desc: "Asfalto liso · Alta aerodinámica · GT3 / Time Attack" },
    { id: "drift",   name: "DRIFT",                  desc: "RWD · Ángulo de giro extremo · Freno de mano hidráulico" },
    { id: "street",  name: "STREET / CALLE",         desc: "Tuner / Touge · Rutas rápidas y uso urbano" },
    { id: "offroad", name: "OFF-ROAD / RAID / 4X4",  desc: "Dunas, barro y rocas · Dakar / Baja" }
  ];
  var CLASS_TABS = [["all", "TODAS"]];
  for (var gci = 0; gci < GARAGE_CATEGORIES.length; gci++) CLASS_TABS.push([GARAGE_CATEGORIES[gci].id, GARAGE_CATEGORIES[gci].name]);
  // Clase técnica interna (WRC, Grupo B, GT3...) -> categoría del garaje
  var LEGACY_TO_GARAGE = {
    wrc: "rally", rally1: "rally", groupb: "rally", kitcar: "rally", snow: "rally", classic: "rally",
    gt3: "circuit", gt: "circuit", hyper: "circuit",
    street: "street",
    raid: "offroad", offroad: "offroad"
  };
  var GARAGE_CAT_ALIASES = {
    rally: "rally", gravel: "rally", wrc: "rally", tarmac_rally: "rally",
    circuit: "circuit", circuito: "circuit", pista: "circuit", track: "circuit", time_attack: "circuit", gt3: "circuit", gt: "circuit", hyper: "circuit",
    drift: "drift",
    street: "street", calle: "street", tuner: "street", touge: "street",
    offroad: "offroad", "off-road": "offroad", raid: "offroad", "4x4": "offroad", baja: "offroad"
  };

  // Texto normalizado para buscar sin distinguir mayúsculas ni tildes
  function normalizeText(v) {
    var t = String(v === undefined || v === null ? "" : v).toLowerCase();
    if (t.normalize) t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return t.replace(/\s+/g, " ").trim();
  }
  var POWER_SCALE_HP = 500;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function powerHp(spec) {
    if (spec && typeof spec.powerHp === "number") return spec.powerHp;
    var m = /(\d{2,4})\s*\+?\s*HP/i.exec((spec && spec.engineDesc) || "");
    return m ? parseInt(m[1], 10) : 300;
  }

  function legacyClassOf(spec) {
    if (!spec) return "wrc";
    if (spec.bodyVariant === "kit_car") return "kitcar";
    if (spec.category === "raid") return "raid";
    if (spec.category === "snow") return "snow";
    if (spec.category === "street") return "street";
    if (spec.category === "classic") return "classic";
    if (spec.category === "gt3") return "gt3";
    if (spec.category === "gt") return "gt";
    if (spec.category === "hyper") return "hyper";
    if (spec.category === "rally1") return "rally1";
    if (spec.category === "offroad") return "offroad";
    var txt = ((spec.categoryLabel || "") + " " + (spec.engineDesc || "")).toUpperCase();
    if (txt.indexOf("CLASE B") >= 0 || txt.indexOf("GRUPO B") >= 0) return "groupb";
    return "wrc";
  }

  // v5.121 — Categoría del garaje (una de las 5). Respeta garageCategory / category de la ficha del auto.
  function classOf(spec) {
    if (!spec) return "rally";
    var explicit = String(spec.garageCategory || "").toLowerCase();
    if (GARAGE_CAT_ALIASES[explicit]) return GARAGE_CAT_ALIASES[explicit];
    var cat = String(spec.category || "").toLowerCase();
    if (cat === "drift") return "drift";
    var legacy = legacyClassOf(spec);
    if (legacy === "wrc" && GARAGE_CAT_ALIASES[cat]) return GARAGE_CAT_ALIASES[cat];
    return LEGACY_TO_GARAGE[legacy] || "rally";
  }

  function garageCategoryDef(id) {
    for (var i = 0; i < GARAGE_CATEGORIES.length; i++) if (GARAGE_CATEGORIES[i].id === id) return GARAGE_CATEGORIES[i];
    return null;
  }

  function filterCars(cars, cls) {
    if (!cls || cls === "all") return (cars || []).slice();
    var out = [];
    for (var i = 0; i < (cars || []).length; i++) if (classOf(cars[i]) === cls) out.push(cars[i]);
    return out.length ? out : (cars || []).slice();
  }

  function driveOf(spec) {
    if (window.CMR.Drivetrain && window.CMR.Drivetrain.resolve) {
      try { return window.CMR.Drivetrain.resolve(spec).type; } catch (e) {}
    }
    return (spec && spec.driveType) || "AWD";
  }

  function bars(spec) {
    var r = (spec && spec.ratings) || { accel: 90, topSpeed: 90, handling: 90 };
    var hp = powerHp(spec);
    return [
      { label: "POTENCIA",    value: hp + " HP",                          pct: clamp(Math.round(hp <= POWER_SCALE_HP ? (hp / POWER_SCALE_HP * 72) : (72 + ((hp - POWER_SCALE_HP) / 1000) * 28)), 0, 100) },
      { label: "VEL. MÁXIMA", value: ((spec && spec.topSpeedKmh) || 190), pct: clamp(r.topSpeed, 0, 100) },
      { label: "ACELERACIÓN", value: r.accel,                             pct: clamp(r.accel, 0, 100) },
      { label: "MANEJO",      value: r.handling,                          pct: clamp(r.handling, 0, 100) }
    ];
  }

  // x: -1 estable/grip .. +1 derrape/ágil.  y: -1 tierra/grava .. +1 asfalto.
  function behaviour(spec, setup, driveType) {
    var s = setup || {};
    var drive = driveType || (spec && spec.driveType) || "AWD";
    var x = drive === "RWD" ? 0.55 : (drive === "FWD" ? -0.55 : -0.2);
    if (drive === "AWD") x += ((s.centerDiffRearBias !== undefined ? s.centerDiffRearBias : 0.52) - 0.52) * 4.0;
    x += ((s.steerMult !== undefined ? s.steerMult : 1) - 1) * 2.0;
    x += (0.62 - (s.brakeBiasFront !== undefined ? s.brakeBiasFront : 0.62)) * 2.0;

    var cls = legacyClassOf(spec);
    var y = (cls === "raid" || cls === "offroad") ? -0.6 : (cls === "hyper" ? 0.78 : (cls === "gt" ? 0.62 : (cls === "kitcar" ? 0.35 : (cls === "groupb" ? -0.1 : 0))));
    var springs = ((s.springMultFront !== undefined ? s.springMultFront : 1) + (s.springMultRear !== undefined ? s.springMultRear : 1)) * 0.5;
    y += (springs - 1) * 2.2;
    y -= (s.rideOffset || 0) * 10;
    return { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
  }

  function squares(pct, n) {
    var total = n || 10;
    return clamp(Math.round((pct || 0) / 100 * total), 0, total);
  }
  function tractionSquares(driveType) { return driveType === "AWD" ? 10 : (driveType === "FWD" ? 6 : 5); }

  function hex(v) { return "#" + ("000000" + ((v || 0) & 0xffffff).toString(16)).slice(-6); }

  var SHAPES = {
    hatch: { body: "M14 66 L16 50 Q22 44 46 41 L72 25 Q78 21 94 21 L152 21 Q166 22 178 33 L194 44 Q222 48 226 56 L226 66 Z",
             glass: "M56 40 L76 27 Q80 24 92 24 L112 24 L112 40 Z M118 24 L150 24 Q160 25 170 34 L176 40 L118 40 Z", r: 14, wy: 66 },
    sedan: { body: "M12 66 L14 50 Q22 44 50 42 L78 26 Q84 22 98 22 L140 22 Q152 23 164 35 L174 42 L212 44 Q226 46 228 56 L228 66 Z",
             glass: "M60 41 L82 28 Q86 25 96 25 L114 25 L114 41 Z M120 25 L138 25 Q148 26 158 36 L162 41 L120 41 Z", r: 14, wy: 66 },
    coupe: { body: "M10 66 L12 49 Q30 43 58 41 L84 27 Q90 23 102 23 L148 23 Q158 24 174 40 L216 44 Q228 46 230 56 L230 66 Z",
             glass: "M68 40 L88 29 Q92 26 100 26 L120 26 L120 40 Z M126 26 L146 26 Q154 27 166 40 L126 40 Z", r: 14, wy: 66 },
    raid:    { body: "M14 60 L16 38 Q22 32 50 30 L70 13 Q76 9 90 9 L170 9 Q178 10 186 21 L196 33 Q222 37 226 45 L226 60 Z",
               glass: "M58 29 L74 15 Q78 12 88 12 L112 12 L112 29 Z M118 12 L166 12 Q172 13 178 22 L184 29 L118 29 Z", r: 17, wy: 63 },
    gt:      { body: "M10 68 L12 54 Q26 45 72 43 L104 28 Q112 24 134 24 L168 25 L196 42 L226 45 Q232 48 232 58 L230 68 Z",
               glass: "M78 42 L106 30 Q114 27 132 27 L158 28 L178 42 Z", r: 14.5, wy: 67 },
    hyper:   { body: "M8 69 L12 57 Q28 47 58 45 L92 31 Q104 26 126 27 L158 34 L208 42 L232 48 L232 69 Z",
               glass: "M64 44 L94 33 Q106 29 124 30 L146 36 L142 44 Z", r: 15, wy: 68 },
    offroad: { body: "M16 58 L16 32 L72 30 L78 8 L210 8 L212 36 L224 40 L224 58 Z",
               glass: "M80 28 L84 12 L120 12 L120 28 Z M126 12 L162 12 L162 28 L126 28 Z M168 12 L204 12 L204 28 L168 28 Z", r: 17.5, wy: 62 }
  };

  function shapeOf(spec) {
    var c = (spec && spec.chassisType) || "";
    if (c === "hyper_mid") return SHAPES.hyper;
    if (c === "coupe_gt") return SHAPES.gt;
    if (c === "offroad_4x4") return SHAPES.offroad;
    if (c.indexOf("raid") === 0) return SHAPES.raid;
    if (c.indexOf("sedan") === 0) return SHAPES.sedan;
    if (c.indexOf("coupe") === 0) return SHAPES.coupe;
    return SHAPES.hatch;
  }

  // Perfil lateral liviano (sin 3D) con reflejo; el frente mira a la izquierda.
  function silhouetteSvg(spec) {
    var sh = shapeOf(spec);
    var p = hex(spec && spec.colorPrimary), a = hex(spec && (spec.colorAccent || spec.colorSecondary)), rim = hex((spec && spec.colorRim) || 0xdcdfe4);
    var car =
      '<path d="' + sh.body + '" fill="' + p + '"/>' +
      '<path d="M16 ' + (sh.wy - 12) + ' L226 ' + (sh.wy - 8) + ' L226 ' + (sh.wy - 3) + ' L16 ' + (sh.wy - 6) + ' Z" fill="' + a + '"/>' +
      '<path d="' + sh.glass + '" fill="#0d1016"/>' +
      '<circle cx="58" cy="' + sh.wy + '" r="' + sh.r + '" fill="#0b0c0f"/><circle cx="58" cy="' + sh.wy + '" r="' + (sh.r * 0.55).toFixed(1) + '" fill="' + rim + '"/>' +
      '<circle cx="184" cy="' + sh.wy + '" r="' + sh.r + '" fill="#0b0c0f"/><circle cx="184" cy="' + sh.wy + '" r="' + (sh.r * 0.55).toFixed(1) + '" fill="' + rim + '"/>';
    var ground = sh.wy + sh.r;
    return '<svg viewBox="0 0 240 112" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
      '<g>' + car + '</g>' +
      '<g transform="translate(0,' + (ground * 2) + ') scale(1,-1)" opacity="0.16">' + car + '</g></svg>';
  }

  // ==========================================================
  // v5.45 — Concesionario: marcas IP-safe, emblemas SVG y subcategorías
  // ==========================================================
  var COUNTRY_NAMES = {
    FR: "FRANCIA", JP: "JAPÓN", DE: "ALEMANIA", IT: "ITALIA",
    CZ: "REP. CHECA", EU: "EUROPA", UK: "REINO UNIDO", US: "EE.UU.", KR: "COREA"
  };
  var REGION_LABELS = {
    all: "TODAS", europe: "EUROPA", japan: "JAPÓN", america: "AMÉRICA", asia: "ASIA"
  };

  var SUBCAT_CATALOG = [
    ["all",       "TODAS"],
    ["4wd_turbo", "4WD TURBO"],
    ["awd",       "AWD"],
    ["rwd",       "RWD"],
    ["fwd",       "FWD"],
    ["asfalto",   "ASFALTO"],
    ["grava",     "GRAVA"],
    ["nieve",     "NIEVE / CLAVOS"],
    ["na",        "ATMOSFÉRICO"],
    ["raid",      "4X4 RAID"]
  ];

  var SUBCAT_BY_CLASS = {
    all:    ["all", "4wd_turbo", "asfalto", "grava", "nieve", "raid"],
    wrc:    ["all", "4wd_turbo", "grava", "asfalto"],
    groupb: ["all", "4wd_turbo", "rwd", "grava", "asfalto"],
    kitcar: ["all", "fwd", "na", "asfalto"],
    snow:   ["all", "nieve", "4wd_turbo", "na"],
    raid:    ["all", "raid", "awd"],
    rally1:  ["all", "4wd_turbo", "grava", "asfalto"],
    street:  ["all", "asfalto", "4wd_turbo", "rwd", "fwd", "na"],
    classic: ["all", "asfalto", "grava", "rwd", "4wd_turbo", "na"],
    gt3:     ["all", "asfalto", "rwd", "na"],
    gt:      ["all", "asfalto", "4wd_turbo", "rwd"],
    hyper:   ["all", "asfalto", "4wd_turbo", "awd", "rwd"],
    offroad: ["all", "raid", "awd", "na"],
    rally:   ["all", "4wd_turbo", "grava", "asfalto", "nieve", "rwd", "fwd"],
    circuit: ["all", "asfalto", "4wd_turbo", "awd", "rwd", "na"],
    drift:   ["all", "rwd", "asfalto", "na"]
  };

  function isTurbo(spec) {
    return /TURBO/i.test(String((spec && spec.engineDesc) || "")) || /TURBO/i.test(String((spec && spec.name) || ""));
  }

  function matchesSubcat(spec, sub) {
    if (!sub || sub === "all") return true;
    var drv = driveOf(spec);
    var sc = String((spec && spec.subCategory) || "").toLowerCase();
    var cls = legacyClassOf(spec);
    if (sub === "4wd_turbo") return drv === "AWD" && isTurbo(spec);
    if (sub === "awd")       return drv === "AWD";
    if (sub === "rwd")       return drv === "RWD";
    if (sub === "fwd")       return drv === "FWD";
    if (sub === "na")        return !isTurbo(spec);
    if (sub === "asfalto")   return sc === "asfalto";
    if (sub === "grava")     return sc === "grava";
    if (sub === "nieve")     return sc === "nieve" || cls === "snow";
    if (sub === "raid")      return sc === "raid" || cls === "raid";
    return true;
  }

  function subcatsFor(cars, cls) {
    var keys = SUBCAT_BY_CLASS[cls] || SUBCAT_BY_CLASS.all;
    var inCls = [];
    for (var i = 0; i < (cars || []).length; i++) {
      if (!cls || cls === "all" || classOf(cars[i]) === cls) inCls.push(cars[i]);
    }
    var out = [];
    for (var k = 0; k < keys.length; k++) {
      var key = keys[k];
      var lbl = key.toUpperCase();
      for (var c = 0; c < SUBCAT_CATALOG.length; c++) if (SUBCAT_CATALOG[c][0] === key) { lbl = SUBCAT_CATALOG[c][1]; break; }
      if (key === "all") { out.push([key, lbl]); continue; }
      for (var j = 0; j < inCls.length; j++) {
        if (matchesSubcat(inCls[j], key)) { out.push([key, lbl]); break; }
      }
    }
    return out;
  }

  function brandOf(spec) {
    if (spec && spec.brand) return String(spec.brand).toUpperCase().trim();
    var n = String((spec && spec.name) || "STAGEMETRY").trim();
    return n.split(/\s+/)[0].toUpperCase();
  }

  function regionOf(spec) {
    return String((spec && spec.region) || "europe").toLowerCase();
  }

  function countryNameOf(spec) {
    var code = String((spec && spec.brandCountry) || "EU").toUpperCase();
    return COUNTRY_NAMES[code] || code;
  }

  function modelNameOf(spec) {
    var full = String((spec && spec.name) || "").trim();
    var br = brandOf(spec);
    if (full.toUpperCase().indexOf(br + " ") === 0) return full.slice(br.length + 1).trim();
    return full;
  }

  // Emblemas geométricos monocromos 100% originales (viewBox 0 0 48 32)
  var BRAND_EMBLEMS = {
    ALL: '<rect x="14" y="6" width="5" height="5" rx="0.8"/><rect x="21.5" y="6" width="5" height="5" rx="0.8"/><rect x="29" y="6" width="5" height="5" rx="0.8"/><rect x="14" y="13.5" width="5" height="5" rx="0.8"/><rect x="21.5" y="13.5" width="5" height="5" rx="0.8"/><rect x="29" y="13.5" width="5" height="5" rx="0.8"/><rect x="14" y="21" width="5" height="5" rx="0.8"/><rect x="21.5" y="21" width="5" height="5" rx="0.8"/><rect x="29" y="21" width="5" height="5" rx="0.8"/>',
    "LUMIÈRE": '<polygon points="24,3 35,16 24,29 13,16" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="24,8 29,16 24,24 19,16"/><line x1="7" y1="16" x2="12" y2="16" stroke="currentColor" stroke-width="1.8"/><line x1="36" y1="16" x2="41" y2="16" stroke="currentColor" stroke-width="1.8"/>',
    VALOIS: '<path d="M11 6 L24 27 L37 6 L31.5 6 L24 18.5 L16.5 6 Z"/><path d="M18 6 L24 14 L30 6 Z" opacity="0.55"/><line x1="8" y1="6" x2="40" y2="6" stroke="currentColor" stroke-width="1.4"/>',
    DAITO: '<polygon points="10,25 19,7 25.5,7 16.5,25"/><polygon points="22.5,25 31.5,7 38,7 29,25" opacity="0.72"/><line x1="8" y1="27" x2="40" y2="27" stroke="currentColor" stroke-width="1.5"/>',
    HOSHINO: '<ellipse cx="24" cy="16" rx="17" ry="11.5" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="24,6 26.8,13.2 34,16 26.8,18.8 24,26 21.2,18.8 14,16 21.2,13.2"/>',
    CALDER: '<path d="M35 9 A12 10 0 1 0 35 23 L30.5 20 A7.2 6 0 1 1 30.5 12 Z"/><polygon points="22,14.2 39,14.2 36.5,17.8 22,17.8"/>',
    MORAVA: '<polygon points="24,3 38,10 38,22 24,29 10,22 10,10" fill="none" stroke="currentColor" stroke-width="2"/><polyline points="14,21 19,11 24,18 29,11 34,21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
    NORDWERK: '<rect x="9" y="5" width="30" height="22" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><polyline points="14,22 14,10 21,21 21,10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><polyline points="25.5,10 27.5,21.5 30,14 32.5,21.5 34.5,10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    VEKTOR: '<polyline points="9,9 14,9 24,22 34,9 39,9" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><polyline points="16,10 24,27 32,10" fill="none" stroke="currentColor" stroke-width="1.6" opacity="0.6" stroke-linejoin="round"/><line x1="8" y1="6" x2="15" y2="6" stroke="currentColor" stroke-width="1.5"/><line x1="33" y1="6" x2="40" y2="6" stroke="currentColor" stroke-width="1.5"/>',
    VALENTI: '<path d="M13 5 L35 5 L35 16 Q35 24 24 28 Q13 24 13 16 Z" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="17.5,9 22,9 24,21 26,9 30.5,9 26,24 22,24"/>',
    RHEIN: '<circle cx="24" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="2"/><rect x="7" y="13.2" width="34" height="2.4"/><rect x="11" y="17.2" width="26" height="1.8" opacity="0.65"/>',
    CHRONO: '<circle cx="24" cy="16" r="11.5" fill="none" stroke="currentColor" stroke-width="2.2"/><polyline points="24,8 24,16 30,19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><line x1="21" y1="2.5" x2="27" y2="2.5" stroke="currentColor" stroke-width="2.2"/>',
    MERTON: '<path d="M8 22 C14 10, 26 8, 40 12 C30 13, 22 17, 17 24 Z"/><polyline points="11,25 18,16 24,22 30,14 37,25" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
    BELLINI: '<path d="M13 4 L35 4 L35 16 Q35 25 24 29 Q13 25 13 16 Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 9 L26 9 Q30 9 30 12.5 Q30 15.5 26 16 Q30.5 16.5 30.5 20 Q30.5 23.5 26 23.5 L19 23.5 Z" fill="none" stroke="currentColor" stroke-width="2"/><line x1="19" y1="16" x2="26" y2="16" stroke="currentColor" stroke-width="1.8"/>',
    AKIRA: '<circle cx="24" cy="16" r="11.5" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="24,6 32,24 27,24 24,15 21,24 16,24"/><line x1="19" y1="19.5" x2="29" y2="19.5" stroke="currentColor" stroke-width="1.8"/>',
    SIERRA: '<polygon points="8,24 18,9 24,18 30,7 40,24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><line x1="8" y1="26.5" x2="40" y2="26.5" stroke="currentColor" stroke-width="1.6"/>',
    ZUFFEN: '<polygon points="24,4 36,10 34,23 24,28 14,23 12,10" fill="none" stroke="currentColor" stroke-width="2"/><line x1="24" y1="4" x2="24" y2="28" stroke="currentColor" stroke-width="1.5"/><line x1="12" y1="16" x2="36" y2="16" stroke="currentColor" stroke-width="1.5"/>',
    BAVARIA: '<circle cx="24" cy="16" r="11.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M24 4.5 A11.5 11.5 0 0 1 35.5 16 L24 16 Z"/><path d="M24 27.5 A11.5 11.5 0 0 1 12.5 16 L24 16 Z"/>',
    STERN: '<circle cx="24" cy="16" r="11.5" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="24,6 26,15 34,21 24,17.5 14,21 22,15"/>',
    TAURUS: '<polygon points="15,5 33,5 37,16 24,28 11,16" fill="none" stroke="currentColor" stroke-width="2"/><polygon points="24,9 30,17 24,23 18,17"/>',
    WARWICK: '<polygon points="6,13 24,8 42,13 38,19 24,15 10,19" fill="none" stroke="currentColor" stroke-width="2"/><line x1="12" y1="22" x2="36" y2="22" stroke="currentColor" stroke-width="1.6"/>',
    KURODA: '<circle cx="24" cy="16" r="10.5" fill="none" stroke="currentColor" stroke-width="2"/><rect x="8" y="13.2" width="32" height="5.6"/>',
    HIRO: '<ellipse cx="24" cy="16" rx="15" ry="11" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 12 Q24 23 36 12 L24 25 Z"/>',
    SORA: '<rect x="11" y="6" width="26" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 10 L19 22 M32 10 L29 22 M17.5 16 L30.5 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    VALIANT: '<polygon points="10,12 19,12 21,8 27,8 29,12 38,12 35,20 27,20 25,24 19,24 17,20 9,20" fill="none" stroke="currentColor" stroke-width="2"/>',
    VANGUARD: '<polygon points="10,7 38,7 32,25 16,25" fill="none" stroke="currentColor" stroke-width="2"/><line x1="19" y1="7" x2="19" y2="25" stroke="currentColor" stroke-width="1.6"/><line x1="29" y1="7" x2="29" y2="25" stroke="currentColor" stroke-width="1.6"/>',
    HANEUL: '<ellipse cx="24" cy="16" rx="16" ry="10.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 22 L20 10 M28 22 L32 10 M18 16 L30 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
  };

  function brandEmblemSvg(brand) {
    var key = String(brand || "ALL").toUpperCase();
    var inner = BRAND_EMBLEMS[key];
    if (!inner) {
      var ch = key.charAt(0) || "C";
      inner = '<polygon points="24,4 37,11 37,21 24,28 11,21 11,11" fill="none" stroke="currentColor" stroke-width="2"/>' +
              '<text x="24" y="21" text-anchor="middle" font-size="14" font-weight="800" fill="currentColor">' + ch + '</text>';
    }
    return '<svg class="crd-emblem" viewBox="0 0 48 32" fill="currentColor" aria-hidden="true">' + inner + '</svg>';
  }

  function regionsFor(cars) {
    var seen = { all: true };
    var order = ["all", "europe", "japan", "america", "asia"];
    for (var i = 0; i < (cars || []).length; i++) seen[regionOf(cars[i])] = true;
    var out = [];
    for (var k = 0; k < order.length; k++) {
      if (seen[order[k]]) out.push([order[k], REGION_LABELS[order[k]] || order[k].toUpperCase()]);
    }
    return out;
  }

  function filterDealerCars(cars, cls, sub, brand, region) {
    var out = [];
    var brU = brand && brand !== "all" ? String(brand).toUpperCase() : "all";
    var rgL = region && region !== "all" ? String(region).toLowerCase() : "all";
    for (var i = 0; i < (cars || []).length; i++) {
      var c = cars[i];
      if (cls && cls !== "all" && classOf(c) !== cls) continue;
      if (sub && sub !== "all" && !matchesSubcat(c, sub)) continue;
      if (rgL !== "all" && regionOf(c) !== rgL) continue;
      if (brU !== "all" && brandOf(c) !== brU) continue;
      out.push(c);
    }
    return out;
  }

  function collectBrands(cars, cls, sub, region) {
    var rgL = region && region !== "all" ? String(region).toLowerCase() : "all";
    var map = {};
    var names = [];
    var allMatch = 0;
    for (var i = 0; i < (cars || []).length; i++) {
      var c = cars[i];
      if (rgL !== "all" && regionOf(c) !== rgL) continue;
      var br = brandOf(c);
      if (!map[br]) {
        map[br] = { name: br, total: 0, count: 0, region: regionOf(c) };
        names.push(br);
      }
      map[br].total++;
      var okCat = (!cls || cls === "all" || classOf(c) === cls);
      var okSub = (!sub || sub === "all" || matchesSubcat(c, sub));
      if (okCat && okSub) { map[br].count++; allMatch++; }
    }
    // Ordenar: primero marcas con más modelos, luego alfabético
    names.sort(function (a, b) {
      if (map[b].total !== map[a].total) return map[b].total - map[a].total;
      return a.localeCompare(b);
    });
    var list = [];
    for (var k = 0; k < names.length; k++) list.push(map[names[k]]);
    return { brands: list, allMatch: allMatch };
  }

  var CLASS_LABELS = {
    all: "TODOS", wrc: "PRO RALLY", rally1: "RALLY MODERNO", groupb: "CLASE B", kitcar: "F2 SPEC",
    raid: "RAID", snow: "NIEVE", street: "STREET / SPORT", classic: "CLÁSICOS",
    gt3: "GT3", gt: "GT", hyper: "HYPER / PROTO",
    rally: "RALLY", circuit: "CIRCUITO / PISTA", drift: "DRIFT", offroad: "OFF-ROAD / RAID / 4X4"
  };
  CLASS_LABELS.all = "TODAS";
  CLASS_LABELS.street = "STREET / CALLE";

  function classLabel(cls) {
    return CLASS_LABELS[cls] || String(cls || "PRO RALLY").toUpperCase();
  }

  function isUnlocked(spec) {
    if (!spec || spec.unlocked === false) return false;
    if (window.CMR && window.CMR.Career && window.CMR.Career.canUseCar) {
      return window.CMR.Career.canUseCar(spec.id);
    }
    return true;
  }

  var BRAND_META = {
    AKIRA: {
      code: "AKR",
      specialty: "JDM · GT · CALLE SPORT",
      tagline: "Precisión japonesa en seis cilindros y motor central.",
      bio: "Fabricante japonés de deportivos de calle con clásicos de culto: cupé biturbo integral, gran turismo de tracción trasera y deportivo ligero V6 atmosférico de motor central."
    },
    SIERRA: {
      code: "SRA",
      specialty: "4X4 · OVERLAND · V8",
      tagline: "Todoterrenos americanos listos para cualquier superficie.",
      bio: "División norteamericana especializada en vehículos de alto despeje y tracción total, desde todoterrenos de serie hasta versiones V8 sobrealimentadas de gran potencia."
    },
    ZUFFEN: {
      code: "ZUF",
      specialty: "STREET · GT3 · HYPER · CLÁSICOS",
      tagline: "Ingeniería alemana de motor trasero y bóxer.",
      bio: "Fabricante alemán de deportivos y prototipos de resistencia reconocido por su equilibrio en frenada, motores bóxer de seis cilindros y larga trayectoria en GT3 y clásicos."
    },
    BAVARIA: {
      code: "BAV",
      specialty: "STREET · GT3 · TOURING",
      tagline: "Chasis equilibrados de tracción trasera.",
      bio: "Constructor alemán especializado en cupés deportivos de motor delantero y programas oficiales de turismo y GT3."
    },
    STERN: {
      code: "STR",
      specialty: "GT3 · CLÁSICOS DTM",
      tagline: "Empuje V8 y precisión de competición.",
      bio: "Casa alemana con presencia destacada en resistencia GT3 y berlinas clásicas de competición en circuito."
    },
    TAURUS: {
      code: "TAU",
      specialty: "GT3 · MOTOR CENTRAL",
      tagline: "Agresividad italiana y motores V10.",
      bio: "Fabricante italiano de superdeportivos de motor central con programas de pista enfocados en agarre aerodinámico."
    },
    WARWICK: {
      code: "WRK",
      specialty: "GT3 · GRAN TURISMO",
      tagline: "Gran turismo británico de competición.",
      bio: "Marca británica dedicada a cupés GT de larga distancia con estabilidad sobresaliente en curvas rápidas."
    },
    KURODA: {
      code: "KUR",
      specialty: "STREET · JDM AWD",
      tagline: "Tracción integral japonesa y biturbo.",
      bio: "Fabricante japonés célebre por sus cupés de calle de seis cilindros en línea biturbo y tracción total."
    },
    HIRO: {
      code: "HIR",
      specialty: "STREET · CLÁSICOS ROTATIVOS",
      tagline: "Ligereza pura y motores rotativos.",
      bio: "División japonesa enfocada en bajo peso, reparto de masas ideal y deportivos con motor rotativo de alto giro."
    },
    SORA: {
      code: "SOR",
      specialty: "STREET · FWD SPORT",
      tagline: "Eficiencia japonesa y respuesta de chasis.",
      bio: "Constructor japonés especializado en compactos deportivos de tracción delantera con motores de alto régimen."
    },
    VALIANT: {
      code: "VLI",
      specialty: "STREET · GT3 · V8",
      tagline: "Deportivos V8 americanos de motor central.",
      bio: "Marca estadounidense con deportivos V8 atmosféricos de calle y su correspondiente versión oficial GT3."
    },
    VANGUARD: {
      code: "VNG",
      specialty: "HYPER / PROTO · RESISTENCIA",
      tagline: "Prototipos V8 de resistencia internacional.",
      bio: "División norteamericana de competición enfocada en prototipos híbridos V8 para carreras de larga duración."
    },
    HANEUL: {
      code: "HAN",
      specialty: "RALLY MODERNO",
      tagline: "Tecnología híbrida en etapas de rally.",
      bio: "Equipo surcoreano de rally moderno con hatchback integral de nueva generación preparado para grava, nieve y asfalto."
    },
    MERTON: {
      code: "MRT",
      specialty: "GT · HYPER · MOTOR CENTRAL",
      tagline: "Ingeniería británica ultraligera y aerodinámica pura.",
      bio: "Fabricante británico especializado en chasis ligeros de fibra de carbono, motores V8 biturbo, sistemas híbridos de alta eficiencia y el clásico V12 atmosférico de motor central."
    },
    BELLINI: {
      code: "BLN",
      specialty: "GT · HYPER · BERLINETTAS",
      tagline: "Diseño italiano y temperamento V8 y V12.",
      bio: "Casa italiana de gran turismo e hiperautos que combina berlinettas de tracción trasera de acabado limpio de fábrica con un buque insignia V12 híbrido de tracción integral."
    },
    CHRONO: {
      code: "CHR",
      specialty: "PROTOTIPOS · GT · HYPER · 4X4",
      tagline: "División experimental oficial de la serie.",
      bio: "Laboratorio técnico de Stagemetry dedicado al desarrollo de plataformas de pista de alta carga aerodinámica, hiperautos de motor central y todoterrenos de largo recorrido."
    },
    "LUMIÈRE": {
      code: "LUM",
      specialty: "ASFALTO F2 · NIEVE PRO",
      tagline: "Precisión francesa en tramos técnicos y helados.",
      bio: "Fabricante francés con programas diferenciados: chasis ligero atmosférico de tracción delantera para asfalto rápido y especificación turbo integral para etapas de nieve."
    },
    VALOIS: {
      code: "VAL",
      specialty: "PRO RALLY · CLASE B",
      tagline: "Compactos ágiles y herencia de motor central.",
      bio: "Equipo francés enfocado en distancia entre ejes corta y respuesta directa, combinando un hatchback moderno de Pro Rally con un clásico sobrealimentado de Clase B."
    },
    DAITO: {
      code: "DAI",
      specialty: "PRO RALLY · RALLY RAID",
      tagline: "Robustez japonesa en grava y resistencia.",
      bio: "Constructor japonés presente tanto en etapas cronometradas con berlina turbo integral como en travesías de larga distancia mediante un todoterreno Raid V6."
    },
    HOSHINO: {
      code: "HOS",
      specialty: "PRO RALLY · GRAVA",
      tagline: "Equilibrio integral y empuje H4 turbo.",
      bio: "División deportiva japonesa centrada en tracción integral simétrica y estabilidad sobre superficies sueltas de tierra y grava rápida."
    },
    CALDER: {
      code: "CAL",
      specialty: "PRO RALLY · POLIVALENTE",
      tagline: "Balance neutro para cualquier superficie.",
      bio: "Estructura europea orientada a la regularidad en todo tipo de climas, con una plataforma turbo de tracción integral equilibrada entre asfalto, grava y nieve."
    },
    MORAVA: {
      code: "MOR",
      specialty: "NIEVE · CLAVOS",
      tagline: "Tracción controlada en bajas temperaturas.",
      bio: "Casa checa especializada en tramos invernales de baja adherencia, priorizando agilidad y respuesta predecible sobre nieve compacta."
    },
    NORDWERK: {
      code: "NRD",
      specialty: "NIEVE · V6 AWD",
      tagline: "Solidez alemana y entrega elástica.",
      bio: "Fabricante alemán enfocado en estabilidad direccional sobre nieve profunda mediante motor atmosférico de seis cilindros y tracción integral."
    },
    VEKTOR: {
      code: "VEK",
      specialty: "CLASE B · GRAVA",
      tagline: "Empuje de cinco cilindros y carga extrema.",
      bio: "Departamento alemán de competición recordado por su cupé turbo de cinco cilindros de Clase B, desarrollado para acelerar con contundencia sobre tierra."
    },
    VALENTI: {
      code: "VLT",
      specialty: "CLASE B · TIERRA",
      tagline: "Carácter italiano en tramos rotos.",
      bio: "Escudería italiana con un hatchback clásico de tracción integral pensado para absorber terrenos irregulares con alto ritmo en curva."
    },
    RHEIN: {
      code: "RHE",
      specialty: "CLASE B · RWD",
      tagline: "Cupé clásico ligero de tracción trasera.",
      bio: "Constructor alemán fiel a la conducción clásica con motor atmosférico y propulsión trasera, diseñado para tramos rápidos de asfalto y derrape controlado."
    }
  };

  function brandProfile(brandName, allCars) {
    var br = String(brandName || "STAGEMETRY").toUpperCase().trim();
    var cars = [];
    for (var i = 0; i < (allCars || []).length; i++) {
      if (brandOf(allCars[i]) === br) cars.push(allCars[i]);
    }
    var catSet = {}, cats = [], drvSet = {}, drives = [];
    var featured = cars[0] || null;
    var bestHp = -1;
    for (var k = 0; k < cars.length; k++) {
      var c = cars[k];
      var cl = classOf(c);
      if (!catSet[cl]) { catSet[cl] = true; cats.push(cl); }
      var dv = driveOf(c);
      if (!drvSet[dv]) { drvSet[dv] = true; drives.push(dv); }
      var hp = powerHp(c);
      if (hp > bestHp) { bestHp = hp; featured = c; }
    }
    var meta = BRAND_META[br] || {};
    var first = cars[0] || {};
    var countryCode = String(first.brandCountry || "EU").toUpperCase();
    var countryName = COUNTRY_NAMES[countryCode] || countryCode;
    var region = regionOf(first);
    var regionName = REGION_LABELS[region] || region.toUpperCase();
    return {
      name: br,
      code: meta.code || br.slice(0, 3),
      countryCode: countryCode,
      countryName: countryName,
      region: region,
      regionName: regionName,
      count: cars.length,
      cars: cars,
      categories: cats,
      drives: drives,
      featured: featured,
      specialty: meta.specialty || cats.map(classLabel).join(" · ") || "COMPETICIÓN",
      tagline: meta.tagline || ("División de competición — " + countryName + "."),
      bio: meta.bio || ("Fabricante registrado en Stagemetry con " + cars.length + (cars.length === 1 ? " vehículo disponible." : " vehículos disponibles."))
    };
  }

  window.CMR.GarageStats = {
    CLASS_TABS: CLASS_TABS,
    GARAGE_CATEGORIES: GARAGE_CATEGORIES,
    garageCategoryDef: garageCategoryDef,
    legacyClassOf: legacyClassOf,
    normalizeText: normalizeText,
    classLabel: classLabel,
    isUnlocked: isUnlocked,
    brandProfile: brandProfile,
    powerHp: powerHp,
    classOf: classOf,
    filterCars: filterCars,
    driveOf: driveOf,
    bars: bars,
    behaviour: behaviour,
    squares: squares,
    tractionSquares: tractionSquares,
    silhouetteSvg: silhouetteSvg,
    subcatsFor: subcatsFor,
    matchesSubcat: matchesSubcat,
    brandOf: brandOf,
    regionOf: regionOf,
    countryNameOf: countryNameOf,
    modelNameOf: modelNameOf,
    brandEmblemSvg: brandEmblemSvg,
    regionsFor: regionsFor,
    filterDealerCars: filterDealerCars,
    collectBrands: collectBrands
  };
})();
