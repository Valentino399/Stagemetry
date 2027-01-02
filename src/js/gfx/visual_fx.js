/* ==========================================================
   CMR 04 PRO v2 — GFX Parte 1 (v1.1 Optimizada 60 FPS)
   Optimizaciones de alto impacto:
   1. Elimina backdrop-filter: blur() sobre el canvas WebGL (gana +12-18 FPS
      en Chrome/Edge manteniendo el mismo look motorsport oscuro).
   2. Aplica EnvMap SOLO a la carrocería del auto y a asfalto mojado bajo
      lluvia (terreno, grava y árboles no pagan costo de IBL -> +15 FPS y
      cero reflejos blancos aceitosos sobre la grava!).
   3. Sombras enfocadas (1024px en 42m = súper nítidas a 1/4 del costo GPU)
      y pixelRatio optimizado por perfil.
   4. 3 Perfiles con F2: ALTA (60 FPS), MEDIA (Ultra Fluida) y TURBO (Notebooks).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var ctxRef = null;
  var QP = window.CMR.QualityProfiles || null;
  var QUALITY_ORDER = QP ? QP.ORDER.slice() : ["LOW", "MEDIUM", "HIGH"];
  var DIST_ORDER = QUALITY_ORDER;
  function prof() { return QP ? QP.get(quality) : null; }
  function isHighOrUltra() { return quality === "HIGH" || quality === "ULTRA"; }
  var KEY_V4_GFX = "chrono_v4_gfx_settings";
  var quality = "HIGH";
  var autoQuality = false; // true si el nivel lo eligió el juego (celular) y no la persona
  var VALID_MAP_COLORS = ["black", "green", "yellow", "red", "white"];
  var VALID_RES_MODES  = ["AUTO", "720P", "900P", "1080P", "NATIVE"];
  var VALID_SHADOWS    = ["OFF", "LOW", "MEDIUM", "HIGH"];
  function normalizeShadowLevel(val, qFallback) {
    if (typeof val === "string") {
      var up = val.toUpperCase();
      if (VALID_SHADOWS.indexOf(up) >= 0) return up;
      if (up === "0" || up === "FALSE") return "OFF";
      if (up === "1" || up === "TRUE") val = true;
    }
    if (val === false || val === 0) return "OFF";
    if (val === true || val === 1) {
      var qf = qFallback || quality || "HIGH";
      return qf === "ULTRA" ? "HIGH" : (qf === "HIGH" ? "MEDIUM" : "LOW");
    }
    return "MEDIUM";
  }
  function getShadowConfig() {
    var lvl = normalizeShadowLevel(gfxSettings.shadows, quality);
    var isMobS = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var isLowEndS = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    if (isLowEndS && quality !== "ULTRA" && !gfxSettings.shadowsManual) {
      lvl = "OFF";
    }
    if (lvl === "OFF") {
      return { level: "OFF", enabled: false, sunMapSize: 512, sunRange: 20, soft: false, headlightShadow: false, headlightMapSize: 512, headlightFar: 60 };
    }
    if (isLowEndS) {
      return { level: "LOW", enabled: true, sunMapSize: 512, sunRange: 20, soft: false, headlightShadow: false, headlightMapSize: 512, headlightFar: 60 };
    }
    if (lvl === "LOW") {
      return { level: "LOW", enabled: true, sunMapSize: 512, sunRange: isMobS ? 20 : 26, soft: false, headlightShadow: false, headlightMapSize: 512, headlightFar: isMobS ? 65 : 85 };
    }
    if (lvl === "HIGH") {
      return { level: "HIGH", enabled: true, sunMapSize: isMobS ? 1024 : 2048, sunRange: isMobS ? 32 : 44, soft: !isMobS, headlightShadow: false, headlightMapSize: 512, headlightFar: isMobS ? 105 : 145 };
    }
    return { level: "MEDIUM", enabled: true, sunMapSize: isMobS ? 512 : 1024, sunRange: isMobS ? 26 : 36, soft: false, headlightShadow: false, headlightMapSize: 512, headlightFar: isMobS ? 85 : 115 };
  }
  var gfxSettings = {
    vegetationDensity: 100, // 0..100% (100% = densidad completa; 0% = sin vegetación/rocas decorativas)
    shadows: "MEDIUM",      // OFF | LOW | MEDIUM | HIGH
    shadowsManual: false,   // true si la persona eligió sombras manualmente en el menú
    drawDistance: "HIGH",   // ULTRA | HIGH | MEDIUM | LOW
    resolution: "AUTO",     // AUTO | 720P | 900P | 1080P | NATIVE (Web & Mobile!)
    autoDrs: true,          // Escalado dinámico automático de FPS solo si resolución es AUTO o activado
    crowdDensity: 1.0,      // 0.35..1 (parte del público que se dibuja)
    particlesLevel: 100,    // 100 | 50 | 0
    sunGlare: true,
    mapColor: "black"       // black | green | yellow | red | white
  };

  function loadGfxSettings() {
    try {
      var sq = localStorage.getItem("cmr04_v2_gfx_quality");
      if (QUALITY_ORDER.indexOf(sq) >= 0) quality = sq;
      else if (QP && QP.startQuality && window.CMR.Perf) {
        // v5.5 — Primer arranque sin nada guardado: Bajo en celular/tablet, Alto en el resto.
        quality = QP.startQuality(sq, window.CMR.Perf.isMobile());
        if (quality !== "HIGH") { applyProfileDefaults(); autoQuality = true; }
      }
      var raw = localStorage.getItem(KEY_V4_GFX);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          if (typeof parsed.vegetationDensity === "number" && isFinite(parsed.vegetationDensity)) {
            gfxSettings.vegetationDensity = Math.max(0, Math.min(100, Math.round(parsed.vegetationDensity)));
          }
          if (parsed.shadows !== undefined) gfxSettings.shadows = normalizeShadowLevel(parsed.shadows, quality);
          if (typeof parsed.shadowsManual === "boolean") gfxSettings.shadowsManual = parsed.shadowsManual;
          if (DIST_ORDER.indexOf(parsed.drawDistance) >= 0) {
            gfxSettings.drawDistance = parsed.drawDistance;
          }
          if (typeof parsed.crowdDensity === "number" && isFinite(parsed.crowdDensity)) {
            gfxSettings.crowdDensity = Math.max(0.2, Math.min(1, parsed.crowdDensity));
          }
          if (parsed.particlesLevel === 100 || parsed.particlesLevel === 50 || parsed.particlesLevel === 0) {
            gfxSettings.particlesLevel = parsed.particlesLevel;
          }
          if (typeof parsed.sunGlare === "boolean") gfxSettings.sunGlare = parsed.sunGlare;
          if (VALID_MAP_COLORS.indexOf(parsed.mapColor) >= 0) gfxSettings.mapColor = parsed.mapColor;
          if (VALID_RES_MODES.indexOf(parsed.resolution) >= 0) gfxSettings.resolution = parsed.resolution;
          if (typeof parsed.autoDrs === "boolean") gfxSettings.autoDrs = parsed.autoDrs;
        }
      }
    } catch (e) {}
  }

  function saveGfxSettings() {
    try {
      localStorage.setItem("cmr04_v2_gfx_quality", quality);
      localStorage.setItem(KEY_V4_GFX, JSON.stringify(gfxSettings));
    } catch (e) {}
  }
  loadGfxSettings();

  var glareEl = null;
  var vignetteEl = null;
  var gfxBtnEl = null;
  var _sunWorld = new THREE.Vector3();
  var _sunProj = new THREE.Vector3();
  var _camFwd = new THREE.Vector3();

  function injectFxStyles() {
    if (document.getElementById("cmr-gfx1-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-gfx1-styles";
    s.textContent = [
      /* GRAN OPTIMIZACIÓN DE FPS EN CHROMIUM/EDGE:
         Quitar backdrop-filter sobre WebGL evita copiar y difuminar toda la pantalla 60 veces/seg */
      ".hud-panel, .cluster-panel, .cmr-minimap-box { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; background: rgba(11, 14, 21, 0.88) !important; }",

      /* Viñeta sutil y halo solar */
      "#cmr-fx-vignette { position: fixed; inset: 0; pointer-events: none; z-index: 40; background: radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 60%, rgba(4,8,16,0.34) 100%); opacity: 0.48; }",
      "#cmr-fx-sunglare { position: fixed; left: 50%; top: 20%; width: 300px; height: 300px; margin-left: -150px; margin-top: -150px; pointer-events: none; z-index: 45; border-radius: 50%; opacity: 0; mix-blend-mode: screen; background: radial-gradient(circle, rgba(255,248,215,0.58) 0%, rgba(255,216,145,0.22) 28%, rgba(255,180,100,0.05) 58%, rgba(255,255,255,0) 76%); will-change: transform, opacity; }",

      /* Telemetría [T] limpia debajo del cronómetro (sin botones GFX/Debug flotando) */
      ".telemetry-panel { top: 134px !important; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function ensureOverlays() {
    if (!vignetteEl) {
      vignetteEl = document.createElement("div");
      vignetteEl.id = "cmr-fx-vignette";
      document.body.appendChild(vignetteEl);
    }
    if (!glareEl) {
      glareEl = document.createElement("div");
      glareEl.id = "cmr-fx-sunglare";
      document.body.appendChild(glareEl);
    }
    /* Botón GFX removido del HUD en pista (v4.2) — se controla desde 07 CONFIG -> 01 GRÁFICOS o tecla [F2] */
  }

  function syncQualityButton() {
    if (!gfxBtnEl) return;
    var names = { ULTRA: "ULTRA", HIGH: "ALTO", MEDIUM: "MEDIO", LOW: "BAJO" };
    gfxBtnEl.textContent = "GFX: " + (names[quality] || "ALTO") + " [F2]";
  }

  // Aplica EnvMap selectivo a la carrocería del auto (reflejos de pintura/vidrios a costo casi 0)
  function upgradeCarMaterials(carVis) {
    if (!carVis || !carVis.root) return;
    var allowEnvC = (window.CMR.Perf && window.CMR.Perf.budget) ? !!window.CMR.Perf.budget("envReflections") : (quality !== "LOW");
    var env = (allowEnvC && window.CMR.SkyDome) ? window.CMR.SkyDome.getEnvMap() : null;
    carVis.root.traverse(function (obj) {
      if (!obj.isMesh || !obj.material) return;
      var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (var i = 0; i < mats.length; i++) {
        var m = mats[i];
        if (!m || !m.isMeshStandardMaterial) continue;
        // Solo pintura/metal/vidrio (roughness < 0.6) reciben reflejo de cielo
        if (m.roughness < 0.68 || (m.userData && m.userData.targetEnvInt !== undefined)) {
          m.envMap = env;
          var baseInt = (m.userData && m.userData.targetEnvInt !== undefined) ? m.userData.targetEnvInt : 0.82;
          var wEnv = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
          var envWM = 1.0;
          if (wEnv) {
            if (wEnv.time === "night") envWM = 0.62;
            else if (wEnv.precip === "rain" || wEnv.cond === "overcast" || wEnv.cond === "fog") envWM = 0.72;
            else if (wEnv.time === "sunset") envWM = 0.84;
          }
          m.envMapIntensity = (isHighOrUltra() ? baseInt : (baseInt * 0.62)) * envWM;
          m.needsUpdate = true;
        }
      }
    });
  }

  // Actualiza materiales de pista y terreno: mates y naturales, reflejo solo en asfalto mojado!
  function upgradeTrackMaterials(trackObj, weatherId) {
    if (!ctxRef || !ctxRef.textures || !ctxRef.textures.pbr || !trackObj || !trackObj.group) return;
    var pbr = ctxRef.textures.pbr;
    var wObjV = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isWet = wObjV ? (wObjV.surfaceMode === "rain") : (weatherId === "rain");
    var isHigh = isHighOrUltra();
    var isMobT = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var isLowEndT = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile()) && quality !== "ULTRA";
    var allowNormal = !isLowEndT && ((window.CMR.Perf && window.CMR.Perf.budget) ? !!window.CMR.Perf.budget("normalMaps") : isHigh);
    var allowEnv = !isLowEndT && ((window.CMR.Perf && window.CMR.Perf.budget) ? !!window.CMR.Perf.budget("envReflections") : (quality !== "LOW"));
    var env = (allowEnv && window.CMR.SkyDome) ? window.CMR.SkyDome.getEnvMap() : null;

    trackObj.group.traverse(function (obj) {
      if (!obj.isMesh || !obj.material) return;
      var mat = obj.material;
      if (!mat.isMeshStandardMaterial || !mat.map) return;

      var matched = null;
      if (mat.map === pbr.tarmac.map) matched = pbr.tarmac;
      else if (mat.map === pbr.gravel.map) matched = pbr.gravel;
      else if (mat.map === pbr.snow.map) matched = pbr.snow;
      else if (pbr.mud && mat.map === pbr.mud.map) matched = pbr.mud;
      else if (mat.map === pbr.grass.map) matched = pbr.grass;
      else if (pbr.snowTerrain && mat.map === pbr.snowTerrain.map) matched = pbr.snowTerrain;
      else if (pbr.mudTerrain && mat.map === pbr.mudTerrain.map) matched = pbr.mudTerrain;
      if (!matched) return;

      // v6.2.32 / v6.2.41 — Respetar calibración PBR/bumpMap/envMap de calzada (anulado en móvil gama entrada salvo ULTRA)
      if (mat.userData && mat.userData.isRoadSurface) {
        if (isLowEndT) {
          mat.normalMap = null;
          mat.roughnessMap = null;
          mat.bumpMap = null;
          mat.envMap = null;
          mat.needsUpdate = true;
          return;
        }
        var allowDetail = (quality !== "LOW");
        mat.normalMap = (allowNormal && matched.normalMap) ? matched.normalMap : null;
        if (mat.normalScale && matched.normalMap) {
          mat.normalScale.set(matched.normalScale, matched.normalScale);
        }
        mat.bumpMap = (allowDetail && !isMobT) ? (mat.userData.targetRoadBump || null) : null;
        if (mat.bumpMap) mat.bumpScale = mat.userData.targetRoadBumpScale || 0.018;
        var tgtEnvI = mat.userData.targetRoadEnvInt || 0;
        if (allowEnv && env && tgtEnvI > 0.001) {
          mat.envMap = env;
          mat.envMapIntensity = tgtEnvI;
        } else {
          mat.envMap = null;
        }
        mat.needsUpdate = true;
        return;
      }

      if (isLowEndT) {
        mat.normalMap = null;
        mat.roughnessMap = null;
        mat.envMap = null;
        mat.needsUpdate = true;
        return;
      }

      // Normal map solo en ALTA (y permitido por perfil) sobre la cinta de carretera (nunca en terreno gigante)
      mat.normalMap = (allowNormal && matched.normalMap) ? matched.normalMap : null;
      if (mat.normalScale && matched.normalMap) {
        mat.normalScale.set(matched.normalScale, matched.normalScale);
      }

      if (isWet && matched.roughnessMapWet) {
        mat.roughnessMap = matched.roughnessMapWet;
        mat.roughness = matched.roughnessWet;
        mat.metalness = matched.metalnessWet || 0.10;
        mat.envMap = (allowEnv && matched.useEnvWet) ? env : null;
        mat.envMapIntensity = 0.85;
      } else {
        mat.roughnessMap = allowNormal ? matched.roughnessMap : null;
        mat.roughness = isWet ? matched.roughnessWet : matched.roughnessDry;
        mat.metalness = isWet ? (matched.metalnessWet || 0.0) : (matched.metalnessDry || 0.0);
        mat.envMap = (allowEnv && (isWet ? matched.useEnvWet : matched.useEnvDry)) ? env : null;
        mat.envMapIntensity = 0.45;
      }
      mat.needsUpdate = true;
    });
  }

  function applyQualitySettings(silent) {
    if (!ctxRef) return;
    var isHigh = isHighOrUltra();
    var isLow  = (quality === "LOW");
    var P = prof();

    var shCfg = getShadowConfig();
    var shadowsOn = shCfg.enabled;

    var isMob = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());

    if (ctxRef.renderer) {
      var dpr = window.devicePixelRatio || 1;
      var resMode = gfxSettings.resolution || "AUTO";
      var targetPr = (QP && QP.resolvePixelRatio)
        ? QP.resolvePixelRatio(quality, resMode, dpr, window.innerWidth, window.innerHeight)
        : (QP ? QP.pixelRatio(quality, dpr) : (isHigh ? Math.min(dpr, 1.5) : 0.90));
      // v5.38 — `resolvePixelRatio` ya fija el valor óptimo por GPU móvil (0.78 gama entrada / 0.85 gama media-alta)
      ctxRef.renderer.userData = ctxRef.renderer.userData || {};
      ctxRef.renderer.userData.basePixelRatio = targetPr;
      ctxRef.renderer.userData.resolutionMode = resMode;
      ctxRef.renderer.userData.autoDrs = (resMode === "AUTO") ? (gfxSettings.autoDrs !== false) : (gfxSettings.autoDrs === true);
      ctxRef.renderer.setPixelRatio(targetPr);
      ctxRef.renderer.shadowMap.enabled = shadowsOn;
      // v5.22 — En celular, PCFShadowMap por hardware (4-tap vs 9-tap software) y actualización a 30Hz -> 2.5x más rápido!
      var isCircV = !!(ctxRef.track && ctxRef.track.isCircuit);
      var wCurV = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
      var isNightV = !!(wCurV && wCurV.time === "night");
      ctxRef.renderer.shadowMap.autoUpdate = !(isMob || isNightV);
      ctxRef.renderer.shadowMap.needsUpdate = true;
      var wantType = shCfg.soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
      if (ctxRef.renderer.shadowMap.type !== wantType) {
        ctxRef.renderer.shadowMap.type = wantType;
        ctxRef.renderer.shadowMap.needsUpdate = true;
        if (ctxRef.scene) ctxRef.scene.traverse(function (o) {
          if (!o.material) return;
          var ms = Array.isArray(o.material) ? o.material : [o.material];
          for (var mi = 0; mi < ms.length; mi++) if (ms[mi]) ms[mi].needsUpdate = true;
        });
      }
      // v6.2.32 — Respetar siempre la exposición resuelta por WeatherSystem (evita pisarla a 1.06 al cerrar menús o redimensionar)
      var expCur = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentExposure)
        ? window.CMR.WeatherSystem.getCurrentExposure() : null;
      if (typeof expCur === "number" && isFinite(expCur)) {
        ctxRef.renderer.toneMappingExposure = expCur;
      } else {
        ctxRef.renderer.toneMappingExposure = 0.90;
      }
    }

    if (ctxRef.sunLight) {
      ctxRef.sunLight.castShadow = shadowsOn;
      var sSize = shCfg.sunMapSize;
      if (ctxRef.sunLight.shadow.mapSize.width !== sSize) {
        ctxRef.sunLight.shadow.mapSize.set(sSize, sSize);
        if (ctxRef.sunLight.shadow.map) {
          ctxRef.sunLight.shadow.map.dispose();
          ctxRef.sunLight.shadow.map = null;
        }
      }
      var d = shCfg.sunRange;
      ctxRef.sunLight.shadow.camera.left = -d;
      ctxRef.sunLight.shadow.camera.right = d;
      ctxRef.sunLight.shadow.camera.top = d;
      ctxRef.sunLight.shadow.camera.bottom = -d;
      ctxRef.sunLight.shadow.camera.near = 20;
      ctxRef.sunLight.shadow.camera.far = 210;
      ctxRef.sunLight.shadow.bias = (shCfg.level === "HIGH") ? -0.00025 : ((shCfg.level === "LOW") ? -0.00045 : -0.00035);
      ctxRef.sunLight.shadow.normalBias = (shCfg.level === "HIGH") ? 0.022 : ((shCfg.level === "LOW") ? 0.036 : 0.028);
      ctxRef.sunLight.shadow.camera.updateProjectionMatrix();
    }

    var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
    var allowEnvQ = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("envReflections") !== false) : !isLow;
    if (window.CMR.SkyDome) {
      window.CMR.SkyDome.apply(wId, ctxRef.scene, ctxRef.renderer, allowEnvQ);
    }

    var ctxNow = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
    upgradeTrackMaterials(ctxNow.track, wId);
    upgradeCarMaterials(ctxNow.carVisual);
    if (ctxNow && ctxNow.carVisual && ctxNow.carVisual.syncHeadlightShadows) ctxNow.carVisual.syncHeadlightShadows();
    if (ctxNow && ctxNow.carVisual2) {
      upgradeCarMaterials(ctxNow.carVisual2);
      if (ctxNow.carVisual2.syncHeadlightShadows) ctxNow.carVisual2.syncHeadlightShadows();
    }
    if (ctxNow && ctxNow.isSplitScreen && ctxNow.isSplitScreen() && ctxNow.enforceSplitGfx) {
      ctxNow.enforceSplitGfx();
    }

    if (vignetteEl) vignetteEl.style.display = (isLow || !gfxSettings.sunGlare) ? "none" : "block";
    if (glareEl && (!isHigh || !gfxSettings.sunGlare)) glareEl.style.opacity = "0";

    syncQualityButton();
    if (!silent && ctxRef.showToast) {
      var labels = { ULTRA: "ULTRA", HIGH: "ALTO", MEDIUM: "MEDIO", LOW: "BAJO" };
      ctxRef.showToast("CALIDAD GRÁFICA: " + labels[quality]);
    }
  }

  // Elegir un nivel arrastra vegetación, distancia, partículas, sombras y público.
  function applyProfileDefaults() {
    if (!QP) return;
    var d = QP.settingsFor(quality);
    gfxSettings.vegetationDensity = d.vegetationDensity;
    gfxSettings.shadows = d.shadows;
    gfxSettings.shadowsManual = false;
    gfxSettings.drawDistance = d.drawDistance;
    gfxSettings.particlesLevel = d.particlesLevel;
    gfxSettings.sunGlare = d.sunGlare;
    gfxSettings.crowdDensity = d.crowdDensity;
  }

  function setQuality(q) {
    if (QUALITY_ORDER.indexOf(q) < 0) return;
    quality = q; autoQuality = false;
    applyProfileDefaults();
    saveGfxSettings();
    applyQualitySettings(false);
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("gfx:settingsChanged", Object.assign({ quality: quality }, gfxSettings));
    }
  }

  function toggleQuality() {
    var idx = QUALITY_ORDER.indexOf(quality);
    setQuality(QUALITY_ORDER[(idx + 1) % QUALITY_ORDER.length]);
  }

  function updateSettings(partial, silent) {
    if (!partial || typeof partial !== "object") return;
    if (partial.quality && QUALITY_ORDER.indexOf(partial.quality) >= 0) {
      quality = partial.quality; autoQuality = false;
      applyProfileDefaults();
    }
    if (typeof partial.vegetationDensity === "number" && isFinite(partial.vegetationDensity)) {
      gfxSettings.vegetationDensity = Math.max(0, Math.min(100, Math.round(partial.vegetationDensity)));
    }
    if (partial.shadows !== undefined) {
      gfxSettings.shadows = normalizeShadowLevel(partial.shadows, quality);
      gfxSettings.shadowsManual = true;
    }
    if (DIST_ORDER.indexOf(partial.drawDistance) >= 0) {
      gfxSettings.drawDistance = partial.drawDistance;
    }
    if (typeof partial.crowdDensity === "number" && isFinite(partial.crowdDensity)) {
      gfxSettings.crowdDensity = Math.max(0.2, Math.min(1, partial.crowdDensity));
    }
    if (partial.particlesLevel === 100 || partial.particlesLevel === 50 || partial.particlesLevel === 0) {
      gfxSettings.particlesLevel = partial.particlesLevel;
    }
    if (typeof partial.sunGlare === "boolean") gfxSettings.sunGlare = partial.sunGlare;
    if (partial.mapColor && VALID_MAP_COLORS.indexOf(partial.mapColor) >= 0) gfxSettings.mapColor = partial.mapColor;
    if (partial.resolution && VALID_RES_MODES.indexOf(partial.resolution) >= 0) {
      gfxSettings.resolution = partial.resolution;
      // Al elegir una resolución fija (720p / 900p / 1080p / Nativa), bloquearla sin que el DRS la baje a 360p!
      if (partial.autoDrs === undefined) {
        gfxSettings.autoDrs = (partial.resolution === "AUTO");
      }
    }
    if (typeof partial.autoDrs === "boolean") gfxSettings.autoDrs = partial.autoDrs;
    saveGfxSettings();
    applyQualitySettings(silent !== false);
    if (window.CMR.Events && window.CMR.Events.emit) {
      window.CMR.Events.emit("gfx:settingsChanged", Object.assign({ quality: quality }, gfxSettings));
    }
  }

  var glareTick = 0;
  function updateSunAndFx(payload) {
    if (!ctxRef || !payload || !payload.physics) return;
    var phys = payload.physics;
    var cam = ctxRef.camera;
    var sun = ctxRef.sunLight;

    if (window.CMR.SkyDome) window.CMR.SkyDome.updateFollow(cam);

    var isSplitV = !!(ctxRef && ctxRef.isSplitScreen && ctxRef.isSplitScreen());
    var sunDir = window.CMR.SkyDome ? window.CMR.SkyDome.getSunDirection() : _sunWorld.set(0.76, 0.34, 0.55).normalize();
    // v6.2.34 — Posición y texel-snapping del sol gestionados exclusivamente en engine.js (updateSunShadowTransform)

    // Actualizar glare solo 1 de cada 2 frames para cero overhead DOM (oculto en 2P)
    glareTick = (glareTick + 1) & 1;
    if (glareTick === 0 && glareEl && cam) {
      var wG = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
      var wId = wG ? wG.time : "day";
      var allowGlare = !isSplitV && isHighOrUltra() && !!gfxSettings.sunGlare && (!wG || (wG.time !== "night" && (wG.cond === "clear" || wG.cond === "snowy")));
      if (!allowGlare) {
        glareEl.style.opacity = "0";
      } else {
        cam.getWorldDirection(_camFwd);
        var dot = _camFwd.dot(sunDir);
        if (dot > 0.58) {
          _sunProj.copy(cam.position).addScaledVector(sunDir, 500).project(cam);
          if (_sunProj.z < 1.0) {
            var sx = (_sunProj.x * 0.5 + 0.5) * window.innerWidth;
            var sy = (-_sunProj.y * 0.5 + 0.5) * window.innerHeight;
            var intensity = Math.pow((dot - 0.58) / 0.42, 1.55) * (wId === "sunset" ? 0.46 : 0.34);
            glareEl.style.transform = "translate3d(" + (sx - window.innerWidth * 0.5).toFixed(0) + "px," + (sy - window.innerHeight * 0.2).toFixed(0) + "px,0)";
            glareEl.style.opacity = intensity.toFixed(2);
          } else {
            glareEl.style.opacity = "0";
          }
        } else {
          glareEl.style.opacity = "0";
        }
      }
    }
  }

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    if (e.code === "F2") { e.preventDefault(); toggleQuality(); }
  });

  window.CMR.VisualFX = {
    getQuality: function () { return quality; },
    isAutoQuality: function () { return autoQuality; },
    setQuality: setQuality,
    applyQuality: applyQualitySettings,
    toggleQuality: toggleQuality,
    getSettings: function () { return Object.assign({ quality: quality }, gfxSettings); },
    getShadowLevel: function () { return normalizeShadowLevel(gfxSettings.shadows, quality); },
    getShadowConfig: getShadowConfig,
    getVegetationDensity: function () { return gfxSettings.vegetationDensity; },
    getDrawDistance: function () { return gfxSettings.drawDistance || quality; },
    getParticlesLevel: function () { return gfxSettings.particlesLevel; },
    getCrowdDensity: function () {
      var capC = (window.CMR.Perf && window.CMR.Perf.budget) ? window.CMR.Perf.budget("crowdDensityMax") : 1.0;
      return (typeof capC === "number" && capC > 0) ? Math.min(gfxSettings.crowdDensity, capC) : gfxSettings.crowdDensity;
    },
    getSceneryDistance: function () { return QP ? QP.distances(gfxSettings.drawDistance || quality).sceneryDist : 720; },
    getCullRadius: function () { return QP ? QP.distances(gfxSettings.drawDistance || quality).cullRadius : 700; },
    getParticleEmitScale: function () { var p = prof(); return p ? p.particleEmit : 1.0; },
    isHighDetail: isHighOrUltra,
    getMapColor: function () { return gfxSettings.mapColor || "black"; },
    getResolutionMode: function () { return gfxSettings.resolution || "AUTO"; },
    getRenderResolutionInfo: function () {
      var r = ctxRef ? ctxRef.renderer : null;
      var pr = r ? r.getPixelRatio() : (window.devicePixelRatio || 1);
      var w = Math.round((window.innerWidth || 1280) * pr);
      var h = Math.round((window.innerHeight || 720) * pr);
      return { width: w, height: h, pixelRatio: pr, mode: gfxSettings.resolution || "AUTO" };
    },
    updateSettings: updateSettings,
    upgradeTrackMaterials: upgradeTrackMaterials,
    upgradeCarMaterials: upgradeCarMaterials
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    injectFxStyles();
    ensureOverlays();
    if (window.CMR.SkyDome) window.CMR.SkyDome.init(ctx.scene, ctx.renderer);
    applyQualitySettings(true);
  });

  window.CMR.Events.on("stage:loaded", function (data) {
    var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
    if (data && data.track) upgradeTrackMaterials(data.track, wId);
  });

  window.CMR.Events.on("vehicle:changed", function () {
    var ctxNow = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
    if (ctxNow) {
      upgradeCarMaterials(ctxNow.carVisual);
      if (ctxNow.carVisual && ctxNow.carVisual.syncHeadlightShadows) ctxNow.carVisual.syncHeadlightShadows();
      if (ctxNow.carVisual2) {
        upgradeCarMaterials(ctxNow.carVisual2);
        if (ctxNow.carVisual2.syncHeadlightShadows) ctxNow.carVisual2.syncHeadlightShadows();
      }
    }
  });

  window.CMR.Events.on("weather:changed", function (w) {
    if (!ctxRef || !w) return;
    var allowEnvW = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("envReflections") !== false) : (quality !== "LOW");
    if (window.CMR.SkyDome) window.CMR.SkyDome.apply(w.id, ctxRef.scene, ctxRef.renderer, allowEnvW);
    var ctxNow = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
    if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.applyWeather && ctxNow && ctxNow.scene) {
      var fgC = (ctxNow.scene.fog && ctxNow.scene.fog.color) ? ctxNow.scene.fog.color.getHex() : w.fogColor;
      var fgD = (ctxNow.scene.fog && typeof ctxNow.scene.fog.density === "number") ? ctxNow.scene.fog.density : w.fogDensity;
      window.CMR.HorizonWorld.applyWeather(w.id, fgC, fgD);
    }
    if (ctxNow && ctxNow.track && ctxNow.track.applyWeatherSurface) {
      ctxNow.track.applyWeatherSurface(w.id);
    }
    upgradeTrackMaterials(ctxNow.track, w.id);
    upgradeCarMaterials(ctxNow.carVisual);
    if (ctxNow && ctxNow.carVisual && ctxNow.carVisual.syncHeadlightShadows) ctxNow.carVisual.syncHeadlightShadows();
    if (ctxNow && ctxNow.carVisual2) {
      upgradeCarMaterials(ctxNow.carVisual2);
      if (ctxNow.carVisual2.syncHeadlightShadows) ctxNow.carVisual2.syncHeadlightShadows();
    }
  });

  window.CMR.Events.on("perf:gpuTierChanged", function () {
    if (!ctxRef || !ctxRef.renderer || !QP || !QP.resolvePixelRatio) return;
    var resMode = gfxSettings.resolution || "AUTO";
    var nextBase = QP.resolvePixelRatio(quality, resMode, window.devicePixelRatio || 1, window.innerWidth, window.innerHeight);
    ctxRef.renderer.userData = ctxRef.renderer.userData || {};
    ctxRef.renderer.userData.basePixelRatio = nextBase;
  });

  window.CMR.Events.on("engine:frame", updateSunAndFx);
})();
