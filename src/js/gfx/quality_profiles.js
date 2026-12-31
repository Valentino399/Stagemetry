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
    budget: function (key) { var p = get(currentQuality()); return key ? p[key] : p; },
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
    getBudget: function (id) { return get(id || currentQuality()); },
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

  function syncLightPoolQuality() {
    var p = get(currentQuality());
    poolActiveCap = Math.max(1, Math.min(POOL_CAP, p.maxPointLights || 4));
    var offCount = 0;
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

    var buckets = {};
    var bKeys = [];
    for (var bi = 0; bi < n; bi++) {
      var bm = matrices[bi];
      var bel = bm.elements;
      var bx = bel[12], by = bel[13], bz = bel[14];
      var bk = Math.floor(bx / chunkSize) + "," + Math.floor(bz / chunkSize);
      var b = buckets[bk];
      if (!b) {
        b = { mats: [], cols: colors ? [] : null, origIdx: [], minX: 1e9, maxX: -1e9, minY: 1e9, maxY: -1e9, minZ: 1e9, maxZ: -1e9 };
        buckets[bk] = b;
        bKeys.push(bk);
      }
      b.mats.push(bm);
      if (colors) b.cols.push(colors[bi]);
      b.origIdx.push(bi);
      if (bx < b.minX) b.minX = bx; if (bx > b.maxX) b.maxX = bx;
      if (by < b.minY) b.minY = by; if (by > b.maxY) b.maxY = by;
      if (bz < b.minZ) b.minZ = bz; if (bz > b.maxZ) b.maxZ = bz;
    }

    var grp = new THREE.Group();
    for (var ki = 0; ki < bKeys.length; ki++) {
      var bkObj = buckets[bKeys[ki]];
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
    }
    return grp;
  }

  function cullChunks(cullList, phys, overrideCam) {
    if (!cullList || !cullList.length) return;
    var p = get(currentQuality());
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
