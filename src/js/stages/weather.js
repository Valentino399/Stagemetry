/* ==========================================================
   CMR 04 PRO v2 — GFX Parte 1: Clima Dinámico + Iluminación HD
   Sincronizado con SkyDome (nubes + sol) y reflejos húmedos PBR.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var ctxRef = null;
  var hemiLight = null;
  var currentWeatherId = "day";
  var baseSurfaces = {};

  var precipGroup = null;
  var rainLines = null;
  var snowPoints = null;
  var isMobWeather = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
  var rainCount = isMobWeather ? 900 : 1500;
  var snowCount = isMobWeather ? 720 : 1200;
  var boxRadius = 44;
  var boxHeight = 28;
  var windPhase = 0;
  var tunnelDimFactor = 0.0;
  var baseSunInt = 2.15;
  var baseHemiInt = 0.44;
  var baseFogCol = new THREE.Color(0xacc6de);
  var lastResolvedExposure = 0.90;
  var tunnelFogCol = new THREE.Color(0x101318);
  var curFogCol = new THREE.Color(0xc5dff5);
  var lightningTimer = 6.0;
  var lightningFlash = 0.0;
  var lastResolvedWeather = null;
  var activeWantRain = false, activeWantSnow = false;
  var _flashCol = new THREE.Color(0xdcebff);

  // v6.2.31 — Paso 3: calibración de contraste sol/hemisférica, exposición ACES y niebla por clima.
  // Se aplica antes de PlaceLight.resolveLight. No altera `fogColor` en climas sin override de cielo
  // para mantener la unión exacta entre FogExp2 y el horizonte de SkyDome (sin cortes visibles).
  // v6.2.32 — Contraste diurno marcado bajo ACES Filmic (sin convertir el día en atardecer)
  // y atmósfera nocturna calibrada al nivel equilibrado de Spa-Francorchamps en todos los tramos.
  // v6.2.34 — Global Lighting Overhaul: relación sol/hemisférica equilibrada (~4.9:1 día, sombras legibles con detalle),
  // atardecer cálido natural (sin filtro naranja exagerado), nieve con sombras frías sin quemar y noche nivel Spa.
  var ATMOSPHERE_EXACT = {
    day:       { fogColor: 0xacc6de, fogDensity: 0.0024, sunColor: 0xffe8c0, sunIntensity: 2.15, hemiSky: 0x8cbce8, hemiGround: 0x3b3126, hemiIntensity: 0.44, exposure: 0.90 },
    sunset:    { fogColor: 0xc89a82, fogDensity: 0.0027, sunColor: 0xffc694, sunIntensity: 1.92, hemiSky: 0x8fa6c9, hemiGround: 0x362722, hemiIntensity: 0.42, exposure: 0.91 },
    overcast:  { fogDensity: 0.0032, sunColor: 0xe2e8f0, sunIntensity: 1.24, hemiSky: 0x9eb4c8, hemiGround: 0x343d44, hemiIntensity: 0.58, exposure: 0.90 },
    rain:      { fogDensity: 0.0042, sunColor: 0xb2c4d8, sunIntensity: 0.94, hemiSky: 0x70869e, hemiGround: 0x1e262e, hemiIntensity: 0.54, exposure: 0.92 },
    snowfall:  { fogDensity: 0.0031, sunColor: 0xf0f6ff, sunIntensity: 1.38, hemiSky: 0x8db8e6, hemiGround: 0x3c5470, hemiIntensity: 0.48, exposure: 0.85 },
    day_snowy: { fogDensity: 0.0024, sunColor: 0xfff0d8, sunIntensity: 1.90, hemiSky: 0x92bce8, hemiGround: 0x4b6a8c, hemiIntensity: 0.50, exposure: 0.84 },
    night:     { fogColor: 0x060b16, fogDensity: 0.0022, sunColor: 0xb8cef0, sunIntensity: 0.24, hemiSky: 0x24385c, hemiGround: 0x0c121c, hemiIntensity: 0.22, exposure: 0.98 }
  };

  function applyAtmosphereGrade(hd, w) {
    if (!hd || !w) return hd;
    var exact = ATMOSPHERE_EXACT[w.id];
    if (exact) {
      for (var k in exact) {
        if (Object.prototype.hasOwnProperty.call(exact, k)) hd[k] = exact[k];
      }
      return hd;
    }
    var t = w.time || "day";
    var c = w.cond || "clear";
    if (t === "night") {
      // Noche compuesta (lluvia, nieve, tormenta, neblina): conservar balance Spa legible y nítido
      hd.sunColor = 0xb8cef0;
      hd.sunIntensity = Math.min(0.32, Math.max(0.14, hd.sunIntensity * 0.72));
      hd.hemiSky = 0x203456;
      hd.hemiGround = 0x0a101a;
      hd.hemiIntensity = Math.min(0.28, Math.max(0.16, hd.hemiIntensity * 0.85));
      hd.exposure = (c === "storm") ? 0.92 : ((c === "rain" || c === "snow") ? 0.95 : 0.96);
      if (c === "rain") hd.fogDensity = 0.0038;
      else if (c === "snow" || c === "snowy") hd.fogDensity = (c === "snowy") ? 0.0025 : 0.0034;
    } else if (t === "sunset") {
      hd.sunIntensity *= 1.18;
      hd.hemiIntensity *= 0.82;
      hd.hemiSky = 0x8fa2be;
      hd.exposure = Math.max(0.84, hd.exposure - 0.08);
      if (c !== "fog" && c !== "storm") hd.fogDensity *= 1.10;
    } else {
      if (c === "fog") {
        hd.sunIntensity *= 1.16;
        hd.hemiIntensity *= 0.86;
        hd.exposure = 0.89;
      } else if (c === "storm") {
        var isBliz = (w.surfaceMode === "snow");
        hd.sunIntensity *= isBliz ? 1.20 : 1.18;
        hd.hemiIntensity *= isBliz ? 0.86 : 0.88;
        hd.exposure = isBliz ? 0.86 : 0.89;
      } else {
        hd.sunIntensity *= 1.20;
        hd.hemiIntensity *= 0.82;
        hd.exposure = Math.max(0.84, hd.exposure - 0.10);
        hd.fogDensity *= 1.12;
      }
    }
    return hd;
  }

  function snapshotBaseSurfaces() {
    if (!window.CMR.Config || !window.CMR.Config.SURFACES) return;
    var surfs = window.CMR.Config.SURFACES;
    for (var k in surfs) {
      if (surfs.hasOwnProperty(k)) {
        baseSurfaces[k] = {
          muLon: surfs[k].muLon,
          muLat: surfs[k].muLat,
          latStiffness: surfs[k].latStiffness,
          driftLatStiff: surfs[k].driftLatStiff
        };
      }
    }
  }

  function applyGripModifier(mult) {
    if (!window.CMR.Config || !window.CMR.Config.SURFACES) return;
    var surfs = window.CMR.Config.SURFACES;
    for (var k in baseSurfaces) {
      if (!surfs[k]) continue;
      surfs[k].muLon         = baseSurfaces[k].muLon * mult;
      surfs[k].muLat         = baseSurfaces[k].muLat * mult;
      surfs[k].latStiffness  = baseSurfaces[k].latStiffness * (0.35 + 0.65 * mult);
      surfs[k].driftLatStiff = baseSurfaces[k].driftLatStiff * mult;
    }
  }

  function makeSnowSprite() {
    var c = document.createElement("canvas");
    c.width = 32; c.height = 32;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(16, 16, 2, 16, 16, 15);
    g.addColorStop(0, "rgba(255,255,255,0.96)");
    g.addColorStop(0.5, "rgba(235,245,255,0.68)");
    g.addColorStop(1, "rgba(235,245,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }

  function buildPrecipitation(scene) {
    precipGroup = new THREE.Group();
    precipGroup.name = "WeatherPrecipitationHD";

    var rainPos = new Float32Array(rainCount * 6);
    for (var i = 0; i < rainCount; i++) {
      var x = (Math.random() - 0.5) * boxRadius * 2;
      var y = Math.random() * boxHeight;
      var z = (Math.random() - 0.5) * boxRadius * 2;
      var idx = i * 6;
      rainPos[idx] = x; rainPos[idx + 1] = y; rainPos[idx + 2] = z;
      rainPos[idx + 3] = x + 0.08; rainPos[idx + 4] = y - 1.0; rainPos[idx + 5] = z + 0.08;
    }
    var rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    rainLines = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({
      color: 0xd0e4f8, transparent: true, opacity: 0.44, depthWrite: false
    }));
    rainLines.visible = false;
    rainLines.frustumCulled = false;
    precipGroup.add(rainLines);

    var snowPos = new Float32Array(snowCount * 3);
    for (var j = 0; j < snowCount; j++) {
      snowPos[j * 3]     = (Math.random() - 0.5) * boxRadius * 2;
      snowPos[j * 3 + 1] = Math.random() * boxHeight;
      snowPos[j * 3 + 2] = (Math.random() - 0.5) * boxRadius * 2;
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    snowPoints = new THREE.Points(sGeo, new THREE.PointsMaterial({
      color: 0xffffff, map: makeSnowSprite(), size: 0.42, transparent: true, opacity: 0.88, depthWrite: false
    }));
    snowPoints.visible = false;
    snowPoints.frustumCulled = false;
    precipGroup.add(snowPoints);

    scene.add(precipGroup);
  }

  function findHemi(scene) {
    for (var i = 0; i < scene.children.length; i++) {
      if (scene.children[i].isHemisphereLight) return scene.children[i];
    }
    return null;
  }

  function activeCountryId() {
    var stDef = (window.CMR.StageManager && window.CMR.StageManager.getCurrentStageDef)
      ? window.CMR.StageManager.getCurrentStageDef() : null;
    return (stDef && stDef.country) ? stDef.country : null;
  }

  function applyWeather(weatherId, silent) {
    if (!ctxRef || !window.CMR.StageData) return;
    var stDef = (window.CMR.StageManager && window.CMR.StageManager.getCurrentStageDef)
      ? window.CMR.StageManager.getCurrentStageDef() : null;
    var placeId = (stDef && stDef.country) ? stDef.country : null;
    var w = window.CMR.StageData.getWeather(weatherId, placeId);
    var hd = {
      fogColor: w.fogColor, fogDensity: w.fogDensity,
      sunIntensity: w.sunIntensity, hemiSky: w.hemiSky, hemiGround: w.hemiGround,
      hemiIntensity: w.hemiIntensity, exposure: w.exposure,
      lampOpacity: w.lampOpacity !== undefined ? w.lampOpacity : 0.25,
      lampScale: w.lampScale !== undefined ? w.lampScale : 2.2
    };
    currentWeatherId = w.id;
    lastResolvedWeather = w;

    hd = applyAtmosphereGrade(hd, w);

    // v5.2 / v6.2.32 — Luz y atmósfera según el país del tramo activo (altura del sol, bruma, rebote del suelo)
    var sunColorHex = (hd.sunColor !== undefined) ? hd.sunColor : w.sunColor;
    if (window.CMR.PlaceLight) {
      hd = window.CMR.PlaceLight.resolveLight(placeId, w.id, hd, sunColorHex);
      sunColorHex = hd.sunColor;
    }
    if (window.CMR.SkyDome && window.CMR.SkyDome.setPlace) window.CMR.SkyDome.setPlace(placeId);

    // v5.39 — Si el radio de dibujado es corto (ej. BAJO/MEDIO en móvil), reforzar suavemente la niebla
    // para que los chunks lejanos de terreno se fundan en la bruma antes de ocultarse (sin cortes rectos!)
    var effFogDens = hd.fogDensity;
    if (window.CMR.VisualFX && window.CMR.VisualFX.getCullRadius) {
      var curCullR = window.CMR.VisualFX.getCullRadius();
      var isMobF = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
      if (isMobF && curCullR <= 560) {
        var minFog = (curCullR <= 440) ? 0.0033 : 0.0024;
        if (effFogDens < minFog) effFogDens = minFog;
      }
    }
    ctxRef.scene.background = new THREE.Color(hd.fogColor);
    ctxRef.scene.fog = new THREE.FogExp2(hd.fogColor, effFogDens);
    // HorizonWorld se sincroniza en visual_fx.js (weather:changed) justo después de SkyDome.apply para usar sunDir fresco

    baseSunInt = hd.sunIntensity;
    baseHemiInt = hd.hemiIntensity;
    baseFogCol.setHex(hd.fogColor);
    tunnelDimFactor = 0.0;

    if (ctxRef.sunLight) {
      ctxRef.sunLight.color.setHex(sunColorHex);
      ctxRef.sunLight.intensity = hd.sunIntensity;
    }
    if (!hemiLight) hemiLight = findHemi(ctxRef.scene);
    if (hemiLight) {
      hemiLight.color.setHex(hd.hemiSky);
      hemiLight.groundColor.setHex(hd.hemiGround);
      hemiLight.intensity = hd.hemiIntensity;
    }
    if (ctxRef.renderer) {
      lastResolvedExposure = (typeof hd.exposure === "number" && isFinite(hd.exposure)) ? hd.exposure : 0.82;
      ctxRef.renderer.toneMappingExposure = lastResolvedExposure;
      var isMobW = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
      var isCircW = !!(stDef && (stDef.isCircuit || stDef.closed));
      var isSplitNowW = !!(ctxRef.isSplitScreen && ctxRef.isSplitScreen());
      var shLvlW = (window.CMR.VisualFX && window.CMR.VisualFX.getShadowLevel) ? window.CMR.VisualFX.getShadowLevel() : "MEDIUM";
      var wantAutoSh = !(isMobW || isSplitNowW || (w.time === "night" && isCircW && shLvlW === "LOW"));
      if (ctxRef.renderer.shadowMap.autoUpdate !== wantAutoSh) {
        ctxRef.renderer.shadowMap.autoUpdate = wantAutoSh;
        ctxRef.renderer.shadowMap.needsUpdate = true;
      }
    }

    activeWantRain = (w.precip === "rain");
    activeWantSnow = (w.precip === "snow");
    if (rainLines) {
      rainLines.visible = activeWantRain;
      rainLines.material.opacity = (w.intensity >= 2) ? 0.68 : 0.44;
      rainLines.material.color.setHex(w.time === "night" ? 0x9cb8d8 : 0xd0e4f8);
    }
    if (snowPoints) {
      snowPoints.visible = activeWantSnow;
      snowPoints.material.size = (w.intensity >= 2) ? 0.56 : 0.42;
      snowPoints.material.opacity = (w.intensity >= 2) ? 0.96 : 0.86;
      snowPoints.material.color.setHex(w.time === "night" ? 0xb8cce2 : 0xffffff);
    }
    lightningFlash = 0.0;
    lightningTimer = 3.5 + Math.random() * 5.0;

    applyGripModifier(w.gripMult);

    var engCtxW = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
    var visual = engCtxW ? engCtxW.carVisual : null;
    if (visual && visual.setLightPod) visual.setLightPod(!!w.autoLights);
    if (engCtxW && engCtxW.carVisual2 && engCtxW.carVisual2.setLightPod) engCtxW.carVisual2.setLightPod(!!w.autoLights);

    if (window.CMR.SceneryHD && window.CMR.SceneryHD.updateLampGlow) {
      window.CMR.SceneryHD.updateLampGlow(hd.lampOpacity, hd.lampScale);
    }
    window.CMR.Events.emit("weather:changed", w);
    if (!silent && ctxRef.showToast) ctxRef.showToast("CLIMA HD: " + w.name);
  }

  function nextWeather() {
    if (!window.CMR.StageData) return;
    var list = window.CMR.StageData.WEATHER_ORDER;
    var idx = list.indexOf(currentWeatherId);
    applyWeather(list[(idx + 1) % list.length], false);
  }

  function nextTime() {
    var SD = window.CMR.StageData;
    if (!SD || !SD.parseWeather) return;
    var pw = SD.parseWeather(currentWeatherId);
    var list = SD.TIME_ORDER || ["day", "sunset", "night"];
    var nt = list[(list.indexOf(pw.time) + 1) % list.length];
    applyWeather(SD.composeWeather(nt, pw.cond), false);
  }

  function nextCondition() {
    var SD = window.CMR.StageData;
    if (!SD || !SD.parseWeather) return;
    var pw = SD.parseWeather(currentWeatherId);
    var list = SD.COND_ORDER || ["clear", "overcast", "fog", "rain", "storm", "snowy", "snow"];
    var nc = list[(list.indexOf(pw.cond) + 1) % list.length];
    applyWeather(SD.composeWeather(pw.time, nc), false);
  }

  function syncForCamera(cam) {
    if (!precipGroup || !cam || (!activeWantRain && !activeWantSnow)) return;
    precipGroup.position.set(cam.position.x, cam.position.y - 3.5, cam.position.z);
    var trk = ctxRef ? ctxRef.track : null;
    var inT = !!(trk && typeof trk.isPointInTunnel === "function" && trk.isPointInTunnel(cam.position.x, cam.position.z, 0.005));
    if (rainLines) rainLines.visible = activeWantRain && !inT;
    if (snowPoints) snowPoints.visible = activeWantSnow && !inT;
  }

  function onFrame(payload) {
    if (!precipGroup || !payload) return;
    var isSplitW = !!(window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive());
    var dt = Math.min(0.06, payload.dt || 0.016);
    var phys = payload.physics;
    windPhase += dt;

    var curW = lastResolvedWeather || (window.CMR.StageData ? window.CMR.StageData.getWeather(currentWeatherId, activeCountryId()) : null);
    var wantRain = !!(curW && curW.precip === "rain");
    var wantSnow = !!(curW && curW.precip === "snow");
    var isHeavy = !!(curW && curW.intensity >= 2);
    var windM = (curW && curW.windMult) ? curW.windMult : 1.0;

    // Relámpagos en tormenta fuerte
    var prevFlash = lightningFlash;
    if (curW && curW.lightning) {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningFlash = 1.0;
        lightningTimer = (Math.random() < 0.35) ? (0.16 + Math.random() * 0.14) : (4.2 + Math.random() * 6.8);
      } else if (lightningFlash > 0) {
        lightningFlash = Math.max(0, lightningFlash - dt * 6.5);
      }
    } else if (lightningFlash > 0) {
      lightningFlash = 0;
    }

    // OCLUSIÓN DE CLIMA EN TÚNELES: detecta si el auto O la cámara están dentro de un túnel!
    var trk = ctxRef ? ctxRef.track : null;
    var cam = ctxRef ? ctxRef.camera : null;
    var carInTunnel = !!(payload.trackInfo && payload.trackInfo.inTunnel);
    var camInTunnel = false;
    var hasTunCheck = !!(trk && typeof trk.isPointInTunnel === "function");
    if (hasTunCheck) {
      if (!carInTunnel && trk.isPointInTunnel(phys.pos.x, phys.pos.z, 0.004)) carInTunnel = true;
      if (cam && trk.isPointInTunnel(cam.position.x, cam.position.z, 0.005)) camInTunnel = true;
    }
    var insideTunnel = carInTunnel || camInTunnel;

    if (rainLines)  rainLines.visible  = wantRain && !insideTunnel;
    if (snowPoints) snowPoints.visible = wantSnow && !insideTunnel;

    // Oscurecimiento atmosférico progresivo al entrar al túnel (elimina el sol de mediodía dentro de la bóveda!)
    var inOpenGal = !!(payload.trackInfo && payload.trackInfo.inOpenGallery);
    var targetDim = insideTunnel ? (inOpenGal ? 0.35 : 1.0) : 0.0;
    var prevDim = tunnelDimFactor;
    tunnelDimFactor += (targetDim - tunnelDimFactor) * Math.min(1.0, dt * 6.5);
    if (Math.abs(tunnelDimFactor - prevDim) > 0.001 || insideTunnel || lightningFlash > 0 || prevFlash > 0) {
      var fl = insideTunnel ? 0 : lightningFlash;
      if (ctxRef.sunLight) {
        ctxRef.sunLight.intensity = baseSunInt * (1.0 - tunnelDimFactor * 0.88) + fl * 2.2;
      }
      if (hemiLight) {
        hemiLight.intensity = baseHemiInt * (1.0 - tunnelDimFactor * 0.68) + fl * 0.95;
      }
      // v6.2.34 — Adaptación ocular suave al entrar y salir de túneles (sin sobreexponer ni dejar negro)
      if (ctxRef.renderer) {
        var tunTargetExp = Math.max(lastResolvedExposure, 1.04);
        ctxRef.renderer.toneMappingExposure = lastResolvedExposure + (tunTargetExp - lastResolvedExposure) * tunnelDimFactor;
      }
      if (ctxRef.scene && ctxRef.scene.fog && ctxRef.scene.fog.color) {
        curFogCol.copy(baseFogCol).lerp(tunnelFogCol, tunnelDimFactor * 0.85);
        if (fl > 0.01) curFogCol.lerp(_flashCol, fl * 0.55);
        ctxRef.scene.fog.color.copy(curFogCol);
        if (ctxRef.scene.background && ctxRef.scene.background.isColor) ctxRef.scene.background.copy(curFogCol);
      }
    }

    var baseX = phys.pos.x, baseY = phys.pos.y - 3.5, baseZ = phys.pos.z;
    precipGroup.position.set(baseX, baseY, baseZ);

    var cam2W = (isSplitW && ctxRef) ? ctxRef.camera2 : null;
    var p2Outside = !!(cam2W && !(hasTunCheck && trk.isPointInTunnel(cam2W.position.x, cam2W.position.z, 0.005)));
    if (insideTunnel && !p2Outside) return;

    // Comprobar si estamos cerca de una boca de túnel (< 65m) para recortar gotas que caerían adentro!
    var nearTunnelMouth = false;
    if (hasTunCheck && typeof trk.isNearAnyTunnel === "function") {
      nearTunnelMouth = trk.isNearAnyTunnel(phys.pos.x, phys.pos.z, 65.0);
    }

    var shouldSimRain = wantRain && (!insideTunnel || p2Outside);
    var shouldSimSnow = wantSnow && (!insideTunnel || p2Outside);

    if (rainLines && shouldSimRain) {
      var arr = rainLines.geometry.attributes.position.array;
      var fall = (isHeavy ? 78 : 54) * dt;
      var windX = isHeavy ? (Math.sin(windPhase * 1.4) * 11.0 * dt) : 0;
      var vx = -phys.vel.x * 0.45 * dt + windX;
      var vz = -phys.vel.z * 0.45 * dt;
      var dropLen = isHeavy ? 2.15 : 1.45;
      var streakX = (isHeavy ? 0.28 : 0.09) - phys.vel.x * 0.018;
      var streakZ = (isHeavy ? 0.18 : 0.09) - phys.vel.z * 0.018;
      for (var i = 0; i < rainCount; i++) {
        var idx = i * 6;
        var y = arr[idx + 1] - fall;
        var x = arr[idx] + vx;
        var z = arr[idx + 2] + vz;
        if (y < 0) {
          y += boxHeight;
          x = (Math.random() - 0.5) * boxRadius * 2;
          z = (Math.random() - 0.5) * boxRadius * 2;
        }
        if (x > boxRadius) x -= boxRadius * 2; else if (x < -boxRadius) x += boxRadius * 2;
        if (z > boxRadius) z -= boxRadius * 2; else if (z < -boxRadius) z += boxRadius * 2;
        // Evitar que caigan gotas dentro de la cabina (vista 1ra persona limpia)
        if (y < 5.6 && (x * x + z * z) < 2.25) {
          x += (x >= 0 ? 2.4 : -2.4);
        }
        if (nearTunnelMouth && trk.isPointInTunnel(baseX + x, baseZ + z, 0.002)) {
          arr[idx] = x; arr[idx + 1] = -999; arr[idx + 2] = z;
          arr[idx + 3] = x; arr[idx + 4] = -999; arr[idx + 5] = z;
        } else {
          arr[idx] = x; arr[idx + 1] = y; arr[idx + 2] = z;
          arr[idx + 3] = x + streakX;
          arr[idx + 4] = y - dropLen;
          arr[idx + 5] = z + streakZ;
        }
      }
      rainLines.geometry.attributes.position.needsUpdate = true;
    }

    if (snowPoints && shouldSimSnow) {
      var sArr = snowPoints.geometry.attributes.position.array;
      var sFall = (isHeavy ? 9.5 : 5.0) * dt;
      var dx = Math.sin(windPhase * (isHeavy ? 2.1 : 0.9)) * (2.1 * windM) * dt - phys.vel.x * 0.18 * dt;
      var dz = Math.cos(windPhase * (isHeavy ? 1.7 : 0.7)) * (1.8 * windM) * dt - phys.vel.z * 0.18 * dt;
      for (var j = 0; j < snowCount; j++) {
        var jdx = j * 3;
        var sy = sArr[jdx + 1] - sFall;
        var sx = sArr[jdx] + dx;
        var sz = sArr[jdx + 2] + dz;
        if (sy < 0) {
          sy += boxHeight;
          sx = (Math.random() - 0.5) * boxRadius * 2;
          sz = (Math.random() - 0.5) * boxRadius * 2;
        }
        if (sx > boxRadius) sx -= boxRadius * 2; else if (sx < -boxRadius) sx += boxRadius * 2;
        if (sz > boxRadius) sz -= boxRadius * 2; else if (sz < -boxRadius) sz += boxRadius * 2;
        if (nearTunnelMouth && trk.isPointInTunnel(baseX + sx, baseZ + sz, 0.002)) {
          sArr[jdx] = sx; sArr[jdx + 1] = -999; sArr[jdx + 2] = sz;
        } else {
          sArr[jdx] = sx; sArr[jdx + 1] = sy; sArr[jdx + 2] = sz;
        }
      }
      snowPoints.geometry.attributes.position.needsUpdate = true;
    }
  }

  window.CMR.WeatherSystem = {
    apply: applyWeather,
    next: nextWeather,
    nextTime: nextTime,
    nextCondition: nextCondition,
    syncForCamera: syncForCamera,
    getCurrentId: function () { return currentWeatherId; },
    getCurrentExposure: function () { return lastResolvedExposure; },
    getCurrent: function () { return lastResolvedWeather || (window.CMR.StageData ? window.CMR.StageData.getWeather(currentWeatherId, activeCountryId()) : null); }
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    snapshotBaseSurfaces();
    buildPrecipitation(ctx.scene);
  });
  window.CMR.Events.on("gfx:settingsChanged", function () {
    if (ctxRef && currentWeatherId) applyWeather(currentWeatherId, true);
  });
  window.CMR.Events.on("engine:frame", onFrame);
})();
