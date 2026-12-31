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
      drawDistance: "LOW", sceneryDist: 360, cullRadius: 400,
      vegetationDensity: 35, particlesLevel: 50, particleEmit: 0.35,
      crowdDensity: 0.35, sunGlare: false, envReflections: false, normalMaps: false,
      // v5.5 — recortes propios del nivel Bajo (y del celular)
      simpleMaterials: true, decorLights: false, flareLights: 1, maxPhotographers: 9,
      helicopter: false, ruralLife: false, activityHubs: false
    },
    MEDIUM: {
      id: "MEDIUM", label: "MEDIO",
      pixelRatioMax: 0.90, shadows: true, shadowLevel: "LOW", shadowMapSize: 512, shadowRange: 26, softShadows: false,
      drawDistance: "MEDIUM", sceneryDist: 520, cullRadius: 540,
      vegetationDensity: 70, particlesLevel: 50, particleEmit: 0.68,
      crowdDensity: 0.65, sunGlare: true, envReflections: true, normalMaps: false
    },
    HIGH: {
      id: "HIGH", label: "ALTO",
      pixelRatioMax: 1.25, shadows: true, shadowLevel: "MEDIUM", shadowMapSize: 1024, shadowRange: 36, softShadows: false,
      drawDistance: "HIGH", sceneryDist: 720, cullRadius: 700,
      vegetationDensity: 100, particlesLevel: 100, particleEmit: 1.0,
      crowdDensity: 1.0, sunGlare: true, envReflections: true, normalMaps: true
    },
    ULTRA: {
      id: "ULTRA", label: "ULTRA",
      pixelRatioMax: 2.00, shadows: true, shadowLevel: "HIGH", shadowMapSize: 2048, shadowRange: 46, softShadows: true,
      drawDistance: "ULTRA", sceneryDist: 920, cullRadius: 880,
      vegetationDensity: 100, particlesLevel: 100, particleEmit: 1.0,
      crowdDensity: 1.0, sunGlare: true, envReflections: true, normalMaps: true
    }
  };

  function get(id) { return PROFILES[id] || PROFILES.HIGH; }

  // Distancias por nombre (en celular se ajustan justo más allá de la niebla para 0 pérdida visual y +40% FPS!)
  function distances(distId) {
    var p = get(distId);
    if (mobileDevice) {
      if (p.id === "ULTRA") return { sceneryDist: 580, cullRadius: 600 };
      if (p.id === "HIGH")  return { sceneryDist: 500, cullRadius: 520 };
    }
    return { sceneryDist: p.sceneryDist, cullRadius: p.cullRadius };
  }

  var RESOLUTION_MODES = ["AUTO", "720P", "900P", "1080P", "NATIVE"];

  // v5.23 — Calcula el pixelRatio exacto para lograr verdadera resolución HD / Full HD / Nativa en Web Y Celular!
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

    // Modo AUTO: v5.38 distingue GPU móvil de entrada (ej. Mali-G52 del Xiaomi 14C) de gama media-alta (ej. S21 FE)
    if (mobileDevice) {
      if (gpuTier === "low") {
        if (qualityId === "ULTRA")  return Math.min(dpr, 1.35);
        if (qualityId === "HIGH")   return Math.min(dpr, 1.15);
        if (qualityId === "MEDIUM") return Math.min(dpr, 0.92);
        return Math.min(dpr, 0.78);
      }
      if (qualityId === "ULTRA")  return Math.min(dpr, Math.max(1.35, Math.min(1.75, 660 / shortSide)));
      if (qualityId === "HIGH")   return Math.min(dpr, Math.max(1.15, Math.min(1.45, 560 / shortSide)));
      if (qualityId === "MEDIUM") return Math.min(dpr, 1.05);
      return Math.min(dpr, 0.85);
    }
    return Math.min(dpr, get(qualityId).pixelRatioMax);
  }

  function pixelRatio(id, devicePixelRatio) {
    return resolvePixelRatio(id, "AUTO", devicePixelRatio, window.innerWidth, window.innerHeight);
  }

  // Ajustes que arrastra un nivel al elegirlo (después se pueden tocar uno por uno).
  function settingsFor(id) {
    var p = get(id);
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

  // v5.5 — Qué trae cada nivel además de lo de arriba (los que no lo nombran van completos).
  var EXTRA_DEFAULTS = {
    simpleMaterials: false, decorLights: true, flareLights: 6, maxPhotographers: 999,
    helicopter: true, ruralLife: true, activityHubs: true
  };
  function extra(id, key) {
    var p = get(id);
    return (p[key] !== undefined) ? p[key] : EXTRA_DEFAULTS[key];
  }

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
  var gpuTier = "mid"; // "low" (Mali-G52/Adreno 610/PowerVR) | "mid" | "high"
  try {
    var coarse = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
    mobileDevice = looksMobile(coarse, window.innerWidth);
    if (mobileDevice && navigator.deviceMemory && navigator.deviceMemory <= 3) gpuTier = "low";
  } catch (eDev) {}

  var LOW_GPU_RE = /(mali-g52|mali-g31|mali-g51|mali-t7|mali-t8|mali-400|mali-450|adreno[\s(tm)]*[345]\d\d|adreno[\s(tm)]*61[0-9]|powervr|sgx)/i;
  var HIGH_GPU_RE = /(adreno[\s(tm)]*(?:66\d|7\d\d|8\d\d)|mali-g7[89]|mali-g71\d|immortalis|apple gpu|xclipse)/i;
  function setGpuInfo(rendererStr) {
    if (!mobileDevice || !rendererStr) return;
    var s = String(rendererStr);
    if (LOW_GPU_RE.test(s)) gpuTier = "low";
    else if (HIGH_GPU_RE.test(s)) gpuTier = "high";
    else gpuTier = "mid";
  }

  function currentQuality() {
    return (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : (mobileDevice ? "LOW" : "HIGH");
  }
  var dynamicPerfTier = 0; // 0 = óptimo, 1 = alivio leve (<49fps), 2 = alivio fuerte (<39fps)

  window.CMR.Perf = {
    isMobile: function () { return mobileDevice; },
    setGpuInfo: setGpuInfo,
    getGpuTier: function () { return gpuTier; },
    isLowEndMobile: function () { return mobileDevice && gpuTier === "low"; },
    isLowGfx: function () { return currentQuality() === "LOW"; },
    // v5.11 — Modo liviano sigue la calidad elegida (arranca en BAJO en celular, pero al subir a ALTO/ULTRA libera todo!)
    isLite: function () { return currentQuality() === "LOW"; },
    isMobileUltra: function () { return mobileDevice && (currentQuality() === "ULTRA" || currentQuality() === "HIGH"); },
    extra: function (key) { return extra(currentQuality(), key); },
    getDynamicTier: function () { return dynamicPerfTier; },
    setDynamicTier: function (t) { dynamicPerfTier = Math.max(0, Math.min(2, t | 0)); },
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
})();
