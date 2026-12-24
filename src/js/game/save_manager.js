/* ==========================================================
   src/js/game/save_manager.js
   STAGEMETRY v6.0 — COMPLETE SAVE DATA SYSTEM
   - Única interfaz y gestor de partidas (Atajo F10, Perfil y Ajustes).
   - Guardado automático con debounce, deduplicación y estados:
     SAVED | SAVING | ERROR.
   - Esquema versionado JSON (gameId: "stagemetry", saveVersion: 1).
   - Exportación: Stagemetry_SaveData_YYYY-MM-DD.json (solo datos).
   - Importación validada con vista previa, confirmación obligatoria,
     backup automático previo y soporte legacy para save_01.txt.
   - Sistema de copias de seguridad (nunca sobrescribe sin avisar).
   - Compatible con PC, Android e iOS (Blob + input file).
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var GAME_ID = "stagemetry";
  var SAVE_VERSION = 1;
  var GAME_VERSION = "6.0";
  var STARTER_CAR_ID = "hoshino_kaze_wrc98";
  var STARTING_CREDITS = 12000;
  var STARTER_STAGES = ["ar_ss1", "ar_ss2", "fi_ss1", "es_ss1", "cr_c1"];
  var VALID_LICENSES = ["ROOKIE", "C", "B", "A", "S"];

  var KEY_LEGACY = "CMR04_PRO_MODULAR_SAVE_01";
  var KEY_AUTOSAVE = "stagemetry_savedata_v1";
  var KEY_META = "stagemetry_savedata_meta_v1";
  var KEY_BACKUP = "stagemetry_savedata_backup_v1";
  var KEY_RACE_HISTORY = "stagemetry_race_history_v1";

  var SETUP_BOUNDS = {
    springMultFront: [0.5, 1.8],
    springMultRear: [0.5, 1.8],
    damperMult: [0.5, 1.8],
    arbMult: [0.4, 2.0],
    rideOffset: [-0.08, 0.10],
    gearScale: [0.7, 1.4],
    brakeBiasFront: [0.35, 0.85],
    centerDiffRearBias: [0.2, 0.85],
    steerMult: [0.6, 1.5]
  };

  var saveStatus = "SAVED"; // SAVING | SAVED | ERROR
  var lastErrorMsg = "";
  var lastSavedIso = null;
  var lastSavedHash = "";
  var debounceTimer = null;
  var dirty = false;
  var suppressingEvents = false;

  var panelEl = null;
  var panelOpen = false;
  var pendingImport = null; // { filename, data, summary, warnings, isLegacy, recoveredFields, defaultFields }
  var pendingAction = null; // { type: "overwrite_backup" | "restore_backup", label, onConfirm }
  var panelFeedback = null; // { tone: "ok"|"err"|"info", msg }

  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\x22/g, "&quot;");
  }

  function readJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return (parsed !== null && parsed !== undefined) ? parsed : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e && e.name === "QuotaExceededError" ? "Espacio de almacenamiento local lleno." : ((e && e.message) ? e.message : "Error de almacenamiento.") };
    }
  }

  function formatSC(n) {
    var v = Math.max(0, Math.round(Number(n) || 0));
    return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " SC";
  }

  function formatDateTime(iso) {
    if (!iso) return "Nunca";
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return String(iso);
      var pad = function (x) { return (x < 10 ? "0" : "") + x; };
      return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " +
             pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    } catch (e) {
      return String(iso);
    }
  }

  function todayStamp() {
    var d = new Date();
    var pad = function (x) { return (x < 10 ? "0" : "") + x; };
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }

  function getValidCarSet() {
    var set = {};
    var cars = (window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : [];
    for (var i = 0; i < cars.length; i++) if (cars[i] && cars[i].id) set[cars[i].id] = true;
    return set;
  }

  function getValidStageSet() {
    var set = {};
    var stages = (window.CMR.StageData && window.CMR.StageData.STAGES) ? window.CMR.StageData.STAGES : [];
    for (var i = 0; i < stages.length; i++) if (stages[i] && stages[i].id) set[stages[i].id] = stages[i];
    return set;
  }

  function isCircuitStageId(id, stageMap) {
    if (!id) return false;
    var st = stageMap ? stageMap[id] : null;
    if (st) return !!(st.isCircuit || st.closed || st.country === "circuit");
    return id.indexOf("cr_") === 0;
  }

  function getMeta() {
    var m = readJson(KEY_META, null);
    if (!m || typeof m !== "object") {
      return {
        lastAutoSaveAt: null,
        lastManualSaveAt: null,
        lastExportAt: null,
        lastImport: null, // { filename, importedAt, sourceFormat }
        status: "SAVED",
        lastError: ""
      };
    }
    return m;
  }

  function saveMeta(patch) {
    var m = Object.assign(getMeta(), patch || {});
    writeJson(KEY_META, m);
    return m;
  }

  function getRaceHistory() {
    var arr = readJson(KEY_RACE_HISTORY, []);
    return Array.isArray(arr) ? arr : [];
  }

  function appendRaceHistory(entry) {
    var arr = getRaceHistory();
    arr.unshift(entry);
    if (arr.length > 50) arr.length = 50;
    writeJson(KEY_RACE_HISTORY, arr);
  }

  function setStatus(st, errMsg) {
    saveStatus = st;
    lastErrorMsg = errMsg || "";
    updateStatusBadgeDom();
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("savedata:status", { status: saveStatus, lastSavedAt: lastSavedIso, error: lastErrorMsg });
    }
  }

  function updateStatusBadgeDom() {
    var els = document.querySelectorAll("[data-cr6-save-badge]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      el.className = "cr6-save-chip " + saveStatus.toLowerCase();
      el.textContent = saveStatus === "SAVING" ? "SAVING..." : (saveStatus === "ERROR" ? "SAVE ERROR" : "SAVED");
      el.title = saveStatus === "ERROR" ? ("Error de guardado: " + lastErrorMsg) : ("Último guardado: " + formatDateTime(lastSavedIso));
    }
    var tsEls = document.querySelectorAll("[data-cr6-save-time]");
    for (var j = 0; j < tsEls.length; j++) {
      tsEls[j].textContent = formatDateTime(lastSavedIso);
    }
    if (panelOpen && panelEl && !pendingImport && !pendingAction) {
      var stNode = panelEl.querySelector("#sd-status-pill");
      if (stNode) {
        stNode.className = "sd-pill " + saveStatus.toLowerCase();
        stNode.textContent = saveStatus;
      }
      var tmNode = panelEl.querySelector("#sd-last-saved");
      if (tmNode) tmNode.textContent = formatDateTime(lastSavedIso);
    }
  }

  function simpleHash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return (h >>> 0).toString(16);
  }

  // ------------------------------------------------------------------
  // CONSTRUCCIÓN DE INSTANTÁNEA COMPLETA (ESQUEMA v1)
  // ------------------------------------------------------------------
  function buildSnapshot() {
    var now = new Date().toISOString();
    var cr = window.CMR.Career;
    var p = (cr && cr.getProfile) ? cr.exportSnapshot() : null;
    var stageMap = getValidStageSet();
    var allUnlocked = (p && Array.isArray(p.unlockedStages)) ? p.unlockedStages.slice() : STARTER_STAGES.slice();
    var stagesOnly = [];
    var circuitsOnly = [];
    for (var i = 0; i < allUnlocked.length; i++) {
      if (isCircuitStageId(allUnlocked[i], stageMap)) circuitsOnly.push(allUnlocked[i]);
      else stagesOnly.push(allUnlocked[i]);
    }

    var records = (window.CMR.Storage && window.CMR.Storage.getAllRecords) ? window.CMR.Storage.getAllRecords() : readJson("cmr04_v2_stage_records", {});
    var medals = (cr && cr.countMedals) ? cr.countMedals() : { gold: 0, silver: 0, bronze: 0, total: 0 };
    var favs = (window.CMR.Storage && window.CMR.Storage.getFavorites) ? window.CMR.Storage.getFavorites() : readJson("chrono_v5_favorite_cars", []);
    var setup = (window.CMR.GarageSetup && window.CMR.GarageSetup.getSetup) ? window.CMR.GarageSetup.getSetup() : null;
    var driveStats = (window.CMR.DriveStats && window.CMR.DriveStats.getCareer) ? window.CMR.DriveStats.getCareer() : readJson("cmr04_v2_drive_stats", {});
    var champSave = readJson("cmr04_v2_champ_save", null);
    var champHist = readJson("cmr04_v2_champ_history", []);
    var eventResults = readJson("cmr04_v2_event_results", {});

    var gfxQuality = null;
    try { gfxQuality = localStorage.getItem("cmr04_v2_gfx_quality"); } catch (e0) {}
    var codriverVoice = null, codriverTiming = null, codriverStyle = null;
    try {
      codriverVoice = localStorage.getItem("chrono_rally_codriver_voice_v2");
      codriverTiming = localStorage.getItem("chrono_rally_codriver_timing_v1");
      codriverStyle = localStorage.getItem("chrono_rally_codriver_style_v1");
    } catch (e1) {}
    var touchMode = null;
    try { touchMode = localStorage.getItem("chrono_v5_touch_mode"); } catch (e2) {}

    return {
      gameId: GAME_ID,
      saveVersion: SAVE_VERSION,
      gameVersion: GAME_VERSION,
      createdAt: (p && p.createdAt) ? p.createdAt : now,
      updatedAt: now,
      profile: {
        name: (p && p.driverName) ? p.driverName : "PILOTO SM",
        nationality: (p && p.nationality) ? p.nationality : "Argentina",
        level: (p && typeof p.level === "number") ? p.level : 1,
        xp: (p && typeof p.xp === "number") ? p.xp : 0,
        license: (p && p.license) ? p.license : "ROOKIE"
      },
      economy: {
        credits: (p && typeof p.credits === "number") ? p.credits : STARTING_CREDITS,
        totalCreditsEarned: (p && p.stats && typeof p.stats.totalCreditsEarned === "number") ? p.stats.totalCreditsEarned : STARTING_CREDITS,
        totalCreditsSpent: (p && p.stats && typeof p.stats.totalCreditsSpent === "number") ? p.stats.totalCreditsSpent : 0,
        purchaseHistory: (p && Array.isArray(p.purchaseHistory)) ? p.purchaseHistory.slice(0, 100) : [],
        claimedRewards: (p && p.claimedRewards && typeof p.claimedRewards === "object") ? p.claimedRewards : {}
      },
      garage: {
        ownedCars: (p && Array.isArray(p.ownedCars)) ? p.ownedCars.slice() : [STARTER_CAR_ID],
        selectedCarId: (p && p.selectedCarId) ? p.selectedCarId : ((window.CMR.CarSpecs && window.CMR.CarSpecs.getSelectedId) ? window.CMR.CarSpecs.getSelectedId() : STARTER_CAR_ID),
        favorites: Array.isArray(favs) ? favs.slice() : [],
        setup: setup
      },
      progression: {
        unlockedStages: stagesOnly,
        unlockedCircuits: circuitsOnly,
        completedTours: (p && p.completedTours && typeof p.completedTours === "object") ? p.completedTours : {},
        tourProgress: (p && p.tourProgress) ? p.tourProgress : null,
        completedEvents: (p && p.completedEvents && typeof p.completedEvents === "object") ? p.completedEvents : {},
        eventResults: (eventResults && typeof eventResults === "object") ? eventResults : {},
        licenseResults: (p && p.licenseResults && typeof p.licenseResults === "object") ? p.licenseResults : {},
        medals: medals,
        championshipSave: champSave,
        championshipHistory: Array.isArray(champHist) ? champHist.slice(0, 20) : []
      },
      statistics: {
        careerStats: (p && p.stats && typeof p.stats === "object") ? p.stats : { racesCompleted: 0, cleanRaces: 0, totalCreditsEarned: STARTING_CREDITS, totalCreditsSpent: 0, championshipsWon: 0 },
        driveStats: (driveStats && typeof driveStats === "object") ? driveStats : {},
        raceHistory: getRaceHistory()
      },
      records: (records && typeof records === "object") ? records : {},
      settings: {
        raceCfg: readJson("chrono_v5_race_settings", {}),
        gfxQuality: gfxQuality || "HIGH",
        gfxSettings: readJson("chrono_v4_gfx_settings", {}),
        musicPrefs: readJson("cmr_music_prefs_v1", { volume: 0.45, enabled: true }),
        touchMode: touchMode || "auto",
        touchPrefs: readJson("chrono_v526_touch_prefs", {}),
        codriverVoice: codriverVoice,
        codriverTiming: codriverTiming,
        codriverStyle: codriverStyle,
        soundMuted: !!(window.CMR.SoundEngine && window.CMR.SoundEngine.isMuted && window.CMR.SoundEngine.isMuted()),
        soundVol: (window.CMR.SoundEngine && window.CMR.SoundEngine.getVolume) ? window.CMR.SoundEngine.getVolume() : 0.76,
        ambientVol: (window.CMR.SoundEngine && window.CMR.SoundEngine.getAmbientVolume) ? window.CMR.SoundEngine.getAmbientVolume() : 0.85,
        gameMode: (cr && cr.getGameMode) ? cr.getGameMode() : "career"
      }
    };
  }

  // ------------------------------------------------------------------
  // GUARDADO AUTOMÁTICO Y MANUAL
  // ------------------------------------------------------------------
  function performSave(isManual) {
    if (suppressingEvents) return { ok: true, skipped: true };
    clearTimeout(debounceTimer);
    debounceTimer = null;
    dirty = false;

    setStatus("SAVING");
    try {
      var snap = buildSnapshot();
      var comparable = Object.assign({}, snap, { updatedAt: "" });
      var hash = simpleHash(JSON.stringify(comparable));
      if (!isManual && hash === lastSavedHash && lastSavedIso) {
        setStatus("SAVED");
        return { ok: true, skipped: true };
      }

      var wr = writeJson(KEY_AUTOSAVE, snap);
      if (!wr.ok) {
        setStatus("ERROR", wr.error);
        saveMeta({ status: "ERROR", lastError: wr.error });
        return { ok: false, error: wr.error };
      }
      lastSavedHash = hash;
      lastSavedIso = snap.updatedAt;
      var metaPatch = { status: "SAVED", lastError: "" };
      if (isManual) metaPatch.lastManualSaveAt = snap.updatedAt;
      else metaPatch.lastAutoSaveAt = snap.updatedAt;
      saveMeta(metaPatch);
      setStatus("SAVED");
      return { ok: true, snapshot: snap };
    } catch (e) {
      var msg = (e && e.message) ? e.message : "Error inesperado al guardar.";
      setStatus("ERROR", msg);
      saveMeta({ status: "ERROR", lastError: msg });
      return { ok: false, error: msg };
    }
  }

  function scheduleAutoSave(immediate) {
    if (suppressingEvents) return;
    dirty = true;
    if (immediate) {
      performSave(false);
      return;
    }
    setStatus("SAVING");
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      performSave(false);
    }, 380);
  }

  // ------------------------------------------------------------------
  // BACKUP SYSTEM
  // ------------------------------------------------------------------
  function getBackup() {
    var b = readJson(KEY_BACKUP, null);
    if (!b || typeof b !== "object" || !b.data || b.data.gameId !== GAME_ID) return null;
    return b;
  }

  function createBackup(reason, force) {
    var existing = getBackup();
    if (existing && !force) {
      return { ok: false, needsConfirm: true, existing: existing };
    }
    var snap = buildSnapshot();
    var payload = {
      createdAt: new Date().toISOString(),
      reason: reason || "Copia manual",
      data: snap
    };
    var wr = writeJson(KEY_BACKUP, payload);
    if (!wr.ok) return { ok: false, error: wr.error };
    return { ok: true, backup: payload };
  }

  // ------------------------------------------------------------------
  // VALIDACIÓN Y MIGRACIÓN DE IMPORTACIÓN (STRICT DATA-ONLY)
  // ------------------------------------------------------------------
  function sanitizeNumber(v, fallback, min, max) {
    if (typeof v !== "number" || !isFinite(v)) return fallback;
    if (min !== undefined && v < min) return min;
    if (max !== undefined && v > max) return max;
    return v;
  }

  function summarizeSnapshot(snap) {
    var toursDone = snap.progression && snap.progression.completedTours ? Object.keys(snap.progression.completedTours).filter(function (k) { return snap.progression.completedTours[k] && snap.progression.completedTours[k].completed; }).length : 0;
    var champWins = (snap.statistics && snap.statistics.careerStats && typeof snap.statistics.careerStats.championshipsWon === "number") ? snap.statistics.careerStats.championshipsWon : toursDone;
    return {
      name: (snap.profile && snap.profile.name) || "PILOTO SM",
      nationality: (snap.profile && snap.profile.nationality) || "Argentina",
      level: (snap.profile && snap.profile.level) || 1,
      license: (snap.profile && snap.profile.license) || "ROOKIE",
      credits: (snap.economy && typeof snap.economy.credits === "number") ? snap.economy.credits : STARTING_CREDITS,
      ownedCars: (snap.garage && Array.isArray(snap.garage.ownedCars)) ? snap.garage.ownedCars.length : 0,
      unlockedStages: (snap.progression && Array.isArray(snap.progression.unlockedStages)) ? snap.progression.unlockedStages.length : 0,
      unlockedCircuits: (snap.progression && Array.isArray(snap.progression.unlockedCircuits)) ? snap.progression.unlockedCircuits.length : 0,
      championships: Math.max(toursDone, champWins),
      records: snap.records ? Object.keys(snap.records).length : 0,
      updatedAt: snap.updatedAt || snap.createdAt || null
    };
  }

  function parseAndValidateImport(rawText, filename) {
    var fname = String(filename || "archivo");
    if (!rawText || typeof rawText !== "string") {
      return { ok: false, error: "El archivo está vacío o no se pudo leer." };
    }
    var trimmed = rawText.trim();
    var isTxt = /\.txt$/i.test(fname) || trimmed.indexOf("#") === 0;
    var cleaned = isTxt ? trimmed.replace(/^\s*#.*$/gm, "").trim() : trimmed;

    var parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      return { ok: false, error: "El archivo no contiene JSON válido (puede estar dañado)." };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "Estructura de archivo incompatible." };
    }

    var validCars = getValidCarSet();
    var hasCarCatalog = Object.keys(validCars).length > 0;
    var validStages = getValidStageSet();
    var hasStageCatalog = Object.keys(validStages).length > 0;
    var warnings = [];
    var recoveredFields = [];
    var defaultFields = [];

    // ---- CASO 1: Formato oficial STAGEMETRY v1 ----
    if (parsed.gameId === GAME_ID) {
      var sv = parsed.saveVersion;
      if (typeof sv !== "number" || !isFinite(sv) || sv < 1) {
        return { ok: false, error: "Versión de formato SAVE DATA inválida." };
      }
      if (sv > SAVE_VERSION) {
        return { ok: false, error: "Este archivo fue creado con una versión más nueva de STAGEMETRY (saveVersion " + sv + "). Actualizá el juego para cargarlo." };
      }
      if (!parsed.profile || !parsed.economy || !parsed.garage || !parsed.progression) {
        return { ok: false, error: "El archivo SAVE DATA está incompleto (faltan secciones obligatorias)." };
      }
      if (typeof parsed.economy.credits !== "number" || !isFinite(parsed.economy.credits) || parsed.economy.credits < 0) {
        return { ok: false, error: "Valor de créditos inválido o negativo en el archivo. Se conservó tu partida actual." };
      }
      if (parsed.profile.xp !== undefined && (typeof parsed.profile.xp !== "number" || !isFinite(parsed.profile.xp) || parsed.profile.xp < 0)) {
        return { ok: false, error: "Valor de experiencia inválido o negativo en el archivo." };
      }

      var lic = String(parsed.profile.license || "ROOKIE").toUpperCase();
      if (VALID_LICENSES.indexOf(lic) < 0) {
        warnings.push("Licencia desconocida (" + lic + "); restablecida a ROOKIE.");
        lic = "ROOKIE";
      }

      var rawCars = Array.isArray(parsed.garage.ownedCars) ? parsed.garage.ownedCars : [];
      var cleanCars = [];
      var skippedCars = 0;
      for (var ci = 0; ci < rawCars.length; ci++) {
        var cid = String(rawCars[ci] || "").trim();
        if (!cid || cleanCars.indexOf(cid) >= 0) continue;
        if (hasCarCatalog && !validCars[cid]) { skippedCars++; continue; }
        cleanCars.push(cid);
      }
      if (skippedCars > 0) warnings.push(skippedCars + " vehículo(s) inexistente(s) omitido(s).");
      if (cleanCars.length === 0) {
        cleanCars.push(hasCarCatalog && validCars[STARTER_CAR_ID] ? STARTER_CAR_ID : (Object.keys(validCars)[0] || STARTER_CAR_ID));
        warnings.push("No se encontraron vehículos válidos; se asignó el auto inicial.");
      }

      var selCar = String(parsed.garage.selectedCarId || cleanCars[0]);
      if (cleanCars.indexOf(selCar) < 0) {
        selCar = cleanCars[0];
      }

      var rawFavs = Array.isArray(parsed.garage.favorites) ? parsed.garage.favorites : [];
      var cleanFavs = [];
      for (var fi = 0; fi < rawFavs.length; fi++) {
        var fid = String(rawFavs[fi] || "");
        if (fid && cleanFavs.indexOf(fid) < 0 && (!hasCarCatalog || validCars[fid])) cleanFavs.push(fid);
      }

      var rawSetup = (parsed.garage.setup && typeof parsed.garage.setup === "object") ? parsed.garage.setup : null;
      var cleanSetup = null;
      if (rawSetup) {
        cleanSetup = {};
        for (var sk in SETUP_BOUNDS) {
          if (typeof rawSetup[sk] === "number" && isFinite(rawSetup[sk])) {
            cleanSetup[sk] = sanitizeNumber(rawSetup[sk], rawSetup[sk], SETUP_BOUNDS[sk][0], SETUP_BOUNDS[sk][1]);
          }
        }
      }

      var combinedStages = []
        .concat(Array.isArray(parsed.progression.unlockedStages) ? parsed.progression.unlockedStages : [])
        .concat(Array.isArray(parsed.progression.unlockedCircuits) ? parsed.progression.unlockedCircuits : []);
      var cleanStages = [];
      var cleanCircuits = [];
      var skippedStages = 0;
      for (var si = 0; si < STARTER_STAGES.length; si++) {
        if (combinedStages.indexOf(STARTER_STAGES[si]) < 0) combinedStages.push(STARTER_STAGES[si]);
      }
      for (var sj = 0; sj < combinedStages.length; sj++) {
        var sid = String(combinedStages[sj] || "").trim();
        if (!sid) continue;
        if (hasStageCatalog && !validStages[sid]) { skippedStages++; continue; }
        if (isCircuitStageId(sid, validStages)) {
          if (cleanCircuits.indexOf(sid) < 0) cleanCircuits.push(sid);
        } else {
          if (cleanStages.indexOf(sid) < 0) cleanStages.push(sid);
        }
      }
      if (skippedStages > 0) warnings.push(skippedStages + " pista(s) inexistente(s) omitida(s).");

      var cleanRecords = {};
      if (parsed.records && typeof parsed.records === "object") {
        for (var rk in parsed.records) {
          if (!Object.prototype.hasOwnProperty.call(parsed.records, rk)) continue;
          var rObj = parsed.records[rk];
          if (!rObj || typeof rObj !== "object" || typeof rObj.time !== "number" || !isFinite(rObj.time) || rObj.time <= 0) continue;
          var baseSt = String(rObj.stageId || rk.split("@")[0]);
          if (hasStageCatalog && !validStages[baseSt]) continue;
          cleanRecords[rk] = {
            stageId: baseSt,
            time: rObj.time,
            splits: (rObj.splits && typeof rObj.splits === "object") ? { s1: rObj.splits.s1 || null, s2: rObj.splits.s2 || null } : { s1: null, s2: null },
            carId: (rObj.carId && (!hasCarCatalog || validCars[rObj.carId])) ? rObj.carId : cleanCars[0],
            medal: (["gold", "silver", "bronze", "finished", "none"].indexOf(rObj.medal) >= 0) ? rObj.medal : "finished",
            mode: String(rObj.mode || "quick").slice(0, 20),
            date: String(rObj.date || todayStamp()).slice(0, 16)
          };
        }
      }

      var normalized = {
        gameId: GAME_ID,
        saveVersion: SAVE_VERSION,
        gameVersion: String(parsed.gameVersion || GAME_VERSION).slice(0, 16),
        createdAt: String(parsed.createdAt || new Date().toISOString()),
        updatedAt: String(parsed.updatedAt || new Date().toISOString()),
        profile: {
          name: String(parsed.profile.name || "PILOTO SM").trim().toUpperCase().slice(0, 16) || "PILOTO SM",
          nationality: String(parsed.profile.nationality || "Argentina").trim().slice(0, 24) || "Argentina",
          level: Math.round(sanitizeNumber(parsed.profile.level, 1, 1, 50)),
          xp: Math.round(sanitizeNumber(parsed.profile.xp, 0, 0, 99999999)),
          license: lic
        },
        economy: {
          credits: Math.round(sanitizeNumber(parsed.economy.credits, 0, 0, 999999999)),
          totalCreditsEarned: Math.round(sanitizeNumber(parsed.economy.totalCreditsEarned, parsed.economy.credits, 0, 999999999)),
          totalCreditsSpent: Math.round(sanitizeNumber(parsed.economy.totalCreditsSpent, 0, 0, 999999999)),
          purchaseHistory: Array.isArray(parsed.economy.purchaseHistory) ? parsed.economy.purchaseHistory.slice(0, 100) : [],
          claimedRewards: (parsed.economy.claimedRewards && typeof parsed.economy.claimedRewards === "object") ? parsed.economy.claimedRewards : {}
        },
        garage: {
          ownedCars: cleanCars,
          selectedCarId: selCar,
          favorites: cleanFavs,
          setup: cleanSetup
        },
        progression: {
          unlockedStages: cleanStages,
          unlockedCircuits: cleanCircuits,
          completedTours: (parsed.progression.completedTours && typeof parsed.progression.completedTours === "object") ? parsed.progression.completedTours : {},
          tourProgress: (parsed.progression.tourProgress && typeof parsed.progression.tourProgress === "object") ? parsed.progression.tourProgress : null,
          completedEvents: (parsed.progression.completedEvents && typeof parsed.progression.completedEvents === "object") ? parsed.progression.completedEvents : {},
          eventResults: (parsed.progression.eventResults && typeof parsed.progression.eventResults === "object") ? parsed.progression.eventResults : {},
          licenseResults: (parsed.progression.licenseResults && typeof parsed.progression.licenseResults === "object") ? parsed.progression.licenseResults : {},
          medals: (parsed.progression.medals && typeof parsed.progression.medals === "object") ? parsed.progression.medals : { gold: 0, silver: 0, bronze: 0, total: 0 },
          championshipSave: (parsed.progression.championshipSave && typeof parsed.progression.championshipSave === "object") ? parsed.progression.championshipSave : null,
          championshipHistory: Array.isArray(parsed.progression.championshipHistory) ? parsed.progression.championshipHistory.slice(0, 20) : []
        },
        statistics: {
          careerStats: (parsed.statistics && parsed.statistics.careerStats && typeof parsed.statistics.careerStats === "object") ? parsed.statistics.careerStats : {},
          driveStats: (parsed.statistics && parsed.statistics.driveStats && typeof parsed.statistics.driveStats === "object") ? parsed.statistics.driveStats : {},
          raceHistory: (parsed.statistics && Array.isArray(parsed.statistics.raceHistory)) ? parsed.statistics.raceHistory.slice(0, 50) : []
        },
        records: cleanRecords,
        settings: (parsed.settings && typeof parsed.settings === "object") ? parsed.settings : {}
      };

      return {
        ok: true,
        isLegacy: false,
        sourceFormat: "STAGEMETRY SAVE DATA v" + sv,
        filename: fname,
        data: normalized,
        summary: summarizeSnapshot(normalized),
        warnings: warnings,
        recoveredFields: ["Perfil", "Economía SC", "Garaje", "Progresión y Licencias", "Récords", "Estadísticas", "Configuración"],
        defaultFields: []
      };
    }

    // ---- CASO 2: Formato legado save_01.txt (v4/v5 o v6.0 interino) ----
    if (parsed.gameId !== undefined && parsed.gameId !== GAME_ID) {
      return { ok: false, error: "Este archivo no pertenece a STAGEMETRY (gameId: " + String(parsed.gameId) + ")." };
    }
    var looksLegacy = (parsed.piloto !== undefined || parsed.mejoresTiempos !== undefined || parsed.autosDesbloqueados !== undefined || parsed.career !== undefined);
    if (!looksLegacy) {
      return { ok: false, error: "Archivo no reconocido como partida de STAGEMETRY." };
    }

    var baseNow = new Date().toISOString();
    var hasV6Career = !!(parsed.career && typeof parsed.career === "object" && typeof parsed.career.credits === "number");
    var legName = String((hasV6Career && parsed.career.driverName) || parsed.piloto || "PILOTO SM").trim().toUpperCase().slice(0, 16) || "PILOTO SM";
    var legNat = String((hasV6Career && parsed.career.nationality) || parsed.nacionalidad || "Argentina").trim().slice(0, 24) || "Argentina";
    recoveredFields.push("Nombre y nacionalidad");

    // Nunca inventar créditos ni compras ni campeonatos durante una migración!
    var legCredits = hasV6Career ? Math.round(sanitizeNumber(parsed.career.credits, STARTING_CREDITS, 0, 999999999)) : STARTING_CREDITS;
    if (hasV6Career) recoveredFields.push("Créditos SC y carrera v6.0");
    else defaultFields.push("Créditos iniciales (" + formatSC(STARTING_CREDITS) + " — el formato anterior no guardaba SC)");

    var legLevel = hasV6Career ? Math.round(sanitizeNumber(parsed.career.level, 1, 1, 50)) : 1;
    var legXp = hasV6Career ? Math.round(sanitizeNumber(parsed.career.xp, 0, 0, 99999999)) : 0;
    var legLic = (hasV6Career && VALID_LICENSES.indexOf(parsed.career.license) >= 0) ? parsed.career.license : "ROOKIE";
    if (!hasV6Career) defaultFields.push("Nivel 1, XP 0, Licencia Inicial");

    var legCarsRaw = hasV6Career && Array.isArray(parsed.career.ownedCars) ? parsed.career.ownedCars : (Array.isArray(parsed.autosDesbloqueados) ? parsed.autosDesbloqueados : []);
    var legCars = [];
    var legSkippedCars = 0;
    for (var lc = 0; lc < legCarsRaw.length; lc++) {
      var lcid = String(legCarsRaw[lc] || "");
      if (lcid && legCars.indexOf(lcid) < 0) {
        if (!hasCarCatalog || validCars[lcid]) legCars.push(lcid);
        else legSkippedCars++;
      }
    }
    if (legSkippedCars > 0) warnings.push(legSkippedCars + " ID(s) de autos antiguos ya no existen en el catálogo y fueron omitidos.");
    if (legCars.length === 0) {
      legCars.push(STARTER_CAR_ID);
      defaultFields.push("Auto inicial (los autos legados no están en el catálogo actual)");
    } else {
      recoveredFields.push("Autos válidos (" + legCars.length + ")");
    }

    var legRecords = {};
    var recSrc = (parsed.recordsV6 && typeof parsed.recordsV6 === "object") ? parsed.recordsV6 : null;
    if (recSrc) {
      for (var rk2 in recSrc) {
        if (!Object.prototype.hasOwnProperty.call(recSrc, rk2)) continue;
        var ro = recSrc[rk2];
        if (!ro || typeof ro.time !== "number" || !isFinite(ro.time) || ro.time <= 0) continue;
        var bsid = String(ro.stageId || rk2.split("@")[0]);
        if (hasStageCatalog && !validStages[bsid]) continue;
        legRecords[rk2] = Object.assign({}, ro, { stageId: bsid });
      }
    } else if (parsed.mejoresTiempos && typeof parsed.mejoresTiempos === "object") {
      for (var mt in parsed.mejoresTiempos) {
        if (!Object.prototype.hasOwnProperty.call(parsed.mejoresTiempos, mt)) continue;
        var tv = parsed.mejoresTiempos[mt];
        if (typeof tv !== "number" || !isFinite(tv) || tv <= 0) continue;
        if (hasStageCatalog && !validStages[mt]) continue;
        var medCalc = (window.CMR.Storage && window.CMR.Storage.computeMedal) ? window.CMR.Storage.computeMedal(mt, tv) : "finished";
        legRecords[mt] = { stageId: mt, time: tv, splits: { s1: null, s2: null }, carId: legCars[0], medal: medCalc, mode: "quick", date: todayStamp() };
      }
    }
    var recCount = Object.keys(legRecords).length;
    if (recCount > 0) recoveredFields.push("Récords válidos (" + recCount + ")");

    var legUnlocked = STARTER_STAGES.slice();
    if (hasV6Career && Array.isArray(parsed.career.unlockedStages)) {
      for (var us = 0; us < parsed.career.unlockedStages.length; us++) {
        var usid = parsed.career.unlockedStages[us];
        if (legUnlocked.indexOf(usid) < 0 && (!hasStageCatalog || validStages[usid])) legUnlocked.push(usid);
      }
    }
    for (var rk3 in legRecords) {
      var stFromRec = legRecords[rk3].stageId;
      if (stFromRec && legUnlocked.indexOf(stFromRec) < 0) legUnlocked.push(stFromRec);
    }
    var legSt = [], legCi = [];
    for (var ui = 0; ui < legUnlocked.length; ui++) {
      if (isCircuitStageId(legUnlocked[ui], validStages)) legCi.push(legUnlocked[ui]);
      else legSt.push(legUnlocked[ui]);
    }

    var diffMap = { "Novato": "easy", "Fácil": "easy", "Profesional": "medium", "Medio": "medium", "Leyenda": "hard", "Difícil": "hard" };
    var legDiff = diffMap[parsed.dificultad] || "medium";
    if (parsed.dificultad) recoveredFields.push("Dificultad (" + legDiff + ")");

    if (!hasV6Career) defaultFields.push("Campeonatos y licencias (0 — no se inventan al migrar)");

    var migrated = {
      gameId: GAME_ID,
      saveVersion: SAVE_VERSION,
      gameVersion: GAME_VERSION,
      createdAt: (hasV6Career && parsed.career.createdAt) || parsed.fecha || baseNow,
      updatedAt: baseNow,
      profile: { name: legName, nationality: legNat, level: legLevel, xp: legXp, license: legLic },
      economy: {
        credits: legCredits,
        totalCreditsEarned: (hasV6Career && parsed.career.stats) ? sanitizeNumber(parsed.career.stats.totalCreditsEarned, legCredits, 0) : legCredits,
        totalCreditsSpent: (hasV6Career && parsed.career.stats) ? sanitizeNumber(parsed.career.stats.totalCreditsSpent, 0, 0) : 0,
        purchaseHistory: (hasV6Career && Array.isArray(parsed.career.purchaseHistory)) ? parsed.career.purchaseHistory : [],
        claimedRewards: (hasV6Career && parsed.career.claimedRewards) ? parsed.career.claimedRewards : {}
      },
      garage: {
        ownedCars: legCars,
        selectedCarId: (hasV6Career && parsed.career.selectedCarId && legCars.indexOf(parsed.career.selectedCarId) >= 0) ? parsed.career.selectedCarId : legCars[0],
        favorites: [],
        setup: null
      },
      progression: {
        unlockedStages: legSt,
        unlockedCircuits: legCi,
        completedTours: (hasV6Career && parsed.career.completedTours) ? parsed.career.completedTours : {},
        tourProgress: (hasV6Career && parsed.career.tourProgress) ? parsed.career.tourProgress : null,
        completedEvents: (hasV6Career && parsed.career.completedEvents) ? parsed.career.completedEvents : {},
        eventResults: {},
        licenseResults: (hasV6Career && parsed.career.licenseResults) ? parsed.career.licenseResults : {},
        medals: { gold: 0, silver: 0, bronze: 0, total: 0 },
        championshipSave: null,
        championshipHistory: []
      },
      statistics: {
        careerStats: (hasV6Career && parsed.career.stats) ? parsed.career.stats : { racesCompleted: sanitizeNumber(parsed.etapasCompletadas, 0, 0), cleanRaces: 0, totalCreditsEarned: legCredits, totalCreditsSpent: 0, championshipsWon: 0 },
        driveStats: {},
        raceHistory: []
      },
      records: legRecords,
      settings: { raceCfg: { difficulty: legDiff } }
    };

    return {
      ok: true,
      isLegacy: true,
      sourceFormat: hasV6Career ? "save_01.txt (v6.0 interino)" : "save_01.txt (formato legado " + (parsed.version || "v5") + ")",
      filename: fname,
      data: migrated,
      summary: summarizeSnapshot(migrated),
      warnings: warnings,
      recoveredFields: recoveredFields,
      defaultFields: defaultFields
    };
  }

  // ------------------------------------------------------------------
  // APLICAR SNAPSHOT A TODOS LOS SISTEMAS DEL JUEGO
  // ------------------------------------------------------------------
  function applySnapshotToGame(snap, sourceInfo) {
    suppressingEvents = true;
    try {
      var allUnlocked = (snap.progression.unlockedStages || []).concat(snap.progression.unlockedCircuits || []);
      for (var i = 0; i < STARTER_STAGES.length; i++) {
        if (allUnlocked.indexOf(STARTER_STAGES[i]) < 0) allUnlocked.push(STARTER_STAGES[i]);
      }

      // 1. Records, favorites, championships, events, driveStats, raceHistory
      writeJson("cmr04_v2_stage_records", snap.records || {});
      writeJson("chrono_v5_favorite_cars", (snap.garage && snap.garage.favorites) || []);
      if (snap.progression.championshipSave) writeJson("cmr04_v2_champ_save", snap.progression.championshipSave);
      else try { localStorage.removeItem("cmr04_v2_champ_save"); } catch (e0) {}
      writeJson("cmr04_v2_champ_history", snap.progression.championshipHistory || []);
      writeJson("cmr04_v2_event_results", snap.progression.eventResults || {});
      if (snap.statistics && snap.statistics.driveStats && Object.keys(snap.statistics.driveStats).length > 0) {
        writeJson("cmr04_v2_drive_stats", snap.statistics.driveStats);
      }
      writeJson(KEY_RACE_HISTORY, (snap.statistics && Array.isArray(snap.statistics.raceHistory)) ? snap.statistics.raceHistory : []);

      // 2. Settings
      var cfg = snap.settings || {};
      if (cfg.raceCfg && typeof cfg.raceCfg === "object") writeJson("chrono_v5_race_settings", cfg.raceCfg);
      if (cfg.gfxQuality) {
        try { localStorage.setItem("cmr04_v2_gfx_quality", String(cfg.gfxQuality)); } catch (e1) {}
      }
      if (cfg.gfxSettings && typeof cfg.gfxSettings === "object") writeJson("chrono_v4_gfx_settings", cfg.gfxSettings);
      if (cfg.musicPrefs && typeof cfg.musicPrefs === "object") writeJson("cmr_music_prefs_v1", cfg.musicPrefs);
      if (cfg.touchMode) {
        try { localStorage.setItem("chrono_v5_touch_mode", String(cfg.touchMode)); } catch (e2) {}
      }
      if (cfg.touchPrefs && typeof cfg.touchPrefs === "object") writeJson("chrono_v526_touch_prefs", cfg.touchPrefs);
      try {
        if (cfg.codriverVoice) localStorage.setItem("chrono_rally_codriver_voice_v2", String(cfg.codriverVoice));
        if (cfg.codriverTiming) localStorage.setItem("chrono_rally_codriver_timing_v1", String(cfg.codriverTiming));
        if (cfg.codriverStyle) localStorage.setItem("chrono_rally_codriver_style_v1", String(cfg.codriverStyle));
      } catch (e3) {}

      // 3. Career (single source of truth)
      var careerPayload = {
        schemaVersion: 6,
        createdAt: snap.createdAt,
        updatedAt: new Date().toISOString(),
        driverName: snap.profile.name,
        nationality: snap.profile.nationality,
        level: snap.profile.level,
        xp: snap.profile.xp,
        license: snap.profile.license,
        credits: snap.economy.credits,
        ownedCars: snap.garage.ownedCars.slice(),
        selectedCarId: snap.garage.selectedCarId,
        unlockedStages: allUnlocked,
        completedTours: snap.progression.completedTours || {},
        tourProgress: snap.progression.tourProgress || null,
        completedEvents: snap.progression.completedEvents || {},
        licenseResults: snap.progression.licenseResults || {},
        purchaseHistory: snap.economy.purchaseHistory || [],
        claimedRewards: snap.economy.claimedRewards || {},
        stats: Object.assign({
          racesCompleted: 0,
          cleanRaces: 0,
          totalCreditsEarned: snap.economy.credits,
          totalCreditsSpent: 0,
          championshipsWon: 0
        }, snap.statistics && snap.statistics.careerStats ? snap.statistics.careerStats : {})
      };
      if (window.CMR.Career && window.CMR.Career.importSnapshot) {
        window.CMR.Career.importSnapshot(careerPayload);
        if (cfg.gameMode && window.CMR.Career.setGameMode) {
          window.CMR.Career.setGameMode(cfg.gameMode === "free" ? "free" : "career");
        }
      } else {
        writeJson("stagemetry_career_v6", careerPayload);
      }

      // 4. Sync live runtime subsystems
      if (window.CMR.Storage && window.CMR.Storage.setDriverName) {
        window.CMR.Storage.setDriverName(snap.profile.name);
      }
      if (window.CMR.CarSpecs && snap.garage.selectedCarId) {
        window.CMR.CarSpecs.setSelectedId(snap.garage.selectedCarId);
      }
      if (window.CMR.GarageSetup) {
        if (window.CMR.GarageSetup.selectCar && snap.garage.selectedCarId) {
          window.CMR.GarageSetup.selectCar(snap.garage.selectedCarId, true);
        }
        if (snap.garage.setup && window.CMR.GarageSetup.setSetup) {
          window.CMR.GarageSetup.setSetup(snap.garage.setup);
        }
      }
      if (window.CMR.VisualFX && window.CMR.VisualFX.updateSettings) {
        var vfxPatch = Object.assign({}, cfg.gfxSettings || {});
        if (cfg.gfxQuality) vfxPatch.quality = cfg.gfxQuality;
        window.CMR.VisualFX.updateSettings(vfxPatch, true);
      }
      if (window.CMR.MusicPlayer && cfg.musicPrefs) {
        if (typeof cfg.musicPrefs.volume === "number") window.CMR.MusicPlayer.setVolume(cfg.musicPrefs.volume);
      }
      if (window.CMR.TouchControls && cfg.touchMode && window.CMR.TouchControls.setMode) {
        window.CMR.TouchControls.setMode(cfg.touchMode);
      }

      // 5. Save envelope & metadata
      var freshSnap = buildSnapshot();
      writeJson(KEY_AUTOSAVE, freshSnap);
      lastSavedIso = freshSnap.updatedAt;
      lastSavedHash = simpleHash(JSON.stringify(Object.assign({}, freshSnap, { updatedAt: "" })));
      var mPatch = { lastAutoSaveAt: lastSavedIso, status: "SAVED", lastError: "" };
      if (sourceInfo) mPatch.lastImport = sourceInfo;
      saveMeta(mPatch);
      setStatus("SAVED");
    } finally {
      suppressingEvents = false;
    }
    if (window.CMR.Menus && window.CMR.Menus.refreshMain) window.CMR.Menus.refreshMain();
    if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("savedata:loaded", snap);
  }

  // ------------------------------------------------------------------
  // DESCARGA JSON
  // ------------------------------------------------------------------
  function downloadSaveData() {
    var snap = buildSnapshot();
    var jsonStr = JSON.stringify(snap, null, 2);
    var fname = "Stagemetry_SaveData_" + todayStamp() + ".json";
    try {
      var blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = fname;
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
      saveMeta({ lastExportAt: new Date().toISOString() });
      return { ok: true, filename: fname };
    } catch (e) {
      return { ok: false, error: (e && e.message) ? e.message : "No se pudo descargar el archivo." };
    }
  }

  // ------------------------------------------------------------------
  // INTERFAZ: STAGEMETRY — SAVE DATA MANAGEMENT
  // ------------------------------------------------------------------
  function setFeedback(tone, msg) {
    panelFeedback = msg ? { tone: tone || "info", msg: msg } : null;
  }

  function renderSaveManagerContent(container, isInline) {
    var curSnap = buildSnapshot();
    var sum = summarizeSnapshot(curSnap);
    var meta = getMeta();
    var backup = getBackup();
    var backupSum = backup ? summarizeSnapshot(backup.data) : null;
    var lastAuto = meta.lastAutoSaveAt || lastSavedIso;
    var lastImp = meta.lastImport;

    var fbHtml = panelFeedback
      ? '<div class="sd-feedback ' + esc(panelFeedback.tone) + '">' + esc(panelFeedback.msg) + '</div>'
      : '';

    var bodyHtml = "";
    if (pendingImport) {
      var pi = pendingImport;
      var ps = pi.summary;
      var warnHtml = pi.warnings.length
        ? '<div class="sd-warn-box"><strong>AVISOS DE VALIDACIÓN</strong><ul>' + pi.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join("") + '</ul></div>'
        : '';
      var migHtml = pi.isLegacy
        ? '<div class="sd-mig-box"><div><strong>RECUPERADO:</strong> ' + esc(pi.recoveredFields.join(", ") || "Ninguno") + '</div>' +
          (pi.defaultFields.length ? '<div><strong>VALORES INICIALES:</strong> ' + esc(pi.defaultFields.join(" · ")) + '</div>' : '') + '</div>'
        : '';
      bodyHtml = [
        '<div class="sd-preview">',
        '  <div class="sd-preview-head">',
        '    <div><small>VISTA PREVIA · ' + esc(pi.sourceFormat) + '</small><h3>' + esc(pi.filename) + '</h3></div>',
        '    <span class="sd-pill info">CONFIRMAR IMPORTACIÓN</span>',
        '  </div>',
        '  <div class="sd-kpis">',
        '    <div><span>PILOTO</span><strong>' + esc(ps.name) + '</strong></div>',
        '    <div><span>NACIONALIDAD</span><strong>' + esc(ps.nationality) + '</strong></div>',
        '    <div><span>NIVEL / LIC</span><strong>LVL ' + ps.level + ' · ' + esc(ps.license) + '</strong></div>',
        '    <div><span>CRÉDITOS</span><strong class="sc">' + formatSC(ps.credits) + '</strong></div>',
        '    <div><span>AUTOS</span><strong>' + ps.ownedCars + '</strong></div>',
        '    <div><span>PISTAS / CIRC</span><strong>' + ps.unlockedStages + ' / ' + ps.unlockedCircuits + '</strong></div>',
        '    <div><span>CAMPEONATOS</span><strong>' + ps.championships + '</strong></div>',
        '    <div><span>RÉCORDS</span><strong>' + ps.records + '</strong></div>',
        '  </div>',
        migHtml,
        warnHtml,
        '  <p class="sd-confirm-note">Se creará automáticamente una copia de seguridad de tu partida actual antes de reemplazarla.</p>',
        '  <div class="sd-actions">',
        '    <button type="button" class="cr6-btn accent" id="sd-confirm-import">CONFIRMAR E IMPORTAR</button>',
        '    <button type="button" class="cr6-btn" id="sd-cancel-import">CANCELAR</button>',
        '  </div>',
        '</div>'
      ].join("\n");
    } else if (pendingAction) {
      var pa = pendingAction;
      bodyHtml = [
        '<div class="sd-preview">',
        '  <div class="sd-preview-head">',
        '    <div><small>CONFIRMACIÓN REQUERIDA</small><h3>' + esc(pa.title) + '</h3></div>',
        '  </div>',
        '  <p class="sd-confirm-note">' + esc(pa.desc) + '</p>',
        '  <div class="sd-actions">',
        '    <button type="button" class="cr6-btn accent" id="sd-confirm-action">' + esc(pa.confirmLabel || "CONFIRMAR") + '</button>',
        '    <button type="button" class="cr6-btn" id="sd-cancel-action">CANCELAR</button>',
        '  </div>',
        '</div>'
      ].join("\n");
    } else {
      bodyHtml = [
        '<div class="sd-kpis">',
        '  <div><span>PERFIL ACTUAL</span><strong>' + esc(sum.name) + '</strong></div>',
        '  <div><span>ÚLTIMO GUARDADO</span><strong id="sd-last-saved">' + esc(formatDateTime(lastAuto || meta.lastManualSaveAt)) + '</strong></div>',
        '  <div><span>NIVEL</span><strong>LVL ' + sum.level + ' · ' + esc(sum.license) + '</strong></div>',
        '  <div><span>CRÉDITOS</span><strong class="sc">' + formatSC(sum.credits) + '</strong></div>',
        '  <div><span>AUTOS ADQUIRIDOS</span><strong>' + sum.ownedCars + '</strong></div>',
        '  <div><span>CAMPEONATOS</span><strong>' + sum.championships + '</strong></div>',
        '</div>',
        '<div class="sd-states-grid">',
        '  <div class="sd-state-card active"><small>PARTIDA ACTUAL</small><strong>' + esc(sum.name) + ' · LVL ' + sum.level + '</strong><span>' + formatSC(sum.credits) + ' · ' + sum.ownedCars + ' autos · ' + sum.records + ' récords</span></div>',
        '  <div class="sd-state-card"><small>ÚLTIMO GUARDADO AUTOMÁTICO</small><strong>' + esc(formatDateTime(lastAuto)) + '</strong><span>Estado: ' + esc(saveStatus) + (lastErrorMsg ? (' · ' + esc(lastErrorMsg)) : '') + '</span></div>',
        '  <div class="sd-state-card"><small>ARCHIVO SAVE DATA IMPORTADO</small><strong>' + (lastImp ? esc(lastImp.filename) : 'Ninguno') + '</strong><span>' + (lastImp ? (esc(formatDateTime(lastImp.importedAt)) + ' · ' + esc(lastImp.sourceFormat || '')) : 'Sin importaciones previas') + '</span></div>',
        '  <div class="sd-state-card' + (backup ? ' has-bk' : '') + '"><small>COPIA DE SEGURIDAD (BACKUP)</small><strong>' + (backup ? esc(formatDateTime(backup.createdAt)) : 'Sin copia guardada') + '</strong><span>' + (backup && backupSum ? (esc(backup.reason) + ' · ' + esc(backupSum.name) + ' · ' + formatSC(backupSum.credits)) : 'Usá BACKUP CURRENT SAVE o importá un archivo') + '</span></div>',
        '</div>',
        '<div class="sd-actions">',
        '  <button type="button" class="cr6-btn accent" id="sd-btn-save">SAVE GAME</button>',
        '  <button type="button" class="cr6-btn" id="sd-btn-download">DOWNLOAD SAVE DATA</button>',
        '  <label class="cr6-btn" style="cursor:pointer;">LOAD SAVE DATA<input type="file" id="sd-input-load" accept=".json,.txt,application/json,text/plain" style="display:none;" /></label>',
        '  <button type="button" class="cr6-btn" id="sd-btn-backup">BACKUP CURRENT SAVE</button>',
        '  <button type="button" class="cr6-btn' + (backup ? '' : ' dim') + '" id="sd-btn-restore"' + (backup ? '' : ' disabled') + '>RESTORE BACKUP</button>',
        '</div>',
        '<p class="sd-hint">El guardado automático está activo. Los archivos descargados contienen únicamente datos de progreso y configuración (formato JSON v1). También se admite importar archivos legados <code>save_01.txt</code>.</p>'
      ].join("\n");
    }

    container.innerHTML = [
      '<div class="sd-card' + (isInline ? ' inline' : '') + '">',
      '  <div class="sd-head">',
      '    <div><div class="sd-kicker">STAGEMETRY</div><h2>SAVE DATA MANAGEMENT</h2></div>',
      '    <div class="sd-head-r">',
      '      <span id="sd-status-pill" class="sd-pill ' + saveStatus.toLowerCase() + '">' + saveStatus + '</span>',
      (!isInline ? '      <button type="button" class="cr6-btn sm" id="sd-btn-close">CERRAR [ESC]</button>' : ''),
      '    </div>',
      '  </div>',
      '  ' + fbHtml,
      '  ' + bodyHtml,
      '</div>'
    ].join("\n");

    var rerender = function () { renderSaveManagerContent(container, isInline); };

    var closeBtn = container.querySelector("#sd-btn-close");
    if (closeBtn) closeBtn.onclick = closePanel;

    var saveBtn = container.querySelector("#sd-btn-save");
    if (saveBtn) saveBtn.onclick = function () {
      var r = performSave(true);
      setFeedback(r.ok ? "ok" : "err", r.ok ? "Partida guardada correctamente en este dispositivo." : ("Error al guardar: " + r.error));
      rerender();
    };

    var dlBtn = container.querySelector("#sd-btn-download");
    if (dlBtn) dlBtn.onclick = function () {
      performSave(true);
      var r = downloadSaveData();
      setFeedback(r.ok ? "ok" : "err", r.ok ? ("Archivo descargado: " + r.filename) : r.error);
      rerender();
    };

    var loadInp = container.querySelector("#sd-input-load");
    if (loadInp) loadInp.onchange = function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        setFeedback("err", "El archivo supera el tamaño máximo permitido (5 MB).");
        rerender();
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var res = parseAndValidateImport(String(reader.result || ""), file.name);
        if (!res.ok) {
          setFeedback("err", res.error);
          pendingImport = null;
        } else {
          setFeedback(null, "");
          pendingImport = res;
        }
        rerender();
      };
      reader.onerror = function () {
        setFeedback("err", "No se pudo leer el archivo seleccionado.");
        rerender();
      };
      reader.readAsText(file);
    };

    var bkBtn = container.querySelector("#sd-btn-backup");
    if (bkBtn) bkBtn.onclick = function () {
      var r = createBackup("Copia manual", false);
      if (r.needsConfirm) {
        pendingAction = {
          type: "overwrite_backup",
          title: "¿REEMPLAZAR COPIA DE SEGURIDAD?",
          desc: "Ya existe una copia de seguridad válida del " + formatDateTime(r.existing.createdAt) + " (" + r.existing.reason + "). Si continuás, se sobrescribirá con tu partida actual.",
          confirmLabel: "SÍ, REEMPLAZAR",
          onConfirm: function () {
            var r2 = createBackup("Copia manual", true);
            setFeedback(r2.ok ? "ok" : "err", r2.ok ? "Copia de seguridad actualizada." : r2.error);
          }
        };
      } else {
        setFeedback(r.ok ? "ok" : "err", r.ok ? "Copia de seguridad creada correctamente." : r.error);
      }
      rerender();
    };

    var restBtn = container.querySelector("#sd-btn-restore");
    if (restBtn && backup) restBtn.onclick = function () {
      var bs = summarizeSnapshot(backup.data);
      pendingAction = {
        type: "restore_backup",
        title: "¿RESTAURAR COPIA DE SEGURIDAD?",
        desc: "Se restaurará la copia del " + formatDateTime(backup.createdAt) + " (" + bs.name + " · LVL " + bs.level + " · " + formatSC(bs.credits) + " · " + bs.ownedCars + " autos). Los cambios no guardados desde entonces se reemplazarán.",
        confirmLabel: "RESTAURAR BACKUP",
        onConfirm: function () {
          applySnapshotToGame(backup.data, { filename: "Backup (" + formatDateTime(backup.createdAt) + ")", importedAt: new Date().toISOString(), sourceFormat: "Copia de seguridad" });
          setFeedback("ok", "Copia de seguridad restaurada correctamente.");
        }
      };
      rerender();
    };

    var cImp = container.querySelector("#sd-confirm-import");
    if (cImp && pendingImport) cImp.onclick = function () {
      var chosen = pendingImport;
      pendingImport = null;
      createBackup("Antes de importar " + chosen.filename, true);
      applySnapshotToGame(chosen.data, { filename: chosen.filename, importedAt: new Date().toISOString(), sourceFormat: chosen.sourceFormat });
      setFeedback("ok", "Partida cargada correctamente desde " + chosen.filename + ". Se guardó un backup previo de tu partida anterior.");
      if (window.CMR.CareerUI && window.CMR.CareerUI.notify) {
        window.CMR.CareerUI.notify("SAVE DATA CARGADO", "Se restauró " + chosen.summary.name + " · " + formatSC(chosen.summary.credits));
      }
      rerender();
    };

    var xImp = container.querySelector("#sd-cancel-import");
    if (xImp) xImp.onclick = function () {
      pendingImport = null;
      setFeedback("info", "Importación cancelada. Tu partida actual no fue modificada.");
      rerender();
    };

    var cAct = container.querySelector("#sd-confirm-action");
    if (cAct && pendingAction) cAct.onclick = function () {
      var fn = pendingAction.onConfirm;
      pendingAction = null;
      if (fn) fn();
      rerender();
    };

    var xAct = container.querySelector("#sd-cancel-action");
    if (xAct) xAct.onclick = function () {
      pendingAction = null;
      rerender();
    };
  }

  function openPanel() {
    if (!panelEl) {
      panelEl = document.createElement("div");
      panelEl.id = "cmr-save-overlay";
      panelEl.className = "sd-backdrop";
      panelEl.addEventListener("click", function (ev) {
        if (ev.target === panelEl) closePanel();
      });
      document.body.appendChild(panelEl);
    }
    pendingImport = null;
    pendingAction = null;
    panelFeedback = null;
    panelOpen = true;
    renderSaveManagerContent(panelEl, false);
    panelEl.classList.add("open");
  }

  function closePanel() {
    if (!panelOpen) return;
    panelOpen = false;
    pendingImport = null;
    pendingAction = null;
    if (panelEl) panelEl.classList.remove("open");
  }

  function togglePanel() {
    if (panelOpen) closePanel();
    else openPanel();
  }

  function mountInline(containerEl) {
    if (!containerEl) return;
    renderSaveManagerContent(containerEl, true);
  }

  // API retrocompatible para funciones antiguas
  function loadLegacy() { return readJson(KEY_LEGACY, {}); }
  function saveLegacy(data) { return writeJson(KEY_LEGACY, data).ok; }

  // ------------------------------------------------------------------
  // INICIALIZACIÓN Y EVENTOS DE AUTO-GUARDADO
  // ------------------------------------------------------------------
  (function initMeta() {
    var m = getMeta();
    lastSavedIso = m.lastAutoSaveAt || m.lastManualSaveAt || null;
    saveStatus = m.status === "ERROR" ? "ERROR" : "SAVED";
    lastErrorMsg = m.lastError || "";
  })();

  if (window.CMR.Events && window.CMR.Events.on) {
    var autoEvents = [
      "career:updated",
      "career:carPurchased",
      "career:modeChanged",
      "storage:recordUpdated",
      "storage:favoritesChanged",
      "settings:difficultyChanged",
      "settings:lapsChanged",
      "gfx:settingsChanged",
      "vehicle:changed",
      "championship:finished"
    ];
    for (var ei = 0; ei < autoEvents.length; ei++) {
      window.CMR.Events.on(autoEvents[ei], function () { scheduleAutoSave(false); });
    }
    window.CMR.Events.on("menu:sectionChanged", function () {
      if (dirty) performSave(false);
    });
    window.CMR.Events.on("stage:finish", function (ev) {
      if (ev && ev.stageId) {
        var st = ev.stageDef || (window.CMR.StageData && window.CMR.StageData.getStageById ? window.CMR.StageData.getStageById(ev.stageId) : null);
        var med = (window.CMR.Storage && window.CMR.Storage.computeMedal) ? window.CMR.Storage.computeMedal(ev.stageId, ev.time || 0) : "finished";
        appendRaceHistory({
          stageId: ev.stageId,
          stageName: st ? st.name : ev.stageId,
          time: +(ev.time || 0).toFixed(2),
          carId: (window.CMR.CarSpecs && window.CMR.CarSpecs.getSelectedId) ? window.CMR.CarSpecs.getSelectedId() : STARTER_CAR_ID,
          medal: med,
          isCircuit: !!(st && (st.isCircuit || st.closed)),
          date: new Date().toISOString()
        });
      }
      scheduleAutoSave(false);
    });
    window.CMR.Events.on("save:error", function (info) {
      setStatus("ERROR", (info && info.error) ? info.error : "Error al escribir en localStorage.");
    });
    window.CMR.Events.on("engine:ready", function () {
      setTimeout(function () { performSave(false); }, 600);
    });
  }

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && dirty) performSave(false);
  });
  window.addEventListener("pagehide", function () {
    if (dirty) performSave(false);
  });
  window.addEventListener("beforeunload", function () {
    if (dirty) performSave(false);
  });

  window.addEventListener("keydown", function (e) {
    if (!e.repeat && e.code === "F10") {
      e.preventDefault();
      togglePanel();
    }
  });

  window.CMR.SaveManager = {
    GAME_ID: GAME_ID,
    SAVE_VERSION: SAVE_VERSION,
    GAME_VERSION: GAME_VERSION,
    load: loadLegacy,
    save: saveLegacy,
    saveNow: function (manual) { return performSave(!!manual); },
    scheduleAutoSave: scheduleAutoSave,
    buildSnapshot: buildSnapshot,
    downloadSaveData: downloadSaveData,
    exportToTxtFile: downloadSaveData, // alias retrocompatible
    parseAndValidateImport: parseAndValidateImport,
    applySnapshotToGame: applySnapshotToGame,
    importFromTxtContent: function (text, filename) {
      var res = parseAndValidateImport(text, filename || "save_01.txt");
      if (!res.ok) throw new Error(res.error);
      createBackup("Antes de importar", true);
      applySnapshotToGame(res.data, { filename: res.filename, importedAt: new Date().toISOString(), sourceFormat: res.sourceFormat });
      return res.data;
    },
    getBackup: getBackup,
    createBackup: createBackup,
    getMeta: getMeta,
    getStatus: function () { return { status: saveStatus, lastSavedAt: lastSavedIso, error: lastErrorMsg }; },
    openPanel: openPanel,
    closePanel: closePanel,
    togglePanel: togglePanel,
    mountInline: mountInline,
    isPanelOpen: function () { return panelOpen; }
  };
})();
