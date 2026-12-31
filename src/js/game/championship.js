/* ==========================================================
   STAGEMETRY v4.0 — Parte 4: Campeonato Mundial (10 Etapas)
   - 5 Rallies / 10 Etapas acumuladas contra 7 rivales IA
   - Service Park cronometrado (60 min / 45 min en Leyenda)
   - 100% rediseñado en estética Stagemetry v4 (estudio claro,
     grafito carbón y rojo rally — cero ventanas oscuras viejas)
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var SERIES = {
    rally_world: {
      id: "rally_world", name: "MUNDIAL DE RALLY", short: "RALLY",
      category: "wrc", isCircuitSeries: false, laps: null,
      desc: "Temporada completa oficial en 13 países (tramos de grava, nieve, hielo y asfalto).",
      calendar: null
    },
    gt3_cup: {
      id: "gt3_cup", name: "COPA GT3 SPRINT", short: "GT3",
      category: "gt3", isCircuitSeries: true, laps: 3,
      desc: "5 circuitos internacionales a 3 vueltas con Balance of Performance (BoP).",
      calendar: ["cr_c1", "cr_c2", "cr_c3", "cr_c4", "cr_spa"]
    },
    hyper_endurance: {
      id: "hyper_endurance", name: "RESISTENCIA HYPER", short: "HYPER",
      category: "hyper", isCircuitSeries: true, laps: 6,
      desc: "Campeonato de resistencia a 6 vueltas por circuito para prototipos LMH y LMDh.",
      calendar: ["cr_spa", "cr_c2", "cr_c4", "cr_c3"]
    },
    street_tour: {
      id: "street_tour", name: "TOUR STREET / SPORT", short: "STREET",
      category: "street", isCircuitSeries: false, laps: 3,
      desc: "5 fechas mixtas combinando circuitos rápidos y tramos de asfalto de montaña.",
      calendar: ["cr_c1", "es_ss5", "cr_c3", "de_ss2", "cr_spa"]
    },
    classic_legends: {
      id: "classic_legends", name: "COPA CLÁSICOS", short: "CLÁSICOS",
      category: "classic", isCircuitSeries: false, laps: 3,
      desc: "5 pruebas históricas para leyendas de los 70, 80 y 90 en tierra, asfalto y circuito.",
      calendar: ["mc_ss4", "cr_c3", "fi_ss5", "ar_ss3", "cr_c4"]
    },
    rally1_modern: {
      id: "rally1_modern", name: "RALLY1 MODERNO", short: "RALLY1",
      category: "rally1", isCircuitSeries: false, laps: null,
      desc: "Serie de 5 grandes rallies de alta velocidad para los Rally1 híbridos de 500 HP.",
      calendar: ["mc_ss3", "se_ss3", "fi_ss6", "au_ss2", "us_ss1"]
    }
  };
  var SERIES_ORDER = ["rally_world", "gt3_cup", "hyper_endurance", "street_tour", "classic_legends", "rally1_modern"];

  var AI_ROSTERS = {
    gt3_cup: [
      { id: "ai_1", name: "M. VOGEL",     car: "Zuffen 992 GT3 R",      skill: 0.992 },
      { id: "ai_2", name: "L. FERRARO",   car: "Bellini 296 GT3",       skill: 0.995 },
      { id: "ai_3", name: "K. WEBER",     car: "Bavaria M4 GT3 Evo",    skill: 0.998 },
      { id: "ai_4", name: "A. MORETTI",   car: "Taurus Centauro GT3",   skill: 1.002 },
      { id: "ai_5", name: "O. BENNETT",   car: "Merton 720S GT3 Evo",   skill: 1.006 },
      { id: "ai_6", name: "J. CARTER",    car: "Valiant Z08 GT3.R",     skill: 1.010 },
      { id: "ai_7", name: "T. RICHTER",   car: "Stern V8 GT3 Evo",      skill: 1.014 }
    ],
    hyper_endurance: [
      { id: "ai_1", name: "G. CONTI",     car: "Bellini 499-P LMH",     skill: 0.990 },
      { id: "ai_2", name: "K. SATO",      car: "Akira GR010 Hybrid",    skill: 0.993 },
      { id: "ai_3", name: "S. HOFFMANN",  car: "Zuffen 963 LMDh",       skill: 0.997 },
      { id: "ai_4", name: "R. MERCER",    car: "Vanguard V-Series.R",   skill: 1.001 },
      { id: "ai_5", name: "E. VALE",      car: "Merton Apex P1-R",      skill: 1.006 },
      { id: "ai_6", name: "F. ALVAREZ",   car: "Bellini 499-P LMH",     skill: 1.010 },
      { id: "ai_7", name: "D. KOWALSKI",  car: "Zuffen 963 LMDh",       skill: 1.015 }
    ],
    street_tour: [
      { id: "ai_1", name: "R. TAKAHASHI", car: "Kuroda R34 V-Spec",     skill: 0.994 },
      { id: "ai_2", name: "H. TANAKA",    car: "Akira GR-90 RZ",        skill: 0.998 },
      { id: "ai_3", name: "N. KRAUSE",    car: "Zuffen 718 Club RS",    skill: 1.000 },
      { id: "ai_4", name: "B. HAYES",     car: "Valiant Z08 V8",        skill: 1.004 },
      { id: "ai_5", name: "P. DUBOIS",    car: "Bavaria E46 CS",        skill: 1.008 },
      { id: "ai_6", name: "Y. NAKAMURA",  car: "Sora Velo R5",          skill: 1.012 },
      { id: "ai_7", name: "S. KIM",       car: "Daito Ronin IX MR",     skill: 1.016 }
    ],
    classic_legends: [
      { id: "ai_1", name: "K. LINDQVIST", car: "Stern 190 Evo DTM",     skill: 0.992 },
      { id: "ai_2", name: "M. BELLUCCI",  car: "Valenti Alba HF",       skill: 0.998 },
      { id: "ai_3", name: "T. FUJIMOTO",  car: "Hiro Rotor-7 FD",       skill: 1.001 },
      { id: "ai_4", name: "W. BRENNER",   car: "Zuffen 73 Touring RS",  skill: 1.005 },
      { id: "ai_5", name: "K. HAYASHI",   car: "Hoshino Kaze 22-S",     skill: 1.009 },
      { id: "ai_6", name: "J. RENAULT",   car: "Valenti Alba HF",       skill: 1.013 },
      { id: "ai_7", name: "R. MORI",      car: "Akira Apex 86",         skill: 1.017 }
    ]
  };

  function getRosterFor(st) {
    var sid = (st && st.seriesId) ? st.seriesId : "rally_world";
    return AI_ROSTERS[sid] || AI_DRIVERS;
  }

  function getSeriesCalendar(seriesId) {
    var SD = window.CMR.StageData;
    if (!SD) return [];
    var ser = SERIES[seriesId] || SERIES.rally_world;
    if (Array.isArray(ser.calendar) && ser.calendar.length) {
      var out = [];
      for (var i = 0; i < ser.calendar.length; i++) {
        var found = SD.getStageById(ser.calendar[i]);
        if (found) out.push(found);
      }
      if (out.length) return out;
    }
    return buildCalendarIds(SD.STAGES).map(function (id) { return SD.getStageById(id); });
  }

  var DIFFICULTIES = {
    novice: { id: "novice", name: "NOVATO", aiMult: 1.18, serviceMins: 60, desc: "Rivales más lentos, para aprender los tramos." },
    pro:    { id: "pro",    name: "PROFESIONAL",          aiMult: 1.03, serviceMins: 60, desc: "Rivales al ritmo de un mundial." },
    legend: { id: "legend", name: "LEYENDA",      aiMult: 0.96, serviceMins: 45, desc: "Rivales al límite y sólo 45 minutos de asistencia." }
  };

  // v5.119 — Mapa con la dificultad global (FÁCIL / MEDIO / DIFÍCIL) de storage.js
  var GLOBAL_TO_CHAMP = { easy: "novice", medium: "pro", hard: "legend" };
  var CHAMP_TO_GLOBAL = { novice: "easy", pro: "medium", legend: "hard" };
  function fromGlobalDifficulty(globalId) {
    var g = globalId || ((window.CMR.Storage && window.CMR.Storage.getDifficulty) ? window.CMR.Storage.getDifficulty() : "medium");
    return GLOBAL_TO_CHAMP[g] || "pro";
  }

  var AI_DRIVERS = [
    { id: "ai_mcrae",    name: "C. KERR",       car: "Calder Kestrel RS Pro", skill: 0.995, pref: { finland: 0.985, spain: 1.005, sweden: 0.995, argentina: 0.986, monaco: 1.004, uk: 0.978, japan: 0.998, usa: 0.984, australia: 0.982, greece: 0.978, germany: 1.006 } },
    { id: "ai_solberg",  name: "H. SOLVANG",    car: "Hoshino Kaze R4",       skill: 1.000, pref: { finland: 0.988, spain: 1.010, sweden: 0.990, argentina: 0.992, monaco: 1.000, uk: 0.980, japan: 0.986, usa: 0.988, australia: 0.984, greece: 0.985, germany: 1.004 } },
    { id: "ai_loeb",     name: "L. LAURENT",    car: "Lumière X-400 Pro",     skill: 0.996, pref: { finland: 1.006, spain: 0.978, sweden: 1.002, argentina: 0.990, monaco: 0.976, uk: 0.994, japan: 0.980, usa: 0.996, australia: 0.992, greece: 0.990, germany: 0.972 } },
    { id: "ai_gronholm", name: "M. KORHONEN",   car: "Valois V-26 Pro",       skill: 1.002, pref: { finland: 0.980, spain: 1.016, sweden: 0.982, argentina: 0.998, monaco: 1.010, uk: 0.992, japan: 1.004, usa: 0.986, australia: 0.985, greece: 0.994, germany: 1.008 } },
    { id: "ai_sainz",    name: "C. MENDOZA",    car: "Calder Kestrel RS Pro", skill: 1.012, pref: { finland: 1.006, spain: 0.988, sweden: 1.014, argentina: 0.984, monaco: 0.992, uk: 0.996, japan: 0.992, usa: 0.994, australia: 0.990, greece: 0.984, germany: 0.990 } },
    { id: "ai_makinen",  name: "T. HEIKKINEN",  car: "Daito Ronin R4",        skill: 1.016, pref: { finland: 0.994, spain: 1.014, sweden: 0.992, argentina: 0.995, monaco: 0.990, uk: 0.998, japan: 0.990, usa: 0.994, australia: 0.994, greece: 0.992, germany: 1.004 } },
    { id: "ai_burns",    name: "R. HARGREAVES", car: "Hoshino Kaze R4",       skill: 1.018, pref: { finland: 1.002, spain: 1.006, sweden: 1.008, argentina: 0.994, monaco: 1.008, uk: 0.982, japan: 1.002, usa: 0.992, australia: 0.988, greece: 0.990, germany: 1.000 } }
  ];

  var SERVICE_COMPONENTS = [
    { key: "engine",       label: "MOTOR",          minsPer10: 5.5, impact: "Potencia y aceleración" },
    { key: "turbo",        label: "TURBO Y ESCAPE", minsPer10: 4.5, impact: "Empuje del turbo" },
    { key: "transmission", label: "TRANSMISIÓN",    minsPer10: 5.0, impact: "Caja, tracción y empuje" },
    { key: "radiator",     label: "RADIADOR",       minsPer10: 4.0, impact: "Refrigeración del motor" },
    { key: "steering",     label: "DIRECCIÓN",      minsPer10: 4.5, impact: "Que el auto vaya derecho" },
    { key: "suspension",   label: "SUSPENSIÓN",     minsPer10: 5.0, impact: "Agarre y ruedas perdidas" },
    { key: "brakes",       label: "FRENOS",         minsPer10: 3.5, impact: "Distancia de frenado" },
    { key: "body",         label: "CARROCERÍA",     minsPer10: 3.0, impact: "Paneles, capó, alerón y espejos" }
  ];

  var ctxRef = null;
  var state = null;
  var overlayEl = null;
  var overlayVisible = false;

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return "--:--.--";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    var cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  function formatGap(diff) { return (diff >= 0 ? "+" : "-") + Math.abs(diff).toFixed(2) + "s"; }
  // v5.5 — Calendario del mundial: 4 tramos por país (20 en total).
  // Por país: ruta 1 completa, sprint de la ruta 2, [asistencia], ruta 2 completa y vuelta de la ruta 1.
  // Regla pura: recibe los tramos (id, country, baseStageId, variant) y devuelve la lista de ids.
  // v5.7 — Calendario del Mundial: 4 tramos ÚNICOS por país (20 rutas distintas sin repetir trazados!)
  function buildCalendarIds(stages) {
    var countries = [], masters = {}, out = [];
    for (var i = 0; i < stages.length; i++) {
      var s = stages[i];
      if (s.baseStageId || s.isCircuit || s.closed) continue;
      if (!masters[s.country]) { masters[s.country] = []; countries.push(s.country); }
      masters[s.country].push(s);
    }
    for (var c = 0; c < countries.length; c++) {
      var m = masters[countries[c]].slice().sort(function (a, b) {
        return String(a.code || a.id).localeCompare(String(b.code || b.id), undefined, { numeric: true });
      });
      for (var j = 0; j < m.length; j++) out.push(m[j].id);
    }
    return out;
  }

  // Regla pura: ¿hay parque de asistencia después del tramo que acaba de terminar?
  // Con calendario nuevo: cada dos tramos del mismo país (a mitad del rally y al terminarlo).
  // Las temporadas guardadas antes de la v5.5 (sin calendario) siguen con asistencia tras cada tramo.
  function serviceAfter(countriesInOrder, finishedIndex, legacy) {
    if (legacy) return true;
    var c = countriesInOrder[finishedIndex], pos = 0;
    for (var i = finishedIndex; i >= 0 && countriesInOrder[i] === c; i--) pos++;
    var isLastOfCountry = (countriesInOrder[finishedIndex + 1] !== c);
    return isLastOfCountry || (pos % 2 === 0);
  }

  function calendarFor(st) {
    var SD = window.CMR.StageData;
    if (!SD) return [];
    if (st && Array.isArray(st.calendar)) {
      return st.calendar.map(function (id) { return SD.getStageById(id); });
    }
    if (st) return SD.getMasterStages ? SD.getMasterStages() : SD.STAGES; // temporada anterior a la v5.5
    return buildCalendarIds(SD.STAGES).map(function (id) { return SD.getStageById(id); });
  }
  function getCalendar() { return calendarFor(state); }
  function isActive() { return !!(state && state.active); }
  function isOverlayOpen() { return overlayVisible; }

  function createEmptyDamage() {
    return {
      engine: 100, turbo: 100, transmission: 100, radiator: 100,
      steering: 100, suspension: 100, brakes: 100, body: 100,
      detached: {},
      wheels: { fl: 100, fr: 100, rl: 100, rr: 100 }
    };
  }

  function syncCarryOverDamage(dmgObj) {
    if (!window.CMR.DamageSystem || !dmgObj) return;
    window.CMR.DamageSystem.setEnabled(true);
    window.CMR.DamageSystem.repairAll(true);
    var keys = ["engine", "turbo", "transmission", "radiator", "steering", "brakes", "body"];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var hp = typeof dmgObj[k] === "number" ? dmgObj[k] : 100;
      if (hp < 100) window.CMR.DamageSystem.repairComponent(k, -(100 - hp));
    }
    if (dmgObj.detached && window.CMR.DamageAdvanced && window.CMR.DamageAdvanced.restoreEntity) {
      window.CMR.DamageAdvanced.restoreEntity("player", {
        transmission: typeof dmgObj.transmission === "number" ? dmgObj.transmission : 100,
        radiator: typeof dmgObj.radiator === "number" ? dmgObj.radiator : 100,
        detached: dmgObj.detached
      });
    }
    if (dmgObj.wheels) {
      var wKeys = ["fl", "fr", "rl", "rr"];
      for (var w = 0; w < wKeys.length; w++) {
        var wk = wKeys[w];
        var whp = typeof dmgObj.wheels[wk] === "number" ? dmgObj.wheels[wk] : 100;
        if (whp < 100) window.CMR.DamageSystem.repairComponent(wk, -(100 - whp));
      }
    } else if (typeof dmgObj.suspension === "number" && dmgObj.suspension < 100) {
      window.CMR.DamageSystem.repairComponent("suspension", -(100 - dmgObj.suspension));
    }
  }

  function startNew(difficultyId, carId, seriesId) {
    var diff = DIFFICULTIES[difficultyId] || DIFFICULTIES[fromGlobalDifficulty()] || DIFFICULTIES.pro;
    var ser = SERIES[seriesId] || SERIES.rally_world;
    // La dificultad del campeonato y la global quedan siempre sincronizadas.
    if (window.CMR.Storage && window.CMR.Storage.setDifficulty && CHAMP_TO_GLOBAL[diff.id]) {
      window.CMR.Storage.setDifficulty(CHAMP_TO_GLOBAL[diff.id]);
    }
    var cal = getSeriesCalendar(ser.id);
    var roster = AI_ROSTERS[ser.id] || AI_DRIVERS;
    var chosenCar = carId || (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "focus_rs_wrc_04");
    var prof = window.CMR.Storage ? window.CMR.Storage.getProfile() : { driverName: "PILOTO" };

    if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
      window.CMR.GarageSetup.selectCar(chosenCar);
    }
    if (window.CMR.Career && window.CMR.Career.syncSelectedCarWithEngine) {
      window.CMR.Career.syncSelectedCarWithEngine();
    }
    if (window.CMR.CarSpecs) chosenCar = window.CMR.CarSpecs.getSelectedId();

    var totals = { player: 0 };
    for (var i = 0; i < roster.length; i++) totals[roster[i].id] = 0;

    state = {
      active: true,
      seriesId: ser.id,
      seriesName: ser.name,
      sessionMode: "race",
      qualiBonusSec: 0,
      difficulty: diff.id,
      carId: chosenCar,
      driverName: prof.driverName,
      stageIndex: 0,
      calendar: cal.map(function (s) { return s.id; }),
      totalStages: cal.length,
      stageResults: [],
      totals: totals,
      carryDamage: createEmptyDamage(),
      serviceRemaining: diff.serviceMins,
      inService: false
    };

    if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
    launchCurrentStage();
  }

  function resumeSaved() {
    if (!window.CMR.Storage) return false;
    var saved = window.CMR.Storage.loadChampionship();
    if (!saved || !saved.active) return false;
    state = Object.assign({ seriesId: "rally_world", seriesName: "MUNDIAL DE RALLY", sessionMode: "race", qualiBonusSec: 0 }, saved);
    if (typeof state.sessionMode !== "string") state.sessionMode = "race";
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar && state.carId) {
      window.CMR.GarageSetup.selectCar(state.carId);
    }
    if (window.CMR.Career && window.CMR.Career.syncSelectedCarWithEngine) {
      window.CMR.Career.syncSelectedCarWithEngine();
    }
    if (window.CMR.CarSpecs) state.carId = window.CMR.CarSpecs.getSelectedId();
    if (state.inService) openServicePark();
    else launchCurrentStage();
    return true;
  }

  function abandon() { state = null; hideOverlay(); }

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement("div");
    overlayEl.id = "cmr-champ-overlay";
    overlayEl.className = "cr-champ-studio hidden";
    document.body.appendChild(overlayEl);
    return overlayEl;
  }

  function showOverlay() {
    var el = ensureOverlay();
    overlayVisible = true;
    el.classList.remove("hidden");
    var hud = document.getElementById("hud-root");
    if (hud) hud.classList.add("hidden");
    if (window.CMR.Menus && window.CMR.Menus.setSuspended) window.CMR.Menus.setSuspended(true);
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
  }

  function hideOverlay() {
    overlayVisible = false;
    if (overlayEl) {
      overlayEl.classList.add("hidden");
      overlayEl.innerHTML = "";
    }
    if (window.CMR.Menus && window.CMR.Menus.setSuspended) window.CMR.Menus.setSuspended(false);
  }

  function returnToMainMenu(section) {
    hideOverlay();
    if (window.CMR.Menus && window.CMR.Menus.openMain) {
      window.CMR.Menus.openMain(section || "championship", false);
    }
  }

  function launchCurrentStage(modeOverride) {
    if (!state) return;
    var cal = getCalendar();
    var st = cal[state.stageIndex];
    if (!st) return;
    var ser = SERIES[state.seriesId] || SERIES.rally_world;
    var sMode = (typeof modeOverride === "string" && modeOverride) ? modeOverride : ((typeof state.sessionMode === "string" && state.sessionMode) ? state.sessionMode : "race");
    state.sessionMode = sMode;
    var lapsOv = null;
    if (st.isCircuit || st.closed) {
      if (sMode === "qualifying") lapsOv = 1;
      else if (sMode === "practice") lapsOv = 99;
      else if (ser.laps) lapsOv = ser.laps;
    }

    state.inService = false;
    if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
    hideOverlay();
    var hud = document.getElementById("hud-root");
    if (hud) hud.classList.remove("hidden");

    var doChampLoad = function () {
      if (window.CMR.Career && window.CMR.Career.syncSelectedCarWithEngine) window.CMR.Career.syncSelectedCarWithEngine();
      if (window.CMR.GhostSystem) window.CMR.GhostSystem.setEnabled(false);
      if (window.CMR.StageManager) {
        window.CMR.StageManager.loadStage(st.id, st.defaultWeather, true, { lapsOverride: lapsOv });
        if (sMode === "race") syncCarryOverDamage(state.carryDamage);
        else if (window.CMR.DamageSystem) window.CMR.DamageSystem.repairAll(true);
      }
    };
    var tag = (sMode === "qualifying") ? "CLASIFICACIÓN // " : ((sMode === "practice") ? "PRÁCTICA // " : "");
    if (window.CMR.Menus && window.CMR.Menus.launchStageWithLoader) {
      window.CMR.Menus.launchStageWithLoader(tag + st.code + " — " + st.name, doChampLoad);
    } else {
      doChampLoad();
      if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(false);
    }
  }

  function simulateAiStageTimes(stageDef, diffMult) {
    var baseGold = stageDef.targetTimes ? stageDef.targetTimes.gold : 80;
    var country = stageDef.country || "finland";
    var times = {};
    var roster = getRosterFor(state);
    var ser = (state && SERIES[state.seriesId]) ? SERIES[state.seriesId] : null;
    var lapScale = ((stageDef.isCircuit || stageDef.closed) && ser && ser.laps && stageDef.laps) ? (ser.laps / stageDef.laps) : 1.0;
    for (var i = 0; i < roster.length; i++) {
      var drv = roster[i];
      var pref = (drv.pref && drv.pref[country]) ? drv.pref[country] : 1.0;
      times[drv.id] = baseGold * lapScale * diffMult * drv.skill * pref * (0.988 + Math.random() * 0.032);
    }
    return times;
  }

  function buildStandings(stageTimes, totals) {
    var carName = window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(state.carId).name : "PRO RALLY '04";
    var rows = [{
      id: "player", name: state.driverName + " (VOS)", car: carName,
      stageTime: stageTimes.player, totalTime: totals.player, isPlayer: true
    }];
    var rosterB = getRosterFor(state);
    for (var i = 0; i < rosterB.length; i++) {
      var d = rosterB[i];
      rows.push({
        id: d.id, name: d.name, car: d.car,
        stageTime: stageTimes[d.id], totalTime: totals[d.id], isPlayer: false
      });
    }
    return {
      byStage: rows.slice().sort(function (a, b) { return a.stageTime - b.stageTime; }),
      byTotal: rows.slice().sort(function (a, b) { return a.totalTime - b.totalTime; })
    };
  }

  function wrapChampFrame(titleHtml, metaRight, contextPrimary, contextSub, badgeText, bodyHtml, footerStatus) {
    return [
      '<div class="cr-studio-grain"></div>',
      '<div class="cr-reg-mark tl"></div><div class="cr-reg-mark tr"></div>',
      '<div class="cr-reg-mark bl"></div><div class="cr-reg-mark br"></div>',
      '<div class="cr-top-ruler">',
      '  <div class="cr-ruler-ticks"><span class="cr-ruler-pill">STAGEMETRY</span><span>WORLD CHAMPIONSHIP</span><span>SM TIMING</span></div>',
      '  <div class="cr-ruler-ticks"><span>PILOTO <strong>' + (state ? state.driverName : 'PILOTO') + '</strong></span><span>ETAPA <strong>' + (state ? Math.min(state.totalStages, state.stageResults.length) + '/' + state.totalStages : '') + '</strong></span></div>',
      '</div>',
      '<div class="cr-champ-viewport">',
      '  <div class="cr-champ-shell">',
      '    <div class="cr-page-head">',
      '      <div class="cr-page-title">' + titleHtml + '</div>',
      '      <div class="cr-page-meta">' + metaRight + '</div>',
      '    </div>',
      '    <div class="cr-context-strip">',
      '      <div><div class="cr-ctx-primary">' + contextPrimary + '</div><div class="cr-ctx-sub">' + contextSub + '</div></div>',
      '      <div class="cr-ctx-car"><span>TU AUTO</span>' + (window.CMR.CarSpecs && state ? window.CMR.CarSpecs.getById(state.carId).name : 'CRS') + '</div>',
      '      <div class="cr-ctx-badge">' + badgeText + '</div>',
      '    </div>',
      '    <section class="cr-deck">' + bodyHtml + '</section>',
      '  </div>',
      '</div>',
      '<div class="cr-footer-bar">',
      '  <div class="cr-legend-group">',
      '    <span class="cr-legend-item"><span class="cr-key-badge red">ESC</span> VOLVER AL MENÚ</span>',
      '  </div>',
      '  <div class="cr-footer-status">' + footerStatus + '</div>',
      '</div>'
    ].join("\n");
  }

  function onStageFinish(data) {
    if (!isActive() || !data || !data.stageDef) return;
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);

    if (state.sessionMode === "practice") {
      state.sessionMode = "race";
      openServicePark();
      return;
    }
    if (state.sessionMode === "qualifying") {
      var goldLap = (data.stageDef.targetTimes ? data.stageDef.targetTimes.gold : 180) / Math.max(1, data.stageDef.laps || 3);
      var bonus = (data.time <= goldLap * 1.02) ? 1.5 : ((data.time <= goldLap * 1.08) ? 0.8 : 0.0);
      state.qualiBonusSec = bonus;
      state.sessionMode = "race";
      if (ctxRef && ctxRef.showToast) {
        ctxRef.showToast(bonus > 0 ? ("POLE / CLASIFICACIÓN · BONO -" + bonus.toFixed(1) + "s") : "CLASIFICACIÓN COMPLETADA");
      }
      launchCurrentStage("race");
      return;
    }
    var diff = DIFFICULTIES[state.difficulty] || DIFFICULTIES.pro;
    var aiTimes = simulateAiStageTimes(data.stageDef, diff.aiMult);
    var adjTime = Math.max(1, data.time - (state.qualiBonusSec || 0));
    state.qualiBonusSec = 0;
    aiTimes.player = adjTime;

    var rosterF = getRosterFor(state);
    state.totals.player += adjTime;
    for (var i = 0; i < rosterF.length; i++) {
      state.totals[rosterF[i].id] = (state.totals[rosterF[i].id] || 0) + aiTimes[rosterF[i].id];
    }

    var recInfo = window.CMR.Storage
      ? window.CMR.Storage.saveStageResult(data.stageId, data.time, data.splits, state.carId, "championship")
      : { isNewRecord: false };

    var dmg = data.damage || (window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : createEmptyDamage());
    state.carryDamage = {
      engine: dmg.engine, turbo: dmg.turbo,
      transmission: typeof dmg.transmission === "number" ? dmg.transmission : 100,
      radiator: typeof dmg.radiator === "number" ? dmg.radiator : 100,
      steering: dmg.steering, suspension: dmg.suspension, brakes: dmg.brakes, body: dmg.body,
      detached: dmg.detached ? Object.assign({}, dmg.detached) : {},
      wheels: dmg.wheels ? Object.assign({}, dmg.wheels) : { fl: dmg.suspension, fr: dmg.suspension, rl: dmg.suspension, rr: dmg.suspension }
    };

    var stnd = buildStandings(aiTimes, state.totals);
    var stagePos = 1, overallPos = 1;
    for (var s = 0; s < stnd.byStage.length; s++) if (stnd.byStage[s].isPlayer) stagePos = s + 1;
    for (var o = 0; o < stnd.byTotal.length; o++) if (stnd.byTotal[o].isPlayer) overallPos = o + 1;

    state.stageResults.push({ stageId: data.stageId, stageName: data.stageDef.name, playerTime: data.time, stagePos: stagePos, overallPos: overallPos });

    var isLast = (state.stageIndex + 1 >= state.totalStages);
    var goService = false;
    if (!isLast) {
      var calNow = getCalendar();
      goService = serviceAfter(calNow.map(function (s) { return s.country; }), state.stageIndex, !Array.isArray(state.calendar));
      state.stageIndex += 1;
      state.inService = goService;
      if (goService) state.serviceRemaining = diff.serviceMins;
      if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
    } else {
      state.active = false;
      state.finishEmitted = true;
      if (window.CMR.Storage) {
        window.CMR.Storage.clearChampionship();
        window.CMR.Storage.recordChampionshipResult({
          difficulty: diff.name, carId: state.carId, totalTime: state.totals.player, position: overallPos
        });
      }
      if (window.CMR.Events && window.CMR.Events.emit) {
        window.CMR.Events.emit("championship:finished", { seriesId: state.seriesId || "rally_world", position: overallPos });
      }
    }

    showStageResultsModal(data.stageDef, stnd, stagePos, overallPos, recInfo, isLast, goService);
  }

  function showStageResultsModal(stageDef, standings, stagePos, overallPos, recInfo, isLast, goService) {
    var el = ensureOverlay();
    var leaderStage = standings.byStage[0].stageTime;
    var leaderTotal = standings.byTotal[0].totalTime;

    function buildRows(list, isTotal) {
      var h = "";
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        var val = isTotal ? r.totalTime : r.stageTime;
        var base = isTotal ? leaderTotal : leaderStage;
        h += '<tr class="' + (r.isPlayer ? "cr-me-row" : "") + '"><td class="mono">P' + (i + 1) + '</td>' +
             '<td><strong>' + r.name + '</strong><span class="cr-sub-car">' + r.car + '</span></td>' +
             '<td class="mono">' + formatTime(val) + '</td>' +
             '<td class="mono">' + (i === 0 ? "LÍDER" : formatGap(val - base)) + '</td></tr>';
      }
      return h;
    }

    var avgHp = Math.round((state.carryDamage.engine + state.carryDamage.turbo + state.carryDamage.steering + state.carryDamage.suspension + state.carryDamage.brakes + state.carryDamage.body) / 6);

    var body = [
      (recInfo.isNewRecord ? '<div class="cr-resume-banner"><div><strong>NUEVO RÉCORD PERSONAL</strong><div class="cr-sub">Quedó guardado en tu planilla de tiempos</div></div><span class="cr-tag red">RÉCORD</span></div>' : ''),
      '<div class="cr-champ-two-col">',
      '  <div><div class="cr-field-label">CLASIFICACIÓN DEL TRAMO</div><table class="cr-table"><thead><tr><th>POS</th><th>PILOTO</th><th>TIEMPO</th><th>DIF</th></tr></thead><tbody>' + buildRows(standings.byStage, false) + '</tbody></table></div>',
      '  <div><div class="cr-field-label">GENERAL ACUMULADA (' + state.stageResults.length + '/' + state.totalStages + ')</div><table class="cr-table"><thead><tr><th>POS</th><th>PILOTO</th><th>TOTAL</th><th>DIF</th></tr></thead><tbody>' + buildRows(standings.byTotal, true) + '</tbody></table></div>',
      '</div>',
      (window.CMR.DriveStats && window.CMR.DriveStats.renderRunHtml ? window.CMR.DriveStats.renderRunHtml() : ''),
      '<div class="cr-action-bar">',
      '  <span style="font-family:var(--font-mono);font-size:11px;color:var(--cr-muted);">ESTADO DEL AUTO: <strong style="color:var(--cr-ink);">' + avgHp + '%</strong></span>',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '    <button class="cr-btn" id="btn-ch-menu">MENÚ PRINCIPAL</button>',
      (isLast
        ? '    <button class="cr-btn primary" id="btn-ch-podium">VER PODIO FINAL</button>'
        : (goService
          ? '    <button class="cr-btn primary" id="btn-ch-service">IR A LA ASISTENCIA (' + state.serviceRemaining + ' MIN)</button>'
          : '    <button class="cr-btn primary" id="btn-ch-next">SIGUIENTE TRAMO SIN ASISTENCIA</button>')),
      '  </div>',
      '</div>'
    ].join("\n");

    el.innerHTML = wrapChampFrame(
      'resultado del <strong>tramo</strong>',
      '<div>POSICIÓN TRAMO: <b>P' + stagePos + '</b></div><div>GENERAL: <b>P' + overallPos + '</b></div>',
      stageDef.code + ' · ' + stageDef.name,
      'Dificultad: ' + (DIFFICULTIES[state.difficulty] || DIFFICULTIES.pro).name,
      'P' + stagePos + ' // GEN P' + overallPos,
      body,
      'ESTADO DEL AUTO: <b>' + avgHp + '%</b>'
    );
    showOverlay();

    document.getElementById("btn-ch-menu").addEventListener("click", function () { returnToMainMenu("championship"); });
    if (isLast) {
      document.getElementById("btn-ch-podium").addEventListener("click", function () { showFinalPodium(standings.byTotal, overallPos); });
    } else if (goService) {
      document.getElementById("btn-ch-service").addEventListener("click", openServicePark);
    } else {
      document.getElementById("btn-ch-next").addEventListener("click", function () { launchCurrentStage("race"); });
    }
  }

  // Regla de asistencia: lo que te pasás del tiempo disponible se paga con 10 segundos por minuto.
  var OVERTIME_PENALTY_SEC_PER_MIN = 10;
  function serviceCharge(remainingMins, costMins) {
    var rem = Math.max(0, remainingMins || 0), cost = Math.max(0, costMins || 0);
    var overtime = Math.max(0, cost - rem);
    return { overtime: overtime, penaltySec: overtime * OVERTIME_PENALTY_SEC_PER_MIN, remaining: Math.max(0, rem - cost) };
  }

  function payService(costMins) {
    var ch = serviceCharge(state.serviceRemaining, costMins);
    state.serviceRemaining = ch.remaining;
    if (ch.penaltySec > 0) {
      state.penaltySec = (state.penaltySec || 0) + ch.penaltySec;
      state.totals.player += ch.penaltySec;
    }
    return ch;
  }

  function costLabel(costMins) {
    var ch = serviceCharge(state.serviceRemaining, costMins);
    return costMins + ' MIN' + (ch.penaltySec > 0 ? ' · +' + ch.penaltySec + ' S' : '');
  }

  function repairCostMins(comp, hp) {
    var missing = Math.max(0, 100 - hp);
    return missing <= 0 ? 0 : Math.max(2, Math.ceil((missing / 10) * comp.minsPer10));
  }

  function applyServiceRepair(key, amount) {
    var cur = typeof state.carryDamage[key] === "number" ? state.carryDamage[key] : 100;
    if (key === "suspension") {
      state.carryDamage.suspension = Math.min(100, cur + amount);
      if (state.carryDamage.wheels) {
        ["fl", "fr", "rl", "rr"].forEach(function (wk) {
          state.carryDamage.wheels[wk] = Math.min(100, state.carryDamage.wheels[wk] + amount);
        });
      }
      if (amount >= 50 && state.carryDamage.detached) {
        ["wheelFL", "wheelFR", "wheelRL", "wheelRR"].forEach(function (wdk) { state.carryDamage.detached[wdk] = false; });
      }
    } else {
      state.carryDamage[key] = Math.min(100, cur + amount);
      if (key === "body" && amount >= 50 && state.carryDamage.detached) {
        ["frontBumper", "rearBumper", "hood", "wing", "leftPanel", "rightPanel", "mirrorL", "mirrorR"].forEach(function (bdk) {
          state.carryDamage.detached[bdk] = false;
        });
      }
    }
  }

  function openServicePark() {
    if (!state) return;
    var el = ensureOverlay();

    var cal = getCalendar();
    var nextStage = cal[state.stageIndex];
    var nextCountry = nextStage && window.CMR.StageData ? window.CMR.StageData.getCountry(nextStage.country) : null;

    var cards = "";
    for (var i = 0; i < SERVICE_COMPONENTS.length; i++) {
      var c = SERVICE_COMPONENTS[i];
      var hp = Math.round(typeof state.carryDamage[c.key] === "number" ? state.carryDamage[c.key] : 100);
      var costFull = repairCostMins(c, hp);
      var col = hp >= 75 ? "#22a85b" : (hp >= 48 ? "#d98a12" : "#c81e1e");
      var canFull = hp < 100;
      var canPart = hp < 100;

      var subTxt = c.impact;
      if (c.key === "suspension" && state.carryDamage.wheels) {
        var wh = state.carryDamage.wheels;
        subTxt = "Del. izq. " + Math.round(wh.fl) + "% · del. der. " + Math.round(wh.fr) + "% · tras. izq. " + Math.round(wh.rl) + "% · tras. der. " + Math.round(wh.rr) + "%";
      }

      cards += '<div class="cr-srv-box">' +
        '<div class="cr-srv-top"><span>' + c.label + '</span><strong style="color:' + col + '">' + hp + '%</strong></div>' +
        '<div style="font-size:10px;color:var(--cr-muted);margin-bottom:6px;">' + subTxt + '</div>' +
        '<div class="cr-srv-bar" style="margin-bottom:9px;"><div style="width:' + hp + '%;background:' + col + ';"></div></div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
        (hp >= 100
          ? '<span style="font-family:var(--font-mono);font-size:10px;font-weight:800;color:#22a85b;">SIN DAÑOS</span>'
          : '<button class="cr-step-btn" data-rep-full="' + c.key + '" ' + (canFull ? '' : 'disabled style="opacity:0.35;cursor:not-allowed;"') + '>REPARAR TODO (' + costLabel(costFull) + ')</button>' +
            (costFull > 8 ? '<button class="cr-step-btn" data-rep-part="' + c.key + '" ' + (canPart ? '' : 'disabled style="opacity:0.35;cursor:not-allowed;"') + '>+15% (' + costLabel(5) + ')</button>' : '')) +
        '</div></div>';
    }

    var body = [
      '<div class="cr-resume-banner">',
      '  <div><strong>PRÓXIMO TRAMO (' + (state.stageIndex + 1) + ' de ' + state.totalStages + '): ' + (nextStage ? nextStage.code + ' ' + nextStage.name : '') + '</strong>',
      '  <div class="cr-sub">' + (nextStage ? nextStage.subtitle : '') + ' • ' + (nextCountry ? nextCountry.surface.toUpperCase() : '') + '</div></div>',
      '  <span class="cr-tag red">' + state.serviceRemaining + ' MIN RESTANTES' + (state.penaltySec ? ' · PENALIZACIÓN +' + state.penaltySec + ' S' : '') + '</span>',
      '</div>',
      '<div class="cr-srv-grid">' + cards + '</div>',
      '<div class="cr-action-bar">',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '    <button class="cr-btn" id="btn-srv-auto">REPARAR LO QUE ALCANCE</button>',
      '    <button class="cr-btn" id="btn-srv-setup">PUESTA A PUNTO PARA ' + (nextCountry ? nextCountry.name : 'EL TRAMO') + '</button>',
      '    <button class="cr-btn" id="btn-srv-menu">GUARDAR Y SALIR</button>',
      '  </div>',
      '  <button class="cr-btn primary" id="btn-srv-launch">LARGAR PRÓXIMO TRAMO</button>',
      '</div>'
    ].join("\n");

    el.innerHTML = wrapChampFrame(
      'parque de <strong>asistencia</strong>',
      '<div>TIEMPO DISPONIBLE: <b style="color:var(--cr-red);">' + state.serviceRemaining + ' MIN</b></div><div>ENTRE TRAMOS</div>',
      'Asistencia antes del tramo ' + (state.stageIndex + 1) + ' de ' + state.totalStages,
      'Lo que no repares sigue roto en el próximo tramo. Pasarte del tiempo cuesta 10 segundos por minuto.',
      state.serviceRemaining + ' MIN',
      body,
      'PRÓXIMO: <b>' + (nextStage ? nextStage.name : '') + '</b>'
    );
    showOverlay();

    var fBtns = el.querySelectorAll("[data-rep-full]");
    for (var a = 0; a < fBtns.length; a++) {
      fBtns[a].addEventListener("click", function () {
        var key = this.getAttribute("data-rep-full");
        var comp = SERVICE_COMPONENTS.filter(function (x) { return x.key === key; })[0];
        var cost = repairCostMins(comp, state.carryDamage[key]);
        payService(cost);
        applyServiceRepair(key, 100);
        if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
        openServicePark();
      });
    }
    var pBtns = el.querySelectorAll("[data-rep-part]");
    for (var b = 0; b < pBtns.length; b++) {
      pBtns[b].addEventListener("click", function () {
        var key = this.getAttribute("data-rep-part");
        payService(5);
        applyServiceRepair(key, 15);
        if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
        openServicePark();
      });
    }
    document.getElementById("btn-srv-auto").addEventListener("click", function () {
      for (var i = 0; i < SERVICE_COMPONENTS.length; i++) {
        var c = SERVICE_COMPONENTS[i], hp = state.carryDamage[c.key];
        if (hp >= 100) continue;
        var cost = repairCostMins(c, hp);
        if (state.serviceRemaining >= cost) {
          state.serviceRemaining -= cost;
          applyServiceRepair(c.key, 100);
        } else if (state.serviceRemaining >= 5) {
          var steps = Math.floor(state.serviceRemaining / 5);
          state.serviceRemaining -= steps * 5;
          applyServiceRepair(c.key, steps * 15);
        }
      }
      if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
      openServicePark();
    });
    document.getElementById("btn-srv-setup").addEventListener("click", function () {
      if (window.CMR.GarageSetup) {
        if (nextCountry && window.CMR.GarageSetup.applyPreset) window.CMR.GarageSetup.applyPreset(nextCountry.setupPreset);
        window.CMR.GarageSetup.open("setup");
      }
    });
    document.getElementById("btn-srv-menu").addEventListener("click", function () {
      if (window.CMR.Storage) window.CMR.Storage.saveChampionship(state);
      returnToMainMenu("championship");
    });
    var btnSrvLaunch = document.getElementById("btn-srv-launch");
    if (btnSrvLaunch) {
      btnSrvLaunch.addEventListener("click", function () { launchCurrentStage("race"); });
      if (nextStage && (nextStage.isCircuit || nextStage.closed)) {
        var bQual = document.createElement("button");
        bQual.className = "cr-btn";
        bQual.textContent = "CLASIFICACIÓN (1V)";
        bQual.addEventListener("click", function () { launchCurrentStage("qualifying"); });
        var bPrac = document.createElement("button");
        bPrac.className = "cr-btn";
        bPrac.textContent = "PRÁCTICA LIBRE";
        bPrac.addEventListener("click", function () { launchCurrentStage("practice"); });
        btnSrvLaunch.parentNode.insertBefore(bPrac, btnSrvLaunch);
        btnSrvLaunch.parentNode.insertBefore(bQual, btnSrvLaunch);
      }
    }
  }

  function showFinalPodium(finalRows, playerPos) {
    if (!(state && state.finishEmitted) && window.CMR.Events && window.CMR.Events.emit) {
      if (state) state.finishEmitted = true;
      window.CMR.Events.emit("championship:finished", { seriesId: state ? state.seriesId : "rally_world", position: playerPos });
    }
    var el = ensureOverlay();
    var titleTxt = playerPos === 1 ? "CAMPEÓN MUNDIAL" :
                  (playerPos <= 3 ? "PODIO EN EL MUNDIAL" : "TEMPORADA COMPLETADA");
    var leader = finalRows && finalRows.length ? finalRows[0].totalTime : 0;

    var rowsHtml = "";
    for (var i = 0; i < (finalRows ? finalRows.length : 0); i++) {
      var r = finalRows[i];
      rowsHtml += '<tr class="' + (r.isPlayer ? "cr-me-row" : "") + '"><td class="mono">P' + (i + 1) + '</td>' +
        '<td><strong>' + r.name + '</strong><span class="cr-sub-car">' + r.car + '</span></td>' +
        '<td class="mono">' + formatTime(r.totalTime) + '</td>' +
        '<td class="mono">' + (i === 0 ? "CAMPEÓN" : formatGap(r.totalTime - leader)) + '</td></tr>';
    }

    var body = [
      '<table class="cr-table"><thead><tr><th>POS</th><th>PILOTO</th><th>TIEMPO TOTAL</th><th>DIFERENCIA</th></tr></thead><tbody>' + rowsHtml + '</tbody></table>',
      '<div class="cr-action-bar">',
      '  <span style="font-family:var(--font-mono);font-size:10px;color:var(--cr-muted);">Quedó guardado en tu historial de campeonatos</span>',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '    <button class="cr-btn" id="btn-pod-menu">MENÚ PRINCIPAL</button>',
      '    <button class="cr-btn primary" id="btn-pod-new">NUEVO CAMPEONATO</button>',
      '  </div>',
      '</div>'
    ].join("\n");

    el.innerHTML = wrapChampFrame(
      'clasificación <strong>final</strong>',
      '<div>POSICIÓN FINAL: <b style="color:var(--cr-red);">P' + playerPos + '</b></div><div>TEMPORADA COMPLETA</div>',
      titleTxt,
      'Clasificación general del campeonato',
      'FINAL P' + playerPos,
      body,
      'POSICIÓN FINAL: <b>#' + playerPos + '</b>'
    );
    showOverlay();

    document.getElementById("btn-pod-menu").addEventListener("click", function () { returnToMainMenu("home"); });
    document.getElementById("btn-pod-new").addEventListener("click", function () { returnToMainMenu("championship"); });
  }

  window.CMR.Championship = {
    DIFFICULTIES: DIFFICULTIES,
    GLOBAL_TO_CHAMP: GLOBAL_TO_CHAMP,
    CHAMP_TO_GLOBAL: CHAMP_TO_GLOBAL,
    fromGlobalDifficulty: fromGlobalDifficulty,
    SERIES: SERIES,
    SERIES_ORDER: SERIES_ORDER,
    getSeriesCalendar: getSeriesCalendar,
    serviceCharge: serviceCharge,
    buildCalendarIds: buildCalendarIds,
    serviceAfter: serviceAfter,
    getCalendarStages: function (savedState) { return calendarFor(savedState || null); },
    isActive: isActive,
    isOverlayOpen: isOverlayOpen,
    handleEscape: function () { returnToMainMenu("championship"); },
    startNew: startNew,
    resumeSaved: resumeSaved,
    abandon: abandon,
    getState: function () { return state; }
  };

  window.CMR.Events.on("engine:ready", function (ctx) { ctxRef = ctx; });
  window.CMR.Events.on("stage:finish", onStageFinish);
})();
