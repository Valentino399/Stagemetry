/* ==========================================================
   CMR 04 PRO v2 — GFX Parte 4: Estelas Volumétricas HD, Sombra
   de Contacto (AO) y Pulido Visual (Optimizado a 60 FPS)
   - Sistema Volumétrico GPU-accelerated en 1 SOLO Draw Call
     (THREE.Points + ShaderMaterial con rotación, tamaño y alpha
     por partícula): genera nubes densas y suaves de nieve, polvo
     de grava, humo de goma y spray de lluvia detrás de las 4 ruedas.
   - Emisor de chispas incandescentes y proyectiles (piedritas/nieve)
     en 1 solo Draw Call adicional.
   - Sombra de Contacto (Ambient Occlusion) proyectada al piso real
     bajo el chasis que se atenúa dinámicamente en los saltos.
   - Halo de luz de freno y reflejo de faros sobre la pista en
     nieve, lluvia y noche + pulido visual del HUD sin penalizar FPS.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var ctxRef = null;
  var MAX_PUFFS = 380;
  var MAX_CHIPS = 180;
  var sprayTick = 0;
  function getActiveMaxPuffs() {
    var b = (window.CMR.Perf && window.CMR.Perf.budget) ? window.CMR.Perf.budget("maxPuffs") : 220;
    return Math.max(40, Math.min(MAX_PUFFS, b || 220));
  }
  function getActiveMaxChips() {
    var b = (window.CMR.Perf && window.CMR.Perf.budget) ? window.CMR.Perf.budget("maxChips") : 120;
    return Math.max(20, Math.min(MAX_CHIPS, b || 120));
  }
  function getMaxPointPx() {
    var b = (window.CMR.Perf && window.CMR.Perf.budget) ? window.CMR.Perf.budget("maxPointPx") : 175;
    return Math.max(90, Math.min(260, b || 175));
  }

  // Buffers del sistema de nubes volumétricas (1 draw call)
  var puffPoints = null;
  var puffMatRef = null;
  var puffPos, puffCol, puffSize, puffAlpha, puffAngle;
  var puffMeta = [];
  var puffCursor = 0;
  var puffsStyleDirty = true;

  // Buffers de chispas / piedritas / copos densos (1 draw call)
  var chipPoints = null;
  var chipPos, chipCol, chipSize, chipAlpha;
  var chipMeta = [];
  var chipCursor = 0;
  var chipsStyleDirty = true;

  // Sombra de contacto (AO) + Halo de freno en piso
  var aoMesh = null;
  var aoMat = null;
  var brakeGroundMesh = null;
  var brakeGroundMat = null;
  var _aoEuler = new THREE.Euler(0, 0, 0, "YXZ");

  // ----------------------------------------------------------
  // 1. Texturas Procedurales Suaves para Nubes y Sombra AO
  // ----------------------------------------------------------
  function createSoftCloudTexture() {
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);

    // Varios lóbulos superpuestos crean una textura orgánica de nube/polvo (nunca un círculo duro)
    var lobes = [
      [64, 64, 46, 0.52],
      [48, 56, 32, 0.36],
      [82, 60, 30, 0.34],
      [58, 80, 30, 0.30],
      [74, 46, 26, 0.28],
      [44, 74, 24, 0.24]
    ];
    for (var i = 0; i < lobes.length; i++) {
      var l = lobes[i];
      var g = ctx.createRadialGradient(l[0], l[1], 2, l[0], l[1], l[2]);
      g.addColorStop(0.0, "rgba(255,255,255," + l[3] + ")");
      g.addColorStop(0.45, "rgba(255,255,255," + (l[3] * 0.55) + ")");
      g.addColorStop(1.0, "rgba(255,255,255,0.0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l[0], l[1], l[2], 0, Math.PI * 2);
      ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createChipTexture() {
    var c = document.createElement("canvas");
    c.width = 32; c.height = 32;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(16, 16, 1, 16, 16, 14);
    g.addColorStop(0.0, "rgba(255,255,255,1.0)");
    g.addColorStop(0.55, "rgba(255,255,255,0.85)");
    g.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }

  function createContactShadowTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 512);

    // Sombra suave elíptica exterior + núcleo oscuro debajo de los bajos y las 4 ruedas
    var gOut = ctx.createRadialGradient(128, 256, 20, 128, 256, 122);
    gOut.addColorStop(0.0, "rgba(4, 7, 14, 0.86)");
    gOut.addColorStop(0.55, "rgba(6, 10, 18, 0.58)");
    gOut.addColorStop(0.82, "rgba(8, 12, 20, 0.22)");
    gOut.addColorStop(1.0, "rgba(8, 12, 20, 0.0)");

    ctx.save();
    ctx.translate(128, 256);
    ctx.scale(1.0, 1.85);
    ctx.fillStyle = gOut;
    ctx.beginPath();
    ctx.arc(0, 0, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Refuerzo oscuro bajo las 4 ruedas
    var wheels = [[56, 128], [200, 128], [56, 384], [200, 384]];
    for (var i = 0; i < wheels.length; i++) {
      var wg = ctx.createRadialGradient(wheels[i][0], wheels[i][1], 4, wheels[i][0], wheels[i][1], 42);
      wg.addColorStop(0, "rgba(2, 4, 10, 0.62)");
      wg.addColorStop(1, "rgba(2, 4, 10, 0.0)");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wheels[i][0], wheels[i][1], 42, 0, Math.PI * 2);
      ctx.fill();
    }

    return new THREE.CanvasTexture(c);
  }

  function createBrakeGlowTexture() {
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0.0, "rgba(255, 42, 34, 0.72)");
    g.addColorStop(0.45, "rgba(255, 25, 20, 0.30)");
    g.addColorStop(1.0, "rgba(255, 10, 10, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  // ----------------------------------------------------------
  // 2. Construcción de ShaderMaterials GPU (1 Draw Call por capa)
  // ----------------------------------------------------------
  function initVolumetricSystems(scene) {
    // A) Nubes volumétricas (polvo, nieve, humo de goma, spray)
    puffPos   = new Float32Array(MAX_PUFFS * 3);
    puffCol   = new Float32Array(MAX_PUFFS * 3);
    puffSize  = new Float32Array(MAX_PUFFS);
    puffAlpha = new Float32Array(MAX_PUFFS);
    puffAngle = new Float32Array(MAX_PUFFS);

    for (var i = 0; i < MAX_PUFFS; i++) {
      puffPos[i * 3 + 1] = -9999;
      puffAlpha[i] = 0;
      puffSize[i] = 1;
      puffMeta.push({
        active: false,
        vx: 0, vy: 0, vz: 0,
        drag: 1.6,
        gravity: 0,
        size0: 1.0,
        grow: 3.0,
        baseAlpha: 0.5,
        life: 0,
        maxLife: 1.0,
        rotSpeed: 0
      });
    }

    var puffGeo = new THREE.BufferGeometry();
    puffGeo.setAttribute("position", new THREE.BufferAttribute(puffPos, 3));
    puffGeo.setAttribute("aColor",   new THREE.BufferAttribute(puffCol, 3));
    puffGeo.setAttribute("aSize",    new THREE.BufferAttribute(puffSize, 1));
    puffGeo.setAttribute("aAlpha",   new THREE.BufferAttribute(puffAlpha, 1));
    puffGeo.setAttribute("aAngle",   new THREE.BufferAttribute(puffAngle, 1));

    var puffMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: createSoftCloudTexture() },
        uScale: { value: window.innerHeight * 0.55 },
        uMaxPointSize: { value: getMaxPointPx() }
      },
      vertexShader: [
        "attribute vec3 aColor;",
        "attribute float aSize;",
        "attribute float aAlpha;",
        "attribute float aAngle;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "varying float vAngle;",
        "uniform float uScale;",
        "uniform float uMaxPointSize;",
        "void main() {",
        "  vColor = aColor;",
        "  vAlpha = aAlpha;",
        "  vAngle = aAngle;",
        "  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);",
        "  gl_PointSize = clamp((aSize * uScale) / max(1.0, -mvPos.z), 0.0, uMaxPointSize);",
        "  gl_Position = projectionMatrix * mvPos;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D uMap;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "varying float vAngle;",
        "void main() {",
        "  if (vAlpha <= 0.005) discard;",
        "  vec2 uv = gl_PointCoord - vec2(0.5);",
        "  float c = cos(vAngle), s = sin(vAngle);",
        "  vec2 ruv = vec2(uv.x * c - uv.y * s, uv.x * s + uv.y * c) + vec2(0.5);",
        "  vec4 tex = texture2D(uMap, ruv);",
        "  float a = tex.a * vAlpha;",
        "  if (a <= 0.005) discard;",
        "  gl_FragColor = vec4(vColor * tex.rgb, a);",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false,
      blending: THREE.NormalBlending
    });

    puffMatRef = puffMat;
    puffPoints = new THREE.Points(puffGeo, puffMat);
    puffPoints.name = "VolumetricPuffsHD";
    puffPoints.frustumCulled = false;
    puffPoints.renderOrder = 15;
    scene.add(puffPoints);

    // B) Chispas incandescentes y proyectiles (grava / terrones de nieve)
    chipPos   = new Float32Array(MAX_CHIPS * 3);
    chipCol   = new Float32Array(MAX_CHIPS * 3);
    chipSize  = new Float32Array(MAX_CHIPS);
    chipAlpha = new Float32Array(MAX_CHIPS);

    for (var j = 0; j < MAX_CHIPS; j++) {
      chipPos[j * 3 + 1] = -9999;
      chipAlpha[j] = 0;
      chipSize[j] = 0.25;
      chipMeta.push({ active: false, vx: 0, vy: 0, vz: 0, gravity: 18, life: 0, maxLife: 0.6, baseAlpha: 1.0 });
    }

    var chipGeo = new THREE.BufferGeometry();
    chipGeo.setAttribute("position", new THREE.BufferAttribute(chipPos, 3));
    chipGeo.setAttribute("aColor",   new THREE.BufferAttribute(chipCol, 3));
    chipGeo.setAttribute("aSize",    new THREE.BufferAttribute(chipSize, 1));
    chipGeo.setAttribute("aAlpha",   new THREE.BufferAttribute(chipAlpha, 1));

    var chipMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: createChipTexture() },
        uScale: { value: window.innerHeight * 0.55 }
      },
      vertexShader: [
        "attribute vec3 aColor;",
        "attribute float aSize;",
        "attribute float aAlpha;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "uniform float uScale;",
        "void main() {",
        "  vColor = aColor;",
        "  vAlpha = aAlpha;",
        "  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);",
        "  gl_PointSize = clamp((aSize * uScale) / max(1.0, -mvPos.z), 0.0, 48.0);",
        "  gl_Position = projectionMatrix * mvPos;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform sampler2D uMap;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  if (vAlpha <= 0.01) discard;",
        "  vec4 tex = texture2D(uMap, gl_PointCoord);",
        "  float a = tex.a * vAlpha;",
        "  if (a <= 0.01) discard;",
        "  gl_FragColor = vec4(vColor, a);",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false
    });

    chipPoints = new THREE.Points(chipGeo, chipMat);
    chipPoints.name = "SparksAndChipsHD";
    chipPoints.frustumCulled = false;
    chipPoints.renderOrder = 16;
    scene.add(chipPoints);

    // C) Sombra de Contacto (Ambient Occlusion) pegada al terreno bajo el auto
    var aoGeo = new THREE.PlaneGeometry(2.65, 5.10);
    aoGeo.rotateX(-Math.PI / 2);
    aoMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3
    });
    aoMesh = new THREE.Mesh(aoGeo, aoMat);
    aoMesh.name = "ContactShadowAO";
    aoMesh.renderOrder = 2;
    scene.add(aoMesh);

    // D) Halo rojo de luces de freno sobre la pista detrás del paragolpes trasero
    var bgGeo = new THREE.PlaneGeometry(3.4, 3.0);
    bgGeo.rotateX(-Math.PI / 2);
    brakeGroundMat = new THREE.MeshBasicMaterial({
      map: createBrakeGlowTexture(),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4
    });
    brakeGroundMesh = new THREE.Mesh(bgGeo, brakeGroundMat);
    brakeGroundMesh.name = "BrakeGroundGlow";
    brakeGroundMesh.renderOrder = 3;
    scene.add(brakeGroundMesh);
    initCrackPool(scene);

    window.addEventListener("resize", function () {
      var sc = window.innerHeight * 0.55;
      if (puffPoints) puffPoints.material.uniforms.uScale.value = sc;
      if (chipPoints) chipPoints.material.uniforms.uScale.value = sc;
    });
  }

  var _wtDefault  = [1.0, 1.0, 1.0];
  var _wtNight    = [0.34, 0.42, 0.58];
  var _wtSunWet   = [0.78, 0.68, 0.64];
  var _wtSunDry   = [1.05, 0.86, 0.72];
  var _wtStorm    = [0.58, 0.64, 0.72];
  var _wtRain     = [0.76, 0.82, 0.88];
  var _wtOvercast = [0.88, 0.90, 0.94];
  // Color de atmósfera para teñir el polvo/nieve de manera natural según el clima
  function getWeatherTint() {
    var w = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    if (!w) return _wtDefault;
    if (w.time === "night") return _wtNight;
    if (w.time === "sunset") return w.precip !== "none" ? _wtSunWet : _wtSunDry;
    if (w.isStorm) return _wtStorm;
    if (w.precip === "rain") return _wtRain;
    if (w.cond === "overcast" || w.cond === "fog") return _wtOvercast;
    return _wtDefault;
  }

  function spawnPuff(x, y, z, vx, vy, vz, r, g, b, size0, grow, alpha, maxLife, drag) {
    var pLvl = (window.CMR.VisualFX && window.CMR.VisualFX.getParticlesLevel) ? window.CMR.VisualFX.getParticlesLevel() : 100;
    if (pLvl <= 0) return;
    if (pLvl < 100 && Math.random() > (pLvl / 100)) return;
    var maxP = getActiveMaxPuffs();
    var i = puffCursor % maxP;
    puffCursor = (i + 1) % maxP;

    var tint = getWeatherTint();
    puffPos[i * 3]     = x;
    puffPos[i * 3 + 1] = y;
    puffPos[i * 3 + 2] = z;

    puffCol[i * 3]     = Math.min(1, r * tint[0]);
    puffCol[i * 3 + 1] = Math.min(1, g * tint[1]);
    puffCol[i * 3 + 2] = Math.min(1, b * tint[2]);

    puffSize[i]  = size0;
    puffAlpha[i] = alpha * 0.25; // fade-in suave
    puffAngle[i] = Math.random() * 6.283;

    var m = puffMeta[i];
    m.active = true;
    m.vx = vx; m.vy = vy; m.vz = vz;
    m.drag = drag !== undefined ? drag : 1.8;
    m.gravity = 0.0;
    m.size0 = size0;
    m.grow = grow;
    m.baseAlpha = alpha;
    m.life = 0.001;
    m.maxLife = maxLife;
    m.rotSpeed = (Math.random() - 0.5) * 1.4;
    puffsStyleDirty = true;
  }

  function spawnChip(x, y, z, vx, vy, vz, r, g, b, size, maxLife, gravity) {
    var pLvl = (window.CMR.VisualFX && window.CMR.VisualFX.getParticlesLevel) ? window.CMR.VisualFX.getParticlesLevel() : 100;
    if (pLvl <= 0) return;
    if (pLvl < 100 && Math.random() > (pLvl / 100)) return;
    var maxC = getActiveMaxChips();
    var i = chipCursor % maxC;
    chipCursor = (i + 1) % maxC;

    chipPos[i * 3]     = x;
    chipPos[i * 3 + 1] = y;
    chipPos[i * 3 + 2] = z;
    chipCol[i * 3]     = r;
    chipCol[i * 3 + 1] = g;
    chipCol[i * 3 + 2] = b;
    chipSize[i]  = size;
    chipAlpha[i] = 1.0;

    var m = chipMeta[i];
    m.active = true;
    m.vx = vx; m.vy = vy; m.vz = vz;
    m.gravity = gravity !== undefined ? gravity : 18.0;
    m.life = 0.001;
    m.maxLife = maxLife;
    m.baseAlpha = 1.0;
    m.flutter = 0;
    m.bounce = 0;
    m.floorY = -9999;
    m.phase = Math.random() * 6.283;
    chipsStyleDirty = true;
    return m;
  }

  // v5.41 — Pool reciclable de decals de grieta para impactos contra rocas/muros de piedra
  var crackPool = [];
  var crackCursor = 0;
  var crackTexCache = null;
  var _ckTarget = new THREE.Vector3();
  var _ckTmpCol = new THREE.Color();

  function getRockCrackTexture() {
    if (crackTexCache) return crackTexCache;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    // Centro de impacto polvoriento oscuro
    var g = ctx.createRadialGradient(64, 64, 2, 64, 64, 30);
    g.addColorStop(0.0, "rgba(18,16,14,0.78)");
    g.addColorStop(0.45, "rgba(42,38,34,0.36)");
    g.addColorStop(1.0, "rgba(42,38,34,0.0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(64, 64, 30, 0, Math.PI * 2); ctx.fill();

    // 7 brazos de grietas irregulares con micro-ramificaciones
    var seed = 17;
    function sr() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    for (var b = 0; b < 7; b++) {
      var ang = (b / 7) * Math.PI * 2 + (sr() - 0.5) * 0.45;
      var len = 34 + sr() * 24;
      var segs = 5;
      var ptsC = [[64, 64]];
      for (var s = 1; s <= segs; s++) {
        var f = s / segs;
        var aNow = ang + (sr() - 0.5) * 0.55;
        ptsC.push([64 + Math.cos(aNow) * len * f, 64 + Math.sin(aNow) * len * f]);
      }
      // Borde claro sutil (polvo de piedra)
      ctx.strokeStyle = "rgba(215,205,190,0.30)";
      ctx.lineWidth = 4.2; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(ptsC[0][0] + 1, ptsC[0][1] + 1);
      for (var s1 = 1; s1 < ptsC.length; s1++) ctx.lineTo(ptsC[s1][0] + 1, ptsC[s1][1] + 1);
      ctx.stroke();
      // Fisura oscura principal
      ctx.strokeStyle = "rgba(16,14,12,0.88)";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(ptsC[0][0], ptsC[0][1]);
      for (var s2 = 1; s2 < ptsC.length; s2++) ctx.lineTo(ptsC[s2][0], ptsC[s2][1]);
      ctx.stroke();
      // Ramificación corta
      if (b % 2 === 0 && ptsC.length > 3) {
        var brA = ang + (b % 4 === 0 ? 0.65 : -0.65);
        var pM = ptsC[2];
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(pM[0], pM[1]);
        ctx.lineTo(pM[0] + Math.cos(brA) * 14, pM[1] + Math.sin(brA) * 14);
        ctx.stroke();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    crackTexCache = tex;
    return tex;
  }

  function initCrackPool(scene) {
    if (!scene || crackPool.length) return;
    var isMobP = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var maxCracks = isMobP ? 14 : 22;
    var geo = new THREE.PlaneGeometry(1.0, 1.0);
    var mat = new THREE.MeshBasicMaterial({
      map: getRockCrackTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -6,
      polygonOffsetUnits: -6,
      side: THREE.DoubleSide
    });
    for (var i = 0; i < maxCracks; i++) {
      var m = new THREE.Mesh(geo, mat);
      m.visible = false;
      m.renderOrder = 4;
      m.frustumCulled = false;
      scene.add(m);
      crackPool.push(m);
    }
  }

  var _ckRay = new THREE.Raycaster();
  var _ckInstMat = new THREE.Matrix4();
  var _ckInvMat = new THREE.Matrix4();
  var _ckNrmMat = new THREE.Matrix3();
  var _ckProbeMesh = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  var _ckOrigW = new THREE.Vector3(), _ckDirW = new THREE.Vector3();
  var _ckOrigL = new THREE.Vector3(), _ckDirL = new THREE.Vector3();
  var _ckHitW = new THREE.Vector3(), _ckNrmW = new THREE.Vector3();
  var _ckTanU = new THREE.Vector3(), _ckTanV = new THREE.Vector3();
  var _ckUpRef = new THREE.Vector3(0, 1, 0);
  var _ckAltRef = new THREE.Vector3(1, 0, 0);
  var _ckCornerO = new THREE.Vector3();

  function raycastSingleInstance(instMesh, idx, origW, dirW, maxDist) {
    instMesh.getMatrixAt(idx, _ckInstMat);
    _ckInvMat.copy(_ckInstMat).invert();
    _ckOrigL.copy(origW).applyMatrix4(_ckInvMat);
    _ckDirL.copy(dirW).transformDirection(_ckInvMat).normalize();
    _ckRay.set(_ckOrigL, _ckDirL);
    _ckRay.near = 0.01;
    _ckRay.far = maxDist * 1.4;
    _ckProbeMesh.geometry = instMesh.geometry;
    var hits = _ckRay.intersectObject(_ckProbeMesh, false);
    if (!hits || !hits.length || !hits[0].face) return null;
    var h = hits[0];
    _ckHitW.copy(h.point).applyMatrix4(_ckInstMat);
    var distW = _ckHitW.distanceTo(origW);
    if (distW > maxDist) return null;
    _ckNrmMat.getNormalMatrix(_ckInstMat);
    _ckNrmW.copy(h.face.normal).applyMatrix3(_ckNrmMat).normalize();
    if (_ckNrmW.dot(dirW) > 0) _ckNrmW.negate();
    return { dist: distW, point: _ckHitW.clone(), normal: _ckNrmW.clone() };
  }

  function spawnRockCrack(data, normal, speed, obs) {
    if (!crackPool.length || !data || !data.pos || !normal) return;
    if (obs === "small_rock") return; // Evitar decals flotando en piedras chicas low-poly

    var pos = data.pos;
    var nx = normal.x || 0, ny = normal.y || 0, nz = normal.z || 0;
    var nl = Math.hypot(nx, ny, nz) || 1.0;
    nx /= nl; ny /= nl; nz /= nl;

    var placeX = pos.x, placeY = pos.y, placeZ = pos.z;
    var sz = Math.min(0.68, 0.38 + speed * 0.016);

    if (obs === "stonewall") {
      var col = data.collider;
      if (!col || col.kind !== "segment") return;
      var sdx = col.x2 - col.x1, sdz = col.z2 - col.z1;
      var segLen = Math.hypot(sdx, sdz);
      if (segLen < 2.2) return;
      var sDirX = sdx / segLen, sDirZ = sdz / segLen;
      // Solo caras laterales planas del muro (nunca tapas/esquinas!)
      if (Math.abs(nx * sDirX + nz * sDirZ) > 0.25) return;
      var proj = (pos.x - col.x1) * sDirX + (pos.z - col.z1) * sDirZ;
      if (proj < 0.72 || (segLen - proj) < 0.72) return; // Evitar sobresalir en los bordes del muro!
      sz = Math.min(0.58, 0.36 + speed * 0.014, (Math.min(proj, segLen - proj) - 0.12) * 1.4);
      if (sz < 0.30) return;
      placeX = pos.x + nx * 0.036;
      placeY = pos.y + ny * 0.036;
      placeZ = pos.z + nz * 0.036;
    } else {
      // Roca: raycast exacto en espacio local sobre la instancia golpeada + chequeo de 4 esquinas (0 grietas flotando!)
      var parts = data.parts || (data.meta && data.meta.parts) || null;
      if (!parts || !parts.length) return;
      var part = parts[0];
      if (!part || !part.mesh || !part.mesh.isInstancedMesh || !part.mesh.geometry) return;

      _ckDirW.set(-nx, -ny, -nz).normalize();
      _ckOrigW.set(pos.x + nx * 1.6, pos.y + ny * 1.6, pos.z + nz * 1.6);
      var cHit = raycastSingleInstance(part.mesh, part.index, _ckOrigW, _ckDirW, 4.2);
      if (!cHit) return;

      nx = cHit.normal.x; ny = cHit.normal.y; nz = cHit.normal.z;
      _ckTanU.crossVectors(cHit.normal, Math.abs(ny) > 0.9 ? _ckAltRef : _ckUpRef).normalize();
      _ckTanV.crossVectors(cHit.normal, _ckTanU).normalize();
      _ckDirW.set(-nx, -ny, -nz);

      var fits = false;
      var tries = [sz, sz * 0.68];
      for (var ti = 0; ti < tries.length && !fits; ti++) {
        var rChk = tries[ti] * 0.36;
        if (tries[ti] < 0.28) break;
        var okCorners = 0;
        for (var su = -1; su <= 1; su += 2) {
          for (var sv = -1; sv <= 1; sv += 2) {
            _ckCornerO.copy(cHit.point)
              .addScaledVector(cHit.normal, 0.65)
              .addScaledVector(_ckTanU, su * rChk)
              .addScaledVector(_ckTanV, sv * rChk);
            var hC = raycastSingleInstance(part.mesh, part.index, _ckCornerO, _ckDirW, 1.35);
            if (hC && Math.abs(hC.dist - 0.65) < 0.24) okCorners++;
          }
        }
        if (okCorners === 4) { sz = tries[ti]; fits = true; }
      }
      if (!fits) return;

      var offR = 0.032 + (crackCursor % 4) * 0.003;
      placeX = cHit.point.x + nx * offR;
      placeY = cHit.point.y + ny * offR;
      placeZ = cHit.point.z + nz * offR;
    }

    var m = crackPool[crackCursor];
    crackCursor = (crackCursor + 1) % crackPool.length;
    m.position.set(placeX, placeY, placeZ);
    _ckTarget.set(placeX + nx, placeY + ny, placeZ + nz);
    m.up.set(0, 1, 0);
    m.lookAt(_ckTarget);
    m.rotateZ(Math.random() * Math.PI * 2);
    m.scale.set(sz, sz, 1);
    m.visible = true;
  }

  var _scSnow   = [0.96, 0.98, 1.00];
  var _scRainTm = [0.78, 0.86, 0.94];
  var _scRainMd = [0.32, 0.22, 0.13];
  var _scTarmac = [0.80, 0.83, 0.88];
  var _scGrass  = [0.46, 0.44, 0.28];
  var _scGravel = [0.76, 0.56, 0.34];
  var _defaultUp = new THREE.Vector3(0, 1, 0);

  // Paleta de nubes diferenciada por superficie (grava marrón, nieve blanca, asfalto humo gris, lluvia spray)
  function surfaceCloudColor(surfId, isRain) {
    var wSf = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isSnowWeather = !!(wSf && wSf.surfaceMode === "snow");
    if (isSnowWeather) return _scSnow;
    if (isRain && surfId === "tarmac") return _scRainTm;
    if (isRain && (surfId === "gravel" || surfId === "grass" || surfId === "snow")) return _scRainMd;
    if (surfId === "snow") return _scSnow;
    if (surfId === "tarmac") return _scTarmac;
    if (surfId === "grass")  return _scGrass;
    return _scGravel;
  }

  // ----------------------------------------------------------
  // 3. Eventos Físicos (Impactos, Aterrizajes, Bottom-Out)
  // ----------------------------------------------------------
  function onImpact(data) {
    if (!data || !data.pos) return;
    var obs = data.obstacleType || "rock";
    var n = data.normal || _defaultUp;
    var spd = data.speed || 8;
    var count = Math.min(28, Math.floor(8 + spd * 1.3));

    if (data.soft || obs === "cone" || obs === "stake" || obs === "sign" || obs === "delineator") {
      var nSoft = (obs === "sign") ? 5 : 3;
      for (var si = 0; si < nSoft; si++) {
        spawnPuff(
          data.pos.x + (Math.random() - 0.5) * 0.5,
          data.pos.y + 0.1 + Math.random() * 0.25,
          data.pos.z + (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 2.2, 0.8 + Math.random() * 1.4, (Math.random() - 0.5) * 2.2,
          0.72, 0.66, 0.56, 0.45, 1.4, 0.34, 0.45 + Math.random() * 0.25, 1.2
        );
      }
      return;
    }

    if (obs === "snowbank") {
      // Explosión de nube densa de nieve al rozar el banco lateral
      for (var i = 0; i < 14; i++) {
        spawnPuff(
          data.pos.x + (Math.random() - 0.5) * 0.9,
          data.pos.y + 0.25 + Math.random() * 0.5,
          data.pos.z + (Math.random() - 0.5) * 0.9,
          n.x * (2.5 + Math.random() * 4.5) + (Math.random() - 0.5) * 3.5,
          1.4 + Math.random() * 2.8,
          n.z * (2.5 + Math.random() * 4.5) + (Math.random() - 0.5) * 3.5,
          0.95, 0.98, 1.0,
          1.4 + Math.random() * 0.8, 3.8, 0.65, 0.85 + Math.random() * 0.45, 2.2
        );
      }
      return;
    }

    var meta = data.meta || null;
    var wIdNow = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";

    if (obs === "tree") {
      // v5.41 — Árboles: hojas cayendo desde la copa (o nieve en invierno/Suecia) + astillas de corteza (CERO chispas!)
      var wTr = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
      var isSnowTree = !!(wTr && wTr.surfaceMode === "snow") || (meta && (meta.propType === "snowPine" || meta.countryId === "sweden"));
      var isBareTree = !!(meta && meta.propType === "bareTree");
      var scT = (meta && meta.scale) ? meta.scale : 1.0;
      var oxT = (data.obsX !== undefined) ? data.obsX : data.pos.x;
      var ozT = (data.obsZ !== undefined) ? data.obsZ : data.pos.z;
      var baseYT = (meta && meta.y !== undefined) ? meta.y : (data.pos.y - 0.6);

      var lr = 0.24, lg = 0.48, lb = 0.16;
      if (meta && meta.color !== undefined) {
        _ckTmpCol.setHex(meta.color);
        lr = _ckTmpCol.r; lg = _ckTmpCol.g; lb = _ckTmpCol.b;
      }

      // Astillas de corteza a la altura del paragolpes
      var nBark = Math.min(14, Math.floor(5 + spd * 0.65));
      for (var bk = 0; bk < nBark; bk++) {
        var bm = spawnChip(
          data.pos.x + (Math.random() - 0.5) * 0.4,
          data.pos.y + 0.15 + Math.random() * 0.45,
          data.pos.z + (Math.random() - 0.5) * 0.4,
          n.x * (2.2 + Math.random() * 5.2) + (Math.random() - 0.5) * 4.5,
          1.4 + Math.random() * 3.8,
          n.z * (2.2 + Math.random() * 5.2) + (Math.random() - 0.5) * 4.5,
          0.34, 0.24, 0.15,
          0.20 + Math.random() * 0.14,
          0.55 + Math.random() * 0.45,
          20.0
        );
        if (bm) { bm.bounce = 0.25; bm.floorY = baseYT + 0.05; }
      }

      // Lluvia de hojas / agujas de pino / nieve desde la copa
      if (!isBareTree || isSnowTree) {
        var nLeaves = Math.min(34, Math.floor(14 + spd * 1.4));
        var spreadR = 1.65 * scT;
        for (var lv = 0; lv < nLeaves; lv++) {
          var angL = Math.random() * Math.PI * 2;
          var radL = Math.sqrt(Math.random()) * spreadR;
          var useSnow = isSnowTree && (Math.random() < 0.72);
          var jit = 0.85 + Math.random() * 0.30;
          var lm = spawnChip(
            oxT + Math.cos(angL) * radL,
            baseYT + (2.9 + Math.random() * 2.6) * scT,
            ozT + Math.sin(angL) * radL,
            -n.x * (0.4 + Math.random() * 1.8) + (Math.random() - 0.5) * 2.8,
            -0.3 + Math.random() * 1.4,
            -n.z * (0.4 + Math.random() * 1.8) + (Math.random() - 0.5) * 2.8,
            useSnow ? 0.94 : Math.min(1, lr * jit),
            useSnow ? 0.97 : Math.min(1, lg * jit),
            useSnow ? 1.00 : Math.min(1, lb * jit),
            useSnow ? (0.30 + Math.random() * 0.22) : (0.24 + Math.random() * 0.16),
            1.45 + Math.random() * 1.35,
            useSnow ? 6.2 : (2.1 + Math.random() * 1.4)
          );
          if (lm) {
            lm.flutter = useSnow ? 0.45 : (1.9 + Math.random() * 1.6);
            lm.floorY = baseYT + 0.04;
            lm.bounce = 0.0;
          }
        }
        if (isSnowTree) {
          for (var spN = 0; spN < 5; spN++) {
            spawnPuff(
              oxT + (Math.random() - 0.5) * spreadR,
              baseYT + (3.2 + Math.random() * 1.8) * scT,
              ozT + (Math.random() - 0.5) * spreadR,
              (Math.random() - 0.5) * 1.8, -0.8 - Math.random() * 1.2, (Math.random() - 0.5) * 1.8,
              0.95, 0.98, 1.0, 1.1, 2.2, 0.48, 0.95 + Math.random() * 0.4, 1.8
            );
          }
        }
      }
      return;
    }

    if (obs === "rock" || obs === "small_rock" || obs === "stonewall") {
      // v5.41 — Rocas / muros: mini piedras que rebotan + polvo + grieta en el punto de impacto!
      var rr = 0.58, rg = 0.55, rb = 0.50;
      if (meta && meta.color !== undefined) {
        _ckTmpCol.setHex(meta.color);
        rr = _ckTmpCol.r; rg = _ckTmpCol.g; rb = _ckTmpCol.b;
      }
      var nPeb = Math.min(24, Math.floor(8 + spd * 1.2));
      var flY = data.pos.y - 0.35;
      for (var pk = 0; pk < nPeb; pk++) {
        var pj = 0.72 + Math.random() * 0.38;
        var pm = spawnChip(
          data.pos.x + (Math.random() - 0.5) * 0.45,
          data.pos.y + 0.1 + Math.random() * 0.45,
          data.pos.z + (Math.random() - 0.5) * 0.45,
          n.x * (2.6 + Math.random() * 6.8) + (Math.random() - 0.5) * 5.8,
          1.8 + Math.random() * 4.8,
          n.z * (2.6 + Math.random() * 6.8) + (Math.random() - 0.5) * 5.8,
          Math.min(1, rr * pj), Math.min(1, rg * pj), Math.min(1, rb * pj),
          0.22 + Math.random() * 0.22,
          0.75 + Math.random() * 0.70,
          24.0
        );
        if (pm) { pm.bounce = 0.34; pm.floorY = flY; }
      }
      var nDust = Math.min(10, Math.floor(4 + spd * 0.45));
      for (var dk = 0; dk < nDust; dk++) {
        spawnPuff(
          data.pos.x + n.x * 0.18 + (Math.random() - 0.5) * 0.5,
          data.pos.y + 0.2 + Math.random() * 0.35,
          data.pos.z + n.z * 0.18 + (Math.random() - 0.5) * 0.5,
          n.x * (1.2 + Math.random() * 2.6) + (Math.random() - 0.5) * 2.2,
          0.6 + Math.random() * 1.6,
          n.z * (1.2 + Math.random() * 2.6) + (Math.random() - 0.5) * 2.2,
          Math.min(1, rr * 1.12), Math.min(1, rg * 1.10), Math.min(1, rb * 1.05),
          0.75 + Math.random() * 0.45, 2.2, 0.44, 0.65 + Math.random() * 0.35, 1.9
        );
      }
      if (spd >= 3.8) {
        spawnRockCrack(data, n, spd, obs);
      }
      // 2-3 chispas tenues solo en impactos muy fuertes (chapa raspando piedra)
      if (spd > 18.0) {
        for (var sk = 0; sk < 3; sk++) {
          spawnChip(
            data.pos.x, data.pos.y + 0.25, data.pos.z,
            n.x * (4 + Math.random() * 6) + (Math.random() - 0.5) * 5,
            2.0 + Math.random() * 4.0,
            n.z * (4 + Math.random() * 6) + (Math.random() - 0.5) * 5,
            1.0, 0.76, 0.32, 0.20, 0.28, 19.0
          );
        }
      }
      return;
    }

    if (obs === "wood" || obs === "tent" || obs === "building") {
      var nWd = Math.min(12, Math.floor(4 + spd * 0.6));
      var isWd = (obs === "wood");
      for (var wk = 0; wk < nWd; wk++) {
        spawnChip(
          data.pos.x + (Math.random() - 0.5) * 0.4,
          data.pos.y + 0.15 + Math.random() * 0.4,
          data.pos.z + (Math.random() - 0.5) * 0.4,
          n.x * (2.0 + Math.random() * 4.5) + (Math.random() - 0.5) * 4.0,
          1.2 + Math.random() * 3.0,
          n.z * (2.0 + Math.random() * 4.5) + (Math.random() - 0.5) * 4.0,
          isWd ? 0.46 : 0.72, isWd ? 0.32 : 0.68, isWd ? 0.19 : 0.62,
          0.22 + Math.random() * 0.14, 0.55 + Math.random() * 0.35, 19.0
        );
      }
      return;
    }

    // Chispas brillantes contra guardarrails / postes metálicos / vehículos
    for (var k = 0; k < count; k++) {
      var bright = Math.random() > 0.35;
      spawnChip(
        data.pos.x + (Math.random() - 0.5) * 0.5,
        data.pos.y + 0.2 + Math.random() * 0.4,
        data.pos.z + (Math.random() - 0.5) * 0.5,
        n.x * (4 + Math.random() * 9) + (Math.random() - 0.5) * 8,
        2.5 + Math.random() * 6.5,
        n.z * (4 + Math.random() * 9) + (Math.random() - 0.5) * 8,
        1.0, bright ? 0.86 : 0.52, bright ? 0.38 : 0.10,
        bright ? 0.22 : 0.32,
        0.35 + Math.random() * 0.40,
        19.0
      );
    }
  }

  function onLanding(data) {
    if (!ctxRef || !ctxRef.physics) return;
    var phys = ctxRef.physics;
    var surfId = phys.surface ? phys.surface.id : "gravel";
    var wLn = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isRain = !!(wLn && wLn.surfaceMode === "rain");
    var col = surfaceCloudColor(surfId, isRain);
    var force = (data && data.force) ? data.force : 6;
    var count = Math.min(20, Math.floor(8 + force * 1.0));

    for (var i = 0; i < count; i++) {
      var ang = (i / count) * Math.PI * 2 + Math.random() * 0.3;
      var spd = 2.6 + Math.random() * 3.8;
      spawnPuff(
        phys.pos.x + Math.cos(ang) * 1.1,
        phys.pos.y - 0.32,
        phys.pos.z + Math.sin(ang) * 1.4,
        Math.cos(ang) * spd + phys.vel.x * 0.2,
        0.6 + Math.random() * 1.4,
        Math.sin(ang) * spd + phys.vel.z * 0.2,
        col[0], col[1], col[2],
        1.3 + Math.random() * 0.6, 3.6, 0.55, 0.80 + Math.random() * 0.4, 2.5
      );
    }
  }

  // ----------------------------------------------------------
  // 4. Loop Principal (Emisión por Rueda + Sombra AO + Integración)
  // ----------------------------------------------------------
  var emitAccum = 0;

  function onFrame(payload) {
    if (!puffPoints || !payload || !payload.physics) return;
    var dt = payload.dt;
    var phys = payload.physics;
    var input = payload.input;
    var trackInfo = payload.trackInfo;

    var qual = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
    var emitScale = (window.CMR.VisualFX && window.CMR.VisualFX.getParticleEmitScale) ? window.CMR.VisualFX.getParticleEmitScale() : ((qual === "LOW") ? 0.35 : (qual === "MEDIUM" ? 0.68 : 1.0));
    if (window.CMR.Perf && window.CMR.Perf.getDynamicParticleScale) {
      emitScale *= window.CMR.Perf.getDynamicParticleScale();
    }
    if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
      onFrame._ssSkip = !onFrame._ssSkip;
      emitScale *= onFrame._ssSkip ? 0.0 : 0.40;
    }
    var wFr = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isRain = !!(wFr && wFr.surfaceMode === "rain");
    var sinH = Math.sin(phys.heading), cosH = Math.cos(phys.heading);

    // 1. Sombra de Contacto (AO) pegada al terreno real bajo el chasis
    if (aoMesh && trackInfo) {
      var groundY = trackInfo.elevation;
      var heightAbove = Math.max(0, (phys.pos.y - 0.55) - groundY);
      aoMesh.position.set(phys.pos.x, groundY + 0.075, phys.pos.z);
      _aoEuler.set(phys.pitch * 0.85, phys.heading, phys.roll * 0.85, "YXZ");
      aoMesh.quaternion.setFromEuler(_aoEuler);

      // En saltos, la sombra se expande ligeramente y se vuelve más translúcida
      var airFade = Math.max(0.10, 1.0 - heightAbove * 0.38);
      var airGrow = 1.0 + heightAbove * 0.16;
      aoMesh.scale.set(airGrow, 1, airGrow);
      aoMat.opacity = 0.72 * airFade;
    }

    // 2. Halo rojo de freno proyectado sobre la pista detrás del auto
    if (brakeGroundMesh && trackInfo) {
      var braking = input.brake > 0.12 || input.handbrake > 0.12;
      var isNightB = !!(wFr && wFr.time === "night");
      var envBoost = isNightB ? 1.0 : ((isRain || phys.surface.id === "snow") ? 0.55 : 0.28);
      var targetOp = braking ? (0.65 * envBoost) : (isNightB ? 0.18 : 0.0);
      brakeGroundMat.opacity += (targetOp - brakeGroundMat.opacity) * Math.min(1, dt * 14);
      if (brakeGroundMat.opacity > 0.01) {
        brakeGroundMesh.visible = true;
        brakeGroundMesh.position.set(
          phys.pos.x - sinH * 2.45,
          trackInfo.elevation + 0.085,
          phys.pos.z - cosH * 2.45
        );
        brakeGroundMesh.rotation.set(0, phys.heading, 0);
      } else {
        brakeGroundMesh.visible = false;
      }
    }

    // 3. Emisión de estelas volumétricas densas desde las 4 ruedas + Vados de Agua + Cero polvo en puentes!
    var onBridge = !!(phys.inBridge || (trackInfo && trackInfo.inBridge));
    var fordDepth = (phys.fordDepth || (trackInfo && trackInfo.fordDepth) || 0);
    var inFord = (fordDepth > 0.04);

    // 3A-0. SALPICADURAS INTENSAS EN CHARCOS DE AGUA Y BARRO (por rueda en tiempo real!)
    if (!inFord && phys.grounded && phys.speedKmh > 12 && phys.wheels) {
      var pSpdNorm = Math.min(1.0, phys.speedKmh / 110.0);
      var pRightX = cosH, pRightZ = -sinH;
      for (var pw = 0; pw < phys.wheels.length; pw++) {
        var wP = phys.wheels[pw];
        if (!wP.contact || !wP.inPuddle || wP.puddleDepth < 0.025) continue;
        var isMudP = (wP.puddleType === "mud");
        var sideSign = (wP.localAttach.x > 0) ? 1 : -1;
        var outLat = (2.6 + pSpdNorm * 6.0 + Math.random() * 2.2) * sideSign;
        var upV = 2.0 + pSpdNorm * 3.8 + Math.random() * 1.6;
        var wxP = wP.worldContact.x, wyP = wP.worldContact.y + 0.12, wzP = wP.worldContact.z;

        spawnPuff(
          wxP, wyP, wzP,
          pRightX * outLat + phys.vel.x * 0.28,
          upV,
          pRightZ * outLat + phys.vel.z * 0.28,
          isMudP ? 0.34 : 0.90, isMudP ? 0.23 : 0.95, isMudP ? 0.13 : 1.00,
          0.72 + pSpdNorm * 0.85, 4.0 + pSpdNorm * 2.2,
          Math.min(0.84, (isMudP ? 0.65 : 0.55) + pSpdNorm * 0.28),
          0.48 + Math.random() * 0.30, 1.8
        );

        for (var ch = 0; ch < 2; ch++) {
          spawnChip(
            wxP, wyP + 0.06, wzP,
            pRightX * (outLat * (1.1 + Math.random() * 0.4)) + phys.vel.x * 0.32 - sinH * 1.8,
            upV * (1.15 + Math.random() * 0.4),
            pRightZ * (outLat * (1.1 + Math.random() * 0.4)) + phys.vel.z * 0.32 - cosH * 1.8,
            isMudP ? 0.28 : 0.94, isMudP ? 0.18 : 0.97, isMudP ? 0.10 : 1.00,
            isMudP ? (0.20 + Math.random() * 0.14) : (0.18 + Math.random() * 0.14),
            0.42 + Math.random() * 0.28,
            18.5
          );
        }
      }
    }

    // 3A-1. ESTELA EXTRA DE NIEVE ACUMULADA EN TORMENTA DE NIEVE (en cualquier país fuera de túnel/puente!)
    var isSnowStormNow = !!(wFr && wFr.surfaceMode === "snow");
    if (isSnowStormNow && !inFord && !onBridge && phys.grounded && phys.speedKmh > 28 && Math.random() < (0.55 * emitScale)) {
      var snSpd = Math.min(1.0, phys.speedKmh / 135.0);
      spawnPuff(
        phys.pos.x - sinH * 1.95 + (Math.random() - 0.5) * 1.25,
        phys.pos.y - 0.16,
        phys.pos.z - cosH * 1.95 + (Math.random() - 0.5) * 1.25,
        phys.vel.x * 0.20 + (Math.random() - 0.5) * 2.6,
        0.85 + snSpd * 1.35 + Math.random() * 0.65,
        phys.vel.z * 0.20 + (Math.random() - 0.5) * 2.6,
        0.95, 0.97, 1.00,
        1.25 + snSpd * 0.95, 4.8 + snSpd * 2.0,
        0.34 + snSpd * 0.28, 0.72 + Math.random() * 0.38, 2.0
      );
    }

    // 3A. CORTINA DE SALPICADURAS DE AGUA BLANCA EN VADOS (a ambos costados del auto!)
    if (inFord && phys.grounded && phys.speedKmh > 10) {
      var spdNormW = Math.min(1.0, phys.speedKmh / 95.0);
      var rightX = cosH, rightZ = -sinH;
      var burstN = Math.max(1, Math.round((2 + spdNormW * 5) * emitScale));
      for (var wb = 0; wb < burstN; wb++) {
        var sideW = (wb % 2 === 0) ? 1 : -1;
        var latSpd = (3.8 + spdNormW * 7.8 + Math.random() * 2.8) * sideW;
        var upSpd  = 2.6 + spdNormW * 4.8 + Math.random() * 2.2;
        var sx = phys.pos.x + rightX * sideW * 1.05 + sinH * (Math.random() - 0.35) * 1.8;
        var sz = phys.pos.z + rightZ * sideW * 1.05 + cosH * (Math.random() - 0.35) * 1.8;
        var sy = (trackInfo ? trackInfo.elevation : phys.pos.y - 0.35) + 0.18;

        spawnPuff(
          sx, sy, sz,
          rightX * latSpd + phys.vel.x * 0.25,
          upSpd,
          rightZ * latSpd + phys.vel.z * 0.25,
          0.92, 0.96, 1.00,
          0.95 + spdNormW * 0.95, 4.6 + spdNormW * 2.4,
          Math.min(0.82, (0.48 + spdNormW * 0.34) * Math.min(1.0, fordDepth * 1.4)),
          0.55 + Math.random() * 0.38, 1.6
        );

        // Gotas nítidas blancas proyectadas en arco hacia afuera
        spawnChip(
          sx, sy + 0.15, sz,
          rightX * (latSpd * 1.25) + phys.vel.x * 0.32,
          upSpd * 1.35,
          rightZ * (latSpd * 1.25) + phys.vel.z * 0.32,
          0.94, 0.97, 1.0,
          0.24 + Math.random() * 0.16,
          0.48 + Math.random() * 0.28,
          17.5
        );
      }
    }

    emitAccum += dt * 60 * emitScale;
    if (emitAccum >= 1.0 && phys.speedKmh > 10 && !inFord) {
      emitAccum -= 1.0;

      for (var w = 0; w < phys.wheels.length; w++) {
        var wh = phys.wheels[w];
        if (!wh.contact || !wh.surface) continue;
        var sId = onBridge ? "tarmac" : wh.surface.id;
        var slip = wh.combinedSlip || 0;
        var isRear = !wh.isFront;

        var driftFactor = Math.min(1.0, Math.abs(phys.slipAngleDeg || 0) / 16.0);
        var accelBoost = (input.throttle > 0.65 && phys.speedKmh < 125) ? 0.35 : 0.0;
        var brakingLock = (input.brake > 0.65 && phys.speedKmh > 35) ? 0.45 : 0.0;

        // Asfalto: humo gris al derrapar, frenar fuerte o tirar freno de mano; Grava/Nieve: continuo + boost por drift y gas!
        var shouldEmit = false;
        if (sId === "tarmac" && !isRain) {
          shouldEmit = (driftFactor > 0.38 || slip > 0.22 || brakingLock > 0 || (isRear && input.handbrake > 0.14));
        } else {
          shouldEmit = isRear || driftFactor > 0.25 || slip > 0.18 || phys.speedKmh > 38;
        }
        if (!shouldEmit) continue;

        var spdNorm = Math.min(1.0, phys.speedKmh / 145);
        var col = surfaceCloudColor(sId, isRain);
        var density = (sId === "snow" ? 0.58 : (sId === "gravel" ? 0.52 : (isRain ? 0.40 : 0.54)));
        var alpha = density * (0.42 + spdNorm * 0.38 + driftFactor * 0.45 + accelBoost + brakingLock * 0.35);
        var size0 = (isRear ? 1.18 : 0.80) + spdNorm * 0.60 + driftFactor * 0.65 + slip * 0.45;

        // Velocidad inicial: expulsada hacia atrás y ligeramente arriba por el dibujo de la cubierta
        var kickBack = 1.6 + phys.speedMs * 0.14;
        var pvx = -sinH * kickBack + phys.vel.x * 0.24 + (Math.random() - 0.5) * 2.4;
        var pvy = 0.55 + spdNorm * 1.15 + slip * 0.75 + Math.random() * 0.5;
        var pvz = -cosH * kickBack + phys.vel.z * 0.24 + (Math.random() - 0.5) * 2.4;

        spawnPuff(
          wh.worldContact.x - sinH * 0.35 + (Math.random() - 0.5) * 0.28,
          wh.worldContact.y + 0.18,
          wh.worldContact.z - cosH * 0.35 + (Math.random() - 0.5) * 0.28,
          pvx, pvy, pvz,
          col[0], col[1], col[2],
          size0,
          (sId === "snow" ? 4.4 : 3.6) + spdNorm * 1.6,
          Math.min(0.72, alpha),
          0.65 + Math.random() * 0.55,
          1.9
        );

        // En grava o nieve a alta velocidad, sumar terrones/piedritas oscuras o copos nítidos
        if (isRear && (sId === "gravel" || sId === "snow" || isSnowStormNow || isRain) && Math.random() < (isRain ? (0.48 + slip * 0.40) : (0.35 + slip * 0.45))) {
          var isSnowChip = isSnowStormNow || (sId === "snow" && !isRain);
          var isMudChip  = isRain && sId !== "tarmac";
          spawnChip(
            wh.worldContact.x, wh.worldContact.y + 0.12, wh.worldContact.z,
            -sinH * (3.5 + phys.speedMs * 0.28) + (Math.random() - 0.5) * 3.4,
            2.2 + Math.random() * 3.4,
            -cosH * (3.5 + phys.speedMs * 0.28) + (Math.random() - 0.5) * 3.4,
            isSnowChip ? 0.96 : (isMudChip ? 0.24 : (isRain ? 0.84 : 0.38)),
            isSnowChip ? 0.98 : (isMudChip ? 0.16 : (isRain ? 0.90 : 0.27)),
            isSnowChip ? 1.00 : (isMudChip ? 0.09 : (isRain ? 0.96 : 0.15)),
            isSnowChip ? 0.26 : (isMudChip ? 0.22 : 0.18),
            0.42 + Math.random() * 0.32,
            20.0
          );
        }
      }

      // Nube extra de rebufo central en nieve/grava a alta velocidad (> 65 km/h)
      if (phys.grounded && !onBridge && phys.speedKmh > 65 && (phys.surface.id === "snow" || phys.surface.id === "gravel")) {
        var c2 = surfaceCloudColor(phys.surface.id, isRain);
        spawnPuff(
          phys.pos.x - sinH * 2.15 + (Math.random() - 0.5) * 1.1,
          phys.pos.y - 0.18,
          phys.pos.z - cosH * 2.15 + (Math.random() - 0.5) * 1.1,
          phys.vel.x * 0.18 + (Math.random() - 0.5) * 2.8,
          0.95 + Math.random() * 1.2,
          phys.vel.z * 0.18 + (Math.random() - 0.5) * 2.8,
          c2[0], c2[1], c2[2],
          1.65, 5.2, 0.46, 0.95 + Math.random() * 0.45, 2.2
        );
      }

      // SPRAY DE AGUA PULVERIZADA EN LLUVIA SOBRE ASFALTO MOJADO (throttled ~30 Hz y grow moderado para menor overdraw)
      sprayTick = (sprayTick + 1) & 1;
      if (phys.grounded && isRain && phys.speedKmh > 52 && sprayTick === 0) {
        var rainSpdF = Math.min(1.0, (phys.speedKmh - 65.0) / 95.0);
        var rRightX = cosH, rRightZ = -sinH;
        var isWetTarmac = (phys.surface.id === "tarmac" || onBridge);
        var spR = isWetTarmac ? 0.84 : 0.38;
        var spG = isWetTarmac ? 0.90 : 0.28;
        var spB = isWetTarmac ? 0.96 : 0.18;
        // 1. Pluma central del difusor trasero
        spawnPuff(
          phys.pos.x - sinH * 2.25 + (Math.random() - 0.5) * 0.85,
          phys.pos.y - 0.14 + Math.random() * 0.24,
          phys.pos.z - cosH * 2.25 + (Math.random() - 0.5) * 0.85,
          phys.vel.x * 0.34 - sinH * (2.8 + rainSpdF * 5.0) + (Math.random() - 0.5) * 2.0,
          1.15 + rainSpdF * 2.0 + Math.random() * 0.75,
          phys.vel.z * 0.34 - cosH * (2.8 + rainSpdF * 5.0) + (Math.random() - 0.5) * 2.0,
          spR, spG, spB,
          1.10 + rainSpdF * 0.95, 3.3 + rainSpdF * 0.5,
          0.32 + rainSpdF * 0.32, 0.58 + Math.random() * 0.28, 2.3
        );
        // 2. Dos estelas compactas detrás de las ruedas traseras + gotas finas
        for (var rs = -1; rs <= 1; rs += 2) {
          var wxR = phys.pos.x - sinH * 1.75 + rRightX * rs * 0.92;
          var wzR = phys.pos.z - cosH * 1.75 + rRightZ * rs * 0.92;
          spawnPuff(
            wxR, phys.pos.y - 0.20, wzR,
            phys.vel.x * 0.28 + rRightX * rs * (1.2 + rainSpdF * 1.6),
            1.00 + rainSpdF * 1.65,
            phys.vel.z * 0.28 + rRightZ * rs * (1.2 + rainSpdF * 1.6),
            spR, spG, spB,
            0.85 + rainSpdF * 0.75, 3.0 + rainSpdF * 0.6,
            0.28 + rainSpdF * 0.28, 0.48 + Math.random() * 0.22, 2.5
          );
          if (Math.random() < (0.40 + rainSpdF * 0.45)) {
            spawnChip(
              wxR, phys.pos.y - 0.16, wzR,
              phys.vel.x * 0.35 - sinH * (3.5 + rainSpdF * 6.0) + rRightX * rs * (1.6 + Math.random() * 1.4),
              1.6 + rainSpdF * 2.3 + Math.random() * 1.0,
              phys.vel.z * 0.35 - cosH * (3.5 + rainSpdF * 6.0) + rRightZ * rs * (1.6 + Math.random() * 1.4),
              0.90, 0.95, 1.0,
              0.16 + rainSpdF * 0.10, 0.34 + Math.random() * 0.20, 16.0
            );
          }
        }
      }
    }

    if (puffMatRef) {
      puffMatRef.uniforms.uMaxPointSize.value = getMaxPointPx();
      puffMatRef.uniforms.uScale.value = Math.max(220.0, (window.innerHeight || 720) * 0.55);
    }

    // 4. Actualizar solo los buffers con partículas activas (cero subidas GPU desperdiciadas en móvil!)
    var puffsDirty = puffsStyleDirty;
    for (var i = 0; i < MAX_PUFFS; i++) {
      var m = puffMeta[i];
      if (!m.active) continue;
      puffsDirty = true;
      m.life += dt;
      if (m.life >= m.maxLife) {
        m.active = false;
        puffAlpha[i] = 0;
        puffPos[i * 3 + 1] = -9999;
        continue;
      }
      var k = m.life / m.maxLife;
      var damp = Math.max(0, 1 - m.drag * dt);
      m.vx *= damp;
      m.vy = (m.vy - m.gravity * dt) * damp;
      m.vz *= damp;

      puffPos[i * 3]     += m.vx * dt;
      puffPos[i * 3 + 1] += m.vy * dt;
      puffPos[i * 3 + 2] += m.vz * dt;
      puffSize[i]  += m.grow * dt;
      puffAngle[i] += m.rotSpeed * dt;

      var env = (k < 0.15) ? (k / 0.15) : Math.pow(1 - (k - 0.15) / 0.85, 1.5);
      puffAlpha[i] = m.baseAlpha * env;
    }

    if (puffsDirty) {
      puffPoints.geometry.attributes.position.needsUpdate = true;
      puffPoints.geometry.attributes.aSize.needsUpdate = true;
      puffPoints.geometry.attributes.aAlpha.needsUpdate = true;
      puffPoints.geometry.attributes.aAngle.needsUpdate = true;
      if (puffsStyleDirty) {
        puffPoints.geometry.attributes.aColor.needsUpdate = true;
        puffsStyleDirty = false;
      }
    }

    var chipsDirty = chipsStyleDirty;
    for (var j = 0; j < MAX_CHIPS; j++) {
      var c = chipMeta[j];
      if (!c.active) continue;
      chipsDirty = true;
      c.life += dt;
      if (c.life >= c.maxLife) {
        c.active = false;
        chipAlpha[j] = 0;
        chipPos[j * 3 + 1] = -9999;
        continue;
      }
      c.vy -= c.gravity * dt;
      if (c.flutter > 0) {
        var flA = c.life * 6.5 + c.phase;
        chipPos[j * 3]     += (c.vx + Math.sin(flA) * c.flutter) * dt;
        chipPos[j * 3 + 2] += (c.vz + Math.cos(flA * 0.82) * c.flutter) * dt;
        c.vx *= Math.max(0, 1 - dt * 1.4);
        c.vz *= Math.max(0, 1 - dt * 1.4);
        if (c.vy < -2.6) c.vy = -2.6;
      } else {
        chipPos[j * 3]     += c.vx * dt;
        chipPos[j * 3 + 2] += c.vz * dt;
      }
      chipPos[j * 3 + 1] += c.vy * dt;
      if (c.floorY > -9000 && chipPos[j * 3 + 1] <= c.floorY) {
        chipPos[j * 3 + 1] = c.floorY;
        if (c.bounce > 0 && Math.abs(c.vy) > 1.2) {
          c.vy = -c.vy * c.bounce;
          c.vx *= 0.62; c.vz *= 0.62;
        } else {
          c.vy = 0; c.vx *= 0.55; c.vz *= 0.55;
        }
      }
      chipAlpha[j] = (1 - c.life / c.maxLife) * c.baseAlpha;
    }

    if (chipsDirty) {
      chipPoints.geometry.attributes.position.needsUpdate = true;
      chipPoints.geometry.attributes.aAlpha.needsUpdate = true;
      if (chipsStyleDirty) {
        chipPoints.geometry.attributes.aColor.needsUpdate = true;
        chipPoints.geometry.attributes.aSize.needsUpdate = true;
        chipsStyleDirty = false;
      }
    }
  }

  function clearAll() {
    for (var ci = 0; ci < crackPool.length; ci++) crackPool[ci].visible = false;
    crackCursor = 0;
    // Los pools se crean en el primer frame: si un tramo carga antes, no hay nada que limpiar.
    if (puffMeta.length < MAX_PUFFS || chipMeta.length < MAX_CHIPS) return;
    for (var i = 0; i < MAX_PUFFS; i++) {
      puffMeta[i].active = false;
      puffAlpha[i] = 0;
      puffPos[i * 3 + 1] = -9999;
    }
    for (var j = 0; j < MAX_CHIPS; j++) {
      chipMeta[j].active = false;
      chipAlpha[j] = 0;
      chipPos[j * 3 + 1] = -9999;
    }
    puffsStyleDirty = true;
    chipsStyleDirty = true;
  }

  // Pulido visual limpio de paneles HUD / botones (contraste motorsport nítido sin blur pesado)
  function injectPolishStyles() {
    if (document.getElementById("cmr-gfx4-polish")) return;
    var s = document.createElement("style");
    s.id = "cmr-gfx4-polish";
    s.textContent = [
      ".hud-panel { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.42); border-color: rgba(255, 255, 255, 0.17) !important; }",
      ".time-value { text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65); }",
      ".cd-card { box-shadow: 0 12px 30px rgba(0, 0, 0, 0.60); }",
      ".cmr-minimap-box { box-shadow: 0 8px 24px rgba(0, 0, 0, 0.50); }"
    ].join("\n");
    document.head.appendChild(s);
  }

  window.CMR.ParticlesHD = {
    clear: clearAll,
    spawnPuff: spawnPuff,
    spawnChip: spawnChip
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    injectPolishStyles();
    initVolumetricSystems(ctx.scene);
  });
  window.CMR.Events.on("engine:frame", onFrame);
  window.CMR.Events.on("physics:impact", onImpact);
  window.CMR.Events.on("physics:landing", onLanding);
  window.CMR.Events.on("stage:loaded", clearAll);
})();
