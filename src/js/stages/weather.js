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
  var MAX_RAIN = 1300;
  var MAX_SNOW = 1000;
  var boxW = 44.0, boxH = 18.0, boxD = 44.0;
  var rainMat = null, snowMat = null;
  var windPhase = 0;
  var precipTime = 0;
  var driftX = 0, driftZ = 0;
  var _tunOut = [
    { active: false, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, halfW: 8.0, ceilH: 8.0 },
    { active: false, ax: 0, ay: 0, az: 0, bx: 0, by: 0, bz: 0, halfW: 8.0, ceilH: 8.0 }
  ];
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

  function getActiveRainCount() {
    var b = (window.CMR.Perf && window.CMR.Perf.budget) ? window.CMR.Perf.budget("rainMax") : 1000;
    return Math.max(120, Math.min(MAX_RAIN, b || (isMobWeather ? 500 : 1000)));
  }
  function getActiveSnowCount() {
    var b = (window.CMR.Perf && window.CMR.Perf.budget) ? window.CMR.Perf.budget("snowMax") : 800;
    return Math.max(100, Math.min(MAX_SNOW, b || (isMobWeather ? 420 : 800)));
  }

  var TUNNEL_CLIP_GLSL = [
    "float insideTunnelSeg(vec3 p, vec3 a, vec3 b, float halfW, float ceilH) {",
    "  vec2 ab = b.xz - a.xz;",
    "  float len2 = max(dot(ab, ab), 0.0001);",
    "  float t = clamp(dot(p.xz - a.xz, ab) / len2, 0.0, 1.0);",
    "  vec3 q = mix(a, b, t);",
    "  float dxz = length(p.xz - q.xz);",
    "  return (dxz < halfW && p.y < q.y + ceilH && p.y > q.y - 3.0) ? 1.0 : 0.0;",
    "}"
  ].join("\n");

  function syncTunnelUniforms(mat, x, z, trk) {
    if (!mat) return;
    var u = mat.uniforms;
    var n = 0;
    if (trk && typeof trk.getNearestTunnelSegments === "function") {
      n = trk.getNearestTunnelSegments(x, z, 65.0, _tunOut);
    }
    var s0 = (n > 0 && _tunOut[0].active) ? _tunOut[0] : null;
    var s1 = (n > 1 && _tunOut[1].active) ? _tunOut[1] : null;
    if (s0) {
      u.uTunA0.value.set(s0.ax, s0.ay, s0.az);
      u.uTunB0.value.set(s0.bx, s0.by, s0.bz);
      u.uTunParams0.value.set(s0.halfW, s0.ceilH, 1.0);
    } else {
      u.uTunParams0.value.set(0.0, 0.0, 0.0);
    }
    if (s1) {
      u.uTunA1.value.set(s1.ax, s1.ay, s1.az);
      u.uTunB1.value.set(s1.bx, s1.by, s1.bz);
      u.uTunParams1.value.set(s1.halfW, s1.ceilH, 1.0);
    } else {
      u.uTunParams1.value.set(0.0, 0.0, 0.0);
    }
  }

  function makeSharedPrecipUniforms() {
    return {
      uCamPos: { value: new THREE.Vector3() },
      uCarPos: { value: new THREE.Vector3() },
      uBoxSize: { value: new THREE.Vector3(boxW, boxH, boxD) },
      uTime: { value: 0.0 },
      uFallSpeed: { value: 54.0 },
      uDrift: { value: new THREE.Vector2(0.0, 0.0) },
      uStreak: { value: new THREE.Vector3(0.09, -1.45, 0.09) },
      uColor: { value: new THREE.Color(0xd0e4f8) },
      uOpacity: { value: 0.44 },
      uTunA0: { value: new THREE.Vector3() },
      uTunB0: { value: new THREE.Vector3() },
      uTunParams0: { value: new THREE.Vector3(0.0, 0.0, 0.0) },
      uTunA1: { value: new THREE.Vector3() },
      uTunB1: { value: new THREE.Vector3() },
      uTunParams1: { value: new THREE.Vector3(0.0, 0.0, 0.0) }
    };
  }

  function buildPrecipitation(scene) {
    precipGroup = new THREE.Group();
    precipGroup.name = "WeatherPrecipitationHD";

    // Volumen GPU wrap-around para lluvia (LineSegments sin updates CPU por frame!)
    var rainPos = new Float32Array(MAX_RAIN * 6);
    var rainEnd = new Float32Array(MAX_RAIN * 2);
    var rainSpd = new Float32Array(MAX_RAIN * 2);
    for (var i = 0; i < MAX_RAIN; i++) {
      var rx = Math.random();
      var ry = Math.random();
      var rz = Math.random();
      var rs = 0.85 + Math.random() * 0.35;
      var i6 = i * 6;
      rainPos[i6] = rx; rainPos[i6 + 1] = ry; rainPos[i6 + 2] = rz;
      rainPos[i6 + 3] = rx; rainPos[i6 + 4] = ry; rainPos[i6 + 5] = rz;
      rainEnd[i * 2] = 0.0;
      rainEnd[i * 2 + 1] = 1.0;
      rainSpd[i * 2] = rs;
      rainSpd[i * 2 + 1] = rs;
    }
    var rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    rGeo.setAttribute("aEnd", new THREE.BufferAttribute(rainEnd, 1));
    rGeo.setAttribute("aSpeed", new THREE.BufferAttribute(rainSpd, 1));
    rGeo.setDrawRange(0, getActiveRainCount() * 2);
    rainMat = new THREE.ShaderMaterial({
      uniforms: makeSharedPrecipUniforms(),
      vertexShader: [
        "attribute float aEnd;",
        "attribute float aSpeed;",
        "uniform vec3 uCamPos;",
        "uniform vec3 uCarPos;",
        "uniform vec3 uBoxSize;",
        "uniform float uTime;",
        "uniform float uFallSpeed;",
        "uniform vec2 uDrift;",
        "uniform vec3 uStreak;",
        "uniform vec3 uTunA0; uniform vec3 uTunB0; uniform vec3 uTunParams0;",
        "uniform vec3 uTunA1; uniform vec3 uTunB1; uniform vec3 uTunParams1;",
        "varying float vClip;",
        TUNNEL_CLIP_GLSL,
        "void main() {",
        "  vec3 f = vec3(",
        "    fract(position.x + uDrift.x / uBoxSize.x),",
        "    fract(position.y - (uTime * uFallSpeed * aSpeed) / uBoxSize.y),",
        "    fract(position.z + uDrift.y / uBoxSize.z)",
        "  );",
        "  vec3 wp = uCamPos + vec3((f.x - 0.5) * uBoxSize.x, f.y * uBoxSize.y - 5.0, (f.z - 0.5) * uBoxSize.z);",
        "  vec2 dCar = wp.xz - uCarPos.xz;",
        "  float dCar2 = dot(dCar, dCar);",
        "  if (dCar2 < 3.61 && wp.y < uCarPos.y + 3.2 && wp.y > uCarPos.y - 1.5) {",
        "    float inv = 1.92 / max(sqrt(dCar2), 0.05);",
        "    wp.xz = uCarPos.xz + (dCar2 > 0.001 ? dCar * inv : vec2(1.92, 0.0));",
        "  }",
        "  wp += uStreak * aEnd;",
        "  float clipT = 0.0;",
        "  if (uTunParams0.z > 0.5) clipT = max(clipT, insideTunnelSeg(wp, uTunA0, uTunB0, uTunParams0.x, uTunParams0.y));",
        "  if (uTunParams1.z > 0.5) clipT = max(clipT, insideTunnelSeg(wp, uTunA1, uTunB1, uTunParams1.x, uTunParams1.y));",
        "  vClip = clipT;",
        "  gl_Position = (clipT > 0.5) ? vec4(2.0, 2.0, 2.0, 1.0) : (projectionMatrix * viewMatrix * vec4(wp, 1.0));",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform vec3 uColor;",
        "uniform float uOpacity;",
        "varying float vClip;",
        "void main() {",
        "  if (vClip > 0.5) discard;",
        "  gl_FragColor = vec4(uColor, uOpacity);",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false
    });
    rainLines = new THREE.LineSegments(rGeo, rainMat);
    rainLines.visible = false;
    rainLines.frustumCulled = false;
    precipGroup.add(rainLines);

    // Volumen GPU wrap-around para nieve (Points con aleteo sinusoidal y oclusión en túneles!)
    var snowPos = new Float32Array(MAX_SNOW * 3);
    var snowSpd = new Float32Array(MAX_SNOW);
    var snowPhase = new Float32Array(MAX_SNOW);
    for (var j = 0; j < MAX_SNOW; j++) {
      snowPos[j * 3]     = Math.random();
      snowPos[j * 3 + 1] = Math.random();
      snowPos[j * 3 + 2] = Math.random();
      snowSpd[j]         = 0.72 + Math.random() * 0.55;
      snowPhase[j]       = Math.random() * 6.28318;
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    sGeo.setAttribute("aSpeed", new THREE.BufferAttribute(snowSpd, 1));
    sGeo.setAttribute("aPhase", new THREE.BufferAttribute(snowPhase, 1));
    sGeo.setDrawRange(0, getActiveSnowCount());
    var sUniforms = makeSharedPrecipUniforms();
    sUniforms.uMap = { value: makeSnowSprite() };
    sUniforms.uSize = { value: 0.42 };
    sUniforms.uScale = { value: Math.max(220.0, (window.innerHeight || 720) * 0.55) };
    sUniforms.uColor.value.setHex(0xffffff);
    sUniforms.uOpacity.value = 0.86;
    snowMat = new THREE.ShaderMaterial({
      uniforms: sUniforms,
      vertexShader: [
        "attribute float aSpeed;",
        "attribute float aPhase;",
        "uniform vec3 uCamPos;",
        "uniform vec3 uCarPos;",
        "uniform vec3 uBoxSize;",
        "uniform float uTime;",
        "uniform float uFallSpeed;",
        "uniform vec2 uDrift;",
        "uniform float uSize;",
        "uniform float uScale;",
        "uniform vec3 uTunA0; uniform vec3 uTunB0; uniform vec3 uTunParams0;",
        "uniform vec3 uTunA1; uniform vec3 uTunB1; uniform vec3 uTunParams1;",
        "varying float vClip;",
        TUNNEL_CLIP_GLSL,
        "void main() {",
        "  vec3 f = vec3(",
        "    fract(position.x + (uDrift.x + sin(uTime * 1.4 + aPhase) * 1.35) / uBoxSize.x),",
        "    fract(position.y - (uTime * uFallSpeed * aSpeed) / uBoxSize.y),",
        "    fract(position.z + (uDrift.y + cos(uTime * 1.15 + aPhase * 0.82) * 1.15) / uBoxSize.z)",
        "  );",
        "  vec3 wp = uCamPos + vec3((f.x - 0.5) * uBoxSize.x, f.y * uBoxSize.y - 5.0, (f.z - 0.5) * uBoxSize.z);",
        "  vec2 dCar = wp.xz - uCarPos.xz;",
        "  float dCar2 = dot(dCar, dCar);",
        "  if (dCar2 < 3.61 && wp.y < uCarPos.y + 3.2 && wp.y > uCarPos.y - 1.5) {",
        "    float inv = 1.92 / max(sqrt(dCar2), 0.05);",
        "    wp.xz = uCarPos.xz + (dCar2 > 0.001 ? dCar * inv : vec2(1.92, 0.0));",
        "  }",
        "  float clipT = 0.0;",
        "  if (uTunParams0.z > 0.5) clipT = max(clipT, insideTunnelSeg(wp, uTunA0, uTunB0, uTunParams0.x, uTunParams0.y));",
        "  if (uTunParams1.z > 0.5) clipT = max(clipT, insideTunnelSeg(wp, uTunA1, uTunB1, uTunParams1.x, uTunParams1.y));",
        "  vClip = clipT;",
        "  vec4 mv = viewMatrix * vec4(wp, 1.0);",
        "  gl_PointSize = clamp((uSize * uScale) / max(1.0, -mv.z), 1.5, 24.0) * (1.0 - clipT);",
        "  gl_Position = (clipT > 0.5) ? vec4(2.0, 2.0, 2.0, 1.0) : (projectionMatrix * mv);",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D uMap;",
        "uniform vec3 uColor;",
        "uniform float uOpacity;",
        "varying float vClip;",
        "void main() {",
        "  if (vClip > 0.5) discard;",
        "  vec4 t = texture2D(uMap, gl_PointCoord);",
        "  float a = t.a * uOpacity;",
        "  if (a < 0.02) discard;",
        "  gl_FragColor = vec4(t.rgb * uColor, a);",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false
    });
    snowPoints = new THREE.Points(sGeo, snowMat);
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

    // v6.2.39 — Compensación automática de niebla en noche/precipitación y pisos por perfil
    var effFogDens = hd.fogDensity;
    var isNFog = (w.time === "night");
    var hasPrecipFog = (w.precip !== "none");
    if (isNFog && hasPrecipFog) effFogDens *= 1.22;
    else if (hasPrecipFog) effFogDens *= 1.16;
    else if (isNFog) effFogDens *= 1.14;
    var qIdF = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
    if (qIdF === "LOW" && effFogDens < 0.0034) effFogDens = 0.0034;
    else if (qIdF === "MEDIUM" && effFogDens < 0.0028) effFogDens = 0.0028;

    if (ctxRef.scene.background && ctxRef.scene.background.isColor) ctxRef.scene.background.setHex(hd.fogColor);
    else ctxRef.scene.background = new THREE.Color(hd.fogColor);
    if (ctxRef.scene.fog && ctxRef.scene.fog.isFogExp2) {
      ctxRef.scene.fog.color.setHex(hd.fogColor);
      ctxRef.scene.fog.density = effFogDens;
    } else {
      ctxRef.scene.fog = new THREE.FogExp2(hd.fogColor, effFogDens);
    }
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
      var wantAutoSh = !(isMobW || isSplitNowW || w.time === "night");
      if (ctxRef.renderer.shadowMap.autoUpdate !== wantAutoSh) {
        ctxRef.renderer.shadowMap.autoUpdate = wantAutoSh;
        ctxRef.renderer.shadowMap.needsUpdate = true;
      }
    }

    activeWantRain = (w.precip === "rain");
    activeWantSnow = (w.precip === "snow");
    if (rainLines && rainMat) {
      rainLines.visible = activeWantRain;
      rainLines.geometry.setDrawRange(0, getActiveRainCount() * 2);
      rainMat.uniforms.uOpacity.value = (w.intensity >= 2) ? 0.68 : 0.44;
      rainMat.uniforms.uColor.value.setHex(w.time === "night" ? 0x9cb8d8 : 0xd0e4f8);
      rainMat.uniforms.uFallSpeed.value = (w.intensity >= 2) ? 74.0 : 52.0;
    }
    if (snowPoints && snowMat) {
      snowPoints.visible = activeWantSnow;
      snowPoints.geometry.setDrawRange(0, getActiveSnowCount());
      snowMat.uniforms.uSize.value = (w.intensity >= 2) ? 0.56 : 0.42;
      snowMat.uniforms.uOpacity.value = (w.intensity >= 2) ? 0.96 : 0.86;
      snowMat.uniforms.uColor.value.setHex(w.time === "night" ? 0xb8cce2 : 0xffffff);
      snowMat.uniforms.uFallSpeed.value = (w.intensity >= 2) ? 9.0 : 4.8;
      snowMat.uniforms.uScale.value = Math.max(220.0, (window.innerHeight || 720) * 0.55);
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
    var trk = ctxRef ? ctxRef.track : null;
    var inT = !!(trk && typeof trk.isPointInTunnel === "function" && trk.isPointInTunnel(cam.position.x, cam.position.z, 0.005));
    if (rainLines && rainMat) {
      rainLines.visible = activeWantRain && !inT;
      if (rainLines.visible) {
        rainMat.uniforms.uCamPos.value.copy(cam.position);
        syncTunnelUniforms(rainMat, cam.position.x, cam.position.z, trk);
      }
    }
    if (snowPoints && snowMat) {
      snowPoints.visible = activeWantSnow && !inT;
      if (snowPoints.visible) {
        snowMat.uniforms.uCamPos.value.copy(cam.position);
        snowMat.uniforms.uScale.value = Math.max(220.0, (window.innerHeight || 720) * 0.55);
        syncTunnelUniforms(snowMat, cam.position.x, cam.position.z, trk);
      }
    }
  }

  function onFrame(payload) {
    if (!precipGroup || !payload) return;
    var dt = Math.min(0.06, payload.dt || 0.016);
    var phys = payload.physics;
    windPhase += dt;
    precipTime += dt;

    var curW = lastResolvedWeather || (window.CMR.StageData ? window.CMR.StageData.getWeather(currentWeatherId, activeCountryId()) : null);
    var wantRain = !!(curW && curW.precip === "rain");
    var wantSnow = !!(curW && curW.precip === "snow");
    var isHeavy = !!(curW && curW.intensity >= 2);
    var windM = (curW && curW.windMult) ? curW.windMult : 1.0;

    // Relámpagos en tormenta fuerte (solo vía sunLight/hemiLight/fog — cero luces extra!)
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

    if (!wantRain && !wantSnow) return;

    var fx = cam ? cam.position.x : phys.pos.x;
    var fy = cam ? cam.position.y : (phys.pos.y + 1.5);
    var fz = cam ? cam.position.z : phys.pos.z;

    if (wantRain && rainLines && rainMat) {
      var windX = isHeavy ? (Math.sin(windPhase * 1.4) * 11.0 * dt) : 0;
      driftX += windX - phys.vel.x * 0.45 * dt;
      driftZ += -phys.vel.z * 0.45 * dt;
      var dropLen = isHeavy ? 2.15 : 1.45;
      var uR = rainMat.uniforms;
      uR.uCamPos.value.set(fx, fy, fz);
      uR.uCarPos.value.set(phys.pos.x, phys.pos.y, phys.pos.z);
      uR.uTime.value = precipTime;
      uR.uDrift.value.set(driftX, driftZ);
      uR.uStreak.value.set((isHeavy ? 0.28 : 0.09) - phys.vel.x * 0.018, -dropLen, (isHeavy ? 0.18 : 0.09) - phys.vel.z * 0.018);
      if (rainLines.visible) syncTunnelUniforms(rainMat, fx, fz, trk);
    }

    if (wantSnow && snowPoints && snowMat) {
      driftX += Math.sin(windPhase * (isHeavy ? 2.1 : 0.9)) * (2.1 * windM) * dt - phys.vel.x * 0.18 * dt;
      driftZ += Math.cos(windPhase * (isHeavy ? 1.7 : 0.7)) * (1.8 * windM) * dt - phys.vel.z * 0.18 * dt;
      var uS = snowMat.uniforms;
      uS.uCamPos.value.set(fx, fy, fz);
      uS.uCarPos.value.set(phys.pos.x, phys.pos.y, phys.pos.z);
      uS.uTime.value = precipTime;
      uS.uDrift.value.set(driftX, driftZ);
      uS.uScale.value = Math.max(220.0, (window.innerHeight || 720) * 0.55);
      if (snowPoints.visible) syncTunnelUniforms(snowMat, fx, fz, trk);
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
