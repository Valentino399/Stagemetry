/* ==========================================================
   CMR 04 PRO v2 — Horizonte 360° de Cordilleras & Agua Animada
   en Lagos (Värmland / Finlandia) y Costa Marítima (Costa Daurada)
   1. Anillo 360° de Montañas / Sierras Lejanas (2 Draw Calls):
      - Doble capa (cordillera media a 560m y picos altos a 810m)
        que rodea 360° a la cámara eliminando todo corte plano.
      - Perfil adaptado automáticamente a cada país:
        * VÄRMLAND (Suecia): picos alpinos agudos nevados.
        * COSTA DAURADA (España): sierras rocosas mediterráneas y
          cabo costero abierto hacia el mar.
        * FINLANDIA: colinas boscosas nórdicas azul-verdosas.
      - Shader liviano con fundido atmosférico suave sincronizado con
        el color de niebla del clima (incluso en lluvia o noche!).
   2. Agua Animada en Lagos y Costa (1 solo ShaderMaterial GPU):
      - Olas sutiles animadas en vértices + normales analíticas.
      - Reflejo especular solar/lunar + Fresnel del cielo.
      - Espuma blanca animada siguiendo la línea real de la orilla
        mediante el atributo `aDepth = waterY - terrainElev(x, z)`.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var horizonGroup = null;
  var activeBiome = "finland";
  var ringMaterials = [];
  var activeWaterMaterials = [];
  var waterTime = 0;

  var BIOME_MOUNTAINS = {
    sweden: {
      style: "boreal_snow",
      baseCol:  [0.24, 0.32, 0.42],
      slopeCol: [0.36, 0.44, 0.54],
      peakCol:  [0.92, 0.96, 1.00],
      snowLine: 0.46,
      sharpness: 1.35,
      hNear: 108, hFar: 174,
      seaGap: false
    },
    spain: {
      style: "mediterranean_sierra",
      baseCol:  [0.38, 0.35, 0.28],
      slopeCol: [0.58, 0.50, 0.38],
      peakCol:  [0.74, 0.68, 0.57],
      snowLine: 0.88,
      sharpness: 1.42,
      hNear: 112, hFar: 172,
      seaGap: true
    },
    finland: {
      style: "nordic_moraine",
      baseCol:  [0.16, 0.28, 0.20],
      slopeCol: [0.22, 0.36, 0.25],
      peakCol:  [0.31, 0.44, 0.34],
      snowLine: 0.98,
      sharpness: 0.78,
      hNear: 62, hFar: 96,
      seaGap: false
    },
    monaco: {
      style: "alpine_peaks",
      baseCol:  [0.18, 0.22, 0.30],
      slopeCol: [0.32, 0.36, 0.44],
      peakCol:  [0.92, 0.95, 1.00],
      snowLine: 0.48,
      sharpness: 1.85,
      hNear: 152, hFar: 235,
      seaGap: false
    },
    argentina: {
      style: "cordoba_sierras",
      baseCol:  [0.35, 0.31, 0.22],
      slopeCol: [0.52, 0.46, 0.34],
      peakCol:  [0.66, 0.60, 0.50],
      snowLine: 0.84,
      sharpness: 1.12,
      hNear: 118, hFar: 184,
      seaGap: false
    },
    uk: {
      style: "welsh_hills",
      baseCol:  [0.14, 0.24, 0.16],
      slopeCol: [0.22, 0.33, 0.22],
      peakCol:  [0.36, 0.42, 0.34],
      snowLine: 0.96,
      sharpness: 0.95,
      hNear: 88, hFar: 138,
      seaGap: false
    },
    japan: {
      style: "japan_cedar_peaks",
      baseCol:  [0.12, 0.25, 0.18],
      slopeCol: [0.18, 0.34, 0.24],
      peakCol:  [0.38, 0.48, 0.46],
      snowLine: 0.82,
      sharpness: 1.55,
      hNear: 132, hFar: 205,
      seaGap: false
    },
    usa: {
      style: "rockies_pine",
      baseCol:  [0.18, 0.28, 0.18],
      slopeCol: [0.34, 0.38, 0.28],
      peakCol:  [0.72, 0.76, 0.82],
      snowLine: 0.66,
      sharpness: 1.48,
      hNear: 126, hFar: 196,
      seaGap: false
    },
    australia: {
      style: "outback_ranges",
      baseCol:  [0.44, 0.28, 0.18],
      slopeCol: [0.58, 0.36, 0.24],
      peakCol:  [0.68, 0.46, 0.34],
      snowLine: 0.99,
      sharpness: 0.72,
      hNear: 64, hFar: 102,
      seaGap: false
    },
    greece: {
      style: "acropolis_arid",
      baseCol:  [0.44, 0.40, 0.31],
      slopeCol: [0.62, 0.56, 0.44],
      peakCol:  [0.78, 0.74, 0.64],
      snowLine: 0.92,
      sharpness: 1.56,
      hNear: 134, hFar: 204,
      seaGap: false
    },
    germany: {
      style: "mosel_hills",
      baseCol:  [0.18, 0.30, 0.18],
      slopeCol: [0.32, 0.44, 0.24],
      peakCol:  [0.44, 0.52, 0.36],
      snowLine: 0.96,
      sharpness: 0.88,
      hNear: 92, hFar: 142,
      seaGap: false
    }
  };

  function hHash2(ix, iz, sd) {
    var v = Math.sin(ix * 127.1 + iz * 311.7 + sd * 59.3) * 43758.5453;
    return v - Math.floor(v);
  }
  function hNoise2(x, z, sd) {
    var ix = Math.floor(x), iz = Math.floor(z);
    var fx = x - ix, fz = z - iz;
    var ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
    var a = hHash2(ix, iz, sd), b = hHash2(ix + 1, iz, sd);
    var c = hHash2(ix, iz + 1, sd), d = hHash2(ix + 1, iz + 1, sd);
    return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uz;
  }
  function hFbmCircle(ang, freq, sd, octaves) {
    var sum = 0, amp = 0.5, f = freq, norm = 0;
    for (var o = 0; o < (octaves || 4); o++) {
      var x = Math.cos(ang) * f, z = Math.sin(ang) * f;
      sum += hNoise2(x, z, sd + o * 17.3) * amp;
      norm += amp; amp *= 0.5; f *= 2.05;
    }
    return sum / (norm || 1);
  }
  function hRidgedCircle(ang, freq, sd, octaves) {
    var sum = 0, amp = 0.52, f = freq, norm = 0;
    for (var o = 0; o < (octaves || 4); o++) {
      var x = Math.cos(ang) * f, z = Math.sin(ang) * f;
      var n = 1.0 - Math.abs(hNoise2(x, z, sd + o * 23.1) * 2.0 - 1.0);
      sum += (n * n) * amp;
      norm += amp; amp *= 0.48; f *= 2.12;
    }
    return sum / (norm || 1);
  }

  var WEATHER_HAZE = {
    day:      { color: 0xacc6de, nearMix: 0.38, farMix: 0.66, lightMult: 0.96 },
    sunset:   { color: 0xc89a82, nearMix: 0.44, farMix: 0.70, lightMult: 0.88 },
    overcast: { color: 0xaab7c4, nearMix: 0.48, farMix: 0.74, lightMult: 0.84 },
    rain:     { color: 0x5c6d7f, nearMix: 0.54, farMix: 0.78, lightMult: 0.72 },
    snowfall: { color: 0xc0d6e8, nearMix: 0.48, farMix: 0.74, lightMult: 0.92 },
    night:    { color: 0x060b16, nearMix: 0.50, farMix: 0.78, lightMult: 0.22 }
  };

  function buildMountainRingGeo(radius, maxH, segs, cfg, seedOffset, isFar) {
    var pos = [];
    var col = [];
    var idx = [];
    var ringSegs = Math.max(segs, 128);

    for (var i = 0; i <= ringSegs; i++) {
      var u = i / ringSegs;
      var ang = u * Math.PI * 2;
      var cx = Math.cos(ang) * radius;
      var cz = Math.sin(ang) * radius;

      // Perfil geomorfológico no-periódico con Domain Warping y Ridged Multifractal por país!
      var warpAng = ang + (hFbmCircle(ang, 1.6, seedOffset + 4.2, 2) - 0.5) * 0.35;
      var macro  = hFbmCircle(warpAng, 2.2, seedOffset, 4);
      var crag   = hRidgedCircle(warpAng, 3.6, seedOffset + 11.7, 4);
      var ridge;

      if (cfg.style === "cordoba_sierras") {
        // Sierras de Córdoba: mesetas escalonadas (Pampa de Achala) con lomos anchos y mogotes graníticos
        var rawA = macro * 0.58 + crag * 0.42;
        var plateau = Math.min(0.84, rawA * 1.15);
        ridge = Math.pow(plateau * 0.72 + crag * 0.28, cfg.sharpness);
      } else if (cfg.style === "alpine_peaks") {
        // Alpes Marítimos (Monte Carlo): picos agudos, aristas pronunciadas y collados profundos
        ridge = Math.pow(crag * 0.72 + macro * 0.28, cfg.sharpness);
      } else if (cfg.style === "mediterranean_sierra") {
        // Sierras Mediterráneas (España): crestas calizas dentadas y pasos secos
        ridge = Math.pow(crag * 0.55 + macro * 0.45, cfg.sharpness);
      } else if (cfg.style === "nordic_moraine") {
        // Finlandia: horizonte de lomas bajas boscosas muy suaves
        ridge = Math.pow(macro * 0.78 + crag * 0.22, cfg.sharpness);
      } else {
        // Suecia boreal: cordillera nórdica ondulada con crestas nevadas
        ridge = Math.pow(macro * 0.52 + crag * 0.48, cfg.sharpness);
      }

      var hFrac = 0.16 + ridge * 0.84;

      if (cfg.seaGap) {
        var seaFactor = Math.max(0, Math.sin(ang - 0.6));
        hFrac *= (1.0 - seaFactor * 0.76);
      }

      var peakY = maxH * hFrac;
      var midY  = peakY * 0.48 - 6.0;
      var baseY = -88.0;

      // Sutil variación direccional de luz solar para dar volumen 3D a las laderas del horizonte
      var sunShade = 0.88 + 0.18 * Math.cos(ang - 0.85);
      var snowT = Math.max(0, Math.min(1, (hFrac - cfg.snowLine) / Math.max(0.08, 1.0 - cfg.snowLine)));
      var mr = cfg.slopeCol[0] * sunShade;
      var mg = cfg.slopeCol[1] * sunShade;
      var mb = cfg.slopeCol[2] * sunShade;
      var pr = (cfg.slopeCol[0] * (1 - snowT) + cfg.peakCol[0] * snowT) * sunShade;
      var pg = (cfg.slopeCol[1] * (1 - snowT) + cfg.peakCol[1] * snowT) * sunShade;
      var pb = (cfg.slopeCol[2] * (1 - snowT) + cfg.peakCol[2] * snowT) * sunShade;

      if (isFar) {
        mr *= 0.92; mg *= 0.95; mb *= 1.04;
        pr *= 0.92; pg *= 0.95; pb *= 1.04;
      }

      // 3 niveles verticales (base -> media ladera -> cumbre) para degradado geológico natural!
      pos.push(cx, baseY, cz,  cx, midY, cz,  cx, peakY, cz);
      col.push(
        cfg.baseCol[0], cfg.baseCol[1], cfg.baseCol[2],
        mr, mg, mb,
        pr, pg, pb
      );
    }

    for (var s = 0; s < ringSegs; s++) {
      var a = s * 3;
      var b = (s + 1) * 3;
      idx.push(a, a + 1, b,  a + 1, b + 1, b);
      idx.push(a + 1, a + 2, b + 1,  a + 2, b + 2, b + 1);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  }

  var horizonFloorMat = null;
  var horizonFloorBaseCol = new THREE.Color(0x506050);

  function makeMountainMaterial(hazeMix) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uFogColor:    { value: new THREE.Color(0xc5dff5) },
        uHazeMix:     { value: hazeMix },
        uLightMult:   { value: 1.0 },
        uSnowCover:   { value: 0.0 },
        uMudTint:     { value: 0.0 }
      },
      vertexShader: [
        "attribute vec3 color;",
        "varying vec3 vColor;",
        "varying float vY;",
        "void main() {",
        "  vColor = color;",
        "  vY = position.y;",
        "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform vec3 uFogColor;",
        "uniform float uHazeMix;",
        "uniform float uLightMult;",
        "uniform float uSnowCover;",
        "uniform float uMudTint;",
        "varying vec3 vColor;",
        "varying float vY;",
        "void main() {",
        "  vec3 base = vColor;",
        "  if (uSnowCover > 0.01) {",
        "    float peakSnow = smoothstep(-20.0, 48.0, vY) * 0.25 + 0.72;",
        "    base = mix(base, vec3(0.86, 0.91, 0.97), clamp(uSnowCover * peakSnow, 0.0, 0.92));",
        "  } else if (uMudTint > 0.01) {",
        "    base = mix(base, base * vec3(0.76, 0.68, 0.58), uMudTint);",
        "  }",
        "  base *= uLightMult;",
        "  float lowFog = 1.0 - smoothstep(-25.0, 62.0, vY);",
        "  float mixF = clamp(uHazeMix + lowFog * 0.45, 0.0, 0.96);",
        "  vec3 finalCol = mix(base, uFogColor, mixF);",
        "  gl_FragColor = vec4(finalCol, 1.0);",
        "}"
      ].join("\n"),
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
  }

  function rebuildMountainRings(scene, biomeId) {
    if (!scene) return;
    if (horizonGroup) {
      scene.remove(horizonGroup);
      horizonGroup.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
    ringMaterials = [];

    var cfg = BIOME_MOUNTAINS[biomeId] || BIOME_MOUNTAINS.finland;
    horizonGroup = new THREE.Group();
    horizonGroup.name = "Horizon360Mountains_" + biomeId;

    var matFar  = makeMountainMaterial(0.62);
    var matNear = makeMountainMaterial(0.36);
    ringMaterials.push(matNear, matFar);

    var meshFar  = new THREE.Mesh(buildMountainRingGeo(960, cfg.hFar, 96, cfg, 2.7, true), matFar);
    var meshNear = new THREE.Mesh(buildMountainRingGeo(740, cfg.hNear, 96, cfg, 0.9, false), matNear);
    meshFar.renderOrder = -900;
    meshNear.renderOrder = -850;
    meshFar.frustumCulled = false;
    meshNear.frustumCulled = false;

    // Falda de horizonte lejano (r=120..1120m) fundida con FogExp2: elimina TODO corte plano entre terreno y montañas!
    var floorGeo = new THREE.RingGeometry(120, 1120, 48, 2);
    floorGeo.rotateX(-Math.PI / 2);
    horizonFloorBaseCol.setRGB(cfg.baseCol[0], cfg.baseCol[1], cfg.baseCol[2]);
    var floorMat = new THREE.MeshBasicMaterial({
      color: horizonFloorBaseCol.clone(),
      fog: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    horizonFloorMat = floorMat;
    var distantFloor = new THREE.Mesh(floorGeo, floorMat);
    distantFloor.position.y = -32.0;
    distantFloor.renderOrder = -950;
    distantFloor.frustumCulled = false;

    horizonGroup.add(distantFloor, meshFar, meshNear);
    scene.add(horizonGroup);

    var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
    applyWeather(wId);
  }

  function applyWeather(weatherId, overrideFogHex, overrideFogDens) {
    var wH = (window.CMR.StageData && window.CMR.StageData.getWeather) ? window.CMR.StageData.getWeather(weatherId, activeBiome) : null;
    var hz = WEATHER_HAZE[weatherId] || WEATHER_HAZE[wH ? wH.time : "day"] || WEATHER_HAZE.day;
    var fogHex = (overrideFogHex !== undefined && overrideFogHex !== null) ? overrideFogHex : (wH ? wH.fogColor : hz.color);
    if ((overrideFogHex === undefined || overrideFogHex === null) && window.CMR.PlaceLight && activeBiome) {
      var plRes = window.CMR.PlaceLight.resolveLight(activeBiome, weatherId, { fogColor: fogHex, fogDensity: wH ? wH.fogDensity : 0.0024, hemiGround: 0x3b3126, sunIntensity: 2.15, exposure: 0.90 }, 0xfff0cc);
      if (plRes && plRes.fogColor !== undefined) fogHex = plRes.fogColor;
    }
    var snowCov = (wH ? wH.surfaceMode === "snow" : weatherId === "snowfall") ? 0.88 : 0.0;
    var mudTnt  = (wH ? wH.surfaceMode === "rain" : weatherId === "rain") ? 0.65 : 0.0;
    var isNightH = !!(wH && wH.time === "night");
    var isStormH = !!(wH && wH.isStorm);
    var isFogH = !!(wH && wH.cond === "fog");
    var lightM = isNightH ? 0.22 : (isStormH ? 0.48 : (hz.lightMult || 1.0));
    var nearM = isFogH ? 0.82 : (isStormH ? 0.70 : hz.nearMix);
    var farM = isFogH ? 0.96 : (isStormH ? 0.90 : hz.farMix);
    if (ringMaterials.length >= 2) {
      ringMaterials[0].uniforms.uFogColor.value.setHex(fogHex);
      ringMaterials[0].uniforms.uHazeMix.value = nearM;
      ringMaterials[0].uniforms.uLightMult.value = lightM;
      ringMaterials[0].uniforms.uSnowCover.value = snowCov;
      ringMaterials[0].uniforms.uMudTint.value   = mudTnt;

      ringMaterials[1].uniforms.uFogColor.value.setHex(fogHex);
      ringMaterials[1].uniforms.uHazeMix.value = farM;
      ringMaterials[1].uniforms.uLightMult.value = lightM;
      ringMaterials[1].uniforms.uSnowCover.value = snowCov;
      ringMaterials[1].uniforms.uMudTint.value   = mudTnt;
    }
    if (horizonFloorMat) {
      if (snowCov > 0.5) horizonFloorMat.color.setHex(isNightH ? 0x1c2c42 : 0xd8e6f4);
      else if (mudTnt > 0.5) horizonFloorMat.color.copy(horizonFloorBaseCol).multiplyScalar(isNightH ? 0.25 : 0.58);
      else horizonFloorMat.color.copy(horizonFloorBaseCol).multiplyScalar(isNightH ? 0.30 : 1.0);
    }

    var sunDir = (window.CMR.SkyDome && window.CMR.SkyDome.getSunDirection)
      ? window.CMR.SkyDome.getSunDirection()
      : new THREE.Vector3(0.78, 0.45, 0.42).normalize();
    var fogDens = (overrideFogDens !== undefined && overrideFogDens !== null)
      ? overrideFogDens
      : (wH ? wH.fogDensity : 0.0019);

    for (var i = 0; i < activeWaterMaterials.length; i++) {
      var u = activeWaterMaterials[i].uniforms;
      u.uFogColor.value.setHex(fogHex);
      u.uFogDensity.value = fogDens;
      u.uSunDir.value.copy(sunDir);
      u.uSkyColor.value.setHex(fogHex);
      u.uSunSpec.value = (wH && (wH.precip !== "none" || wH.cond === "overcast" || wH.cond === "fog")) ? 0.30 : (isNightH ? 0.55 : 1.0);
    }
  }

  // ==========================================================
  // 2. AGUA ANIMADA EN LAGOS (VÄRMLAND / FINLANDIA / ARGENTINA) Y MAR (COSTA DAURADA)
  //    - Nivel global calculado dinámicamente desde `minTrackY` de TODO el tramo
  //      (siempre >= 4.0m POR DEBAJO del punto más bajo de la carretera y puentes!).
  //    - Material azul marino / turquesa profundo con orilla translúcida y espuma
  //      fina (sin aspecto de nube/manta blanca brillante!).
  // ==========================================================
  function createAnimatedWaterMaterial(countryId, weatherId) {
    var wHw = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(weatherId) : { time: weatherId };
    var hz = WEATHER_HAZE[weatherId] || WEATHER_HAZE[wHw.time] || WEATHER_HAZE.day;
    var sunDir = (window.CMR.SkyDome && window.CMR.SkyDome.getSunDirection)
      ? window.CMR.SkyDome.getSunDirection()
      : new THREE.Vector3(0.58, 0.56, 0.59).normalize();

    var deepHex    = countryId === "spain" ? 0x06324f : (countryId === "sweden" || countryId === "monaco" ? 0x102e45 : (countryId === "argentina" ? 0x08384c : 0x0a2f42));
    var shallowHex = countryId === "spain" ? 0x15768a : (countryId === "sweden" || countryId === "monaco" ? 0x2c5c75 : (countryId === "argentina" ? 0x186c7a : 0x175a6b));
    var foamHex    = countryId === "sweden" ? 0xd2e4f0 : 0xd8ecf5;

    var mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:       { value: 0 },
        uDeepColor:  { value: new THREE.Color(deepHex) },
        uShallowCol: { value: new THREE.Color(shallowHex) },
        uFoamColor:  { value: new THREE.Color(foamHex) },
        uSkyColor:   { value: new THREE.Color(hz.color) },
        uFogColor:   { value: new THREE.Color(hz.color) },
        uFogDensity: { value: 0.0016 },
        uSunDir:     { value: sunDir.clone() },
        uSunSpec:    { value: 0.78 }
      },
      vertexShader: [
        "attribute float aDepth;",
        "uniform float uTime;",
        "varying float vDepth;",
        "varying vec3 vWorldPos;",
        "void main() {",
        "  vDepth = aDepth;",
        "  vec3 p = position;",
        "  // Olas suaves en vértices amortiguadas cerca de la orilla",
        "  float waveMask = clamp(aDepth * 0.35, 0.0, 1.0);",
        "  float w1 = sin(p.x * 0.14 + uTime * 1.6) * cos(p.z * 0.13 + uTime * 1.2) * 0.12;",
        "  float w2 = sin((p.x - p.z) * 0.30 - uTime * 2.3) * 0.05;",
        "  p.y += (w1 + w2) * waveMask;",
        "  vec4 wp = modelMatrix * vec4(p, 1.0);",
        "  vWorldPos = wp.xyz;",
        "  gl_Position = projectionMatrix * viewMatrix * wp;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform float uTime;",
        "uniform vec3 uDeepColor;",
        "uniform vec3 uShallowCol;",
        "uniform vec3 uFoamColor;",
        "uniform vec3 uSkyColor;",
        "uniform vec3 uFogColor;",
        "uniform float uFogDensity;",
        "uniform vec3 uSunDir;",
        "uniform float uSunSpec;",
        "varying float vDepth;",
        "varying vec3 vWorldPos;",
        "void main() {",
        "  if (vDepth <= 0.02) discard;",
        "  vec2 xz = vWorldPos.xz;",
        "  // Normales analíticas animadas de ondas cruzadas (reflejos especulares realistas)",
        "  float nx = cos(xz.x * 0.24 + uTime * 2.0) * 0.065 + cos((xz.x + xz.y) * 0.52 - uTime * 2.9) * 0.04;",
        "  float nz = sin(xz.y * 0.22 + uTime * 1.6) * 0.065 + sin((xz.x - xz.y) * 0.46 + uTime * 2.5) * 0.04;",
        "  vec3 N = normalize(vec3(nx, 1.0, nz));",
        "  vec3 V = normalize(cameraPosition - vWorldPos);",
        "  float ndv = max(dot(N, V), 0.0);",
        "  // Fresnel contenido para reflejar el cielo sin volver el agua blanca/nubosa!",
        "  float fresnel = pow(1.0 - ndv, 3.6) * 0.42;",
        "",
        "  // Transición de agua turquesa translúcida en orilla a azul profundo en el centro",
        "  float dNorm = clamp(vDepth / 7.5, 0.0, 1.0);",
        "  vec3 waterCol = mix(uShallowCol, uDeepColor, dNorm);",
        "  waterCol = mix(waterCol, uSkyColor * 0.85, fresnel);",
        "",
        "  // Destello especular solar contenido sobre las crestas de olas",
        "  vec3 H = normalize(uSunDir + V);",
        "  float spec = pow(max(dot(N, H), 0.0), 96.0) * 0.78 * uSunSpec;",
        "  waterCol += vec3(0.95, 0.97, 1.0) * spec;",
        "",
        "  // Borde fino de espuma suave SOLO pegado a la orilla (0..0.95m de profundidad)",
        "  float shoreBand = (1.0 - smoothstep(0.05, 0.95, vDepth)) * smoothstep(0.02, 0.18, vDepth);",
        "  float ripple = sin(vDepth * 10.0 - uTime * 2.8 + sin(xz.x * 0.18 + xz.y * 0.18) * 2.0) * 0.5 + 0.5;",
        "  float foam = clamp(shoreBand * (0.28 + ripple * 0.26), 0.0, 0.50);",
        "  waterCol = mix(waterCol, uFoamColor, foam);",
        "",
        "  // Fundido suave y moderado con la niebla para preservar el azul real del agua",
        "  float dist = length(cameraPosition - vWorldPos);",
        "  float fogFactor = (1.0 - exp(-pow(uFogDensity * dist, 2.0))) * 0.72;",
        "  waterCol = mix(waterCol, uFogColor, clamp(fogFactor, 0.0, 0.88));",
        "",
        "  // Menor opacidad en la orilla poco profunda -> transición orgánica con la tierra/roca",
        "  float edgeAlpha = smoothstep(0.02, 1.45, vDepth);",
        "  float alpha = clamp(edgeAlpha * 0.84 + foam * 0.22, 0.0, 0.90);",
        "  gl_FragColor = vec4(waterCol, alpha);",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    activeWaterMaterials.push(mat);
    return mat;
  }

  // Genera láminas de agua animada en cada zona baja (lagos y costa) GARANTIZANDO 0 inundación en pista y puentes!
  function resetWaterMaterials() {
    activeWaterMaterials = [];
  }

  function buildWaterZones(group, pts, valleys, country, roadHW, getTerrainElevAt, waterOffsetOpt, findNearestGlobalFn, hasTileFn) {
    if (!valleys || !valleys.length || !pts || !pts.length) return;

    // 1. Calcular `minTrackY` GLOBAL sobre TODOS los puntos del trazado y puentes del tramo!
    var minTrackY = Infinity;
    for (var p = 0; p < pts.length; p++) {
      if (pts[p].pos.y < minTrackY) minTrackY = pts[p].pos.y;
    }
    var safeDrop = Math.max(4.5, waterOffsetOpt ?? (country.id === "finland" ? 5.6 : 6.8));
    // Nivel global del agua SIEMPRE al menos 4.5m POR DEBAJO del punto más bajo de TODA la carretera y puentes!
    var globalWaterY = minTrackY - safeDrop;

    var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
    var waterMat = createAnimatedWaterMaterial(country.id, wId);

    var isCoastSea = (country.id === "spain");
    var maxReach = isCoastSea ? 380 : 185;
    var latSteps = isCoastSea ? 16 : 12;
    var roadClearance = (roadHW || 6.0) + 9.5; // Margen estricto de exclusión alrededor de pista y puentes!

    for (var vi = 0; vi < valleys.length; vi++) {
      var v = valleys[vi];
      var iStart = Math.max(2, Math.floor(v.uStart * (pts.length - 1)));
      var iEnd   = Math.min(pts.length - 3, Math.ceil(v.uEnd * (pts.length - 1)));
      if (iEnd - iStart < 4) continue;

      // Usar el mínimo entre el nivel global y el valle local -> NUNCA queda por encima de ningún tramo ni puente!
      var localMinRoadY = Infinity;
      for (var k = iStart; k <= iEnd; k++) {
        if (pts[k].pos.y < localMinRoadY) localMinRoadY = pts[k].pos.y;
      }
      var waterY = Math.min(globalWaterY, localMinRoadY - safeDrop);

      var stepAlong = Math.max(2, Math.round((iEnd - iStart) / 28));
      var cols = [];
      for (var idx = iStart; idx <= iEnd; idx += stepAlong) cols.push(idx);
      if (cols[cols.length - 1] !== iEnd) cols.push(iEnd);

      var positions = [];
      var depths = [];
      var indices = [];
      var hasVisibleWater = false;

      for (var c = 0; c < cols.length; c++) {
        var nd = pts[cols[c]];
        for (var l = 0; l <= latSteps; l++) {
          var f = l / latSteps;
          var lat = (roadHW + 10.5) + Math.pow(f, 1.50) * maxReach;
          var wx = nd.pos.x + nd.right.x * v.side * lat;
          var wz = nd.pos.z + nd.right.z * v.side * lat;
          var terrY = getTerrainElevAt(wx, wz);
          var depth = waterY - terrY;
          var wy = waterY;

          // No permitir que el agua se extienda fuera de los tiles reales del terreno (evita lagos flotando en el borde!)
          if (hasTileFn && !hasTileFn(wx, wz)) {
            depth = -2.5;
            wy = terrY - 0.2;
          }
          // Orilla orgánica con ruido 2D en los bordes del polígono del lago (CERO cortes rectos!)
          var uAlong = cols.length > 1 ? (c / (cols.length - 1)) : 0.5;
          var lakeNoise = (hNoise2(wx * 0.025, wz * 0.025, 31.4) - 0.5) * 0.22;
          var endDist = Math.min(uAlong, 1.0 - uAlong);
          if (endDist < 0.14 + lakeNoise * 0.5 || f > 0.86 + lakeNoise) {
            var fadeE = Math.max(0, Math.min(1, endDist / 0.14)) * Math.max(0, Math.min(1, (0.94 - f) / 0.12));
            depth = depth * fadeE - (1.0 - fadeE) * 1.4;
          }
          if (c === 0 || c === cols.length - 1 || l === latSteps) {
            depth = -2.0;
          }
          // Excluir cualquier vértice cercano a CUALQUIER tramo de la carretera o puente!
          if (findNearestGlobalFn) {
            var nr = findNearestGlobalFn(wx, wz);
            if (nr && (nr.dist < roadClearance || waterY > nr.cy - 3.5)) {
              depth = -3.0;
            }
          }
          if (depth > 0.15) hasVisibleWater = true;

          positions.push(wx, wy, wz);
          depths.push(depth);
        }
      }

      if (!hasVisibleWater) continue;

      var rowStride = latSteps + 1;
      for (var r = 0; r < cols.length - 1; r++) {
        for (var j = 0; j < latSteps; j++) {
          var a = r * rowStride + j;
          var b = a + 1;
          var d = (r + 1) * rowStride + j;
          var e = d + 1;
          // Saltar quads totalmente secos/excluidos para 0 overdraw!
          if (depths[a] <= 0.0 && depths[b] <= 0.0 && depths[d] <= 0.0 && depths[e] <= 0.0) continue;
          indices.push(a, b, d, b, e, d);
        }
      }

      if (indices.length === 0) continue;

      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute("aDepth", new THREE.Float32BufferAttribute(depths, 1));
      geo.setIndex(indices);
      var mesh = new THREE.Mesh(geo, waterMat);
      mesh.name = "AnimatedWaterZone_" + vi;
      mesh.renderOrder = 1;
      group.add(mesh);
    }
  }

  function updateFollow(camera, dt) {
    if (dt) waterTime += dt;
    if (horizonGroup && camera) {
      var targetHorR = Math.max(320, (camera.far || 840) * 0.94);
      var hScale = targetHorR / 1120.0;
      horizonGroup.position.set(camera.position.x, camera.position.y * 0.25 - 10.0, camera.position.z);
      horizonGroup.scale.set(hScale, Math.max(0.55, hScale), hScale);
    }
    for (var i = 0; i < activeWaterMaterials.length; i++) {
      activeWaterMaterials[i].uniforms.uTime.value = waterTime;
    }
  }

  window.CMR.HorizonWorld = {
    setBiome: function (biomeId) {
      activeBiome = biomeId || "finland";
      var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      if (ctx && ctx.scene) rebuildMountainRings(ctx.scene, activeBiome);
    },
    resetWaterMaterials: resetWaterMaterials,
    createWaterMaterial: createAnimatedWaterMaterial,
    buildWaterZones: buildWaterZones,
    updateFollow: updateFollow,
    applyWeather: applyWeather
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    if (ctx && ctx.scene) rebuildMountainRings(ctx.scene, activeBiome);
  });
  window.CMR.Events.on("stage:loaded", function (data) {
    var bId = (data && data.stageDef && data.stageDef.mountainBiome) ?? (data && data.track && data.track.country) ?? "finland";
    activeBiome = bId;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.scene) rebuildMountainRings(ctx.scene, activeBiome);
  });
  window.CMR.Events.on("weather:changed", function (w) {
    if (w && w.id) applyWeather(w.id);
  });
  window.CMR.Events.on("engine:frame", function (payload) {
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.camera) updateFollow(ctx.camera, payload ? payload.dt : 0.016);
  });
})();
