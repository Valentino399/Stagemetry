/* ==========================================================
   CMR 04 PRO v2 — Parte 5: Almacenamiento Local (Récords, Perfil,
   Campeonato y Datos de Ghost Replay)
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var KEY_RECORDS    = "cmr04_v2_stage_records";
  var KEY_PROFILE    = "cmr04_v2_driver_profile";
  var KEY_CHAMP_SAVE = "cmr04_v2_champ_save";
  var KEY_CHAMP_HIST = "cmr04_v2_champ_history";
  var KEY_GHOST_PFX  = "cmr04_v2_ghost_";
  var KEY_FAVORITES  = "chrono_v5_favorite_cars";
  var KEY_RACE_CFG   = "chrono_v5_race_settings";

  /* ----------------------------------------------------------
     v5.119 — Dificultad global y cantidad de vueltas
     Velocidades punta de los rivales en km/h (circuit_ai.js las
     pasa a m/s dividiendo por 3.6). maxKmh = null => velocidad
     máxima real de cada auto (topSpeedKmh de su ficha).
     ---------------------------------------------------------- */
  var DIFFICULTY_ORDER = ["easy", "medium", "hard"];
  var DIFFICULTY_DEFS = {
    easy:   { id: "easy",   name: "FÁCIL",   champId: "novice", minKmh: 145, maxKmh: 175,  gripMul: 0.96, accelMul: 0.86, brakeDecel: 24.0, brakeLook: 1.00, rubberUp: 1.03, rubberDown: 0.90, timeMul: 1.12, desc: "Rivales entre 145 y 175 km/h, con algo menos de agarre en curva." },
    medium: { id: "medium", name: "MEDIO",   champId: "pro",    minKmh: 175, maxKmh: 205,  gripMul: 1.08, accelMul: 1.00, brakeDecel: 28.0, brakeLook: 1.00, rubberUp: 1.03, rubberDown: 0.94, timeMul: 1.00, desc: "Rivales entre 175 y 205 km/h, con agarre equilibrado." },
    hard:   { id: "hard",   name: "DIFÍCIL", champId: "legend", minKmh: 205, maxKmh: null, gripMul: 1.20, accelMul: 1.16, brakeDecel: 34.0, brakeLook: 0.84, rubberUp: 1.00, rubberDown: 1.00, timeMul: 0.94, desc: "Rivales desde 205 km/h hasta la velocidad máxima real de cada auto." }
  };
  var CHAMP_TO_GLOBAL = { novice: "easy", pro: "medium", legend: "hard" };
  var LAP_OPTIONS = [1, 2, 3, 5, 10];
  var DEFAULT_LAPS = 3;

  var memCache = Object.create(null);
  function invalidateCache() { memCache = Object.create(null); }

  function readJson(key, fallback) {
    var cacheable = key.indexOf(KEY_GHOST_PFX) !== 0;
    if (cacheable && Object.prototype.hasOwnProperty.call(memCache, key)) {
      return memCache[key] !== undefined ? memCache[key] : fallback;
    }
    try {
      var raw = localStorage.getItem(key);
      if (!raw) {
        if (cacheable) memCache[key] = undefined;
        return fallback;
      }
      var parsed = JSON.parse(raw);
      var out = (parsed !== null && parsed !== undefined) ? parsed : fallback;
      if (cacheable) memCache[key] = (parsed !== null && parsed !== undefined) ? parsed : undefined;
      return out;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      if (key.indexOf(KEY_GHOST_PFX) !== 0) memCache[key] = value;
      return true;
    } catch (e) {
      return false;
    }
  }

  function getRaceCfg() {
    var c = readJson(KEY_RACE_CFG, {});
    return (c && typeof c === "object") ? c : {};
  }

  function getDifficulty() {
    var id = getRaceCfg().difficulty;
    return DIFFICULTY_DEFS[id] ? id : "medium";
  }

  function getDifficultyDef(id) {
    return DIFFICULTY_DEFS[id] || DIFFICULTY_DEFS[getDifficulty()];
  }

  function setDifficulty(id) {
    if (!DIFFICULTY_DEFS[id]) return getDifficulty();
    var c = getRaceCfg();
    if (c.difficulty === id) return id;
    c.difficulty = id;
    writeJson(KEY_RACE_CFG, c);
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("settings:difficultyChanged", { id: id, def: DIFFICULTY_DEFS[id] });
    }
    return id;
  }

  // Dificultad que rige la carrera en curso: la del campeonato activo o la global.
  function getActiveDifficultyDef() {
    var CH = window.CMR.Championship;
    if (CH && CH.isActive && CH.isActive() && CH.getState) {
      var stC = CH.getState();
      var g = stC ? CHAMP_TO_GLOBAL[stC.difficulty] : null;
      if (g) return DIFFICULTY_DEFS[g];
    }
    return DIFFICULTY_DEFS[getDifficulty()];
  }

  function getCircuitLaps() {
    var n = parseInt(getRaceCfg().laps, 10);
    return (LAP_OPTIONS.indexOf(n) >= 0) ? n : DEFAULT_LAPS;
  }

  function setCircuitLaps(n) {
    n = parseInt(n, 10);
    if (LAP_OPTIONS.indexOf(n) < 0) return getCircuitLaps();
    var c = getRaceCfg();
    c.laps = n;
    writeJson(KEY_RACE_CFG, c);
    if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("settings:lapsChanged", { laps: n });
    return n;
  }

  function isCircuitDef(st) { return !!(st && (st.isCircuit || st.closed)); }

  // Vueltas que aplican a un circuito: las de la carrera cargada o, en el menú, las elegidas.
  function lapsForStage(st) {
    if (!isCircuitDef(st)) return 1;
    var SM = window.CMR.StageManager;
    var inMenu = !!(window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen());
    if (!inMenu && SM && SM.getCurrentStageDef && SM.getCircuitState) {
      var cur = SM.getCurrentStageDef();
      var cs = SM.getCircuitState();
      if (cur && cur.id === st.id && cs && cs.isCircuit && cs.totalLaps >= 1) return cs.totalLaps;
    }
    return getCircuitLaps();
  }

  // Tiempos de referencia (oro/plata/bronce) ajustados a la dificultad y a las vueltas elegidas.
  function getTargetTimes(st, lapsOpt) {
    var tt = (st && st.targetTimes) ? st.targetTimes : { gold: 180, silver: 210, bronze: 245 };
    var k = getActiveDifficultyDef().timeMul;
    if (isCircuitDef(st)) {
      var baseLaps = Math.max(1, st.laps || DEFAULT_LAPS);
      var laps = (typeof lapsOpt === "number" && lapsOpt >= 1) ? lapsOpt : lapsForStage(st);
      k *= laps / baseLaps;
    }
    return { gold: tt.gold * k, silver: tt.silver * k, bronze: tt.bronze * k };
  }

  // Los récords de un circuito se guardan por cantidad de vueltas (3 vueltas conserva la clave histórica).
  function recordKey(stageId) {
    var SD = window.CMR.StageData;
    if (!SD || !stageId || (SD.hasStage && !SD.hasStage(stageId))) return stageId;
    var st = SD.getStageById(stageId);
    if (!isCircuitDef(st)) return stageId;
    var laps = lapsForStage(st);
    return (laps === Math.max(1, st.laps || DEFAULT_LAPS)) ? stageId : (stageId + "@" + laps + "v");
  }

  function computeMedal(stageId, timeSec) {
    if (!window.CMR.StageData || !stageId) return "none";
    var st = window.CMR.StageData.getStageById(stageId);
    if (!st || !st.targetTimes) return "none";
    var tt = getTargetTimes(st);
    if (timeSec <= tt.gold) return "gold";
    if (timeSec <= tt.silver) return "silver";
    if (timeSec <= tt.bronze) return "bronze";
    return "finished";
  }

  function getAllRecords() { return readJson(KEY_RECORDS, {}); }

  function getRecord(stageId) {
    var all = getAllRecords();
    return all[recordKey(stageId)] || null;
  }

  function getBestTime(stageId) {
    var rec = getRecord(stageId);
    return rec && typeof rec.time === "number" ? rec.time : null;
  }

  function saveStageResult(stageId, timeSec, splits, carId, mode) {
    if (!stageId || typeof timeSec !== "number" || !isFinite(timeSec) || timeSec <= 1) {
      return { isNewRecord: false, prevBest: null, medal: "none" };
    }
    var all = getAllRecords();
    var rKey = recordKey(stageId);
    var prev = all[rKey] || null;
    var medal = computeMedal(stageId, timeSec);
    var isNewRecord = !prev || timeSec < prev.time;

    if (isNewRecord) {
      all[rKey] = {
        stageId: stageId,
        time: timeSec,
        splits: splits ? { s1: splits.s1 || null, s2: splits.s2 || null } : { s1: null, s2: null },
        carId: carId || (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "focus_rs_wrc_04"),
        medal: medal,
        mode: mode || "quick",
        date: new Date().toISOString().slice(0, 10)
      };
      writeJson(KEY_RECORDS, all);
    }

    var prof = getProfile();
    prof.stagesCompleted = (prof.stagesCompleted || 0) + 1;
    prof.totalTimeDriven = (prof.totalTimeDriven || 0) + timeSec;
    writeJson(KEY_PROFILE, prof);

    window.CMR.Events.emit("storage:recordUpdated", {
      stageId: stageId, isNewRecord: isNewRecord, record: all[rKey]
    });

    return { isNewRecord: isNewRecord, prevBest: prev ? prev.time : null, medal: medal };
  }

  // Guardado liviano de Ghost Replay por tramo (muestras cuantizadas)
  function saveGhost(stageId, ghostObj) {
    if (!stageId || !ghostObj || !ghostObj.frames || !ghostObj.frames.length) return false;
    return writeJson(KEY_GHOST_PFX + stageId, ghostObj);
  }

  function loadGhost(stageId) {
    if (!stageId) return null;
    return readJson(KEY_GHOST_PFX + stageId, null);
  }

  function hasGhost(stageId) {
    try { return !!localStorage.getItem(KEY_GHOST_PFX + stageId); } catch (e) { return false; }
  }

  function getFavorites() {
    var arr = readJson(KEY_FAVORITES, []);
    if (!Array.isArray(arr)) return [];
    var out = [];
    var allCars = (window.CMR && window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : null;
    for (var i = 0; i < arr.length; i++) {
      var id = arr[i];
      if (typeof id !== "string" || !id || out.indexOf(id) >= 0) continue;
      if (allCars && allCars.length > 0 && !allCars.some(function (c) { return c && c.id === id; })) continue;
      out.push(id);
    }
    return out;
  }

  function isFavorite(carId) {
    if (!carId) return false;
    return getFavorites().indexOf(carId) >= 0;
  }

  function toggleFavorite(carId) {
    if (!carId) return false;
    var favs = getFavorites();
    var idx = favs.indexOf(carId);
    var added = false;
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.push(carId);
      added = true;
    }
    writeJson(KEY_FAVORITES, favs);
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("storage:favoritesChanged", { carId: carId, favorite: added, list: favs.slice() });
    }
    return added;
  }

  function getProfile() {
    var def = {
      driverName: "PILOTO SM",
      stagesCompleted: 0,
      totalTimeDriven: 0,
      championshipsWon: 0
    };
    var prof = Object.assign(def, readJson(KEY_PROFILE, {}));
    if (prof.driverName && /^PILOTO\s+WRC$/i.test(String(prof.driverName).trim())) {
      prof.driverName = "PILOTO SM";
      writeJson(KEY_PROFILE, prof);
    }
    return prof;
  }

  function setDriverName(name) {
    var clean = String(name || "").trim().toUpperCase().slice(0, 16) || "PILOTO SM";
    var prof = getProfile();
    prof.driverName = clean;
    writeJson(KEY_PROFILE, prof);
    return prof;
  }

  function saveChampionship(stateObj) { return writeJson(KEY_CHAMP_SAVE, stateObj); }
  function loadChampionship() { return readJson(KEY_CHAMP_SAVE, null); }
  function clearChampionship() { try { localStorage.removeItem(KEY_CHAMP_SAVE); } catch (e) {} delete memCache[KEY_CHAMP_SAVE]; }

  function getChampionshipHistory() { return readJson(KEY_CHAMP_HIST, []); }

  function recordChampionshipResult(entry) {
    var hist = getChampionshipHistory();
    hist.unshift(Object.assign({ date: new Date().toISOString().slice(0, 10) }, entry));
    if (hist.length > 12) hist.length = 12;
    writeJson(KEY_CHAMP_HIST, hist);
    if (entry.position === 1) {
      var prof = getProfile();
      prof.championshipsWon = (prof.championshipsWon || 0) + 1;
      writeJson(KEY_PROFILE, prof);
    }
  }

  function resetAll() {
    try {
      localStorage.removeItem(KEY_RECORDS);
      localStorage.removeItem(KEY_CHAMP_SAVE);
      localStorage.removeItem(KEY_CHAMP_HIST);
      if (window.CMR.StageData && window.CMR.StageData.STAGES) {
        var st = window.CMR.StageData.STAGES;
        for (var i = 0; i < st.length; i++) localStorage.removeItem(KEY_GHOST_PFX + st[i].id);
      }
    } catch (e) {}
    invalidateCache();
    window.CMR.Events.emit("storage:reset");
  }

  window.CMR.Storage = {
    DIFFICULTY_ORDER: DIFFICULTY_ORDER,
    DIFFICULTY_DEFS: DIFFICULTY_DEFS,
    CHAMP_TO_GLOBAL: CHAMP_TO_GLOBAL,
    LAP_OPTIONS: LAP_OPTIONS,
    getDifficulty: getDifficulty,
    setDifficulty: setDifficulty,
    getDifficultyDef: getDifficultyDef,
    getActiveDifficultyDef: getActiveDifficultyDef,
    getCircuitLaps: getCircuitLaps,
    setCircuitLaps: setCircuitLaps,
    getTargetTimes: getTargetTimes,
    getAllRecords: getAllRecords,
    getRecord: getRecord,
    getBestTime: getBestTime,
    saveStageResult: saveStageResult,
    computeMedal: computeMedal,
    saveGhost: saveGhost,
    loadGhost: loadGhost,
    hasGhost: hasGhost,
    getFavorites: getFavorites,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    getProfile: getProfile,
    setDriverName: setDriverName,
    saveChampionship: saveChampionship,
    loadChampionship: loadChampionship,
    clearChampionship: clearChampionship,
    getChampionshipHistory: getChampionshipHistory,
    recordChampionshipResult: recordChampionshipResult,
    resetAll: resetAll,
    invalidateCache: invalidateCache
  };
  if (window.CMR.Events && window.CMR.Events.on) {
    window.CMR.Events.on("savedata:loaded", invalidateCache);
  }
})();
