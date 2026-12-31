/* ==========================================================
   STAGEMETRY v4.1 — Showroom 3D en Estudio Blanco (Estilo CMR 04)
   + Setup Mecánico 240Hz + Taller de Reparación 3D Interactivo
   - Escena 3D de estudio fotográfico blanco puro (ciclorama infinito,
     sombra suave de contacto e iluminación automotriz de 3 puntos).
   - Rotación 3D fluida + arrastre con mouse 360° + cámaras de inspección.
   - Pestaña 03 REPARACIÓN 3D: muestra el auto roto en tiempo real con
     deformaciones, ruedas inclinadas, humo y marcadores de zona dañada;
     al reparar cada pieza el auto se endereza físicamente en vivo!
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var ctxRef = null;
  var isOpen = false;
  var activeTab = "manufacturers"; // manufacturers | categories | brand_categories | my_vehicles | favorites | collection | models | showroom | setup | service
  var prevCatalogView = "manufacturers";
  var activeSearch = ""; // v5.121: buscador de Mis Vehículos (nombre o fabricante)
  var prevModelsParent = "manufacturers"; // manufacturers | brand_categories | categories
  var openedTab = "manufacturers";
  var returnSectionOnClose = null;
  var returnSectionOnConfirm = null;
  var activeBrand = "AKIRA";
  var activeRegionFilter = "all";
  var activeCatFilter = "all";
  var activeSort = "default"; // default | hp_desc | speed_desc | handling_desc
  var compareIds = [];
  var previewCarId = null;
  var previewHoverTimer = null;
  var gridScroll = 0;
  var overlayEl = null;

  // Estado del Estudio 3D Blanco (compartido por Showroom y Pantalla de Título)
  var studioScene = null;
  var studioCam = null;
  var studioCarVis = null;
  var studioCarId = null;
  var studioShadowMesh = null;
  var studioMarkersGroup = null;
  var studioZoneMarkers = {};
  var studioFakePhys = null;

  var studioRaf = null;
  var studioAngle = 0.62;
  var studioTargetAngle = null;
  var studioPitch = 0.17;
  var studioTargetPitch = null;
  var studioZoom = 1.0;
  var studioTargetZoom = 1.0;
  var studioCurOffX = 0;
  var studioCurOffY = 0;
  var studioCamSnap = true;
  var carEntryT = 1.0;
  var activeCamPreset = "orbit";
  var pinchStartDist = 0;
  var pinchStartZoom = 1.0;
  var studioCarRadiusH = 2.44;
  var studioCarHeight = 1.54;
  var studioCarCenterY = 0.68;
  var studioAutoSpin = true;
  var studioMode = "showroom"; // showroom | title
  var studioDragging = false;
  var studioLastX = 0;
  var studioLastY = 0;

  // v5.6 — Garaje oscuro: aspecto del estudio, tira de autos y ficha flotante
  var studioRefs = null;       // luces, piso y tubos para alternar entre estudio claro (portada) y oscuro (garaje)
  var studioLook = "";
  var statsHidden = false;
  var stripScroll = -1;
  var thumbCache = {};
  var extThumbActive = false;
  var thumbTried = {};
  var thumbQueue = [];
  var thumbBusy = false;
  var thumbRig = null;

  var setupState = {
    springMultFront: 1.00,
    springMultRear:  1.00,
    damperMult:      1.00,
    arbMult:         1.00,
    rideOffset:      0.00,
    gearScale:       1.00,
    brakeBiasFront:  0.62,
    centerDiffRearBias: 0.52,
    steerMult:       1.00
  };

  var PRESETS = {
    gravel:   { name: "RIPIO", springMultFront: 0.86, springMultRear: 0.84, damperMult: 0.90, arbMult: 0.82, rideOffset:  0.03, gearScale: 1.04, brakeBiasFront: 0.58, centerDiffRearBias: 0.54, steerMult: 1.02 },
    tarmac:   { name: "ASFALTO", springMultFront: 1.26, springMultRear: 1.24, damperMult: 1.24, arbMult: 1.32, rideOffset: -0.04, gearScale: 0.94, brakeBiasFront: 0.66, centerDiffRearBias: 0.48, steerMult: 0.98 },
    snow:     { name: "NIEVE",    springMultFront: 0.80, springMultRear: 0.78, damperMult: 0.85, arbMult: 0.75, rideOffset:  0.04, gearScale: 1.08, brakeBiasFront: 0.54, centerDiffRearBias: 0.56, steerMult: 1.05 },
    balanced: { name: "EQUILIBRADO",    springMultFront: 1.00, springMultRear: 1.00, damperMult: 1.00, arbMult: 1.00, rideOffset:  0.00, gearScale: 1.00, brakeBiasFront: 0.62, centerDiffRearBias: 0.52, steerMult: 1.00 }
  };

  function cleanLabel(str) {
    if (!str) return "";
    var s = String(str);
    var out = "";
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      if (code >= 0xD800 && code <= 0xDFFF) continue;
      if (code >= 0x2600 && code <= 0x27BF) continue;
      if (code === 0xFE0F) continue;
      out += s.charAt(i);
    }
    return out.replace(new RegExp("\\s+", "g"), " ").trim();
  }

  function playUiTick(high) {
    if (window.CMR.SoundEngine && window.CMR.SoundEngine.playTone) {
      try { window.CMR.SoundEngine.playTone(high ? 820 : 540, high ? 0.055 : 0.032, 0.06, 0); } catch (e) {}
    }
  }

  function playRepairChime() {
    if (window.CMR.SoundEngine && window.CMR.SoundEngine.playTone) {
      try {
        window.CMR.SoundEngine.playTone(620, 0.06, 0.08, 0);
        window.CMR.SoundEngine.playTone(940, 0.09, 0.09, 0.07);
      } catch (e) {}
    }
  }

  // ==========================================================
  // MOTOR DE ESTUDIO FOTOGRÁFICO BLANCO 3D (ESTILO COLIN MCRAE)
  // ==========================================================
  function createStudioShadowTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 512);
    // Sombra suave ovalada exterior (luz difusa de estudio)
    ctx.save();
    ctx.translate(128, 256);
    ctx.scale(1.0, 2.0);
    var g1 = ctx.createRadialGradient(0, 0, 18, 0, 0, 118);
    g1.addColorStop(0.00, "rgba(18, 20, 26, 0.56)");
    g1.addColorStop(0.46, "rgba(22, 25, 32, 0.34)");
    g1.addColorStop(0.76, "rgba(28, 32, 40, 0.10)");
    g1.addColorStop(1.00, "rgba(28, 32, 40, 0.00)");
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(0, 0, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Sombra profunda justo debajo del chasis y las 4 ruedas
    var g2 = ctx.createRadialGradient(128, 256, 20, 128, 256, 150);
    g2.addColorStop(0.0, "rgba(12, 14, 18, 0.42)");
    g2.addColorStop(0.65, "rgba(12, 14, 18, 0.14)");
    g2.addColorStop(1.0, "rgba(12, 14, 18, 0.00)");
    ctx.fillStyle = g2;
    ctx.fillRect(28, 60, 200, 392);
    var tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }

  function createTurntableFloorTexture() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f9f9f7";
    ctx.fillRect(0, 0, 512, 512);
    // Círculo muy sutil de estudio fotográfico + marcas milimétricas de plataforma giratoria
    var g = ctx.createRadialGradient(256, 256, 40, 256, 256, 250);
    g.addColorStop(0.0, "rgba(255,255,255,1.0)");
    g.addColorStop(0.68, "rgba(245,245,242,1.0)");
    g.addColorStop(1.0, "rgba(249,249,247,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "rgba(22, 24, 28, 0.08)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(256, 256, 196, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(200, 30, 30, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(256, 256, 208, -0.35, 0.35); ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 256, 208, Math.PI - 0.35, Math.PI + 0.35); ctx.stroke();

    // Ticks discretos cada 15 grados alrededor de la plataforma
    ctx.strokeStyle = "rgba(22, 24, 28, 0.12)";
    ctx.lineWidth = 1.5;
    for (var a = 0; a < 24; a++) {
      var rad = (a / 24) * Math.PI * 2;
      var r0 = (a % 6 === 0) ? 186 : 191;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(rad) * r0, 256 + Math.sin(rad) * r0);
      ctx.lineTo(256 + Math.cos(rad) * 196, 256 + Math.sin(rad) * 196);
      ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createDarkPlinthTexture() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 512);
    var g = ctx.createRadialGradient(256, 256, 48, 256, 256, 248);
    g.addColorStop(0.0, "rgba(255,255,255,0.09)");
    g.addColorStop(0.55, "rgba(255,255,255,0.035)");
    g.addColorStop(0.82, "rgba(255,255,255,0.008)");
    g.addColorStop(1.0, "rgba(255,255,255,0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgba(255,255,255,0.18)";
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(256, 256, 198, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.07)";
    ctx.lineWidth = 1.0;
    ctx.beginPath(); ctx.arc(256, 256, 166, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(224,40,40,0.42)";
    ctx.lineWidth = 2.0;
    ctx.beginPath(); ctx.arc(256, 256, 208, -0.22, 0.22); ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 256, 208, Math.PI - 0.22, Math.PI + 0.22); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.2;
    for (var a = 0; a < 36; a++) {
      var rad = (a / 36) * Math.PI * 2;
      var r0 = (a % 9 === 0) ? 184 : ((a % 3 === 0) ? 190 : 194);
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(rad) * r0, 256 + Math.sin(rad) * r0);
      ctx.lineTo(256 + Math.cos(rad) * 198, 256 + Math.sin(rad) * 198);
      ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function ensureStudioScene() {
    if (studioScene) return;
    studioScene = new THREE.Scene();
    studioScene.background = new THREE.Color(0xf9f9f7);
    studioScene.fog = new THREE.Fog(0xf9f9f7, 28, 62);

    studioCam = new THREE.PerspectiveCamera(34, window.innerWidth / Math.max(1, window.innerHeight), 0.15, 110);

    // Iluminación automotriz de 3 puntos sobre ciclorama blanco (como estudio de revista / CMR 04)
    var hemi = new THREE.HemisphereLight(0xffffff, 0xd4dae3, 0.98);
    studioScene.add(hemi);
    studioRefs = { hemi: hemi };

    var keyLight = new THREE.DirectionalLight(0xfffaf4, 1.25);
    keyLight.position.set(6.5, 11.0, 7.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -4.5;
    keyLight.shadow.camera.right = 4.5;
    keyLight.shadow.camera.top = 4.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    studioScene.add(keyLight);
    studioRefs.key = keyLight;

    var fillLight = new THREE.DirectionalLight(0xe4eeff, 0.58);
    fillLight.position.set(-8.0, 5.5, 4.0);
    studioScene.add(fillLight);
    studioRefs.fill = fillLight;

    var rimLight = new THREE.DirectionalLight(0xffffff, 0.55);
    rimLight.position.set(-2.0, 7.0, -9.0);
    studioScene.add(rimLight);
    studioRefs.rim = rimLight;

    // Piso blanco infinito + plataforma sutil de estudio
    var floorGeo = new THREE.PlaneGeometry(90, 90);
    floorGeo.rotateX(-Math.PI / 2);
    var floorMat = new THREE.MeshStandardMaterial({ color: 0xf9f9f7, roughness: 0.82, metalness: 0.02 });
    var floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    studioScene.add(floorMesh);
    studioRefs.floorMat = floorMat;
    studioRefs.floor = floorMesh;
    // Piso del garaje: oscuro y mate, para que sólo brillen los tubos y el auto
    var darkFloor = new THREE.Mesh(floorGeo, new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.78, metalness: 0.10 }));
    darkFloor.receiveShadow = true;
    darkFloor.visible = false;
    studioScene.add(darkFloor);
    studioRefs.darkFloor = darkFloor;

    var discGeo = new THREE.PlaneGeometry(7.2, 7.2);
    discGeo.rotateX(-Math.PI / 2);
    var discMat = new THREE.MeshBasicMaterial({ map: createTurntableFloorTexture(), transparent: true, opacity: 0.92, depthWrite: false });
    var discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.y = 0.003;
    studioScene.add(discMesh);
    studioRefs.disc = discMesh;
    var darkDiscGeo = new THREE.PlaneGeometry(8.2, 8.2);
    darkDiscGeo.rotateX(-Math.PI / 2);
    var darkDiscMesh = new THREE.Mesh(darkDiscGeo, new THREE.MeshBasicMaterial({
      map: createDarkPlinthTexture(), transparent: true, opacity: 0.92, depthWrite: false
    }));
    darkDiscMesh.position.y = 0.005;
    darkDiscMesh.visible = false;
    studioScene.add(darkDiscMesh);
    studioRefs.darkDisc = darkDiscMesh;
    buildLedRig();

    // Sombra suave de contacto justo debajo del auto (estética Evo blanco!)
    var shGeo = new THREE.PlaneGeometry(3.0, 5.2);
    shGeo.rotateX(-Math.PI / 2);
    var shMat = new THREE.MeshBasicMaterial({ map: createStudioShadowTexture(), transparent: true, opacity: 0.92, depthWrite: false });
    studioShadowMesh = new THREE.Mesh(shGeo, shMat);
    studioShadowMesh.position.y = 0.008;
    studioScene.add(studioShadowMesh);

    // Marcadores 3D pulsantes de daño para el modo REPARACIÓN
    studioMarkersGroup = new THREE.Group();
    studioMarkersGroup.visible = false;
    studioScene.add(studioMarkersGroup);

    var markerDefs = [
      { key: "front", pos: [0.0, 0.95,  1.88] },
      { key: "rear",  pos: [0.0, 1.05, -1.92] },
      { key: "fl",    pos: [ 1.05, 0.52,  1.28] },
      { key: "fr",    pos: [-1.05, 0.52,  1.28] },
      { key: "rl",    pos: [ 1.05, 0.52, -1.28] },
      { key: "rr",    pos: [-1.05, 0.52, -1.28] }
    ];
    var ringGeo = new THREE.RingGeometry(0.16, 0.25, 24);
    var dotGeo  = new THREE.SphereGeometry(0.10, 12, 12);
    for (var i = 0; i < markerDefs.length; i++) {
      var md = markerDefs[i];
      var g = new THREE.Group();
      g.position.set(md.pos[0], md.pos[1], md.pos[2]);
      var dotMat = new THREE.MeshBasicMaterial({ color: 0xe02828, transparent: true, opacity: 0.95 });
      var ringMat = new THREE.MeshBasicMaterial({ color: 0xe02828, side: THREE.DoubleSide, transparent: true, opacity: 0.72 });
      var dot = new THREE.Mesh(dotGeo, dotMat);
      var ring = new THREE.Mesh(ringGeo, ringMat);
      g.add(dot, ring);
      studioMarkersGroup.add(g);
      studioZoneMarkers[md.key] = { group: g, dotMat: dotMat, ringMat: ringMat, ring: ring };
    }
  }

  // v5.6 — Tubos LED blancos inclinados alrededor del auto, con su brillo en el piso.
  function buildLedRig() {
    var led = new THREE.Group();
    led.visible = false;
    var tubeGeo = new THREE.CylinderGeometry(0.07, 0.07, 1, 8);
    var tubeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    var frameMat = new THREE.MeshBasicMaterial({ color: 0x23262c, fog: false });

    var gc = document.createElement("canvas"); gc.width = 8; gc.height = 64;
    var g2 = gc.getContext("2d"), grad = g2.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, "rgba(255,255,255,0)"); grad.addColorStop(1, "rgba(255,255,255,0.5)");
    g2.fillStyle = grad; g2.fillRect(0, 0, 8, 64);
    var streakMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, opacity: 0.22, depthWrite: false, fog: false });
    var streakGeo = new THREE.PlaneGeometry(0.34, 1);
    streakGeo.rotateX(-Math.PI / 2);

    var N = 12;
    for (var i = 0; i < N; i++) {
      var a = i * (Math.PI * 2 / N) + 0.26;
      var rad = 12.5 + (i % 3) * 2.2;
      var len = 9.5 + (i % 4) * 1.6;
      var tilt = (i % 2 ? 1 : -1) * (0.42 + 0.14 * (i % 3));
      var px = Math.sin(a) * rad, pz = Math.cos(a) * rad;

      var holder = new THREE.Group();
      holder.position.set(px, 0, pz);
      holder.rotation.y = a;
      var tube = new THREE.Mesh(tubeGeo, tubeMat);
      tube.scale.set(1, len, 1);
      tube.rotation.z = tilt;
      tube.position.y = Math.cos(tilt) * len * 0.5 + 0.25;
      var frame = new THREE.Mesh(tubeGeo, frameMat);
      frame.scale.set(1.9, len + 0.5, 1.9);
      frame.rotation.z = tilt;
      frame.position.set(0, tube.position.y, -0.09);
      holder.add(frame, tube);
      holder.userData.rad = rad;
      led.add(holder);
      studioRefs.ledHolders = studioRefs.ledHolders || [];
      studioRefs.ledHolders.push(holder);

      var streak = new THREE.Mesh(streakGeo, streakMat);
      streak.scale.set(1.6, 1, rad * 0.42);
      streak.position.set(px * 0.79, 0.006, pz * 0.79);
      streak.rotation.y = a;
      led.add(streak);
      holder.userData.streak = streak;
    }
    // Marco de luz sobre el auto: marca el techo y el capot
    var top = [[0, 4.7, 3.4, 5.6, true], [0, 4.7, -3.4, 5.6, true], [2.8, 4.7, 0, 6.8, false], [-2.8, 4.7, 0, 6.8, false]];
    for (var t = 0; t < top.length; t++) {
      var tt = new THREE.Mesh(tubeGeo, tubeMat);
      tt.scale.set(1, top[t][3], 1);
      tt.position.set(top[t][0], top[t][1], top[t][2]);
      if (top[t][4]) tt.rotation.z = Math.PI / 2; else tt.rotation.x = Math.PI / 2;
      led.add(tt);
      studioRefs.topTubes = studioRefs.topTubes || [];
      studioRefs.topTubes.push(tt);
    }
    // Luces de relleno de los tubos: sólo fuera del modo liviano
    var pts = [[5.2, 3.2, 4.2], [-5.4, 3.0, -3.4], [0, 4.4, 0]];
    studioRefs.ledLights = [];
    for (var p = 0; p < pts.length; p++) {
      var pl = new THREE.PointLight(0xffffff, 0.55, 16, 2);
      pl.position.set(pts[p][0], pts[p][1], pts[p][2]);
      pl.visible = false;
      led.add(pl);
      studioRefs.ledLights.push(pl);
    }
    studioScene.add(led);
    studioRefs.led = led;
  }

  function isLitePerf() { return !!(window.CMR.Perf && window.CMR.Perf.isLite && window.CMR.Perf.isLite()); }

  // Estudio claro para la portada, oscuro con tubos LED para el garaje.
  function applyStudioLook(look) {
    if (!studioRefs || !studioScene) return;
    var lite = isLitePerf();
    var key = look + (lite ? "|lite" : "");
    if (studioLook === key) return;
    studioLook = key;
    var dark = (look === "dark");
    var bg = dark ? 0x06070a : 0xf9f9f7;
    studioScene.background.setHex(bg);
    studioScene.fog.color.setHex(bg);
    studioRefs.floor.visible = !dark;
    studioRefs.darkFloor.visible = dark;
    studioRefs.disc.visible = !dark;
    if (studioRefs.darkDisc) studioRefs.darkDisc.visible = dark;
    if (studioShadowMesh) studioShadowMesh.material.opacity = dark ? 0.70 : 0.92;
    studioRefs.hemi.intensity = dark ? 0.52 : 0.96;
    studioRefs.key.intensity  = dark ? 1.18 : 1.22;
    studioRefs.fill.intensity = dark ? 0.56 : 0.58;
    studioRefs.rim.intensity  = dark ? 1.08 : 0.60;
    studioRefs.led.visible = dark;
    // En el estudio hay un solo auto: encender siempre las luces LED para que la carrocería brille nítida también en celular!
    for (var i = 0; i < studioRefs.ledLights.length; i++) studioRefs.ledLights[i].visible = dark;
  }

  // ---------- Miniaturas de perfil para la tira de autos ----------
  function thumbHtml(spec) {
    if (thumbCache[spec.id]) return '<img alt="" draggable="false" src="' + thumbCache[spec.id] + '">';
    return window.CMR.GarageStats ? window.CMR.GarageStats.silhouetteSvg(spec) : "";
  }

  function renderThumb(carId) {
    var renderer = ctxRef && ctxRef.renderer;
    if (!renderer || !window.CMR.CarBuilder) return;
    var isMobT = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var W = isMobT ? 224 : 320, H = isMobT ? 92 : 132;
    if (!thumbRig) {
      var sc = new THREE.Scene();
      sc.background = new THREE.Color(0x000000);
      sc.add(new THREE.HemisphereLight(0xffffff, 0x30343c, 0.95));
      var d1 = new THREE.DirectionalLight(0xffffff, 1.1); d1.position.set(8, 9, 3); sc.add(d1);
      var d2 = new THREE.DirectionalLight(0xffffff, 0.45); d2.position.set(6, 2, -8); sc.add(d2);
      var cam = new THREE.PerspectiveCamera(20, W / H, 0.5, 60);
      var rt = new THREE.WebGLRenderTarget(W, H);
      rt.texture.encoding = renderer.outputEncoding;
      thumbRig = { scene: sc, cam: cam, rt: rt, buf: new Uint8Array(W * H * 4) };
    }
    var spec = window.CMR.CarSpecs.getById(carId);
    var vis = window.CMR.CarBuilder.create(spec, { noLights: true });
    if (window.CMR.VisualFX && window.CMR.VisualFX.upgradeCarMaterials) {
      window.CMR.VisualFX.upgradeCarMaterials(vis);
    }
    thumbRig.scene.add(vis.root);
    try {
      var phys = buildStudioFakePhys(spec, null);
      for (var w = 0; w < phys.wheels.length; w++) phys.wheels[w].steerAngle = 0;
      vis.updateVisuals(phys, { throttle: 0, brake: 0, handbrake: 0 }, "studio");
      var ctT = spec.chassisType || "";
      var raid = (ctT === "raid_mpr10" || ctT === "offroad_4x4");
      var isLowT = (ctT === "coupe_gt" || ctT === "hyper_mid");
      var camDX = (ctT === "offroad_4x4") ? 8.8 : (raid ? 8.4 : (isLowT ? 7.6 : 7.3));
      var camDY = (ctT === "offroad_4x4") ? 1.02 : (raid ? 0.90 : (isLowT ? 0.56 : 0.72));
      var lookY = (ctT === "offroad_4x4") ? 0.84 : (raid ? 0.74 : (isLowT ? 0.48 : 0.62));
      thumbRig.cam.position.set(camDX, camDY, 0);
      thumbRig.cam.lookAt(0, lookY, 0);
      var prev = renderer.getRenderTarget();
      var prevScissor = renderer.getScissorTest ? renderer.getScissorTest() : false;
      if (renderer.setScissorTest) renderer.setScissorTest(false);
      renderer.setRenderTarget(thumbRig.rt);
      renderer.clear();
      renderer.render(thumbRig.scene, thumbRig.cam);
      renderer.readRenderTargetPixels(thumbRig.rt, 0, 0, W, H, thumbRig.buf);
      renderer.setRenderTarget(prev);
      if (renderer.setScissorTest) renderer.setScissorTest(prevScissor);

      var src = document.createElement("canvas"); src.width = W; src.height = H;
      var sctx = src.getContext("2d"), img = sctx.createImageData(W, H), row = W * 4;
      for (var y = 0; y < H; y++) img.data.set(thumbRig.buf.subarray((H - 1 - y) * row, (H - y) * row), y * row);
      sctx.putImageData(img, 0, 0);
      // Encuadre proporcional: ~80% auto arriba + ~20% reflejo sutil abajo (sin recortar ruedas ni techo)
      var gy = Math.round(H * 0.5 + (H * 0.5) * (lookY / (Math.tan(10 * Math.PI / 180) * camDX)));
      gy = Math.max(Math.round(H * 0.55), Math.min(H - 2, gy));
      var topCrop = Math.max(0, Math.round(H * 0.10));
      var carH = Math.max(24, gy - topCrop);
      var reflH = Math.round(H * 0.20);
      var outH = carH + reflH;
      var out = document.createElement("canvas"); out.width = W; out.height = outH;
      var o = out.getContext("2d");
      o.fillStyle = "#000"; o.fillRect(0, 0, W, outH);
      o.drawImage(src, 0, topCrop, W, carH, 0, 0, W, carH);
      o.save(); o.beginPath(); o.rect(0, carH, W, reflH); o.clip();
      o.translate(0, carH * 2); o.scale(1, -1); o.globalAlpha = 0.22;
      o.drawImage(src, 0, topCrop, W, carH, 0, 0, W, carH); o.restore();
      var fade = o.createLinearGradient(0, carH, 0, outH);
      fade.addColorStop(0, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,1)");
      o.fillStyle = fade; o.fillRect(0, carH, W, reflH);
      thumbCache[carId] = out.toDataURL("image/jpeg", 0.86);
    } finally {
      if (vis.dispose) vis.dispose(thumbRig.scene); else thumbRig.scene.remove(vis.root);
    }
  }

  function scheduleThumbJob(fn) {
    if (typeof window.requestIdleCallback === "function") {
      window.requestIdleCallback(fn, { timeout: 450 });
    } else {
      setTimeout(fn, 90);
    }
  }

  function pumpThumbs() {
    if (!thumbQueue.length) { extThumbActive = false; return; }
    if (thumbBusy || (!isOpen && !extThumbActive)) return;
    var inSplitRun = !!(window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive());
    if (inSplitRun) { extThumbActive = false; return; }
    thumbBusy = true;
    if (document.hidden) {
      setTimeout(function () { thumbBusy = false; pumpThumbs(); }, 500);
      return;
    }
    scheduleThumbJob(function () {
      thumbBusy = false;
      if (!isOpen && !extThumbActive) return;
      if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) {
        extThumbActive = false;
        return;
      }
      if (document.hidden) { pumpThumbs(); return; }
      var id = thumbQueue.shift();
      try { renderThumb(id); } catch (e) { console.warn("[garaje] miniatura no disponible:", id, e); }
      if (thumbCache[id]) {
        var slots = document.querySelectorAll('[data-thumb="' + id + '"]');
        var htmlImg = thumbHtml({ id: id });
        for (var si = 0; si < slots.length; si++) slots[si].innerHTML = htmlImg;
      }
      pumpThumbs();
    });
  }

  // v5.58 / v6.1.4 — Renderizado bajo demanda de miniaturas 3D (Garaje, Concesionario y Lobby 2P)
  function queueThumbs(scopeEl) {
    var root = scopeEl || overlayEl;
    if (!window.CMR.CarSpecs || !root || !root.querySelectorAll) return;
    var slots = root.querySelectorAll("[data-thumb]");
    var visibleIds = [];
    for (var s = 0; s < slots.length; s++) {
      var sid = slots[s].getAttribute("data-thumb");
      if (!sid) continue;
      if (thumbCache[sid]) {
        if (slots[s].querySelector && !slots[s].querySelector("img")) {
          slots[s].innerHTML = thumbHtml({ id: sid });
        }
        continue;
      }
      if (visibleIds.indexOf(sid) < 0) visibleIds.push(sid);
    }
    if (!visibleIds.length) return;
    if (scopeEl && scopeEl !== overlayEl) extThumbActive = true;
    for (var i = visibleIds.length - 1; i >= 0; i--) {
      var id = visibleIds[i];
      var qi = thumbQueue.indexOf(id);
      if (qi >= 0) {
        if (qi > 0) { thumbQueue.splice(qi, 1); thumbQueue.unshift(id); }
      } else {
        thumbTried[id] = true;
        thumbQueue.unshift(id);
      }
    }
    pumpThumbs();
  }

  function buildStudioFakePhys(spec, dmgSnap) {
    var restLen = (spec.suspRestLen || 0.52) + (setupState.rideOffset || 0);
    var Rw = spec.wheelRadius || 0.33;
    var ay = spec.suspAttachY !== undefined ? spec.suspAttachY : -0.02;
    var sag = (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.evalStaticSag)
      ? window.CMR.CarProfilesHD.evalStaticSag(spec)
      : 0.12;
    var bodyY = (restLen - sag) + Rw - ay;
    var hw = (spec.trackWidth || 1.76) * 0.5;
    var hb = (spec.wheelbase || 2.58) * 0.5;
    var wHp = (dmgSnap && dmgSnap.wheels) ? dmgSnap.wheels : { fl: 100, fr: 100, rl: 100, rr: 100 };

    function mkW(key, x, z, isFront) {
      var hp = wHp[key] !== undefined ? wHp[key] : 100;
      return {
        key: key, isFront: isFront,
        localAttach: new THREE.Vector3(x, ay, z),
        compression: sag,
        steerAngle: isFront ? 0.24 : 0, // Leve giro elegante de ruedas delanteras como foto de catálogo!
        spinAngle: 0,
        suspHealth: 0.52 + 0.48 * (hp / 100),
        contact: true
      };
    }

    return {
      spec: spec,
      setup: Object.assign({}, setupState),
      pos: new THREE.Vector3(0, bodyY, 0),
      vel: new THREE.Vector3(0, 0, 0),
      quat: new THREE.Quaternion(),
      heading: 0,
      steerAngle: 0.24,
      rpm: spec.idleRpm || 1150,
      turboBar: 0,
      gLat: 0,
      gLon: 0,
      gear: 1,
      speedMs: 0,
      speedKmh: 0,
      grounded: true,
      backfireTimer: 0,
      wheels: [
        mkW("fl",  hw,  hb, true),
        mkW("fr", -hw,  hb, true),
        mkW("rl",  hw, -hb, false),
        mkW("rr", -hw, -hb, false)
      ]
    };
  }

  function syncStudioCar(forceRebuild) {
    ensureStudioScene();
    if (!window.CMR.CarSpecs || !window.CMR.CarBuilder) return;
    var wantId = (isOpen && previewCarId) ? previewCarId : window.CMR.CarSpecs.getSelectedId();
    var spec = window.CMR.CarSpecs.getById(wantId);
    if (!spec) return;

    if (forceRebuild || !studioCarVis || studioCarId !== spec.id) {
      if (studioCarVis && studioCarVis.dispose) {
        studioCarVis.dispose(studioScene);
      }
      studioCarVis = window.CMR.CarBuilder.create(spec);
      studioCarId = spec.id;
      carEntryT = 0.0;
      studioScene.add(studioCarVis.root);

      // Aplicar EnvMap limpio para reflejos metálicos/vidrio en el estudio
      if (window.CMR.VisualFX && window.CMR.VisualFX.upgradeCarMaterials) {
        window.CMR.VisualFX.upgradeCarMaterials(studioCarVis);
      }
      if (studioShadowMesh) {
        var sx = (spec.trackWidth || 1.76) / 1.76;
        var sz = (spec.wheelbase || 2.58) / 2.58;
        studioShadowMesh.scale.set(sx, 1, sz);
      }
    }

    // Calcular dimensiones reales del vehículo activo para encuadrarlo perfecto en el estudio blanco (WRC, Grupo B y Pajero Raid!)
    var cTypeS = spec.chassisType || "";
    var isOffCar = (cTypeS === "offroad_4x4");
    var isRaidCar = (cTypeS === "raid_mpr10" || isOffCar);
    var isHyperCar = (cTypeS === "hyper_mid");
    var isGtCar = (cTypeS === "coupe_gt");
    var isShortCar = (cTypeS === "hatch_206" || cTypeS === "hatch_205t16" || cTypeS === "hatch_fabia");
    var carLen = isOffCar ? 4.78 : (isRaidCar ? 4.95 : (isHyperCar ? 4.86 : (isGtCar ? 4.72 : (isShortCar ? 4.18 : 4.52))));
    var carWid = isOffCar ? 2.08 : (isRaidCar ? 2.08 : ((spec.trackWidth || 1.76) + 0.18));
    studioCarRadiusH = Math.hypot(carLen * 0.5, carWid * 0.5);
    studioCarHeight  = isOffCar ? 2.22 : (isRaidCar ? 2.04 : (isHyperCar ? 1.18 : (isGtCar ? 1.32 : 1.54)));
    studioCarCenterY = isOffCar ? 0.96 : (isRaidCar ? 0.88 : (isHyperCar ? 0.48 : (isGtCar ? 0.55 : 0.66)));

    // En la pestaña REPARACIÓN aplicamos el daño real actual del auto; en Vehicles lo mostramos 0km impecable!
    var showDmg = (isOpen && activeTab === "service");
    var dmgSnap = (showDmg && window.CMR.DamageSystem) ? window.CMR.DamageSystem.getState() : null;
    studioFakePhys = buildStudioFakePhys(spec, dmgSnap);

    if (studioCarVis) {
      if (showDmg && dmgSnap && studioCarVis.applyDamageVisuals) {
        studioCarVis.resetVisualDamage();
        studioCarVis.applyDamageVisuals(dmgSnap);
      } else if (studioCarVis.resetVisualDamage) {
        studioCarVis.resetVisualDamage();
      }
      var curVis = window.CMR.Engine ? window.CMR.Engine.getContext().carVisual : null;
      var lOn = !!(curVis && curVis.isLightPodOn && curVis.isLightPodOn());
      if (studioCarVis.setLightPod) studioCarVis.setLightPod(lOn);
      studioCarVis.updateVisuals(studioFakePhys, { throttle: 0, brake: 0, handbrake: 0 }, "studio");
    }

    // Actualizar marcadores 3D de zonas dañadas
    if (studioMarkersGroup) {
      studioMarkersGroup.visible = showDmg;
      if (showDmg && dmgSnap) {
        var zoneHealth = {
          front: Math.min(dmgSnap.engine, dmgSnap.turbo, 100 - (dmgSnap.zones ? dmgSnap.zones.front : 0)),
          rear:  Math.min(dmgSnap.body, 100 - (dmgSnap.zones ? dmgSnap.zones.rear : 0)),
          fl:    dmgSnap.wheels ? dmgSnap.wheels.fl : 100,
          fr:    dmgSnap.wheels ? dmgSnap.wheels.fr : 100,
          rl:    dmgSnap.wheels ? dmgSnap.wheels.rl : 100,
          rr:    dmgSnap.wheels ? dmgSnap.wheels.rr : 100
        };
        for (var k in studioZoneMarkers) {
          var m = studioZoneMarkers[k];
          var hp = zoneHealth[k] !== undefined ? zoneHealth[k] : 100;
          m.group.visible = (hp < 98);
          var colHex = hp < 50 ? 0xe02828 : (hp < 78 ? 0xf59e0b : 0x22c55e);
          m.dotMat.color.setHex(colHex);
          m.ringMat.color.setHex(colHex);
        }
      }
    }
  }

  var studioLastT = 0;
  function renderStudioFrame(tNow) {
    if (!studioScene || !studioCam || !ctxRef || !ctxRef.renderer) return;
    if (document.hidden) { studioLastT = 0; return; }
    var dtS = 1 / 60;
    if (typeof tNow === "number" && tNow > 0) {
      if (studioLastT > 0) dtS = Math.min(0.05, Math.max(0.001, (tNow - studioLastT) / 1000));
      studioLastT = tNow;
    } else {
      studioLastT = 0;
    }
    var fScale = dtS * 60;
    var damp10 = 1 - Math.pow(0.90, fScale);
    var damp12 = 1 - Math.pow(0.88, fScale);

    if (studioTargetAngle !== null) {
      var diff = studioTargetAngle - studioAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      studioAngle += diff * damp10;
      if (Math.abs(diff) < 0.006) studioTargetAngle = null;
    } else if (studioAutoSpin && !studioDragging) {
      studioAngle += (studioMode === "title" ? 0.0040 : (activeTab === "manufacturers" ? 0.0032 : 0.0048)) * fScale;
    }
    if (studioTargetPitch !== null && !studioDragging) {
      studioPitch += (studioTargetPitch - studioPitch) * damp10;
      if (Math.abs(studioTargetPitch - studioPitch) < 0.004) studioTargetPitch = null;
    }
    studioZoom += (studioTargetZoom - studioZoom) * damp12;
    if (carEntryT < 1.0 && studioCarVis && studioCarVis.root) {
      carEntryT = Math.min(1.0, carEntryT + 0.055 * fScale);
      var easeE = 1.0 - Math.pow(1.0 - carEntryT, 3);
      studioCarVis.root.position.z = (1.0 - easeE) * -0.42;
      var scE = 0.965 + 0.035 * easeE;
      studioCarVis.root.scale.set(scE, scE, scE);
    } else if (studioCarVis && studioCarVis.root && studioCarVis.root.position.z !== 0) {
      studioCarVis.root.position.set(0, 0, 0);
      studioCarVis.root.scale.set(1, 1, 1);
    }
    if (studioRefs && studioRefs.darkDisc && studioRefs.darkDisc.visible) {
      studioRefs.darkDisc.rotation.y += (studioAutoSpin && !studioDragging) ? (0.0016 * fScale) : 0;
    }

    var w = window.innerWidth, h = Math.max(1, window.innerHeight);
    var aspect = w / h;
    studioCam.aspect = aspect;
    var tanHalfY = Math.tan((studioCam.fov * 0.5) * Math.PI / 180);

    // v5.126 — En estudio 3D limitar pixelRatio según perfil GPU móvil para fluidez sin recalentamiento
    var dprS = window.devicePixelRatio || 1;
    var isMobS = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var isLowS = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var maxStudioPr = isLowS ? 1.25 : (isMobS ? 1.45 : 1.75);
    var wantStudioPr = Math.min(dprS, maxStudioPr);
    if (Math.abs((ctxRef.renderer.getPixelRatio ? ctxRef.renderer.getPixelRatio() : 1) - wantStudioPr) > 0.05) {
      ctxRef.renderer.setPixelRatio(wantStudioPr);
    }

    // v5.8 — Mismo estudio oscuro #06070a con tubos LED blancos en Portada y en Garaje!
    applyStudioLook("dark");

    var dist;
    var wide = (w > 960);
    var landscape = (w > h * 1.15);
    var compactLand = (landscape && !wide); // Celular en horizontal: ficha a la izquierda, auto despejado a la derecha!
    var tall = (h > w * 1.15);
    if (studioMode === "showroom") {
      var isHubBg = (activeTab === "manufacturers" || activeTab === "categories" || activeTab === "brand_categories" || activeTab === "models" || activeTab === "my_vehicles" || activeTab === "favorites" || activeTab === "collection");
      var panelOpen = landscape && (activeTab === "setup" || activeTab === "service") && !statsHidden;
      var tgtOffX = 0;
      var tgtOffY = 0;
      if (activeTab === "manufacturers" && wide) {
        tgtOffX = -w * 0.27;
        tgtOffY = h * 0.04;
      } else if (isHubBg) {
        tgtOffX = 0;
        tgtOffY = 0;
      } else {
        if (!statsHidden && landscape) {
          if (panelOpen) tgtOffX = -w * (wide ? 0.18 : 0.21);
          else tgtOffX = -w * (compactLand ? 0.165 : 0.115);
        }
        tgtOffY = tall ? -h * 0.15 : h * (h < 460 ? 0.05 : 0.065);
      }
      if (studioCamSnap) {
        studioCurOffX = tgtOffX; studioCurOffY = tgtOffY; studioCamSnap = false;
      } else {
        studioCurOffX += (tgtOffX - studioCurOffX) * 0.12;
        studioCurOffY += (tgtOffY - studioCurOffY) * 0.12;
      }
      studioCam.setViewOffset(w, h, studioCurOffX, studioCurOffY, w, h);
      var paneFracX = isHubBg ? 0.56 : (panelOpen ? 0.48 : (compactLand ? 0.54 : (wide ? 0.60 : 0.88)));
      var tanPaneX = tanHalfY * aspect * paneFracX;
      var tanPaneY = tanHalfY * (h < 460 ? 0.56 : 0.62);
      var distX = studioCarRadiusH / (0.70 * Math.max(0.16, tanPaneX));
      var distY = (studioCarHeight * 0.58) / (0.46 * Math.max(0.14, tanPaneY));
      var baseDist = Math.max(distX, distY);
      if (isHubBg) baseDist *= (activeTab === "manufacturers" ? 1.18 : 1.30);
      else if (activeTab === "service") baseDist *= 0.94;
      dist = baseDist * studioZoom;
    } else if (studioMode === "menu_home") {
      studioCam.setViewOffset(w, h, landscape ? -w * (wide ? 0.14 : 0.17) : 0, tall ? -h * 0.12 : -h * 0.02, w, h);
      var hPaneX = tanHalfY * aspect * (landscape ? 0.54 : 0.88);
      var hPaneY = tanHalfY * 0.66;
      var hDistX = studioCarRadiusH / (0.68 * Math.max(0.18, hPaneX));
      var hDistY = (studioCarHeight * 0.58) / (0.48 * Math.max(0.16, hPaneY));
      dist = Math.max(hDistX, hDistY) * 1.04;
    } else if (studioMode === "menu_settings") {
      studioCam.setViewOffset(w, h, landscape ? -w * (wide ? 0.24 : 0.22) : 0, 0, w, h);
      var sPaneX = tanHalfY * aspect * (landscape ? 0.44 : 0.86);
      var sPaneY = tanHalfY * 0.66;
      dist = Math.max(studioCarRadiusH / (0.66 * Math.max(0.18, sPaneX)), (studioCarHeight * 0.58) / (0.46 * Math.max(0.16, sPaneY))) * 1.06;
    } else if (studioMode === "menu_ambient") {
      // v5.9 — Fondo vivo para Mundial, Tramos, Eventos y Récords: plano amplio cinematográfico con tubos LED!
      studioCam.clearViewOffset();
      var aDistX = studioCarRadiusH / (0.44 * Math.max(0.24, tanHalfY * aspect));
      var aDistY = (studioCarHeight * 0.58) / (0.34 * tanHalfY);
      dist = Math.max(aDistX, aDistY) * 1.18;
    } else {
      studioCam.clearViewOffset();
      // Pantalla de Título (100% ancho): encuadre amplio y elegante detrás del logotipo STAGEMETRY
      var titleDistX = studioCarRadiusH / (0.48 * Math.max(0.24, tanHalfY * aspect));
      var titleDistY = (studioCarHeight * 0.58) / (0.36 * tanHalfY);
      dist = Math.max(titleDistX, titleDistY);
    }
    studioCam.updateProjectionMatrix();

    var cy = studioCarCenterY + Math.sin(studioPitch) * dist;
    var horiz = Math.cos(studioPitch) * dist;
    studioCam.position.set(Math.sin(studioAngle) * horiz, Math.max(0.95, cy), Math.cos(studioAngle) * horiz);
    studioCam.lookAt(0, studioCarCenterY, 0);

    // Los tubos LED que quedan entre la cámara y el auto no se dibujan (activo en Garaje y Portada!)
    if (studioRefs && studioRefs.ledHolders) {
      var cxn = Math.sin(studioAngle), czn = Math.cos(studioAngle);
      var showTop = !(window.innerHeight > window.innerWidth * 1.2);   // en vertical cruzarían la ficha
      for (var tb = 0; tb < studioRefs.topTubes.length; tb++) studioRefs.topTubes[tb].visible = showTop;
      for (var lh = 0; lh < studioRefs.ledHolders.length; lh++) {
        var hd = studioRefs.ledHolders[lh];
        var facing = (hd.position.x * cxn + hd.position.z * czn) / hd.userData.rad;
        hd.visible = !(facing > -0.3 && hd.userData.rad < horiz + 2.5);
        hd.userData.streak.visible = hd.visible && facing < 0.35;
      }
    }

    // En modo Reparación 3D mantener viva la vibración de piezas dañadas y orientación de marcadores hacia cámara
    if (isOpen && activeTab === "service" && studioCarVis && studioFakePhys) {
      studioCarVis.updateVisuals(studioFakePhys, { throttle: 0, brake: 0, handbrake: 0 }, "studio");
      var pulse = 1.0 + Math.sin((tNow || 0) * 0.008) * 0.22;
      for (var mk in studioZoneMarkers) {
        var zm = studioZoneMarkers[mk];
        if (!zm.group.visible) continue;
        zm.ring.lookAt(studioCam.position);
        zm.ring.scale.set(pulse, pulse, 1);
      }
    }

    if (ctxRef.renderer.shadowMap && ctxRef.renderer.shadowMap.enabled && !ctxRef.renderer.shadowMap.autoUpdate) {
      ctxRef.renderer.shadowMap.needsUpdate = true;
    }
    var prevStudioExp = ctxRef.renderer.toneMappingExposure;
    ctxRef.renderer.toneMappingExposure = 0.98;
    ctxRef.renderer.render(studioScene, studioCam);
    ctxRef.renderer.toneMappingExposure = prevStudioExp;
  }

  function startStudioLoop(mode) {
    stopStudioLoop();
    studioMode = mode || "showroom";
    syncStudioCar(false);
    function tick(t) {
      if ((studioMode === "showroom" && !isOpen) || !ctxRef || !ctxRef.renderer) return;
      studioRaf = requestAnimationFrame(tick);
      renderStudioFrame(t);
    }
    studioRaf = requestAnimationFrame(tick);
  }

  function stopStudioLoop() {
    if (studioRaf) { cancelAnimationFrame(studioRaf); studioRaf = null; }
    studioLastT = 0;
  }

  function focusStudioAngle(angleRad, autoSpinAfter) {
    studioTargetAngle = angleRad;
    studioAutoSpin = !!autoSpinAfter;
  }

  function injectStyles() {
    if (document.getElementById("cmr-v2-p3-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-v2-p3-styles";
    s.textContent = [
      /* Telemetría flotante de Daños 4x4 integrada debajo de ON STAGE (silueta WRC cenital + micro-barras) */
      ".cmr-damage-widget { position: fixed; left: 24px; top: 76px; width: 176px !important; background: rgba(10, 12, 16, 0.44) !important; border: none !important; border-left: 3px solid rgba(255,255,255,0.26) !important; box-shadow: none !important; padding: 7px 10px 8px !important; opacity: 0.76; transition: opacity 0.22s, background 0.22s, border-color 0.22s; }",
      ".cmr-damage-widget.has-damage { opacity: 1.0; background: rgba(10, 12, 16, 0.72) !important; border-left-color: #e02828 !important; }",
      ".cmr-damage-widget .label { display: flex !important; justify-content: space-between; align-items: center; font-family: var(--font-mono); font-size: 8px; font-weight: 800; letter-spacing: 1.4px; color: rgba(244,242,236,0.70); margin-bottom: 5px; padding-bottom: 3px; border-bottom: 1px solid rgba(255,255,255,0.10); }",
      ".dmg-layout { display: flex; align-items: center; gap: 10px; }",
      ".dmg-svg { flex-shrink: 0; width: 42px; height: 68px; filter: drop-shadow(0 2px 5px rgba(0,0,0,0.8)); }",
      ".dmg-bars { flex: 1; display: flex; flex-direction: column; gap: 5px; background: transparent; padding: 0; border: none; }",
      ".dmg-row { display: flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 9px; color: #f0f2f6; text-shadow: 0 1px 2px rgba(0,0,0,0.9); }",
      ".dmg-row span { width: 22px; font-weight: 800; letter-spacing: 0.6px; color: rgba(244,242,236,0.75); }",
      ".dmg-track { flex: 1; height: 4px; background: rgba(255,255,255,0.16); overflow: hidden; }",
      ".dmg-track > div { height: 100%; width: 100%; background: #22c55e; transition: width 0.2s, background 0.2s; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function applySetupToPhysics() {
    if (!ctxRef || !ctxRef.physics || !ctxRef.physics.setSetup) return;
    ctxRef.physics.setSetup({
      springMultFront: setupState.springMultFront,
      springMultRear:  setupState.springMultRear,
      damperMult:      setupState.damperMult,
      arbMult:         setupState.arbMult,
      rideOffset:      setupState.rideOffset,
      gearScale:       setupState.gearScale,
      brakeBiasFront:  setupState.brakeBiasFront,
      centerDiffRearBias: setupState.centerDiffRearBias,
      steerMult:       setupState.steerMult
    });
  }

  function selectCar(carId, forceLoan, silent) {
    if (!window.CMR.CarSpecs || !window.CMR.CarBuilder || !ctxRef) return false;
    if (!forceLoan && window.CMR.Career && window.CMR.Career.canUseCar && !window.CMR.Career.canUseCar(carId)) {
      var stC = window.CMR.Career.getCarStatus(carId);
      var msgC = stC.status === "AVAILABLE" ? ("Debés comprarlo primero (" + window.CMR.Career.formatSC(stC.meta.price) + ").") : (stC.reason || "Vehículo bloqueado.");
      if (!silent) {
        if (window.CMR.CareerUI && window.CMR.CareerUI.notify) window.CMR.CareerUI.notify("NO DISPONIBLE EN CARRERA", msgC, "err");
        else if (ctxRef.showToast) ctxRef.showToast(msgC);
      }
      return false;
    }
    window.CMR.CarSpecs.setSelectedId(carId);
    var spec = window.CMR.CarSpecs.getSelected();

    var phys = ctxRef.physics;
    var savedPos = phys.pos.clone();
    var savedHeading = phys.heading;

    var curVisual = window.CMR.Engine ? window.CMR.Engine.getContext().carVisual : ctxRef.carVisual;
    var keepLights = !!(curVisual && curVisual.isLightPodOn && curVisual.isLightPodOn());

    phys.setSpec(spec);
    setupState.brakeBiasFront = spec.brakeBiasFront;
    setupState.centerDiffRearBias = spec.centerDiffRearBias;
    applySetupToPhysics();

    var newVisual = window.CMR.CarBuilder.create(phys.spec);
    ctxRef.replaceCarVisual(newVisual);
    if (newVisual.setLightPod) newVisual.setLightPod(keepLights);

    phys.pos.copy(savedPos);
    phys.heading = savedHeading;
    newVisual.updateVisuals(phys, { throttle: 0, brake: 0, handbrake: 0 });

    if (window.CMR.DamageSystem) window.CMR.DamageSystem.repairAll(true);
    if (!silent && ctxRef.showToast) ctxRef.showToast("AUTO ELEGIDO: " + spec.name);
    window.CMR.Events.emit("vehicle:changed", spec);
    if (ctxRef.renderer && ctxRef.scene && ctxRef.camera) {
      try {
        if (newVisual.warmupMirrors) newVisual.warmupMirrors(ctxRef.renderer, ctxRef.scene);
        if (ctxRef.renderer.compile) ctxRef.renderer.compile(ctxRef.scene, ctxRef.camera);
      } catch (eSw) {}
    }
    previewCarId = isOpen ? spec.id : null;
    syncStudioCar(true);
    if (isOpen) renderOverlayContent();
    return true;
  }

  function getFavList() {
    return (window.CMR.Storage && window.CMR.Storage.getFavorites) ? window.CMR.Storage.getFavorites() : [];
  }
  function isFavCar(id) {
    return (window.CMR.Storage && window.CMR.Storage.isFavorite) ? window.CMR.Storage.isFavorite(id) : false;
  }

  function getActiveCarSpec() {
    if (!window.CMR.CarSpecs) return { id: "focus_rs_wrc_04", name: "CALDER KESTREL RS PRO", categoryLabel: "PRO RALLY" };
    var id = previewCarId || window.CMR.CarSpecs.getSelectedId();
    return window.CMR.CarSpecs.getById(id) || window.CMR.CarSpecs.getSelected();
  }

  function setPreviewCar(carId, skipRender) {
    if (!carId) return;
    if (previewHoverTimer) { clearTimeout(previewHoverTimer); previewHoverTimer = null; }
    previewCarId = carId;
    syncStudioCar(false);
    if (!skipRender && isOpen) renderOverlayContent();
  }

  function schedulePreviewCar(carId) {
    if (!carId || carId === previewCarId) return;
    if (previewHoverTimer) clearTimeout(previewHoverTimer);
    previewHoverTimer = setTimeout(function () {
      previewHoverTimer = null;
      if (!isOpen || activeTab === "setup" || activeTab === "service") return;
      previewCarId = carId;
      syncStudioCar(false);
    }, 110);
  }

  function sortCars(list) {
    var GS = window.CMR.GarageStats;
    var arr = list.slice();
    if (!GS || activeSort === "default") return arr;
    arr.sort(function (a, b) {
      if (activeSort === "hp_desc") return GS.powerHp(b) - GS.powerHp(a);
      if (activeSort === "speed_desc") return (b.topSpeedKmh || 0) - (a.topSpeedKmh || 0);
      if (activeSort === "handling_desc") {
        var ha = (a.ratings && a.ratings.handling) || 0;
        var hb = (b.ratings && b.ratings.handling) || 0;
        return hb - ha;
      }
      return 0;
    });
    return arr;
  }

  function getCatalogCars(mode) {
    var all = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var GS = window.CMR.GarageStats;
    var favs = (mode === "favorites") ? getFavList() : null;
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var c = all[i];
      if (mode === "models" && GS && GS.brandOf(c) !== activeBrand) continue;
      if (mode === "favorites" && favs.indexOf(c.id) < 0) continue;
      if (activeCatFilter !== "all" && GS && GS.classOf(c) !== activeCatFilter) continue;
      out.push(c);
    }
    return sortCars(out);
  }

  function getShowroomStripCars() {
    var all = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var GS = window.CMR.GarageStats;
    if (prevCatalogView === "models" && GS && activeBrand) {
      var byBr = [];
      for (var i = 0; i < all.length; i++) if (GS.brandOf(all[i]) === activeBrand) byBr.push(all[i]);
      if (byBr.length) return byBr;
    }
    if (prevCatalogView === "favorites") {
      var favs = getFavList();
      var byFav = [];
      for (var j = 0; j < all.length; j++) if (favs.indexOf(all[j].id) >= 0) byFav.push(all[j]);
      if (byFav.length) return byFav;
    }
    return all;
  }

  function getFilteredCars() {
    if (activeTab === "models" || activeTab === "my_vehicles" || activeTab === "favorites") {
      return getCatalogCars(activeTab);
    }
    return getShowroomStripCars();
  }

  var stripWheelAt = 0;
  function cycleCarClamped(delta) {
    var now = Date.now();
    if (now - stripWheelAt < 220) return;
    stripWheelAt = now;
    cycleCar(delta);
  }

  function toggleStats() {
    statsHidden = !statsHidden;
    if (statsHidden) { studioAutoSpin = true; studioTargetAngle = null; activeCamPreset = "orbit"; }
    renderOverlayContent();
  }

  function cycleCar(delta) {
    var list = getShowroomStripCars();
    if (!list.length) return;
    var curId = previewCarId || (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : list[0].id);
    var idx = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === curId) { idx = i; break; }
    }
    var next = list[(idx + delta + list.length) % list.length];
    playUiTick(false);
    setPreviewCar(next.id, false);
  }

  function setCamPreset(preset) {
    activeCamPreset = preset || "orbit";
    studioTargetZoom = 1.0;
    if (preset === "orbit") {
      studioTargetAngle = null;
      studioTargetPitch = 0.17;
      studioAutoSpin = true;
    } else if (preset === "front") {
      studioTargetAngle = 0.42;
      studioTargetPitch = 0.13;
      studioAutoSpin = false;
    } else if (preset === "side") {
      studioTargetAngle = 1.57;
      studioTargetPitch = 0.11;
      studioAutoSpin = false;
    } else if (preset === "rear") {
      studioTargetAngle = 2.72;
      studioTargetPitch = 0.14;
      studioAutoSpin = false;
    }
  }

  function applyPreset(key) {
    var pr = PRESETS[key];
    if (!pr) return;
    for (var k in setupState) {
      if (pr[k] !== undefined) setupState[k] = pr[k];
    }
    applySetupToPhysics();
    syncStudioCar(false);
    if (ctxRef && ctxRef.showToast) ctxRef.showToast("PUESTA A PUNTO: " + pr.name);
    if (isOpen) renderOverlayContent();
  }

  function fmtSlider(key, v) {
    if (key === "rideOffset") return (v >= 0 ? "+" : "") + Math.round(v * 1000) + " mm";
    if (key === "brakeBiasFront") return Math.round(v * 100) + "% DEL";
    if (key === "centerDiffRearBias") return Math.round(v * 100) + "% TRAS";
    return Math.round(v * 100) + "%";
  }

  function hexFromInt(val) {
    return "#" + ("000000" + ((val || 0) & 0xffffff).toString(16)).slice(-6);
  }

  // v5.6 — Ficha flotante del auto (arriba a la izquierda, sin cajas sólidas)
  function renderStatsOverlay(cur) {
    var GS = window.CMR.GarageStats;
    var drive = GS.driveOf(cur);
    var driveName = drive === "AWD" ? "TRACCIÓN INTEGRAL" : (drive === "FWD" ? "TRACCIÓN DELANTERA" : "TRACCIÓN TRASERA");
    var engine = String(cur.engineDesc || "").split("•")[0].replace(/\s+(AWD|4x4)\s*$/i, "").trim();
    var bars = GS.bars(cur), barsHtml = "";
    for (var b = 0; b < bars.length; b++) {
      barsHtml += '<div class="crg-bar-row"><span>' + bars[b].label + '</span>' +
        '<div class="crg-bar-track"><i style="width:' + bars[b].pct + '%"></i></div><b>' + bars[b].value + '</b></div>';
    }
    var bh = GS.behaviour(cur, setupState, drive);
    var dmg = window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : { overall: 100 };
    var overall = dmg.overall !== undefined ? dmg.overall : 100;
    function sq(n) { var h = ""; for (var k = 0; k < 10; k++) h += '<i' + (k < n ? ' class="on"' : '') + '></i>'; return h; }

    return [
      '<div class="crg-stats">',
      '  <div class="crg-name-row">' + (GS.brandEmblemSvg && GS.brandOf ? '<span class="crg-name-emblem" title="' + GS.brandOf(cur) + '">' + GS.brandEmblemSvg(GS.brandOf(cur)) + '</span>' : '') + '<div class="crg-name">' + (cur.name || "") + '</div></div>',
      '  <div class="crg-sub"><span>' + cleanLabel(cur.categoryLabel || "PRO RALLY") + ' · ' + engine + ' · ' + driveName + '</span><b>' + GS.powerHp(cur) + ' HP</b></div>',
      '  <div class="crg-bars">' + barsHtml + '</div>',
      '  <div class="crg-quad-wrap">',
      '    <div class="crg-quad">',
      '      <em class="t">ASFALTO</em><em class="b">TIERRA</em><em class="l">ESTABLE</em><em class="r">DERRAPE</em>',
      '      <u style="left:' + ((bh.x + 1) * 50).toFixed(1) + '%;top:' + ((1 - bh.y) * 50).toFixed(1) + '%"></u>',
      '    </div>',
      '    <div class="crg-squares">',
      '      <div><span>INTEGRIDAD</span><p>' + sq(GS.squares(overall, 10)) + '</p><b>' + GS.squares(overall, 10) + '/10</b></div>',
      '      <div><span>TRACCIÓN</span><p>' + sq(GS.tractionSquares(drive)) + '</p><b>' + drive + '</b></div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderCarStrip(list, curId) {
    var h = '<div class="crg-strip" id="crg-strip">';
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      h += '<button class="crg-thumb' + (c.id === curId ? ' active' : '') + '" data-car-id="' + c.id + '" aria-label="' + c.name + '" title="Clic para ver · Doble clic para confirmar">' +
           '<span class="crg-thumb-img" data-thumb="' + c.id + '">' + thumbHtml(c) + '</span>' +
           '<span class="crg-thumb-name">' + c.name + '</span></button>';
    }
    return h + '</div>';
  }

  function renderSetupTab() {
    var sliders = [
      { key: "springMultFront",    title: "RESORTES DELANTEROS",  min: 0.72, max: 1.35, step: 0.02, l: "BLANDO", r: "DURO" },
      { key: "springMultRear",     title: "RESORTES TRASEROS",    min: 0.72, max: 1.35, step: 0.02, l: "BLANDO", r: "DURO" },
      { key: "damperMult",         title: "AMORTIGUACIÓN",        min: 0.72, max: 1.40, step: 0.02, l: "SUAVE",  r: "FIRME" },
      { key: "arbMult",            title: "BARRAS ESTABILIZADORAS",min: 0.60, max: 1.45, step: 0.05, l: "BACHES", r: "ASFALTO" },
      { key: "rideOffset",         title: "ALTURA DEL AUTO",     min: -0.05,max: 0.06, step: 0.005,l: "-50 MM", r: "+60 MM" },
      { key: "gearScale",          title: "RELACIÓN DE CAJA",     min: 0.85, max: 1.18, step: 0.01, l: "LARGA",  r: "CORTA" },
      { key: "brakeBiasFront",     title: "REPARTO DE FRENOS",    min: 0.48, max: 0.74, step: 0.01, l: "TRASERO",r: "DELANTERO" },
      { key: "centerDiffRearBias", title: "DIFERENCIAL CENTRAL",  min: 0.40, max: 0.65, step: 0.01, l: "ESTABLE",r: "ÁGIL" },
      { key: "steerMult",          title: "DIRECCIÓN",            min: 0.85, max: 1.15, step: 0.01, l: "SUAVE",  r: "DIRECTA" }
    ];

    var html = '<div class="cr-field-label">AJUSTES LISTOS SEGÚN EL PISO</div><div class="cr-weather-row" style="margin-bottom:14px;">';
    var keys = ["gravel", "tarmac", "snow", "balanced"];
    for (var p = 0; p < keys.length; p++) {
      html += '<button class="cr-pill-btn" data-preset="' + keys[p] + '">' + PRESETS[keys[p]].name + '</button>';
    }
    html += '</div><div class="cr-setup-grid">';
    for (var i = 0; i < sliders.length; i++) {
      var sl = sliders[i];
      var val = setupState[sl.key];
      var pct = Math.max(0, Math.min(100, ((val - sl.min) / (sl.max - sl.min)) * 100));
      html += '<div class="cr-setup-box">' +
        '<div class="cr-setup-box-head"><span>' + sl.title + '</span><strong id="val-' + sl.key + '">' + fmtSlider(sl.key, val) + '</strong></div>' +
        '<input type="range" class="cr-range" data-setup-key="' + sl.key + '" min="' + sl.min + '" max="' + sl.max + '" step="' + sl.step + '" value="' + val + '" style="--val:' + pct.toFixed(1) + '%;" />' +
        '<div class="cr-setup-ends"><span>' + sl.l + '</span><span>' + sl.r + '</span></div>' +
        '</div>';
    }
    return html + "</div>";
  }

  function renderServiceTab() {
    var snap = window.CMR.DamageSystem ? window.CMR.DamageSystem.getState() : {
      overall: 100, engine: 100, turbo: 100, steering: 100, brakes: 100, body: 100,
      wheels: { fl: 100, fr: 100, rl: 100, rr: 100 },
      zones: { front: 0, rear: 0, left: 0, right: 0 }
    };
    var visual = window.CMR.Engine ? window.CMR.Engine.getContext().carVisual : (ctxRef && ctxRef.carVisual);
    var lightsOn = !!(visual && visual.isLightPodOn && visual.isLightPodOn());
    var overall = snap.overall !== undefined ? snap.overall : 100;
    var ovCol = overall >= 80 ? "#22a85b" : (overall >= 55 ? "#d98a12" : "#c81e1e");

    var items = [
      { key: "body",     label: "CARROCERÍA", hp: snap.body,       camAng: 0.55 },
      { key: "engine",   label: "MOTOR",           hp: snap.engine,     camAng: 0.20 },
      { key: "turbo",    label: "TURBO Y ESCAPE",             hp: snap.turbo,      camAng: 2.85 },
      { key: "steering", label: "DIRECCIÓN",     hp: snap.steering,   camAng: 0.72 },
      { key: "brakes",   label: "FRENOS",            hp: snap.brakes,     camAng: 1.35 },
      { key: "fl",       label: "RUEDA DELANTERA IZQUIERDA",   hp: snap.wheels.fl,  camAng: 1.05 },
      { key: "fr",       label: "RUEDA DELANTERA DERECHA",   hp: snap.wheels.fr,  camAng: -1.05 },
      { key: "rl",       label: "RUEDA TRASERA IZQUIERDA",  hp: snap.wheels.rl,  camAng: 2.15 },
      { key: "rr",       label: "RUEDA TRASERA DERECHA",  hp: snap.wheels.rr,  camAng: -2.15 }
    ];

    var html = [
      '<div class="cr-repair-banner">',
      '  <div>',
      '    <div class="cr-field-label" style="margin-bottom:4px;">ESTADO DEL AUTO</div>',
      '    <div class="cr-repair-overall">ESTADO GENERAL: <strong style="color:' + ovCol + ';">' + overall + '%</strong></div>',
      '  </div>',
      '  <div style="display:flex;gap:8px;flex-wrap:wrap;">',
      '    <button class="cr-btn primary" id="btn-repair-all">REPARAR TODO [F]</button>',
      '    <button class="cr-btn" id="btn-sim-damage">SIMULAR UN GOLPE</button>',
      '    <button class="cr-btn" id="btn-toggle-lights">FAROS: ' + (lightsOn ? "ON" : "OFF") + ' [L]</button>',
      '  </div>',
      '</div>',
      '<div class="cr-srv-grid">'
    ].join("\n");

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var col = it.hp >= 75 ? "#22a85b" : (it.hp >= 48 ? "#d98a12" : "#c81e1e");
      var isDamaged = it.hp < 100;
      html += '<div class="cr-srv-box' + (isDamaged ? ' damaged' : '') + '" data-inspect-ang="' + it.camAng + '">' +
        '<div class="cr-srv-top"><span>' + it.label + '</span><strong style="color:' + col + '">' + it.hp + '%</strong></div>' +
        '<div class="cr-srv-bar"><div style="width:' + it.hp + '%;background:' + col + ';"></div></div>' +
        '<div class="cr-srv-foot">' +
          (isDamaged
            ? '<span class="cr-dmg-tag">DAÑADO</span><button class="cr-step-btn active" data-repair-part="' + it.key + '">REPARAR</button>'
            : '<span class="cr-ok-tag">SIN DAÑOS</span>') +
        '</div>' +
        '</div>';
    }
    html += '</div>';
    return html;
  }

  function collectAllBrands(allCars, regionFilter) {
    var GS = window.CMR.GarageStats;
    var seen = {}, order = [];
    for (var i = 0; i < allCars.length; i++) {
      var br = GS.brandOf(allCars[i]);
      if (!seen[br]) {
        seen[br] = true;
        order.push(GS.brandProfile(br, allCars));
      }
    }
    order.sort(function (a, b) {
      if (a.name === "AKIRA" && b.name !== "AKIRA") return -1;
      if (b.name === "AKIRA" && a.name !== "AKIRA") return 1;
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
    if (!regionFilter || regionFilter === "all") return order;
    var filtered = [];
    for (var k = 0; k < order.length; k++) {
      if (order[k].region === regionFilter) filtered.push(order[k]);
    }
    return filtered;
  }

  function renderHubTopNav(allCars, curTab) {
    var favCount = getFavList().length;
    var brandCount = collectAllBrands(allCars, "all").length;
    var GS = window.CMR.GarageStats;
    var activeCatCount = (GS && GS.GARAGE_CATEGORIES) ? GS.GARAGE_CATEGORIES.length : 5;
    var isCarG = !!(window.CMR.Career && window.CMR.Career.isCareerMode && window.CMR.Career.isCareerMode());
    var ownedG = (isCarG && window.CMR.Career.getProfile) ? window.CMR.Career.getProfile().ownedCars.length : allCars.length;
    var tabs = [
      ["my_vehicles",   "MIS AUTOS", ownedG],
      ["manufacturers", "MARCAS", brandCount],
      ["categories",    "CATEGORÍAS", activeCatCount],
      ["favorites",     "FAVORITOS", favCount],
      ["collection",    "COLECCIÓN", ownedG + "/" + allCars.length]
    ];
    var html = "";
    for (var i = 0; i < tabs.length; i++) {
      var t = tabs[i];
      html += '<button class="g2-nav-tab' + (curTab === t[0] ? ' active' : '') + '" data-g2-nav="' + t[0] + '">' +
              t[1] + ' <em>' + t[2] + '</em></button>';
    }
    return [
      '<header class="g2-top g2-hide-clean">',
      '  <div class="g2-top-left">',
      '    <div class="g2-brand-mark"><img class="g2-brand-logo" src="assets/logo-wordmark-v3.svg" alt="STAGEMETRY" width="916" height="276" draggable="false" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27inline\x27;" /><strong style="display:none">STAGE<b>METRY</b></strong><span>GARAJE // ARCHIVO</span></div>',
      '  </div>',
      '  <nav class="g2-top-center" aria-label="Secciones del garaje">' + html + '</nav>',
      '  <div class="g2-top-right" style="display:flex;gap:6px;align-items:center;">',
      '    <button class="g2-btn sm" data-g2-nav="setup" title="Puesta a punto">TALLER</button>',
      '    <button class="g2-btn sm" id="g2-go-dealer" title="Comprar autos">CONCESIONARIO</button>',
      '    <button class="g2-btn" id="g2-btn-close">SALIR <kbd>ESC</kbd></button>',
      '  </div>',
      '</header>'
    ].join("\n");
  }

  function renderManufacturersView(allCars) {
    var GS = window.CMR.GarageStats;
    var allBrands = collectAllBrands(allCars, "all");
    var brands = collectAllBrands(allCars, activeRegionFilter);
    var activeProf = null;
    for (var i = 0; i < brands.length; i++) if (brands[i].name === activeBrand) { activeProf = brands[i]; break; }
    if (!activeProf && brands.length) { activeProf = brands[0]; activeBrand = activeProf.name; }
    if (!activeProf && allBrands.length) { activeProf = allBrands[0]; activeBrand = activeProf.name; }

    var regs = GS.regionsFor ? GS.regionsFor(allCars) : [["all", "TODAS"]];
    var regHtml = "";
    for (var r = 0; r < regs.length; r++) {
      regHtml += '<button class="g2-pill' + (activeRegionFilter === regs[r][0] ? ' active' : '') + '" data-g2-region="' + regs[r][0] + '">' + regs[r][1] + '</button>';
    }

    var cardsHtml = "";
    for (var b = 0; b < brands.length; b++) {
      var br = brands[b];
      var isAct = (activeProf && br.name === activeProf.name);
      cardsHtml += [
        '<div role="button" tabindex="0" class="g2-mfg-card' + (isAct ? ' active' : '') + '" data-g2-brand="' + br.name + '" data-g2-featured="' + (br.featured ? br.featured.id : '') + '">',
        '  <div class="g2-mfg-card-body">',
        '    <div class="g2-mfg-card-top"><span>' + br.code + '</span><span>' + br.countryName + '</span></div>',
        '    <div class="g2-mfg-emblem-wrap">' + GS.brandEmblemSvg(br.name) + '</div>',
        '    <div class="g2-mfg-name">' + br.name + '</div>',
        '    <div class="g2-mfg-spec">' + br.specialty + '</div>',
        '    <div class="g2-mfg-tagline">' + br.tagline + '</div>',
        '  </div>',
        '  <div class="g2-mfg-card-foot">',
        '    <span><strong>' + br.count + '</strong> ' + (br.count === 1 ? 'MODELO' : 'MODELOS') + '</span>',
        '    <span class="g2-mfg-enter">EXPLORAR →</span>',
        '  </div>',
        '</div>'
      ].join("\n");
    }

    var dossierHtml = renderBrandDossierInner(activeProf);

    return [
      renderHubTopNav(allCars, "manufacturers"),
      '<main class="g2-body">',
      '  <div class="g2-mfg-layout">',
      '    <section class="g2-mfg-main">',
      '      <div class="g2-section-head">',
      '        <div>',
      '          <div class="g2-kicker">CENTRO DE FABRICANTES · ' + allBrands.length + ' MARCAS · ' + allCars.length + ' VEHÍCULOS</div>',
      '          <h1 class="g2-title">SELECCIÓN DE FABRICANTES</h1>',
      '        </div>',
      '        <div class="g2-region-bar">' + regHtml + '</div>',
      '      </div>',
      '      <div class="g2-mfg-grid" id="g2-scroll-area">' + cardsHtml + '</div>',
      '    </section>',
      '    <aside class="g2-mfg-dossier" id="g2-mfg-dossier">' + dossierHtml + '</aside>',
      '  </div>',
      '</main>'
    ].join("\n");
  }

  function renderBrandDossierInner(prof) {
    if (!prof) return "";
    var GS = window.CMR.GarageStats;
    var catsHtml = "";
    for (var i = 0; i < prof.categories.length; i++) {
      catsHtml += '<span class="g2-tag">' + GS.classLabel(prof.categories[i]) + '</span>';
    }
    var feat = prof.featured;
    var featHtml = "";
    if (feat) {
      featHtml = [
        '<button class="g2-featured" data-g2-open-showroom="' + feat.id + '">',
        '  <div class="g2-featured-label"><span>VEHÍCULO DESTACADO</span><span>VER SHOWROOM 3D →</span></div>',
        '  <div class="g2-featured-row">',
        '    <div class="g2-featured-thumb" data-thumb="' + feat.id + '">' + thumbHtml(feat) + '</div>',
        '    <div class="g2-featured-info">',
        '      <strong>' + feat.name + '</strong>',
        '      <span>' + GS.classLabel(GS.classOf(feat)) + ' · ' + GS.powerHp(feat) + ' HP · ' + GS.driveOf(feat) + '</span>',
        '    </div>',
        '  </div>',
        '</button>'
      ].join("\n");
    }
    return [
      '<div>',
      '  <div class="g2-dossier-head">',
      '    <div>',
      '      <div class="g2-dossier-meta"><b>' + prof.code + '</b> · ' + prof.countryName + ' · ' + prof.regionName + '</div>',
      '      <h2 class="g2-dossier-name">' + prof.name + '</h2>',
      '    </div>',
      '    <div class="g2-dossier-emblem">' + GS.brandEmblemSvg(prof.name) + '</div>',
      '  </div>',
      '  <p class="g2-dossier-bio">' + prof.bio + '</p>',
      '  <div class="g2-dossier-stats">',
      '    <div class="g2-dossier-stat"><span>VEHÍCULOS</span><strong>' + prof.count + ' DISPONIBLE' + (prof.count === 1 ? '' : 'S') + '</strong></div>',
      '    <div class="g2-dossier-stat"><span>TRACCIÓN</span><strong>' + prof.drives.join(" / ") + '</strong></div>',
      '  </div>',
      '  <div class="g2-dossier-cats">' + catsHtml + '</div>',
      '</div>',
      '<div class="g2-dossier-stage-gap"></div>',
      '<div>',
      '  ' + featHtml,
      '  <button class="g2-btn accent g2-dossier-cta" data-g2-enter-brand="' + prof.name + '">VER ' + prof.count + ' ' + (prof.count === 1 ? 'MODELO' : 'MODELOS') + ' DE ' + prof.name + ' → <kbd>ENTER</kbd></button>',
      '</div>'
    ].join("\n");
  }

  function renderCompareBar(allCars) {
    if (!compareIds.length) return "";
    var GS = window.CMR.GarageStats;
    var a = null, b = null;
    for (var i = 0; i < allCars.length; i++) {
      if (allCars[i].id === compareIds[0]) a = allCars[i];
      if (compareIds[1] && allCars[i].id === compareIds[1]) b = allCars[i];
    }
    if (!a) return "";
    if (!b) {
      return [
        '<div class="g2-compare-bar">',
        '  <div class="g2-compare-head">',
        '    <span>COMPARADOR · 1/2 SELECCIONADO: <strong style="color:#fff;">' + a.name + '</strong> — ELEGÍ UN SEGUNDO VEHÍCULO</span>',
        '    <button class="g2-btn sm" id="g2-cmp-clear">CANCELAR</button>',
        '  </div>',
        '</div>'
      ].join("\n");
    }
    var hpA = GS.powerHp(a), hpB = GS.powerHp(b);
    var spA = a.topSpeedKmh || 0, spB = b.topSpeedKmh || 0;
    var acA = (a.ratings && a.ratings.accel) || 0, acB = (b.ratings && b.ratings.accel) || 0;
    var hnA = (a.ratings && a.ratings.handling) || 0, hnB = (b.ratings && b.ratings.handling) || 0;
    var msA = a.mass || 0, msB = b.mass || 0;
    function row(lbl, vA, vB, txtA, txtB, lowerWins) {
      var wA = lowerWins ? (vA < vB) : (vA > vB);
      var wB = lowerWins ? (vB < vA) : (vB > vA);
      return '<div class="g2-cmp-val' + (wA ? ' win' : '') + '">' + txtA + '</div>' +
             '<div class="g2-cmp-row-lbl">' + lbl + '</div>' +
             '<div class="g2-cmp-val right' + (wB ? ' win' : '') + '">' + txtB + '</div>';
    }
    return [
      '<div class="g2-compare-bar">',
      '  <div class="g2-compare-head">',
      '    <span>COMPARADOR TÉCNICO LADO A LADO</span>',
      '    <button class="g2-btn sm" id="g2-cmp-clear">CERRAR COMPARADOR</button>',
      '  </div>',
      '  <div class="g2-compare-grid">',
      '    <div class="g2-cmp-car"><div><strong>' + a.name + '</strong><span>' + GS.brandOf(a) + ' · ' + GS.driveOf(a) + '</span></div></div>',
      '    <div class="g2-cmp-row-lbl">VS</div>',
      '    <div class="g2-cmp-car right"><div><strong>' + b.name + '</strong><span>' + GS.brandOf(b) + ' · ' + GS.driveOf(b) + '</span></div></div>',
      '    ' + row("POTENCIA", hpA, hpB, hpA + " HP", hpB + " HP", false),
      '    ' + row("VEL. MÁXIMA", spA, spB, spA + " KM/H", spB + " KM/H", false),
      '    ' + row("ACELERACIÓN", acA, acB, acA, acB, false),
      '    ' + row("MANEJO", hnA, hnB, hnA, hnB, false),
      '    ' + row("PESO", msA, msB, msA + " KG", msB + " KG", true),
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function buildCategoryCardHtml(clsKey, label, carsInCat, isAllBrand) {
    var GS = window.CMR.GarageStats;
    if (!carsInCat.length) return "";
    var feat = carsInCat[0];
    var minHp = Infinity, maxHp = -Infinity, maxSpd = 0;
    for (var i = 0; i < carsInCat.length; i++) {
      var hp = GS.powerHp(carsInCat[i]);
      if (hp < minHp) minHp = hp;
      if (hp > maxHp) { maxHp = hp; feat = carsInCat[i]; }
      if ((carsInCat[i].topSpeedKmh || 0) > maxSpd) maxSpd = carsInCat[i].topSpeedKmh || 0;
    }
    var hpRange = (minHp === maxHp) ? (maxHp + " HP") : (minHp + "–" + maxHp + " HP");
    var attr = isAllBrand ? 'data-g2-open-brand-cat="all"' : ('data-g2-open-cat="' + clsKey + '"');
    return [
      '<button class="g2-cat-card" ' + attr + '>',
      '  <div class="g2-cat-card-media" data-thumb="' + feat.id + '">' + thumbHtml(feat) + '</div>',
      '  <div class="g2-cat-card-body">',
      '    <div class="g2-cat-card-top"><span>' + carsInCat.length + (carsInCat.length === 1 ? ' VEHÍCULO' : ' VEHÍCULOS') + '</span><span>' + hpRange + '</span></div>',
      '    <div class="g2-cat-card-title">' + label + '</div>',
      '    <div class="g2-cat-card-foot"><span>DESTACADO: ' + feat.name + '</span><span class="g2-mfg-enter">VER →</span></div>',
      '  </div>',
      '</button>'
    ].join("\n");
  }

  // v5.121 — Tarjeta de una de las 5 categorías fijas (se muestra aunque todavía no tenga autos)
  function buildGarageCategoryCardHtml(def, carsInCat) {
    var GS = window.CMR.GarageStats;
    var n = carsInCat.length;
    var feat = null, minHp = Infinity, maxHp = -Infinity;
    for (var i = 0; i < n; i++) {
      var hp = GS.powerHp(carsInCat[i]);
      if (hp < minHp) minHp = hp;
      if (hp > maxHp) { maxHp = hp; feat = carsInCat[i]; }
    }
    var hpRange = !n ? "—" : ((minHp === maxHp) ? (maxHp + " HP") : (minHp + "–" + maxHp + " HP"));
    var countLbl = n + (n === 1 ? " AUTO DISPONIBLE" : " AUTOS DISPONIBLES");
    return [
      '<button class="g2-cat-card g2-cat5-card' + (n ? '' : ' is-empty') + '" data-g2-open-cat="' + def.id + '" data-g2-cat-id="' + def.id + '">',
      '  <div class="g2-cat-card-media"' + (feat ? ' data-thumb="' + feat.id + '"' : '') + '>' + (feat ? thumbHtml(feat) : '<div class="g2-cat5-placeholder"><span>' + def.name + '</span></div>') + '</div>',
      '  <div class="g2-cat-card-body">',
      '    <div class="g2-cat-card-top"><span class="g2-cat5-count"><b>' + n + '</b> ' + (n === 1 ? 'AUTO DISPONIBLE' : 'AUTOS DISPONIBLES') + '</span><span>' + hpRange + '</span></div>',
      '    <div class="g2-cat-card-title">' + def.name + '</div>',
      '    <div class="g2-cat5-desc">' + def.desc + '</div>',
      '    <div class="g2-cat-card-foot"><span>' + (feat ? ('DESTACADO: ' + feat.name) : 'SIN AUTOS TODAVÍA') + '</span><span class="g2-mfg-enter">VER →</span></div>',
      '  </div>',
      '</button>'
    ].join("\n");
  }

  function renderCategoriesView(allCars) {
    var GS = window.CMR.GarageStats;
    var cardsHtml = "";
    var cats = GS.GARAGE_CATEGORIES;
    for (var i = 0; i < cats.length; i++) {
      var list = [];
      for (var j = 0; j < allCars.length; j++) if (GS.classOf(allCars[j]) === cats[i].id) list.push(allCars[j]);
      cardsHtml += buildGarageCategoryCardHtml(cats[i], list);
    }
    return [
      renderHubTopNav(allCars, "categories"),
      '<main class="g2-body">',
      '  <div class="g2-cat-wrap">',
      '    <div class="g2-section-head">',
      '      <div><div class="g2-kicker">DISCIPLINAS · ' + cats.length + ' CATEGORÍAS · ' + allCars.length + (allCars.length === 1 ? ' VEHÍCULO' : ' VEHÍCULOS') + '</div><h1 class="g2-title">CATEGORÍAS</h1></div>',
      '    </div>',
      '    <div class="g2-cat-grid g2-cat5-grid" id="g2-scroll-area">' + cardsHtml + '</div>',
      '  </div>',
      '</main>'
    ].join("\n");
  }

  function renderBrandCategoriesView(allCars) {
    var GS = window.CMR.GarageStats;
    var prof = GS.brandProfile(activeBrand, allCars);
    var cardsHtml = buildCategoryCardHtml("all", "TODOS LOS MODELOS", prof.cars, true);
    for (var i = 0; i < prof.categories.length; i++) {
      var ck = prof.categories[i];
      var list = [];
      for (var j = 0; j < prof.cars.length; j++) if (GS.classOf(prof.cars[j]) === ck) list.push(prof.cars[j]);
      if (!list.length) continue;
      cardsHtml += buildCategoryCardHtml(ck, GS.classLabel(ck), list, false);
    }
    return [
      '<header class="g2-top g2-hide-clean">',
      '  <div class="g2-top-left">',
      '    <div class="g2-crumb">',
      '      <button class="g2-crumb-link" data-g2-nav="manufacturers">FABRICANTES</button>',
      '      <i>/</i><strong>' + prof.name + '</strong>',
      '    </div>',
      '  </div>',
      '  <div class="g2-top-center">',
      '    <span class="g2-kicker" style="margin:0;">' + prof.code + ' · ' + prof.countryName + ' · ' + prof.categories.length + ' CATEGORÍAS</span>',
      '  </div>',
      '  <div class="g2-top-right">',
      '    <button class="g2-btn" data-g2-nav="manufacturers">← FABRICANTES <kbd>ESC</kbd></button>',
      '  </div>',
      '</header>',
      '<main class="g2-body">',
      '  <div class="g2-cat-wrap">',
      '    <div class="g2-section-head">',
      '      <div><div class="g2-kicker">SELECCIÓN DE CATEGORÍA · ' + prof.name + '</div><h1 class="g2-title">' + prof.name + ' // CATEGORÍAS</h1></div>',
      '      <div class="g2-cat-controls"><div class="g2-dossier-emblem">' + GS.brandEmblemSvg(prof.name) + '</div></div>',
      '    </div>',
      '    <div class="g2-cat-grid" id="g2-scroll-area">' + cardsHtml + '</div>',
      '  </div>',
      '</main>'
    ].join("\n");
  }

  function enterBrand(brandName, allCars) {
    var GS = window.CMR.GarageStats;
    activeBrand = brandName;
    activeCatFilter = "all";
    compareIds = [];
    gridScroll = 0;
    var prof = GS ? GS.brandProfile(brandName, allCars) : null;
    if (prof && prof.categories && prof.categories.length > 1) {
      activeTab = "brand_categories";
    } else {
      prevModelsParent = "manufacturers";
      prevCatalogView = "models";
      activeTab = "models";
    }
    renderOverlayContent();
  }

  function renderCatalogView(allCars, mode) {
    var GS = window.CMR.GarageStats;
    var equippedId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "";
    var favs = getFavList();
    var list = getCatalogCars(mode);

    // Base pool without category filter so we only display categories that exist in this pool
    var onlyOwned = (mode === "my_vehicles" && window.CMR.Career && window.CMR.Career.isCareerMode && window.CMR.Career.isCareerMode());
    if (onlyOwned) {
      list = list.filter(function (c) { return window.CMR.Career.ownsCar(c.id); });
    }
    var pool = [];
    for (var i = 0; i < allCars.length; i++) {
      var c0 = allCars[i];
      if (mode === "models" && GS.brandOf(c0) !== activeBrand) continue;
      if (mode === "favorites" && favs.indexOf(c0.id) < 0) continue;
      if (onlyOwned && !window.CMR.Career.ownsCar(c0.id)) continue;
      pool.push(c0);
    }

    var catHtml = "";
    for (var ct = 0; ct < GS.CLASS_TABS.length; ct++) {
      var ck = GS.CLASS_TABS[ct][0], cl = GS.CLASS_TABS[ct][1];
      if (ck !== "all" && mode !== "my_vehicles") {
        var hasC = false;
        for (var p = 0; p < pool.length; p++) if (GS.classOf(pool[p]) === ck) { hasC = true; break; }
        if (!hasC) continue;
      }
      catHtml += '<button class="g2-pill' + (activeCatFilter === ck ? ' active' : '') + '" data-g2-cat="' + ck + '">' + cl + '</button>';
    }

    var sortDefs = [["default", "ORDEN BASE"], ["hp_desc", "POTENCIA ↓"], ["speed_desc", "VELOCIDAD ↓"], ["handling_desc", "MANEJO ↓"]];
    var sortLbl = "ORDEN BASE";
    for (var sd = 0; sd < sortDefs.length; sd++) if (sortDefs[sd][0] === activeSort) sortLbl = sortDefs[sd][1];

    var topHtml = "";
    var kicker = "", heading = "";
    if (mode === "models") {
      var prof = GS.brandProfile(activeBrand, allCars);
      topHtml = [
        '<header class="g2-top g2-hide-clean">',
        '  <div class="g2-top-left">',
        '    <div class="g2-crumb">',
        '      <button class="g2-crumb-link" data-g2-nav="manufacturers">FABRICANTES</button>',
        (prevModelsParent === "brand_categories" ? '      <i>/</i><button class="g2-crumb-link" data-g2-nav="brand_categories">' + prof.name + '</button><i>/</i><strong>' + GS.classLabel(activeCatFilter) + '</strong>' : '      <i>/</i><strong>' + prof.name + '</strong>'),
        '    </div>',
        '  </div>',
        '  <div class="g2-top-center">',
        '    <span class="g2-kicker" style="margin:0;">' + prof.code + ' · ' + prof.countryName + ' · ' + prof.specialty + '</span>',
        '  </div>',
        '  <div class="g2-top-right">',
        '    <button class="g2-btn" id="g2-models-back">← ' + (prevModelsParent === "brand_categories" ? 'CATEGORÍAS' : 'FABRICANTES') + ' <kbd>ESC</kbd></button>',
        '  </div>',
        '</header>'
      ].join("\n");
      kicker = "CATÁLOGO OFICIAL · " + prof.count + (prof.count === 1 ? " MODELO" : " MODELOS");
      heading = prof.name;
    } else if (mode === "favorites") {
      topHtml = renderHubTopNav(allCars, "favorites");
      kicker = "SELECCIÓN PERSONAL · " + pool.length + " GUARDADO" + (pool.length === 1 ? "" : "S");
      heading = "FAVORITOS";
    } else {
      topHtml = renderHubTopNav(allCars, "my_vehicles");
      kicker = "FLOTA COMPLETA · " + pool.length + " VEHÍCULOS";
      heading = "MIS VEHÍCULOS";
    }

    var gridHtml = "";
    if (!list.length) {
      if (mode === "favorites") {
        gridHtml = [
          '<div class="g2-empty">',
          '  <strong>SIN FAVORITOS GUARDADOS</strong>',
          '  <p>Tocá la estrella ★ en cualquier vehículo del catálogo o del showroom 3D para tenerlo a mano acá.</p>',
          '  <button class="g2-btn primary" data-g2-nav="my_vehicles">EXPLORAR TODOS LOS VEHÍCULOS</button>',
          '</div>'
        ].join("\n");
      } else if (mode === "my_vehicles") {
        gridHtml = "";   // v5.121: el estado vacío de Mis Vehículos se dibuja abajo (g2-search-empty)
      } else {
        gridHtml = [
          '<div class="g2-empty">',
          '  <strong>SIN COINCIDENCIAS EN ESTA CATEGORÍA</strong>',
          '  <p>Probá limpiando el filtro para ver todos los modelos disponibles.</p>',
          '  <button class="g2-btn primary" data-g2-cat="all">MOSTRAR TODOS</button>',
          '</div>'
        ].join("\n");
      }
    } else {
      gridHtml = '<div class="g2-model-grid" id="g2-scroll-area">';
      for (var m = 0; m < list.length; m++) {
        var c = list[m];
        var isEq = (c.id === equippedId);
        var isFav = (favs.indexOf(c.id) >= 0);
        var isCmp = (compareIds.indexOf(c.id) >= 0);
        var unlocked = GS.isUnlocked(c);
        var cls = GS.classOf(c);
        var hp = GS.powerHp(c);
        var drv = GS.driveOf(c);
        var spd = c.topSpeedKmh || 190;
        var acc = (c.ratings && c.ratings.accel) || 85;
        var hnd = (c.ratings && c.ratings.handling) || 85;
        gridHtml += [
          '<article class="g2-model-card' + (isEq ? ' equipped' : '') + (isCmp ? ' comparing' : '') + '" data-g2-card-id="' + c.id + '" data-g2-search="' + GS.normalizeText(c.name + " " + GS.brandOf(c)).replace(/"/g, "") + '">',
          '  <div class="g2-model-media" data-g2-open-showroom="' + c.id + '">',
          '    <span data-thumb="' + c.id + '">' + thumbHtml(c) + '</span>',
          '    <div class="g2-model-badges">',
          '      <span class="g2-tag">' + GS.classLabel(cls) + '</span>',
          (c.bopPowerMult !== undefined ? '      <span class="g2-tag bop">BoP ' + ((c.bopMassDelta || 0) >= 0 ? '+' : '') + (c.bopMassDelta || 0) + 'KG</span>' : ''),
          (isEq ? '      <span class="g2-tag equipped">EQUIPADO</span>' : (!unlocked ? '      <span class="g2-tag locked">BLOQUEADO</span>' : '')),
          '    </div>',
          '    <button class="g2-fav-btn' + (isFav ? ' on' : '') + '" data-g2-fav="' + c.id + '" title="' + (isFav ? 'Quitar de favoritos' : 'Guardar en favoritos') + '" aria-label="Favorito">' + (isFav ? '★' : '☆') + '</button>',
          '  </div>',
          '  <div class="g2-model-body">',
          '    <div class="g2-model-brand">',
          '      <span class="g2-model-brand-l">' + GS.brandEmblemSvg(GS.brandOf(c)) + '<span>' + GS.brandOf(c) + '</span></span>',
          '      <span>' + ((function () {
        if (!window.CMR.Career || !window.CMR.Career.isCareerMode()) return unlocked ? 'DISPONIBLE' : 'BLOQUEADO';
        var cs2 = window.CMR.Career.getCarStatus(c.id);
        return cs2.status === 'OWNED' ? 'OWNED' : (cs2.status === 'AVAILABLE' ? window.CMR.Career.formatSC(cs2.meta.price) : 'BLOQUEADO');
      })()) + '</span>',
          '    </div>',
          '    <h3 class="g2-model-title" data-g2-open-showroom="' + c.id + '">' + c.name + '</h3>',
          '    <div class="g2-model-kpis">',
          '      <div class="g2-model-kpi"><span>POTENCIA</span><strong>' + hp + ' HP</strong></div>',
          '      <div class="g2-model-kpi"><span>TRACCIÓN</span><strong>' + drv + '</strong></div>',
          '      <div class="g2-model-kpi"><span>VEL. MÁX</span><strong>' + spd + '</strong></div>',
          '    </div>',
          '    <div class="g2-mini-bars">',
          '      <div class="g2-mini-bar"><span>ACELER.</span><div class="g2-mini-track"><i style="width:' + acc + '%"></i></div><b>' + acc + '</b></div>',
          '      <div class="g2-mini-bar"><span>MANEJO</span><div class="g2-mini-track"><i style="width:' + hnd + '%"></i></div><b>' + hnd + '</b></div>',
          '    </div>',
          '    <div class="g2-model-actions">',
          '      <button class="g2-btn sm primary" data-g2-open-showroom="' + c.id + '">SHOWROOM 3D</button>',
          '      <button class="g2-btn sm' + (isCmp ? ' active' : '') + '" data-g2-compare="' + c.id + '" title="Comparar hasta 2 autos">' + (isCmp ? 'VS ✓' : 'VS') + '</button>',
          (unlocked ? ('      <button class="g2-btn sm' + (isEq ? ' active' : '') + '" data-g2-equip="' + c.id + '">' + (isEq ? 'ACTIVO' : 'ELEGIR') + '</button>') : ''),
          '    </div>',
          '  </div>',
          '</article>'
        ].join("\n");
      }
      gridHtml += '</div>';
    }

    return [
      topHtml,
      '<main class="g2-body">',
      '  <div class="g2-cat-wrap">',
      '    <div class="g2-section-head">',
      '      <div><div class="g2-kicker">' + kicker + '</div><h1 class="g2-title">' + heading + '</h1></div>',
      '      <div class="g2-cat-controls">',
      '        <button class="g2-btn sm" id="g2-btn-sort">' + sortLbl + '</button>',
      '      </div>',
      '    </div>',
      (mode === "my_vehicles"
        ? [
          '    <div class="g2-search-bar" id="g2-search-bar">',
          '      <label class="g2-search-field" for="g2-search-input">',
          '        <span class="g2-search-ico" aria-hidden="true">⌕</span>',
          '        <input type="search" id="g2-search-input" class="g2-search-input" placeholder="Buscar por nombre o fabricante" autocomplete="off" spellcheck="false" aria-label="Buscar por nombre o fabricante" value="' + String(activeSearch || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;") + '" />',
          '        <button type="button" class="g2-search-clear" id="g2-search-clear" aria-label="Borrar búsqueda"' + (activeSearch ? '' : ' hidden') + '>×</button>',
          '      </label>',
          '      <div class="g2-search-cats" role="group" aria-label="Filtrar por categoría">' + catHtml + '</div>',
          '      <span class="g2-search-count" id="g2-search-count"></span>',
          '    </div>'
        ].join("\n")
        : (pool.length > 0 ? '    <div class="g2-cat-toolbar"><div class="g2-cat-filters">' + catHtml + '</div></div>' : '')),
      '    ' + gridHtml,
      (mode === "my_vehicles"
        ? [
          '    <div class="g2-empty g2-search-empty" id="g2-search-empty"' + (list.length ? ' hidden' : '') + '>',
          '      <strong>SIN RESULTADOS</strong>',
          '      <p>Ningún vehículo coincide con la búsqueda o la categoría elegida.</p>',
          '      <button class="g2-btn primary" id="g2-search-reset">Limpiar filtros</button>',
          '    </div>'
        ].join("\n")
        : ''),
      '    ' + renderCompareBar(allCars),
      '  </div>',
      '</main>'
    ].join("\n");
  }

  function renderCollectionView(allCars) {
    var GS = window.CMR.GarageStats;
    var equippedId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "";
    var favCount = getFavList().length;
    var brands = collectAllBrands(allCars, "all");
    var unlockedCnt = 0;
    var catCounts = {};
    for (var i = 0; i < allCars.length; i++) {
      if (GS.isUnlocked(allCars[i])) unlockedCnt++;
      var cl = GS.classOf(allCars[i]);
      catCounts[cl] = (catCounts[cl] || 0) + 1;
    }
    var career = (window.CMR.DriveStats && window.CMR.DriveStats.getCareer) ? window.CMR.DriveStats.getCareer() : { km: 0, stages: 0 };
    var records = (window.CMR.Storage && window.CMR.Storage.getAllRecords) ? window.CMR.Storage.getAllRecords() : {};
    var medals = { gold: 0, silver: 0, bronze: 0 };
    var recKeys = Object.keys(records);
    for (var r = 0; r < recKeys.length; r++) {
      var md = records[recKeys[r]] && records[recKeys[r]].medal;
      if (md === "gold") medals.gold++;
      else if (md === "silver") medals.silver++;
      else if (md === "bronze") medals.bronze++;
    }

    var catBoxes = "";
    for (var ct = 0; ct < GS.CLASS_TABS.length; ct++) {
      var ck = GS.CLASS_TABS[ct][0];
      if (ck === "all" || !catCounts[ck]) continue;
      catBoxes += '<div class="g2-col-cat-box">' + GS.CLASS_TABS[ct][1] + '<strong>' + catCounts[ck] + '</strong></div>';
    }

    var groupsHtml = "";
    for (var b = 0; b < brands.length; b++) {
      var br = brands[b];
      var itemsHtml = "";
      for (var k = 0; k < br.cars.length; k++) {
        var c = br.cars[k];
        var isEq = (c.id === equippedId);
        itemsHtml += [
          '<button class="g2-col-item' + (isEq ? ' equipped' : '') + '" data-g2-open-showroom="' + c.id + '">',
          '  <span class="g2-col-thumb" data-thumb="' + c.id + '">' + thumbHtml(c) + '</span>',
          '  <span class="g2-col-item-info">',
          '    <strong>' + c.name + (isFavCar(c.id) ? ' ★' : '') + '</strong>',
          '    <span>' + GS.classLabel(GS.classOf(c)) + ' · ' + GS.powerHp(c) + ' HP' + (isEq ? ' · ACTIVO' : '') + '</span>',
          '  </span>',
          '</button>'
        ].join("\n");
      }
      groupsHtml += [
        '<div class="g2-col-group">',
        '  <div class="g2-col-group-head">',
        '    <div class="g2-col-group-l">' + GS.brandEmblemSvg(br.name) + '<strong>' + br.name + '</strong><span>' + br.countryName + ' · ' + br.count + '/' + br.count + '</span></div>',
        '    <button class="g2-btn sm" data-g2-enter-brand="' + br.name + '">VER CATÁLOGO →</button>',
        '  </div>',
        '  <div class="g2-col-items">' + itemsHtml + '</div>',
        '</div>'
      ].join("\n");
    }

    return [
      renderHubTopNav(allCars, "collection"),
      '<main class="g2-body">',
      '  <div class="g2-cat-wrap">',
      '    <div class="g2-section-head">',
      '      <div><div class="g2-kicker">ARCHIVO GENERAL · PROGRESO REAL DEL PILOTO</div><h1 class="g2-title">COLECCIÓN</h1></div>',
      '    </div>',
      '    <div class="g2-col-kpis">',
      '      <div class="g2-col-kpi"><span>VEHÍCULOS</span><strong>' + unlockedCnt + ' / ' + allCars.length + '</strong><small>100% DISPONIBLES</small></div>',
      '      <div class="g2-col-kpi"><span>FABRICANTES</span><strong>' + brands.length + '</strong><small>MARCAS REGISTRADAS</small></div>',
      '      <div class="g2-col-kpi"><span>FAVORITOS</span><strong>' + favCount + '</strong><small>EN TU SELECCIÓN</small></div>',
      '      <div class="g2-col-kpi"><span>MEDALLAS / KM</span><strong>' + (medals.gold + medals.silver + medals.bronze) + '</strong><small>' + (career.km || 0) + ' KM · ' + (career.stages || 0) + ' TRAMOS</small></div>',
      '    </div>',
      '    <div class="g2-col-cats">' + catBoxes + '</div>',
      '    <div class="g2-col-groups" id="g2-scroll-area">' + groupsHtml + '</div>',
      '  </div>',
      '</main>'
    ].join("\n");
  }

  function renderShowroomView(allCars, mode) {
    var GS = window.CMR.GarageStats;
    var curCar = getActiveCarSpec();
    var equippedId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : curCar.id;
    var isEq = (curCar.id === equippedId);
    var isFav = isFavCar(curCar.id);
    var unlocked = GS.isUnlocked(curCar);
    var brName = GS.brandOf(curCar);
    var list = getShowroomStripCars();
    var curIdx = 0;
    for (var i = 0; i < list.length; i++) if (list[i].id === curCar.id) curIdx = i;
    function two(v) { return (v < 10 ? "0" : "") + v; }

    var backLbl = (prevCatalogView === "models") ? brName
      : (prevCatalogView === "favorites" ? "FAVORITOS"
      : (prevCatalogView === "collection" ? "COLECCIÓN"
      : (prevCatalogView === "my_vehicles" ? "MIS VEHÍCULOS" : "FABRICANTES")));

    var leftHtml = "";
    if (mode === "showroom") {
      leftHtml = [
        '<div class="g2-sr-stats g2-hide-clean">',
        '  <div class="g2-sr-kicker">' + GS.brandEmblemSvg(brName) + '<span>' + brName + ' · ' + GS.countryNameOf(curCar) + '</span>' + (isEq ? '<span class="g2-tag equipped">EQUIPADO</span>' : '') + '</div>',
        (curCar.description ? '  <p class="g2-sr-desc">' + curCar.description + '</p>' : ''),
        '  ' + renderStatsOverlay(curCar),
        '</div>'
      ].join("\n");
    } else if (mode === "setup") {
      leftHtml = '<section class="crg-panel g2-hide-clean">' + renderSetupTab() + '</section>';
    } else {
      leftHtml = '<section class="crg-panel g2-hide-clean">' + renderServiceTab() + '</section>';
    }

    return [
      '<header class="g2-top g2-hide-clean">',
      '  <div class="g2-top-left">',
      '    <div class="g2-crumb">',
      '      <button class="g2-crumb-link" data-g2-nav="manufacturers">FABRICANTES</button>',
      '      <i>/</i><button class="g2-crumb-link" id="g2-crumb-back">' + backLbl + '</button>',
      '      <i>/</i><strong>' + curCar.name + '</strong>',
      '    </div>',
      '  </div>',
      '  <nav class="g2-top-center">',
      '    <button class="g2-nav-tab' + (mode === "showroom" ? ' active' : '') + '" data-g2-nav="showroom">SHOWROOM 3D</button>',
      '    <button class="g2-nav-tab' + (mode === "setup"    ? ' active' : '') + '" data-g2-nav="setup">PUESTA A PUNTO</button>',
      '    <button class="g2-nav-tab' + (mode === "service"  ? ' active' : '') + '" data-g2-nav="service">REPARACIÓN 3D</button>',
      '  </nav>',
      '  <div class="g2-top-right">',
      '    <button class="g2-btn sm' + (isFav ? ' active' : '') + '" data-g2-fav="' + curCar.id + '" title="Favorito">' + (isFav ? '★' : '☆') + '</button>',
      '    <button class="g2-btn sm' + (activeCamPreset === "orbit" ? ' active' : '') + '" data-studio-cam="orbit">360°</button>',
      '    <button class="g2-btn sm' + (activeCamPreset === "front" ? ' active' : '') + '" data-studio-cam="front">FRONTAL</button>',
      '    <button class="g2-btn sm' + (activeCamPreset === "side"  ? ' active' : '') + '" data-studio-cam="side">LATERAL</button>',
      '    <button class="g2-btn sm' + (activeCamPreset === "rear"  ? ' active' : '') + '" data-studio-cam="rear">TRASERA</button>',
      '    <button class="g2-btn sm icon" id="g2-zoom-out" title="Alejar">−</button>',
      '    <button class="g2-btn sm icon" id="g2-zoom-in" title="Acercar">+</button>',
      '  </div>',
      '</header>',
      '<div class="g2-sr-mid">',
      '  <div class="g2-sr-left">' + leftHtml + '</div>',
      '  <div class="g2-sr-right g2-hide-clean">',
      '    <div class="g2-sr-hint">ARRASTRÁ PARA ROTAR · RUEDA PARA ZOOM</div>',
      '  </div>',
      '</div>',
      '<footer class="g2-sr-bottom">',
      (mode === "showroom" && list.length > 1
        ? '  <div class="g2-sr-strip-head g2-hide-clean"><span><b>' + two(curIdx + 1) + '</b>/' + two(list.length) + ' · ' + backLbl + '</span><span>← / → CAMBIAR</span></div>\n  <div class="g2-hide-clean">' + renderCarStrip(list, curCar.id) + '</div>'
        : ''),
      '  <div class="g2-sr-actions">',
      '    <div class="g2-sr-act-group">',
      '      <button class="g2-btn" id="g2-sr-back">← ' + backLbl + ' <kbd>ESC</kbd></button>',
      '      <button class="g2-btn" id="btn-toggle-stats">' + (statsHidden ? 'MOSTRAR DATOS' : 'VER 360° LIMPIO') + ' <kbd>H</kbd></button>',
      '    </div>',
      '    <div class="g2-sr-act-group">',
      (function () {
        var crS = window.CMR.Career;
        if (!crS || !crS.isCareerMode()) {
          return unlocked
            ? '      <button class="g2-btn accent" id="g2-sr-confirm">' + (isEq ? 'CONFIRMAR Y SALIR' : 'SELECCIONAR Y SALIR') + ' <kbd>ENTER</kbd></button>'
            : '      <button class="g2-btn" disabled>VEHÍCULO BLOQUEADO</button>';
        }
        var cs = crS.getCarStatus(curCar.id);
        if (cs.status === "OWNED") {
          return '      <button class="g2-btn accent" id="g2-sr-confirm">' + (isEq ? 'EQUIPADO · SALIR' : 'EQUIPAR Y SALIR') + ' <kbd>ENTER</kbd></button>';
        }
        if (cs.status === "AVAILABLE") {
          return '      <button class="g2-btn accent" id="g2-sr-buy">COMPRAR · ' + crS.formatSC(cs.meta.price) + '</button>';
        }
        return '      <button class="g2-btn" id="g2-sr-req" data-req="' + String(cs.reason || 'Bloqueado').replace(/"/g, '&quot;') + '">BLOQUEADO · ' + String(cs.reason || '').toUpperCase() + '</button>';
      })(),
      '    </div>',
      '  </div>',
      '</footer>'
    ].join("\n");
  }

  function renderOverlayContent() {
    if (!overlayEl) return;
    var allCars = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var GS = window.CMR.GarageStats;

    // En fabricantes, previsualizar el destacado de la marca activa si no hay preview elegido
    if (activeTab === "manufacturers" && GS) {
      var prof0 = GS.brandProfile(activeBrand, allCars);
      if (prof0 && prof0.featured && !previewCarId) previewCarId = prof0.featured.id;
    }
    syncStudioCar(false);

    var oldStrip = document.getElementById("crg-strip");
    if (oldStrip) stripScroll = oldStrip.scrollLeft;
    var oldArea = document.getElementById("g2-scroll-area");
    if (oldArea) gridScroll = oldArea.scrollTop;

    overlayEl.className = "crg crg2" + (isOpen ? "" : " hidden");
    overlayEl.setAttribute("data-tab", activeTab);

    var inner = "";
    if (activeTab === "manufacturers") inner = renderManufacturersView(allCars);
    else if (activeTab === "categories") inner = renderCategoriesView(allCars);
    else if (activeTab === "brand_categories") inner = renderBrandCategoriesView(allCars);
    else if (activeTab === "models" || activeTab === "my_vehicles" || activeTab === "favorites") inner = renderCatalogView(allCars, activeTab);
    else if (activeTab === "collection") inner = renderCollectionView(allCars);
    else if (activeTab === "setup") inner = renderShowroomView(allCars, "setup");
    else if (activeTab === "service") inner = renderShowroomView(allCars, "service");
    else inner = renderShowroomView(allCars, "showroom");

    overlayEl.innerHTML = '<div class="g2-root g2-view-' + activeTab + (statsHidden ? ' g2-clean' : '') + '" id="cr-studio-drag-zone">' +
      '<div class="g2-grid-bg" aria-hidden="true"></div>' + inner + '</div>';

    var newArea = document.getElementById("g2-scroll-area");
    if (newArea && gridScroll > 0) newArea.scrollTop = gridScroll;

    var strip = document.getElementById("crg-strip");
    if (strip) {
      var act = strip.querySelector(".crg-thumb.active");
      var tgt = act ? (act.offsetLeft + act.offsetWidth * 0.5 - strip.clientWidth * 0.5) : 0;
      if (stripScroll >= 0) {
        strip.scrollLeft = stripScroll;
        try { strip.scrollTo({ left: tgt, behavior: "smooth" }); } catch (e) { strip.scrollLeft = tgt; }
      } else {
        strip.scrollLeft = tgt;
      }
    }
    queueThumbs();

    // ---- Bindings globales ----
    var navBtns = overlayEl.querySelectorAll("[data-g2-nav]");
    for (var n = 0; n < navBtns.length; n++) {
      navBtns[n].addEventListener("click", function () {
        playUiTick(false);
        var to = this.getAttribute("data-g2-nav");
        if (previewHoverTimer) { clearTimeout(previewHoverTimer); previewHoverTimer = null; }
        if (to === "setup" || to === "service") {
          // El taller siempre edita el auto equipado; nunca equipa un auto solo por previsualizarlo
          previewCarId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : null;
        }
        if (to === "manufacturers" || to === "my_vehicles" || to === "favorites" || to === "collection") {
          activeCatFilter = "all";
          activeSearch = "";
          compareIds = [];
          gridScroll = 0;
          prevCatalogView = to;
        }
        activeTab = to;
        statsHidden = false;
        setCamPreset("orbit");
        renderOverlayContent();
      });
    }

    var regBtns = overlayEl.querySelectorAll("[data-g2-region]");
    for (var rg = 0; rg < regBtns.length; rg++) {
      regBtns[rg].addEventListener("click", function () {
        playUiTick(false);
        activeRegionFilter = this.getAttribute("data-g2-region");
        gridScroll = 0;
        renderOverlayContent();
      });
    }

    var mfgCards = overlayEl.querySelectorAll("[data-g2-brand]");
    for (var mc = 0; mc < mfgCards.length; mc++) {
      mfgCards[mc].addEventListener("mouseenter", function () {
        var br = this.getAttribute("data-g2-brand");
        var featId = this.getAttribute("data-g2-featured");
        if (br && br !== activeBrand) {
          activeBrand = br;
          var allC = overlayEl.querySelectorAll("[data-g2-brand]");
          for (var x = 0; x < allC.length; x++) allC[x].classList.toggle("active", allC[x].getAttribute("data-g2-brand") === br);
          var dEl = document.getElementById("g2-mfg-dossier");
          if (dEl && GS) {
            dEl.innerHTML = renderBrandDossierInner(GS.brandProfile(br, allCars));
            bindDossierDynamicEvents(dEl);
            queueThumbs();
          }
          if (featId) schedulePreviewCar(featId);
        }
      });
      mfgCards[mc].addEventListener("click", function () {
        playUiTick(true);
        enterBrand(this.getAttribute("data-g2-brand"), allCars);
      });
      mfgCards[mc].addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          playUiTick(true);
          enterBrand(this.getAttribute("data-g2-brand"), allCars);
        }
      });
    }

    function bindDossierDynamicEvents(scopeEl) {
      if (!scopeEl) return;
      var enterBtns = scopeEl.querySelectorAll("[data-g2-enter-brand]");
      for (var eb = 0; eb < enterBtns.length; eb++) {
        enterBtns[eb].addEventListener("click", function () {
          playUiTick(true);
          enterBrand(this.getAttribute("data-g2-enter-brand"), allCars);
        });
      }
      var srBtns = scopeEl.querySelectorAll("[data-g2-open-showroom]");
      for (var sb = 0; sb < srBtns.length; sb++) {
        srBtns[sb].addEventListener("click", function () {
          var cid = this.getAttribute("data-g2-open-showroom");
          playUiTick(true);
          prevCatalogView = activeTab;
          previewCarId = cid;
          stripScroll = -1;
          activeTab = "showroom";
          statsHidden = false;
          setCamPreset("orbit");
          renderOverlayContent();
        });
      }
    }
    bindDossierDynamicEvents(overlayEl);

    var openCatBtns = overlayEl.querySelectorAll("[data-g2-open-cat]");
    for (var ocb = 0; ocb < openCatBtns.length; ocb++) {
      openCatBtns[ocb].addEventListener("click", function () {
        playUiTick(true);
        activeCatFilter = this.getAttribute("data-g2-open-cat");
        compareIds = [];
        gridScroll = 0;
        if (activeTab === "brand_categories") {
          prevModelsParent = "brand_categories";
          prevCatalogView = "models";
          activeTab = "models";
        } else {
          prevCatalogView = "my_vehicles";
          activeTab = "my_vehicles";
        }
        renderOverlayContent();
      });
    }
    var openBrAll = overlayEl.querySelectorAll("[data-g2-open-brand-cat]");
    for (var oba = 0; oba < openBrAll.length; oba++) {
      openBrAll[oba].addEventListener("click", function () {
        playUiTick(true);
        activeCatFilter = "all";
        compareIds = [];
        gridScroll = 0;
        prevModelsParent = "brand_categories";
        prevCatalogView = "models";
        activeTab = "models";
        renderOverlayContent();
      });
    }
    var btnModBack = document.getElementById("g2-models-back");
    if (btnModBack) btnModBack.addEventListener("click", function () { playUiTick(false); handleBack(); });

    // v5.121 — Buscador en tiempo real de Mis Vehículos (sin distinguir mayúsculas ni tildes).
    // Filtra las tarjetas en el DOM para no perder el foco del campo mientras se escribe.
    var searchInput = document.getElementById("g2-search-input");
    if (searchInput) {
      var searchClear = document.getElementById("g2-search-clear");
      var searchEmpty = document.getElementById("g2-search-empty");
      var searchCount = document.getElementById("g2-search-count");
      var searchGrid = document.getElementById("g2-scroll-area");
      var applySearch = function () {
        var GSs = window.CMR.GarageStats;
        var q = GSs && GSs.normalizeText ? GSs.normalizeText(activeSearch) : String(activeSearch || "").toLowerCase();
        var terms = q ? q.split(" ") : [];
        var cards = overlayEl.querySelectorAll("[data-g2-search]");
        var shown = 0;
        for (var sc = 0; sc < cards.length; sc++) {
          var hay = cards[sc].getAttribute("data-g2-search") || "";
          var ok = true;
          for (var tq = 0; tq < terms.length; tq++) if (hay.indexOf(terms[tq]) < 0) { ok = false; break; }
          cards[sc].style.display = ok ? "" : "none";
          if (ok) shown++;
        }
        if (searchClear) searchClear.hidden = !activeSearch;
        if (searchEmpty) searchEmpty.hidden = (shown > 0);
        if (searchGrid) searchGrid.style.display = (shown > 0) ? "" : "none";
        if (searchCount) searchCount.textContent = shown + (shown === 1 ? " VEHÍCULO" : " VEHÍCULOS");
      };
      searchInput.addEventListener("input", function () { activeSearch = this.value; applySearch(); });
      searchInput.addEventListener("keydown", function (ev) {
        ev.stopPropagation();   // las teclas del juego (G, K, B, flechas...) no deben dispararse al escribir
        if (ev.key === "Escape") {
          if (activeSearch) { activeSearch = ""; this.value = ""; applySearch(); ev.preventDefault(); }
          else this.blur();
        }
      });
      searchInput.addEventListener("keyup", function (ev) { ev.stopPropagation(); });
      if (searchClear) searchClear.addEventListener("click", function () {
        playUiTick(false);
        activeSearch = ""; searchInput.value = ""; applySearch(); searchInput.focus();
      });
      var searchReset = document.getElementById("g2-search-reset");
      if (searchReset) searchReset.addEventListener("click", function () {
        playUiTick(false);
        activeSearch = "";
        activeCatFilter = "all";
        gridScroll = 0;
        renderOverlayContent();
      });
      applySearch();
    }

    var catBtns = overlayEl.querySelectorAll("[data-g2-cat]");
    for (var cb0 = 0; cb0 < catBtns.length; cb0++) {
      catBtns[cb0].addEventListener("click", function () {
        playUiTick(false);
        activeCatFilter = this.getAttribute("data-g2-cat");
        gridScroll = 0;
        renderOverlayContent();
      });
    }

    var sortBtn = document.getElementById("g2-btn-sort");
    if (sortBtn) sortBtn.addEventListener("click", function () {
      playUiTick(false);
      var ord = ["default", "hp_desc", "speed_desc", "handling_desc"];
      activeSort = ord[(ord.indexOf(activeSort) + 1) % ord.length];
      gridScroll = 0;
      renderOverlayContent();
    });

    var favBtns = overlayEl.querySelectorAll("[data-g2-fav]");
    for (var fb = 0; fb < favBtns.length; fb++) {
      favBtns[fb].addEventListener("click", function (ev) {
        ev.stopPropagation();
        var cid = this.getAttribute("data-g2-fav");
        playUiTick(false);
        if (window.CMR.Storage && window.CMR.Storage.toggleFavorite) {
          window.CMR.Storage.toggleFavorite(cid);
        }
        renderOverlayContent();
      });
    }

    var cmpBtns = overlayEl.querySelectorAll("[data-g2-compare]");
    for (var cm = 0; cm < cmpBtns.length; cm++) {
      cmpBtns[cm].addEventListener("click", function (ev) {
        ev.stopPropagation();
        var cid = this.getAttribute("data-g2-compare");
        playUiTick(false);
        var idx = compareIds.indexOf(cid);
        if (idx >= 0) compareIds.splice(idx, 1);
        else {
          if (compareIds.length >= 2) compareIds.shift();
          compareIds.push(cid);
        }
        renderOverlayContent();
      });
    }
    var cmpClr = document.getElementById("g2-cmp-clear");
    if (cmpClr) cmpClr.addEventListener("click", function () {
      playUiTick(false);
      compareIds = [];
      renderOverlayContent();
    });

    var eqBtns = overlayEl.querySelectorAll("[data-g2-equip]");
    for (var eq = 0; eq < eqBtns.length; eq++) {
      eqBtns[eq].addEventListener("click", function (ev) {
        ev.stopPropagation();
        var cid = this.getAttribute("data-g2-equip");
        playUiTick(true);
        selectCar(cid);
      });
    }

    var thumbBtns = overlayEl.querySelectorAll("[data-car-id]");
    for (var tb = 0; tb < thumbBtns.length; tb++) {
      thumbBtns[tb].addEventListener("click", function () {
        var cid = this.getAttribute("data-car-id");
        playUiTick(false);
        setPreviewCar(cid, false);
      });
      thumbBtns[tb].addEventListener("dblclick", function () {
        var cid = this.getAttribute("data-car-id");
        playUiTick(true);
        if (selectCar(cid)) setTimeout(function () { close({ confirmed: true }); }, 0);
      });
    }

    var btnStats = document.getElementById("btn-toggle-stats");
    if (btnStats) btnStats.addEventListener("click", function () { playUiTick(false); toggleStats(); });

    var btnZoomIn = document.getElementById("g2-zoom-in");
    if (btnZoomIn) btnZoomIn.addEventListener("click", function () {
      playUiTick(false);
      studioTargetZoom = Math.max(0.68, studioTargetZoom - 0.14);
    });
    var btnZoomOut = document.getElementById("g2-zoom-out");
    if (btnZoomOut) btnZoomOut.addEventListener("click", function () {
      playUiTick(false);
      studioTargetZoom = Math.min(1.42, studioTargetZoom + 0.14);
    });

    var btnSrConfirm = document.getElementById("g2-sr-confirm");
    if (btnSrConfirm) btnSrConfirm.addEventListener("click", function () {
      playUiTick(true);
      var cid = previewCarId || window.CMR.CarSpecs.getSelectedId();
      if (window.CMR.Career && window.CMR.Career.canUseCar && !window.CMR.Career.canUseCar(cid)) {
        selectCar(cid);
        return;
      }
      if (window.CMR.CarSpecs.getSelectedId() !== cid) {
        if (!selectCar(cid)) return;
      } else if (ctxRef && ctxRef.showToast) {
        ctxRef.showToast("VEHÍCULO CONFIRMADO: " + window.CMR.CarSpecs.getSelected().name);
      }
      close({ confirmed: true });
    });
    var btnSrBuy = document.getElementById("g2-sr-buy");
    if (btnSrBuy) btnSrBuy.addEventListener("click", function () {
      playUiTick(true);
      var cid = previewCarId || window.CMR.CarSpecs.getSelectedId();
      if (!window.CMR.Career) return;
      var res = window.CMR.Career.buyCar(cid);
      if (!res.ok) {
        if (window.CMR.CareerUI && window.CMR.CareerUI.notify) window.CMR.CareerUI.notify("NO SE PUDO COMPRAR", res.error, "err");
        return;
      }
      if (window.CMR.CareerUI && window.CMR.CareerUI.showPurchaseBanner) window.CMR.CareerUI.showPurchaseBanner(res.spec, res.price);
      renderOverlayContent();
    });
    var btnSrReq = document.getElementById("g2-sr-req");
    if (btnSrReq) btnSrReq.addEventListener("click", function () {
      if (window.CMR.CareerUI && window.CMR.CareerUI.notify) window.CMR.CareerUI.notify("VEHÍCULO BLOQUEADO", this.getAttribute("data-req") || "", "err");
    });

    var btnGoDealer = document.getElementById("g2-go-dealer");
    if (btnGoDealer) btnGoDealer.addEventListener("click", function () {
      playUiTick(false);
      close({ skipReturn: true });
      if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("dealership", false);
    });
    var btnClose = document.getElementById("g2-btn-close");
    if (btnClose) btnClose.addEventListener("click", function () { playUiTick(false); close(); });

    var btnSrBack = document.getElementById("g2-sr-back");
    if (btnSrBack) btnSrBack.addEventListener("click", function () { playUiTick(false); handleBack(); });
    var btnCrumbBack = document.getElementById("g2-crumb-back");
    if (btnCrumbBack) btnCrumbBack.addEventListener("click", function () {
      playUiTick(false);
      activeTab = prevCatalogView || "manufacturers";
      statsHidden = false;
      setCamPreset("orbit");
      renderOverlayContent();
    });

    // ---- Setup & Reparación 3D (reutilizados 100%) ----
    var pb = overlayEl.querySelectorAll("[data-preset]");
    for (var b = 0; b < pb.length; b++) {
      pb[b].addEventListener("click", function () {
        playUiTick(true);
        applyPreset(this.getAttribute("data-preset"));
      });
    }
    var rng = overlayEl.querySelectorAll("input[data-setup-key]");
    for (var r = 0; r < rng.length; r++) {
      rng[r].addEventListener("input", function () {
        var key = this.getAttribute("data-setup-key");
        var v = parseFloat(this.value);
        var min = parseFloat(this.min), max = parseFloat(this.max);
        var pct = Math.max(0, Math.min(100, ((v - min) / Math.max(1e-5, max - min)) * 100));
        this.style.setProperty("--val", pct.toFixed(1) + "%");
        setupState[key] = v;
        applySetupToPhysics();
        if (key === "rideOffset") syncStudioCar(false);
        var lbl = document.getElementById("val-" + key);
        if (lbl) lbl.textContent = fmtSlider(key, v);
      });
    }
    var repParts = overlayEl.querySelectorAll("[data-repair-part]");
    for (var rp = 0; rp < repParts.length; rp++) {
      repParts[rp].addEventListener("click", function (ev) {
        ev.stopPropagation();
        var k = this.getAttribute("data-repair-part");
        playRepairChime();
        if (window.CMR.DamageSystem) window.CMR.DamageSystem.repairComponent(k, 100);
        syncStudioCar(false);
        renderOverlayContent();
      });
    }
    var inspCards = overlayEl.querySelectorAll("[data-inspect-ang]");
    for (var ic = 0; ic < inspCards.length; ic++) {
      inspCards[ic].addEventListener("mouseenter", function () {
        var ang = parseFloat(this.getAttribute("data-inspect-ang"));
        if (!isNaN(ang)) focusStudioAngle(ang, false);
      });
    }
    var repAll = document.getElementById("btn-repair-all");
    if (repAll) repAll.addEventListener("click", function () {
      playRepairChime();
      if (window.CMR.DamageSystem) window.CMR.DamageSystem.repairAll(false);
      studioAutoSpin = true;
      syncStudioCar(false);
      renderOverlayContent();
    });
    var simDmg = document.getElementById("btn-sim-damage");
    if (simDmg) simDmg.addEventListener("click", function () {
      playUiTick(false);
      if (window.CMR.DamageSystem && window.CMR.DamageSystem.simulateTestDamage) {
        window.CMR.DamageSystem.simulateTestDamage();
      }
      focusStudioAngle(0.55, true);
      syncStudioCar(false);
      renderOverlayContent();
    });
    var lgt = document.getElementById("btn-toggle-lights");
    if (lgt) lgt.addEventListener("click", function () {
      playUiTick(false);
      toggleRallyLights();
      syncStudioCar(false);
      renderOverlayContent();
    });

    // ---- Cámara 360° + Zoom + Pinch-to-Zoom ----
    var camBtns = overlayEl.querySelectorAll("[data-studio-cam]");
    for (var cb = 0; cb < camBtns.length; cb++) {
      camBtns[cb].addEventListener("click", function () {
        playUiTick(false);
        setCamPreset(this.getAttribute("data-studio-cam"));
        renderOverlayContent();
      });
    }
    var canOrbit = (activeTab === "showroom" || activeTab === "setup" || activeTab === "service");
    var dragZone = document.getElementById("cr-studio-drag-zone");
    if (dragZone && canOrbit) {
      var isUi = function (t) { return !!(t && t.closest && t.closest("button, input, .crg-panel, .crg-strip, .g2-top, .g2-sr-actions, .g2-sr-strip-head")); };
      dragZone.addEventListener("touchstart", function (ev) {
        if (isUi(ev.target)) return;
        if (ev.touches.length === 2) {
          studioDragging = false;
          pinchStartDist = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
          pinchStartZoom = studioTargetZoom;
          return;
        }
        if (ev.touches.length === 1) {
          studioDragging = true; studioAutoSpin = false; studioTargetAngle = null; studioTargetPitch = null; activeCamPreset = "";
          studioLastX = ev.touches[0].clientX; studioLastY = ev.touches[0].clientY;
        }
      }, { passive: true });
      dragZone.addEventListener("touchmove", function (ev) {
        if (ev.touches.length === 2 && pinchStartDist > 0) {
          ev.preventDefault();
          var dNow = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY);
          var ratio = pinchStartDist / Math.max(20, dNow);
          studioTargetZoom = Math.max(0.68, Math.min(1.42, pinchStartZoom * ratio));
          return;
        }
        if (!studioDragging || ev.touches.length !== 1) return;
        ev.preventDefault();
        var tx = ev.touches[0].clientX, ty = ev.touches[0].clientY;
        studioAngle -= (tx - studioLastX) * 0.0085;
        studioPitch = Math.max(0.06, Math.min(0.58, studioPitch + (ty - studioLastY) * 0.0045));
        studioLastX = tx; studioLastY = ty;
      }, { passive: false });
      dragZone.addEventListener("touchend", function () { studioDragging = false; pinchStartDist = 0; });
      dragZone.addEventListener("mousedown", function (ev) {
        if (isUi(ev.target)) return;
        studioDragging = true; studioAutoSpin = false; studioTargetAngle = null; studioTargetPitch = null; activeCamPreset = "";
        studioLastX = ev.clientX; studioLastY = ev.clientY;
      });
      dragZone.addEventListener("wheel", function (ev) {
        if (ev.target && ev.target.closest && ev.target.closest(".crg-panel")) return;
        ev.preventDefault();
        if (ev.target && ev.target.closest && ev.target.closest(".crg-strip")) { cycleCarClamped(ev.deltaY > 0 || ev.deltaX > 0 ? 1 : -1); return; }
        studioTargetZoom = Math.max(0.68, Math.min(1.42, studioTargetZoom + (ev.deltaY > 0 ? 0.07 : -0.07)));
      }, { passive: false });
    }
  }

  window.addEventListener("mousemove", function (ev) {
    if (!studioDragging || !isOpen) return;
    var dx = ev.clientX - studioLastX;
    var dy = ev.clientY - studioLastY;
    studioLastX = ev.clientX;
    studioLastY = ev.clientY;
    studioAngle -= dx * 0.0085;
    studioPitch = Math.max(0.08, Math.min(0.55, studioPitch + dy * 0.0045));
  });
  window.addEventListener("mouseup", function () { studioDragging = false; });

  function buildOverlay() {
    if (overlayEl) return;
    overlayEl = document.createElement("div");
    overlayEl.id = "cmr-setup-overlay";
    overlayEl.className = "hidden";
    document.body.appendChild(overlayEl);
  }

  function open(tabName, initialPreviewId, openOpts) {
    var req = tabName || "manufacturers";
    if (req === "dealer" || req === "garage") req = "manufacturers";
    if (!(openOpts && openOpts.preserveReturn)) {
      if (openOpts && typeof openOpts === "object") {
        returnSectionOnClose = openOpts.returnTo || null;
        returnSectionOnConfirm = openOpts.returnOnConfirm || openOpts.returnTo || null;
      } else {
        returnSectionOnClose = null;
        returnSectionOnConfirm = null;
      }
    }
    activeTab = req;
    openedTab = req;
    if (req === "manufacturers" || req === "my_vehicles" || req === "favorites" || req === "collection") {
      prevCatalogView = req;
    } else if (req === "models") {
      prevCatalogView = "models";
    } else {
      prevCatalogView = "manufacturers";
    }
    var curCar = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : null;
    if (curCar && window.CMR.GarageStats) {
      activeBrand = window.CMR.GarageStats.brandOf(curCar);
    }
    previewCarId = (initialPreviewId && req !== "setup" && req !== "service") ? initialPreviewId : (curCar ? curCar.id : null);
    activeRegionFilter = "all";
    activeCatFilter = "all";
    compareIds = [];
    gridScroll = 0;
    buildOverlay();
    isOpen = true;
    statsHidden = false;
    stripScroll = -1;
    studioCamSnap = true;
    setCamPreset("orbit");
    if (window.CMR.Menus && window.CMR.Menus.setSuspended) window.CMR.Menus.setSuspended(true);
    overlayEl.classList.remove("hidden");
    document.body.classList.add("cr-garage-open");
    renderOverlayContent();
    if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
    startStudioLoop("showroom");
  }

  function close(closeOpts) {
    if (!overlayEl) return;
    var retClose = returnSectionOnClose;
    var retConf = returnSectionOnConfirm;
    returnSectionOnClose = null;
    returnSectionOnConfirm = null;
    var skipReturn = !!(closeOpts && closeOpts.skipReturn);
    var confirmed = !!(closeOpts && closeOpts.confirmed);
    if (previewHoverTimer) { clearTimeout(previewHoverTimer); previewHoverTimer = null; }
    isOpen = false;
    studioDragging = false;
    previewCarId = null;
    stopStudioLoop();
    syncStudioCar(false);
    overlayEl.classList.add("hidden");
    document.body.classList.remove("cr-garage-open");
    var M = window.CMR.Menus;
    var champOpen = !!(window.CMR.Championship && window.CMR.Championship.isOverlayOpen && window.CMR.Championship.isOverlayOpen());
    var mainOnlyBehind = !!(M && M.isMainOpen && M.isMainOpen());
    var mainMenuBehind = !!(M && M.isMenuOpen && M.isMenuOpen());
    if (mainOnlyBehind && !champOpen && !skipReturn) {
      var dest = confirmed ? retConf : retClose;
      if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
      if (dest && M.openMain) {
        M.openMain(dest, false);
        if (window.CMR.Events && window.CMR.Events.emit) window.CMR.Events.emit("menu:sectionChanged", { section: dest });
      } else {
        if (M.setSuspended) M.setSuspended(false);
        if (M.refreshMain) M.refreshMain();
      }
    } else if (mainMenuBehind || champOpen) {
      if (M && M.setSuspended) M.setSuspended(false);
      if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(true);
      if (mainMenuBehind && M && M.refreshMain) M.refreshMain();
    } else {
      if (M && M.setSuspended) M.setSuspended(false);
      if (window.CMR.VisualFX && window.CMR.VisualFX.applyQuality) window.CMR.VisualFX.applyQuality(true);
      if (ctxRef && ctxRef.setPaused) ctxRef.setPaused(false);
    }
  }

  function handleBack() {
    if (!isOpen) return;
    if (activeTab === "setup" || activeTab === "service") {
      if (openedTab === "setup" || openedTab === "service") { close(); return; }
      activeTab = "showroom";
      statsHidden = false;
      setCamPreset("orbit");
      renderOverlayContent();
      return;
    }
    if (activeTab === "showroom") {
      if (openedTab === "showroom") { close(); return; }
      activeTab = prevCatalogView || "manufacturers";
      statsHidden = false;
      setCamPreset("orbit");
      renderOverlayContent();
      return;
    }
    if (activeTab === "models") {
      if (compareIds.length) { compareIds = []; renderOverlayContent(); return; }
      if (prevModelsParent === "brand_categories") {
        activeTab = "brand_categories";
      } else {
        activeTab = "manufacturers";
      }
      activeCatFilter = "all";
      gridScroll = 0;
      renderOverlayContent();
      return;
    }
    if (activeTab === "brand_categories" || activeTab === "categories" || activeTab === "my_vehicles" || activeTab === "favorites" || activeTab === "collection") {
      if (compareIds.length) { compareIds = []; renderOverlayContent(); return; }
      if (activeTab === openedTab) { close(); return; }
      activeTab = "manufacturers";
      activeCatFilter = "all";
      gridScroll = 0;
      renderOverlayContent();
      return;
    }
    close();
  }

  function toggle() {
    if (isOpen) { close(); return; }
    var M = window.CMR.Menus;
    var tab = (window.CMR.Career && window.CMR.Career.isCareerMode && window.CMR.Career.isCareerMode()) ? "my_vehicles" : "manufacturers";
    var inMain = !!(M && M.isMainOpen && M.isMainOpen());
    var curSec = (inMain && M.getActiveSection) ? M.getActiveSection() : null;
    var nonRaceSecs = ["profile", "records", "savedata", "settings", "credits"];
    var opts = (inMain && nonRaceSecs.indexOf(curSec) >= 0) ? { returnTo: "home" } : null;
    open(tab, null, opts);
  }

  function toggleRallyLights() {
    var eng = window.CMR.Engine ? window.CMR.Engine.getContext() : ctxRef;
    var visual = eng && eng.carVisual;
    if (!visual || !visual.setLightPod) return;
    var next = !visual.isLightPodOn();
    visual.setLightPod(next);
    if (eng && eng.carVisual2 && eng.carVisual2.setLightPod) {
      eng.carVisual2.setLightPod(next);
    }
    if (ctxRef && ctxRef.showToast) {
      ctxRef.showToast(next ? "FAROS AUXILIARES PRENDIDOS" : "FAROS AUXILIARES APAGADOS");
    }
  }

  function injectHudShortcuts() {
    /* Botón GARAJE / SETUP [G] removido del HUD en pista (v4.2) — accesible con tecla [G] o Pausa [ESC] */

    var helpList = document.querySelector("#controls-help ul");
    if (helpList && !document.getElementById("help-v2-p3")) {
      var li = document.createElement("li");
      li.id = "help-v2-p3";
      li.innerHTML = "<kbd>G</kbd> Showroom 3D &amp; Taller &nbsp;|&nbsp; <kbd>L</kbd> Faros &nbsp;|&nbsp; <kbd>F</kbd> Reparar";
      helpList.appendChild(li);
    }
  }

  window.addEventListener("keydown", function (e) {
    if (e.repeat) return;
    var tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    if (e.code === "KeyG") {
      if (window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive()) return;
      var MKey = window.CMR.Menus;
      if (MKey && ((MKey.isTitleOpen && MKey.isTitleOpen()) || (MKey.isLoading && MKey.isLoading()) || (MKey.isCountdownActive && MKey.isCountdownActive()))) return;
      toggle();
    } else if (isOpen && activeTab === "showroom" && e.code === "ArrowRight") {
      e.preventDefault();
      cycleCar(1);
    } else if (isOpen && activeTab === "showroom" && e.code === "ArrowLeft") {
      e.preventDefault();
      cycleCar(-1);
    } else if (isOpen && (activeTab === "showroom" || activeTab === "setup" || activeTab === "service") && e.code === "KeyH") {
      playUiTick(false);
      toggleStats();
    } else if (isOpen && (e.code === "Enter" || e.code === "NumpadEnter")) {
      if (activeTab === "manufacturers" && activeBrand) {
        e.preventDefault();
        playUiTick(true);
        enterBrand(activeBrand, window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : []);
      } else if (activeTab === "showroom") {
        e.preventDefault();
        playUiTick(true);
        var cidK = previewCarId || (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : null);
        if (cidK && window.CMR.CarSpecs && window.CMR.CarSpecs.getSelectedId() !== cidK) {
          if (!selectCar(cidK)) return;
        }
        setTimeout(function () { close({ confirmed: true }); }, 0);
      } else if (activeTab === "setup" || activeTab === "service") {
        e.preventDefault();
        playUiTick(true);
        setTimeout(close, 0);
      }
    } else if (e.code === "KeyL") {
      toggleRallyLights();
      if (isOpen) { syncStudioCar(false); renderOverlayContent(); }
    } else if (e.code === "KeyF") {
      if (window.CMR.DamageSystem) window.CMR.DamageSystem.repairAll(false);
      if (isOpen) { syncStudioCar(false); renderOverlayContent(); }
    }
  });

  // Exponer StudioShowroom para Portada y TODAS las pantallas del Menú Principal (mismo estudio 3D LED del Garaje!)
  window.CMR.StudioShowroom = {
    renderTitleFrame: function (tNow) {
      studioMode = "title";
      syncStudioCar(false);
      renderStudioFrame(tNow);
    },
    renderMenuFrame: function (tNow, section) {
      studioMode = (section === "home") ? "menu_home"
        : (section === "settings" ? "menu_settings" : "menu_ambient");
      syncStudioCar(false);
      renderStudioFrame(tNow);
    },
    orbitBy: function (dx, dy) {
      studioAutoSpin = false;
      studioTargetAngle = null;
      studioAngle -= (dx || 0) * 0.0085;
      studioPitch = Math.max(0.08, Math.min(0.62, studioPitch + (dy || 0) * 0.005));
    },
    resumeSpin: function () { studioAutoSpin = true; },
    syncCar: syncStudioCar
  };

  function openForCar(carId, openOpts) {
    if (!carId) { open("manufacturers", null, openOpts); return; }
    prevCatalogView = "manufacturers";
    open("showroom", carId, openOpts);
  }

  function clearPreview() {
    if (previewHoverTimer) { clearTimeout(previewHoverTimer); previewHoverTimer = null; }
    previewCarId = null;
    if (!isOpen) syncStudioCar(false);
  }

  window.CMR.GarageSetup = {
    open: open,
    openForCar: openForCar,
    clearPreview: clearPreview,
    getThumbHtml: thumbHtml,
    requestThumbs: queueThumbs,
    close: close,
    handleBack: handleBack,
    toggle: toggle,
    isOpen: function () { return isOpen; },
    selectCar: selectCar,
    applyPreset: applyPreset,
    toggleRallyLights: toggleRallyLights,
    getSetup: function () { return Object.assign({}, setupState); },
    setSetup: function (obj) {
      if (!obj || typeof obj !== "object") return;
      for (var k in setupState) {
        if (Object.prototype.hasOwnProperty.call(setupState, k) && typeof obj[k] === "number" && isFinite(obj[k])) {
          setupState[k] = obj[k];
        }
      }
      applySetupToPhysics();
      syncStudioCar(false);
    },
    buildStudioPhys: buildStudioFakePhys
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    ctxRef = ctx;
    injectStyles();
    injectHudShortcuts();
    applySetupToPhysics();
  });
})();
