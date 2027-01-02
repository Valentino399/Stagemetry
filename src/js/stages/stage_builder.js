/* ==========================================================
   CMR 04 PRO v2 — Generador de Tramos PRO (Túneles 3D, Valles
   Abiertos, Arcenes, Pianos y Recorte Anti-Intrusión)
   - Recorta físicamente los triángulos de la malla del terreno en
     las bocas de los túneles (cero paredes de tierra bloqueando!)
     y garantiza que ningún triángulo del terreno invada la calzada.
   - Construye túneles 3D abovedados con portales de hormigón,
     costillas estructurales, bordillos reflectantes, luces emisivas
     y 2 luces puntuales dinámicas que acompañan al auto dentro.
   - Esculpe precipicios panorámicos con vista al valle en un lado
     y acantilados rocosos en el otro, protegidos por guardarraíles.
   - Añade arcenes laterales, pianos de vértice en asfalto y carteles
     de frenada (150m / 100m / 50m) antes de horquillas y curvas 2.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var SAMPLES = 520; // Se recalcula dinámicamente por longitud de tramo (~4.2m/seg)
  var TUNNEL_HEIGHT = 6.2;
  function freezeStaticMesh(o) {
    if (o) { o.updateMatrix(); o.matrixAutoUpdate = false; }
    return o;
  }
  function numHashKey(gx, gz) {
    return (gx + 32768) * 65536 + (gz + 32768);
  }
  var ctxRef = null;
  var currentStageDef = null;
  var activeBuiltTrack = null;
  var stageLoadGrace = 0;
  var activeTunnelLights = [];
  var activeTunnelLamps = [];
  var activeTerrainTiles = [];
  var activeStageCullChunks = [];
  var lastCullX = 0, lastCullZ = 0;
  var activePropsCtrl = null;
  var activePhotoCtrl = null;
  var activeTunnelFxCtrl = null;
  var activeEventsCtrl = null;
  var activeSceneryCtrl = null;
  var activeRuralCtrl = null;
  var activeIconicCtrl = null;
  var activeTapeMgr = null;
  var activeHubsCtrl = null;
  var activeUrbanCtrl = null;
  var activeCmrWorldCtrl = null;
  var activeRoundaboutsCtrl = null;
  var cliffRecoverCooldown = 0;
  var activeFordWaterTex = null;
  var activeGantryClocks = [];
  var activeStageBuildToken = 0;
  var tileCullTick = 0;
  var clockTick = 0;
  var _tileFrustum = new THREE.Frustum();
  var _tileProjMat = new THREE.Matrix4();
  var _tileFrustum2 = new THREE.Frustum();
  var _tileProjMat2 = new THREE.Matrix4();
  var splitAnimTick = 0;

  var stageRunning = false;
  var stageFinished = false;
  var stageTime = 0;
  var currentDistance = 0;
  var currentProgress = 0;
  var maxProgressReached = 0;
  var finishBrakeTimer = 0;
  var splitsTriggered = { s1: false, s2: false };
  var splitTimes = { s1: null, s2: null };
  // v5.46 — Estado de circuitos cerrados por vueltas
  var circuitMode = false;
  var circuitLap = 1;
  var circuitTotalLaps = 3;
  var lapsOverrideMemo = null; // v5.119: vueltas fijadas por el campeonato, se conservan al reiniciar

  // v5.119 — Vueltas de la carrera: las elegidas por el jugador (1/2/3/5/10) o el default del circuito.
  function resolveCircuitLaps(def) {
    var defLaps = Math.max(1, (def && def.laps) || 3);
    var champOn = !!(window.CMR.Championship && window.CMR.Championship.isActive && window.CMR.Championship.isActive());
    if (champOn || !window.CMR.Storage || !window.CMR.Storage.getCircuitLaps) return defLaps;
    var chosen = window.CMR.Storage.getCircuitLaps();
    return (chosen >= 1) ? chosen : defLaps;
  }

  // v5.119 — Tiempos de referencia ajustados a dificultad y vueltas (con respaldo al valor crudo).
  function activeTargets(def) {
    var d = def || currentStageDef;
    if (window.CMR.Storage && window.CMR.Storage.getTargetTimes && d) return window.CMR.Storage.getTargetTimes(d);
    return (d && d.targetTimes) ? d.targetTimes : { gold: 180, silver: 210, bronze: 245 };
  }
  var circuitLapTime = 0;
  var circuitBestLap = null;
  var circuitLapTimes = [];
  var circuitPassedS1 = false;
  var circuitPassedS2 = false;
  var circuitPrevSigned = -1;
  var circuitCrossCooldown = 0;
  var activeCircuitLights = null;
  var stageModalOpen = false;
  var finishModalOpen = false;
  var modalEl = null;
  var finishEl = null;

  function mulberry32(seed) {
    var a = seed | 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function smoothstep(e0, e1, x) {
    var t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }

  // ==========================================================
  // MOTOR DE RUIDO GEOMORFOLÓGICO DETERMINISTA 2D (OFFLINE)
  // fBm + Ridged Multifractal + Domain Warping -> relieve natural!
  // ==========================================================
  function hash2D(ix, iz, seed) {
    var n = Math.sin(ix * 127.1 + iz * 311.7 + seed * 74.7) * 43758.5453123;
    return n - Math.floor(n);
  }

  function valueNoise2D(x, z, seed) {
    var ix = Math.floor(x), iz = Math.floor(z);
    var fx = x - ix, fz = z - iz;
    var ux = fx * fx * (3.0 - 2.0 * fx);
    var uz = fz * fz * (3.0 - 2.0 * fz);
    var a = hash2D(ix,     iz,     seed);
    var b = hash2D(ix + 1, iz,     seed);
    var c = hash2D(ix,     iz + 1, seed);
    var d = hash2D(ix + 1, iz + 1, seed);
    return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uz;
  }

  function fbm2D(x, z, seed, octaves) {
    var val = 0, amp = 0.5, freq = 1.0, norm = 0;
    var oct = octaves || 4;
    for (var i = 0; i < oct; i++) {
      val += (valueNoise2D(x * freq, z * freq, seed + i * 19.3) * 2.0 - 1.0) * amp;
      norm += amp;
      freq *= 2.04;
      amp *= 0.5;
    }
    return val / (norm || 1);
  }

  function ridged2D(x, z, seed, octaves) {
    var val = 0, amp = 0.52, freq = 1.0, norm = 0;
    var oct = octaves || 4;
    for (var i = 0; i < oct; i++) {
      var n = 1.0 - Math.abs(valueNoise2D(x * freq, z * freq, seed + i * 29.7) * 2.0 - 1.0);
      val += (n * n) * amp;
      norm += amp;
      freq *= 2.12;
      amp *= 0.48;
    }
    return val / (norm || 1);
  }

  function warpedTerrainSample(x, z, seed) {
    var wx = x + fbm2D(x * 0.0045, z * 0.0045, seed + 3.1, 2) * 38.0;
    var wz = z + fbm2D(x * 0.0045, z * 0.0045, seed + 17.9, 2) * 38.0;
    return {
      macro:  fbm2D(wx * 0.0055, wz * 0.0055, seed, 3),
      ridge:  ridged2D(wx * 0.0082, wz * 0.0082, seed + 9.2, 4),
      detail: fbm2D(x * 0.026, z * 0.026, seed + 41.0, 3)
    };
  }

  function formatTime(sec) {
    if (sec === null || sec === undefined || isNaN(sec)) return "--:--.--";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    var cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  // Textura de hormigón para paredes interiores del túnel (con zócalo reflectante amarillo/negro)
  var tunnelWallTexCache = null;
  function getTunnelWallTexture() {
    if (tunnelWallTexCache) return tunnelWallTexCache;
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");

    // Hormigón proyectado oscuro desgastado (estilo túnel de montaña alpino/nórdico real!)
    ctx.fillStyle = "#1d2025";
    ctx.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 4800; i++) {
      var v = 22 + ((i * 37) % 24);
      ctx.fillStyle = "rgb(" + v + "," + (v + 2) + "," + (v + 4) + ")";
      ctx.fillRect((i * 73) % 512, (i * 197) % 512, 3 + (i % 3), 2 + (i % 3));
    }

    // Manchas sutiles de filtración de agua / humedad cayendo por las juntas de hormigón
    for (var st = 0; st < 28; st++) {
      var stx = (st * 47 + 19) % 512;
      var stw = 6 + (st % 10);
      var grS = ctx.createLinearGradient(0, 0, 0, 512);
      grS.addColorStop(0.0, "rgba(10, 12, 14, 0.45)");
      grS.addColorStop(0.5, "rgba(8, 10, 12, 0.25)");
      grS.addColorStop(1.0, "rgba(10, 12, 14, 0.45)");
      ctx.fillStyle = grS;
      ctx.fillRect(stx, 0, stw, 512);
    }

    // Bóveda superior fuertemente ahumada por gases de escape + sombras en los zócalos
    var roofGrad = ctx.createLinearGradient(0, 0, 0, 512);
    roofGrad.addColorStop(0.00, "rgba(8,10,12,0.58)");
    roofGrad.addColorStop(0.16, "rgba(24,27,32,0.12)");
    roofGrad.addColorStop(0.50, "rgba(6,8,10,0.80)");
    roofGrad.addColorStop(0.84, "rgba(24,27,32,0.12)");
    roofGrad.addColorStop(1.00, "rgba(8,10,12,0.58)");
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Juntas de anillos prefabricados + junta longitudinal de encofrado
    ctx.fillStyle = "rgba(6,7,9,0.72)";
    for (var x = 0; x < 512; x += 128) {
      ctx.fillRect(x, 0, 5, 512);
      ctx.fillStyle = "rgba(55,60,68,0.22)";
      ctx.fillRect(x + 5, 0, 2, 512);
      ctx.fillStyle = "rgba(6,7,9,0.72)";
    }
    ctx.fillRect(0, 108, 512, 3);
    ctx.fillRect(0, 401, 512, 3);

    // Banda lateral revestida más clara (estilo túnel alpino europeo) para mayor legibilidad y contraste
    ctx.fillStyle = "rgba(126,134,144,0.22)";
    ctx.fillRect(0, 38, 512, 68);
    ctx.fillRect(0, 406, 512, 68);
    ctx.fillStyle = "rgba(210,165,92,0.22)";
    ctx.fillRect(0, 102, 512, 4);
    ctx.fillRect(0, 406, 512, 4);

    // Zócalo inferior de hormigón macizo (tipo barrera New Jersey oscura)
    ctx.fillStyle = "#252930";
    ctx.fillRect(0, 0, 512, 36);
    ctx.fillRect(0, 476, 512, 36);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 34, 512, 4);
    ctx.fillRect(0, 474, 512, 4);

    // Ojos de gato / catadióptricos pequeños discretos cada 128px (cero franjas blancas gigantes!)
    for (var rx = 32; rx < 512; rx += 128) {
      ctx.fillStyle = "#111318";
      ctx.fillRect(rx - 2, 54, 18, 8);
      ctx.fillRect(rx - 2, 450, 18, 8);
      ctx.fillStyle = "#d98a18";
      ctx.fillRect(rx, 56, 14, 4);
      ctx.fillStyle = "#cfd8e3";
      ctx.fillRect(rx, 452, 14, 4);
    }

    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tunnelWallTexCache = tex;
    return tex;
  }

  // v5.19 — Textura de roca viva excavada para túneles `raw_rock` (caliza cálida España / roca alpina oscura / granito)
  var rawRockTunTexCache = {};
  function getRawRockTunnelTexture(tone) {
    var key = tone || "dark";
    if (rawRockTunTexCache[key]) return rawRockTunTexCache[key];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    var baseCol = (key === "warm") ? "#8c7252" : ((key === "granite") ? "#4a4e54" : "#3a3c40");
    ctx.fillStyle = baseCol;
    ctx.fillRect(0, 0, 256, 256);
    // Estratos irregulares de roca tallada y grietas oscuras
    for (var sy = 0; sy < 256; sy += 14) {
      var sh = ((sy * 37) % 24) - 12;
      ctx.fillStyle = (key === "warm")
        ? ("rgba(" + (125 + sh) + "," + (96 + sh) + "," + (64 + sh) + ",0.42)")
        : ("rgba(" + (54 + sh) + "," + (56 + sh) + "," + (60 + sh) + ",0.45)");
      ctx.fillRect(0, sy, 256, 8 + (sy % 7));
      ctx.fillStyle = "rgba(12,12,14,0.34)";
      ctx.fillRect(0, sy + 11, 256, 2);
    }
    for (var i = 0; i < 900; i++) {
      var rx = (Math.sin(i * 12.9898) * 43758.5453) % 1; rx = (rx - Math.floor(rx)) * 256;
      var ry = (Math.sin(i * 78.233) * 19341.21) % 1;   ry = (ry - Math.floor(ry)) * 256;
      var rw = 4 + (i % 14), rh = 3 + (i % 9);
      ctx.fillStyle = (i % 3 === 0) ? "rgba(0,0,0,0.28)" : ((i % 3 === 1) ? "rgba(255,245,228,0.12)" : "rgba(40,36,30,0.22)");
      ctx.fillRect(rx, ry, rw, rh);
    }
    // Humedad y hollín oscuro cerca de la bóveda
    var vg = ctx.createLinearGradient(0, 0, 0, 256);
    vg.addColorStop(0.0, "rgba(10,12,15,0.45)");
    vg.addColorStop(0.5, "rgba(0,0,0,0.08)");
    vg.addColorStop(1.0, "rgba(10,12,15,0.45)");
    ctx.fillStyle = vg; ctx.fillRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    rawRockTunTexCache[key] = tex;
    return tex;
  }

  // v5.19 — Textura de portal de mampostería de piedra oscura (estilo Pirineos E7 / Japón / Alemania!)
  var darkStonePortalTexCache = null;
  function getDarkStonePortalTexture() {
    if (darkStonePortalTexCache) return darkStonePortalTexCache;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#2b2f35";
    ctx.fillRect(0, 0, 256, 256);
    for (var row = 0; row < 16; row++) {
      var y0 = row * 16;
      var xOff = (row % 2) * 18;
      for (var col = -1; col < 9; col++) {
        var x0 = col * 32 + xOff;
        var v = 54 + ((row * 19 + col * 31) & 31);
        ctx.fillStyle = "rgb(" + v + "," + (v + 2) + "," + (v + 5) + ")";
        ctx.fillRect(x0 + 2, y0 + 2, 28, 13);
        // Manchas claras de caliza/musgo en algunas piedras
        if (((row * 7 + col * 13) % 9) === 0) {
          ctx.fillStyle = "rgba(185,190,185,0.22)";
          ctx.fillRect(x0 + 4, y0 + 3, 16, 8);
        }
      }
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(0.14, 0.14);
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    darkStonePortalTexCache = tex;
    return tex;
  }

  // v5.19 — Textura de hormigón liso con encofrado vertical para galerías anti-aludes
  var galleryConcreteTexCache = null;
  function getGalleryConcreteTexture() {
    if (galleryConcreteTexCache) return galleryConcreteTexCache;
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    // Hormigón arquitectónico curtido (512x512) con paneles de encofrado, pernos, humedad y hollín sutil
    ctx.fillStyle = "#7a8088";
    ctx.fillRect(0, 0, 512, 512);

    // Variación tonal por panel de encofrado (64x128)
    for (var py = 0; py < 512; py += 128) {
      for (var px = 0; px < 512; px += 64) {
        var h = ((px * 13 + py * 29) % 19) - 9;
        var base = 122 + h;
        ctx.fillStyle = "rgb(" + base + "," + (base + 4) + "," + (base + 9) + ")";
        ctx.fillRect(px + 2, py + 2, 60, 124);
        // Orificios sutiles de tensores de encofrado
        ctx.fillStyle = "rgba(28,32,38,0.34)";
        ctx.beginPath();
        ctx.arc(px + 14, py + 28, 2.2, 0, Math.PI * 2);
        ctx.arc(px + 50, py + 28, 2.2, 0, Math.PI * 2);
        ctx.arc(px + 14, py + 100, 2.2, 0, Math.PI * 2);
        ctx.arc(px + 50, py + 100, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Juntas verticales y horizontales con leve bisel
    for (var gx = 0; gx < 512; gx += 64) {
      ctx.fillStyle = "rgba(20,24,30,0.42)";
      ctx.fillRect(gx, 0, 3, 512);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(gx + 3, 0, 2, 512);
    }
    for (var gy = 0; gy < 512; gy += 128) {
      ctx.fillStyle = "rgba(18,22,28,0.34)";
      ctx.fillRect(0, gy, 512, 3);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(0, gy + 3, 512, 2);
    }

    // Escurrimientos verticales de humedad / salitre
    for (var st = 0; st < 26; st++) {
      var sx = (st * 53 + 11) % 512;
      var sw = 4 + (st % 9);
      var sg = ctx.createLinearGradient(0, 0, 0, 512);
      sg.addColorStop(0.0, "rgba(26,30,36,0.28)");
      sg.addColorStop(0.55, "rgba(22,26,30,0.10)");
      sg.addColorStop(1.0, "rgba(28,30,32,0.26)");
      ctx.fillStyle = sg;
      ctx.fillRect(sx, 0, sw, 512);
    }

    // Grano fino de árido
    for (var gi = 0; gi < 2200; gi++) {
      var rx = (Math.sin(gi * 17.3) * 43758.5) % 1; rx = (rx - Math.floor(rx)) * 512;
      var ry = (Math.sin(gi * 61.7) * 19341.2) % 1; ry = (ry - Math.floor(ry)) * 512;
      ctx.fillStyle = (gi % 2 === 0) ? "rgba(0,0,0,0.065)" : "rgba(255,255,255,0.055)";
      ctx.fillRect(rx, ry, 2 + (gi % 3), 2 + (gi % 4));
    }

    // Suciedad / AO natural sutil en bordes inferior y superior
    var aoG = ctx.createLinearGradient(0, 0, 0, 512);
    aoG.addColorStop(0.00, "rgba(12,14,18,0.44)");
    aoG.addColorStop(0.14, "rgba(12,14,18,0.0)");
    aoG.addColorStop(0.86, "rgba(12,14,18,0.0)");
    aoG.addColorStop(1.00, "rgba(12,14,18,0.34)");
    ctx.fillStyle = aoG;
    ctx.fillRect(0, 0, 512, 512);

    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    galleryConcreteTexCache = tex;
    return tex;
  }

  // Textura de tablero de puente (tablones de madera en Finlandia / hormigón con juntas en España/Suecia)
  var bridgeDeckTexCache = {};
  function getBridgeDeckTexture(countryId) {
    if (bridgeDeckTexCache[countryId]) return bridgeDeckTexCache[countryId];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    if (countryId === "finland" || countryId === "usa" || countryId === "australia") {
      // Tablones transversales de puente de madera (Finlandia, Colorado EE.UU. y Australia!)
      ctx.fillStyle = "#6e5339"; ctx.fillRect(0, 0, 256, 256);
      for (var y = 0; y < 256; y += 24) {
        ctx.fillStyle = (y % 48 === 0) ? "#785b3f" : "#644b32";
        ctx.fillRect(0, y, 256, 21);
        ctx.fillStyle = "#3a2a1c";
        ctx.fillRect(0, y + 21, 256, 3);
      }
      // Huellas longitudinales de paso de ruedas sobre la madera
      ctx.fillStyle = "rgba(38,26,16,0.22)";
      ctx.fillRect(46, 0, 44, 256); ctx.fillRect(166, 0, 44, 256);
    } else if (countryId === "argentina") {
      // Tablero histórico de piedra/hormigón desgastado con polvo serrano en bordes (Puentes de Copina!)
      ctx.fillStyle = "#7a7060"; ctx.fillRect(0, 0, 256, 256);
      for (var yA = 0; yA < 256; yA += 32) {
        ctx.fillStyle = (yA % 64 === 0) ? "#857a69" : "#716758";
        ctx.fillRect(0, yA, 256, 29);
        ctx.fillStyle = "rgba(44,38,30,0.38)";
        ctx.fillRect(0, yA + 29, 256, 3);
      }
      // Polvo y gravilla arrastrada en los bordes del puente
      ctx.fillStyle = "rgba(156,128,88,0.52)";
      ctx.fillRect(0, 0, 28, 256); ctx.fillRect(228, 0, 28, 256);
      // Huellas marcadas de neumáticos sobre el tablero estrecho
      ctx.fillStyle = "rgba(48,42,34,0.24)";
      ctx.fillRect(52, 0, 42, 256); ctx.fillRect(162, 0, 42, 256);
    } else {
      // Tablero de hormigón / asfalto estructural con líneas laterales
      ctx.fillStyle = (countryId === "sweden") ? "#6e7a86" : "#4b515b";
      ctx.fillRect(0, 0, 256, 256);
      for (var y2 = 0; y2 < 256; y2 += 64) {
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fillRect(0, y2, 256, 3);
      }
      ctx.fillStyle = "rgba(235,240,245,0.75)";
      ctx.fillRect(14, 0, 8, 256); ctx.fillRect(234, 0, 8, 256);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    bridgeDeckTexCache[countryId] = tex;
    return tex;
  }

  // Textura orgánica de mampostería de piedra natural (sin grilla negra artificial!)
  var stoneWallTexCache = null;
  function getStoneWallTexture() {
    if (stoneWallTexCache) return stoneWallTexCache;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#595348"; ctx.fillRect(0, 0, 256, 128);
    var shades = ["#8a8173", "#787063", "#968d7e", "#6d665b", "#847c6f", "#9e9585"];
    for (var row = 0; row < 5; row++) {
      var y = Math.floor(row * 25.6);
      var h = 25;
      var x = -((row * 29) % 44);
      var col = 0;
      while (x < 260) {
        var w = 34 + ((row * 17 + col * 23) % 24);
        ctx.fillStyle = shades[(row * 5 + col * 3) % shades.length];
        ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
        // Sutil relieve mineral dentro de cada piedra
        ctx.fillStyle = "rgba(255,248,235,0.09)";
        ctx.fillRect(x + 2, y + 2, w - 4, 4);
        ctx.fillStyle = "rgba(25,20,16,0.16)";
        ctx.fillRect(x + 2, y + h - 5, w - 4, 3);
        ctx.strokeStyle = "rgba(42,38,32,0.52)";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        x += w;
        col++;
      }
    }
    for (var g = 0; g < 900; g++) {
      ctx.fillStyle = (g % 2 === 0) ? "rgba(255,250,240,0.06)" : "rgba(20,18,14,0.08)";
      ctx.fillRect((g * 67) % 256, (g * 131) % 128, 2, 2);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    stoneWallTexCache = tex;
    return tex;
  }

  // Textura orgánica de placas de hielo negro y escarcha sobre asfalto (Col de Turini / Suecia!)
  var icePatchTexCache = null;
  function getIcePatchTexture() {
    if (icePatchTexCache) return icePatchTexCache;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    // Manchas superpuestas irregulares de escarcha + hielo negro pulido en las huellas
    var blobs = [
      [128, 128, 114, 0.88], [94, 92, 68, 0.65], [164, 152, 72, 0.68],
      [158, 86, 56, 0.55],   [92, 168, 60, 0.58], [128, 62, 52, 0.48], [128, 194, 52, 0.48]
    ];
    for (var b = 0; b < blobs.length; b++) {
      var bx = blobs[b][0], by = blobs[b][1], br = blobs[b][2], ba = blobs[b][3];
      var g = ctx.createRadialGradient(bx, by, br * 0.14, bx, by, br);
      g.addColorStop(0.00, "rgba(215, 236, 252, " + ba + ")");
      g.addColorStop(0.48, "rgba(165, 206, 236, " + (ba * 0.72) + ")");
      g.addColorStop(0.80, "rgba(142, 186, 222, " + (ba * 0.25) + ")");
      g.addColorStop(1.00, "rgba(142, 186, 222, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    }

    // Huellas oscuras brillantes de hielo negro pulido por neumáticos
    ctx.fillStyle = "rgba(110, 155, 198, 0.34)";
    ctx.fillRect(58, 22, 34, 212);
    ctx.fillRect(164, 22, 34, 212);

    // Vetas y arañazos de clavos / hielo cristalino
    ctx.strokeStyle = "rgba(255,255,255,0.42)";
    ctx.lineWidth = 2.2;
    for (var i = 0; i < 24; i++) {
      var x0 = 36 + (i * 29) % 184;
      var y0 = 26 + (i * 37) % 196;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + ((i % 2 === 0) ? 14 : -12), y0 + 24 + (i * 11) % 26);
      ctx.stroke();
    }

    // Máscara suave en los 4 bordes para garantizar 0 cortes rectangulares
    ctx.globalCompositeOperation = "destination-in";
    var maskG = ctx.createRadialGradient(128, 128, 52, 128, 128, 126);
    maskG.addColorStop(0.0, "rgba(255,255,255,1.0)");
    maskG.addColorStop(0.72, "rgba(255,255,255,0.88)");
    maskG.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = maskG;
    ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = "source-over";

    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    icePatchTexCache = tex;
    return tex;
  }

  var waterPuddleTexCache = null;
  function getWaterPuddleTexture() {
    if (waterPuddleTexCache) return waterPuddleTexCache;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    var rimBlobs = [
      [128, 128, 114, 0.48], [88, 102, 74, 0.42], [166, 146, 76, 0.42],
      [152, 84, 62, 0.36],   [98, 168, 66, 0.38]
    ];
    for (var rb = 0; rb < rimBlobs.length; rb++) {
      var b0 = rimBlobs[rb];
      var g0 = ctx.createRadialGradient(b0[0], b0[1], b0[2] * 0.25, b0[0], b0[1], b0[2]);
      g0.addColorStop(0.0, "rgba(18, 24, 32, " + b0[3] + ")");
      g0.addColorStop(0.7, "rgba(18, 24, 32, " + (b0[3] * 0.5) + ")");
      g0.addColorStop(1.0, "rgba(18, 24, 32, 0.0)");
      ctx.fillStyle = g0; ctx.fillRect(0, 0, 256, 256);
    }

    var coreBlobs = [
      [128, 128, 96, 0.84], [92, 104, 60, 0.72], [164, 144, 62, 0.72],
      [150, 88, 48, 0.62],  [100, 166, 52, 0.64]
    ];
    for (var cb = 0; cb < coreBlobs.length; cb++) {
      var b1 = coreBlobs[cb];
      var g1 = ctx.createRadialGradient(b1[0], b1[1], b1[2] * 0.12, b1[0], b1[1], b1[2]);
      g1.addColorStop(0.00, "rgba(155, 192, 224, " + b1[3] + ")");
      g1.addColorStop(0.55, "rgba(108, 148, 184, " + (b1[3] * 0.82) + ")");
      g1.addColorStop(0.86, "rgba(72, 104, 134, " + (b1[3] * 0.32) + ")");
      g1.addColorStop(1.00, "rgba(72, 104, 134, 0.0)");
      ctx.fillStyle = g1; ctx.fillRect(0, 0, 256, 256);
    }

    ctx.strokeStyle = "rgba(225, 242, 255, 0.28)";
    ctx.lineWidth = 1.6;
    var rings = [[102, 114, 16], [154, 138, 20], [126, 152, 12], [138, 96, 14]];
    for (var r = 0; r < rings.length; r++) {
      ctx.beginPath();
      ctx.arc(rings[r][0], rings[r][1], rings[r][2], 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalCompositeOperation = "destination-in";
    var mW = ctx.createRadialGradient(128, 128, 46, 128, 128, 125);
    mW.addColorStop(0.0, "rgba(255,255,255,1.0)");
    mW.addColorStop(0.75, "rgba(255,255,255,0.88)");
    mW.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = mW; ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = "source-over";

    var texW = new THREE.CanvasTexture(c);
    if (texW) { texW.userData = texW.userData || {}; texW.userData.keepShared = true; }
    texW.encoding = THREE.sRGBEncoding;
    waterPuddleTexCache = texW;
    return texW;
  }

  var mudPuddleTexCache = null;
  function getMudPuddleTexture() {
    if (mudPuddleTexCache) return mudPuddleTexCache;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    var rimM = [
      [128, 128, 118, 0.80], [84, 110, 76, 0.70], [168, 142, 78, 0.72],
      [148, 84, 62, 0.64],   [102, 170, 68, 0.66]
    ];
    for (var rm = 0; rm < rimM.length; rm++) {
      var bm = rimM[rm];
      var gm = ctx.createRadialGradient(bm[0], bm[1], bm[2] * 0.20, bm[0], bm[1], bm[2]);
      gm.addColorStop(0.0, "rgba(50, 33, 19, " + bm[3] + ")");
      gm.addColorStop(0.72, "rgba(42, 28, 16, " + (bm[3] * 0.55) + ")");
      gm.addColorStop(1.0, "rgba(42, 28, 16, 0.0)");
      ctx.fillStyle = gm; ctx.fillRect(0, 0, 256, 256);
    }

    var coreM = [
      [128, 128, 92, 0.92], [94, 108, 56, 0.80], [160, 140, 58, 0.82],
      [142, 92, 46, 0.72],  [106, 162, 48, 0.74]
    ];
    for (var cm = 0; cm < coreM.length; cm++) {
      var bc = coreM[cm];
      var gc = ctx.createRadialGradient(bc[0], bc[1], bc[2] * 0.14, bc[0], bc[1], bc[2]);
      gc.addColorStop(0.00, "rgba(104, 74, 44, " + bc[3] + ")");
      gc.addColorStop(0.55, "rgba(78, 53, 30, " + (bc[3] * 0.88) + ")");
      gc.addColorStop(0.88, "rgba(52, 34, 18, " + (bc[3] * 0.42) + ")");
      gc.addColorStop(1.00, "rgba(52, 34, 18, 0.0)");
      ctx.fillStyle = gc; ctx.fillRect(0, 0, 256, 256);
    }

    ctx.strokeStyle = "rgba(182, 162, 134, 0.24)";
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(118, 122, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(146, 138, 14, 0, Math.PI * 2); ctx.stroke();

    ctx.globalCompositeOperation = "destination-in";
    var mM = ctx.createRadialGradient(128, 128, 48, 128, 128, 125);
    mM.addColorStop(0.0, "rgba(255,255,255,1.0)");
    mM.addColorStop(0.75, "rgba(255,255,255,0.90)");
    mM.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = mM; ctx.fillRect(0, 0, 256, 256);
    ctx.globalCompositeOperation = "source-over";

    var texM = new THREE.CanvasTexture(c);
    if (texM) { texM.userData = texM.userData || {}; texM.userData.keepShared = true; }
    texM.encoding = THREE.sRGBEncoding;
    mudPuddleTexCache = texM;
    return texM;
  }

  // Textura animada de agua clara con ondas y espuma para Vados
  function createFordWaterTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, "rgba(185, 224, 245, 0.25)");
    g.addColorStop(0.2, "rgba(42, 128, 178, 0.78)");
    g.addColorStop(0.5, "rgba(32, 112, 162, 0.85)");
    g.addColorStop(0.8, "rgba(42, 128, 178, 0.78)");
    g.addColorStop(1.0, "rgba(185, 224, 245, 0.25)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
    // Ondas y espuma blanca corriendo transversalmente
    for (var i = 0; i < 42; i++) {
      ctx.fillStyle = "rgba(235, 248, 255, " + (0.18 + (i % 4) * 0.10).toFixed(2) + ")";
      ctx.fillRect((i * 47) % 240, 14 + ((i * 29) % 98), 24 + (i % 3) * 14, 3);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Textura de piano rojo/blanco para vértices de curvas en asfalto
  var curbTexCache = {};
  function getCurbTexture(colors) {
    var c1 = (colors && colors[0]) ? colors[0] : "#d82626";
    var c2 = (colors && colors[1]) ? colors[1] : "#eef2f6";
    var key = c1 + "_" + c2;
    if (curbTexCache[key]) return curbTexCache[key];
    var c = document.createElement("canvas");
    c.width = 64; c.height = 256;
    var ctx = c.getContext("2d");
    for (var y = 0; y < 256; y += 64) {
      ctx.fillStyle = ((y / 64) % 2 === 0) ? c1 : c2;
      ctx.fillRect(0, y, 64, 64);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    curbTexCache[key] = tex;
    return tex;
  }

  // Halo luminoso cálido para las lámparas interiores del túnel
  var tunnelGlowTex = null;
  function getTunnelGlowTexture() {
    if (tunnelGlowTex) return tunnelGlowTex;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255,244,210,1.0)");
    g.addColorStop(0.35, "rgba(255,205,120,0.58)");
    g.addColorStop(1.0, "rgba(255,170,80,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    tunnelGlowTex = new THREE.CanvasTexture(c);
    if (tunnelGlowTex) { tunnelGlowTex.userData = tunnelGlowTex.userData || {}; tunnelGlowTex.userData.keepShared = true; }
    return tunnelGlowTex;
  }

  function createPortalSignTexture(label) {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 96;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#16202e";
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = "#f4c41c";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = "#f4c41c";
    ctx.font = "900 26px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label || "TÚNEL RALLY", 256, 48);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function generatePaceNotes(pts, totalLength, stageBumps, roundabouts) {
    // v6.2.33 — Ventana calibrada en metros (~17 m por lado) + detección real de tightens/opens/crest/narrow
    var notes = [];
    var avgStepM = Math.max(1.5, totalLength / Math.max(1, pts.length - 1));
    var winIdx = Math.max(2, Math.min(7, Math.round(17.0 / avgStepM)));
    var lastD = -100;
    for (var i = 10; i < pts.length - 12; i += 2) {
      var dist = pts[i].u * totalLength;
      if (dist - lastD < 42) continue;
      var pPrev = pts[Math.max(0, i - winIdx)];
      var pCur  = pts[i];
      var pNext = pts[Math.min(pts.length - 1, i + winIdx)];
      var crossY = pPrev.tan.x * pNext.tan.z - pPrev.tan.z * pNext.tan.x;
      var dot = pPrev.tan.x * pNext.tan.x + pPrev.tan.z * pNext.tan.z;
      var angleDeg = Math.abs(Math.atan2(crossY, dot) * (180 / Math.PI));
      var spanM = Math.max(10.0, (pNext.dist || 0) - (pPrev.dist || 0));
      var normAng = angleDeg * (34.0 / spanM);
      var slopeBefore = pCur.pos.y - pPrev.pos.y;
      var slopeAfter = pNext.pos.y - pCur.pos.y;
      var isJump = (slopeBefore > 0.78 && slopeAfter < -0.32) || (slopeBefore - slopeAfter > 1.45);
      var isCrest = !isJump && (slopeBefore > 0.42 && slopeAfter < -0.18);

      if (normAng >= 17) {
        var dir = crossY > 0 ? "right" : "left";
        var sev = 6;
        if (normAng >= 72) sev = 1;
        else if (normAng >= 52) sev = 2;
        else if (normAng >= 36) sev = 3;
        else if (normAng >= 24) sev = 4;
        else if (normAng >= 19) sev = 5;
        var reqGap = (sev <= 2) ? 44 : 58;
        if (dist - lastD < reqGap) continue;

        var cIn = pPrev.tan.x * pCur.tan.z - pPrev.tan.z * pCur.tan.x;
        var dIn = pPrev.tan.x * pCur.tan.x + pPrev.tan.z * pCur.tan.z;
        var cOut = pCur.tan.x * pNext.tan.z - pCur.tan.z * pNext.tan.x;
        var dOut = pCur.tan.x * pNext.tan.x + pCur.tan.z * pNext.tan.z;
        var aIn = Math.abs(Math.atan2(cIn, dIn) * (180 / Math.PI));
        var aOut = Math.abs(Math.atan2(cOut, dOut) * (180 / Math.PI));
        var tightens = (sev >= 2 && sev <= 4 && aOut > aIn * 1.32 && aOut > 10);
        var opens = (sev >= 2 && sev <= 5 && aIn > aOut * 1.35 && aIn > 10);
        var narrow = (typeof pCur.halfWidth === "number" && pCur.halfWidth <= 3.55);

        notes.push({
          u: pCur.u, dist: dist, type: sev === 1 ? "hairpin" : "turn",
          dir: dir, severity: sev, jump: isJump, crest: isCrest,
          tightens: tightens, opens: opens, narrow: narrow, spoken: false
        });
        lastD = dist;
      } else if (isJump) {
        if (dist - lastD < 64) continue;
        notes.push({ u: pCur.u, dist: dist, type: "jump", dir: "center", severity: 0, jump: true, spoken: false });
        lastD = dist;
      }
    }

    // Insertar avisos de copiloto para badenes y zonas fuertes de baches si no se superponen con una curva cercana
    if (Array.isArray(stageBumps)) {
      for (var b = 0; b < stageBumps.length; b++) {
        var bz = stageBumps[b];
        if (bz.kind !== "baden" && bz.amp < 0.14) continue;
        var bDist = bz.uStart * totalLength;
        var tooClose = false;
        for (var n = 0; n < notes.length; n++) {
          if (Math.abs(notes[n].dist - bDist) < 58) { tooClose = true; break; }
        }
        if (!tooClose) {
          notes.push({
            u: bz.uStart,
            dist: bDist,
            type: "bumps",
            bumpKind: bz.kind,
            dir: "center",
            severity: -1,
            jump: false,
            spoken: false
          });
        }
      }
      notes.sort(function (a, b) { return a.dist - b.dist; });
    }
    if (Array.isArray(roundabouts) && roundabouts.length) {
      notes = notes.filter(function (nt) {
        for (var ri = 0; ri < roundabouts.length; ri++) {
          var rb = roundabouts[ri];
          if (nt.u >= rb.uStart - 0.012 && nt.u <= rb.uEnd + 0.008) return false;
        }
        return true;
      });
      for (var rbi = 0; rbi < roundabouts.length; rbi++) {
        var rbn = roundabouts[rbi];
        var rbU = Math.max(0.02, rbn.uStart - (18.0 / Math.max(200, totalLength)));
        notes.push({
          u: rbU,
          dist: rbU * totalLength,
          type: "roundabout",
          exit: rbn.exit || "straight",
          overpass: !!rbn.overpass,
          dir: (rbn.exit === "right") ? "right" : ((rbn.exit === "left" || rbn.exit === "donut") ? "left" : "center"),
          severity: 2,
          jump: false,
          spoken: false
        });
      }
      notes.sort(function (a, b) { return a.dist - b.dist; });
    }
    return notes;
  }

  // ==========================================================
  // CONSTRUCCIÓN 3D DEL TRAMO (TÚNELES + VALLES + ANTI-INTRUSIÓN)
  // ==========================================================
  function buildStage3D(stageDef, scene, textures) {
    var myBuildToken = ++activeStageBuildToken;
    var baseCountry = window.CMR.StageData.getCountry(stageDef.country);
    var country = Object.assign({}, baseCountry);
    var isUrbanStage = !!stageDef.urban;
    var isCircuitStage = !!(stageDef.isCircuit || stageDef.closed);
    window.CMR._noPeople = !!stageDef.noPeople;
    if (stageDef.surface) country.surface = stageDef.surface;
    if (stageDef.edgeStyle) country.edgeStyle = stageDef.edgeStyle;
    if (isUrbanStage) {
      country.surface = stageDef.surface || "tarmac";
      country.edgeStyle = "urban_curb";
      country.wallLimit = Math.min(country.wallLimit || 10.0, 7.8);
      country.terrainTint = [0.40, 0.43, 0.46];
      country.shoulderTint = [0.58, 0.60, 0.64];
    }
    var rand = mulberry32(stageDef.seed || 77);
    var colWorld = window.CMR.CollisionWorld;
    if (colWorld) colWorld.clear();

    if (window.CMR.StageData && window.CMR.StageData.normalizeStageDef) {
      stageDef = window.CMR.StageData.normalizeStageDef(stageDef);
    }
    var tunnels     = stageDef.tunnels ?? [];
    var bridges     = stageDef.bridges ?? [];
    var valleys     = stageDef.valleys ?? [];
    var forestZones = stageDef.forestZones ?? [];
    var rawFords    = stageDef.fords ?? [];
    var rawIce      = stageDef.icePatches ?? [];
    var ctrlPts     = (Array.isArray(stageDef.controlPoints) && stageDef.controlPoints.length >= 2)
      ? stageDef.controlPoints.slice()
      : [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 200)];

    var stageStartU  = (stageDef.startU !== undefined) ? stageDef.startU : 0.0;
    var stageFinishU = (stageDef.finishU !== undefined) ? stageDef.finishU : null;

    // Salvaguarda universal (solo rally A->B): si algún tramo no trae extensión post-meta (>= 180m), extender el spline!
    if (!isCircuitStage && (stageFinishU === null || stageFinishU > 0.975)) {
      var preCurve = new THREE.CatmullRomCurve3(ctrlPts, false, "centripetal", 0.5);
      var preLen = Math.max(50, preCurve.getLength() || 500);
      var lastPt = ctrlPts[ctrlPts.length - 1];
      var prevPt = ctrlPts[ctrlPts.length - 2];
      var exDx = lastPt.x - prevPt.x, exDz = lastPt.z - prevPt.z;
      var exHdg = Math.atan2(exDx, exDz);
      var exX = lastPt.x, exY = lastPt.y, exZ = lastPt.z;
      for (var exi = 1; exi <= 5; exi++) {
        if (exi >= 4) exHdg += 0.08;
        exX += Math.sin(exHdg) * 42;
        exZ += Math.cos(exHdg) * 42;
        ctrlPts.push(new THREE.Vector3(exX, exY, exZ));
      }
      var newLen = preLen + 210;
      stageFinishU = preLen / newLen;
    }

    var curve = new THREE.CatmullRomCurve3(ctrlPts, isCircuitStage, "centripetal", 0.5);
    var totalLength = Math.max(50, curve.getLength() || 500);
    // v5.42 — Muestreo escalable para tramos maratón WRC (11–15 km): ~4.2m en PC / ~5.2m en móvil!
    var isMobSmp = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var segStepTarget = isMobSmp ? (totalLength > 8500 ? 5.2 : 4.5) : 4.2;
    var maxSamplesCap = isMobSmp ? 3100 : 3800;
    SAMPLES = Math.max(520, Math.min(maxSamplesCap, Math.round(totalLength / segStepTarget)));

    var roadHW    = (stageDef.baseHalfWidth !== undefined) ? stageDef.baseHalfWidth : (country.roadHalfWidth ?? 5.8);
    var tunnelHW  = roadHW + 1.35;
    var bridgeHW  = roadHW * 0.78;
    var wallLimit = country.wallLimit ?? 12.0;
    var roadProfile = Array.isArray(stageDef.roadProfile) ? stageDef.roadProfile : [];
    var rockCuts    = Array.isArray(stageDef.rockCuts) ? stageDef.rockCuts : [];

    function sampleRoadProfile(u) {
      if (roadProfile.length < 2) {
        return { halfWidth: roadHW, camber: 0, rutDepth: 0.25, gripVar: 1.0 };
      }
      var lo = 0, hi = roadProfile.length - 1;
      while (hi - lo > 1) {
        var mid = (lo + hi) >> 1;
        if (roadProfile[mid].u <= u) lo = mid; else hi = mid;
      }
      var a = roadProfile[lo], b = roadProfile[hi];
      var t = smoothstep(a.u, b.u, u);
      return {
        halfWidth: a.halfWidth + (b.halfWidth - a.halfWidth) * t,
        camber:    a.camber    + (b.camber    - a.camber)    * t,
        rutDepth:  a.rutDepth  + (b.rutDepth  - a.rutDepth)  * t,
        gripVar:   a.gripVar   + (b.gripVar   - a.gripVar)   * t
      };
    }

    function getRockCutInfo(u) {
      for (var i = 0; i < rockCuts.length; i++) {
        var rc = rockCuts[i];
        if (u >= rc.uStart && u <= rc.uEnd) {
          var ramp = 0.04;
          var wIn  = smoothstep(rc.uStart, rc.uStart + ramp, u);
          var wOut = 1.0 - smoothstep(rc.uEnd - ramp, rc.uEnd, u);
          return { side: rc.side, weight: Math.min(wIn, wOut), height: rc.height || 1.0 };
        }
      }
      return { side: 0, weight: 0, height: 1.0 };
    }

    function getBridgeAt(u, pad) {
      var p = pad || 0;
      for (var i = 0; i < bridges.length; i++) {
        if (u >= bridges[i].uStart - p && u <= bridges[i].uEnd + p) return bridges[i];
      }
      return null;
    }
    function isInBridge(u, pad) { return !!getBridgeAt(u, pad); }
    var roundabouts = Array.isArray(stageDef.roundabouts) ? stageDef.roundabouts : [];
    function getRoundaboutAt(u, pad) {
      var p = pad || 0;
      for (var i = 0; i < roundabouts.length; i++) {
        if (u >= roundabouts[i].uStart - p && u <= roundabouts[i].uEnd + p) return roundabouts[i];
      }
      return null;
    }
    function isInRoundabout(u, pad) { return !!getRoundaboutAt(u, pad); }
    function getRoundaboutNearXZ(x, z, extraR) {
      for (var i = 0; i < roundabouts.length; i++) {
        var rb = roundabouts[i];
        var lim = (rb.radius || 22) + (rb.ringHW || 5.4) + (extraR || 0);
        var dx = x - rb.cx, dz = z - rb.cz;
        if (dx * dx + dz * dz <= lim * lim) return rb;
      }
      return null;
    }

    // Convertir longitud en metros de cada vado en rango uStart..uEnd
    var fords = [];
    for (var fi0 = 0; fi0 < rawFords.length; fi0++) {
      var rf = rawFords[fi0];
      var halfDu = ((rf.len || 22) * 0.5) / Math.max(100, totalLength);
      if (!isInTunnel(rf.u, 0.03) && !isInBridge(rf.u, 0.03)) {
        fords.push({ u: rf.u, uStart: rf.u - halfDu, uEnd: rf.u + halfDu, name: rf.name || "VADO DE AGUA" });
      }
    }
    function getFordDepthAt(u) {
      for (var i = 0; i < fords.length; i++) {
        var fd = fords[i];
        if (u >= fd.uStart && u <= fd.uEnd) {
          var f = (u - fd.uStart) / (fd.uEnd - fd.uStart + 1e-6);
          return Math.sin(f * Math.PI); // 0 en bordes -> 1 en el centro del arroyo
        }
      }
      return 0;
    }
    function isInFord(u, pad) {
      var p = pad || 0;
      for (var i = 0; i < fords.length; i++) {
        if (u >= fords[i].uStart - p && u <= fords[i].uEnd + p) return true;
      }
      return false;
    }

    var icePatches = [];
    for (var ic0 = 0; ic0 < rawIce.length; ic0++) {
      var ri = rawIce[ic0];
      var halfDuI = ((ri.len || 55) * 0.5) / Math.max(100, totalLength);
      if (!isInTunnel(ri.u, 0.02)) {
        icePatches.push({ u: ri.u, uStart: ri.u - halfDuI, uEnd: ri.u + halfDuI });
      }
    }
    function getIceIntensityAt(u) {
      var best = 0.0;
      for (var i = 0; i < icePatches.length; i++) {
        var ip = icePatches[i];
        if (u >= ip.uStart && u <= ip.uEnd) {
          var span = Math.max(0.002, ip.uEnd - ip.uStart);
          var edge = span * 0.24;
          var wIn  = smoothstep(ip.uStart, ip.uStart + edge, u);
          var wOut = 1.0 - smoothstep(ip.uEnd - edge, ip.uEnd, u);
          var val = Math.min(wIn, wOut);
          if (val > best) best = val;
        }
      }
      return best;
    }
    function isInIcePatch(u) {
      return getIceIntensityAt(u) > 0.08;
    }

    var stagePuddles = [];
    var stageBumps = [];
    var _bumpZero = { dy: 0, rough: 0, kind: null };
    var _bumpOut = { dy: 0, rough: 0, kind: null };
    var _bumpOutB = { dy: 0, rough: 0, kind: null };
    var _puddleOut = { depth: 0, norm: 0, type: "water" };
    function evalRoadBumpOffset(u, distAlong, signedLat, halfW, outObj) {
      if (!stageBumps.length) {
        if (outObj) { outObj.dy = 0; outObj.rough = 0; outObj.kind = null; return outObj; }
        return _bumpZero;
      }
      var dySum = 0;
      var maxRough = 0;
      var hitKind = null;
      var normLat = signedLat / Math.max(1.0, halfW || 5.5);
      for (var i = 0; i < stageBumps.length; i++) {
        var bz = stageBumps[i];
        if (u < bz.uStart || u > bz.uEnd) continue;
        var f = (u - bz.uStart) / Math.max(1e-5, bz.uEnd - bz.uStart);
        var env = Math.sin(f * Math.PI);
        var env2 = env * env;
        if (bz.kind === "baden") {
          // Badén transversal profundo con labio de salida: comprime suspensión y patea si entrás pasado!
          var dipC = Math.exp(-Math.pow((f - 0.44) / 0.17, 2));
          var kickC = Math.exp(-Math.pow((f - 0.72) / 0.14, 2));
          dySum += (-bz.amp * dipC + bz.amp * 0.42 * kickC) * env;
          var rB = Math.max(dipC, kickC * 0.8) * env;
          if (rB > maxRough) { maxRough = rB; hitKind = "baden"; }
        } else if (bz.kind === "potholes") {
          // Baches asimétricos izquierda/derecha + pozos diagonales que sacuden el volante y la suspensión!
          var wL = Math.sin(distAlong * bz.freq + bz.phase + normLat * 2.4);
          var wR = Math.cos(distAlong * (bz.freq * 1.47) + bz.phase * 1.3 - normLat * 2.9);
          var hole = Math.min(0.0, wL * 0.65 + wR * 0.55); // pozos hundidos reales
          var ridge = Math.max(0.0, wL * 0.35 - wR * 0.30);
          dySum += (hole * 1.35 + ridge * 0.55) * bz.amp * env;
          if (env2 > maxRough) { maxRough = env2 * 0.92; hitKind = "potholes"; }
        } else {
          // Serrucho / washboard de rally rápido (ondulaciones transversales repetitivas)
          var wash = Math.sin(distAlong * bz.freq + bz.phase) * 0.72 + Math.sin(distAlong * bz.freq * 0.52 + normLat * 1.6) * 0.28;
          dySum += wash * bz.amp * env;
          if (env2 * 0.78 > maxRough) { maxRough = env2 * 0.78; hitKind = "washboard"; }
        }
      }
      var bOut = outObj || _bumpOut;
      bOut.dy = dySum; bOut.rough = maxRough; bOut.kind = hitKind;
      return bOut;
    }

    var activeWeatherMode = "day";
    function getPuddleAt(x, z, uApprox) {
      if (activeWeatherMode !== "rain" || !stagePuddles.length) return null;
      var hasBest = false;
      for (var i = 0; i < stagePuddles.length; i++) {
        var pd = stagePuddles[i];
        if (Math.abs(uApprox - pd.u) > 0.016) continue;
        var dx = x - pd.x;
        var dz = z - pd.z;
        var lx = dx * pd.cosY - dz * pd.sinY;
        var lz = dx * pd.sinY + dz * pd.cosY;
        var nx = lx / pd.rx;
        var nz = lz / pd.rz;
        var r2 = nx * nx + nz * nz;
        if (r2 < 1.0) {
          var falloff = 1.0 - r2;
          var dNow = pd.depth * Math.sqrt(falloff);
          if (!hasBest || dNow > _puddleOut.depth) {
            _puddleOut.depth = dNow;
            _puddleOut.norm = falloff;
            _puddleOut.type = pd.isMud ? "mud" : "water";
            hasBest = true;
          }
        }
      }
      return hasBest ? _puddleOut : null;
    }
    function getForestDensity(u) {
      for (var i = 0; i < forestZones.length; i++) {
        if (u >= forestZones[i].uStart && u <= forestZones[i].uEnd) return forestZones[i].density || 1.6;
      }
      return 1.0;
    }

    // Helpers de túneles y valles por parámetro u
    function getTunnelAt(u, pad) {
      var p = pad || 0;
      for (var i = 0; i < tunnels.length; i++) {
        if (u >= tunnels[i].uStart - p && u <= tunnels[i].uEnd + p) return tunnels[i];
      }
      return null;
    }

    function isInTunnel(u, pad) {
      return !!getTunnelAt(u, pad);
    }

    function isNearPortal(u, margin) {
      var m = margin || 0.011;
      for (var i = 0; i < tunnels.length; i++) {
        if (Math.abs(u - tunnels[i].uStart) < m || Math.abs(u - tunnels[i].uEnd) < m) return true;
      }
      return false;
    }

    // Retorna { side: -1|0|1, weight: 0..1 } para el valle panorámico
    function getValleyInfo(u) {
      for (var i = 0; i < valleys.length; i++) {
        var v = valleys[i];
        if (u >= v.uStart && u <= v.uEnd) {
          var ramp = 0.055;
          var wIn  = smoothstep(v.uStart, v.uStart + ramp, u);
          var wOut = 1.0 - smoothstep(v.uEnd - ramp, v.uEnd, u);
          return { side: v.side, weight: Math.min(wIn, wOut), depth: v.depth || 1.0 };
        }
      }
      return { side: 0, weight: 0, depth: 1.0 };
    }

    function getValleySide(u) {
      var vi = getValleyInfo(u);
      return vi.weight > 0.25 ? vi.side : 0;
    }

    // 1. Muestreo fino del spline con distancia acumulada real en metros (`pts[i].dist`)
    var pts = [];
    var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    var accDist = 0;
    for (var i = 0; i <= SAMPLES; i++) {
      var u = i / SAMPLES;
      var p = curve.getPointAt(u);
      if (!isFinite(p.x) || !isFinite(p.y) || !isFinite(p.z)) {
        p = pts.length > 0 ? pts[pts.length - 1].pos.clone() : new THREE.Vector3(0, 0, i * 4);
      }
      if (i > 0) {
        var prevP = pts[i - 1].pos;
        accDist += Math.hypot(p.x - prevP.x, p.y - prevP.y, p.z - prevP.z);
      }
      var t = curve.getTangentAt(u);
      var tLen = t.length();
      if (!isFinite(tLen) || tLen < 1e-5) {
        t = pts.length > 0 ? pts[pts.length - 1].tan.clone() : new THREE.Vector3(0, 0, 1);
      } else {
        t.multiplyScalar(1 / tLen);
      }
      var rxz = Math.hypot(t.x, t.z);
      var r = (isFinite(rxz) && rxz > 1e-4)
        ? new THREE.Vector3(-t.z / rxz, 0, t.x / rxz)
        : (pts.length > 0 ? pts[pts.length - 1].right.clone() : new THREE.Vector3(1, 0, 0));
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z; if (p.z > maxZ) maxZ = p.z;
      var prof = sampleRoadProfile(u);
      var brBlend = 0.0;
      var brTaperDu = 22.0 / Math.max(200, totalLength);
      for (var biW = 0; biW < bridges.length; biW++) {
        var bW = bridges[biW];
        if (u >= bW.uStart - brTaperDu && u <= bW.uEnd + brTaperDu) {
          var bIn  = smoothstep(bW.uStart - brTaperDu, bW.uStart, u);
          var bOut = 1.0 - smoothstep(bW.uEnd, bW.uEnd + brTaperDu, u);
          brBlend = Math.max(brBlend, Math.min(bIn, bOut));
        }
      }
      var rawNodeHW = isInTunnel(u, 0.002) ? Math.min(prof.halfWidth, roadHW) : prof.halfWidth;
      var nodeHW = rawNodeHW * (1.0 - brBlend) + bridgeHW * brBlend;
      var nodeCamber = (isInBridge(u, 0.004) || isInTunnel(u, 0.004)) ? 0 : prof.camber;
      var nodeCrown = (isInBridge(u, 0.003) || isInTunnel(u, 0.003))
        ? 0.015
        : (country.surface === "gravel" ? 0.072 : (country.surface === "snow" ? 0.052 : 0.032));
      pts.push({
        u: u, dist: accDist, pos: p, tan: t, right: r,
        halfWidth: nodeHW,
        camber: nodeCamber,
        crown: nodeCrown,
        rutDepth: (isInBridge(u, 0.003) || isInTunnel(u, 0.003)) ? 0 : prof.rutDepth,
        gripVar: prof.gripVar,
        surface: country.surface ?? "gravel",
        curvature: 0
      });
    }
    totalLength = Math.max(50, accDist);

    // Separación estricta de la longitud competitiva (Salida -> Meta FINISH) o vuelta completa en circuito cerrado!
    var startIdx, finishIdx, split1Idx, split2Idx, startDist, finishDist, competitiveLength;
    if (isCircuitStage) {
      startIdx = 0;
      finishIdx = 0;
      var s1u = (typeof stageDef.split1U === "number" && stageDef.split1U > 0.05 && stageDef.split1U < 0.9) ? stageDef.split1U : 0.33;
      var s2u = (typeof stageDef.split2U === "number" && stageDef.split2U > s1u + 0.05 && stageDef.split2U < 0.95) ? stageDef.split2U : 0.66;
      split1Idx = Math.round(SAMPLES * s1u);
      split2Idx = Math.round(SAMPLES * s2u);
      startDist = 0;
      finishDist = totalLength;
      competitiveLength = totalLength;
      var nWrap = pts.length - 1;
      for (var iW = 0; iW < pts.length; iW++) {
        var prW = pts[((iW - 3) % nWrap + nWrap) % nWrap];
        var nxW = pts[(iW + 3) % nWrap];
        pts[iW].curvature = prW.tan.x * nxW.tan.z - prW.tan.z * nxW.tan.x;
      }
    } else {
      startIdx  = Math.max(2, Math.min(pts.length - 30, Math.round(stageStartU * SAMPLES)));
      finishIdx = Math.max(startIdx + 24, Math.min(pts.length - 10, Math.round(stageFinishU * SAMPLES)));
      split1Idx = Math.round(startIdx + (finishIdx - startIdx) * 0.33);
      split2Idx = Math.round(startIdx + (finishIdx - startIdx) * 0.66);
      startDist = pts[startIdx].dist;
      finishDist = pts[finishIdx].dist;
      competitiveLength = Math.max(100, finishDist - startDist);
      for (var i = 0; i < pts.length; i++) {
        var pr = pts[Math.max(0, i - 3)];
        var nx = pts[Math.min(pts.length - 1, i + 3)];
        pts[i].curvature = pr.tan.x * nx.tan.z - pr.tan.z * nx.tan.x;
      }
    }

    // Generar 12-22 zonas reales de BACHES, SERRUCHOS y BADENES físicos por tramo (estilo CMR 2005!)
    (function generateStageBumps() {
      if (!pts || pts.length < 20 || isCircuitStage) return;
      var bRand = mulberry32((stageDef.seed || 77) * 131 + 709);
      var densityByCountry = { greece: 24, argentina: 22, finland: 20, uk: 20, australia: 20, usa: 18, sweden: 16, monaco: 14, japan: 12, germany: 11, spain: 10 };
      var baseBumps = isUrbanStage ? 4 : (densityByCountry[country.id] || 16);
    var targetB = Math.round(baseBumps * Math.max(1.0, Math.min(2.8, totalLength / 4500.0)));
      var uMinB = Math.max(0.045, (pts[startIdx] ? pts[startIdx].u : 0.04) + 0.025);
      var uMaxB = Math.min(0.935, (pts[finishIdx] ? pts[finishIdx].u : 0.92) - 0.025);
      var stepUB = Math.max(0.025, (uMaxB - uMinB) / targetB);
      var ampScale = isUrbanStage ? 0.24 : ((country.id === "argentina") ? 1.25 : (country.id === "finland" ? 1.15 : (country.id === "spain" ? 0.68 : 0.95)));

      for (var bi = 0; bi < targetB; bi++) {
        var uCenter = uMinB + (bi + 0.5) * stepUB + (bRand() - 0.5) * stepUB * 0.45;
        if (uCenter < uMinB || uCenter > uMaxB) continue;
        if (isInTunnel(uCenter, 0.018) || isInBridge(uCenter, 0.016) || isInRoundabout(uCenter, 0.016)) continue;
        if (getFordDepthAt(uCenter) > 0.01) continue;

        var roll = bRand();
        var kind = (roll < 0.30) ? "baden" : (roll < 0.68 ? "potholes" : "washboard");
        var lenM = (kind === "baden") ? (18 + bRand() * 10) : (32 + bRand() * 34);
        var halfDu = (lenM * 0.5) / Math.max(200, totalLength);
        var uS = uCenter - halfDu, uE = uCenter + halfDu;
        if (isInTunnel(uS, 0.012) || isInTunnel(uE, 0.012) || isInBridge(uS, 0.012) || isInBridge(uE, 0.012)) continue;

        var amp = (kind === "baden")
          ? (0.34 + bRand() * 0.24) * ampScale
          : ((kind === "potholes" ? (0.13 + bRand() * 0.09) : (0.09 + bRand() * 0.06)) * ampScale);
        var freq = (kind === "potholes") ? (0.85 + bRand() * 0.55) : (1.15 + bRand() * 0.65);

        stageBumps.push({
          uStart: uS, uEnd: uE,
          kind: kind, amp: amp, freq: freq,
          phase: bRand() * 6.283
        });
      }
    })();

    var paceNotes = generatePaceNotes(pts, totalLength, stageBumps, roundabouts);

    // Generar ~22-38 charcos orgánicos de BARRO y AGUA una vez construido `pts` (activos en Lluvia!)
    (function generateStagePuddles() {
      if (!pts || pts.length < 10) return;
      var pRand = mulberry32((stageDef.seed || 77) * 97 + 431);
      var targetCount = Math.max(22, Math.min(38, Math.round(totalLength / 155)));
      var uMinP = Math.max(0.03, (pts[startIdx] ? pts[startIdx].u : 0.03) + 0.015);
      var uMaxP = Math.min(0.95, (pts[finishIdx] ? pts[finishIdx].u : 0.94) - 0.020);
      var spanU = Math.max(0.20, uMaxP - uMinP);
      var stepU = spanU / targetCount;
      for (var pi = 0; pi < targetCount; pi++) {
        var uBase = uMinP + (pi + 0.5) * stepU + (pRand() - 0.5) * stepU * 0.55;
        if (uBase < uMinP || uBase > uMaxP) continue;
        if (isInTunnel(uBase, 0.015) || isInBridge(uBase, 0.013) || isInRoundabout(uBase, 0.014)) continue;
        if (getFordDepthAt(uBase) > 0.01) continue;

        var idxP = Math.max(3, Math.min(pts.length - 4, Math.floor(uBase * (pts.length - 1))));
        var ndP = pts[idxP];
        if (!ndP || !ndP.pos || !ndP.right || !ndP.tan) continue;
        var locHWp = ndP.halfWidth || roadHW;

        var isMud = false;
        if (country.surface === "gravel") isMud = (pRand() < 0.68);
        else if (country.surface === "tarmac") isMud = (pRand() < 0.24);
        else isMud = (pRand() < 0.45);

        var latChoices = (country.surface === "tarmac" && isMud)
          ? [-0.58, 0.58]
          : [-0.42, 0.0, 0.42, -0.25, 0.25];
        var latFrac = latChoices[Math.floor(pRand() * latChoices.length)];
        var latOff = latFrac * locHWp;
        var rx = Math.min(locHWp * 0.56, 1.65 + pRand() * 1.45);
        var rz = 3.2 + pRand() * 4.2;

        var px = ndP.pos.x + ndP.right.x * latOff;
        var pz = ndP.pos.z + ndP.right.z * latOff;
        var yaw = Math.atan2(ndP.tan.x, ndP.tan.z);
        stagePuddles.push({
          idx: idxP, u: ndP.u,
          x: px, z: pz, latOff: latOff,
          rx: rx, rz: rz,
          cosY: Math.cos(-yaw), sinY: Math.sin(-yaw),
          depth: (isMud ? 0.14 : 0.11) + pRand() * 0.14,
          isMud: isMud
        });
      }
    })();

    // 2. Spatial Hash 2D Global (doble nivel: fino 34m + lejano 125m -> 10x más rápido al poblar 25–120m!)
    var CELL = 34;
    var CELL_FAR = 125;
    var hash = new Map();
    var farHash = new Map();
    for (var i = 0; i < pts.length; i++) {
      var gx = Math.floor(pts[i].pos.x / CELL);
      var gz = Math.floor(pts[i].pos.z / CELL);
      for (var ox = -1; ox <= 1; ox++) {
        for (var oz = -1; oz <= 1; oz++) {
          var key = numHashKey(gx + ox, gz + oz);
          var hArr = hash.get(key);
          if (!hArr) { hArr = []; hash.set(key, hArr); }
          hArr.push(i);
        }
      }
      if (i % 3 === 0 || i === pts.length - 1) {
        var fx = Math.floor(pts[i].pos.x / CELL_FAR);
        var fz = Math.floor(pts[i].pos.z / CELL_FAR);
        for (var fox = -1; fox <= 1; fox++) {
          for (var foz = -1; foz <= 1; foz++) {
            var fkey = numHashKey(fx + fox, fz + foz);
            var fhArr = farHash.get(fkey);
            if (!fhArr) { fhArr = []; farHash.set(fkey, fhArr); }
            fhArr.push(i);
          }
        }
      }
    }

    // Búsqueda global exacta en XZ contra todos los segmentos cercanos de TODA la spline
    // v5.27 — Búsqueda espacial 100% libre de closures y asignaciones por segmento (0 pausas GC en Web y Móvil!)
    var _nearElevTmp = { idx: 0, u: 0, distAlong: 0, cx: 0, cy: 0, cz: 0, dx: 0, dz: 0, dist: 0, dist2: 0, node: pts[0] };
    var _nearQtTmp   = { idx: 0, u: 0, distAlong: 0, cx: 0, cy: 0, cz: 0, dx: 0, dz: 0, dist: 0, dist2: 0, node: pts[0] };

    function findNearestGlobal(x, z, outObj) {
      var res = outObj || { idx: 0, u: 0, distAlong: 0, cx: 0, cy: 0, cz: 0, dx: 0, dz: 0, dist: 0, dist2: 0, node: pts[0] };
      if (!isFinite(x) || !isFinite(z)) {
        var p0 = pts[0];
        res.idx = 0; res.u = 0; res.distAlong = 0;
        res.cx = p0.pos.x; res.cy = p0.pos.y; res.cz = p0.pos.z;
        res.dx = 0; res.dz = 0; res.dist = 0; res.dist2 = 0; res.node = p0;
        return res;
      }

      var bIdx = -1, bDist2 = Infinity, bF = 0, bCx = 0, bCy = 0, bCz = 0, bDx = 0, bDz = 0, bDAlong = 0, bNode = pts[0];
      var a, bN, sx, sz, len2, f, cx, cz, dxf, dzf, dist2;

      var bucket = hash.get(numHashKey(Math.floor(x / CELL), Math.floor(z / CELL)));
      if (bucket && bucket.length > 0) {
        for (var b = 0; b < bucket.length; b++) {
          var idx = bucket[b];
          if (idx < pts.length - 1) {
            a = pts[idx]; bN = pts[idx + 1];
            sx = bN.pos.x - a.pos.x; sz = bN.pos.z - a.pos.z;
            len2 = sx * sx + sz * sz + 1e-6;
            f = ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2;
            if (f < 0) f = 0; else if (f > 1) f = 1;
            cx = a.pos.x + sx * f; cz = a.pos.z + sz * f;
            dxf = x - cx; dzf = z - cz; dist2 = dxf * dxf + dzf * dzf;
            if (dist2 < bDist2) {
              bDist2 = dist2; bIdx = idx; bF = f; bCx = cx; bCz = cz; bDx = dxf; bDz = dzf;
              bCy = a.pos.y + (bN.pos.y - a.pos.y) * f;
              bDAlong = a.dist + (bN.dist - a.dist) * f;
              bNode = f < 0.5 ? a : bN;
            }
          }
          if (idx > 0 && (b === 0 || idx === pts.length - 1)) {
            a = pts[idx - 1]; bN = pts[idx];
            sx = bN.pos.x - a.pos.x; sz = bN.pos.z - a.pos.z;
            len2 = sx * sx + sz * sz + 1e-6;
            f = ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2;
            if (f < 0) f = 0; else if (f > 1) f = 1;
            cx = a.pos.x + sx * f; cz = a.pos.z + sz * f;
            dxf = x - cx; dzf = z - cz; dist2 = dxf * dxf + dzf * dzf;
            if (dist2 < bDist2) {
              bDist2 = dist2; bIdx = idx - 1; bF = f; bCx = cx; bCz = cz; bDx = dxf; bDz = dzf;
              bCy = a.pos.y + (bN.pos.y - a.pos.y) * f;
              bDAlong = a.dist + (bN.dist - a.dist) * f;
              bNode = f < 0.5 ? a : bN;
            }
          }
        }
      } else {
        var fBucket = farHash.get(numHashKey(Math.floor(x / CELL_FAR), Math.floor(z / CELL_FAR)));
        if (fBucket && fBucket.length > 0) {
          for (var fb = 0; fb < fBucket.length; fb++) {
            var fi = fBucket[fb];
            var iA = (fi < pts.length - 1) ? fi : Math.max(0, fi - 3);
            var iB = (fi < pts.length - 1) ? Math.min(pts.length - 1, fi + 3) : fi;
            a = pts[iA]; bN = pts[iB];
            sx = bN.pos.x - a.pos.x; sz = bN.pos.z - a.pos.z;
            len2 = sx * sx + sz * sz + 1e-6;
            f = ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2;
            if (f < 0) f = 0; else if (f > 1) f = 1;
            cx = a.pos.x + sx * f; cz = a.pos.z + sz * f;
            dxf = x - cx; dzf = z - cz; dist2 = dxf * dxf + dzf * dzf;
            if (dist2 < bDist2) {
              bDist2 = dist2; bIdx = iA; bF = f; bCx = cx; bCz = cz; bDx = dxf; bDz = dzf;
              bCy = a.pos.y + (bN.pos.y - a.pos.y) * f;
              bDAlong = a.dist + (bN.dist - a.dist) * f;
              bNode = f < 0.5 ? a : bN;
            }
          }
          if (bIdx >= 0) {
            var b0 = Math.max(0, bIdx - 3), b1 = Math.min(pts.length - 2, bIdx + 4);
            for (var r = b0; r <= b1; r++) {
              a = pts[r]; bN = pts[r + 1];
              sx = bN.pos.x - a.pos.x; sz = bN.pos.z - a.pos.z;
              len2 = sx * sx + sz * sz + 1e-6;
              f = ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2;
              if (f < 0) f = 0; else if (f > 1) f = 1;
              cx = a.pos.x + sx * f; cz = a.pos.z + sz * f;
              dxf = x - cx; dzf = z - cz; dist2 = dxf * dxf + dzf * dzf;
              if (dist2 < bDist2) {
                bDist2 = dist2; bIdx = r; bF = f; bCx = cx; bCz = cz; bDx = dxf; bDz = dzf;
                bCy = a.pos.y + (bN.pos.y - a.pos.y) * f;
                bDAlong = a.dist + (bN.dist - a.dist) * f;
                bNode = f < 0.5 ? a : bN;
              }
            }
          }
        }
      }

      if (bIdx < 0) {
        for (var k = 0; k < pts.length - 1; k += 3) {
          var kB = Math.min(pts.length - 1, k + 3);
          a = pts[k]; bN = pts[kB];
          sx = bN.pos.x - a.pos.x; sz = bN.pos.z - a.pos.z;
          len2 = sx * sx + sz * sz + 1e-6;
          f = ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2;
          if (f < 0) f = 0; else if (f > 1) f = 1;
          cx = a.pos.x + sx * f; cz = a.pos.z + sz * f;
          dxf = x - cx; dzf = z - cz; dist2 = dxf * dxf + dzf * dzf;
          if (dist2 < bDist2) {
            bDist2 = dist2; bIdx = k; bF = f; bCx = cx; bCz = cz; bDx = dxf; bDz = dzf;
            bCy = a.pos.y + (bN.pos.y - a.pos.y) * f;
            bDAlong = a.dist + (bN.dist - a.dist) * f;
            bNode = f < 0.5 ? a : bN;
          }
        }
        if (bIdx >= 0) {
          var r0 = Math.max(0, bIdx - 3), r1 = Math.min(pts.length - 2, bIdx + 4);
          for (var rk = r0; rk <= r1; rk++) {
            a = pts[rk]; bN = pts[rk + 1];
            sx = bN.pos.x - a.pos.x; sz = bN.pos.z - a.pos.z;
            len2 = sx * sx + sz * sz + 1e-6;
            f = ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2;
            if (f < 0) f = 0; else if (f > 1) f = 1;
            cx = a.pos.x + sx * f; cz = a.pos.z + sz * f;
            dxf = x - cx; dzf = z - cz; dist2 = dxf * dxf + dzf * dzf;
            if (dist2 < bDist2) {
              bDist2 = dist2; bIdx = rk; bF = f; bCx = cx; bCz = cz; bDx = dxf; bDz = dzf;
              bCy = a.pos.y + (bN.pos.y - a.pos.y) * f;
              bDAlong = a.dist + (bN.dist - a.dist) * f;
              bNode = f < 0.5 ? a : bN;
            }
          }
        }
      }

      if (bIdx < 0) {
        var pf = pts[0];
        res.idx = 0; res.u = 0; res.distAlong = 0;
        res.cx = pf.pos.x; res.cy = pf.pos.y; res.cz = pf.pos.z;
        res.dx = 0; res.dz = 0; res.dist = 0; res.dist2 = 0; res.node = pf;
        return res;
      }
      res.idx = bIdx;
      res.u = Math.min(1, (bIdx + bF) / SAMPLES);
      res.distAlong = bDAlong;
      res.cx = bCx; res.cy = bCy; res.cz = bCz;
      res.dx = bDx; res.dz = bDz;
      res.dist = Math.sqrt(bDist2);
      res.dist2 = bDist2;
      res.node = bNode;
      return res;
    }

    function isClearOfRoad(x, z, minDist) {
      var n = findNearestGlobal(x, z);
      var extraHW = Math.max(0, (n.node.halfWidth || roadHW) - roadHW);
      return n.dist >= (minDist + extraHW);
    }

    // Exclusión estricta de pista: respeta el ancho variable (incluyendo ápices ensanchados de horquillas!)
    function isTooCloseToTrack(x, z, extraRadius) {
      var n = findNearestGlobal(x, z);
      var locHW = n.node.halfWidth || roadHW;
      var minSafe = locHW + 3.0 + (extraRadius || 0);
      return n.dist < minSafe;
    }

    // Terreno encajonado de alta resolución (168m x 168m, 28x28 segs = 6.0m/celda):
    // Permite que los taludes, paredes de roca y quebradas arranquen INMEDIATAMENTE en `roadHW + 2.5m`!
    var isMobStage = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var TILE_SIZE = 180;
    var TILE_SEGS = isMobStage ? 24 : 36;
    var shoulderW = 2.50;
    var CORRIDOR_FLAT = roadHW + 2.50;

    // Precalcular cauces de RÍOS SINUOSOS NATURALES para TODOS los puentes del tramo!
    // Cada río cruza perpendicularmente bajo el centro del puente y serpentea +/- 235m por el valle.
    var bridgeRivers = [];
    for (var bri = 0; bri < bridges.length; bri++) {
      var brDef = bridges[bri];
      var iS = Math.max(2, Math.floor(brDef.uStart * SAMPLES));
      var iE = Math.min(SAMPLES - 2, Math.ceil(brDef.uEnd * SAMPLES));
      var iMid = Math.floor((iS + iE) * 0.5);
      var midN = pts[iMid];
      var minBrY = Infinity;
      for (var bk = iS; bk <= iE; bk++) {
        if (pts[bk].pos.y < minBrY) minBrY = pts[bk].pos.y;
      }
      bridgeRivers.push({
        idx: bri,
        uStart: brDef.uStart,
        uEnd: brDef.uEnd,
        cx: midN.pos.x,
        cy: minBrY,
        cz: midN.pos.z,
        flowX: midN.right.x,
        flowZ: midN.right.z,
        crossX: midN.tan.x,
        crossZ: midN.tan.z,
        seed: (stageDef.seed || 77) * 0.17 + bri * 2.13,
        halfLen: 95.0,
        waterY: minBrY - 8.4
      });
    }

    function evalRiverMeander(rv, s) {
      var env = 1.0 - Math.exp(-(s * s) / 1400.0);
      return (Math.sin(s * 0.030 + rv.seed) * 16.0 + Math.sin(s * 0.068 - rv.seed * 1.4) * 6.5) * env;
    }

    function evalRiverHalfWidth(rv, s) {
      return 7.2 + Math.sin(s * 0.048 + rv.seed) * 1.8;
    }

    // Precalcular nivel de agua de lagos/mar en valles (estrictamente horizontal!) para validar terreno seco
    var minTrackYAll = Infinity;
    for (var py0 = 0; py0 < pts.length; py0++) {
      if (pts[py0].pos.y < minTrackYAll) minTrackYAll = pts[py0].pos.y;
    }
    var safeValleyDrop = Math.max(4.5, stageDef.waterLevelOffset ?? (country.id === "finland" ? 5.6 : 6.8));
    var globalValleyWaterY = minTrackYAll - safeValleyDrop;
    var baseIdNow = stageDef.baseStageId || stageDef.id;
    var allowValleyLakes = (country.id === "finland" || country.id === "sweden" || country.id === "germany" || (country.id === "spain" && (baseIdNow === "es_ss2" || baseIdNow === "es_ss7")));
    var valleyWaterPlanes = [];
    for (var vwi = 0; allowValleyLakes && vwi < valleys.length; vwi++) {
      var vw = valleys[vwi];
      var viS = Math.max(2, Math.floor(vw.uStart * (pts.length - 1)));
      var viE = Math.min(pts.length - 3, Math.ceil(vw.uEnd * (pts.length - 1)));
      var locMinY = Infinity;
      for (var vk = viS; vk <= viE; vk++) {
        if (pts[vk].pos.y < locMinY) locMinY = pts[vk].pos.y;
      }
      valleyWaterPlanes.push({
        uStart: vw.uStart,
        uEnd: vw.uEnd,
        side: vw.side,
        waterY: Math.min(globalValleyWaterY, locMinY - safeValleyDrop)
      });
    }

    // Precalcular ARROYOS DE VADOS con superficie ESTRICTAMENTE HORIZONTAL (`waterY = fn.pos.y + 0.095`)!
    // Jamás sube por la montaña: el cauce queda tallado en la depresión baja y las laderas secas lo contienen.
    var fordStreams = [];
    for (var fsi = 0; fsi < fords.length; fsi++) {
      var fDef = fords[fsi];
      var iF = Math.max(4, Math.min(pts.length - 5, Math.floor(fDef.u * SAMPLES)));
      var fn = pts[iF];
      var fLenM = Math.max(14, (fDef.uEnd - fDef.uStart) * totalLength);
      fordStreams.push({
        idx: fsi,
        u: fDef.u,
        uStart: fDef.uStart,
        uEnd: fDef.uEnd,
        cx: fn.pos.x,
        cy: fn.pos.y,
        cz: fn.pos.z,
        waterY: fn.pos.y + 0.095, // NIVEL Y ESTRICTAMENTE PLANO Y CONSTANTE!
        flowX: fn.right.x,
        flowZ: fn.right.z,
        crossX: fn.tan.x,
        crossZ: fn.tan.z,
        halfWBase: Math.min(8.0, fLenM * 0.38),
        halfLen: 16.0,
        seed: (stageDef.seed || 77) * 0.29 + fsi * 3.17
      });
    }

    function evalFordMeander(fs, s) {
      var env = 1.0 - Math.exp(-(s * s) / 180.0);
      return (Math.sin(s * 0.08 + fs.seed) * 3.2 + Math.sin(s * 0.15 - fs.seed) * 1.2) * env;
    }

    function evalFordHalfWidth(fs, s) {
      return fs.halfWBase + Math.sin(s * 0.048 + fs.seed) * 2.2;
    }

    function isInFordStream(x, z, pad) {
      var p = pad || 0;
      for (var i = 0; i < fordStreams.length; i++) {
        var fs = fordStreams[i];
        var dx = x - fs.cx, dz = z - fs.cz;
        var s = dx * fs.flowX + dz * fs.flowZ;
        if (Math.abs(s) > fs.halfLen + p) continue;
        var c = dx * fs.crossX + dz * fs.crossZ;
        if (Math.abs(c - evalFordMeander(fs, s)) < evalFordHalfWidth(fs, s) + p) return true;
      }
      return false;
    }

    function isInBridgeRiver(x, z, pad) {
      var p = pad || 0;
      for (var i = 0; i < bridgeRivers.length; i++) {
        var rv = bridgeRivers[i];
        var dx = x - rv.cx, dz = z - rv.cz;
        var s = dx * rv.flowX + dz * rv.flowZ;
        if (Math.abs(s) > rv.halfLen + p) continue;
        var c = dx * rv.crossX + dz * rv.crossZ;
        var distFromAxis = Math.abs(c - evalRiverMeander(rv, s));
        if (distFromAxis < evalRiverHalfWidth(rv, s) + p) return true;
      }
      return isInFordStream(x, z, p);
    }

    // Escalón suave diferenciable para estratos/bancales geológicos sin artefactos de sierra
    function smoothTerrace(v, steps, sharpness) {
      var sv = v * steps;
      var fl = Math.floor(sv);
      var fr = sv - fl;
      var k = sharpness || 0.45;
      var shaped = fr * (1.0 - k) + smoothstep(0.18, 0.82, fr) * k;
      return (fl + shaped) / steps;
    }

    // Relieve GEOMORFOLÓGICO REALISTA diferenciado por país (fBm + Ridged + Erosión + Bancales + Cortes de Roca):
    function computeOffroadOffset(x, z, n) {
      var signedLat = n.dx * n.node.right.x + n.dz * n.node.right.z;
      var locHW = n.node.halfWidth || roadHW;
      var smoothSide = smoothstep(-(locHW + 2.5), locHW + 2.5, signedLat) * 2.0 - 1.0;
      var seedG = (stageDef.seed || 77) * 0.73;

      var s = warpedTerrainSample(x, z, seedG);
      // Cárcavas / quebradas transversales de erosión hídrica (rompen cualquier ladera uniforme!)
      var gullyNoise = ridged2D(x * 0.015 + s.macro * 0.6, z * 0.015 - s.macro * 0.6, seedG + 63.1, 3);
      var gullyCut   = Math.pow(Math.max(0, 1.0 - gullyNoise), 2.1); // 0 en crestas -> 1 en grietas/quebradas

      var vInfo = getValleyInfo(n.u);
      var rcInfo = getRockCutInfo(n.u);
      var distOut = Math.max(0, n.dist - (locHW + shoulderW));
      var nearDet = s.detail * (1.25 + smoothstep(0, 26, distOut) * 1.65);
      var microCrag = fbm2D(x * 0.055, z * 0.055, seedG + 88.4, 2) * (0.65 + smoothstep(0, 16, distOut) * 0.85);
      var off = 0;

      if (isCircuitStage) {
        // v5.46 — Explanada de autódromo: plana en escapatorias y boxes (0..42m), colinas suaves lejos!
        var circHillF = smoothstep(42.0, 128.0, distOut);
        var circHill  = (1.6 + Math.max(0, s.macro) * 11.0 + s.ridge * 5.0) * circHillF;
        return circHill + s.detail * (0.08 + circHillF * 0.9);
      }
      if (isUrbanStage) {
        // v5.16 — Explanada urbana plana para veredas, plazas y edificios (0..38m), con colinas suaves lejos (>44m)!
        var urbanHillF = smoothstep(38.0, 115.0, distOut);
        var urbanHill  = (2.2 + Math.max(0, s.macro) * 14.0 + s.ridge * 7.0) * urbanHillF;
        return urbanHill + s.detail * (0.14 + urbanHillF * 1.1);
      }

      if (country.id === "argentina") {
        // SIERRAS GRANDES DE CÓRDOBA (El Cóndor / Copina / Altas Cumbres):
        // Batolito granítico escalonado, morros redondeados de granito, pampa de altura y quebradas en V
        var granStep = smoothTerrace(s.ridge, 4.0, 0.62);
        var domeBoost = Math.pow(clamp01(s.macro * 0.5 + 0.55), 1.4) * 14.5;
        var highSide = 13.5 + granStep * 28.0 + domeBoost - gullyCut * 7.2 + nearDet * 1.30 + microCrag;
        var lowSide  = -8.0 - Math.abs(s.macro) * 15.5 - gullyCut * 9.0 - (1.0 - s.ridge) * 5.5 + nearDet * 0.80;
        var naturalPol = Math.tanh(fbm2D(n.u * 7.2, 1.3, stageDef.seed || 511, 2) * 2.1);
        var mixF = clamp01((smoothSide * naturalPol + 1.0) * 0.5);
        off = lowSide * (1.0 - mixF) + highSide * mixF;
      } else if (country.id === "finland") {
        // FINLANDIA: morrenas glaciales y drumlins suaves, hondonadas lacustres (kettle holes) sin acantilados
        var drumlin = 4.2 + Math.pow(clamp01(s.macro * 0.5 + 0.5), 1.15) * 11.8 + s.ridge * 4.4;
        var kettleBasin = Math.max(0, -(s.macro + 0.18)) * 12.0;
        off = drumlin - kettleBasin + nearDet * 0.72 + microCrag * 0.45;
      } else if (country.id === "sweden") {
        // SUECIA: colinas boreales de coníferas + ventisqueros asimétricos de nieve y valles helados
        var borealHill = 6.2 + (s.macro * 0.5 + 0.5) * 14.5 + s.ridge * 7.2 - gullyCut * 3.8;
        var snowDriftWave = fbm2D(x * 0.032, z * 0.032, seedG + 101.2, 2) * 1.85;
        off = borealHill + snowDriftWave + nearDet * 0.85;
      } else if (country.id === "spain") {
        // ESPAÑA: sierras calizas mediterráneas / Pirineos con bancales marcados y barrancos
        var bancal = smoothTerrace(s.ridge, 5.5, 0.78) * 23.0;
        var highEs = 11.5 + bancal + Math.max(0, s.macro) * 12.0 - gullyCut * 5.8 + nearDet * 1.10 + microCrag * 0.8;
        var lowEs  = -10.0 - Math.abs(s.macro) * 16.5 - gullyCut * 7.5 + nearDet * 0.70;
        var polEs = Math.tanh(fbm2D(n.u * 6.0, 2.7, stageDef.seed || 211, 2) * 2.0);
        var mixEs = clamp01((smoothSide * polEs + 1.0) * 0.5);
        off = lowEs * (1.0 - mixEs) + highEs * mixEs;
      } else if (country.id === "uk") {
        // REINO UNIDO (Gales): valles boscosos húmedos y colinas onduladas de pizarra y turba
        var walesHill = 7.5 + Math.pow(clamp01(s.macro * 0.5 + 0.52), 1.1) * 16.5 + s.ridge * 7.8 - gullyCut * 4.6;
        off = walesHill + nearDet * 0.88 + microCrag * 0.55;
      } else if (country.id === "japan") {
        // JAPÓN (Niigata): gargantas montañosas empinadas cubiertas de cedros gigantes y quebradas profundas
        var jpWall = 16.0 + smoothTerrace(s.ridge, 4.5, 0.58) * 26.0 + Math.abs(s.macro) * 14.0 - gullyCut * 7.5 + nearDet * 1.25;
        var jpDrop = -14.5 - Math.abs(s.macro) * 18.0 - gullyCut * 9.0;
        var polJp  = Math.tanh(fbm2D(n.u * 7.6, 3.2, stageDef.seed || 711, 2) * 2.2);
        var mixJp  = clamp01((smoothSide * polJp + 1.0) * 0.5);
        off = jpDrop * (1.0 - mixJp) + jpWall * mixJp;
      } else if (country.id === "usa") {
        // EE.UU. (Colorado / Pikes Peak): desfiladeros rocosos escarpados, cañones y bosques de coníferas!
        var usWall = 14.5 + smoothTerrace(s.ridge, 4.6, 0.56) * 27.0 + Math.max(0, s.macro) * 15.0 - gullyCut * 7.2 + nearDet * 1.30;
        var usLow  = -14.0 - Math.abs(s.macro) * 17.5 - gullyCut * 8.5;
        var polUs  = Math.tanh(fbm2D(n.u * 6.8, 5.1, stageDef.seed || 811, 2) * 2.1);
        var mixUs  = clamp01((smoothSide * polUs + 1.0) * 0.5);
        off = usLow * (1.0 - mixUs) + usWall * mixUs;
      } else if (country.id === "australia") {
        // AUSTRALIA (Outback): colinas onduladas secas y amplias de tierra rojiza sin acantilados alpinos
        var auRoll = 4.6 + Math.pow(clamp01(s.macro * 0.5 + 0.5), 1.1) * 11.5 + s.ridge * 4.8 - gullyCut * 2.8;
        off = auRoll + nearDet * 0.72 + microCrag * 0.45;
      } else if (country.id === "greece") {
        // GRECIA (Acrópolis): montañas áridas pedregosas con barrancos profundos y laderas calizas secas
        var grWall = 14.0 + smoothTerrace(s.ridge, 5.0, 0.68) * 26.0 + Math.abs(s.macro) * 14.0 - gullyCut * 8.0 + nearDet * 1.35 + microCrag;
        var grDrop = -15.5 - Math.abs(s.macro) * 19.0 - gullyCut * 9.5;
        var polGr  = Math.tanh(fbm2D(n.u * 7.4, 3.9, stageDef.seed || 1011, 2) * 2.1);
        var mixGr  = clamp01((smoothSide * polGr + 1.0) * 0.5);
        off = grDrop * (1.0 - mixGr) + grWall * mixGr;
      } else if (country.id === "germany") {
        // ALEMANIA (Mosela): laderas escalonadas de viñedos en pendiente hacia el valle del río y colinas boscosas
        var deVine = 11.0 + smoothTerrace(s.ridge, 4.2, 0.76) * 20.0 + Math.max(0, s.macro) * 10.5 - gullyCut * 3.8 + nearDet * 0.85;
        var deVal  = -11.5 - Math.abs(s.macro) * 14.0 - gullyCut * 4.5;
        var polDe  = Math.tanh(fbm2D(n.u * 5.8, 2.3, stageDef.seed || 1111, 2) * 1.9);
        var mixDe  = clamp01((smoothSide * polDe + 1.0) * 0.5);
        off = deVal * (1.0 - mixDe) + deVine * mixDe;
      } else {
        // MONTE CARLO: escarpes alpinos estratificados, paredones de roca casi verticales y abismos profundos
        var strataWall = smoothTerrace(Math.pow(s.ridge, 0.82), 6.0, 0.52) * 38.0;
        var alpineWall = 21.0 + strataWall + Math.abs(s.macro) * 16.0 - gullyCut * 8.5 + nearDet * 1.60 + microCrag * 1.25;
        var alpineDrop = -19.5 - Math.abs(s.macro) * 25.0 - gullyCut * 11.0 - (1.0 - s.ridge) * 9.5;
        var polMc = Math.tanh(fbm2D(n.u * 8.4, 4.1, stageDef.seed || 411, 2) * 2.4);
        var mixMc = clamp01((smoothSide * polMc + 1.0) * 0.5);
        off = alpineDrop * (1.0 - mixMc) + alpineWall * mixMc;
      }

      if (vInfo.weight > 0.005) {
        var vSideMatch = clamp01((smoothSide * vInfo.side + 1.0) * 0.5);
        var vDepth = (country.id === "finland" ? -12.5 : (country.id === "monaco" ? -32.0 : -24.5)) * (vInfo.depth || 1.0);
        var vCliff = (country.id === "monaco" ? 29.0 : (country.id === "finland" ? 10.5 : 19.5)) + s.ridge * 16.0 - gullyCut * 4.5 + nearDet;
        var targetV = vCliff * (1.0 - vSideMatch) + (vDepth - Math.abs(s.macro) * 9.5 - gullyCut * 5.0) * vSideMatch;
        off = off * (1.0 - vInfo.weight) + targetV * vInfo.weight;
      }

      // Corte natural de montaña excavado junto a la calzada (`rockCut`): paredón escarpado con estratos!
      if (rcInfo.weight > 0.01) {
        var cutMatch = clamp01((smoothSide * rcInfo.side + 1.0) * 0.5);
        var cutStrata = smoothTerrace(s.ridge, 5.0, 0.70);
        var cutBoost = (7.5 + cutStrata * 13.5 + Math.abs(s.detail) * 3.0) * rcInfo.height;
        off += cutBoost * cutMatch * rcInfo.weight;
      }

      return off;
    }

    // v5.37 — Precomputar trazados reales de 380m para TODOS los brazos bloqueados de rotondas ANTES de generar el terreno!
    //   El terreno talla un corredor real con taludes naturales a ambos lados (como la carretera principal),
    //   de modo que el camino bloqueado SIGUE DE LARGO 380m doblando detrás de las lomas como en la vida real!
    var BRANCH_CELL = 36.0;
    var branchHash = {};
    var carvedBranches = [];

    function distToCarvedBranches(qx, qz) {
      var bestD2 = Infinity;
      for (var cbi = 0; cbi < carvedBranches.length; cbi++) {
        var cp = carvedBranches[cbi].pts;
        for (var j = 6; j < cp.length; j += 2) {
          var dx = qx - cp[j].x, dz = qz - cp[j].z;
          var d2 = dx * dx + dz * dz;
          if (d2 < bestD2) bestD2 = d2;
        }
      }
      return Math.sqrt(bestD2);
    }

    function traceBranchCandidate(rbB, outerRB, baseYaw, bHW, rbBi, secCntB, curveDir) {
      var bStep = 4.5;
      var bTotalSteps = 84; // 84 * 4.5m = 378m de camino real que se pierde lejos detrás de curvas y lomas!
      var softBuf = roadHW + bHW + 48.0;
      var hardBuf = roadHW + bHW + 22.0;
      var brHard  = bHW * 2.0 + 18.0;
      var curYaw = baseYaw;
      var dX0 = Math.sin(baseYaw), dZ0 = Math.cos(baseYaw);
      var curX = rbB.cx + dX0 * (outerRB - 1.2);
      var curZ = rbB.cz + dZ0 * (outerRB - 1.2);
      var curY = rbB.cy;
      var out = [{ x: curX, y: curY, z: curZ, yaw: curYaw, tx: dX0, tz: dZ0, rx: -dZ0, rz: dX0 }];
      var minMainDist = Infinity;

      for (var stI = 1; stI <= bTotalSteps; stI++) {
        var fB = stI / bTotalSteps;
        // Primeros 8 pasos (~36m) rectos saliendo de la rotonda; luego curvas suaves que no cierran hacia la ruta!
        var targetDeltaYaw = (stI > 8)
          ? (Math.sin((fB - 0.10) * Math.PI * 1.45) * 0.022 * curveDir)
          : 0;
        var candYaw = curYaw + targetDeltaYaw;
        var nx, nz;

        if (stI > 10) {
          // Anticipación 18m adelante para desviarse suavemente antes de acercarse a la ruta principal
          var lx = curX + Math.sin(candYaw) * 18.0;
          var lz = curZ + Math.cos(candYaw) * 18.0;
          var nLook = findNearestGlobal(lx, lz, _nearElevTmp);
          if (nLook && nLook.dist < softBuf) {
            var awayL = Math.atan2(lx - nLook.cx, lz - nLook.cz);
            var diffL = awayL - candYaw;
            while (diffL >  Math.PI) diffL -= Math.PI * 2;
            while (diffL < -Math.PI) diffL += Math.PI * 2;
            var urg = Math.min(1.0, (softBuf - nLook.dist) / Math.max(1.0, softBuf - hardBuf));
            var maxTurn = 0.06 + 0.16 * urg;
            candYaw += Math.max(-maxTurn, Math.min(maxTurn, diffL * (0.35 + 0.55 * urg)));
          }

          nx = curX + Math.sin(candYaw) * bStep;
          nz = curZ + Math.cos(candYaw) * bStep;
          var nChk = findNearestGlobal(nx, nz, _nearElevTmp);
          if (nChk && nChk.dist < hardBuf) {
            var awayH = Math.atan2(curX - nChk.cx, curZ - nChk.cz);
            var diffH = awayH - curYaw;
            while (diffH >  Math.PI) diffH -= Math.PI * 2;
            while (diffH < -Math.PI) diffH += Math.PI * 2;
            candYaw = curYaw + Math.max(-0.24, Math.min(0.24, diffH));
            nx = curX + Math.sin(candYaw) * bStep;
            nz = curZ + Math.cos(candYaw) * bStep;
            nChk = findNearestGlobal(nx, nz, _nearElevTmp);
            if (nChk && nChk.dist < hardBuf - 4.0) break; // Corte limpio antes de invadir la pista principal
          }
          if (carvedBranches.length > 0 && distToCarvedBranches(nx, nz) < brHard) break;
          if (nChk && nChk.dist < minMainDist) minMainDist = nChk.dist;
        } else {
          nx = curX + Math.sin(candYaw) * bStep;
          nz = curZ + Math.cos(candYaw) * bStep;
        }

        var dyStep = (stI <= 8) ? 0 : (Math.sin(fB * Math.PI * 2.2 + rbBi * 1.3 + secCntB) * 0.17);
        curX = nx; curZ = nz; curY += dyStep; curYaw = candYaw;
        var tX = Math.sin(curYaw), tZ = Math.cos(curYaw);
        out.push({ x: curX, y: curY, z: curZ, yaw: curYaw, tx: tX, tz: tZ, rx: -tZ, rz: tX });
      }
      return { pts: out, minDist: minMainDist };
    }

    for (var rbBi = 0; rbBi < roundabouts.length; rbBi++) {
      var rbB = roundabouts[rbBi];
      var outerRB = (rbB.radius || 22) + (rbB.ringHW || 5.4);
      var armsB = rbB.arms || [];
      var secCntB = 0;
      for (var abI = 0; abI < armsB.length; abI++) {
        var armB = armsB[abI];
        if (armB.role !== "blocked") continue;
        secCntB++;
        var bHW = armB.halfWidth || ((rbB.ringHW || 5.4) * 0.92);
        var baseYaw = armB.hdg;
        var prefDir = (secCntB % 2 === 1) ? 1 : -1;
        var candDirs = [prefDir, -prefDir, 0];
        var bestCand = null, bestScore = -Infinity;
        for (var cdI = 0; cdI < candDirs.length; cdI++) {
          var cand = traceBranchCandidate(rbB, outerRB, baseYaw, bHW, rbBi, secCntB, candDirs[cdI]);
          var score = cand.pts.length * 100.0 + Math.min(cand.minDist, 140.0);
          if (score > bestScore) { bestScore = score; bestCand = cand; }
        }
        var bPts = bestCand ? bestCand.pts : [];
        armB.carvedPts = bPts;
        var brRec = { pts: bPts, hw: bHW };
        carvedBranches.push(brRec);

        // Indexar todos los segmentos en `branchHash` para tallado O(1) en `getRawTerrainElevation`!
        for (var si = 0; si < bPts.length - 1; si++) {
          var pa = bPts[si], pb = bPts[si + 1];
          var segObj = { ax: pa.x, ay: pa.y, az: pa.z, bx: pb.x, by: pb.y, bz: pb.z, hw: bHW };
          var padB = bHW + 36.0;
          var minGx = Math.floor((Math.min(pa.x, pb.x) - padB) / BRANCH_CELL);
          var maxGx = Math.floor((Math.max(pa.x, pb.x) + padB) / BRANCH_CELL);
          var minGz = Math.floor((Math.min(pa.z, pb.z) - padB) / BRANCH_CELL);
          var maxGz = Math.floor((Math.max(pa.z, pb.z) + padB) / BRANCH_CELL);
          for (var bgx = minGx; bgx <= maxGx; bgx++) {
            for (var bgz = minGz; bgz <= maxGz; bgz++) {
              var bk = bgx + "_" + bgz;
              if (!branchHash[bk]) branchHash[bk] = [];
              branchHash[bk].push(segObj);
            }
          }
        }
      }
    }

    function getRawTerrainElevation(x, z, nearestObj) {
      var n = nearestObj || findNearestGlobal(x, z);
      if (!n) return 0;
      var roadY = n.cy;
      var locHW = n.node.halfWidth || roadHW;
      var locCorridor = locHW + shoulderW;
      var signedLatE = n.dx * n.node.right.x + n.dz * n.node.right.z;
      var edgeCamberY = Math.tan(n.node.camber || 0) * Math.max(-locHW, Math.min(locHW, signedLatE));

      // v6.2.40 — Base de apoyo más baja y ancha en rally + arranque suave de talud
      // (evita que triángulos diagonales de la grilla de 5m/7.5m atraviesen la banquina o el pie de muros de contención!)
      var padOuter = locCorridor + (isCircuitStage ? 1.8 : (isMobStage ? 3.8 : 2.8));
      var padDrop = isCircuitStage ? 0.26 : 0.44;
      var baseElev;
      if (n.dist <= padOuter) {
        baseElev = roadY + edgeCamberY - padDrop;
      } else {
        var offVal = computeOffroadOffset(x, z, n);
        var rcNow = getRockCutInfo(n.u);
        var onCutSide = (rcNow.weight > 0.15 && (signedLatE * rcNow.side > 0));
        // En cortes de montaña (rockCut), el paredón rocoso arranca detrás del muro de contención sin pinchar la banquina
        var rampDist = offVal > 0
          ? (onCutSide ? 16.5 : ((country.id === "monaco" || country.id === "argentina") ? 21.5 : 27.0))
          : 31.0;
        var linNear = clamp01((n.dist - padOuter) / rampDist);
        var powExp = onCutSide ? 1.88 : (offVal > 0 ? 1.94 : 1.82);
        var tNear = Math.pow(linNear, powExp);
        var farBoost = 1.0 + smoothstep(rampDist, 130.0, n.dist - padOuter) * (offVal > 0 ? 0.68 : 0.28);
        baseElev = (roadY + edgeCamberY - padDrop) * (1.0 - tNear) + (roadY + offVal * farBoost) * tNear;

        // Sutil cuneta de drenaje natural al pie de los cortes de roca/taludes ascendentes
        if (offVal > 4.0 && n.dist < padOuter + 4.5) {
          var ditchW = Math.sin(clamp01((n.dist - padOuter) / 4.5) * Math.PI);
          baseElev -= ditchW * 0.34;
        }
      }

      var invTotLen = 1.0 / Math.max(200, totalLength);
      var apronDu = 18.0 * invTotLen;
      var tun = getTunnelAt(n.u, apronDu);
      if (tun) {
        var tunSpan = Math.max(1e-4, tun.uEnd - tun.uStart);
        var tunNoise = ridged2D(x * 0.012, z * 0.012, (stageDef.seed || 77) + 13.0, 3);

        if (tun.style === "avalanche_gallery") {
          // Galería anti-aludes abierta: fundido suave en ambos extremos (sin escalón vertical al salir!)
          var gFadeDu = Math.min(tunSpan * 0.16, 12.0 * invTotLen);
          var gIn  = smoothstep(tun.uStart - apronDu * 0.45, tun.uStart + gFadeDu, n.u);
          var gOut = 1.0 - smoothstep(tun.uEnd - gFadeDu, tun.uEnd + apronDu * 0.45, n.u);
          var gBlend = Math.min(gIn, gOut);
          var openS = tun.openSide || -1;
          var latOpen = signedLatE * openS;
          var galPadU = 3.0 * invTotLen;
          if (Math.abs(signedLatE) <= tunnelHW + 1.85 && n.u >= tun.uStart - galPadU && n.u <= tun.uEnd + galPadU) {
            return roadY - 0.35;
          }
          if (latOpen > 0) {
            var dOut = Math.max(0, latOpen - (tunnelHW + 1.15));
            var tDrop = smoothstep(0.0, 24.0, dOut);
            var galDropY = roadY - 0.35 - tDrop * (16.0 + tunNoise * 9.5);
            return baseElev * (1.0 - gBlend) + galDropY * gBlend;
          } else {
            var dMtn = Math.max(0, (-latOpen) - (tunnelHW + 2.45));
            var tRise = smoothstep(0.0, 14.0, dMtn);
            var galRiseY = roadY - 0.35 + tRise * (19.0 + tunNoise * 13.0);
            return baseElev * (1.0 - gBlend) + Math.max(baseElev, galRiseY) * gBlend;
          }
        }

        // Túnel cerrado (v6.2.6): el techo sobre la calzada sube SOLO dentro de [uStart, uEnd] (detrás del portal);
        // los flancos laterales funden suavemente a lo largo de `apronDu` para envolver la boca sin cortes verticales!
        var coreInsetDu = Math.min(tunSpan * 0.08, 0.5 * invTotLen);
        var coreRampDu  = Math.min(tunSpan * 0.22, 6.5 * invTotLen);
        var coreIn  = smoothstep(tun.uStart + coreInsetDu, tun.uStart + coreInsetDu + coreRampDu, n.u);
        var coreOut = 1.0 - smoothstep(tun.uEnd - coreInsetDu - coreRampDu, tun.uEnd - coreInsetDu, n.u);
        var coreCover = Math.min(coreIn, coreOut);

        var flankIn  = smoothstep(tun.uStart - apronDu, tun.uStart + coreRampDu, n.u);
        var flankOut = 1.0 - smoothstep(tun.uEnd - coreRampDu, tun.uEnd + apronDu, n.u);
        var flankCover = Math.min(flankIn, flankOut);

        var ridgeOver = TUNNEL_HEIGHT + 6.4 + tunNoise * 11.5;
        var minClearH = TUNNEL_HEIGHT + 4.4;
        var latFlankT = smoothstep(tunnelHW + 1.5, tunnelHW + 11.0, n.dist);
        var effCover = coreCover * (1.0 - latFlankT) + Math.max(coreCover, flankCover) * latFlankT;

        if (n.dist <= tunnelHW + 10.0) {
          var targetCore = roadY + Math.max(minClearH, ridgeOver);
          return baseElev * (1.0 - effCover) + Math.max(baseElev, targetCore) * effCover;
        }
        var tTun = smoothstep(tunnelHW + 10.0, tunnelHW + 48.0, n.dist);
        var offY = roadY + computeOffroadOffset(x, z, n) * tTun + ridgeOver * (1.0 - tTun * 0.45);
        var tunFlankY = Math.max(roadY + minClearH * (1.0 - tTun * 0.45), offY);
        return baseElev * (1.0 - effCover) + Math.max(baseElev, tunFlankY) * effCover;
      }

      // 3. Tallado natural de la quebrada ESTRICTAMENTE dentro de los estribos del puente (0 flotación en accesos!)
      var br = getBridgeAt(n.u, 0.0);
      if (br) {
        var brSpan = Math.max(0.008, br.uEnd - br.uStart);
        var bFade = Math.min(0.008, brSpan * 0.28);
        var bFadeIn  = smoothstep(br.uStart + 0.001, br.uStart + bFade, n.u);
        var bFadeOut = 1.0 - smoothstep(br.uEnd - bFade, br.uEnd - 0.001, n.u);
        var bWeight  = Math.min(bFadeIn, bFadeOut);
        var gorgeY   = roadY - 9.8 * bWeight - 0.35 * (1 - bWeight);
        if (n.dist <= padOuter + 2.0) baseElev = Math.min(baseElev, gorgeY);
      }

      for (var ri = 0; ri < bridgeRivers.length; ri++) {
        var rv = bridgeRivers[ri];
        var rdx = x - rv.cx, rdz = z - rv.cz;
        var s = rdx * rv.flowX + rdz * rv.flowZ;
        if (Math.abs(s) > rv.halfLen + 45.0) continue;

        var c = rdx * rv.crossX + rdz * rv.crossZ;
        var dAxis = Math.abs(c - evalRiverMeander(rv, s));
        var rw = evalRiverHalfWidth(rv, s);
        var valleyW = rw + 36.0;
        if (dAxis >= valleyW) continue;

        // No hundir la carretera principal si otro sector de la ruta pasara cerca (solo bajo su propio puente!)
        var isOwnBridge = (n.u >= rv.uStart - 0.008 && n.u <= rv.uEnd + 0.008);
        var roadProtect = isOwnBridge ? 1.0 : smoothstep(CORRIDOR_FLAT + 4.0, CORRIDOR_FLAT + 28.0, n.dist);
        if (roadProtect <= 0.01) continue;

        // En los extremos lejanos (|s| > 180m), el cauce sube suavemente escondiéndose detrás de las colinas!
        var endFade = 1.0 - smoothstep(rv.halfLen - 55.0, rv.halfLen + 25.0, Math.abs(s));
        // Perfil U suave: lecho hondo bajo el agua (-11.2m) subiendo suavemente por las riberas
        var bankT = 1.0 - smoothstep(rw * 0.55, valleyW, dAxis);
        var carveWeight = bankT * endFade * roadProtect;
        var bedY = rv.cy - 11.4;
        baseElev = baseElev * (1.0 - carveWeight) + Math.min(baseElev, bedY) * carveWeight;
      }

      // 4. Tallado natural de la depresión/cauce de los VADOS estrictamente por debajo de `fs2.waterY`!
      //    Si el terreno sube formando montaña alta (> waterY + 4.5m), el tallado se desvanece suavemente para
      //    que el arroyo nazca al pie de la ladera y el agua horizontal NUNCA trepe la montaña!
      for (var fi2 = 0; fi2 < fordStreams.length; fi2++) {
        var fs2 = fordStreams[fi2];
        var fdx = x - fs2.cx, fdz = z - fs2.cz;
        var sF = fdx * fs2.flowX + fdz * fs2.flowZ;
        if (Math.abs(sF) > fs2.halfLen + 10.0) continue;
        var cF = fdx * fs2.crossX + fdz * fs2.crossZ;
        var dAxF = Math.abs(cF - evalFordMeander(fs2, sF));
        var rwF = evalFordHalfWidth(fs2, sF);
        var valWF = rwF + 20.0;
        if (dAxF >= valWF) continue;

        var isOwnFord = (n.u >= fs2.uStart - 0.008 && n.u <= fs2.uEnd + 0.008);
        var roadMaskF = isOwnFord
          ? smoothstep(roadHW + 0.6, roadHW + 5.5, n.dist)
          : smoothstep(CORRIDOR_FLAT + 4.0, CORRIDOR_FLAT + 20.0, n.dist);
        if (roadMaskF <= 0.01) continue;

        // Permitir tallado limpio junto al vado (|sF| < 26m) y en valles/llanuras, frenando en montañas altas!
        var highMountainFade = 1.0 - smoothstep(fs2.waterY + 2.8, fs2.waterY + 8.5, baseElev);
        var nearRoadBoost = 1.0 - smoothstep(roadHW + 8.0, roadHW + 26.0, Math.abs(sF));
        var allowCarve = Math.max(highMountainFade, nearRoadBoost * 0.85);
        if (allowCarve <= 0.01) continue;

        var bankTF = 1.0 - smoothstep(rwF * 0.55, valWF, dAxF);
        var endFadeF = 1.0 - smoothstep(fs2.halfLen - 35.0, fs2.halfLen + 15.0, Math.abs(sF));
        var wCarveF = bankTF * endFadeF * roadMaskF * allowCarve;
        var bedCreekY = fs2.waterY - 1.55;
        baseElev = baseElev * (1.0 - wCarveF) + Math.min(baseElev, bedCreekY) * wCarveF;
      }

      // 5. Meseta 100% plana alrededor de cada ROTONDA + sus 4 brazos (0 rampas ni casas flotando!)
      for (var rbiT = 0; rbiT < roundabouts.length; rbiT++) {
        var rbT = roundabouts[rbiT];
        var rdxT = x - rbT.cx, rdzT = z - rbT.cz;
        var dRb = Math.hypot(rdxT, rdzT);
        var platR = (rbT.radius || 22) + (rbT.ringHW || 5.4) + 24.0;
        var flatW = 0.0;
        if (dRb <= platR + 46.0) {
          flatW = 1.0 - smoothstep(platR, platR + 46.0, dRb);
        }
        if (flatW < 0.99 && rbT.arms && dRb < platR + 88.0) {
          for (var aI = 0; aI < rbT.arms.length; aI++) {
            var armT = rbT.arms[aI];
            if (armT.role !== "blocked") continue;
            var adx = Math.sin(armT.hdg), adz = Math.cos(armT.hdg);
            var proj = rdxT * adx + rdzT * adz;
            if (proj > 10.0 && proj < platR + 74.0) {
              var perpD = Math.abs(-rdxT * adz + rdzT * adx);
              if (perpD < 26.0) {
                var wArm = (1.0 - smoothstep(10.0, 26.0, perpD)) * (1.0 - smoothstep(platR + 52.0, platR + 74.0, proj));
                if (wArm > flatW) flatW = wArm;
              }
            }
          }
        }
        if (flatW > 0.001) {
          var targetPlatY = rbT.cy - 0.16;
          baseElev = baseElev * (1.0 - flatW) + targetPlatY * flatW;
        }
      }

      // 6. Tallado real del terreno a lo largo de los 380m de TODOS los brazos bloqueados continuos (0 paredes verdes!)
      if (carvedBranches.length > 0) {
        var bBucket = branchHash[Math.floor(x / BRANCH_CELL) + "_" + Math.floor(z / BRANCH_CELL)];
        if (bBucket && bBucket.length > 0) {
          var bestD2 = Infinity, bestSegY = 0, bestHW = 5.0;
          for (var bi = 0; bi < bBucket.length; bi++) {
            var sg = bBucket[bi];
            var svx = sg.bx - sg.ax, svz = sg.bz - sg.az;
            var sl2 = svx * svx + svz * svz + 1e-6;
            var sf = ((x - sg.ax) * svx + (z - sg.az) * svz) / sl2;
            if (sf < 0) sf = 0; else if (sf > 1) sf = 1;
            var qx = sg.ax + svx * sf, qz = sg.az + svz * sf;
            var ddx = x - qx, ddz = z - qz;
            var dd2 = ddx * ddx + ddz * ddz;
            if (dd2 < bestD2) {
              bestD2 = dd2;
              bestSegY = sg.ay + (sg.by - sg.ay) * sf;
              bestHW = sg.hw;
            }
          }
          var dSeg = Math.sqrt(bestD2);
          var flatRim = bestHW + 3.0;
          var blendOut = bestHW + 34.0;
          if (dSeg < blendOut) {
            var mainRoadProtect = smoothstep(locCorridor + 1.2, locCorridor + 12.0, n.dist);
            var carveW = (1.0 - smoothstep(flatRim, blendOut, dSeg)) * mainRoadProtect;
            if (carveW > 0.001) {
              baseElev = baseElev * (1.0 - carveW) + (bestSegY - 0.14) * carveW;
            }
          }
        }
      }

      return baseElev;
    }

    // Almacén de grillas suavizadas por tile + interpolación BARICÉNTRICA EXACTA sobre los triángulos reales de PlaneGeometry!
    var smoothedTileHeights = {};
    var cutTerrainCells = {};

    function hasTerrainTileAt(x, z) {
      var tx = Math.floor(x / TILE_SIZE);
      var tz = Math.floor(z / TILE_SIZE);
      var tKey = tx + "_" + tz;
      if (!smoothedTileHeights[tKey]) return false;
      // Si el punto está cerca del borde de un tile SIN vecino, rechazar para que nunca flote sobre la falda exterior!
      var lx = x - tx * TILE_SIZE;
      var lz = z - tz * TILE_SIZE;
      var margin = 6.5;
      if (lx < margin && !smoothedTileHeights[(tx - 1) + "_" + tz]) return false;
      if (lx > TILE_SIZE - margin && !smoothedTileHeights[(tx + 1) + "_" + tz]) return false;
      if (lz < margin && !smoothedTileHeights[tx + "_" + (tz - 1)]) return false;
      if (lz > TILE_SIZE - margin && !smoothedTileHeights[tx + "_" + (tz + 1)]) return false;
      var cGrid = cutTerrainCells[tKey];
      if (cGrid) {
        var cix = Math.max(0, Math.min(TILE_SEGS - 1, Math.floor((lx / TILE_SIZE) * TILE_SEGS)));
        var ciz = Math.max(0, Math.min(TILE_SEGS - 1, Math.floor((lz / TILE_SIZE) * TILE_SEGS)));
        if (cGrid[ciz * TILE_SEGS + cix]) return false;
      }
      return true;
    }

    function getTerrainMeshElevation(x, z, nearestObj) {
      var tx = Math.floor(x / TILE_SIZE);
      var tz = Math.floor(z / TILE_SIZE);
      var grid = smoothedTileHeights[tx + "_" + tz];
      if (grid) {
        var lx = ((x - tx * TILE_SIZE) / TILE_SIZE) * TILE_SEGS;
        var lz = ((z - tz * TILE_SIZE) / TILE_SIZE) * TILE_SEGS;
        var ix = Math.max(0, Math.min(TILE_SEGS - 1, Math.floor(lx)));
        var iz = Math.max(0, Math.min(TILE_SEGS - 1, Math.floor(lz)));
        var fx = clamp01(lx - ix);
        var fz = clamp01(lz - iz);
        var stride = TILE_SEGS + 1;
        var h00 = grid[iz * stride + ix];
        var h10 = grid[iz * stride + ix + 1];
        var h01 = grid[(iz + 1) * stride + ix];
        var h11 = grid[(iz + 1) * stride + ix + 1];
        if (fx + fz <= 1.0) {
          return h00 + (h10 - h00) * fx + (h01 - h00) * fz;
        }
        return h11 + (h01 - h11) * (1.0 - fx) + (h10 - h11) * (1.0 - fz);
      }
      return getRawTerrainElevation(x, z, nearestObj);
    }

    function evalRoadCrossY(node, lat) {
      var hw = node.halfWidth || roadHW;
      var clampedLat = Math.max(-hw, Math.min(hw, lat));
      var normLat = clamp01(Math.abs(clampedLat) / Math.max(0.5, hw));
      var crownY = (node.crown || 0.04) * (1.0 - normLat * normLat);
      var camberY = Math.tan(node.camber || 0) * clampedLat;
      var rutDip = -(node.rutDepth || 0) * 0.042 * Math.exp(-Math.pow((normLat - 0.42) / 0.16, 2));
      var bump = evalRoadBumpOffset(node.u, node.dist || 0, clampedLat, hw);
      return node.pos.y + 0.05 + crownY + camberY + rutDip + bump.dy;
    }

    function getPhysicsElevation(x, z, nearestObj) {
      var n = nearestObj || findNearestGlobal(x, z, _nearElevTmp);
      if (isInTunnel(n.u, 0.004) && n.dist <= tunnelHW + 0.8) {
        return n.cy + 0.05;
      }
      if (isInBridge(n.u, 0.003) && n.dist <= bridgeHW + 0.8) {
        return n.cy + 0.05;
      }
      if (roundabouts.length > 0) {
        var rbPhys = getRoundaboutNearXZ(x, z, 2.2);
        if (rbPhys) {
          var dRbP = Math.hypot(x - rbPhys.cx, z - rbPhys.cz);
          if (dRbP >= ((rbPhys.radius || 22) - (rbPhys.ringHW || 5.4) - 0.8)) {
            return rbPhys.cy + 0.068;
          }
        }
      }
      if (isCircuitStage && stageDef._pitZone) {
        var pzE = stageDef._pitZone;
        var dxP = x - pzE.x, dzP = z - pzE.z;
        var alongP = dxP * pzE.tanX + dzP * pzE.tanZ;
        var acrossP = (dxP * pzE.rightX + dzP * pzE.rightZ) * pzE.pitSide;
        var absAlongP = Math.abs(alongP);
        if (absAlongP <= pzE.halfLen && acrossP > 0 && acrossP <= pzE.outerDist + 1.2) {
          var hwP = (n.node && n.node.halfWidth) ? n.node.halfWidth : roadHW;
          var pitCoreY = (pzE.y - alongP * pzE.sinP) + 0.048;
          if (absAlongP <= 56.5) {
            if (acrossP >= hwP + 6.4) return pitCoreY;
          } else if (acrossP >= hwP + 0.4) {
            var rFrac = Math.min(1.0, (absAlongP - 56.5) / 113.5);
            var rSm = rFrac * rFrac * (3.0 - 2.0 * rFrac);
            var tEdgeY = Math.max(n.cy, getTerrainMeshElevation(x, z, n)) + 0.048;
            return pitCoreY * (1.0 - rSm) + tEdgeY * rSm;
          }
        }
      }
      var locHW = n.node.halfWidth || roadHW;
      var signedLat = n.dx * n.node.right.x + n.dz * n.node.right.z;
      var clampedLat = Math.max(-locHW, Math.min(locHW, signedLat));
      var camberY = Math.tan(n.node.camber || 0) * clampedLat;
      var normLat = clamp01(Math.abs(clampedLat) / Math.max(0.5, locHW));
      var crownY = (n.node.crown || 0.04) * (1.0 - normLat * normLat);
      var rutDip = -(n.node.rutDepth || 0) * 0.042 * Math.exp(-Math.pow((normLat - 0.42) / 0.16, 2));
      var bumpPhys = evalRoadBumpOffset(n.u, n.distAlong || 0, clampedLat, locHW);

      if (n.dist <= locHW + 0.22) {
        return n.cy + 0.05 + crownY + camberY + rutDip + bumpPhys.dy;
      }
      var edgeY = n.cy + 0.05 + camberY;
      if (n.dist <= locHW + shoulderW) {
        var fSh = (n.dist - locHW) / shoulderW;
        return edgeY * (1 - fSh) + (edgeY - 0.10) * fSh;
      }
      if (n.dist <= locHW + shoulderW + 4.5) {
        var fVg = smoothstep(0.0, 1.0, (n.dist - (locHW + shoulderW)) / 4.5);
        var terrY = getTerrainMeshElevation(x, z, n);
        return (edgeY - 0.10) * (1 - fVg) + terrY * fVg;
      }
      return getTerrainMeshElevation(x, z, n);
    }

    var vergeOutDist = roadHW + shoulderW + 5.2;
    function getTerrainHeight(x, z, nearestObj) {
      var n = nearestObj || findNearestGlobal(x, z);
      var tY = getTerrainMeshElevation(x, z, n);
      // SOLO devolver cota de puente/túnel si el punto está REALMENTE sobre la calzada del puente o dentro del túnel!
      // Fuera de la pista (10m..200m en la quebrada o ladera) SIEMPRE devolver la malla real del terreno `tY` (0 piedras flotando!)
      if (isInBridge(n.u, 0.003)) {
        return (n.dist <= bridgeHW + 0.6) ? (n.cy + 0.05) : tY;
      }
      if (isInTunnel(n.u, 0.004)) {
        return (n.dist <= tunnelHW + 0.6) ? (n.cy + 0.05) : tY;
      }
      var locHW = n.node.halfWidth || roadHW;
      var signedLat = n.dx * n.node.right.x + n.dz * n.node.right.z;
      var camberY = Math.tan(n.node.camber || 0) * Math.max(-locHW, Math.min(locHW, signedLat));
      if (n.dist <= locHW) return n.cy + 0.05 + camberY;
      if (n.dist <= locHW + shoulderW) {
        var fSh = (n.dist - locHW) / shoulderW;
        var edgeY = n.cy + 0.05 + camberY;
        var shY = edgeY * (1 - fSh) + (edgeY - 0.10) * fSh;
        return (n.dist > locHW + 0.35 && isFinite(tY)) ? Math.max(shY, tY) : shY;
      }
      return tY;
    }
    var getExactVisualGroundY = getTerrainHeight;

    // Nivel Y más alto de cualquier superficie de agua cercana (lago/mar de valle, río de puente o vado)
    // Retorna `-Infinity` si el punto está lejos de toda zona de agua.
    function getWaterLevelAt(x, z, nearestObj) {
      var maxW = -Infinity;
      for (var i = 0; i < bridgeRivers.length; i++) {
        var rv = bridgeRivers[i];
        var rdx = x - rv.cx, rdz = z - rv.cz;
        var s = rdx * rv.flowX + rdz * rv.flowZ;
        if (Math.abs(s) <= rv.halfLen + 14.0) {
          var c = rdx * rv.crossX + rdz * rv.crossZ;
          if (Math.abs(c - evalRiverMeander(rv, s)) <= evalRiverHalfWidth(rv, s) + 12.0) {
            if (rv.waterY > maxW) maxW = rv.waterY;
          }
        }
      }
      for (var j = 0; j < fordStreams.length; j++) {
        var fs = fordStreams[j];
        var fdx = x - fs.cx, fdz = z - fs.cz;
        var sf = fdx * fs.flowX + fdz * fs.flowZ;
        if (Math.abs(sf) <= fs.halfLen + 10.0) {
          var cf = fdx * fs.crossX + fdz * fs.crossZ;
          if (Math.abs(cf - evalFordMeander(fs, sf)) <= evalFordHalfWidth(fs, sf) + 10.0) {
            if (fs.waterY > maxW) maxW = fs.waterY;
          }
        }
      }
      if (valleyWaterPlanes.length > 0) {
        var n = nearestObj || findNearestGlobal(x, z);
        var sLat = n.dx * n.node.right.x + n.dz * n.node.right.z;
        for (var v = 0; v < valleyWaterPlanes.length; v++) {
          var vp = valleyWaterPlanes[v];
          if (n.u >= vp.uStart - 0.015 && n.u <= vp.uEnd + 0.015 && sLat * vp.side > 0) {
            if (vp.waterY > maxW) maxW = vp.waterY;
          }
        }
      }
      return maxW;
    }

    // Garantiza terreno 100% SECO por encima del nivel Y del agua (`terrainY > waterLevel + minClearance`)!
    function isDryGround(x, z, minClearance) {
      var wY = getWaterLevelAt(x, z);
      if (wY === -Infinity) return true;
      var gY = getExactVisualGroundY(x, z);
      return gY > (wY + (minClearance !== undefined ? minClearance : 0.55));
    }

    var _qtRing = [];
    for (var _qr = 0; _qr < 8; _qr++) {
      _qtRing.push({
        normal: new THREE.Vector3(0, 1, 0),
        _wp: { dx: 0, dz: 0, nx: 0, nz: 0 },
        _tc: { x: 0, z: 0 },
        _tr: { x: 0, z: 0 },
        elevation: 0, surface: "gravel", gripScale: 1, bumpScale: 1, rollScale: 1,
        onIce: false, roadHalfWidth: 5, progress: 0, progressPct: 0,
        distanceFromStart: 0, competitiveLength: 1000, distAlongSpline: 0, rawU: 0,
        distToCenter: 0, curvature: 0, wallPush: null, roadCenterY: 0, onCliffDrop: false,
        inTunnel: false, inBridge: false, inFord: false, fordDepth: 0,
        inPuddle: false, puddleDepth: 0, puddleType: null, isMuddy: false,
        inBumpZone: false, roughIntensity: 0, bumpKind: null,
        tunnelCeilingY: null, tunnelHalfWidth: null, tunnelCenter: null, tunnelRight: null
      });
    }
    var _qtCursor = 0;

    function queryTrack(x, z) {
      var out = _qtRing[_qtCursor];
      _qtCursor = (_qtCursor + 1) & 7;
      var n = findNearestGlobal(x, z, _nearQtTmp);
      var tun = getTunnelAt(n.u, 0.002);
      var inTun = !!tun;

      var yC = getPhysicsElevation(x, z, n);
      var eps = 0.65;
      var yX = getPhysicsElevation(x + eps, z);
      var yZ = getPhysicsElevation(x, z + eps);
      var normal = out.normal.set(-(yX - yC) / eps, 1, -(yZ - yC) / eps).normalize();

      var locHW = n.node.halfWidth || roadHW;
      var signedLat = n.dx * n.node.right.x + n.dz * n.node.right.z;
      var normLat = clamp01(Math.abs(signedLat) / Math.max(0.5, locHW));

      var inBr = isInBridge(n.u, 0.001);
      var fordDepth = getFordDepthAt(n.u);
      var inFd = fordDepth > 0.04;
      var iceStrength = (!inTun && !inBr && n.dist <= locHW + 0.6) ? getIceIntensityAt(n.u) : 0.0;
      var onIce = iceStrength > 0.28;

      var gripScale = (n.node.gripVar !== undefined ? n.node.gripVar : 1.0);
      var bumpScale = 1.0;
      var rollScale = 1.0;

      if (iceStrength > 0.04) {
        // Transición física progresiva: asfalto (1.0) -> escarcha (0.78) -> hielo negro puro (0.54)
        var iceGrip = 1.0 - iceStrength * 0.46;
        gripScale *= iceGrip;
        bumpScale = 1.0 - iceStrength * 0.62;
      } else if (!inBr && !inTun && n.dist <= locHW + 0.45) {
        if (country.surface === "gravel") {
          var inRut = Math.exp(-Math.pow((normLat - 0.42) / 0.18, 2));
          var looseEdge = smoothstep(0.68, 1.0, normLat);
          gripScale *= (1.0 + inRut * 0.06 - looseEdge * 0.15);
          bumpScale = 0.85 + (n.node.rutDepth || 0.3) * 0.95 + looseEdge * 0.40;
          rollScale = 1.0 + looseEdge * 0.28;
        } else if (country.surface === "tarmac") {
          var patchNoise = fbm2D(x * 0.05, z * 0.05, (stageDef.seed || 77) + 12.0, 2);
          var dirtyEdge = smoothstep(0.76, 1.0, normLat);
          gripScale *= (0.97 + patchNoise * 0.05 - dirtyEdge * 0.16);
          bumpScale = 0.85 + Math.abs(patchNoise) * 0.65 + dirtyEdge * 0.55;
        } else if (country.surface === "snow") {
          // Nieve con profundidad variable: huellas compactadas rápidas, lomo central de nieve suelta y bordes profundos!
          var snowNoise = fbm2D(x * 0.028, z * 0.028, (stageDef.seed || 311) + 19.0, 2) * 0.5 + 0.5;
          var inTrackRut = Math.exp(-Math.pow((normLat - 0.42) / 0.17, 2));
          var centerPowder = Math.exp(-Math.pow(normLat / 0.16, 2)) * (0.35 + snowNoise * 0.65);
          var deepSnowEdge = smoothstep(0.62, 1.0, normLat) * (0.75 + snowNoise * 0.50);
          gripScale *= (1.02 + inTrackRut * 0.07 - centerPowder * 0.06 - deepSnowEdge * 0.22);
          rollScale = 0.92 + centerPowder * 0.24 + deepSnowEdge * 0.85;
          bumpScale = 0.78 + (n.node.rutDepth || 0.45) * 0.55 + deepSnowEdge * 0.55;
        }
      } else if (!inBr && !inTun && country.surface === "snow" && n.dist > locHW + 0.45) {
        // Fuera de la huella en Suecia: nieve profunda variable que frena progresivamente
        var offSnowDepth = 0.55 + (fbm2D(x * 0.024, z * 0.024, (stageDef.seed || 311) + 27.0, 2) * 0.5 + 0.5) * 0.65;
        gripScale *= (0.82 - offSnowDepth * 0.10);
        rollScale = 1.45 + offSnowDepth * 0.85;
        bumpScale = 1.15 + offSnowDepth * 0.45;
      }

      var isSnowWeather = (activeWeatherMode === "snowfall");
      var isRainWeather = (activeWeatherMode === "rain");
      var puddleHit = (!inTun && !inBr && !inFd && isRainWeather) ? getPuddleAt(x, z, n.u) : null;
      var inPuddle = !!(puddleHit && puddleHit.depth > 0.025);
      var puddleDepth = inPuddle ? puddleHit.depth : 0.0;
      var puddleType = inPuddle ? puddleHit.type : null;

      if (isSnowWeather && !inTun && !inBr) {
        gripScale *= (country.surface === "snow" ? 0.96 : 0.84);
        rollScale *= 1.16;
      } else if (isRainWeather && !inTun && !inBr) {
        if (country.surface === "tarmac") {
          gripScale *= 0.86;
          rollScale *= 1.05;
        } else {
          gripScale *= 0.81;
          rollScale *= 1.32;
        }
      }

      var roadBumpInfo = (!inTun && !inBr && n.dist <= locHW + 0.8)
        ? evalRoadBumpOffset(n.u, n.distAlong || 0, signedLat, locHW)
        : _bumpZero;
      var roughIntensity = roadBumpInfo.rough || 0;
      if (roughIntensity > 0.08) {
        // Zonas de baches/serrucho/badenes restan tracción y suman resistencia real si vas pasado de velocidad!
        gripScale *= (1.0 - roughIntensity * 0.16);
        rollScale *= (1.0 + roughIntensity * 0.72);
        bumpScale *= (1.0 + roughIntensity * 1.45);
      }

      if (inPuddle) {
        if (puddleType === "mud") {
          gripScale *= (1.0 - 0.34 * puddleHit.norm);
          rollScale *= (1.0 + 1.05 * puddleHit.norm);
        } else {
          gripScale *= (1.0 - 0.28 * puddleHit.norm);
          rollScale *= (1.0 + 0.45 * puddleHit.norm);
        }
      }

      var rbAtCar = (roundabouts.length > 0) ? getRoundaboutNearXZ(x, z, 2.5) : null;
      var inRbRing = false;
      if (rbAtCar) {
        var dCarRb = Math.hypot(x - rbAtCar.cx, z - rbAtCar.cz);
        inRbRing = (dCarRb >= ((rbAtCar.radius || 22) - (rbAtCar.ringHW || 5.4) - 0.6) && dCarRb <= ((rbAtCar.radius || 22) + (rbAtCar.ringHW || 5.4) + 1.5));
      }
      var surface = inBr
        ? "tarmac"
        : (onIce
            ? "snow"
            : ((isSnowWeather && !inTun)
                ? "snow"
                : ((inTun || inRbRing || n.dist <= locHW + 0.9) ? country.surface : (country.id === "sweden" ? "snow" : "grass"))));
      var inPitLane = false;
      var circuitBarOff = 0;
      if (isCircuitStage) {
        var bDataQ = stageDef._circuitBarrierOff;
        if (bDataQ && bDataQ.nWrap > 0) {
          var iwQ = Math.min(bDataQ.nWrap - 1, Math.max(0, Math.floor((((n.u % 1) + 1) % 1) * bDataQ.nWrap)));
          circuitBarOff = (signedLat < 0) ? bDataQ.left[iwQ] : bDataQ.right[iwQ];
        }
        var pzQ = stageDef._pitZone;
        if (pzQ && signedLat * pzQ.pitSide > 0 && n.dist <= pzQ.outerDist) {
          var dPitAlong = (x - pzQ.x) * pzQ.tanX + (z - pzQ.z) * pzQ.tanZ;
          // Exigir estar realmente dentro del carril de boxes (detrás del pit wall en el núcleo, o dentro de la rampa)
          var minPitLat = (Math.abs(dPitAlong) <= 60.0) ? (locHW + 6.2) : (locHW + 2.8);
          if (Math.abs(dPitAlong) <= pzQ.halfLen && n.dist >= minPitLat) {
            inPitLane = true;
            surface = isSnowWeather ? "snow" : "tarmac";
            gripScale = Math.max(gripScale, 1.0);
            bumpScale = 0.35;
          }
        }
        if (!inPitLane && !isSnowWeather) {
          var inGravelTrap = false;
          var gtListQ = (stageDef.circuitDetails && stageDef.circuitDetails.gravelTraps) ? stageDef.circuitDetails.gravelTraps : null;
          if (gtListQ) {
            for (var gti = 0; gti < gtListQ.length; gti++) {
              var gtQ = gtListQ[gti];
              var gtSideQ = gtQ.side >= 0 ? 1 : -1;
              if (signedLat * gtSideQ > 0 && n.u >= gtQ.uStart && n.u <= gtQ.uEnd &&
                  n.dist >= locHW + (gtQ.inOffset || 2.0) && n.dist <= locHW + (gtQ.outOffset || 14.0)) {
                inGravelTrap = true;
                break;
              }
            }
          }
          if (inGravelTrap) {
            surface = "gravel";
            gripScale *= 0.62;
            rollScale = 2.9;
            bumpScale = 1.45;
          } else if (n.dist > locHW && n.dist <= locHW + 1.35 && Math.abs(n.node.curvature || 0) >= 0.055) {
            surface = "tarmac";
            gripScale *= 0.96;
            bumpScale = 1.65; // Piano (kerb) táctil
          } else if (n.dist > locHW + 1.35 && n.dist <= locHW + Math.max(11.5, circuitBarOff) && (Math.abs(n.node.curvature || 0) >= 0.065 || circuitBarOff > 5.0)) {
            var isTarmacRo = (stageDef.stripedRunoff || stageDef.runoffStyle === "spa_stripes" || stageDef.runoffStyle === "tarmac" || stageDef.runoffStyle === "asphalt");
            surface = isTarmacRo ? "tarmac" : "gravel";
            if (surface === "gravel") { gripScale *= 0.68; rollScale = 2.5; bumpScale = 1.35; }
          }
        }
      }

      var dynWall = locHW + Math.max(2.2, wallLimit - roadHW);
      // v5.24 — PRECIPICIOS REALES EN VALLES DE MONTAÑA: del lado barranco NO hay pared invisible cerca de la pista!
      var vCliffNow = getValleyInfo(n.u);
      var onCliffDrop = (!inTun && !inBr && !rbAtCar && vCliffNow.weight > 0.32 && (signedLat * vCliffNow.side > 0));
      var circuitWall = dynWall;
      if (isCircuitStage) {
        if (circuitBarOff > 0) circuitWall = Math.max(circuitWall, locHW + circuitBarOff + 0.6);
        if (inPitLane && stageDef._pitZone) circuitWall = Math.max(circuitWall, stageDef._pitZone.outerDist + 1.5);
      }
      var isRallyOpenEdge = (!isCircuitStage && !isUrbanStage && !inTun && !inBr && !rbAtCar);
      var effWall = inTun
        ? (tunnelHW - 0.45)
        : (inBr ? (bridgeHW - 0.35) : (rbAtCar ? Math.max(dynWall, (rbAtCar.radius || 22) * 2.1) : (isRallyOpenEdge ? (locHW + 22.0) : circuitWall)));
      var wallPush = null;
      if (n.dist > effWall) {
        var inv = 1 / (n.dist + 1e-6);
        var nx = -n.dx * inv, nz = -n.dz * inv;
        var pen = n.dist - effWall;
        out._wp.dx = nx * pen; out._wp.dz = nz * pen; out._wp.nx = nx; out._wp.nz = nz;
        wallPush = out._wp;
      }

      var distanceFromStart = Math.max(0, n.distAlong - startDist);
      var competitiveProgress = clamp01(distanceFromStart / competitiveLength);
      out.elevation = yC;
      out.normal = normal;
      out.surface = surface;
      out.gripScale = gripScale;
      out.bumpScale = bumpScale;
      out.rollScale = rollScale;
      out.onIce = onIce;
      out.roadHalfWidth = locHW;
      out.progress = competitiveProgress;
      out.progressPct = competitiveProgress * 100;
      out.distanceFromStart = distanceFromStart;
      out.competitiveLength = competitiveLength;
      out.distAlongSpline = n.distAlong;
      out.rawU = n.u;
      out.distToCenter = n.dist;
      out.signedLat = signedLat;
      out.curvature = n.node.curvature;
      out.wallPush = wallPush;
      out.roadCenterY = n.cy;
      out.onCliffDrop = onCliffDrop;
      out.inPitLane = inPitLane;
      out.inRoundabout = !!rbAtCar;
      out.inTunnel = inTun;
      out.inOpenGallery = !!(inTun && tun && tun.style === "avalanche_gallery");
      out.inBridge = inBr;
      out.inFord = inFd;
      out.fordDepth = fordDepth;
      out.inPuddle = inPuddle;
      out.puddleDepth = puddleDepth;
      out.puddleType = puddleType;
      out.isMuddy = (isRainWeather && !inTun && !inBr && (country.surface !== "tarmac" || puddleType === "mud"));
      out.inBumpZone = roughIntensity > 0.12;
      out.roughIntensity = roughIntensity;
      out.bumpKind = roadBumpInfo.kind;
      out.tunnelCeilingY = inTun ? (n.cy + TUNNEL_HEIGHT) : null;
      out.tunnelHalfWidth = inTun ? tunnelHW : null;
      if (inTun) {
        out._tc.x = n.cx; out._tc.z = n.cz;
        out._tr.x = n.node.right.x; out._tr.z = n.node.right.z;
        out.tunnelCenter = out._tc;
        out.tunnelRight = out._tr;
      } else {
        out.tunnelCenter = null;
        out.tunnelRight = null;
      }
      return out;
    }

    // --------------------------------------------------------
    // CONSTRUCCIÓN DE GEOMETRÍA 3D DEL TRAMO
    // --------------------------------------------------------
    var group = new THREE.Group();
    group.name = "StageV2Pro_" + stageDef.id;

    // 1. TERRENO POR CHUNKS DISPERSOS (180m x 180m @ 9.0m/celda) + Culling Dinámico a 520m
    //    Permite tramos de 5 a 8+ km con 60 FPS constantes y 0 grietas entre chunks!
    var isAlpineFaceted = (country.id === "sweden" || country.id === "spain");
    // DoubleSide evita caras inferiores invisibles/transparentes del terreno desde cualquier ángulo!
    // v5.23 — En celular, terreno mate (roughness 0.97 = cero brillo especular) usa MeshLambertMaterial + FrontSide (4x más rápido en Adreno/Mali!)
    var terrainMat = isMobStage
      ? new THREE.MeshLambertMaterial({
          map: textures.grass,
          vertexColors: true,
          side: THREE.FrontSide
        })
      : new THREE.MeshStandardMaterial({
          map: textures.grass,
          vertexColors: true,
          roughness: 0.97,
          flatShading: isAlpineFaceted,
          side: THREE.DoubleSide
        });
    var tTint = country.terrainTint, sTint = country.shoulderTint;
    // [mancha oscura, mancha clara] como multiplicadores RGB del color base del terreno
    var GROUND_PATCHES = {
      circuit:   [[0.88, 0.96, 0.86], [1.06, 1.12, 1.00]],   // césped de autódromo cuidado (sin barro ni pasto seco)
      finland:   [[0.74, 0.86, 0.70], [1.16, 1.08, 0.84]],   // musgo y arándano / pasto seco de verano
      sweden:    [[0.93, 0.95, 1.00], [1.05, 1.04, 1.02]],   // nieve en sombra / nieve venteada
      spain:     [[0.82, 0.90, 0.74], [1.14, 1.04, 0.86]],   // matorral / tierra ocre seca
      monaco:    [[0.80, 0.84, 0.86], [1.12, 1.10, 1.06]],   // pizarra húmeda / pasto helado
      argentina: [[0.80, 0.84, 0.68], [1.18, 1.10, 0.82]],   // monte bajo / pajonal dorado
      uk:        [[0.68, 0.82, 0.64], [1.08, 1.06, 0.78]],   // musgo húmedo galés / helecho seco
      japan:     [[0.66, 0.84, 0.66], [1.04, 1.12, 0.84]],   // sotobosque húmedo / cedro esmeralda
      usa:       [[0.74, 0.84, 0.66], [1.16, 1.08, 0.80]],   // pinocha oscura / pradera de montaña
      australia: [[0.84, 0.72, 0.62], [1.18, 0.96, 0.76]],   // tierra roja oscura / ocre seco del outback
      greece:    [[0.82, 0.80, 0.70], [1.18, 1.12, 0.94]],   // roca caliza / tierra árida seca
      germany:   [[0.74, 0.88, 0.66], [1.16, 1.12, 0.78]],   // viñedo verde / campos dorados de cosecha
      portugal:  [[0.82, 0.78, 0.64], [1.16, 1.04, 0.78]],   // tierra ocre / pasto seco de Fafe
      italy:     [[0.82, 0.78, 0.66], [1.18, 1.10, 0.86]]    // roca caliza / tierra seca de Cerdeña
    };

    // Detectar qué tiles (tx, tz) toca el spline (+1 tile de margen alrededor = ~360m por lado)
    var tileSet = {};
    var tileList = [];
    for (var pIdx = 0; pIdx < pts.length; pIdx += 3) {
      var pt = pts[pIdx].pos;
      var tx0 = Math.floor(pt.x / TILE_SIZE);
      var tz0 = Math.floor(pt.z / TILE_SIZE);
      for (var ox = -1; ox <= 1; ox++) {
        for (var oz = -1; oz <= 1; oz++) {
          var tk = (tx0 + ox) + "_" + (tz0 + oz);
          if (!tileSet[tk]) {
            tileSet[tk] = true;
            tileList.push([tx0 + ox, tz0 + oz]);
          }
        }
      }
      if (pIdx + 3 >= pts.length && pIdx !== pts.length - 1) pIdx = pts.length - 4;
    }
    // Garantizar tiles de terreno completos alrededor de cada rotonda Y a lo largo de los 380m de cada camino continuo!
    for (var rbTi = 0; rbTi < roundabouts.length; rbTi++) {
      var rbTx0 = Math.floor(roundabouts[rbTi].cx / TILE_SIZE);
      var rbTz0 = Math.floor(roundabouts[rbTi].cz / TILE_SIZE);
      for (var rox = -2; rox <= 2; rox++) {
        for (var roz = -2; roz <= 2; roz++) {
          var rtk = (rbTx0 + rox) + "_" + (rbTz0 + roz);
          if (!tileSet[rtk]) {
            tileSet[rtk] = true;
            tileList.push([rbTx0 + rox, rbTz0 + roz]);
          }
        }
      }
    }
    for (var cbI = 0; cbI < carvedBranches.length; cbI++) {
      var cbPts = carvedBranches[cbI].pts;
      for (var cpI = 0; cpI < cbPts.length; cpI += 4) {
        var btx = Math.floor(cbPts[cpI].x / TILE_SIZE);
        var btz = Math.floor(cbPts[cpI].z / TILE_SIZE);
        for (var box = -1; box <= 1; box++) {
          for (var boz = -1; boz <= 1; boz++) {
            var btk = (btx + box) + "_" + (btz + boz);
            if (!tileSet[btk]) {
              tileSet[btk] = true;
              tileList.push([btx + box, btz + boz]);
            }
          }
        }
      }
    }

    // Filtro Gaussiano 2D separable [1, 2, 1]/4 con padding PAD=1 por tile:
    // Suaviza crestas y valles lejanos sin aplanar los taludes encajonados pegados a la ruta!
    var PAD = 1;
    var G_N = TILE_SEGS + 1 + PAD * 2;
    var CELL_W = TILE_SIZE / TILE_SEGS;

    var myTerrainTiles = [];
    activeTerrainTiles = myTerrainTiles;
    for (var ti = 0; ti < tileList.length; ti++) {
      var tx = tileList[ti][0], tz = tileList[ti][1];
      var tOriginX = tx * TILE_SIZE;
      var tOriginZ = tz * TILE_SIZE;
      var tCenterX = tOriginX + TILE_SIZE * 0.5;
      var tCenterZ = tOriginZ + TILE_SIZE * 0.5;

      var rawGrid = new Float32Array(G_N * G_N);
      for (var gz = 0; gz < G_N; gz++) {
        var wz = tOriginZ + (gz - PAD) * CELL_W;
        for (var gx = 0; gx < G_N; gx++) {
          var wx = tOriginX + (gx - PAD) * CELL_W;
          rawGrid[gz * G_N + gx] = getRawTerrainElevation(wx, wz);
        }
      }

      var tmpGrid = new Float32Array(G_N * G_N);
      var smGrid  = new Float32Array(G_N * G_N);
      for (var rz = 0; rz < G_N; rz++) {
        var rowOff = rz * G_N;
        for (var rx = 0; rx < G_N; rx++) {
          var x1 = Math.max(0, rx - 1), x3 = Math.min(G_N - 1, rx + 1);
          tmpGrid[rowOff + rx] = (rawGrid[rowOff + x1] + rawGrid[rowOff + rx] * 2 + rawGrid[rowOff + x3]) * 0.25;
        }
      }
      for (var cz = 0; cz < G_N; cz++) {
        var z1 = Math.max(0, cz - 1) * G_N, z2 = cz * G_N, z3 = Math.min(G_N - 1, cz + 1) * G_N;
        for (var cx = 0; cx < G_N; cx++) {
          smGrid[z2 + cx] = (tmpGrid[z1 + cx] + tmpGrid[z2 + cx] * 2 + tmpGrid[z3 + cx]) * 0.25;
        }
      }

      var tileGeo = new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE, TILE_SEGS, TILE_SEGS);
      tileGeo.rotateX(-Math.PI / 2);
      var posAttr = tileGeo.attributes.position;
      var uvAttr  = tileGeo.attributes.uv;
      var vCols   = new Float32Array(posAttr.count * 3);
      var finalHeights = new Float32Array((TILE_SEGS + 1) * (TILE_SEGS + 1));
      var vertInTun = (tunnels.length > 0) ? new Uint8Array((TILE_SEGS + 1) * (TILE_SEGS + 1)) : null;
      var vertUnderRoad = (!isCircuitStage) ? new Uint8Array((TILE_SEGS + 1) * (TILE_SEGS + 1)) : null;
      var vTunPadU = (tunnels.length > 0) ? (Math.max(4.5, CELL_W * 0.80) / Math.max(200, totalLength)) : 0;

      var rowStrideT = TILE_SEGS + 1;
      for (var iz = 0; iz <= TILE_SEGS; iz++) {
        for (var ix = 0; ix <= TILE_SEGS; ix++) {
          var vi = iz * rowStrideT + ix;
          var vx = posAttr.getX(vi) + tCenterX;
          var vz = posAttr.getZ(vi) + tCenterZ;
          posAttr.setX(vi, vx);
          posAttr.setZ(vi, vz);
          uvAttr.setXY(vi, vx * 0.014, vz * 0.014);

          var n = findNearestGlobal(vx, vz);
          var rawY = rawGrid[(iz + PAD) * G_N + (ix + PAD)];
          var gY   = smGrid[(iz + PAD) * G_N + (ix + PAD)];

          var locCorrV = (n.node.halfWidth || roadHW) + shoulderW;
          var smoothBlend = (isInTunnel(n.u, 0.010) || isInBridge(n.u, 0.006))
            ? smoothstep(locCorrV + 8.0, locCorrV + 28.0, n.dist)
            : smoothstep(locCorrV + 7.5, locCorrV + 24.0, n.dist);
          var vy = rawY * (1.0 - smoothBlend) + gY * smoothBlend;

          posAttr.setY(vi, vy);
          finalHeights[vi] = vy;
          if (vertInTun && n.dist < tunnelHW + 0.65 && isInTunnel(n.u, vTunPadU)) vertInTun[vi] = 1;
          if (vertUnderRoad && n.dist <= locCorrV - 0.25 && !isInBridge(n.u, 0.015) && !isInRoundabout(n.u, 0.035) && !isInTunnel(n.u, 0.010)) vertUnderRoad[vi] = 1;

          // Pendiente geológica exacta en este vértice usando rawGrid con PAD=1 (O(1) sin lecturas extra!)
          var gIx = ix + PAD, gIz = iz + PAD;
          var dhX = (rawGrid[gIz * G_N + (gIx + 1)] - rawGrid[gIz * G_N + (gIx - 1)]) / (2.0 * CELL_W);
          var dhZ = (rawGrid[(gIz + 1) * G_N + gIx] - rawGrid[(gIz - 1) * G_N + gIx]) / (2.0 * CELL_W);
          var slopeMag = Math.hypot(dhX, dhZ);

          // v6.2.30 — Paso 2: romper el borde recto y la banquina pareja con ruido multifrecuencia en vertex colors
          var tSeedV = stageDef.seed || 77;
          var edgeJit = isCircuitStage ? 0.0
            : (fbm2D(vx * 0.046 + 7.1, vz * 0.046 - 13.4, tSeedV + 61.0, 2) * 5.8
              + fbm2D(vx * 0.115 - 5.3, vz * 0.115 + 9.2, tSeedV + 89.0, 1) * 2.5);
          var nearF = clamp01(1.0 - Math.max(0.0, n.dist + edgeJit - 3.2) / 20.5);
          var gNoise = fbm2D(vx * 0.012, vz * 0.012, tSeedV + 21.0, 3);
          var gStrata = ridged2D(vx * 0.024, vz * 0.024, tSeedV + 37.0, 2);
          var detailN = fbm2D(vx * 0.068 - 11.2, vz * 0.068 + 19.7, tSeedV + 103.0, 2);
          // Bandas horizontales sutiles de estratificación rocosa dependientes de la altura real `vy`
          var strataBand = 0.90 + 0.16 * Math.sin(vy * 0.85 + gNoise * 2.5);
          var shade  = 0.84 + gNoise * 0.16 + (gStrata - 0.5) * 0.12 + detailN * 0.06;
          var meadowWarm = gNoise * 0.08;

          var cr = (tTint[0] * (1 - nearF) + sTint[0] * nearF) * (shade + meadowWarm);
          var cg = (tTint[1] * (1 - nearF) + sTint[1] * nearF) * (shade + (gStrata - 0.5) * 0.06);
          var cb = (tTint[2] * (1 - nearF) + sTint[2] * nearF) * (shade - meadowWarm * 0.6);

          // Mezcla local de tierra, grava y pasto amarillento en la franja cercana al camino (excepto nieve y circuitos)
          if (!isCircuitStage && country.id !== "sweden" && nearF > 0.02) {
            var dryT = smoothstep(-0.26, 0.30, detailN + edgeJit * 0.04);
            var dampT = smoothstep(0.18, 0.55, -detailN);
            var mixN = nearF * 0.52;
            var dr = 1.0 + 0.15 * dryT - 0.20 * dampT;
            var dg = 1.0 + 0.09 * dryT - 0.22 * dampT;
            var db = 1.0 - 0.24 * dryT - 0.24 * dampT;
            cr *= 1.0 + (dr - 1.0) * mixN;
            cg *= 1.0 + (dg - 1.0) * mixN;
            cb *= 1.0 + (db - 1.0) * mixN;
          }

          // Manchas grandes de suelo por país (ahora también suavizan la transición cercana al camino)
          var patchN = fbm2D(vx * 0.0115 + 31.0, vz * 0.0115 - 17.0, tSeedV + 53.0, 2);
          var patchT = smoothstep(-0.22, 0.26, patchN);
          var patchAmt = (0.28 + 0.72 * (1.0 - nearF)) * (0.55 + 0.45 * clamp01(n.dist / 60.0));
          var pal = GROUND_PATCHES[country.id] || GROUND_PATCHES.finland;
          cr *= 1.0 + ((pal[0][0] + (pal[1][0] - pal[0][0]) * patchT) - 1.0) * patchAmt;
          cg *= 1.0 + ((pal[0][1] + (pal[1][1] - pal[0][1]) * patchT) - 1.0) * patchAmt;
          cb *= 1.0 + ((pal[0][2] + (pal[1][2] - pal[0][2]) * patchT) - 1.0) * patchAmt;

          // Sombreado geológico por pendiente + altura + región (expone roca viva en paredones y taludes!)
          var relH = vy - n.cy;
          var slopeJit = (gStrata - 0.5) * 0.12 + detailN * 0.06;
          var effSlope = slopeMag + slopeJit;
          if (isInBridgeRiver(vx, vz, 7.5)) {
            // Grava y canto rodado húmedo en lechos y riberas
            cr = cr * 0.42 + 0.40 * 0.58;
            cg = cg * 0.42 + 0.37 * 0.58;
            cb = cb * 0.42 + 0.31 * 0.58;
          } else if (isCircuitStage) {
            if (effSlope > 0.52) {
              var rcC = clamp01((effSlope - 0.52) / 0.45) * 0.50;
              cr = cr * (1 - rcC) + (0.38 * strataBand) * rcC;
              cg = cg * (1 - rcC) + (0.39 * strataBand) * rcC;
              cb = cb * (1 - rcC) + (0.36 * strataBand) * rcC;
            }
          } else if (country.id === "argentina") {
            // Córdoba: granito rosado/grisáceo en pendientes fuertes y cortes + sombra en quebradas
            var rockFaceA = clamp01((effSlope - 0.30) / 0.42);
            var highRockA = clamp01((relH - 4.0) / 14.0) * 0.45;
            var granMix = Math.min(0.88, Math.max(rockFaceA * 0.88, highRockA));
            cr = cr * (1 - granMix) + (0.49 * strataBand) * granMix;
            cg = cg * (1 - granMix) + (0.44 * strataBand) * granMix;
            cb = cb * (1 - granMix) + (0.37 * strataBand) * granMix;
            if (relH < -5.5) { cr *= 0.80; cg *= 0.84; cb *= 0.78; }
          } else if (country.id === "greece" || country.id === "italy") {
            // Mediterráneo árido (Grecia / Cerdeña): caliza curtida ocre-grisácea (sin aspecto tiza/blanco)
            var rockFaceG = clamp01((effSlope - 0.30) / 0.42);
            var highRockG = clamp01((relH - 4.5) / 15.0) * 0.38;
            var gMix = Math.min(0.86, Math.max(rockFaceG * 0.84, highRockG));
            cr = cr * (1 - gMix) + (0.50 * strataBand) * gMix;
            cg = cg * (1 - gMix) + (0.46 * strataBand) * gMix;
            cb = cb * (1 - gMix) + (0.38 * strataBand) * gMix;
            if (relH < -5.5) { cr *= 0.82; cg *= 0.83; cb *= 0.78; }
          } else if (country.id === "portugal" || country.id === "australia") {
            // Granito terroso / pizarra rojiza en taludes
            var rockFaceP = clamp01((effSlope - 0.32) / 0.44) * 0.82;
            var isAu = (country.id === "australia");
            if (rockFaceP > 0.04) {
              cr = cr * (1 - rockFaceP) + ((isAu ? 0.46 : 0.47) * strataBand) * rockFaceP;
              cg = cg * (1 - rockFaceP) + ((isAu ? 0.34 : 0.40) * strataBand) * rockFaceP;
              cb = cb * (1 - rockFaceP) + ((isAu ? 0.25 : 0.32) * strataBand) * rockFaceP;
            }
          } else if (country.id === "monaco") {
            // Alpes Marítimos: roca pizarra/caliza oscura en paredones escarpados + parches de nieve en repisas altas
            var rockFaceM = clamp01((effSlope - 0.32) / 0.42);
            var snowShelfM = clamp01((relH - 3.5) / 10.0) * (1.0 - rockFaceM * 0.75);
            if (rockFaceM > 0.04) {
              var rM = rockFaceM * 0.86;
              cr = cr * (1 - rM) + (0.34 * strataBand) * rM;
              cg = cg * (1 - rM) + (0.36 * strataBand) * rM;
              cb = cb * (1 - rM) + (0.41 * strataBand) * rM;
            }
            if (snowShelfM > 0.05 && n.dist > roadHW + 5) {
              var sM = snowShelfM * 0.78;
              cr = cr * (1 - sM) + 0.84 * sM; cg = cg * (1 - sM) + 0.89 * sM; cb = cb * (1 - sM) + 0.95 * sM;
            }
          } else if (country.id === "spain") {
            // España mediterránea: roca caliza curtida en taludes y túneles + tierra rojiza ocre en bancales secos
            var rockFaceE = clamp01((effSlope - 0.34) / 0.44);
            var limeMix = Math.min(0.86, Math.max(rockFaceE * 0.84, isInTunnel(n.u, 0.005) ? 0.65 : 0));
            cr = cr * (1 - limeMix) + (0.54 * strataBand) * limeMix;
            cg = cg * (1 - limeMix) + (0.49 * strataBand) * limeMix;
            cb = cb * (1 - limeMix) + (0.41 * strataBand) * limeMix;
            if (slopeMag < 0.25 && gNoise > 0.15) { cr *= 1.07; cg *= 0.98; cb *= 0.88; }
          } else if (country.id === "sweden") {
            // Suecia: nieve limpia en lomas suaves, roca gris azulada asomando en pendientes muy fuertes
            var rockFaceS = clamp01((effSlope - 0.42) / 0.46) * 0.76;
            if (rockFaceS > 0.05 && n.dist > roadHW + 6) {
              cr = cr * (1 - rockFaceS) + (0.32 * strataBand) * rockFaceS;
              cg = cg * (1 - rockFaceS) + (0.38 * strataBand) * rockFaceS;
              cb = cb * (1 - rockFaceS) + (0.46 * strataBand) * rockFaceS;
            } else if (relH < -5.0) {
              cr *= 0.82; cg *= 0.88; cb *= 0.96;
            }
          } else {
            // Finlandia / Gales / Japón / EE.UU. / Alemania: granito musgoso oscuro en taludes pronunciados
            var rockFaceF = clamp01((effSlope - 0.34) / 0.44) * 0.78;
            if (rockFaceF > 0.04) {
              cr = cr * (1 - rockFaceF) + (0.35 * strataBand) * rockFaceF;
              cg = cg * (1 - rockFaceF) + (0.37 * strataBand) * rockFaceF;
              cb = cb * (1 - rockFaceF) + (0.33 * strataBand) * rockFaceF;
            } else if (relH < -4.5) {
              cr *= 0.78; cg *= 0.88; cb *= 0.82;
            }
          }
          vCols[vi * 3]     = Math.max(0.04, Math.min(1.15, cr));
          vCols[vi * 3 + 1] = Math.max(0.04, Math.min(1.15, cg));
          vCols[vi * 3 + 2] = Math.max(0.04, Math.min(1.15, cb));
        }
      }
      smoothedTileHeights[tx + "_" + tz] = finalHeights;

      // Recorte quirúrgico de terreno en túneles y triángulos 100% cubiertos bajo calzada+banquina (v6.2.40)
      if (tunnels.length > 0 || vertUnderRoad) {
        var hasTunCut = tunnels.length > 0;
        var portalCutU = Math.max(8.5, CELL_W * 1.25) / Math.max(200, totalLength);
        var bodyCutPadU = Math.max(5.5, CELL_W * 0.90) / Math.max(200, totalLength);
        var portalLatMax = tunnelHW + Math.max(2.6, CELL_W * 0.42);
        var bodyLatMax = tunnelHW + Math.max(3.2, CELL_W * 0.45);
        var oldIdx = tileGeo.index.array;
        var filteredIdx = [];
        var tileCutMask = null;
        var anyCut = false;
        for (var tt = 0; tt < oldIdx.length; tt += 3) {
          var ia = oldIdx[tt], ib = oldIdx[tt + 1], ic = oldIdx[tt + 2];
          var allUnder = !!(vertUnderRoad && vertUnderRoad[ia] && vertUnderRoad[ib] && vertUnderRoad[ic]);
          if (!hasTunCut && !allUnder) {
            filteredIdx.push(ia, ib, ic);
            continue;
          }
          var cxT = (posAttr.getX(ia) + posAttr.getX(ib) + posAttr.getX(ic)) / 3;
          var czT = (posAttr.getZ(ia) + posAttr.getZ(ib) + posAttr.getZ(ic)) / 3;
          var cn = findNearestGlobal(cxT, czT);
          var cutTri = false;
          var isTunTriCut = false;
          if (hasTunCut) {
            var maxY = Math.max(posAttr.getY(ia), posAttr.getY(ib), posAttr.getY(ic));
            var minY = Math.min(posAttr.getY(ia), posAttr.getY(ib), posAttr.getY(ic));
            var hasVertInside = !!(vertInTun && (vertInTun[ia] || vertInTun[ib] || vertInTun[ic]));
            if ((cn.dist < portalLatMax || hasVertInside) && isNearPortal(cn.u, portalCutU)) {
              if (maxY > cn.cy + 0.14 && minY < cn.cy + TUNNEL_HEIGHT + 2.6) { cutTri = true; isTunTriCut = true; }
            }
            if (!cutTri) {
              var tunC = getTunnelAt(cn.u, bodyCutPadU);
              if (tunC && tunC.style !== "avalanche_gallery") {
                if ((cn.dist < bodyLatMax || hasVertInside) && maxY > cn.cy + 0.14 && minY < cn.cy + TUNNEL_HEIGHT + 2.6) { cutTri = true; isTunTriCut = true; }
              } else if (tunC && tunC.style === "avalanche_gallery") {
                if ((cn.dist < tunnelHW + 2.6 || hasVertInside) && maxY > cn.cy + 0.14 && minY < cn.cy + TUNNEL_HEIGHT + 2.2) { cutTri = true; isTunTriCut = true; }
              }
            }
          }
          if (!cutTri && allUnder && cn) {
            var cnCorr = (cn.node.halfWidth || roadHW) + shoulderW;
            if (cn.dist <= cnCorr - 0.15 && !isInBridge(cn.u, 0.015) && !isInRoundabout(cn.u, 0.035) && !isInTunnel(cn.u, 0.010)) {
              cutTri = true;
            }
          }
          if (cutTri) {
            anyCut = true;
            if (isTunTriCut) {
              if (!tileCutMask) tileCutMask = new Uint8Array(TILE_SEGS * TILE_SEGS);
              var qIx = Math.max(0, Math.min(TILE_SEGS - 1, Math.floor(((cxT - tOriginX) / TILE_SIZE) * TILE_SEGS)));
              var qIz = Math.max(0, Math.min(TILE_SEGS - 1, Math.floor(((czT - tOriginZ) / TILE_SIZE) * TILE_SEGS)));
              tileCutMask[qIz * TILE_SEGS + qIx] = 1;
            }
            continue;
          }
          filteredIdx.push(ia, ib, ic);
        }
        if (anyCut) tileGeo.setIndex(filteredIdx);
        if (tileCutMask) cutTerrainCells[tx + "_" + tz] = tileCutMask;
      }

      // v5.36 — Falda exterior profunda anclada por debajo del horizonte (64m afuera, hasta minTrackYAll - 68m):
      // Elimina al 100% los bordes de terreno flotando en el cielo!
      var borderSides = [
        { hasN: !!tileSet[(tx - 1) + "_" + tz], edge: "left",   ox: -64, oz:   0 },
        { hasN: !!tileSet[(tx + 1) + "_" + tz], edge: "right",  ox:  64, oz:   0 },
        { hasN: !!tileSet[tx + "_" + (tz - 1)], edge: "top",    ox:   0, oz: -64 },
        { hasN: !!tileSet[tx + "_" + (tz + 1)], edge: "bottom", ox:   0, oz:  64 }
      ];
      var skirtFloorY = (isFinite(minTrackYAll) ? minTrackYAll : 0) - 68.0;
      var skirtPos = [], skirtUv = [], skirtCol = [], skirtIdx = [], skVc = 0;
      var hasLeftN = borderSides[0].hasN, hasRightN = borderSides[1].hasN;
      var hasTopN  = borderSides[2].hasN, hasBotN   = borderSides[3].hasN;

      function pushSkirtQuad(ax, ay, az, bx, by, bz, cxQ, cyQ, czQ, dxQ, dyQ, dzQ, cA, cB, cC, cD, flipW) {
        skirtPos.push(ax, ay, az, bx, by, bz, cxQ, cyQ, czQ, dxQ, dyQ, dzQ);
        skirtUv.push(ax * 0.014, az * 0.014, bx * 0.014, bz * 0.014, cxQ * 0.014, czQ * 0.014, dxQ * 0.014, dzQ * 0.014);
        skirtCol.push(cA[0], cA[1], cA[2], cB[0], cB[1], cB[2], cC[0], cC[1], cC[2], cD[0], cD[1], cD[2]);
        if (flipW) skirtIdx.push(skVc, skVc + 2, skVc + 1, skVc + 1, skVc + 2, skVc + 3);
        else       skirtIdx.push(skVc, skVc + 1, skVc + 2, skVc + 1, skVc + 3, skVc + 2);
        skVc += 4;
      }

      for (var bs = 0; bs < borderSides.length; bs++) {
        if (borderSides[bs].hasN) continue;
        var bInfo = borderSides[bs];
        var ed = bInfo.edge;
        for (var e = 0; e < TILE_SEGS; e++) {
          var iA, iB;
          if (ed === "top")         { iA = e; iB = e + 1; }
          else if (ed === "bottom") { iA = TILE_SEGS * rowStrideT + e; iB = TILE_SEGS * rowStrideT + e + 1; }
          else if (ed === "left")   { iA = e * rowStrideT; iB = (e + 1) * rowStrideT; }
          else                      { iA = e * rowStrideT + TILE_SEGS; iB = (e + 1) * rowStrideT + TILE_SEGS; }

          var ax = posAttr.getX(iA), ay = posAttr.getY(iA), az = posAttr.getZ(iA);
          var bx = posAttr.getX(iB), by = posAttr.getY(iB), bz = posAttr.getZ(iB);
          var dropAy = Math.min(ay - 48.0, skirtFloorY);
          var dropBy = Math.min(by - 48.0, skirtFloorY);
          var colA = [vCols[iA * 3], vCols[iA * 3 + 1], vCols[iA * 3 + 2]];
          var colB = [vCols[iB * 3], vCols[iB * 3 + 1], vCols[iB * 3 + 2]];
          var colC = [colA[0] * 0.82, colA[1] * 0.82, colA[2] * 0.82];
          var colD = [colB[0] * 0.82, colB[1] * 0.82, colB[2] * 0.82];
          // v5.39 — Winding CCW verificado: normales apuntando ARRIBA (+Y) y AFUERA en los 4 bordes (100% visible con FrontSide en móvil!)
          var flipEd = (ed === "bottom" || ed === "left");
          pushSkirtQuad(ax, ay, az, bx, by, bz, ax + bInfo.ox, dropAy, az + bInfo.oz, bx + bInfo.ox, dropBy, bz + bInfo.oz, colA, colB, colC, colD, flipEd);
        }
      }

      // v5.39 — Rellenar las 4 esquinas exteriores donde dos faldas se juntan (0 huecos triangulares de 64x64m, normales +Y verificadas!)
      var cornerDefs = [
        { ok: !hasTopN && !hasLeftN,  idx: 0,                                 ox: -64, oz: -64, flip: true  },
        { ok: !hasTopN && !hasRightN, idx: TILE_SEGS,                         ox:  64, oz: -64, flip: false },
        { ok: !hasBotN && !hasLeftN,  idx: TILE_SEGS * rowStrideT,            ox: -64, oz:  64, flip: false },
        { ok: !hasBotN && !hasRightN, idx: TILE_SEGS * rowStrideT + TILE_SEGS, ox: 64, oz:  64, flip: true  }
      ];
      for (var cdI = 0; cdI < cornerDefs.length; cdI++) {
        var cd = cornerDefs[cdI];
        if (!cd.ok) continue;
        var kx = posAttr.getX(cd.idx), ky = posAttr.getY(cd.idx), kz = posAttr.getZ(cd.idx);
        var kDrop = Math.min(ky - 48.0, skirtFloorY);
        var kcTop = [vCols[cd.idx * 3], vCols[cd.idx * 3 + 1], vCols[cd.idx * 3 + 2]];
        var kcBot = [kcTop[0] * 0.82, kcTop[1] * 0.82, kcTop[2] * 0.82];
        pushSkirtQuad(kx, ky, kz, kx + cd.ox, kDrop, kz, kx, kDrop, kz + cd.oz, kx + cd.ox, kDrop, kz + cd.oz, kcTop, kcBot, kcBot, kcBot, cd.flip);
      }

      tileGeo.setAttribute("color", new THREE.BufferAttribute(vCols, 3));
      tileGeo.computeVertexNormals();
      tileGeo.computeBoundingSphere();

      var tileMesh = new THREE.Mesh(tileGeo, terrainMat);
      tileMesh.receiveShadow = true;
      var hasSkirt = (skirtPos.length > 0);
      if (hasSkirt) {
        var skGeo = new THREE.BufferGeometry();
        skGeo.setAttribute("position", new THREE.Float32BufferAttribute(skirtPos, 3));
        skGeo.setAttribute("uv", new THREE.Float32BufferAttribute(skirtUv, 2));
        skGeo.setAttribute("color", new THREE.Float32BufferAttribute(skirtCol, 3));
        skGeo.setIndex(skirtIdx);
        skGeo.computeVertexNormals();
        var skMesh = new THREE.Mesh(skGeo, terrainMat);
        freezeStaticMesh(skMesh);
        tileMesh.add(skMesh);
      }
      freezeStaticMesh(tileMesh);
      group.add(tileMesh);
      var tSph = tileGeo.boundingSphere ? tileGeo.boundingSphere.clone() : new THREE.Sphere(new THREE.Vector3(tCenterX, 0, tCenterZ), TILE_SIZE * 0.85);
      tSph.radius += hasSkirt ? 82.0 : 28.0;
      myTerrainTiles.push({ mesh: tileMesh, cx: tCenterX, cz: tCenterZ, sphere: tSph });
    }

    // 2. Cinta de Carretera 3-bandas (Borde Izq -> Centro Bombeado -> Borde Der) con Peralte, Ancho Variable y Parches
    var roadPos = [], roadUvs = [], roadCols = [], roadIdx = [], vc = 0;
    var shPos = [], shUvs = [], shCols = [], shIdx = [], svc = 0;
    var vgPos = [], vgUvs = [], vgCols = [], vgIdx = [], vgc = 0;
    var _edgeSeed = stageDef.seed || 77;
    var _edgeUseNoise = !isCircuitStage;
    var _edgeIsSnow = (country.id === "sweden");
    var _edgeIsUrban = !!isUrbanStage;
    function pushShoulderVertexCol(arr, x, z, isOuter) {
      if (!_edgeUseNoise) { arr.push(1.0, 1.0, 1.0); return; }
      var nA = fbm2D(x * 0.062 + 3.7, z * 0.062 - 8.1, _edgeSeed + 131.0, 2);
      var nB = fbm2D(x * 0.165 - 14.2, z * 0.165 + 5.9, _edgeSeed + 157.0, 1);
      var k = isOuter ? 1.0 : 0.48;
      if (_edgeIsSnow) {
        var sv = 0.94 + (nA * 0.08 + nB * 0.04) * k;
        arr.push(sv * 0.98, sv, Math.min(1.08, sv * 1.03));
      } else if (_edgeIsUrban) {
        var uv = 0.95 + (nA * 0.07 + nB * 0.04) * k;
        arr.push(uv, uv, uv);
      } else {
        var dry = smoothstep(-0.22, 0.34, nA + nB * 0.35) * k;
        var dark = smoothstep(0.14, 0.56, -nA) * k;
        var r = 0.96 + 0.14 * dry - 0.22 * dark + nB * 0.04 * k;
        var g = 0.95 + 0.10 * dry - 0.23 * dark + nB * 0.03 * k;
        var b = 0.92 - 0.22 * dry - 0.24 * dark - nB * 0.03 * k;
        arr.push(Math.max(0.58, Math.min(1.16, r)), Math.max(0.56, Math.min(1.14, g)), Math.max(0.50, Math.min(1.10, b)));
      }
    }
    function pushVergeVertexCol(arr, x, z, isOuter, slopeEst) {
      if (!_edgeUseNoise) { arr.push(1.0, 1.0, 1.0); return; }
      var nA = fbm2D(x * 0.062 + 3.7, z * 0.062 - 8.1, _edgeSeed + 131.0, 2);
      var nB = fbm2D(x * 0.145 + 9.4, z * 0.145 - 6.3, _edgeSeed + 173.0, 1);
      if (_edgeIsSnow) {
        var sv = 0.92 + nA * 0.10 + nB * 0.04;
        var rkS = isOuter ? clamp01((slopeEst - 0.48) / 0.50) * 0.55 : 0.0;
        arr.push(sv * (1 - rkS) + 0.44 * rkS, sv * (1 - rkS) + 0.48 * rkS, Math.min(1.08, sv * 1.03) * (1 - rkS) + 0.56 * rkS);
      } else {
        var dry = smoothstep(-0.20, 0.32, nA + nB * 0.30);
        var dark = smoothstep(0.16, 0.54, -nA);
        var r = 0.96 + 0.16 * dry - 0.20 * dark + nB * 0.05;
        var g = 0.96 + 0.10 * dry - 0.18 * dark + nB * 0.04;
        var b = 0.90 - 0.22 * dry - 0.20 * dark - nB * 0.03;
        if (isOuter && slopeEst > 0.38) {
          var rk = clamp01((slopeEst - 0.38) / 0.45) * 0.62;
          r = r * (1 - rk) + 0.62 * rk;
          g = g * (1 - rk) + 0.60 * rk;
          b = b * (1 - rk) + 0.56 * rk;
        }
        arr.push(Math.max(0.55, Math.min(1.18, r)), Math.max(0.55, Math.min(1.16, g)), Math.max(0.48, Math.min(1.12, b)));
      }
    }

    var myStageCullChunks = [];
    activeStageCullChunks = myStageCullChunks;
    var nRibbonChunks = Math.max(1, Math.round(totalLength / 350.0));
    var segsPerRibbon = Math.max(16, Math.ceil((pts.length - 1) / nRibbonChunks));
    var roadChunkData = [], shChunkData = [], vgChunkData = [];
    function getRChunk(arr, idx) {
      if (!arr[idx]) arr[idx] = { pos: [], uvs: [], cols: [], idx: [], vc: 0 };
      return arr[idx];
    }

    for (var i = 0; i < pts.length - 1; i++) {
      var rci = Math.floor(i / segsPerRibbon);
      var rcD = getRChunk(roadChunkData, rci);
      var scD = getRChunk(shChunkData, rci);
      var vcD = getRChunk(vgChunkData, rci);
      var a = pts[i], b = pts[i + 1];
      var aHW = a.halfWidth || roadHW;
      var bHW = b.halfWidth || roadHW;

      var alx = a.pos.x - a.right.x * aHW, alz = a.pos.z - a.right.z * aHW;
      var arx = a.pos.x + a.right.x * aHW, arz = a.pos.z + a.right.z * aHW;
      var blx = b.pos.x - b.right.x * bHW, blz = b.pos.z - b.right.z * bHW;
      var brx = b.pos.x + b.right.x * bHW, brz = b.pos.z + b.right.z * bHW;

      var aLy = evalRoadCrossY(a, -aHW), aCy = evalRoadCrossY(a, 0), aRy = evalRoadCrossY(a, aHW);
      var bLy = evalRoadCrossY(b, -bHW), bCy = evalRoadCrossY(b, 0), bRy = evalRoadCrossY(b, bHW);

      var segMidU = 0.5 * (a.u + b.u);
      var segMidX = 0.5 * (a.pos.x + b.pos.x);
      var segMidZ = 0.5 * (a.pos.z + b.pos.z);
      var insideRbRoad = false;
      var insideRbShoulder = false;
      if (roundabouts.length > 0) {
        var rbChkR = getRoundaboutNearXZ(segMidX, segMidZ, 12.0);
        if (rbChkR) {
          var dMidRb = Math.hypot(segMidX - rbChkR.cx, segMidZ - rbChkR.cz);
          var rbOutR = (rbChkR.radius || 22) + (rbChkR.ringHW || 5.4);
          if (dMidRb < rbOutR - 1.2) insideRbRoad = true;
          if (dMidRb < rbOutR + 11.5) insideRbShoulder = true;
        }
      }
      if (!isInBridge(segMidU, -0.0004) && !insideRbRoad) {
        var bVisA = evalRoadBumpOffset(a.u, a.dist || 0, 0, aHW);
        var bVisB = evalRoadBumpOffset(b.u, b.dist || 0, 0, bHW, _bumpOutB);
        var wearA = (0.91 + 0.09 * fbm2D(a.pos.x * 0.038, a.pos.z * 0.038, (stageDef.seed || 77) + 5.0, 2)) * (1.0 - bVisA.rough * 0.20);
        var wearB = (0.91 + 0.09 * fbm2D(b.pos.x * 0.038, b.pos.z * 0.038, (stageDef.seed || 77) + 5.0, 2)) * (1.0 - bVisB.rough * 0.20);
        var edgeTint = (country.surface === "tarmac") ? 0.94 : (country.surface === "snow" ? 1.03 : 0.96);
        var eJitAL = (_edgeUseNoise && !_edgeIsUrban) ? (1.0 + 0.08 * fbm2D(alx * 0.11, alz * 0.11, _edgeSeed + 19.0, 1)) : 1.0;
        var eJitAR = (_edgeUseNoise && !_edgeIsUrban) ? (1.0 + 0.08 * fbm2D(arx * 0.11, arz * 0.11, _edgeSeed + 23.0, 1)) : 1.0;
        var eJitBL = (_edgeUseNoise && !_edgeIsUrban) ? (1.0 + 0.08 * fbm2D(blx * 0.11, blz * 0.11, _edgeSeed + 19.0, 1)) : 1.0;
        var eJitBR = (_edgeUseNoise && !_edgeIsUrban) ? (1.0 + 0.08 * fbm2D(brx * 0.11, brz * 0.11, _edgeSeed + 23.0, 1)) : 1.0;

        rcD.pos.push(
          alx, aLy, alz,  a.pos.x, aCy, a.pos.z,  arx, aRy, arz,
          blx, bLy, blz,  b.pos.x, bCy, b.pos.z,  brx, bRy, brz
        );
        rcD.uvs.push(
          0, i * 0.55,  0.5, i * 0.55,  1, i * 0.55,
          0, (i + 1) * 0.55,  0.5, (i + 1) * 0.55,  1, (i + 1) * 0.55
        );
        rcD.cols.push(
          wearA * edgeTint * eJitAL, wearA * edgeTint * eJitAL, wearA * edgeTint * eJitAL,
          wearA, wearA, wearA,
          wearA * edgeTint * eJitAR, wearA * edgeTint * eJitAR, wearA * edgeTint * eJitAR,
          wearB * edgeTint * eJitBL, wearB * edgeTint * eJitBL, wearB * edgeTint * eJitBL,
          wearB, wearB, wearB,
          wearB * edgeTint * eJitBR, wearB * edgeTint * eJitBR, wearB * edgeTint * eJitBR
        );
        rcD.idx.push(
          rcD.vc, rcD.vc + 1, rcD.vc + 3,   rcD.vc + 1, rcD.vc + 4, rcD.vc + 3,
          rcD.vc + 1, rcD.vc + 2, rcD.vc + 4,   rcD.vc + 2, rcD.vc + 5, rcD.vc + 4
        );
        rcD.vc += 6;
      }

      if (!isInTunnel(a.u, -0.001) && !isInBridge(segMidU, -0.0004) && !insideRbShoulder) {
        var aOHW = aHW + shoulderW, bOHW = bHW + shoulderW;
        var aVOut = aOHW + 5.2,     bVOut = bOHW + 5.2;

        var aslx = a.pos.x - a.right.x * aOHW, aslz = a.pos.z - a.right.z * aOHW;
        var asrx = a.pos.x + a.right.x * aOHW, asrz = a.pos.z + a.right.z * aOHW;
        var bslx = b.pos.x - b.right.x * bOHW, bslz = b.pos.z - b.right.z * bOHW;
        var bsrx = b.pos.x + b.right.x * bOHW, bsrz = b.pos.z + b.right.z * bOHW;

        var aShLy = aLy - 0.10, aShRy = aRy - 0.10;
        var bShLy = bLy - 0.10, bShRy = bRy - 0.10;

        scD.pos.push(aslx, aShLy, aslz, alx, aLy - 0.008, alz, bslx, bShLy, bslz, blx, bLy - 0.008, blz);
        scD.uvs.push(0, i * 0.55, 1, i * 0.55, 0, (i + 1) * 0.55, 1, (i + 1) * 0.55);
        pushShoulderVertexCol(scD.cols, aslx, aslz, true);
        pushShoulderVertexCol(scD.cols, alx, alz, false);
        pushShoulderVertexCol(scD.cols, bslx, bslz, true);
        pushShoulderVertexCol(scD.cols, blx, blz, false);
        scD.idx.push(scD.vc, scD.vc + 1, scD.vc + 2, scD.vc + 1, scD.vc + 3, scD.vc + 2);
        scD.vc += 4;

        scD.pos.push(arx, aRy - 0.008, arz, asrx, aShRy, asrz, brx, bRy - 0.008, brz, bsrx, bShRy, bsrz);
        scD.uvs.push(0, i * 0.55, 1, i * 0.55, 0, (i + 1) * 0.55, 1, (i + 1) * 0.55);
        pushShoulderVertexCol(scD.cols, arx, arz, false);
        pushShoulderVertexCol(scD.cols, asrx, asrz, true);
        pushShoulderVertexCol(scD.cols, brx, brz, false);
        pushShoulderVertexCol(scD.cols, bsrx, bsrz, true);
        scD.idx.push(scD.vc, scD.vc + 1, scD.vc + 2, scD.vc + 1, scD.vc + 3, scD.vc + 2);
        scD.vc += 4;

        // Talud/terraplén ANCLADO a la altura real del terreno exterior (0 carreteras flotando en el aire!)
        var avlx = a.pos.x - a.right.x * aVOut, avlz = a.pos.z - a.right.z * aVOut;
        var avrx = a.pos.x + a.right.x * aVOut, avrz = a.pos.z + a.right.z * aVOut;
        var bvlx = b.pos.x - b.right.x * bVOut, bvlz = b.pos.z - b.right.z * bVOut;
        var bvrx = b.pos.x + b.right.x * bVOut, bvrz = b.pos.z + b.right.z * bVOut;

        var aVgLy = Math.min(aShLy - 0.45, getTerrainMeshElevation(avlx, avlz) - 0.85);
        var bVgLy = Math.min(bShLy - 0.45, getTerrainMeshElevation(bvlx, bvlz) - 0.85);
        var aVgRy = Math.min(aShRy - 0.45, getTerrainMeshElevation(avrx, avrz) - 0.85);
        var bVgRy = Math.min(bShRy - 0.45, getTerrainMeshElevation(bvrx, bvrz) - 0.85);

        var slAL = Math.abs(aShLy - aVgLy) / 5.2, slBL = Math.abs(bShLy - bVgLy) / 5.2;
        var slAR = Math.abs(aShRy - aVgRy) / 5.2, slBR = Math.abs(bShRy - bVgRy) / 5.2;
        vcD.pos.push(
          avlx, aVgLy, avlz,
          aslx, aShLy, aslz,
          bvlx, bVgLy, bvlz,
          bslx, bShLy, bslz
        );
        vcD.uvs.push(0, i * 0.25, 1, i * 0.25, 0, (i + 1) * 0.25, 1, (i + 1) * 0.25);
        pushVergeVertexCol(vcD.cols, avlx, avlz, true, slAL);
        pushVergeVertexCol(vcD.cols, aslx, aslz, false, 0.0);
        pushVergeVertexCol(vcD.cols, bvlx, bvlz, true, slBL);
        pushVergeVertexCol(vcD.cols, bslx, bslz, false, 0.0);
        vcD.idx.push(vcD.vc, vcD.vc + 1, vcD.vc + 2, vcD.vc + 1, vcD.vc + 3, vcD.vc + 2);
        vcD.vc += 4;

        vcD.pos.push(
          asrx, aShRy, asrz,
          avrx, aVgRy, avrz,
          bsrx, bShRy, bsrz,
          bvrx, bVgRy, bvrz
        );
        vcD.uvs.push(0, i * 0.25, 1, i * 0.25, 0, (i + 1) * 0.25, 1, (i + 1) * 0.25);
        pushVergeVertexCol(vcD.cols, asrx, asrz, false, 0.0);
        pushVergeVertexCol(vcD.cols, avrx, avrz, true, slAR);
        pushVergeVertexCol(vcD.cols, bsrx, bsrz, false, 0.0);
        pushVergeVertexCol(vcD.cols, bvrx, bvrz, true, slBR);
        vcD.idx.push(vcD.vc, vcD.vc + 1, vcD.vc + 2, vcD.vc + 1, vcD.vc + 3, vcD.vc + 2);
        vcD.vc += 4;
      }
    }

    function addChunkedRibbonMeshes(chunksArr, mat, cat) {
      var firstMesh = null;
      for (var k = 0; k < chunksArr.length; k++) {
        var cd = chunksArr[k];
        if (!cd || !cd.pos.length) continue;
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(cd.pos, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(cd.uvs, 2));
        g.setAttribute("color", new THREE.Float32BufferAttribute(cd.cols, 3));
        g.setIndex(cd.idx);
        g.computeVertexNormals();
        g.computeBoundingSphere();
        var m = new THREE.Mesh(g, mat);
        m.receiveShadow = true;
        m.frustumCulled = false;
        freezeStaticMesh(m);
        group.add(m);
        if (!firstMesh) firstMesh = m;
        var sp = g.boundingSphere;
        myStageCullChunks.push({
          mesh: m, cx: sp.center.x, cz: sp.center.z, rad: sp.radius + 10.0,
          sphere: sp.clone(), baseCast: false, category: cat || "road"
        });
      }
      return firstMesh;
    }

    // Tinte realista de calzada diferenciado por país + NormalMap PBR directo desde la carga inicial!
    var roadTintHex = 0xffffff;
    if (isUrbanStage) roadTintHex = 0xd8dee6;                    // Asfalto gris urbano realista de ciudad!
    else if (country.id === "argentina") roadTintHex = 0xf4dec2; // Ripio ocre-dorado cálido de Sierras de Córdoba
    else if (country.id === "finland") roadTintHex = 0xdcccb8;   // Tierra/grava húmeda oscura de bosque boreal
    else if (country.id === "monaco") roadTintHex = 0xdce4f0;    // Asfalto alpino frío y oscuro
    else if (country.id === "spain") roadTintHex = 0xf4eee4;     // Asfalto mediterráneo soleado
    else if (country.id === "uk") roadTintHex = 0xb8a894;        // Grava húmeda oscura y barro de Gales
    else if (country.id === "japan") roadTintHex = 0xc6cfd8;     // Asfalto húmedo oscuro de montaña japonesa
    else if (country.id === "usa") roadTintHex = 0xdcc4a6;       // Grava rojiza-ocre de bosque de Colorado
    else if (country.id === "australia") roadTintHex = 0xd9734c; // Tierra rojiza y gravilla suelta del outback!
    else if (country.id === "greece") roadTintHex = 0xebdcc0;    // Tierra rota caliza polvorienta de Grecia
    else if (country.id === "germany") roadTintHex = 0xe2e6ea;   // Asfalto estrecho europeo del Mosela
    else if (country.id === "portugal") roadTintHex = 0xdcb892;  // Grava ocre compactada de Fafe
    else if (country.id === "italy") roadTintHex = 0xe2cfb0;     // Tierra seca y grava rocosa de Cerdeña
    else if (country.id === "sweden") roadTintHex = 0xf2f7fc;    // Nieve compactada nórdica

    var pbrSetRoad = (textures.pbr && textures.pbr[country.surface]) ? textures.pbr[country.surface] : null;
    var roadMatCfg = {
      map: isCircuitStage ? createCircuitAsphaltTexture() : (textures[country.surface] || textures.gravel),
      color: isCircuitStage ? 0xffffff : roadTintHex,
      vertexColors: !isCircuitStage,
      roughness: isCircuitStage ? 1.0 : (pbrSetRoad ? pbrSetRoad.roughnessDry : (country.surface === "tarmac" ? 0.80 : (country.surface === "snow" ? 0.88 : 0.96))),
      metalness: isCircuitStage ? 0.01 : (pbrSetRoad ? pbrSetRoad.metalnessDry : 0.01),
      polygonOffset: true, polygonOffsetFactor: -1, side: THREE.DoubleSide
    };
    var isLowEndRoadInit = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile()) &&
      ((window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() !== "ULTRA" : true);
    var allowRoadNormInit = !isLowEndRoadInit && !((window.CMR.Perf && window.CMR.Perf.budget) && window.CMR.Perf.budget("normalMaps") === false);
    if (isCircuitStage) {
      if (!isLowEndRoadInit) {
        roadMatCfg.roughnessMap = createCircuitAsphaltRoughnessTexture();
        if (!isMobStage) {
          roadMatCfg.bumpMap = roadMatCfg.roughnessMap;
          roadMatCfg.bumpScale = 0.018;
        }
      }
    } else if (pbrSetRoad && !isLowEndRoadInit) {
      if (allowRoadNormInit && pbrSetRoad.normalMap) {
        roadMatCfg.normalMap = pbrSetRoad.normalMap;
        var nSc = pbrSetRoad.normalScale || 0.55;
        roadMatCfg.normalScale = new THREE.Vector2(nSc, nSc);
      }
      if (allowRoadNormInit && pbrSetRoad.roughnessMap) roadMatCfg.roughnessMap = pbrSetRoad.roughnessMap;
      // v6.2.32 — Micro-relieve estilo Spa en TODOS los tramos (reutiliza roughnessMap o albedo, 0 VRAM extra)
      if (!isMobStage) {
        roadMatCfg.bumpMap = pbrSetRoad.roughnessMap || roadMatCfg.map;
        roadMatCfg.bumpScale = (country.surface === "tarmac") ? 0.016 : ((country.surface === "snow") ? 0.018 : 0.024);
      }
    }
    var roadOrigMap = roadMatCfg.map;
    var roadOrigNormal = roadMatCfg.normalMap || null;
    var roadOrigRoughMap = roadMatCfg.roughnessMap || null;
    var roadOrigBumpMap = roadMatCfg.bumpMap || null;
    var roadOrigRough = roadMatCfg.roughness;
    var roadOrigTint = isCircuitStage ? 0xffffff : roadTintHex;
    var roadMat = new THREE.MeshStandardMaterial(roadMatCfg);
    roadMat.userData = { isRoadSurface: true };
    var roadGeo = null;
    var roadMesh = addChunkedRibbonMeshes(roadChunkData, roadMat, "road");

    var shMesh = null, shOrigMap = null, shOrigCol = 0xffffff;
    shOrigMap = isCircuitStage ? createCircuitGrassTexture() : (isUrbanStage ? textures.tarmac : ((country.id === "sweden" || country.id === "monaco") ? textures.snow : textures.gravel));
    shOrigCol = isCircuitStage ? 0xffffff
      : (isUrbanStage ? 0x8a909a
      : (country.id === "spain" ? 0xb5a388
      : (country.id === "argentina" ? 0xd0b48d
      : (country.id === "monaco" ? 0xb2bfd0
      : (country.id === "uk" ? 0x8b7e68
      : (country.id === "japan" ? 0x727b74
      : (country.id === "usa" ? 0xb09876
      : (country.id === "australia" ? 0xb45634
      : (country.id === "portugal" ? 0xc29364
      : (country.id === "italy" ? 0xc8b28c
      : (country.id === "greece" ? 0xc4b292
      : (country.id === "germany" ? 0x8d927e
      : (country.id === "finland" ? 0xb4a488 : 0xe8f0f8)))))))))))));
    var shMat = isMobStage
      ? new THREE.MeshLambertMaterial({ map: shOrigMap, color: shOrigCol, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ map: shOrigMap, color: shOrigCol, vertexColors: true, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -1, side: THREE.DoubleSide });
    shMesh = addChunkedRibbonMeshes(shChunkData, shMat, "road");

    var vgMesh = null, vgOrigCol = new THREE.Color(sTint[0] * 0.92, sTint[1] * 0.92, sTint[2] * 0.92);
    var vgMat = isMobStage
      ? new THREE.MeshLambertMaterial({ map: textures.grass, color: vgOrigCol.clone(), vertexColors: true, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ map: textures.grass, color: vgOrigCol.clone(), vertexColors: true, roughness: 0.97, side: THREE.DoubleSide });
    vgMesh = addChunkedRibbonMeshes(vgChunkData, vgMat, "road");

    var puddlesGroup = buildPuddles3D(group, pts, stagePuddles, evalRoadCrossY);

    // 2B. Pianos rojo/blanco SOLO en circuitos cerrados de asfalto (nunca en tramos de rally!)
    if (isCircuitStage && country.surface === "tarmac") {
      buildApexCurbs(group, pts, roadHW, isInTunnel, isInBridge, getFordDepthAt, true, stageDef.kerbColors, myStageCullChunks);
    }

    // 3. ESTRUCTURAS 3D DE TÚNELES (Bóveda, Portales de Hormigón, Costillas, Luces y Colisiones)
    activeTunnelLights = [];
    activeTunnelLamps = [];
    var myTunnelFxCtrl = null;
    var tunnelWeatherCtrl = null;
    if (tunnels.length > 0) {
      try {
        tunnelWeatherCtrl = buildTunnels3D(group, pts, tunnels, tunnelHW, TUNNEL_HEIGHT, colWorld, getTerrainMeshElevation, myStageCullChunks);
        if (window.CMR.TunnelFXHD && window.CMR.TunnelFXHD.build) {
          myTunnelFxCtrl = window.CMR.TunnelFXHD.build(group, pts, SAMPLES, tunnels, tunnelHW, TUNNEL_HEIGHT);
        }
      } catch (eTun) { reportStageError(stageDef.id, "Tunnels3D", eTun); }
    }
    activeTunnelFxCtrl = myTunnelFxCtrl;
    if (window.CMR.HorizonWorld && window.CMR.HorizonWorld.resetWaterMaterials) {
      window.CMR.HorizonWorld.resetWaterMaterials();
    }
    var bridgeWeatherCtrl = null;
    if (bridges.length > 0) {
      bridgeWeatherCtrl = buildBridges3D(group, pts, bridges, bridgeHW, country, colWorld, bridgeRivers, evalRiverMeander, evalRiverHalfWidth, getTerrainMeshElevation, isTooCloseToTrack, rand, hasTerrainTileAt, isClearOfRoad);
    }
    activeFordWaterTex = null;
    if (fords.length > 0) {
      activeFordWaterTex = buildWaterFords3D(group, pts, fordStreams, evalFordMeander, evalFordHalfWidth, roadHW, getTerrainMeshElevation, isTooCloseToTrack, isDryGround, findNearestGlobal, country, rand, hasTerrainTileAt, getPhysicsElevation);
    }
    if (allowValleyLakes && valleys.length > 0 && window.CMR.HorizonWorld && window.CMR.HorizonWorld.buildWaterZones) {
      try {
        window.CMR.HorizonWorld.buildWaterZones(group, pts, valleys, country, roadHW, getTerrainMeshElevation, stageDef.waterLevelOffset, findNearestGlobal, hasTerrainTileAt);
      } catch (eWater) {
        reportStageError(stageDef.id, "HorizonWorld.buildWaterZones", eWater);
      }
    }

    // 4. Bordes, Guardarraíles en Curvas y Precipicios al Valle
    var myTapeMgr = (window.CMR.SafetyTapeHD && window.CMR.SafetyTapeHD.create)
      ? window.CMR.SafetyTapeHD.create(group, getExactVisualGroundY)
      : null;
    activeTapeMgr = myTapeMgr;

    // v5.25 — Registro espacial O(1) de zonas despejadas (personas, fotógrafos, carpas, muros, desvíos, carteles)
    //         Garantiza 0 árboles, 0 ramas/hojas y 0 arbustos tapando personas ni atravesando estructuras!
    var CLEAR_CELL = 12.0;
    var clearGrid = {};
    var wallGrid = {};
    var roadOpenings = [];
    // v5.32 — Registro espacial exacto por segmentos (`roadExclusionZones`) con margen obligatorio >= 3.5m a cada lado!
    var EXCL_CELL = 16.0;
    var roadExclusionZones = [];
    var roadExclusionGrid = {};

    function registerRoadExclusion(ax, az, bx, bz, halfWidth, minMargin) {
      var hw = (halfWidth || 2.8) + Math.max(3.5, minMargin !== undefined ? minMargin : 3.5);
      var seg = { ax: ax, az: az, bx: bx, bz: bz, hw: hw };
      roadExclusionZones.push(seg);
      var minGx = Math.floor((Math.min(ax, bx) - hw) / EXCL_CELL);
      var maxGx = Math.floor((Math.max(ax, bx) + hw) / EXCL_CELL);
      var minGz = Math.floor((Math.min(az, bz) - hw) / EXCL_CELL);
      var maxGz = Math.floor((Math.max(az, bz) + hw) / EXCL_CELL);
      for (var gx = minGx; gx <= maxGx; gx++) {
        for (var gz = minGz; gz <= maxGz; gz++) {
          var k = gx + "_" + gz;
          if (!roadExclusionGrid[k]) roadExclusionGrid[k] = [];
          roadExclusionGrid[k].push(seg);
        }
      }
      // Espejar en clearGrid para que cualquier submódulo heredado respete también la franja!
      var mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
      reserveClearZone(mx, mz, hw, hw + 2.6);
    }

    // Devuelve TRUE si (x,z) está 100% LIBRE de todos los caminos secundarios/driveways (+ extraMargin), FALSE si choca!
    function checkRoadClearance(x, z, extraMargin) {
      var pad = extraMargin || 0;
      var gx = Math.floor(x / EXCL_CELL), gz = Math.floor(z / EXCL_CELL);
      for (var dxG = -1; dxG <= 1; dxG++) {
        for (var dzG = -1; dzG <= 1; dzG++) {
          var bucket = roadExclusionGrid[(gx + dxG) + "_" + (gz + dzG)];
          if (!bucket) continue;
          for (var i = 0; i < bucket.length; i++) {
            var s = bucket[i];
            var vx = s.bx - s.ax, vz = s.bz - s.az;
            var l2 = vx * vx + vz * vz + 1e-6;
            var t = ((x - s.ax) * vx + (z - s.az) * vz) / l2;
            if (t < 0) t = 0; else if (t > 1) t = 1;
            var px = s.ax + vx * t, pz = s.az + vz * t;
            var ddx = x - px, ddz = z - pz;
            var lim = s.hw + pad;
            if (ddx * ddx + ddz * ddz < lim * lim) return false;
          }
        }
      }
      return true;
    }

    function registerRoadOpening(u, side, halfU) {
      roadOpenings.push({ u: u, side: side || 0, halfU: halfU || 0.012 });
    }

    function isInRoadOpening(u, side) {
      for (var oi = 0; oi < roadOpenings.length; oi++) {
        var op = roadOpenings[oi];
        if (Math.abs(u - op.u) <= op.halfU && (op.side === 0 || op.side === side)) return true;
      }
      return false;
    }

    function reserveClearZone(x, z, groundR, canopyR) {
      var gR = groundR || 2.2;
      var cR = Math.max(gR, canopyR !== undefined ? canopyR : (gR + 2.6));
      var minGx = Math.floor((x - cR) / CLEAR_CELL), maxGx = Math.floor((x + cR) / CLEAR_CELL);
      var minGz = Math.floor((z - cR) / CLEAR_CELL), maxGz = Math.floor((z + cR) / CLEAR_CELL);
      var entry = { x: x, z: z, gR: gR, cR: cR };
      for (var gx = minGx; gx <= maxGx; gx++) {
        for (var gz = minGz; gz <= maxGz; gz++) {
          var k = gx + "_" + gz;
          if (!clearGrid[k]) clearGrid[k] = [];
          clearGrid[k].push(entry);
        }
      }
    }

    function isInClearZone(x, z, objRad, useCanopy) {
      var pad = objRad || 0;
      var gx = Math.floor(x / CLEAR_CELL), gz = Math.floor(z / CLEAR_CELL);
      var bucket = clearGrid[gx + "_" + gz];
      if (!bucket) return false;
      for (var i = 0; i < bucket.length; i++) {
        var e = bucket[i];
        var lim = (useCanopy ? e.cR : e.gR) + pad;
        var dx = x - e.x, dz = z - e.z;
        if (dx * dx + dz * dz < lim * lim) return true;
      }
      return false;
    }

    function registerWallZone(x, z, rad) {
      var r = rad || 2.2;
      var minGx = Math.floor((x - r) / CLEAR_CELL), maxGx = Math.floor((x + r) / CLEAR_CELL);
      var minGz = Math.floor((z - r) / CLEAR_CELL), maxGz = Math.floor((z + r) / CLEAR_CELL);
      var entry = { x: x, z: z, r: r };
      for (var gx = minGx; gx <= maxGx; gx++) {
        for (var gz = minGz; gz <= maxGz; gz++) {
          var k = gx + "_" + gz;
          if (!wallGrid[k]) wallGrid[k] = [];
          wallGrid[k].push(entry);
        }
      }
    }

    function isInWallZone(x, z, pad) {
      var p = pad || 0;
      var minGx = Math.floor((x - p) / CLEAR_CELL), maxGx = Math.floor((x + p) / CLEAR_CELL);
      var minGz = Math.floor((z - p) / CLEAR_CELL), maxGz = Math.floor((z + p) / CLEAR_CELL);
      for (var gx = minGx; gx <= maxGx; gx++) {
        for (var gz = minGz; gz <= maxGz; gz++) {
          var bucket = wallGrid[gx + "_" + gz];
          if (!bucket) continue;
          for (var i = 0; i < bucket.length; i++) {
            var e = bucket[i];
            var lim = e.r + p;
            var dx = x - e.x, dz = z - e.z;
            if (dx * dx + dz * dz < lim * lim) return true;
          }
        }
      }
      return false;
    }

    var scOpts = {
      stageDef: stageDef,
      totalLength: totalLength,
      reserveClearZone: reserveClearZone,
      isInClearZone: isInClearZone,
      registerWallZone: registerWallZone,
      isInWallZone: isInWallZone,
      registerRoadOpening: registerRoadOpening,
      isInRoadOpening: isInRoadOpening,
      roadExclusionZones: roadExclusionZones,
      registerRoadExclusion: registerRoadExclusion,
      checkRoadClearance: checkRoadClearance,
      paceNotes: paceNotes,
      isInBridgeRiver: isInBridgeRiver,
      countryId: country.id,
      defaultWeather: stageDef.defaultWeather || "day",
      isInTunnel: isInTunnel,
      isInBridge: isInBridge,
      isInRoundabout: isInRoundabout,
      isNearRoundabout: function (x, z, extraR) { return !!getRoundaboutNearXZ(x, z, extraR || 0); },
      getValleySide: getValleySide,
      getForestDensity: getForestDensity,
      isTooCloseToTrack: isTooCloseToTrack,
      hasTerrainTileAt: hasTerrainTileAt,
      getElevationAt: getExactVisualGroundY,
      isClearOfRoad: isClearOfRoad,
      tapeManager: myTapeMgr
    };
    if (icePatches.length > 0) {
      buildIcePatches3D(group, pts, icePatches, roadHW);
    }

    var stoneWallWeatherCtrl = null;
    var snowbankWeatherCtrl = null;
    // v5.28 — Los bordes (guardarraíles, muros bajos, bancos de nieve) se construyen DESPUÉS de registrar cruces y caminos secundarios!

    // 5. Arcos de Largada, Splits, Meta Volante y Zona STOP Control (+122m tras Meta!)
    activeGantryClocks = [];
    var timedLengthM = competitiveLength;

    scOpts.startIdx = startIdx;
    scOpts.finishIdx = finishIdx;
    scOpts.competitiveLength = competitiveLength;
    scOpts.getTerrainHeight = getTerrainHeight;
    scOpts.hasTerrainTileAt = hasTerrainTileAt;
    scOpts.getWaterLevelAt = getWaterLevelAt;
    scOpts.isDryGround = isDryGround;

    var finishNode = pts[finishIdx];
    var finishU = finishNode.u;
    var finishDistance = finishDist;
    activeCircuitLights = null;

    if (isCircuitStage) {
      stageDef._isClearOfRoad = isClearOfRoad;
      stageDef._getPhysicsElevation = getPhysicsElevation;
      activeCircuitLights = buildCircuitInfrastructure(group, pts, roadHW, stageDef, colWorld, getExactVisualGroundY, reserveClearZone);
    } else {
      if (window.CMR.PitStopHD && window.CMR.PitStopHD.clear) window.CMR.PitStopHD.clear();
      if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.clear) window.CMR.CircuitDetailsHD.clear();
      addGantry(group, pts[Math.min(pts.length - 2, startIdx + 2)], roadHW, window.CMR.Textures.createBannerTexture(stageDef.code.replace(" // ", " ") + "  LARGADA", stageDef.name + " (" + (timedLengthM / 1000).toFixed(2) + " KM)"), true, "START");
      addGantry(group, pts[split1Idx], roadHW, window.CMR.Textures.createBannerTexture("PARCIAL 1", "RALLY " + country.name), false);
      addGantry(group, pts[split2Idx], roadHW, window.CMR.Textures.createBannerTexture("PARCIAL 2", "RALLY " + country.name), false);
      addGantry(group, finishNode, roadHW, window.CMR.Textures.createBannerTexture("FINISH // META", "STAGEMETRY FLYING FINISH"), true, "FINISH");

      var gantryNodesClr = [pts[Math.min(pts.length - 2, startIdx + 2)], pts[split1Idx], pts[split2Idx], finishNode];
      for (var gci = 0; gci < gantryNodesClr.length; gci++) {
        var gnC = gantryNodesClr[gci];
        if (!gnC) continue;
        for (var gSide = -1; gSide <= 1; gSide += 2) {
          reserveClearZone(gnC.pos.x + gnC.right.x * gSide * (roadHW + 3.2), gnC.pos.z + gnC.right.z * gSide * (roadHW + 3.2), 3.6, 6.4);
        }
      }
      var stopClrEnd = Math.min(pts.length - 3, finishIdx + Math.round(155 / Math.max(1, totalLength / Math.max(1, pts.length - 1))));
      for (var sci = finishIdx; sci < stopClrEnd; sci += 3) {
        var sCn = pts[sci];
        for (var sSide = -1; sSide <= 1; sSide += 2) {
          reserveClearZone(sCn.pos.x + sCn.right.x * sSide * (roadHW + 4.0), sCn.pos.z + sCn.right.z * sSide * (roadHW + 4.0), 4.0, 6.8);
        }
      }
      buildStopControlZone(group, pts, finishIdx, roadHW, getExactVisualGroundY, isDryGround, totalLength);
    }

    // 6. v5.35 — Los carteles Chevron amarillos se colocan DESPUÉS de Rotondas y Cruces (0 carteles en medio de la rotonda!)

    // 7. Submódulos de escenario en orden estricto anti-solapamiento (v5.28!):
    //    (1) Cruces/Bifurcaciones/Muros CMR2005 -> (2) Caminos Secundarios de Tierra y Paralelos RuralLife
    //    -> (3) Guardarraíles/Muros bajos/Bancos de nieve (dejando aberturas en cada cruce!)
    //    -> (4) Público, Fotógrafos, Carpas -> (5) Bosques/Rocas/Fardos SceneryHD AL FINAL (0 obstáculos en caminos!)
    scOpts.roadTintHex = roadTintHex;
    scOpts.textures = textures;
    var myRoundaboutsCtrl = null;
    try {
      if (roundabouts.length > 0 && window.CMR.RoundaboutsHD && window.CMR.RoundaboutsHD.populate) {
        myRoundaboutsCtrl = window.CMR.RoundaboutsHD.populate(group, roundabouts, country, getExactVisualGroundY, colWorld, rand, scOpts);
      }
    } catch (eRb) { reportStageError(stageDef.id, "RoundaboutsHD", eRb); }
    activeRoundaboutsCtrl = myRoundaboutsCtrl;

    var myCmrWorldCtrl = null;
    try {
      if (!isUrbanStage && !isCircuitStage && window.CMR.CMR2005WorldHD && window.CMR.CMR2005WorldHD.populate) {
        myCmrWorldCtrl = window.CMR.CMR2005WorldHD.populate(group, pts, totalLength, country, roadHW, getExactVisualGroundY, isClearOfRoad, colWorld, rand, scOpts);
      }
    } catch (eCmrW) { reportStageError(stageDef.id, "CMR2005WorldHD", eCmrW); }
    activeCmrWorldCtrl = myCmrWorldCtrl;

    var myRuralCtrl = null;
    try {
      if (!isUrbanStage && !isCircuitStage && window.CMR.RuralLifeHD && window.CMR.RuralLifeHD.populate && liteExtra("ruralLife")) {
        myRuralCtrl = window.CMR.RuralLifeHD.populate(group, pts, totalLength, country, roadHW, getExactVisualGroundY, isClearOfRoad, rand, scOpts);
      }
    } catch (eRu) { reportStageError(stageDef.id, "RuralLifeHD", eRu); }
    activeRuralCtrl = myRuralCtrl;

    // Fase 2 de CMR2005WorldHD (campos de trigo, torres y chalets) DESPUÉS de RuralLifeHD: 0 solapamiento con caminos de tierra!
    try {
      if (myCmrWorldCtrl && myCmrWorldCtrl.populateSecondaryFields) {
        myCmrWorldCtrl.populateSecondaryFields();
      }
    } catch (eCmr2) { reportStageError(stageDef.id, "CMR2005WorldHD.Phase2", eCmr2); }

    if (country.edgeStyle === "stonewall") {
      stoneWallWeatherCtrl = buildLowStoneWalls(group, pts, roadHW + 0.95, isClearOfRoad, isInTunnel, isInBridge, getValleySide, colWorld, getExactVisualGroundY, hasTerrainTileAt, isInRoadOpening, registerWallZone);
    } else if (country.edgeStyle === "snowbank") {
      snowbankWeatherCtrl = buildDestructibleSnowbanks(group, pts, roadHW + 1.55, isClearOfRoad, isInTunnel, isInBridge, getValleySide, getExactVisualGroundY, hasTerrainTileAt, rand, isInRoadOpening);
      if (window.CMR.SceneryHD && window.CMR.SceneryHD.buildDetailedGuardrails) {
        window.CMR.SceneryHD.buildDetailedGuardrails(group, pts, roadHW + 1.15, country.id, isClearOfRoad, colWorld, scOpts);
      }
    } else if (isCircuitStage || country.edgeStyle === "circuit_kerb") {
      // Bordes y barreras de circuito construidos por buildCircuitInfrastructure!
    } else if (country.edgeStyle === "urban_curb") {
      // Bordes urbanos construidos por UrbanCityHD!
    } else if (country.edgeStyle === "guardrail") {
      if (window.CMR.SceneryHD && window.CMR.SceneryHD.buildDetailedGuardrails) {
        window.CMR.SceneryHD.buildDetailedGuardrails(group, pts, roadHW + 1.15, country.id, isClearOfRoad, colWorld, scOpts);
      }
    } else {
      buildRallyStakes(group, pts, roadHW + 1.25, isClearOfRoad, isInTunnel, getTerrainHeight, isInRoadOpening, colWorld, isInWallZone, myStageCullChunks);
      if (window.CMR.SceneryHD && window.CMR.SceneryHD.buildDetailedGuardrails) {
        window.CMR.SceneryHD.buildDetailedGuardrails(group, pts, roadHW + 1.15, country.id, isClearOfRoad, colWorld, scOpts);
      }
    }

    // Carteles Chevron amarillos en curvas cerradas (excluyendo 100% rotondas, aberturas de cruces y brazos secundarios!)
    var chevBoardMats = [];
    var chevPostMats = [];
    var chevCoords = [];
    var chevDummy = new THREE.Object3D();
    for (var iCh = 6; !isCircuitStage && iCh < pts.length - 6; iCh += 3) {
      var ndCh = pts[iCh];
      if (isInTunnel(ndCh.u, 0.015) || isInBridge(ndCh.u, 0.010) || isInRoundabout(ndCh.u, 0.028)) continue;
      if (Math.abs(ndCh.curvature) > 0.13) {
        var sideCh = ndCh.curvature > 0 ? -1 : 1;
        if (isInRoadOpening(ndCh.u, sideCh)) continue;
        var locChevOff = (ndCh.halfWidth || roadHW) + 2.2;
        var sxCh = ndCh.pos.x + ndCh.right.x * sideCh * locChevOff;
        var szCh = ndCh.pos.z + ndCh.right.z * sideCh * locChevOff;
        if (getRoundaboutNearXZ(sxCh, szCh, 18.0)) continue;
        if (!hasTerrainTileAt(sxCh, szCh) || !isClearOfRoad(sxCh, szCh, Math.min(roadHW, ndCh.halfWidth || roadHW) + 1.55) || isInWallZone(sxCh, szCh, 1.35) || !checkRoadClearance(sxCh, szCh, 1.5)) continue;
        var syCh = getExactVisualGroundY(sxCh, szCh) - 0.25;
        var cYawCh = Math.atan2(ndCh.tan.x, ndCh.tan.z) + (sideCh > 0 ? 0.38 : -0.38);

        chevDummy.position.set(sxCh, syCh + 1.28, szCh);
        chevDummy.rotation.set(0, cYawCh, 0); chevDummy.scale.set(1, 1, 1); chevDummy.updateMatrix();
        chevBoardMats.push(chevDummy.matrix.clone());
        chevDummy.position.set(sxCh, syCh + 0.35, szCh); chevDummy.updateMatrix();
        chevPostMats.push(chevDummy.matrix.clone());
        chevCoords.push({ x: sxCh, y: syCh + 0.25, z: szCh });
        reserveClearZone(sxCh, szCh, 1.8, 4.0);
      }
    }
    if (chevBoardMats.length > 0) {
      var chevBrdGeo = new THREE.BoxGeometry(2.0, 0.88, 0.08);
      var chevBrdMat = new THREE.MeshStandardMaterial({ map: textures.chevron, roughness: 0.45 });
      var chevPstGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.95, 6);
      var chevPstMat = new THREE.MeshStandardMaterial({ color: 0x555c66, metalness: 0.5 });
      var chevBrdSlots = [], chevPstSlots = [];
      var chevBrdObj = (window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced)
        ? window.CMR.SpatialChunks.chunkInstanced(chevBrdGeo, chevBrdMat, chevBoardMats, null, { chunkSize: 340, category: "propSmall", cullList: myStageCullChunks, slotMapOut: chevBrdSlots })
        : null;
      var chevPstObj = (window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced)
        ? window.CMR.SpatialChunks.chunkInstanced(chevPstGeo, chevPstMat, chevPostMats, null, { chunkSize: 340, category: "propSmall", cullList: myStageCullChunks, slotMapOut: chevPstSlots })
        : null;
      if (chevBrdObj && chevPstObj) {
        group.add(chevBrdObj, chevPstObj);
        if (colWorld && colWorld.addBreakable) {
          for (var ciBr = 0; ciBr < chevCoords.length; ciBr++) {
            var cc = chevCoords[ciBr];
            var bs = chevBrdSlots[ciBr], ps = chevPstSlots[ciBr];
            if (bs && ps) {
              colWorld.addBreakable({
                x: cc.x, y: cc.y, z: cc.z, radius: 0.72, type: "sign",
                parts: [bs, ps]
              });
            }
          }
        }
      } else {
        var cBrdInst = new THREE.InstancedMesh(chevBrdGeo, chevBrdMat, chevBoardMats.length);
        var cPstInst = new THREE.InstancedMesh(chevPstGeo, chevPstMat, chevPostMats.length);
        for (var ciB = 0; ciB < chevBoardMats.length; ciB++) {
          cBrdInst.setMatrixAt(ciB, chevBoardMats[ciB]);
          cPstInst.setMatrixAt(ciB, chevPostMats[ciB]);
        }
        cBrdInst.frustumCulled = false;
        cPstInst.frustumCulled = false;
        freezeStaticMesh(cBrdInst);
        freezeStaticMesh(cPstInst);
        group.add(cBrdInst, cPstInst);
        if (colWorld && colWorld.addBreakable) {
          for (var ciBr2 = 0; ciBr2 < chevCoords.length; ciBr2++) {
            var cc2 = chevCoords[ciBr2];
            colWorld.addBreakable({
              x: cc2.x, y: cc2.y, z: cc2.z, radius: 0.72, type: "sign",
              parts: [{ mesh: cBrdInst, index: ciBr2 }, { mesh: cPstInst, index: ciBr2 }]
            });
          }
        }
      }
    }

    var myPropsCtrl = null;
    try {
      if (!isCircuitStage && window.CMR.StagePropsHD && window.CMR.StagePropsHD.populate) {
        myPropsCtrl = window.CMR.StagePropsHD.populate(group, pts, totalLength, country, roadHW, getExactVisualGroundY, isClearOfRoad, rand, scOpts);
      }
    } catch (ePr) { reportStageError(stageDef.id, "StagePropsHD", ePr); }
    activePropsCtrl = myPropsCtrl;

    var myEventsCtrl = null;
    try {
      if (!isCircuitStage && window.CMR.RallyEventsHD && window.CMR.RallyEventsHD.populate) {
        myEventsCtrl = window.CMR.RallyEventsHD.populate(group, pts, totalLength, paceNotes, country, roadHW, getExactVisualGroundY, isClearOfRoad, rand, scOpts);
      }
    } catch (eEv) { reportStageError(stageDef.id, "RallyEventsHD", eEv); }
    activeEventsCtrl = myEventsCtrl;

    var myPhotoCtrl = null;
    try {
      if (window.CMR.RallyPhotographers && window.CMR.RallyPhotographers.populate) {
        if (isCircuitStage) {
          scOpts.isCircuit = true;
          scOpts.stageId = stageDef.id;
          scOpts.stageName = stageDef.name;
          scOpts.circuitBarrierOff = stageDef._circuitBarrierOff || null;
          scOpts.pitZone = stageDef._pitZone || null;
          scOpts.pitSide = (stageDef.pitSide !== undefined ? (stageDef.pitSide >= 0 ? 1 : -1) : 1);
          scOpts.isInsideStandBox = stageDef._isInsideStandBox || null;
        }
        myPhotoCtrl = window.CMR.RallyPhotographers.populate(group, pts, totalLength, paceNotes, roadHW, getExactVisualGroundY, isClearOfRoad, rand, scOpts);
      }
    } catch (ePh) { reportStageError(stageDef.id, "RallyPhotographers", ePh); }
    activePhotoCtrl = myPhotoCtrl;

    var myUrbanCtrl = null;
    try {
      if (isUrbanStage && window.CMR.UrbanCityHD && window.CMR.UrbanCityHD.populate) {
        myUrbanCtrl = window.CMR.UrbanCityHD.populate(group, pts, totalLength, country, roadHW, getExactVisualGroundY, isClearOfRoad, colWorld, rand, scOpts);
      }
    } catch (eUrb) { reportStageError(stageDef.id, "UrbanCityHD", eUrb); }
    activeUrbanCtrl = myUrbanCtrl;

    var myIconicCtrl = null;
    try {
      if (!isUrbanStage && !isCircuitStage && window.CMR.IconicRallyFX && window.CMR.IconicRallyFX.populate) {
        myIconicCtrl = window.CMR.IconicRallyFX.populate(group, pts, totalLength, paceNotes, country, roadHW, getExactVisualGroundY, isClearOfRoad, rand, scOpts);
      }
    } catch (eIc) { reportStageError(stageDef.id, "IconicRallyFX", eIc); }
    activeIconicCtrl = myIconicCtrl;

    var myHubsCtrl = null;
    try {
      if (!isUrbanStage && !isCircuitStage && window.CMR.ActivityHubsHD && window.CMR.ActivityHubsHD.populate && liteExtra("activityHubs")) {
        myHubsCtrl = window.CMR.ActivityHubsHD.populate(group, pts, totalLength, country, roadHW, getExactVisualGroundY, isClearOfRoad, rand, scOpts);
      }
    } catch (eHub) { reportStageError(stageDef.id, "ActivityHubsHD", eHub); }
    activeHubsCtrl = myHubsCtrl;

    var mySceneryCtrl = null;
    try {
      if (!isCircuitStage && window.CMR.SceneryHD) {
        if (window.CMR.SceneryHD.buildBrakingBoards) {
          window.CMR.SceneryHD.buildBrakingBoards(group, pts, totalLength, paceNotes, roadHW, getExactVisualGroundY, isClearOfRoad, isInTunnel, isInBridge, scOpts);
        }
        if (window.CMR.SceneryHD.populateStageHD) {
          mySceneryCtrl = window.CMR.SceneryHD.populateStageHD(group, pts, country, roadHW, getExactVisualGroundY, isClearOfRoad, colWorld, rand, scOpts);
        }
      }
    } catch (eSc) { reportStageError(stageDef.id, "SceneryHD", eSc); }
    activeSceneryCtrl = mySceneryCtrl;

    if (myTapeMgr && myTapeMgr.finalize) {
      try { myTapeMgr.finalize(); } catch (eTp) { reportStageError(stageDef.id, "SafetyTapeHD.finalize", eTp); }
    }

    scene.add(group);

    function spawnAt(idx) {
      var clamped = Math.max(0, Math.min(pts.length - 2, idx));
      var n = pts[clamped];
      return { x: n.pos.x, y: n.pos.y, z: n.pos.z, heading: Math.atan2(n.tan.x, n.tan.z) };
    }

    function applyWeatherSurface(weatherId) {
      activeWeatherMode = weatherId || "day";
      var wObj = (window.CMR.StageData && window.CMR.StageData.getWeather)
        ? window.CMR.StageData.getWeather(activeWeatherMode, country ? country.id : null)
        : null;
      var isSnow = wObj ? (wObj.surfaceMode === "snow") : (activeWeatherMode === "snowfall");
      var isRain = wObj ? (wObj.surfaceMode === "rain") : (activeWeatherMode === "rain");
      var isNightSurf = !!(wObj && wObj.time === "night");
      var surfKey = isSnow ? "snowfall" : (isRain ? "rain" : "day");
      var isLowEndRoad = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile()) &&
        ((window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() !== "ULTRA" : true);
      var allowRoadNormal = !isLowEndRoad && !((window.CMR.Perf && window.CMR.Perf.budget) && window.CMR.Perf.budget("normalMaps") === false);
      var allowRoadEnv = !isLowEndRoad && !((window.CMR.Perf && window.CMR.Perf.budget) && window.CMR.Perf.budget("envReflections") === false);
      var envMap = (allowRoadEnv && window.CMR.SkyDome && window.CMR.SkyDome.getEnvMap) ? window.CMR.SkyDome.getEnvMap() : null;
      var pbr = textures.pbr || {};

      // 1) Calzada principal — v6.2.32 / v6.2.41: micro-relieve bumpMap y envMap (anulado en móvil gama entrada salvo ULTRA)
      if (roadMesh && roadMesh.material) {
        var rMat = roadMesh.material;
        rMat.userData = rMat.userData || {};
        rMat.userData.isRoadSurface = true;
        if (isSnow) {
          rMat.map = textures.snow || roadOrigMap;
          rMat.vertexColors = false;
          rMat.normalMap = (allowRoadNormal && pbr.snow && pbr.snow.normalMap) ? pbr.snow.normalMap : (allowRoadNormal ? roadOrigNormal : null);
          rMat.roughnessMap = (allowRoadNormal && pbr.snow && pbr.snow.roughnessMap) ? pbr.snow.roughnessMap : null;
          rMat.bumpMap = (!isMobStage && !isLowEndRoad && pbr.snow) ? (pbr.snow.roughnessMap || textures.snow || null) : null;
          rMat.bumpScale = 0.020;
          rMat.color.setHex(isNightSurf ? 0xd8e4f0 : 0xf2f7fc);
          rMat.roughness = isNightSurf ? 0.78 : 0.84;
          rMat.metalness = 0.03;
          rMat.envMap = (!isMobStage && allowRoadEnv && envMap) ? envMap : null;
          rMat.envMapIntensity = isNightSurf ? 0.18 : 0.12;
        } else if (isRain) {
          if (country.surface === "tarmac") {
            rMat.map = isCircuitStage ? roadOrigMap : (textures.tarmac || roadOrigMap);
            rMat.vertexColors = !isCircuitStage;
            rMat.normalMap = (allowRoadNormal && pbr.tarmac && pbr.tarmac.normalMap) ? pbr.tarmac.normalMap : (allowRoadNormal ? roadOrigNormal : null);
            rMat.roughnessMap = (allowRoadNormal && pbr.tarmac && pbr.tarmac.roughnessMapWet) ? pbr.tarmac.roughnessMapWet : null;
            rMat.bumpMap = (!isMobStage && !isLowEndRoad) ? (roadOrigBumpMap || (pbr.tarmac && (pbr.tarmac.roughnessMapWet || textures.tarmac)) || null) : null;
            rMat.bumpScale = 0.014;
            rMat.color.setHex(0x687280);
            rMat.roughness = 0.24;
            rMat.metalness = 0.16;
            rMat.envMap = allowRoadEnv ? envMap : null;
            rMat.envMapIntensity = isNightSurf ? 0.92 : 0.82;
          } else {
            rMat.map = textures.mud || roadOrigMap;
            rMat.vertexColors = false;
            rMat.normalMap = (allowRoadNormal && pbr.mud && pbr.mud.normalMap) ? pbr.mud.normalMap : (allowRoadNormal ? roadOrigNormal : null);
            rMat.roughnessMap = (allowRoadNormal && pbr.mud && pbr.mud.roughnessMapWet) ? pbr.mud.roughnessMapWet : null;
            rMat.bumpMap = (!isMobStage && !isLowEndRoad && pbr.mud) ? (pbr.mud.roughnessMapWet || textures.mud || null) : null;
            rMat.bumpScale = 0.022;
            rMat.color.setHex(country.surface === "snow" ? 0x7b6a5a : 0x785a40);
            rMat.roughness = 0.30;
            rMat.metalness = 0.11;
            rMat.envMap = allowRoadEnv ? envMap : null;
            rMat.envMapIntensity = isNightSurf ? 0.72 : 0.64;
          }
        } else {
          rMat.map = roadOrigMap;
          rMat.vertexColors = !isCircuitStage;
          rMat.normalMap = allowRoadNormal ? roadOrigNormal : null;
          rMat.roughnessMap = allowRoadNormal ? (roadOrigRoughMap || null) : null;
          rMat.bumpMap = (!isMobStage && !isLowEndRoad) ? (roadOrigBumpMap || null) : null;
          if (rMat.bumpMap) {
            rMat.bumpScale = isCircuitStage ? 0.018 : ((country.surface === "tarmac") ? 0.016 : ((country.surface === "snow") ? 0.018 : 0.024));
          }
          rMat.color.setHex(roadOrigTint);
          rMat.roughness = isCircuitStage ? roadOrigRough : ((country.surface === "tarmac") ? 0.80 : ((country.surface === "snow") ? 0.86 : 0.94));
          rMat.metalness = (isNightSurf && country.surface === "tarmac") ? 0.04 : 0.01;
          if (!isMobStage && allowRoadEnv && envMap) {
            if (isCircuitStage) {
              rMat.envMap = envMap; rMat.envMapIntensity = 0.24;
            } else if (country.surface === "tarmac") {
              rMat.envMap = envMap; rMat.envMapIntensity = isNightSurf ? 0.26 : 0.18;
            } else if (country.surface === "snow") {
              rMat.envMap = envMap; rMat.envMapIntensity = isNightSurf ? 0.18 : 0.12;
            } else if (isNightSurf) {
              rMat.envMap = envMap; rMat.envMapIntensity = 0.16;
            } else {
              rMat.envMap = null;
            }
          } else {
            rMat.envMap = null;
          }
        }
        rMat.userData.targetRoadBump = isLowEndRoad ? null : rMat.bumpMap;
        rMat.userData.targetRoadBumpScale = rMat.bumpScale || 0.018;
        rMat.userData.targetRoadEnvInt = (isLowEndRoad || !rMat.envMap) ? 0 : (rMat.envMapIntensity || 0);
        rMat.needsUpdate = true;
      }

      // 2) Banquinas y bordes de ruta
      if (shMesh && shMesh.material) {
        if (isSnow) {
          shMesh.material.map = textures.snow || shOrigMap;
          shMesh.material.color.setHex(0xeef5fc);
          shMesh.material.roughness = 0.90;
        } else if (isRain) {
          if (isCircuitStage) {
            shMesh.material.map = textures.grass;
            shMesh.material.color.setHex(0x284e22);
            shMesh.material.roughness = 0.72;
          } else {
            shMesh.material.map = textures.mud || shOrigMap;
            shMesh.material.color.setHex(0x58402c);
            shMesh.material.roughness = 0.42;
          }
        } else {
          shMesh.material.map = shOrigMap;
          shMesh.material.color.setHex(shOrigCol);
          shMesh.material.roughness = 0.96;
        }
        shMesh.material.needsUpdate = true;
      }

      // 3) Franja de transición lateral (verge)
      if (vgMesh && vgMesh.material) {
        if (isSnow) {
          vgMesh.material.map = textures.snowTerrain || textures.snow || textures.grass;
          vgMesh.material.color.setHex(0xeaf2fa);
          vgMesh.material.roughness = 0.93;
        } else if (isRain) {
          vgMesh.material.map = isCircuitStage ? textures.grass : (textures.mudTerrain || textures.grass);
          vgMesh.material.color.setHex(isCircuitStage ? 0x264b20 : (country.surface === "tarmac" ? 0x4b5046 : 0x564332));
          vgMesh.material.roughness = isCircuitStage ? 0.75 : 0.66;
        } else {
          vgMesh.material.map = textures.grass;
          vgMesh.material.color.copy(vgOrigCol);
          vgMesh.material.roughness = 0.97;
        }
        vgMesh.material.needsUpdate = true;
      }

      // 3B) Materiales de circuito (escapatorias, pit lane, paddock, salidas) en lluvia / seco / nieve
      if (isCircuitStage && Array.isArray(stageDef._circuitWetMats)) {
        for (var wi = 0; wi < stageDef._circuitWetMats.length; wi++) {
          var wm = stageDef._circuitWetMats[wi];
          if (!wm || !wm.mat) continue;
          if (isRain) {
            wm.mat.roughness = wm.wetRough !== undefined ? wm.wetRough : 0.24;
            wm.mat.metalness = wm.wetMetal !== undefined ? wm.wetMetal : 0.14;
            if (wm.mat.color) wm.mat.color.setHex(wm.wetColor !== undefined ? wm.wetColor : 0x7b8594);
            if ("envMap" in wm.mat) { wm.mat.envMap = null; }
          } else {
            wm.mat.roughness = wm.dryRough !== undefined ? wm.dryRough : 0.85;
            wm.mat.metalness = wm.dryMetal !== undefined ? wm.dryMetal : 0.02;
            if (wm.mat.color) wm.mat.color.setHex(wm.dryColor !== undefined ? wm.dryColor : 0xffffff);
            if ("envMap" in wm.mat) { wm.mat.envMap = null; }
          }
          wm.mat.needsUpdate = true;
        }
      }

      // 4) Terreno completo: vertexColors=false en NIEVE y en LLUVIA para borrar verdes/blancos secos y cubrir 100%!
      if (terrainMat) {
        if (isSnow) {
          terrainMat.map = textures.snowTerrain || textures.snow || textures.grass;
          terrainMat.vertexColors = false;
          terrainMat.color.setHex(isNightSurf ? 0xd2e0ee : 0xedf4fc);
          terrainMat.roughness = 0.93;
        } else if (isRain) {
          terrainMat.map = textures.mudTerrain || textures.grass;
          terrainMat.vertexColors = false;
          terrainMat.color.setHex(country.surface === "tarmac" ? 0x4c5246 : 0x5e4a38);
          terrainMat.roughness = 0.68;
        } else {
          terrainMat.map = textures.grass;
          terrainMat.vertexColors = true;
          terrainMat.color.setHex(0xffffff);
          terrainMat.roughness = 0.97;
        }
        terrainMat.needsUpdate = true;
      }

      // 5) Bancos de nieve (Suecia): en Lluvia pasan a aguanieve embarrada oscura!
      if (snowbankWeatherCtrl && snowbankWeatherCtrl.mat) {
        if (isRain) {
          snowbankWeatherCtrl.mat.color.setHex(0x6c5c4c);
          snowbankWeatherCtrl.mat.roughness = 0.56;
        } else {
          snowbankWeatherCtrl.mat.color.setHex(0xffffff);
          snowbankWeatherCtrl.mat.roughness = 0.92;
        }
        snowbankWeatherCtrl.mat.needsUpdate = true;
      }

      // 6) Muros de piedra, portales de túnel y puentes
      if (stoneWallWeatherCtrl) {
        if (isSnow) {
          stoneWallWeatherCtrl.wallMat.color.setHex(0xd4e2ef);
          stoneWallWeatherCtrl.capMat.color.setHex(0xeef5fc);
        } else if (isRain) {
          stoneWallWeatherCtrl.wallMat.color.setHex(0x9ca2a8);
          stoneWallWeatherCtrl.capMat.color.setHex(0x5c574f);
        } else {
          stoneWallWeatherCtrl.wallMat.color.setHex(0xffffff);
          stoneWallWeatherCtrl.capMat.color.setHex(0x8f887d);
        }
        stoneWallWeatherCtrl.wallMat.needsUpdate = true;
        stoneWallWeatherCtrl.capMat.needsUpdate = true;
      }
      if (tunnelWeatherCtrl) {
        tunnelWeatherCtrl.outerShellMat.color.setHex(isSnow ? 0xe4eef8 : (isRain ? 0x626872 : 0x9ca3ad));
        tunnelWeatherCtrl.concreteMat.color.setHex(isSnow ? 0xe0eaf5 : (isRain ? 0x6a707a : 0xb4bac4));
        tunnelWeatherCtrl.outerShellMat.needsUpdate = true;
        tunnelWeatherCtrl.concreteMat.needsUpdate = true;
        if (tunnelWeatherCtrl.concreteBoxMat) {
          tunnelWeatherCtrl.concreteBoxMat.color.copy(tunnelWeatherCtrl.concreteMat.color);
          tunnelWeatherCtrl.concreteBoxMat.needsUpdate = true;
        }
      }
      if (bridgeWeatherCtrl) {
        bridgeWeatherCtrl.deckMat.color.setHex(isSnow ? 0xe6f0fa : (isRain ? 0x767e88 : 0xffffff));
        bridgeWeatherCtrl.deckMat.roughness = isRain ? 0.34 : 0.80;
        bridgeWeatherCtrl.parapetMat.color.setHex(isSnow ? 0xdde8f4 : (isRain ? 0x7a8086 : bridgeWeatherCtrl.parapetOrigHex));
        bridgeWeatherCtrl.deckMat.needsUpdate = true;
        bridgeWeatherCtrl.parapetMat.needsUpdate = true;
        if (bridgeWeatherCtrl.bankRockMat) {
          bridgeWeatherCtrl.bankRockMat.color.setHex(isSnow ? 0xd8e6f4 : (isRain ? 0x4a4640 : bridgeWeatherCtrl.bankRockOrigHex));
          bridgeWeatherCtrl.bankRockMat.needsUpdate = true;
        }
        if (bridgeWeatherCtrl.bankBushMat) {
          bridgeWeatherCtrl.bankBushMat.color.setHex(isSnow ? 0xe4effa : (isRain ? 0x2a3622 : bridgeWeatherCtrl.bankBushOrigHex));
          bridgeWeatherCtrl.bankBushMat.needsUpdate = true;
        }
      }

      // 7) Charcos de lluvia y barro visibles
      if (puddlesGroup) {
        puddlesGroup.visible = isRain;
        if (isRain) {
          puddlesGroup.traverse(function (o) {
            if (o.isMesh && o.material && o.material.isMeshStandardMaterial) {
              o.material.envMap = (allowRoadEnv && envMap) ? envMap : null;
              o.material.needsUpdate = true;
            }
          });
        }
      }

      // 8) Propagar clima a vegetación, construcciones/carpas, vida rural, fotógrafos y bengalas!
      if (mySceneryCtrl && mySceneryCtrl.setWeather) mySceneryCtrl.setWeather(surfKey);
      if (myUrbanCtrl && myUrbanCtrl.setWeather)     myUrbanCtrl.setWeather(activeWeatherMode);
      if (myPropsCtrl && myPropsCtrl.setWeather)     myPropsCtrl.setWeather(activeWeatherMode);
      if (myRuralCtrl && myRuralCtrl.setWeather)     myRuralCtrl.setWeather(surfKey);
      if (myCmrWorldCtrl && myCmrWorldCtrl.setWeather) myCmrWorldCtrl.setWeather(surfKey);
      if (myRoundaboutsCtrl && myRoundaboutsCtrl.setWeather) myRoundaboutsCtrl.setWeather(surfKey);
      if (myPhotoCtrl && myPhotoCtrl.setWeather)     myPhotoCtrl.setWeather(activeWeatherMode);
      if (myIconicCtrl && myIconicCtrl.setWeather)   myIconicCtrl.setWeather(activeWeatherMode);
    }

    return {
      id: stageDef.id,
      name: stageDef.code + " — " + stageDef.name,
      applyWeatherSurface: applyWeatherSurface,
      country: country.id,
      closed: isCircuitStage,
      isCircuit: isCircuitStage,
      laps: isCircuitStage ? (stageDef.laps || 3) : 1,
      isPointToPoint: !isCircuitStage,
      stageDef: stageDef,
      group: group,
      totalLength: totalLength,
      competitiveLength: competitiveLength,
      startDist: startDist,
      finishDist: finishDist,
      finishU: finishU,
      finishDistance: finishDist,
      getTerrainHeight: getTerrainHeight,
      finishPos: finishNode.pos.clone(),
      finishArchPos: finishNode.pos.clone(),
      finishArchTan: new THREE.Vector3(finishNode.tan.x, 0, finishNode.tan.z).normalize(),
      roadHalfWidth: roadHW,
      pts: pts,
      paceNotes: paceNotes,
      query: queryTrack,
      isClearOfRoad: isClearOfRoad,
      roadExclusionZones: roadExclusionZones,
      checkRoadClearance: checkRoadClearance,
      hasTerrainTileAt: hasTerrainTileAt,
      isPointInTunnel: function (x, z, pad) {
        if (!tunnels.length) return false;
        var nr = findNearestGlobal(x, z);
        return !!(nr && nr.dist <= (tunnelHW + 1.6) && isInTunnel(nr.u, pad || 0.004));
      },
      isNearAnyTunnel: function (x, z, maxDist) {
        if (!tunnels.length) return false;
        var nr = findNearestGlobal(x, z);
        if (!nr) return false;
        var padU = (maxDist || 65.0) / Math.max(100, totalLength);
        return isInTunnel(nr.u, padU);
      },
      getNearestTunnelSegments: function (x, z, maxDist, outArr) {
        if (!tunnels.length || !outArr || !outArr.length) return 0;
        var nr = findNearestGlobal(x, z);
        if (!nr) return 0;
        var rMax = maxDist || 65.0;
        var lenTot = Math.max(100, totalLength);
        var padU = rMax / lenTot;
        if (!isInTunnel(nr.u, padU)) return 0;
        var spanU = 55.0 / lenTot;
        var nOut = 0;
        for (var ti = 0; ti < tunnels.length && nOut < outArr.length; ti++) {
          var tDef = tunnels[ti];
          if (!tDef) continue;
          var t0 = tDef.uStart !== undefined ? tDef.uStart : tDef[0];
          var t1 = tDef.uEnd !== undefined ? tDef.uEnd : tDef[1];
          if (typeof t0 !== "number" || typeof t1 !== "number") continue;
          if (nr.u < t0 - padU || nr.u > t1 + padU) continue;
          var segA = Math.max(t0, nr.u - spanU);
          var segB = Math.min(t1, nr.u + spanU);
          if (segB <= segA + 1e-5) { segA = t0; segB = t1; }
          var lastIdx = pts.length - 1;
          var pA = pts[Math.max(0, Math.min(lastIdx, Math.round(segA * lastIdx)))];
          var pB = pts[Math.max(0, Math.min(lastIdx, Math.round(segB * lastIdx)))];
          if (!pA || !pB || !pA.pos || !pB.pos) continue;
          var slot = outArr[nOut];
          slot.active = true;
          slot.ax = pA.pos.x; slot.ay = pA.pos.y; slot.az = pA.pos.z;
          slot.bx = pB.pos.x; slot.by = pB.pos.y; slot.bz = pB.pos.z;
          slot.halfW = tunnelHW + 0.85;
          slot.ceilH = TUNNEL_HEIGHT + 1.8;
          nOut++;
        }
        return nOut;
      },
      getStartSpawn: function () {
        if (isCircuitStage && pts && pts.length > 24) {
          var gridSlot = 10; // Última parrilla (P11) detrás de los 10 rivales IA
          var backDist = 10.0 + gridSlot * 8.0;
          var gn = sampleCircuitNodeByDist(pts, -backDist);
          var gnHW = gn.halfWidth || roadHW;
          var gLat = ((gridSlot % 2 === 0) ? -1 : 1) * (gnHW * 0.38);
          return {
            x: gn.pos.x + gn.right.x * gLat,
            y: gn.pos.y,
            z: gn.pos.z + gn.right.z * gLat,
            heading: Math.atan2(gn.tan.x, gn.tan.z)
          };
        }
        return spawnAt(startIdx);
      },
      getZoneSpawn: function (zone) {
        if (zone === "tarmac") return spawnAt(split1Idx);
        if (zone === "snow")   return spawnAt(split2Idx);
        return spawnAt(startIdx);
      },
      dispose: (function () {
        var disposed = false;
        return function () {
          if (disposed) return;
          disposed = true;
          scene.remove(group);
          releaseStageGpuResources(group, textures);
          for (var td = 0; td < myTerrainTiles.length; td++) {
            var tm = myTerrainTiles[td].mesh;
            if (tm && tm.geometry && !(tm.geometry.userData && tm.geometry.userData.keepShared)) tm.geometry.dispose();
          }
          myTerrainTiles.length = 0;
          if (typeof roadGeo !== "undefined" && roadGeo && roadGeo.dispose) roadGeo.dispose();
          if (myPropsCtrl && myPropsCtrl.dispose) myPropsCtrl.dispose();
          if (myPhotoCtrl && myPhotoCtrl.dispose) myPhotoCtrl.dispose();
          if (myTapeMgr && myTapeMgr.dispose) myTapeMgr.dispose();
          if (myCmrWorldCtrl && myCmrWorldCtrl.dispose) myCmrWorldCtrl.dispose();
          // Solo limpiar punteros globales si este sigue siendo el tramo activo (nunca borrar el tramo recién cargado!)
          if (activeStageBuildToken === myBuildToken) {
            activeTunnelLights = [];
            activeTunnelLamps = [];
            activeTerrainTiles = [];
            activeStageCullChunks = [];
            activePropsCtrl = null;
            activePhotoCtrl = null;
            activeTunnelFxCtrl = null;
            activeEventsCtrl = null;
            activeSceneryCtrl = null;
            activeRuralCtrl = null;
            activeIconicCtrl = null;
            activeTapeMgr = null;
            activeHubsCtrl = null;
            activeUrbanCtrl = null;
            activeCmrWorldCtrl = null;
            activeRoundaboutsCtrl = null;
            activeFordWaterTex = null;
            activeGantryClocks = [];
            activeCircuitLights = null;
            window.CMR._noPeople = false;
            if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.clear) window.CMR.CircuitDetailsHD.clear();
            if (window.CMR.PitStopHD && window.CMR.PitStopHD.clear) window.CMR.PitStopHD.clear();
          }
        };
      })()
    };
  }

  // ==========================================================
  // LIBERACIÓN DE MEMORIA DE VIDEO AL DESCARGAR UN TRAMO (v5.0)
  // Antes solo se liberaban el camino y el terreno: cada cambio de tramo
  // dejaba miles de geometrías, materiales y texturas vivas en la GPU.
  // Liberar un recurso compartido es seguro: Three.js lo vuelve a subir
  // solo si el tramo siguiente lo usa. Las texturas base del motor
  // (ctx.textures) se conservan para no recargarlas en cada tramo.
  // ==========================================================
  function collectSharedTextures(src, out, depth) {
    if (!src || depth > 3) return;
    if (src.isTexture) { out.push(src); return; }
    if (typeof src !== "object") return;
    for (var k in src) {
      if (Object.prototype.hasOwnProperty.call(src, k)) collectSharedTextures(src[k], out, depth + 1);
    }
  }

  function releaseStageGpuResources(root, sharedTextures) {
    if (!root || !root.traverse) return;
    var keep = [];
    collectSharedTextures(sharedTextures, keep, 0);
    var seen = [];
    function once(o) {
      if (!o || seen.indexOf(o) >= 0) return false;
      seen.push(o);
      return true;
    }
    var geos = {}, mats = {}, texs = {};
    root.traverse(function (o) {
      if (o.geometry && o.geometry.uuid && !(o.geometry.userData && o.geometry.userData.keepShared)) {
        geos[o.geometry.uuid] = o.geometry;
      }
      var ml = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (var i = 0; i < ml.length; i++) {
        var m = ml[i];
        if (!m || !m.uuid) continue;
        if (!(m.userData && m.userData.keepShared)) mats[m.uuid] = m;
        for (var key in m) {
          var v = m[key];
          if (v && v.isTexture && keep.indexOf(v) < 0 && !(v.userData && v.userData.keepShared)) texs[v.uuid] = v;
        }
        if (m.uniforms) {
          for (var un in m.uniforms) {
            var uv = m.uniforms[un] && m.uniforms[un].value;
            if (uv && uv.isTexture && keep.indexOf(uv) < 0 && !(uv.userData && uv.userData.keepShared)) texs[uv.uuid] = uv;
          }
        }
      }
      if (o.isInstancedMesh && o.dispose && once(o)) { try { o.dispose(); } catch (e0) {} }
    });
    var id;
    for (id in geos) { try { geos[id].dispose(); } catch (e1) {} }
    for (id in mats) { try { mats[id].dispose(); } catch (e2) {} }
    for (id in texs) { try { texs[id].dispose(); } catch (e3) {} }
  }

  // ==========================================================
  // CONSTRUCTOR DE TÚNELES 3D ABOVEDADOS + PORTALES + ILUMINACIÓN
  // ==========================================================
  function buildTunnels3D(group, pts, tunnels, tunnelHW, tunnelH, colWorld, getTerrY, cullList) {
    // Perfil interior abovedado (baja -0.60m bajo la calzada -> 0 grieta en la junta con el piso!)
    var profile = [
      [-tunnelHW,          -0.60],
      [-tunnelHW,           3.35],
      [-tunnelHW * 0.72,    5.45],
      [ 0.0,                tunnelH],
      [ tunnelHW * 0.72,    5.45],
      [ tunnelHW,           3.35],
      [ tunnelHW,          -0.60]
    ];

    // Perfil exterior ensanchado + faldones profundos (-24m) para cubrir cualquier celda recortada (5–7.5m)!
    var outHW = tunnelHW + 8.6;
    var outerProfile = [
      [-outHW,           -24.0],
      [-outHW,             4.8],
      [-outHW * 0.78,      tunnelH + 2.1],
      [ 0.0,               tunnelH + 3.6],
      [ outHW * 0.78,      tunnelH + 2.1],
      [ outHW,             4.8],
      [ outHW,           -24.0]
    ];

    // Hormigón mate real SIN envMap diurno (evita el brillo artificial dentro del túnel!)
    var isMobTun = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var tunWallTex = getTunnelWallTexture();
    var wallMat = new THREE.MeshStandardMaterial({
      map: tunWallTex,
      bumpMap: isMobTun ? null : tunWallTex,
      bumpScale: 0.015,
      roughness: 0.94,
      metalness: 0.03,
      side: THREE.DoubleSide
    });
    function cloneTexRepeat(baseTex, rx, ry) {
      var cl = baseTex.clone();
      cl.userData = {};
      cl.wrapS = THREE.RepeatWrapping;
      cl.wrapT = THREE.RepeatWrapping;
      cl.repeat.set(rx, ry);
      cl.encoding = THREE.sRGBEncoding;
      cl.needsUpdate = true;
      return cl;
    }
    var outerShellTex = cloneTexRepeat(getDarkStonePortalTexture(), 0.22, 0.22);
    var outerShellMat = new THREE.MeshStandardMaterial({
      map: outerShellTex,
      color: 0x757c86,
      roughness: 0.96,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    var concreteWorldTex = cloneTexRepeat(getGalleryConcreteTexture(), 0.16, 0.16);
    var concreteMat = new THREE.MeshStandardMaterial({
      map: concreteWorldTex,
      color: 0x7e858f,
      roughness: 0.94,
      metalness: 0.04,
      side: THREE.DoubleSide
    });
    var concreteBoxTex = cloneTexRepeat(getGalleryConcreteTexture(), 1.2, 2.8);
    var concreteBoxMat = new THREE.MeshStandardMaterial({
      map: concreteBoxTex,
      color: 0x7e858f,
      roughness: 0.93,
      metalness: 0.04
    });
    var ribMat = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.92, metalness: 0.08 });
    // Lámparas de vapor de sodio cálido-ámbar (tono real de túnel europeo/alpino, no blanco quemado!)
    var lampEmissiveMat = new THREE.MeshBasicMaterial({ color: 0xffb35c });
    var glowMat = new THREE.SpriteMaterial({
      map: getTunnelGlowTexture(),
      color: 0xff9d3b,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    // v6.2.39: las luminarias del túnel solicitan cupo dinámico al LightPool global (cero PointLights fijos extra por escena)

    var ribMatrices = [];
    var lampMatrices = [];
    var dummy = new THREE.Object3D();

    // Portal MASIVO de entrada/salida: baja 22 metros debajo de la ruta y 22m a los costados (sella 100% cualquier hueco!)
    // v5.2 — `topProfile` (opcional): lista [x, y] con el borde superior del muro siguiendo la ladera real,
    // así el muro de sellado queda enterrado y solo asoma el frente de hormigón de la boca.
    function makePortalWallGeometry(outerW, outerH, innerHW, innerH, topProfile) {
      var shape = new THREE.Shape();
      shape.moveTo(-outerW, -22.0);
      shape.lineTo( outerW, -22.0);
      if (topProfile && topProfile.length > 1) {
        for (var tp = topProfile.length - 1; tp >= 0; tp--) shape.lineTo(topProfile[tp][0], topProfile[tp][1]);
      } else {
        shape.lineTo( outerW,  outerH);
        shape.lineTo(-outerW,  outerH);
      }
      shape.closePath();

      var hole = new THREE.Path();
      hole.moveTo(-innerHW, -0.35);
      hole.lineTo(-innerHW,  3.35);
      hole.lineTo(-innerHW * 0.72, 5.45);
      hole.lineTo( 0.0,      innerH);
      hole.lineTo( innerHW * 0.72, 5.45);
      hole.lineTo( innerHW,  3.35);
      hole.lineTo( innerHW, -0.35);
      hole.closePath();
      shape.holes.push(hole);

      var geo = new THREE.ExtrudeGeometry(shape, {
        depth: 14.0,
        bevelEnabled: true,
        bevelThickness: 0.22,
        bevelSize: 0.22,
        bevelSegments: 1
      });
      geo.translate(0, 0, -7.0);
      return geo;
    }

    var portalGeo = makePortalWallGeometry(tunnelHW + 22.0, tunnelH + 15.0, tunnelHW - 0.05, tunnelH - 0.05);
    // Muro de ala lateral escalonado/inclinado (baja desde la boca hacia el talud, con UVs en metros!)
    var wingShape = new THREE.Shape();
    wingShape.moveTo(0.0, -20.0);
    wingShape.lineTo(10.5, -20.0);
    wingShape.lineTo(10.5, 1.35);
    wingShape.lineTo(3.2, tunnelH + 0.55);
    wingShape.lineTo(0.0, tunnelH + 1.25);
    wingShape.closePath();
    var wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.10, bevelSegments: 1 });
    wingGeo.translate(0, 0, -1.1);
    wingGeo.rotateY(Math.PI / 2);

    // Materiales adicionales v6.2.36 para los 3 tipos reales de túneles (con micro-relieve y acero galvanizado real!)
    var galTex = getGalleryConcreteTexture();
    var galleryWallMat = new THREE.MeshStandardMaterial({
      map: galTex, bumpMap: isMobTun ? null : galTex, bumpScale: 0.018,
      color: 0x9aa2ac, roughness: 0.90, metalness: 0.04, side: THREE.DoubleSide
    });
    var galleryPillarMat = new THREE.MeshStandardMaterial({
      map: galTex, bumpMap: isMobTun ? null : galTex, bumpScale: 0.014,
      color: 0x848b95, roughness: 0.86, metalness: 0.06
    });
    var galleryRailMat = new THREE.MeshStandardMaterial({
      color: 0x727b86, roughness: 0.44, metalness: 0.66, side: THREE.DoubleSide
    });
    var lampHousingMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.58, metalness: 0.62 });
    var stonePortalMat = new THREE.MeshStandardMaterial({
      map: getDarkStonePortalTexture(), color: 0xb8bec6, roughness: 0.94, metalness: 0.03, side: THREE.DoubleSide
    });
    var amberLampMat = new THREE.MeshBasicMaterial({ color: 0xffb454 });
    var reflectorMat = new THREE.MeshBasicMaterial({ color: 0xffa834 });
    var whiteReflectorMat = new THREE.MeshBasicMaterial({ color: 0xe6f0ff });
    var galleryCurbMat = new THREE.MeshStandardMaterial({ color: 0x5c636c, roughness: 0.92, metalness: 0.04, side: THREE.DoubleSide });

    var galleryColMats = [];
    var galleryBaseMats = [];
    var galleryHaunchMats = [];
    var galleryBeamMats = [];
    var railPostMats = [];
    var lampHousingMats = [];
    var tunnelArchMats = [];
    var reflectorMats = [];
    var whiteReflectorMats = [];
    var curbPos = [], curbIdx = [], cvc = 0;
    function pushCurbQuad(p0x, p0y, p0z, p1x, p1y, p1z, p2x, p2y, p2z, p3x, p3y, p3z) {
      curbPos.push(p0x, p0y, p0z, p1x, p1y, p1z, p2x, p2y, p2z, p3x, p3y, p3z);
      curbIdx.push(cvc, cvc + 1, cvc + 2, cvc + 1, cvc + 3, cvc + 2);
      cvc += 4;
    }
    function addCurbStrip(nA, nB, sideSign, outerX, width, height) {
      var inX = outerX - sideSign * width;
      var topInX = outerX - sideSign * (width * 0.72);
      var ax0 = nA.pos.x + nA.right.x * inX,    az0 = nA.pos.z + nA.right.z * inX;
      var ax1 = nA.pos.x + nA.right.x * topInX, az1 = nA.pos.z + nA.right.z * topInX;
      var ax2 = nA.pos.x + nA.right.x * outerX, az2 = nA.pos.z + nA.right.z * outerX;
      var bx0 = nB.pos.x + nB.right.x * inX,    bz0 = nB.pos.z + nB.right.z * inX;
      var bx1 = nB.pos.x + nB.right.x * topInX, bz1 = nB.pos.z + nB.right.z * topInX;
      var bx2 = nB.pos.x + nB.right.x * outerX, bz2 = nB.pos.z + nB.right.z * outerX;
      pushCurbQuad(ax0, nA.pos.y - 0.10, az0, ax1, nA.pos.y + height, az1, bx0, nB.pos.y - 0.10, bz0, bx1, nB.pos.y + height, bz1);
      pushCurbQuad(ax1, nA.pos.y + height, az1, ax2, nA.pos.y + height, az2, bx1, nB.pos.y + height, bz1, bx2, nB.pos.y + height, bz2);
    }

    // v5.20 — Perfil arqueado suave 13-puntos para bóveda orgánica de roca excavada (cero pinchos ni cortes bruscos!)
    var rockBaseProf = [
      [-tunnelHW,          -0.65],
      [-tunnelHW * 1.01,    0.95],
      [-tunnelHW * 0.99,    2.35],
      [-tunnelHW * 0.91,    3.60],
      [-tunnelHW * 0.74,    4.65],
      [-tunnelHW * 0.44,    5.45],
      [ 0.0,                tunnelH - 0.05],
      [ tunnelHW * 0.44,    5.45],
      [ tunnelHW * 0.74,    4.65],
      [ tunnelHW * 0.91,    3.60],
      [ tunnelHW * 0.99,    2.35],
      [ tunnelHW * 1.01,    0.95],
      [ tunnelHW,          -0.65]
    ];

    // Relieve rocoso sutil y orgánico en la bóveda (ondulación natural de estrato, nunca picos invasivos!)
    function rockJitter(idx, pIdx, seedBase) {
      if (pIdx === 0 || pIdx === rockBaseProf.length - 1) return [0, 0];
      var h1 = Math.sin(idx * 1.15 + pIdx * 1.85 + seedBase) * 0.24;
      var h2 = Math.cos(idx * 2.25 - pIdx * 1.25 + seedBase * 1.5) * 0.14;
      var jx = (h1 + h2) * 0.46;
      var jy = (Math.cos(idx * 1.35 + pIdx * 2.05 + seedBase) * 0.20 + h2 * 0.30);
      return [jx, jy];
    }

    for (var ti = 0; ti < tunnels.length; ti++) {
      var tun = tunnels[ti];
      var style = tun.style || "stone_portal_amber";
      var iStart = Math.max(2, Math.floor(tun.uStart * SAMPLES));
      var iEnd   = Math.min(SAMPLES - 2, Math.ceil(tun.uEnd * SAMPLES));
      if (iEnd <= iStart + 1) continue;

      var loopStart = Math.max(1, iStart - 1);
      var loopEnd   = Math.min(SAMPLES - 1, iEnd + 1);

      // --------------------------------------------------------
      // TIPO A: GALERÍA ANTI-ALUDES CON COLUMNAS ABIERTAS AL VALLE (Foto 3!)
      // --------------------------------------------------------
      if (style === "avalanche_gallery") {
        var openS = tun.openSide || -1; // +1 = derecha abierta, -1 = izquierda abierta
        var mtnS  = -openS;             // Lado del muro sólido contra la montaña
        var galH  = tunnelH - 0.45;
        var gPos = [], gUvs = [], gIdx = [], gvc = 0;
        var railPos = [], railIdx = [], rvc = 0;

        // Perfil asimétrico de galería con respaldo profundo hacia la montaña (sella cualquier celda recortada!)
        var galBackW = tunnelHW + (isMobTun ? 7.8 : 5.6);
        var galProf = [
          [mtnS * tunnelHW,        -0.60],
          [mtnS * tunnelHW,         galH - 1.15],
          [mtnS * (tunnelHW - 0.7), galH - 0.28],
          [mtnS * (tunnelHW - 1.6), galH],
          [openS * (tunnelHW + 0.18), galH + 0.12],
          [openS * (tunnelHW + 0.18), galH + 0.96],
          [mtnS * galBackW,           galH + 2.15],
          [mtnS * galBackW,          -18.0]
        ];

        for (var gi = loopStart; gi < loopEnd; gi++) {
          var ga = pts[gi], gb = pts[gi + 1];
          var guA = (gi - iStart) * 0.35, guB = (gi + 1 - iStart) * 0.35;
          for (var gp = 0; gp < galProf.length - 1; gp++) {
            var pA = galProf[gp], pB = galProf[gp + 1];
            var v0 = gp / (galProf.length - 1), v1 = (gp + 1) / (galProf.length - 1);
            gPos.push(
              ga.pos.x + ga.right.x * pA[0], ga.pos.y + pA[1], ga.pos.z + ga.right.z * pA[0],
              ga.pos.x + ga.right.x * pB[0], ga.pos.y + pB[1], ga.pos.z + ga.right.z * pB[0],
              gb.pos.x + gb.right.x * pA[0], gb.pos.y + pA[1], gb.pos.z + gb.right.z * pA[0],
              gb.pos.x + gb.right.x * pB[0], gb.pos.y + pB[1], gb.pos.z + gb.right.z * pB[0]
            );
            gUvs.push(guA, v0, guA, v1, guB, v0, guB, v1);
            gIdx.push(gvc, gvc + 1, gvc + 2, gvc + 1, gvc + 3, gvc + 2);
            gvc += 4;
          }

          // Cordón de hormigón + guardarrail metálico doble en el borde abierto al valle!
          var rxA = ga.pos.x + ga.right.x * openS * (tunnelHW - 0.15);
          var rzA = ga.pos.z + ga.right.z * openS * (tunnelHW - 0.15);
          var rxB = gb.pos.x + gb.right.x * openS * (tunnelHW - 0.15);
          var rzB = gb.pos.z + gb.right.z * openS * (tunnelHW - 0.15);
          var railHs = [[0.42, 0.72], [0.88, 1.12]];
          for (var rh = 0; rh < railHs.length; rh++) {
            railPos.push(
              rxA, ga.pos.y + railHs[rh][0], rzA,
              rxA, ga.pos.y + railHs[rh][1], rzA,
              rxB, gb.pos.y + railHs[rh][0], rzB,
              rxB, gb.pos.y + railHs[rh][1], rzB
            );
            railIdx.push(rvc, rvc + 1, rvc + 2, rvc + 1, rvc + 3, rvc + 2);
            rvc += 4;
          }

          // Cordones de hormigón en ambos lados (muro montaña + base continua de columnas)
          addCurbStrip(ga, gb, mtnS, mtnS * (tunnelHW + 0.02), 0.44, 0.36);
          addCurbStrip(ga, gb, openS, openS * (tunnelHW + 0.12), 0.62, 0.40);

          // Poste metálico intermedio del guardarrail en el borde abierto
          if (gi >= iStart && gi < iEnd) {
            var pMidX = (rxA + rxB) * 0.5, pMidY = (ga.pos.y + gb.pos.y) * 0.5, pMidZ = (rzA + rzB) * 0.5;
            dummy.position.set(pMidX, pMidY + 0.72, pMidZ);
            dummy.rotation.set(0, Math.atan2(gb.pos.x - ga.pos.x, gb.pos.z - ga.pos.z), 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            railPostMats.push(dummy.matrix.clone());
          }

          // Columnata cilíndrica + pedestal inferior + capitel superior + viga transversal de techo!
          if (gi >= iStart && gi <= iEnd) {
            var cxCol = ga.pos.x + ga.right.x * openS * (tunnelHW - 0.25);
            var czCol = ga.pos.z + ga.right.z * openS * (tunnelHW - 0.25);
            var cYawG = Math.atan2(ga.tan.x, ga.tan.z);
            dummy.position.set(cxCol, ga.pos.y + galH * 0.5 - 0.15, czCol);
            dummy.rotation.set(0, cYawG, 0);
            dummy.scale.set(1.0, (galH + 0.95) / 6.0, 1.0);
            dummy.updateMatrix();
            galleryColMats.push(dummy.matrix.clone());

            dummy.position.set(cxCol, ga.pos.y + 0.46, czCol);
            dummy.rotation.set(0, cYawG, 0);
            dummy.scale.set(1.0, 1.0, 1.0);
            dummy.updateMatrix();
            galleryBaseMats.push(dummy.matrix.clone());

            dummy.position.set(cxCol - ga.right.x * openS * 0.22, ga.pos.y + galH - 0.18, czCol - ga.right.z * openS * 0.22);
            dummy.rotation.set(0, cYawG, 0);
            dummy.scale.set(1.0, 1.0, 1.0);
            dummy.updateMatrix();
            galleryHaunchMats.push(dummy.matrix.clone());

            // Viga transversal cada 2 columnas para romper la losa plana y dar ritmo de velocidad
            if ((gi - iStart) % 2 === 0) {
              dummy.position.set(ga.pos.x, ga.pos.y + galH - 0.10, ga.pos.z);
              dummy.rotation.set(0, cYawG, 0);
              dummy.scale.set((tunnelHW * 1.92) / 10.0, 1.0, 1.0);
              dummy.updateMatrix();
              galleryBeamMats.push(dummy.matrix.clone());
            }

            // Balizas reflectantes discretas cada 4 segmentos en muro y baranda
            if ((gi - iStart) % 4 === 1) {
              dummy.position.set(ga.pos.x + ga.right.x * mtnS * (tunnelHW - 0.08), ga.pos.y + 0.92, ga.pos.z + ga.right.z * mtnS * (tunnelHW - 0.08));
              dummy.rotation.set(0, cYawG, 0);
              dummy.scale.set(1, 1, 1);
              dummy.updateMatrix();
              whiteReflectorMats.push(dummy.matrix.clone());

              dummy.position.set(rxA - ga.right.x * openS * 0.06, ga.pos.y + 0.78, rzA - ga.right.z * openS * 0.06);
              dummy.updateMatrix();
              reflectorMats.push(dummy.matrix.clone());
            }
          }

          // Colisionadores en muro de montaña y en la baranda/columnas abiertas
          if (colWorld && gi >= iStart && gi % 2 === 0 && gi + 2 <= iEnd) {
            var gc = pts[gi + 2];
            var cOffG = tunnelHW - 0.18;
            colWorld.addSegment(ga.pos.x - ga.right.x * cOffG, ga.pos.z - ga.right.z * cOffG, gc.pos.x - gc.right.x * cOffG, gc.pos.z - gc.right.z * cOffG, 0.35, "guardrail");
            colWorld.addSegment(ga.pos.x + ga.right.x * cOffG, ga.pos.z + ga.right.z * cOffG, gc.pos.x + gc.right.x * cOffG, gc.pos.z + gc.right.z * cOffG, 0.35, "guardrail");
          }

          // Luminaria con carcasa oscura y lente cálida cada 6 segmentos
          if (gi >= iStart && gi < iEnd && (gi - iStart) % 6 === 3) {
            var gYaw = Math.atan2(ga.tan.x, ga.tan.z);
            var glx = ga.pos.x + ga.right.x * mtnS * 1.35;
            var gly = ga.pos.y + galH - 0.18;
            var glz = ga.pos.z + ga.right.z * mtnS * 1.35;
            dummy.position.set(glx, gly + 0.07, glz);
            dummy.rotation.set(0, gYaw, 0);
            dummy.scale.set(0.82, 0.90, 0.86);
            dummy.updateMatrix();
            lampHousingMats.push(dummy.matrix.clone());

            dummy.position.set(glx, gly, glz);
            dummy.scale.set(0.60, 0.60, 0.76);
            dummy.updateMatrix();
            lampMatrices.push(dummy.matrix.clone());
            activeTunnelLamps.push(new THREE.Vector3(ga.pos.x, ga.pos.y + galH - 0.40, ga.pos.z));

            var gSpr = new THREE.Sprite(glowMat);
            gSpr.position.set(glx, gly - 0.10, glz);
            gSpr.scale.set(2.8, 1.15, 1);
            group.add(gSpr);
          }
        }

        var galGeo = new THREE.BufferGeometry();
        galGeo.setAttribute("position", new THREE.Float32BufferAttribute(gPos, 3));
        galGeo.setAttribute("uv", new THREE.Float32BufferAttribute(gUvs, 2));
        galGeo.setIndex(gIdx);
        galGeo.computeVertexNormals();
        var galMesh = new THREE.Mesh(galGeo, galleryWallMat);
        galMesh.castShadow = !isMobTun;
        galMesh.receiveShadow = true;
        group.add(galMesh);

        if (railPos.length > 0) {
          var rlGeo = new THREE.BufferGeometry();
          rlGeo.setAttribute("position", new THREE.Float32BufferAttribute(railPos, 3));
          rlGeo.setIndex(railIdx);
          rlGeo.computeVertexNormals();
          group.add(new THREE.Mesh(rlGeo, galleryRailMat));
        }

        // Viga frontal limpia de entrada y salida (sin muro cerrado en el lado abierto!)
        var gEnds = [{ node: pts[iStart], flip: false }, { node: pts[iEnd], flip: true }];
        for (var ge = 0; ge < gEnds.length; ge++) {
          var gn = gEnds[ge].node;
          var gg = new THREE.Group();
          gg.position.copy(gn.pos);
          gg.rotation.y = Math.atan2(gn.tan.x, gn.tan.z) + (gEnds[ge].flip ? Math.PI : 0);
          var headerBeam = new THREE.Mesh(new THREE.BoxGeometry(tunnelHW * 2 + 2.4, 1.35, 1.4), galleryWallMat);
          headerBeam.position.set(0, galH + 0.55, 0);
          var mtnButt = new THREE.Mesh(new THREE.BoxGeometry(isMobTun ? 8.2 : 6.2, 24.0, 4.6), galleryWallMat);
          var buttSign = gEnds[ge].flip ? 1 : -1;
          mtnButt.position.set(mtnS * buttSign * (tunnelHW + (isMobTun ? 3.8 : 2.8)), -3.0, 0);
          var fasciaTrim = new THREE.Mesh(new THREE.BoxGeometry(tunnelHW * 2 + 2.5, 0.16, 1.52), lampHousingMat);
          fasciaTrim.position.set(0, galH - 0.12, 0);
          gg.add(headerBeam, fasciaTrim, mtnButt);
          group.add(gg);
        }
        continue;
      }

      // --------------------------------------------------------
      // TIPO B: TÚNEL EXCAVADO EN ROCA VIVA (`raw_rock`, Fotos 1, 2 y 5!)
      // TIPO C: PORTAL DE PIEDRA OSCURA + DOBLE LUZ ÁMBAR (`stone_portal_amber`, Foto 4!)
      // --------------------------------------------------------
      var isRawRock = (style === "raw_rock");
      var rockTone  = tun.rockTone || "dark";
      var seedT     = (ti + 1) * 19.37;
      var activeProf = isRawRock ? rockBaseProf : profile;
      var rockTintHex = (rockTone === "warm") ? 0xd9c2a0 : ((rockTone === "granite") ? 0x9aa0a8 : 0x868a90);
      var rawRockTex = isRawRock ? getRawRockTunnelTexture(rockTone) : null;
      var activeWallMat = isRawRock
        ? new THREE.MeshStandardMaterial({
            map: rawRockTex,
            bumpMap: isMobTun ? null : rawRockTex,
            bumpScale: 0.024,
            color: rockTintHex,
            roughness: 0.97, metalness: 0.01, flatShading: true, side: THREE.DoubleSide
          })
        : wallMat;
      var rawRockPortalMat = isRawRock
        ? new THREE.MeshStandardMaterial({
            map: cloneTexRepeat(getRawRockTunnelTexture(rockTone), 0.14, 0.14),
            color: rockTintHex,
            roughness: 0.97, metalness: 0.01, flatShading: true, side: THREE.DoubleSide
          })
        : null;

      var positions = [], uvs = [], indices = [], vc = 0;
      var outPos = [], outUvs = [], outIdx = [], ovc = 0;

      for (var i = loopStart; i < loopEnd; i++) {
        var a = pts[i], b = pts[i + 1];
        var uA = (i - iStart) * (isRawRock ? 0.55 : 0.42);
        var uB = (i + 1 - iStart) * (isRawRock ? 0.55 : 0.42);

        for (var p = 0; p < activeProf.length - 1; p++) {
          var p0 = activeProf[p], p1 = activeProf[p + 1];
          var jA0 = isRawRock ? rockJitter(i, p, seedT)         : [0, 0];
          var jA1 = isRawRock ? rockJitter(i, p + 1, seedT)     : [0, 0];
          var jB0 = isRawRock ? rockJitter(i + 1, p, seedT)     : [0, 0];
          var jB1 = isRawRock ? rockJitter(i + 1, p + 1, seedT) : [0, 0];
          var v0 = p / (activeProf.length - 1);
          var v1 = (p + 1) / (activeProf.length - 1);

          positions.push(
            a.pos.x + a.right.x * (p0[0] + jA0[0]), a.pos.y + p0[1] + jA0[1], a.pos.z + a.right.z * (p0[0] + jA0[0]),
            a.pos.x + a.right.x * (p1[0] + jA1[0]), a.pos.y + p1[1] + jA1[1], a.pos.z + a.right.z * (p1[0] + jA1[0]),
            b.pos.x + b.right.x * (p0[0] + jB0[0]), b.pos.y + p0[1] + jB0[1], b.pos.z + b.right.z * (p0[0] + jB0[0]),
            b.pos.x + b.right.x * (p1[0] + jB1[0]), b.pos.y + p1[1] + jB1[1], b.pos.z + b.right.z * (p1[0] + jB1[0])
          );
          uvs.push(uA, v0, uA, v1, uB, v0, uB, v1);
          indices.push(vc, vc + 1, vc + 2, vc + 1, vc + 3, vc + 2);
          vc += 4;
        }

        for (var op = 0; op < outerProfile.length - 1; op++) {
          var op0 = outerProfile[op], op1 = outerProfile[op + 1];
          outPos.push(
            a.pos.x + a.right.x * op0[0], a.pos.y + op0[1], a.pos.z + a.right.z * op0[0],
            a.pos.x + a.right.x * op1[0], a.pos.y + op1[1], a.pos.z + a.right.z * op1[0],
            b.pos.x + b.right.x * op0[0], b.pos.y + op0[1], b.pos.z + b.right.z * op0[0],
            b.pos.x + b.right.x * op1[0], b.pos.y + op1[1], b.pos.z + b.right.z * op1[0]
          );
          var ouA = (i - iStart) * 4.2, ouB = (i + 1 - iStart) * 4.2;
          outUvs.push(ouA, op * 2.2, ouA, (op + 1) * 2.2, ouB, op * 2.2, ouB, (op + 1) * 2.2);
          outIdx.push(ovc, ovc + 1, ovc + 2, ovc + 1, ovc + 3, ovc + 2);
          ovc += 4;
        }
        outPos.push(
          a.pos.x - a.right.x * outHW, a.pos.y - 0.12, a.pos.z - a.right.z * outHW,
          a.pos.x + a.right.x * outHW, a.pos.y - 0.12, a.pos.z + a.right.z * outHW,
          b.pos.x - b.right.x * outHW, b.pos.y - 0.12, b.pos.z - b.right.z * outHW,
          b.pos.x + b.right.x * outHW, b.pos.y - 0.12, b.pos.z + b.right.z * outHW
        );
        outUvs.push(0, 0, outHW * 2, 0, 0, 4.2, outHW * 2, 4.2);
        outIdx.push(ovc, ovc + 1, ovc + 2, ovc + 1, ovc + 3, ovc + 2);
        ovc += 4;

        if (colWorld && i >= iStart && i % 2 === 0 && i + 2 <= iEnd) {
          var c = pts[i + 2];
          var cOff = tunnelHW - (isRawRock ? 0.42 : 0.15);
          colWorld.addSegment(a.pos.x - a.right.x * cOff, a.pos.z - a.right.z * cOff, c.pos.x - c.right.x * cOff, c.pos.z - c.right.z * cOff, 0.35, isRawRock ? "rock" : "guardrail");
          colWorld.addSegment(a.pos.x + a.right.x * cOff, a.pos.z + a.right.z * cOff, c.pos.x + c.right.x * cOff, c.pos.z + c.right.z * cOff, 0.35, isRawRock ? "rock" : "guardrail");
        }

        // Cordón continuo a ambos lados (cierra la junta asfalto-pared en túneles cerrados y de roca)
        addCurbStrip(a, b, -1, -(tunnelHW + 0.04), isRawRock ? 0.34 : 0.46, isRawRock ? 0.24 : 0.34);
        addCurbStrip(a, b,  1,  (tunnelHW + 0.04), isRawRock ? 0.34 : 0.46, isRawRock ? 0.24 : 0.34);

        if (isRawRock) {
          // v5.20 — Túnel de roca viva limpio (SIN pinchos en el techo!): balizas reflectantes discretas y luz ambiental suave
          var yawR = Math.atan2(a.tan.x, a.tan.z);
          if (i >= iStart && i < iEnd && (i - iStart) % 4 === 2) {
            for (var rfs = -1; rfs <= 1; rfs += 2) {
              dummy.position.set(a.pos.x + a.right.x * rfs * (tunnelHW - 0.42), a.pos.y + 0.92, a.pos.z + a.right.z * rfs * (tunnelHW - 0.42));
              dummy.rotation.set(0, yawR, 0);
              dummy.scale.set(1, 1, 1);
              dummy.updateMatrix();
              reflectorMats.push(dummy.matrix.clone());
            }
          }
          if (i >= iStart && i < iEnd && (i - iStart) % 8 === 4) {
            activeTunnelLamps.push(new THREE.Vector3(a.pos.x, a.pos.y + tunnelH - 0.70, a.pos.z));
          }
        } else {
          // TIPO C (`stone_portal_amber`): balizas reflectantes laterales + doble hilera cálida + costillas!
          if (i >= iStart && i < iEnd && (i - iStart) % 4 === 2) {
            var yawRefC = Math.atan2(a.tan.x, a.tan.z);
            dummy.position.set(a.pos.x - a.right.x * (tunnelHW - 0.10), a.pos.y + 0.90, a.pos.z - a.right.z * (tunnelHW - 0.10));
            dummy.rotation.set(0, yawRefC, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            whiteReflectorMats.push(dummy.matrix.clone());
            dummy.position.set(a.pos.x + a.right.x * (tunnelHW - 0.10), a.pos.y + 0.90, a.pos.z + a.right.z * (tunnelHW - 0.10));
            dummy.updateMatrix();
            reflectorMats.push(dummy.matrix.clone());
          }
          if (i >= iStart && i < iEnd && (i - iStart) % 3 === 1) {
            var yawA = Math.atan2(a.tan.x, a.tan.z);
            for (var ls = -1; ls <= 1; ls += 2) {
              var lOffX = ls * (tunnelHW * 0.42);
              var lxA = a.pos.x + a.right.x * lOffX;
              var lyA = a.pos.y + tunnelH - 0.62;
              var lzA = a.pos.z + a.right.z * lOffX;
              dummy.position.set(lxA, lyA + 0.08, lzA);
              dummy.rotation.set(0, yawA, 0);
              dummy.scale.set(0.76, 0.90, 0.84);
              dummy.updateMatrix();
              lampHousingMats.push(dummy.matrix.clone());

              dummy.position.set(lxA, lyA, lzA);
              dummy.scale.set(0.52, 0.62, 0.72);
              dummy.updateMatrix();
              lampMatrices.push(dummy.matrix.clone());

              if ((i - iStart) % 6 === 1) {
                var sprP = new THREE.Sprite(glowMat);
                sprP.position.set(lxA, lyA - 0.12, lzA);
                sprP.scale.set(2.6, 1.1, 1);
                group.add(sprP);
              }
            }
            if ((i - iStart) % 6 === 1) {
              var lxC = a.pos.x, lyC = a.pos.y + tunnelH - 0.55, lzC = a.pos.z;
              activeTunnelLamps.push(new THREE.Vector3(lxC, lyC, lzC));

              for (var rs = -1; rs <= 1; rs += 2) {
                dummy.position.set(a.pos.x + a.right.x * rs * (tunnelHW - 0.20), a.pos.y + 1.75, a.pos.z + a.right.z * rs * (tunnelHW - 0.20));
                dummy.rotation.set(0, yawA, 0);
                dummy.scale.set(1.0, 1.0, 1.0);
                dummy.updateMatrix();
                ribMatrices.push(dummy.matrix.clone());
              }
              dummy.position.set(a.pos.x, a.pos.y + tunnelH - 0.34, a.pos.z);
              dummy.rotation.set(0, yawA, 0);
              dummy.scale.set((tunnelHW * 1.48) / 10.0, 1.0, 1.0);
              dummy.updateMatrix();
              tunnelArchMats.push(dummy.matrix.clone());
            }
          }
        }
      }

      var tunGeo = new THREE.BufferGeometry();
      tunGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      tunGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      tunGeo.setIndex(indices);
      tunGeo.computeVertexNormals();
      var tunMesh = new THREE.Mesh(tunGeo, activeWallMat);
      tunMesh.castShadow = !isMobTun;
      tunMesh.receiveShadow = true;
      group.add(tunMesh);

      var outGeo = new THREE.BufferGeometry();
      outGeo.setAttribute("position", new THREE.Float32BufferAttribute(outPos, 3));
      outGeo.setAttribute("uv", new THREE.Float32BufferAttribute(outUvs, 2));
      outGeo.setIndex(outIdx);
      outGeo.computeVertexNormals();
      var outMesh = new THREE.Mesh(outGeo, isRawRock ? rawRockPortalMat : outerShellMat);
      outMesh.receiveShadow = true;
      group.add(outMesh);

      // Portales 3D diferenciados: Roca viva rústica (sin cartel!) vs Mampostería de piedra oscura + contrafuertes (Foto 4!)
      var portalEnds = [{ node: pts[iStart], flip: false }, { node: pts[iEnd], flip: true }];
      var pMatUse = isRawRock ? rawRockPortalMat : stonePortalMat;
      var signMat = null;
      if (!isRawRock) {
        signMat = new THREE.MeshBasicMaterial({ map: createPortalSignTexture(tun.name || "TÚNEL RALLY") });
      }
      for (var pe = 0; pe < portalEnds.length; pe++) {
        var pn = portalEnds[pe].node;
        var pg = new THREE.Group();
        pg.position.copy(pn.pos);
        pg.rotation.y = Math.atan2(pn.tan.x, pn.tan.z) + (portalEnds[pe].flip ? Math.PI : 0);

        var endGeo = portalGeo;
        if (typeof getTerrY === "function") {
          pg.updateMatrixWorld(true);
          var pOuterW = tunnelHW + 22.0, pMaxTop = tunnelH + 16.0;
          var headHW = tunnelHW + (isRawRock ? 7.2 : 6.4), headTop = tunnelH + (isRawRock ? 4.4 : 3.8);
          var topProf = [];
          var _pv = new THREE.Vector3();
          for (var px = -pOuterW; px <= pOuterW + 0.01; px += 2.75) {
            // Muestrear solo en el lado de la montaña (z = 2..7) para que la calzada plana exterior no hunda el muro lateral!
            var lowest = Infinity;
            for (var pzI = 0; pzI < 3; pzI++) {
              _pv.set(px, 0, 2.0 + pzI * 2.5);
              pg.localToWorld(_pv);
              var gy = getTerrY(_pv.x, _pv.z);
              if (isFinite(gy) && gy < lowest) lowest = gy;
            }
            var topY = isFinite(lowest) ? (lowest - pn.pos.y - 0.4) : pMaxTop;
            var absPx = Math.abs(px);
            var hTarget = headTop + (isRawRock ? Math.sin(px * 0.9 + pe) * 1.1 : 0);
            if (absPx <= headHW) {
              topY = Math.max(topY, hTarget);
            } else if (absPx < headHW + 8.0) {
              var uW = (absPx - headHW) / 8.0;
              var tWing = 1.0 - uW * uW * (3.0 - 2.0 * uW);
              topY = Math.max(topY, hTarget * tWing);
            }
            topProf.push([px, Math.max(-20.0, Math.min(pMaxTop, topY))]);
          }
          endGeo = makePortalWallGeometry(pOuterW, pMaxTop, tunnelHW - 0.05, tunnelH - 0.05, topProf);
        }
        var wall = new THREE.Mesh(endGeo, pMatUse);
        wall.castShadow = !(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
        wall.receiveShadow = true;
        pg.add(wall);

        var wingMatUse = isRawRock ? rawRockPortalMat : concreteMat;
        var wingL = new THREE.Mesh(wingGeo, wingMatUse);
        wingL.position.set(-(tunnelHW + 1.8), 0.0, -7.0);
        wingL.rotation.y = 0.22;
        var wingR = new THREE.Mesh(wingGeo, wingMatUse);
        wingR.position.set( (tunnelHW + 1.8), 0.0, -7.0);
        wingR.rotation.y = -0.22;
        pg.add(wingL, wingR);

        if (isRawRock) {
          // v5.47c — Collarín esculpido de roca estratificada (reemplaza las esferas IcosahedronGeometry!)
          var collarShape = new THREE.Shape();
          var cOuterPts = [
            [-tunnelHW - 2.6, -2.0],
            [-tunnelHW - 2.9,  1.8],
            [-tunnelHW - 2.2,  4.4],
            [-tunnelHW * 0.88, tunnelH + 1.15],
            [-tunnelHW * 0.42, tunnelH + 1.95],
            [ 0.0,             tunnelH + 2.25],
            [ tunnelHW * 0.46, tunnelH + 1.80],
            [ tunnelHW * 0.90, tunnelH + 1.05],
            [ tunnelHW + 2.3,  4.2],
            [ tunnelHW + 2.8,  1.6],
            [ tunnelHW + 2.6, -2.0]
          ];
          collarShape.moveTo(cOuterPts[0][0], cOuterPts[0][1]);
          for (var cp = 1; cp < cOuterPts.length; cp++) {
            var jxC = Math.sin(cp * 2.1 + pe * 1.7) * 0.28;
            var jyC = Math.cos(cp * 1.6 + pe * 2.3) * 0.22;
            collarShape.lineTo(cOuterPts[cp][0] + jxC, cOuterPts[cp][1] + (cp > 0 && cp < cOuterPts.length - 1 ? jyC : 0));
          }
          collarShape.closePath();
          var collarHole = new THREE.Path();
          collarHole.moveTo(-tunnelHW - 0.02, -0.5);
          collarHole.lineTo(-tunnelHW - 0.02,  3.35);
          collarHole.lineTo(-tunnelHW * 0.72,  5.45);
          collarHole.lineTo( 0.0,              tunnelH);
          collarHole.lineTo( tunnelHW * 0.72,  5.45);
          collarHole.lineTo( tunnelHW + 0.02,  3.35);
          collarHole.lineTo( tunnelHW + 0.02, -0.5);
          collarHole.closePath();
          collarShape.holes.push(collarHole);
          var collarGeo = new THREE.ExtrudeGeometry(collarShape, { depth: 1.45, bevelEnabled: true, bevelThickness: 0.28, bevelSize: 0.24, bevelSegments: 1 });
          collarGeo.translate(0, 0, -8.35);
          var collarMesh = new THREE.Mesh(collarGeo, rawRockPortalMat);
          collarMesh.receiveShadow = true;
          pg.add(collarMesh);

          // Cornisa irregular de estrato natural sobre la boca (sin esferas!)
          var ledgeShape = new THREE.Shape();
          ledgeShape.moveTo(-tunnelHW - 3.6, tunnelH + 1.25);
          ledgeShape.lineTo(-tunnelHW * 0.55, tunnelH + 2.85 + (pe % 2) * 0.35);
          ledgeShape.lineTo( 0.2,             tunnelH + 3.15);
          ledgeShape.lineTo( tunnelHW * 0.62, tunnelH + 2.65);
          ledgeShape.lineTo( tunnelHW + 3.6,  tunnelH + 1.15);
          ledgeShape.lineTo( tunnelHW + 3.2,  tunnelH + 0.35);
          ledgeShape.lineTo(-tunnelHW - 3.2,  tunnelH + 0.45);
          ledgeShape.closePath();
          var ledgeGeo = new THREE.ExtrudeGeometry(ledgeShape, { depth: 1.1, bevelEnabled: true, bevelThickness: 0.20, bevelSize: 0.16, bevelSegments: 1 });
          ledgeGeo.translate(0, 0, -8.1);
          var ledgeMesh = new THREE.Mesh(ledgeGeo, rawRockPortalMat);
          pg.add(ledgeMesh);
        } else {
          // Arco dovelado de hormigón texturizado + contrafuertes + cornisa superior
          var archShape = new THREE.Shape();
          archShape.moveTo(-tunnelHW - 1.15, -0.6);
          archShape.lineTo(-tunnelHW - 1.15,  3.55);
          archShape.lineTo(-tunnelHW * 0.78,  5.95);
          archShape.lineTo( 0.0,              tunnelH + 0.78);
          archShape.lineTo( tunnelHW * 0.78,  5.95);
          archShape.lineTo( tunnelHW + 1.15,  3.55);
          archShape.lineTo( tunnelHW + 1.15, -0.6);
          archShape.closePath();
          var archHole = new THREE.Path();
          archHole.moveTo(-tunnelHW + 0.04, -0.4);
          archHole.lineTo(-tunnelHW + 0.04,  3.35);
          archHole.lineTo(-tunnelHW * 0.72,  5.45);
          archHole.lineTo( 0.0,              tunnelH - 0.02);
          archHole.lineTo( tunnelHW * 0.72,  5.45);
          archHole.lineTo( tunnelHW - 0.04,  3.35);
          archHole.lineTo( tunnelHW - 0.04, -0.4);
          archHole.closePath();
          archShape.holes.push(archHole);
          var archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.75, bevelEnabled: true, bevelThickness: 0.10, bevelSize: 0.08, bevelSegments: 1 });
          archGeo.translate(0, 0, -7.75);
          pg.add(new THREE.Mesh(archGeo, concreteMat));

          var buttGeo = new THREE.BoxGeometry(2.1, tunnelH + 3.6, 2.4);
          var buttL = new THREE.Mesh(buttGeo, concreteBoxMat); buttL.position.set(-(tunnelHW + 4.4), (tunnelH + 1.6) * 0.5, -7.4);
          var buttR = new THREE.Mesh(buttGeo, concreteBoxMat); buttR.position.set( (tunnelHW + 4.4), (tunnelH + 1.6) * 0.5, -7.4);
          var capGeo = new THREE.BoxGeometry((tunnelHW + 5.6) * 2, 0.72, 2.2);
          var capTop = new THREE.Mesh(capGeo, concreteBoxMat); capTop.position.set(0, tunnelH + 3.55, -7.35);
          var signBoard = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.35, 0.25), signMat);
          signBoard.position.set(0, tunnelH + 1.65, -7.32);
          pg.add(buttL, buttR, capTop, signBoard);
        }

        group.add(pg);
      }
    }

    if (curbPos.length > 0) {
      var curbGeo = new THREE.BufferGeometry();
      curbGeo.setAttribute("position", new THREE.Float32BufferAttribute(curbPos, 3));
      curbGeo.setIndex(curbIdx);
      curbGeo.computeVertexNormals();
      var curbMesh = new THREE.Mesh(curbGeo, galleryCurbMat);
      curbMesh.receiveShadow = true;
      group.add(curbMesh);
    }
    var _addTunInst = function (geo, mat, mats, castSh, recvSh) {
      if (!mats || !mats.length) return;
      var inst;
      if (cullList && window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced) {
        inst = window.CMR.SpatialChunks.chunkInstanced(geo, mat, mats, null, {
          chunkSize: 360,
          category: "structure",
          cullList: cullList,
          castShadow: !!castSh,
          receiveShadow: !!recvSh
        });
      } else {
        inst = new THREE.InstancedMesh(geo, mat, mats.length);
        for (var ti = 0; ti < mats.length; ti++) inst.setMatrixAt(ti, mats[ti]);
        inst.castShadow = !!castSh;
        inst.receiveShadow = !!recvSh;
        inst.frustumCulled = false;
        freezeStaticMesh(inst);
      }
      if (inst) group.add(inst);
    };
    _addTunInst(new THREE.CylinderGeometry(0.30, 0.34, 6.0, 12), galleryPillarMat, galleryColMats, !isMobTun, true);
    _addTunInst(new THREE.BoxGeometry(0.84, 0.32, 0.84), galleryCurbMat, galleryBaseMats, false, true);
    _addTunInst(new THREE.BoxGeometry(10.0, 0.34, 0.48), galleryPillarMat, galleryBeamMats, false, true);
    _addTunInst(new THREE.BoxGeometry(0.10, 0.78, 0.12), lampHousingMat, railPostMats, false, false);
    _addTunInst(new THREE.BoxGeometry(0.62, 0.14, 3.25), lampHousingMat, lampHousingMats, false, false);
    _addTunInst(new THREE.BoxGeometry(10.0, 0.28, 0.50), ribMat, tunnelArchMats, false, false);
    _addTunInst(new THREE.BoxGeometry(0.08, 0.22, 0.10), whiteReflectorMat, whiteReflectorMats, false, false);
    _addTunInst(new THREE.BoxGeometry(1.10, 0.52, 0.92), galleryCurbMat, galleryHaunchMats, false, false);
    _addTunInst(new THREE.BoxGeometry(0.10, 0.24, 0.10), reflectorMat, reflectorMats, false, false);
    _addTunInst(new THREE.BoxGeometry(0.45, 0.14, 3.0), amberLampMat, lampMatrices, false, false);
    _addTunInst(new THREE.BoxGeometry(0.36, 3.6, 0.55), ribMat, ribMatrices, false, false);
    return { outerShellMat: outerShellMat, concreteMat: concreteMat, concreteBoxMat: concreteBoxMat, galleryWallMat: galleryWallMat };
  }

    // Pianos rojo/blanco en el interior de las curvas cerradas de asfalto
  // ==========================================================
  // v5.46 — Infraestructura 3D de Circuitos Cerrados (Autódromo)
  //   Recta principal (meta a cuadros + grilla + semáforo de 5 luces),
  //   pit lane + edificio de boxes, tribuna, escapatorias y barreras.
  // ==========================================================
  function sampleCircuitNodeByDist(pts, distSigned) {
    var nWrap = pts.length - 1;
    var totLen = pts[nWrap].dist || 1;
    var d = ((distSigned % totLen) + totLen) % totLen;
    var lo = 0, hi = nWrap;
    while (lo + 1 < hi) {
      var mid = (lo + hi) >> 1;
      if ((pts[mid].dist || 0) <= d) lo = mid;
      else hi = mid;
    }
    var a = pts[lo], b = pts[hi];
    var span = Math.max(1e-4, (b.dist || 0) - (a.dist || 0));
    var t = Math.max(0, Math.min(1, (d - (a.dist || 0)) / span));
    var pos = a.pos.clone().lerp(b.pos, t);
    var tan = a.tan.clone().lerp(b.tan, t).normalize();
    var right = a.right.clone().lerp(b.right, t).normalize();
    var hwA = a.halfWidth || 7.4, hwB = b.halfWidth || 7.4;
    return { pos: pos, tan: tan, right: right, halfWidth: hwA + (hwB - hwA) * t, dist: d, u: d / totLen };
  }

  var circuitAsphTexCache = null;
  function createCircuitAsphaltTexture() {
    if (circuitAsphTexCache) return circuitAsphTexCache;
    var W = 1024, H = 512;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    // Base asfalto FIA gris antracita oscuro mate-satinado (sin ondas negras artificiales)
    ctx.fillStyle = "#282b32";
    ctx.fillRect(0, 0, W, H);
    // Micrograno procedural de árido fino (determinista, tileable verticalmente)
    for (var i = 0; i < 34000; i++) {
      var rx = (Math.sin(i * 12.9898 + 1.23) * 43758.5453) % 1; rx = (rx - Math.floor(rx)) * W;
      var ry = (Math.sin(i * 78.233 + 4.56) * 19341.21) % 1;   ry = (ry - Math.floor(ry)) * H;
      var r = i % 6;
      var v = (r === 0) ? 84 : ((r === 1) ? 70 : ((r === 2) ? 42 : ((r === 3) ? 50 : 60)));
      var sz = (r === 0) ? 2.0 : 1.3;
      ctx.fillStyle = "rgba(" + v + "," + (v + 1) + "," + (v + 4) + ",0.34)";
      ctx.fillRect(rx, ry, sz, sz);
    }
    // Sutil desgaste longitudinal más oscuro en la línea ideal de carrera (rubbering-in)
    var g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0.00, "rgba(18,20,24,0.16)");
    g.addColorStop(0.14, "rgba(40,44,50,0.00)");
    g.addColorStop(0.30, "rgba(14,16,20,0.16)");
    g.addColorStop(0.37, "rgba(10,12,16,0.24)");
    g.addColorStop(0.45, "rgba(16,18,24,0.12)");
    g.addColorStop(0.50, "rgba(22,25,31,0.06)");
    g.addColorStop(0.55, "rgba(16,18,24,0.12)");
    g.addColorStop(0.63, "rgba(10,12,16,0.24)");
    g.addColorStop(0.70, "rgba(14,16,20,0.16)");
    g.addColorStop(0.86, "rgba(40,44,50,0.00)");
    g.addColorStop(1.00, "rgba(18,20,24,0.16)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Micro-bandas muy suaves de goma a lo largo del eje longitudinal
    for (var s = 0; s < 14; s++) {
      var sx = (0.28 + ((s * 0.033) % 0.44)) * W;
      ctx.fillStyle = "rgba(12,14,18,0.05)";
      ctx.fillRect(sx, 0, 8 + (s % 4) * 5, H);
    }
    // Dos líneas blancas continuas de borde de pista (track limits ~18 cm de ancho en 16 m = ~12 px)
    var lineW = 12, lineInset = 14;
    ctx.fillStyle = "#eceff4";
    ctx.fillRect(lineInset, 0, lineW, H);
    ctx.fillRect(W - lineInset - lineW, 0, lineW, H);
    // Leve desgaste de caucho encima de las líneas blancas
    for (var w = 0; w < 260; w++) {
      var wy = ((Math.sin(w * 37.7) * 43758.5) % 1); wy = (wy - Math.floor(wy)) * H;
      var wxOff = ((Math.sin(w * 91.1) * 19341.2) % 1); wxOff = (wxOff - Math.floor(wxOff)) * lineW;
      ctx.fillStyle = "rgba(42,46,54,0.22)";
      ctx.fillRect(lineInset + wxOff, wy, 2.5, 4 + (w % 5) * 2);
      ctx.fillRect(W - lineInset - lineW + wxOff, (wy + 173) % H, 2.5, 4 + (w % 5) * 2);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    tex.userData = { keepShared: true };
    circuitAsphTexCache = tex;
    return tex;
  }

  var circuitAsphRoughTexCache = null;
  function createCircuitAsphaltRoughnessTexture() {
    if (circuitAsphRoughTexCache) return circuitAsphRoughTexCache;
    var W = 512, H = 256;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    // Mayor rugosidad fuera de trazada (~0.92), más satinado en la trazada engomada (~0.76)
    var g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0.00, "rgb(238,238,238)");
    g.addColorStop(0.16, "rgb(234,234,234)");
    g.addColorStop(0.32, "rgb(206,206,206)");
    g.addColorStop(0.38, "rgb(192,192,192)");
    g.addColorStop(0.50, "rgb(218,218,218)");
    g.addColorStop(0.62, "rgb(192,192,192)");
    g.addColorStop(0.68, "rgb(206,206,206)");
    g.addColorStop(0.84, "rgb(234,234,234)");
    g.addColorStop(1.00, "rgb(238,238,238)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    for (var i = 0; i < 8000; i++) {
      var rx = (Math.sin(i * 23.17) * 43758.5) % 1; rx = (rx - Math.floor(rx)) * W;
      var ry = (Math.sin(i * 61.91) * 19341.2) % 1; ry = (ry - Math.floor(ry)) * H;
      var v = (i % 2 === 0) ? 245 : 185;
      ctx.fillStyle = "rgba(" + v + "," + v + "," + v + ",0.18)";
      ctx.fillRect(rx, ry, 2, 2);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    circuitAsphRoughTexCache = tex;
    return tex;
  }

  var circuitEdgeAoTexCache = null;
  function createCircuitEdgeAoTexture() {
    if (circuitEdgeAoTexCache) return circuitEdgeAoTexCache;
    var c = document.createElement("canvas"); c.width = 64; c.height = 16;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0.0, "rgba(6,10,6,0.72)");
    g.addColorStop(0.35, "rgba(8,14,8,0.42)");
    g.addColorStop(0.75, "rgba(8,14,8,0.12)");
    g.addColorStop(1.0, "rgba(8,14,8,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 16);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.userData = { keepShared: true };
    circuitEdgeAoTexCache = tex;
    return tex;
  }

  var circuitPitAsphTexCache = null;
  function createCircuitPitAsphaltTexture() {
    if (circuitPitAsphTexCache) return circuitPitAsphTexCache;
    var c = document.createElement("canvas"); c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#313640"; ctx.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 11000; i++) {
      var x = (Math.sin(i * 19.73) * 43758.5453) % 1; x = (x - Math.floor(x)) * 512;
      var y = (Math.sin(i * 53.19) * 19341.21) % 1;   y = (y - Math.floor(y)) * 512;
      var r = i % 4;
      var v = (r === 0) ? 74 : ((r === 1) ? 58 : ((r === 2) ? 38 : 48));
      ctx.fillStyle = "rgba(" + v + "," + (v + 2) + "," + (v + 5) + ",0.40)";
      ctx.fillRect(x, y, 2, 2);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    circuitPitAsphTexCache = tex;
    return tex;
  }

  var circuitPitTexCache = null;
  function createCircuitPitBuildingTex() {
    if (circuitPitTexCache) return circuitPitTexCache;
    var c = document.createElement("canvas"); c.width = 1024; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#181c24"; ctx.fillRect(0, 0, 1024, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding; tex.userData = { keepShared: true };
    circuitPitTexCache = tex;
    return tex;
  }

  function createSpaPitFasciaTex(stageDef) {
    var isSpa = !!(stageDef && (stageDef.id === "cr_spa" || (stageDef.name && stageDef.name.indexOf("SPA") >= 0)));
    var key = isSpa ? "_spaPitFasciaTex_SPA" : ("_spaPitFasciaTex_" + (stageDef ? stageDef.id : "gen"));
    if (window.CMR[key]) return window.CMR[key];
    var W = 2048, H = 192, bays = 12, bw = W / bays;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    // Fondo marco gris oscuro
    ctx.fillStyle = "#1c212b";
    ctx.fillRect(0, 0, W, H);
    // 12 módulos: en pista (pitSide=+1), u=1 (derecha del canvas) está en primer plano (-Z) -> box "18",
    // siguiendo correlativamente hacia el fondo (17, 16, ..., 07).
    var badgeCode = isSpa ? "SPA" : ((stageDef && stageDef.code) ? stageDef.code.split(" ")[0].slice(0, 4) : "FIA");
    for (var i = 0; i < bays; i++) {
      var x = i * bw;
      var boxNum = 7 + i; // i=0 -> 07 (fondo), i=11 -> 18 (primer plano derecha)
      var numStr = (boxNum < 10) ? ("0" + boxNum) : String(boxNum);
      // Panel rectangular claro/blanco enmarcado en gris oscuro
      ctx.fillStyle = "#e7ebf1";
      ctx.fillRect(x + 7, 12, bw - 14, H - 24);
      ctx.strokeStyle = "#333b48";
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 7, 12, bw - 14, H - 24);
      // Escudo / emblema tricolor (franjas diagonales azules y rojas estilo competición europea)
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 14, 24, 48, H - 48);
      ctx.clip();
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath(); ctx.moveTo(x + 10, 24); ctx.lineTo(x + 34, 24); ctx.lineTo(x + 20, H - 24); ctx.lineTo(x - 4, H - 24); ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(x + 34, 24); ctx.lineTo(x + 48, 24); ctx.lineTo(x + 34, H - 24); ctx.lineTo(x + 20, H - 24); ctx.fill();
      ctx.fillStyle = "#dc2626";
      ctx.beginPath(); ctx.moveTo(x + 48, 24); ctx.lineTo(x + 72, 24); ctx.lineTo(x + 58, H - 24); ctx.lineTo(x + 34, H - 24); ctx.fill();
      ctx.restore();
      // Cartel negro con texto blanco "SPA"
      ctx.fillStyle = "#0f1218";
      ctx.fillRect(x + 62, 54, 46, 56);
      ctx.fillStyle = "#f8fafc";
      ctx.font = "900 18px 'Arial Black', Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(badgeCode, x + 85, 83);
      // Filete técnico superior/inferior
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(x + 14, 20, bw - 28, 5);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(x + 14, H - 25, bw - 28, 4);
      // Placa rectangular negra oblicua con el número de garaje en blanco grueso
      ctx.save();
      ctx.translate(x + bw - 38, 96);
      ctx.transform(1, 0, -0.20, 1, 0, 0);
      ctx.fillStyle = "#0b0d12";
      ctx.fillRect(-28, -42, 56, 84);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 3;
      ctx.strokeRect(-28, -42, 56, 84);
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 44px 'Arial Black', Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(numStr, 0, 3);
      ctx.restore();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 8;
    tex.userData = { keepShared: true };
    window.CMR[key] = tex;
    return tex;
  }

  function createPitVipGlassTex() {
    if (window.CMR._pitVipGlassTex) return window.CMR._pitVipGlassTex;
    var W = 1024, H = 256;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    // Salones interiores bañados en luz cálida dorada
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.00, "#24201a");
    g.addColorStop(0.18, "#6a5534");
    g.addColorStop(0.48, "#c79e58");
    g.addColorStop(0.82, "#f2cf88");
    g.addColorStop(1.00, "#5c4a2e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    // Líneas de techo/luminarias interiores y sutil profundidad arquitectónica (0 personas)
    for (var lx = 16; lx < W; lx += 64) {
      ctx.fillStyle = "rgba(255,248,220,0.72)";
      ctx.fillRect(lx, 30, 34, 8);
      ctx.fillStyle = (lx % 128 === 16) ? "rgba(25,22,18,0.32)" : "rgba(255,224,160,0.14)";
      ctx.fillRect(lx - 8, 52, 50, H - 70);
    }
    // Carpintería metálica vertical oscura (paños vidriados)
    for (var m = 0; m < W; m += 32) {
      ctx.fillStyle = (m % 128 === 0) ? "#141820" : "#222834";
      ctx.fillRect(m, 0, (m % 128 === 0) ? 7 : 4, H);
    }
    // Travesaños horizontales superior, medio e inferior
    ctx.fillStyle = "#141820";
    ctx.fillRect(0, 0, W, 14);
    ctx.fillRect(0, 142, W, 6);
    ctx.fillRect(0, H - 14, W, 14);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    window.CMR._pitVipGlassTex = tex;
    return tex;
  }

  function createPitBalconyRailTex() {
    if (window.CMR._pitBalconyRailTex) return window.CMR._pitBalconyRailTex;
    var W = 128, H = 128;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#13171e";
    ctx.fillRect(0, 0, W, 8);
    ctx.fillRect(0, H - 6, W, 6);
    ctx.fillRect(0, 22, W, 4);
    for (var x = 0; x < W; x += 12) {
      ctx.fillRect(x, 0, (x % 48 === 0) ? 4 : 2, H);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.userData = { keepShared: true };
    window.CMR._pitBalconyRailTex = tex;
    return tex;
  }

  function createPitZigzagTex() {
    if (window.CMR._pitZigzagTex) return window.CMR._pitZigzagTex;
    var W = 64, H = 128;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 8;
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(54, 32);
    ctx.lineTo(10, 64);
    ctx.lineTo(54, 96);
    ctx.lineTo(10, 128);
    ctx.stroke();
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    window.CMR._pitZigzagTex = tex;
    return tex;
  }

  function createPitBoxDecorTex() {
    if (window.CMR._pitBoxDecorTex) return window.CMR._pitBoxDecorTex;
    var W = 128, H = 256;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, W - 16, H - 16);
    ctx.strokeStyle = "#dc2626"; ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.fillStyle = "#facc15";
    ctx.fillRect(22, 54, 30, 8);
    ctx.fillRect(W - 52, 54, 30, 8);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.fillRect(22, 66, W - 44, 3);
    ctx.fillRect(26, H - 64, W - 52, 3);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    window.CMR._pitBoxDecorTex = tex;
    return tex;
  }

  function createPitTelemetryScreenTex() {
    if (window.CMR._pitTelemetryScreenTex) return window.CMR._pitTelemetryScreenTex;
    var W = 256, H = 96;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#070b12"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 3; ctx.strokeRect(2, 2, W - 4, H - 4);
    var cols = ["#38bdf8", "#22c55e", "#facc15", "#ef4444"];
    for (var p = 0; p < 3; p++) {
      var px = 8 + p * 82;
      ctx.fillStyle = "#0f172a"; ctx.fillRect(px, 10, 74, 76);
      ctx.fillStyle = cols[p]; ctx.fillRect(px + 4, 14, 42, 6);
      for (var r = 0; r < 6; r++) {
        ctx.fillStyle = (r % 2 === 0) ? "rgba(226,232,240,0.8)" : cols[(p + r) % 4];
        ctx.fillRect(px + 4, 28 + r * 9, 24 + ((p * 17 + r * 23) % 42), 4);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    window.CMR._pitTelemetryScreenTex = tex;
    return tex;
  }

  function createGarageSpillTex() {
    if (window.CMR._garageSpillTex) return window.CMR._garageSpillTex;
    var W = 128, H = 64;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0.0, "rgba(255,224,162,0.52)");
    g.addColorStop(0.45, "rgba(255,214,142,0.22)");
    g.addColorStop(1.0, "rgba(255,214,142,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(8, 0, W - 16, H);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    window.CMR._garageSpillTex = tex;
    return tex;
  }

  var circuitArmcoTexCache = null;
  function createCircuitArmcoTex() {
    if (circuitArmcoTexCache) return circuitArmcoTexCache;
    var c = document.createElement("canvas"); c.width = 256; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#78808a"; ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = "#4d535c"; ctx.fillRect(0, 10, 256, 8); ctx.fillRect(0, 34, 256, 8);
    ctx.fillStyle = "#969ea8"; ctx.fillRect(0, 4, 256, 6); ctx.fillRect(0, 28, 256, 6);
    ctx.fillStyle = "#525a66";
    for (var x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 6, 64);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    circuitArmcoTexCache = tex;
    return tex;
  }

  var spaRunoffTexCache = null;
  function createSpaRunoffStripesTex() {
    if (spaRunoffTexCache) return spaRunoffTexCache;
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    // Franjas paralelas icónicas de Spa-Francorchamps (rojo, blanco, negro, amarillo, gris asfalto)
    var bands = [
      [0,   28, "#d41c24"],
      [28,  40, "#f4f6f8"],
      [40,  76, "#161920"],
      [76,  88, "#f4f6f8"],
      [88, 128, "#facc15"],
      [128,142, "#f4f6f8"],
      [142,188, "#161920"],
      [188,200, "#f4f6f8"],
      [200,256, "#3a3f4a"]
    ];
    for (var b = 0; b < bands.length; b++) {
      ctx.fillStyle = bands[b][2];
      ctx.fillRect(bands[b][0], 0, bands[b][1] - bands[b][0], 256);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    spaRunoffTexCache = tex;
    return tex;
  }

  var circuitGrassTexCache = null;
  function createCircuitGrassTexture() {
    if (circuitGrassTexCache) return circuitGrassTexCache;
    var c = document.createElement("canvas"); c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#356629"; ctx.fillRect(0, 0, 512, 512);
    for (var s = 0; s < 512; s += 64) {
      ctx.fillStyle = ((s / 64) % 2 === 0) ? "rgba(145,210,98,0.065)" : "rgba(16,38,14,0.065)";
      ctx.fillRect(0, s, 512, 32);
    }
    for (var gp = 0; gp < 75; gp++) {
      var gpx = (Math.sin(gp * 31.7) * 43758.5) % 1; gpx = (gpx - Math.floor(gpx)) * 512;
      var gpy = (Math.sin(gp * 73.1) * 19341.2) % 1; gpy = (gpy - Math.floor(gpy)) * 512;
      ctx.fillStyle = (gp % 2 === 0) ? "rgba(24,52,18,0.14)" : "rgba(86,142,58,0.12)";
      ctx.beginPath(); ctx.arc(gpx, gpy, 16 + (gp % 5) * 10, 0, 6.283); ctx.fill();
    }
    for (var i = 0; i < 14000; i++) {
      var x = (Math.sin(i * 17.13) * 43758.5453) % 1; x = (x - Math.floor(x)) * 512;
      var y = (Math.sin(i * 91.77) * 19341.21) % 1;   y = (y - Math.floor(y)) * 512;
      var k = i % 4;
      ctx.fillStyle = (k === 0) ? "rgba(104,162,70,0.40)" : ((k === 1) ? "rgba(38,82,30,0.40)" : ((k === 2) ? "rgba(128,176,82,0.26)" : "rgba(56,112,42,0.36)"));
      ctx.fillRect(x, y, 2, 3);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    circuitGrassTexCache = tex;
    return tex;
  }

  var circuitGravelTexCache = null;
  function createCircuitGravelTexture() {
    if (circuitGravelTexCache) return circuitGravelTexCache;
    var c = document.createElement("canvas"); c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#c8b08a"; ctx.fillRect(0, 0, 512, 512);
    for (var y = 0; y < 512; y += 8) {
      ctx.fillStyle = ((y / 8) % 2 === 0) ? "rgba(255,248,230,0.18)" : "rgba(95,72,44,0.18)";
      ctx.fillRect(0, y, 512, 4);
    }
    for (var i = 0; i < 14000; i++) {
      var x = (Math.sin(i * 23.41) * 43758.5453) % 1; x = (x - Math.floor(x)) * 512;
      var py = (Math.sin(i * 67.89) * 19341.21) % 1;  py = (py - Math.floor(py)) * 512;
      var k = i % 4;
      ctx.fillStyle = (k === 0) ? "rgba(235,220,192,0.55)" : ((k === 1) ? "rgba(130,104,70,0.48)" : ((k === 2) ? "rgba(168,140,98,0.45)" : "rgba(92,72,48,0.35)"));
      ctx.fillRect(x, py, 2, 2);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    circuitGravelTexCache = tex;
    return tex;
  }

  var catchFenceTexCache = null;
  function createCatchFenceTex() {
    if (catchFenceTexCache) return catchFenceTexCache;
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(48, 66, 56, 0.34)";
    ctx.lineWidth = 1;
    for (var x = 0; x < 256; x += 8) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
    }
    for (var y = 0; y < 256; y += 10) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke();
    }
    ctx.fillStyle = "rgba(44, 52, 58, 0.72)";
    ctx.fillRect(0, 0, 256, 3);
    ctx.fillRect(0, 126, 256, 2);
    ctx.fillRect(0, 0, 4, 256);
    ctx.fillRect(128, 0, 4, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    catchFenceTexCache = tex;
    return tex;
  }

  var checkeredLineTexCache = null;
  function createCheckeredLineTex() {
    if (checkeredLineTexCache) return checkeredLineTexCache;
    var W = 512, H = 128, border = 10;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#12151c";
    ctx.fillRect(0, 0, W, H);
    // Dos filas nítidas de cuadrados blancos y negros
    var cols = 16, cw = W / cols, ch = (H - border * 2) / 2;
    for (var y = 0; y < 2; y++) {
      for (var x = 0; x < cols; x++) {
        ctx.fillStyle = ((x + y) % 2 === 0) ? "#f1f4f8" : "#12151c";
        ctx.fillRect(Math.floor(x * cw), border + y * ch, Math.ceil(cw), Math.ceil(ch));
      }
    }
    // Filetes blancos finos adelante y atrás
    ctx.fillStyle = "#f4f7fb";
    ctx.fillRect(0, 0, W, border);
    ctx.fillRect(0, H - border, W, border);
    // Leve desgaste de caucho
    for (var i = 0; i < 420; i++) {
      var rx = ((Math.sin(i * 41.3) * 43758.5) % 1); rx = (rx - Math.floor(rx)) * W;
      var ry = ((Math.sin(i * 83.7) * 19341.2) % 1); ry = (ry - Math.floor(ry)) * H;
      ctx.fillStyle = "rgba(28,32,38,0.20)";
      ctx.fillRect(rx, ry, 2.5, 4);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    tex.userData = { keepShared: true };
    checkeredLineTexCache = tex;
    return tex;
  }

  function createSpaGantryBannerTex(stageDef) {
    var isSpa = !!(stageDef && (stageDef.id === "cr_spa" || (stageDef.name && stageDef.name.indexOf("SPA") >= 0)));
    var cacheKey = isSpa ? "_spaGantryBanner_SPA" : ("_spaGantryBanner_" + (stageDef ? stageDef.id : "gen"));
    if (window.CMR[cacheKey]) return window.CMR[cacheKey];
    var W = 1024, H = 192;
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    // Fondo negro mate
    ctx.fillStyle = "#111319";
    ctx.fillRect(0, 0, W, H);
    // Borde superior/inferior metálico oscuro sutil
    ctx.fillStyle = "#222630";
    ctx.fillRect(0, 0, W, 8);
    ctx.fillRect(0, H - 8, W, 8);
    // Franja roja intensa con borde blanco fino
    var stripeY = 46, stripeH = 100;
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, stripeY - 4, W, 4);
    ctx.fillRect(0, stripeY + stripeH, W, 4);
    var redGrad = ctx.createLinearGradient(0, stripeY, 0, stripeY + stripeH);
    redGrad.addColorStop(0.0, "#e11d24");
    redGrad.addColorStop(0.5, "#c8141c");
    redGrad.addColorStop(1.0, "#a80f16");
    ctx.fillStyle = redGrad;
    ctx.fillRect(0, stripeY, W, stripeH);
    // Banda oscura central delgada sobre el rojo para máxima nitidez de tipografía
    ctx.fillStyle = "rgba(12,14,18,0.42)";
    ctx.fillRect(185, stripeY + 14, 620, stripeH - 28);
    // Emblema izquierdo blanco con letras negras "SPA" (o código del circuito)
    var leftCode = isSpa ? "SPA" : ((stageDef && stageDef.code) ? stageDef.code.split(" ")[0].slice(0, 4) : "FIA");
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(28, 34, 134, 124);
    ctx.strokeStyle = "#111319";
    ctx.lineWidth = 5;
    ctx.strokeRect(33, 39, 124, 114);
    ctx.fillStyle = "#0e1015";
    ctx.font = "900 50px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(leftCode, 95, 98);
    // Tipografía deportiva blanca expandida al centro
    var title = isSpa ? "SPA-FRANCORCHAMPS" : ((stageDef && stageDef.name) ? stageDef.name.toUpperCase() : "STAGEMETRY CIRCUIT");
    ctx.save();
    ctx.translate(495, 98);
    ctx.scale(1.06, 1.0);
    ctx.font = "900 44px 'Arial Black', Arial, sans-serif";
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillText(title, 3, 3);
    ctx.fillStyle = "#f8fafc";
    ctx.fillText(title, 0, 0);
    ctx.restore();
    // Motivo gráfico de bandera a cuadros estilizada en el extremo derecho
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(818, 18);
    ctx.lineTo(1008, 18);
    ctx.lineTo(1008, H - 18);
    ctx.lineTo(790, H - 18);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = "#0e1015";
    ctx.fillRect(780, 14, 240, H - 28);
    ctx.transform(1, 0, -0.22, 1, 0, 0);
    var sq = 22;
    for (var cy = 14; cy < H - 10; cy += sq) {
      for (var cx = 815; cx < 1060; cx += sq) {
        var rIdx = Math.floor((cy - 14) / sq);
        var cIdx = Math.floor((cx - 815) / sq);
        if ((rIdx + cIdx) % 2 === 0) {
          ctx.fillStyle = "#f1f5f9";
          ctx.fillRect(cx, cy, sq, sq);
        }
      }
    }
    ctx.restore();
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 8;
    tex.userData = { keepShared: true };
    window.CMR[cacheKey] = tex;
    return tex;
  }

  function createGantrySponsorTex() {
    if (window.CMR._gantrySponsorTex) return window.CMR._gantrySponsorTex;
    var c = document.createElement("canvas"); c.width = 256; c.height = 96;
    var ctx = c.getContext("2d");
    var bg = ctx.createLinearGradient(0, 0, 0, 96);
    bg.addColorStop(0.0, "#8f141a");
    bg.addColorStop(0.55, "#4a0c10");
    bg.addColorStop(1.0, "#181014");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 4;
    ctx.strokeRect(5, 5, 246, 86);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 22px 'Arial Black', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("STAGEMETRY", 128, 38, 224);
    ctx.fillStyle = "#fca5a5";
    ctx.font = "700 15px monospace";
    ctx.fillText("OFFICIAL TIMING", 128, 66);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    window.CMR._gantrySponsorTex = tex;
    return tex;
  }

  function createGantryLightGlowTex() {
    if (window.CMR._gantryLightGlowTex) return window.CMR._gantryLightGlowTex;
    var c = document.createElement("canvas"); c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255,255,255,0.95)");
    g.addColorStop(0.3, "rgba(255,255,255,0.45)");
    g.addColorStop(0.7, "rgba(255,255,255,0.10)");
    g.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    tex.userData = { keepShared: true };
    window.CMR._gantryLightGlowTex = tex;
    return tex;
  }

  function buildCircuitInfrastructure(group, pts, roadHW, stageDef, colWorld, getGroundY, reserveClear) {
    var pitSide = (stageDef.pitSide !== undefined ? (stageDef.pitSide >= 0 ? 1 : -1) : 1);
    var runoffStyle = stageDef.runoffStyle || "gravel";
    var startNd = pts[0];
    var startYaw = Math.atan2(startNd.tan.x, startNd.tan.z);

    var startHW = startNd.halfWidth || roadHW;
    // 1. Línea de Salida / Meta transversal damero (2 filas) con filetes blancos adelante y atrás bajo el pórtico
    var sfMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(startHW * 1.94, 2.35),
      new THREE.MeshStandardMaterial({ map: createCheckeredLineTex(), roughness: 0.72, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -5 })
    );
    sfMesh.rotation.order = "YXZ";
    sfMesh.rotation.set(-Math.PI * 0.5, startYaw, 0);
    sfMesh.position.set(startNd.pos.x, startNd.pos.y + 0.068, startNd.pos.z);
    group.add(sfMesh);

    // 2. Grilla de partida FIA escalonada 1x1 (rectángulos huecos cerrados de 2.6m x 4.5m cada 8m exactos)
    if (!window.CMR._fiaGridSlotClosedTex) {
      var gsc = document.createElement("canvas"); gsc.width = 256; gsc.height = 256;
      var gsx = gsc.getContext("2d");
      gsx.clearRect(0, 0, 256, 256);
      gsx.strokeStyle = "#edf2f7";
      gsx.lineWidth = 14;
      gsx.strokeRect(11, 11, 234, 234);
      // Leve textura de pintura antideslizante
      for (var gi = 0; gi < 220; gi++) {
        var gx = ((Math.sin(gi * 29.1) * 43758.5) % 1); gx = (gx - Math.floor(gx)) * 256;
        var gy = ((Math.sin(gi * 71.7) * 19341.2) % 1); gy = (gy - Math.floor(gy)) * 256;
        gsx.clearRect(gx, gy, 2.5, 2.5);
      }
      var gTex = new THREE.CanvasTexture(gsc);
      gTex.encoding = THREE.sRGBEncoding;
      gTex.anisotropy = 4;
      gTex.userData = { keepShared: true };
      window.CMR._fiaGridSlotClosedTex = gTex;
    }
    var slotMat = new THREE.MeshStandardMaterial({
      map: window.CMR._fiaGridSlotClosedTex, roughness: 0.78, metalness: 0.02, transparent: true, alphaTest: 0.15,
      opacity: 0.92, polygonOffset: true, polygonOffsetFactor: -4, depthWrite: false
    });
    var slotGeo = new THREE.PlaneGeometry(2.6, 4.5);
    var nWrap = pts.length - 1;
    for (var g = 0; g < 11; g++) {
      var backDist = 10.0 + g * 8.0;
      var gn = sampleCircuitNodeByDist(pts, -backDist);
      var gnHW = gn.halfWidth || roadHW;
      var gLat = ((g % 2 === 0) ? -1 : 1) * (gnHW * 0.38);
      var gMesh = new THREE.Mesh(slotGeo, slotMat);
      gMesh.rotation.order = "YXZ";
      gMesh.rotation.set(-Math.PI * 0.5, Math.atan2(gn.tan.x, gn.tan.z), 0);
      gMesh.position.set(gn.pos.x + gn.right.x * gLat, gn.pos.y + 0.065, gn.pos.z + gn.right.z * gLat);
      group.add(gMesh);
    }

    // 3. Pórtico metálico pesado FIA SPA-FRANCORCHAMPS con 5 módulos LED y viseras
    var isMobG = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var gantry = new THREE.Group();
    gantry.position.copy(startNd.pos);
    gantry.rotation.y = startYaw;
    var pMat = new THREE.MeshStandardMaterial({ color: 0x161920, roughness: 0.44, metalness: 0.68 });
    var plinthMat = new THREE.MeshStandardMaterial({ color: 0x3b4048, roughness: 0.88, metalness: 0.05 });
    var colOff = roadHW + 1.6;
    var trussSpan = (colOff + 0.45) * 2;
    var pL = new THREE.Mesh(new THREE.BoxGeometry(0.72, 9.6, 0.72), pMat);
    pL.position.set(-colOff, 2.3, 0);
    pL.castShadow = !isMobG;
    var pR = pL.clone(); pR.position.x = colOff;
    pR.castShadow = !isMobG;
    var plL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.46, 1.12), plinthMat);
    plL.position.set(-colOff, 0.18, 0);
    var plR = plL.clone(); plR.position.x = colOff;

    // Cordones horizontales de acero negro carbón y viga puente recta
    var chordGeo = new THREE.BoxGeometry(trussSpan, 0.24, 0.68);
    var chordTop = new THREE.Mesh(chordGeo, pMat); chordTop.position.set(0, 6.82, 0);
    var chordBot = new THREE.Mesh(chordGeo, pMat); chordBot.position.set(0, 5.18, 0);
    var bannerTex = createSpaGantryBannerTex(stageDef);
    var bannerMat = new THREE.MeshStandardMaterial({
      map: bannerTex,
      color: 0xd8dde6,
      emissive: 0xfff0d4,
      emissiveMap: bannerTex,
      emissiveIntensity: 0.22,
      roughness: 0.56,
      metalness: 0.06
    });
    var beam = new THREE.Mesh(new THREE.BoxGeometry(trussSpan - 0.16, 1.46, 0.56), [
      pMat, pMat, pMat, pMat, bannerMat, bannerMat
    ]);
    beam.position.set(0, 6.00, 0);
    beam.castShadow = !isMobG;

    // Bastidor de semáforos oficiales FIA suspendido exactamente debajo del centro de la viga
    var lightBar = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 0.24), pMat);
    lightBar.position.set(0, 4.98, -0.34);
    var strutGeo = new THREE.BoxGeometry(0.10, 0.34, 0.10);
    for (var si = -1; si <= 1; si++) {
      var stM = new THREE.Mesh(strutGeo, pMat);
      stM.position.set(si * 1.9, 5.12, -0.30);
      gantry.add(stM);
    }
    gantry.add(pL, pR, plL, plR, chordTop, chordBot, beam, lightBar);

    var bulbs = [];
    var bulbHalos = [];
    var podBoxGeo = new THREE.BoxGeometry(0.56, 1.24, 0.34);
    var bulbGeo = new THREE.CircleGeometry(0.105, 10);
    var visorGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.14, 10, 1, true, 0, Math.PI * 1.15);
    visorGeo.rotateZ(Math.PI * 0.42);
    visorGeo.rotateX(Math.PI * 0.5);
    var glowTexG = createGantryLightGlowTex();
    for (var bi = 0; bi < 5; bi++) {
      var lx = -1.68 + bi * 0.84;
      var pod = new THREE.Mesh(podBoxGeo, pMat);
      pod.position.set(lx, 4.38, -0.34);
      gantry.add(pod);
      var bMat = new THREE.MeshBasicMaterial({ color: 0x261212 });
      // Matriz 2x2 de lentes circulares LED por módulo + viseras cortas antirreflejo
      for (var row = 0; row < 2; row++) {
        for (var col = 0; col < 2; col++) {
          var ox = (col === 0) ? -0.125 : 0.125;
          var ly = 4.62 - row * 0.44;
          var bMesh = new THREE.Mesh(bulbGeo, bMat);
          bMesh.position.set(lx + ox, ly, -0.515);
          bMesh.rotation.y = Math.PI;
          var vis = new THREE.Mesh(visorGeo, pMat);
          vis.position.set(lx + ox, ly + 0.015, -0.57);
          gantry.add(bMesh, vis);
        }
      }
      var hMat = new THREE.SpriteMaterial({
        map: glowTexG, color: 0x000000, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      var hSpr = new THREE.Sprite(hMat);
      hSpr.position.set(lx, 4.40, -0.62);
      hSpr.scale.set(1.15, 1.45, 1);
      gantry.add(hSpr);
      bulbs.push(bMat);
      bulbHalos.push(hMat);
    }

    // Cartel secundario rectangular colgando debajo de la viga en el extremo izquierdo (local +X = izquierda del piloto)
    var spTex = createGantrySponsorTex();
    var spMat = new THREE.MeshStandardMaterial({
      map: spTex, emissive: 0xffffff, emissiveMap: spTex, emissiveIntensity: 0.28,
      roughness: 0.55, metalness: 0.08
    });
    var spX = colOff - 1.75;
    var spMesh = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.88, 0.18), [
      pMat, pMat, pMat, pMat, spMat, spMat
    ]);
    spMesh.position.set(spX, 4.62, -0.22);
    var spStrutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.30, 0.08), pMat);
    spStrutL.position.set(spX - 0.85, 5.10, -0.22);
    var spStrutR = spStrutL.clone(); spStrutR.position.x = spX + 0.85;
    gantry.add(spMesh, spStrutL, spStrutR);
    group.add(gantry);
    if (colWorld) {
      var gOffC = roadHW + 1.6;
      colWorld.addCircle(startNd.pos.x - startNd.right.x * gOffC, startNd.pos.z - startNd.right.z * gOffC, 0.55, "post");
      colWorld.addCircle(startNd.pos.x + startNd.right.x * gOffC, startNd.pos.z + startNd.right.z * gOffC, 0.55, "post");
    }

    // 4. Pit lane visual + muro de boxes + edificio de garajes + tribuna opuesta
    var pitLen = 140;
    var pitY = startNd.pos.y;
    var pitPitch = -Math.asin(Math.max(-0.25, Math.min(0.25, startNd.tan.y || 0)));
    stageDef._pitZone = {
      x: startNd.pos.x, y: pitY, z: startNd.pos.z,
      tanX: startNd.tan.x, tanZ: startNd.tan.z,
      rightX: startNd.right.x, rightZ: startNd.right.z,
      sinP: Math.sin(pitPitch),
      pitSide: pitSide,
      halfLen: 174.0,
      outerDist: roadHW + 17.0
    };
    var pitCenterX = startNd.pos.x + startNd.right.x * pitSide * (roadHW + 11.5);
    var pitCenterZ = startNd.pos.z + startNd.right.z * pitSide * (roadHW + 11.5);
    var pitGrp = new THREE.Group();
    pitGrp.rotation.order = "YXZ";
    pitGrp.position.set(pitCenterX, pitY, pitCenterZ);
    pitGrp.rotation.y = startYaw;
    pitGrp.rotation.x = pitPitch;
    stageDef._circuitWetMats = [];
    var pitAsphTex = createCircuitPitAsphaltTexture().clone();
    pitAsphTex.userData = {};
    pitAsphTex.repeat.set(2, 30); pitAsphTex.needsUpdate = true;
    var pitAsphMat = new THREE.MeshStandardMaterial({ map: pitAsphTex, color: 0xffffff, roughness: 0.80, metalness: 0.02 });
    stageDef._circuitWetMats.push({ mat: pitAsphMat, dryRough: 0.80, wetRough: 0.22, dryColor: 0xffffff, wetColor: 0x707a88 });
    stageDef._circuitPitAsphTex = createCircuitPitAsphaltTexture();
    var pitCoreLen = 112;
    // Nota: en Three.js right-handed, con rotation.y = atan2(tan.x, tan.z), local +X apunta a -nd.right (izquierda del piloto).
    var locPitSide = -pitSide;
    var pitAsph = new THREE.Mesh(new THREE.PlaneGeometry(8.3, pitCoreLen), pitAsphMat);
    pitAsph.rotation.x = -Math.PI * 0.5; pitAsph.position.set(locPitSide * 0.15, 0.04, 0); pitAsph.receiveShadow = true;
    // Línea blanca continua separando fast lane (izq, junto al pit wall) y working lane (der, frente a garajes)
    var pitLine = new THREE.Mesh(new THREE.PlaneGeometry(0.22, pitCoreLen), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.76, polygonOffset: true, polygonOffsetFactor: -3 }));
    pitLine.rotation.x = -Math.PI * 0.5; pitLine.position.set(-locPitSide * 1.45, 0.056, 0);
    // Línea blanca quebrada en zigzag continua frente al umbral de los boxes
    var zzTex = createPitZigzagTex().clone();
    zzTex.userData = {};
    zzTex.repeat.set(1, 38); zzTex.needsUpdate = true;
    var pitZigzag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.48, pitCoreLen),
      new THREE.MeshStandardMaterial({ map: zzTex, roughness: 0.76, transparent: true, alphaTest: 0.12, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false })
    );
    pitZigzag.rotation.x = -Math.PI * 0.5;
    pitZigzag.position.set(locPitSide * 3.82, 0.056, 0);
    pitGrp.add(pitZigzag);
    // Marca amarilla de fin de carril al fondo del Pit Lane
    var endLaneMark = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 0.65),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, polygonOffset: true, polygonOffsetFactor: -4 })
    );
    endLaneMark.rotation.x = -Math.PI * 0.5;
    endLaneMark.position.set(locPitSide * 1.35, 0.058, pitCoreLen * 0.5 - 2.0);
    pitGrp.add(endLaneMark);

    // Muro longitudinal continuo de hormigón gris medio/oscuro + albardilla superior
    var pitWall = new THREE.Mesh(new THREE.BoxGeometry(0.50, 1.18, pitLen * 0.84), new THREE.MeshStandardMaterial({ color: 0x525964, roughness: 0.88 }));
    pitWall.position.set(-locPitSide * 4.2, 0.59, 0);
    pitWall.castShadow = !isMobG;
    pitWall.receiveShadow = true;
    var pitWallCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.12, pitLen * 0.84), new THREE.MeshStandardMaterial({ color: 0x353b44, roughness: 0.78 }));
    pitWallCap.position.set(-locPitSide * 4.2, 1.22, 0);
    pitGrp.add(pitWallCap);

    // Cabinas de cronometraje y mando (pit perches) cubiertas, oscuras, con monitores encendidos y CERO personas
    var perchDarkMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.44, metalness: 0.65 });
    var perchScreenMat = new THREE.MeshBasicMaterial({ map: createPitTelemetryScreenTex() });
    var perchFaceYaw = (locPitSide < 0) ? Math.PI * 0.5 : -Math.PI * 0.5;
    for (var pp = -2; pp <= 2; pp++) {
      var pz = pp * 20.0;
      var pGrp = new THREE.Group();
      pGrp.position.set(-locPitSide * 4.45, 0, pz);
      // Plataforma elevada sobre el pit wall (despeja las pilas de neumáticos exteriores)
      var pDeck = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 5.2), perchDarkMat);
      pDeck.position.set(0, 0.96, 0);
      // Mostrador frontal mirando hacia la recta principal
      var pDesk = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.82, 5.1), perchDarkMat);
      pDesk.position.set(-locPitSide * 0.34, 1.45, 0);
      // Paneles laterales cerrados
      var pSideGeo = new THREE.BoxGeometry(1.18, 1.72, 0.10);
      var pSideL = new THREE.Mesh(pSideGeo, perchDarkMat); pSideL.position.set(0, 1.88, -2.55);
      var pSideR = pSideL.clone(); pSideR.position.z = 2.55;
      // Pilares traseros/delanteros
      var pPostGeo = new THREE.BoxGeometry(0.08, 1.75, 0.08);
      var pP1 = new THREE.Mesh(pPostGeo, perchDarkMat); pP1.position.set(locPitSide * 0.54, 1.88, -0.85);
      var pP2 = pP1.clone(); pP2.position.z = 0.85;
      // Techo inclinado propio
      var pCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.14, 5.5), perchDarkMat);
      pCanopy.position.set(-locPitSide * 0.08, 2.78, 0);
      pCanopy.rotation.z = locPitSide * 0.14;
      // Monitores de telemetría encendidos (vacíos, sin ingenieros)
      var pMon = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 0.42), perchScreenMat);
      pMon.position.set(-locPitSide * 0.04, 2.02, 0);
      pMon.rotation.y = perchFaceYaw + Math.PI;
      var pMonBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 3.96), perchDarkMat);
      pMonBack.position.set(-locPitSide * 0.08, 2.02, 0);
      // Escalerilla metálica del lado de boxes
      var ladX = locPitSide * 0.56;
      var ladRailGeo = new THREE.BoxGeometry(0.04, 1.05, 0.04);
      var lR1 = new THREE.Mesh(ladRailGeo, perchDarkMat); lR1.position.set(ladX, 0.52, -0.28);
      var lR2 = lR1.clone(); lR2.position.z = 0.28;
      pGrp.add(pDeck, pDesk, pSideL, pSideR, pP1, pP2, pCanopy, pMon, pMonBack, lR1, lR2);
      for (var rg = 0; rg < 3; rg++) {
        var rung = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.56), perchDarkMat);
        rung.position.set(ladX, 0.24 + rg * 0.28, 0);
        pGrp.add(rung);
      }
      pitGrp.add(pGrp);
    }
    // Isla longitudinal de césped verde parejo entre pista y muro de boxes + sombra de contacto
    var pitWallLen = pitLen * 0.84;
    var trackEdgeInPit = 11.5 + (roadHW - startHW);
    var islandW = Math.max(2.0, trackEdgeInPit - 4.2 - 0.04);
    var islandCenter = 4.2 + islandW * 0.5;
    var islandGrassTex = createCircuitGrassTexture().clone();
    islandGrassTex.userData = {};
    islandGrassTex.repeat.set(Math.max(1, islandW / 4.0), pitWallLen / 4.0);
    islandGrassTex.needsUpdate = true;
    var islandMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(islandW, pitWallLen + 0.6),
      new THREE.MeshStandardMaterial({ map: islandGrassTex, color: 0xffffff, roughness: 0.94, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -1 })
    );
    islandMesh.rotation.x = -Math.PI * 0.5;
    islandMesh.position.set(-locPitSide * islandCenter, -0.022, 0);
    islandMesh.receiveShadow = true;
    pitGrp.add(islandMesh);

    // Franja continua y pareja de césped izquierdo (~3.8m) con sombreado suave junto al zócalo del alambrado
    var aoTexC = createCircuitEdgeAoTexture();
    var leftGrassTex = createCircuitGrassTexture().clone();
    leftGrassTex.userData = {};
    leftGrassTex.repeat.set(1, 55);
    leftGrassTex.needsUpdate = true;
    var lgPos = [], lgUv = [], lgIdx = [], lgVc = 0;
    var laPos = [], laUv = [], laIdx = [], laVc = 0;
    var lgSteps = 44;
    for (var lgi = 0; lgi <= lgSteps; lgi++) {
      var lgd = -110.0 + (lgi / lgSteps) * 220.0;
      var lgn = sampleCircuitNodeByDist(pts, lgd);
      var lhw = lgn.halfWidth || roadHW;
      var inX = lgn.pos.x - lgn.right.x * pitSide * (lhw + 0.02);
      var inZ = lgn.pos.z - lgn.right.z * pitSide * (lhw + 0.02);
      var outX = lgn.pos.x - lgn.right.x * pitSide * (lhw + 3.85);
      var outZ = lgn.pos.z - lgn.right.z * pitSide * (lhw + 3.85);
      var ly = lgn.pos.y - 0.024;
      lgPos.push(inX, ly, inZ, outX, ly - 0.010, outZ);
      lgUv.push(0, lgi * 1.25, 1, lgi * 1.25);
      if (lgi > 0) {
        if (pitSide > 0) lgIdx.push(lgVc - 2, lgVc, lgVc - 1, lgVc - 1, lgVc, lgVc + 1);
        else lgIdx.push(lgVc - 2, lgVc - 1, lgVc, lgVc - 1, lgVc + 1, lgVc);
      }
      lgVc += 2;
      // Sombra suave AO junto a la base del cerco perimetral izquierdo
      var aoInX = lgn.pos.x - lgn.right.x * pitSide * (lhw + 2.55);
      var aoInZ = lgn.pos.z - lgn.right.z * pitSide * (lhw + 2.55);
      laPos.push(outX, ly + 0.016, outZ, aoInX, ly + 0.016, aoInZ);
      laUv.push(0, lgi, 1, lgi);
      if (lgi > 0) laIdx.push(laVc - 2, laVc - 1, laVc, laVc - 1, laVc + 1, laVc);
      laVc += 2;
    }
    var lgGeo = new THREE.BufferGeometry();
    lgGeo.setAttribute("position", new THREE.Float32BufferAttribute(lgPos, 3));
    lgGeo.setAttribute("uv", new THREE.Float32BufferAttribute(lgUv, 2));
    lgGeo.setIndex(lgIdx); lgGeo.computeVertexNormals();
    var lgMesh = new THREE.Mesh(lgGeo, new THREE.MeshStandardMaterial({ map: leftGrassTex, color: 0xffffff, roughness: 0.94, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1 }));
    lgMesh.receiveShadow = true;
    group.add(lgMesh);
    var laGeo = new THREE.BufferGeometry();
    laGeo.setAttribute("position", new THREE.Float32BufferAttribute(laPos, 3));
    laGeo.setAttribute("uv", new THREE.Float32BufferAttribute(laUv, 2));
    laGeo.setIndex(laIdx);
    group.add(new THREE.Mesh(laGeo, new THREE.MeshBasicMaterial({ map: aoTexC, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })));

    // Hilera larga y continua de neumáticos negros apilados contra la base del muro de boxes (InstancedMesh)
    var tireGeoP = isMobG ? new THREE.CylinderGeometry(0.36, 0.36, 0.26, 8) : new THREE.TorusGeometry(0.24, 0.13, 6, 12);
    if (!isMobG) tireGeoP.rotateX(Math.PI * 0.5);
    var tireMatP = new THREE.MeshStandardMaterial({ color: 0x101217, roughness: 0.94, metalness: 0.02 });
    var tireZStart = -(pitWallLen * 0.5 - 1.2);
    var tireZEnd = (pitWallLen * 0.5 - 1.2);
    var tireSpacing = 0.74;
    var tireCols = Math.max(10, Math.floor((tireZEnd - tireZStart) / tireSpacing));
    var tireLayers = isMobG ? 2 : 3;
    var tireInst = new THREE.InstancedMesh(tireGeoP, tireMatP, tireCols * tireLayers);
    tireInst.castShadow = !isMobG;
    tireInst.receiveShadow = true;
    var tDummy = new THREE.Object3D();
    var tIdx = 0;
    for (var tc = 0; tc < tireCols; tc++) {
      var tz = tireZStart + (tc + 0.5) * ((tireZEnd - tireZStart) / tireCols);
      for (var tl = 0; tl < tireLayers; tl++) {
        tDummy.position.set(-locPitSide * 4.78, 0.13 + tl * 0.255, tz);
        tDummy.rotation.set(0, (tc * 0.7 + tl * 1.1), 0);
        tDummy.updateMatrix();
        tireInst.setMatrixAt(tIdx++, tDummy.matrix);
      }
    }
    tireInst.instanceMatrix.needsUpdate = true;
    freezeStaticMesh(tireInst);
    pitGrp.add(tireInst);

    // Sombra de contacto oscura proyectada por la barrera de neumáticos sobre el césped
    var tireAoMat = new THREE.MeshBasicMaterial({ map: aoTexC, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    var tireAoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, pitWallLen - 1.4), tireAoMat);
    tireAoMesh.rotation.x = -Math.PI * 0.5;
    if (-locPitSide < 0) tireAoMesh.rotation.z = Math.PI;
    tireAoMesh.position.set(-locPitSide * 5.20, 0.002, 0);
    pitGrp.add(tireAoMesh);
    // Cerramiento superior de malla metálica sobre el pit wall con parantes verticales negro mate y coronamiento recto
    var pitFenceTex = createCatchFenceTex().clone();
    pitFenceTex.userData = {};
    pitFenceTex.repeat.set(28, 1); pitFenceTex.needsUpdate = true;
    var pitFenceLen = pitLen * 0.82;
    var pitFence = new THREE.Mesh(new THREE.PlaneGeometry(pitFenceLen, 2.25), new THREE.MeshBasicMaterial({ map: pitFenceTex, color: 0x1e242c, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    pitFence.rotation.y = Math.PI * 0.5;
    pitFence.position.set(-locPitSide * 4.2, 2.38, 0);
    var pfSteelMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.55, metalness: 0.62 });
    var pfTopRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, pitFenceLen), pfSteelMat);
    pfTopRail.position.set(-locPitSide * 4.2, 3.50, 0);
    pitGrp.add(pfTopRail);
    var pfPostCount = Math.floor(pitFenceLen / 3.8) + 1;
    var pfPostInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 2.28, 0.08), pfSteelMat, pfPostCount);
    var pfDum = new THREE.Object3D();
    for (var pfi = 0; pfi < pfPostCount; pfi++) {
      pfDum.position.set(-locPitSide * 4.2, 2.38, -pitFenceLen * 0.5 + (pfi / Math.max(1, pfPostCount - 1)) * pitFenceLen);
      pfDum.rotation.set(0, 0, 0);
      pfDum.updateMatrix();
      pfPostInst.setMatrixAt(pfi, pfDum.matrix);
    }
    pfPostInst.instanceMatrix.needsUpdate = true;
    freezeStaticMesh(pfPostInst);
    pitGrp.add(pfPostInst);

    // Edificio principal de boxes de dos plantas con garajes 3D abiertos y 100% deshabitados
    var bldgLen = 112.0, nBays = 12, bayLen = bldgLen / nBays;
    var faceYaw = (locPitSide < 0) ? Math.PI * 0.5 : -Math.PI * 0.5;
    var garageBldg = new THREE.Group(); // mantiene la referencia para pitGrp.add(..., garageBldg, garageRoof)
    var darkPanelMat = new THREE.MeshStandardMaterial({ color: 0x222731, roughness: 0.58, metalness: 0.35 });
    var bayWallMat = new THREE.MeshStandardMaterial({ color: 0x4b515c, roughness: 0.78 });
    var epoxyFloorMat = new THREE.MeshStandardMaterial({ color: 0x6e747d, roughness: 0.44, metalness: 0.06 });
    var warmCeilMat = new THREE.MeshBasicMaterial({ color: 0xffe4b3 });
    var redToolMat = new THREE.MeshStandardMaterial({ color: 0xc81e24, roughness: 0.38, metalness: 0.45 });
    var benchMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.52, metalness: 0.48 });
    var hoseMatG = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.85 });
    var teleMatG = new THREE.MeshBasicMaterial({ map: createPitTelemetryScreenTex() });

    // Núcleo sólido trasero y piso epoxi gris claro continuo de todos los garajes
    var backCore = new THREE.Mesh(new THREE.BoxGeometry(5.6, 10.6, bldgLen + 0.6), darkPanelMat);
    backCore.position.set(locPitSide * 13.6, 5.3, 0);
    var epoxyFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, bldgLen), epoxyFloorMat);
    epoxyFloor.rotation.x = -Math.PI * 0.5;
    epoxyFloor.position.set(locPitSide * 7.55, 0.046, 0);
    epoxyFloor.receiveShadow = true;
    var bayCeiling = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.35, bldgLen), bayWallMat);
    bayCeiling.position.set(locPitSide * 7.6, 4.65, 0);
    // Tapas laterales de cierre del edificio (extremos Z)
    var endCapGeo = new THREE.BoxGeometry(12.2, 10.6, 0.4);
    var endCapN = new THREE.Mesh(endCapGeo, darkPanelMat); endCapN.position.set(locPitSide * 10.3, 5.3, -bldgLen * 0.5);
    var endCapS = endCapN.clone(); endCapS.position.z = bldgLen * 0.5;
    garageBldg.add(backCore, epoxyFloor, bayCeiling, endCapN, endCapS);

    // Columnas frontales y tabiques divisorios entre los 12 boxes + equipamiento 3D instanciado (0 personas)
    var pilGeo = new THREE.BoxGeometry(0.68, 4.75, 0.52);
    var divGeo = new THREE.BoxGeometry(6.8, 4.60, 0.28);
    var spillMat = new THREE.MeshBasicMaterial({ map: createGarageSpillTex(), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2 });
    var spillGeo = new THREE.PlaneGeometry(bayLen - 1.2, 4.2);
    var boxDecMat = new THREE.MeshBasicMaterial({ map: createPitBoxDecorTex(), transparent: true, alphaTest: 0.12, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false });
    var boxDecGeo = new THREE.PlaneGeometry(3.2, 6.2);

    var toolMats = [], tireRMats = [], benchMats = [], boomMats = [], hoseMats = [];
    var pDum = new THREE.Object3D();
    for (var pi3 = 0; pi3 <= nBays; pi3++) {
      var pzCol = -bldgLen * 0.5 + pi3 * bayLen;
      var pm = new THREE.Mesh(pilGeo, darkPanelMat);
      pm.position.set(locPitSide * 4.35, 2.38, pzCol);
      garageBldg.add(pm);
      if (pi3 > 0 && pi3 < nBays) {
        var dv = new THREE.Mesh(divGeo, bayWallMat);
        dv.position.set(locPitSide * 7.6, 2.30, pzCol);
        garageBldg.add(dv);
      }
      if (pi3 < nBays) {
        var bz = pzCol + bayLen * 0.5;
        // Tira luminosa cálida 3500K en el techo del box
        var cLamp = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.10, 0.55), warmCeilMat);
        cLamp.position.set(locPitSide * 7.2, 4.42, bz);
        garageBldg.add(cLamp);
        // Rectángulo de luz suave proyectado hacia el carril de trabajo
        var sp = new THREE.Mesh(spillGeo, spillMat);
        sp.rotation.order = "YXZ";
        sp.rotation.set(-Math.PI * 0.5, faceYaw, 0);
        sp.position.set(locPitSide * 2.1, 0.052, bz);
        garageBldg.add(sp);
        // Cajón de parada pintado amarillo/rojo frente al garaje (excepto el cajón central activo de pitstop_hd)
        if (Math.abs(bz) > 6.5) {
          var bm = new THREE.Mesh(boxDecGeo, boxDecMat);
          bm.rotation.set(-Math.PI * 0.5, 0, Math.PI);
          bm.position.set(locPitSide * 1.15, 0.058, bz);
          garageBldg.add(bm);
        }
        // Pantalla de telemetría en pared trasera del box
        var tScr = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), teleMatG);
        tScr.position.set(locPitSide * 10.72, 2.35, bz);
        tScr.rotation.y = faceYaw;
        garageBldg.add(tScr);

        // Carro portaherramientas metálico rojo al costado izquierdo del box
        pDum.position.set(locPitSide * 6.4, 0.56, bz - 2.65);
        pDum.rotation.set(0, 0, 0); pDum.scale.set(1, 1, 1); pDum.updateMatrix();
        toolMats.push(pDum.matrix.clone());
        // Segundo carro rojo pequeño en el lado derecho
        pDum.position.set(locPitSide * 7.8, 0.48, bz + 2.75);
        pDum.scale.set(0.85, 0.85, 0.85); pDum.updateMatrix();
        toolMats.push(pDum.matrix.clone());

        // Banco de trabajo lateral
        pDum.position.set(locPitSide * 8.9, 0.50, bz - 2.95);
        pDum.scale.set(1, 1, 1); pDum.updateMatrix();
        benchMats.push(pDum.matrix.clone());

        // Pilas verticales de neumáticos slicks negros (2 pilas de 3 ruedas por box)
        for (var spk = 0; spk < 2; spk++) {
          for (var tl = 0; tl < 3; tl++) {
            pDum.position.set(locPitSide * (5.9 + spk * 0.9), 0.16 + tl * 0.28, bz + 3.05);
            pDum.rotation.set(0, 0, 0); pDum.scale.set(1, 1, 1); pDum.updateMatrix();
            tireRMats.push(pDum.matrix.clone());
          }
        }
        // Manguera neumática / cable apoyado sobre el umbral del piso
        pDum.position.set(locPitSide * 4.25, 0.06, bz - 1.2 + (pi3 % 3) * 0.9);
        pDum.rotation.set(0, 0.35 * ((pi3 % 2 === 0) ? 1 : -1), Math.PI * 0.5);
        pDum.scale.set(1, 1, 1); pDum.updateMatrix();
        hoseMats.push(pDum.matrix.clone());

        // Brazo superior de aire comprimido (pit boom) sin operarios
        if (Math.abs(bz) > 6.5) {
          pDum.position.set(locPitSide * 3.1, 4.15, bz);
          pDum.rotation.set(0, 0, 0); pDum.scale.set(1, 1, 1); pDum.updateMatrix();
          boomMats.push(pDum.matrix.clone());
        }
      }
    }
    function pushPitInst(geo, mat, mats) {
      if (!mats.length) return;
      var im = new THREE.InstancedMesh(geo, mat, mats.length);
      for (var k = 0; k < mats.length; k++) im.setMatrixAt(k, mats[k]);
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = !isMobG;
      im.receiveShadow = true;
      freezeStaticMesh(im);
      garageBldg.add(im);
    }
    pushPitInst(new THREE.BoxGeometry(0.95, 1.05, 1.35), redToolMat, toolMats);
    pushPitInst(new THREE.BoxGeometry(2.1, 0.92, 0.82), benchMat, benchMats);
    pushPitInst(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 10), tireMatP, tireRMats);
    pushPitInst(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 6), hoseMatG, hoseMats);
    pushPitInst(new THREE.BoxGeometry(2.8, 0.14, 0.14), pfSteelMat, boomMats);

    // Registrar slots de luz de los boxes en el pool dinámico unificado de CircuitDetailsHD (0 PointLights estáticas extra!)
    stageDef._pitLightSlots = [];
    for (var pl = -1; pl <= 1; pl++) {
      var gzW = pl * 36.0;
      var gxW = pitCenterX + startNd.right.x * pitSide * 6.8 + startNd.tan.x * gzW;
      var gzWorld = pitCenterZ + startNd.right.z * pitSide * 6.8 + startNd.tan.z * gzW;
      stageDef._pitLightSlots.push({ x: gxW, y: pitY + 3.6, z: gzWorld, color: 0xffcf86, intensity: 0.55, dist: 28, decay: 2.0 });
    }

    // Cenefa / fascia frontal inclinada justo encima de las aberturas (panel blanco, emblema tricolor, "SPA", número oblicuo "18"..)
    var fasciaTex = createSpaPitFasciaTex(stageDef);
    var fasciaMat = new THREE.MeshStandardMaterial({
      map: fasciaTex, color: 0xc8cdd6, emissive: 0xffe8c4, emissiveMap: fasciaTex, emissiveIntensity: 0.16, roughness: 0.56, metalness: 0.04
    });
    var fasciaMesh = new THREE.Mesh(new THREE.PlaneGeometry(bldgLen, 1.52), fasciaMat);
    fasciaMesh.rotation.order = "YXZ";
    fasciaMesh.rotation.set(-0.20, faceYaw, 0);
    fasciaMesh.position.set(locPitSide * 4.22, 5.38, 0);
    var fasciaBack = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.50, bldgLen), darkPanelMat);
    fasciaBack.position.set(locPitSide * 4.55, 5.38, 0);
    garageBldg.add(fasciaMesh, fasciaBack);

    // Primer piso VIP / Hospitality: voladizo con balcón corrido, baranda negra fina y fachada vidriada cálida
    var balcSlab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, bldgLen + 0.8), darkPanelMat);
    balcSlab.position.set(locPitSide * 5.0, 6.22, 0);
    var railTex = createPitBalconyRailTex().clone();
    railTex.userData = {};
    railTex.repeat.set(56, 1); railTex.needsUpdate = true;
    var balcRail = new THREE.Mesh(
      new THREE.PlaneGeometry(bldgLen, 1.08),
      new THREE.MeshBasicMaterial({ map: railTex, transparent: true, alphaTest: 0.15, side: THREE.DoubleSide })
    );
    balcRail.rotation.y = faceYaw;
    balcRail.position.set(locPitSide * 3.74, 6.96, 0);
    var vipTex = createPitVipGlassTex().clone();
    vipTex.userData = {};
    vipTex.repeat.set(3, 1); vipTex.needsUpdate = true;
    var vipMat = new THREE.MeshStandardMaterial({
      map: vipTex, emissive: 0xffffff, emissiveMap: vipTex, emissiveIntensity: 0.42, roughness: 0.24, metalness: 0.25
    });
    var vipFacade = new THREE.Mesh(new THREE.PlaneGeometry(bldgLen, 4.15), vipMat);
    vipFacade.rotation.y = faceYaw;
    vipFacade.position.set(locPitSide * 6.15, 8.48, 0);
    garageBldg.add(balcSlab, balcRail, vipFacade);

    // Losa de techo plana con alero oscuro
    var garageRoof = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.62, bldgLen + 1.6), darkPanelMat);
    garageRoof.position.set(locPitSide * 8.8, 10.82, 0);
    // Carriles curvos suaves de ENTRADA (-118..-54) y SALIDA (+54..+118) con líneas blancas y flechas!
    var rampCanvas = document.createElement("canvas"); rampCanvas.width = 256; rampCanvas.height = 256;
    var rCtx = rampCanvas.getContext("2d");
    rCtx.fillStyle = "#313640"; rCtx.fillRect(0, 0, 256, 256);
    for (var rk = 0; rk < 3200; rk++) {
      var rxk = (Math.sin(rk * 17.3) * 43758.5) % 1; rxk = (rxk - Math.floor(rxk)) * 256;
      var ryk = (Math.sin(rk * 43.1) * 19341.2) % 1; ryk = (ryk - Math.floor(ryk)) * 256;
      rCtx.fillStyle = (rk % 2 === 0) ? "rgba(76,82,92,0.35)" : "rgba(32,36,42,0.35)";
      rCtx.fillRect(rxk, ryk, 2, 2);
    }
    rCtx.fillStyle = "#e8ecf2";
    rCtx.fillRect(8, 0, 10, 256);
    rCtx.fillRect(238, 0, 10, 256);
    // Doble chevron estilizado y proporcional en el centro (sin flecha gigante!)
    rCtx.fillStyle = "rgba(250,204,21,0.58)";
    for (var chY = 72; chY <= 176; chY += 104) {
      rCtx.beginPath();
      rCtx.moveTo(128, chY - 22); rCtx.lineTo(154, chY + 8); rCtx.lineTo(142, chY + 8);
      rCtx.lineTo(128, chY - 8); rCtx.lineTo(114, chY + 8); rCtx.lineTo(102, chY + 8);
      rCtx.closePath(); rCtx.fill();
    }
    var rampTex = new THREE.CanvasTexture(rampCanvas);
    rampTex.wrapS = THREE.ClampToEdgeWrapping; rampTex.wrapT = THREE.RepeatWrapping;
    rampTex.encoding = THREE.sRGBEncoding; rampTex.anisotropy = 4;
    var rampMat = new THREE.MeshStandardMaterial({ map: rampTex, color: 0xffffff, roughness: 0.84, metalness: 0.02, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    stageDef._circuitWetMats.push({ mat: rampMat, dryRough: 0.84, wetRough: 0.22, dryColor: 0xffffff, wetColor: 0x707a88 });

    // Helper: muestrear nodo de la spline por distancia con signo respecto a startNd (wrap-around)
    var totTrackLen = pts[nWrap].dist || ((stageDef.approxLengthKm || 5.0) * 1000);
    function sampleCircuitNodeAtDist(distSigned) {
      var d = ((distSigned % totTrackLen) + totTrackLen) % totTrackLen;
      var u = d / Math.max(1, totTrackLen);
      var idx = Math.floor(u * nWrap) % nWrap;
      return pts[idx];
    }
    var cosY = Math.cos(startYaw), sinY = Math.sin(startYaw);
    var sinP = Math.sin(pitPitch);
    function worldToPitLocal(wx, wy, wz) {
      var dx = wx - pitCenterX, dz = wz - pitCenterZ;
      var lx = dx * cosY - dz * sinY;
      var lz = dx * sinY + dz * cosY;
      var ly = (wy - pitY) + lz * sinP;
      return new THREE.Vector3(lx, ly, lz);
    }

    // Textura de isleta pintada (chevrón blanco diagonal) entre pista y muro de boxes
    var goreCanvas = document.createElement("canvas"); goreCanvas.width = 128; goreCanvas.height = 256;
    var gCtx = goreCanvas.getContext("2d");
    gCtx.clearRect(0, 0, 128, 256);
    gCtx.fillStyle = "rgba(49,54,64,0.88)"; gCtx.fillRect(0, 0, 128, 256);
    gCtx.strokeStyle = "rgba(232,236,242,0.85)"; gCtx.lineWidth = 10;
    for (var gyS = -128; gyS < 384; gyS += 36) {
      gCtx.beginPath(); gCtx.moveTo(0, gyS); gCtx.lineTo(128, gyS + 72); gCtx.stroke();
    }
    gCtx.strokeStyle = "#f4f6f8"; gCtx.lineWidth = 8;
    gCtx.strokeRect(4, 0, 120, 256);
    var goreTex = new THREE.CanvasTexture(goreCanvas);
    goreTex.wrapS = THREE.ClampToEdgeWrapping; goreTex.wrapT = THREE.RepeatWrapping;
    goreTex.repeat.set(1, 3); goreTex.encoding = THREE.sRGBEncoding;
    var goreMat = new THREE.MeshStandardMaterial({ map: goreTex, roughness: 0.82, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });

    var rampArmcoMat = new THREE.MeshStandardMaterial({ map: createCircuitArmcoTex(), roughness: 0.68, metalness: 0.30, side: THREE.DoubleSide });
    var rampFenceMat = stageDef.hasCatchFence
      ? new THREE.MeshLambertMaterial({ map: createCatchFenceTex(), color: 0x12161c, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthWrite: false })
      : null;

    var pitEntryDists = [-168, -142, -112, -82, -54];
    var pitExitDists  = [54, 78, 104, 128, 152];
    var pitPathWorldPts = [];
    var rampOuterBarPos = [], rampOuterBarUv = [], rampOuterBarIdx = [], rampOuterBarVc = 0;

    function buildPitRamp(isExit) {
      var sgn = isExit ? 1 : -1;
      var dists = isExit ? pitExitDists : pitEntryDists;
      var ptsR = [];
      for (var di = 0; di < dists.length; di++) {
        var ds = dists[di];
        var frac = di / (dists.length - 1); // 0->1
        var mergeT = isExit ? frac : (1 - frac); // 0 = pegado a pitAsph, 1 = fundido en el borde de la pista
        // Curva S suave (smoothstep)
        var sm = mergeT * mergeT * (3 - 2 * mergeT);
        var nd = sampleCircuitNodeAtDist(ds);
        var ndHW = nd.halfWidth || roadHW;
        // En sm=0: centro del pit lane (roadHW + 11.5). En sm=1: fundido en el borde real de la pista (ndHW - 0.2)
        var latWorld = (roadHW + 11.5) * (1 - sm) + (ndHW - 0.2) * sm;
        var wx = nd.pos.x + nd.right.x * pitSide * latWorld;
        var wz = nd.pos.z + nd.right.z * pitSide * latWorld;
        var gy = (getGroundY && isFinite(getGroundY(wx, wz))) ? getGroundY(wx, wz) : nd.pos.y;
        var wy = (pitY - ds * sinP + 0.04) * (1 - sm) + (Math.max(nd.pos.y, gy) + 0.04) * sm;
        if (!isExit) pitPathWorldPts.push(new THREE.Vector3(wx, wy, wz));
        else if (di > 0) pitPathWorldPts.push(new THREE.Vector3(wx, wy, wz));
        ptsR.push(worldToPitLocal(wx, wy, wz));
      }
      if (!isExit) {
        // Agregar punto central del cajón de boxes (z = 0) y comienzo de salida (z = +54)
        pitPathWorldPts.push(new THREE.Vector3(pitCenterX, pitY + 0.04, pitCenterZ));
        pitPathWorldPts.push(new THREE.Vector3(pitCenterX + startNd.tan.x * 54, pitY - 54 * sinP + 0.04, pitCenterZ + startNd.tan.z * 54));
      }

      var crv = new THREE.CatmullRomCurve3(ptsR, false, "centripetal", 0.5);
      var segs = 32, rPos = [], rUv = [], rIdx = [], rVc = 0;
      for (var si = 0; si <= segs; si++) {
        var u = si / segs;
        var mergeT = isExit ? u : (1 - u);
        var locHW = 3.8 * (1 - 0.82 * Math.pow(mergeT, 2.2)); // 3.8m junto a boxes -> 0.68m al fundirse sin corte con la pista
        var p = crv.getPointAt(u);
        var t = crv.getTangentAt(u);
        var tl = Math.hypot(t.x, t.z) + 1e-6;
        var rx = -t.z / tl, rz = t.x / tl;
        var lx1 = p.x - rx * locHW, lz1 = p.z - rz * locHW;
        var lx2 = p.x + rx * locHW, lz2 = p.z + rz * locHW;
        var tipDip = (mergeT > 0.86) ? ((mergeT - 0.86) / 0.14) * -0.05 : 0;
        rPos.push(lx1, p.y + tipDip, lz1, lx2, p.y + tipDip, lz2);
        rUv.push(0, u * 7.5, 1, u * 7.5);
        if (si > 0) rIdx.push(rVc - 2, rVc - 1, rVc, rVc - 1, rVc + 1, rVc);
        rVc += 2;

        // Barrera Armco exterior continua pegada al borde exterior de la rampa (cierra el hueco entre la pista y el edificio de garajes!)
        // Nota: rx = -t.z/tl apunta a -X (derecha del piloto cuando t=+Z), así que outSideSign = -locPitSide!
        var outSideSign = (locPitSide > 0) ? -1 : 1;
        var ox = p.x + rx * outSideSign * (locHW + 0.55);
        var oz = p.z + rz * outSideSign * (locHW + 0.55);
        var wxO = pitCenterX + ox * cosY + oz * sinY;
        var wzO = pitCenterZ - ox * sinY + oz * cosY;
        var wyO = pitY + p.y - oz * sinP;
        if (si > 0) {
          var pPrev = crv.getPointAt((si - 1) / segs);
          var tPrev = crv.getTangentAt((si - 1) / segs);
          var tlP = Math.hypot(tPrev.x, tPrev.z) + 1e-6;
          var rxP = -tPrev.z / tlP, rzP = tPrev.x / tlP;
          var mTP = isExit ? ((si - 1) / segs) : (1 - (si - 1) / segs);
          var hwP = 3.8 * (1 - 0.82 * Math.pow(mTP, 2.2));
          var oxP = pPrev.x + rxP * outSideSign * (hwP + 0.45);
          var ozP = pPrev.z + rzP * outSideSign * (hwP + 0.45);
          var wxOP = pitCenterX + oxP * cosY + ozP * sinY;
          var wzOP = pitCenterZ - oxP * sinY + ozP * cosY;
          var wyOP = pitY + pPrev.y - ozP * sinP;
          rampOuterBarPos.push(wxOP, wyOP - 0.1, wzOP, wxOP, wyOP + 1.05, wzOP, wxO, wyO - 0.1, wzO, wxO, wyO + 1.05, wzO);
          rampOuterBarUv.push((si - 1) * 0.65, 0, (si - 1) * 0.65, 1, si * 0.65, 0, si * 0.65, 1);
          rampOuterBarIdx.push(rampOuterBarVc, rampOuterBarVc + 1, rampOuterBarVc + 2, rampOuterBarVc + 1, rampOuterBarVc + 3, rampOuterBarVc + 2);
          rampOuterBarVc += 4;
          if (colWorld) colWorld.addSegment(wxOP, wzOP, wxO, wzO, 0.35, "guardrail");
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(rPos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(rUv, 2));
      geo.setIndex(rIdx); geo.computeVertexNormals();
      var mesh = new THREE.Mesh(geo, rampMat);
      mesh.receiveShadow = true;
      pitGrp.add(mesh);

      // Isleta triangular pintada (chevrón diagonal) entre la pista principal y la punta del muro de boxes
      var goreGeo = new THREE.BufferGeometry();
      var gZ0 = sgn * 59.5, gZ1 = sgn * 96.0;
      var gXIn = -locPitSide * 4.2;
      var gXOut = -locPitSide * 7.8;
      var gXTip = -locPitSide * 7.2;
      goreGeo.setAttribute("position", new THREE.Float32BufferAttribute([
        gXIn, 0.055, gZ0,
        gXOut, 0.055, gZ0,
        gXTip, 0.055, gZ1
      ], 3));
      goreGeo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
      goreGeo.computeVertexNormals();
      pitGrp.add(new THREE.Mesh(goreGeo, goreMat));

      // Conos / bolardos flexibles naranja-blanco en la isleta (solo donde la rampa ya se separa de la pista)
      var coneGeo = new THREE.CylinderGeometry(0.10, 0.14, 0.72, 8);
      var coneMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });
      var coneTopMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
      var ciStart = isExit ? 1 : 12;
      var ciEnd = isExit ? (segs - 12) : (segs - 1);
      for (var ci = ciStart; ci <= ciEnd; ci += 4) {
        var uC = ci / segs;
        var mTC = isExit ? uC : (1 - uC);
        var cHW = 3.8 * (1 - 0.82 * Math.pow(mTC, 2.2));
        var cp = crv.getPointAt(uC);
        var bx = cp.x - locPitSide * (cHW + 0.42);
        var bz = cp.z;
        var cm = new THREE.Mesh(coneGeo, coneMat); cm.position.set(bx, cp.y + 0.34, bz);
        var ctm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.18, 8), coneTopMat); ctm.position.set(bx, cp.y + 0.52, bz);
        pitGrp.add(cm, ctm);
      }

      // Línea pintada de límite de velocidad (roja en entrada, verde en salida)
      var limLine = new THREE.Mesh(
        new THREE.PlaneGeometry(7.6, 0.85),
        new THREE.MeshStandardMaterial({ color: isExit ? 0x16a34a : 0xb91c1c, emissive: isExit ? 0x0f5126 : 0x450a0a, emissiveIntensity: 0.25, roughness: 0.72, polygonOffset: true, polygonOffsetFactor: -4 })
      );
      limLine.rotation.x = -Math.PI * 0.5;
      limLine.position.set(0, 0.06, sgn * 56.0);
      pitGrp.add(limLine);

      // Cartel PIT IN · 60 o PIT OUT
      var sc = document.createElement("canvas"); sc.width = 256; sc.height = 96;
      var sctx = sc.getContext("2d");
      sctx.fillStyle = "#0e1117"; sctx.fillRect(0, 0, 256, 96);
      sctx.fillStyle = isExit ? "#16a34a" : "#facc15"; sctx.fillRect(0, 0, 256, 12); sctx.fillRect(0, 84, 256, 12);
      sctx.fillStyle = "#ffffff"; sctx.font = "900 30px Arial, sans-serif"; sctx.textAlign = "center"; sctx.textBaseline = "middle";
      sctx.fillText(isExit ? "PIT OUT" : "PIT IN · 60", 128, 48);
      var stex = new THREE.CanvasTexture(sc); stex.encoding = THREE.sRGBEncoding;
      var sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 5.2, 6), new THREE.MeshStandardMaterial({ color: 0x1e242e, metalness: 0.6 }));
      sPole.position.set(-locPitSide * 4.2, 1.0, sgn * 58.5);
      var sBoard = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.05, 0.14), new THREE.MeshStandardMaterial({ map: stex, emissive: 0xffffff, emissiveMap: stex, emissiveIntensity: 0.24, roughness: 0.58 }));
      sBoard.position.set(-locPitSide * 4.2, 3.3, sgn * 58.5);
      pitGrp.add(sPole, sBoard);

      // Carteles anticipados de entrada a boxes (BOXES 100m / PIT ->) antes de la rampa
      if (!isExit) {
        var advDists = [[-225, "BOXES 100m"], [-175, "PIT IN →"]];
        for (var ai = 0; ai < advDists.length; ai++) {
          var aNd = sampleCircuitNodeAtDist(advDists[ai][0]);
          var aOff = (aNd.halfWidth || roadHW) + 4.4;
          var ax = aNd.pos.x + aNd.right.x * pitSide * aOff;
          var az = aNd.pos.z + aNd.right.z * pitSide * aOff;
          var ay = (getGroundY && isFinite(getGroundY(ax, az))) ? Math.min(aNd.pos.y, getGroundY(ax, az)) : aNd.pos.y;
          var ac = document.createElement("canvas"); ac.width = 256; ac.height = 80;
          var actx = ac.getContext("2d");
          actx.fillStyle = "#facc15"; actx.fillRect(0, 0, 256, 80);
          actx.fillStyle = "#0b0d12"; actx.fillRect(6, 6, 244, 68);
          actx.fillStyle = "#facc15"; actx.font = "900 32px Arial, sans-serif"; actx.textAlign = "center"; actx.textBaseline = "middle";
          actx.fillText(advDists[ai][1], 128, 42);
          var atex = new THREE.CanvasTexture(ac); atex.encoding = THREE.sRGBEncoding;
          var aGrp = new THREE.Group();
          aGrp.position.set(ax, ay, az);
          aGrp.rotation.y = Math.atan2(aNd.tan.x, aNd.tan.z) + Math.PI;
          var ap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 3.6, 5), new THREE.MeshStandardMaterial({ color: 0x1e242e }));
          ap.position.y = 1.2;
          var ab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.82, 0.12), new THREE.MeshStandardMaterial({ map: atex, emissive: 0xffffff, emissiveMap: atex, emissiveIntensity: 0.22, roughness: 0.62 }));
          ab.position.y = 2.95;
          aGrp.add(ap, ab);
          group.add(aGrp);
        }
      }

      // Atenuador de impacto amarillo/negro en la punta del muro de boxes
      var nose = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 2.2), new THREE.MeshLambertMaterial({ color: 0xfacc15 }));
      nose.position.set(-locPitSide * 4.2, 0.52, sgn * (pitLen * 0.42 + 1.1));
      var noseStripe = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.35, 2.22), new THREE.MeshLambertMaterial({ color: 0x111318 }));
      noseStripe.position.set(-locPitSide * 4.2, 0.52, sgn * (pitLen * 0.42 + 1.1));
      pitGrp.add(nose, noseStripe);
      if (colWorld) {
        var nZ = sgn * (pitLen * 0.42 + 1.1);
        var nLat = pitSide * (roadHW + 7.3);
        colWorld.addCircle(startNd.pos.x + startNd.right.x * nLat + startNd.tan.x * nZ, startNd.pos.z + startNd.right.z * nLat + startNd.tan.z * nZ, 0.72, "guardrail");
      }
    }
    buildPitRamp(false);
    buildPitRamp(true);
    if (rampOuterBarPos.length > 0) {
      var rbGeo = new THREE.BufferGeometry();
      rbGeo.setAttribute("position", new THREE.Float32BufferAttribute(rampOuterBarPos, 3));
      rbGeo.setAttribute("uv", new THREE.Float32BufferAttribute(rampOuterBarUv, 2));
      rbGeo.setIndex(rampOuterBarIdx); rbGeo.computeVertexNormals();
      group.add(new THREE.Mesh(rbGeo, rampArmcoMat));
      if (rampFenceMat) {
        var rfPos = new Float32Array(rampOuterBarPos.length);
        for (var rfi = 0; rfi < rampOuterBarPos.length; rfi += 3) {
          rfPos[rfi] = rampOuterBarPos[rfi];
          rfPos[rfi + 1] = rampOuterBarPos[rfi + 1] + 1.15;
          rfPos[rfi + 2] = rampOuterBarPos[rfi + 2];
        }
        for (var rfq = 0; rfq < rfPos.length; rfq += 12) {
          rfPos[rfq + 4] += 1.60;
          rfPos[rfq + 10] += 1.60;
        }
        var rfGeo = new THREE.BufferGeometry();
        rfGeo.setAttribute("position", new THREE.BufferAttribute(rfPos, 3));
        rfGeo.setAttribute("uv", new THREE.Float32BufferAttribute(rampOuterBarUv, 2));
        rfGeo.setIndex(rampOuterBarIdx); rfGeo.computeVertexNormals();
        group.add(new THREE.Mesh(rfGeo, rampFenceMat));
      }
    }

    // Semáforo verde de salida de boxes
    var exitLightBox = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.75, 0.35), new THREE.MeshStandardMaterial({ color: 0x1a1f28 }));
    exitLightBox.position.set(-locPitSide * 4.2, 2.4, 58.5);
    var exitLight = new THREE.Mesh(new THREE.CircleGeometry(0.12, 10), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    exitLight.position.set(-locPitSide * 4.2, 2.4, 58.31);
    exitLight.rotation.y = Math.PI;
    pitGrp.add(exitLightBox, exitLight);

    // Cimiento profundo bajo pit lane y edificio de boxes (0 extremos flotando en rectas con pendiente!)
    var pitFoundMat = new THREE.MeshStandardMaterial({ color: 0x3b414c, roughness: 0.90 });
    var pitFound = new THREE.Mesh(new THREE.BoxGeometry(22.0, 14.0, pitCoreLen + 6), pitFoundMat);
    pitFound.position.set(locPitSide * 6.5, -7.05, 0);
    pitGrp.add(pitFound, pitAsph, pitLine, pitWall, pitFence, garageBldg, garageRoof);

    // Colisiones del muro de boxes y frente de garajes
    if (colWorld) {
      var pwHalf = pitLen * 0.42;
      var pwOff = pitSide * (roadHW + 7.3);
      var garOff = pitSide * (roadHW + 15.8);
      colWorld.addSegment(
        startNd.pos.x + startNd.right.x * pwOff - startNd.tan.x * pwHalf, startNd.pos.z + startNd.right.z * pwOff - startNd.tan.z * pwHalf,
        startNd.pos.x + startNd.right.x * pwOff + startNd.tan.x * pwHalf, startNd.pos.z + startNd.right.z * pwOff + startNd.tan.z * pwHalf,
        0.35, "guardrail"
      );
      colWorld.addSegment(
        startNd.pos.x + startNd.right.x * garOff - startNd.tan.x * (pitLen * 0.48), startNd.pos.z + startNd.right.z * garOff - startNd.tan.z * (pitLen * 0.48),
        startNd.pos.x + startNd.right.x * garOff + startNd.tan.x * (pitLen * 0.48), startNd.pos.z + startNd.right.z * garOff + startNd.tan.z * (pitLen * 0.48),
        0.5, "guardrail"
      );
      // Poste del pórtico aéreo de boxes (lado garajes)
      var gPostLat = pitSide * (roadHW + 14.60);
      colWorld.addCircle(startNd.pos.x + startNd.right.x * gPostLat, startNd.pos.z + startNd.right.z * gPostLat, 0.28, "post");
    }
    var hasCustomStands = !!(stageDef.circuitDetails && Array.isArray(stageDef.circuitDetails.grandstands) && stageDef.circuitDetails.grandstands.length > 0);
    if (!hasCustomStands) {
      var standBldg = new THREE.Mesh(new THREE.BoxGeometry(12.0, 7.6, 84), new THREE.MeshStandardMaterial({ color: 0x252c38, roughness: 0.78 }));
      standBldg.position.set(-locPitSide * (roadHW * 2 + 22.0), 3.6, 0);
      var standRoof = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.6, 86), new THREE.MeshStandardMaterial({ color: 0xe8ecf2, roughness: 0.55 }));
      standRoof.position.set(-locPitSide * (roadHW * 2 + 22.0), 7.8, 0);
      pitGrp.add(standBldg, standRoof);
    }
    group.add(pitGrp);
    for (var prI = -4; prI <= 4; prI++) {
      var rxP = startNd.pos.x + startNd.tan.x * (prI * 16.0) + startNd.right.x * pitSide * (roadHW + 14.0);
      var rzP = startNd.pos.z + startNd.tan.z * (prI * 16.0) + startNd.right.z * pitSide * (roadHW + 14.0);
      reserveClear(rxP, rzP, 16.0, 26.0);
    }

    // 5. Escapatorias (runoff) en curvas cerradas + barreras SUAVIZADAS (0 saltos/cortes bruscos!)
    var rawOffL = new Float32Array(nWrap);
    var rawOffR = new Float32Array(nWrap);
    var gTraps = (stageDef.circuitDetails && Array.isArray(stageDef.circuitDetails.gravelTraps)) ? stageDef.circuitDetails.gravelTraps : [];
    for (var ri0 = 0; ri0 < nWrap; ri0++) {
      var nd0 = pts[ri0];
      var u0 = ri0 / nWrap;
      var c0 = Math.abs(nd0.curvature || 0);
      var oL = 3.8, oR = 3.8;
      if (c0 >= 0.065) {
        var outS0 = nd0.curvature > 0 ? -1 : 1;
        if (outS0 < 0) oL = Math.max(oL, 12.2); else oR = Math.max(oR, 12.2);
      }
      for (var gtI = 0; gtI < gTraps.length; gtI++) {
        var gt0 = gTraps[gtI];
        if (u0 >= gt0.uStart - 0.012 && u0 <= gt0.uEnd + 0.012) {
          var need = (gt0.outOffset || 14.0) + 1.2;
          if ((gt0.side >= 0 ? 1 : -1) < 0) oL = Math.max(oL, need); else oR = Math.max(oR, need);
        }
      }
      rawOffL[ri0] = oL; rawOffR[ri0] = oR;
    }
    var smoothOffL = new Float32Array(nWrap);
    var smoothOffR = new Float32Array(nWrap);
    var winR = 9;
    for (var ri1 = 0; ri1 < nWrap; ri1++) {
      var sL = 0, sR = 0, cnt = 0;
      for (var k = -winR; k <= winR; k++) {
        var idxK = ((ri1 + k) % nWrap + nWrap) % nWrap;
        sL += rawOffL[idxK]; sR += rawOffR[idxK]; cnt++;
      }
      smoothOffL[ri1] = sL / cnt; smoothOffR[ri1] = sR / cnt;
    }
    stageDef._circuitBarrierOff = { left: smoothOffL, right: smoothOffR, nWrap: nWrap };
    stageDef._circuitGravelTex = createCircuitGravelTexture();

    var roPos = [], roUv = [], roIdx = [], roVc = 0;
    var barPos = [], barUv = [], barIdx = [], barVc = 0;
    for (var i = 0; i < nWrap; i++) {
      var iNext = (i + 1) % nWrap;
      var a = pts[i], b = pts[i + 1];
      var aHW = a.halfWidth || roadHW, bHW = b.halfWidth || roadHW;
      var stepLen = Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z);

      for (var sd = -1; sd <= 1; sd += 2) {
        var offA = (sd < 0 ? smoothOffL[i] : smoothOffR[i]);
        var offB = (sd < 0 ? smoothOffL[iNext] : smoothOffR[iNext]);
        if (offA > 3.92 || offB > 3.92) {
          var wA = Math.max(0, (offA - 3.85) / 1.15); wA = Math.min(1, wA);
          var wB = Math.max(0, (offB - 3.85) / 1.15); wB = Math.min(1, wB);
          var effOutA = 0.9 + (offA - 1.25) * wA;
          var effOutB = 0.9 + (offB - 1.25) * wB;
          // Evitar que la escapatoria rayada/asfaltada se dibuje por debajo de una trampa de grava y la atraviese
          var isNonGravelRo = !!(stageDef.stripedRunoff || runoffStyle === "spa_stripes" || runoffStyle === "tarmac" || runoffStyle === "asphalt");
          if (isNonGravelRo && gTraps.length > 0) {
            var uSegMid = (i + 0.5) / nWrap;
            for (var gtiC = 0; gtiC < gTraps.length; gtiC++) {
              var gtC = gTraps[gtiC];
              if (sd !== (gtC.side >= 0 ? 1 : -1)) continue;
              if (uSegMid >= gtC.uStart && uSegMid <= gtC.uEnd) {
                var capIn = (gtC.inOffset || 2.0) + 0.15;
                effOutA = Math.min(effOutA, capIn);
                effOutB = Math.min(effOutB, capIn);
              }
            }
          }
          var inOffA = sd * (aHW + 0.9), outOffA = sd * (aHW + effOutA);
          var inOffB = sd * (bHW + 0.9), outOffB = sd * (bHW + effOutB);
          var roSegs = isMobG ? 2 : 4;
          var peFn = stageDef._getPhysicsElevation;
          for (var rs = 0; rs < roSegs; rs++) {
            var f0 = rs / roSegs, f1 = (rs + 1) / roSegs;
            var la0 = inOffA + (outOffA - inOffA) * f0, la1 = inOffA + (outOffA - inOffA) * f1;
            var lb0 = inOffB + (outOffB - inOffB) * f0, lb1 = inOffB + (outOffB - inOffB) * f1;
            var ax0 = a.pos.x + a.right.x * la0, az0 = a.pos.z + a.right.z * la0;
            var ax1 = a.pos.x + a.right.x * la1, az1 = a.pos.z + a.right.z * la1;
            var bx0 = b.pos.x + b.right.x * lb0, bz0 = b.pos.z + b.right.z * lb0;
            var bx1r = b.pos.x + b.right.x * lb1, bz1r = b.pos.z + b.right.z * lb1;
            var ay0 = (peFn && getGroundY && isFinite(peFn(ax0, az0)) && isFinite(getGroundY(ax0, az0))) ? Math.max(peFn(ax0, az0), getGroundY(ax0, az0)) + 0.015 : (a.pos.y - 0.015);
            var ay1 = (peFn && getGroundY && isFinite(peFn(ax1, az1)) && isFinite(getGroundY(ax1, az1))) ? Math.max(peFn(ax1, az1), getGroundY(ax1, az1)) + 0.015 : (a.pos.y - 0.04);
            var by0 = (peFn && getGroundY && isFinite(peFn(bx0, bz0)) && isFinite(getGroundY(bx0, bz0))) ? Math.max(peFn(bx0, bz0), getGroundY(bx0, bz0)) + 0.015 : (b.pos.y - 0.015);
            var by1 = (peFn && getGroundY && isFinite(peFn(bx1r, bz1r)) && isFinite(getGroundY(bx1r, bz1r))) ? Math.max(peFn(bx1r, bz1r), getGroundY(bx1r, bz1r)) + 0.015 : (b.pos.y - 0.04);
            roPos.push(ax0, ay0, az0, ax1, ay1, az1, bx0, by0, bz0, bx1r, by1, bz1r);
            roUv.push(f0, i * 0.4, f1, i * 0.4, f0, (i + 1) * 0.4, f1, (i + 1) * 0.4);
            if (sd > 0) roIdx.push(roVc, roVc + 1, roVc + 2, roVc + 1, roVc + 3, roVc + 2);
            else        roIdx.push(roVc, roVc + 2, roVc + 1, roVc + 1, roVc + 2, roVc + 3);
            roVc += 4;
          }
        }
        // Dejar abertura libre en el lado del pit lane para poder entrar y salir de boxes!
        var dStartAlong = (a.pos.x - startNd.pos.x) * startNd.tan.x + (a.pos.z - startNd.pos.z) * startNd.tan.z;
        var dStartAcross = Math.abs((a.pos.x - startNd.pos.x) * startNd.right.x + (a.pos.z - startNd.pos.z) * startNd.right.z);
        if (sd === pitSide && dStartAlong > -170.0 && dStartAlong < 154.0 && dStartAcross < 34.0) continue;

        var bx1 = a.pos.x + a.right.x * sd * (aHW + offA), bz1 = a.pos.z + a.right.z * sd * (aHW + offA);
        var bx2 = b.pos.x + b.right.x * sd * (bHW + offB), bz2 = b.pos.z + b.right.z * sd * (bHW + offB);
        var bgy1 = (getGroundY && isFinite(getGroundY(bx1, bz1))) ? Math.min(a.pos.y, getGroundY(bx1, bz1)) : a.pos.y;
        var bgy2 = (getGroundY && isFinite(getGroundY(bx2, bz2))) ? Math.min(b.pos.y, getGroundY(bx2, bz2)) : b.pos.y;
        barPos.push(bx1, bgy1 - 0.14, bz1, bx1, a.pos.y + 1.05, bz1, bx2, bgy2 - 0.14, bz2, bx2, b.pos.y + 1.05, bz2);
        barUv.push(i * 0.6, 0, i * 0.6, 1, (i + 1) * 0.6, 0, (i + 1) * 0.6, 1);
        barIdx.push(barVc, barVc + 1, barVc + 2, barVc + 1, barVc + 3, barVc + 2);
        barVc += 4;
        if (colWorld && stepLen > 0.5) {
          colWorld.addSegment(bx1, bz1, bx2, bz2, 0.35, "guardrail");
        }
      }
    }
    if (roPos.length > 0) {
      var roGeo = new THREE.BufferGeometry();
      roGeo.setAttribute("position", new THREE.Float32BufferAttribute(roPos, 3));
      roGeo.setAttribute("uv", new THREE.Float32BufferAttribute(roUv, 2));
      roGeo.setIndex(roIdx); roGeo.computeVertexNormals();
      var roMat;
      if (stageDef.stripedRunoff || runoffStyle === "spa_stripes") {
        roMat = new THREE.MeshStandardMaterial({ map: createSpaRunoffStripesTex(), roughness: 0.88, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      } else if (runoffStyle === "tarmac" || runoffStyle === "asphalt") {
        roMat = new THREE.MeshStandardMaterial({ color: 0x3b404a, roughness: 0.90, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      } else {
        roMat = new THREE.MeshStandardMaterial({ map: createCircuitGravelTexture(), roughness: 0.96, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      }
      if (stageDef.stripedRunoff || runoffStyle === "spa_stripes" || runoffStyle === "tarmac" || runoffStyle === "asphalt") {
        stageDef._circuitWetMats.push({ mat: roMat, dryRough: 0.88, wetRough: 0.26, dryColor: 0xffffff, wetColor: 0x808a98 });
      }
      var roMesh = new THREE.Mesh(roGeo, roMat);
      roMesh.receiveShadow = true;
      group.add(roMesh);
    }
    if (barPos.length > 0) {
      var barGeo = new THREE.BufferGeometry();
      barGeo.setAttribute("position", new THREE.Float32BufferAttribute(barPos, 3));
      barGeo.setAttribute("uv", new THREE.Float32BufferAttribute(barUv, 2));
      barGeo.setIndex(barIdx); barGeo.computeVertexNormals();
      group.add(new THREE.Mesh(barGeo, new THREE.MeshStandardMaterial({ map: createCircuitArmcoTex(), roughness: 0.68, metalness: 0.30, side: THREE.DoubleSide })));

      // Valla metálica verde FIA de contención sobre el guardarraíl Armco (como en Spa y circuitos reales!)
      if (stageDef.hasCatchFence) {
        var fPos = new Float32Array(barPos.length);
        for (var fi = 0; fi < barPos.length; fi += 3) {
          fPos[fi] = barPos[fi];
          fPos[fi + 1] = barPos[fi + 1] + 1.05;
          fPos[fi + 2] = barPos[fi + 2];
        }
        // Estirar la parte superior de cada quad de 1.05m a 2.65m de alto
        for (var fq = 0; fq < fPos.length; fq += 12) {
          fPos[fq + 4] += 1.60;
          fPos[fq + 10] += 1.60;
        }
        var fGeo = new THREE.BufferGeometry();
        fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
        fGeo.setAttribute("uv", new THREE.Float32BufferAttribute(barUv, 2));
        fGeo.setIndex(barIdx); fGeo.computeVertexNormals();
        var fMesh = new THREE.Mesh(fGeo, new THREE.MeshLambertMaterial({ map: createCatchFenceTex(), color: 0x12161c, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthWrite: false }));
        group.add(fMesh);

        // Postes tubulares verticales y travesaño superior del alambrado FIA izquierdo en la recta principal (InstancedMesh)
        var cfStartD = -110.0, cfEndD = 130.0, cfStep = isMobG ? 4.5 : 3.5;
        var cfCount = Math.floor((cfEndD - cfStartD) / cfStep) + 1;
        var cfSteelMat = new THREE.MeshStandardMaterial({ color: 0x151920, roughness: 0.56, metalness: 0.62 });
        var cfPostInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.065, 3.72, 6), cfSteelMat, cfCount);
        var cfRailInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), cfSteelMat, Math.max(1, cfCount - 1));
        var cfDum = new THREE.Object3D();
        var prevX = 0, prevY = 0, prevZ = 0;
        var cfSide = -pitSide;
        for (var cfi = 0; cfi < cfCount; cfi++) {
          var cfd = cfStartD + cfi * ((cfEndD - cfStartD) / Math.max(1, cfCount - 1));
          var cfNd = sampleCircuitNodeByDist(pts, cfd);
          var cfIdx = Math.min(nWrap - 1, Math.max(0, Math.floor((((cfNd.u % 1) + 1) % 1) * nWrap)));
          var cfOff = (cfSide < 0 ? smoothOffL[cfIdx] : smoothOffR[cfIdx]);
          var cfLat = (cfNd.halfWidth || roadHW) + cfOff;
          var cx = cfNd.pos.x + cfNd.right.x * cfSide * cfLat;
          var cz = cfNd.pos.z + cfNd.right.z * cfSide * cfLat;
          var cy = cfNd.pos.y;
          cfDum.position.set(cx, cy + 1.86, cz);
          cfDum.rotation.set(0, 0, 0);
          cfDum.scale.set(1, 1, 1);
          cfDum.updateMatrix();
          cfPostInst.setMatrixAt(cfi, cfDum.matrix);
          if (cfi > 0) {
            var dxR = cx - prevX, dyR = cy - prevY, dzR = cz - prevZ;
            var segL = Math.hypot(dxR, dyR, dzR);
            cfDum.position.set((cx + prevX) * 0.5, (cy + prevY) * 0.5 + 3.70, (cz + prevZ) * 0.5);
            cfDum.rotation.order = "YXZ";
            cfDum.rotation.set(-Math.asin(Math.max(-0.5, Math.min(0.5, dyR / Math.max(0.01, segL)))), Math.atan2(dxR, dzR), 0);
            cfDum.scale.set(1, 1, segL + 0.06);
            cfDum.updateMatrix();
            cfRailInst.setMatrixAt(cfi - 1, cfDum.matrix);
            cfDum.rotation.order = "XYZ";
          }
          prevX = cx; prevY = cy; prevZ = cz;
        }
        cfPostInst.instanceMatrix.needsUpdate = true;
        cfRailInst.instanceMatrix.needsUpdate = true;
        cfPostInst.castShadow = false;
        freezeStaticMesh(cfPostInst);
        freezeStaticMesh(cfRailInst);
        group.add(cfPostInst, cfRailInst);
      }
    }

    if (window.CMR.CircuitDetailsHD && window.CMR.CircuitDetailsHD.build && stageDef.circuitDetails) {
      try {
        window.CMR.CircuitDetailsHD.build(group, pts, roadHW, stageDef, colWorld, getGroundY, reserveClear, stageDef._isClearOfRoad || null);
      } catch (eCd) { console.warn("[CMR] CircuitDetailsHD error:", eCd); }
    }
    if (window.CMR.PitStopHD && window.CMR.PitStopHD.build) {
      try {
        window.CMR.PitStopHD.build(group, {
          x: pitCenterX, y: pitY, z: pitCenterZ,
          yaw: startYaw, tanX: startNd.tan.x, tanZ: startNd.tan.z,
          rightX: startNd.right.x, rightZ: startNd.right.z,
          pitSide: pitSide, roadHW: roadHW,
          worldPathPts: pitPathWorldPts
        });
      } catch (ePs) { console.warn("[CMR] PitStopHD error:", ePs); }
    }

    return {
      setLights: function (reds, green) {
        for (var i = 0; i < bulbs.length; i++) {
          if (green) {
            bulbs[i].color.setHex(0x22c55e);
            if (bulbHalos[i]) { bulbHalos[i].color.setHex(0x22c55e); bulbHalos[i].opacity = 0.52; }
          } else if (i < reds) {
            bulbs[i].color.setHex(0xff2424);
            if (bulbHalos[i]) { bulbHalos[i].color.setHex(0xff2a2a); bulbHalos[i].opacity = 0.56; }
          } else {
            bulbs[i].color.setHex(0x261212);
            if (bulbHalos[i]) { bulbHalos[i].opacity = 0.0; }
          }
        }
      }
    };
  }

  function buildApexCurbs(group, pts, roadHW, isInTunnelFn, isInBridgeFn, getFordDepthFn, isClosed, kerbColors, cullList) {
    var curbChunks = {};
    var curbKeys = [];
    var curbW = isClosed ? 1.35 : 0.85;
    var i0 = isClosed ? 0 : 4;
    var i1 = isClosed ? (pts.length - 1) : (pts.length - 5);
    var curvMin = isClosed ? 0.055 : 0.12;
    var CHUNK_LEN = 350;
    for (var i = i0; i < i1; i++) {
      var a = pts[i], b = pts[i + 1];
      if (isInTunnelFn && isInTunnelFn(a.u, 0.006)) continue;
      if (isInBridgeFn && isInBridgeFn(a.u, 0.006)) continue;
      if (getFordDepthFn && getFordDepthFn(a.u) > 0.02) continue;
      if (Math.abs(a.curvature) < curvMin) continue;

      var ck = Math.floor((a.dist !== undefined ? a.dist : (i * 4.0)) / CHUNK_LEN);
      var ch = curbChunks[ck];
      if (!ch) {
        ch = { pos: [], uvs: [], idx: [], vc: 0 };
        curbChunks[ck] = ch;
        curbKeys.push(ck);
      }
      var inSide = a.curvature > 0 ? 1 : -1;
      var aHW = a.halfWidth || roadHW;
      var bHW = b.halfWidth || roadHW;
      var sidesToBuild = (isClosed && Math.abs(a.curvature) >= 0.085) ? [inSide, -inSide] : [inSide];
      var s0 = pts[0];
      for (var siK = 0; siK < sidesToBuild.length; siK++) {
        var curS = sidesToBuild[siK];
        if (isClosed && siK === 1 && s0) {
          var dA = (a.pos.x - s0.pos.x) * s0.tan.x + (a.pos.z - s0.pos.z) * s0.tan.z;
          if (Math.abs(dA) < 82.0) continue;
        }
        var cW = (siK === 1) ? (curbW * 0.92) : curbW;
        var ao1 = curS * (aHW - 0.10), ao2 = curS * (aHW + cW);
        var bo1 = curS * (bHW - 0.10), bo2 = curS * (bHW + cW);
        var aCY = Math.tan(a.camber || 0) * (curS * aHW);
        var bCY = Math.tan(b.camber || 0) * (curS * bHW);
        var y1 = 0.09, y2 = 0.04;
        ch.pos.push(
          a.pos.x + a.right.x * ao1, a.pos.y + aCY + y1, a.pos.z + a.right.z * ao1,
          a.pos.x + a.right.x * ao2, a.pos.y + aCY + y2, a.pos.z + a.right.z * ao2,
          b.pos.x + b.right.x * bo1, b.pos.y + bCY + y1, b.pos.z + b.right.z * bo1,
          b.pos.x + b.right.x * bo2, b.pos.y + bCY + y2, b.pos.z + b.right.z * bo2
        );
        ch.uvs.push(0, i * 0.7, 1, i * 0.7, 0, (i + 1) * 0.7, 1, (i + 1) * 0.7);
        if (curS > 0) ch.idx.push(ch.vc, ch.vc + 1, ch.vc + 2, ch.vc + 1, ch.vc + 3, ch.vc + 2);
        else ch.idx.push(ch.vc, ch.vc + 2, ch.vc + 1, ch.vc + 1, ch.vc + 2, ch.vc + 3);
        ch.vc += 4;
      }
    }
    if (curbKeys.length > 0) {
      var curbMat = new THREE.MeshStandardMaterial({ map: getCurbTexture(kerbColors), roughness: 0.75 });
      for (var cki = 0; cki < curbKeys.length; cki++) {
        var cd = curbChunks[curbKeys[cki]];
        if (!cd || !cd.pos.length) continue;
        var geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(cd.pos, 3));
        geo.setAttribute("uv", new THREE.Float32BufferAttribute(cd.uvs, 2));
        geo.setIndex(cd.idx);
        geo.computeVertexNormals();
        geo.computeBoundingSphere();
        var mesh = new THREE.Mesh(geo, curbMat);
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        group.add(mesh);
        if (cullList && geo.boundingSphere) {
          var sp = geo.boundingSphere;
          cullList.push({
            mesh: mesh, cx: sp.center.x, cz: sp.center.z, rad: sp.radius + 10.0,
            sphere: sp.clone(), baseCast: false, category: "road"
          });
        }
      }
    }
  }

  // ==========================================================
  // CONSTRUCTOR DE PUENTES ESTRECHOS 3D (Tablero + Parapetos + Río)
  // ==========================================================
  function buildBridges3D(group, pts, bridges, bridgeHW, country, colWorld, bridgeRivers, evalRiverMeander, evalRiverHalfWidth, getTerrY, isTooCloseFn, rand, hasTileFn, isClearOfRoadFn) {
    var railCol = (country.id === "spain") ? 0x8b929c : 0x3b4452;

    var deckMat  = new THREE.MeshStandardMaterial({
      map: getBridgeDeckTexture(country.id),
      roughness: 0.80,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      side: THREE.DoubleSide
    });
    var isStoneBridgeCtry = (country.id === "argentina" || country.id === "monaco" || country.id === "uk" || country.id === "greece");
    var isWoodBridgeCtry  = (country.id === "finland" || country.id === "usa" || country.id === "australia");
    var parapetOrigHex = isStoneBridgeCtry ? 0xffffff : (isWoodBridgeCtry ? 0x5c3e26 : 0x5a626e);
    var parapetMat = isStoneBridgeCtry
      ? new THREE.MeshStandardMaterial({ map: getStoneWallTexture(), roughness: 0.90, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: parapetOrigHex, roughness: 0.85, side: THREE.DoubleSide });
    var railMat   = new THREE.MeshStandardMaterial({ color: railCol, roughness: 0.45, metalness: 0.55 });
    var pillarMat = new THREE.MeshStandardMaterial({ color: 0x5a606a, roughness: 0.90 });
    var jointMat  = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.40, metalness: 0.78 });
    var jointWarn = new THREE.MeshBasicMaterial({ color: 0xf4c41c });

    var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
    var riverWaterMat = (window.CMR.HorizonWorld && window.CMR.HorizonWorld.createWaterMaterial)
      ? window.CMR.HorizonWorld.createWaterMaterial(country.id, wId)
      : new THREE.MeshStandardMaterial({ color: 0x0b3f56, roughness: 0.16, metalness: 0.38, transparent: true, opacity: 0.86, side: THREE.DoubleSide });

    var postMatrices = [];
    var pierMatrices = [];
    var bankRockMats = [];
    var bankBushMats = [];
    var dummy = new THREE.Object3D();

    for (var bi = 0; bi < bridges.length; bi++) {
      var br = bridges[bi];
      var iStart = Math.max(2, Math.floor(br.uStart * SAMPLES));
      var iEnd   = Math.min(SAMPLES - 2, Math.ceil(br.uEnd * SAMPLES));

      var bStyle = br.style || "standard";
      if (bStyle === "hanging") bStyle = "hanging_stone";
      if (bStyle === "stone")   bStyle = "stone_arch";
      var isHangingStone = (bStyle === "hanging_stone");
      var isHangingSteel = (bStyle === "hanging_steel");
      var isCableStayed  = (bStyle === "cable_stayed");
      var isSteelArch    = (bStyle === "steel_arch");
      var isTimberTruss  = (bStyle === "timber_truss");
      var isCoveredWood  = (bStyle === "covered_timber");
      var isStoneArch    = (bStyle === "stone_arch");
      var isHangingBr    = (isHangingStone || isHangingSteel);
      var isStoneBr      = (isStoneArch || (!isHangingBr && !isCableStayed && !isSteelArch && !isTimberTruss && !isCoveredWood && isStoneBridgeCtry));
      var dPos = [], dUvs = [], dIdx = [], dvc = 0;
      var pPos = [], pUvs = [], pIdx = [], pvc = 0;
      var capPos = [], capIdx = [], cvc = 0;
      var underPos = [], underIdx = [], uvc = 0;
      var hangerMats = [];
      var spanCount = Math.max(1, iEnd - iStart);
      var parTopH = (isHangingSteel || isCableStayed || isSteelArch) ? 0.92 : (isTimberTruss ? 1.02 : (isHangingStone ? 1.06 : 1.18));
      var cableLat = bridgeHW + 0.72; // Eje exacto de torres, arcos y cables — 100% FUERA de la calzada!
      var towerTopH = isHangingSteel ? 8.6 : (isCableStayed ? 11.2 : 5.6);
      var cableSag  = isHangingSteel ? 5.2 : 3.3;

      for (var i = iStart; i < iEnd; i++) {
        var a = pts[i], b = pts[i + 1];
        var hw = bridgeHW;
        var yDeck = 0.095;
        var alx = a.pos.x - a.right.x * hw, alz = a.pos.z - a.right.z * hw;
        var arx = a.pos.x + a.right.x * hw, arz = a.pos.z + a.right.z * hw;
        var blx = b.pos.x - b.right.x * hw, blz = b.pos.z - b.right.z * hw;
        var brx = b.pos.x + b.right.x * hw, brz = b.pos.z + b.right.z * hw;

        dPos.push(alx, a.pos.y + yDeck, alz, arx, a.pos.y + yDeck, arz, blx, b.pos.y + yDeck, blz, brx, b.pos.y + yDeck, brz);
        dUvs.push(0, (i - iStart) * 0.75, 1, (i - iStart) * 0.75, 0, (i + 1 - iStart) * 0.75, 1, (i + 1 - iStart) * 0.75);
        dIdx.push(dvc, dvc + 1, dvc + 2, dvc + 1, dvc + 3, dvc + 2); dvc += 4;

        // Viga / losa estructural inferior (-1.15m bajo el tablero) -> puente sólido visto desde cualquier ángulo!
        var uBotA = a.pos.y - 1.15, uBotB = b.pos.y - 1.15;
        underPos.push(alx, uBotA, alz, arx, uBotA, arz, blx, uBotB, blz, brx, uBotB, brz);
        underIdx.push(uvc, uvc + 2, uvc + 1, uvc + 1, uvc + 2, uvc + 3); uvc += 4;

        var uPar0 = (i - iStart) * 0.48;
        var uPar1 = (i + 1 - iStart) * 0.48;
        for (var side = -1; side <= 1; side += 2) {
          var ox1 = a.pos.x + a.right.x * side * (hw + 0.42), oz1 = a.pos.z + a.right.z * side * (hw + 0.42);
          var ox2 = b.pos.x + b.right.x * side * (hw + 0.42), oz2 = b.pos.z + b.right.z * side * (hw + 0.42);
          var ix1 = a.pos.x + a.right.x * side * (hw + 0.04), iz1 = a.pos.z + a.right.z * side * (hw + 0.04);
          var ix2 = b.pos.x + b.right.x * side * (hw + 0.04), iz2 = b.pos.z + b.right.z * side * (hw + 0.04);

          // Cara interior del parapeto (hacia el auto) + cara exterior (hacia el barranco)
          pPos.push(ix1, a.pos.y - 1.15, iz1, ix1, a.pos.y + parTopH, iz1, ix2, b.pos.y - 1.15, iz2, ix2, b.pos.y + parTopH, iz2);
          pUvs.push(uPar0, 0, uPar0, 1, uPar1, 0, uPar1, 1);
          pIdx.push(pvc, pvc + 1, pvc + 2, pvc + 1, pvc + 3, pvc + 2); pvc += 4;

          pPos.push(ox1, a.pos.y - 1.15, oz1, ox1, a.pos.y + parTopH, oz1, ox2, b.pos.y - 1.15, oz2, ox2, b.pos.y + parTopH, oz2);
          pUvs.push(uPar0, 0, uPar0, 1, uPar1, 0, uPar1, 1);
          pIdx.push(pvc, pvc + 2, pvc + 1, pvc + 1, pvc + 2, pvc + 3); pvc += 4;

          // Tapa superior sólida (coronación del muro de piedra / baranda)
          capPos.push(ix1, a.pos.y + parTopH, iz1, ox1, a.pos.y + parTopH, oz1, ix2, b.pos.y + parTopH, iz2, ox2, b.pos.y + parTopH, oz2);
          capIdx.push(cvc, cvc + 1, cvc + 2, cvc + 1, cvc + 3, cvc + 2); cvc += 4;

          if (colWorld) colWorld.addSegment(ix1, iz1, ix2, iz2, 0.30, "guardrail");
        }

        var yaw = Math.atan2(a.tan.x, a.tan.z);
        // Postes metálicos solo en puentes estándar (sin chocar con torres/arcos/reticulados!)
        if (!isStoneBr && !isHangingBr && !isCableStayed && !isSteelArch && !isTimberTruss && !isCoveredWood && (i - iStart) % 3 === 0) {
          for (var ps = -1; ps <= 1; ps += 2) {
            dummy.position.set(a.pos.x + a.right.x * ps * (hw + 0.24), a.pos.y + 0.65, a.pos.z + a.right.z * ps * (hw + 0.24));
            dummy.rotation.set(0, yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            postMatrices.push(dummy.matrix.clone());
          }
        }
        // Pilares estructurales profundos (-14m) en TODOS los puentes (en colgantes a los tercios del vano!)
        var pierStep = isHangingBr ? Math.max(6, Math.floor(spanCount / 3)) : (isStoneBr ? 5 : 7);
        if (i > iStart + 1 && i < iEnd - 1 && (i - iStart) % pierStep === Math.floor(pierStep * 0.5)) {
          // Altura 13.5 con centro en -7.2 -> cara superior exacta en -0.45m bajo el tablero (nunca atraviesa yDeck=0.095!)
          dummy.position.set(a.pos.x, a.pos.y - 7.2, a.pos.z);
          dummy.rotation.set(0, yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          pierMatrices.push(dummy.matrix.clone());
        }

        // Pendolones verticales de acero perfectamente alineados con el cable en `cableLat`!
        if (isHangingBr && i > iStart && i < iEnd && (i - iStart) % 2 === 0) {
          var fSpan = (i - iStart) / spanCount;
          var cableYOff = towerTopH - 4.0 * cableSag * fSpan * (1.0 - fSpan);
          var rodLen = Math.max(0.35, cableYOff - parTopH);
          for (var hs = -1; hs <= 1; hs += 2) {
            dummy.position.set(
              a.pos.x + a.right.x * hs * cableLat,
              a.pos.y + parTopH + rodLen * 0.5,
              a.pos.z + a.right.z * hs * cableLat
            );
            dummy.rotation.set(0, yaw, 0);
            dummy.scale.set(1, rodLen, 1);
            dummy.updateMatrix();
            hangerMats.push(dummy.matrix.clone());
          }
        }
      }

      var deckGeo = new THREE.BufferGeometry();
      deckGeo.setAttribute("position", new THREE.Float32BufferAttribute(dPos, 3));
      deckGeo.setAttribute("uv", new THREE.Float32BufferAttribute(dUvs, 2));
      deckGeo.setIndex(dIdx); deckGeo.computeVertexNormals();
      var deckMesh = new THREE.Mesh(deckGeo, deckMat);
      deckMesh.receiveShadow = true;
      group.add(deckMesh);

      if (underPos.length > 0) {
        var underGeo = new THREE.BufferGeometry();
        underGeo.setAttribute("position", new THREE.Float32BufferAttribute(underPos, 3));
        underGeo.setIndex(underIdx); underGeo.computeVertexNormals();
        group.add(new THREE.Mesh(underGeo, pillarMat));
      }

      // v5.25 — Tapas frontales sólidas en el inicio y final de ambos parapetos del puente (cero huecos al entrar/salir!)
      var parEndNodes = [pts[iStart], pts[iEnd]];
      for (var peB = 0; peB < parEndNodes.length; peB++) {
        var pndE = parEndNodes[peB];
        if (!pndE) continue;
        for (var psE = -1; psE <= 1; psE += 2) {
          var ixE = pndE.pos.x + pndE.right.x * psE * (bridgeHW + 0.04), izE = pndE.pos.z + pndE.right.z * psE * (bridgeHW + 0.04);
          var oxE = pndE.pos.x + pndE.right.x * psE * (bridgeHW + 0.42), ozE = pndE.pos.z + pndE.right.z * psE * (bridgeHW + 0.42);
          pPos.push(ixE, pndE.pos.y - 1.15, izE, ixE, pndE.pos.y + parTopH, izE, oxE, pndE.pos.y - 1.15, ozE, oxE, pndE.pos.y + parTopH, ozE);
          pUvs.push(0, 0, 0, 1, 0.25, 0, 0.25, 1);
          pIdx.push(pvc, pvc + 1, pvc + 2, pvc + 1, pvc + 3, pvc + 2); pvc += 4;
        }
      }

      if (pPos.length > 0) {
        var parGeo = new THREE.BufferGeometry();
        parGeo.setAttribute("position", new THREE.Float32BufferAttribute(pPos, 3));
        parGeo.setAttribute("uv", new THREE.Float32BufferAttribute(pUvs, 2));
        parGeo.setIndex(pIdx); parGeo.computeVertexNormals();
        var parMesh = new THREE.Mesh(parGeo, parapetMat);
        parMesh.receiveShadow = true;
        group.add(parMesh);
      }

      if (capPos.length > 0) {
        var capGeo = new THREE.BufferGeometry();
        capGeo.setAttribute("position", new THREE.Float32BufferAttribute(capPos, 3));
        capGeo.setIndex(capIdx); capGeo.computeVertexNormals();
        var capMat = new THREE.MeshStandardMaterial({ color: isStoneBr || isHangingBr ? 0x8d8373 : 0x58606c, roughness: 0.90, side: THREE.DoubleSide });
        var capMesh = new THREE.Mesh(capGeo, capMat);
        capMesh.receiveShadow = true;
        group.add(capMesh);
      }

      // ESTRIBOS DE PIEDRA SÓLIDOS ENTERRADOS EN AMBOS EXTREMOS (cara superior a -0.45m bajo yDeck=0.095 -> 0 intrusión!)
      var abutBaseMat = new THREE.MeshStandardMaterial({ color: isStoneBr || isHangingBr ? 0x7c7365 : 0x565c66, roughness: 0.92 });
      var endNodesA = [pts[iStart], pts[iEnd]];
      for (var ea = 0; ea < endNodesA.length; ea++) {
        var eNode = endNodesA[ea];
        var eYaw = Math.atan2(eNode.tan.x, eNode.tan.z);
        var abutBlock = new THREE.Mesh(new THREE.BoxGeometry(bridgeHW * 2.25, 13.5, 4.2), abutBaseMat);
        abutBlock.position.set(eNode.pos.x, eNode.pos.y - 7.2, eNode.pos.z);
        abutBlock.rotation.y = eYaw;
        abutBlock.receiveShadow = true;
        group.add(abutBlock);
      }

      // v5.21 — 6 ARQUITECTURAS REALES DIFERENCIADAS DE PUENTES (Colgante Piedra, Colgante Acero A-Frame,
      //         Atirantado Moderno, Arco Bowstring Metálico, Reticulado de Madera y Arco de Piedra!)
      var accentHex = br.accentColor || (isTimberTruss ? 0x5c3e26 : (isStoneBr ? 0x82796b : 0x45505e));
      var structMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        roughness: isTimberTruss ? 0.92 : (isStoneBr || isHangingStone ? 0.90 : 0.44),
        metalness: (isTimberTruss || isStoneBr || isHangingStone) ? 0.04 : 0.56
      });
      var cableMat = new THREE.MeshStandardMaterial({ color: 0x222830, roughness: 0.42, metalness: 0.76 });
      var lightCableMat = new THREE.MeshStandardMaterial({ color: 0xcbd2dc, roughness: 0.35, metalness: 0.78 });

      function addBridgeBeam(p1, p2, rad, matUse, segs) {
        var dir = new THREE.Vector3().subVectors(p2, p1);
        var len = dir.length();
        if (len < 0.08) return;
        var m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, segs || 6), matUse);
        m.position.copy(p1).add(p2).multiplyScalar(0.5);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        group.add(m);
      }

      // 1 & 2. PUENTES COLGANTES (`hanging_stone` histórico de piedra vs `hanging_steel` torres altas en H/A metálicas!)
      if (isHangingBr && iEnd > iStart + 2) {
        var towerStoneMat = isHangingStone
          ? new THREE.MeshStandardMaterial({ map: getStoneWallTexture(), color: 0xded6c8, roughness: 0.92 })
          : structMat;
        var towerCapMat = new THREE.MeshStandardMaterial({ color: isHangingStone ? 0x6b6357 : accentHex, roughness: 0.65, metalness: isHangingStone ? 0.05 : 0.48 });
        var tEndpoints = [pts[iStart], pts[iEnd]];
        for (var te = 0; te < tEndpoints.length; te++) {
          var tNode = tEndpoints[te];
          var tYaw = Math.atan2(tNode.tan.x, tNode.tan.z);
          var pTopL = new THREE.Vector3(tNode.pos.x - tNode.right.x * cableLat, tNode.pos.y + towerTopH, tNode.pos.z - tNode.right.z * cableLat);
          var pTopR = new THREE.Vector3(tNode.pos.x + tNode.right.x * cableLat, tNode.pos.y + towerTopH, tNode.pos.z + tNode.right.z * cableLat);

          for (var ts = -1; ts <= 1; ts += 2) {
            var txP = tNode.pos.x + tNode.right.x * ts * cableLat;
            var tzP = tNode.pos.z + tNode.right.z * ts * cableLat;
            if (isHangingSteel) {
              // Pilares esbeltos metálicos con base ancha y portal superior con crucetas X!
              var colW = 0.56;
              var pylonS = new THREE.Mesh(new THREE.BoxGeometry(colW, towerTopH + 9.0, 0.78), towerStoneMat);
              pylonS.position.set(txP, tNode.pos.y + (towerTopH - 9.0) * 0.5, tzP);
              pylonS.rotation.y = tYaw;
              var saddle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.95, 8), towerCapMat);
              saddle.position.set(txP, tNode.pos.y + towerTopH + 0.25, tzP);
              group.add(pylonS, saddle);
            } else {
              // Pilares históricos gruesos de piedra con capitel escalonado (Copina I!)
              var pylon = new THREE.Mesh(new THREE.BoxGeometry(0.84, towerTopH + 9.0, 1.04), towerStoneMat);
              pylon.position.set(txP, tNode.pos.y + (towerTopH - 9.0) * 0.5, tzP);
              pylon.rotation.y = tYaw;
              var cap = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.34, 1.24), towerCapMat);
              cap.position.set(txP, tNode.pos.y + towerTopH + 0.12, tzP);
              cap.rotation.y = tYaw;
              group.add(pylon, cap);
            }
            if (colWorld) colWorld.addCircle(txP, tzP, isHangingSteel ? 0.48 : 0.62, "stonewall");
          }
          // En colgantes metálicos (`hanging_steel`): doble viga superior + cruceta X sobre la pista (altura libre > 5.8m!)
          if (isHangingSteel) {
            var pMidL = new THREE.Vector3(tNode.pos.x - tNode.right.x * cableLat, tNode.pos.y + towerTopH - 2.35, tNode.pos.z - tNode.right.z * cableLat);
            var pMidR = new THREE.Vector3(tNode.pos.x + tNode.right.x * cableLat, tNode.pos.y + towerTopH - 2.35, tNode.pos.z + tNode.right.z * cableLat);
            addBridgeBeam(pTopL, pTopR, 0.24, towerStoneMat, 6);
            addBridgeBeam(pMidL, pMidR, 0.20, towerStoneMat, 6);
            addBridgeBeam(pTopL, pMidR, 0.12, towerStoneMat, 5);
            addBridgeBeam(pTopR, pMidL, 0.12, towerStoneMat, 5);
          }
        }
        // Cables parabólicos principales + cables tensores hacia los estribos exteriores!
        var cRad = isHangingSteel ? 0.095 : 0.072;
        for (var cs = -1; cs <= 1; cs += 2) {
          var cPts = [];
          var cSteps = 18;
          for (var ck = 0; ck <= cSteps; ck++) {
            var fc = ck / cSteps;
            var pIdxC = Math.round(iStart + fc * (iEnd - iStart));
            var cnd = pts[Math.max(iStart, Math.min(iEnd, pIdxC))];
            var cY = cnd.pos.y + towerTopH - 4.0 * cableSag * fc * (1.0 - fc);
            cPts.push(new THREE.Vector3(cnd.pos.x + cnd.right.x * cs * cableLat, cY, cnd.pos.z + cnd.right.z * cs * cableLat));
          }
          var cableMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cPts), 22, cRad, 6, false), cableMat);
          group.add(cableMesh);
          // v5.41 — Backstays proyectados siguiendo la tangente recta del puente + bloque de anclaje:
          // nunca cruzan en diagonal por encima de la pista aunque el tramo doble al entrar o salir!
          var nA = pts[iStart], nB = pts[iEnd];
          var endsBS = [
            { nd: nA, dir: -1 },
            { nd: nB, dir:  1 }
          ];
          for (var eb = 0; eb < endsBS.length; eb++) {
            var ndE = endsBS[eb].nd;
            var dirE = endsBS[eb].dir;
            var topX = ndE.pos.x + ndE.right.x * cs * cableLat;
            var topZ = ndE.pos.z + ndE.right.z * cs * cableLat;
            var topY = ndE.pos.y + towerTopH;
            var chosenDist = 9.5, chosenLat = cableLat + 1.4;
            if (isClearOfRoadFn) {
              var foundSafe = false;
              var latTries = [cableLat + 1.4, cableLat + 2.8, cableLat + 4.4, cableLat + 6.2];
              for (var lt = 0; lt < latTries.length && !foundSafe; lt++) {
                var qxA = ndE.pos.x + ndE.tan.x * dirE * chosenDist + ndE.right.x * cs * latTries[lt];
                var qzA = ndE.pos.z + ndE.tan.z * dirE * chosenDist + ndE.right.z * cs * latTries[lt];
                var qxM = (topX + qxA) * 0.5, qzM = (topZ + qzA) * 0.5;
                if (isClearOfRoadFn(qxA, qzA, bridgeHW + 1.0) && isClearOfRoadFn(qxM, qzM, bridgeHW + 0.6)) {
                  chosenLat = latTries[lt];
                  foundSafe = true;
                }
              }
              if (!foundSafe) { chosenDist = 5.2; chosenLat = cableLat + 3.6; }
            }
            var ancX = ndE.pos.x + ndE.tan.x * dirE * chosenDist + ndE.right.x * cs * chosenLat;
            var ancZ = ndE.pos.z + ndE.tan.z * dirE * chosenDist + ndE.right.z * cs * chosenLat;
            var ancY = (getTerrY ? getTerrY(ancX, ancZ) : ndE.pos.y) + 0.15;
            addBridgeBeam(
              new THREE.Vector3(topX, topY, topZ),
              new THREE.Vector3(ancX, ancY, ancZ),
              cRad * 0.85, cableMat, 5
            );
            var ancBlk = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 1.25), towerStoneMat);
            ancBlk.position.set(ancX, ancY - 0.15, ancZ);
            ancBlk.rotation.y = Math.atan2(ndE.tan.x, ndE.tan.z);
            group.add(ancBlk);
            if (colWorld) colWorld.addCircle(ancX, ancZ, 0.56, "stonewall");
          }
        }
        if (hangerMats.length > 0) {
          var hInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.030, 0.030, 1.0, 5), cableMat, hangerMats.length);
          for (var hm = 0; hm < hangerMats.length; hm++) hInst.setMatrixAt(hm, hangerMats[hm]);
          hInst.frustumCulled = false;
          freezeStaticMesh(hInst);
          group.add(hInst);
        }
      }

      // 3. PUENTE ATIRANTADO MODERNO (`cable_stayed`: pilón central alto + abanico de cables diagonales!)
      if (isCableStayed && iEnd > iStart + 4) {
        var iMidCS = Math.round((iStart + iEnd) * 0.5);
        var mNode = pts[iMidCS];
        var mYaw = Math.atan2(mNode.tan.x, mNode.tan.z);
        var pyH = towerTopH;
        // Pilón A-frame invertido moderno que se junta arriba sobre la pista!
        var topPeak = new THREE.Vector3(mNode.pos.x, mNode.pos.y + pyH + 0.8, mNode.pos.z);
        var bLegL = new THREE.Vector3(mNode.pos.x - mNode.right.x * (cableLat + 0.45), mNode.pos.y - 9.0, mNode.pos.z - mNode.right.z * (cableLat + 0.45));
        var bLegR = new THREE.Vector3(mNode.pos.x + mNode.right.x * (cableLat + 0.45), mNode.pos.y - 9.0, mNode.pos.z + mNode.right.z * (cableLat + 0.45));
        var shLegL = new THREE.Vector3(mNode.pos.x - mNode.right.x * (cableLat + 0.15), mNode.pos.y + pyH * 0.58, mNode.pos.z - mNode.right.z * (cableLat + 0.15));
        var shLegR = new THREE.Vector3(mNode.pos.x + mNode.right.x * (cableLat + 0.15), mNode.pos.y + pyH * 0.58, mNode.pos.z + mNode.right.z * (cableLat + 0.15));
        addBridgeBeam(bLegL, shLegL, 0.44, structMat, 8);
        addBridgeBeam(bLegR, shLegR, 0.44, structMat, 8);
        addBridgeBeam(shLegL, topPeak, 0.38, structMat, 8);
        addBridgeBeam(shLegR, topPeak, 0.38, structMat, 8);
        addBridgeBeam(shLegL, shLegR, 0.24, structMat, 6);
        var spire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.2, 8), structMat);
        spire.position.set(topPeak.x, topPeak.y + 1.0, topPeak.z);
        group.add(spire);

        // Abanico de cables diagonales rectos desde la zona alta del pilón hasta ambos costados del tablero!
        var stayStep = Math.max(2, Math.floor(spanCount / 10));
        for (var si = iStart + 1; si < iEnd; si += stayStep) {
          if (Math.abs(si - iMidCS) < 2) continue;
          var sNd = pts[si];
          var distNorm = Math.min(1.0, Math.abs(si - iMidCS) / Math.max(1, spanCount * 0.5));
          var anchorY = mNode.pos.y + pyH * (0.72 + distNorm * 0.28);
          var anchorPt = new THREE.Vector3(mNode.pos.x, anchorY, mNode.pos.z);
          for (var ss = -1; ss <= 1; ss += 2) {
            var deckPt = new THREE.Vector3(sNd.pos.x + sNd.right.x * ss * (bridgeHW + 0.36), sNd.pos.y + parTopH, sNd.pos.z + sNd.right.z * ss * (bridgeHW + 0.36));
            addBridgeBeam(anchorPt, deckPt, 0.042, lightCableMat, 5);
          }
        }
      }

      // 4. PUENTE DE ARCO METÁLICO BOWSTRING (`steel_arch`: gran arco parabólico sobre la ruta + tirantes verticales!)
      if (isSteelArch && iEnd > iStart + 3) {
        var archH = 7.4;
        for (var asA = -1; asA <= 1; asA += 2) {
          var aPts = [];
          var aSteps = 18;
          for (var ak = 0; ak <= aSteps; ak++) {
            var fa = ak / aSteps;
            var pIdxA = Math.round(iStart + fa * (iEnd - iStart));
            var andA = pts[Math.max(iStart, Math.min(iEnd, pIdxA))];
            var aY = andA.pos.y + 0.35 + Math.sin(fa * Math.PI) * archH;
            aPts.push(new THREE.Vector3(andA.pos.x + andA.right.x * asA * cableLat, aY, andA.pos.z + andA.right.z * asA * cableLat));
          }
          var archTube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(aPts), 22, 0.30, 8, false), structMat);
          group.add(archTube);
        }
        // Tirantes verticales desde el arco hasta el tablero + arriostramientos superiores entre ambos arcos!
        for (var ai = iStart + 2; ai <= iEnd - 2; ai += 2) {
          var faI = (ai - iStart) / spanCount;
          var archYNow = Math.sin(faI * Math.PI) * archH;
          var ndA = pts[ai];
          for (var sideA = -1; sideA <= 1; sideA += 2) {
            var pDeck = new THREE.Vector3(ndA.pos.x + ndA.right.x * sideA * cableLat, ndA.pos.y + parTopH, ndA.pos.z + ndA.right.z * sideA * cableLat);
            var pArch = new THREE.Vector3(ndA.pos.x + ndA.right.x * sideA * cableLat, ndA.pos.y + 0.35 + archYNow, ndA.pos.z + ndA.right.z * sideA * cableLat);
            addBridgeBeam(pDeck, pArch, 0.055, lightCableMat, 5);
          }
          if (archYNow > 5.3 && (ai - iStart) % 4 === 0) {
            var pTopAL = new THREE.Vector3(ndA.pos.x - ndA.right.x * cableLat, ndA.pos.y + 0.35 + archYNow, ndA.pos.z - ndA.right.z * cableLat);
            var pTopAR = new THREE.Vector3(ndA.pos.x + ndA.right.x * cableLat, ndA.pos.y + 0.35 + archYNow, ndA.pos.z + ndA.right.z * cableLat);
            addBridgeBeam(pTopAL, pTopAR, 0.16, structMat, 6);
          }
        }
      }

      // 5. PUENTE RETICULADO DE MADERA (`timber_truss`: portales de vigas de madera + diagonales Pratt + travesaños!)
      if (isTimberTruss && iEnd > iStart + 2) {
        var trussH = 4.9;
        var woodBeamMat = new THREE.MeshStandardMaterial({ color: accentHex || 0x5c3e26, roughness: 0.94 });
        var stepT = 2;
        for (var tiB = iStart; tiB < iEnd; tiB += stepT) {
          var n0 = pts[tiB], n1 = pts[Math.min(iEnd, tiB + stepT)];
          for (var sideT = -1; sideT <= 1; sideT += 2) {
            var b0 = new THREE.Vector3(n0.pos.x + n0.right.x * sideT * cableLat, n0.pos.y + 0.4, n0.pos.z + n0.right.z * sideT * cableLat);
            var t0 = new THREE.Vector3(n0.pos.x + n0.right.x * sideT * cableLat, n0.pos.y + trussH, n0.pos.z + n0.right.z * sideT * cableLat);
            var b1 = new THREE.Vector3(n1.pos.x + n1.right.x * sideT * cableLat, n1.pos.y + 0.4, n1.pos.z + n1.right.z * sideT * cableLat);
            var t1 = new THREE.Vector3(n1.pos.x + n1.right.x * sideT * cableLat, n1.pos.y + trussH, n1.pos.z + n1.right.z * sideT * cableLat);
            addBridgeBeam(b0, t0, 0.18, woodBeamMat, 6);
            addBridgeBeam(t0, t1, 0.19, woodBeamMat, 6);
            if (((tiB - iStart) / stepT) % 2 === 0) addBridgeBeam(b0, t1, 0.12, woodBeamMat, 5);
            else addBridgeBeam(t0, b1, 0.12, woodBeamMat, 5);
          }
          // Travesaño superior de madera uniendo ambos lados cada 4 nodos (altura libre 4.9m!)
          if ((tiB - iStart) % 4 === 0 || tiB + stepT >= iEnd) {
            var uTL = new THREE.Vector3(n0.pos.x - n0.right.x * cableLat, n0.pos.y + trussH, n0.pos.z - n0.right.z * cableLat);
            var uTR = new THREE.Vector3(n0.pos.x + n0.right.x * cableLat, n0.pos.y + trussH, n0.pos.z + n0.right.z * cableLat);
            addBridgeBeam(uTL, uTR, 0.17, woodBeamMat, 6);
          }
        }
        // Postes finales de cierre
        var nEndT = pts[iEnd];
        for (var seT = -1; seT <= 1; seT += 2) {
          addBridgeBeam(
            new THREE.Vector3(nEndT.pos.x + nEndT.right.x * seT * cableLat, nEndT.pos.y + 0.4, nEndT.pos.z + nEndT.right.z * seT * cableLat),
            new THREE.Vector3(nEndT.pos.x + nEndT.right.x * seT * cableLat, nEndT.pos.y + trussH, nEndT.pos.z + nEndT.right.z * seT * cableLat),
            0.20, woodBeamMat, 6
          );
        }
      }

      // 5B. PUENTE CUBIERTO DE MADERA (`covered_timber`, Foto 7: paredes de madera, techo a dos aguas nevado y portales!)
      if (isCoveredWood && iEnd > iStart + 2) {
        var cwWallH = 4.35;
        var cwPeakH = 6.45;
        var cwLat   = bridgeHW + 0.56;
        var cwOver  = cwLat + 0.65;
        var cwWallMat = new THREE.MeshStandardMaterial({ color: accentHex || 0x4f3824, roughness: 0.94, side: THREE.DoubleSide });
        var cwRoofCol = (country.id === "sweden" || wId === "snowfall") ? 0xe6f0fa : 0x362a20;
        var cwRoofMat = new THREE.MeshStandardMaterial({ color: cwRoofCol, roughness: 0.88, side: THREE.DoubleSide });
        var cwWPos = [], cwWIdx = [], cwwc = 0;
        var cwRPos = [], cwRIdx = [], cwrc = 0;

        for (var ciB = iStart; ciB < iEnd; ciB++) {
          var ca = pts[ciB], cb = pts[ciB + 1];
          for (var cSide = -1; cSide <= 1; cSide += 2) {
            // Pared inferior maciza (0.5m..2.3m) + franja superior bajo alero (3.3m..4.35m) dejando ventanales abiertos!
            var bands = [[0.4, 2.25], [3.35, cwWallH]];
            for (var bdI = 0; bdI < bands.length; bdI++) {
              var y0 = bands[bdI][0], y1 = bands[bdI][1];
              var ax = ca.pos.x + ca.right.x * cSide * cwLat, az = ca.pos.z + ca.right.z * cSide * cwLat;
              var bx = cb.pos.x + cb.right.x * cSide * cwLat, bz = cb.pos.z + cb.right.z * cSide * cwLat;
              cwWPos.push(ax, ca.pos.y + y0, az, ax, ca.pos.y + y1, az, bx, cb.pos.y + y0, bz, bx, cb.pos.y + y1, bz);
              cwWIdx.push(cwwc, cwwc + 1, cwwc + 2, cwwc + 1, cwwc + 3, cwwc + 2); cwwc += 4;
            }
            // Techo a dos aguas inclinado (alero exterior -> cumbrera central en cwPeakH!)
            var exA = ca.pos.x + ca.right.x * cSide * cwOver, ezA = ca.pos.z + ca.right.z * cSide * cwOver;
            var exB = cb.pos.x + cb.right.x * cSide * cwOver, ezB = cb.pos.z + cb.right.z * cSide * cwOver;
            cwRPos.push(exA, ca.pos.y + cwWallH - 0.15, ezA, ca.pos.x, ca.pos.y + cwPeakH, ca.pos.z, exB, cb.pos.y + cwWallH - 0.15, ezB, cb.pos.x, cb.pos.y + cwPeakH, cb.pos.z);
            cwRIdx.push(cwrc, cwrc + 1, cwrc + 2, cwrc + 1, cwrc + 3, cwrc + 2); cwrc += 4;
          }
          // Columnas interiores de madera y cerchas de techo cada 2 nodos
          if ((ciB - iStart) % 2 === 0 || ciB === iEnd - 1) {
            for (var csP = -1; csP <= 1; csP += 2) {
              addBridgeBeam(
                new THREE.Vector3(ca.pos.x + ca.right.x * csP * cwLat, ca.pos.y + 0.3, ca.pos.z + ca.right.z * csP * cwLat),
                new THREE.Vector3(ca.pos.x + ca.right.x * csP * cwLat, ca.pos.y + cwWallH, ca.pos.z + ca.right.z * csP * cwLat),
                0.18, cwWallMat, 6
              );
            }
            addBridgeBeam(
              new THREE.Vector3(ca.pos.x - ca.right.x * cwLat, ca.pos.y + cwWallH, ca.pos.z - ca.right.z * cwLat),
              new THREE.Vector3(ca.pos.x + ca.right.x * cwLat, ca.pos.y + cwWallH, ca.pos.z + ca.right.z * cwLat),
              0.16, cwWallMat, 6
            );
          }
        }
        var cwWGeo = new THREE.BufferGeometry();
        cwWGeo.setAttribute("position", new THREE.Float32BufferAttribute(cwWPos, 3));
        cwWGeo.setIndex(cwWIdx); cwWGeo.computeVertexNormals();
        group.add(new THREE.Mesh(cwWGeo, cwWallMat));

        var cwRGeo = new THREE.BufferGeometry();
        cwRGeo.setAttribute("position", new THREE.Float32BufferAttribute(cwRPos, 3));
        cwRGeo.setIndex(cwRIdx); cwRGeo.computeVertexNormals();
        group.add(new THREE.Mesh(cwRGeo, cwRoofMat));

        // Frontones triangulares de madera en entrada y salida!
        var gableShape = new THREE.Shape();
        gableShape.moveTo(-cwOver, cwWallH - 0.15);
        gableShape.lineTo( cwOver, cwWallH - 0.15);
        gableShape.lineTo( 0.0,    cwPeakH);
        gableShape.closePath();
        var gableGeo = new THREE.ShapeGeometry(gableShape);
        var cwEnds = [pts[iStart], pts[iEnd]];
        for (var cwe = 0; cwe < cwEnds.length; cwe++) {
          var cnG = cwEnds[cwe];
          var gM = new THREE.Mesh(gableGeo, cwWallMat);
          gM.position.copy(cnG.pos);
          gM.rotation.y = Math.atan2(cnG.tan.x, cnG.tan.z);
          group.add(gM);
        }
      }

      // 6. PUENTE DE ARCOS DE PIEDRA HISTÓRICO (`stone_arch`: arcos de mampostería estrictamente BAJO el tablero!)
      if (isStoneArch && iEnd > iStart + 4) {
        var archMatSt = new THREE.MeshStandardMaterial({ map: getStoneWallTexture(), color: 0xd4ccbe, roughness: 0.94 });
        var nArches = 2;
        var brLenM = (pts[iEnd] && pts[iStart] && typeof pts[iEnd].dist === "number" && typeof pts[iStart].dist === "number")
          ? Math.max(12.0, pts[iEnd].dist - pts[iStart].dist)
          : ((iEnd - iStart) * 4.2);
        var spanHalf = brLenM / (nArches * 2.15);
        var archR = Math.max(3.8, Math.min(9.5, spanHalf * 0.78));
        var archTube = 0.52;
        var archScaleY = 0.50;
        var archTopOff = (archR + archTube) * archScaleY;
        var archGeoSt = new THREE.TorusGeometry(archR, archTube, 6, 12, Math.PI);
        for (var arI = 0; arI < nArches; arI++) {
          var aIdx0 = Math.max(iStart, Math.floor(iStart + (arI / nArches) * (iEnd - iStart)));
          var aIdx1 = Math.min(iEnd, Math.ceil(iStart + ((arI + 1) / nArches) * (iEnd - iStart)));
          var aMidIdx = Math.round((aIdx0 + aIdx1) * 0.5);
          var aNd = pts[aMidIdx];
          var aStartNd = pts[aIdx0], aEndNd = pts[aIdx1];
          var aYawS = Math.atan2(aEndNd.pos.x - aStartNd.pos.x, aEndNd.pos.z - aStartNd.pos.z);
          var minDeckY = aNd.pos.y;
          for (var ak = aIdx0; ak <= aIdx1; ak++) {
            if (pts[ak] && pts[ak].pos.y < minDeckY) minDeckY = pts[ak].pos.y;
          }
          // Clave del arco (borde superior del tubo) anclada a -0.58m bajo el tablero más bajo del vano (0 intrusión!)
          var archCenterY = minDeckY - 0.58 - archTopOff;
          var archLat = bridgeHW + 0.58;
          for (var asS = -1; asS <= 1; asS += 2) {
            var rMesh = new THREE.Mesh(archGeoSt, archMatSt);
            rMesh.scale.set(1.0, archScaleY, 1.0);
            rMesh.rotation.y = aYawS + Math.PI * 0.5;
            rMesh.position.set(
              aNd.pos.x + aNd.right.x * asS * archLat,
              archCenterY,
              aNd.pos.z + aNd.right.z * asS * archLat
            );
            group.add(rMesh);
          }
        }
      }

      // CAUCE DE RÍO NATURAL ANCLADO AL FONDO REAL DE LA QUEBRADA (0 agua flotando!)
      if (bridgeRivers && bridgeRivers[bi]) {
        var rv = bridgeRivers[bi];
        var SEGS_L = 48;
        var SEGS_W = 12;
        var rPos = [], rDep = [], rIdx = [];

        // Precalcular perfil longitudinal suave del espejo de agua siguiendo el lecho y las riberas reales
        var sliceY = new Float32Array(SEGS_L + 1);
        for (var ls0 = 0; ls0 <= SEGS_L; ls0++) {
          var s0 = -rv.halfLen + (ls0 / SEGS_L) * (rv.halfLen * 2.0);
          var md0 = evalRiverMeander(rv, s0);
          var bx0 = rv.cx + rv.flowX * s0 + rv.crossX * md0;
          var bz0 = rv.cz + rv.flowZ * s0 + rv.crossZ * md0;
          var bHW0 = evalRiverHalfWidth(rv, s0) + 2.5;
          var cY0  = getTerrY ? getTerrY(bx0, bz0) : (rv.waterY - 2.0);
          var bLY0 = getTerrY ? getTerrY(bx0 - rv.crossX * bHW0, bz0 - rv.crossZ * bHW0) : (rv.waterY + 1.0);
          var bRY0 = getTerrY ? getTerrY(bx0 + rv.crossX * bHW0, bz0 + rv.crossZ * bHW0) : (rv.waterY + 1.0);
          var bankMin0 = Math.min(bLY0, bRY0);
          // Jamás superar la altura de las riberas ni flotar sobre el fondo de la quebrada!
          sliceY[ls0] = Math.min(rv.waterY, bankMin0 - 0.15, cY0 + 1.85);
        }
        // Suavizar 2 pasadas [1, 2, 1]/4 para una lámina fluida siguiendo la pendiente natural del río
        for (var sp = 0; sp < 2; sp++) {
          var tmpY = new Float32Array(SEGS_L + 1);
          for (var ls1 = 0; ls1 <= SEGS_L; ls1++) {
            var pA = sliceY[Math.max(0, ls1 - 1)];
            var pB = sliceY[ls1];
            var pC = sliceY[Math.min(SEGS_L, ls1 + 1)];
            tmpY[ls1] = (pA + pB * 2.0 + pC) * 0.25;
          }
          sliceY = tmpY;
        }

        for (var ls = 0; ls <= SEGS_L; ls++) {
          var fL = ls / SEGS_L;
          var s = -rv.halfLen + fL * (rv.halfLen * 2.0);
          var meand = evalRiverMeander(rv, s);
          var hwR = evalRiverHalfWidth(rv, s) + 5.5;
          var locWaterY = sliceY[ls];

          var baseX = rv.cx + rv.flowX * s + rv.crossX * meand;
          var baseZ = rv.cz + rv.flowZ * s + rv.crossZ * meand;

          for (var ws = 0; ws <= SEGS_W; ws++) {
            var fW = (ws / SEGS_W) * 2.0 - 1.0; // -1..+1
            var wx = baseX + rv.crossX * (fW * hwR);
            var wz = baseZ + rv.crossZ * (fW * hwR);
            var terrY = getTerrY ? getTerrY(wx, wz) : (locWaterY - 1.5);
            var inTile = (!hasTileFn || hasTileFn(wx, wz));

            var shoreNoise = fbm2D(wx * 0.09, wz * 0.09, rv.seed + 5.3, 2) * 0.22;
            var sNorm = Math.abs(s) / rv.halfLen;
            var wNorm = Math.abs(fW);
            var sideEnv = 1.0 - smoothstep(0.54 + shoreNoise, 0.90, wNorm);
            var endEnv  = 1.0 - smoothstep(0.64 + shoreNoise * 0.5, 0.94, sNorm);
            var orgEnv  = sideEnv * endEnv;

            var rawDepth = locWaterY - terrY;
            var wy = locWaterY;
            var depth;

            if (!inTile || rawDepth > 3.6 || wNorm >= 0.94 || sNorm >= 0.94) {
              // Pegar el borde al terreno real y descartar en shader (CERO bordes flotando en el aire!)
              wy = terrY - 0.15;
              depth = -0.6;
            } else if (rawDepth > 0.0) {
              // Hundir progresivamente el vértice en la orilla real al acercarse a los márgenes
              wy = (terrY - 0.10) * (1.0 - orgEnv) + locWaterY * orgEnv;
              depth = rawDepth * orgEnv - (1.0 - orgEnv) * 0.35;
            } else {
              wy = terrY - 0.12;
              depth = rawDepth - 0.25;
            }

            rPos.push(wx, wy, wz);
            rDep.push(depth);
          }

          // Rocas y arbustos de ribera (respetan el slider de Vegetación 0..100%; en 0% se conservan río y puente limpios!)
          var vegRatioBr = (window.CMR.VisualFX && window.CMR.VisualFX.getVegetationDensity) ? (window.CMR.VisualFX.getVegetationDensity() / 100) : 1.0;
          if (vegRatioBr > 0.001 && ls % 2 === 0 && Math.abs(s) > 10.0 && (!rand || rand() <= vegRatioBr)) {
            var isFarEnd = Math.abs(s) > rv.halfLen - 52.0;
            var bankHW = evalRiverHalfWidth(rv, s);
            for (var bSide = -1; bSide <= 1; bSide += 2) {
              var latB = bankHW + 1.8 + (rand ? rand() : 0.5) * 4.5;
              var rx = baseX + rv.crossX * bSide * latB;
              var rz = baseZ + rv.crossZ * bSide * latB;
              if (hasTileFn && !hasTileFn(rx, rz)) continue;
              if (isTooCloseFn && isTooCloseFn(rx, rz, 2.0)) continue;
              var ry = getTerrY ? Math.min(getTerrY(rx, rz), getTerrY(rx + 1.2, rz), getTerrY(rx - 1.2, rz), getTerrY(rx, rz + 1.2), getTerrY(rx, rz - 1.2)) : rv.waterY;

              var rSc = (isFarEnd ? 1.25 : 0.78) + (rand ? rand() : 0.4) * 0.85;
              dummy.position.set(rx, ry - 0.35, rz);
              dummy.rotation.set(0, (rand ? rand() : 0.3) * 6.28, 0);
              dummy.scale.set(rSc * 1.25, rSc * 0.72, rSc);
              dummy.updateMatrix();
              bankRockMats.push(dummy.matrix.clone());
              if (colWorld && colWorld.addCircle) colWorld.addCircle(rx, rz, rSc * 1.12, "rock");

              // Matorrales de ribera anclados al mínimo del terreno y validando tile (0 arbustos flotando!)
              var bCnt = isFarEnd ? 2 : 1;
              for (var bc = 0; bc < bCnt; bc++) {
                var bx = rx + ((rand ? rand() : 0.5) - 0.5) * (isFarEnd ? 9.0 : 4.2);
                var bz = rz + ((rand ? rand() : 0.5) - 0.5) * (isFarEnd ? 9.0 : 4.2);
                if (hasTileFn && !hasTileFn(bx, bz)) continue;
                if (isTooCloseFn && isTooCloseFn(bx, bz, 1.8)) continue;
                var by = getTerrY ? Math.min(getTerrY(bx, bz), getTerrY(bx + 1.1, bz), getTerrY(bx - 1.1, bz), getTerrY(bx, bz + 1.1), getTerrY(bx, bz - 1.1)) : ry;
                var bSc = (isFarEnd ? 1.20 : 0.80) + (rand ? rand() : 0.4) * 0.65;
                dummy.position.set(bx, by - 0.35, bz);
                dummy.rotation.set(0, (rand ? rand() : 0.5) * 6.28, 0);
                dummy.scale.set(bSc, bSc * 1.1, bSc);
                dummy.updateMatrix();
                bankBushMats.push(dummy.matrix.clone());
              }
            }
          }
        }

        var rStride = SEGS_W + 1;
        for (var r = 0; r < SEGS_L; r++) {
          for (var j = 0; j < SEGS_W; j++) {
            var vA = r * rStride + j, vB = vA + 1;
            var vD = (r + 1) * rStride + j, vE = vD + 1;
            if (rDep[vA] <= 0.0 && rDep[vB] <= 0.0 && rDep[vD] <= 0.0 && rDep[vE] <= 0.0) continue;
            rIdx.push(vA, vB, vD, vB, vE, vD);
          }
        }

        if (rIdx.length > 0) {
          var riverGeo = new THREE.BufferGeometry();
          riverGeo.setAttribute("position", new THREE.Float32BufferAttribute(rPos, 3));
          riverGeo.setAttribute("aDepth", new THREE.Float32BufferAttribute(rDep, 1));
          riverGeo.setIndex(rIdx);
          var riverMesh = new THREE.Mesh(riverGeo, riverWaterMat);
          riverMesh.name = "SinuousBridgeRiver_" + bi;
          riverMesh.renderOrder = 1;
          group.add(riverMesh);
        }
      }

      // JUNTAS DE DILATACIÓN METÁLICAS + BANDAS DE ADVERTENCIA EN AMBOS EXTREMOS DEL PUENTE!
      var ends = [pts[iStart], pts[iEnd]];
      for (var ej = 0; ej < ends.length; ej++) {
        var en = ends[ej];
        var jg = new THREE.Group();
        jg.position.set(en.pos.x, en.pos.y + 0.11, en.pos.z);
        jg.rotation.y = Math.atan2(en.tan.x, en.tan.z);
        var plate = new THREE.Mesh(new THREE.BoxGeometry(bridgeHW * 2 + 0.2, 0.04, 0.72), jointMat);
        var stripF = new THREE.Mesh(new THREE.BoxGeometry(bridgeHW * 2, 0.045, 0.10), jointWarn); stripF.position.z =  0.26;
        var stripB = new THREE.Mesh(new THREE.BoxGeometry(bridgeHW * 2, 0.045, 0.10), jointWarn); stripB.position.z = -0.26;
        jg.add(plate, stripF, stripB);
        group.add(jg);
      }
    }

    if (postMatrices.length > 0) {
      var pInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 1.85, 0.28), railMat, postMatrices.length);
      for (var p = 0; p < postMatrices.length; p++) pInst.setMatrixAt(p, postMatrices[p]);
      pInst.castShadow = false;
      freezeStaticMesh(pInst);
      group.add(pInst);
    }
    if (pierMatrices.length > 0) {
      var prInst = new THREE.InstancedMesh(new THREE.BoxGeometry(bridgeHW * 1.85, 13.5, 1.35), pillarMat, pierMatrices.length);
      for (var k = 0; k < pierMatrices.length; k++) prInst.setMatrixAt(k, pierMatrices[k]);
      freezeStaticMesh(prInst);
      group.add(prInst);
    }
    var brMatRef = null, brOrigHex = country.id === "argentina" ? 0x8e8372 : 0x6c7278;
    if (bankRockMats.length > 0) {
      var brGeo = new THREE.DodecahedronGeometry(1.0, 0);
      brMatRef = new THREE.MeshStandardMaterial({ color: brOrigHex, roughness: 0.94, flatShading: true });
      var brInst = new THREE.InstancedMesh(brGeo, brMatRef, bankRockMats.length);
      for (var rk = 0; rk < bankRockMats.length; rk++) brInst.setMatrixAt(rk, bankRockMats[rk]);
      brInst.receiveShadow = true;
      freezeStaticMesh(brInst);
      group.add(brInst);
    }
    var bbMatRef = null, bbOrigHex = country.id === "sweden" ? 0xc2d4e4 : (country.id === "argentina" ? 0x6f7336 : 0x2f5a25);
    if (bankBushMats.length > 0) {
      var bbGeo = new THREE.DodecahedronGeometry(1.15, 0); bbGeo.scale(1.25, 0.85, 1.15); bbGeo.translate(0, 0.55, 0);
      bbMatRef = new THREE.MeshStandardMaterial({ color: bbOrigHex, roughness: 0.95, flatShading: true });
      var bbInst = new THREE.InstancedMesh(bbGeo, bbMatRef, bankBushMats.length);
      for (var bk = 0; bk < bankBushMats.length; bk++) bbInst.setMatrixAt(bk, bankBushMats[bk]);
      bbInst.receiveShadow = true;
      freezeStaticMesh(bbInst);
      group.add(bbInst);
    }
    return {
      deckMat: deckMat, parapetMat: parapetMat, parapetOrigHex: parapetOrigHex,
      bankRockMat: brMatRef, bankRockOrigHex: brOrigHex,
      bankBushMat: bbMatRef, bankBushOrigHex: bbOrigHex
    };
  }

  // ==========================================================
  // CONSTRUCTOR DE VADOS DE AGUA / ARROYOS CRUZANDO LA PISTA
  // ==========================================================
  // ==========================================================
  // CONSTRUCTOR DE VADOS Y ARROYOS ESTRICTAMENTE HORIZONTALES
  // - Toda la superficie de agua se mantiene a `fs.waterY` PLANO y
  //   CONSTANTE (NUNCA sube por la ladera ni inunda caminos secos!).
  // - Usa el shader con `aDepth = fs.waterY - terrainY` que descarta
  //   cualquier píxel donde el terreno sobresale por encima del agua!
  // ==========================================================
  function buildWaterFords3D(group, pts, fordStreams, evalFordMeander, evalFordHalfWidth, roadHW, getTerrY, isTooCloseFn, isDryFn, findNearestFn, country, rand, hasTileFn, getPhysY) {
    var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
    var waterMat = (window.CMR.HorizonWorld && window.CMR.HorizonWorld.createWaterMaterial)
      ? window.CMR.HorizonWorld.createWaterMaterial(country.id, wId)
      : new THREE.MeshStandardMaterial({
          color: 0x15657d, roughness: 0.14, metalness: 0.32, transparent: true, opacity: 0.84,
          polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide
        });

    var postMat = new THREE.MeshStandardMaterial({ color: 0x1652c8, roughness: 0.5 });
    var capMat  = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    var creekRockMats = [];
    var creekBushMats = [];
    var dummy = new THREE.Object3D();

    for (var fi = 0; fi < fordStreams.length; fi++) {
      var fs = fordStreams[fi];
      var SEGS_L = 40;
      var SEGS_W = 16;
      var pos = [], dep = [], idx = [];

      for (var ls = 0; ls <= SEGS_L; ls++) {
        var fL = ls / SEGS_L;
        var s = -fs.halfLen + fL * (fs.halfLen * 2.0);
        var meand = evalFordMeander(fs, s);
        // El cauce se estrecha orgánicamente al alejarse de la carretera hacia sus puntas!
        var sNorm = Math.abs(s) / fs.halfLen;
        var taperW = 1.0 - smoothstep(0.35, 1.0, sNorm) * 0.45;
        var hw = (evalFordHalfWidth(fs, s) + 2.4) * taperW;
        var baseX = fs.cx + fs.flowX * s + fs.crossX * meand;
        var baseZ = fs.cz + fs.flowZ * s + fs.crossZ * meand;

        for (var ws = 0; ws <= SEGS_W; ws++) {
          var fW = (ws / SEGS_W) * 2.0 - 1.0; // -1..+1
          var wx = baseX + fs.crossX * (fW * hw);
          var wz = baseZ + fs.crossZ * (fW * hw);

          // Ruido orgánico 2D para que la orilla del charco/arroyo sea SIEMPRE irregular (CERO bordes cuadrados!)
          var nWave = fbm2D(wx * 0.16, wz * 0.16, fs.seed + 7.1, 3) * 0.28;
          var wNorm = Math.abs(fW);

          // Envolvente elíptica suave que SIEMPRE cae a negativo ANTES del borde de la malla (sNorm=1 o wNorm=1)
          var ellipDist = Math.hypot(sNorm * 0.96, wNorm * 1.04) + nWave;
          var sideFade  = 1.0 - smoothstep(0.46 + nWave, 0.88, wNorm);
          var endFade   = 1.0 - smoothstep(0.55 + nWave * 0.5, 0.92, sNorm);
          var orgMask   = Math.min(sideFade * endFade, 1.0 - smoothstep(0.62, 0.95, ellipDist));

          var nr = findNearestFn ? findNearestFn(wx, wz) : null;
          var locRoadHW = (nr && nr.node && nr.node.halfWidth) ? nr.node.halfWidth : roadHW;
          var inFordU = nr ? (nr.u >= fs.uStart && nr.u <= fs.uEnd) : (wNorm <= 0.78);
          var onOwnRoad = (Math.abs(s) <= locRoadHW + 1.8 && inFordU);
          var inTile = (!hasTileFn || hasTileFn(wx, wz));

          // Altura EXACTA de la superficie real bajo este vértice (calzada con peralte/pendiente o ladera real!)
          var surfY;
          if (nr && nr.dist <= locRoadHW + 2.6 && getPhysY) {
            surfY = getPhysY(wx, wz, nr);
          } else {
            surfY = getTerrY ? getTerrY(wx, wz) : fs.cy;
          }

          var wy, depth;
          if (!inTile || wNorm >= 0.94 || sNorm >= 0.94) {
            wy = surfY - 0.12;
            depth = -0.5;
          } else if (onOwnRoad) {
            // Lámina somera PEGADA al milímetro a la calzada (sigue pendiente, bombeo y peralte -> 0 flotación!)
            var roadEdgeEnv = 1.0 - smoothstep(0.42 + nWave, 0.86, wNorm);
            wy = surfY + 0.042 * roadEdgeEnv - 0.08 * (1.0 - roadEdgeEnv);
            depth = roadEdgeEnv * 0.34 - (1.0 - roadEdgeEnv) * 0.22;
          } else {
            // Arroyo natural pegado a la ladera/cauce (siempre apoyado en surfY, NUNCA en el aire sobre el valle!)
            var effMask = orgMask;
            if (nr && !inFordU && nr.dist < locRoadHW + 5.5) {
              var roadClear = smoothstep(locRoadHW + 1.5, locRoadHW + 5.5, nr.dist + nWave * 2.5);
              effMask *= roadClear;
            }
            // En las orillas (effMask -> 0) el vértice se hunde -0.10m dentro del suelo; en el cauce sube +0.10m
            wy = surfY + 0.10 * effMask - 0.10 * (1.0 - effMask);
            depth = effMask * 0.58 - (1.0 - effMask) * 0.35;
          }

          pos.push(wx, wy, wz);
          dep.push(depth);
        }

        // Rocas y vegetación de ribera (respetan el slider de Vegetación 0..100%; en 0% se conserva el vado y los postes azules!)
        var vegRatioFd = (window.CMR.VisualFX && window.CMR.VisualFX.getVegetationDensity) ? (window.CMR.VisualFX.getVegetationDensity() / 100) : 1.0;
        if (vegRatioFd > 0.001 && ls % 2 === 0 && Math.abs(s) > roadHW + 3.0 && (!rand || rand() <= vegRatioFd)) {
          var cTerr = getTerrY ? getTerrY(baseX, baseZ) : fs.waterY;
          if (cTerr < fs.waterY + 1.2) { // Solo donde realmente corre el agua en el cauce!
            var bankHW = evalFordHalfWidth(fs, s);
            for (var bSide = -1; bSide <= 1; bSide += 2) {
              var latB = bankHW + 1.2 + (rand ? rand() : 0.5) * 3.4;
              var rx = baseX + fs.crossX * bSide * latB;
              var rz = baseZ + fs.crossZ * bSide * latB;
              if (hasTileFn && !hasTileFn(rx, rz)) continue;
              if (isTooCloseFn && isTooCloseFn(rx, rz, 1.0)) continue;
              var ry = getTerrY ? Math.min(getTerrY(rx, rz), getTerrY(rx + 1.0, rz), getTerrY(rx - 1.0, rz), getTerrY(rx, rz + 1.0), getTerrY(rx, rz - 1.0)) : fs.waterY;
              if (ry < fs.waterY - 0.25) continue;

              var rSc = 0.70 + (rand ? rand() : 0.4) * 0.82;
              dummy.position.set(rx, ry - 0.30, rz);
              dummy.rotation.set(0, (rand ? rand() : 0.3) * 6.28, 0);
              dummy.scale.set(rSc * 1.25, rSc * 0.65, rSc);
              dummy.updateMatrix();
              creekRockMats.push(dummy.matrix.clone());
              var cwFord = window.CMR.CollisionWorld;
              if (cwFord && cwFord.addCircle) cwFord.addCircle(rx, rz, rSc * 1.10, "rock");

              var bx = rx + ((rand ? rand() : 0.5) - 0.5) * 3.0;
              var bz = rz + ((rand ? rand() : 0.5) - 0.5) * 3.0;
              if (hasTileFn && !hasTileFn(bx, bz)) continue;
              if (isTooCloseFn && isTooCloseFn(bx, bz, 1.2)) continue;
              var by = getTerrY ? Math.min(getTerrY(bx, bz), getTerrY(bx + 1.0, bz), getTerrY(bx - 1.0, bz), getTerrY(bx, bz + 1.0), getTerrY(bx, bz - 1.0)) : ry;
              if (by < fs.waterY + 0.15) continue;
              var bSc = 0.78 + (rand ? rand() : 0.4) * 0.65;
              dummy.position.set(bx, by - 0.32, bz);
              dummy.rotation.set(0, (rand ? rand() : 0.5) * 6.28, 0);
              dummy.scale.set(bSc, bSc * 1.05, bSc);
              dummy.updateMatrix();
              creekBushMats.push(dummy.matrix.clone());
            }
          }
        }
      }

      var strideW = SEGS_W + 1;
      for (var r = 0; r < SEGS_L; r++) {
        for (var j = 0; j < SEGS_W; j++) {
          var a = r * strideW + j, b = a + 1;
          var d = (r + 1) * strideW + j, e = d + 1;
          if (dep[a] <= 0.0 && dep[b] <= 0.0 && dep[d] <= 0.0 && dep[e] <= 0.0) continue;
          idx.push(a, b, d, b, e, d);
        }
      }

      if (idx.length > 0) {
        var streamGeo = new THREE.BufferGeometry();
        streamGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        streamGeo.setAttribute("aDepth", new THREE.Float32BufferAttribute(dep, 1));
        streamGeo.setIndex(idx);
        var streamMesh = new THREE.Mesh(streamGeo, waterMat);
        streamMesh.name = "FlatHorizontalFordStream_" + fi;
        streamMesh.renderOrder = 1;
        group.add(streamMesh);
      }

      // Postes azules de aviso de vado en terreno seco a la entrada del cruce
      var fg = new THREE.Group();
      fg.position.set(fs.cx, fs.cy + 0.08, fs.cz);
      fg.rotation.y = Math.atan2(fs.crossX, fs.crossZ);
      for (var pSide = -1; pSide <= 1; pSide += 2) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.35, 6), postMat);
        post.position.set(pSide * (roadHW + 1.5), 0.65, -fs.halfWBase - 1.4);
        var cap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.18), capMat);
        cap.position.set(pSide * (roadHW + 1.5), 1.25, -fs.halfWBase - 1.4);
        fg.add(post, cap);
      }
      group.add(fg);
    }

    if (creekRockMats.length > 0) {
      var crGeo = new THREE.DodecahedronGeometry(1.0, 0);
      var crMat = new THREE.MeshStandardMaterial({ color: (country && country.id === "argentina") ? 0x8e8372 : 0x626a72, roughness: 0.93, flatShading: true });
      var crInst = new THREE.InstancedMesh(crGeo, crMat, creekRockMats.length);
      for (var k = 0; k < creekRockMats.length; k++) crInst.setMatrixAt(k, creekRockMats[k]);
      crInst.receiveShadow = true;
      freezeStaticMesh(crInst);
      group.add(crInst);
    }
    if (creekBushMats.length > 0) {
      var cbGeo = new THREE.DodecahedronGeometry(1.05, 0); cbGeo.scale(1.25, 0.82, 1.12); cbGeo.translate(0, 0.45, 0);
      var cbCol = (country && country.id === "sweden") ? 0xc2d4e4 : ((country && country.id === "argentina") ? 0x6f7336 : 0x356128);
      var cbInst = new THREE.InstancedMesh(cbGeo, new THREE.MeshStandardMaterial({ color: cbCol, roughness: 0.95, flatShading: true }), creekBushMats.length);
      for (var m = 0; m < creekBushMats.length; m++) cbInst.setMatrixAt(m, creekBushMats[m]);
      cbInst.receiveShadow = true;
      freezeStaticMesh(cbInst);
      group.add(cbInst);
    }

    return null; // Shader de HorizonWorld ya anima uTime en GPU!
  }

  // Texturas de carteles WRC de zona de frenado post-meta (200m, 100m, STOP)
  var stopSignTexCache = {};
  function getStopZoneSignTexture(label, bgHex, fgHex) {
    var key = label + "_" + bgHex;
    if (stopSignTexCache[key]) return stopSignTexCache[key];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = bgHex || "#d92027";
    ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 244, 116);
    ctx.fillStyle = fgHex || "#ffffff";
    ctx.font = "900 44px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 128, 66);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    stopSignTexCache[key] = tex;
    return tex;
  }

  // ZONA DE FRENADO POST-META ESTILO WRC / COLIN MCRAE (>= 180m tras Meta!)
  // Incluye:
  //  - Carteles de reducción de velocidad: `200m` (+18m), `100m` (+68m), `STOP` (+122m)
  //  - Pórtico de Control Horario ("STOP // CONTROL HORARIO") a +122m
  //  - 2 Carpas de Cronometraje con mesa, consola y tablero LED
  //  - Comisarios con chaleco reflectante y paletas STOP en suelo seco
  //  - Vallas laterales metálicas continuas flanqueando toda la zona de desaceleración!
  function buildStopControlZone(group, pts, finishIdx, roadHW, getGroundY, isDryFn, totalLength) {
    var segM = totalLength / Math.max(1, pts.length - 1);
    var poleMat = new THREE.MeshStandardMaterial({ color: 0x343b46, metalness: 0.55, roughness: 0.5 });

    // 1. Carteles de reducción de velocidad (`200m`, `100m`)
    var warnOffsets = [
      { m: 18,  txt: "200m SLOW", bg: "#f4c41c", fg: "#11141a" },
      { m: 68,  txt: "100m STOP", bg: "#f97316", fg: "#ffffff" }
    ];
    for (var w = 0; w < warnOffsets.length; w++) {
      var idxW = Math.min(pts.length - 4, finishIdx + Math.round(warnOffsets[w].m / segM));
      var ndW = pts[idxW];
      var yawW = Math.atan2(ndW.tan.x, ndW.tan.z);
      var sMatW = new THREE.MeshBasicMaterial({ map: getStopZoneSignTexture(warnOffsets[w].txt, warnOffsets[w].bg, warnOffsets[w].fg) });
      for (var side = -1; side <= 1; side += 2) {
        var sx = ndW.pos.x + ndW.right.x * side * (roadHW + 2.1);
        var sz = ndW.pos.z + ndW.right.z * side * (roadHW + 2.1);
        if (isDryFn && !isDryFn(sx, sz, 0.40)) continue;
        var sy = getGroundY(sx, sz);
        var sg = new THREE.Group();
        sg.position.set(sx, sy, sz);
        sg.rotation.y = yawW + Math.PI;
        var p = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.35, 6), poleMat); p.position.y = 0.55;
        var b = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.84, 0.08), sMatW); b.position.y = 1.55;
        sg.add(p, b);
        group.add(sg);
      }
    }

    // 2. Vallas laterales continuas flanqueando toda la zona de frenado (+8m a +152m tras Meta)
    var barMats = [];
    var dummy = new THREE.Object3D();
    var idxBarEnd = Math.min(pts.length - 3, finishIdx + Math.round(152 / segM));
    for (var bi = finishIdx + 2; bi < idxBarEnd; bi += 2) {
      var bnd = pts[bi];
      var byaw = Math.atan2(bnd.tan.x, bnd.tan.z);
      for (var bSide = -1; bSide <= 1; bSide += 2) {
        var bx = bnd.pos.x + bnd.right.x * bSide * (roadHW + 2.85);
        var bz = bnd.pos.z + bnd.right.z * bSide * (roadHW + 2.85);
        if (isDryFn && !isDryFn(bx, bz, 0.35)) continue;
        var by = getGroundY(bx, bz);
        dummy.position.set(bx, by + 0.28, bz);
        dummy.rotation.set(0, byaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        barMats.push(dummy.matrix.clone());
      }
    }
    if (barMats.length > 0) {
      var fenceMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.45 });
      var fInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.10, 1.35, 3.8), fenceMat, barMats.length);
      for (var fm = 0; fm < barMats.length; fm++) fInst.setMatrixAt(fm, barMats[fm]);
      fInst.receiveShadow = true;
      freezeStaticMesh(fInst);
      group.add(fInst);
    }

    // 3. PUESTO DE CONTROL HORARIO "STOP" a +122m de la Meta (Arco + Carpas Cronometraje + Comisarios!)
    var stopIdx = Math.min(pts.length - 5, finishIdx + Math.round(122 / segM));
    if (stopIdx > finishIdx + 6) {
      var sNd = pts[stopIdx];
      var sYaw = Math.atan2(sNd.tan.x, sNd.tan.z);
      addGantry(group, sNd, roadHW, window.CMR.Textures.createBannerTexture("STOP // CONTROL HORARIO", "TIME CONTROL — STOP OBLIGATORIO"), false);

      var stopMat   = new THREE.MeshBasicMaterial({ map: getStopZoneSignTexture("STOP", "#dc2626", "#ffffff") });
      var vestMat   = new THREE.MeshStandardMaterial({ color: 0xe2ff1a, roughness: 0.65 });
      var pantMat   = new THREE.MeshStandardMaterial({ color: 0x1e2634, roughness: 0.9 });
      var skinMat   = new THREE.MeshStandardMaterial({ color: 0xf0c49a, roughness: 0.8 });
      var tentMat   = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.62 });
      var tentRed   = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.62 });
      var deskMat   = new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.72 });
      var screenMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      for (var ms = -1; ms <= 1; ms += 2) {
        var mx = sNd.pos.x + sNd.right.x * ms * (roadHW + 1.85);
        var mz = sNd.pos.z + sNd.right.z * ms * (roadHW + 1.85);
        if (isDryFn && !isDryFn(mx, mz, 0.45)) continue;
        var my = getGroundY(mx, mz);

        // Cartel rojo STOP al costado del control horario
        var stSign = new THREE.Group();
        stSign.position.set(mx, my, mz);
        stSign.rotation.y = sYaw + Math.PI;
        var sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.55, 6), poleMat); sp.position.y = 0.65;
        var sb = new THREE.Mesh(new THREE.BoxGeometry(1.50, 0.96, 0.10), stopMat); sb.position.y = 1.72;
        stSign.add(sp, sb);
        group.add(stSign);

        // Comisario de Control Horario con chaleco reflectante y paleta STOP
        var marX = mx - sNd.tan.x * 2.4, marZ = mz - sNd.tan.z * 2.4;
        if (!isDryFn || isDryFn(marX, marZ, 0.50)) {
          var mar = new THREE.Group();
          mar.position.set(marX, getGroundY(marX, marZ) - 0.12, marZ);
          mar.rotation.y = sYaw + Math.PI;
          var mLeg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.20), pantMat); mLeg.position.y = 0.39;
          var mTor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.58, 0.24), vestMat); mTor.position.y = 1.06;
          var mHed = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), skinMat); mHed.position.y = 1.54;
          var mPad = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
          mPad.rotation.x = Math.PI / 2; mPad.position.set(ms * 0.42, 1.55, 0.20);
          mar.add(mLeg, mTor, mHed, mPad);
          group.add(mar);
        }

        // Carpa de Cronometraje oficial (con patas largas -1.8m, mesa y monitor de tiempos!)
        var tX = sNd.pos.x + sNd.right.x * ms * (roadHW + 6.4);
        var tZ = sNd.pos.z + sNd.right.z * ms * (roadHW + 6.4);
        if (!isDryFn || isDryFn(tX, tZ, 0.50)) {
          var tY = Math.min(getGroundY(tX, tZ), getGroundY(tX + 1.8, tZ), getGroundY(tX - 1.8, tZ), getGroundY(tX, tZ + 1.8), getGroundY(tX, tZ - 1.8)) - 0.12;
          var tcTent = new THREE.Group();
          tcTent.position.set(tX, tY, tZ);
          tcTent.rotation.y = sYaw;
          var legG = new THREE.CylinderGeometry(0.05, 0.05, 4.4, 5);
          var lPts = [[-1.9, 0.4, -1.9], [1.9, 0.4, -1.9], [-1.9, 0.4, 1.9], [1.9, 0.4, 1.9]];
          for (var lp = 0; lp < 4; lp++) {
            var lg = new THREE.Mesh(legG, poleMat); lg.position.set(lPts[lp][0], lPts[lp][1], lPts[lp][2]); tcTent.add(lg);
          }
          var roofMat = (ms > 0) ? tentRed : tentMat;
          var peak = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.10, 4), roofMat);
          peak.position.y = 3.15; peak.rotation.y = Math.PI / 4;
          var val = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.34, 4.05), roofMat);
          val.position.y = 2.52;
          var desk = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.90, 2.2), deskMat);
          desk.position.set(-ms * 0.8, 0.45, 0);
          var mon = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.62), screenMat);
          mon.position.set(-ms * 0.8, 1.12, 0);
          tcTent.add(peak, val, desk, mon);
          group.add(tcTent);
        }
      }
    }
  }

        function createGantryClock(tag) {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    var ctx = c.getContext("2d");
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    function draw(sec) {
      ctx.fillStyle = "#080c12"; ctx.fillRect(0, 0, 256, 96);
      ctx.strokeStyle = "#f4c41c"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 92);
      ctx.fillStyle = "#94a3b8"; ctx.font = "bold 14px Consolas, monospace"; ctx.textAlign = "center";
      ctx.fillText(tag || "TIME", 128, 22);
      ctx.fillStyle = "#ff3838"; ctx.font = "900 44px Consolas, monospace";
      ctx.fillText(formatTime(sec), 128, 70);
      tex.needsUpdate = true;
    }
    draw(0);
    return { tex: tex, draw: draw };
  }

  function addGantry(group, node, roadHW, bannerTex, hasDigitalClock, clockTag) {
    var gantry = new THREE.Group();
    gantry.position.copy(node.pos);
    gantry.rotation.y = Math.atan2(node.tan.x, node.tan.z);
    var pMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.5, metalness: 0.6 });
    var pL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 8.8, 0.62), pMat);
    pL.position.set(-roadHW - 1.4, 1.8, 0); pL.castShadow = true;
    var pR = pL.clone(); pR.position.x = roadHW + 1.4;
    var banner = new THREE.Mesh(
      new THREE.BoxGeometry((roadHW + 1.7) * 2, 1.48, 0.48),
      new THREE.MeshStandardMaterial({ map: bannerTex, roughness: 0.45 })
    );
    banner.position.set(0, 5.6, 0); banner.castShadow = true;
    gantry.add(pL, pR, banner);

    if (hasDigitalClock) {
      var clk = createGantryClock(clockTag);
      var box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.15, 0.54), pMat);
      box.position.set(0, 4.35, 0);
      var faceF = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.02), new THREE.MeshBasicMaterial({ map: clk.tex }));
      faceF.position.set(0, 4.35, -0.29); faceF.rotation.y = Math.PI;
      var faceB = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.02), new THREE.MeshBasicMaterial({ map: clk.tex }));
      faceB.position.set(0, 4.35, 0.29);
      gantry.add(box, faceF, faceB);
      activeGantryClocks.push({ pos: node.pos.clone(), draw: clk.draw });
    }
    group.add(gantry);
    if (window.CMR.CollisionWorld && node && node.right) {
      var gOff = roadHW + 1.4;
      window.CMR.CollisionWorld.addCircle(node.pos.x - node.right.x * gOff, node.pos.z - node.right.z * gOff, 0.52, "post");
      window.CMR.CollisionWorld.addCircle(node.pos.x + node.right.x * gOff, node.pos.z + node.right.z * gOff, 0.52, "post");
    }
  }

  // Geometría orgánica de montículo de nieve acumulada por quitanieves (baja, redondeada y con relieve)
  var snowMoundGeoCache = null;
  function getOrganicSnowMoundGeo() {
    if (snowMoundGeoCache) return snowMoundGeoCache;
    // Semiesfera alargada y suavizada (baja: ~0.72m de alto para dejar ver el paisaje invernal!)
    // v5.10 — Montículo suave de nieve acumulada (más segmentos + sombreado liso + base bien enterrada)
    var geo = new THREE.SphereGeometry(1.0, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.55);
    var pos = geo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i);
      var z = pos.getZ(i);
      var nx = x * 1.52;
      var nz = z * 3.30;
      var ny = y * 0.64;
      if (y > 0.06) {
        var bump = Math.sin(x * 2.8 + z * 2.2) * 0.05 + Math.cos(z * 3.6) * 0.04;
        ny = Math.max(0.02, ny + bump);
      } else {
        ny = -0.36; // Bien enterrado en la banquina (cero sombra de bloque flotante!)
      }
      pos.setXYZ(i, nx, ny, nz);
    }
    geo.computeVertexNormals();
    snowMoundGeoCache = geo;
    return geo;
  }

  function buildDestructibleSnowbanks(group, pts, offset, isClearOfRoad, isInTunnelFn, isInBridgeFn, getValleySideFn, getGroundYFn, hasTileFn, rand, isInOpeningFn) {
    var moundGeo = getOrganicSnowMoundGeo();
    var mounds = [];
    var dummy = new THREE.Object3D();
    var color = new THREE.Color();

    // Bancos de nieve IRREGULARES de rally sueco: más altos y compactos en el exterior de curvas,
    // más bajos/polvorientos en rectas y claros naturales, SIEMPRE excluyendo túneles y puentes!
    for (var i = 3; i < pts.length - 4; i += 2) {
      var nd = pts[i];
      if (isInTunnelFn && isInTunnelFn(nd.u, 0.012)) continue;
      if (isInBridgeFn && isInBridgeFn(nd.u, 0.010)) continue;
      var vSide = getValleySideFn ? getValleySideFn(nd.u) : 0;
      var curvAbs = Math.abs(nd.curvature || 0);
      var outCornerSide = curvAbs > 0.045 ? (nd.curvature > 0 ? -1 : 1) : 0;

      for (var side = -1; side <= 1; side += 2) {
        if (vSide === side) continue;
        if (isInOpeningFn && isInOpeningFn(nd.u, side)) continue;
        // Claros orgánicos en rectas (entradas forestales / drenajes); menos claros en exteriores de curva
        var isOuterCorner = (outCornerSide === side);
        if (!isOuterCorner && rand() < 0.14) continue;
        if (isOuterCorner && rand() < 0.03) continue;

        var driftWave = fbm2D(nd.pos.x * 0.025, nd.pos.z * 0.025, 311.7 + side * 9.0, 2) * 0.5 + 0.5;
        var locHW = nd.halfWidth || (offset - 1.55);
        var latMargin = isOuterCorner ? (1.30 + (rand() - 0.5) * 0.35) : (1.55 + driftWave * 0.55 + (rand() - 0.5) * 0.45);
        var lat = locHW + latMargin;
        var mx = nd.pos.x + nd.right.x * side * lat;
        var mz = nd.pos.z + nd.right.z * side * lat;
        if (hasTileFn && !hasTileFn(mx, mz)) continue;
        if (!isClearOfRoad(mx, mz, offset - 0.90)) continue;

        var yaw = Math.atan2(nd.tan.x, nd.tan.z) + (rand() - 0.5) * 0.22;
        var snowDepth = clamp01(0.32 + driftWave * 0.48 + (isOuterCorner ? 0.25 : 0.0) + (rand() - 0.5) * 0.18);
        var sx = 0.78 + snowDepth * 0.48 + rand() * 0.22;
        var sy = 0.50 + snowDepth * 0.72 + (isOuterCorner ? 0.24 : 0.0) + rand() * 0.20;
        var sz = 0.84 + rand() * 0.42;

        // Nieve más compactada/azulada en bancos altos de quitanieves, más blanca en nieve blanda
        var packTint = isOuterCorner ? 0.96 : 1.0;
        var baseR = (0.86 + rand() * 0.06) * packTint;
        var baseG = (0.90 + rand() * 0.06) * (0.99 + 0.01 * packTint);
        var baseB = 0.95 + rand() * 0.04;

        var edgeCamb = Math.tan(nd.camber || 0) * (side * locHW);
        var refY = nd.pos.y + edgeCamb - 0.14;
        if (getGroundYFn) {
          var gY = getGroundYFn(mx, mz);
          refY = Math.min(refY, gY - 0.08);
        }

        mounds.push({
          id: mounds.length,
          x: mx,
          y: refY,
          z: mz,
          yaw: yaw,
          sx: sx, sy: sy, sz: sz,
          radius: 1.42 * sx,
          depth: snowDepth,
          isOuterCorner: isOuterCorner,
          inwardX: -nd.right.x * side,
          inwardZ: -nd.right.z * side,
          baseR: baseR, baseG: baseG, baseB: baseB,
          crush: 0
        });
      }
    }

    if (!mounds.length) return;

    var mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.90,
      metalness: 0.01,
      flatShading: false
    });
    var inst = new THREE.InstancedMesh(moundGeo, mat, mounds.length);
    for (var m = 0; m < mounds.length; m++) {
      var md = mounds[m];
      dummy.position.set(md.x, md.y, md.z);
      dummy.rotation.set(0, md.yaw, 0);
      dummy.scale.set(md.sx, md.sy, md.sz);
      dummy.updateMatrix();
      inst.setMatrixAt(m, dummy.matrix);
      color.setRGB(md.baseR, md.baseG, md.baseB);
      inst.setColorAt(m, color);
    }
    inst.receiveShadow = true;
    inst.castShadow = false;
    freezeStaticMesh(inst);
    group.add(inst);

    if (window.CMR.Snowbanks && window.CMR.Snowbanks.register) {
      window.CMR.Snowbanks.register(inst, mounds);
    }
    return { inst: inst, mat: mat, mounds: mounds };
  }

  // Muros bajos de piedra ANCLADOS al borde del precipicio y curvas (Monte Carlo Col de Turini!)
  function buildLowStoneWalls(group, pts, offset, isClearOfRoad, isInTunnelFn, isInBridgeFn, getValleySideFn, colWorld, getGroundYFn, hasTileFn, isInOpeningFn, regWallZoneFn) {
    var wallMats = [];
    var capMats  = [];
    var dummy = new THREE.Object3D();

    for (var i = 3; i < pts.length - 4; i += 2) {
      var a = pts[i], b = pts[Math.min(pts.length - 1, i + 2)];
      if (isInTunnelFn && isInTunnelFn(a.u, 0.012)) continue;
      if (isInBridgeFn && isInBridgeFn(a.u, 0.010)) continue;

      var vSide = getValleySideFn ? getValleySideFn(a.u) : 0;
      var sides = [];
      if (vSide !== 0) sides.push(vSide);
      if (Math.abs(a.curvature) > 0.05) {
        var cSide = a.curvature > 0 ? -1 : 1;
        if (sides.indexOf(cSide) < 0) sides.push(cSide);
      }

      for (var s = 0; s < sides.length; s++) {
        var side = sides[s];
        if (isInOpeningFn && isInOpeningFn(a.u, side)) continue;
        var aHW = a.halfWidth || (offset - 0.95);
        var bHW = b.halfWidth || (offset - 0.95);
        var aOff = aHW + 0.92, bOff = bHW + 0.92;
        var ax = a.pos.x + a.right.x * side * aOff, az = a.pos.z + a.right.z * side * aOff;
        var bx = b.pos.x + b.right.x * side * bOff, bz = b.pos.z + b.right.z * side * bOff;
        if (hasTileFn && (!hasTileFn(ax, az) || !hasTileFn(bx, bz))) continue;
        if (!isClearOfRoad(ax, az, offset - 0.35)) continue;

        var aEy = a.pos.y + Math.tan(a.camber || 0) * (side * aHW);
        var bEy = b.pos.y + Math.tan(b.camber || 0) * (side * bHW);
        var dx = bx - ax, dy = bEy - aEy, dz = bz - az;
        var segL = Math.hypot(dx, dy, dz);
        if (segL < 0.8 || segL > 16 || Math.hypot(dx, dz) < 0.25) continue;

        var midX = (ax + bx) * 0.5, midY = (aEy + bEy) * 0.5, midZ = (az + bz) * 0.5;
        // Base enterrada -0.62m bajo la calzada (altura total 1.50m -> coronación a +0.88m, cero flotación sobre el abismo!)
        dummy.position.set(midX, midY + 0.13, midZ);
        dummy.scale.set(1, 1, segL + 0.18);
        dummy.up.set(0, 1, 0);
        dummy.lookAt(bx, bEy + 0.13, bz);
        dummy.updateMatrix();
        wallMats.push(dummy.matrix.clone());

        dummy.position.set(midX, midY + 0.89, midZ);
        dummy.lookAt(bx, bEy + 0.89, bz);
        dummy.updateMatrix();
        capMats.push(dummy.matrix.clone());

        if (colWorld) {
          colWorld.addSegment(ax, az, bx, bz, 0.42, "stonewall");
        }
        if (regWallZoneFn) {
          regWallZoneFn(midX, midZ, Math.max(1.35, Math.min(2.6, segL * 0.42)));
        }
      }
    }

    if (wallMats.length > 0) {
      var stMat = new THREE.MeshStandardMaterial({ map: getStoneWallTexture(), roughness: 0.92 });
      var cpMat = new THREE.MeshStandardMaterial({ color: 0x8f887d, roughness: 0.88 });
      var wInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.48, 1.50, 1.0), stMat, wallMats.length);
      var cInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.58, 0.11, 1.0), cpMat, capMats.length);
      for (var k = 0; k < wallMats.length; k++) {
        wInst.setMatrixAt(k, wallMats[k]);
        cInst.setMatrixAt(k, capMats[k]);
      }
      wInst.receiveShadow = true;
      freezeStaticMesh(wInst);
      freezeStaticMesh(cInst);
      group.add(wInst, cInst);
      return { wallMat: stMat, capMat: cpMat };
    }
    return null;
  }

  // Placas brillantes de hielo/nieve sobre asfalto (Monte Carlo!)
  function buildIcePatches3D(group, pts, icePatches, roadHW) {
    var envMap = (window.CMR.SkyDome && window.CMR.SkyDome.getEnvMap) ? window.CMR.SkyDome.getEnvMap() : null;
    var iceMat = new THREE.MeshStandardMaterial({
      map: getIcePatchTexture(),
      roughness: 0.14,
      metalness: 0.25,
      transparent: true,
      opacity: 0.88,
      envMap: envMap,
      envMapIntensity: 1.15,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      depthWrite: false
    });

    for (var i = 0; i < icePatches.length; i++) {
      var ip = icePatches[i];
      var iStart = Math.max(2, Math.floor(ip.uStart * (pts.length - 1)));
      var iEnd   = Math.min(pts.length - 3, Math.ceil(ip.uEnd * (pts.length - 1)));
      var pos = [], uvs = [], idx = [], vc = 0;
      var span = Math.max(1, iEnd - iStart);

      for (var s = iStart; s < iEnd; s++) {
        var a = pts[s], b = pts[s + 1];
        var aHW = (a.halfWidth || roadHW) * 0.94;
        var bHW = (b.halfWidth || roadHW) * 0.94;
        var aCamb = Math.tan(a.camber || 0);
        var bCamb = Math.tan(b.camber || 0);
        var aCr = (a.crown || 0.032);
        var bCr = (b.crown || 0.032);
        var v0 = (s - iStart) / span, v1 = (s + 1 - iStart) / span;
        pos.push(
          a.pos.x - a.right.x * aHW, a.pos.y + 0.085 - aCamb * aHW, a.pos.z - a.right.z * aHW,
          a.pos.x,                   a.pos.y + 0.085 + aCr,         a.pos.z,
          a.pos.x + a.right.x * aHW, a.pos.y + 0.085 + aCamb * aHW, a.pos.z + a.right.z * aHW,
          b.pos.x - b.right.x * bHW, b.pos.y + 0.085 - bCamb * bHW, b.pos.z - b.right.z * bHW,
          b.pos.x,                   b.pos.y + 0.085 + bCr,         b.pos.z,
          b.pos.x + b.right.x * bHW, b.pos.y + 0.085 + bCamb * bHW, b.pos.z + b.right.z * bHW
        );
        uvs.push(0, v0, 0.5, v0, 1, v0, 0, v1, 0.5, v1, 1, v1);
        idx.push(vc, vc + 1, vc + 3, vc + 1, vc + 4, vc + 3, vc + 1, vc + 2, vc + 4, vc + 2, vc + 5, vc + 4);
        vc += 6;
      }

      if (pos.length > 0) {
        var g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        g.setIndex(idx);
        g.computeVertexNormals();
        var m = new THREE.Mesh(g, iceMat);
        m.receiveShadow = true;
        group.add(m);
      }
    }
  }

  function buildPuddles3D(group, pts, puddles, evalRoadCrossYFn) {
    var pGroup = new THREE.Group();
    pGroup.name = "DynamicRainPuddles3D";
    pGroup.visible = false;
    group.add(pGroup);
    if (!puddles || !puddles.length) return pGroup;

    var wPos = [], wUvs = [], wIdx = [], wVc = 0;
    var mPos = [], mUvs = [], mIdx = [], mVc = 0;
    var GRID = 3;

    for (var i = 0; i < puddles.length; i++) {
      var pd = puddles[i];
      var nd = pts[pd.idx];
      if (!nd) continue;
      var posArr = pd.isMud ? mPos : wPos;
      var uvArr  = pd.isMud ? mUvs : wUvs;
      var idxArr = pd.isMud ? mIdx : wIdx;
      var baseVc = pd.isMud ? mVc : wVc;

      var ndPrev = pts[Math.max(0, pd.idx - 1)];
      var ndNext = pts[Math.min(pts.length - 1, pd.idx + 1)];
      var segDist = Math.max(1.0, Math.hypot(ndNext.pos.x - ndPrev.pos.x, ndNext.pos.z - ndPrev.pos.z));
      var slopeYPerM = (ndNext.pos.y - ndPrev.pos.y) / segDist;

      for (var gz = 0; gz <= GRID; gz++) {
        var fv = gz / GRID;
        var dzOff = (fv - 0.5) * 2.0 * pd.rz;
        for (var gx = 0; gx <= GRID; gx++) {
          var fu = gx / GRID;
          var dxOff = (fu - 0.5) * 2.0 * pd.rx;
          var locLat = pd.latOff + dxOff;
          var wx = nd.pos.x + nd.right.x * locLat + nd.tan.x * dzOff;
          var wz = nd.pos.z + nd.right.z * locLat + nd.tan.z * dzOff;
          var wy = evalRoadCrossYFn(nd, locLat) + dzOff * slopeYPerM + 0.048;
          posArr.push(wx, wy, wz);
          uvArr.push(fu, fv);
        }
      }
      var stride = GRID + 1;
      for (var r = 0; r < GRID; r++) {
        for (var c = 0; c < GRID; c++) {
          var a = baseVc + r * stride + c;
          var b = a + 1;
          var d = a + stride;
          var e = d + 1;
          idxArr.push(a, b, d, b, e, d);
        }
      }
      if (pd.isMud) mVc += stride * stride;
      else wVc += stride * stride;
    }

    var envMap = (window.CMR.SkyDome && window.CMR.SkyDome.getEnvMap) ? window.CMR.SkyDome.getEnvMap() : null;
    if (wIdx.length > 0) {
      var wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute("position", new THREE.Float32BufferAttribute(wPos, 3));
      wGeo.setAttribute("uv", new THREE.Float32BufferAttribute(wUvs, 2));
      wGeo.setIndex(wIdx);
      wGeo.computeVertexNormals();
      var wMat = new THREE.MeshStandardMaterial({
        map: getWaterPuddleTexture(),
        roughness: 0.08,
        metalness: 0.28,
        transparent: true,
        opacity: 0.90,
        envMap: envMap,
        envMapIntensity: 1.35,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        depthWrite: false
      });
      wMat.userData = { keepPbr: true };
      var wMesh = new THREE.Mesh(wGeo, wMat);
      wMesh.renderOrder = 2;
      wMesh.receiveShadow = true;
      pGroup.add(wMesh);
    }
    if (mIdx.length > 0) {
      var mGeo = new THREE.BufferGeometry();
      mGeo.setAttribute("position", new THREE.Float32BufferAttribute(mPos, 3));
      mGeo.setAttribute("uv", new THREE.Float32BufferAttribute(mUvs, 2));
      mGeo.setIndex(mIdx);
      mGeo.computeVertexNormals();
      var mMat = new THREE.MeshStandardMaterial({
        map: getMudPuddleTexture(),
        roughness: 0.16,
        metalness: 0.14,
        transparent: true,
        opacity: 0.94,
        envMap: envMap,
        envMapIntensity: 0.85,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        depthWrite: false
      });
      mMat.userData = { keepPbr: true };
      var mMesh = new THREE.Mesh(mGeo, mMat);
      mMesh.renderOrder = 2;
      mMesh.receiveShadow = true;
      pGroup.add(mMesh);
    }
    return pGroup;
  }

  function buildRallyStakes(group, pts, offset, isClearOfRoad, isInTunnelFn, getGroundY, isInOpeningFn, colWorldRef, isInWallFn, cullList) {
    var geo = new THREE.BoxGeometry(0.14, 1.35, 0.14);
    var mat = new THREE.MeshStandardMaterial({ color: 0xe62e2d, roughness: 0.45 });
    var mats = [];
    var coords = [];
    var dummy = new THREE.Object3D();
    for (var i = 5; i < pts.length - 5; i += 5) {
      var nd = pts[i];
      if (isInTunnelFn && isInTunnelFn(nd.u, 0.012)) continue;
      for (var side = -1; side <= 1; side += 2) {
        if (isInOpeningFn && isInOpeningFn(nd.u, side)) continue;
        var locOff = (nd.halfWidth ? (nd.halfWidth + 1.25) : offset);
        var px = nd.pos.x + nd.right.x * side * locOff;
        var pz = nd.pos.z + nd.right.z * side * locOff;
        if (!isClearOfRoad(px, pz, offset - 0.35)) continue;
        if (isInWallFn && isInWallFn(px, pz, 0.75)) continue;
        var py = getGroundY ? getGroundY(px, pz) : nd.pos.y;
        dummy.position.set(px, py + 0.28, pz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mats.push(dummy.matrix.clone());
        coords.push({ x: px, y: py, z: pz });
      }
    }
    if (mats.length > 0) {
      var inst;
      var stakeSlots = [];
      if (cullList && window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced) {
        inst = window.CMR.SpatialChunks.chunkInstanced(geo, mat, mats, null, {
          chunkSize: 340,
          category: "propSmall",
          cullList: cullList,
          slotMapOut: stakeSlots
        });
      } else {
        inst = new THREE.InstancedMesh(geo, mat, mats.length);
        for (var m = 0; m < mats.length; m++) inst.setMatrixAt(m, mats[m]);
        inst.frustumCulled = false;
        freezeStaticMesh(inst);
      }
      if (inst) group.add(inst);
      if (colWorldRef && colWorldRef.addBreakable) {
        for (var mb = 0; mb < coords.length; mb++) {
          colWorldRef.addBreakable({
            x: coords[mb].x, y: coords[mb].y, z: coords[mb].z, radius: 0.30, type: "stake",
            parts: [stakeSlots[mb] || { mesh: inst, index: mb }]
          });
        }
      }
    }
  }

  // Actualiza hasta 2 luminarias del túnel más cercanas al auto vía LightPool global (1 en Bajo/móvil)
  function updateTunnelLights(phys) {
    if (!phys || !phys.pos || !activeTunnelLamps.length) return;
    if (!window.CMR.LightPool || !window.CMR.LightPool.request) return;
    var best1 = -1, best2 = -1, d1 = 1600, d2 = 1600;
    var px = phys.pos.x, pz = phys.pos.z;
    for (var i = 0; i < activeTunnelLamps.length; i++) {
      var lp = activeTunnelLamps[i];
      var dx = lp.x - px, dz = lp.z - pz;
      var dd = dx * dx + dz * dz;
      if (dd < d1) { d2 = d1; best2 = best1; d1 = dd; best1 = i; }
      else if (dd < d2) { d2 = dd; best2 = i; }
    }
    var maxTunReq = ((window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile()) ||
      (window.CMR.Perf && window.CMR.Perf.budget && window.CMR.Perf.budget("maxPointLights") <= 1)) ? 1 : 2;
    if (best1 >= 0) {
      var lp0 = activeTunnelLamps[best1];
      var fade0 = Math.max(0.0, Math.min(1.0, (40.0 - Math.sqrt(d1)) / 14.0));
      var int0 = 1.05 * fade0 * fade0 * (3.0 - 2.0 * fade0);
      if (int0 > 0.01) window.CMR.LightPool.request(7, lp0.x, lp0.y, lp0.z, 0xffa64d, int0, 25, 1.75);
    }
    if (maxTunReq > 1 && best2 >= 0) {
      var lp1 = activeTunnelLamps[best2];
      var fade1 = Math.max(0.0, Math.min(1.0, (40.0 - Math.sqrt(d2)) / 14.0));
      var int1 = 1.05 * fade1 * fade1 * (3.0 - 2.0 * fade1);
      if (int1 > 0.01) window.CMR.LightPool.request(7, lp1.x, lp1.y, lp1.z, 0xffa64d, int1, 25, 1.75);
    }
  }

  // ----------------------------------------------------------
  // UI del Selector de Tramos & Clima [P] + Barra de Progreso + Meta
  // ----------------------------------------------------------
  function injectStageStyles() {
    if (document.getElementById("cmr-v2-p2-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-v2-p2-styles";
    s.textContent = [
      ".cmr-btn { cursor: pointer; background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.2); padding: 7px 13px; border-radius: 3px; font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: 0.8px; }",
      ".cmr-btn:hover { background: rgba(255,255,255,0.16); }",
      ".cmr-btn.primary { background: var(--accent-red); border-color: #ff5b59; }",
      ".cmr-btn.primary:hover { background: #ff3b39; }",
      ".cmr-modal-head { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.1); }",
      ".cmr-modal-title { display: flex; align-items: center; gap: 12px; }",
      ".cmr-modal-title h2 { font-size: 17px; letter-spacing: 1.5px; font-style: italic; font-weight: 900; }",
      ".cmr-modal-body { padding: 18px 20px; overflow-y: auto; flex: 1; }",
      ".cmr-modal-foot { display: flex; justify-content: space-between; align-items: center; padding: 12px 20px; background: rgba(0,0,0,0.28); border-top: 1px solid rgba(255,255,255,0.1); }",

      ".cmr-stage-btn { position: fixed; right: 18px; top: 110px; pointer-events: auto; cursor: pointer; background: rgba(45, 140, 255, 0.92); color: #fff; border: 1px solid rgba(255,255,255,0.25); padding: 7px 12px; font-family: var(--font-mono); font-size: 11px; font-weight: 800; letter-spacing: 1px; border-radius: 3px; text-transform: uppercase; box-shadow: 0 6px 18px rgba(0,0,0,0.4); }",
      ".cmr-stage-btn:hover { background: #3e99ff; }",

      /* Barra horizontal superior de sectores estilo WRC Broadcast (cero caja pesada) */
      ".stage-prog-bar { position: fixed; top: 16px; left: 50%; transform: translateX(-50%); width: min(420px, 44vw); height: 22px; display: flex; align-items: center; gap: 6px; pointer-events: none; z-index: 205; }",
      ".stage-prog-track { position: relative; flex: 1; height: 7px; background: rgba(10, 12, 16, 0.72); border: 1px solid rgba(255,255,255,0.34); overflow: visible; box-shadow: 0 3px 10px rgba(0,0,0,0.58); }",
      ".stage-prog-sectors { position: absolute; inset: 0; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 2px; }",
      ".stage-prog-sec { background: rgba(255,255,255,0.14); transition: background 0.25s; }",
      ".stage-prog-sec.fast { background: rgba(34, 197, 94, 0.88); }",
      ".stage-prog-sec.slow { background: rgba(224, 40, 40, 0.88); }",
      ".stage-prog-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; background: rgba(246, 244, 238, 0.92); transition: width 0.08s linear; }",
      ".stage-prog-ghost-pin { position: absolute; top: 50%; left: 0%; transform: translate(-50%, -50%); width: 10px; height: 10px; background: #38d9ff; border: 2px solid #ffffff; border-radius: 50%; box-shadow: 0 0 9px rgba(56,217,255,0.9); z-index: 2; transition: left 0.08s linear; }",
      ".stage-prog-pin { position: absolute; top: 50%; left: 0%; transform: translate(-50%, -50%); width: 12px; height: 12px; background: #c81e1e; border: 2px solid #ffffff; border-radius: 50%; box-shadow: 0 0 8px rgba(0,0,0,0.65); z-index: 3; transition: left 0.08s linear; }",
      ".stage-prog-flag { width: 14px; height: 14px; flex-shrink: 0; filter: drop-shadow(0 1px 4px rgba(0,0,0,0.75)); }",

      ".split-banner { position: fixed; top: 132px; left: 50%; transform: translateX(-50%); background: rgba(12,14,18,0.82); border-left: 4px solid #c81e1e; padding: 6px 18px; font-family: var(--font-mono); font-size: 13px; font-weight: 900; letter-spacing: 1.4px; z-index: 250; text-shadow: 0 1px 4px rgba(0,0,0,0.7); }",
      ".split-banner.fast { border-left-color: #2ecc71; color: #7ef2ad; }",
      ".split-banner.slow { border-left-color: #e62e2d; color: #ff8080; }",

      "#cmr-stage-overlay, #cmr-finish-overlay { position: fixed; inset: 0; z-index: 950; display: flex; align-items: center; justify-content: center; background: rgba(18,20,24,0.68); pointer-events: auto; }",
      ".stage-modal { width: min(920px, 94vw); max-height: 88vh; display: flex; flex-direction: column; background: #f6f4ee; color: #16181c; border: 1px solid rgba(22,24,28,0.28); border-top: 4px solid #c81e1e; overflow: hidden; box-shadow: 0 28px 80px rgba(0,0,0,0.55); }",
      ".stage-modal .cmr-modal-head { background: #16181c; color: #f6f4ee; border-bottom: 2px solid #c81e1e; }",
      ".stage-modal .cmr-modal-foot { background: #ebe7dc; border-top: 1px solid rgba(22,24,28,0.18); }",
      ".stage-modal .label { color: #676b74; }",
      ".stage-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(255px, 1fr)); gap: 9px; margin-bottom: 16px; }",
      ".stage-card { cursor: pointer; background: #fbfaf7; border: 1px solid rgba(22,24,28,0.22); border-left: 3px solid transparent; padding: 11px 12px; transition: all 0.13s; color: #16181c; }",
      ".stage-card:hover { background: #fff; border-color: #16181c; }",
      ".stage-card.active { border-color: #c81e1e; border-left: 4px solid #c81e1e; background: #fff; box-shadow: 0 6px 16px rgba(200,30,30,0.12); }",
      ".stage-flag { display: inline-block; font-family: var(--font-mono); font-size: 9px; font-weight: 900; padding: 2px 6px; background: #16181c; color: #f6f4ee; margin-right: 6px; }",
      ".stage-title { font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.4px; margin: 5px 0 3px; color: #16181c; }",
      ".stage-sub { font-size: 11px; color: #676b74; margin-bottom: 6px; line-height: 1.35; }",
      ".stage-meta { font-family: var(--font-mono); font-size: 10px; font-weight: 800; color: #b46908; }",
      ".weather-row { display: flex; flex-wrap: wrap; gap: 6px; }",
      ".w-pill { cursor: pointer; background: #fbfaf7; color: #2c3038; border: 1px solid rgba(22,24,28,0.26); padding: 6px 12px; font-family: var(--font-mono); font-size: 10px; font-weight: 800; letter-spacing: 1px; }",
      ".w-pill:hover { background: #fff; border-color: #16181c; }",
      ".w-pill.active { background: #16181c; color: #fff; border-color: #16181c; }",

      ".finish-card { width: 100%; height: 100%; display: flex; flex-direction: column; justify-content: center; background: linear-gradient(95deg, rgba(246,244,238,0.97) 0%, rgba(241,238,231,0.92) 58%, rgba(22,24,28,0.32) 100%); color: #16181c; border-top: 5px solid #c81e1e; padding: 40px 64px; }",
      ".finish-card > * { max-width: 620px; }",
      ".finish-card .label { color: #c81e1e; font-family: var(--font-mono); letter-spacing: 1.6px; }",
      ".finish-card h2 { color: #16181c; text-transform: uppercase; letter-spacing: 0.6px; }",
      ".finish-time { font-family: var(--font-mono); font-size: 44px; font-weight: 900; color: #16181c; margin: 8px 0 6px; letter-spacing: -1px; }",
      ".finish-medal { display: inline-block; font-family: var(--font-mono); font-size: 11px; font-weight: 900; letter-spacing: 1.2px; padding: 5px 12px; margin-bottom: 14px; }",
      ".medal-gold { background: #d9940c; color: #fff; }",
      ".medal-silver { background: #5a6370; color: #fff; }",
      ".medal-bronze { background: #9c5a24; color: #fff; }",
      ".finish-rows { font-family: var(--font-mono); font-size: 12px; color: #676b74; border-top: 2px solid #16181c; border-bottom: 1px solid rgba(22,24,28,0.2); padding: 10px 0; margin-bottom: 16px; display: flex; flex-direction: column; gap: 6px; }",
      ".finish-rows div { display: flex; justify-content: space-between; }",
      ".finish-rows strong { color: #16181c; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function injectStageHud() {
    var hud = document.getElementById("hud-root");
    if (!hud) return;

    /* Botón TRAMOS / CLIMA [P] removido del HUD (v4.2) — accesible con tecla [P] o Pausa [ESC] */

    if (!document.getElementById("cmr-stage-prog")) {
      var bar = document.createElement("div");
      bar.id = "cmr-stage-prog";
      bar.className = "stage-prog-bar";
      bar.innerHTML = [
        '<div class="stage-prog-track">',
        '  <div class="stage-prog-sectors">',
        '    <div id="cmr-sec-1" class="stage-prog-sec"></div>',
        '    <div id="cmr-sec-2" class="stage-prog-sec"></div>',
        '    <div id="cmr-sec-3" class="stage-prog-sec"></div>',
        '  </div>',
        '  <div id="cmr-stage-prog-fill" class="stage-prog-fill"></div>',
        '  <div id="cmr-stage-ghost-pin" class="stage-prog-ghost-pin hidden" title="Tu récord (Ghost)"></div>',
        '  <div id="cmr-stage-prog-pin" class="stage-prog-pin"></div>',
        '</div>',
        '<svg class="stage-prog-flag" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="14" height="14" stroke="#fff" stroke-width="1.2" fill="#16181c"/><rect x="2" y="2" width="4" height="4" fill="#fff"/><rect x="10" y="2" width="4" height="4" fill="#fff"/><rect x="6" y="6" width="4" height="4" fill="#fff"/><rect x="2" y="10" width="4" height="4" fill="#fff"/><rect x="10" y="10" width="4" height="4" fill="#fff"/></svg>'
      ].join("");
      hud.appendChild(bar);
    }

    if (!document.getElementById("cmr-split-banner")) {
      var sb = document.createElement("div");
      sb.id = "cmr-split-banner";
      sb.className = "split-banner hidden";
      hud.appendChild(sb);
    }

    var helpList = document.querySelector("#controls-help ul");
    if (helpList && !document.getElementById("help-v2-p2")) {
      var li = document.createElement("li");
      li.id = "help-v2-p2";
      li.innerHTML = "<kbd>P</kbd> Tramos &amp; Clima &nbsp;|&nbsp; <kbd>N</kbd> Siguiente";
      helpList.appendChild(li);
    }
  }

  var splitTimeout = null;
  function showSplitBanner(text, fast) {
    var el = document.getElementById("cmr-split-banner");
    if (!el) return;
    el.textContent = text;
    el.className = "split-banner " + (fast ? "fast" : "slow");
    clearTimeout(splitTimeout);
    splitTimeout = setTimeout(function () { el.classList.add("hidden"); }, 2600);
  }

  function updateStageLabel(text) {
    var lbl = document.getElementById("hud-stage-label");
    if (lbl) lbl.textContent = text;
  }

  function resetStageStateUI() {
    stageTime = 0;
    currentDistance = 0;
    currentProgress = 0;
    maxProgressReached = 0;
    finishBrakeTimer = 0;
    stageLoadGrace = 0.55;
    stageRunning = false;
    stageFinished = false;
    if (typeof onFrame === "function") onFrame._lastPct = "";
    splitsTriggered = { s1: false, s2: false };
    if (activeTapeMgr && activeTapeMgr.resetAll) activeTapeMgr.resetAll();
    if (activeCmrWorldCtrl && activeCmrWorldCtrl.resetAll) activeCmrWorldCtrl.resetAll();
    if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.resetBreakables) window.CMR.CollisionWorld.resetBreakables();
    splitTimes = { s1: null, s2: null };
    circuitMode = !!(currentStageDef && (currentStageDef.isCircuit || currentStageDef.closed));
    circuitLap = 1;
    circuitTotalLaps = circuitMode ? resolveCircuitLaps(currentStageDef) : 1;
    circuitLapTime = 0;
    circuitBestLap = null;
    circuitLapTimes = [];
    circuitPassedS1 = false;
    circuitPassedS2 = false;
    circuitPrevSigned = -1;
    circuitCrossCooldown = 0;

    var timeEl = document.getElementById("hud-time");
    if (timeEl) timeEl.textContent = "00:00.00";
    var progTxt = document.getElementById("hud-progress");
    if (progTxt) progTxt.textContent = "0%";
    var progEl = document.getElementById("cmr-stage-prog-fill");
    if (progEl) progEl.style.width = "0%";
    var pinEl = document.getElementById("cmr-stage-prog-pin");
    if (pinEl) pinEl.style.left = "0%";
    var gPinEl = document.getElementById("cmr-stage-ghost-pin");
    if (gPinEl) { gPinEl.style.left = "0%"; gPinEl.classList.add("hidden"); }
    ["cmr-sec-1", "cmr-sec-2", "cmr-sec-3"].forEach(function (sid) {
      var se = document.getElementById(sid);
      if (se) se.className = "stage-prog-sec";
    });
  }

  function reportStageError(stageId, moduleName, err) {
    var msg = (err && err.message) ? err.message : String(err);
    var stackLine = "";
    if (err && err.stack) {
      var lines = String(err.stack).split("\n");
      stackLine = lines.length > 1 ? lines[1].trim() : lines[0].trim();
    }
    console.error("[CMR STAGE ERROR] Tramo=" + stageId + " | Módulo=" + moduleName + " | " + msg, err);

    var banner = document.getElementById("cmr-stage-err-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "cmr-stage-err-banner";
      banner.style.cssText = "position:fixed;left:50%;top:72px;transform:translateX(-50%);z-index:900;background:rgba(120,16,16,0.95);color:#fff;border:1px solid #ff6b6b;padding:8px 14px;border-radius:4px;font-family:Consolas,monospace;font-size:11px;max-width:90vw;pointer-events:auto;box-shadow:0 8px 28px rgba(0,0,0,0.75);";
      document.body.appendChild(banner);
    }
    banner.innerHTML = "<strong>ERROR CARGA TRAMO [" + stageId + "] (" + moduleName + "):</strong> " + msg + (stackLine ? "<br/><span style='opacity:0.8;font-size:10px;'>" + stackLine + "</span>" : "");
    banner.style.display = "block";
    clearTimeout(banner._t);
    banner._t = setTimeout(function () { banner.style.display = "none"; }, 7000);
  }

  var currentLoadedId = null;
  var builtStageKey = "";
  function computeStageBuildKey(stageId) {
    var q = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
    var v = (window.CMR.VisualFX && window.CMR.VisualFX.getSettings) ? (window.CMR.VisualFX.getSettings().vegetationDensity) : 100;
    return stageId + "|" + q + "|" + v;
  }

  function loadStage(stageId, weatherOverride, silent, opts) {
    if (!ctxRef || !window.CMR.StageData) return;
    var prevStageDef = currentStageDef;

    try {
      // ========================================================
      // RESETEO COMPLETO EN ORDEN ESTRICTO (1 -> 2 -> 3):
      // 1) Detener Modo Repetición (sin restaurar pos vieja) & Modo Foto & modales
      // ========================================================
      if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) {
        window.CMR.TVReplay.stop(true);
      }
      if (window.CMR.PhotoMode && window.CMR.PhotoMode.isOpen && window.CMR.PhotoMode.isOpen()) {
        window.CMR.PhotoMode.close();
      }
      closeFinishModal();

      var preserve = !!(opts && opts.preserveState);
      var savedRun = preserve ? {
        eng: (ctxRef && ctxRef.getRunSnapshot) ? ctxRef.getRunSnapshot() : null,
        dmg: (window.CMR.DamageSystem && window.CMR.DamageSystem.getRawState) ? window.CMR.DamageSystem.getRawState() : null,
        stageTime: stageTime, currentDistance: currentDistance, currentProgress: currentProgress,
        maxProgressReached: maxProgressReached, stageRunning: stageRunning, stageFinished: stageFinished,
        splitsTriggered: Object.assign({}, splitsTriggered), splitTimes: Object.assign({}, splitTimes),
        circuitMode: circuitMode, circuitLap: circuitLap, circuitTotalLaps: circuitTotalLaps,
        circuitLapTime: circuitLapTime, circuitBestLap: circuitBestLap,
        circuitLapTimes: circuitLapTimes.slice(),
        circuitPassedS1: circuitPassedS1, circuitPassedS2: circuitPassedS2,
        circuitPrevSigned: circuitPrevSigned, circuitCrossCooldown: circuitCrossCooldown
      } : null;

      function applyPreservedRun(targetIsCircuit) {
        if (!savedRun) return;
        stageTime = savedRun.stageTime;
        currentDistance = savedRun.currentDistance;
        currentProgress = savedRun.currentProgress;
        maxProgressReached = savedRun.maxProgressReached;
        stageRunning = savedRun.stageRunning;
        stageFinished = savedRun.stageFinished;
        stageLoadGrace = 0;
        splitsTriggered = Object.assign({}, savedRun.splitsTriggered);
        splitTimes = Object.assign({}, savedRun.splitTimes);
        if (targetIsCircuit) {
          circuitMode = true;
          circuitLap = savedRun.circuitLap;
          circuitTotalLaps = savedRun.circuitTotalLaps;
          circuitLapTime = savedRun.circuitLapTime;
          circuitBestLap = savedRun.circuitBestLap;
          circuitLapTimes = savedRun.circuitLapTimes.slice();
          circuitPassedS1 = savedRun.circuitPassedS1;
          circuitPassedS2 = savedRun.circuitPassedS2;
          circuitPrevSigned = savedRun.circuitPrevSigned;
          circuitCrossCooldown = savedRun.circuitCrossCooldown;
        }
        if (ctxRef && ctxRef.restoreRunSnapshot && savedRun.eng) ctxRef.restoreRunSnapshot(savedRun.eng);
        if (window.CMR.DamageSystem && window.CMR.DamageSystem.restoreState && savedRun.dmg) {
          window.CMR.DamageSystem.restoreState(savedRun.dmg);
        }
        var pctS = Math.min(100, currentProgress * 100).toFixed(1) + "%";
        var pEl = document.getElementById("cmr-stage-prog-fill");
        var pinEl = document.getElementById("cmr-stage-prog-pin");
        if (pEl) pEl.style.width = pctS;
        if (pinEl) pinEl.style.left = pctS;
        var s1El = document.getElementById("cmr-sec-1"), s2El = document.getElementById("cmr-sec-2");
        if (s1El && (splitsTriggered.s1 || circuitPassedS1)) s1El.className = "stage-prog-sec fast";
        if (s2El && (splitsTriggered.s2 || circuitPassedS2)) s2El.className = "stage-prog-sec fast";
      }

      if (stageId === "proving_ground") {
        var prevPg = activeBuiltTrack || (ctxRef && ctxRef.track ? ctxRef.track : null);
        if (prevPg && prevPg.dispose) {
          try { prevPg.dispose(); } catch (eDispPg) {}
        }
        activeBuiltTrack = null;
        if (ctxRef && ctxRef.renderer && ctxRef.renderer.renderLists && ctxRef.renderer.renderLists.dispose) {
          ctxRef.renderer.renderLists.dispose();
        }
        if (window.CMR.CollisionWorld) window.CMR.CollisionWorld.clear();
        ctxRef.physics.setColliderQuery(null);
        if (ctxRef.physics2 && ctxRef.physics2.setColliderQuery) ctxRef.physics2.setColliderQuery(null);
        var pg = window.CMR.ProvingGround.build(ctxRef.scene, ctxRef.textures);
        activeBuiltTrack = pg;
        currentLoadedId = "proving_ground";
        builtStageKey = "proving_ground";
        ctxRef.replaceTrack(pg);
        if (window.CMR.CollisionWorld && ctxRef.physics.setColliderQuery) {
          ctxRef.physics.setColliderQuery(window.CMR.CollisionWorld.queryAndResolve);
          if (ctxRef.physics2 && ctxRef.physics2.setColliderQuery) {
            ctxRef.physics2.setColliderQuery(window.CMR.CollisionWorld.queryAndResolve);
          }
        }
        currentStageDef = null;
        resetStageStateUI();
        if (preserve) applyPreservedRun(false);
        if (window.CMR.WeatherSystem) window.CMR.WeatherSystem.apply(weatherOverride || "day", true);
        updateStageLabel("PROVING GROUND PRO // MIXTO");
        if (!silent && ctxRef.showToast) ctxRef.showToast("PROVING GROUND MIXTO CARGADO");
        window.CMR.Events.emit("stage:loaded", { id: "proving_ground", track: pg, preserved: preserve });
        return;
      }

      if (window.CMR.StageData.hasStage && !window.CMR.StageData.hasStage(stageId)) {
        reportStageError(stageId, "StageData.hasStage", new Error("ID de tramo inexistente en STAGES_BY_ID: " + stageId));
      }

      var def = window.CMR.StageData.getStageById(stageId);
      currentStageDef = def;
      resetStageStateUI();
      if (circuitMode && opts && typeof opts.lapsOverride === "number" && opts.lapsOverride >= 1) {
        circuitTotalLaps = Math.round(opts.lapsOverride);
        lapsOverrideMemo = { id: stageId, laps: circuitTotalLaps };
      } else if (circuitMode && lapsOverrideMemo && lapsOverrideMemo.id === stageId &&
                 window.CMR.Championship && window.CMR.Championship.isActive && window.CMR.Championship.isActive()) {
        circuitTotalLaps = lapsOverrideMemo.laps; // reinicio dentro del campeonato: mismas vueltas
      } else {
        lapsOverrideMemo = null;
      }

      // v5.38 / v6.2.35 — Reutilización instantánea si el tramo, calidad y vegetación no cambiaron
      // (si CollisionWorld quedó vacío tras un fallo previo, forzar reconstrucción completa!)
      var wantKey = computeStageBuildKey(stageId);
      var forceReb = !!(opts && opts.forceRebuild);
      var cwEmpty = false;
      if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.getStats) {
        var cwSt = window.CMR.CollisionWorld.getStats();
        cwEmpty = ((cwSt.circles || 0) + (cwSt.segments || 0) + (cwSt.breakables || 0) + (cwSt.snowbanks || 0)) === 0;
      }
      if (!forceReb && !cwEmpty && activeBuiltTrack && currentLoadedId === stageId && builtStageKey === wantKey && ctxRef.resetCarToSpawn) {
        if (window.CMR.CollisionWorld && ctxRef.physics.setColliderQuery) {
          ctxRef.physics.setColliderQuery(window.CMR.CollisionWorld.queryAndResolve);
          if (ctxRef.physics2 && ctxRef.physics2.setColliderQuery) {
            ctxRef.physics2.setColliderQuery(window.CMR.CollisionWorld.queryAndResolve);
          }
        }
        var loaderOnR = !!(window.CMR.Menus && window.CMR.Menus.isLoading && window.CMR.Menus.isLoading());
        if (preserve) {
          applyPreservedRun(!!activeBuiltTrack.isCircuit);
        } else {
          if (window.CMR.PitStopHD && window.CMR.PitStopHD.reset) window.CMR.PitStopHD.reset();
          ctxRef.resetCarToSpawn(loaderOnR);
        }
        var effWR = weatherOverride || def.defaultWeather || "day";
        var curWId = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId) ? window.CMR.WeatherSystem.getCurrentId() : null;
        if (curWId !== effWR) {
          if (activeBuiltTrack.applyWeatherSurface) activeBuiltTrack.applyWeatherSurface(effWR);
          if (window.CMR.WeatherSystem) window.CMR.WeatherSystem.apply(effWR, true);
        }
        if (!preserve && window.CMR.DamageSystem) window.CMR.DamageSystem.repairAll(true);
        updateStageLabel(def.code + " // " + def.name);
        window.CMR.Events.emit("stage:loaded", {
          id: def.id, stageDef: def, track: activeBuiltTrack, paceNotes: activeBuiltTrack.paceNotes, reused: true, preserved: preserve
        });
        if (!silent && ctxRef.showToast) ctxRef.showToast(def.code + " — " + def.name);
        return;
      }

      // v6.2.39 — Liberar el tramo anterior ANTES de construir el nuevo (evita duplicar VRAM y sobrescribir activeTerrainTiles)
      var prevTrack = activeBuiltTrack || (ctxRef && ctxRef.track ? ctxRef.track : null);
      if (prevTrack && prevTrack.dispose) {
        try { prevTrack.dispose(); } catch (eDispPrev) {}
      }
      activeBuiltTrack = null;
      if (ctxRef && ctxRef.renderer && ctxRef.renderer.renderLists && ctxRef.renderer.renderLists.dispose) {
        ctxRef.renderer.renderLists.dispose();
      }
      var built = buildStage3D(def, ctxRef.scene, ctxRef.textures);
      activeBuiltTrack = built;
      currentLoadedId = stageId;
      builtStageKey = wantKey;
      ctxRef.replaceTrack(built);

      if (window.CMR.CollisionWorld && ctxRef.physics.setColliderQuery) {
        ctxRef.physics.setColliderQuery(window.CMR.CollisionWorld.queryAndResolve);
        if (ctxRef.physics2 && ctxRef.physics2.setColliderQuery) {
          ctxRef.physics2.setColliderQuery(window.CMR.CollisionWorld.queryAndResolve);
        }
      }

      var effWeather = weatherOverride || def.defaultWeather || "day";
      if (built && built.applyWeatherSurface) {
        built.applyWeatherSurface(effWeather);
      }
      if (window.CMR.WeatherSystem) {
        window.CMR.WeatherSystem.apply(effWeather, true);
      }
      if (activeUrbanCtrl && activeUrbanCtrl.setWeather) activeUrbanCtrl.setWeather(effWeather);
      if (activePropsCtrl && activePropsCtrl.setWeather) activePropsCtrl.setWeather(effWeather);
      if (activeRuralCtrl && activeRuralCtrl.setWeather) activeRuralCtrl.setWeather(effWeather);
      if (activePhotoCtrl && activePhotoCtrl.setWeather) activePhotoCtrl.setWeather(effWeather);
      if (activeIconicCtrl && activeIconicCtrl.setWeather) activeIconicCtrl.setWeather(effWeather);
      if (preserve) {
        applyPreservedRun(!!built.isCircuit);
      } else if (window.CMR.DamageSystem) {
        window.CMR.DamageSystem.repairAll(true);
      }

      updateStageLabel(def.code + " // " + def.name);

      window.CMR.Events.emit("stage:loaded", {
        id: def.id, stageDef: def, track: built, paceNotes: built.paceNotes, preserved: preserve
      });

      if (!silent && ctxRef.showToast) ctxRef.showToast(def.code + " — " + def.name);
    } catch (err) {
      currentStageDef = prevStageDef;
      currentLoadedId = null;
      builtStageKey = null;
      reportStageError(stageId, "loadStage", err);
    }
  }

  function resetStage() {
    if (currentStageDef) {
      loadStage(currentStageDef.id, window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : null, false);
    } else {
      loadStage("proving_ground", null, false);
    }
  }

  function openStageModal() {
    // Usar el nuevo Service Area unificado de Stagemetry v4 en lugar del modal antiguo!
    if (window.CMR.Menus && window.CMR.Menus.openMain) {
      closeFinishModal();
      window.CMR.Menus.openMain("quick", true);
      return;
    }
    if (!modalEl) {
      modalEl = document.createElement("div");
      modalEl.id = "cmr-stage-overlay";
      modalEl.className = "hidden";
      document.body.appendChild(modalEl);
    }
    stageModalOpen = true;
    renderStageModal();
    modalEl.classList.remove("hidden");
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
  }

  function closeStageModal() {
    if (!modalEl) return;
    stageModalOpen = false;
    modalEl.classList.add("hidden");
    if (ctxRef && ctxRef.setPaused && !finishModalOpen) ctxRef.setPaused(false);
  }

  function toggleStageModal() { if (stageModalOpen) closeStageModal(); else openStageModal(); }

  function renderStageModal() {
    if (!modalEl || !window.CMR.StageData) return;
    var stages = window.CMR.StageData.STAGES;
    var curId = currentStageDef ? currentStageDef.id : "proving_ground";
    var curW = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";

    var cards = "";
    for (var i = 0; i < stages.length; i++) {
      var st = stages[i];
      var ctry = window.CMR.StageData.getCountry(st.country);
      var tunTag = (st.tunnels && st.tunnels.length) ? (" • " + st.tunnels.length + (st.tunnels.length > 1 ? " TÚNELES" : " TÚNEL")) : "";
      cards += '<div class="stage-card' + (st.id === curId ? ' active' : '') + '" data-stage-id="' + st.id + '">' +
        '<div><span class="stage-flag">' + ctry.flag + '</span><span style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">' + st.code + tunTag + '</span></div>' +
        '<div class="stage-title">' + st.name + '</div>' +
        '<div class="stage-sub">' + st.subtitle + '</div>' +
        '<div class="stage-meta">ORO: ' + formatTime(st.targetTimes.gold) + ' • ' + ctry.surface.toUpperCase() + '</div>' +
        '</div>';
    }
    cards += '<div class="stage-card' + (curId === "proving_ground" ? ' active' : '') + '" data-stage-id="proving_ground">' +
      '<div><span class="stage-flag">TEST</span><span style="font-family:var(--font-mono);font-size:10px;color:var(--text-dim);">PROVING GROUND</span></div>' +
      '<div class="stage-title">PISTA MIXTA PRO</div>' +
      '<div class="stage-sub">Grava, Asfalto, Nieve y Recta 230 km/h</div>' +
      '<div class="stage-meta">MODO LIBRE • VUELTAS</div>' +
      '</div>';

    var wHtml = "";
    var wOrder = window.CMR.StageData.WEATHER_ORDER;
    for (var w = 0; w < wOrder.length; w++) {
      var wd = window.CMR.StageData.getWeather(wOrder[w]);
      wHtml += '<button class="w-pill' + (wd.id === curW ? ' active' : '') + '" data-weather-id="' + wd.id + '">' + wd.name + '</button>';
    }

    var stats = window.CMR.CollisionWorld ? window.CMR.CollisionWorld.getStats() : { circles: 0, segments: 0 };
    modalEl.innerHTML = [
      '<div class="stage-modal">',
      '  <div class="cmr-modal-head">',
      '    <div class="cmr-modal-title"><span class="badge-red">RALLY STAGES PRO</span><h2>TRAMOS INTERNACIONALES, TÚNELES &amp; CLIMA</h2></div>',
      '    <button class="cmr-btn" id="btn-close-stage-modal">CERRAR [P]</button>',
      '  </div>',
      '  <div class="cmr-modal-body">',
      '    <div class="label" style="margin-bottom:8px;">SELECCIONÁ UN TRAMO (FINLANDIA • ESPAÑA • SUECIA • RIVIERA ALPINA • ARGENTINA)</div>',
      '    <div class="stage-grid">' + cards + '</div>',
      '    <div class="label" style="margin-bottom:8px;">CLIMA &amp; HORA DEL DÍA</div>',
      '    <div class="weather-row">' + wHtml + '</div>',
      '  </div>',
      '  <div class="cmr-modal-foot">',
      '    <span style="font-size:11px;color:var(--text-dim);font-family:var(--font-mono);">Colisionadores activos: ' + stats.circles + ' árboles/rocas • ' + stats.segments + ' barreras/túneles</span>',
      '    <button class="cmr-btn primary" id="btn-go-stage">CORRER AHORA</button>',
      '  </div>',
      '</div>'
    ].join("\n");

    var sc = modalEl.querySelectorAll("[data-stage-id]");
    for (var a = 0; a < sc.length; a++) {
      sc[a].addEventListener("click", function () { loadStage(this.getAttribute("data-stage-id")); renderStageModal(); });
    }
    var wp = modalEl.querySelectorAll("[data-weather-id]");
    for (var b = 0; b < wp.length; b++) {
      wp[b].addEventListener("click", function () {
        if (window.CMR.WeatherSystem) window.CMR.WeatherSystem.apply(this.getAttribute("data-weather-id"), false);
        renderStageModal();
      });
    }
    document.getElementById("btn-close-stage-modal").addEventListener("click", closeStageModal);
    document.getElementById("btn-go-stage").addEventListener("click", closeStageModal);
  }

  function showFinishModal() {
    if (!currentStageDef) return;
    if (!finishEl) {
      finishEl = document.createElement("div");
      finishEl.id = "cmr-finish-overlay";
      document.body.appendChild(finishEl);
    }
    if (window.CMR.PitStopHD && window.CMR.PitStopHD.reset) window.CMR.PitStopHD.reset();
    finishModalOpen = true;
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);

    var tg = activeTargets();
    var medalText = "COMPLETADO", medalCls = "medal-bronze";
    if (stageTime <= tg.gold) { medalText = "MEDALLA DE ORO"; medalCls = "medal-gold"; }
    else if (stageTime <= tg.silver) { medalText = "MEDALLA DE PLATA"; medalCls = "medal-silver"; }
    else if (stageTime <= tg.bronze) { medalText = "MEDALLA DE BRONCE"; medalCls = "medal-bronze"; }

    var dmgHp = window.CMR.DamageSystem ? window.CMR.DamageSystem.getState().overall : 100;

    // v5.4 — Resultado del evento especial, si esta pasada era uno
    var evRes = (window.CMR.SpecialEvents && window.CMR.SpecialEvents.getLastResult) ? window.CMR.SpecialEvents.getLastResult() : null;
    var evHtml = "";
    if (evRes && evRes.event.stageId === currentStageDef.id) {
      evHtml = '<div class="cr-event-result ' + (evRes.beatTarget ? 'won' : 'lost') + '"><strong>' + evRes.event.name + '</strong>' +
        '<span>' + (evRes.beatTarget ? 'Evento superado' : 'No alcanzó') + ' · objetivo ' + formatTime(evRes.target) + '</span></div>';
    }

    // v5.121 — Tabla de tiempos P1..P11 (jugador + rivales IA) al terminar una carrera en circuito
    var raceTableHtml = "";
    if (circuitMode && window.CMR.CircuitAI && window.CMR.CircuitAI.renderResultsHtml) {
      try { raceTableHtml = window.CMR.CircuitAI.renderResultsHtml() || ""; } catch (eRt) { raceTableHtml = ""; }
    }

    finishEl.innerHTML = [
      '<div class="finish-card">',
      '  <div class="label">' + currentStageDef.code + ' · LLEGADA</div>',
      '  <h2 style="font-style:italic;font-weight:900;font-size:22px;">' + currentStageDef.name + '</h2>',
      '  <div class="finish-time">' + formatTime(stageTime) + '</div>',
      '  <div class="finish-medal ' + medalCls + '">' + medalText + '</div>',
      '  <div class="finish-rows">',
      '    <div><span>PARCIAL 1</span><strong>' + formatTime(splitTimes.s1) + '</strong></div>',
      '    <div><span>PARCIAL 2</span><strong>' + formatTime(splitTimes.s2) + '</strong></div>',
      '    <div><span>TIEMPO PARA EL ORO</span><strong>' + formatTime(tg.gold) + '</strong></div>',
      '    <div><span>ESTADO DEL AUTO</span><strong>' + dmgHp + '%</strong></div>',
      '  </div>',
      evHtml,
      (window.CMR.Career && window.CMR.Career.renderFinishRewardsHtml ? window.CMR.Career.renderFinishRewardsHtml() : ''),
      raceTableHtml,
      (window.CMR.DriveStats && window.CMR.DriveStats.renderRunHtml ? window.CMR.DriveStats.renderRunHtml() : ''),
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '    <button class="cr-btn primary" id="btn-fin-next">' + ((window.CMR.Career && window.CMR.Career.getLastRewardReport && window.CMR.Career.getLastRewardReport() && window.CMR.Career.getLastRewardReport().nextTourEvent) ? 'SIGUIENTE FECHA TOUR' : 'SIGUIENTE TRAMO') + '</button>',
      '    <button class="cr-btn" id="btn-fin-retry">REPETIR</button>',
      '    <button class="cr-btn" id="btn-fin-replay">VER REPETICIÓN</button>',
      '    <button class="cr-btn" id="btn-fin-list">TRAMOS</button>',
      '    <button class="cr-btn" id="btn-fin-home">MENÚ</button>',
      '  </div>',
      '</div>'
    ].join("\n");
    finishEl.classList.remove("hidden");
    finishEl.style.display = "flex";
    finishEl.style.visibility = "visible";
    finishEl.style.opacity = "1";
    finishEl.style.zIndex = "950";

    var repBtn = document.getElementById("btn-fin-replay");
    if (repBtn) repBtn.addEventListener("click", function () {
      closeFinishModal();
      if (window.CMR.TVReplay && window.CMR.TVReplay.start) window.CMR.TVReplay.start();
    });
    document.getElementById("btn-fin-retry").addEventListener("click", function () {
      var repR = (window.CMR.Career && window.CMR.Career.getLastRewardReport) ? window.CMR.Career.getLastRewardReport() : null;
      if (repR && repR.context && repR.context.type === "license" && repR.context.testId && window.CMR.Career.startLicenseTest) {
        closeFinishModal();
        window.CMR.Career.startLicenseTest(repR.context.testId);
        return;
      }
      if (repR && repR.context && repR.context.type === "event" && window.CMR.Career.setContext) {
        window.CMR.Career.setContext(Object.assign({}, repR.context));
      }
      loadStage(currentStageDef.id, window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : null);
    });
    document.getElementById("btn-fin-next").addEventListener("click", function () {
      var repC = (window.CMR.Career && window.CMR.Career.getLastRewardReport) ? window.CMR.Career.getLastRewardReport() : null;
      if (repC && repC.nextTourEvent && window.CMR.Career.startTour) {
        closeFinishModal();
        window.CMR.Career.startTour(repC.nextTourEvent.tourId);
        return;
      }
      if (repC && repC.context && repC.context.type === "license") {
        closeFinishModal();
        if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("licenses", false);
        return;
      }
      loadNextStage();
    });
    document.getElementById("btn-fin-list").addEventListener("click", function () { closeFinishModal(); openStageModal(); });
    var homeFinBtn = document.getElementById("btn-fin-home");
    if (homeFinBtn) homeFinBtn.addEventListener("click", function () {
      closeFinishModal();
      if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("home", false);
    });
  }

  function closeFinishModal() {
    if (!finishEl) return;
    finishModalOpen = false;
    finishBrakeTimer = 0;
    finishEl.classList.add("hidden");
    finishEl.style.display = "none";
    if (ctxRef && ctxRef.setPaused && !stageModalOpen) ctxRef.setPaused(false);
  }

  // v5.5 — Qué partes del ambiente trae el nivel gráfico actual (en Bajo se saltean las más pesadas)
  function liteExtra(key) {
    return !(window.CMR.Perf && window.CMR.Perf.extra && window.CMR.Perf.extra(key) === false);
  }

  function loadNextStage() {
    var curId = currentStageDef ? currentStageDef.id : null;
    var nextId = null;
    if (window.CMR.Menus && window.CMR.Menus.getNextUnlockedStageId) {
      nextId = window.CMR.Menus.getNextUnlockedStageId(curId);
    } else {
      var list = window.CMR.StageData.getOrderedStages ? window.CMR.StageData.getOrderedStages() : window.CMR.StageData.STAGES;
      var cr = window.CMR.Career;
      var idx = -1;
      var cleanCur = curId ? String(curId).replace(/_rev$/, "") : "";
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === cleanCur) { idx = i; break; }
      }
      for (var step = 1; step <= list.length; step++) {
        var cand = list[(idx + step) % list.length];
        if (!cr || !cr.isStageUnlocked || cr.isStageUnlocked(cand.id)) { nextId = cand.id; break; }
      }
      if (!nextId && list.length) nextId = list[0].id;
    }
    if (nextId) {
      if (window.CMR.Menus && window.CMR.Menus.setSelectedStage) window.CMR.Menus.setSelectedStage(nextId);
      loadStage(nextId);
    }
  }

  function onFrame(payload) {
    if (!payload || !payload.physics) return;
    var phys = payload.physics;
    updateTunnelLights(phys);

    // 1. Culling dinámico de chunks de terreno adaptado al nivel GFX (ALTA: 700m | MEDIA: 540m | TURBO: 400m)
    if (activeTerrainTiles.length > 0 || activeStageCullChunks.length > 0) {
      tileCullTick++;
      // v5.2 — Si el auto salta de lugar (teletransporte, reinicio), recalcular al instante para no ver objetos flotando
      var jumpDx = phys.pos.x - lastCullX, jumpDz = phys.pos.z - lastCullZ;
      var jumped = (jumpDx * jumpDx + jumpDz * jumpDz) > 900;
      lastCullX = phys.pos.x; lastCullZ = phys.pos.z;
      if (jumped || tileCullTick % 3 === 0) {
        if (activeTerrainTiles.length > 0) {
        var baseCullR = (window.CMR.VisualFX && window.CMR.VisualFX.getCullRadius) ? window.CMR.VisualFX.getCullRadius()
          : ((window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("cullRadius") || 680) : 680);
        var wCurT = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
        var isAdvT = !!(wCurT && (wCurT.time === "night" || wCurT.precip !== "none" || wCurT.cond === "fog" || wCurT.cond === "storm"));
        var edgeCullR = baseCullR;
        if (isAdvT && window.CMR.Perf && window.CMR.Perf.budget) {
          var farAdvT = window.CMR.Perf.budget("farAdverse");
          if (farAdvT && farAdvT < edgeCullR) edgeCullR = farAdvT;
        }
        var cullR = edgeCullR + 132;
        var cullR2 = cullR * cullR;
        var px = phys.pos.x, pz = phys.pos.z;
        var engCtxT = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var camT = (engCtxT && engCtxT.camera) ? engCtxT.camera : null;
        var isSplitT = !!(engCtxT && engCtxT.isSplitScreen && engCtxT.isSplitScreen() && engCtxT.physics2);
        if (isSplitT) {
          var splitEdge = Math.min(edgeCullR, 480);
          cullR = splitEdge + 132;
          cullR2 = cullR * cullR;
        }
        var camT2 = isSplitT ? engCtxT.camera2 : null;
        var p2x = isSplitT ? engCtxT.physics2.pos.x : px;
        var p2z = isSplitT ? engCtxT.physics2.pos.z : pz;
        var freeCamT = !!(engCtxT && ((engCtxT.isPhotoMode && engCtxT.isPhotoMode()) || (engCtxT.isReplayMode && engCtxT.isReplayMode())));
        var useTileFrustum = !!(camT && !freeCamT && (isSplitT || (window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile())));
        if (useTileFrustum) {
          camT.updateMatrixWorld();
          _tileProjMat.multiplyMatrices(camT.projectionMatrix, camT.matrixWorldInverse);
          _tileFrustum.setFromProjectionMatrix(_tileProjMat);
          if (isSplitT && camT2) {
            camT2.updateMatrixWorld();
            _tileProjMat2.multiplyMatrices(camT2.projectionMatrix, camT2.matrixWorldInverse);
            _tileFrustum2.setFromProjectionMatrix(_tileProjMat2);
          }
        }
        for (var t = 0; t < activeTerrainTiles.length; t++) {
          var tl = activeTerrainTiles[t];
          var ddx = tl.cx - px, ddz = tl.cz - pz;
          var d2t = ddx * ddx + ddz * ddz;
          if (isSplitT) {
            var ddx2 = tl.cx - p2x, ddz2 = tl.cz - p2z;
            var d2t2 = ddx2 * ddx2 + ddz2 * ddz2;
            if (d2t2 < d2t) d2t = d2t2;
          }
          if (d2t >= cullR2) {
            tl.mesh.visible = false;
          } else if (useTileFrustum && d2t > 36100 && tl.sphere) {
            var visT = _tileFrustum.intersectsSphere(tl.sphere);
            if (!visT && isSplitT && camT2) visT = _tileFrustum2.intersectsSphere(tl.sphere);
            tl.mesh.visible = visT;
          } else {
            tl.mesh.visible = true;
          }
        }
        }
        if (activeStageCullChunks.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
          window.CMR.SpatialChunks.cullChunks(activeStageCullChunks, phys);
        }
      }
    }

    // 2. Actualizar banderas ondeando + público animado + fotógrafos GT4 + Túneles HD
    // v6.1.6 — Sin salto de frames en controladores de personas en 2P (evita doble recorte con el LOD interno de CrowdRig)
    if (activeSceneryCtrl && activeSceneryCtrl.update) activeSceneryCtrl.update(phys);
    if (activeTunnelFxCtrl && activeTunnelFxCtrl.update) activeTunnelFxCtrl.update(payload.dt, phys, payload.trackInfo);
    if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.updateBreakables) window.CMR.CollisionWorld.updateBreakables(payload.dt);
    if (activeTapeMgr && activeTapeMgr.update) activeTapeMgr.update(payload.dt, phys);
    if (activePropsCtrl && activePropsCtrl.update) activePropsCtrl.update(payload.dt, phys);
    if (activePhotoCtrl && activePhotoCtrl.update) activePhotoCtrl.update(payload.dt, phys);
    if (activeEventsCtrl && activeEventsCtrl.update) activeEventsCtrl.update(payload.dt, phys);
    if (activeRuralCtrl && activeRuralCtrl.update) activeRuralCtrl.update(payload.dt, phys);
    if (activeUrbanCtrl && activeUrbanCtrl.update) activeUrbanCtrl.update(payload.dt, phys);
    if (activeRoundaboutsCtrl && activeRoundaboutsCtrl.update) activeRoundaboutsCtrl.update(payload.dt, phys);
    if (activeIconicCtrl && activeIconicCtrl.update) activeIconicCtrl.update(payload.dt, phys);
    if (activeCmrWorldCtrl && activeCmrWorldCtrl.update) activeCmrWorldCtrl.update(payload.dt, phys);
    if (activeHubsCtrl && activeHubsCtrl.update) activeHubsCtrl.update(payload.dt, phys);
    if (activeFordWaterTex) activeFordWaterTex.offset.x = (activeFordWaterTex.offset.x + payload.dt * 0.42) % 1.0;

    // 3. Cronómetro digital en vivo en arcos de Salida / Meta cuando el auto está cerca (< 160m)
    if (activeGantryClocks.length > 0) {
      clockTick++;
      if (clockTick % 12 === 0) {
        for (var c = 0; c < activeGantryClocks.length; c++) {
          var gc = activeGantryClocks[c];
          if (Math.hypot(gc.pos.x - phys.pos.x, gc.pos.z - phys.pos.z) < 160) {
            gc.draw(stageTime);
          }
        }
      }
    }

    // Desaceleración real por la zona de frenado post-meta hacia Control Horario STOP!
    if (stageFinished) {
      if (finishBrakeTimer > 0 && phys) {
        finishBrakeTimer -= payload.dt;
        var damp = Math.max(0, 1.0 - payload.dt * 1.35);
        phys.vel.x *= damp;
        phys.vel.z *= damp;
        phys.speedMs = Math.hypot(phys.vel.x, phys.vel.z);
        phys.speedKmh = phys.speedMs * 3.6;
        // Abrir el modal de resultados tras ~1.1s rodando por la zona de frenado (o al detenerse)
        if (!finishModalOpen && (finishBrakeTimer <= 1.25 || phys.speedKmh < 6.0)) {
          if (!window.CMR.Championship || !window.CMR.Championship.isActive()) {
            showFinishModal();
            if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(false);
          }
        }
        if (finishBrakeTimer <= 0 || phys.speedKmh < 2.5) {
          finishBrakeTimer = 0;
          phys.vel.set(0, 0, 0);
          phys.speedMs = 0;
          phys.speedKmh = 0;
          if (!finishModalOpen && (!window.CMR.Championship || !window.CMR.Championship.isActive())) {
            showFinishModal();
          } else if (ctxRef && ctxRef.setPaused && finishModalOpen) {
            ctxRef.setPaused(true);
          }
        }
      }
      return;
    }

    // No avanzar cronómetro ni disparar splits/meta mientras corre la Repetición TV o Pantalla Dividida 2P!
    if (window.CMR.TVReplay && window.CMR.TVReplay.isPlaying && window.CMR.TVReplay.isPlaying()) return;
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
    if (!currentStageDef) return;
    if (stageLoadGrace > 0) stageLoadGrace = Math.max(0, stageLoadGrace - payload.dt);

    // Usar SIEMPRE la referencia viva al tramo recién construido (nunca el snapshot viejo `ctxRef.track`!)
    var trk = activeBuiltTrack || (window.CMR.Engine ? window.CMR.Engine.getContext().track : null);
    var info = payload.trackInfo;
    if (cliffRecoverCooldown > 0) cliffRecoverCooldown = Math.max(0, cliffRecoverCooldown - payload.dt);
    // v5.24 — Recuperación realista si el auto cae por un precipicio de montaña (> 7.2m bajo la calzada)!
    if (info && phys && !info.inTunnel && !info.inBridge && cliffRecoverCooldown <= 0 && info.roadCenterY !== undefined) {
      var dropBelowRoad = info.roadCenterY - phys.pos.y;
      if (dropBelowRoad > 7.2 && (info.distToCenter || 0) > (info.roadHalfWidth || 5.0) + 4.5) {
        cliffRecoverCooldown = 3.0;
        stageTime += 5.0;
        var recIdx = Math.max(2, Math.min(trk.pts.length - 3, Math.floor((info.rawU || 0) * (trk.pts.length - 1))));
        var recNd = trk.pts[recIdx];
        phys.reset(recNd.pos.x, recNd.pos.y + 0.55, recNd.pos.z, Math.atan2(recNd.tan.x, recNd.tan.z));
        if (ctxRef && ctxRef.camRig && ctxRef.camRig.snapTo) ctxRef.camRig.snapTo(phys);
        if (ctxRef && ctxRef.showToast) ctxRef.showToast("¡CAÍDA AL PRECIPICIO! +5.0s — REPOSICIONANDO");
      }
    }
    var compLen = (trk && trk.competitiveLength) ? trk.competitiveLength : ((trk && trk.totalLength) ? trk.totalLength : 1000);
    var distFromStart = (info && info.distanceFromStart !== undefined)
      ? Math.max(0, info.distanceFromStart)
      : Math.max(0, (info ? (info.progress || 0) : 0) * compLen);
    var prog = clamp01(distFromStart / compLen);

    // Durante el primer 0.55s tras cargar un tramo, ignorar cualquier lectura anómala > 20%
    if (stageLoadGrace > 0 && prog > 0.20) {
      prog = 0;
      distFromStart = 0;
    }

    currentProgress = prog;
    if (prog > maxProgressReached && (prog - maxProgressReached) < 0.35) {
      maxProgressReached = prog;
    }
    currentDistance = distFromStart;

    // El cronómetro arranca solo cuando terminó el semáforo de largada y el auto se mueve!
    var inStartHold = !!(ctxRef && ctxRef.isStartHold && ctxRef.isStartHold());
    if (!inStartHold && !stageRunning && (phys.speedKmh > 2.0 || distFromStart > 2.0)) {
      stageRunning = true;
    }
    var isLiveCircuit = !!(circuitMode && currentStageDef && (currentStageDef.isCircuit || currentStageDef.closed) && trk && trk.isCircuit);
    var simDtS = (typeof payload.simDt === "number" && isFinite(payload.simDt)) ? payload.simDt : (payload.dt || 0);
    if (stageRunning && !stageFinished) {
      stageTime += simDtS;
      if (isLiveCircuit) circuitLapTime += simDtS;
    }

    // v5.46 — Modo Circuito Cerrado por Vueltas (checkpoints antiatájos S1 + S2)
    if (isLiveCircuit && !stageFinished) {
      if (circuitCrossCooldown > 0) circuitCrossCooldown = Math.max(0, circuitCrossCooldown - payload.dt);
      var rawU = (info && info.rawU !== undefined) ? info.rawU : prog;
      if (stageRunning && rawU >= 0.25 && rawU <= 0.45 && !circuitPassedS1) {
        circuitPassedS1 = true;
        var s1ElC = document.getElementById("cmr-sec-1");
        if (s1ElC) s1ElC.className = "stage-prog-sec fast";
      }
      if (stageRunning && circuitPassedS1 && rawU >= 0.58 && rawU <= 0.80 && !circuitPassedS2) {
        circuitPassedS2 = true;
        var s2ElC = document.getElementById("cmr-sec-2");
        if (s2ElC) s2ElC.className = "stage-prog-sec fast";
      }
      var displayU = (circuitLap <= 1 && !circuitPassedS1 && rawU > 0.85) ? 0 : rawU;
      var pctC = Math.min(100, (displayU * 100)).toFixed(1) + "%";
      if (pctC !== onFrame._lastPct) {
        onFrame._lastPct = pctC;
        if (!onFrame._pEl) onFrame._pEl = document.getElementById("cmr-stage-prog-fill");
        if (!onFrame._pinEl) onFrame._pinEl = document.getElementById("cmr-stage-prog-pin");
        if (onFrame._pEl) onFrame._pEl.style.width = pctC;
        if (onFrame._pinEl) onFrame._pinEl.style.left = pctC;
      }

      var sfPos = trk.finishArchPos || trk.finishPos;
      var sfTan = trk.finishArchTan;
      if (sfPos && sfTan) {
        var rXc = phys.pos.x - sfPos.x, rZc = phys.pos.z - sfPos.z;
        var signedNow = rXc * sfTan.x + rZc * sfTan.z;
        var latNow = Math.abs(-rXc * sfTan.z + rZc * sfTan.x);
        var crossedSF = (circuitPassedS1 && circuitPassedS2 && circuitCrossCooldown <= 0 &&
                         circuitPrevSigned < 0 && signedNow >= 0 &&
                         signedNow <= 24.0 && latNow <= ((trk.roadHalfWidth || 7.4) + 12.0));
        circuitPrevSigned = signedNow;
        if (crossedSF) {
          circuitCrossCooldown = 4.0;
          var doneLapTime = circuitLapTime;
          circuitLapTimes.push(doneLapTime);
          var isNewBest = (circuitBestLap === null || doneLapTime < circuitBestLap);
          if (isNewBest) circuitBestLap = doneLapTime;
          circuitPassedS1 = false;
          circuitPassedS2 = false;
          var s1R = document.getElementById("cmr-sec-1"), s2R = document.getElementById("cmr-sec-2");
          if (s1R) s1R.className = "stage-prog-sec";
          if (s2R) s2R.className = "stage-prog-sec";

          if (circuitLap >= circuitTotalLaps) {
            stageFinished = true;
            finishBrakeTimer = 2.0;
            splitTimes.s1 = circuitBestLap;
            splitTimes.s2 = doneLapTime;
            try {
              var finPElC = onFrame._pEl || document.getElementById("cmr-stage-prog-fill");
              var finPinElC = onFrame._pinEl || document.getElementById("cmr-stage-prog-pin");
              if (finPElC) finPElC.style.width = "100%";
              if (finPinElC) finPinElC.style.left = "100%";
              var s3C = document.getElementById("cmr-sec-3");
              if (s3C) s3C.className = "stage-prog-sec " + (stageTime <= activeTargets().gold ? "fast" : "slow");
              showSplitBanner("BANDERA A CUADROS  " + formatTime(stageTime), true);
            } catch (eFinUiC) { console.warn("[CMR] circuit finish HUD error:", eFinUiC); }
            try {
              window.CMR.Events.emit("stage:finish", {
                stageId: currentStageDef.id,
                stageDef: currentStageDef,
                time: stageTime,
                bestLap: circuitBestLap,
                lapTimes: circuitLapTimes.slice(),
                splits: Object.assign({}, splitTimes),
                damage: window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : null
              });
            } catch (eFC) { console.error("[CMR] stage:finish circuit error:", eFC); }
            if (window.CMR.SaveManager && window.CMR.SaveManager.saveNow) {
              try { window.CMR.SaveManager.saveNow(false); } catch (eSmC) {}
            }
          } else {
            circuitLap++;
            circuitLapTime = 0;
            var msgL = (circuitLap === circuitTotalLaps ? "ÚLTIMA VUELTA" : ("VUELTA " + circuitLap + "/" + circuitTotalLaps)) +
                       (isNewBest ? (" · MEJOR " + formatTime(circuitBestLap)) : (" · " + formatTime(doneLapTime)));
            showSplitBanner(msgL, isNewBest);
          }
        }
      }
      return;
    }

    if (!window.CMR.CustomHud) {
      var timeEl = document.getElementById("hud-time");
      if (timeEl) timeEl.textContent = formatTime(stageTime);
      var bestEl = document.getElementById("hud-best");
      if (bestEl) bestEl.textContent = "ORO " + formatTime(activeTargets().gold);
      var progTxt = document.getElementById("hud-progress");
      if (progTxt) progTxt.textContent = Math.round(prog * 100) + "%";
    }
    var pctStr = Math.min(100, (prog * 100)).toFixed(1) + "%";
    if (pctStr !== onFrame._lastPct) {
      onFrame._lastPct = pctStr;
      if (!onFrame._pEl) onFrame._pEl = document.getElementById("cmr-stage-prog-fill");
      if (!onFrame._pinEl) onFrame._pinEl = document.getElementById("cmr-stage-prog-pin");
      if (onFrame._pEl) onFrame._pEl.style.width = pctStr;
      if (onFrame._pinEl) onFrame._pinEl.style.left = pctStr;
    }

    var tg = activeTargets();
    if (!splitsTriggered.s1 && stageRunning && stageTime > 2.0 && prog >= 0.33 && maxProgressReached >= 0.30) {
      splitsTriggered.s1 = true;
      splitTimes.s1 = stageTime;
      var d1 = stageTime - tg.gold * 0.33;
      var s1El = document.getElementById("cmr-sec-1");
      if (s1El) s1El.className = "stage-prog-sec " + (d1 <= 0 ? "fast" : "slow");
      showSplitBanner("SECTOR 1  " + (d1 <= 0 ? "" : "+") + d1.toFixed(2) + "s", d1 <= 0);
      window.CMR.Events.emit("stage:split", { split: 1, time: stageTime, diff: d1 });
    }
    if (!splitsTriggered.s2 && stageRunning && stageTime > 4.0 && prog >= 0.66 && maxProgressReached >= 0.62) {
      splitsTriggered.s2 = true;
      splitTimes.s2 = stageTime;
      var d2 = stageTime - tg.gold * 0.66;
      var s2El = document.getElementById("cmr-sec-2");
      if (s2El) s2El.className = "stage-prog-sec " + (d2 <= 0 ? "fast" : "slow");
      showSplitBanner("SECTOR 2  " + (d2 <= 0 ? "" : "+") + d2.toFixed(2) + "s", d2 <= 0);
      window.CMR.Events.emit("stage:split", { split: 2, time: stageTime, diff: d2 });
    }

    // Detección EXACTA de meta: SOLO tras recorrer >= 90% del tramo competitivo real y al menos 5s!
    var crossedArchPlane = false;
    var crossedFinishDist = false;
    var archPos = trk ? (trk.finishArchPos || trk.finishPos) : null;
    var archTan = trk ? trk.finishArchTan : null;

    if (stageRunning && stageTime >= 5.0 && maxProgressReached >= 0.90) {
      if (archPos && archTan) {
        var relX = phys.pos.x - archPos.x;
        var relZ = phys.pos.z - archPos.z;
        var signedPast = relX * archTan.x + relZ * archTan.z;
        var latFromArch = Math.abs(-relX * archTan.z + relZ * archTan.x);
        if (signedPast >= 0.0 && signedPast <= 32.0 && latFromArch <= ((trk.roadHalfWidth || 6.0) + 14.0)) {
          crossedArchPlane = true;
        }
      }
      if (distFromStart >= compLen - 1.5) {
        crossedFinishDist = true;
      }
    }

    if (stageRunning && (crossedArchPlane || crossedFinishDist)) {
      stageFinished = true;
      finishBrakeTimer = 2.35;
      currentProgress = 1.0;
      currentDistance = compLen;
      try {
        var finProgEl = onFrame._pEl || document.getElementById("cmr-stage-prog-fill");
        var finPinEl = onFrame._pinEl || document.getElementById("cmr-stage-prog-pin");
        if (finProgEl) finProgEl.style.width = "100%";
        if (finPinEl) finPinEl.style.left = "100%";
        onFrame._lastPct = "100.0%";
        var s3El = document.getElementById("cmr-sec-3");
        if (s3El) s3El.className = "stage-prog-sec " + (stageTime <= tg.gold ? "fast" : "slow");
        showSplitBanner("LLEGADA  " + formatTime(stageTime), true);
      } catch (eFinUi) {
        console.warn("[CMR] finish HUD error:", eFinUi);
      }

      try {
        window.CMR.Events.emit("stage:finish", {
          stageId: currentStageDef.id,
          stageDef: currentStageDef,
          time: stageTime,
          splits: Object.assign({}, splitTimes),
          damage: window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : null
        });
      } catch (eFin) {
        console.error("[CMR] Error en listeners de stage:finish:", eFin);
      }
      if (window.CMR.SaveManager && window.CMR.SaveManager.saveNow) {
        try { window.CMR.SaveManager.saveNow(false); } catch (eSm) {}
      }
    }
  }

  function captureTimingState(out) {
    if (!out) return;
    out.stageTime = stageTime;
    out.currentDistance = currentDistance;
    out.currentProgress = currentProgress;
    out.maxProgressReached = maxProgressReached;
    out.stageRunning = stageRunning;
    out.stageFinished = stageFinished;
    out.s1Trig = !!splitsTriggered.s1;
    out.s2Trig = !!splitsTriggered.s2;
    out.s1Time = splitTimes.s1;
    out.s2Time = splitTimes.s2;
    out.circuitMode = circuitMode;
    out.circuitLap = circuitLap;
    out.circuitTotalLaps = circuitTotalLaps;
    out.circuitLapTime = circuitLapTime;
    out.circuitBestLap = circuitBestLap;
    var ltLen = Math.min(12, circuitLapTimes.length);
    out.lapTimesLen = ltLen;
    for (var i = 0; i < ltLen; i++) out.lapTimes[i] = circuitLapTimes[i];
    out.circuitPassedS1 = circuitPassedS1;
    out.circuitPassedS2 = circuitPassedS2;
    out.circuitPrevSigned = circuitPrevSigned;
    out.circuitCrossCooldown = circuitCrossCooldown;
  }

  function restoreTimingState(snap, previewOnly) {
    if (!snap) return;
    stageTime = snap.stageTime || 0;
    currentDistance = snap.currentDistance || 0;
    currentProgress = snap.currentProgress || 0;
    maxProgressReached = snap.maxProgressReached || 0;
    stageRunning = !!snap.stageRunning;
    stageFinished = !!snap.stageFinished;
    splitsTriggered.s1 = !!snap.s1Trig;
    splitsTriggered.s2 = !!snap.s2Trig;
    splitTimes.s1 = snap.s1Time !== undefined ? snap.s1Time : null;
    splitTimes.s2 = snap.s2Time !== undefined ? snap.s2Time : null;
    circuitMode = !!snap.circuitMode;
    circuitLap = snap.circuitLap !== undefined ? snap.circuitLap : 1;
    circuitTotalLaps = snap.circuitTotalLaps !== undefined ? snap.circuitTotalLaps : circuitTotalLaps;
    circuitLapTime = snap.circuitLapTime || 0;
    circuitBestLap = snap.circuitBestLap !== undefined ? snap.circuitBestLap : null;
    var ltLen = snap.lapTimesLen || 0;
    circuitLapTimes.length = 0;
    for (var i = 0; i < ltLen; i++) circuitLapTimes.push(snap.lapTimes[i]);
    circuitPassedS1 = !!snap.circuitPassedS1;
    circuitPassedS2 = !!snap.circuitPassedS2;
    circuitPrevSigned = snap.circuitPrevSigned !== undefined ? snap.circuitPrevSigned : -1;
    circuitCrossCooldown = snap.circuitCrossCooldown || 0;
    if (!previewOnly) {
      cliffRecoverCooldown = 0;
      finishBrakeTimer = 0;
      stageLoadGrace = 0;
    }

    var isLiveCirc = !!(circuitMode && currentStageDef && (currentStageDef.isCircuit || currentStageDef.closed));
    var dispProg = (isLiveCirc && circuitLap <= 1 && !circuitPassedS1 && currentProgress > 0.85) ? 0 : currentProgress;
    var pctS = Math.min(100, Math.max(0, dispProg * 100)).toFixed(1) + "%";
    var pEl = document.getElementById("cmr-stage-prog-fill");
    var pinEl = document.getElementById("cmr-stage-prog-pin");
    if (pEl) pEl.style.width = pctS;
    if (pinEl) pinEl.style.left = pctS;

    var tg = activeTargets();
    var s1El = document.getElementById("cmr-sec-1");
    var s2El = document.getElementById("cmr-sec-2");
    var s3El = document.getElementById("cmr-sec-3");
    if (s1El) {
      if (isLiveCirc) s1El.className = "stage-prog-sec" + (circuitPassedS1 ? " fast" : "");
      else if (splitsTriggered.s1 && splitTimes.s1 !== null) s1El.className = "stage-prog-sec " + (splitTimes.s1 <= tg.gold * 0.33 ? "fast" : "slow");
      else s1El.className = "stage-prog-sec";
    }
    if (s2El) {
      if (isLiveCirc) s2El.className = "stage-prog-sec" + (circuitPassedS2 ? " fast" : "");
      else if (splitsTriggered.s2 && splitTimes.s2 !== null) s2El.className = "stage-prog-sec " + (splitTimes.s2 <= tg.gold * 0.66 ? "fast" : "slow");
      else s2El.className = "stage-prog-sec";
    }
    if (s3El) {
      if (stageFinished) s3El.className = "stage-prog-sec " + (stageTime <= tg.gold ? "fast" : "slow");
      else s3El.className = "stage-prog-sec";
    }

    var tEl = document.getElementById("hud-time");
    if (tEl) tEl.textContent = formatTime(isLiveCirc ? circuitLapTime : stageTime);
    var lEl = document.getElementById("hud-lap");
    if (lEl && isLiveCirc) lEl.textContent = circuitLap + "/" + circuitTotalLaps;
    var prEl = document.getElementById("hud-progress");
    if (prEl) prEl.textContent = isLiveCirc ? ("VUELTA " + circuitLap + "/" + circuitTotalLaps) : (Math.round(currentProgress * 100) + "%");
  }

  var _circuitStateOut = { isCircuit: false, lap: 1, totalLaps: 1, lapsLeft: 0, passedS1: false, lapTime: 0, bestLap: null, lapTimes: [] };

  function syncVisibilityForCamera(cam) {
    if (!cam || !cam.position) return;
    if (activeTerrainTiles.length > 0) {
      var baseCullR = (window.CMR.VisualFX && window.CMR.VisualFX.getCullRadius) ? window.CMR.VisualFX.getCullRadius()
        : ((window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("cullRadius") || 680) : 680);
      var wCurC = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
      var isAdvC = !!(wCurC && (wCurC.time === "night" || wCurC.precip !== "none" || wCurC.cond === "fog" || wCurC.cond === "storm"));
      var edgeCullR = baseCullR;
      if (isAdvC && window.CMR.Perf && window.CMR.Perf.budget) {
        var farAdvC = window.CMR.Perf.budget("farAdverse");
        if (farAdvC && farAdvC < edgeCullR) edgeCullR = farAdvC;
      }
      var cullR = edgeCullR + 132;
      var cullR2 = cullR * cullR;
      var cpx = cam.position.x, cpz = cam.position.z;
      for (var t = 0; t < activeTerrainTiles.length; t++) {
        var tl = activeTerrainTiles[t];
        var ddx = tl.cx - cpx, ddz = tl.cz - cpz;
        tl.mesh.visible = (ddx * ddx + ddz * ddz) < cullR2;
      }
    }
    if (activeStageCullChunks.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
      window.CMR.SpatialChunks.cullChunks(activeStageCullChunks, null, cam);
    }
    if (activeSceneryCtrl && activeSceneryCtrl.cullForCamera) activeSceneryCtrl.cullForCamera(cam);
    if (activePropsCtrl && activePropsCtrl.cullForCamera) activePropsCtrl.cullForCamera(cam);
    if (activeTapeMgr && activeTapeMgr.cullForCamera) activeTapeMgr.cullForCamera(cam);
    if (activeCmrWorldCtrl && activeCmrWorldCtrl.cullForCamera) activeCmrWorldCtrl.cullForCamera(cam);
    if (activeRuralCtrl && activeRuralCtrl.cullForCamera) activeRuralCtrl.cullForCamera(cam);
    if (activeUrbanCtrl && activeUrbanCtrl.cullForCamera) activeUrbanCtrl.cullForCamera(cam);
    if (activeRoundaboutsCtrl && activeRoundaboutsCtrl.cullForCamera) activeRoundaboutsCtrl.cullForCamera(cam);
    if (activeIconicCtrl && activeIconicCtrl.cullForCamera) activeIconicCtrl.cullForCamera(cam);
  }

  window.CMR.StageManager = {
    loadStage: loadStage,
    loadNextStage: loadNextStage,
    resetStage: resetStage,
    reopenFinishModal: showFinishModal,
    closeFinishModal: closeFinishModal,
    openSelector: openStageModal,
    closeSelector: closeStageModal,
    syncTunnelLights: updateTunnelLights,
    syncVisibilityForCamera: syncVisibilityForCamera,
    getCurrentStageDef: function () { return currentStageDef; },
    getCurrentLoadedId: function () { return currentLoadedId; },
    getStageTime: function () { return stageTime; },
    getProgress: function () { return maxProgressReached; },
    getSplits: function () { return Object.assign({}, splitTimes); },
    isStageFinished: function () { return stageFinished; },
    isFinishModalOpen: function () { return finishModalOpen; },
    isStageModalOpen: function () { return stageModalOpen; },
    captureTimingState: captureTimingState,
    restoreTimingState: restoreTimingState,
    getCircuitState: function () {
      _circuitStateOut.isCircuit = !!(circuitMode && currentStageDef && (currentStageDef.isCircuit || currentStageDef.closed));
      _circuitStateOut.lap = circuitLap;
      _circuitStateOut.totalLaps = circuitTotalLaps;
      _circuitStateOut.lapsLeft = Math.max(0, circuitTotalLaps - circuitLap);
      _circuitStateOut.passedS1 = circuitPassedS1;
      _circuitStateOut.lapTime = circuitLapTime;
      _circuitStateOut.bestLap = circuitBestLap;
      _circuitStateOut.lapTimes = circuitLapTimes;
      return _circuitStateOut;
    }
  };

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    var tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.code === "KeyP") {
      if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
      if (window.CMR.GarageSetup && window.CMR.GarageSetup.isOpen()) return;
      if (window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen()) return;
      toggleStageModal();
    } else if (e.code === "KeyN" && !stageModalOpen && !finishModalOpen) {
      if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
      if (window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen()) return;
      loadNextStage();
    }
  });

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    injectStageStyles();
    injectStageHud();
    // v5.38 — En celular, no construir fi_ss1 detrás de la pantalla de título (usa StudioShowroom):
    // acelera el arranque inicial ~2s y ahorra RAM hasta que el jugador toca Correr!
    var isMobBoot = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    if (!isMobBoot) {
      loadStage("fi_ss1", "day", true);
    }
  });
  window.CMR.Events.on("race:countdownStep", function (ev) {
    if (activeCircuitLights && activeCircuitLights.setLights && ev) {
      activeCircuitLights.setLights(ev.reds || 0, !!ev.green);
    }
  });
  window.CMR.Events.on("engine:frame", onFrame);
})();
