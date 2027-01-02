/* ==========================================================
   CMR 04 PRO v2 — Helicóptero de Prensa / TV Siguiendo la Carrera
   - Modelo low-poly con librea WRC TV LIVE, patines de aterrizaje,
     cámara Cineflex giroestabilizada, rotor principal + rotor de
     cola girando continuamente y luz estroboscópica roja inferior.
   - Vuelo suavizado a baja altura (18–28 m sobre el terreno) con
     inclinación realista hacia adelante al acelerar (pitch) y
     ladeo en curvas (roll). Se eleva suavemente sobre túneles.
   - Foco reflector volumétrico + luz sobre la pista delantera en
     climas nocturnos, lluvia, nieve o niebla densa.
   - Expone `getAudioFactor(phys)` para el sonido de aspas Web Audio.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var heliRoot = null;
  var heliBody = null;
  var mainRotor = null;
  var tailRotor = null;
  var gimbalNode = null;
  var strobeMesh = null;
  var strobeSprite = null;
  var tailStrobeMesh = null;
  var tailStrobeSprite = null;
  var noseLampMesh = null;
  var noseLampHalo = null;
  var searchBeamGroup = null;
  var searchBeamMat = null;
  var searchGroundLight = null;

  var heliPos = new THREE.Vector3(0, 26, -30);
  var heliVel = new THREE.Vector3(0, 0, 0);
  var prevHeliVel = new THREE.Vector3(0, 0, 0);
  var heliYaw = 0;
  var heliPitch = 0;
  var heliRoll = 0;
  var orbitPhase = 0;
  var strobePhase = 0;
  var activeAudioFactor = 0;
  var activeAudioPan = 0;
  var activeAudioDoppler = 1.0;
  var initialized = false;
  var _leafCol = new THREE.Color();

  // v5.13 — Maniobras dinámicas de sobrepaso a baja altura por la ruta (se ve pasar adelante desde la cabina y 3P!)
  var flightMode = "chase"; // "chase" | "approach" | "overtake" | "lead_film" | "bank_away"
  var flightTimer = 0;
  var nextOvertakeCooldown = 11.0; // Primer sobrepaso pronto al largar el tramo!
  var overtakeSide = 1;
  var overtakeLeadNow = -22;
  var washTimer = 0;
  var refFwdX = 0, refFwdZ = 1, refVelX = 0, refVelZ = 0, refInit = false;

  var _tmpLook = new THREE.Vector3();
  var _tmpTarget = new THREE.Vector3();

  function createTvLiveryTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f4f6fa";
    ctx.fillRect(0, 0, 256, 128);
    // Franjas longitudinales rojo competición sobre fuselaje blanco brillante
    ctx.fillStyle = "#d92027";
    ctx.fillRect(0, 72, 256, 32);
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(0, 104, 256, 24);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 67, 256, 5);

    ctx.fillStyle = "#111827";
    ctx.font = "italic 900 30px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("STAGEMETRY", 128, 42, 224);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 16px Consolas, monospace";
    ctx.fillText("LIVE CAM // STAGEMETRY", 128, 93);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createGlowTexture(r, g, b) {
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var grd = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grd.addColorStop(0.0, "rgba(" + r + "," + g + "," + b + ",1.0)");
    grd.addColorStop(0.35, "rgba(" + r + "," + g + "," + b + ",0.55)");
    grd.addColorStop(1.0, "rgba(" + r + "," + g + "," + b + ",0.0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function createRotorBlurTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    var cx = 128, cy = 128, rMax = 122;
    // Disco base semitransparente con anillo exterior sutil
    var bg = ctx.createRadialGradient(cx, cy, 12, cx, cy, rMax);
    bg.addColorStop(0.00, "rgba(24,28,36,0.0)");
    bg.addColorStop(0.18, "rgba(210,220,235,0.10)");
    bg.addColorStop(0.78, "rgba(190,202,220,0.16)");
    bg.addColorStop(0.93, "rgba(240,244,250,0.28)");
    bg.addColorStop(1.00, "rgba(255,255,255,0.0)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(cx, cy, rMax, 0, Math.PI * 2); ctx.fill();
    // 4 sectores de barrido radial (motion blur de aspas a altas RPM)
    for (var b = 0; b < 4; b++) {
      var a0 = b * Math.PI * 0.5;
      for (var s = 0; s < 14; s++) {
        var frac = s / 14;
        var aStart = a0 + frac * 0.42;
        var aEnd = aStart + 0.04;
        var alpha = (1.0 - frac) * 0.22;
        ctx.fillStyle = "rgba(28,34,44," + alpha.toFixed(3) + ")";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, rMax - 2, aStart, aEnd);
        ctx.closePath();
        ctx.fill();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createSearchBeamTexture() {
    var c = document.createElement("canvas");
    c.width = 64; c.height = 128;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.00, "rgba(255, 250, 230, 0.52)");
    g.addColorStop(0.35, "rgba(235, 245, 255, 0.22)");
    g.addColorStop(0.75, "rgba(210, 232, 255, 0.08)");
    g.addColorStop(1.00, "rgba(200, 228, 255, 0.00)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    return new THREE.CanvasTexture(c);
  }

  function buildHelicopter(scene) {
    heliRoot = new THREE.Group();
    heliRoot.name = "PressTVHelicopter";

    heliBody = new THREE.Group();
    heliRoot.add(heliBody);

    var envMap = (window.CMR.SkyDome && window.CMR.SkyDome.getEnvMap) ? window.CMR.SkyDome.getEnvMap() : null;
    var liveryTex = createTvLiveryTexture();
    var sideMat = new THREE.MeshStandardMaterial({ map: liveryTex, emissive: 0x10141c, emissiveIntensity: 0.08, roughness: 0.28, metalness: 0.32, envMap: envMap, envMapIntensity: 0.45 });
    var whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0x10141c, emissiveIntensity: 0.08, roughness: 0.28, metalness: 0.28 });
    var redMat = new THREE.MeshStandardMaterial({ color: 0xd92027, emissive: 0x1c0506, emissiveIntensity: 0.08, roughness: 0.32, metalness: 0.28 });
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x1b2029, roughness: 0.65, metalness: 0.45 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1524, roughness: 0.12, metalness: 0.85, envMap: envMap, envMapIntensity: 1.0 });
    var metalMat = new THREE.MeshStandardMaterial({ color: 0x8b95a5, roughness: 0.35, metalness: 0.75 });

    // 1. Fuselaje principal + nariz acristalada + módulo turbina superior
    var cabinMain = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 1.48, 3.20),
      [sideMat, sideMat, whiteMat, darkMat, whiteMat, redMat]
    );
    cabinMain.position.set(0, 0.25, 0);
    cabinMain.castShadow = false;

    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 10), glassMat);
    nose.scale.set(0.94, 0.78, 1.48);
    nose.position.set(0, 0.12, 1.72);

    var noseCap = new THREE.Mesh(new THREE.SphereGeometry(0.76, 12, 8), redMat);
    noseCap.scale.set(0.94, 0.44, 1.18);
    noseCap.position.set(0, -0.26, 2.08);

    var turbine = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.58, 2.25), redMat);
    turbine.position.set(0, 1.20, -0.18);

    // 2. Cola cónica + aleta vertical + estabilizador horizontal
    var tailBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.44, 4.4, 8), whiteMat);
    tailBoom.rotation.x = Math.PI / 2;
    tailBoom.position.set(0, 0.42, -3.55);

    var tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.45, 0.85), redMat);
    tailFin.position.set(0, 0.85, -5.55);
    tailFin.rotation.x = -0.24;

    var tailStab = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.10, 0.42), redMat);
    tailStab.position.set(0, 0.48, -4.65);

    // 3. Patines de aterrizaje (skids + soportes)
    var skidGeo = new THREE.CylinderGeometry(0.065, 0.065, 3.85, 7);
    skidGeo.rotateX(Math.PI / 2);
    var skidL = new THREE.Mesh(skidGeo, darkMat); skidL.position.set( 1.02, -1.02, 0.30);
    var skidR = new THREE.Mesh(skidGeo, darkMat); skidR.position.set(-1.02, -1.02, 0.30);

    var strutGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.85, 6);
    var struts = [
      [ 0.78, -0.66,  1.05,  0.34], [-0.78, -0.66,  1.05, -0.34],
      [ 0.78, -0.66, -0.85,  0.34], [-0.78, -0.66, -0.85, -0.34]
    ];
    for (var s = 0; s < struts.length; s++) {
      var st = new THREE.Mesh(strutGeo, metalMat);
      st.position.set(struts[s][0], struts[s][1], struts[s][2]);
      st.rotation.z = struts[s][3];
      heliBody.add(st);
    }

    // 4. Cámara Cineflex giroestabilizada bajo la nariz
    gimbalNode = new THREE.Group();
    gimbalNode.position.set(0, -0.58, 2.55);
    var gBall = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), darkMat);
    var gLens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.24, 8), metalMat);
    gLens.rotation.x = Math.PI / 2;
    gLens.position.z = 0.18;
    gimbalNode.add(gBall, gLens);

    // 5. Rotor principal (4 palas + mástil + disco blur translúcido)
    var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.65, 8), darkMat);
    mast.position.set(0, 1.72, 0.10);

    mainRotor = new THREE.Group();
    mainRotor.position.set(0, 2.02, 0.10);
    var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.20, 8), metalMat);
    mainRotor.add(hub);

    var bladeMat = new THREE.MeshBasicMaterial({ color: 0x1e242e, transparent: true, opacity: 0.38, depthWrite: false });
    var bladeGeo = new THREE.BoxGeometry(0.18, 0.03, 8.6);
    var b1 = new THREE.Mesh(bladeGeo, bladeMat);
    var b2 = new THREE.Mesh(bladeGeo, bladeMat); b2.rotation.y = Math.PI / 2;
    var rotorBlur = new THREE.Mesh(
      new THREE.CircleGeometry(4.40, 32),
      new THREE.MeshBasicMaterial({ map: createRotorBlurTexture(), transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
    );
    rotorBlur.rotation.x = -Math.PI / 2;
    mainRotor.add(b1, b2, rotorBlur);

    // 6. Rotor de cola (2 palas girando en eje X)
    tailRotor = new THREE.Group();
    tailRotor.position.set(0.18, 0.86, -5.62);
    var tb = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.65, 0.12), darkMat);
    var tHub = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 8), metalMat);
    tHub.rotation.z = Math.PI / 2;
    tailRotor.add(tb, tHub);

    // 7. Luz estroboscópica roja parpadeante debajo del fuselaje + luces nav
    strobeMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2222 })
    );
    strobeMesh.position.set(0, -0.56, -0.35);

    strobeSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTexture(255, 36, 36),
      color: 0xff2a2a, transparent: true, opacity: 0.58,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    strobeSprite.position.copy(strobeMesh.position);
    strobeSprite.scale.set(1.15, 1.15, 1);

    var navL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: 0x22c55e }));
    navL.position.set(0.92, 0.25, 0.85);
    var navLGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTexture(34, 197, 94), transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    navLGlow.position.copy(navL.position); navLGlow.scale.set(1.0, 1.0, 1);

    var navR = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    navR.position.set(-0.92, 0.25, 0.85);
    var navRGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTexture(239, 68, 68), transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    navRGlow.position.copy(navR.position); navRGlow.scale.set(1.0, 1.0, 1);

    // Luz estroboscópica blanca en la punta de la cola
    tailStrobeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    tailStrobeMesh.position.set(0, 1.56, -5.68);
    tailStrobeSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTexture(255, 255, 255), transparent: true, opacity: 0.92,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    tailStrobeSprite.position.copy(tailStrobeMesh.position); tailStrobeSprite.scale.set(1.0, 1.0, 1);
    tailStrobeSprite.visible = false;
    tailStrobeMesh.visible = false;

    // Foco/reflector frontal blanco cálido encendido bajo la nariz con halo luminoso nítido (sin cono gris opaco)
    noseLampMesh = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff8e6 }));
    noseLampMesh.position.set(0, -0.54, 2.48);
    noseLampHalo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: createGlowTexture(255, 246, 224), color: 0xfff8e6, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    noseLampHalo.position.set(0, -0.54, 2.54);
    noseLampHalo.scale.set(5.4, 5.4, 1);
    noseLampHalo.visible = false;
    noseLampMesh.visible = false;

    // 8. Foco reflector volumétrico nocturno / niebla (apunta dinámicamente a la pista!)
    searchBeamGroup = new THREE.Group();
    searchBeamGroup.position.set(0, -0.60, 2.35);

    var beamGeo = new THREE.CylinderGeometry(0.24, 4.8, 36.0, 14, 1, true);
    beamGeo.translate(0, -18.0, 0);
    // CRÍTICO: rotateX(-PI/2) lleva (0, -18, 0) a (0, 0, +18) -> el haz se proyecta HACIA +Z (abajo hacia el suelo en lookAt!)
    beamGeo.rotateX(-Math.PI / 2);
    searchBeamMat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xfff5dc) },
        uOpacity: { value: 0.0 }
      },
      vertexShader: [
        "varying vec2 vUv;",
        "varying vec3 vNormalV;",
        "varying vec3 vViewDir;",
        "void main() {",
        "  vUv = uv;",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  vNormalV = normalize(normalMatrix * normal);",
        "  vViewDir = normalize(-mv.xyz);",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "uniform vec3 uColor;",
        "uniform float uOpacity;",
        "varying vec2 vUv;",
        "varying vec3 vNormalV;",
        "varying vec3 vViewDir;",
        "void main() {",
        "  float fresnel = pow(abs(dot(normalize(vNormalV), normalize(vViewDir))), 2.6);",
        "  float fadeLen = smoothstep(0.0, 0.88, vUv.y) * smoothstep(1.0, 0.90, vUv.y);",
        "  float alpha = fresnel * fadeLen * uOpacity;",
        "  if (alpha < 0.004) discard;",
        "  gl_FragColor = vec4(uColor, alpha);",
        "}"
      ].join("\n"),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.FrontSide
    });
    var beamMesh = new THREE.Mesh(beamGeo, searchBeamMat);
    searchBeamGroup.add(beamMesh);
    searchBeamGroup.visible = false;

    heliBody.add(
      cabinMain, nose, noseCap, turbine, tailBoom, tailFin, tailStab,
      skidL, skidR, gimbalNode, mast, mainRotor, tailRotor,
      strobeMesh, strobeSprite, tailStrobeMesh, tailStrobeSprite, navL, navLGlow, navR, navRGlow, noseLampMesh, noseLampHalo, searchBeamGroup
    );

    // Luz de impacto del reflector con sombras dinámicas en movimiento (PC: SpotLight desde el helicóptero; móvil: solo haz volumétrico)
    var isMobHeli = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    if (!isMobHeli) {
      nose.castShadow = false;
      tailBoom.castShadow = false;
      tailFin.castShadow = false;
      mainRotor.castShadow = false;
      // v5.104 — Sin foco reflector ni SpotLight (los helicópteros de rally/TV no iluminan la pista)
      searchGroundLight = null;
    }

    scene.add(heliRoot);
    initialized = true;
  }

  var _hoverTargetOut = { x: 0, y: 0, z: 0, yaw: 0 };
  var _audioStateOut = { factor: 0, pan: 0, doppler: 1 };
  var _nearTreesBuf = [];

  function getCircuitHoverTarget(phys) {
    var engCtxH = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var trkH = engCtxH ? engCtxH.track : null;
    if (!trkH || !trkH.isCircuit || !trkH.pts || trkH.pts.length < 2) return null;
    var sNd = trkH.pts[0];
    var dStart = Math.hypot(phys.pos.x - sNd.pos.x, phys.pos.z - sNd.pos.z);
    var isPhoto = !!(engCtxH && engCtxH.isPhotoMode && engCtxH.isPhotoMode());
    if (dStart < 145.0 && ((phys.speedMs || 0) < 6.0 || isPhoto)) {
      var hx = sNd.pos.x + sNd.tan.x * 102.0 + sNd.right.x * 13.5;
      var hz = sNd.pos.z + sNd.tan.z * 102.0 + sNd.right.z * 13.5;
      var hy = sNd.pos.y + 36.0 + Math.sin(orbitPhase * 2.1) * 0.65;
      var aimX = (sNd.pos.x - sNd.tan.x * 58.0 - sNd.right.x * 10.0) - hx;
      var aimZ = (sNd.pos.z - sNd.tan.z * 58.0 - sNd.right.z * 10.0) - hz;
      _hoverTargetOut.x = hx;
      _hoverTargetOut.y = hy;
      _hoverTargetOut.z = hz;
      _hoverTargetOut.yaw = Math.atan2(aimX, aimZ);
      return _hoverTargetOut;
    }
    return null;
  }

  function snapNearCar(phys) {
    if (!initialized || !phys) return;
    var sH0 = Math.sin(phys.heading || 0), cH0 = Math.cos(phys.heading || 0);
    var pvx0 = (phys.vel && isFinite(phys.vel.x)) ? phys.vel.x : 0;
    var pvz0 = (phys.vel && isFinite(phys.vel.z)) ? phys.vel.z : 0;
    refFwdX = sH0; refFwdZ = cH0;
    refVelX = pvx0; refVelZ = pvz0;
    refInit = true;
    var hov = getCircuitHoverTarget(phys);
    if (hov) {
      heliPos.set(hov.x, hov.y, hov.z);
      heliVel.set(0, 0, 0);
      prevHeliVel.set(0, 0, 0);
      heliYaw = hov.yaw;
    } else {
      var snapX = phys.pos.x + cH0 * 18 - sH0 * 14;
      var snapZ = phys.pos.z - sH0 * 18 - cH0 * 14;
      var engSnap = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var trkSnap = engSnap ? engSnap.track : null;
      var snapGndY = (trkSnap && trkSnap.getTerrainHeight) ? trkSnap.getTerrainHeight(snapX, snapZ) : phys.pos.y;
      if (!isFinite(snapGndY)) snapGndY = phys.pos.y;
      heliPos.set(
        snapX,
        Math.max(phys.pos.y, snapGndY) + 30.0,
        snapZ
      );
      heliVel.set(pvx0, 0, pvz0);
      prevHeliVel.copy(heliVel);
      heliYaw = phys.heading || 0;
    }
    heliPitch = 0;
    heliRoll = 0;
    heliRoot.position.copy(heliPos);
    heliRoot.rotation.set(0, heliYaw, 0);
    flightMode = "chase";
    flightTimer = 0;
    nextOvertakeCooldown = 10.5;
  }

  function onFrame(payload) {
    if (!initialized || !payload || !payload.physics) return;
    // v5.5 — Sin helicóptero en nivel Bajo
    var inSplitH = !!(window.CMR.SplitScreen && window.CMR.SplitScreen.isActive && window.CMR.SplitScreen.isActive());
    var heliOn = !inSplitH && !(window.CMR.Perf && window.CMR.Perf.extra && window.CMR.Perf.extra("helicopter") === false);
    if (heliRoot && heliRoot.visible !== heliOn) heliRoot.visible = heliOn;
    if (!heliOn) { activeAudioFactor = 0; return; }
    var rawDt = Math.min(0.05, Math.max(0.001, payload.dt || 0.016));
    var dt = (typeof payload.simDt === "number" && isFinite(payload.simDt)) ? Math.min(0.05, Math.max(0.0, payload.simDt)) : rawDt;
    var phys = payload.physics;
    var trackInfo = payload.trackInfo;
    var inTun = !!(trackInfo && trackInfo.inTunnel);
    var sinH = Math.sin(phys.heading || 0), cosH = Math.cos(phys.heading || 0);
    var carVx = (phys.vel && isFinite(phys.vel.x)) ? phys.vel.x : 0;
    var carVz = (phys.vel && isFinite(phys.vel.z)) ? phys.vel.z : 0;
    var carSpdMs = phys.speedMs || 0;

    if (!refInit) {
      refFwdX = sinH; refFwdZ = cosH;
      refVelX = carVx; refVelZ = carVz;
      refInit = true;
    }

    // 1. Máquina de vuelo cinematográfico sincronizada con simDt (0 desfase adelante/atrás respecto al auto!)
    if (dt > 0) {
    orbitPhase += dt * 0.28;
    var kDirH = 1.0 - Math.exp(-3.2 * dt);
    refFwdX += (sinH - refFwdX) * kDirH;
    refFwdZ += (cosH - refFwdZ) * kDirH;
    var rfLen = Math.hypot(refFwdX, refFwdZ);
    if (rfLen > 1e-4) { refFwdX /= rfLen; refFwdZ /= rfLen; } else { refFwdX = sinH; refFwdZ = cosH; }
    var kVelH = 1.0 - Math.exp(-4.5 * dt);
    refVelX += (carVx - refVelX) * kVelH;
    refVelZ += (carVz - refVelZ) * kVelH;
    var rightX = refFwdZ, rightZ = -refFwdX;

    flightTimer += dt;
    if (inTun && flightMode !== "chase") {
      flightMode = "chase";
      flightTimer = 0;
      nextOvertakeCooldown = 7.0;
    }

    if (flightMode === "chase") {
      if (!inTun && carSpdMs > 11.5) {
        nextOvertakeCooldown -= dt;
        if (nextOvertakeCooldown <= 0) {
          flightMode = "approach";
          flightTimer = 0;
          overtakeSide = (Math.random() < 0.5) ? 1 : -1;
          overtakeLeadNow = -20.0;
        }
      }
    } else if (flightMode === "approach") {
      if (flightTimer > 1.7) { flightMode = "overtake"; flightTimer = 0; overtakeLeadNow = -18.0; }
    } else if (flightMode === "overtake") {
      // Te supera claramente en velocidad (+22 m/s sobre tu velocidad!) bien a la vista sobre la ruta!
      overtakeLeadNow += (22.0 + Math.min(8.0, carSpdMs * 0.2)) * dt;
      if (overtakeLeadNow >= 36.0 || flightTimer > 3.6) {
        flightMode = "lead_film";
        flightTimer = 0;
      }
    } else if (flightMode === "lead_film") {
      // Vuela adelante tuyo filmándote a baja altura para que lo disfrutes desde el parabrisas y 3ra persona!
      if (flightTimer > 5.2) { flightMode = "bank_away"; flightTimer = 0; }
    } else if (flightMode === "bank_away") {
      if (flightTimer > 2.4) {
        flightMode = "chase";
        flightTimer = 0;
        nextOvertakeCooldown = 16.0 + Math.random() * 10.0;
      }
    }

    var lateralSweep, forwardLead, targetAlt, minAltOffset;
    var springK = 2.65, maxHeliSpd = Math.max(68.0, carSpdMs + 22.0);

    if (flightMode === "approach") {
      lateralSweep = overtakeSide * 10.5;
      forwardLead  = -19.0;
      targetAlt    = 29.0;
      minAltOffset = 24.0;
      springK = 3.4; maxHeliSpd = Math.max(78.0, carSpdMs + 26.0);
    } else if (flightMode === "overtake") {
      // Pasada diagonal controlada sobre la ruta (despeje seguro sobre pinos y tribunas)
      var passFrac = Math.max(0, Math.min(1, (overtakeLeadNow + 18.0) / 54.0));
      lateralSweep = overtakeSide * (8.5 - passFrac * 12.0);
      forwardLead  = overtakeLeadNow;
      targetAlt    = 21.5 + Math.sin(passFrac * Math.PI) * 2.5;
      minAltOffset = 19.0;
      springK = 4.6; maxHeliSpd = Math.max(84.0, carSpdMs + 30.0);
    } else if (flightMode === "lead_film") {
      lateralSweep = -overtakeSide * (4.5 + Math.sin(flightTimer * 1.4) * 3.0);
      forwardLead  = 31.0 + Math.sin(flightTimer * 0.9) * 1.5;
      targetAlt    = 22.5 + Math.sin(flightTimer * 1.6) * 1.6;
      minAltOffset = 20.0;
      springK = 3.8; maxHeliSpd = Math.max(78.0, carSpdMs + 24.0);
    } else if (flightMode === "bank_away") {
      var bFrac = Math.min(1, flightTimer / 2.4);
      lateralSweep = -overtakeSide * (6.0 + bFrac * 24.0);
      forwardLead  = 30.0 - bFrac * 16.0;
      targetAlt    = 28.0 + bFrac * 12.0;
      minAltOffset = 22.0;
      springK = 3.0; maxHeliSpd = Math.max(74.0, carSpdMs + 22.0);
    } else {
      lateralSweep = Math.sin(orbitPhase) * 18.0 + Math.cos(orbitPhase * 0.43) * 6.0;
      forwardLead  = 14.0 + Math.min(26.0, carSpdMs * 0.78);
      targetAlt    = inTun ? 42.0 : (29.5 + Math.sin(orbitPhase * 1.45) * 3.8);
      minAltOffset = 25.0;
    }

    var circuitHover = getCircuitHoverTarget(phys);
    var engCtxF = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var trkF = engCtxF ? engCtxF.track : null;
    var baseGroundY = trackInfo ? trackInfo.elevation : phys.pos.y;
    var groundAtHeli = (trkF && trkF.getTerrainHeight) ? trkF.getTerrainHeight(heliPos.x, heliPos.z) : baseGroundY;
    if (!isFinite(groundAtHeli)) groundAtHeli = baseGroundY;
    var circMargin = (trkF && trkF.isCircuit) ? 3.5 : 0.0;
    var tx, ty, tz;
    if (circuitHover) {
      tx = circuitHover.x; tz = circuitHover.z;
    } else {
      tx = phys.pos.x + refFwdX * forwardLead + rightX * lateralSweep;
      tz = phys.pos.z + refFwdZ * forwardLead + rightZ * lateralSweep;
    }
    var groundAtTarget = (trkF && trkF.getTerrainHeight) ? trkF.getTerrainHeight(tx, tz) : baseGroundY;
    if (!isFinite(groundAtTarget)) groundAtTarget = baseGroundY;
    var maxGroundY = Math.max(baseGroundY, groundAtTarget, groundAtHeli);
    var treeClearY = -1e9;
    if (window.CMR.SceneryHD && window.CMR.SceneryHD.findNearbyTrees) {
      var tNearH = window.CMR.SceneryHD.findNearbyTrees(heliPos.x, heliPos.z, 18.0, 6, _nearTreesBuf);
      for (var th = 0; th < tNearH.length; th++) {
        var topH = tNearH[th].y + 11.5 * (tNearH[th].sc || 1.15) + 6.0;
        if (topH > treeClearY) treeClearY = topH;
      }
      var tNearT = window.CMR.SceneryHD.findNearbyTrees(tx, tz, 18.0, 6, _nearTreesBuf);
      for (var tt = 0; tt < tNearT.length; tt++) {
        var topT = tNearT[tt].y + 11.5 * (tNearT[tt].sc || 1.15) + 6.0;
        if (topT > treeClearY) treeClearY = topT;
      }
    }
    var effMinAlt = minAltOffset + circMargin;
    if (circuitHover) {
      ty = Math.max(circuitHover.y, maxGroundY + 26.0, treeClearY);
      springK = 2.8; maxHeliSpd = 38.0;
    } else {
      ty = Math.max(phys.pos.y + effMinAlt, baseGroundY + targetAlt + circMargin, maxGroundY + effMinAlt, treeClearY);
    }

    var dJump = Math.hypot(tx - heliPos.x, tz - heliPos.z);
    if (dJump > (circuitHover ? 280 : 180)) {
      snapNearCar(phys);
      return;
    }

    prevHeliVel.copy(heliVel);
    // Amortiguamiento crítico sobre velocidad relativa (elimina el atraso v/k y el rebote adelante/atrás!)
    var dampK = 2.0 * Math.sqrt(springK);
    var dampY = 2.0 * Math.sqrt(3.40);
    var tvx = circuitHover ? 0.0 : refVelX;
    var tvz = circuitHover ? 0.0 : refVelZ;
    var ax = (tx - heliPos.x) * springK - (heliVel.x - tvx) * dampK;
    var ay = (ty - heliPos.y) * 3.40    - heliVel.y * dampY;
    var az = (tz - heliPos.z) * springK - (heliVel.z - tvz) * dampK;

    heliVel.x += ax * dt;
    heliVel.y += ay * dt;
    heliVel.z += az * dt;

    var hSpd = Math.hypot(heliVel.x, heliVel.z);
    if (hSpd > maxHeliSpd) {
      heliVel.x *= maxHeliSpd / hSpd;
      heliVel.z *= maxHeliSpd / hSpd;
    }

    // v5.21 — Corriente descendente (Downwash) del rotor:
    //  * Al pasar cerca de árboles -> ráfaga de HOJAS cayendo y remolineando con el color real de cada árbol!
    //  * Al pasar bajo sobre pasto / tierra / nieve -> remolino de polvo, tierra, briznas de pasto o nieve!
    if (!inTun && window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff && window.CMR.ParticlesHD.spawnChip) {
      washTimer -= rawDt;
      if (washTimer <= 0) {
        var engCtxW = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var trkW = engCtxW ? engCtxW.track : null;
        var underY = (trkW && trkW.getTerrainHeight) ? trkW.getTerrainHeight(heliPos.x, heliPos.z) : baseGroundY;
        var altAGL = heliPos.y - underY;

        if (altAGL < 38.0) {
          var washStr = Math.max(0.25, Math.min(1.0, (38.0 - altAGL) / 22.0));
          washTimer = (flightMode === "overtake" || flightMode === "lead_film") ? 0.055 : 0.085;
          var wIdNow = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
          var ctryId = (trkW && trkW.country) ? trkW.country : "finland";
          var wHl = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
          var isSnowW = (!!(wHl && wHl.surfaceMode === "snow") || ctryId === "sweden");

          // A) Hojas arrastradas de los árboles cercanos al rotor!
          if (window.CMR.SceneryHD && window.CMR.SceneryHD.findNearbyTrees) {
            var nearTrees = window.CMR.SceneryHD.findNearbyTrees(heliPos.x, heliPos.z, 24.0, 4, _nearTreesBuf);
            for (var nt = 0; nt < nearTrees.length; nt++) {
              var tr = nearTrees[nt];
              var leafCount = Math.max(2, Math.round(3.5 * washStr));
              _leafCol.setHex(tr.col || 0x2f6b24);
              for (var lf = 0; lf < leafCount; lf++) {
                var aL = Math.random() * 6.283;
                var swirlSpd = (2.8 + Math.random() * 4.4) * washStr;
                var lx0 = tr.x + (Math.random() - 0.5) * 3.8;
                var ly0 = tr.y + (Math.random() - 0.5) * 2.6;
                var lz0 = tr.z + (Math.random() - 0.5) * 3.8;
                // Gravedad baja (2.4..3.8) para que las hojas floten y remolineen en el aire!
                window.CMR.ParticlesHD.spawnChip(
                  lx0, ly0, lz0,
                  Math.cos(aL) * swirlSpd + heliVel.x * 0.14,
                  0.6 + Math.random() * 2.2,
                  Math.sin(aL) * swirlSpd + heliVel.z * 0.14,
                  Math.min(1, _leafCol.r * 1.18), Math.min(1, _leafCol.g * 1.18), Math.min(1, _leafCol.b * 1.12),
                  0.24 + Math.random() * 0.16,
                  1.15 + Math.random() * 0.75,
                  2.4 + Math.random() * 1.4
                );
              }
            }
          }

          // B) Tierra, polvo y briznas levantadas del pasto/suelo debajo del helicóptero!
          var offRoad = (trkW && trkW.isClearOfRoad) ? trkW.isClearOfRoad(heliPos.x, heliPos.z, (trkW.roadHalfWidth || 5.4) + 0.5) : true;
          var surfH = (phys.surface && phys.surface.id) ? phys.surface.id : "gravel";
          if (offRoad || surfH !== "tarmac" || isSnowW) {
            var pR = isSnowW ? 0.94 : (ctryId === "australia" ? 0.78 : (ctryId === "greece" ? 0.78 : (offRoad ? 0.58 : 0.68)));
            var pG = isSnowW ? 0.97 : (ctryId === "australia" ? 0.44 : (ctryId === "greece" ? 0.70 : (offRoad ? 0.49 : 0.56)));
            var pB = isSnowW ? 1.00 : (ctryId === "australia" ? 0.28 : (ctryId === "greece" ? 0.54 : (offRoad ? 0.34 : 0.40)));
            var nPuffs = (altAGL < 16.0) ? 3 : 2;
            for (var pf = 0; pf < nPuffs; pf++) {
              var aW = Math.random() * 6.283;
              var rOff = 1.4 + Math.random() * 3.0;
              var outSpd = (4.2 + Math.random() * 4.5) * washStr;
              window.CMR.ParticlesHD.spawnPuff(
                heliPos.x + Math.cos(aW) * rOff,
                underY + 0.35,
                heliPos.z + Math.sin(aW) * rOff,
                Math.cos(aW) * outSpd,
                0.75 + Math.random() * 1.15 * washStr,
                Math.sin(aW) * outSpd,
                pR, pG, pB,
                1.5 + washStr * 0.9, 4.8, 0.24 + washStr * 0.18, 0.80 + Math.random() * 0.35, 0.75
              );
            }
            // Terrones de tierra y briznas de pasto volando en anillo al pasar sobre pasto/tierra!
            var clodCount = Math.max(2, Math.round(4.5 * washStr));
            for (var cl = 0; cl < clodCount; cl++) {
              var aC = Math.random() * 6.283;
              var cSpd = (3.5 + Math.random() * 5.2) * washStr;
              var isGrassBit = (offRoad && !isSnowW && (cl % 2 === 0));
              window.CMR.ParticlesHD.spawnChip(
                heliPos.x + Math.cos(aC) * (1.2 + Math.random() * 2.8),
                underY + 0.22,
                heliPos.z + Math.sin(aC) * (1.2 + Math.random() * 2.8),
                Math.cos(aC) * cSpd,
                1.8 + Math.random() * 2.8 * washStr,
                Math.sin(aC) * cSpd,
                isGrassBit ? 0.32 : pR * 0.85,
                isGrassBit ? 0.56 : pG * 0.85,
                isGrassBit ? 0.22 : pB * 0.85,
                0.18 + Math.random() * 0.14,
                0.65 + Math.random() * 0.45,
                10.5
              );
            }
          }
        } else {
          washTimer = 0.14;
        }
      }
    }

    heliPos.x += heliVel.x * dt;
    heliPos.y += heliVel.y * dt;
    heliPos.z += heliVel.z * dt;
    var hardFloorY = Math.max(phys.pos.y + effMinAlt - 2.0, groundAtHeli + 18.0 + circMargin, treeClearY);
    if (heliPos.y < hardFloorY) {
      heliPos.y = hardFloorY;
      if (heliVel.y < 0) heliVel.y = 0;
    }
    heliRoot.position.copy(heliPos);

    // 2. Orientación (Yaw siguiendo dirección de vuelo/auto + Pitch al acelerar + Roll en curvas!)
    var aimX = (hSpd > 4.0) ? heliVel.x : (phys.pos.x + sinH * 14 - heliPos.x);
    var aimZ = (hSpd > 4.0) ? heliVel.z : (phys.pos.z + cosH * 14 - heliPos.z);
    var targetYaw = (circuitHover && hSpd < 6.0) ? circuitHover.yaw : Math.atan2(aimX, aimZ);
    var dyaw = targetYaw - heliYaw;
    while (dyaw >  Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    heliYaw += dyaw * (1.0 - Math.exp(-3.0 * dt));

    var hSin = Math.sin(heliYaw), hCos = Math.cos(heliYaw);
    var localFwdVel = heliVel.x * hSin + heliVel.z * hCos;
    var localLatVel = heliVel.x * hCos - heliVel.z * hSin;
    var accX = (heliVel.x - prevHeliVel.x) / dt;
    var accZ = (heliVel.z - prevHeliVel.z) / dt;
    var localFwdAcc = accX * hSin + accZ * hCos;
    var localLatAcc = accX * hCos - accZ * hSin;

    // Pitch positivo inclina la nariz HACIA ABAJO (hacia adelante en Three.js +Z)!
    var targetPitch = Math.max(-0.22, Math.min(0.36, localFwdVel * 0.0065 + localFwdAcc * 0.014));
    // Roll inclina al costado en las curvas
    var targetRoll  = Math.max(-0.42, Math.min(0.42, -dyaw * 0.55 - localLatAcc * 0.015 - localLatVel * 0.008));

    var kAtt = 1.0 - Math.exp(-4.5 * dt);
    heliPitch += (targetPitch - heliPitch) * kAtt;
    heliRoll  += (targetRoll  - heliRoll)  * kAtt;

    heliRoot.rotation.order = "YXZ";
    heliRoot.rotation.set(heliPitch, heliYaw, heliRoll);
    } // fin bloque simDt > 0

    // 3. Rotores girando continuamente + cámara gimbal apuntando al auto (reloj visual rawDt)
    mainRotor.rotation.y += 26.0 * rawDt;
    tailRotor.rotation.x += 44.0 * rawDt;

    if (gimbalNode) {
      _tmpLook.copy(phys.pos);
      gimbalNode.lookAt(_tmpLook);
    }

    // 4. Luz estroboscópica roja inferior doble pulso (sin luz blanca en cola ni nariz)
    strobePhase = (strobePhase + rawDt) % 1.35;
    var strobeOn = (strobePhase < 0.09) || (strobePhase > 0.20 && strobePhase < 0.29);
    strobeMesh.material.color.setHex(strobeOn ? 0xff3b3b : 0x450a0a);
    strobeSprite.visible = strobeOn;
    if (tailStrobeMesh) tailStrobeMesh.visible = false;
    if (tailStrobeSprite) tailStrobeSprite.visible = false;

    // 5. Sin foco reflector ni halo blanco bajo la nariz (solo luces de navegación y estrobo rojo)
    if (searchBeamGroup) searchBeamGroup.visible = false;
    if (noseLampMesh) noseLampMesh.visible = false;
    if (noseLampHalo) noseLampHalo.visible = false;

    // 6. Factor de proximidad + paneo estéreo + efecto Doppler real para Web Audio API!
    var dxA = heliPos.x - phys.pos.x, dyA = heliPos.y - phys.pos.y, dzA = heliPos.z - phys.pos.z;
    var d3 = Math.hypot(dxA, dyA, dzA) + 1e-4;
    var prox = Math.max(0, Math.min(1.0, 1.0 - (d3 - 10.0) / 86.0));
    prox = Math.pow(prox, 0.82); // Curva audible clara tanto en seguimiento medio como en pasadas bajas!
    if ((flightMode === "overtake" || flightMode === "lead_film") && d3 < 38.0) {
      prox = Math.min(1.35, prox * 1.32);
    }
    activeAudioFactor = inTun ? (prox * 0.18) : prox;

    // Paneo izquierda/derecha respecto a la vista del auto
    var carRightX = -cosH, carRightZ = sinH;
    var relR = (dxA * carRightX + dzA * carRightZ) / Math.max(12.0, d3 * 0.65);
    activeAudioPan = Math.max(-0.88, Math.min(0.88, relR));

    // Efecto Doppler sutil según velocidad relativa acercándose o alejándose del auto
    var rvx = heliVel.x - ((phys.vel && phys.vel.x) ? phys.vel.x : 0);
    var rvz = heliVel.z - ((phys.vel && phys.vel.z) ? phys.vel.z : 0);
    var closingSpd = -(rvx * dxA + rvz * dzA) / d3;
    activeAudioDoppler = Math.max(0.88, Math.min(1.16, 1.0 + closingSpd / 260.0));
  }

  window.CMR.TVHelicopter = {
    getPosition: function () { return heliPos; },
    getAudioFactor: function () { return activeAudioFactor; },
    getAudioState: function () {
      _audioStateOut.factor = activeAudioFactor;
      _audioStateOut.pan = activeAudioPan;
      _audioStateOut.doppler = activeAudioDoppler;
      return _audioStateOut;
    },
    snapNearCar: snapNearCar
  };

  window.CMR.Events.on("engine:ready", function (ctx) {
    if (ctx && ctx.scene) buildHelicopter(ctx.scene);
  });
  window.CMR.Events.on("stage:loaded", function (data) {
    if (data && data.preserved && initialized) return;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.physics) snapNearCar(ctx.physics);
  });
  window.CMR.Events.on("engine:frame", onFrame);
})();
