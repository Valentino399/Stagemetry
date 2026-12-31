/* ==========================================================
   CMR 04 PRO v2 — Fotógrafos de Acción Estilo GT4 + Art of Rally
   - Estética Voxel / Low-Poly limpia (SIN ojos ni caras raras!):
     cabeza cúbica limpia en tono piel, gorra o beanie de lana con
     pompón en nieve, bufanda/cuello alto contrastante, chaleco
     reflectante PRESS/MEDIA (naranja o amarillo neón), mochila,
     brazos y piernas articulados en pivotes THREE.Group con ciclo
     de carrera sinusoidal y cámara DSLR negra con lente cilíndrico
     y flash emisivo + PointLight blanca.
   - Calibrado para 120–140 km/h (33–39 m/s):
     * 90–118 m: STEP_IN -> corre rápido (9.6 m/s) hasta casi el
       centro del carril saltando la cinta/banco.
     * ~75–42 m: SHOOT -> se agacha, apunta la DSLR con ambos brazos
       y dispara 2-3 flashes blancos brillantes.
     * 35–45 m (o TTC <= 1.25s): RETREAT -> gira y corre de vuelta
       detrás de la barrera adaptando su velocidad al TTC antes de
       que pase el auto (sin colisión física).
   - Paraguas 3D automáticos en lluvia / nieve / tormenta.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var STATE_IDLE       = 0;
  var STATE_STEP_IN    = 1;
  var STATE_SHOOT      = 2;
  var STATE_RETREAT    = 3;
  var STATE_WATCH_PASS = 4;

  var texCache = {};

  function isStormWeather(wObjOrId) {
    var w = (wObjOrId && typeof wObjOrId === "object") ? wObjOrId
      : (wObjOrId && window.CMR.StageData && window.CMR.StageData.getWeather ? window.CMR.StageData.getWeather(wObjOrId)
        : (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent ? window.CMR.WeatherSystem.getCurrent() : null));
    if (w && w.precip !== undefined) return (w.precip === "rain" || w.precip === "snow");
    return false;
  }

  function getFlashSpriteTexture() {
    if (texCache.flash) return texCache.flash;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 31);
    g.addColorStop(0.0,  "rgba(255, 255, 255, 1.0)");
    g.addColorStop(0.24, "rgba(240, 250, 255, 0.95)");
    g.addColorStop(0.58, "rgba(185, 228, 255, 0.38)");
    g.addColorStop(1.0,  "rgba(185, 228, 255, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    texCache.flash = new THREE.CanvasTexture(c);
    return texCache.flash;
  }

  function createVestTexture(styleId) {
    if (texCache["vest_" + styleId]) return texCache["vest_" + styleId];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");

    var isYellow = (styleId === "press_yellow");
    var bg = isYellow ? "#e4ff1a" : "#ff6a14";
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 128, 128);
    // Hombros oscuros de chaqueta bajo el chaleco
    ctx.fillStyle = "#1a2230"; ctx.fillRect(0, 0, 128, 16);
    // Cierre central limpio
    ctx.fillStyle = "#161b24"; ctx.fillRect(62, 16, 4, 112);
    // Dos franjas reflectantes plateadas FIA muy nítidas
    ctx.fillStyle = "#eef4fa";
    ctx.fillRect(0, 80, 128, 13);
    ctx.fillRect(0, 102, 128, 11);
    // Etiqueta PRESS / MEDIA
    ctx.fillStyle = "#11141a";
    ctx.font = "900 24px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isYellow ? "PRESS" : "MEDIA", 64, 52);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache["vest_" + styleId] = tex;
    return tex;
  }

  function createUmbrellaCanopyTexture(colA, colB) {
    var key = "pumb_" + colA + "_" + colB;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    var ctx = c.getContext("2d");
    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = (i % 2 === 0) ? colA : colB;
      ctx.fillRect(i * 16, 0, 16, 64);
    }
    ctx.fillStyle = "rgba(0,0,0,0.20)";
    ctx.fillRect(0, 56, 128, 8);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  // ==========================================================
  // MODELO ARTICULADO LIMPIO (ESTÉTICA ART OF RALLY / VOXEL)
  // Sin ojos dibujados raros ni z-fighting!
  // ==========================================================
  function createPhotographerActor(shared, vestStyle, skinHex, scarfHex, isWinter, hasUmbrellaSlot) {
    var root = new THREE.Group();

    var pelvis = new THREE.Group();
    pelvis.position.y = 0.84;
    root.add(pelvis);

    var pantsMat  = shared.pantsMats[Math.floor(Math.random() * shared.pantsMats.length)];
    var sleeveMat = shared.jacketDarkMat;
    var vestMat   = (vestStyle === "press_yellow") ? shared.vestYellowMat : shared.vestOrangeMat;
    var skinMat   = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.78 });
    var scarfMat  = new THREE.MeshStandardMaterial({ color: scarfHex, roughness: 0.88 });

    // --- PIERNAS ARTICULADAS EN PIVOTES THREE.Group (CADERA + RODILLA + BOTA) ---
    function buildLeg(sideX) {
      var hip = new THREE.Group();
      hip.position.set(sideX, 0, 0);

      var thigh = new THREE.Mesh(shared.thighGeo, pantsMat);
      thigh.position.y = -0.20;
      thigh.castShadow = false;
      hip.add(thigh);

      var knee = new THREE.Group();
      knee.position.y = -0.40;
      hip.add(knee);

      var calf = new THREE.Mesh(shared.calfGeo, pantsMat);
      calf.position.y = -0.19;
      knee.add(calf);

      var boot = new THREE.Mesh(shared.bootGeo, shared.bootMat);
      boot.position.set(0, -0.39, 0.045);
      var sole = new THREE.Mesh(shared.soleGeo, shared.whiteMat);
      sole.position.set(0, -0.43, 0.045);
      knee.add(boot, sole);

      pelvis.add(hip);
      return { hip: hip, knee: knee };
    }
    var legL = buildLeg( 0.115);
    var legR = buildLeg(-0.115);

    // --- TORSO + CHALECO REFLECTANTE + MOCHILA + BUFANDA + CABEZA LIMPIA ---
    var torsoPivot = new THREE.Group();
    pelvis.add(torsoPivot);

    var torso = new THREE.Mesh(shared.torsoGeo, vestMat);
    torso.position.y = 0.29;
    torso.castShadow = false;
    torsoPivot.add(torso);

    // Mochila de equipo fotográfico en la espalda
    var pack = new THREE.Mesh(shared.packGeo, shared.darkMat);
    pack.position.set(0, 0.28, -0.185);
    torsoPivot.add(pack);

    // Bufanda / cuello alto contrastante (separa limpio el torso de la cabeza!)
    var scarf = new THREE.Mesh(shared.scarfGeo, scarfMat);
    scarf.position.y = 0.61;
    torsoPivot.add(scarf);

    // Cabeza minimalista Art of Rally (tono piel uniforme, SIN ojos raros ni multi-caras!)
    var head = new THREE.Mesh(shared.headGeo, skinMat);
    head.position.y = 0.765;
    head.castShadow = false;
    torsoPivot.add(head);

    // Gorro de lana (beanie con dobladillo y pompón) en nieve, o gorra deportiva con visera
    if (isWinter) {
      var cuff = new THREE.Mesh(shared.beanieCuffGeo, scarfMat);
      cuff.position.y = 0.875;
      var dome = new THREE.Mesh(shared.beanieDomeGeo, shared.capDarkMat);
      dome.position.y = 0.94;
      var pom = new THREE.Mesh(shared.pomGeo, shared.whiteMat);
      pom.position.y = 1.02;
      torsoPivot.add(cuff, dome, pom);
    } else {
      var capCrown = new THREE.Mesh(shared.capCrownGeo, shared.capDarkMat);
      capCrown.position.set(0, 0.895, -0.005);
      var capBrim = new THREE.Mesh(shared.capBrimGeo, shared.capDarkMat);
      capBrim.position.set(0, 0.862, 0.145);
      torsoPivot.add(capCrown, capBrim);
    }

    // --- BRAZOS ARTICULADOS EN PIVOTES THREE.Group (HOMBRO + CODO + MANO) ---
    function buildArm(sideX) {
      var shoulder = new THREE.Group();
      shoulder.position.set(sideX, 0.52, 0);

      var uArm = new THREE.Mesh(shared.uArmGeo, sleeveMat);
      uArm.position.y = -0.14;
      shoulder.add(uArm);

      var elbow = new THREE.Group();
      elbow.position.y = -0.28;
      shoulder.add(elbow);

      var fArm = new THREE.Mesh(shared.fArmGeo, sleeveMat);
      fArm.position.y = -0.13;
      var hand = new THREE.Mesh(shared.handGeo, skinMat);
      hand.position.y = -0.27;
      elbow.add(fArm, hand);

      torsoPivot.add(shoulder);
      return { shoulder: shoulder, elbow: elbow };
    }
    var armL = buildArm( 0.285);
    var armR = buildArm(-0.285);

    // --- CÁMARA DSLR NEGRA + LENTE CILÍNDRICO + FLASH EMISIVO ---
    var camGroup = new THREE.Group();
    camGroup.position.set(0, 0.58, 0.26);
    var camBody = new THREE.Mesh(shared.camBodyGeo, shared.darkMat);
    var camGrip = new THREE.Mesh(shared.camTopGeo, shared.darkMat);
    camGrip.position.set(0, 0.08, -0.01);
    var camLens = new THREE.Mesh(shared.camLensGeo, shared.lensBlackMat);
    camLens.rotation.x = Math.PI / 2;
    camLens.position.z = 0.17;
    var silverRing = new THREE.Mesh(shared.lensRingGeo, shared.whiteMat);
    silverRing.rotation.x = Math.PI / 2;
    silverRing.position.z = 0.25;
    var flashBulbMat = new THREE.MeshBasicMaterial({ color: 0x333a45 });
    var flashBulb = new THREE.Mesh(shared.flashBulbGeo, flashBulbMat);
    flashBulb.position.set(0, 0.115, 0.05);

    var flashSprite = new THREE.Sprite(shared.flashMat.clone());
    flashSprite.position.set(0, 0.10, 0.34);
    flashSprite.scale.set(0.01, 0.01, 1);
    flashSprite.visible = false;
    camGroup.add(camBody, camGrip, camLens, silverRing, flashBulb, flashSprite);
    torsoPivot.add(camGroup);

    // --- PARAGUAS 3D PARA PRENSA FIJA EN TORMENTA (LLUVIA / NIEVE) ---
    var umbrellaGroup = null;
    if (hasUmbrellaSlot) {
      umbrellaGroup = new THREE.Group();
      umbrellaGroup.position.set(0.28, 0.44, 0.08);
      var shaft = new THREE.Mesh(shared.umbShaftGeo, shared.darkMat);
      shaft.position.y = 0.48;
      var canopy = new THREE.Mesh(shared.umbCanopyGeo, shared.umbPressMat);
      canopy.position.y = 0.96;
      umbrellaGroup.add(shaft, canopy);
      umbrellaGroup.visible = false;
      torsoPivot.add(umbrellaGroup);
    }

    return {
      root: root,
      pelvis: pelvis,
      torsoPivot: torsoPivot,
      legL: legL,
      legR: legR,
      armL: armL,
      armR: armR,
      camGroup: camGroup,
      flashBulbMat: flashBulbMat,
      flashSprite: flashSprite,
      umbrellaGroup: umbrellaGroup
    };
  }

  function populatePhotographers(group, pts, totalLength, paceNotes, roadHW, getElevationAt, isClearOfRoad, rand, opts) {
    opts = opts || {};
    if (window.CMR && window.CMR._noPeople) {
      return { update: function () {}, setWeather: function () {}, dispose: function () {}, count: 0 };
    }
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var isWinter     = (opts.countryId === "sweden") || !!(window.CMR.StageData && window.CMR.StageData.getWeather && window.CMR.StageData.getWeather(opts.defaultWeather).surfaceMode === "snow");

    var shared = {
      thighGeo:     (window.CMR.RoundGeo ? window.CMR.RoundGeo.limb(0.155, 0.42, 0.165) : new THREE.BoxGeometry(0.155, 0.42, 0.165)),
      calfGeo:      (window.CMR.RoundGeo ? window.CMR.RoundGeo.limb(0.135, 0.39, 0.145) : new THREE.BoxGeometry(0.135, 0.39, 0.145)),
      bootGeo:      new THREE.BoxGeometry(0.145, 0.09, 0.25),
      soleGeo:      new THREE.BoxGeometry(0.15,  0.03, 0.26),
      torsoGeo:     (window.CMR.RoundGeo ? window.CMR.RoundGeo.torso(0.45,  0.58, 0.25) : new THREE.BoxGeometry(0.45,  0.58, 0.25)),
      packGeo:      new THREE.BoxGeometry(0.32,  0.40, 0.14),
      scarfGeo:     (window.CMR.RoundGeo ? window.CMR.RoundGeo.band(0.32,  0.10, 0.26) : new THREE.BoxGeometry(0.32,  0.10, 0.26)),
      headGeo:      (window.CMR.RoundGeo ? window.CMR.RoundGeo.head(0.22,  0.23, 0.22) : new THREE.BoxGeometry(0.22,  0.23, 0.22)),
      capCrownGeo:  (window.CMR.RoundGeo ? window.CMR.RoundGeo.band(0.245, 0.075, 0.245) : new THREE.BoxGeometry(0.245, 0.075, 0.245)),
      capBrimGeo:   new THREE.BoxGeometry(0.235, 0.024, 0.15),
      beanieCuffGeo:(window.CMR.RoundGeo ? window.CMR.RoundGeo.band(0.255, 0.065, 0.255) : new THREE.BoxGeometry(0.255, 0.065, 0.255)),
      beanieDomeGeo:new THREE.CylinderGeometry(0.085, 0.135, 0.13, 8),
      pomGeo:       new THREE.SphereGeometry(0.048, 6, 5),
      uArmGeo:      (window.CMR.RoundGeo ? window.CMR.RoundGeo.limb(0.125, 0.30, 0.125) : new THREE.BoxGeometry(0.125, 0.30, 0.125)),
      fArmGeo:      (window.CMR.RoundGeo ? window.CMR.RoundGeo.limb(0.11,  0.27, 0.11) : new THREE.BoxGeometry(0.11,  0.27, 0.11)),
      handGeo:      (window.CMR.RoundGeo ? window.CMR.RoundGeo.head(0.095, 0.095, 0.095) : new THREE.BoxGeometry(0.095, 0.095, 0.095)),
      camBodyGeo:   new THREE.BoxGeometry(0.20,  0.13, 0.14),
      camTopGeo:    new THREE.BoxGeometry(0.09,  0.045, 0.10),
      camLensGeo:   new THREE.CylinderGeometry(0.048, 0.056, 0.26, 10),
      lensRingGeo:  new THREE.CylinderGeometry(0.051, 0.051, 0.02, 10),
      flashBulbGeo: new THREE.BoxGeometry(0.07,  0.045, 0.04),
      umbShaftGeo:  new THREE.CylinderGeometry(0.015, 0.015, 0.96, 6),
      umbCanopyGeo: new THREE.ConeGeometry(0.66, 0.24, 8),

      pantsMats: [
        new THREE.MeshStandardMaterial({ color: 0x1e2636, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.9 }),
        new THREE.MeshStandardMaterial({ color: 0x2a2724, roughness: 0.9 })
      ],
      jacketDarkMat: new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.82 }),
      vestYellowMat: new THREE.MeshStandardMaterial({ map: createVestTexture("press_yellow"), emissive: 0x3f4a00, emissiveIntensity: 0.32, roughness: 0.60 }),
      vestOrangeMat: new THREE.MeshStandardMaterial({ map: createVestTexture("press_orange"), emissive: 0x4a1d00, emissiveIntensity: 0.32, roughness: 0.60 }),
      bootMat:       new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.85 }),
      whiteMat:      new THREE.MeshStandardMaterial({ color: 0xedf2f7, roughness: 0.75 }),
      darkMat:       new THREE.MeshStandardMaterial({ color: 0x14171d, roughness: 0.58 }),
      capDarkMat:    new THREE.MeshStandardMaterial({ color: 0x1b202b, roughness: 0.82 }),
      lensBlackMat:  new THREE.MeshStandardMaterial({ color: 0x1c2028, roughness: 0.32, metalness: 0.55 }),
      umbPressMat:   new THREE.MeshStandardMaterial({ map: createUmbrellaCanopyTexture("#141a26", "#f4c41c"), roughness: 0.55, side: THREE.DoubleSide }),
      flashMat:      new THREE.SpriteMaterial({
        map: getFlashSpriteTexture(), color: 0xffffff, transparent: true, opacity: 1.0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      })
    };

    var skins  = [0xf2c8a2, 0xe4b287, 0xcf9468, 0xf5d4b6];
    var scarfs = [0xd92027, 0x1d4ed8, 0xf59e0b, 0x16a34a, 0xe2e8f0, 0x181c24];

    // v6.2.39: descriptor virtual para el destello de flash -> enrutado al LightPool global (cero PointLights extra)
    var flashLight = { x: 0, y: -999, z: 0, intensity: 0.0 };
    var flashLightTimer = 0;

    var agents = [];
    var currentStorm = isStormWeather(opts.defaultWeather || null);

    // v5.5 — En nivel Bajo queda uno de cada tres fotógrafos, con un tope
    var maxPhotog = (window.CMR.Perf && window.CMR.Perf.extra) ? window.CMR.Perf.extra("maxPhotographers") : 999;
    var spawnSeq = 0;
    function spawnPhotographer(nd, side, isStaticPress, laneRatio, customLat) {
      if (maxPhotog < 999) {
        spawnSeq++;
        if (agents.length >= maxPhotog || (spawnSeq % 3) !== 1) return;
      }
      var safeLat = (customLat !== undefined && customLat > 0) ? customLat : (roadHW + 3.45);
      var safeX = nd.pos.x + nd.right.x * side * safeLat;
      var safeZ = nd.pos.z + nd.right.z * side * safeLat;
      if (!isClearOfRoad(safeX, safeZ, roadHW + 2.2)) return;
      if (opts.isInWallZone && opts.isInWallZone(safeX, safeZ, 1.5)) return;
      if (opts.isInRoadOpening && opts.isInRoadOpening(nd.u, side)) return;
      if (!opts.isCircuit && opts.isInClearZone && opts.isInClearZone(safeX, safeZ, 2.6, false)) return;
      if (opts.isCircuit && opts.isInsideStandBox && opts.isInsideStandBox(safeX, safeZ, 0.8)) return;
      if (opts.checkRoadClearance && !opts.checkRoadClearance(safeX, safeZ, 2.2)) return;
      if (!opts.isCircuit && opts.reserveClearZone) opts.reserveClearZone(safeX, safeZ, 2.8, 5.8);

      // ¡ACCIÓN EN MEDIO DEL CARRIL! Corre hasta 10%-28% del ancho de pista desde el eje central!
      var shootLat = isStaticPress
        ? safeLat
        : (roadHW * (laneRatio !== undefined ? laneRatio : (0.10 + rand() * 0.18)));

      var shootX = nd.pos.x + nd.right.x * side * shootLat;
      var shootZ = nd.pos.z + nd.right.z * side * shootLat;

      var vestStyle = rand() < 0.52 ? "press_yellow" : "press_orange";
      var skinHex   = skins[Math.floor(rand() * skins.length)];
      var scarfHex  = scarfs[Math.floor(rand() * scarfs.length)];

      var actor = createPhotographerActor(shared, vestStyle, skinHex, scarfHex, isWinter, isStaticPress);
      var safeY = getElevationAt(safeX, safeZ);
      actor.root.position.set(safeX, safeY, safeZ);
      var baseYaw = Math.atan2(-nd.tan.x, -nd.tan.z);
      actor.root.rotation.y = baseYaw;
      if (actor.umbrellaGroup) actor.umbrellaGroup.visible = currentStorm;
      group.add(actor.root);

      agents.push({
        actor: actor,
        node: nd,
        side: side,
        isStaticPress: !!isStaticPress,
        safePos:  new THREE.Vector3(safeX, safeY, safeZ),
        shootPos: new THREE.Vector3(shootX, nd.pos.y + 0.04, shootZ),
        curPos:   new THREE.Vector3(safeX, safeY, safeZ),
        state: STATE_IDLE,
        crouch: 0,
        aimBlend: 0,
        runBlend: 0,
        runPhase: rand() * 6.28,
        idlePhase: rand() * 6.28,
        watchTimer: 0,
        flashesLeft: 3,
        flashCooldown: 0,
        flashVisualTimer: 0,
        hasRetreated: false,
        baseYaw: baseYaw
      });
    }

    // 0. Modo Circuito: fotógrafos acreditados PRESS/MEDIA detrás de la barrera (NUNCA cruzan el asfalto!)
    if (opts.isCircuit && pts && pts.length > 20) {
      var isMobP = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
      var nWrapP = pts.length - 1;
      var bOffC = opts.circuitBarrierOff || null;
      var pzC = opts.pitZone || null;
      var pSideC = (opts.pitSide !== undefined ? opts.pitSide : 1);
      function sampleU(uVal) {
        var wu = ((uVal % 1) + 1) % 1;
        return pts[Math.min(nWrapP - 1, Math.max(0, Math.floor(wu * nWrapP)))];
      }
      function getBarOff(uVal, sd) {
        if (!bOffC || !bOffC.nWrap) return 4.2;
        var wu = ((uVal % 1) + 1) % 1;
        var iw = Math.min(bOffC.nWrap - 1, Math.max(0, Math.floor(wu * bOffC.nWrap)));
        return sd < 0 ? bOffC.left[iw] : bOffC.right[iw];
      }
      function inPitExcl(wx, wz, sd) {
        if (!pzC || sd !== pSideC) return false;
        var dA = (wx - pzC.x) * pzC.tanX + (wz - pzC.z) * pzC.tanZ;
        return Math.abs(dA) < 168.0;
      }
      var isSpaP = !!(opts.stageId === "cr_spa" || (opts.stageName && opts.stageName.indexOf("SPA") >= 0));
      var spots = isSpaP ? [
        // Recta principal (lado izquierdo detrás del alambrado FIA)
        [-0.010, -1], [-0.005, -1], [0.000, -1], [0.004, -1], [0.010, -1], [0.016, -1],
        // La Source
        [0.052, -1], [0.056, 1], [0.059, -1], [0.062, 1], [0.066, -1],
        // Bajada Endurance / Eau Rouge / Raidillon
        [0.084, -1], [0.105, -1], [0.126, -1], [0.132, 1], [0.140, -1], [0.150, 1], [0.162, -1], [0.172, 1],
        // Kemmel / Les Combes / Malmedy
        [0.235, -1], [0.308, -1], [0.315, 1], [0.322, -1], [0.330, 1],
        // Bruxelles / No-Name
        [0.418, -1], [0.426, 1], [0.434, -1], [0.475, 1],
        // Pouhon
        [0.532, -1], [0.540, 1], [0.548, -1], [0.556, 1],
        // Fagnes / Stavelot
        [0.600, -1], [0.610, 1], [0.664, -1], [0.674, 1],
        // Blanchimont
        [0.818, -1], [0.826, 1], [0.834, -1],
        // Bus Stop Chicane
        [0.922, -1], [0.928, 1], [0.934, -1], [0.940, 1], [0.948, -1]
      ] : (function () {
        var arr = [];
        for (var k = 0; k < 24; k++) arr.push([k / 24, (k % 2 === 0) ? -1 : 1]);
        return arr;
      })();
      var stepS = isMobP ? 2 : 1;
      for (var si = 0; si < spots.length; si += stepS) {
        var spU = spots[si][0], spS = spots[si][1];
        var sNd = sampleU(spU);
        if (!sNd) continue;
        var latP = (sNd.halfWidth || roadHW) + getBarOff(spU, spS) + 1.45;
        var txP = sNd.pos.x + sNd.right.x * spS * latP;
        var tzP = sNd.pos.z + sNd.right.z * spS * latP;
        if (inPitExcl(txP, tzP, spS)) continue;
        spawnPhotographer(sNd, spS, true, 0, latP);
      }
    } else {
    // 1. Prensa oficial numerosa sacando fotos con flash en LARGADA (startIdx) y META VOLANTE (finishIdx)!
    var stPhotIdx = (opts.startIdx !== undefined) ? opts.startIdx : 3;
    var fnPhotIdx = (opts.finishIdx !== undefined) ? opts.finishIdx : Math.max(6, pts.length - 18);

    // 6 Fotógrafos de prensa alrededor de la Largada (3 por lado)
    var startPhotOffs = [-2, 2, 6];
    for (var sp0 = 0; sp0 < startPhotOffs.length; sp0++) {
      var siP = Math.max(2, Math.min(pts.length - 4, stPhotIdx + startPhotOffs[sp0]));
      spawnPhotographer(pts[siP],  1, true);
      spawnPhotographer(pts[siP], -1, true);
    }

    // 8 Fotógrafos de prensa alrededor del arco de Meta Volante y zona STOP (4 por lado!)
    var finPhotOffs = [-6, -2, 2, 6];
    for (var fp0 = 0; fp0 < finPhotOffs.length; fp0++) {
      var fiP = Math.max(4, Math.min(pts.length - 4, fnPhotIdx + finPhotOffs[fp0]));
      spawnPhotographer(pts[fiP],  1, true);
      spawnPhotographer(pts[fiP], -1, true);
    }

    // 6 Fotógrafos extra a lo largo del corredor final (~350m antes de la Meta) sacando fotos con flash!
    var avgSegP = Math.max(1.2, totalLength / Math.max(1, pts.length - 1));
    var appDistM = [340, 275, 215, 160, 110, 65];
    for (var ap = 0; ap < appDistM.length; ap++) {
      var aIdx = Math.max(stPhotIdx + 10, Math.min(fnPhotIdx - 10, fnPhotIdx - Math.round(appDistM[ap] / avgSegP)));
      var aNd = pts[aIdx];
      if (!aNd || isInTunnelFn(aNd.u, 0.018) || isInBridgeFn(aNd.u, 0.016)) continue;
      var aSide = (ap % 2 === 0) ? 1 : -1;
      if (getValleyFn(aNd.u) === aSide) aSide = -aSide;
      spawnPhotographer(aNd, aSide, true);
    }

    // 2. Primer fotógrafo de acción temprano (~160m tras largar) para ver acción de inmediato!
    var earlyIdx = Math.min(pts.length - 20, Math.max(18, Math.round(165 / Math.max(1, totalLength / pts.length))));
    if (!isInTunnelFn(pts[earlyIdx].u, 0.02) && !isInBridgeFn(pts[earlyIdx].u, 0.02)) {
      var eSide = getValleyFn(pts[earlyIdx].u) === 1 ? -1 : 1;
      spawnPhotographer(pts[earlyIdx], eSide, false, 0.14);
    }

    // 3. Fotógrafos de acción GT4 en todas las curvas clave y rasantes del tramo
    var lastIdx = earlyIdx;
    if (paceNotes && paceNotes.length) {
      for (var i = 0; i < paceNotes.length; i++) {
        var note = paceNotes[i];
        var idx = Math.max(earlyIdx + 16, Math.min(pts.length - 16, Math.floor(note.u * (pts.length - 1))));
        if (idx - lastIdx < 20) continue;
        if (agents.length >= 62) break;

        var nd = pts[idx];
        if (isInTunnelFn(nd.u, 0.018) || isInBridgeFn(nd.u, 0.015)) continue;
        var side = (note.dir === "right") ? -1 : 1;
        if (getValleyFn(nd.u) === side) side = -side;

        spawnPhotographer(nd, side, false, 0.08 + rand() * 0.16);
        if ((note.severity <= 3 || note.type === "jump") && idx + 4 < pts.length - 14 && agents.length < 62) {
          var side2 = (getValleyFn(pts[idx + 4].u) === -side) ? side : -side;
          spawnPhotographer(pts[idx + 4], side2, false, 0.18 + rand() * 0.18);
        }
        lastIdx = idx;
      }
    }
    } // fin else (!opts.isCircuit)

    function applyWeather(wObjOrId) {
      currentStorm = isStormWeather(wObjOrId);
      for (var i = 0; i < agents.length; i++) {
        if (agents[i].actor.umbrellaGroup) {
          agents[i].actor.umbrellaGroup.visible = currentStorm;
        }
      }
    }

    // Pose articulada sinusoidal (carrera, agachado con cámara, saludo o espera activa)
    function applyActorPose(ag, dt, runSpeed) {
      var a = ag.actor;
      var isRunning  = (ag.state === STATE_STEP_IN || ag.state === STATE_RETREAT);
      var isShooting = (ag.state === STATE_SHOOT);
      var isWatching = (ag.state === STATE_WATCH_PASS);

      ag.idlePhase += dt * 3.2;
      ag.runBlend += ((isRunning ? 1.0 : 0.0) - ag.runBlend) * Math.min(1, dt * 14);
      ag.aimBlend += ((isShooting ? 1.0 : 0.0) - ag.aimBlend) * Math.min(1, dt * 12);

      var strideSin = Math.sin(ag.runPhase);
      var strideCos = Math.cos(ag.runPhase);
      var runBounce = Math.abs(strideCos) * 0.095 * ag.runBlend;

      // Salto limpio (hurdle) al cruzar la cinta o el banco de nieve
      var dFromSafe = Math.hypot(ag.curPos.x - ag.safePos.x, ag.curPos.z - ag.safePos.z);
      var span      = Math.hypot(ag.shootPos.x - ag.safePos.x, ag.shootPos.z - ag.safePos.z) + 1e-4;
      var fSpan     = dFromSafe / span;
      var hurdleHop = (isRunning && fSpan > 0.08 && fSpan < 0.40)
        ? Math.sin(((fSpan - 0.08) / 0.32) * Math.PI) * 0.42
        : 0.0;

      var idleBob = (!isRunning && !isShooting) ? (Math.sin(ag.idlePhase) * 0.025) : 0;
      a.pelvis.position.y = 0.84 - ag.crouch * 0.25 + runBounce + hurdleHop + idleBob;

      // Piernas: zancada sinusoidal real + rodillas flexionadas al correr o agacharse
      var hipAmp = (0.72 + Math.min(0.45, (runSpeed || 0) * 0.032)) * ag.runBlend;
      a.legL.hip.rotation.x  =  strideSin * hipAmp - ag.crouch * 0.74;
      a.legR.hip.rotation.x  = -strideSin * hipAmp - ag.crouch * 0.50;
      a.legL.knee.rotation.x = Math.max(0, -strideCos) * 1.22 * ag.runBlend + ag.crouch * 1.28;
      a.legR.knee.rotation.x = Math.max(0,  strideCos) * 1.22 * ag.runBlend + ag.crouch * 0.96;

      // Torso: inclinación de sprint agresivo (GT4) o postura estable de foto
      var lean = (ag.state === STATE_RETREAT ? 0.45 : 0.30) * ag.runBlend;
      a.torsoPivot.rotation.x = lean + ag.crouch * 0.25;
      a.torsoPivot.rotation.y = strideSin * 0.16 * ag.runBlend;

      // Brazos y cámara DSLR
      if (ag.aimBlend > 0.35) {
        a.armL.shoulder.rotation.x = -1.28;
        a.armL.shoulder.rotation.z = -0.32;
        a.armL.elbow.rotation.x    = -1.08;
        a.armR.shoulder.rotation.x = -1.28;
        a.armR.shoulder.rotation.z =  0.32;
        a.armR.elbow.rotation.x    = -1.08;
        a.camGroup.position.set(0, 0.64, 0.26);
        a.camGroup.rotation.set(0, 0, 0);
      } else if (isRunning) {
        a.armL.shoulder.rotation.x = -strideSin * 1.10;
        a.armL.shoulder.rotation.z =  0.10;
        a.armL.elbow.rotation.x    = -0.95;
        a.armR.shoulder.rotation.x =  strideSin * 0.78 - 0.32;
        a.armR.shoulder.rotation.z = -0.10;
        a.armR.elbow.rotation.x    = -1.10;
        a.camGroup.position.set(-0.14, 0.36, 0.21);
        a.camGroup.rotation.set(0.35, -0.30, 0.25);
      } else if (isWatching) {
        a.armL.shoulder.rotation.x = -2.55 + Math.sin(ag.watchTimer * 9.5) * 0.28;
        a.armL.shoulder.rotation.z =  0.22;
        a.armL.elbow.rotation.x    = -0.20;
        a.armR.shoulder.rotation.x = -0.45;
        a.armR.shoulder.rotation.z =  0.0;
        a.armR.elbow.rotation.x    = -0.80;
        a.camGroup.position.set(0, 0.46, 0.22);
        a.camGroup.rotation.set(0.20, 0, 0);
      } else {
        var sway = Math.sin(ag.idlePhase * 0.8) * 0.08;
        a.armL.shoulder.rotation.x = -0.58 + sway;
        a.armL.shoulder.rotation.z = -0.14;
        a.armL.elbow.rotation.x    = -0.85;
        a.armR.shoulder.rotation.x = -0.58 - sway;
        a.armR.shoulder.rotation.z =  0.14;
        a.armR.elbow.rotation.x    = -0.85;
        a.camGroup.position.set(0, 0.48, 0.22);
        a.camGroup.rotation.set(0.12, 0, 0);
      }
    }

    var stormPoll = 0;

    function update(dt, phys) {
      if (!phys || !agents.length) return;

      stormPoll -= dt;
      if (stormPoll <= 0) {
        stormPoll = 0.25;
        var st = isStormWeather();
        if (st !== currentStorm) applyWeather(st ? "rain" : "day");
      }

      if (flashLightTimer > 0) {
        flashLightTimer -= dt;
        if (flashLightTimer <= 0) {
          flashLight.intensity = 0.0;
        } else {
          flashLight.intensity = (opts.isCircuit ? 3.6 : 9.5) * (flashLightTimer / 0.11);
          if (window.CMR.LightPool && window.CMR.LightPool.request) {
            window.CMR.LightPool.request(8, flashLight.x, flashLight.y, flashLight.z, 0xffffff, flashLight.intensity, 26, 2.0);
          }
        }
      }

      var engP = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var phys2 = (engP && engP.isSplitScreen && engP.isSplitScreen() && engP.physics2) ? engP.physics2 : null;
      var p1X = phys.pos.x, p1Z = phys.pos.z;
      var p2X = phys2 ? phys2.pos.x : 0, p2Z = phys2 ? phys2.pos.z : 0;

      for (var i = 0; i < agents.length; i++) {
        var ag = agents[i];
        var actPhys = phys;
        var carX = p1X, carZ = p1Z;
        var dx = p1X - ag.curPos.x;
        var dz = p1Z - ag.curPos.z;
        var dist2 = dx * dx + dz * dz;
        if (phys2) {
          var dx2 = p2X - ag.curPos.x;
          var dz2 = p2Z - ag.curPos.z;
          var dist2_2 = dx2 * dx2 + dz2 * dz2;
          if (dist2_2 < dist2) {
            actPhys = phys2;
            carX = p2X; carZ = p2Z;
            dx = dx2; dz = dz2; dist2 = dist2_2;
          }
        }
        var carSpeed = Math.max(0.5, actPhys.speedMs || 0);

        if (ag.actor.umbrellaGroup && currentStorm) {
          ag.actor.umbrellaGroup.rotation.z = Math.sin(performance.now() * 0.004 + i) * 0.06;
        }

        // Ocultar y dormir agentes lejanos (> 165m) -> ahorra ~850 draw calls en tramos de 6-8 km!
        if (dist2 > 27225) {
          if (ag.actor.root.visible) ag.actor.root.visible = false;
          if (ag.state !== STATE_IDLE || ag.hasRetreated) {
            ag.state = STATE_IDLE;
            ag.hasRetreated = false;
            ag.flashesLeft = 3;
            ag.crouch = 0;
            ag.curPos.copy(ag.safePos);
            ag.actor.root.position.copy(ag.safePos);
            ag.actor.flashSprite.visible = false;
            ag.actor.flashBulbMat.color.setHex(0x333a45);
            applyActorPose(ag, 0.05, 0);
          }
          continue;
        }

        if (!ag.actor.root.visible) ag.actor.root.visible = true;
        var dist = Math.sqrt(dist2);
        var nd = ag.node;
        // > 0 indica que el auto viene aproximándose de frente hacia el fotógrafo
        var alongCar = (nd.pos.x - carX) * nd.tan.x + (nd.pos.z - carZ) * nd.tan.z;
        var dirToAgX = (ag.curPos.x - carX) / (dist + 1e-4);
        var dirToAgZ = (ag.curPos.z - carZ) / (dist + 1e-4);
        var approachSpeed = Math.max(0.5, actPhys.vel.x * dirToAgX + actPhys.vel.z * dirToAgZ);
        var ttc = dist / Math.max(approachSpeed, carSpeed * 0.72, 1.0);

        if (ag.flashVisualTimer > 0) {
          ag.flashVisualTimer -= dt;
          if (ag.flashVisualTimer <= 0) {
            ag.actor.flashSprite.visible = false;
            ag.actor.flashBulbMat.color.setHex(0x333a45);
          } else {
            var kFl = ag.flashVisualTimer / 0.13;
            var sFl = 1.1 + kFl * 2.3;
            ag.actor.flashSprite.scale.set(sFl, sFl, 1);
            ag.actor.flashSprite.material.opacity = kFl;
          }
        }
        if (ag.flashCooldown > 0) ag.flashCooldown -= dt;

        function fireCameraFlash() {
          ag.flashesLeft--;
          ag.flashCooldown = 0.26;
          ag.flashVisualTimer = 0.13;
          ag.actor.flashBulbMat.color.setHex(0xffffff);
          ag.actor.flashSprite.visible = true;
          ag.actor.flashSprite.scale.set(3.4, 3.4, 1);
          ag.actor.flashSprite.material.opacity = 1.0;

          flashLight.x = ag.curPos.x;
          flashLight.y = ag.curPos.y + 1.38;
          flashLight.z = ag.curPos.z;
          flashLight.intensity = opts.isCircuit ? 3.6 : 9.5;
          flashLightTimer = 0.11;
          if (dist < 48 && window.CMR.SoundEngine && window.CMR.SoundEngine.playCameraShutter) {
            var rXp = -Math.cos(actPhys.heading || 0), rZp = Math.sin(actPhys.heading || 0);
            var panP = Math.max(-0.9, Math.min(0.9, ((ag.curPos.x - carX) * rXp + (ag.curPos.z - carZ) * rZp) / (dist + 1e-4)));
            window.CMR.SoundEngine.playCameraShutter(dist, panP);
          }
        }

        // Prensa oficial fija en Start / Finish y circuitos (detrás de barrera)
        if (ag.isStaticPress) {
          var trigD = opts.isCircuit ? 76 : 52;
          ag.actor.root.rotation.y = Math.atan2(dx, dz);
          ag.state = (dist < trigD) ? STATE_SHOOT : STATE_IDLE;
          ag.crouch += ((dist < (trigD - 10) ? 0.36 : 0.0) - ag.crouch) * Math.min(1, dt * 8);
          if (dist < trigD && ag.flashesLeft > 0 && ag.flashCooldown <= 0) fireCameraFlash();
          if (dist > (trigD + 22)) ag.flashesLeft = opts.isCircuit ? 4 : 3;
          applyActorPose(ag, dt, 0);
          continue;
        }

        var curRunSpeed = 0;

        // ========================================================
        // FSM CALIBRADA PARA 120–140 KM/H (33–39 m/s):
        //   90–118m: corre al centro -> ~75–42m: agacha + flash -> 35–45m (TTC<=1.25s): huye!
        // ========================================================
        if (ag.state === STATE_IDLE) {
          ag.crouch += (0 - ag.crouch) * Math.min(1, dt * 8);
          ag.actor.root.rotation.y = Math.atan2(dx, dz);

          if (!ag.hasRetreated && alongCar > 30 && dist > 62 && dist < 118 && ttc > 1.35) {
            ag.state = STATE_STEP_IN;
            ag.flashesLeft = 3;
          }
          if (ag.hasRetreated && alongCar < -35) {
            ag.hasRetreated = false;
          }
        } else if (ag.state === STATE_STEP_IN) {
          // Si ya está dentro de los 42m o TTC <= 1.25s, abortar entrada y volver rápido!
          if (dist <= 42 || ttc <= 1.25 || alongCar < 10) {
            ag.state = STATE_RETREAT;
          } else {
            var toShootX = ag.shootPos.x - ag.curPos.x;
            var toShootZ = ag.shootPos.z - ag.curPos.z;
            var rem = Math.hypot(toShootX, toShootZ);
            if (rem < 0.25) {
              ag.curPos.x = ag.shootPos.x;
              ag.curPos.z = ag.shootPos.z;
              ag.state = STATE_SHOOT;
            } else {
              // Sprint rápido hacia el centro del carril (~0.85s para llegar!)
              curRunSpeed = 9.6;
              var mv = Math.min(rem, curRunSpeed * dt);
              ag.curPos.x += (toShootX / rem) * mv;
              ag.curPos.z += (toShootZ / rem) * mv;
              ag.runPhase += dt * 18.0;
              ag.actor.root.rotation.y = Math.atan2(toShootX, toShootZ);
            }
          }
        } else if (ag.state === STATE_SHOOT) {
          ag.crouch += (1.0 - ag.crouch) * Math.min(1, dt * 14);
          ag.actor.root.rotation.y = Math.atan2(dx, dz);

          if (ag.flashesLeft > 0 && ag.flashCooldown <= 0 && dist < 105) {
            fireCameraFlash();
          }

          // Retirada dinámica a ~38–44m o ~1.25s antes del impacto!
          if (dist <= 42 || ttc <= 1.25 || alongCar < 10) {
            ag.state = STATE_RETREAT;
          }
        } else if (ag.state === STATE_RETREAT) {
          ag.hasRetreated = true;
          ag.crouch += (0 - ag.crouch) * Math.min(1, dt * 15);

          var toSafeX = ag.safePos.x - ag.curPos.x;
          var toSafeZ = ag.safePos.z - ag.curPos.z;
          var remSafe = Math.hypot(toSafeX, toSafeZ);

          if (remSafe < 0.24) {
            ag.curPos.copy(ag.safePos);
            ag.state = STATE_WATCH_PASS;
            ag.watchTimer = 2.4;
          } else {
            // Velocidad de huida adaptada dinámicamente al TTC (distancia / velocidad)
            var requiredSpeed = remSafe / Math.max(ttc * 0.66, 0.24);
            curRunSpeed = Math.max(8.2, Math.min(18.0, requiredSpeed));
            var stepR = Math.min(remSafe, curRunSpeed * dt);
            ag.curPos.x += (toSafeX / remSafe) * stepR;
            ag.curPos.z += (toSafeZ / remSafe) * stepR;

            ag.runPhase += dt * (13.0 + curRunSpeed * 1.15);
            ag.actor.root.rotation.y = Math.atan2(toSafeX, toSafeZ);
          }
        } else if (ag.state === STATE_WATCH_PASS) {
          ag.crouch += (0 - ag.crouch) * Math.min(1, dt * 8);
          ag.actor.root.rotation.y = Math.atan2(dx, dz);
          ag.watchTimer -= dt;
          if (ag.watchTimer <= 0) ag.state = STATE_IDLE;
        }

        ag.curPos.y = getElevationAt(ag.curPos.x, ag.curPos.z);
        ag.actor.root.position.copy(ag.curPos);
        applyActorPose(ag, dt, curRunSpeed);
      }
    }

    return {
      update: update,
      setWeather: applyWeather,
      count: agents.length
    };
  }

  window.CMR.RallyPhotographers = {
    populate: populatePhotographers
  };
})();
