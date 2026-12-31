/* ==========================================================
   CMR 04 PRO v2 — Puntos de Actividad Rally Estilo WRC Real
   (Multitudes trepadas en piedras y laderas, Carpas Iglú,
   Gazebos, Autos en lomas, Banderas y Humo de Fogatas/Asados!)
   - Automático en TODOS los tramos cada 280m–400m, priorizando
     curvas cerradas, rasantes/saltos (`paceNotes`) y puentes.
   - 100% InstancedMesh para 450–650 espectadores + carpas + rocas
     + autos -> 60+ FPS constantes!
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function mergeGeos(geoList) {
    var expanded = [], totalVerts = 0;
    for (var i = 0; i < geoList.length; i++) {
      var g = geoList[i];
      var ni = g.index ? g.toNonIndexed() : g.clone();
      if (!ni.attributes.normal) ni.computeVertexNormals();
      totalVerts += ni.attributes.position.count;
      expanded.push(ni);
    }
    var pos = new Float32Array(totalVerts * 3), nrm = new Float32Array(totalVerts * 3), off = 0;
    for (var j = 0; j < expanded.length; j++) {
      pos.set(expanded[j].attributes.position.array, off);
      nrm.set(expanded[j].attributes.normal.array, off);
      off += expanded[j].attributes.position.array.length;
      expanded[j].dispose();
    }
    var m = new THREE.BufferGeometry();
    m.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    m.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
    return m;
  }

  function makeBox(w, h, d, tx, ty, tz) {
    var g = new THREE.BoxGeometry(w, h, d);
    g.translate(tx || 0, ty || 0, tz || 0);
    return g;
  }

  function makeCyl(rt, rb, h, seg, tx, ty, tz, rz) {
    var g = new THREE.CylinderGeometry(rt, rb, h, seg || 6, 1);
    if (rz) g.rotateZ(rz);
    g.translate(tx || 0, ty || 0, tz || 0);
    return g;
  }

  var smokeTexCache = null;
  function getSmokePuffTexture() {
    if (smokeTexCache) return smokeTexCache;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
    g.addColorStop(0.0, "rgba(235, 238, 242, 0.72)");
    g.addColorStop(0.45, "rgba(210, 214, 220, 0.36)");
    g.addColorStop(1.0, "rgba(195, 200, 208, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    smokeTexCache = new THREE.CanvasTexture(c);
    smokeTexCache.userData = { keepShared: true };
    return smokeTexCache;
  }

  var hubGeoCache = null;
  function getHubGeos() {
    if (hubGeoCache) return hubGeoCache;

    // 1. Morro de piedra escalonado donde se trepa el público (con base enterrada -2.0m!)
    var rMain = new THREE.IcosahedronGeometry(2.15, 1);
    var pM = rMain.attributes.position;
    for (var k = 0; k < pM.count; k++) {
      var x = pM.getX(k), y = pM.getY(k), z = pM.getZ(k);
      // Cima ligeramente más plana para que los espectadores apoyen bien encima!
      var topFlat = (y > 0.85) ? (0.85 + (y - 0.85) * 0.35) : y;
      pM.setXYZ(k, x * 1.32, topFlat * 0.92 + 0.55, z * 1.15);
    }
    var rBase = new THREE.IcosahedronGeometry(2.25, 0);
    rBase.scale(1.38, 0.85, 1.22);
    rBase.translate(0, -1.05, 0);
    var rockMound = mergeGeos([rMain, rBase]);

    // 2. Carpa de camping IGLÚ (cúpula domo + faldón inferior -1.8m para laderas empinadas!)
    var dome = new THREE.SphereGeometry(1.55, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55);
    dome.scale(1.05, 0.92, 1.28);
    dome.translate(0, 0.05, 0);
    var skirt = new THREE.CylinderGeometry(1.56, 1.62, 1.85, 8);
    skirt.scale(1.05, 1.0, 1.28);
    skirt.translate(0, -0.88, 0);
    var iglooBody = mergeGeos([dome, skirt]);
    var iglooDoor = makeBox(0.92, 0.95, 0.25, 0, 0.48, 1.86);

    // 3. Gazebo / Carpa rally con patas extendidas -2.6m bajo tierra
    var gazeboPoles = mergeGeos([
      makeCyl(0.055, 0.055, 5.2, 5, -1.75, 0.0, -1.75),
      makeCyl(0.055, 0.055, 5.2, 5,  1.75, 0.0, -1.75),
      makeCyl(0.055, 0.055, 5.2, 5, -1.75, 0.0,  1.75),
      makeCyl(0.055, 0.055, 5.2, 5,  1.75, 0.0,  1.75)
    ]);
    var cone = new THREE.ConeGeometry(2.65, 1.05, 4);
    cone.rotateY(Math.PI / 4);
    cone.translate(0, 3.05, 0);
    var gazeboRoof = mergeGeos([cone, makeBox(3.72, 0.34, 3.72, 0, 2.48, 0)]);

    // 4. Auto de espectador low-poly
    var carBody = mergeGeos([
      makeBox(1.82, 0.64, 4.15, 0, 0.64, 0),
      makeBox(1.62, 0.10, 1.95, 0, 1.48, -0.18)
    ]);
    var carGlass = makeBox(1.58, 0.56, 1.92, 0, 1.18, -0.18);
    var carWheels = mergeGeos([
      makeCyl(0.35, 0.35, 0.24, 8,  0.88, 0.35,  1.28, Math.PI / 2),
      makeCyl(0.35, 0.35, 0.24, 8, -0.88, 0.35,  1.28, Math.PI / 2),
      makeCyl(0.35, 0.35, 0.24, 8,  0.88, 0.35, -1.28, Math.PI / 2),
      makeCyl(0.35, 0.35, 0.24, 8, -0.88, 0.35, -1.28, Math.PI / 2)
    ]);

    hubGeoCache = {
      rockMound: rockMound,
      iglooBody: iglooBody,
      iglooDoor: iglooDoor,
      gazeboPoles: gazeboPoles,
      gazeboRoof: gazeboRoof,
      carBody: carBody,
      carGlass: carGlass,
      carWheels: carWheels,
      flagPole: makeCyl(0.035, 0.045, 4.8, 5, 0, 1.85, 0),
      fireRing: new THREE.CylinderGeometry(0.68, 0.80, 0.35, 7)
    };
    return hubGeoCache;
  }

  function makeInst(geo, mat, mats, cols) {
    if (!mats || !mats.length) return null;
    var inst = new THREE.InstancedMesh(geo, mat, mats.length);
    var cTmp = cols ? new THREE.Color() : null;
    for (var i = 0; i < mats.length; i++) {
      inst.setMatrixAt(i, mats[i]);
      if (cols && cols[i] !== undefined) {
        cTmp.setHex(cols[i]);
        inst.setColorAt(i, cTmp);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.receiveShadow = true;
    inst.frustumCulled = false;
    return inst;
  }

  function populateActivityHubs(group, pts, totalLength, country, roadHW, getElevationAt, isClearOfRoad, rand, opts) {
    opts = opts || {};
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var isInRbFn     = opts.isInRoundabout || function () { return false; };
    var isNearRbFn   = opts.isNearRoundabout || function () { return false; };
    var colWorldHub  = window.CMR.CollisionWorld || null;
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var isInRiverFn  = opts.isInBridgeRiver || function () { return false; };
    var isDryFn      = opts.isDryGround || function () { return true; };
    var reserveClear = opts.reserveClearZone || function () {};
    var isInClearFn  = opts.isInClearZone || function () { return false; };
    var chkRoadClr   = opts.checkRoadClearance || function () { return true; };
    var inWallZone   = opts.isInWallZone || function () { return false; };
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var paceNotes    = opts.paceNotes || [];
    var isTooCloseFn = opts.isTooCloseToTrack || function (x, z, extraR) {
      return !isClearOfRoad(x, z, roadHW + 3.0 + (extraR || 0));
    };

    var geos = getHubGeos();
    var dummy = new THREE.Object3D();

    var rockMoundMats = [], rockMoundCols = [];
    var iglooMats = [], iglooCols = [];
    var gazeboMats = [], gazeboCols = [];
    var carMats = [], carCols = [];
    var flagPoleMats = [];
    var fireMats = [];
    var animatedFlags = [];
    var smokePlumes = []; // { x, y, z, puffs: [{ spr, age, maxAge, driftX, driftZ }] }
    var fans = [];

    var iglooPalette  = [0xe63946, 0x2a9d8f, 0xf77f00, 0x2563eb, 0xe9c46a, 0x16a34a, 0xd62828, 0x0ea5e9];
    var gazeboPalette = [0xe62e2d, 0x2563eb, 0xf59e0b, 0x16a34a, 0xf8fafc, 0x0ea5e9];
    var carPalette    = [0xdce3ec, 0x1f4e8c, 0xb91c1c, 0x334155, 0xd97706, 0x166534, 0x64748b, 0xf1f5f9];
    var fanColors     = [0x2b3a55, 0x3f4a3c, 0x6b2f2a, 0x4a4f58, 0x8a6f4d, 0x1f2a36, 0x7a8791, 0xb8b2a4, 0x20407a, 0xa32a26, 0xc79a2b, 0x2f5d4a, 0xd9d5cc, 0x5a3a52];
    var rockPalette   = (country && country.id === "argentina")
      ? [0x9c907e, 0x8e8372, 0xa89c8a, 0x817767]
      : (country && (country.id === "sweden" || country.id === "monaco")
        ? [0x6e7885, 0x808c99, 0x5c6470]
        : [0x787c82, 0x8a8274, 0x6a6e74]);
    var flagPalette   = (country && country.id === "argentina")
      ? [0x38bdf8, 0xffffff, 0x38bdf8, 0xfacc15]
      : (country && country.id === "sweden" ? [0x1d4ed8, 0xfacc15, 0xffffff, 0xe62e2d] : [0xe62e2d, 0xf4c41c, 0x2563eb, 0xffffff]);

    // Índice rápido de rasantes / saltos desde paceNotes para priorizar multitudes en saltos (Foto 5!)
    var jumpUs = [];
    for (var pn = 0; pn < paceNotes.length; pn++) {
      if (paceNotes[pn].jump || paceNotes[pn].type === "jump") jumpUs.push(paceNotes[pn].u);
    }
    function isNearJump(u) {
      for (var j = 0; j < jumpUs.length; j++) {
        if (Math.abs(u - jumpUs[j]) < 0.018) return true;
      }
      return false;
    }

    function getSlopeAt(x, z, rad) {
      var r = rad || 2.0;
      var yPx = getElevationAt(x + r, z), yNx = getElevationAt(x - r, z);
      var yPz = getElevationAt(x, z + r), yNz = getElevationAt(x, z - r);
      var dx = (yPx - yNx) / (2 * r);
      var dz = (yPz - yNz) / (2 * r);
      return { dx: dx, dz: dz, mag: Math.hypot(dx, dz) };
    }

    var smokeMatBase = new THREE.SpriteMaterial({
      map: getSmokePuffTexture(),
      color: 0xe6ecf2,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });

    // Generar Hubs de Actividad cada 285m–395m a lo largo de TODO el tramo!
    var hubCount = 0;
    var cursorDist = 270 + rand() * 75;
    while (cursorDist < totalLength - 220) {
      var uCenter = cursorDist / totalLength;
      var uSearchHalf = 80 / totalLength;
      var iMin = Math.max(12, Math.floor((uCenter - uSearchHalf) * (pts.length - 1)));
      var iMax = Math.min(pts.length - 14, Math.ceil((uCenter + uSearchHalf) * (pts.length - 1)));

      var bestIdx = -1, bestScore = -999;
      for (var k = iMin; k <= iMax; k += 2) {
        var cnd = pts[k];
        if (isInTunnelFn(cnd.u, 0.022) || isInBridgeFn(cnd.u, 0.008) || isInRbFn(cnd.u, 0.045) || isNearRbFn(cnd.pos.x, cnd.pos.z, 34.0)) continue;
        var sc = Math.abs(cnd.curvature) * 190;
        if (isNearJump(cnd.u)) sc += 55; // Priorizar rasantes y saltos (Foto 5)!
        if (isInBridgeFn(cnd.u, 0.036) && !isInBridgeFn(cnd.u, 0.010)) sc += 36;
        if (sc > bestScore) { bestScore = sc; bestIdx = k; }
      }

      if (bestIdx >= 0) {
        var nd = pts[bestIdx];
        // Elegir el lado ALTO de la ladera (el cerro/talud donde la gente se trepa a mirar como tribuna natural!)
        var yLeft  = getElevationAt(nd.pos.x - nd.right.x * (roadHW + 14.0), nd.pos.z - nd.right.z * (roadHW + 14.0));
        var yRight = getElevationAt(nd.pos.x + nd.right.x * (roadHW + 14.0), nd.pos.z + nd.right.z * (roadHW + 14.0));
        var prefSide = (yRight >= yLeft) ? 1 : -1;
        if (getValleyFn(nd.u) === prefSide) prefSide = -prefSide;
        if (getValleyFn(nd.u) === prefSide) {
          cursorDist += 290 + rand() * 100;
          continue;
        }

        var lookYaw = Math.atan2(-nd.right.x * prefSide, -nd.right.z * prefSide);
        var roadYaw = Math.atan2(nd.tan.x, nd.tan.z);

        // ------------------------------------------------------
        // 1. MORROS DE PIEDRA ESCALONADOS SOBRE LA LADERA (3 a 5 bloques)
        //    + MULTITUD TREPADA ENCIMA DE LAS PIEDRAS (Fotos 4 y 6!)
        // ------------------------------------------------------
        var nMounds = 3 + Math.floor(rand() * 3);
        var hubMounds = [];
        for (var rm = 0; rm < nMounds; rm++) {
          var mAlong = (rm - (nMounds - 1) * 0.5) * 5.8 + (rand() - 0.5) * 2.5;
          var mLat   = roadHW + 6.5 + (rm % 2) * 4.5 + rand() * 4.0;
          var rx = nd.pos.x + nd.right.x * prefSide * mLat + nd.tan.x * mAlong;
          var rz = nd.pos.z + nd.right.z * prefSide * mLat + nd.tan.z * mAlong;
          if (!hasTileFn(rx, rz) || !hasTileFn(rx + 2.0, rz) || !hasTileFn(rx - 2.0, rz) || !hasTileFn(rx, rz + 2.0) || !hasTileFn(rx, rz - 2.0) || isTooCloseFn(rx, rz, 2.4) || isInRiverFn(rx, rz, 2.5) || !isDryFn(rx, rz, 0.55) || inWallZone(rx, rz, 2.2) || isInClearFn(rx, rz, 3.2, false) || !chkRoadClr(rx, rz, 3.2) || isNearRbFn(rx, rz, 28.0)) continue;
          var my0 = getElevationAt(rx, rz), my1 = getElevationAt(rx + 2.0, rz), my2 = getElevationAt(rx - 2.0, rz), my3 = getElevationAt(rx, rz + 2.0), my4 = getElevationAt(rx, rz - 2.0);
          var ry = Math.min(my0, my1, my2, my3, my4);
          var ryMax = Math.max(my0, my1, my2, my3, my4);
          if ((ryMax - ry) > 2.3) continue; // Evitar morros flotando en barrancos muy verticales!
          reserveClear(rx, rz, 3.6, 6.4);

          var rSc = 0.85 + rand() * 0.55;
          var rSy = rSc * (0.85 + rand() * 0.30);
          dummy.position.set(rx, ry - 0.65, rz);
          dummy.rotation.set(0, rand() * 6.283, 0);
          dummy.scale.set(rSc, rSy, rSc);
          dummy.updateMatrix();
          var rCol = rockPalette[Math.floor(rand() * rockPalette.length)];
          rockMoundMats.push(dummy.matrix.clone());
          rockMoundCols.push(rCol);
          if (colWorldHub && colWorldHub.addCircle) {
            colWorldHub.addCircle(rx, rz, 2.65 * rSc, "rock", { propType: "rockMound", isRock: true, scale: rSc, y: ry - 0.65, color: rCol });
          }

          // Altura real exacta de la meseta superior de la piedra (0 espectadores flotando!)
          var topY = (ry - 0.65) + 1.25 * rSy;
          hubMounds.push({ x: rx, z: rz, topY: topY, rad: 1.15 * rSc });
        }

        // Colocar 4 a 6 espectadores TREPADOS encima de cada morro de piedra!
        for (var hm = 0; hm < hubMounds.length; hm++) {
          var md = hubMounds[hm];
          var perchedCnt = 4 + Math.floor(rand() * 3);
          for (var pf = 0; pf < perchedCnt; pf++) {
            var pAng = rand() * 6.283;
            var pRad = Math.pow(rand(), 0.8) * md.rad * 0.52;
            var fx = md.x + Math.cos(pAng) * pRad;
            var fz = md.z + Math.sin(pAng) * pRad;
            var fy = Math.max(getElevationAt(fx, fz), md.topY - (pRad / (md.rad + 0.1)) * 0.18);
            fans.push({
              x: fx, y: fy, z: fz,
              yaw: lookYaw + (rand() - 0.5) * 0.65,
              scale: 0.88 + rand() * 0.22,
              phase: rand() * 6.283,
              shirtCol: fanColors[Math.floor(rand() * fanColors.length)],
              skinCol: [0xf2c8a2, 0xe5b388, 0xd0956a, 0xf6d6b8][Math.floor(rand() * 4)],
              wasActive: false
            });
          }
        }

        // Colocar multitud escalonada extra subiendo por toda la ladera del cerro (14–22 fans!)
        var slopeFans = 14 + Math.floor(rand() * 9);
        for (var sf = 0; sf < slopeFans; sf++) {
          var sAlong = (rand() - 0.5) * 26.0;
          var sLat   = roadHW + 5.2 + Math.pow(rand(), 0.9) * 18.0; // Escalonados subiendo la colina!
          var sx = nd.pos.x + nd.right.x * prefSide * sLat + nd.tan.x * sAlong;
          var sz = nd.pos.z + nd.right.z * prefSide * sLat + nd.tan.z * sAlong;
          if (!hasTileFn(sx, sz) || isTooCloseFn(sx, sz, 1.2) || isInRiverFn(sx, sz, 2.0) || !isDryFn(sx, sz, 0.55) || inWallZone(sx, sz, 2.6) || isInClearFn(sx, sz, 2.2, false) || !chkRoadClr(sx, sz, 1.6) || isNearRbFn(sx, sz, 24.0)) continue;
          var sSl = getSlopeAt(sx, sz, 1.0);
          if (sSl.mag > 0.62) continue;
          var sy = Math.max(getElevationAt(sx, sz), getElevationAt(sx + 0.18, sz), getElevationAt(sx - 0.18, sz), getElevationAt(sx, sz + 0.18), getElevationAt(sx, sz - 0.18));
          reserveClear(sx, sz, 2.4, 5.0);
          fans.push({
            x: sx, y: sy, z: sz,
            yaw: lookYaw + (rand() - 0.5) * 0.65,
            scale: 0.88 + rand() * 0.22,
            phase: rand() * 6.283,
            shirtCol: fanColors[Math.floor(rand() * fanColors.length)],
            skinCol: [0xf2c8a2, 0xe5b388, 0xd0956a, 0xf6d6b8][Math.floor(rand() * 4)],
            wasActive: false
          });
        }

        // ------------------------------------------------------
        // 2. CARPAS DE CAMPING IGLÚ DE COLORES EN LAS LOMAS (2 a 4 por hub!)
        // ------------------------------------------------------
        var nIgloos = 2 + Math.floor(rand() * 3);
        for (var ig = 0; ig < nIgloos; ig++) {
          var iAlong = (rand() - 0.5) * 24.0;
          var iLat   = roadHW + 10.5 + rand() * 14.0;
          var ix = nd.pos.x + nd.right.x * prefSide * iLat + nd.tan.x * iAlong;
          var iz = nd.pos.z + nd.right.z * prefSide * iLat + nd.tan.z * iAlong;
          if (!hasTileFn(ix, iz) || !hasTileFn(ix + 1.4, iz) || !hasTileFn(ix - 1.4, iz) || !hasTileFn(ix, iz + 1.4) || !hasTileFn(ix, iz - 1.4) || isTooCloseFn(ix, iz, 2.8) || isInRiverFn(ix, iz, 3.0) || !isDryFn(ix, iz, 0.60) || inWallZone(ix, iz, 2.0) || isInClearFn(ix, iz, 3.2, false) || !chkRoadClr(ix, iz, 3.0) || isNearRbFn(ix, iz, 28.0)) continue;
          var iSl = getSlopeAt(ix, iz, 1.6);
          if (iSl.mag > 0.48) continue;

          var iy = Math.min(getElevationAt(ix, iz), getElevationAt(ix + 1.4, iz), getElevationAt(ix - 1.4, iz), getElevationAt(ix, iz + 1.4), getElevationAt(ix, iz - 1.4)) - 0.25;
          var iSc = 0.88 + rand() * 0.35;
          dummy.position.set(ix, iy, iz);
          dummy.rotation.set(0, lookYaw + (rand() - 0.5) * 0.9, 0);
          dummy.scale.set(iSc, iSc, iSc);
          dummy.updateMatrix();
          iglooMats.push(dummy.matrix.clone());
          iglooCols.push(iglooPalette[Math.floor(rand() * iglooPalette.length)]);
          if (colWorldHub && colWorldHub.addCircle) colWorldHub.addCircle(ix, iz, 1.65 * iSc, "tent");
          reserveClear(ix, iz, 3.6, 6.4);
        }

        // ------------------------------------------------------
        // 3. GAZEBOS + VEHÍCULOS ESTACIONADOS EN LO ALTO DE LA LOMA
        // ------------------------------------------------------
        var nGaz = (rand() < 0.72) ? 2 : 1;
        for (var gz = 0; gz < nGaz; gz++) {
          var gAlong = (gz === 0 ? -7.0 : 7.5) + (rand() - 0.5) * 4.0;
          var gLat   = roadHW + 11.0 + rand() * 9.0;
          var gx = nd.pos.x + nd.right.x * prefSide * gLat + nd.tan.x * gAlong;
          var gzPos = nd.pos.z + nd.right.z * prefSide * gLat + nd.tan.z * gAlong;
          if (!hasTileFn(gx, gzPos) || !hasTileFn(gx + 1.7, gzPos) || !hasTileFn(gx - 1.7, gzPos) || !hasTileFn(gx, gzPos + 1.7) || !hasTileFn(gx, gzPos - 1.7) || isTooCloseFn(gx, gzPos, 3.2) || isInRiverFn(gx, gzPos, 3.5) || !isDryFn(gx, gzPos, 0.60) || inWallZone(gx, gzPos, 2.2) || isInClearFn(gx, gzPos, 4.0, false) || !chkRoadClr(gx, gzPos, 3.5) || isNearRbFn(gx, gzPos, 28.0)) continue;
          var gSl = getSlopeAt(gx, gzPos, 2.0);
          if (gSl.mag > 0.42) continue;
          var gy = Math.min(getElevationAt(gx, gzPos), getElevationAt(gx + 1.7, gzPos), getElevationAt(gx - 1.7, gzPos), getElevationAt(gx, gzPos + 1.7), getElevationAt(gx, gzPos - 1.7)) - 0.25;

          dummy.position.set(gx, gy, gzPos);
          dummy.rotation.set(0, lookYaw + (rand() - 0.5) * 0.35, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          gazeboMats.push(dummy.matrix.clone());
          gazeboCols.push(gazeboPalette[Math.floor(rand() * gazeboPalette.length)]);
          if (colWorldHub && colWorldHub.addCircle) colWorldHub.addCircle(gx, gzPos, 1.95, "tent");
          reserveClear(gx, gzPos, 4.4, 7.2);
        }

        var nCars = 1;
        for (var vc = 0; vc < nCars; vc++) {
          var cAlong = (vc - (nCars - 1) * 0.5) * 7.2 + (rand() - 0.5) * 3.0;
          var cLat   = roadHW + 16.5 + rand() * 11.0;
          var vx = nd.pos.x + nd.right.x * prefSide * cLat + nd.tan.x * cAlong;
          var vz = nd.pos.z + nd.right.z * prefSide * cLat + nd.tan.z * cAlong;
          if (!hasTileFn(vx, vz) || !hasTileFn(vx + 2.0, vz) || !hasTileFn(vx - 2.0, vz) || !hasTileFn(vx, vz + 2.0) || !hasTileFn(vx, vz - 2.0) || isTooCloseFn(vx, vz, 3.6) || isInRiverFn(vx, vz, 4.0) || !isDryFn(vx, vz, 0.60) || inWallZone(vx, vz, 2.2) || isInClearFn(vx, vz, 3.5, false) || !chkRoadClr(vx, vz, 3.5) || isNearRbFn(vx, vz, 30.0)) continue;
          reserveClear(vx, vz, 4.0, 6.6);
          var cSl = getSlopeAt(vx, vz, 2.2);
          if (cSl.mag > 0.36) continue;

          var cYaw = lookYaw + (rand() - 0.5) * 0.55;
          var vy = Math.min(getElevationAt(vx, vz), getElevationAt(vx + 1.8, vz), getElevationAt(vx - 1.8, vz), getElevationAt(vx, vz + 1.8), getElevationAt(vx, vz - 1.8));
          var fwdX = Math.sin(cYaw), fwdZ = Math.cos(cYaw);
          var rgtX = Math.cos(cYaw), rgtZ = -Math.sin(cYaw);
          var pitch = -Math.atan(cSl.dx * fwdX + cSl.dz * fwdZ);
          var roll  =  Math.atan(cSl.dx * rgtX + cSl.dz * rgtZ);

          dummy.position.set(vx, vy - 0.25, vz);
          dummy.rotation.order = "YXZ";
          dummy.rotation.set(pitch, cYaw, roll);
          var cSc = 0.94 + rand() * 0.16;
          dummy.scale.set(cSc, cSc * (0.95 + rand() * 0.18), cSc);
          dummy.updateMatrix();
          dummy.rotation.order = "XYZ";
          carMats.push(dummy.matrix.clone());
          carCols.push(carPalette[Math.floor(rand() * carPalette.length)]);
          if (colWorldHub && colWorldHub.addCircle) {
            colWorldHub.addCircle(vx + fwdX * 1.10 * cSc, vz + fwdZ * 1.10 * cSc, 1.02 * cSc, "vehicle");
            colWorldHub.addCircle(vx - fwdX * 1.10 * cSc, vz - fwdZ * 1.10 * cSc, 1.02 * cSc, "vehicle");
          }
        }

        // ------------------------------------------------------
        // 4. BANDERAS ONDEANDO EN LO ALTO DEL CERRO (3 a 5 banderas)
        // ------------------------------------------------------
        var nFlags = 3 + Math.floor(rand() * 3);
        for (var fl = 0; fl < nFlags; fl++) {
          var fAlong = (fl - (nFlags - 1) * 0.5) * 5.6 + (rand() - 0.5) * 2.5;
          var fLat   = roadHW + 7.5 + rand() * 12.0;
          var fx = nd.pos.x + nd.right.x * prefSide * fLat + nd.tan.x * fAlong;
          var fz = nd.pos.z + nd.right.z * prefSide * fLat + nd.tan.z * fAlong;
          if (!hasTileFn(fx, fz) || isTooCloseFn(fx, fz, 1.4) || isInRiverFn(fx, fz, 2.0) || !isDryFn(fx, fz, 0.55) || inWallZone(fx, fz, 1.4) || isInClearFn(fx, fz, 2.0, false) || !chkRoadClr(fx, fz, 1.8) || isNearRbFn(fx, fz, 24.0)) continue;
          var fy = getElevationAt(fx, fz) - 0.25;

          dummy.position.set(fx, fy - 0.25, fz);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          flagPoleMats.push(dummy.matrix.clone());
          if (colWorldHub && colWorldHub.addCircle) colWorldHub.addCircle(fx, fz, 0.22, "post");

          var fPivot = new THREE.Group();
          fPivot.position.set(fx, fy + 3.65, fz);
          var cloth = new THREE.Mesh(
            new THREE.BoxGeometry(1.22, 0.74, 0.04),
            new THREE.MeshStandardMaterial({ color: flagPalette[(hubCount + fl) % flagPalette.length], roughness: 0.72 })
          );
          cloth.position.x = 0.61;
          fPivot.add(cloth);
          fPivot.rotation.y = roadYaw + 0.4;
          group.add(fPivot);
          animatedFlags.push({ pivot: fPivot, baseYaw: fPivot.rotation.y, phase: rand() * 6.283 });
        }

        // ------------------------------------------------------
        // 5. FOGATA / ASADO CON HUMO ASCENDENTE EN LO ALTO DEL CERRO!
        // ------------------------------------------------------
        if (smokePlumes.length < 22) {
          var smLat = roadHW + 15.0 + rand() * 10.0;
          var smX = nd.pos.x + nd.right.x * prefSide * smLat + nd.tan.x * (rand() - 0.5) * 10.0;
          var smZ = nd.pos.z + nd.right.z * prefSide * smLat + nd.tan.z * (rand() - 0.5) * 10.0;
          if (!isTooCloseFn(smX, smZ, 3.0) && !isInRiverFn(smX, smZ, 3.0) && isDryFn(smX, smZ, 0.60) && !isInClearFn(smX, smZ, 2.8, false) && !isNearRbFn(smX, smZ, 28.0) && chkRoadClr(smX, smZ, 2.5)) {
            var smY = getElevationAt(smX, smZ);
            dummy.position.set(smX, smY + 0.05, smZ);
            dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            fireMats.push(dummy.matrix.clone());
            if (colWorldHub && colWorldHub.addCircle) colWorldHub.addCircle(smX, smZ, 0.72, "small_rock");

            var puffs = [];
            for (var sp = 0; sp < 4; sp++) {
              var sMat = smokeMatBase.clone();
              var spr = new THREE.Sprite(sMat);
              spr.position.set(smX, smY + 0.8 + sp * 2.2, smZ);
              group.add(spr);
              puffs.push({
                spr: spr,
                age: sp * 0.95,
                maxAge: 3.8,
                driftX: 0.55 + (rand() - 0.5) * 0.4,
                driftZ: 0.35 + (rand() - 0.5) * 0.4
              });
            }
            smokePlumes.push({ x: smX, y: smY + 0.4, z: smZ, puffs: puffs });
          }
        }

        hubCount++;
      }

      cursorDist += 285 + rand() * 115;
    }

    // Instanciar todos los elementos estáticos de hubs en poquísimos Draw Calls!
    var rmInst = makeInst(geos.rockMound, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, flatShading: true }), rockMoundMats, rockMoundCols);
    if (rmInst) group.add(rmInst);

    var igBody = makeInst(geos.iglooBody, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68, flatShading: true }), iglooMats, iglooCols);
    var igDoor = makeInst(geos.iglooDoor, new THREE.MeshStandardMaterial({ color: 0x161b24, roughness: 0.90 }), iglooMats);
    if (igBody) group.add(igBody, igDoor);

    var gPoles = makeInst(geos.gazeboPoles, new THREE.MeshStandardMaterial({ color: 0xd4dbe4, metalness: 0.55, roughness: 0.45 }), gazeboMats);
    var gRoofs = makeInst(geos.gazeboRoof,  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.65 }), gazeboMats, gazeboCols);
    if (gPoles) group.add(gPoles, gRoofs);

    var cBodies = makeInst(geos.carBody,   new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.28 }), carMats, carCols);
    var cGlass  = makeInst(geos.carGlass,  new THREE.MeshStandardMaterial({ color: 0x162232, roughness: 0.16, metalness: 0.72 }), carMats);
    var cWheels = makeInst(geos.carWheels, new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90 }), carMats);
    if (cBodies) group.add(cBodies, cGlass, cWheels);

    var fpInst = makeInst(geos.flagPole, new THREE.MeshStandardMaterial({ color: 0xcfd6e0, metalness: 0.55, roughness: 0.42 }), flagPoleMats);
    if (fpInst) group.add(fpInst);

    var fireInst = makeInst(geos.fireRing, new THREE.MeshStandardMaterial({ color: 0x3b2c22, emissive: 0xff5a1f, emissiveIntensity: 0.85, roughness: 0.9 }), fireMats);
    if (fireInst) group.add(fireInst);

    // v5.14 — Toda la multitud de hubs/campamentos usa esqueletos articulados CrowdRig!
    var hubCrowdLayer = (fans.length > 0 && window.CMR.CrowdRig)
      ? window.CMR.CrowdRig.createInstancedCrowd(fans, group, { includeUmbrellas: false })
      : null;

    console.log("[CMR ActivityHubs] Hubs=" + hubCount + " | Morros=" + rockMoundMats.length + " | Iglus=" + iglooMats.length + " | Carpas=" + gazeboMats.length + " | Fogatas=" + smokePlumes.length + " | Fans=" + fans.length);

    var animTime = 0;
    function update(dt, phys) {
      var stepDt = Math.min(0.05, dt || 0.016);
      animTime += stepDt;

      for (var f = 0; f < animatedFlags.length; f++) {
        var fl = animatedFlags[f];
        fl.pivot.rotation.y = fl.baseYaw + Math.sin(animTime * 4.8 + fl.phase) * 0.28;
      }

      // Animar humo ascendente de fogatas / asados en lo alto de los cerros!
      var px = phys ? phys.pos.x : 0, pz = phys ? phys.pos.z : 0;
      for (var sm = 0; sm < smokePlumes.length; sm++) {
        var pl = smokePlumes[sm];
        var sd2 = (pl.x - px) * (pl.x - px) + (pl.z - pz) * (pl.z - pz);
        var vis = (sd2 < 90000); // visible hasta 300m de distancia!
        for (var p = 0; p < pl.puffs.length; p++) {
          var pf = pl.puffs[p];
          pf.spr.visible = vis;
          if (!vis) continue;
          pf.age += stepDt;
          if (pf.age >= pf.maxAge) pf.age -= pf.maxAge;
          var t = pf.age / pf.maxAge;
          pf.spr.position.set(
            pl.x + pf.driftX * pf.age * 1.15 + Math.sin(animTime * 1.8 + p) * 0.45 * t,
            pl.y + pf.age * 3.1,
            pl.z + pf.driftZ * pf.age * 1.15
          );
          var sz = 1.6 + t * 5.8;
          pf.spr.scale.set(sz, sz, 1);
          pf.spr.material.opacity = Math.sin(t * Math.PI) * 0.44;
        }
      }

      if (hubCrowdLayer && window.CMR.CrowdRig && phys) {
        var vxA = (phys.vel && phys.vel.x) ? phys.vel.x : 0;
        var vzA = (phys.vel && phys.vel.z) ? phys.vel.z : 0;
        var spdA = phys.speedMs || Math.hypot(vxA, vzA);
        var rXA = -Math.cos(phys.heading || 0), rZA = Math.sin(phys.heading || 0);
        window.CMR.CrowdRig.animateCrowd(hubCrowdLayer, stepDt, px, pz, vxA, vzA, spdA, rXA, rZA, false, getElevationAt, { maxDistSq: 24025, allowFlee: true });
      }
    }

    return {
      update: update,
      stats: { hubs: hubCount, rockMounds: rockMoundMats.length, igloos: iglooMats.length, gazebos: gazeboMats.length, cars: carMats.length, fires: smokePlumes.length, fans: fans.length }
    };
  }

  window.CMR.ActivityHubsHD = {
    populate: populateActivityHubs
  };
})();
