/* ==========================================================
   CMR 04 PRO v2 — Registry Plug-and-Play (Arquitectura Modular)
   - Recibe registros declarativos desde:
     00_SISTEMA/, 01_MODOS_DE_JUEGO/, 02_GARAJE_Y_AUTOS/,
     03_PAISES_Y_TRAMOS/, 04_MECANICA_Y_DANOS/, 05_PARTIDAS_GUARDADAS/
   - Valida y completa valores por defecto para que agregar un
     tramo o un auto nuevo JAMÁS rompa el motor.
   - Conecta automáticamente las fichas modulares con los módulos
     del motor (StageData, CarSpecs, DamageSystem, CoDriver).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var state = {
    systemConfig: null,
    driverProfile: null,
    instructions: null,
    modes: { career: null, championship: null, quickStage: null },
    cars: [],
    carsById: {},
    workshopConfig: null,
    countries: {},
    stages: [],
    stageVariants: [],
    stagesById: {},
    paceNotesByCountry: {},
    paceNotesByStage: {},
    mechanics: { vehicleHealth: null, servicePark: null, penalties: null },
    loadWarnings: []
  };

  function warn(scope, msg, err) {
    var line = "[" + scope + "] " + msg + (err && err.message ? " (" + err.message + ")" : "");
    state.loadWarnings.push(line);
    console.warn("[CMR Registry]", line);
  }

  function registerSystemConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    state.systemConfig = Object.assign({}, state.systemConfig || {}, cfg);
  }

  function registerDriverProfile(profile) {
    if (!profile || typeof profile !== "object") return;
    state.driverProfile = Object.assign({}, state.driverProfile || {}, profile);
  }

  function registerInstructions(doc) {
    if (!doc || typeof doc !== "object") return;
    state.instructions = doc;
  }

  function registerGameMode(key, def) {
    if (!key || !def) return;
    state.modes[key] = def;
  }

  function registerWorkshopConfig(cfg) {
    if (!cfg || typeof cfg !== "object") return;
    state.workshopConfig = cfg;
  }

  function registerMechanics(key, def) {
    if (!key || !def) return;
    state.mechanics[key] = def;
  }

  // Registro seguro de País personalizado (opcional: podés agregar Reino Unido o Japón!)
  function registerCountry(countryDef) {
    try {
      if (!countryDef || !countryDef.id) {
        warn("Country", "País ignorado: falta el campo obligatorio 'id'.");
        return false;
      }
      var c = Object.assign({
        name: countryDef.id.toUpperCase(),
        flag: countryDef.id.slice(0, 2).toUpperCase(),
        surface: "gravel",
        setupPreset: "gravel",
        terrainTint: [0.42, 0.48, 0.30],
        shoulderTint: [0.58, 0.48, 0.32],
        treeStyle: "nordic",
        edgeStyle: "stakes",
        roadHalfWidth: 5.8,
        wallLimit: 13.0
      }, countryDef);
      state.countries[c.id] = c;
      if (window.CMR.StageData && window.CMR.StageData.COUNTRIES) {
        window.CMR.StageData.COUNTRIES[c.id] = c;
      }
      return true;
    } catch (e) {
      warn("Country", "Error registrando país", e);
      return false;
    }
  }

  // Registro seguro de Tramo individual desde 03_PAISES_Y_TRAMOS/
  // Acepta formato estándar ({ id, country, code, name, segments: [...] })
  // o nombres en español ({ id, pais, codigo, nombre, segmentos: [...], tiempos: { oro, plata, bronce } })!
  function registerStage(raw) {
    try {
      if (!raw || typeof raw !== "object" || !raw.id) {
        warn("Stage", "Tramo ignorado: falta el campo obligatorio 'id'.");
        return false;
      }
      var segs = raw.segments || raw.segmentos;
      var isCircuitRaw = !!(raw.closed || raw.isCircuit);
      var hasCtrlPts = Array.isArray(raw.controlPoints) && raw.controlPoints.length >= 6;
      if ((!Array.isArray(segs) || segs.length < 2) && !(isCircuitRaw && hasCtrlPts)) {
        warn("Stage:" + raw.id, "Tramo ignorado: debe incluir un array 'segments' con al menos 2 sectores (o 'controlPoints' en circuito cerrado).");
        return false;
      }
      if (!Array.isArray(segs)) segs = [];

      var ttRaw = raw.targetTimes || raw.tiempos || {};
      var normalizedMeta = Object.assign({}, raw, {
        id: String(raw.id),
        country: raw.country || raw.pais || "finland",
        code: raw.code || raw.codigo || String(raw.id).toUpperCase(),
        name: raw.name || raw.nombre || "CUSTOM STAGE",
        subtitle: raw.subtitle || raw.subtitulo || "Tramo Modular Rally",
        defaultWeather: raw.defaultWeather || raw.climaDefault || "day",
        fords: raw.fords || raw.vados || [],
        icePatches: raw.icePatches || raw.placasHielo || [],
        seed: (raw.seed !== undefined) ? raw.seed : 77,
        targetTimes: {
          gold:   ttRaw.gold   ?? ttRaw.oro    ?? 175,
          silver: ttRaw.silver ?? ttRaw.plata  ?? 202,
          bronze: ttRaw.bronze ?? ttRaw.bronce ?? 235
        }
      });
      delete normalizedMeta.segments;
      delete normalizedMeta.segmentos;

      var entry = { meta: normalizedMeta, segments: segs };
      if (state.stagesById[normalizedMeta.id]) {
        for (var i = 0; i < state.stages.length; i++) {
          if (state.stages[i].meta.id === normalizedMeta.id) {
            state.stages[i] = entry;
            break;
          }
        }
      } else {
        state.stages.push(entry);
      }
      state.stagesById[normalizedMeta.id] = entry;

      // Si StageData ya fue cargado (ej. hot-register), integrarlo inmediatamente!
      if (window.CMR.StageData && window.CMR.StageData.registerExternalStage) {
        window.CMR.StageData.registerExternalStage(entry.meta, entry.segments);
      }
      return true;
    } catch (e) {
      warn("Stage", "Error validando tramo modular", e);
      return false;
    }
  }

  // v5.5 — Tramo derivado de una ruta maestra: la misma ruta al revés (reverse) o un recorte (slice).
  // { id, base, reverse?, slice?: [segInicio, segFin], name, code, subtitle, defaultWeather, variant }
  function registerStageVariant(def) {
    try {
      if (!def || !def.id || !def.base) {
        warn("StageVariant", "Tramo derivado ignorado: faltan 'id' o 'base'.");
        return false;
      }
      var entry = Object.assign({}, def, { id: String(def.id), base: String(def.base) });
      var replaced = false;
      for (var i = 0; i < state.stageVariants.length; i++) {
        if (state.stageVariants[i].id === entry.id) { state.stageVariants[i] = entry; replaced = true; break; }
      }
      if (!replaced) state.stageVariants.push(entry);
      if (window.CMR.StageData && window.CMR.StageData.registerStageVariant) {
        window.CMR.StageData.registerStageVariant(entry);
      }
      return true;
    } catch (e) {
      warn("StageVariant", "Error registrando tramo derivado", e);
      return false;
    }
  }

  // Registro seguro de Notas de Copiloto por país o tramo
  function registerPaceNotes(def) {
    try {
      if (!def || typeof def !== "object") return false;
      if (def.stageId) {
        state.paceNotesByStage[def.stageId] = def;
      } else if (def.country) {
        state.paceNotesByCountry[def.country] = def;
      }
      return true;
    } catch (e) {
      warn("PaceNotes", "Error registrando notas del copiloto", e);
      return false;
    }
  }

  // Registro seguro de Auto modular desde 02_GARAJE_Y_AUTOS/
  // Preserva 100% las especificaciones reales de los 11 autos y completa defaults para autos nuevos!
  function registerCar(carDef) {
    try {
      if (!carDef || typeof carDef !== "object" || !carDef.id) {
        warn("Car", "Auto ignorado: falta el campo obligatorio 'id'.");
        return false;
      }
      var normalized = Object.assign({
        id: String(carDef.id),
        name: carDef.name || carDef.nombre || String(carDef.id).toUpperCase(),
        team: carDef.team || "PRIVATEER RALLY TEAM",
        number: carDef.number || "99",
        category: carDef.category || carDef.categoria || "wrc",
        categoryLabel: carDef.categoryLabel || "CUSTOM RALLY",
        specialtyBadge: carDef.specialtyBadge || "RALLY PRO",
        speedSummary: carDef.speedSummary || "Asf ~195 • Grv ~160 • Nve ~145 km/h",
        description: carDef.description || carDef.descripcion || "Vehículo modular registrado desde src/data/cars/.",
        mass: carDef.mass || carDef.massKg || carDef.pesoKg || 1230,
        peakTorque: carDef.peakTorque || carDef.torqueNm || 490,
        peakTorqueRpm: carDef.peakTorqueRpm || 4200,
        frontDriveBias: (carDef.frontDriveBias !== undefined) ? carDef.frontDriveBias : 0.45,
        finalDrive: carDef.finalDrive || 4.10,
        gearRatios: Array.isArray(carDef.gearRatios) ? carDef.gearRatios : [3.35, 2.30, 1.68, 1.28, 0.99, 0.80],
        suspStiffness: carDef.suspStiffness || 40000,
        suspDamping: carDef.suspDamping || 4100,
        suspRestLength: carDef.suspRestLength || 0.39,
        brakeForce: carDef.brakeForce || 16200,
        tireGripMult: carDef.tireGripMult || 1.0,
        redlineRpm: carDef.redlineRpm || 7500,
        maxRpm: carDef.maxRpm || 8000,
        dragArea: carDef.dragArea || 0.68,
        downforceArea: carDef.downforceArea || 0.95,
        maxSteerAngle: carDef.maxSteerAngle || 0.56,
        colorPrimary: carDef.colorPrimary ?? carDef.colorHex ?? 0x1e40af,
        colorSecondary: carDef.colorSecondary ?? 0xf8fafc,
        colorAccent: carDef.colorAccent ?? carDef.accentHex ?? 0xfacc15,
        colorRim: carDef.colorRim ?? 0xe2e8f0,
        colorFlap: carDef.colorFlap ?? 0xdc2626,
        liveryStyle: carDef.liveryStyle || "ford_blue"
      }, carDef);

      // v6.2.13 — Etiqueta extensible de colaborador/piloto: "Nombre Auto | Colaborador"
      var collabLabel = String(normalized.collab || normalized.featuredBy || "").trim();
      var rawBaseName = String(normalized.baseName || normalized.name || "").trim();
      normalized.baseName = rawBaseName;
      if (collabLabel) {
        normalized.collab = collabLabel;
        if (rawBaseName.toLowerCase().indexOf("| " + collabLabel.toLowerCase()) < 0) {
          normalized.name = rawBaseName + " | " + collabLabel;
        }
      }

      if (state.carsById[normalized.id]) {
        for (var i = 0; i < state.cars.length; i++) {
          if (state.cars[i].id === normalized.id) {
            state.cars[i] = normalized;
            break;
          }
        }
      } else {
        state.cars.push(normalized);
      }
      state.carsById[normalized.id] = normalized;

      if (window.CMR.CarSpecs && window.CMR.CarSpecs.registerExternalCar) {
        window.CMR.CarSpecs.registerExternalCar(normalized);
      }
      return true;
    } catch (e) {
      warn("Car", "Error validando auto modular", e);
      return false;
    }
  }

  // Sincronización automática cuando el motor inicia
  function syncWithEngine() {
    if (state.systemConfig && window.CMR.Config) {
      window.CMR.Config.modular = state.systemConfig;
    }
  }

  if (window.CMR.Events && window.CMR.Events.on) {
    window.CMR.Events.on("engine:ready", syncWithEngine);
  }

  window.CMR.Registry = {
    registerSystemConfig: registerSystemConfig,
    registerDriverProfile: registerDriverProfile,
    registerInstructions: registerInstructions,
    registerGameMode: registerGameMode,
    registerWorkshopConfig: registerWorkshopConfig,
    registerMechanics: registerMechanics,
    registerCountry: registerCountry,
    registerStage: registerStage,
    registerStageVariant: registerStageVariant,
    getRegisteredStageVariants: function () { return state.stageVariants.slice(); },
    registerPaceNotes: registerPaceNotes,
    registerPacenotes: function (countryOrDef, maybeDef) {
      if (typeof countryOrDef === "string") {
        var obj = Object.assign({ country: countryOrDef }, (maybeDef && typeof maybeDef === "object") ? maybeDef : {});
        return registerPaceNotes(obj);
      }
      return registerPaceNotes(countryOrDef);
    },
    registerCar: registerCar,
    syncWithEngine: syncWithEngine,
    getSystemConfig: function () { return state.systemConfig; },
    getDriverProfile: function () { return state.driverProfile; },
    getInstructions: function () { return state.instructions; },
    getModes: function () { return state.modes; },
    getCars: function () { return state.cars.slice(); },
    getCarById: function (id) { return state.carsById[id] || null; },
    getWorkshopConfig: function () { return state.workshopConfig; },
    getCountries: function () { return state.countries; },
    getRegisteredStages: function () { return state.stages.slice(); },
    getPaceNotesFor: function (stageId, countryId) {
      return state.paceNotesByStage[stageId] || state.paceNotesByCountry[countryId] || null;
    },
    getMechanics: function () { return state.mechanics; },
    getWarnings: function () { return state.loadWarnings.slice(); }
  };
})();
