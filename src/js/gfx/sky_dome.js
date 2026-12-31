/* ==========================================================
   CMR 04 PRO v2 — Cielo Atmosférico HD + Nubes 3D en Movimiento
   - Domo 3D atmosférico (r=1120m) con desplazamiento lento y
     gradiente sincronizado con el clima y la niebla.
   - Capa de nubes volumétricas low-poly en 1 solo InstancedMesh
     (36 cúmulos combinados) flotando entre 115 y 210 m sobre la
     pista con desplazamiento continuo por el viento.
   - Mapa de entorno PMREM selectivo para carrocería, metal y
     asfalto mojado (+FPS).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var SKY_PRESETS = {
    day: {
      zenith: "#1952a8", mid: "#5292d6", horizon: "#acc6de", ground: "#7f96aa",
      cloudLight: "rgba(255,255,255,0.90)", cloudShade: "rgba(140,172,208,0.52)",
      cloud3DColor: 0xf2f0ea, cloud3DOpacity: 0.74,
      cloudCount: 38, sunDir: [0.76, 0.34, 0.55], sunColor: "#fff3d0", sunGlow: "rgba(255,236,188,0.44)", stars: 0
    },
    sunset: {
      zenith: "#1e325c", mid: "#6c6a84", horizon: "#c89a82", ground: "#5c4238",
      cloudLight: "rgba(255,212,172,0.84)", cloudShade: "rgba(76,68,92,0.58)",
      cloud3DColor: 0xf2ccb0, cloud3DOpacity: 0.84,
      cloudCount: 34, sunDir: [0.78, 0.23, 0.58], sunColor: "#ffdca8", sunGlow: "rgba(255,186,128,0.46)", stars: 0
    },
    overcast: {
      zenith: "#556475", mid: "#808fa0", horizon: "#aab7c4", ground: "#6a747c",
      cloudLight: "rgba(222,228,236,0.75)", cloudShade: "rgba(96,108,122,0.65)",
      cloud3DColor: 0xc8d2dc, cloud3DOpacity: 0.92,
      cloudCount: 54, sunDir: [0.42, 0.72, 0.55], sunColor: "#eef2f8", sunGlow: "rgba(220,230,242,0.22)", stars: 0
    },
    rain: {
      zenith: "#263240", mid: "#405060", horizon: "#5c6d7f", ground: "#323d48",
      cloudLight: "rgba(152,166,182,0.68)", cloudShade: "rgba(44,54,68,0.78)",
      cloud3DColor: 0x7e8e9e, cloud3DOpacity: 0.94,
      cloudCount: 62, sunDir: [0.35, 0.75, 0.56], sunColor: "#b8c8da", sunGlow: "rgba(160,180,200,0.14)", stars: 0
    },
    snowfall: {
      zenith: "#3a72b8", mid: "#84b4de", horizon: "#c0d6e8", ground: "#9eb8ce",
      cloudLight: "rgba(255,255,255,0.94)", cloudShade: "rgba(165,192,220,0.52)",
      cloud3DColor: 0xeaf2fa, cloud3DOpacity: 0.92,
      cloudCount: 44, sunDir: [0.55, 0.48, 0.68], sunColor: "#ffffff", sunGlow: "rgba(240,248,255,0.52)", stars: 0
    },
    night: {
      zenith: "#03060f", mid: "#050b1a", horizon: "#0a1428", ground: "#020408",
      cloudLight: "rgba(0,0,0,0)", cloudShade: "rgba(0,0,0,0)",
      cloud3DColor: 0x1e2d48, cloud3DOpacity: 0.0,
      cloudCount: 0, sunDir: [-0.52, 0.42, -0.74], sunColor: "#eef5ff", sunGlow: "rgba(110,160,240,0.36)", stars: 520
    }
  };

  var skyMesh = null;
  var cloudsInst = null;
  var cloudsMat = null;
  var cloudSpecs = [];
  var starField = null;
  var starMat = null;
  var shootLine = null;
  var shootState = { active: false, timer: 5.0, life: 0, maxLife: 0.75, start: new THREE.Vector3(), dir: new THREE.Vector3(), speed: 620 };
  var skyCache = {};
  var envCache = {};
  var pmremGen = null;
  var currentPresetId = "day";
  var currentEnvMap = null;
  var currentSunDir = new THREE.Vector3(0.58, 0.56, 0.59).normalize();
  var driftAccum = 0;
  var _dummy = new THREE.Object3D();

  function seededRand(seed) {
    var a = seed | 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Geometría de cúmulo low-poly (5 lóbulos combinados -> 1 solo BufferGeometry!)
  function buildLowPolyCloudGeo() {
    var parts = [
      { r: 16.0, sx: 1.55, sy: 0.52, sz: 1.05, x:   0.0, y: 0.0, z:  0.0 },
      { r: 12.5, sx: 1.35, sy: 0.56, sz: 0.95, x: -16.0, y: -1.4, z:  3.0 },
      { r: 13.0, sx: 1.40, sy: 0.52, sz: 1.00, x:  16.5, y: -1.8, z: -2.0 },
      { r: 10.5, sx: 1.25, sy: 0.58, sz: 0.90, x:  -5.5, y:  3.4, z: -4.0 },
      { r:  9.5, sx: 1.30, sy: 0.48, sz: 0.95, x:   7.5, y:  2.2, z:  5.0 }
    ];
    var expanded = [];
    var totalVerts = 0;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      var g = new THREE.DodecahedronGeometry(p.r, 0);
      g.scale(p.sx, p.sy, p.sz);
      g.translate(p.x, p.y, p.z);
      var nonIdx = g.index ? g.toNonIndexed() : g;
      nonIdx.computeVertexNormals();
      totalVerts += nonIdx.attributes.position.count;
      expanded.push(nonIdx);
    }
    var posArr = new Float32Array(totalVerts * 3);
    var normArr = new Float32Array(totalVerts * 3);
    var off = 0;
    for (var j = 0; j < expanded.length; j++) {
      posArr.set(expanded[j].attributes.position.array, off);
      normArr.set(expanded[j].attributes.normal.array, off);
      off += expanded[j].attributes.position.array.length;
      expanded[j].dispose();
    }
    var merged = new THREE.BufferGeometry();
    merged.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    merged.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
    return merged;
  }

  function initClouds3D(scene) {
    if (cloudsInst) return;
    var rand = seededRand(8842);
    var count = 34;
    var geo = buildLowPolyCloudGeo();
    cloudsMat = new THREE.MeshLambertMaterial({
      color: 0xf4f8ff,
      emissive: 0x304058,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.90,
      fog: true
    });
    cloudsInst = new THREE.InstancedMesh(geo, cloudsMat, count);
    cloudsInst.name = "DriftingLowPolyClouds";
    cloudsInst.frustumCulled = false;

    cloudSpecs = [];
    for (var i = 0; i < count; i++) {
      var angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.25;
      var radius = 160 + rand() * 520;
      var ox = Math.cos(angle) * radius;
      var oz = Math.sin(angle) * radius;
      var oy = 155 + rand() * 105;
      var sc = 0.85 + rand() * 1.45;
      var yaw = rand() * Math.PI * 2;
      cloudSpecs.push({ ox: ox, oy: oy, oz: oz, sc: sc, yaw: yaw, speed: 3.5 + rand() * 4.5 });
      _dummy.position.set(ox, oy, oz);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(sc, sc * (0.75 + rand() * 0.45), sc);
      _dummy.updateMatrix();
      cloudsInst.setMatrixAt(i, _dummy.matrix);
    }
    cloudsInst.instanceMatrix.needsUpdate = true;
    scene.add(cloudsInst);
  }

  // v5.2 — El cielo depende del clima y del país del tramo (ver js/stages/place_light.js)
  var currentPlaceId = null;
  function placeKey(presetId) {
    var pl = window.CMR.PlaceLight;
    var has = currentPlaceId && pl && (pl.hasPlaceSky ? pl.hasPlaceSky(currentPlaceId, presetId) : (pl.hasPlace(currentPlaceId) && presetId === "day"));
    return has ? (presetId + "@" + currentPlaceId) : presetId;
  }
  function mixCssHex(h1, h2, k) {
    function parse(h) {
      var v = parseInt(String(h || "#000000").replace("#", ""), 16) || 0;
      return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
    }
    var a = parse(h1), b = parse(h2);
    var r = Math.round(a[0] + (b[0] - a[0]) * k);
    var g = Math.round(a[1] + (b[1] - a[1]) * k);
    var bl = Math.round(a[2] + (b[2] - a[2]) * k);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }
  function getPreset(presetId) {
    if (SKY_PRESETS[presetId]) {
      return window.CMR.PlaceLight ? window.CMR.PlaceLight.resolveSky(currentPlaceId, presetId, SKY_PRESETS[presetId]) : SKY_PRESETS[presetId];
    }
    var pw = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(presetId) : { time: "day", cond: "clear" };
    var base = Object.assign({}, SKY_PRESETS[pw.time] || SKY_PRESETS.day);
    var isN = (pw.time === "night");
    var c = pw.cond;
    if (c === "overcast") {
      base.zenith = mixCssHex(base.zenith, isN ? "#0c131e" : "#4f5e6f", 0.68);
      base.mid = mixCssHex(base.mid, isN ? "#131d2c" : "#788798", 0.70);
      base.horizon = mixCssHex(base.horizon, isN ? "#1a2638" : "#9aa8b6", 0.72);
      base.cloudCount = isN ? 28 : 54; base.cloud3DOpacity = isN ? 0.55 : 0.92;
      base.stars = isN ? 40 : 0; base.sunGlow = "rgba(210,220,232,0.16)";
    } else if (c === "fog") {
      base.zenith = mixCssHex(base.zenith, isN ? "#141d28" : "#8e9ba6", 0.72);
      base.mid = mixCssHex(base.mid, isN ? "#1a2532" : "#aebac4", 0.78);
      base.horizon = mixCssHex(base.horizon, isN ? "#202d3c" : "#c6d0d8", 0.85);
      base.cloudCount = 46; base.cloud3DOpacity = isN ? 0.45 : 0.88;
      base.stars = 0; base.sunGlow = "rgba(220,230,238,0.12)";
    } else if (c === "rain") {
      base.zenith = mixCssHex(base.zenith, isN ? "#060b12" : "#222e3c", 0.78);
      base.mid = mixCssHex(base.mid, isN ? "#0b131e" : "#3a4a5a", 0.78);
      base.horizon = mixCssHex(base.horizon, isN ? "#101b2a" : "#546678", 0.80);
      base.cloud3DColor = isN ? 0x162232 : 0x768696;
      base.cloudCount = isN ? 36 : 62; base.cloud3DOpacity = isN ? 0.72 : 0.94;
      base.stars = 0; base.sunGlow = "rgba(150,170,190,0.10)";
    } else if (c === "storm") {
      base.zenith = isN ? "#020509" : "#121a24";
      base.mid = isN ? "#060c14" : "#1f2b38";
      base.horizon = isN ? "#0b1420" : "#2e3c4c";
      base.cloud3DColor = isN ? 0x0d1520 : 0x465464;
      base.cloudCount = isN ? 44 : 68; base.cloud3DOpacity = 0.95;
      base.stars = 0; base.sunGlow = "rgba(110,130,150,0.06)";
    } else if (c === "snowy") {
      base.horizon = mixCssHex(base.horizon, isN ? "#122036" : "#cce0f0", 0.35);
    } else if (c === "snow") {
      base.zenith = mixCssHex(base.zenith, isN ? "#091322" : "#3b6aa0", 0.65);
      base.mid = mixCssHex(base.mid, isN ? "#101f34" : "#7aa6ce", 0.68);
      base.horizon = mixCssHex(base.horizon, isN ? "#162942" : "#c0d6e8", 0.74);
      base.cloud3DColor = isN ? 0x1c2e46 : 0xe4eef8;
      base.cloudCount = isN ? 36 : 48; base.cloud3DOpacity = isN ? 0.65 : 0.92;
      base.stars = 0;
    }
    return window.CMR.PlaceLight ? window.CMR.PlaceLight.resolveSky(currentPlaceId, presetId, base) : base;
  }

  function buildSkyTexture(presetId) {
    var cacheKey = placeKey(presetId);
    if (skyCache[cacheKey]) return skyCache[cacheKey];
    var p = getPreset(presetId);
    var rand = seededRand(presetId.charCodeAt(0) * 97 + presetId.length * 31);

    var W = 1024, H = 512;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.00, p.zenith);
    grad.addColorStop(0.28, p.mid);
    grad.addColorStop(0.49, p.horizon);
    grad.addColorStop(0.54, p.horizon);
    grad.addColorStop(1.00, p.ground);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Banda de Vía Láctea nocturna con núcleo índigo/azul y wrap 360° sin costuras (omitida en estadios iluminados)
    if (p.stars > 0 && !p.noMilkyWay) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (var mw = 0; mw < 56; mw++) {
        var mwf = mw / 55;
        var mwx = mwf * W;
        var mwy = H * (0.16 + 0.17 * Math.sin(mwf * Math.PI * 2.0 + 0.8)) + (rand() - 0.5) * 24;
        var mwr = 42 + rand() * 72;
        for (var wrapM = -1; wrapM <= 1; wrapM++) {
          var bxM = mwx + wrapM * W;
          if (bxM + mwr < 0 || bxM - mwr > W) continue;
          var gMw = ctx.createRadialGradient(bxM, mwy, 2, bxM, mwy, mwr);
          gMw.addColorStop(0.0, (mw % 3 === 0) ? "rgba(110, 140, 210, 0.042)" : "rgba(85, 118, 195, 0.032)");
          gMw.addColorStop(0.42, "rgba(48, 76, 150, 0.016)");
          gMw.addColorStop(1.0, "rgba(8, 16, 40, 0.0)");
          ctx.fillStyle = gMw;
          ctx.fillRect(bxM - mwr, mwy - mwr, mwr * 2, mwr * 2);
        }
      }
      ctx.restore();

      // Sutil resplandor azulado atmosférico (airglow) sobre el horizonte nocturno
      var ag = ctx.createLinearGradient(0, H * 0.38, 0, H * 0.52);
      ag.addColorStop(0.0, "rgba(12, 28, 60, 0.0)");
      ag.addColorStop(0.75, "rgba(16, 36, 76, 0.12)");
      ag.addColorStop(1.0, "rgba(6, 12, 28, 0.0)");
      ctx.fillStyle = ag;
      ctx.fillRect(0, H * 0.36, W, H * 0.16);
    }

    // Mapeo exacto SphereGeometry r128: x = -r*cos(phi)*sin(theta), z = r*sin(phi)*sin(theta) -> phi = atan2(z, -x)
    var sd = new THREE.Vector3(p.sunDir[0], p.sunDir[1], p.sunDir[2]).normalize();
    var phiThree = Math.atan2(sd.z, -sd.x);
    var thetaThree = Math.acos(Math.max(-1, Math.min(1, sd.y)));
    var sunX = (((phiThree / (Math.PI * 2)) + 1.0) % 1.0) * W;
    var sunY = (thetaThree / Math.PI) * H;

    var pwSky = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(presetId) : { time: presetId, cond: "clear" };
    var isNightSky = (pwSky.time === "night");
    var isClearSky = (pwSky.cond === "clear" || pwSky.cond === "snowy");
    var haloR = isNightSky ? 56 : 122;
    for (var wrapS = -1; wrapS <= 1; wrapS++) {
      var sxW = sunX + wrapS * W;
      if (sxW + haloR < 0 || sxW - haloR > W) continue;
      var halo = ctx.createRadialGradient(sxW, sunY, 4, sxW, sunY, haloR);
      halo.addColorStop(0.00, p.sunColor);
      halo.addColorStop(0.14, p.sunGlow);
      halo.addColorStop(0.45, isNightSky ? "rgba(65,110,195,0.12)" : "rgba(255,235,190,0.16)");
      halo.addColorStop(1.00, "rgba(255,255,255,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      // Disco lunar nítido con cráteres suaves en clima nocturno!
      if (isNightSky && isClearSky) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(sxW, sunY, 10.0, 0, Math.PI * 2);
        ctx.fillStyle = "#f2f7ff";
        ctx.fill();
        ctx.clip();
        ctx.fillStyle = "rgba(145, 168, 202, 0.36)";
        ctx.beginPath(); ctx.arc(sxW - 4.4, sunY - 2.6, 4.6, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sxW + 5.2, sunY + 3.6, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(sxW + 1.2, sunY - 6.4, 2.7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    function drawCloudBank(cx, cy, rx, ry, shadeCol, lightCol) {
      for (var wrap = -1; wrap <= 1; wrap++) {
        var bx = cx + wrap * W;
        if (bx + rx * 2 < 0 || bx - rx * 2 > W) continue;
        var gSh = ctx.createRadialGradient(bx, cy + ry * 0.25, rx * 0.1, bx, cy + ry * 0.25, rx);
        gSh.addColorStop(0, shadeCol); gSh.addColorStop(1, "rgba(0,0,0,0)");
        ctx.save(); ctx.translate(bx, cy + ry * 0.25); ctx.scale(1, ry / rx);
        ctx.fillStyle = gSh; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        var puffs = 4 + Math.floor(rand() * 3);
        for (var k = 0; k < puffs; k++) {
          var ox = (k / (puffs - 1) - 0.5) * rx * 1.15;
          var oy = -Math.abs(ox) * 0.08 - rand() * ry * 0.26;
          var pr = rx * (0.34 + rand() * 0.26);
          var gL = ctx.createRadialGradient(bx + ox, cy + oy, pr * 0.1, bx + ox, cy + oy, pr);
          gL.addColorStop(0, lightCol); gL.addColorStop(0.65, lightCol); gL.addColorStop(1, "rgba(255,255,255,0)");
          ctx.save(); ctx.translate(bx + ox, cy + oy); ctx.scale(1, (ry / rx) * 0.85);
          ctx.fillStyle = gL; ctx.beginPath(); ctx.arc(0, 0, pr, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }
    }

    for (var i = 0; i < p.cloudCount; i++) {
      drawCloudBank(rand() * W, H * (0.10 + rand() * 0.34), 44 + rand() * 94, 14 + rand() * 25, p.cloudShade, p.cloudLight);
    }

    var hGlow = ctx.createLinearGradient(0, H * 0.36, 0, H * 0.60);
    hGlow.addColorStop(0.00, (presetId === "night") ? "rgba(0,0,0,0)" : "rgba(255,255,255,0)");
    hGlow.addColorStop(0.46, p.horizon);
    hGlow.addColorStop(0.62, p.horizon);
    hGlow.addColorStop(1.00, "rgba(0,0,0,0)");
    ctx.globalAlpha = 0.96; ctx.fillStyle = hGlow; ctx.fillRect(0, H * 0.36, W, H * 0.24);
    ctx.globalAlpha = 1.0;

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.userData = { keepShared: true };
    skyCache[cacheKey] = tex;
    return tex;
  }

  function ensureEnvMap(renderer, presetId, tex) {
    if (!renderer || typeof THREE.PMREMGenerator === "undefined") return null;
    var envKey = placeKey(presetId);
    if (envCache[envKey]) return envCache[envKey];
    try {
      if (!pmremGen) {
        pmremGen = new THREE.PMREMGenerator(renderer);
        pmremGen.compileEquirectangularShader();
      }
      var envRT = pmremGen.fromEquirectangular(tex);
      if (envRT.texture) envRT.texture.userData = { keepShared: true };
      envCache[envKey] = envRT.texture;
      return envCache[envKey];
    } catch (e) {
      return null;
    }
  }

  // Campo estelar 3D HD en GPU (1.650 estrellas nítidas con titileo atmosférico, temperaturas reales,
  // concentración de Vía Láctea, destellos en cruz en estrellas brillantes y estrella fugaz periódica!)
  function initStarfield3D(scene) {
    if (starField) return;
    var rand = seededRand(20269);
    var STAR_COUNT = 2600;
    var R = 1045;

    var pos = new Float32Array(STAR_COUNT * 3);
    var col = new Float32Array(STAR_COUNT * 3);
    var sizes = new Float32Array(STAR_COUNT);
    var phases = new Float32Array(STAR_COUNT);
    var twinkles = new Float32Array(STAR_COUNT);
    var heroFlags = new Float32Array(STAR_COUNT);

    // Paleta astronómica real (O/B azul-blanco, A blanco puro, F blanco-crema, G/K dorado suave, M ámbar tenue)
    var starPalette = [
      [0.72, 0.86, 1.00], // Azul-blanco caliente (Rigel / Vega)
      [0.86, 0.93, 1.00], // Blanco-azulado
      [0.97, 0.98, 1.00], // Blanco puro (Sirius)
      [1.00, 0.96, 0.88], // Blanco cálido
      [1.00, 0.89, 0.72], // Dorado suave (Capella)
      [1.00, 0.78, 0.58]  // Ámbar (Betelgeuse / Aldebaran)
    ];

    for (var i = 0; i < STAR_COUNT; i++) {
      var u0 = rand();
      var v0 = rand();
      var az, sinEl;

      // 32% de las estrellas concentradas sutilmente a lo largo de la banda inclinada de la Vía Láctea!
      if (i < Math.floor(STAR_COUNT * 0.32)) {
        az = u0 * Math.PI * 2.0;
        var bandCenterEl = 0.42 + 0.32 * Math.sin(az + 0.75);
        var spread = ((rand() + rand() + rand()) / 3.0 - 0.5) * 0.34;
        sinEl = Math.max(0.06, Math.min(0.992, bandCenterEl + spread));
      } else {
        az = u0 * Math.PI * 2.0;
        // Distribución uniforme sobre la bóveda celeste superior (evita amontonamiento en el cenit!)
        sinEl = 0.055 + Math.pow(v0, 0.82) * 0.94;
      }
      var cosEl = Math.sqrt(Math.max(0.0, 1.0 - sinEl * sinEl));
      pos[i * 3]     = Math.cos(az) * cosEl * R;
      pos[i * 3 + 1] = sinEl * R;
      pos[i * 3 + 2] = Math.sin(az) * cosEl * R;

      // Magnitud realista: muchas estrellas finas puntuales, medianas y ~55 estrellas guía brillantes!
      var magRoll = rand();
      var isHero = (magRoll > 0.966 && sinEl > 0.16);
      var isMed  = (!isHero && magRoll > 0.78);
      var sizePx = isHero ? (7.5 + rand() * 4.5) : (isMed ? (3.4 + rand() * 2.2) : (1.6 + rand() * 1.6));
      var bright = isHero ? 1.0 : (isMed ? (0.76 + rand() * 0.24) : (0.42 + rand() * 0.40));

      // Extinción atmosférica suave cerca del horizonte para mantener estrellas visibles sin corte duro
      var horizFade = Math.max(0.0, Math.min(1.0, (sinEl - 0.04) / 0.16));
      bright *= (0.38 + 0.62 * horizFade);

      var palIdx = Math.min(starPalette.length - 1, Math.floor(Math.pow(rand(), 1.25) * starPalette.length));
      var sc = starPalette[palIdx];
      col[i * 3]     = sc[0] * bright;
      col[i * 3 + 1] = sc[1] * bright;
      col[i * 3 + 2] = sc[2] * bright;

      sizes[i]     = sizePx;
      phases[i]    = rand() * 6.28318;
      // Titileo atmosférico más vivo cerca del horizonte y en estrellas brillantes
      twinkles[i]  = (0.14 + (1.0 - sinEl) * 0.24) * (isHero ? 1.15 : 0.9);
      heroFlags[i] = isHero ? 1.0 : 0.0;
    }

    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    sGeo.setAttribute("aColor",   new THREE.BufferAttribute(col, 3));
    sGeo.setAttribute("aSize",    new THREE.BufferAttribute(sizes, 1));
    sGeo.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
    sGeo.setAttribute("aTwinkle", new THREE.BufferAttribute(twinkles, 1));
    sGeo.setAttribute("aHero",    new THREE.BufferAttribute(heroFlags, 1));

    starMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:       { value: 0.0 },
        uOpacity:    { value: 0.0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2.0) }
      },
      vertexShader: [
        "attribute vec3 aColor;",
        "attribute float aSize;",
        "attribute float aPhase;",
        "attribute float aTwinkle;",
        "attribute float aHero;",
        "uniform float uTime;",
        "uniform float uPixelRatio;",
        "varying vec3 vColor;",
        "varying float vTwinkle;",
        "varying float vHero;",
        "void main() {",
        "  float tw = 1.0 - aTwinkle * (0.5 + 0.5 * sin(uTime * (2.2 + mod(aPhase, 2.6)) + aPhase));",
        "  vColor = aColor * tw;",
        "  vTwinkle = tw;",
        "  vHero = aHero;",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  gl_PointSize = clamp(aSize * uPixelRatio, 1.2, 16.0);",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform float uOpacity;",
        "varying vec3 vColor;",
        "varying float vTwinkle;",
        "varying float vHero;",
        "void main() {",
        "  vec2 uv = gl_PointCoord - vec2(0.5);",
        "  float d = length(uv) * 2.0;",
        "  if (d > 1.0) discard;",
        "  // Núcleo estelar ultra nítido + halo óptico suave (cero cuadrados pixelados!)",
        "  float core = exp(-d * d * 14.0);",
        "  float halo = exp(-d * d * 3.8) * 0.42;",
        "  float shape = core + halo;",
        "  // Destello sutil en cruz de 4 puntas solo en las estrellas más brillantes!",
        "  if (vHero > 0.5) {",
        "    float ax = abs(uv.x) * 2.0;",
        "    float ay = abs(uv.y) * 2.0;",
        "    float spikeH = exp(-ay * ay * 75.0) * exp(-ax * 2.6);",
        "    float spikeV = exp(-ax * ax * 75.0) * exp(-ay * 2.6);",
        "    shape += (spikeH + spikeV) * 0.52 * vTwinkle;",
        "  }",
        "  float alpha = clamp(shape * uOpacity, 0.0, 1.0);",
        "  if (alpha < 0.01) discard;",
        "  vec3 finalCol = mix(vColor, vec3(1.0), core * 0.55);",
        "  gl_FragColor = vec4(finalCol, alpha);",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });

    starField = new THREE.Points(sGeo, starMat);
    starField.name = "Starfield3D_GPU";
    starField.renderOrder = -990;
    starField.frustumCulled = false;
    starField.visible = false;
    scene.add(starField);

    // Estrella fugaz sutil (1 sola línea con cabeza brillante y cola transparente!)
    var shGeo = new THREE.BufferGeometry();
    shGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
    shGeo.setAttribute("color",    new THREE.BufferAttribute(new Float32Array([1.0, 0.98, 0.92, 0.15, 0.35, 0.65]), 3));
    shootLine = new THREE.Line(shGeo, new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    shootLine.name = "NightShootingStar";
    shootLine.renderOrder = -988;
    shootLine.frustumCulled = false;
    shootLine.visible = false;
    scene.add(shootLine);
  }

  function init(scene, renderer) {
    if (skyMesh) return;
    var geo = new THREE.SphereGeometry(1120, 24, 16);
    var mat = new THREE.MeshBasicMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, dithering: true });
    skyMesh = new THREE.Mesh(geo, mat);
    skyMesh.name = "ProceduralSkyDome";
    skyMesh.renderOrder = -1000;
    scene.add(skyMesh);
    initStarfield3D(scene);
    initClouds3D(scene);
    apply(currentPresetId, scene, renderer, true);
  }

  function apply(weatherId, scene, renderer, buildEnv) {
    var pw = (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(weatherId) : { time: "day", cond: "clear" };
    var id = (window.CMR.StageData && window.CMR.StageData.composeWeather) ? window.CMR.StageData.composeWeather(pw.time, pw.cond) : (SKY_PRESETS[weatherId] ? weatherId : "day");
    currentPresetId = id;
    var p = getPreset(id);
    currentSunDir.set(p.sunDir[0], p.sunDir[1], p.sunDir[2]).normalize();
    var isN = (pw.time === "night");
    var isSun = (pw.time === "sunset");
    var isClr = (pw.cond === "clear" || pw.cond === "snowy");

    var tex = buildSkyTexture(id);
    if (skyMesh) {
      skyMesh.material.map = tex;
      skyMesh.material.needsUpdate = true;
    }
    if (starField && starMat) {
      var targetStarOp = (isN && isClr) ? (p.noMilkyWay ? 0.42 : 1.0) : ((isSun && isClr) ? 0.30 : (p.stars > 0 ? 0.25 : 0.0));
      starMat.uniforms.uOpacity.value = targetStarOp;
      starField.visible = (targetStarOp > 0.01);
      if (shootLine && !(isN && isClr)) {
        shootLine.visible = false;
        shootState.active = false;
      }
    }
    if (cloudsMat) {
      var isArid = (currentPlaceId === "greece" || currentPlaceId === "argentina" || currentPlaceId === "spain" || currentPlaceId === "australia");
      cloudsMat.color.setHex(p.cloud3DColor || 0xf8f6f0);
      cloudsMat.emissive.setHex(isN ? 0x0b1526 : (isSun ? 0x6b3222 : (isArid ? 0x5c5548 : 0x3b4d63)));
      cloudsMat.emissiveIntensity = isN ? 0.28 : (isSun ? 0.32 : 0.36);
      if (cloudsInst) cloudsInst.visible = !(isN && isClr);
      cloudsMat.opacity = (pw.time === "day" && isClr && isArid) ? 0.64 : (p.cloud3DOpacity || 0.80);
    }
    if (scene) scene.environment = null;
    currentEnvMap = (buildEnv !== false) ? ensureEnvMap(renderer, id, tex) : null;
  }

  function updateFollow(camera, dt) {
    if (!camera) return;
    var stepDt = (dt !== undefined) ? dt : 0.016;
    driftAccum += stepDt;

    var targetSkyR = Math.max(320, (camera.far || 840) * 0.94);
    var skyScale = targetSkyR / 1120.0;
    if (skyMesh) {
      skyMesh.position.copy(camera.position);
      skyMesh.scale.setScalar(skyScale);
      // Mantener skyMesh fijo en Y para que el disco del sol/luna coincida exactamente con las sombras dinámicas
      skyMesh.rotation.y = 0;
    }
    if (starField && starField.visible) {
      starField.position.copy(camera.position);
      starField.scale.setScalar(skyScale);
      starField.rotation.y = driftAccum * 0.0012;
      if (starMat) starMat.uniforms.uTime.value = driftAccum;

      // Estrella fugaz esporádica en noches despejadas (cada 8–15s)
      if (shootLine && (currentPresetId === "night" || currentPresetId === "night_snowy") && stepDt > 0) {
        shootLine.position.copy(camera.position);
        shootLine.scale.setScalar(skyScale);
        if (!shootState.active) {
          shootState.timer -= stepDt;
          if (shootState.timer <= 0) {
            shootState.active = true;
            shootState.life = 0;
            shootState.maxLife = 0.55 + Math.random() * 0.38;
            shootState.speed = 540 + Math.random() * 340;
            var sAz = Math.random() * Math.PI * 2;
            var sEl = 0.38 + Math.random() * 0.44;
            var sCos = Math.sqrt(1 - sEl * sEl);
            shootState.start.set(Math.cos(sAz) * sCos * 960, sEl * 960, Math.sin(sAz) * sCos * 960);
            // Dirección tangencial inclinada hacia abajo sobre la bóveda celeste
            var tangX = -Math.sin(sAz), tangZ = Math.cos(sAz);
            var dirSign = (Math.random() < 0.5) ? 1 : -1;
            shootState.dir.set(tangX * dirSign, -0.32 - Math.random() * 0.22, tangZ * dirSign).normalize();
            shootLine.visible = true;
          }
        } else {
          shootState.life += stepDt;
          var lf = shootState.life / shootState.maxLife;
          if (lf >= 1.0) {
            shootState.active = false;
            shootState.timer = 8.0 + Math.random() * 8.0;
            shootLine.visible = false;
          } else {
            var distNow = shootState.life * shootState.speed;
            var tailLen = 58 + 38 * Math.sin(lf * Math.PI);
            var arrSh = shootLine.geometry.attributes.position.array;
            arrSh[0] = shootState.start.x + shootState.dir.x * distNow;
            arrSh[1] = shootState.start.y + shootState.dir.y * distNow;
            arrSh[2] = shootState.start.z + shootState.dir.z * distNow;
            arrSh[3] = arrSh[0] - shootState.dir.x * tailLen;
            arrSh[4] = arrSh[1] - shootState.dir.y * tailLen;
            arrSh[5] = arrSh[2] - shootState.dir.z * tailLen;
            shootLine.geometry.attributes.position.needsUpdate = true;
            shootLine.material.opacity = Math.sin(lf * Math.PI) * 0.92;
          }
        }
      }
    }

    if (cloudsInst) {
      // Nubes 3D siguen al jugador con deriva constante del viento (wrap suave cada 1300m -> cielo infinito!)
      var windX = driftAccum * 5.2;
      var windZ = driftAccum * 1.9;
      cloudsInst.position.set(camera.position.x, camera.position.y * 0.25, camera.position.z);
      cloudsInst.scale.setScalar(skyScale < 0.85 ? Math.min(1.0, skyScale * 1.12) : 1.0);
      // Actualizar desplazamiento wrap suave cada 4 frames para 0 costo CPU
      if (stepDt > 0 && ((Math.floor(driftAccum * 60) % 3) === 0)) {
        var span = 1360;
        for (var i = 0; i < cloudSpecs.length; i++) {
          var cs = cloudSpecs[i];
          var rx = ((((cs.ox + windX * (cs.speed * 0.18)) % span) + span * 1.5) % span) - span * 0.5;
          var rz = ((((cs.oz + windZ * (cs.speed * 0.18)) % span) + span * 1.5) % span) - span * 0.5;
          _dummy.position.set(rx, cs.oy, rz);
          _dummy.rotation.set(0, cs.yaw, 0);
          _dummy.scale.set(cs.sc, cs.sc * 0.85, cs.sc);
          _dummy.updateMatrix();
          cloudsInst.setMatrixAt(i, _dummy.matrix);
        }
        cloudsInst.instanceMatrix.needsUpdate = true;
      }
    }
  }

  window.CMR.SkyDome = {
    init: init,
    apply: apply,
    updateFollow: updateFollow,
    getEnvMap: function () { return currentEnvMap; },
    getSunDirection: function (target) { return target ? target.copy(currentSunDir) : currentSunDir; },
    setPlace: function (placeId) { currentPlaceId = placeId || null; },
    getPreset: function (id) { return SKY_PRESETS[id] || SKY_PRESETS.day; }
  };
})();
