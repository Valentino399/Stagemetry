/* ==========================================================
   STAGEMETRY v6.0 — CAREER EDITION
   Módulo Central de Carrera, Economía (SC) y Progresión
   - Única fuente de verdad (`window.CMR.Career` / `window.CMR.StagemetryCareer`)
   - Persistencia en LocalStorage con esquema versionado (v6) y migración
     automática de partidas veteranas sin pérdida de récords ni datos.
   - Separación real entre MODO CARRERA y MODO LIBRE.
   - Economía balanceada en STAGEMETRY CREDITS (SC) con registro anti-duplicado
     y recompensas únicamente por diferencia al mejorar medalla/posición/récord.
   - Concesionario (30 autos reales, 3 premios exclusivos), desbloqueo de
     tramos y circuitos (56 pistas reales), World Tour (7 etapas) y Licencias
     (C, B, A, S con 12 pruebas y préstamo temporal de auto).
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var STORAGE_KEY = "stagemetry_career_v6";
  var SCHEMA_VERSION = 6;
  var STARTER_CAR_ID = "hoshino_kaze_wrc98";
  var STARTING_CREDITS = 12000;
  var STARTER_STAGES = ["ar_ss1", "ar_ss2", "fi_ss1", "es_ss1", "cr_c1"];

  var LICENSE_ORDER = ["ROOKIE", "C", "B", "A", "S"];
  var LICENSE_LABELS = {
    ROOKIE: "INICIAL",
    C: "LICENCIA C",
    B: "LICENCIA B",
    A: "LICENCIA A",
    S: "LICENCIA S"
  };
  var LICENSE_REWARDS = {
    C: { sc: 6000, xp: 500, stages: ["ar_ss3", "ar_ss4", "es_ss2", "es_ss3", "fi_ss2", "fi_ss3", "cr_c2"] },
    B: { sc: 12000, xp: 900, stages: ["se_ss3", "se_ss4", "de_ss1", "de_ss2", "jp_ss1", "cr_c3"] },
    A: { sc: 22000, xp: 1400, stages: ["mc_ss1", "mc_ss2", "gr_ss1", "gr_ss2", "au_ss1", "cr_c4"] },
    S: { sc: 38000, xp: 2200, stages: ["cr_spa", "mc_ss3", "mc_ss4", "mc_ss5", "gr_ss3", "fi_ss6", "fi_ss7", "pt_ss1", "it_ss1", "uk_ss4"] }
  };

  var MEDAL_RANK = { none: 0, finished: 1, bronze: 2, silver: 3, gold: 4 };
  var MEDAL_LABEL = { none: "SIN MEDALLA", finished: "COMPLETADO", bronze: "BRONCE", silver: "PLATA", gold: "ORO" };
  var DIFF_MULT = { easy: 0.85, medium: 1.0, hard: 1.25 };

  // ------------------------------------------------------------------
  // CATÁLOGO ECONÓMICO (30 VEHÍCULOS REALES DEL PROYECTO)
  // ------------------------------------------------------------------
  var CAR_CATALOG = {
    // RALLY (6)
    hoshino_kaze_wrc98:       { price: 0,      starter: true, req: null, label: "Auto inicial gratuito" },
    calder_kestrel_rally1:    { price: 72000,  req: { license: "B" }, label: "Requiere Licencia B" },
    haneul_n20_rally1:        { price: 86000,  req: { license: "A" }, label: "Requiere Licencia A" },
    akira_gr_rally1:          { price: 112000, req: { tour: "tour_4" }, label: "Completar Continental Series" },
    valois_t16_evo2:          { price: 0,      prizeOnly: true, req: { tour: "tour_5" }, label: "Premio: World Rally Championship" },
    nordwerk_s1_e2:           { price: 0,      prizeOnly: true, req: { tour: "tour_6" }, label: "Premio: Stagemetry Masters" },
    lumiere_c3_rally2_rossi:  { price: 0,      starter: true, req: null, label: "Edición oficial Santino Rossi" },
    // STREET (6)
    akira_apex_86:            { price: 14500,  req: null, label: "Disponible al inicio" },
    zuffen_73_rs:             { price: 28000,  req: { license: "C" }, label: "Requiere Licencia C" },
    nordwerk_r32_street:      { price: 32000,  req: { license: "C" }, label: "Requiere Licencia C" },
    hoshino_kaze_22s:         { price: 42000,  req: { license: "B" }, label: "Requiere Licencia B" },
    akira_ns_r:               { price: 66000,  req: { license: "A" }, label: "Requiere Licencia A" },
    kuroda_r34_vspec:         { price: 84000,  req: { license: "A" }, label: "Requiere Licencia A" },
    // DRIFT (6)
    hiro_rotor7_fd:           { price: 26000,  req: { license: "C" }, label: "Requiere Licencia C" },
    kuroda_s15_dspec:         { price: 34000,  req: { license: "C" }, label: "Requiere Licencia C" },
    akira_a70_kurokaze:       { price: 48000,  req: { license: "B" }, label: "Requiere Licencia B" },
    bavaria_e36_larvadrift:   { price: 0,      starter: true, req: null, label: "Edición oficial LarvaDrift" },
    bavaria_e46_drift:        { price: 58000,  req: { license: "B" }, label: "Requiere Licencia B" },
    daito_jz_tourer:          { price: 68000,  req: { license: "A" }, label: "Requiere Licencia A" },
    valiant_z08_formula:      { price: 108000, req: { license: "A" }, label: "Requiere Licencia A" },
    // OFF-ROAD / RAID (6)
    sierra_canyon_4x4:        { price: 17500,  req: null, label: "Disponible al inicio" },
    daito_mpr10_dakar:        { price: 36000,  req: { license: "C" }, label: "Requiere Licencia C" },
    vanguard_sandstorm_buggy: { price: 48000,  req: { license: "B" }, label: "Requiere Licencia B" },
    warwick_highland_d110:    { price: 56000,  req: { license: "B" }, label: "Requiere Licencia B" },
    akira_dkr_hiryu_t1:       { price: 92000,  req: { license: "A" }, label: "Requiere Licencia A" },
    sierra_baja_tt1000:       { price: 138000, req: { tour: "tour_5" }, label: "Completar World Rally Championship" },
    // CIRCUITO (6)
    zuffen_992_gt3:           { price: 94000,  req: { license: "A" }, label: "Requiere Licencia A" },
    stern_v8_gt3:             { price: 104000, req: { license: "A" }, label: "Requiere Licencia A" },
    bellini_296_gt3:          { price: 122000, req: { license: "A" }, label: "Requiere Licencia A" },
    merton_apex_p1r:          { price: 205000, req: { license: "S" }, label: "Requiere Licencia S" },
    kuroda_r35_time_attack:   { price: 250000, req: { license: "S" }, label: "Requiere Licencia S" },
    akira_gr10_lmh:           { price: 0,      prizeOnly: true, req: { tour: "tour_7" }, label: "Premio: Circuit Championship" }
  };

  // ------------------------------------------------------------------
  // 7 ETAPAS DEL STAGEMETRY WORLD TOUR
  // ------------------------------------------------------------------
  var WORLD_TOUR = [
    {
      id: "tour_1", stageNum: 1,
      name: "RALLY SCHOOL",
      subtitle: "Introducción, frenada y primeras especiales",
      desc: "Tus primeras tres fechas oficiales en tierra y asfalto. Ideal para sumar créditos, experiencia y preparar la Licencia C.",
      req: null, reqLabel: "Disponible desde el inicio",
      categories: null, maxHp: null, laps: null,
      events: ["ar_ss1", "fi_ss1", "es_ss1"],
      rewardSC: 8500, rewardXP: 450,
      unlockStages: ["se_ss1", "se_ss2", "uk_ss1"],
      prizeCar: null
    },
    {
      id: "tour_2", stageNum: 2,
      name: "CLUB CHAMPIONSHIP",
      subtitle: "Primeras copas con vehículos de iniciación",
      desc: "Cuatro fechas regionales en grava, nieve y asfalto para máquinas de hasta 380 HP.",
      req: { license: "C" }, reqLabel: "Requiere Licencia C",
      categories: ["rally", "street", "offroad"], maxHp: 380, laps: null,
      events: ["ar_ss2", "es_ss2", "uk_ss1", "se_ss1"],
      rewardSC: 16000, rewardXP: 750,
      unlockStages: ["ar_ss5", "ar_ss6", "es_ss4", "es_ss5", "uk_ss2", "uk_ss3"],
      prizeCar: null
    },
    {
      id: "tour_3", stageNum: 3,
      name: "NATIONAL CHAMPIONSHIP",
      subtitle: "Eventos regionales y mayor ritmo",
      desc: "Cinco especiales exigentes por Finlandia, Alemania, España, Suecia y Japón. Apto para Rally, Street y Drift.",
      req: { license: "B" }, reqLabel: "Requiere Licencia B",
      categories: ["rally", "street", "drift"], maxHp: 620, laps: null,
      events: ["fi_ss2", "de_ss1", "es_ss3", "se_ss2", "jp_ss1"],
      rewardSC: 28000, rewardXP: 1150,
      unlockStages: ["fi_ss4", "fi_ss5", "es_ss6", "es_ss7", "es_ss8", "us_ss1", "us_ss2"],
      prizeCar: null
    },
    {
      id: "tour_4", stageNum: 4,
      name: "CONTINENTAL SERIES",
      subtitle: "Múltiples países y superficies mixtas",
      desc: "Del hielo alpino de Monte Carlo al ripio de Grecia y las sierras de Córdoba. Desbloquea el Akira GR-Y Rally1 EVO.",
      req: { license: "A" }, reqLabel: "Requiere Licencia A",
      categories: ["rally", "offroad"], maxHp: null, laps: null,
      events: ["mc_ss1", "gr_ss1", "fi_ss3", "ar_ss5", "uk_ss2"],
      rewardSC: 42000, rewardXP: 1600,
      unlockStages: ["se_ss5", "se_ss6", "se_ss7", "de_ss3", "de_ss4", "jp_ss2", "jp_ss3", "us_ss3", "au_ss2"],
      prizeCar: null
    },
    {
      id: "tour_5", stageNum: 5,
      name: "WORLD RALLY CHAMPIONSHIP",
      subtitle: "La cima internacional del rally",
      desc: "Seis rondas de máxima exigencia reservadas a vehículos de Rally. Ganarlo entrega el exclusivo Valois T16 Evo 2.",
      req: { tour: "tour_4" }, reqLabel: "Completar Continental Series",
      categories: ["rally"], maxHp: null, laps: null,
      events: ["fi_ss4", "se_ss4", "mc_ss2", "gr_ss2", "jp_ss2", "ar_ss6"],
      rewardSC: 62000, rewardXP: 2400,
      unlockStages: ["fi_ss6", "fi_ss7", "mc_ss3", "mc_ss4", "mc_ss5", "gr_ss3"],
      prizeCar: "valois_t16_evo2"
    },
    {
      id: "tour_6", stageNum: 6,
      name: "STAGEMETRY MASTERS",
      subtitle: "Maratones legendarias para Grupo B y élite",
      desc: "Las cinco etapas más largas y duras del simulador. Ganarlo otorga el legendario Nordwerk S1 Sport E2.",
      req: { license: "S", tour: "tour_5" }, reqLabel: "Licencia S + World Rally Championship",
      categories: ["rally", "drift", "offroad"], maxHp: null, laps: null,
      events: ["fi_ss7", "mc_ss5", "gr_ss3", "jp_ss3", "se_ss7"],
      rewardSC: 85000, rewardXP: 3200,
      unlockStages: [],
      prizeCar: "nordwerk_s1_e2"
    },
    {
      id: "tour_7", stageNum: 7,
      name: "CIRCUIT CHAMPIONSHIP",
      subtitle: "Gran Turismo, GT3 y prototipos de resistencia",
      desc: "Los cinco circuitos internacionales a 3 vueltas culminando en Spa-Francorchamps. Premia con el Akira GR10 Hypercar LMH.",
      req: { license: "A" }, reqLabel: "Requiere Licencia A",
      categories: ["circuit"], maxHp: null, laps: 3,
      events: ["cr_c1", "cr_c2", "cr_c3", "cr_c4", "cr_spa"],
      rewardSC: 95000, rewardXP: 3400,
      unlockStages: ["cr_c1", "cr_c2", "cr_c3", "cr_c4", "cr_spa"],
      prizeCar: "akira_gr10_lmh"
    }
  ];

  // ------------------------------------------------------------------
  // ESCUELA DE LICENCIAS (C, B, A, S — 12 PRUEBAS REALES)
  // ------------------------------------------------------------------
  // v6.2.36 — Cada licencia repite exactamente 1 tramo de la etapa anterior del World Tour
  // y presenta 2 trazados nuevos (1 especial inédita + 1 circuito) para evitar repetir siempre lo mismo.
  var LICENSE_TESTS = [
    // LICENCIA C (tras Etapa 1: Rally School — repite ar_ss1; nuevos: es_ss6, cr_c1)
    { id: "lic_c1", license: "C", code: "C-1", name: "Control en Grava", skill: "Tierra y estabilidad", stageId: "ar_ss1", carId: "hoshino_kaze_wrc98", laps: null, mult: [1.08, 1.22, 1.40], maxImpacts: 99 },
    { id: "lic_c2", license: "C", code: "C-2", name: "Frenada y Curvas", skill: "Asfalto técnico en España", stageId: "es_ss6", carId: "akira_apex_86", laps: null, mult: [1.10, 1.25, 1.44], maxImpacts: 99 },
    { id: "lic_c3", license: "C", code: "C-3", name: "Trazada en Circuito", skill: "1 vuelta cronometrada", stageId: "cr_c1", carId: "akira_apex_86", laps: 1, mult: [1.08, 1.22, 1.38], maxImpacts: 99 },
    // LICENCIA B (tras Etapa 2: Club Championship — repite se_ss1; nuevos: au_ss1, cr_c2)
    { id: "lic_b1", license: "B", code: "B-1", name: "Control sobre Nieve", skill: "Deslizamiento progresivo", stageId: "se_ss1", carId: "hoshino_kaze_wrc98", laps: null, mult: [1.06, 1.18, 1.34], maxImpacts: 8 },
    { id: "lic_b2", license: "B", code: "B-2", name: "Velocidad y Rasantes", skill: "Tierra rápida en Australia", stageId: "au_ss1", carId: "hoshino_kaze_wrc98", laps: null, mult: [1.05, 1.16, 1.30], maxImpacts: 8 },
    { id: "lic_b3", license: "B", code: "B-3", name: "Aceleración y Chicanas", skill: "1 vuelta en velocidad", stageId: "cr_c2", carId: "nordwerk_r32_street", laps: 1, mult: [1.05, 1.16, 1.30], maxImpacts: 8 },
    // LICENCIA A (tras Etapa 3: National Championship — repite de_ss1; nuevos: es_ss7, cr_c3)
    { id: "lic_a1", license: "A", code: "A-1", name: "Asfalto Técnico", skill: "Viñedos de Alemania", stageId: "de_ss1", carId: "hoshino_kaze_22s", laps: null, mult: [1.02, 1.12, 1.25], maxImpacts: 5 },
    { id: "lic_a2", license: "A", code: "A-2", name: "Derrape Controlado", skill: "Paso de montaña RWD", stageId: "es_ss7", carId: "akira_a70_kurokaze", laps: null, mult: [1.05, 1.16, 1.30], maxImpacts: 6 },
    { id: "lic_a3", license: "A", code: "A-3", name: "Ritmo GT3", skill: "1 vuelta en circuito", stageId: "cr_c3", carId: "zuffen_992_gt3", laps: 1, mult: [1.02, 1.12, 1.25], maxImpacts: 5 },
    // LICENCIA S (tras Etapa 5: World Rally Championship — repite mc_ss2; nuevos: us_ss3, cr_spa)
    { id: "lic_s1", license: "S", code: "S-1", name: "Hielo Alpino", skill: "Col de Braus", stageId: "mc_ss2", carId: "akira_gr_rally1", laps: null, mult: [1.00, 1.09, 1.20], maxImpacts: 4 },
    { id: "lic_s2", license: "S", code: "S-2", name: "Grupo B en Cañón", skill: "Tierra roja y rocas al límite", stageId: "us_ss3", carId: "valois_t16_evo2", laps: null, mult: [1.00, 1.09, 1.20], maxImpacts: 4 },
    { id: "lic_s3", license: "S", code: "S-3", name: "Examen Final en Spa", skill: "1 vuelta con Hypercar LMH", stageId: "cr_spa", carId: "akira_gr10_lmh", laps: 1, mult: [1.00, 1.09, 1.20], maxImpacts: 4 }
  ];

  // Mapa rápido de requisito legible por tramo bloqueado
  var STAGE_UNLOCK_HINTS = {};
  (function buildStageHints() {
    var i, j, lKey, lr, t;
    for (i = 0; i < STARTER_STAGES.length; i++) STAGE_UNLOCK_HINTS[STARTER_STAGES[i]] = "Disponible al inicio";
    for (i = 1; i < LICENSE_ORDER.length; i++) {
      lKey = LICENSE_ORDER[i];
      lr = LICENSE_REWARDS[lKey];
      for (j = 0; j < lr.stages.length; j++) {
        if (!STAGE_UNLOCK_HINTS[lr.stages[j]]) STAGE_UNLOCK_HINTS[lr.stages[j]] = "Obtener " + LICENSE_LABELS[lKey];
      }
    }
    for (i = 0; i < WORLD_TOUR.length; i++) {
      t = WORLD_TOUR[i];
      for (j = 0; j < t.unlockStages.length; j++) {
        if (!STAGE_UNLOCK_HINTS[t.unlockStages[j]]) STAGE_UNLOCK_HINTS[t.unlockStages[j]] = "Completar " + t.name;
      }
    }
  })();

  // ------------------------------------------------------------------
  // ESTADO EN MEMORIA
  // ------------------------------------------------------------------
  var profile = null;
  var gameMode = "career"; // "career" | "free"
  var activeContext = null; // { type: "tour"|"license"|"event"|"quick"|"circuit"|"championship", ... }
  var loanedCarRestoreId = null;
  var lastRewardReport = null;

  function xpNeededForLevel(lvl) {
    return Math.round(lvl * 600 + Math.max(0, lvl - 1) * 280);
  }

  function recalcLevel(p) {
    var xp = Math.max(0, p.xp || 0);
    var lvl = 1;
    while (lvl < 50 && xp >= xpNeededForLevel(lvl)) {
      xp -= xpNeededForLevel(lvl);
      lvl++;
    }
    p.level = lvl;
    return { level: lvl, currentXP: xp, nextXP: xpNeededForLevel(lvl) };
  }

  function formatSC(n) {
    var v = Math.round(Number(n) || 0);
    return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " SC";
  }

  function licenseIndex(code) {
    var i = LICENSE_ORDER.indexOf(String(code || "ROOKIE").toUpperCase());
    return i < 0 ? 0 : i;
  }

  function hasLicense(reqCode) {
    if (!reqCode || reqCode === "ROOKIE") return true;
    return licenseIndex(getProfile().license) >= licenseIndex(reqCode);
  }

  function hasTourCompleted(tourId) {
    var p = getProfile();
    return !!(p.completedTours && p.completedTours[tourId] && p.completedTours[tourId].completed);
  }

  function validCarIds() {
    var cars = (window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : [];
    var out = {};
    for (var i = 0; i < cars.length; i++) if (cars[i] && cars[i].id) out[cars[i].id] = true;
    return out;
  }

  function createFreshProfile() {
    var regProf = (window.CMR.Registry && window.CMR.Registry.getDriverProfile) ? window.CMR.Registry.getDriverProfile() : null;
    var storProf = (window.CMR.Storage && window.CMR.Storage.getProfile) ? window.CMR.Storage.getProfile() : null;
    var name = (storProf && storProf.driverName) ? storProf.driverName : ((regProf && regProf.nombre) ? String(regProf.nombre).toUpperCase() : "PILOTO SM");
    var nat = (regProf && regProf.nacionalidad) ? regProf.nacionalidad : "Argentina";
    return {
      schemaVersion: SCHEMA_VERSION,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      driverName: name,
      nationality: nat,
      level: 1,
      xp: 0,
      license: "ROOKIE",
      credits: STARTING_CREDITS,
      ownedCars: [STARTER_CAR_ID, "lumiere_c3_rally2_rossi", "bavaria_e36_larvadrift"],
      selectedCarId: STARTER_CAR_ID,
      unlockedStages: STARTER_STAGES.slice(),
      completedTours: {},
      tourProgress: null,
      completedEvents: {},
      licenseResults: {},
      purchaseHistory: [
        { carId: STARTER_CAR_ID, name: "HOSHINO KAZE WRC '98", price: 0, date: new Date().toISOString().slice(0, 10), type: "starter" }
      ],
      claimedRewards: {},
      stats: {
        racesCompleted: 0,
        cleanRaces: 0,
        totalCreditsEarned: STARTING_CREDITS,
        totalCreditsSpent: 0,
        championshipsWon: 0
      }
    };
  }

  function migrateIfNeeded() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          var p = Object.assign(createFreshProfile(), parsed);
          p.schemaVersion = SCHEMA_VERSION;
          p.stats = Object.assign(createFreshProfile().stats, parsed.stats || {});
          p.ownedCars = Array.isArray(parsed.ownedCars) ? parsed.ownedCars.filter(Boolean) : [STARTER_CAR_ID];
          if (p.ownedCars.length === 0) p.ownedCars = [STARTER_CAR_ID];
          p.ownedCars = p.ownedCars.map(function (cid) { return cid === "citroen_c3_rally2_rossi" ? "lumiere_c3_rally2_rossi" : cid; });
          if (p.selectedCarId === "citroen_c3_rally2_rossi") p.selectedCarId = "lumiere_c3_rally2_rossi";
          if (p.ownedCars.indexOf("lumiere_c3_rally2_rossi") < 0) p.ownedCars.push("lumiere_c3_rally2_rossi");
          if (p.ownedCars.indexOf("bavaria_e36_larvadrift") < 0) p.ownedCars.push("bavaria_e36_larvadrift");
          p.unlockedStages = Array.isArray(parsed.unlockedStages) ? parsed.unlockedStages.slice() : STARTER_STAGES.slice();
          for (var si = 0; si < STARTER_STAGES.length; si++) {
            if (p.unlockedStages.indexOf(STARTER_STAGES[si]) < 0) p.unlockedStages.push(STARTER_STAGES[si]);
          }
          p.claimedRewards = parsed.claimedRewards || {};
          p.completedTours = parsed.completedTours || {};
          p.completedEvents = parsed.completedEvents || {};
          p.licenseResults = parsed.licenseResults || {};
          p.purchaseHistory = Array.isArray(parsed.purchaseHistory) ? parsed.purchaseHistory : [];
          recalcLevel(p);
          return sanitizeProfile(p);
        }
      }
    } catch (e) {}

    // Primera ejecución en v6: revisar si existe partida veterana para migrar
    var fresh = createFreshProfile();
    var valid = validCarIds();
    var legacyRecs = {};
    try { legacyRecs = JSON.parse(localStorage.getItem("cmr04_v2_stage_records") || "{}") || {}; } catch (e1) {}
    var legacySave = null;
    try { legacySave = JSON.parse(localStorage.getItem("CMR04_PRO_MODULAR_SAVE_01") || "null"); } catch (e2) {}
    var legacyStats = null;
    try { legacyStats = JSON.parse(localStorage.getItem("cmr04_v2_drive_stats") || "null"); } catch (e3) {}
    var legacyHist = [];
    try { legacyHist = JSON.parse(localStorage.getItem("cmr04_v2_champ_history") || "[]") || []; } catch (e4) {}

    var recKeys = Object.keys(legacyRecs);
    if (recKeys.length > 0 || (legacyHist && legacyHist.length > 0)) {
      for (var r = 0; r < recKeys.length; r++) {
        var rec = legacyRecs[recKeys[r]];
        if (!rec) continue;
        var stId = rec.stageId || recKeys[r].split("@")[0];
        if (stId && fresh.unlockedStages.indexOf(stId) < 0) fresh.unlockedStages.push(stId);
      }
      // Regla v6.0: nunca inventar créditos SC, XP ni autos comprados durante una migración.
      fresh.stats.racesCompleted = (legacyStats && legacyStats.stages) ? legacyStats.stages : recKeys.length;
      fresh.stats.cleanRaces = (legacyStats && legacyStats.cleanStages) ? legacyStats.cleanStages : 0;
      if (legacySave && Array.isArray(legacySave.autosDesbloqueados)) {
        for (var a = 0; a < legacySave.autosDesbloqueados.length; a++) {
          var cid = legacySave.autosDesbloqueados[a];
          if (valid[cid] && fresh.ownedCars.indexOf(cid) < 0) {
            fresh.ownedCars.push(cid);
          }
        }
      }
      if (legacySave && legacySave.piloto) fresh.driverName = String(legacySave.piloto).toUpperCase().slice(0, 16);
      if (legacySave && legacySave.nacionalidad) fresh.nationality = String(legacySave.nacionalidad);
      if (legacyHist && legacyHist.length) {
        for (var h = 0; h < legacyHist.length; h++) {
          if (legacyHist[h] && legacyHist[h].position === 1) fresh.stats.championshipsWon++;
        }
      }
      recalcLevel(fresh);
    }

    var sanitized = sanitizeProfile(fresh);
    saveProfile(sanitized);
    return sanitized;
  }

  function sanitizeProfile(p) {
    var valid = validCarIds();
    var hasCatalog = Object.keys(valid).length > 0;
    if (hasCatalog) {
      p.ownedCars = p.ownedCars.filter(function (id) { return !!valid[id]; });
      if (p.ownedCars.length === 0) {
        p.ownedCars = [valid[STARTER_CAR_ID] ? STARTER_CAR_ID : Object.keys(valid)[0]];
      }
      if (!valid[p.selectedCarId] || (gameMode === "career" && p.ownedCars.indexOf(p.selectedCarId) < 0)) {
        p.selectedCarId = p.ownedCars[0];
      }
    }
    return p;
  }

  function getProfile() {
    if (!profile) profile = migrateIfNeeded();
    return profile;
  }

  function saveProfile(p) {
    var target = p || profile;
    if (!target) return false;
    target.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(target));
      if (window.CMR.Events && window.CMR.Events.emit) {
        window.CMR.Events.emit("career:updated", target);
      }
      return true;
    } catch (e) {
      if (window.CMR.Events && window.CMR.Events.emit) {
        window.CMR.Events.emit("save:error", { error: (e && e.message) ? e.message : "Error de almacenamiento." });
      }
      return false;
    }
  }

  function syncSelectedCarWithEngine() {
    if (loanedCarRestoreId) return; // no pisar auto prestado de licencia/evento
    if (!window.CMR.CarSpecs) return;
    var p = getProfile();
    var cur = window.CMR.CarSpecs.getSelectedId();
    var target = cur;

    if (gameMode === "career") {
      if (p.ownedCars.indexOf(cur) < 0) {
        target = (p.selectedCarId && p.ownedCars.indexOf(p.selectedCarId) >= 0)
          ? p.selectedCarId
          : (p.ownedCars[0] || STARTER_CAR_ID);
      } else if (p.selectedCarId !== cur) {
        p.selectedCarId = cur;
        saveProfile(p);
      }
    }

    if (target && cur !== target) {
      window.CMR.CarSpecs.setSelectedId(target);
    }

    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var engineMismatch = !!(target && ctx && ctx.physics && (!ctx.physics.spec || ctx.physics.spec.id !== target));
    if (engineMismatch && window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
      window.CMR.GarageSetup.selectCar(target, true, true);
    } else if (window.CMR.StudioShowroom && window.CMR.StudioShowroom.syncCar) {
      window.CMR.StudioShowroom.syncCar(false);
    }
  }

  // ------------------------------------------------------------------
  // MODO CARRERA VS MODO LIBRE
  // ------------------------------------------------------------------
  function getGameMode() { return gameMode; }
  function isCareerMode() { return gameMode === "career"; }
  function setGameMode(m) {
    var next = (m === "free") ? "free" : "career";
    if (next === gameMode) return gameMode;
    gameMode = next;
    activeContext = null;
    restoreLoanedCarIfNeeded();
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.clearPreview) {
      window.CMR.GarageSetup.clearPreview();
    }
    syncSelectedCarWithEngine();
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("career:modeChanged", { mode: gameMode });
    }
    return gameMode;
  }

  // ------------------------------------------------------------------
  // CONSULTAS DE VEHÍCULOS Y CONCESIONARIO
  // ------------------------------------------------------------------
  function getCarMeta(carId) {
    var entry = CAR_CATALOG[carId];
    if (entry) return Object.assign({ id: carId }, entry);
    var spec = (window.CMR.CarSpecs && window.CMR.CarSpecs.getById) ? window.CMR.CarSpecs.getById(carId) : null;
    var hp = (spec && spec.powerHp) ? spec.powerHp : 300;
    return { id: carId, price: Math.round(hp * 120 / 500) * 500, req: null, label: "Disponible" };
  }

  function meetsRequirement(req) {
    if (!req) return { ok: true, reason: "" };
    var reasons = [];
    if (req.license && !hasLicense(req.license)) {
      reasons.push("Requiere " + (LICENSE_LABELS[req.license] || req.license));
    }
    if (req.tour && !hasTourCompleted(req.tour)) {
      var tObj = getTourById(req.tour);
      reasons.push("Completar " + (tObj ? tObj.name : req.tour));
    }
    if (req.level && getProfile().level < req.level) {
      reasons.push("Nivel " + req.level + " requerido");
    }
    return { ok: reasons.length === 0, reason: reasons.join(" + ") };
  }

  function ownsCar(carId) {
    if (!carId) return false;
    return getProfile().ownedCars.indexOf(carId) >= 0;
  }

  // Estado: "OWNED" | "AVAILABLE" | "LOCKED"
  function getCarStatus(carId) {
    if (ownsCar(carId)) return { status: "OWNED", meta: getCarMeta(carId), reason: "" };
    var meta = getCarMeta(carId);
    if (meta.prizeOnly) {
      return { status: "LOCKED", meta: meta, reason: meta.label || "Premio exclusivo de campeonato" };
    }
    var check = meetsRequirement(meta.req);
    if (!check.ok) return { status: "LOCKED", meta: meta, reason: check.reason || meta.label };
    return { status: "AVAILABLE", meta: meta, reason: "" };
  }

  function canUseCar(carId) {
    if (!carId) return false;
    if (!isCareerMode()) return true;
    if (activeContext && activeContext.type === "license" && activeContext.carId === carId) return true;
    if (activeContext && activeContext.type === "event" && activeContext.loanCarId === carId) return true;
    return ownsCar(carId);
  }

  function buyCar(carId) {
    var p = getProfile();
    var valid = validCarIds();
    if (!valid[carId]) return { ok: false, error: "Vehículo no encontrado." };
    if (ownsCar(carId)) return { ok: false, error: "Ya sos dueño de este vehículo." };
    var st = getCarStatus(carId);
    if (st.status === "LOCKED") return { ok: false, error: st.reason || "Vehículo bloqueado." };
    var price = st.meta.price || 0;
    if (p.credits < price) return { ok: false, error: "Créditos insuficientes. Te faltan " + formatSC(price - p.credits) + "." };

    p.credits -= price;
    p.stats.totalCreditsSpent = (p.stats.totalCreditsSpent || 0) + price;
    p.ownedCars.push(carId);
    var spec = window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(carId) : { name: carId };
    p.purchaseHistory.unshift({
      carId: carId,
      name: spec ? spec.name : carId,
      price: price,
      date: new Date().toISOString().slice(0, 10),
      type: "buy"
    });
    saveProfile(p);
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("career:carPurchased", { carId: carId, spec: spec, price: price, credits: p.credits });
    }
    return { ok: true, carId: carId, spec: spec, price: price, credits: p.credits };
  }

  function grantPrizeCar(carId, sourceLabel) {
    var p = getProfile();
    if (!carId || ownsCar(carId)) return false;
    var valid = validCarIds();
    if (!valid[carId]) return false;
    var spec = window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(carId) : { name: carId };
    p.ownedCars.push(carId);
    p.purchaseHistory.unshift({
      carId: carId,
      name: (spec ? spec.name : carId) + (sourceLabel ? " (" + sourceLabel + ")" : ""),
      price: 0,
      date: new Date().toISOString().slice(0, 10),
      type: "prize"
    });
    return true;
  }

  function checkCarEligibleForTour(tour, carId) {
    if (!tour) return { ok: true, reason: "" };
    if (!ownsCar(carId)) return { ok: false, reason: "Debés comprar este vehículo primero." };
    var spec = window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(carId) : null;
    if (!spec) return { ok: false, reason: "Vehículo inválido." };
    var cat = (window.CMR.GarageStats && window.CMR.GarageStats.classOf) ? window.CMR.GarageStats.classOf(spec) : (spec.category || "rally");
    if (tour.categories && tour.categories.indexOf(cat) < 0) {
      return { ok: false, reason: "Categoría no admitida. Permitidas: " + tour.categories.map(function (c) { return c.toUpperCase(); }).join(", ") + "." };
    }
    var hp = (window.CMR.GarageStats && window.CMR.GarageStats.powerHp) ? window.CMR.GarageStats.powerHp(spec) : (spec.powerHp || 300);
    if (tour.maxHp && hp > tour.maxHp) {
      return { ok: false, reason: "Supera el límite de " + tour.maxHp + " HP (tu auto tiene " + hp + " HP)." };
    }
    return { ok: true, reason: "" };
  }

  // ------------------------------------------------------------------
  // CONSULTAS DE PISTAS Y CIRCUITOS
  // ------------------------------------------------------------------
  function isStageUnlocked(stageId) {
    if (!stageId || stageId === "proving_ground") return true;
    if (!isCareerMode()) return true;
    if (activeContext && activeContext.stageId === stageId) return true;
    var p = getProfile();
    return p.unlockedStages.indexOf(stageId) >= 0;
  }

  function getStageUnlockReason(stageId) {
    if (isStageUnlocked(stageId)) return "";
    return STAGE_UNLOCK_HINTS[stageId] || "Progresá en el World Tour o Licencias";
  }

  function unlockStages(ids, newlyUnlockedOut) {
    if (!Array.isArray(ids)) return;
    var p = getProfile();
    for (var i = 0; i < ids.length; i++) {
      var sid = ids[i];
      if (!sid || p.unlockedStages.indexOf(sid) >= 0) continue;
      p.unlockedStages.push(sid);
      if (newlyUnlockedOut) {
        var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(sid) : null;
        newlyUnlockedOut.push({ type: "stage", id: sid, name: st ? (st.code + " · " + st.name) : sid });
      }
    }
  }

  // ------------------------------------------------------------------
  // PRÉSTAMO TEMPORAL DE AUTO (PARA LICENCIAS Y EVENTOS CON AUTO FIJO)
  // ------------------------------------------------------------------
  function loanCarTemporarily(carId) {
    if (!carId || !window.CMR.CarSpecs) return;
    if (!loanedCarRestoreId) loanedCarRestoreId = window.CMR.CarSpecs.getSelectedId();
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
      window.CMR.GarageSetup.selectCar(carId, true);
    } else {
      window.CMR.CarSpecs.setSelectedId(carId);
    }
  }

  function restoreLoanedCarIfNeeded() {
    if (!loanedCarRestoreId) return;
    var backId = loanedCarRestoreId;
    loanedCarRestoreId = null;
    if (isCareerMode() && !ownsCar(backId)) {
      backId = getProfile().ownedCars[0] || STARTER_CAR_ID;
    }
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
      window.CMR.GarageSetup.selectCar(backId, true);
    } else if (window.CMR.CarSpecs) {
      window.CMR.CarSpecs.setSelectedId(backId);
    }
  }

  // ------------------------------------------------------------------
  // WORLD TOUR & LICENCIAS
  // ------------------------------------------------------------------
  function getTourById(id) {
    for (var i = 0; i < WORLD_TOUR.length; i++) if (WORLD_TOUR[i].id === id) return WORLD_TOUR[i];
    return null;
  }

  function getLicenseTestById(id) {
    for (var i = 0; i < LICENSE_TESTS.length; i++) if (LICENSE_TESTS[i].id === id) return LICENSE_TESTS[i];
    return null;
  }

  function getLicenseTargets(test) {
    var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(test.stageId) : null;
    var baseGold = (st && st.targetTimes && st.targetTimes.gold) ? st.targetTimes.gold : 150;
    if (st && (st.isCircuit || st.closed) && test.laps) {
      baseGold = baseGold * (test.laps / Math.max(1, st.laps || 3));
    }
    return {
      gold: +(baseGold * test.mult[0]).toFixed(2),
      silver: +(baseGold * test.mult[1]).toFixed(2),
      bronze: +(baseGold * test.mult[2]).toFixed(2)
    };
  }

  function isLicenseCategoryUnlocked(licCode) {
    if (licCode === "C") return true;
    var idx = licenseIndex(licCode);
    var prev = LICENSE_ORDER[idx - 1];
    return hasLicense(prev);
  }

  function getLicenseCategoryProgress(licCode) {
    var p = getProfile();
    var tests = LICENSE_TESTS.filter(function (t) { return t.license === licCode; });
    var passed = 0, golds = 0;
    for (var i = 0; i < tests.length; i++) {
      var r = p.licenseResults[tests[i].id];
      if (r && MEDAL_RANK[r.medal] >= MEDAL_RANK.bronze) passed++;
      if (r && r.medal === "gold") golds++;
    }
    return { passed: passed, total: tests.length, golds: golds, unlocked: isLicenseCategoryUnlocked(licCode), earned: hasLicense(licCode) };
  }

  function startTour(tourId, startIndex) {
    if (!isCareerMode()) return { ok: false, error: "Activá el Modo Carrera para competir en el World Tour." };
    var tour = getTourById(tourId);
    if (!tour) return { ok: false, error: "Campeonato no encontrado." };
    var reqC = meetsRequirement(tour.req);
    if (!reqC.ok) return { ok: false, error: reqC.reason };
    var carId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : getProfile().selectedCarId;
    var elig = checkCarEligibleForTour(tour, carId);
    if (!elig.ok) return { ok: false, error: elig.reason };

    var p = getProfile();
    var idx = (typeof startIndex === "number" && startIndex >= 0 && startIndex < tour.events.length) ? startIndex : 0;
    if (!p.tourProgress || p.tourProgress.tourId !== tour.id) {
      p.tourProgress = { tourId: tour.id, carId: carId, eventIndex: 0, points: 0, results: [] };
      idx = 0;
    } else {
      p.tourProgress.carId = carId;
      idx = Math.min(p.tourProgress.eventIndex || 0, tour.events.length - 1);
    }
    saveProfile(p);
    return launchTourEvent(tour, idx);
  }

  function launchTourEvent(tour, idx) {
    var stageId = tour.events[idx];
    var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(stageId) : null;
    if (!st) return { ok: false, error: "Tramo no disponible." };
    if (window.CMR.Championship && window.CMR.Championship.abandon) window.CMR.Championship.abandon();
    activeContext = { type: "tour", tourId: tour.id, eventIndex: idx, stageId: stageId, laps: tour.laps || null };
    if (window.CMR.Menus && window.CMR.Menus.launchStageWithLoader) {
      var label = "TOUR " + tour.stageNum + " · FECHA " + (idx + 1) + "/" + tour.events.length + " — " + st.name;
      window.CMR.Menus.launchStageWithLoader(label, function () {
        if (window.CMR.Menus.closeMain) window.CMR.Menus.closeMain(true);
        syncSelectedCarWithEngine();
        if (window.CMR.GhostSystem) window.CMR.GhostSystem.setEnabled(!(st.isCircuit || st.closed));
        if (window.CMR.StageManager) {
          window.CMR.StageManager.loadStage(stageId, st.defaultWeather || "day", true, tour.laps ? { lapsOverride: tour.laps } : undefined);
        }
        if (window.CMR.DamageSystem) {
          window.CMR.DamageSystem.setEnabled(true);
          window.CMR.DamageSystem.repairAll(true);
        }
      });
    }
    return { ok: true };
  }

  function abandonTour() {
    var p = getProfile();
    p.tourProgress = null;
    saveProfile(p);
  }

  function startLicenseTest(testId) {
    var test = getLicenseTestById(testId);
    if (!test) return { ok: false, error: "Prueba no encontrada." };
    if (!isLicenseCategoryUnlocked(test.license)) return { ok: false, error: "Debés completar la licencia anterior." };
    var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(test.stageId) : null;
    if (!st) return { ok: false, error: "Escenario no disponible." };
    if (window.CMR.Championship && window.CMR.Championship.abandon) window.CMR.Championship.abandon();
    activeContext = { type: "license", testId: test.id, license: test.license, stageId: test.stageId, carId: test.carId, laps: test.laps || null };
    if (window.CMR.Menus && window.CMR.Menus.launchStageWithLoader) {
      var label = "LICENCIA " + test.code + " — " + test.name;
      window.CMR.Menus.launchStageWithLoader(label, function () {
        if (window.CMR.Menus.closeMain) window.CMR.Menus.closeMain(true);
        loanCarTemporarily(test.carId);
        if (window.CMR.GhostSystem) window.CMR.GhostSystem.setEnabled(!(st.isCircuit || st.closed));
        if (window.CMR.StageManager) {
          window.CMR.StageManager.loadStage(test.stageId, st.defaultWeather || "day", true, test.laps ? { lapsOverride: test.laps } : undefined);
        }
        if (window.CMR.DamageSystem) {
          window.CMR.DamageSystem.setEnabled(true);
          window.CMR.DamageSystem.repairAll(true);
        }
      });
    }
    return { ok: true };
  }

  function setContext(ctx) { activeContext = ctx || null; }
  function getContext() { return activeContext; }
  function clearContext() { activeContext = null; restoreLoanedCarIfNeeded(); }

  // ------------------------------------------------------------------
  // SISTEMA ANTI-DUPLICACIÓN Y CÁLCULO DE RECOMPENSAS
  // ------------------------------------------------------------------
  function claimDelta(key, newValue, newRank) {
    var p = getProfile();
    var prev = p.claimedRewards[key] || { amount: 0, rank: 0 };
    var val = Math.max(0, Math.round(newValue || 0));
    var rank = typeof newRank === "number" ? newRank : 1;
    var delta = Math.max(0, val - (prev.amount || 0));
    if (delta > 0 || rank > (prev.rank || 0)) {
      p.claimedRewards[key] = {
        amount: Math.max(prev.amount || 0, val),
        rank: Math.max(prev.rank || 0, rank),
        claimedAt: new Date().toISOString().slice(0, 10)
      };
    }
    return delta;
  }

  function snapshotUnlockedCars(p) {
    var map = {};
    for (var id in CAR_CATALOG) {
      if (!Object.prototype.hasOwnProperty.call(CAR_CATALOG, id)) continue;
      map[id] = getCarStatus(id).status;
    }
    return map;
  }

  function collectNewlyAvailableCars(beforeMap, unlocksOut) {
    for (var id in CAR_CATALOG) {
      if (!Object.prototype.hasOwnProperty.call(CAR_CATALOG, id)) continue;
      var after = getCarStatus(id).status;
      if (beforeMap[id] === "LOCKED" && after === "AVAILABLE") {
        var sp = window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(id) : null;
        unlocksOut.push({ type: "car_available", id: id, name: sp ? sp.name : id, price: CAR_CATALOG[id].price });
      }
    }
  }

  function onStageFinish(data) {
    lastRewardReport = null;
    if (!data || !data.stageId) return;
    if (!isCareerMode()) {
      lastRewardReport = { freeMode: true, totalSC: 0, totalXP: 0, lines: [], unlocks: [] };
      return;
    }

    var p = getProfile();
    var st = data.stageDef || ((window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(data.stageId) : null);
    var isCirc = !!(st && (st.isCircuit || st.closed));
    var timeSec = data.time || 0;
    var diffId = (window.CMR.Storage && window.CMR.Storage.getDifficulty) ? window.CMR.Storage.getDifficulty() : "medium";
    var dMul = DIFF_MULT[diffId] || 1.0;
    var km = (st && st.approxLengthKm) ? st.approxLengthKm : (isCirc ? 6.0 : 5.0);
    var laps = (isCirc && data.lapTimes && data.lapTimes.length) ? data.lapTimes.length : 1;
    var lenScale = Math.max(0.75, Math.min(2.0, (km * (isCirc ? laps / 3 : 1)) / 5.0));

    var prevRec = (window.CMR.Storage && window.CMR.Storage.getRecord) ? window.CMR.Storage.getRecord(data.stageId) : null;
    var prevBestTime = (prevRec && typeof prevRec.time === "number") ? prevRec.time : null;
    var isNewRecord = (prevBestTime === null || timeSec < prevBestTime);

    var dsRun = (window.CMR.DriveStats && window.CMR.DriveStats.getLastRun) ? window.CMR.DriveStats.getLastRun() : null;
    var impacts = (dsRun && dsRun.summary) ? (dsRun.summary.impacts || 0) : 0;
    var isClean = impacts === 0;

    var pos = null;
    if (isCirc && window.CMR.CircuitAI && window.CMR.CircuitAI.getPlayerPosition) {
      pos = window.CMR.CircuitAI.getPlayerPosition();
    }

    var beforeCars = snapshotUnlockedCars(p);
    var beforeLevel = p.level;
    var lines = [];
    var unlocks = [];
    var totalSC = 0;
    var totalXP = 0;
    var medal = "finished";

    function addLine(label, sc, xp) {
      sc = Math.round(sc || 0);
      xp = Math.round(xp || 0);
      if (sc <= 0 && xp <= 0) return;
      totalSC += sc;
      totalXP += xp;
      lines.push({ label: label, sc: sc, xp: xp });
    }

    // ---- CASO A: PRUEBA DE LICENCIA ----
    if (activeContext && activeContext.type === "license") {
      var test = getLicenseTestById(activeContext.testId);
      if (test && test.stageId === data.stageId) {
        var ltg = getLicenseTargets(test);
        if (timeSec <= ltg.gold) medal = "gold";
        else if (timeSec <= ltg.silver) medal = "silver";
        else if (timeSec <= ltg.bronze) medal = "bronze";
        else medal = "finished";

        var prevLR = p.licenseResults[test.id] || { bestTime: null, medal: "none", attempts: 0 };
        prevLR.attempts = (prevLR.attempts || 0) + 1;
        if (prevLR.bestTime === null || timeSec < prevLR.bestTime) prevLR.bestTime = +timeSec.toFixed(2);
        if (MEDAL_RANK[medal] > MEDAL_RANK[prevLR.medal]) prevLR.medal = medal;
        p.licenseResults[test.id] = prevLR;

        var licTierIdx = licenseIndex(test.license); // 1..4
        var licPayTable = {
          none: 0, finished: 0,
          bronze: 1500 * licTierIdx,
          silver: 3000 * licTierIdx,
          gold: 5200 * licTierIdx
        };
        var deltaLic = claimDelta("lic_test:" + test.id, licPayTable[medal] || 0, MEDAL_RANK[medal]);
        if (deltaLic > 0) addLine("Prueba " + test.code + " · " + MEDAL_LABEL[medal], deltaLic, 120 * licTierIdx);
        else if (MEDAL_RANK[medal] >= MEDAL_RANK.bronze) lines.push({ label: "Prueba " + test.code + " (" + MEDAL_LABEL[medal] + " ya reclamada)", sc: 0, xp: 0 });
        else lines.push({ label: "No alcanzaste Bronce (" + ltg.bronze.toFixed(2) + "s)", sc: 0, xp: 0 });

        // Comprobar si completó toda la licencia
        var lProg = getLicenseCategoryProgress(test.license);
        if (lProg.passed >= lProg.total && !hasLicense(test.license)) {
          p.license = test.license;
          var lr = LICENSE_REWARDS[test.license];
          var dLic = claimDelta("license_earned:" + test.license, lr.sc, 4);
          addLine("¡" + LICENSE_LABELS[test.license] + " OBTENIDA!", dLic, lr.xp);
          unlocks.push({ type: "license", id: test.license, name: LICENSE_LABELS[test.license] });
          unlockStages(lr.stages, unlocks);
        }
      }
      var finishedCtxLic = activeContext;
      activeContext = null;
      p.stats.racesCompleted++;
      if (isClean) p.stats.cleanRaces++;
      p.credits += totalSC;
      p.stats.totalCreditsEarned += totalSC;
      p.xp += totalXP;
      recalcLevel(p);
      collectNewlyAvailableCars(beforeCars, unlocks);
      saveProfile(p);
      lastRewardReport = {
        freeMode: false, context: finishedCtxLic, medal: medal, totalSC: totalSC, totalXP: totalXP,
        levelUp: p.level > beforeLevel, newLevel: p.level, lines: lines, unlocks: unlocks,
        isClean: isClean, isNewRecord: isNewRecord, prevBest: prevBestTime, position: pos, time: timeSec
      };
      return;
    }

    // ---- CASO B: CARRERA ESTÁNDAR / TOUR / EVENTO / CAMPEONATO ----
    var finishedCtxB = activeContext;
    if (window.CMR.Storage && window.CMR.Storage.computeMedal) {
      medal = window.CMR.Storage.computeMedal(data.stageId, timeSec);
    }
    var baseTable = { none: 0, finished: 1200, bronze: 2600, silver: 4600, gold: 7600 };
    var rawMedalSC = (baseTable[medal] || 1000) * lenScale * dMul;
    var stageRewardKey = "stage:" + data.stageId + (isCirc ? ("@" + laps + "v") : "");
    var deltaStage = claimDelta(stageRewardKey, rawMedalSC, MEDAL_RANK[medal]);
    if (deltaStage > 0) {
      addLine("Resultado · " + MEDAL_LABEL[medal], deltaStage, 90 + MEDAL_RANK[medal] * 55);
    } else {
      lines.push({ label: "Medalla " + MEDAL_LABEL[medal] + " (ya cobrada)", sc: 0, xp: 0 });
    }

    if (isClean) {
      var dClean = claimDelta("clean:" + data.stageId, 1100 * dMul, 1);
      if (dClean > 0) addLine("Carrera limpia (0 golpes)", dClean, 80);
    }

    if (isNewRecord && prevBestTime !== null) {
      var recCount = (p.claimedRewards["rec_hits:" + data.stageId] && p.claimedRewards["rec_hits:" + data.stageId].rank) || 0;
      if (recCount < 3) {
        var dRec = claimDelta("rec_hits:" + data.stageId, (recCount + 1) * 600, recCount + 1);
        if (dRec > 0) addLine("Nuevo récord personal", dRec, 60);
      }
    }

    if (isCirc && pos !== null && pos >= 1 && pos <= 5) {
      var posTable = { 1: 6000, 2: 4000, 3: 2500, 4: 1400, 5: 900 };
      var dPos = claimDelta("pos:" + data.stageId, (posTable[pos] || 0) * dMul, 10 - pos);
      if (dPos > 0) addLine("Posición final P" + pos, dPos, (6 - pos) * 50);
    }

    // Evento especial
    if (activeContext && activeContext.type === "event") {
      var evId = activeContext.eventId;
      var evRes = (window.CMR.SpecialEvents && window.CMR.SpecialEvents.getLastResult) ? window.CMR.SpecialEvents.getLastResult() : null;
      var beat = !!(evRes && evRes.beatTarget);
      if (beat) {
        var dEv = claimDelta("event:" + evId, 7500, 4);
        if (dEv > 0) addLine("Evento especial superado", dEv, 350);
        p.completedEvents[evId] = { bestTime: +timeSec.toFixed(2), beatTarget: true, date: new Date().toISOString().slice(0, 10) };
      }
      activeContext = null;
    }

    // World Tour
    var nextTourEvent = null;
    if (activeContext && activeContext.type === "tour") {
      var tour = getTourById(activeContext.tourId);
      if (tour && p.tourProgress && p.tourProgress.tourId === tour.id) {
        var ptsMap = { gold: 10, silver: 7, bronze: 5, finished: 3, none: 1 };
        var earnedPts = isCirc && pos ? Math.max(1, 12 - pos) : (ptsMap[medal] || 3);
        if (!Array.isArray(p.tourProgress.results)) p.tourProgress.results = [];
        p.tourProgress.points = (p.tourProgress.points || 0) + earnedPts;
        p.tourProgress.results[activeContext.eventIndex] = { stageId: data.stageId, time: +timeSec.toFixed(2), medal: medal, points: earnedPts };
        var nextIdx = activeContext.eventIndex + 1;
        if (nextIdx < tour.events.length) {
          p.tourProgress.eventIndex = nextIdx;
          nextTourEvent = { tourId: tour.id, tourName: tour.name, eventIndex: nextIdx, total: tour.events.length };
        } else {
          // Tour completado!
          var prevT = p.completedTours[tour.id] || {};
          p.completedTours[tour.id] = {
            completed: true,
            bestPoints: Math.max(prevT.bestPoints || 0, p.tourProgress.points),
            date: new Date().toISOString().slice(0, 10)
          };
          p.tourProgress = null;
          p.stats.championshipsWon++;
          var dTour = claimDelta("tour:" + tour.id, tour.rewardSC, 4);
          if (dTour > 0) addLine("¡" + tour.name + " COMPLETADO!", dTour, tour.rewardXP);
          unlocks.push({ type: "tour", id: tour.id, name: tour.name + " completado" });
          unlockStages(tour.unlockStages, unlocks);
          if (tour.prizeCar && grantPrizeCar(tour.prizeCar, tour.name)) {
            var psp = window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(tour.prizeCar) : null;
            unlocks.push({ type: "car_prize", id: tour.prizeCar, name: psp ? psp.name : tour.prizeCar });
          }
        }
      }
      activeContext = null;
    }

    p.stats.racesCompleted++;
    if (isClean) p.stats.cleanRaces++;
    p.credits += totalSC;
    p.stats.totalCreditsEarned += totalSC;
    p.xp += totalXP;
    recalcLevel(p);
    collectNewlyAvailableCars(beforeCars, unlocks);
    saveProfile(p);

    lastRewardReport = {
      freeMode: false, context: finishedCtxB, medal: medal, totalSC: totalSC, totalXP: totalXP,
      levelUp: p.level > beforeLevel, newLevel: p.level, lines: lines, unlocks: unlocks,
      isClean: isClean, isNewRecord: isNewRecord, prevBest: prevBestTime, position: pos,
      time: timeSec, nextTourEvent: nextTourEvent
    };
  }

  function onChampionshipFinished(ev) {
    if (!isCareerMode() || !ev) return;
    var p = getProfile();
    var serId = ev.seriesId || "rally_world";
    var pos = ev.position || 10;
    var pay = pos === 1 ? 25000 : (pos === 2 ? 15000 : (pos === 3 ? 9000 : 3000));
    var dCh = claimDelta("champ:" + serId, pay, Math.max(1, 10 - pos));
    if (dCh > 0) {
      p.credits += dCh;
      p.stats.totalCreditsEarned += dCh;
      p.xp += pos === 1 ? 1200 : 450;
      if (pos === 1) p.stats.championshipsWon++;
      recalcLevel(p);
      saveProfile(p);
      var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      if (ctx && ctx.showToast) ctx.showToast("PREMIO CAMPEONATO: +" + formatSC(dCh));
    }
  }

  function renderFinishRewardsHtml() {
    var r = lastRewardReport;
    if (!r) return "";
    if (r.freeMode) {
      return '<div class="cr6-fin-box free"><strong>MODO LIBRE (PRÁCTICA)</strong><span>Esta pasada no suma créditos SC ni modifica tu progreso del Modo Carrera.</span></div>';
    }
    var diffTxt = "";
    if (r.prevBest !== null && typeof r.time === "number") {
      var d = r.time - r.prevBest;
      diffTxt = '<span class="cr6-fin-diff ' + (d <= 0 ? 'fast' : 'slow') + '">' + (d <= 0 ? '-' : '+') + Math.abs(d).toFixed(2) + 's vs récord</span>';
    }
    var rows = "";
    for (var i = 0; i < r.lines.length; i++) {
      var ln = r.lines[i];
      rows += '<div class="cr6-fin-line"><span>' + ln.label + '</span><b>' + (ln.sc > 0 ? '+' + formatSC(ln.sc) : '—') + (ln.xp > 0 ? ' <em>+' + ln.xp + ' XP</em>' : '') + '</b></div>';
    }
    var unlHtml = "";
    if (r.unlocks && r.unlocks.length) {
      unlHtml = '<div class="cr6-fin-unlocks">';
      for (var u = 0; u < r.unlocks.length; u++) {
        var it = r.unlocks[u];
        var tag = it.type === "car_prize" ? "AUTO DE PREMIO" : (it.type === "car_available" ? "NUEVO EN CONCESIONARIO" : (it.type === "license" ? "LICENCIA OBTENIDA" : (it.type === "stage" ? "PISTA DESBLOQUEADA" : "LOGRO")));
        unlHtml += '<div class="cr6-fin-unl ' + it.type + '"><small>' + tag + '</small><strong>' + it.name + '</strong></div>';
      }
      unlHtml += '</div>';
    }
    var lvlHtml = r.levelUp ? '<div class="cr6-fin-lvlup">¡SUBISTE AL NIVEL ' + r.newLevel + '!</div>' : '';
    var posHtml = (r.position !== null && r.position !== undefined) ? '<span class="cr6-fin-pill">POS P' + r.position + '</span>' : '';
    var cleanHtml = r.isClean ? '<span class="cr6-fin-pill ok">CARRERA LIMPIA</span>' : '';
    return [
      '<div class="cr6-fin-box">',
      '  <div class="cr6-fin-head">',
      '    <div><strong>RECOMPENSAS DE CARRERA</strong> ' + posHtml + ' ' + cleanHtml + ' ' + diffTxt + '</div>',
      '    <div class="cr6-fin-totals"><span class="sc">+' + formatSC(r.totalSC) + '</span><span class="xp">+' + r.totalXP + ' XP</span></div>',
      '  </div>',
      lvlHtml,
      '  <div class="cr6-fin-lines">' + rows + '</div>',
      unlHtml,
      '</div>'
    ].join("\n");
  }

  function countMedals() {
    var p = getProfile();
    var out = { gold: 0, silver: 0, bronze: 0, total: 0 };
    var recs = (window.CMR.Storage && window.CMR.Storage.getAllRecords) ? window.CMR.Storage.getAllRecords() : {};
    for (var k in recs) {
      if (!Object.prototype.hasOwnProperty.call(recs, k)) continue;
      var m = recs[k] && recs[k].medal;
      if (m === "gold" || m === "silver" || m === "bronze") { out[m]++; out.total++; }
    }
    for (var lk in p.licenseResults) {
      if (!Object.prototype.hasOwnProperty.call(p.licenseResults, lk)) continue;
      var lm = p.licenseResults[lk] && p.licenseResults[lk].medal;
      if (lm === "gold" || lm === "silver" || lm === "bronze") { out[lm]++; out.total++; }
    }
    return out;
  }

  function updateDriverInfo(name, nationality) {
    var p = getProfile();
    if (name !== undefined) {
      var clean = String(name || "").trim().toUpperCase().slice(0, 16) || "PILOTO SM";
      p.driverName = clean;
      if (window.CMR.Storage && window.CMR.Storage.setDriverName) window.CMR.Storage.setDriverName(clean);
    }
    if (nationality !== undefined) {
      p.nationality = String(nationality || "").trim().slice(0, 24) || "Argentina";
    }
    saveProfile(p);
    return p;
  }

  function exportSnapshot() {
    return JSON.parse(JSON.stringify(getProfile()));
  }

  function importSnapshot(snap) {
    if (!snap || typeof snap !== "object") return false;
    var base = createFreshProfile();
    var merged = Object.assign(base, snap);
    merged.schemaVersion = SCHEMA_VERSION;
    merged.credits = (typeof snap.credits === "number" && isFinite(snap.credits) && snap.credits >= 0) ? Math.round(snap.credits) : STARTING_CREDITS;
    merged.xp = (typeof snap.xp === "number" && isFinite(snap.xp) && snap.xp >= 0) ? Math.round(snap.xp) : 0;
    merged.stats = Object.assign(base.stats, snap.stats || {});
    recalcLevel(merged);
    profile = sanitizeProfile(merged);
    saveProfile(profile);
    if (window.CMR.Storage && window.CMR.Storage.setDriverName && profile.driverName) {
      window.CMR.Storage.setDriverName(profile.driverName);
    }
    syncSelectedCarWithEngine();
    return true;
  }
  function _unusedImportSnapshot(snap) {
    if (!snap || typeof snap !== "object") return false;
    var base = createFreshProfile();
    var merged = Object.assign(base, snap);
    merged.schemaVersion = SCHEMA_VERSION;
    merged.stats = Object.assign(base.stats, snap.stats || {});
    recalcLevel(merged);
    profile = sanitizeProfile(merged);
    saveProfile(profile);
    if (window.CMR.Storage && window.CMR.Storage.setDriverName && profile.driverName) {
      window.CMR.Storage.setDriverName(profile.driverName);
    }
    syncSelectedCarWithEngine();
    return true;
  }

  function resetCareer() {
    restoreLoanedCarIfNeeded();
    activeContext = null;
    lastRewardReport = null;
    profile = createFreshProfile();
    saveProfile(profile);
    if (window.CMR.Storage && window.CMR.Storage.resetAll) window.CMR.Storage.resetAll();
    if (window.CMR.CarSpecs) window.CMR.CarSpecs.setSelectedId(STARTER_CAR_ID);
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) window.CMR.GarageSetup.selectCar(STARTER_CAR_ID, true);
    return profile;
  }

  // API Pública
  var api = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    STARTER_CAR_ID: STARTER_CAR_ID,
    LICENSE_ORDER: LICENSE_ORDER,
    LICENSE_LABELS: LICENSE_LABELS,
    LICENSE_TESTS: LICENSE_TESTS,
    WORLD_TOUR: WORLD_TOUR,
    CAR_CATALOG: CAR_CATALOG,
    getProfile: getProfile,
    saveProfile: saveProfile,
    getLevelInfo: function () { return recalcLevel(getProfile()); },
    formatSC: formatSC,
    getGameMode: getGameMode,
    isCareerMode: isCareerMode,
    setGameMode: setGameMode,
    getCarMeta: getCarMeta,
    getCarStatus: getCarStatus,
    ownsCar: ownsCar,
    canUseCar: canUseCar,
    buyCar: buyCar,
    checkCarEligibleForTour: checkCarEligibleForTour,
    isStageUnlocked: isStageUnlocked,
    getStageUnlockReason: getStageUnlockReason,
    getTourById: getTourById,
    startTour: startTour,
    launchTourEvent: launchTourEvent,
    abandonTour: abandonTour,
    hasTourCompleted: hasTourCompleted,
    hasLicense: hasLicense,
    getLicenseTestById: getLicenseTestById,
    getLicenseTargets: getLicenseTargets,
    isLicenseCategoryUnlocked: isLicenseCategoryUnlocked,
    getLicenseCategoryProgress: getLicenseCategoryProgress,
    startLicenseTest: startLicenseTest,
    loanCarTemporarily: loanCarTemporarily,
    restoreLoanedCarIfNeeded: restoreLoanedCarIfNeeded,
    setContext: setContext,
    getContext: getContext,
    clearContext: clearContext,
    getLastRewardReport: function () { return lastRewardReport; },
    renderFinishRewardsHtml: renderFinishRewardsHtml,
    countMedals: countMedals,
    updateDriverInfo: updateDriverInfo,
    exportSnapshot: exportSnapshot,
    importSnapshot: importSnapshot,
    resetCareer: resetCareer,
    syncSelectedCarWithEngine: syncSelectedCarWithEngine,
    meetsRequirement: meetsRequirement
  };

  window.CMR.Career = api;
  window.CMR.StagemetryCareer = api;

  // Suscripción a eventos del motor (se carga antes de menus.js para leer récord previo!)
  if (window.CMR.Events) {
    window.CMR.Events.on("stage:finish", onStageFinish);
    window.CMR.Events.on("championship:finished", onChampionshipFinished);
    window.CMR.Events.on("vehicle:changed", function (spec) {
      if (isCareerMode() && !loanedCarRestoreId && spec && spec.id && ownsCar(spec.id)) {
        var p = getProfile();
        if (p.selectedCarId !== spec.id) {
          p.selectedCarId = spec.id;
          saveProfile(p);
        }
      }
    });
    window.CMR.Events.on("engine:ready", function () {
      getProfile();
      syncSelectedCarWithEngine();
    });
  }
})();
