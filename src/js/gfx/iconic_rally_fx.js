/* ==========================================================
   CMR 04 PRO v2 — Actividad Ambiental Icónica (60+ FPS):
   1. MONTE CARLO (Col de Turini — La Nuit du Turini):
      - Público agrupado justo sobre/detrás de los muros bajos de
        piedra en todas las horquillas y curvas cerradas.
      - Bengalas rojas intensas iluminando humo, árboles y muros
        mediante 2 PointLights rojas recicladas dinámicamente!
      - Fuegos artificiales explotando periódicamente en el cielo
        nocturno sobre el valle (1 SOLO Points draw call GPU!).
      - Linternas y flashes titilando en las laderas oscuras
        (1 Points draw call).
      - Carpas y fogatas cálidas en los descansos del paso alpino.
   2. ARGENTINA (Córdoba — El Cóndor / Copina / Mina Clavero):
      - Multitud con banderas celestes y blancas ondeando con
        deformación sinusoidal a lo largo de las sierras.
      - Parrillas de asado y fogatas en las laderas soltando humo
        continuo (reutilizando ParticlesHD -> 0 draw calls extra!).
      - Carpas de camping coloridas en los claros serranos.
      - Camionetas pickup estacionadas en las lomas mirando el tramo!
      - Drones / helicópteros locales sobrevolando el valle serrano.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var texCache = {};

  function getGlowTex(r, g, b) {
    var k = "icg_" + r + "_" + g + "_" + b;
    if (texCache[k]) return texCache[k];
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var gr = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    gr.addColorStop(0.0, "rgba(" + r + "," + g + "," + b + ",1.0)");
    gr.addColorStop(0.35, "rgba(" + r + "," + g + "," + b + ",0.55)");
    gr.addColorStop(1.0, "rgba(" + r + "," + g + "," + b + ",0.0)");
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 64);
    texCache[k] = new THREE.CanvasTexture(c);
    if (texCache[k]) { texCache[k].userData = texCache[k].userData || {}; texCache[k].userData.keepShared = true; }
    return texCache[k];
  }

  function getArgentinaFlagTex() {
    if (texCache.arFlag) return texCache.arFlag;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 80;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#6cc4ee"; ctx.fillRect(0, 0, 128, 27);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 27, 128, 26);
    ctx.fillStyle = "#6cc4ee"; ctx.fillRect(0, 53, 128, 27);
    ctx.fillStyle = "#f4b41a";
    ctx.beginPath(); ctx.arc(64, 40, 8.5, 0, Math.PI * 2); ctx.fill();
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache.arFlag = tex;
    return tex;
  }

  // Camioneta pickup low-poly (Hilux/Ranger) para espectadores en lomas de Córdoba!
  function createRidgePickup(bodyHex) {
    var g = new THREE.Group();
    var bodyMat  = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.42, metalness: 0.30 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x152230, roughness: 0.16, metalness: 0.72 });
    var darkMat  = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.88 });
    var chromeMat= new THREE.MeshStandardMaterial({ color: 0xd0d8e4, roughness: 0.25, metalness: 0.8 });

    var chassis = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.66, 4.75), bodyMat);
    chassis.position.y = 0.72;
    var cab = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.66, 1.85), glassMat);
    cab.position.set(0, 1.34, 0.28);
    var roof = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.08, 1.80), bodyMat);
    roof.position.set(0, 1.68, 0.28);
    var bed = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.14, 1.75), darkMat);
    bed.position.set(0, 1.02, -1.42);
    // Barra antivuelco cromada clásica en la caja
    var barL = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 6), chromeMat); barL.position.set( 0.76, 1.32, -0.75);
    var barR = barL.clone(); barR.position.x = -0.76;
    var barT = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.56, 6), chromeMat); barT.rotation.z = Math.PI / 2; barT.position.set(0, 1.62, -0.75);

    var wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 10); wGeo.rotateZ(Math.PI / 2);
    var wPos = [[0.92, 0.38, 1.48], [-0.92, 0.38, 1.48], [0.92, 0.38, -1.42], [-0.92, 0.38, -1.42]];
    for (var i = 0; i < wPos.length; i++) {
      var wm = new THREE.Mesh(wGeo, darkMat); wm.position.set(wPos[i][0], wPos[i][1], wPos[i][2]); g.add(wm);
    }
    g.add(chassis, cab, roof, bed, barL, barR, barT);
    return g;
  }

  // Carpa de camping realista (reutiliza catálogo completo de iglús, túneles Spinit y gazebos!)
  function createCampingTent(colHex) {
    if (window.CMR.StagePropsHD && window.CMR.StagePropsHD.createRandomCampTent) {
      return window.CMR.StagePropsHD.createRandomCampTent(Math.random).mesh;
    }
    var g = new THREE.Group();
    var tentMat = new THREE.MeshStandardMaterial({ color: colHex, roughness: 0.80, flatShading: true });
    var doorMat = new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.90 });
    var dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.52), tentMat);
    dome.position.y = 0.14;
    var door = new THREE.Mesh(new THREE.CircleGeometry(0.62, 8, 0, Math.PI), doorMat);
    door.position.set(0, 0.22, 1.38);
    g.add(dome, door);
    return g;
  }

  // Fogata / Parrilla de asado con piedras + brasas emisivas
  function createCampfireOrAsado(isAsado) {
    var g = new THREE.Group();
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c6066, roughness: 0.92, flatShading: true });
    var coalMat  = new THREE.MeshBasicMaterial({ color: 0xff5a14 });

    if (isAsado) {
      // Parrilla serrana de piedras + rejilla + brasas naranjas
      var wall = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.58, 0.75), stoneMat);
      wall.position.y = 0.29;
      var coal = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.12, 0.55), coalMat);
      coal.position.y = 0.60;
      g.add(wall, coal);
    } else {
      // Círculo de piedras con leños cruzados y llama
      var ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.14, 5, 8), stoneMat);
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.12;
      var fire = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 6), coalMat);
      fire.position.y = 0.36;
      g.add(ring, fire);
    }
    var ember = new THREE.Sprite(new THREE.SpriteMaterial({
      map: getGlowTex(255, 118, 28), color: 0xff8020, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    ember.position.y = isAsado ? 0.82 : 0.68;
    ember.scale.set(2.2, 2.2, 1);
    g.add(ember);
    return { root: g, ember: ember };
  }

  // Dron / helicóptero liviano de valle (para sobrevolar Córdoba / El Cóndor!)
  function createValleyDrone() {
    var g = new THREE.Group();
    var darkMat = new THREE.MeshStandardMaterial({ color: 0x202632, roughness: 0.45, metalness: 0.65 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.36, 1.4), darkMat);
    var arm1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.12), darkMat); arm1.rotation.y =  Math.PI / 4;
    var arm2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.08, 0.12), darkMat); arm2.rotation.y = -Math.PI / 4;
    var rotors = [];
    var rGeo = new THREE.BoxGeometry(0.85, 0.03, 0.08);
    var rMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    var rPos = [[1.0, 0.14, 1.0], [-1.0, 0.14, 1.0], [1.0, 0.14, -1.0], [-1.0, 0.14, -1.0]];
    for (var i = 0; i < 4; i++) {
      var r = new THREE.Mesh(rGeo, rMat); r.position.set(rPos[i][0], rPos[i][1], rPos[i][2]);
      g.add(r); rotors.push(r);
    }
    var beacon = new THREE.Sprite(new THREE.SpriteMaterial({
      map: getGlowTex(255, 50, 40), color: 0xff3b3b, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    }));
    beacon.position.y = -0.25; beacon.scale.set(2.4, 2.4, 1);
    g.add(body, arm1, arm2, beacon);
    return { root: g, rotors: rotors, beacon: beacon };
  }

  function createWavingArFlag(height) {
    var root = new THREE.Group();
    var h = height || 3.4;
    var pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, h, 5),
      new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.55, roughness: 0.45 })
    );
    pole.position.y = h * 0.5;
    var flagW = 1.55, flagH = 0.96;
    var geo = new THREE.PlaneGeometry(flagW, flagH, 6, 3);
    geo.translate(flagW * 0.5, 0, 0);
    var basePos = new Float32Array(geo.attributes.position.array);
    var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: getArgentinaFlagTex(), roughness: 0.72, side: THREE.DoubleSide
    }));
    mesh.position.set(0, h - flagH * 0.5 - 0.08, 0);
    root.add(pole, mesh);
    return { root: root, geo: geo, basePos: basePos, flagW: flagW };
  }

  // ==========================================================
  // POBLADO MODULAR SEGÚN PAÍS (MONTE CARLO & ARGENTINA)
  // ==========================================================
  function populateIconicRallyFX(group, pts, totalLength, paceNotes, country, roadHW, getElevationAt, isClearOfRoad, rand, opts) {
    if (!country) return null;

    opts = opts || {};
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var finishIdx    = (opts.finishIdx !== undefined) ? opts.finishIdx : Math.max(10, pts.length - 12);
    var startIdx     = (opts.startIdx !== undefined) ? opts.startIdx : 2;
    var isMonaco = (country.id === "monaco");
    var isArg    = (country.id === "argentina");
    var isIconic = (isMonaco || isArg);

    var redFlares = [];
    var campfires = [];
    var arFlags = [];
    var valleyDrones = [];
    var parkedPickups = [];

    var flareLights = [];
    var fwGroup = null, fwPoints = null, fwTrailLines = null;
    var fwPos = null, fwCol = null, fwSizes = null, fwAlphas = null, fwMeta = [];
    var fwTrailPos = null, fwTrailCol = null;
    var fwRockets = [];
    var fwFlashes = [];
    var fwTimer = 1.1;
    var MAX_FW = 420;
    var flashPoints = null;

    var dummy = new THREE.Object3D();
    var crowdPal = isArg
      ? [0x60b8eb, 0xf4f7fa, 0x60b8eb, 0xf4f7fa, 0xe62e2d, 0xfacc15, 0x2563eb, 0x16a34a, 0xf97316]
      : [0xe62e2d, 0x2563eb, 0xfacc15, 0xf97316, 0xe2e8f0, 0x16a34a, 0x1e293b, 0x38bdf8, 0xd946ef];
    var skinPal  = [0xf2c8a2, 0xe5b388, 0xd0956a, 0xf6d6b8];

    // v6.2.39: bengalas batcheadas (1 InstancedMesh de palos + 2 Points ShaderMaterial) y hasta 2 luces dinámicas vía LightPool
    var flareStickInst = null;
    var flareGlowPoints = null, flareGlowMat = null, flareGlowPosAttr = null;
    var flareAuraPoints = null, flareAuraMat = null, flareAuraPosAttr = null;
    var _flareDummy = new THREE.Object3D();
    var flareGlowTex = getGlowTex(255, 42, 22);
    var flareAuraTex = getGlowTex(255, 22, 16);

    var reserveClear = opts.reserveClearZone || function () {};
    var isInClearFn  = opts.isInClearZone || function () { return false; };
    var isDryFn      = opts.isDryGround || function () { return true; };
    var chkRoadClr   = opts.checkRoadClearance || function () { return true; };
    var inWallZone   = opts.isInWallZone || function () { return false; };

    // Espectadores multi-pieza en laderas/anfiteatros (piernas, torso, cabeza, gorro y brazos en V!)
    var dayCrowdPts   = [];
    var nightCrowdPts = [];
    var hillsideLightsPos = [];

    var flareStickGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.30, 5);
    var flareStickMat = new THREE.MeshLambertMaterial({ color: 0x2a1414 });

    function safeFootY(x, z) {
      var y0 = getElevationAt(x, z);
      var y1 = getElevationAt(x + 0.18, z), y2 = getElevationAt(x - 0.18, z);
      var y3 = getElevationAt(x, z + 0.18), y4 = getElevationAt(x, z - 0.18);
      return Math.max(y0, y1, y2, y3, y4);
    }

    function addFlareAt(fx, fy, fz, baseSc, nightOnly, celesteDay, lookYaw) {
      if (inWallZone(fx, fz, 2.2) || isInClearFn(fx, fz, 1.4, false) || !chkRoadClr(fx, fz, 1.5)) return false;
      if (!isClearOfRoad(fx, fz, roadHW + 2.0) || !isDryFn(fx, fz, 0.35)) return false;
      var footY = safeFootY(fx, fz);
      if (Math.abs(getElevationAt(fx + 1.0, fz) - footY) > 1.1 || Math.abs(getElevationAt(fx, fz + 1.0) - footY) > 1.1) return false;

      reserveClear(fx, fz, 1.5, 4.0);
      var flareRec = {
        pos: new THREE.Vector3(fx, footY + 1.88, fz),
        lastX: fx,
        lastY: footY + 1.88,
        lastZ: fz,
        stickY: footY + 1.72,
        baseScale: baseSc,
        nightOnly: !!nightOnly,
        celesteDay: !!celesteDay,
        timer: rand() * 0.08,
        idx: redFlares.length
      };
      redFlares.push(flareRec);

      // Colocar al espectador que sostiene la bengala exactamente en el mismo punto (y capa día/noche)
      var holderList = nightOnly ? nightCrowdPts : dayCrowdPts;
      var yawH = (typeof lookYaw === "number" && isFinite(lookYaw)) ? lookYaw : (rand() * 6.283);
      holderList.push({
        x: fx, y: footY, z: fz, yaw: yawH, sc: 0.96 + rand() * 0.14,
        shirt: crowdPal[Math.floor(rand() * crowdPal.length)],
        skin:  skinPal[Math.floor(rand() * skinPal.length)],
        cheer: true,
        actStyle: 0,
        flareHold: true,
        noFlee: true,
        flareObj: flareRec
      });
      return true;
    }

    function pushHillFan(list, x, y, z, yaw, sc) {
      if (inWallZone(x, z, 2.6) || isInClearFn(x, z, 1.6, false) || !chkRoadClr(x, z, 1.5)) return;
      reserveClear(x, z, 2.4, 5.0);
      list.push({
        x: x, y: y, z: z, yaw: yaw, sc: sc,
        shirt: crowdPal[Math.floor(rand() * crowdPal.length)],
        skin:  skinPal[Math.floor(rand() * skinPal.length)],
        cheer: rand() < 0.65
      });
    }

    function buildHillsideCrowdGroup(list, targetGrp, initNight) {
      if (!list.length || !window.CMR.CrowdRig) return null;
      return window.CMR.CrowdRig.createInstancedCrowd(list, targetGrp, { includeUmbrellas: false, initNight: !!initNight });
    }

    // A) COL DE TURINI (MONTE CARLO) & EL CÓNDOR - COPINA (ARGENTINA)
    if (isIconic) {
      for (var i = 0; i < (paceNotes ? paceNotes.length : 0); i++) {
        var pn = paceNotes[i];
        if (pn.severity > 4) continue;
        var idx = Math.max(10, Math.min(pts.length - 12, Math.floor(pn.u * (pts.length - 1))));
        var nd = pts[idx];
        if (isInTunnelFn(nd.u, 0.022) || isInBridgeFn(nd.u, 0.020)) continue;

        var locHW = nd.halfWidth || roadHW;
        var outSide = (pn.dir === "right") ? -1 : 1;
        var valSide = getValleyFn(nd.u);
        var safeSide = (valSide === outSide) ? -outSide : outSide;
        var isHairpin = (pn.severity <= 1);
        var isTight   = (pn.severity <= 2);

        // 1. BENGALAS ROJAS/NARANJAS (6–8 en horquillas a ambos costados y en altura!)
        var fCount = isHairpin ? 7 : (isTight ? 4 : 2);
        for (var k = 0; k < fCount; k++) {
          var subShift = Math.round((k - (fCount - 1) * 0.5) * (isHairpin ? 2.8 : 2.2));
          var subNd = pts[Math.max(4, Math.min(pts.length - 5, idx + subShift))];
          var fSide = (k % 2 === 0) ? outSide : safeSide;
          var fLat  = (fSide === safeSide && k >= 3) ? (locHW + 4.8 + rand() * 6.5) : (locHW + 2.85 + rand() * 1.15);
          var fx = subNd.pos.x + subNd.right.x * fSide * fLat;
          var fz = subNd.pos.z + subNd.right.z * fSide * fLat;
          if (!hasTileFn(fx, fz)) continue;
          var fy = getElevationAt(fx, fz);
          var isExtraNightFlare = (k >= (isHairpin ? 4 : 2));
          var fYaw = Math.atan2(-subNd.right.x * fSide, -subNd.right.z * fSide);
          addFlareAt(fx, fy, fz, isHairpin ? 3.8 : 3.0, isExtraNightFlare, isArg && (k % 3 === 0), fYaw);
        }

        // 2. ANFITEATROS MASIVOS DE PÚBLICO (Día + Capa Nocturna Extra en Col de Turini y Copina!)
        var fanDay   = isHairpin ? 48 : (isTight ? 26 : 14);
        var fanNight = isHairpin ? 60 : (isTight ? 34 : 18);
        for (var mode = 0; mode < 2; mode++) {
          var tList = (mode === 0) ? dayCrowdPts : nightCrowdPts;
          var totalF = (mode === 0) ? fanDay : fanNight;
          for (var c = 0; c < totalF; c++) {
            var onHill = (c >= Math.floor(totalF * 0.34));
            var cSide  = onHill ? safeSide : ((c % 3 === 0) ? safeSide : outSide);
            var along  = (rand() - 0.5) * (isHairpin ? 38.0 : 26.0);
            var latW   = onHill ? (locHW + 3.8 + Math.pow(rand(), 0.82) * 18.0) : (locHW + 3.2 + rand() * 1.85);
            var cx = nd.pos.x + nd.right.x * cSide * latW + nd.tan.x * along;
            var cz = nd.pos.z + nd.right.z * cSide * latW + nd.tan.z * along;
            if (!hasTileFn(cx, cz) || !isClearOfRoad(cx, cz, locHW + 2.4)) continue;
            var cy = getElevationAt(cx, cz);
            if (Math.abs(getElevationAt(cx + 1.1, cz) - cy) > 1.05 || Math.abs(getElevationAt(cx - 1.1, cz) - cy) > 1.05 || Math.abs(getElevationAt(cx, cz + 1.1) - cy) > 1.05 || Math.abs(getElevationAt(cx, cz - 1.1) - cy) > 1.05) continue;
            var cyTop = Math.max(cy, getElevationAt(cx + 0.18, cz), getElevationAt(cx - 0.18, cz), getElevationAt(cx, cz + 0.18), getElevationAt(cx, cz - 0.18));
            if (cyTop < nd.pos.y - 0.75) continue;
            pushHillFan(tList, cx, cyTop, cz, Math.atan2(-nd.right.x * cSide, -nd.right.z * cSide) + (rand() - 0.5) * 0.5, 0.90 + rand() * 0.24);
          }
        }

        // 3. Carpa + Fogata cálida en Monte Carlo
        if (isMonaco && pn.severity <= 2 && campfires.length < 12) {
          var tLat = locHW + 6.2 + rand() * 3.5;
          var tx = nd.pos.x + nd.right.x * safeSide * tLat;
          var tz = nd.pos.z + nd.right.z * safeSide * tLat;
          if (hasTileFn(tx, tz) && hasTileFn(tx + 2.0, tz) && hasTileFn(tx - 2.0, tz) && hasTileFn(tx, tz + 2.0) && hasTileFn(tx, tz - 2.0) && isClearOfRoad(tx, tz, locHW + 4.4)) {
            var ty = Math.min(getElevationAt(tx, tz), getElevationAt(tx + 1.5, tz), getElevationAt(tx - 1.5, tz), getElevationAt(tx, tz + 1.5), getElevationAt(tx, tz - 1.5)) - 0.25;
            if (inWallZone(tx, tz, 2.2)) continue;
            reserveClear(tx, tz, 4.2, 7.0);
            var tent = createCampingTent(crowdPal[campfires.length % crowdPal.length]);
            tent.position.set(tx, ty, tz);
            tent.rotation.y = rand() * 6.28;
            group.add(tent);

            var cfX = tx + nd.tan.x * 2.6, cfZ = tz + nd.tan.z * 2.6;
            if (hasTileFn(cfX, cfZ)) {
              var cf = createCampfireOrAsado(false);
              cf.root.position.set(cfX, getElevationAt(cfX, cfZ) - 0.15, cfZ);
              group.add(cf.root);
              campfires.push({ pos: cf.root.position.clone(), ember: cf.ember, timer: 0, isAsado: false });
            }
          }
        }

        // 4. Linternas y celulares cubriendo las laderas en noche!
        var lCnt = isHairpin ? 32 : 16;
        for (var h = 0; h < lCnt; h++) {
          var hLat = locHW + 4.0 + rand() * 26.0;
          var hAl = (rand() - 0.5) * 38.0;
          var hx = nd.pos.x + nd.right.x * safeSide * hLat + nd.tan.x * hAl;
          var hz = nd.pos.z + nd.right.z * safeSide * hLat + nd.tan.z * hAl;
          if (!hasTileFn(hx, hz)) continue;
          hillsideLightsPos.push(hx, getElevationAt(hx, hz) + 1.35, hz);
        }
      }
    }

    // A2) CORREDOR FINAL DE 385m HASTA LA META: BENGALAS ROJAS + PÚBLICO EN LADERAS!
    var avgSegM = Math.max(1.2, totalLength / Math.max(1, pts.length - 1));
    var finCorridorIdx = Math.max(40, Math.min(finishIdx - startIdx - 10, Math.round(385 / avgSegM)));
    var flareSpacing = isIconic ? Math.max(4, Math.round(28 / avgSegM)) : Math.max(6, Math.round(48 / avgSegM));
    var flareStepCount = 0;
    for (var fi2 = finishIdx - finCorridorIdx; fi2 <= Math.min(pts.length - 4, finishIdx + 10); fi2 += flareSpacing) {
      var ndFc = pts[fi2];
      if (!ndFc || isInTunnelFn(ndFc.u, 0.015) || isInBridgeFn(ndFc.u, 0.015)) continue;
      var hwFc = ndFc.halfWidth || roadHW;
      flareStepCount++;

      var sidesF = (isIconic && (finishIdx - fi2) < finCorridorIdx * 0.65) ? [-1, 1] : [(flareStepCount % 2 === 0) ? 1 : -1];
      for (var sf0 = 0; sf0 < sidesF.length; sf0++) {
        var sdF = sidesF[sf0];
        var flLat = hwFc + 2.95 + rand() * (isIconic ? 3.5 : 1.5);
        var flX = ndFc.pos.x + ndFc.right.x * sdF * flLat;
        var flZ = ndFc.pos.z + ndFc.right.z * sdF * flLat;
        if (!hasTileFn(flX, flZ)) continue;
        var flYaw = Math.atan2(-ndFc.right.x * sdF, -ndFc.right.z * sdF);
        addFlareAt(flX, getElevationAt(flX, flZ), flZ, isIconic ? 3.6 : 2.8, !isIconic, isArg && (flareStepCount % 2 === 0), flYaw);
      }

      if (isIconic) {
        for (var sdC = -1; sdC <= 1; sdC += 2) {
          var lYaw = Math.atan2(-ndFc.right.x * sdC, -ndFc.right.z * sdC);
          for (var hc = 0; hc < 14; hc++) {
            var isNightExtra = (hc >= 6);
            var hLatC = hwFc + 4.2 + Math.pow(rand(), 0.85) * 14.0;
            var hAlC  = (rand() - 0.5) * 26.0;
            var hcx = ndFc.pos.x + ndFc.right.x * sdC * hLatC + ndFc.tan.x * hAlC;
            var hcz = ndFc.pos.z + ndFc.right.z * sdC * hLatC + ndFc.tan.z * hAlC;
            if (!hasTileFn(hcx, hcz) || !isClearOfRoad(hcx, hcz, hwFc + 2.2)) continue;
            var hcy = getElevationAt(hcx, hcz);
            if (Math.abs(getElevationAt(hcx + 1.1, hcz) - hcy) > 1.05 || Math.abs(getElevationAt(hcx - 1.1, hcz) - hcy) > 1.05 || Math.abs(getElevationAt(hcx, hcz + 1.1) - hcy) > 1.05 || Math.abs(getElevationAt(hcx, hcz - 1.1) - hcy) > 1.05) continue;
            var hcyTop = Math.max(hcy, getElevationAt(hcx + 0.18, hcz), getElevationAt(hcx - 0.18, hcz), getElevationAt(hcx, hcz + 0.18), getElevationAt(hcx, hcz - 0.18));
            if (hcyTop < ndFc.pos.y - 0.75) continue;
            pushHillFan(isNightExtra ? nightCrowdPts : dayCrowdPts, hcx, hcyTop, hcz, lYaw + (rand() - 0.5) * 0.45, 0.90 + rand() * 0.24);
            if (isNightExtra && rand() < 0.45) hillsideLightsPos.push(hcx, hcy + 1.38, hcz);
          }
        }
      } else {
        for (var ln = 0; ln < 8; ln++) {
          var sdN = (ln % 2 === 0) ? 1 : -1;
          var lxN = ndFc.pos.x + ndFc.right.x * sdN * (hwFc + 3.0 + rand() * 8.0) + ndFc.tan.x * (rand() - 0.5) * 24.0;
          var lzN = ndFc.pos.z + ndFc.right.z * sdN * (hwFc + 3.0 + rand() * 8.0) + ndFc.tan.z * (rand() - 0.5) * 24.0;
          if (hasTileFn(lxN, lzN)) hillsideLightsPos.push(lxN, getElevationAt(lxN, lzN) + 1.35, lzN);
        }
      }
    }

    var initNightIconic = ((window.CMR.StageData && window.CMR.StageData.parseWeather)
      ? window.CMR.StageData.parseWeather(opts.defaultWeather).time === "night"
      : (opts.defaultWeather === "night"));
    for (var nci = 0; nci < nightCrowdPts.length; nci++) {
      nightCrowdPts[nci].nightOnly = true;
      dayCrowdPts.push(nightCrowdPts[nci]);
    }
    var dayHillGroup = new THREE.Group();
    dayHillGroup.name = "IconicHillCrowdUnified";
    group.add(dayHillGroup);
    var dayHillLayer = buildHillsideCrowdGroup(dayCrowdPts, dayHillGroup, initNightIconic);

    if (hillsideLightsPos.length > 0) {
      var flGeo = new THREE.BufferGeometry();
      flGeo.setAttribute("position", new THREE.Float32BufferAttribute(hillsideLightsPos, 3));
      flashPoints = new THREE.Points(flGeo, new THREE.PointsMaterial({
        map: getGlowTex(255, 245, 210),
        color: 0xfff5d8, size: 1.95, transparent: true, opacity: 0.90,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      group.add(flashPoints);
    }

    // Sistema de FUEGOS ARTIFICIALES CINEMATOGRÁFICOS 3D (Cohete ascendente + Destello + Estelas + Chispas GPU!)
    fwGroup = new THREE.Group();
    fwGroup.name = "FireworksProHD";
    group.add(fwGroup);

    fwPos = new Float32Array(MAX_FW * 3);
    fwCol = new Float32Array(MAX_FW * 3);
    fwSizes = new Float32Array(MAX_FW);
    fwAlphas = new Float32Array(MAX_FW);
    fwTrailPos = new Float32Array(MAX_FW * 6);
    fwTrailCol = new Float32Array(MAX_FW * 6);

    for (var fi = 0; fi < MAX_FW; fi++) {
      fwPos[fi * 3 + 1] = -9999;
      fwTrailPos[fi * 6 + 1] = -9999;
      fwTrailPos[fi * 6 + 4] = -9999;
      fwMeta.push({
        active: false, vx: 0, vy: 0, vz: 0, px: 0, py: -9999, pz: 0,
        r: 1, g: 1, b: 1, r2: 1, g2: 0.6, b2: 0.2,
        life: 0, maxLife: 1.8, drag: 1.4, grav: 9.0,
        baseSize: 10.0, trailLen: 0.16, strobe: false, strobePhase: 0
      });
    }

    // 1) Estelas luminosas finas detrás de cada chispa (LineSegments aditivo con cola degradada!)
    var fwTrailGeo = new THREE.BufferGeometry();
    fwTrailGeo.setAttribute("position", new THREE.BufferAttribute(fwTrailPos, 3));
    fwTrailGeo.setAttribute("color",    new THREE.BufferAttribute(fwTrailCol, 3));
    fwTrailLines = new THREE.LineSegments(fwTrailGeo, new THREE.LineBasicMaterial({
      vertexColors: true, transparent: true, opacity: 0.90,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    }));
    fwTrailLines.frustumCulled = false;
    fwGroup.add(fwTrailLines);

    // 2) Cabezas incandescentes en ShaderMaterial GPU (centro blanco caliente + halo de color + desvanecimiento suave!)
    var fwGeo = new THREE.BufferGeometry();
    fwGeo.setAttribute("position", new THREE.BufferAttribute(fwPos, 3));
    fwGeo.setAttribute("aColor",   new THREE.BufferAttribute(fwCol, 3));
    fwGeo.setAttribute("aSize",    new THREE.BufferAttribute(fwSizes, 1));
    fwGeo.setAttribute("aAlpha",   new THREE.BufferAttribute(fwAlphas, 1));
    fwPoints = new THREE.Points(fwGeo, new THREE.ShaderMaterial({
      uniforms: {
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2.0) }
      },
      vertexShader: [
        "attribute vec3 aColor;",
        "attribute float aSize;",
        "attribute float aAlpha;",
        "uniform float uPixelRatio;",
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  vColor = aColor;",
        "  vAlpha = aAlpha;",
        "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
        "  float dist = max(18.0, -mv.z);",
        "  gl_PointSize = clamp((aSize * 210.0 / dist) * uPixelRatio, 1.6, 26.0);",
        "  gl_Position = projectionMatrix * mv;",
        "}"
      ].join("\n"),
      fragmentShader: [
        "varying vec3 vColor;",
        "varying float vAlpha;",
        "void main() {",
        "  if (vAlpha <= 0.01) discard;",
        "  vec2 uv = gl_PointCoord - vec2(0.5);",
        "  float d = length(uv) * 2.0;",
        "  if (d > 1.0) discard;",
        "  float core = exp(-d * d * 15.0);",
        "  float bloom = exp(-d * d * 3.4) * 0.58;",
        "  float ax = abs(uv.x) * 2.0, ay = abs(uv.y) * 2.0;",
        "  float glint = (exp(-ay * ay * 64.0) * exp(-ax * 3.0) + exp(-ax * ax * 64.0) * exp(-ay * 3.0)) * 0.35;",
        "  float inten = core + bloom + glint;",
        "  vec3 col = mix(vColor, vec3(1.0, 0.99, 0.94), core * 0.78);",
        "  gl_FragColor = vec4(col, clamp(inten * vAlpha, 0.0, 1.0));",
        "}"
      ].join("\n"),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    }));
    fwPoints.frustumCulled = false;
    fwGroup.add(fwPoints);

    // 3) Pool de 3 destellos de explosión central en el cielo (Sprites aditivos)
    for (var bfs = 0; bfs < 3; bfs++) {
      var flMat = new THREE.SpriteMaterial({
        map: getGlowTex(255, 255, 255), color: 0xffffff,
        transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      var flSpr = new THREE.Sprite(flMat);
      flSpr.visible = false;
      flSpr.frustumCulled = false;
      fwGroup.add(flSpr);
      fwFlashes.push({ sprite: flSpr, mat: flMat, life: 0, maxLife: 0.24, maxScale: 42 });
    }

    // ========================================================
    // B) ARGENTINA (CÓRDOBA / EL CÓNDOR):
    //    BANDERAS CELESTES Y BLANCAS, HUMO DE ASADOS, CARPAS DE
    //    CAMPING, CAMIONETAS EN LOMAS & DRONES EN EL VALLE!
    // ========================================================
    if (isArg) {
      var tentCols = [0x38bdf8, 0xf97316, 0x22c55e, 0xfacc15, 0xe62e2d, 0xf4f7fa];
      var pickupCols = [0xf2f5fa, 0xb8c2ce, 0xd92626, 0x1e40af, 0x374151];

      var stepArg = Math.max(26, Math.round(pts.length / 26));
      for (var ai = 18; ai < pts.length - 18; ai += stepArg) {
        var ndA = pts[ai];
        if (isInTunnelFn(ndA.u, 0.02) || isInBridgeFn(ndA.u, 0.02)) continue;

        var sideA = (Math.floor(ai / stepArg) % 2 === 0) ? 1 : -1;
        if (getValleyFn(ndA.u) === sideA) sideA = -sideA;
        if (getValleyFn(ndA.u) === sideA) continue;

        // 1. Banderas celestes y blancas ondeando al costado de la pista!
        if (arFlags.length < 44) {
          var flx = ndA.pos.x + ndA.right.x * sideA * (roadHW + 3.4 + rand() * 1.8);
          var flz = ndA.pos.z + ndA.right.z * sideA * (roadHW + 3.4 + rand() * 1.8);
          if (isClearOfRoad(flx, flz, roadHW + 2.6)) {
            var arF = createWavingArFlag(3.2 + rand() * 1.1);
            arF.root.position.set(flx, getElevationAt(flx, flz), flz);
            arF.root.rotation.y = Math.atan2(ndA.tan.x, ndA.tan.z) + (rand() - 0.5) * 0.7;
            group.add(arF.root);
            var cwAr = window.CMR.CollisionWorld;
            var brkAr = (cwAr && cwAr.addBreakable)
              ? cwAr.addBreakable({ x: flx, y: arF.root.position.y, z: flz, radius: 0.34, type: "stake", parts: [{ object: arF.root }] })
              : null;
            arFlags.push({ root: arF.root, pos: arF.root.position.clone(), geo: arF.geo, basePos: arF.basePos, flagW: arF.flagW, phase: rand() * 6.28, brk: brkAr });
          }
        }

        // 2. Campamento de rally en la loma: Carpas + Parrilla de Asado humeante + Camioneta estacionada!
        if (campfires.length < 16 && rand() < 0.78) {
          var campLat = roadHW + 9.0 + rand() * 12.0;
          var cx = ndA.pos.x + ndA.right.x * sideA * campLat;
          var cz = ndA.pos.z + ndA.right.z * sideA * campLat;
          if (hasTileFn(cx, cz) && hasTileFn(cx + 2.0, cz) && hasTileFn(cx - 2.0, cz) && hasTileFn(cx, cz + 2.0) && hasTileFn(cx, cz - 2.0) && isClearOfRoad(cx, cz, roadHW + 7.2)) {
            var cy = Math.min(getElevationAt(cx, cz), getElevationAt(cx + 1.5, cz), getElevationAt(cx - 1.5, cz), getElevationAt(cx, cz + 1.5), getElevationAt(cx, cz - 1.5)) - 0.25;

            // 1-2 carpas de camping
            var t1 = createCampingTent(tentCols[campfires.length % tentCols.length]);
            t1.position.set(cx, cy, cz); t1.rotation.y = rand() * 6.28;
            group.add(t1);
            if (window.CMR.CollisionWorld) window.CMR.CollisionWorld.addCircle(cx, cz, 1.55, "tent");
            if (rand() < 0.65) {
              var t2x = cx + ndA.tan.x * 3.8, t2z = cz + ndA.tan.z * 3.8;
              var t2 = createCampingTent(tentCols[(campfires.length + 2) % tentCols.length]);
              t2.position.set(t2x, getElevationAt(t2x, t2z), t2z); t2.rotation.y = rand() * 6.28;
              group.add(t2);
              if (window.CMR.CollisionWorld) window.CMR.CollisionWorld.addCircle(t2x, t2z, 1.55, "tent");
            }

            // Parrilla de asado serrano con humo blanco continuo!
            var asX = cx - ndA.tan.x * 2.8, asZ = cz - ndA.tan.z * 2.8;
            var asado = createCampfireOrAsado(true);
            asado.root.position.set(asX, getElevationAt(asX, asZ), asZ);
            group.add(asado.root);
            if (window.CMR.CollisionWorld) window.CMR.CollisionWorld.addCircle(asX, asZ, 0.72, "small_rock");
            campfires.push({ pos: asado.root.position.clone(), ember: asado.ember, timer: rand() * 0.2, isAsado: true });

            // Camioneta pickup estacionada en la loma mirando hacia el tramo!
            if (parkedPickups.length < 14) {
              var pkLat = campLat + 5.2;
              var pkx = ndA.pos.x + ndA.right.x * sideA * pkLat + ndA.tan.x * 2.2;
              var pkz = ndA.pos.z + ndA.right.z * sideA * pkLat + ndA.tan.z * 2.2;
              if (hasTileFn(pkx, pkz) && hasTileFn(pkx + 2.0, pkz) && hasTileFn(pkx - 2.0, pkz) && hasTileFn(pkx, pkz + 2.0) && hasTileFn(pkx, pkz - 2.0) && isClearOfRoad(pkx, pkz, roadHW + 9.0)) {
                var pk = createRidgePickup(pickupCols[parkedPickups.length % pickupCols.length]);
                var pkY = Math.min(getElevationAt(pkx, pkz), getElevationAt(pkx + 1.8, pkz), getElevationAt(pkx - 1.8, pkz), getElevationAt(pkx, pkz + 1.8), getElevationAt(pkx, pkz - 1.8)) - 0.25;
                pk.position.set(pkx, pkY, pkz);
                pk.rotation.y = Math.atan2(-ndA.right.x * sideA, -ndA.right.z * sideA) + (rand() - 0.5) * 0.5;
                group.add(pk);
                parkedPickups.push(pk);
                if (window.CMR.CollisionWorld) window.CMR.CollisionWorld.addCircle(pkx, pkz, 1.85, "vehicle");
              }
            }
          }
        }
      }

      // 3. Drones / helicópteros de cámara sobrevolando el valle serrano de Córdoba!
      for (var d = 0; d < 3; d++) {
        var dnIdx = Math.floor(pts.length * (0.20 + d * 0.28));
        var dnd = pts[dnIdx];
        var dr = createValleyDrone();
        var vSideD = getValleyFn(dnd.u) || (d % 2 === 0 ? 1 : -1);
        var center = new THREE.Vector3(
          dnd.pos.x + dnd.right.x * vSideD * 34.0,
          dnd.pos.y + 24.0 + d * 6.0,
          dnd.pos.z + dnd.right.z * vSideD * 34.0
        );
        dr.root.position.copy(center);
        group.add(dr.root);
        valleyDrones.push({ actor: dr, center: center, radius: 22 + d * 8, phase: d * 2.1, speed: 0.45 + d * 0.12 });
      }
    }

    // ==========================================================
    // LOOP EN VIVO (BENGALAS, FUEGOS ARTIFICIALES, ASADOS, BANDERAS Y DRONES)
    // ==========================================================
    var animT = 0;

    function allocFwSpark(x, y, z, vx, vy, vz, c1, c2, maxLife, drag, grav, size, trailLen, strobe) {
      for (var i = 0; i < MAX_FW; i++) {
        var m = fwMeta[i];
        if (m.active) continue;
        m.active = true;
        m.vx = vx; m.vy = vy; m.vz = vz;
        m.px = x; m.py = y; m.pz = z;
        m.r = c1[0]; m.g = c1[1]; m.b = c1[2];
        m.r2 = c2[0]; m.g2 = c2[1]; m.b2 = c2[2];
        m.life = 0.001;
        m.maxLife = maxLife;
        m.drag = drag;
        m.grav = grav;
        m.baseSize = size;
        m.trailLen = trailLen;
        m.strobe = !!strobe;
        m.strobePhase = Math.random() * 6.283;
        fwPos[i * 3] = x; fwPos[i * 3 + 1] = y; fwPos[i * 3 + 2] = z;
        fwCol[i * 3] = c1[0]; fwCol[i * 3 + 1] = c1[1]; fwCol[i * 3 + 2] = c1[2];
        fwSizes[i] = size;
        fwAlphas[i] = 1.0;
        return i;
      }
      return -1;
    }

    function triggerBurstFlash(x, y, z, col, scale) {
      for (var i = 0; i < fwFlashes.length; i++) {
        var fl = fwFlashes[i];
        if (fl.life <= 0) {
          fl.life = 0.24;
          fl.maxLife = 0.24;
          fl.maxScale = scale || 46;
          fl.sprite.position.set(x, y, z);
          fl.mat.color.setRGB(0.55 + col[0] * 0.45, 0.55 + col[1] * 0.45, 0.55 + col[2] * 0.45);
          fl.mat.opacity = 0.95;
          fl.sprite.scale.set(fl.maxScale * 0.35, fl.maxScale * 0.35, 1);
          fl.sprite.visible = true;
          return;
        }
      }
    }

    function detonateFirework(bx, by, bz, style, colA, colB, phys) {
      triggerBurstFlash(bx, by, bz, colA, style === "willow" ? 38 : 52);
      if (window.CMR.SoundEngine && window.CMR.SoundEngine.playFireworkExplosion) {
        var panF = 0.0, volF = 0.78;
        if (phys) {
          var rX = -Math.cos(phys.heading || 0), rZ = Math.sin(phys.heading || 0);
          var dxF = bx - phys.pos.x, dzF = bz - phys.pos.z;
          var distF = Math.hypot(dxF, dzF) + 1e-4;
          panF = Math.max(-0.9, Math.min(0.9, (dxF * rX + dzF * rZ) / distF));
          volF = Math.max(0.38, Math.min(1.0, 1.15 - distF / 340.0));
        }
        window.CMR.SoundEngine.playFireworkExplosion(style, panF, volF);
      }

      if (style === "willow") {
        // SAUCE LLORÓN DORADO: largas estelas cálidas cayendo en arco por gravedad!
        var goldA = [1.0, 0.92, 0.62], goldB = [0.95, 0.48, 0.10];
        var cntW = 68;
        for (var w = 0; w < cntW; w++) {
          var th = Math.random() * Math.PI * 2;
          var ph = Math.acos(2 * Math.random() - 1);
          var spd = 24 + Math.random() * 14;
          allocFwSpark(
            bx, by, bz,
            Math.sin(ph) * Math.cos(th) * spd,
            Math.cos(ph) * spd + 7.0,
            Math.sin(ph) * Math.sin(th) * spd,
            goldA, goldB,
            2.35 + Math.random() * 0.85, 1.55, 10.8, 7.2, 0.26, false
          );
        }
      } else if (style === "double_ring") {
        // DOBLE CORONA BICOLOR (Ej. Celeste/Blanco en Argentina o Rojo/Oro en Turini!)
        var outerN = 52, innerN = 28;
        var tiltX = (Math.random() - 0.5) * 0.65;
        var tiltZ = (Math.random() - 0.5) * 0.65;
        var cX = Math.cos(tiltX), sX = Math.sin(tiltX);
        var cZ = Math.cos(tiltZ), sZ = Math.sin(tiltZ);
        for (var r0 = 0; r0 < outerN; r0++) {
          var a = (r0 / outerN) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
          var spO = 30 + Math.random() * 6;
          var ox = Math.cos(a) * spO, oy = (Math.random() - 0.5) * 3.5, oz = Math.sin(a) * spO;
          // Rotar el anillo en 3D para orientarlo inclinado hacia la cámara
          var ry1 = oy * cX - oz * sX, rz1 = oy * sX + oz * cX;
          var rx2 = ox * cZ - ry1 * sZ, ry2 = ox * sZ + ry1 * cZ;
          allocFwSpark(bx, by, bz, rx2, ry2 + 4.0, rz1, colA, colB, 1.75 + Math.random() * 0.55, 1.35, 8.8, 8.8, 0.18, true);
        }
        for (var r1 = 0; r1 < innerN; r1++) {
          var th2 = Math.random() * Math.PI * 2;
          var ph2 = Math.acos(2 * Math.random() - 1);
          var spI = 13 + Math.random() * 6;
          allocFwSpark(
            bx, by, bz,
            Math.sin(ph2) * Math.cos(th2) * spI,
            Math.cos(ph2) * spI + 3.0,
            Math.sin(ph2) * Math.sin(th2) * spI,
            colB, [1.0, 0.96, 0.85], 1.45 + Math.random() * 0.45, 1.45, 8.0, 7.6, 0.14, false
          );
        }
      } else {
        // CRISANTEMO / STROBE: esfera simétrica de Fibonacci + chispas brillantes con estelas!
        var isStrobe = (style === "strobe");
        var cntC = 76;
        var golden = Math.PI * (3.0 - Math.sqrt(5.0));
        for (var c = 0; c < cntC; c++) {
          var yU = 1.0 - (c / (cntC - 1)) * 2.0;
          var rad = Math.sqrt(Math.max(0, 1.0 - yU * yU));
          var thC = golden * c + (Math.random() - 0.5) * 0.22;
          var spC = (isStrobe ? 24 : 28) + Math.random() * 11;
          allocFwSpark(
            bx, by, bz,
            Math.cos(thC) * rad * spC,
            yU * spC + 5.5,
            Math.sin(thC) * rad * spC,
            colA, colB,
            1.75 + Math.random() * 0.65, 1.38, 9.2,
            isStrobe ? 8.6 : 8.0,
            isStrobe ? 0.14 : 0.20,
            isStrobe
          );
        }
      }
    }

    function launchFireworkBurst(phys) {
      if (!fwPos || fwRockets.length >= 4) return;
      var sinH = Math.sin(phys.heading), cosH = Math.cos(phys.heading);
      // Lanzar cohete desde la ladera/valle 155–265m por delante para ver la estela subiendo antes de explotar!
      var targetX = phys.pos.x + sinH * (155 + Math.random() * 110) + (Math.random() - 0.5) * 145;
      var targetZ = phys.pos.z + cosH * (155 + Math.random() * 110) + (Math.random() - 0.5) * 145;
      var apexY   = phys.pos.y + 62 + Math.random() * 44;
      var startY  = phys.pos.y + 4;

      var fwPalettes = isArg
        ? [
            [[0.36, 0.80, 1.00], [0.95, 0.98, 1.00]], // Celeste y Blanco argentino!
            [[1.00, 0.84, 0.22], [1.00, 0.45, 0.12]], // Sol de Mayo dorado
            [[1.00, 0.24, 0.22], [1.00, 0.72, 0.25]], // Rojo carmesí & oro
            [[0.30, 0.96, 0.62], [0.92, 1.00, 0.95]]  // Esmeralda
          ]
        : [
            [[1.00, 0.22, 0.20], [1.00, 0.78, 0.26]], // Rojo Mónaco & Oro
            [[1.00, 0.86, 0.28], [1.00, 0.44, 0.12]], // Oro cálido
            [[0.34, 0.82, 1.00], [0.96, 0.98, 1.00]], // Azul eléctrico & Blanco
            [[0.96, 0.36, 0.92], [1.00, 0.80, 0.40]], // Violeta & Ámbar
            [[0.30, 0.95, 0.56], [0.90, 1.00, 0.92]]  // Verde brillante
          ];
      var pair = fwPalettes[Math.floor(Math.random() * fwPalettes.length)];
      var styles = ["chrysanthemum", "willow", "double_ring", "strobe"];
      var style = styles[Math.floor(Math.random() * styles.length)];

      var flightT = 0.85 + Math.random() * 0.40;
      if (window.CMR.SoundEngine && window.CMR.SoundEngine.playFireworkLaunch) {
        var rX0 = -Math.cos(phys.heading || 0), rZ0 = Math.sin(phys.heading || 0);
        var dxR = targetX - phys.pos.x, dzR = targetZ - phys.pos.z;
        var distR = Math.hypot(dxR, dzR) + 1e-4;
        var panR = Math.max(-0.9, Math.min(0.9, (dxR * rX0 + dzR * rZ0) / distR));
        window.CMR.SoundEngine.playFireworkLaunch(panR, Math.max(0.35, Math.min(0.95, 1.05 - distR / 360.0)));
      }
      fwRockets.push({
        x: targetX + (Math.random() - 0.5) * 16,
        y: startY,
        z: targetZ + (Math.random() - 0.5) * 16,
        vx: (targetX - targetX) * 0 + (Math.random() - 0.5) * 10,
        vy: (apexY - startY) / flightT,
        vz: (Math.random() - 0.5) * 10,
        life: 0,
        maxLife: flightT,
        sparkAccum: 0,
        style: style,
        colA: pair[0],
        colB: pair[1]
      });
    }

    function parseW(id) { return (window.CMR.StageData && window.CMR.StageData.parseWeather) ? window.CMR.StageData.parseWeather(id) : { time: id, cond: "clear" }; }
    var curNightMode = (parseW(opts.defaultWeather).time === "night");
    function setWeather(wId) {
      curNightMode = (parseW(wId).time === "night");
      if (window.CMR.CrowdRig && window.CMR.CrowdRig.setNightMode) {
        window.CMR.CrowdRig.setNightMode(dayHillLayer, curNightMode);
      }
      if (flashPoints) flashPoints.visible = curNightMode;
    }
    setWeather(window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : (opts.defaultWeather || "day"));

    function update(dt, phys) {
      if (!phys) return;
      animT += dt;
      var px = phys.pos.x, pz = phys.pos.z;
      var wNowId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : (opts.defaultWeather || "day");
      var pwI = parseW(wNowId);
      var isNightNow = (pwI.time === "night");
      if (isNightNow !== curNightMode) setWeather(wNowId);

      // 1. Bengalas rojas/naranjas batcheadas + hasta 2 luces reales vía LightPool global (cero allocaciones/frame!)
      if (redFlares.length > 0) {
        var engI = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var p2I = (engI && engI.isSplitScreen && engI.isSplitScreen() && engI.physics2) ? engI.physics2 : null;
        var p2xI = p2I ? p2I.pos.x : 0, p2zI = p2I ? p2I.pos.z : 0;
        var showAura = (isNightNow || pwI.time === "sunset" || isMonaco) ? 1.0 : 0.0;
        var scalePx = Math.max(220.0, (window.innerHeight || 720) * 0.55);
        if (flareGlowMat) {
          flareGlowMat.uniforms.uTime.value = animT;
          flareGlowMat.uniforms.uIsNight.value = isNightNow ? 1.0 : 0.0;
          flareGlowMat.uniforms.uScale.value = scalePx;
        }
        if (flareAuraMat) {
          flareAuraMat.uniforms.uTime.value = animT;
          flareAuraMat.uniforms.uIsNight.value = isNightNow ? 1.0 : 0.0;
          flareAuraMat.uniforms.uAuraVis.value = showAura;
          flareAuraMat.uniforms.uScale.value = scalePx;
        }
        var bestIdx0 = -1, bestIdx1 = -1, bestD2_0 = 1764, bestD2_1 = 1764;
        var glowDirty = false, auraDirty = false, stickDirty = false;
        var glowArr = flareGlowPosAttr ? flareGlowPosAttr.array : null;
        var auraArr = flareAuraPosAttr ? flareAuraPosAttr.array : null;
        for (var i = 0; i < redFlares.length; i++) {
          var fl = redFlares[i];
          if (fl.nightOnly && !isNightNow) continue;
          var d2f = (fl.pos.x - px) * (fl.pos.x - px) + (fl.pos.z - pz) * (fl.pos.z - pz);
          if (p2I) {
            var d2f2 = (fl.pos.x - p2xI) * (fl.pos.x - p2xI) + (fl.pos.z - p2zI) * (fl.pos.z - p2zI);
            if (d2f2 < d2f) d2f = d2f2;
          }
          if (d2f < bestD2_0) {
            bestD2_1 = bestD2_0; bestIdx1 = bestIdx0;
            bestD2_0 = d2f; bestIdx0 = i;
          } else if (d2f < bestD2_1) {
            bestD2_1 = d2f; bestIdx1 = i;
          }
          if (d2f < 12100) {
            // Sincronizar desplazamientos cuando crowd_rig mueve al espectador que sostiene la bengala
            if (Math.abs(fl.pos.x - fl.lastX) > 0.02 || Math.abs(fl.pos.z - fl.lastZ) > 0.02 || Math.abs(fl.pos.y - fl.lastY) > 0.02) {
              fl.lastX = fl.pos.x; fl.lastY = fl.pos.y; fl.lastZ = fl.pos.z;
              var i3 = i * 3;
              if (glowArr) { glowArr[i3] = fl.pos.x; glowArr[i3 + 1] = fl.pos.y; glowArr[i3 + 2] = fl.pos.z; glowDirty = true; }
              if (auraArr) { auraArr[i3] = fl.pos.x; auraArr[i3 + 1] = fl.pos.y + 0.97; auraArr[i3 + 2] = fl.pos.z; auraDirty = true; }
              if (flareStickInst) {
                _flareDummy.position.set(fl.pos.x, fl.pos.y - 0.16, fl.pos.z);
                _flareDummy.rotation.set(0, 0, 0);
                _flareDummy.scale.set(1, 1, 1);
                _flareDummy.updateMatrix();
                flareStickInst.setMatrixAt(i, _flareDummy.matrix);
                stickDirty = true;
              }
            }
          }
          if (d2f < 40000) {
            fl.timer += dt;
            var puffInt = (d2f < 9000) ? (isNightNow ? 0.048 : 0.085) : 0.14;
            if (fl.timer > puffInt && window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff) {
              fl.timer = 0;
              var hotOrange = (i % 3 === 1);
              var pr = 1.0, pg = hotOrange ? 0.28 : 0.12, pb = hotOrange ? 0.10 : 0.12;
              if (!isNightNow && fl.celesteDay) { pr = 0.42; pg = 0.78; pb = 0.98; }
              window.CMR.ParticlesHD.spawnPuff(
                fl.pos.x + (Math.random() - 0.5) * 0.38,
                fl.pos.y + 0.18,
                fl.pos.z + (Math.random() - 0.5) * 0.38,
                0.85 + (Math.random() - 0.5) * 1.6,
                2.2 + Math.random() * 1.6,
                (Math.random() - 0.5) * 1.6,
                pr, pg, pb,
                isNightNow ? 1.65 : 1.20, isNightNow ? 5.8 : 4.2, isNightNow ? 0.78 : 0.52, 2.9, 0.92
              );
            }
          }
        }
        if (glowDirty && flareGlowPosAttr) flareGlowPosAttr.needsUpdate = true;
        if (auraDirty && flareAuraPosAttr) flareAuraPosAttr.needsUpdate = true;
        if (stickDirty && flareStickInst) flareStickInst.instanceMatrix.needsUpdate = true;

        if (window.CMR.LightPool && window.CMR.LightPool.request) {
          var maxFlareReq = ((window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile()) ||
            (window.CMR.Perf && window.CMR.Perf.budget && window.CMR.Perf.budget("maxPointLights") <= 1)) ? 1 : 2;
          var baseInt = isNightNow ? 5.6 : ((pwI.time === "sunset") ? 3.2 : 1.4);
          var flRange = isIconic ? 34 : 26;
          if (bestIdx0 >= 0) {
            var fp0 = redFlares[bestIdx0].pos;
            var flick0 = Math.sin(animT * 28) * (isNightNow ? 1.1 : 0.45);
            window.CMR.LightPool.request(6, fp0.x, fp0.y + 0.75, fp0.z, (bestIdx0 % 2 === 0) ? 0xff1c14 : 0xff4418, baseInt + flick0, flRange, 1.75);
          }
          if (maxFlareReq > 1 && bestIdx1 >= 0) {
            var fp1 = redFlares[bestIdx1].pos;
            var flick1 = Math.sin(animT * 28 + 1.9) * (isNightNow ? 1.1 : 0.45);
            window.CMR.LightPool.request(6, fp1.x, fp1.y + 0.75, fp1.z, (bestIdx1 % 2 === 0) ? 0xff1c14 : 0xff4418, baseInt + flick1, flRange, 1.75);
          }
        }
        // Alimentar siseo de bengalas + rugido de multitud en anfiteatros de Col de Turini y Copina!
        if (bestIdx0 >= 0 && window.CMR.SoundEngine) {
          var minD = Math.sqrt(bestD2_0);
          var fPos0 = redFlares[bestIdx0].pos;
          var rXc = -Math.cos(phys.heading || 0), rZc = Math.sin(phys.heading || 0);
          var panC = Math.max(-0.9, Math.min(0.9, ((fPos0.x - px) * rXc + (fPos0.z - pz) * rZc) / 16.0));
          if (minD < 64 && window.CMR.SoundEngine.reportFlareProximity) {
            window.CMR.SoundEngine.reportFlareProximity(Math.pow(1.0 - minD / 64.0, 1.15), panC);
          }
          if (isIconic && minD < 92 && window.CMR.SoundEngine.reportCrowdProximity) {
            var ampBoost = Math.min(1.0, (1.0 - minD / 92.0) * (isNightNow ? 1.35 : 1.02));
            window.CMR.SoundEngine.reportCrowdProximity(ampBoost, panC);
          }
        }
      }

      // 2. Fuegos artificiales cinematográficos 3D (Cohetes + Destellos + Estelas + Chispas GPU!)
      if (fwGroup && fwPoints && fwTrailLines) {
        var wId = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "night";
        var nearFinishAny = false;
        if (!isIconic && pts && pts[finishIdx]) {
          var dfx = pts[finishIdx].pos.x - px, dfz = pts[finishIdx].pos.z - pz;
          nearFinishAny = (dfx * dfx + dfz * dfz) < 260000; // < ~510m de la meta en cualquier país de noche!
        }
        var pwF = parseW(wId);
        var allowFw = (pwF.cond !== "storm") && (pwF.time === "night" || (pwF.time === "sunset" && isIconic)) && (isIconic || nearFinishAny);
        fwGroup.visible = allowFw;
        if (allowFw) {
          fwTimer -= dt;
          if (fwTimer <= 0) {
            fwTimer = (pwF.time === "night" ? (1.8 + Math.random() * 2.0) : (3.4 + Math.random() * 2.5));
            launchFireworkBurst(phys);
          }

          // 2A. Cohetes ascendentes dejando estela dorada chispeante hasta detonar en el ápice!
          for (var rIdx = fwRockets.length - 1; rIdx >= 0; rIdx--) {
            var rk = fwRockets[rIdx];
            rk.life += dt;
            rk.x += rk.vx * dt;
            rk.y += rk.vy * dt;
            rk.z += rk.vz * dt;
            rk.vy *= Math.max(0.5, 1.0 - dt * 0.35);

            rk.sparkAccum += dt;
            if (rk.sparkAccum >= 0.028) {
              rk.sparkAccum = 0;
              allocFwSpark(
                rk.x, rk.y, rk.z,
                (Math.random() - 0.5) * 4.5, -6.0 - Math.random() * 4.0, (Math.random() - 0.5) * 4.5,
                [1.0, 0.94, 0.70], [1.0, 0.52, 0.14],
                0.28 + Math.random() * 0.16, 2.2, 6.0, 5.2, 0.10, false
              );
            }
            if (rk.life >= rk.maxLife) {
              detonateFirework(rk.x, rk.y, rk.z, rk.style, rk.colA, rk.colB, phys);
              fwRockets.splice(rIdx, 1);
            }
          }

          // 2B. Destellos centrales de explosión
          for (var bf = 0; bf < fwFlashes.length; bf++) {
            var bfl = fwFlashes[bf];
            if (bfl.life <= 0) continue;
            bfl.life -= dt;
            if (bfl.life <= 0) {
              bfl.sprite.visible = false;
            } else {
              var flNorm = 1.0 - (bfl.life / bfl.maxLife);
              var scNow = bfl.maxScale * (0.35 + flNorm * 0.95);
              bfl.sprite.scale.set(scNow, scNow, 1);
              bfl.mat.opacity = Math.pow(1.0 - flNorm, 1.7) * 0.92;
            }
          }

          // 2C. Chispas incandescentes + estelas continuas (LineSegments) con desvanecimiento suave y crackle!
          var fwDirty = false;
          for (var f = 0; f < MAX_FW; f++) {
            var m = fwMeta[f];
            if (!m.active) continue;
            fwDirty = true;
            m.life += dt;
            if (m.life >= m.maxLife) {
              m.active = false;
              fwPos[f * 3 + 1] = -9999;
              fwAlphas[f] = 0.0;
              fwTrailPos[f * 6 + 1] = -9999;
              fwTrailPos[f * 6 + 4] = -9999;
              continue;
            }
            var tNorm = m.life / m.maxLife;
            var damp = Math.max(0, 1.0 - dt * m.drag);
            m.vx *= damp;
            m.vy = (m.vy - m.grav * dt) * Math.max(0, 1.0 - dt * (m.drag * 0.55));
            m.vz *= damp;

            var nx = fwPos[f * 3]     + m.vx * dt;
            var ny = fwPos[f * 3 + 1] + m.vy * dt;
            var nz = fwPos[f * 3 + 2] + m.vz * dt;
            fwPos[f * 3] = nx; fwPos[f * 3 + 1] = ny; fwPos[f * 3 + 2] = nz;

            // Transición de temperatura de color: blanco incandescente inicial -> color vivo -> brasa cálida!
            var hotFlash = Math.max(0, 1.0 - tNorm * 5.2);
            var mixCol = Math.min(1.0, tNorm * 1.15);
            var cr = m.r * (1.0 - mixCol) + m.r2 * mixCol;
            var cg = m.g * (1.0 - mixCol) + m.g2 * mixCol;
            var cb = m.b * (1.0 - mixCol) + m.b2 * mixCol;
            cr = cr + (1.0 - cr) * hotFlash * 0.72;
            cg = cg + (1.0 - cg) * hotFlash * 0.72;
            cb = cb + (1.0 - cb) * hotFlash * 0.72;

            // Curva de alpha suave + titileo strobe/crackle en el tramo final!
            var alpha = (tNorm < 0.12) ? (tNorm / 0.12) : Math.pow(1.0 - (tNorm - 0.12) / 0.88, 1.45);
            if (m.strobe && tNorm > 0.52) {
              var stBlink = Math.sin(animT * 42.0 + m.strobePhase) > 0.15 ? 1.25 : 0.18;
              alpha *= stBlink;
              if (stBlink > 1.0) { cr = 1.0; cg = 0.96; cb = 0.82; }
            }

            fwCol[f * 3] = cr; fwCol[f * 3 + 1] = cg; fwCol[f * 3 + 2] = cb;
            fwAlphas[f] = Math.min(1.0, Math.max(0.0, alpha));
            fwSizes[f] = m.baseSize * (1.15 - tNorm * 0.55);

            // Actualizar segmento de estela (cabeza brillante -> cola apagada a lo largo de la velocidad!)
            var tl = m.trailLen * (0.45 + 0.55 * (1.0 - tNorm));
            var t6 = f * 6;
            fwTrailPos[t6]     = nx;
            fwTrailPos[t6 + 1] = ny;
            fwTrailPos[t6 + 2] = nz;
            fwTrailPos[t6 + 3] = nx - m.vx * tl;
            fwTrailPos[t6 + 4] = ny - m.vy * tl;
            fwTrailPos[t6 + 5] = nz - m.vz * tl;

            var trHead = Math.min(1.0, alpha * 0.95);
            fwTrailCol[t6]     = cr * trHead;
            fwTrailCol[t6 + 1] = cg * trHead;
            fwTrailCol[t6 + 2] = cb * trHead;
            fwTrailCol[t6 + 3] = cr * trHead * 0.08;
            fwTrailCol[t6 + 4] = cg * trHead * 0.08;
            fwTrailCol[t6 + 5] = cb * trHead * 0.08;
          }
          if (fwDirty) {
            fwPoints.geometry.attributes.position.needsUpdate = true;
            fwPoints.geometry.attributes.aColor.needsUpdate = true;
            fwPoints.geometry.attributes.aSize.needsUpdate = true;
            fwPoints.geometry.attributes.aAlpha.needsUpdate = true;
            fwTrailLines.geometry.attributes.position.needsUpdate = true;
            fwTrailLines.geometry.attributes.color.needsUpdate = true;
          }
        }
      }

      // 2D. Animación articular completa de toda la hinchada de laderas (Copina & Turini -> CERO gente quieta!)
      if (window.CMR.CrowdRig && phys) {
        var vxH = (phys.vel && phys.vel.x) ? phys.vel.x : 0;
        var vzH = (phys.vel && phys.vel.z) ? phys.vel.z : 0;
        var spdH = phys.speedMs || Math.hypot(vxH, vzH);
        var rXH = -Math.cos(phys.heading || 0), rZH = Math.sin(phys.heading || 0);
        if (dayHillLayer) {
          window.CMR.CrowdRig.animateCrowd(dayHillLayer, dt, px, pz, vxH, vzH, spdH, rXH, rZH, false, getElevationAt, { maxDistSq: 28900, allowFlee: true });
        }
      }

      // 3. Linternas/flashes titilando en laderas oscuras
      if (flashPoints) {
        flashPoints.material.opacity = 0.55 + Math.sin(animT * 9.5) * 0.25 + Math.cos(animT * 17.3) * 0.15;
      }

      // 4. Humo de asados (Argentina) y fogatas (Monte Carlo)
      for (var c = 0; c < campfires.length; c++) {
        var cf = campfires[c];
        var cd2 = (cf.pos.x - px) * (cf.pos.x - px) + (cf.pos.z - pz) * (cf.pos.z - pz);
        if (cd2 > 32400) continue; // > 180m
        var flick = 1.9 + Math.sin(animT * 16 + c * 2.7) * 0.38;
        cf.ember.scale.set(flick, flick, 1);
        cf.timer += dt;
        if (cf.timer > (cf.isAsado ? 0.14 : 0.20) && window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff) {
          cf.timer = 0;
          var shade = cf.isAsado ? 0.88 : 0.72;
          window.CMR.ParticlesHD.spawnPuff(
            cf.pos.x + (Math.random() - 0.5) * 0.35,
            cf.pos.y + 0.75,
            cf.pos.z + (Math.random() - 0.5) * 0.35,
            0.55 + (Math.random() - 0.5) * 0.7,
            1.85 + Math.random() * 0.9,
            (Math.random() - 0.5) * 0.7,
            shade, shade, shade + 0.04,
            0.75, 2.6, cf.isAsado ? 0.44 : 0.34, 2.4, 0.8
          );
        }
      }

      // 5. Banderas argentinas celestes y blancas ondeando con animación sinusoidal
      for (var a = 0; a < arFlags.length; a++) {
        var af = arFlags[a];
        var ad2 = (af.pos.x - px) * (af.pos.x - px) + (af.pos.z - pz) * (af.pos.z - pz);
        af.root.visible = (ad2 < 36100);
        if (ad2 > 22500 || (af.brk && af.brk.hit)) continue;
        var posAttr = af.geo.attributes.position;
        var arr = posAttr.array;
        var base = af.basePos;
        var invW = 1.0 / af.flagW;
        for (var v = 0; v < posAttr.count; v++) {
          var uFrac = base[v * 3] * invW;
          arr[v * 3 + 2] = base[v * 3 + 2] + Math.sin(uFrac * 5.2 - animT * 7.5 + af.phase + base[v * 3 + 1] * 0.6) * 0.22 * uFrac;
        }
        posAttr.needsUpdate = true;
      }

      // 6. Drones / helicópteros de valle circulando sobre Córdoba
      for (var d = 0; d < valleyDrones.length; d++) {
        var vd = valleyDrones[d];
        vd.phase += dt * vd.speed;
        var dx = Math.cos(vd.phase) * vd.radius;
        var dz = Math.sin(vd.phase) * vd.radius;
        vd.actor.root.position.set(vd.center.x + dx, vd.center.y + Math.sin(vd.phase * 2.1) * 2.8, vd.center.z + dz);
        vd.actor.root.rotation.y = -vd.phase;
        for (var r = 0; r < vd.actor.rotors.length; r++) vd.actor.rotors[r].rotation.y += dt * 36.0;
        vd.actor.beacon.visible = (Math.floor(animT * 3.0 + d) % 2 === 0);
      }
    }

    if (redFlares.length > 0) {
      var nF = redFlares.length;
      flareStickInst = new THREE.InstancedMesh(flareStickGeo, flareStickMat, nF);
      flareStickInst.frustumCulled = false;
      var glowPosArr = new Float32Array(nF * 3);
      var glowSizeArr = new Float32Array(nF);
      var glowPhaseArr = new Float32Array(nF);
      var glowNightArr = new Float32Array(nF);
      var auraPosArr = new Float32Array(nF * 3);
      var auraSizeArr = new Float32Array(nF);
      for (var fi = 0; fi < nF; fi++) {
        var fRec = redFlares[fi];
        var fi3 = fi * 3;
        _flareDummy.position.set(fRec.pos.x, fRec.stickY, fRec.pos.z);
        _flareDummy.rotation.set(0, 0, 0);
        _flareDummy.scale.set(1, 1, 1);
        _flareDummy.updateMatrix();
        flareStickInst.setMatrixAt(fi, _flareDummy.matrix);
        glowPosArr[fi3] = fRec.pos.x; glowPosArr[fi3 + 1] = fRec.pos.y; glowPosArr[fi3 + 2] = fRec.pos.z;
        glowSizeArr[fi] = fRec.baseScale || 2.8;
        glowPhaseArr[fi] = fi * 2.3;
        glowNightArr[fi] = fRec.nightOnly ? 1.0 : 0.0;
        auraPosArr[fi3] = fRec.pos.x; auraPosArr[fi3 + 1] = fRec.pos.y + 0.97; auraPosArr[fi3 + 2] = fRec.pos.z;
        auraSizeArr[fi] = (fRec.baseScale || 2.8) * 2.35;
      }
      flareStickInst.instanceMatrix.needsUpdate = true;
      group.add(flareStickInst);

      var glowGeo = new THREE.BufferGeometry();
      flareGlowPosAttr = new THREE.BufferAttribute(glowPosArr, 3);
      glowGeo.setAttribute("position", flareGlowPosAttr);
      glowGeo.setAttribute("aSize", new THREE.BufferAttribute(glowSizeArr, 1));
      glowGeo.setAttribute("aPhase", new THREE.BufferAttribute(glowPhaseArr, 1));
      glowGeo.setAttribute("aNightOnly", new THREE.BufferAttribute(glowNightArr, 1));
      flareGlowMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: flareGlowTex },
          uTime: { value: 0.0 },
          uIsNight: { value: curNightMode ? 1.0 : 0.0 },
          uScale: { value: Math.max(220.0, (window.innerHeight || 720) * 0.55) }
        },
        vertexShader: [
          "attribute float aSize;",
          "attribute float aPhase;",
          "attribute float aNightOnly;",
          "uniform float uTime;",
          "uniform float uIsNight;",
          "uniform float uScale;",
          "varying float vVis;",
          "void main() {",
          "  vVis = (aNightOnly > 0.5 && uIsNight < 0.5) ? 0.0 : 1.0;",
          "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
          "  float dist = max(-mv.z, 1.0);",
          "  float visDist = (dist < 230.0) ? 1.0 : 0.0;",
          "  vVis *= visDist;",
          "  float flicker = sin(uTime * 30.0 + aPhase) * 0.45 + cos(uTime * 47.0 + aPhase * 0.43) * 0.22;",
          "  float bSc = aSize * mix(0.72, 1.28, uIsNight) + flicker * 0.55;",
          "  gl_PointSize = clamp((bSc * uScale) / dist, 0.0, 220.0) * vVis;",
          "  gl_Position = (vVis > 0.5) ? (projectionMatrix * mv) : vec4(2.0, 2.0, 2.0, 1.0);",
          "}"
        ].join("\n"),
        fragmentShader: [
          "uniform sampler2D uMap;",
          "varying float vVis;",
          "void main() {",
          "  if (vVis < 0.5) discard;",
          "  vec4 t = texture2D(uMap, gl_PointCoord);",
          "  float a = t.a * 0.98;",
          "  if (a < 0.01) discard;",
          "  gl_FragColor = vec4(t.rgb * vec3(1.0, 0.17, 0.10), a);",
          "}"
        ].join("\n"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
      flareGlowPoints = new THREE.Points(glowGeo, flareGlowMat);
      flareGlowPoints.frustumCulled = false;
      group.add(flareGlowPoints);

      var auraGeo = new THREE.BufferGeometry();
      flareAuraPosAttr = new THREE.BufferAttribute(auraPosArr, 3);
      auraGeo.setAttribute("position", flareAuraPosAttr);
      auraGeo.setAttribute("aSize", new THREE.BufferAttribute(auraSizeArr, 1));
      auraGeo.setAttribute("aPhase", new THREE.BufferAttribute(glowPhaseArr, 1));
      auraGeo.setAttribute("aNightOnly", new THREE.BufferAttribute(glowNightArr, 1));
      flareAuraMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: flareAuraTex },
          uTime: { value: 0.0 },
          uIsNight: { value: curNightMode ? 1.0 : 0.0 },
          uAuraVis: { value: (curNightMode || isMonaco) ? 1.0 : 0.0 },
          uScale: { value: Math.max(220.0, (window.innerHeight || 720) * 0.55) }
        },
        vertexShader: [
          "attribute float aSize;",
          "attribute float aPhase;",
          "attribute float aNightOnly;",
          "uniform float uTime;",
          "uniform float uIsNight;",
          "uniform float uAuraVis;",
          "uniform float uScale;",
          "varying float vVis;",
          "void main() {",
          "  vVis = ((aNightOnly > 0.5 && uIsNight < 0.5) ? 0.0 : 1.0) * uAuraVis;",
          "  vec4 mv = modelViewMatrix * vec4(position, 1.0);",
          "  float dist = max(-mv.z, 1.0);",
          "  vVis *= (dist < 230.0) ? 1.0 : 0.0;",
          "  float flicker = sin(uTime * 30.0 + aPhase) * 0.12 + cos(uTime * 47.0 + aPhase * 0.43) * 0.06;",
          "  float bSc = aSize * (mix(0.65, 1.25, uIsNight) + flicker);",
          "  gl_PointSize = clamp((bSc * uScale) / dist, 0.0, 260.0) * vVis;",
          "  gl_Position = (vVis > 0.5) ? (projectionMatrix * mv) : vec4(2.0, 2.0, 2.0, 1.0);",
          "}"
        ].join("\n"),
        fragmentShader: [
          "uniform sampler2D uMap;",
          "varying float vVis;",
          "void main() {",
          "  if (vVis < 0.5) discard;",
          "  vec4 t = texture2D(uMap, gl_PointCoord);",
          "  float a = t.a * 0.62;",
          "  if (a < 0.01) discard;",
          "  gl_FragColor = vec4(t.rgb * vec3(1.0, 0.09, 0.06), a);",
          "}"
        ].join("\n"),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
      flareAuraPoints = new THREE.Points(auraGeo, flareAuraMat);
      flareAuraPoints.frustumCulled = false;
      group.add(flareAuraPoints);
    }

    return {
      update: update,
      setWeather: setWeather,
      cullForCamera: function (cam) {
        if (dayHillLayer && window.CMR.CrowdRig && window.CMR.CrowdRig.cullForCamera) {
          window.CMR.CrowdRig.cullForCamera(dayHillLayer, cam);
        }
      }
    };
  }

  window.CMR.IconicRallyFX = {
    populate: populateIconicRallyFX
  };
})();
