/* ==========================================================
   Stagemetry v5.4 — Niveles gráficos: Bajo, Medio, Alto y Ultra
   Cada nivel fija de verdad resolución, sombras, distancia de
   dibujado, vegetación, partículas y público.
   Los identificadores guardados (LOW / MEDIUM / HIGH) no cambian;
   ULTRA es nuevo.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var ORDER = ["LOW", "MEDIUM", "HIGH", "ULTRA"];

  var PROFILES = {
    LOW: {
      id: "LOW", label: "BAJO",
      pixelRatioMax: 0.70, shadows: false, shadowLevel: "OFF", shadowMapSize: 512, shadowRange: 20, softShadows: false,
      drawDistance: "LOW", sceneryDist: 340, cullRadius: 380,
      vegetationDensity: 35, particlesLevel: 50, particleEmit: 0.35,
      crowdDensity: 0.35, sunGlare: false, envReflections: false, normalMaps: false,
      // v5.5 — recortes propios del nivel Bajo (y del celular)
      simpleMaterials: true, decorLights: false, flareLights: 1, maxPhotographers: 9,
      helicopter: false, ruralLife: false, activityHubs: false,
      // v6.2.39 — presupuesto numérico estricto
      maxPointLights: 1, maxDrawCalls: 140, maxTriangles: 110000,
      farDay: 480, farAdverse: 410,
      rainMax: 350, snowMax: 280, maxPuffs: 90, maxChips: 45, maxPointPx: 110,
      grassDist: 95, propSmallDist: 160, shadowCasterDist: 0
    },
    MEDIUM: {
      id: "MEDIUM", label: "MEDIO",
      pixelRatioMax: 0.90, shadows: true, shadowLevel: "LOW", shadowMapSize: 512, shadowRange: 26, softShadows: false,
      drawDistance: "MEDIUM", sceneryDist: 480, cullRadius: 520,
      vegetationDensity: 70, particlesLevel: 50, particleEmit: 0.68,
      crowdDensity: 0.65, sunGlare: true, envReflections: true, normalMaps: false,
      maxPointLights: 2, maxDrawCalls: 220, maxTriangles: 200000,
      farDay: 640, farAdverse: 540,
      rainMax: 650, snowMax: 520, maxPuffs: 150, maxChips: 80, maxPointPx: 145,
      grassDist: 145, propSmallDist: 220, shadowCasterDist: 55
    },
    HIGH: {
      id: "HIGH", label: "ALTO",
      pixelRatioMax: 1.25, shadows: true, shadowLevel: "MEDIUM", shadowMapSize: 1024, shadowRange: 36, softShadows: false,
      drawDistance: "HIGH", sceneryDist: 640, cullRadius: 680,
      vegetationDensity: 100, particlesLevel: 100, particleEmit: 1.0,
      crowdDensity: 1.0, sunGlare: true, envReflections: true, normalMaps: true,
      maxPointLights: 4, maxDrawCalls: 310, maxTriangles: 320000,
      farDay: 840, farAdverse: 700,
      rainMax: 1000, snowMax: 800, maxPuffs: 220, maxChips: 120, maxPointPx: 175,
      grassDist: 190, propSmallDist: 280, shadowCasterDist: 70
    },
    ULTRA: {
      id: "ULTRA", label: "ULTRA",
      pixelRatioMax: 2.00, shadows: true, shadowLevel: "HIGH", shadowMapSize: 2048, shadowRange: 44, softShadows: true,
      drawDistance: "ULTRA", sceneryDist: 780, cullRadius: 840,
      vegetationDensity: 100, particlesLevel: 100, particleEmit: 1.0,
      crowdDensity: 1.0, sunGlare: true, envReflections: true, normalMaps: true,
      maxPointLights: 4, maxDrawCalls: 380, maxTriangles: 420000,
      farDay: 1020, farAdverse: 840,
      rainMax: 1300, snowMax: 1000, maxPuffs: 260, maxChips: 150, maxPointPx: 195,
      grassDist: 230, propSmallDist: 340, shadowCasterDist: 85
    }
  };

  function get(id) { return PROFILES[id] || PROFILES.HIGH; }

  // v5.5 — Qué trae cada nivel además de lo de arriba (los que no lo nombran van completos).
  var EXTRA_DEFAULTS = {
    simpleMaterials: false, decorLights: true, flareLights: 6, maxPhotographers: 999,
    helicopter: true, ruralLife: true, activityHubs: true
  };

  // Regla pura (se prueba sola): celular o tablet = puntero grueso o pantalla de menos de 900 px.
  function looksMobile(coarsePointer, viewportWidth) {
    return !!coarsePointer || (typeof viewportWidth === "number" && viewportWidth > 0 && viewportWidth < 900);
  }
  // Nivel con el que arranca el juego: lo guardado manda; si no hay nada, Bajo en celular y Alto en el resto.
  function startQuality(saved, mobile) {
    if (ORDER.indexOf(saved) >= 0) return saved;
    return mobile ? "LOW" : "HIGH";
  }
  // Paso de la física: 120 veces por segundo en modo liviano, 240 en el resto.
  function physicsStep(lite) {
    return lite ? { fixedDt: 1 / 120, maxSubsteps: 4 } : { fixedDt: 1 / 240, maxSubsteps: 10 };
  }

  var mobileDevice = false;
  var devMem = 0;
  var hwCores = 0;
  var dynamicPerfTier = 0; // 0 = óptimo, 1 = alivio leve (<48fps), 2 = alivio fuerte (<39fps)
  var effCache = {};

  function inferFallbackMobileTier() {
    if (devMem > 0 && devMem <= 4) return "low";
    if (devMem === 0 && hwCores > 0 && hwCores <= 6) return "low";
    return "mid";
  }

  var forcedGpuTier = "";
  var gpuTier = "mid"; // "low" (Mali-G52/Adreno 610/PowerVR) | "mid" | "high"
  try {
    var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    mobileDevice = looksMobile(coarse, window.innerWidth);
    devMem = (typeof navigator !== "undefined" && navigator.deviceMemory) ? navigator.deviceMemory : 0;
    hwCores = (typeof navigator !== "undefined" && navigator.hardwareConcurrency) ? navigator.hardwareConcurrency : 0;
    gpuTier = mobileDevice ? inferFallbackMobileTier() : "mid";
    if (typeof URLSearchParams !== "undefined") {
      var qpSp = new URLSearchParams(window.location.search || "");
      if (qpSp.get("perf") === "1") {
        var tOv = String(qpSp.get("tier") || "").toLowerCase();
        if (tOv === "low" || tOv === "mid" || tOv === "high") {
          forcedGpuTier = tOv;
          gpuTier = forcedGpuTier;
        }
      }
    }
  } catch (eDev) {}

  var LOW_GPU_RE = /(mali-g52|mali-g57\s*mc[12]\b|mali-g31|mali-g51|mali-t7|mali-t8|mali-400|mali-450|adreno[\s(tm)]*[345]\d\d|adreno[\s(tm)]*61[0-9]|adreno[\s(tm)]*62\d|powervr|sgx|ge8320|img8322)/i;
  var HIGH_GPU_RE = /(adreno[\s(tm)]*(?:65\d|66\d|7\d\d|8\d\d)|mali-g7[789]|mali-g71\d|mali-g615|immortalis|apple gpu|xclipse)/i;

  function invalidateBudgetCache() {
    effCache = {};
  }

  function copyProps(dst, src) {
    for (var k in src) {
      if (Object.prototype.hasOwnProperty.call(src, k)) dst[k] = src[k];
    }
  }

  // v6.2.41 — Overrides estrictos por tier móvil y nivel dinámico (cacheados para 0 allocaciones/frame)
  var MOBILE_LOW_OVERRIDES = {
    LOW: {
      pixelRatioMax: 0.68, shadows: false, shadowLevel: "OFF", shadowMapSize: 512, shadowRange: 20, softShadows: false, shadowCasterDist: 0,
      simpleMaterials: true, normalMaps: false, envReflections: false,
      maxPointLights: 1, decorLights: false, flareLights: 1,
      ruralLife: false, activityHubs: false, helicopter: false, maxPhotographers: 9,
      crowdDensity: 0.35, crowdDensityMax: 0.45,
      sceneryDist: 280, cullRadius: 320, farDay: 420, farAdverse: 360, grassDist: 65, propSmallDist: 115,
      maxDrawCalls: 110, maxTriangles: 85000,
      rainMax: 240, snowMax: 200, maxPuffs: 65, maxChips: 32, maxPointPx: 95, particleEmit: 0.30
    },
    MEDIUM: {
      pixelRatioMax: 0.76, shadows: false, shadowLevel: "OFF", shadowMapSize: 512, shadowRange: 20, softShadows: false, shadowCasterDist: 0,
      simpleMaterials: true, normalMaps: false, envReflections: false,
      maxPointLights: 1, decorLights: false, flareLights: 1,
      ruralLife: false, activityHubs: false, helicopter: false, maxPhotographers: 9,
      crowdDensity: 0.40, crowdDensityMax: 0.45,
      sceneryDist: 320, cullRadius: 360, farDay: 450, farAdverse: 390, grassDist: 75, propSmallDist: 130,
      maxDrawCalls: 135, maxTriangles: 110000,
      rainMax: 320, snowMax: 260, maxPuffs: 80, maxChips: 40, maxPointPx: 105, particleEmit: 0.42
    },
    HIGH: {
      pixelRatioMax: 0.85, shadows: false, shadowLevel: "OFF", shadowMapSize: 512, shadowRange: 20, softShadows: false, shadowCasterDist: 0,
      simpleMaterials: true, normalMaps: false, envReflections: false,
      maxPointLights: 1, decorLights: false, flareLights: 1,
      ruralLife: false, activityHubs: false, helicopter: false, maxPhotographers: 9,
      crowdDensity: 0.45, crowdDensityMax: 0.45,
      sceneryDist: 360, cullRadius: 400, farDay: 480, farAdverse: 410, grassDist: 85, propSmallDist: 145,
      maxDrawCalls: 165, maxTriangles: 145000,
      rainMax: 420, snowMax: 340, maxPuffs: 100, maxChips: 50, maxPointPx: 115, particleEmit: 0.55
    },
    ULTRA: {
      pixelRatioMax: 1.00, shadows: true, shadowLevel: "LOW", shadowMapSize: 512, shadowRange: 24, softShadows: false, shadowCasterDist: 0,
      simpleMaterials: false, normalMaps: false, envReflections: true,
      maxPointLights: 2, decorLights: false, flareLights: 1,
      ruralLife: false, activityHubs: false, helicopter: true, maxPhotographers: 14,
      crowdDensity: 0.55, crowdDensityMax: 0.65,
      sceneryDist: 420, cullRadius: 460, farDay: 540, farAdverse: 460, grassDist: 105, propSmallDist: 175
    }
  };

  var MOBILE_MID_OVERRIDES = {
    LOW: {
      pixelRatioMax: 0.80, sceneryDist: 330, cullRadius: 370, farDay: 460, farAdverse: 390,
      grassDist: 85, propSmallDist: 150, maxPointLights: 1, shadowMapSize: 512, shadowCasterDist: 0
    },
    MEDIUM: {
      pixelRatioMax: 0.96, sceneryDist: 420, cullRadius: 460, farDay: 540, farAdverse: 460,
      grassDist: 115, propSmallDist: 185, maxPointLights: 2, shadowMapSize: 512, shadowCasterDist: 0, normalMaps: false
    },
    HIGH: {
      pixelRatioMax: 1.15, sceneryDist: 460, cullRadius: 500, farDay: 600, farAdverse: 500,
      grassDist: 130, propSmallDist: 210, maxPointLights: 2, shadowMapSize: 1024, softShadows: false, shadowCasterDist: 0,
      maxDrawCalls: 220, maxTriangles: 210000
    },
    ULTRA: {
      pixelRatioMax: 1.30, sceneryDist: 540, cullRadius: 580, farDay: 680, farAdverse: 560,
      grassDist: 155, propSmallDist: 245, maxPointLights: 3, shadowMapSize: 1024, softShadows: false, shadowCasterDist: 0
    }
  };

  var MOBILE_HIGH_OVERRIDES = {
    LOW: {
      pixelRatioMax: 0.85, sceneryDist: 340, cullRadius: 380, farDay: 480, farAdverse: 410,
      grassDist: 95, propSmallDist: 160, maxPointLights: 1, shadowMapSize: 512, shadowCasterDist: 0
    },
    MEDIUM: {
      pixelRatioMax: 1.02, sceneryDist: 450, cullRadius: 490, farDay: 580, farAdverse: 490,
      grassDist: 125, propSmallDist: 200, maxPointLights: 2, shadowMapSize: 512, shadowCasterDist: 0
    },
    HIGH: {
      pixelRatioMax: 1.22, sceneryDist: 490, cullRadius: 530, farDay: 640, farAdverse: 530,
      grassDist: 140, propSmallDist: 220, maxPointLights: 2, shadowMapSize: 1024, softShadows: false, shadowCasterDist: 0,
      maxDrawCalls: 240, maxTriangles: 230000
    },
    ULTRA: {
      pixelRatioMax: 1.40, sceneryDist: 560, cullRadius: 600, farDay: 720, farAdverse: 600,
      grassDist: 165, propSmallDist: 260, maxPointLights: 3, shadowMapSize: 1024, softShadows: false, shadowCasterDist: 0
    }
  };

  function resolveEffectiveProfile(id) {
    var base = get(id);
    if (!mobileDevice) {
      if (!base._distPair) base._distPair = { sceneryDist: base.sceneryDist, cullRadius: base.cullRadius };
      return base;
    }
    var cacheKey = base.id + "_" + gpuTier + "_" + dynamicPerfTier;
    var cached = effCache[cacheKey];
    if (cached) return cached;

    var ep = {};
    copyProps(ep, base);
    var table = (gpuTier === "low") ? MOBILE_LOW_OVERRIDES : ((gpuTier === "high") ? MOBILE_HIGH_OVERRIDES : MOBILE_MID_OVERRIDES);
    var ov = table[base.id];
    if (ov) copyProps(ep, ov);

    if (dynamicPerfTier === 1) {
      ep.grassDist = Math.round(ep.grassDist * 0.85);
      ep.propSmallDist = Math.round(ep.propSmallDist * 0.90);
      ep.sceneryDist = Math.round(ep.sceneryDist * 0.92);
      ep.cullRadius = Math.round(ep.cullRadius * 0.92);
      ep.farDay = Math.max(360, Math.round(ep.farDay * 0.90));
      ep.farAdverse = Math.max(360, Math.round(ep.farAdverse * 0.90));
    } else if (dynamicPerfTier === 2) {
      ep.grassDist = Math.round(ep.grassDist * 0.70);
      ep.propSmallDist = Math.round(ep.propSmallDist * 0.80);
      ep.sceneryDist = Math.round(ep.sceneryDist * 0.84);
      ep.cullRadius = Math.round(ep.cullRadius * 0.84);
      ep.farDay = Math.max(350, Math.round(ep.farDay * 0.82));
      ep.farAdverse = Math.max(350, Math.round(ep.farAdverse * 0.82));
    }
    ep._distPair = { sceneryDist: ep.sceneryDist, cullRadius: ep.cullRadius };
    effCache[cacheKey] = ep;
    return ep;
  }

  function setGpuInfo(rendererStr) {
    if (!mobileDevice) return;
    if (forcedGpuTier) { gpuTier = forcedGpuTier; invalidateBudgetCache(); return; }
    var s = rendererStr ? String(rendererStr) : "";
    if (s && LOW_GPU_RE.test(s)) gpuTier = "low";
    else if (s && HIGH_GPU_RE.test(s)) gpuTier = "high";
    else gpuTier = inferFallbackMobileTier();
    invalidateBudgetCache();
  }

  function demoteToLowTier(inRace) {
    if (forcedGpuTier) return false;
    if (!mobileDevice || gpuTier === "low") return false;
    gpuTier = "low";
    invalidateBudgetCache();
    syncLightPoolQuality(!!inRace);
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("perf:gpuTierChanged", { gpuTier: gpuTier, inRace: !!inRace });
    }
    return true;
  }

  function currentQuality() {
    return (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : (mobileDevice ? "LOW" : "HIGH");
  }

  // Distancias por nombre (cacheadas, 0 allocaciones/frame)
  function distances(distId) {
    return resolveEffectiveProfile(distId)._distPair;
  }

  var RESOLUTION_MODES = ["AUTO", "720P", "900P", "1080P", "NATIVE"];

  // v5.23 / v6.2.41 — Calcula el pixelRatio exacto por tier GPU móvil en modo AUTO
  function resolvePixelRatio(qualityId, resMode, devicePixelRatio, viewW, viewH) {
    var dpr = (typeof devicePixelRatio === "number" && devicePixelRatio > 0) ? devicePixelRatio : 1;
    var shortSide = Math.max(240, Math.min(viewW || window.innerWidth || 1280, viewH || window.innerHeight || 720));
    var mode = (RESOLUTION_MODES.indexOf(resMode) >= 0) ? resMode : "AUTO";

    if (mode === "NATIVE") {
      return Math.min(dpr, 3.0);
    }
    if (mode === "720P" || mode === "900P" || mode === "1080P") {
      var targetH = (mode === "720P") ? 720 : ((mode === "900P") ? 900 : 1080);
      var neededPr = targetH / shortSide;
      // Permitir escalar hasta dpr nativo (y hasta 2.25x en pantallas donde dpr lo soporte para HD real en móvil!)
      return Math.max(0.55, Math.min(Math.max(dpr, 1.0), neededPr));
    }

    // Modo AUTO: v6.2.41 presupuestos reales por tier móvil (Mali-G52 vs mid vs S21 FE)
    if (mobileDevice) {
      if (gpuTier === "low") {
        if (qualityId === "ULTRA")  return Math.min(dpr, 1.00);
        if (qualityId === "HIGH")   return Math.min(dpr, 0.85);
        if (qualityId === "MEDIUM") return Math.min(dpr, 0.76);
        return Math.min(dpr, 0.68);
      }
      if (gpuTier === "high") {
        if (qualityId === "ULTRA")  return Math.min(dpr, 1.40);
        if (qualityId === "HIGH")   return Math.min(dpr, 1.22);
        if (qualityId === "MEDIUM") return Math.min(dpr, 1.02);
        return Math.min(dpr, 0.85);
      }
      if (qualityId === "ULTRA")  return Math.min(dpr, 1.30);
      if (qualityId === "HIGH")   return Math.min(dpr, 1.15);
      if (qualityId === "MEDIUM") return Math.min(dpr, 0.96);
      return Math.min(dpr, 0.80);
    }
    return Math.min(dpr, get(qualityId).pixelRatioMax);
  }

  function pixelRatio(id, devicePixelRatio) {
    return resolvePixelRatio(id, "AUTO", devicePixelRatio, window.innerWidth, window.innerHeight);
  }

  // Ajustes que arrastra un nivel al elegirlo (después se pueden tocar uno por uno).
  function settingsFor(id) {
    var p = resolveEffectiveProfile(id);
    return {
      quality: p.id,
      vegetationDensity: p.vegetationDensity,
      shadows: p.shadowLevel || (p.shadows ? "MEDIUM" : "OFF"),
      drawDistance: p.drawDistance,
      particlesLevel: p.particlesLevel,
      sunGlare: p.sunGlare,
      crowdDensity: p.crowdDensity
    };
  }

  function extra(id, key) {
    var p = resolveEffectiveProfile(id);
    return (p[key] !== undefined) ? p[key] : EXTRA_DEFAULTS[key];
  }

  window.CMR.Perf = {
    isMobile: function () { return mobileDevice; },
    setGpuInfo: setGpuInfo,
    demoteToLowTier: demoteToLowTier,
    getGpuTier: function () { return gpuTier; },
    isLowEndMobile: function () { return mobileDevice && gpuTier === "low"; },
    isLowGfx: function () { return currentQuality() === "LOW"; },
    // v6.2.41 — En móvil gama de entrada el modo liviano se mantiene en LOW/MEDIUM/HIGH (salvo ULTRA)
    isLite: function () { return currentQuality() === "LOW" || (mobileDevice && gpuTier === "low" && currentQuality() !== "ULTRA"); },
    isMobileUltra: function () { return mobileDevice && (currentQuality() === "ULTRA" || currentQuality() === "HIGH"); },
    extra: function (key) { return extra(currentQuality(), key); },
    budget: function (key) { var p = resolveEffectiveProfile(currentQuality()); return key ? p[key] : p; },
    getDynamicTier: function () { return dynamicPerfTier; },
    setDynamicTier: function (t) {
      var next = Math.max(0, Math.min(2, t | 0));
      if (next !== dynamicPerfTier) {
        dynamicPerfTier = next;
        invalidateBudgetCache();
      }
    },
    getDynamicParticleScale: function () {
      if (!mobileDevice) return 1.0;
      return dynamicPerfTier === 2 ? 0.45 : (dynamicPerfTier === 1 ? 0.72 : 1.0);
    },
    // v5.38 — 120Hz en móvil; en GPU de entrada tope de 3 substeps para evitar espiral de lag CPU manteniendo misma física
    physicsStep: function () {
      if (mobileDevice && gpuTier === "low") return { fixedDt: 1 / 120, maxSubsteps: 3 };
      return physicsStep(mobileDevice || currentQuality() === "LOW");
    }
  };

  window.CMR.QualityProfiles = {
    looksMobile: looksMobile,
    startQuality: startQuality,
    physicsStep: physicsStep,
    extra: extra,
    getBudget: function (id) { return resolveEffectiveProfile(id || currentQuality()); },
    ORDER: ORDER,
    get: get,
    label: function (id) { return get(id).label; },
    isKnown: function (id) { return ORDER.indexOf(id) >= 0; },
    RESOLUTION_MODES: RESOLUTION_MODES,
    distances: distances,
    pixelRatio: pixelRatio,
    resolvePixelRatio: resolvePixelRatio,
    settingsFor: settingsFor
  };

  // ==========================================================
  // v6.2.39 — Global Fixed PointLight Pool (0 allocs/frame)
  // Enforces strict NUM_POINT_LIGHTS cap per quality profile:
  //   LOW: 1 | MEDIUM: 2 | HIGH: 4 | ULTRA: 4
  // Visibility of pool slots ONLY changes on profile change (never mid-race!).
  // ==========================================================
  var POOL_CAP = 4;
  var MAX_REQS = 24;
  var poolLights = [];
  var poolActiveCap = POOL_CAP;
  var poolScene = null;
  var reqs = [];
  var reqCount = 0;
  var chosenIdx = [0, 0, 0, 0];
  var chosenScore = [0, 0, 0, 0];
  for (var ri = 0; ri < MAX_REQS; ri++) {
    reqs.push({ priority: 0, x: 0, y: 0, z: 0, color: 0xffffff, intensity: 0, distance: 20, decay: 1.8 });
  }

  function initLightPool(scene) {
    if (!scene || typeof THREE === "undefined") return;
    if (poolScene === scene && poolLights.length === POOL_CAP) {
      syncLightPoolQuality();
      return;
    }
    poolScene = scene;
    poolLights = [];
    for (var i = 0; i < POOL_CAP; i++) {
      var pt = new THREE.PointLight(0xffffff, 0.0, 24.0, 1.8);
      pt.position.set(0, -9999, 0);
      pt.castShadow = false;
      pt.userData = { isGlobalPoolLight: true, poolSlot: i };
      scene.add(pt);
      poolLights.push(pt);
    }
    syncLightPoolQuality();
  }

  function syncLightPoolQuality(keepTopology) {
    var p = resolveEffectiveProfile(currentQuality());
    var targetCap = Math.max(1, Math.min(POOL_CAP, p.maxPointLights || 4));
    var offCount = 0;
    if (keepTopology) {
      poolActiveCap = Math.min(poolActiveCap, targetCap);
      for (var j = 0; j < poolLights.length; j++) {
        if (j >= poolActiveCap) {
          poolLights[j].intensity = 0.0;
          poolLights[j].position.set(0, -9999, 0);
          offCount++;
        }
      }
      return offCount;
    }
    poolActiveCap = targetCap;
    for (var i = 0; i < poolLights.length; i++) {
      var want = (i < poolActiveCap);
      if (poolLights[i].visible !== want) poolLights[i].visible = want;
      if (!want) { poolLights[i].intensity = 0.0; offCount++; }
    }
    return offCount;
  }

  function resetLightRequests() {
    reqCount = 0;
  }

  function requestLight(priority, x, y, z, colorHex, intensity, distance, decay) {
    if (!intensity || intensity <= 0.01 || reqCount >= MAX_REQS) return;
    var r = reqs[reqCount++];
    r.priority = priority || 1;
    r.x = x; r.y = y; r.z = z;
    r.color = colorHex !== undefined ? colorHex : 0xffffff;
    r.intensity = intensity;
    r.distance = distance || 24.0;
    r.decay = decay || 1.8;
  }

  function flushLightPool(focusX, focusZ) {
    if (!poolLights.length) return;
    var cap = Math.min(poolActiveCap, poolLights.length);
    var used = 0;
    for (var i = 0; i < reqCount; i++) {
      var r = reqs[i];
      var dx = r.x - focusX, dz = r.z - focusZ;
      var dist = Math.sqrt(dx * dx + dz * dz);
      // Higher priority wins; closer distance breaks ties
      var score = r.priority * 1000.0 - dist * 1.5;
      if (used < cap) {
        chosenIdx[used] = i;
        chosenScore[used] = score;
        used++;
      } else {
        var worst = 0;
        for (var k = 1; k < cap; k++) {
          if (chosenScore[k] < chosenScore[worst]) worst = k;
        }
        if (score > chosenScore[worst]) {
          chosenIdx[worst] = i;
          chosenScore[worst] = score;
        }
      }
    }
    for (var s = 0; s < cap; s++) {
      var lt = poolLights[s];
      if (s < used) {
        var pick = reqs[chosenIdx[s]];
        lt.position.set(pick.x, pick.y, pick.z);
        lt.color.setHex(pick.color);
        lt.intensity = pick.intensity;
        lt.distance = pick.distance;
        lt.decay = pick.decay;
      } else {
        lt.intensity = 0.0;
        lt.position.set(0, -9999, 0);
      }
    }
  }

  window.CMR.LightPool = {
    init: initLightPool,
    syncQuality: syncLightPoolQuality,
    reset: resetLightRequests,
    request: requestLight,
    flush: flushLightPool,
    getActiveCap: function () { return poolActiveCap; },
    getLights: function () { return poolLights; }
  };

  // ==========================================================
  // v6.2.39 — Shared Spatial Chunking & Multi-Mode Culling Helper
  // Zero allocations in cullChunks(); safe across Split-Screen 2P,
  // Photo Mode, and TV Replay.
  // ==========================================================
  var _scProj1 = new THREE.Matrix4();
  var _scProj2 = new THREE.Matrix4();
  var _scFrust1 = new THREE.Frustum();
  var _scFrust2 = new THREE.Frustum();

  function chunkInstanced(geo, mat, matrices, colors, opts) {
    opts = opts || {};
    var n = matrices ? matrices.length : 0;
    if (!n) return null;
    var castSh = !!opts.castShadow;
    var recvSh = !!opts.receiveShadow;
    var pad = (opts.pad !== undefined) ? opts.pad : 12.0;
    var cat = opts.category || "scenery";
    var customDist = opts.customDist || 0;
    var cullList = opts.cullList || null;
    var chunkSize = opts.chunkSize || 340;
    var slotMapOut = opts.slotMapOut || null;
    var cTmp = colors ? new THREE.Color() : null;

    if (n <= 24 || !cullList) {
      var single = new THREE.InstancedMesh(geo, mat, n);
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
      for (var i = 0; i < n; i++) {
        var m = matrices[i];
        var el = m.elements;
        single.setMatrixAt(i, m);
        if (colors && colors[i] !== undefined) {
          cTmp.setHex(colors[i]);
          single.setColorAt(i, cTmp);
        }
        if (slotMapOut) slotMapOut[i] = { mesh: single, index: i };
        var x = el[12], y = el[13], z = el[14];
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
      }
      single.instanceMatrix.needsUpdate = true;
      if (single.instanceColor) single.instanceColor.needsUpdate = true;
      single.castShadow = castSh;
      single.receiveShadow = recvSh;
      single.frustumCulled = false;
      single.updateMatrix();
      single.matrixAutoUpdate = false;
      if (cullList) {
        var cxS = (minX + maxX) * 0.5, cyS = (minY + maxY) * 0.5, czS = (minZ + maxZ) * 0.5;
        var radS = Math.hypot((maxX - minX) * 0.5, (maxY - minY) * 0.5, (maxZ - minZ) * 0.5) + pad;
        cullList.push({
          mesh: single, cx: cxS, cz: czS, rad: radS,
          sphere: new THREE.Sphere(new THREE.Vector3(cxS, cyS, czS), radS),
          baseCast: castSh, category: cat, customDist: customDist
        });
      }
      return single;
    }

    var buckets = new Map();
    for (var bi = 0; bi < n; bi++) {
      var bm = matrices[bi];
      var bel = bm.elements;
      var bx = bel[12], by = bel[13], bz = bel[14];
      var bk = (Math.floor(bx / chunkSize) + 32768) * 65536 + (Math.floor(bz / chunkSize) + 32768);
      var b = buckets.get(bk);
      if (!b) {
        b = { mats: [], cols: colors ? [] : null, origIdx: [], minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, minZ: 1e9, maxZ: -1e9 };
        buckets.set(bk, b);
      }
      b.mats.push(bm);
      if (colors) b.cols.push(colors[bi]);
      b.origIdx.push(bi);
      if (bx < b.minX) b.minX = bx; if (bx > b.maxX) b.maxX = bx;
      if (by < b.minY) b.minY = by; if (by > b.maxY) b.maxY = by;
      if (bz < b.minZ) b.minZ = bz; if (bz > b.maxZ) b.maxZ = bz;
    }

    var grp = new THREE.Group();
    buckets.forEach(function (bkObj) {
      var cnt = bkObj.mats.length;
      var im = new THREE.InstancedMesh(geo, mat, cnt);
      for (var j = 0; j < cnt; j++) {
        im.setMatrixAt(j, bkObj.mats[j]);
        if (bkObj.cols && bkObj.cols[j] !== undefined) {
          cTmp.setHex(bkObj.cols[j]);
          im.setColorAt(j, cTmp);
        }
        if (slotMapOut) slotMapOut[bkObj.origIdx[j]] = { mesh: im, index: j };
      }
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.castShadow = castSh;
      im.receiveShadow = recvSh;
      im.frustumCulled = false;
      im.updateMatrix();
      im.matrixAutoUpdate = false;
      grp.add(im);

      var cx = (bkObj.minX + bkObj.maxX) * 0.5;
      var cy = (bkObj.minY + bkObj.maxY) * 0.5;
      var cz = (bkObj.minZ + bkObj.maxZ) * 0.5;
      var rad = Math.hypot((bkObj.maxX - bkObj.minX) * 0.5, (bkObj.maxY - bkObj.minY) * 0.5, (bkObj.maxZ - bkObj.minZ) * 0.5) + pad;
      cullList.push({
        mesh: im, cx: cx, cz: cz, rad: rad,
        sphere: new THREE.Sphere(new THREE.Vector3(cx, cy, cz), rad),
        baseCast: castSh, category: cat, customDist: customDist
      });
    });
    grp.updateMatrix();
    grp.matrixAutoUpdate = false;
    return grp;
  }

  function cullChunks(cullList, phys, overrideCam) {
    if (!cullList || !cullList.length) return;
    var p = resolveEffectiveProfile(currentQuality());
    var engCtx = (window.CMR.Engine && window.CMR.Engine.getContext) ? window.CMR.Engine.getContext() : null;
    var isPhoto = !!(overrideCam || (engCtx && engCtx.isPhotoMode && engCtx.isPhotoMode()));
    var isReplay = !!(engCtx && engCtx.isReplayMode && engCtx.isReplayMode());
    var isSplit = !!(!isPhoto && !isReplay && engCtx && engCtx.isSplitScreen && engCtx.isSplitScreen() && engCtx.physics2 && engCtx.camera2);
    var mobNow = mobileDevice;
    var wCur = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isAdverse = !!(wCur && (wCur.time === "night" || wCur.precip !== "none" || wCur.cond === "fog" || wCur.cond === "storm"));
    var farAdv = p.farAdverse || 700;
    var cullRad = p.cullRadius || 680;
    var scenDist = p.sceneryDist || 640;
    var grassDist = p.grassDist || 190;
    var propDist = p.propSmallDist || 280;
    var shCastDist = mobNow ? 0 : (p.shadowCasterDist || 0);

    var cam1 = overrideCam || (engCtx ? engCtx.camera : null);
    var cam2 = isSplit ? engCtx.camera2 : null;
    var fx1 = 0, fz1 = 0, fx2 = 0, fz2 = 0;
    if (overrideCam) {
      fx1 = overrideCam.position.x; fz1 = overrideCam.position.z;
    } else if (phys && phys.pos) {
      fx1 = phys.pos.x; fz1 = phys.pos.z;
    } else if (cam1) {
      fx1 = cam1.position.x; fz1 = cam1.position.z;
    }
    var hasF2 = false;
    if (isSplit) {
      fx2 = engCtx.physics2.pos.x; fz2 = engCtx.physics2.pos.z; hasF2 = true;
    } else if (isReplay && cam1 && phys && phys.pos) {
      fx2 = cam1.position.x; fz2 = cam1.position.z; hasF2 = true;
    }

    var useFrustum = !!(cam1 && !isReplay);
    if (useFrustum) {
      cam1.updateMatrixWorld();
      _scProj1.multiplyMatrices(cam1.projectionMatrix, cam1.matrixWorldInverse);
      _scFrust1.setFromProjectionMatrix(_scProj1);
      if (isSplit && cam2) {
        cam2.updateMatrixWorld();
        _scProj2.multiplyMatrices(cam2.projectionMatrix, cam2.matrixWorldInverse);
        _scFrust2.setFromProjectionMatrix(_scProj2);
      }
    }
    var nearSafeR = isPhoto ? 140.0 : (isSplit ? 90.0 : (mobNow ? 75.0 : 165.0));

    for (var i = 0; i < cullList.length; i++) {
      var ck = cullList[i];
      var m = ck.mesh;
      if (!m) continue;
      var ddx = ck.cx - fx1, ddz = ck.cz - fz1;
      var d2 = ddx * ddx + ddz * ddz;
      if (hasF2) {
        var ddx2 = ck.cx - fx2, ddz2 = ck.cz - fz2;
        var d2_2 = ddx2 * ddx2 + ddz2 * ddz2;
        if (d2_2 < d2) d2 = d2_2;
      }
      var cat = ck.category || "scenery";
      var effDist;
      if (cat === "road") effDist = cullRad + 140;
      else if (cat === "structure") effDist = cullRad + 40;
      else if (cat === "grass") effDist = grassDist;
      else if (cat === "propSmall") effDist = propDist;
      else effDist = scenDist;
      if (ck.customDist > 0 && ck.customDist < effDist) effDist = ck.customDist;
      if (isAdverse && cat !== "road") {
        var advCap = farAdv - 10;
        if (advCap > 120 && advCap < effDist) effDist = advCap;
      }
      if (isSplit && cat !== "road" && effDist > 480) effDist = 480;

      var lim = effDist + ck.rad;
      if (d2 >= lim * lim) {
        m.visible = false;
        if (ck.baseCast) m.castShadow = false;
      } else if (useFrustum && cat !== "road" && d2 > (nearSafeR + ck.rad) * (nearSafeR + ck.rad)) {
        var inF = _scFrust1.intersectsSphere(ck.sphere);
        if (!inF && isSplit && cam2) inF = _scFrust2.intersectsSphere(ck.sphere);
        m.visible = inF;
        if (ck.baseCast) {
          var shLim = shCastDist + ck.rad;
          m.castShadow = inF && shCastDist > 0 && d2 <= shLim * shLim;
        }
      } else {
        m.visible = true;
        if (ck.baseCast) {
          var shLimN = shCastDist + ck.rad;
          m.castShadow = shCastDist > 0 && d2 <= shLimN * shLimN;
        }
      }
    }
  }

  window.CMR.SpatialChunks = {
    chunkInstanced: chunkInstanced,
    cullChunks: cullChunks
  };
})();
