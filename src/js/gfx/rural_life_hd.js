/* ==========================================================
   CMR 04 PRO v2 — Vida Rural & Tráfico Paralelo Bidireccional
   (100% Automático para TODOS los Tramos — InstancedMesh 60+ FPS!)
   1. Caminos Rurales Paralelos en zonas llanas/abiertas (25m–90m):
      - Detecta automáticamente tramos despejados de pendiente suave
        y suelo seco (`terrainY > waterLevel + 0.6m`) al costado de la
        pista principal (sin jamás cruzar ni invadir la ruta de rally!).
      - Genera caminos rurales secundarios de tierra o asfalto angosto
        pegados exactamente al relieve + casas rurales en rellanos planos
        + desvíos opcionales cerrados 10m antes de la pista con cinta
        de seguridad y comisario!
   2. Tráfico Civil Vivo en Ambos Sentidos (THREE.InstancedMesh):
      - Autos civiles low-poly circulando continuamente en doble mano
        por todos los caminos paralelos (solo 5 Draw Calls totales!).
      - En cada frame calcula la altura `Y` exacta (`getElevationAt`)
        e inclina cabeceo (`pitch`) y alabeo (`roll`) según la pendiente!
   3. Cruces secundarios controlados (10m antes del camino, suelo seco)
      y fauna rural (vacas y ovejas) detrás de las cercas.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var texCache = {};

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
    var g = new THREE.CylinderGeometry(rt, rb, h, seg || 8, 1);
    if (rz) g.rotateZ(rz);
    g.translate(tx || 0, ty || 0, tz || 0);
    return g;
  }

  var trafficGeoCache = null;
  function getTrafficCarGeos() {
    if (trafficGeoCache) return trafficGeoCache;
    // Carrocería sedán/rural low-poly con ruedas apoyadas exactas en y = 0.0
    var body = mergeGeos([
      makeBox(1.76, 0.58, 4.02, 0, 0.58, 0),
      makeBox(1.52, 0.09, 1.82, 0, 1.38, -0.14)
    ]);
    var glass = makeBox(1.50, 0.52, 1.84, 0, 1.10, -0.14);
    var wheels = mergeGeos([
      makeCyl(0.32, 0.32, 0.22, 8,  0.86, 0.32,  1.24, Math.PI / 2),
      makeCyl(0.32, 0.32, 0.22, 8, -0.86, 0.32,  1.24, Math.PI / 2),
      makeCyl(0.32, 0.32, 0.22, 8,  0.86, 0.32, -1.24, Math.PI / 2),
      makeCyl(0.32, 0.32, 0.22, 8, -0.86, 0.32, -1.24, Math.PI / 2)
    ]);
    var headlights = mergeGeos([
      makeBox(0.32, 0.16, 0.06,  0.58, 0.62, 2.02),
      makeBox(0.32, 0.16, 0.06, -0.58, 0.62, 2.02)
    ]);
    var taillights = mergeGeos([
      makeBox(0.36, 0.16, 0.06,  0.58, 0.64, -2.02),
      makeBox(0.36, 0.16, 0.06, -0.58, 0.64, -2.02)
    ]);
    trafficGeoCache = {
      body: body, glass: glass, wheels: wheels,
      headlights: headlights, taillights: taillights
    };
    return trafficGeoCache;
  }

  function getSideRoadSet(countryId, isNarrowTarmac) {
    var surfKind = isNarrowTarmac ? "tarmac" : ((countryId === "sweden") ? "snow" : "dirt");
    if (window.CMR.Textures && window.CMR.Textures.createSecondaryRoadSet) {
      return window.CMR.Textures.createSecondaryRoadSet(countryId, surfKind);
    }
    var key = "srd_" + countryId + "_" + surfKind;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = isNarrowTarmac ? "#3f444c" : "#8c6e4b";
    ctx.fillRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = { map: tex, normalMap: null, normalScale: 0.6, roughness: 0.94, skirtHex: 0x5c6e3c };
    return texCache[key];
  }

  function getSafetyTapeTex() {
    if (texCache.tape) return texCache.tape;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 32;
    var ctx = c.getContext("2d");
    for (var x = 0; x < 128; x += 32) {
      ctx.fillStyle = ((x / 32) % 2 === 0) ? "#e62424" : "#f5f7fa";
      ctx.fillRect(x, 0, 32, 32);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.encoding = THREE.sRGBEncoding;
    texCache.tape = tex;
    return tex;
  }

  // Auto civil low-poly para cruces secundarios con luces de freno funcionales
  function createCivilianCar(isPickup, bodyHex) {
    var root = new THREE.Group();
    var bodyMat  = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.42, metalness: 0.28 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x162232, roughness: 0.16, metalness: 0.72 });
    var darkMat  = new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.88 });
    var headMat  = new THREE.MeshBasicMaterial({ color: 0xfff3cc });
    var brakeMat = new THREE.MeshBasicMaterial({ color: 0x661010 });

    var low = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.58, 3.95), bodyMat);
    low.position.y = 0.56;
    root.add(low);

    if (isPickup) {
      var cab = new THREE.Mesh(new THREE.BoxGeometry(1.60, 0.62, 1.38), glassMat);
      cab.position.set(0, 1.12, 0.25);
      var roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 1.36), bodyMat);
      roof.position.set(0, 1.44, 0.25);
      var bed = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.45), darkMat);
      bed.position.set(0, 0.86, -1.18);
      root.add(cab, roof, bed);
    } else {
      var cab2 = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.54, 1.92), glassMat);
      cab2.position.set(0, 1.08, -0.15);
      var roof2 = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.07, 1.72), bodyMat);
      roof2.position.set(0, 1.36, -0.15);
      root.add(cab2, roof2);
    }

    var hlL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.06), headMat); hlL.position.set( 0.58, 0.62, 1.98);
    var hlR = hlL.clone(); hlR.position.x = -0.58;
    var tlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.06), brakeMat); tlL.position.set( 0.58, 0.64, -1.98);
    var tlR = tlL.clone(); tlR.position.x = -0.58;
    root.add(hlL, hlR, tlL, tlR);

    var wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10); wGeo.rotateZ(Math.PI / 2);
    var wPos = [[0.84, 0.32, 1.24], [-0.84, 0.32, 1.24], [0.84, 0.32, -1.24], [-0.84, 0.32, -1.24]];
    for (var i = 0; i < wPos.length; i++) {
      var wm = new THREE.Mesh(wGeo, darkMat); wm.position.set(wPos[i][0], wPos[i][1], wPos[i][2]);
      root.add(wm);
    }

    return { root: root, brakeMat: brakeMat };
  }

  // Comisario de cruce articulado (CrowdRig v5.14: cadera, rodillas, torso, cabeza, hombros y codos!)
  function createJunctionMarshal(isWinter) {
    var actor = (window.CMR.CrowdRig && window.CMR.CrowdRig.createArticulatedActor)
      ? window.CMR.CrowdRig.createArticulatedActor({
          pantsHex: 0x1e2533, vestHex: 0xe2ff1a, vestEmissive: 0x3b4400,
          sleeveHex: 0x202736, skinHex: 0xf0c49a, hatHex: 0x181c24
        })
      : null;
    if (!actor) return { root: new THREE.Group(), actor: null };

    var darkMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.8 });
    var stick = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 5), darkMat);
    stick.position.set(0, -0.24, 0.02);
    var stopDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 8), new THREE.MeshBasicMaterial({ color: 0xe62424 }));
    stopDisc.rotation.x = Math.PI / 2;
    stopDisc.position.set(0, -0.46, 0.02);
    actor.armR.hand.add(stick, stopDisc);
    return { root: actor.root, actor: actor };
  }

  // v5.20 — Fauna regional orgánica esculpida (cero cajas!) adaptada a los 11 países
  function createFarmAnimal(kind, shared) {
    var root = new THREE.Group();
    var bodyGroup = new THREE.Group();
    root.add(bodyGroup);
    var legs = [];

    if (kind === "cow" || kind === "highland") {
      // v5.33 — Vaca aerodinámica estilizada con pecho/grupa modelados, cuello fluido y patas encastradas al torso + pezuñas al suelo!
      var bMat = (kind === "highland") ? shared.redBrownMat : shared.whiteMat;
      var torsoC = new THREE.Mesh(shared.sphereGeo, bMat); torsoC.scale.set(0.68, 0.64, 1.56); torsoC.position.set(0, 0.96, 0.0);
      var chestC = new THREE.Mesh(shared.sphereGeo, bMat); chestC.scale.set(0.60, 0.56, 0.72); chestC.position.set(0, 0.94, 0.44);
      var rumpC  = new THREE.Mesh(shared.sphereGeo, bMat); rumpC.scale.set(0.62, 0.58, 0.72);  rumpC.position.set(0, 0.98, -0.44);
      var neckC  = new THREE.Mesh(shared.neckGeo, bMat);   neckC.scale.set(1.45, 1.05, 1.55);  neckC.position.set(0, 1.08, 0.76); neckC.rotation.x = 0.68;
      var head   = new THREE.Mesh(shared.sphereGeo, bMat); head.scale.set(0.34, 0.32, 0.48);   head.position.set(0, 1.15, 0.98); head.rotation.x = 0.22;
      var snout  = new THREE.Mesh(shared.sphereGeo, kind === "highland" ? shared.darkMat : shared.pinkMat); snout.scale.set(0.28, 0.20, 0.22); snout.position.set(0, 1.06, 1.18);
      var earCL  = new THREE.Mesh(shared.sphereGeo, kind === "highland" ? shared.redBrownMat : shared.darkMat); earCL.scale.set(0.22, 0.09, 0.12); earCL.position.set( 0.22, 1.24, 0.92); earCL.rotation.z = 0.25;
      var earCR  = earCL.clone(); earCR.position.x = -0.22; earCR.rotation.z = -0.25;
      var tailC  = new THREE.Mesh(shared.tailGeo, bMat); tailC.scale.set(0.75, 0.62, 0.75); tailC.position.set(0, 0.80, -0.82); tailC.rotation.x = 0.28;
      bodyGroup.add(torsoC, chestC, rumpC, neckC, head, snout, earCL, earCR, tailC);
      if (kind === "cow") {
        var sp1 = new THREE.Mesh(shared.sphereGeo, shared.darkMat); sp1.scale.set(0.70, 0.44, 0.54); sp1.position.set(0.02, 1.02, 0.22);
        var sp2 = new THREE.Mesh(shared.sphereGeo, shared.darkMat); sp2.scale.set(0.66, 0.38, 0.46); sp2.position.set(-0.02, 0.98, -0.36);
        bodyGroup.add(sp1, sp2);
        for (var ch = -1; ch <= 1; ch += 2) {
          var cHorn = new THREE.Mesh(shared.hornGeo, shared.antlerMat);
          cHorn.scale.set(0.75, 0.65, 0.75);
          cHorn.position.set(ch * 0.16, 1.32, 0.94); cHorn.rotation.set(-0.25, 0, -ch * 0.65);
          bodyGroup.add(cHorn);
        }
      } else {
        for (var hh = -1; hh <= 1; hh += 2) {
          var hornH = new THREE.Mesh(shared.hornGeo, shared.antlerMat);
          hornH.position.set(hh * 0.22, 1.32, 0.94); hornH.rotation.z = -hh * 1.05;
          bodyGroup.add(hornH);
        }
      }
      // Patas nacen DENTRO de hombro/cadera (y=0.84) y bajan hasta y=-0.04 con pezuñas oscuras apoyadas 100% en tierra!
      var lPos = [[0.22, 0.84, 0.48], [-0.22, 0.84, 0.48], [0.22, 0.84, -0.46], [-0.22, 0.84, -0.46]];
      for (var i = 0; i < 4; i++) {
        var lg = new THREE.Group(); lg.position.set(lPos[i][0], lPos[i][1], lPos[i][2]);
        var legMatUse = (kind === "highland" || i % 2 !== 0) ? (kind === "highland" ? shared.redBrownMat : shared.darkMat) : shared.whiteMat;
        var lm = new THREE.Mesh(shared.cowLegGeo, legMatUse);
        lm.position.y = -0.42;
        var hoof = new THREE.Mesh(shared.hoofGeo, shared.darkMat);
        hoof.position.y = -0.84;
        lg.add(lm, hoof); bodyGroup.add(lg); legs.push(lg);
      }
    } else if (kind === "kangaroo") {
      var kBody = new THREE.Mesh(shared.sphereGeo, shared.outbackMat); kBody.scale.set(0.46, 0.78, 1.05); kBody.position.set(0, 0.94, 0); kBody.rotation.x = -0.52;
      var kNeck = new THREE.Mesh(shared.neckGeo, shared.outbackMat); kNeck.position.set(0, 1.38, 0.34); kNeck.rotation.x = 0.16;
      var kHead = new THREE.Mesh(shared.sphereGeo, shared.outbackMat); kHead.scale.set(0.24, 0.22, 0.40); kHead.position.set(0, 1.56, 0.44);
      var kTail = new THREE.Mesh(shared.tailGeo, shared.outbackMat); kTail.position.set(0, 0.66, -0.78); kTail.rotation.x = 1.25;
      var kEarL = new THREE.Mesh(shared.hornGeo, shared.outbackMat); kEarL.position.set( 0.09, 1.72, 0.38); kEarL.rotation.z = -0.18;
      var kEarR = kEarL.clone(); kEarR.position.x = -0.09; kEarR.rotation.z = 0.18;
      bodyGroup.add(kBody, kNeck, kHead, kTail, kEarL, kEarR);
      var kPos = [[0.14, 1.08, 0.26, 0.32], [-0.14, 1.08, 0.26, 0.32], [0.18, 0.68, -0.18, 0.68], [-0.18, 0.68, -0.18, 0.68]];
      for (var ki = 0; ki < 4; ki++) {
        var klg = new THREE.Group(); klg.position.set(kPos[ki][0], kPos[ki][1], kPos[ki][2]);
        var klm = new THREE.Mesh(ki < 2 ? shared.sheepLegGeo : shared.deerLegGeo, shared.outbackMat);
        klm.position.y = -kPos[ki][3] * 0.5; klg.add(klm); bodyGroup.add(klg); legs.push(klg);
      }
    } else if (kind === "deer" || kind === "reindeer" || kind === "elk" || kind === "guanaco" || kind === "goat") {
      var dMat = (kind === "reindeer") ? shared.reindeerMat : ((kind === "guanaco") ? shared.outbackMat : ((kind === "goat") ? shared.goatMat : shared.deerMat));
      var scH = (kind === "elk") ? 1.22 : ((kind === "goat") ? 0.78 : 1.0);
      var dBody = new THREE.Mesh(shared.sphereGeo, dMat); dBody.scale.set(0.46 * scH, 0.58 * scH, 1.38 * scH); dBody.position.set(0, 0.96 * scH, 0);
      var dNeck = new THREE.Mesh(shared.neckGeo, dMat); dNeck.scale.set(scH, (kind === "guanaco" ? 1.45 : 1.0) * scH, scH); dNeck.position.set(0, 1.26 * scH, 0.56 * scH); dNeck.rotation.x = 0.28;
      var dHead = new THREE.Mesh(shared.sphereGeo, kind === "guanaco" ? shared.darkMat : dMat); dHead.scale.set(0.24 * scH, 0.24 * scH, 0.44 * scH); dHead.position.set(0, (kind === "guanaco" ? 1.66 : 1.48) * scH, 0.72 * scH);
      bodyGroup.add(dBody, dNeck, dHead);
      if (kind === "deer" || kind === "reindeer" || kind === "elk" || kind === "goat") {
        for (var da = -1; da <= 1; da += 2) {
          var ant = new THREE.Mesh(shared.hornGeo, kind === "goat" ? shared.darkMat : shared.antlerMat);
          ant.scale.setScalar((kind === "elk") ? 1.65 : 1.1);
          ant.position.set(da * 0.14 * scH, 1.68 * scH, 0.68 * scH);
          ant.rotation.set(kind === "goat" ? -0.65 : -0.2, 0, -da * 0.38);
          bodyGroup.add(ant);
        }
      }
      var dPos = [[0.16 * scH, 0.72 * scH, 0.44 * scH], [-0.16 * scH, 0.72 * scH, 0.44 * scH], [0.16 * scH, 0.72 * scH, -0.44 * scH], [-0.16 * scH, 0.72 * scH, -0.44 * scH]];
      for (var di = 0; di < 4; di++) {
        var dlg = new THREE.Group(); dlg.position.set(dPos[di][0], dPos[di][1], dPos[di][2]);
        var dlm = new THREE.Mesh(shared.deerLegGeo, dMat); dlm.scale.setScalar(scH);
        dlm.position.y = -0.36 * scH; dlg.add(dlm); bodyGroup.add(dlg); legs.push(dlg);
      }
    } else {
      // Oveja lanosa redondeada (Gales / España / Grecia / Outback)
      var wool = new THREE.Mesh(shared.sphereGeo, shared.woolMat); wool.scale.set(0.58, 0.50, 0.92); wool.position.set(0, 0.64, 0);
      var sHead = new THREE.Mesh(shared.sphereGeo, shared.darkMat); sHead.scale.set(0.28, 0.28, 0.36); sHead.position.set(0, 0.78, 0.54);
      bodyGroup.add(wool, sHead);
      var sPos = [[0.18, 0.40, 0.28], [-0.18, 0.40, 0.28], [0.18, 0.40, -0.28], [-0.18, 0.40, -0.28]];
      for (var j = 0; j < 4; j++) {
        var slg = new THREE.Group(); slg.position.set(sPos[j][0], sPos[j][1], sPos[j][2]);
        var slm = new THREE.Mesh(shared.sheepLegGeo, shared.darkMat); slm.position.y = -0.20; slg.add(slm); bodyGroup.add(slg); legs.push(slg);
      }
    }
    return { root: root, bodyGroup: bodyGroup, legs: legs, isHopper: (kind === "kangaroo") };
  }

  // ==========================================================
  // POBLADO DE CAMINOS PARALELOS + TRÁFICO VIVO + CRUCES & FAUNA
  // ==========================================================
  function populateRuralLife(group, pts, totalLength, country, roadHW, getElevationAt, isClearOfRoad, rand, opts) {
    opts = opts || {};
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var isInRbFn     = opts.isInRoundabout || function () { return false; };
    var isNearRbFn   = opts.isNearRoundabout || function () { return false; };
    var ruralBldgTex = (window.CMR.Textures && window.CMR.Textures.createBuildingTextureSet)
      ? window.CMR.Textures.createBuildingTextureSet(country.id)
      : null;
    var isInRiverFn  = opts.isInBridgeRiver || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var isDryFn      = opts.isDryGround || function () { return true; };
    var reserveClear = opts.reserveClearZone || function () {};
    var isInClearFn  = opts.isInClearZone || function () { return false; };
    var regRoadExcl  = opts.registerRoadExclusion || function () {};
    var chkRoadClr   = opts.checkRoadClearance || function () { return true; };
    var inWallZone   = opts.isInWallZone || function () { return false; };
    var regOpening   = opts.registerRoadOpening || function () {};
    var inOpeningFn  = opts.isInRoadOpening || function () { return false; };
    var MAX_SLOPE    = 0.12;
    var colWorldRef  = window.CMR.CollisionWorld || null;
    var rBarrelMats  = [], rBarricadeMats = [], rConeMats = [];
    var skirtPos = [], skirtIdx = [], skvc = 0;
    var rFencePostMats = [], rFenceRailMats = [];
    var boothBaseMats = [], boothRoofMats = [], boothFoundMats = [];

    // v5.30 — Calzada baja pegada al relieve natural (terreno validado suave <=16%, cero paredes beige ni rampas flotantes!)
    function append3DRoadRow(bufPos, bufUvs, bufIdx, vcRef, prevRow, lx, lz, cx, cz, rx, rz, dirX, dirZ, uV, lift, forceEdgeY) {
      var sxL = lx - (cx - lx) * 0.24, szL = lz - (cz - lz) * 0.24;
      var sxR = rx + (rx - cx) * 0.24, szR = rz + (rz - cz) * 0.24;
      var yL, yC, yR;
      if (forceEdgeY !== null && forceEdgeY !== undefined) {
        yL = forceEdgeY;
        yC = forceEdgeY + 0.015;
        yR = forceEdgeY;
      } else {
        var gL = getElevationAt(lx, lz);
        var gC = getElevationAt(cx, cz);
        var gR = getElevationAt(rx, rz);
        // Sigue exactamente el relieve suave del terreno sin levantar plataformas artificiales!
        yL = gL + lift;
        yC = Math.max(gC, 0.5 * (gL + gR)) + lift + 0.025;
        yR = gR + lift;
      }
      var ySkL = getElevationAt(sxL, szL) - 0.20;
      var ySkR = getElevationAt(sxR, szR) - 0.20;

      var cur = { lx: lx, ly: yL, lz: lz, cx: cx, cy: yC, cz: cz, rx: rx, ry: yR, rz: rz, sxL: sxL, ySkL: ySkL, szL: szL, sxR: sxR, ySkR: ySkR, szR: szR, uV: uV };
      if (prevRow) {
        var rHWSeg = Math.hypot(rx - lx, rz - lz) * 0.5;
        regRoadExcl(prevRow.cx, prevRow.cz, cur.cx, cur.cz, rHWSeg, 3.6);
        var v0 = vcRef.v;
        bufPos.push(
          prevRow.lx, prevRow.ly, prevRow.lz,  prevRow.cx, prevRow.cy, prevRow.cz,  prevRow.rx, prevRow.ry, prevRow.rz,
          cur.lx,     cur.ly,     cur.lz,      cur.cx,     cur.cy,     cur.cz,      cur.rx,     cur.ry,     cur.rz
        );
        bufUvs.push(
          0.0, prevRow.uV,  0.5, prevRow.uV,  1.0, prevRow.uV,
          0.0, cur.uV,      0.5, cur.uV,      1.0, cur.uV
        );
        bufIdx.push(
          v0, v0 + 1, v0 + 3,  v0 + 1, v0 + 4, v0 + 3,
          v0 + 1, v0 + 2, v0 + 4,  v0 + 2, v0 + 5, v0 + 4
        );
        vcRef.v += 6;

        // Reborde sutil enterrado -20cm en el pasto (oculta el borde sin crear paredes verticales!)
        skirtPos.push(
          prevRow.sxL, prevRow.ySkL, prevRow.szL,  prevRow.lx, prevRow.ly, prevRow.lz,
          cur.sxL,     cur.ySkL,     cur.szL,      cur.lx,     cur.ly,     cur.lz
        );
        skirtIdx.push(skvc, skvc + 1, skvc + 2, skvc + 1, skvc + 3, skvc + 2);
        skvc += 4;

        skirtPos.push(
          prevRow.rx, prevRow.ry, prevRow.rz,  prevRow.sxR, prevRow.ySkR, prevRow.szR,
          cur.rx,     cur.ry,     cur.rz,      cur.sxR,     cur.ySkR,     cur.szR
        );
        skirtIdx.push(skvc, skvc + 1, skvc + 2, skvc + 1, skvc + 3, skvc + 2);
        skvc += 4;
      }
      return cur;
    }

    function addRusticFenceSpan(x0, z0, x1, z1) {
      var len = Math.hypot(x1 - x0, z1 - z0);
      if (len < 1.2 || len > 12.0) return;
      var y0 = getElevationAt(x0, z0);
      var y1 = getElevationAt(x1, z1);
      var mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5;
      var my = (y0 + y1) * 0.5;
      var yaw = Math.atan2(x1 - x0, z1 - z0);
      dummy.position.set(x0, y0 + 0.48, z0);
      dummy.rotation.set(0, yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      rFencePostMats.push(dummy.matrix.clone());
      // 2 travesaños horizontales de madera rústica (estilo foto objetivo!)
      dummy.position.set(mx, my + 0.78, mz);
      dummy.rotation.set(0, yaw, 0); dummy.scale.set(1, 1, len); dummy.updateMatrix();
      rFenceRailMats.push(dummy.matrix.clone());
      dummy.position.set(mx, my + 0.44, mz);
      dummy.updateMatrix();
      rFenceRailMats.push(dummy.matrix.clone());
      if (colWorldRef && colWorldRef.addSegment) colWorldRef.addSegment(x0, z0, x1, z1, 0.24, "wood");
    }
    var tapeMgr      = opts.tapeManager || null;
    var isWinter     = (country.id === "sweden") || (opts.defaultWeather === "snowfall");
    var isTarmacCtry = (country.id === "spain" || country.id === "monaco" || country.id === "japan" || country.id === "germany");

    var civilianCars = [];
    var junctionMarshals = [];
    var animals = [];
    var parallelRoads = [];
    var parallelCars = [];

    var roadPos = [], roadUvs = [], roadIdx = [], rvc = 0;
    var parRoadPos = [], parRoadUvs = [], parRoadIdx = [], prvc = 0;
    var tapePos = [], tapeUvs = [], tapeIdx = [], tvc = 0;
    var stakeMats = [];
    var dummy = new THREE.Object3D();

    var civColors = [0xdce2ea, 0x245294, 0xb82828, 0x2e6b3a, 0xd49a28, 0x475569, 0xf1f5f9, 0x7c2d12, 0x1d4ed8];

    function getSlopeMag(x, z, r) {
      var d = r || 3.5;
      var yPx = getElevationAt(x + d, z), yNx = getElevationAt(x - d, z);
      var yPz = getElevationAt(x, z + d), yNz = getElevationAt(x, z - d);
      return Math.hypot((yPx - yNx) / (2 * d), (yPz - yNz) / (2 * d));
    }

    // v5.32 — Casa rural con GARAGE ADJUNTO (abierto con auto ocasional adentro!) + ENTRADA PARTICULAR conectada al camino!
    function appendDrivewayStrip(x0, z0, x1, z1, halfW, endEdgeY) {
      var dist = Math.hypot(x1 - x0, z1 - z0);
      if (dist < 1.8 || dist > 32.0) return false;
      var ux = (x1 - x0) / dist, uz = (z1 - z0) / dist;
      var px = uz, pz = -ux;
      var steps = Math.max(3, Math.round(dist / 2.2));
      var stepL = dist / steps;
      var y0 = getElevationAt(x0, z0);
      var prevY = y0;
      for (var cs = 1; cs <= steps; cs++) {
        var f = cs / steps;
        var qx = x0 + (x1 - x0) * f, qz = z0 + (z1 - z0) * f;
        if (!hasTileFn(qx, qz) || !isDryFn(qx, qz, 0.30)) return false;
        var qy = (cs === steps && endEdgeY !== undefined && endEdgeY !== null) ? endEdgeY : getElevationAt(qx, qz);
        if (Math.abs(qy - prevY) / stepL > MAX_SLOPE) return false;
        prevY = qy;
      }
      var dwVc = { v: rvc };
      var prevDw = null;
      for (var ds = 0; ds <= steps; ds++) {
        var df = ds / steps;
        var cx = x0 + (x1 - x0) * df, cz = z0 + (z1 - z0) * df;
        var wDw = (ds === steps) ? (halfW + 0.65) : halfW;
        var isLast = (ds === steps && endEdgeY !== undefined && endEdgeY !== null);
        prevDw = append3DRoadRow(
          roadPos, roadUvs, roadIdx, dwVc, prevDw,
          cx - px * wDw, cz - pz * wDw, cx, cz, cx + px * wDw, cz + pz * wDw,
          ux, uz, ds * 0.42, isLast ? 0.015 : 0.065, isLast ? (endEdgeY + 0.015) : null
        );
      }
      rvc = dwVc.v;
      regRoadExcl(x0, z0, x1, z1, halfW, 3.5);
      return true;
    }

    function tryBuildRuralHouse(hx, hz, yaw, targetRoadX, targetRoadZ, targetEdgeY) {
      if (!hasTileFn(hx, hz) || !isClearOfRoad(hx, hz, roadHW + 12.0) || !isDryFn(hx, hz, 0.60)) return false;
      if (!chkRoadClr(hx, hz, 3.2)) return false;
      var sY = Math.sin(yaw), cY = Math.cos(yaw);
      // Revisar las 6 esquinas incluyendo la extensión del garage (+7.4m) -> CERO casas ni garages flotando!
      var ptsH = [[7.4, 3.2], [4.2, 3.2], [-4.2, 3.2], [7.4, -3.2], [4.2, -3.2], [-4.2, -3.2]];
      var minY = getElevationAt(hx, hz), maxY = minY;
      for (var k = 0; k < ptsH.length; k++) {
        var cx = hx + ptsH[k][0] * cY + ptsH[k][1] * sY;
        var cz = hz - ptsH[k][0] * sY + ptsH[k][1] * cY;
        if (!hasTileFn(cx, cz) || !isDryFn(cx, cz, 0.45)) return false;
        var yK = getElevationAt(cx, cz);
        if (yK < minY) minY = yK;
        if (yK > maxY) maxY = yK;
      }
      if ((maxY - minY) > 1.35) return false;

      // Verificar primero si tiene acceso vial válido (driveway <= 12%) antes de colocar la casa!
      var frontX = hx + sY * 3.4, frontZ = hz + cY * 3.4;
      if (targetRoadX !== undefined && targetRoadZ !== undefined) {
        if (!appendDrivewayStrip(frontX, frontZ, targetRoadX, targetRoadZ, 1.85, targetEdgeY)) {
          return false;
        }
      }

      var house = new THREE.Group();
      house.position.set(hx, maxY + 0.05, hz);
      house.rotation.y = yaw;
      var hFound = new THREE.Mesh(new THREE.BoxGeometry(8.2, 4.2, 6.4), new THREE.MeshStandardMaterial({
        map: ruralBldgTex ? ruralBldgTex.foundationMap : null,
        normalMap: ruralBldgTex ? ruralBldgTex.foundationNormalMap : null,
        color: ruralBldgTex ? 0xffffff : 0x5c5b57, roughness: 0.95
      }));
      hFound.position.y = -2.05;
      var hWallMat = new THREE.MeshStandardMaterial({
        map: ruralBldgTex ? ruralBldgTex.wallMap : null,
        color: 0xffffff, roughness: 0.88
      });
      var hWall = new THREE.Mesh(new THREE.BoxGeometry(7.6, 4.0, 5.8), hWallMat);
      hWall.position.y = 2.0;
      var hRoofOrigHex = isWinter ? 0xdce8f5 : 0xffffff;
      var hRoofMat = new THREE.MeshStandardMaterial({
        map: ruralBldgTex ? ruralBldgTex.roofMap : null,
        color: hRoofOrigHex, roughness: 0.85
      });
      hRoofMat.userData = { ruralWeather: "roof", origHex: hRoofOrigHex };
      var hRoof = new THREE.Mesh(new THREE.ConeGeometry(6.0, 2.6, 4), hRoofMat);
      hRoof.position.y = 5.2; hRoof.rotation.y = Math.PI / 4;
      house.add(hFound, hWall, hRoof);

      // Garage lateral adjunto con cimiento sólido enterrado -6.2m + platea de hormigón bajo el auto (0% flotación!)
      var garOpen = rand() < 0.55;
      var foundMatG = new THREE.MeshStandardMaterial({
        map: ruralBldgTex ? ruralBldgTex.foundationMap : null,
        color: ruralBldgTex ? 0xffffff : 0x5c5b57, roughness: 0.95
      });
      var gFound = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.2, 5.6), foundMatG);
      gFound.position.set(5.4, -2.05, -0.2);
      var gBay = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.0, 5.2), hWallMat);
      gBay.position.set(5.4, 1.5, -0.2);
      var gRoof = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 5.6), hRoofMat);
      gRoof.position.set(5.4, 3.12, -0.2);
      var gDoorMat = new THREE.MeshStandardMaterial({ color: garOpen ? 0x11151c : 0xd8dce2, roughness: garOpen ? 0.98 : 0.72 });
      var gDoor = new THREE.Mesh(new THREE.BoxGeometry(2.75, 2.25, 0.14), gDoorMat);
      gDoor.position.set(5.4, 1.15, 2.42);
      house.add(gFound, gBay, gRoof, gDoor);
      if (garOpen) {
        var gApron = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.2, 4.0), foundMatG);
        gApron.position.set(5.4, -1.58, 4.2);
        house.add(gApron);
        var shutter = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.34, 0.22), new THREE.MeshStandardMaterial({ color: 0x9aa3ae, roughness: 0.6 }));
        shutter.position.set(5.4, 2.38, 2.48);
        house.add(shutter);
        // v5.37 — Garages abiertos limpios sin autos-caja!
      }

      group.add(house);
      if (window.CMR.CollisionWorld) window.CMR.CollisionWorld.addCircle(hx, hz, 4.4, "building");
      reserveClear(hx, hz, 6.8, 9.8);
      return true;
    }

    function addSafetyBarrier(ax, az, bx, bz, marshalX, marshalZ, marshalYaw) {
      var by1 = getElevationAt(ax, az) + 0.09;
      var by2 = getElevationAt(bx, bz) + 0.09;
      if (!isDryFn(ax, az, 0.30) || !isDryFn(bx, bz, 0.30)) return;
      var midBx = (ax + bx) * 0.5, midBz = (az + bz) * 0.5;
      var barYaw = Math.atan2(bx - ax, bz - az) + Math.PI * 0.5;
      var midBy = Math.max(getElevationAt(midBx, midBz), 0.5 * (by1 + by2)) + 0.09;
      dummy.position.set(ax, by1 + 0.54, az); dummy.rotation.set(0, barYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      rBarrelMats.push(dummy.matrix.clone());
      dummy.position.set(bx, by2 + 0.54, bz); dummy.updateMatrix();
      rBarrelMats.push(dummy.matrix.clone());
      dummy.position.set(midBx, midBy + 0.74, midBz); dummy.rotation.set(0, barYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      rBarricadeMats.push(dummy.matrix.clone());
      var fDirX = Math.sin(marshalYaw), fDirZ = Math.cos(marshalYaw);
      var cAx = ax - fDirX * 1.15, cAz = az - fDirZ * 1.15;
      var cBx = bx - fDirX * 1.15, cBz = bz - fDirZ * 1.15;
      dummy.position.set(cAx, getElevationAt(cAx, cAz) + 0.43, cAz); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      rConeMats.push(dummy.matrix.clone());
      dummy.position.set(cBx, getElevationAt(cBx, cBz) + 0.43, cBz); dummy.updateMatrix();
      rConeMats.push(dummy.matrix.clone());
      if (colWorldRef) colWorldRef.addSegment(ax, az, bx, bz, 0.72, "roadblock");
      if (tapeMgr && tapeMgr.addTapeSegment) {
        tapeMgr.addTapeSegment(ax, by1, az, bx, by2, bz);
      } else {
        dummy.position.set(ax, by1 + 0.35, az); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        stakeMats.push(dummy.matrix.clone());
        dummy.position.set(bx, by2 + 0.35, bz); dummy.updateMatrix();
        stakeMats.push(dummy.matrix.clone());
        tapePos.push(ax, by1 + 0.84, az, ax, by1 + 0.99, az, bx, by2 + 0.84, bz, bx, by2 + 0.99, bz);
        tapeUvs.push(0, 0, 0, 1, 3.0, 0, 3.0, 1);
        tapeIdx.push(tvc, tvc + 1, tvc + 2, tvc + 1, tvc + 3, tvc + 2);
        tvc += 4;
      }
      if (hasTileFn(marshalX, marshalZ) && isDryFn(marshalX, marshalZ, 0.55) && isClearOfRoad(marshalX, marshalZ, roadHW + 4.5)) {
        var jMar = createJunctionMarshal(isWinter);
        jMar.root.position.set(marshalX, getElevationAt(marshalX, marshalZ), marshalZ);
        jMar.root.rotation.y = marshalYaw;
        group.add(jMar.root);
        junctionMarshals.push({ actor: jMar, x: marshalX, z: marshalZ, phase: rand() * 6.28 });
      }
    }

    // --------------------------------------------------------
    // 1. CAMINOS RURALES PARALELOS EN ZONAS ABIERTAS (25m–90m)
    //    CON TRÁFICO VIVO BIDIRECCIONAL EN `InstancedMesh` (60+ FPS!)
    // --------------------------------------------------------
    var maxParRoads = 2;
    var scanStep = 4; // ~16.8m entre nodos candidatos
    var candidateLats = [34, 48, 64, 78];

    function buildParallelRoadsOnSide(side) {
      var curChain = [];
      var curAnchorNodes = [];
      var chosenLat = 44;

      function flushChain() {
        if (parallelRoads.length >= maxParRoads) { curChain = []; curAnchorNodes = []; return; }
        if (curChain.length < 7) { curChain = []; curAnchorNodes = []; return; }

        // Limitar cada camino paralelo a un segmento orgánico de máx ~26 puntos (~440m)
        var ctrl = curChain.slice(0, 26);
        var anchors = curAnchorNodes.slice(0, 26);
        var curveP = new THREE.CatmullRomCurve3(ctrl, false, "centripetal", 0.5);
        var lenP = curveP.getLength();
        if (lenP < 175) { curChain = []; curAnchorNodes = []; return; }

        var nSamp = Math.max(56, Math.min(180, Math.round(lenP / 2.4)));
        var samplesP = [];
        var minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (var s = 0; s <= nSamp; s++) {
          var u = s / nSamp;
          var pt = curveP.getPointAt(u);
          var tn = curveP.getTangentAt(u);
          var tXZ = Math.hypot(tn.x, tn.z) + 1e-6;
          var tx = tn.x / tXZ, tz = tn.z / tXZ;
          var rx = -tz, rz = tx;
          var yExact = getElevationAt(pt.x, pt.z);
          if (pt.x < minX) minX = pt.x; if (pt.x > maxX) maxX = pt.x;
          if (pt.z < minZ) minZ = pt.z; if (pt.z > maxZ) maxZ = pt.z;
          samplesP.push({ x: pt.x, y: yExact, z: pt.z, tx: tx, tz: tz, rx: rx, rz: rz });
        }

        // Verificar que la curva suavizada no toque la pista principal ni entre al agua!
        var safeRibbon = true;
        var prHW = 3.15;
        for (var chk = 0; chk < samplesP.length; chk += 2) {
          var sp = samplesP[chk];
          if (!isClearOfRoad(sp.x, sp.z, roadHW + 18.0) || !isDryFn(sp.x, sp.z, 0.55) || isInRiverFn(sp.x, sp.z, 3.0)) {
            safeRibbon = false; break;
          }
          // Validar pendiente longitudinal <= 12% y transversal <= 10% (CERO rampas verticales ni desniveles!)
          var gPL = getElevationAt(sp.x - sp.rx * prHW, sp.z - sp.rz * prHW);
          var gPR = getElevationAt(sp.x + sp.rx * prHW, sp.z + sp.rz * prHW);
          if (Math.abs(gPR - gPL) / (prHW * 2.0) > 0.10) { safeRibbon = false; break; }
          if (chk >= 2) {
            var spPrev = samplesP[chk - 2];
            var segD = Math.hypot(sp.x - spPrev.x, sp.z - spPrev.z) + 1e-4;
            if (Math.abs(sp.y - spPrev.y) / segD > MAX_SLOPE) { safeRibbon = false; break; }
          }
        }
        if (!safeRibbon) { curChain = []; curAnchorNodes = []; return; }

        var parVcRef = { v: prvc };
        var prevPRow = null;
        for (var kc = 0; kc < samplesP.length; kc++) {
          var spP = samplesP[kc];
          reserveClear(spP.x, spP.z, prHW + 4.4, prHW + 7.6);
          var endDist = Math.min(kc, samplesP.length - 1 - kc);
          var liftP = (endDist === 0) ? -0.02 : ((endDist === 1) ? 0.03 : 0.085);
          prevPRow = append3DRoadRow(
            parRoadPos, parRoadUvs, parRoadIdx, parVcRef, prevPRow,
            spP.x - spP.rx * prHW, spP.z - spP.rz * prHW,
            spP.x, spP.z,
            spP.x + spP.rx * prHW, spP.z + spP.rz * prHW,
            spP.tx, spP.tz, kc * 0.36, liftP, null
          );
          spP.y = prevPRow.cy;
        }
        prvc = parVcRef.v;

        // Conectar casas rurales al costado del camino paralelo CON DRIVEWAY DIRECTO al borde del camino!
        for (var hIdx = 6; hIdx < samplesP.length - 6; hIdx += Math.max(18, Math.floor(samplesP.length / 3))) {
          var hs = samplesP[hIdx];
          var hSign = (hIdx % 2 === 0) ? 1 : -1;
          var hLat = hSign * 11.2;
          var hx = hs.x + hs.rx * hLat;
          var hz = hs.z + hs.rz * hLat;
          var faceYaw = Math.atan2(-hs.rx * hSign, -hs.rz * hSign);
          var edgeRX = hs.x + hs.rx * hSign * (prHW + 0.05);
          var edgeRZ = hs.z + hs.rz * hSign * (prHW + 0.05);
          tryBuildRuralHouse(hx, hz, faceYaw, edgeRX, edgeRZ, hs.y);
        }
        // Rematar ambos extremos del camino paralelo en casas rurales con patio (0% caminos cortados en medio del pasto!)
        var end0 = samplesP[0], endN = samplesP[samplesP.length - 1];
        tryBuildRuralHouse(end0.x - end0.tx * 9.0, end0.z - end0.tz * 9.0, Math.atan2(end0.tx, end0.tz), end0.x, end0.z, end0.y);
        tryBuildRuralHouse(endN.x + endN.tx * 9.0, endN.z + endN.tz * 9.0, Math.atan2(-endN.tx, -endN.tz), endN.x, endN.z, endN.y);

        // v5.28 — Ramal de conexión desde el camino paralelo HACIENDO TOPE EXACTO con la carretera principal!
        var midAIdx = Math.floor(anchors.length * 0.5);
        var midSIdx = Math.floor(samplesP.length * 0.5);
        var midAnc = anchors[midAIdx];
        var midSp = samplesP[midSIdx];
        if (midAnc && midSp && !isInTunnelFn(midAnc.u, 0.03) && !isInBridgeFn(midAnc.u, 0.03) && !inOpeningFn(midAnc.u, side) && getValleyFn(midAnc.u) !== side) {
          var ancHW = midAnc.halfWidth || roadHW;
          // Empalme embutido -0.14m en el borde exterior para costura limpia sin grieta
          var joinX = midAnc.pos.x + midAnc.right.x * side * (ancHW - 0.14);
          var joinZ = midAnc.pos.z + midAnc.right.z * side * (ancHW - 0.14);
          var spDx = joinX - midSp.x, spDz = joinZ - midSp.z;
          var spDist = Math.hypot(spDx, spDz);
          if (spDist >= 18.0 && spDist <= 78.0 && isDryFn(joinX, joinZ, 0.35) && !isInRiverFn(joinX, joinZ, 4.0) && !inWallZone(joinX, joinZ, 2.5)) {
            var ux = spDx / spDist, uz = spDz / spDist;
            var px = -uz, pz = ux;
            var spSteps = Math.max(10, Math.round(spDist / 2.2));
            var spurOk = true;
            var prevSpY = getElevationAt(midSp.x, midSp.z);
            var spStepLen = spDist / spSteps;
            for (var ts = 1; ts <= spSteps; ts++) {
              var tf = ts / spSteps;
              var qx = midSp.x + spDx * tf, qz = midSp.z + spDz * tf;
              if (!hasTileFn(qx, qz) || !isDryFn(qx, qz, 0.45) || isInRiverFn(qx, qz, 2.5)) {
                spurOk = false; break;
              }
              if (ts < spSteps - 3 && !isClearOfRoad(qx, qz, roadHW + 3.2)) { spurOk = false; break; }
              var qy = getElevationAt(qx, qz);
              var qL = getElevationAt(qx - px * 2.6, qz - pz * 2.6);
              var qR = getElevationAt(qx + px * 2.6, qz + pz * 2.6);
              if (Math.abs(qy - prevSpY) / spStepLen > MAX_SLOPE || Math.abs(qR - qL) / 5.2 > 0.10) {
                spurOk = false; break;
              }
              prevSpY = qy;
            }
            if (spurOk) {
              var spHW = 2.65;
              var ancEdgeY = midAnc.pos.y + Math.tan(midAnc.camber || 0) * (side * ancHW);
              var spVcRef = { v: rvc };
              var prevSpRow = null;
              for (var ss = 0; ss <= spSteps; ss++) {
                var sf = ss / spSteps;
                var cx = midSp.x + spDx * sf, cz = midSp.z + spDz * sf;
                var dJoin = spSteps - ss;
                var wJ = (dJoin < 4) ? (1.0 - dJoin / 4.0) : 0.0;
                wJ = wJ * wJ * (3.0 - 2.0 * wJ);
                var wSp = spHW + wJ * 1.65;
                var axSpX = px, axSpZ = pz;
                if (wJ > 0.001) {
                  var tanDot = midAnc.tan.x * px + midAnc.tan.z * pz;
                  var tSign = (tanDot >= 0) ? 1 : -1;
                  axSpX = midAnc.tan.x * tSign * wJ + px * (1.0 - wJ);
                  axSpZ = midAnc.tan.z * tSign * wJ + pz * (1.0 - wJ);
                  var axSpL = Math.hypot(axSpX, axSpZ) + 1e-6;
                  axSpX /= axSpL; axSpZ /= axSpL;
                }
                var slx = cx - axSpX * wSp, slz = cz - axSpZ * wSp;
                var srx = cx + axSpX * wSp, srz = cz + axSpZ * wSp;
                if (dJoin <= 4) {
                  var minLatSp = ancHW - 0.16;
                  var latL = ((slx - midAnc.pos.x) * midAnc.right.x + (slz - midAnc.pos.z) * midAnc.right.z) * side;
                  if (latL < minLatSp) { slx += midAnc.right.x * side * (minLatSp - latL); slz += midAnc.right.z * side * (minLatSp - latL); }
                  var latR = ((srx - midAnc.pos.x) * midAnc.right.x + (srz - midAnc.pos.z) * midAnc.right.z) * side;
                  if (latR < minLatSp) { srx += midAnc.right.x * side * (minLatSp - latR); srz += midAnc.right.z * side * (minLatSp - latR); }
                }
                var liftSp = 0.016 * wJ + 0.075 * (1.0 - wJ);
                var gSpY = getElevationAt(cx, cz) + liftSp;
                var blendSpY = (wJ > 0.001) ? ((ancEdgeY + 0.018) * wJ + gSpY * (1.0 - wJ)) : null;
                reserveClear(cx, cz, wSp + 3.6, wSp + 6.4);
                prevSpRow = append3DRoadRow(
                  roadPos, roadUvs, roadIdx, spVcRef, prevSpRow,
                  slx, slz, cx, cz, srx, srz, ux, uz, ss * 0.36, liftSp,
                  blendSpY
                );
              }
              rvc = spVcRef.v;
              regOpening(midAnc.u, side, 0.012);
              var barSpX = joinX - ux * 3.8, barSpZ = joinZ - uz * 3.8;
              var mshSpX = barSpX + px * (spHW + 1.1) - ux * 1.1, mshSpZ = barSpZ + pz * (spHW + 1.1) - uz * 1.1;
              reserveClear(mshSpX, mshSpZ, 2.8, 5.4);
              addSafetyBarrier(
                barSpX - px * (spHW + 0.55), barSpZ - pz * (spHW + 0.55),
                barSpX + px * (spHW + 0.55), barSpZ + pz * (spHW + 0.55),
                mshSpX, mshSpZ,
                Math.atan2(-ux, -uz)
              );
            }
          }
        }

        // Registrar camino paralelo + spawnear autos civiles circulando en AMBOS SENTIDOS!
        var roadObj = {
          samples: samplesP,
          length: lenP,
          cx: (minX + maxX) * 0.5,
          cz: (minZ + maxZ) * 0.5,
          radius: Math.hypot(maxX - minX, maxZ - minZ) * 0.5 + 40
        };
        parallelRoads.push(roadObj);

        var carsPerLane = 0;
        for (var dir = -1; dir <= 1; dir += 2) {
          for (var c = 0; c < carsPerLane; c++) {
            parallelCars.push({
              road: roadObj,
              dir: dir,                         // +1 ida (carril der), -1 vuelta (carril izq)
              laneOff: dir * 1.52,
              t: (c + rand() * 0.55) / carsPerLane,
              speedMs: 9.5 + rand() * 6.5,      // 34 a 58 km/h realista rural
              colorHex: civColors[Math.floor(rand() * civColors.length)],
              scaleY: 0.94 + rand() * 0.16
            });
          }
        }

        curChain = [];
        curAnchorNodes = [];
      }

      for (var i = 20; i < pts.length - 26; i += scanStep) {
        if (parallelRoads.length >= maxParRoads) break;
        var nd = pts[i];
        if (isInTunnelFn(nd.u, 0.025) || isInBridgeFn(nd.u, 0.025) || isInRbFn(nd.u, 0.04)) { flushChain(); continue; }

        // Buscar distancia lateral óptima entre 25m y 90m donde la pendiente sea suave y el suelo seco!
        var foundPt = null;
        if (curChain.length > 0) {
          // Mantener continuidad suave cerca de `chosenLat`
          var tryOrder = [chosenLat, chosenLat - 8, chosenLat + 8, chosenLat - 14, chosenLat + 14];
          for (var t0 = 0; t0 < tryOrder.length; t0++) {
            var latC = Math.max(26, Math.min(86, tryOrder[t0]));
            var candX = nd.pos.x + nd.right.x * side * latC;
            var candZ = nd.pos.z + nd.right.z * side * latC;
            if (!hasTileFn(candX, candZ)) continue;
            if (!isClearOfRoad(candX, candZ, roadHW + 20.0)) continue;
            if (!isDryFn(candX, candZ, 0.75) || isInRiverFn(candX, candZ, 4.0)) continue;
            if (getSlopeMag(candX, candZ, 4.0) > 0.12) continue;
            // Evitar saltos bruscos de distancia respecto al punto anterior
            var prevP = curChain[curChain.length - 1];
            var stepD = Math.hypot(candX - prevP.x, candZ - prevP.z);
            if (stepD < 8.0 || stepD > 42.0) continue;
            chosenLat = latC;
            foundPt = new THREE.Vector3(candX, getElevationAt(candX, candZ), candZ);
            break;
          }
        } else {
          for (var li = 0; li < candidateLats.length; li++) {
            var lat0 = candidateLats[li] + (rand() - 0.5) * 6.0;
            var x0 = nd.pos.x + nd.right.x * side * lat0;
            var z0 = nd.pos.z + nd.right.z * side * lat0;
            if (!hasTileFn(x0, z0)) continue;
            if (!isClearOfRoad(x0, z0, roadHW + 20.0)) continue;
            if (!isDryFn(x0, z0, 0.75) || isInRiverFn(x0, z0, 4.0)) continue;
            if (getSlopeMag(x0, z0, 4.0) > 0.12) continue;
            chosenLat = lat0;
            foundPt = new THREE.Vector3(x0, getElevationAt(x0, z0), z0);
            break;
          }
        }

        if (foundPt) {
          curChain.push(foundPt);
          curAnchorNodes.push(nd);
          if (curChain.length >= 24) {
            flushChain();
            i += 20; // Dejar respiro antes del próximo camino paralelo
          }
        } else {
          flushChain();
        }
      }
      flushChain();
    }

    buildParallelRoadsOnSide(1);
    buildParallelRoadsOnSide(-1);

    // Instanciar malla de todos los caminos paralelos (1 solo Draw Call!)
    if (parRoadPos.length > 0) {
      var prGeo = new THREE.BufferGeometry();
      prGeo.setAttribute("position", new THREE.Float32BufferAttribute(parRoadPos, 3));
      prGeo.setAttribute("uv", new THREE.Float32BufferAttribute(parRoadUvs, 2));
      prGeo.setIndex(parRoadIdx);
      prGeo.computeVertexNormals();
      var prSet = getSideRoadSet(country.id, isTarmacCtry);
      var prLite = !!(window.CMR.Perf && window.CMR.Perf.isLite && window.CMR.Perf.isLite());
      var prMatCfg = {
        map: prSet.map,
        roughness: prSet.roughness || (isTarmacCtry ? 0.84 : 0.95),
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
        side: THREE.DoubleSide
      };
      if (prSet.normalMap && !prLite) {
        prMatCfg.normalMap = prSet.normalMap;
        prMatCfg.normalScale = new THREE.Vector2(prSet.normalScale || 0.68, prSet.normalScale || 0.68);
      }
      var prMat = new THREE.MeshStandardMaterial(prMatCfg);
      prMat.userData = { ruralWeather: "road", origHex: 0xffffff };
      var prMesh = new THREE.Mesh(prGeo, prMat);
      prMesh.receiveShadow = true;
      group.add(prMesh);
    }

    // Instanciar TODOS los autos de tráfico paralelo bidireccional en solo 5 `InstancedMesh` (60+ FPS!)
    var trBodyInst = null, trGlassInst = null, trWheelInst = null, trHeadInst = null, trTailInst = null;
    if (parallelCars.length > 0) {
      var nPC = parallelCars.length;
      var tGeos = getTrafficCarGeos();
      trBodyInst  = new THREE.InstancedMesh(tGeos.body,       new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.28 }), nPC);
      trGlassInst = new THREE.InstancedMesh(tGeos.glass,      new THREE.MeshStandardMaterial({ color: 0x162232, roughness: 0.16, metalness: 0.72 }), nPC);
      trWheelInst = new THREE.InstancedMesh(tGeos.wheels,     new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.90 }), nPC);
      trHeadInst  = new THREE.InstancedMesh(tGeos.headlights, new THREE.MeshBasicMaterial({ color: 0xfff4cc }), nPC);
      trTailInst  = new THREE.InstancedMesh(tGeos.taillights, new THREE.MeshBasicMaterial({ color: 0xef233c }), nPC);

      var colTmp = new THREE.Color();
      for (var pc = 0; pc < nPC; pc++) {
        colTmp.setHex(parallelCars[pc].colorHex);
        trBodyInst.setColorAt(pc, colTmp);
      }
      [trBodyInst, trGlassInst, trWheelInst, trHeadInst, trTailInst].forEach(function (im) {
        im.frustumCulled = false;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        group.add(im);
      });
    }

    // Helper: evaluar punto exacto en un camino paralelo para parámetro t (0..1)
    function sampleParallelCarPose(car) {
      var samps = car.road.samples;
      var maxIdx = samps.length - 1;
      var fIdx = Math.max(0, Math.min(maxIdx - 0.001, car.t * maxIdx));
      var i0 = Math.floor(fIdx);
      var i1 = Math.min(maxIdx, i0 + 1);
      var frac = fIdx - i0;
      var a = samps[i0], b = samps[i1];

      var cx = a.x + (b.x - a.x) * frac;
      var cz = a.z + (b.z - a.z) * frac;
      var tx = a.tx + (b.tx - a.tx) * frac;
      var tz = a.tz + (b.tz - a.tz) * frac;
      var tL = Math.hypot(tx, tz) + 1e-6;
      tx = (tx / tL) * car.dir;
      tz = (tz / tL) * car.dir;
      var rx = -tz, rz = tx; // Derecha local del auto según sentido de marcha!

      // Desplazar al carril correspondiente (doble mano!)
      var wx = cx + (a.rx + (b.rx - a.rx) * frac) * car.laneOff;
      var wz = cz + (a.rz + (b.rz - a.rz) * frac) * car.laneOff;

      // Altura Y EXACTA sobre las 4 esquinas del terreno + pitch & roll por pendiente real!
      var yCenter = getElevationAt(wx, wz);
      var yAhead  = getElevationAt(wx + tx * 1.9, wz + tz * 1.9);
      var yBack   = getElevationAt(wx - tx * 1.9, wz - tz * 1.9);
      var yRight  = getElevationAt(wx + rx * 0.9, wz + rz * 0.9);
      var yLeft   = getElevationAt(wx - rx * 0.9, wz - rz * 0.9);

      var yaw   = Math.atan2(tx, tz);
      var pitch = -Math.atan2(yAhead - yBack, 3.8);
      var roll  =  Math.atan2(yRight - yLeft, 1.8) * 0.75;
      var yCarBase = Math.min(yCenter, (yAhead + yBack) * 0.5, (yRight + yLeft) * 0.5) - 0.14;

      dummy.position.set(wx, yCarBase, wz);
      dummy.rotation.order = "YXZ";
      dummy.rotation.set(pitch, yaw, roll);
      dummy.scale.set(1.0, car.scaleY, 1.0);
      dummy.updateMatrix();
      dummy.rotation.order = "XYZ";
      return dummy.matrix;
    }

    // Inicializar matrices de todos los autos de tráfico paralelo
    if (parallelCars.length > 0) {
      for (var initP = 0; initP < parallelCars.length; initP++) {
        var matP = sampleParallelCarPose(parallelCars[initP]);
        trBodyInst.setMatrixAt(initP, matP);
        trGlassInst.setMatrixAt(initP, matP);
        trWheelInst.setMatrixAt(initP, matP);
        trHeadInst.setMatrixAt(initP, matP);
        trTailInst.setMatrixAt(initP, matP);
      }
      [trBodyInst, trGlassInst, trWheelInst, trHeadInst, trTailInst].forEach(function (im) {
        im.instanceMatrix.needsUpdate = true;
      });
    }

    // --------------------------------------------------------
    // 2. CAMINOS SECUNDARIOS PERPENDICULARES (TERMINAN 10M ANTES!)
    //    SIEMPRE EN TERRENO SECO (> waterLevel + 0.6m)!
    // --------------------------------------------------------
    var stepJunc = Math.max(115, Math.round(pts.length / 4));
    for (var ji = 58; ji < pts.length - 58; ji += stepJunc) {
      if (civilianCars.length >= 3) break;
      var nd = pts[ji];
      if (isInTunnelFn(nd.u, 0.03) || isInBridgeFn(nd.u, 0.03) || isInRbFn(nd.u, 0.04)) continue;
      if (Math.abs(nd.curvature) > 0.08) continue;

      var side = (civilianCars.length % 2 === 0) ? 1 : -1;
      if (getValleyFn(nd.u) === side) side = -side;
      if (getValleyFn(nd.u) === side) continue;

      var dirX = nd.right.x * side;
      var dirZ = nd.right.z * side;
      var perpX = -nd.tan.x;
      var perpZ = -nd.tan.z;

      // v5.29 — Caminos sinuosos de tierra con calzada 3D sólida, cercas de madera rústicas y tope limpio en el borde!
      if (inOpeningFn(nd.u, side)) continue;
      var locHWj = nd.halfWidth || roadHW;
      var startLat = locHWj + 0.05; // Al ras del borde exterior: 0% invasión sobre la pista principal!
      var endLat = 70.0;
      // v5.30 — Validación estricta de terreno SUAVE (pendiente longitudinal <=16%, transversal <=12%, desnivel total <=5.5m -> 0 caminos empinados!)
      var validRoad = true;
      var edgeYChk = nd.pos.y + Math.tan(nd.camber || 0) * (side * locHWj);
      var prevChkY = edgeYChk;
      var chkStep = 4.0;
      for (var testL = locHWj + chkStep; testL <= endLat; testL += chkStep) {
        var fT = (testL - startLat) / (endLat - startLat);
        var bendT = Math.sin(fT * Math.PI * 1.35) * 6.5 * (side > 0 ? 1 : -1) * Math.min(1.0, fT * 3.5);
        var txT = nd.pos.x + dirX * testL + perpX * bendT;
        var tzT = nd.pos.z + dirZ * testL + perpZ * bendT;
        if (!hasTileFn(txT, tzT) || !isDryFn(txT, tzT, 0.50) || isInRiverFn(txT, tzT, 4.0) || inWallZone(txT, tzT, 2.0)) {
          validRoad = false; break;
        }
        if (testL >= locHWj + 8.5 && !isClearOfRoad(txT, tzT, roadHW + 4.5)) {
          validRoad = false; break;
        }
        var curChkY = getElevationAt(txT, tzT);
        var chkYL = getElevationAt(txT - perpX * 2.8, tzT - perpZ * 2.8);
        var chkYR = getElevationAt(txT + perpX * 2.8, tzT + perpZ * 2.8);
        var longGrade = Math.abs(curChkY - prevChkY) / chkStep;
        var crossGrade = Math.abs(chkYR - chkYL) / 5.6;
        if (longGrade > MAX_SLOPE || crossGrade > 0.10 || Math.abs(curChkY - edgeYChk) > 4.6) {
          validRoad = false; break;
        }
        prevChkY = curChkY;
      }
      if (!validRoad) continue;

      var srHW = 2.65;
      var nSegs = 28; // ~2.3m por paso -> se amolda perfecto a la colina sin ningún parche verde!
      var edgeY0 = nd.pos.y + Math.tan(nd.camber || 0) * (side * locHWj);
      var drVcRef = { v: rvc };
      var prevDrRow = null;
      var prevFenceL = null, prevFenceR = null;

      for (var s = 0; s <= nSegs; s++) {
        var f = s / nSegs;
        var lat = startLat + (endLat - startLat) * f;
        var bend = Math.sin(f * Math.PI * 1.35) * 6.5 * (side > 0 ? 1 : -1) * Math.min(1.0, f * 3.5);
        var cx = nd.pos.x + dirX * lat + perpX * bend;
        var cz = nd.pos.z + dirZ * lat + perpZ * bend;
        var curHW = (s === 0) ? (srHW + 1.50) : ((s === 1) ? (srHW + 0.65) : srHW);
        var lx = cx - perpX * curHW, lz = cz - perpZ * curHW;
        var rx = cx + perpX * curHW, rz = cz + perpZ * curHW;
        var distToEnd = nSegs - s;
        var liftDr = (s === 0) ? 0.015 : ((distToEnd === 0) ? -0.03 : ((distToEnd === 1) ? 0.025 : 0.085));

        reserveClear(cx, cz, curHW + 3.8, curHW + 6.8);
        prevDrRow = append3DRoadRow(
          roadPos, roadUvs, roadIdx, drVcRef, prevDrRow,
          lx, lz, cx, cz, rx, rz, dirX, dirZ, s * 0.36, liftDr,
          (s === 0) ? (edgeY0 + 0.015) : null
        );

        // Cercas rústicas de madera a ambos costados del camino de tierra subiendo la loma (como tu imagen objetivo!)
        if (s >= 3 && s <= nSegs - 1 && (s % 2 === 1)) {
          var fOff = curHW + 1.45;
          var flx = cx - perpX * fOff, flz = cz - perpZ * fOff;
          var frx = cx + perpX * fOff, frz = cz + perpZ * fOff;
          if (prevFenceL) addRusticFenceSpan(prevFenceL[0], prevFenceL[1], flx, flz);
          if (prevFenceR) addRusticFenceSpan(prevFenceR[0], prevFenceR[1], frx, frz);
          prevFenceL = [flx, flz];
          prevFenceR = [frx, frz];
        }
      }
      rvc = drVcRef.v;

      regOpening(nd.u, side, 0.012);
      // Caserío / Granja compartida al final del callejón vecinal (2 casas conectadas con driveways propios al callejón!)
      var endBend = Math.sin(Math.PI * 1.35) * 6.5 * (side > 0 ? 1 : -1);
      var endCX = nd.pos.x + dirX * endLat + perpX * endBend;
      var endCZ = nd.pos.z + dirZ * endLat + perpZ * endBend;
      var endCY = getElevationAt(endCX, endCZ);
      tryBuildRuralHouse(endCX + dirX * 7.5, endCZ + dirZ * 7.5, Math.atan2(-dirX, -dirZ), endCX, endCZ, endCY);
      // Segunda casa vecina conectada al mismo callejón compartido (~46m del empalme)
      var midLatH = startLat + (endLat - startLat) * 0.68;
      var midBendH = Math.sin(0.68 * Math.PI * 1.35) * 6.5 * (side > 0 ? 1 : -1);
      var midCX = nd.pos.x + dirX * midLatH + perpX * midBendH;
      var midCZ = nd.pos.z + dirZ * midLatH + perpZ * midBendH;
      var midCY = getElevationAt(midCX, midCZ);
      var sideH2 = (civilianCars.length % 2 === 0) ? 1 : -1;
      tryBuildRuralHouse(
        midCX + perpX * sideH2 * 11.5, midCZ + perpZ * sideH2 * 11.5,
        Math.atan2(-perpX * sideH2, -perpZ * sideH2),
        midCX + perpX * sideH2 * (srHW + 0.05), midCZ + perpZ * sideH2 * (srHW + 0.05), midCY
      );

      // Caseta pequeña de control de rally junto a la boca del camino (estilo foto objetivo!)
      var bthX = nd.pos.x + dirX * (locHWj + 5.6) - perpX * (srHW + 4.4);
      var bthZ = nd.pos.z + dirZ * (locHWj + 5.6) - perpZ * (srHW + 4.4);
      if (hasTileFn(bthX, bthZ) && isDryFn(bthX, bthZ, 0.45) && isClearOfRoad(bthX, bthZ, roadHW + 3.5)) {
        var bthMax = Math.max(getElevationAt(bthX, bthZ), getElevationAt(bthX + 1.8, bthZ), getElevationAt(bthX - 1.8, bthZ), getElevationAt(bthX, bthZ + 1.5), getElevationAt(bthX, bthZ - 1.5));
        var bthYaw = Math.atan2(-dirX, -dirZ);
        dummy.position.set(bthX, bthMax - 2.45, bthZ);
        dummy.rotation.set(0, bthYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        boothFoundMats.push(dummy.matrix.clone());
        dummy.position.set(bthX, bthMax + 1.45, bthZ);
        dummy.rotation.set(0, bthYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        boothBaseMats.push(dummy.matrix.clone());
        dummy.position.set(bthX, bthMax + 3.15, bthZ);
        dummy.rotation.set(0, bthYaw + Math.PI * 0.25, 0); dummy.updateMatrix();
        boothRoofMats.push(dummy.matrix.clone());
        if (colWorldRef && colWorldRef.addCircle) colWorldRef.addCircle(bthX, bthZ, 1.95, "building");
        reserveClear(bthX, bthZ, 3.6, 6.0);
      }

      var barLat = locHWj + 3.6;
      var mshX = nd.pos.x + dirX * (barLat + 0.9) + perpX * (srHW + 0.95);
      var mshZ = nd.pos.z + dirZ * (barLat + 0.9) + perpZ * (srHW + 0.95);
      reserveClear(mshX, mshZ, 2.8, 5.6);
      addSafetyBarrier(
        nd.pos.x + dirX * barLat - perpX * (srHW + 0.55), nd.pos.z + dirZ * barLat - perpZ * (srHW + 0.55),
        nd.pos.x + dirX * barLat + perpX * (srHW + 0.55), nd.pos.z + dirZ * barLat + perpZ * (srHW + 0.55),
        mshX, mshZ,
        Math.atan2(dirX, dirZ)
      );

      // v5.37 — Sin autos-caja en caminos secundarios de tierra (solo barrera, comisario y camino libre!)
    }

    if (roadPos.length > 0) {
      var srGeo = new THREE.BufferGeometry();
      srGeo.setAttribute("position", new THREE.Float32BufferAttribute(roadPos, 3));
      srGeo.setAttribute("uv", new THREE.Float32BufferAttribute(roadUvs, 2));
      srGeo.setIndex(roadIdx);
      srGeo.computeVertexNormals();
      var srSet = getSideRoadSet(country.id, false);
      var srLite = !!(window.CMR.Perf && window.CMR.Perf.isLite && window.CMR.Perf.isLite());
      var srMatCfg = {
        map: srSet.map,
        roughness: srSet.roughness || 0.95,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -3,
        polygonOffsetUnits: -3,
        side: THREE.DoubleSide
      };
      if (srSet.normalMap && !srLite) {
        srMatCfg.normalMap = srSet.normalMap;
        srMatCfg.normalScale = new THREE.Vector2(srSet.normalScale || 0.72, srSet.normalScale || 0.72);
      }
      var srMat = new THREE.MeshStandardMaterial(srMatCfg);
      srMat.userData = { ruralWeather: "road", origHex: 0xffffff };
      var srMesh = new THREE.Mesh(srGeo, srMat);
      srMesh.receiveShadow = true;
      group.add(srMesh);
    }

    if (tapePos.length > 0) {
      var tpGeo = new THREE.BufferGeometry();
      tpGeo.setAttribute("position", new THREE.Float32BufferAttribute(tapePos, 3));
      tpGeo.setAttribute("uv", new THREE.Float32BufferAttribute(tapeUvs, 2));
      tpGeo.setIndex(tapeIdx);
      tpGeo.computeVertexNormals();
      group.add(new THREE.Mesh(tpGeo, new THREE.MeshStandardMaterial({ map: getSafetyTapeTex(), roughness: 0.65, side: THREE.DoubleSide })));
    }
    var ruralCullList = [];
    var ruralCullTick = 0;
    function _makeRuralInst(geo, mat, mats, cat, slotMapOut) {
      if (!mats || !mats.length) return null;
      if (window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced) {
        return window.CMR.SpatialChunks.chunkInstanced(geo, mat, mats, null, {
          chunkSize: 340,
          category: cat || "propSmall",
          cullList: ruralCullList,
          slotMapOut: slotMapOut || null
        });
      }
      var im = new THREE.InstancedMesh(geo, mat, mats.length);
      for (var ii = 0; ii < mats.length; ii++) {
        im.setMatrixAt(ii, mats[ii]);
        if (slotMapOut) slotMapOut[ii] = { mesh: im, index: ii };
      }
      im.frustumCulled = false;
      return im;
    }
    if (stakeMats.length > 0) {
      var rStSlots = [];
      var stInst = _makeRuralInst(new THREE.CylinderGeometry(0.04, 0.045, 1.15, 5), new THREE.MeshStandardMaterial({ color: 0xe62e2d, roughness: 0.6 }), stakeMats, "propSmall", rStSlots);
      if (stInst) group.add(stInst);
      if (colWorldRef && colWorldRef.addBreakable) {
        for (var stb = 0; stb < stakeMats.length; stb++) {
          var esR = stakeMats[stb].elements;
          colWorldRef.addBreakable({ x: esR[12], y: esR[13] - 0.35, z: esR[14], radius: 0.24, type: "stake", parts: [rStSlots[stb] || { mesh: stInst, index: stb }] });
        }
      }
    }
    if (rBarrelMats.length > 0) {
      var bc = document.createElement("canvas"); bc.width = 64; bc.height = 128;
      var bctx = bc.getContext("2d");
      bctx.fillStyle = "#d92620"; bctx.fillRect(0, 0, 64, 128);
      bctx.fillStyle = "#f4f6f8"; bctx.fillRect(0, 34, 64, 24); bctx.fillRect(0, 82, 64, 20);
      var bTex = new THREE.CanvasTexture(bc); bTex.encoding = THREE.sRGBEncoding;
      if (bTex) { bTex.userData = bTex.userData || {}; bTex.userData.keepShared = true; }
      var rBInst = _makeRuralInst(new THREE.CylinderGeometry(0.35, 0.35, 1.08, 10), new THREE.MeshLambertMaterial({ map: bTex }), rBarrelMats, "propSmall");
      if (rBInst) group.add(rBInst);
    }
    if (rBarricadeMats.length > 0) {
      var vc = document.createElement("canvas"); vc.width = 256; vc.height = 64;
      var vctx = vc.getContext("2d");
      vctx.fillStyle = "#f4f6f8"; vctx.fillRect(0, 0, 256, 64);
      vctx.fillStyle = "#dc2626";
      for (var vx = -64; vx < 320; vx += 48) {
        vctx.beginPath(); vctx.moveTo(vx, 64); vctx.lineTo(vx + 24, 64); vctx.lineTo(vx + 48, 0); vctx.lineTo(vx + 24, 0); vctx.closePath(); vctx.fill();
      }
      var vTex = new THREE.CanvasTexture(vc); vTex.encoding = THREE.sRGBEncoding;
      if (vTex) { vTex.userData = vTex.userData || {}; vTex.userData.keepShared = true; }
      var rVInst = _makeRuralInst(new THREE.BoxGeometry(3.2, 0.54, 0.14), new THREE.MeshLambertMaterial({ map: vTex }), rBarricadeMats, "propSmall");
      if (rVInst) group.add(rVInst);
    }
    if (rConeMats.length > 0) {
      var rCSlots = [];
      var rCInst = _makeRuralInst(new THREE.ConeGeometry(0.23, 0.68, 8), new THREE.MeshLambertMaterial({ color: 0xf97316 }), rConeMats, "propSmall", rCSlots);
      if (rCInst) group.add(rCInst);
      if (colWorldRef && colWorldRef.addBreakable) {
        for (var rcb = 0; rcb < rConeMats.length; rcb++) {
          var ecR = rConeMats[rcb].elements;
          colWorldRef.addBreakable({ x: ecR[12], y: ecR[13] - 0.43, z: ecR[14], radius: 0.28, type: "cone", parts: [rCSlots[rcb] || { mesh: rCInst, index: rcb }] });
        }
      }
    }
    if (skirtPos.length > 0) {
      var skGeo = new THREE.BufferGeometry();
      skGeo.setAttribute("position", new THREE.Float32BufferAttribute(skirtPos, 3));
      skGeo.setIndex(skirtIdx); skGeo.computeVertexNormals();
      var skSetRef = getSideRoadSet(country.id, false);
      var skHex = (skSetRef && skSetRef.skirtHex) ? skSetRef.skirtHex : 0x5c6e3c;
      var skMat = new THREE.MeshLambertMaterial({ color: skHex, side: THREE.DoubleSide });
      skMat.userData = { ruralWeather: "skirt", origHex: skHex };
      var skMesh = new THREE.Mesh(skGeo, skMat);
      skMesh.receiveShadow = true;
      group.add(skMesh);
    }
    if (rFencePostMats.length > 0) {
      var woodMat = new THREE.MeshLambertMaterial({ color: 0x6b4c32 });
      var fpI = _makeRuralInst(new THREE.BoxGeometry(0.14, 1.12, 0.14), woodMat, rFencePostMats, "propSmall");
      if (fpI) group.add(fpI);
    }
    if (rFenceRailMats.length > 0) {
      var railMatW = new THREE.MeshLambertMaterial({ color: 0x7d5a3b });
      var frI = _makeRuralInst(new THREE.BoxGeometry(0.08, 0.11, 1.0), railMatW, rFenceRailMats, "propSmall");
      if (frI) group.add(frI);
    }
    if (boothBaseMats.length > 0) {
      var bFndI  = _makeRuralInst(new THREE.BoxGeometry(3.6, 5.0, 3.0), new THREE.MeshStandardMaterial({ map: ruralBldgTex ? ruralBldgTex.foundationMap : null, color: ruralBldgTex ? 0xffffff : 0x5c5b57, roughness: 0.94 }), boothFoundMats, "scenery");
      var bBaseI = _makeRuralInst(new THREE.BoxGeometry(3.4, 2.9, 2.8), new THREE.MeshStandardMaterial({ map: ruralBldgTex ? ruralBldgTex.wallMap : null, color: 0xffffff, roughness: 0.88 }), boothBaseMats, "scenery");
      var bRoofI = _makeRuralInst(new THREE.ConeGeometry(2.85, 1.15, 4), new THREE.MeshStandardMaterial({ map: ruralBldgTex ? ruralBldgTex.roofMap : null, color: ruralBldgTex ? 0xffffff : 0x3b4452, roughness: 0.86 }), boothRoofMats, "scenery");
      if (bFndI) group.add(bFndI);
      if (bBaseI) group.add(bBaseI);
      if (bRoofI) group.add(bRoofI);
    }

    // --------------------------------------------------------
    // 3. FAUNA RURAL (VACAS Y OVEJAS EN SUELO SECO DETRÁS DE CERCAS)
    // --------------------------------------------------------
    var sharedAni = {
      sphereGeo:    new THREE.SphereGeometry(0.5, 9, 7),
      neckGeo:      new THREE.CylinderGeometry(0.11, 0.16, 0.46, 7),
      hornGeo:      new THREE.ConeGeometry(0.032, 0.26, 6),
      tailGeo:      new THREE.CylinderGeometry(0.04, 0.12, 1.05, 6),
      cowLegGeo:    new THREE.CylinderGeometry(0.088, 0.048, 0.86, 8),
      hoofGeo:      new THREE.CylinderGeometry(0.052, 0.058, 0.08, 7),
      deerLegGeo:   new THREE.CylinderGeometry(0.052, 0.034, 0.72, 6),
      sheepLegGeo:  new THREE.CylinderGeometry(0.052, 0.036, 0.40, 6),
      whiteMat:     new THREE.MeshStandardMaterial({ color: 0xf2f4f8, roughness: 0.88 }),
      woolMat:      new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.96 }),
      darkMat:      new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.90 }),
      pinkMat:      new THREE.MeshStandardMaterial({ color: 0xe6a8a8, roughness: 0.82 }),
      redBrownMat:  new THREE.MeshStandardMaterial({ color: 0x8f4624, roughness: 0.92 }),
      outbackMat:   new THREE.MeshStandardMaterial({ color: 0xb56638, roughness: 0.90 }),
      deerMat:      new THREE.MeshStandardMaterial({ color: 0x7a4e2d, roughness: 0.88 }),
      reindeerMat:  new THREE.MeshStandardMaterial({ color: 0x8a8278, roughness: 0.90 }),
      goatMat:      new THREE.MeshStandardMaterial({ color: 0xb0a390, roughness: 0.90 }),
      antlerMat:    new THREE.MeshStandardMaterial({ color: 0xd8cbb4, roughness: 0.85 })
    };

    var regionalHerds = {
      finland:   ["reindeer", "cow"],
      sweden:    ["reindeer", "reindeer"],
      uk:        ["sheep", "highland", "sheep"],
      usa:       ["elk", "deer", "cow"],
      australia: ["kangaroo", "kangaroo", "sheep"],
      spain:     ["goat", "sheep"],
      greece:    ["goat", "sheep", "goat"],
      japan:     ["deer", "deer"],
      germany:   ["cow", "deer"],
      monaco:    ["goat", "goat"],
      argentina: ["cow", "guanaco", "cow"]
    };
    var herdPool = regionalHerds[country.id] || ["cow", "sheep"];

    var herdStep = Math.max(70, Math.round(pts.length / 8));
    for (var hi = 36; hi < pts.length - 40; hi += herdStep) {
      if (animals.length >= 28) break;
      var hnd = pts[hi];
      if (isInTunnelFn(hnd.u, 0.025) || isInBridgeFn(hnd.u, 0.02) || isInRbFn(hnd.u, 0.055)) continue;
      if (Math.abs(hnd.curvature) > 0.08) continue;

      var hSide = (Math.floor(hi / herdStep) % 2 === 0) ? 1 : -1;
      if (getValleyFn(hnd.u) === hSide) hSide = -hSide;
      if (getValleyFn(hnd.u) === hSide) continue;

      var herdKind = herdPool[Math.floor(hi / herdStep) % herdPool.length];
      var herdCnt = (herdKind === "cow" || herdKind === "elk" || herdKind === "highland") ? 3 : 4;

      for (var a = 0; a < herdCnt; a++) {
        var aLat = roadHW + 8.5 + rand() * 11.0;
        var aAlong = (rand() - 0.5) * 14.0;
        var ax = hnd.pos.x + hnd.right.x * hSide * aLat + hnd.tan.x * aAlong;
        var az = hnd.pos.z + hnd.right.z * hSide * aLat + hnd.tan.z * aAlong;
        if (!hasTileFn(ax, az) || !isClearOfRoad(ax, az, roadHW + 7.2) || !isDryFn(ax, az, 0.65) || isInRiverFn(ax, az, 3.0) || inWallZone(ax, az, 2.0) || isInClearFn(ax, az, 2.0, false) || !chkRoadClr(ax, az, 2.0) || isNearRbFn(ax, az, 36.0)) continue;
        reserveClear(ax, az, 2.4, 4.6);

        var ay = getElevationAt(ax, az) - 0.18;
        var ani = createFarmAnimal(herdKind, sharedAni);
        var sc = (herdKind === "cow" || herdKind === "elk") ? (0.92 + rand() * 0.16) : (0.88 + rand() * 0.20);
        ani.root.scale.setScalar(sc);
        ani.root.position.set(ax, ay, az);
        var idleYaw = rand() * 6.283;
        ani.root.rotation.y = idleYaw;
        group.add(ani.root);

        animals.push({
          actor: ani,
          homeX: ax, homeZ: az,
          x: ax, z: az,
          awayX: hnd.right.x * hSide,
          awayZ: hnd.right.z * hSide,
          yaw: idleYaw,
          phase: rand() * 6.283,
          spooked: 0
        });
      }
    }

    function sampleSideRoadPos(c, lat, out) {
      var f = Math.max(0, Math.min(1, (lat - c.startLat) / (c.endLat - c.startLat)));
      var bend = Math.sin(f * Math.PI * 1.35) * 6.5 * (c.side > 0 ? 1 : -1) * Math.min(1.0, f * 3.5);
      var x = c.anchor.x + c.dirX * lat + c.perpX * bend;
      var z = c.anchor.z + c.dirZ * lat + c.perpZ * bend;
      var y = getElevationAt(x, z) + 0.09;
      if (out) { out.x = x; out.y = y; out.z = z; return out; }
      return { x: x, y: y, z: z };
    }
    var _srP0 = { x: 0, y: 0, z: 0 }, _srP1 = { x: 0, y: 0, z: 0 };

    for (var ic = 0; ic < civilianCars.length; ic++) {
      var c0 = civilianCars[ic];
      var p0 = sampleSideRoadPos(c0, c0.curLat, _srP0);
      var p1 = sampleSideRoadPos(c0, c0.curLat - 1.5, _srP1);
      c0.actor.root.position.set(p0.x, p0.y, p0.z);
      c0.actor.root.rotation.order = "YXZ";
      c0.actor.root.rotation.y = Math.atan2(p1.x - p0.x, p1.z - p0.z);
      c0.actor.root.rotation.x = -Math.atan2(p1.y - p0.y, Math.hypot(p1.x - p0.x, p1.z - p0.z) + 1e-4);
    }

    console.log("[CMR RuralLifeHD] Caminos paralelos=" + parallelRoads.length + " | Autos trafico vivo=" + parallelCars.length + " | Cruces=" + civilianCars.length + " | Fauna=" + animals.length);

    var animT = 0;

    function update(dt, phys) {
      if (!phys) return;
      var stepDt = Math.min(0.05, dt || 0.016);
      animT += stepDt;
      ruralCullTick++;
      if (ruralCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks && ruralCullTick % 3 === 0) {
        window.CMR.SpatialChunks.cullChunks(ruralCullList, phys);
      }
      var px = phys.pos.x, pz = phys.pos.z;
      var carLoud = ((phys.rpm || 0) > 4200 || (phys.speedKmh || 0) > 55);

      // 1. Tráfico vivo bidireccional en caminos rurales paralelos (InstancedMesh -> 60+ FPS!)
      if (parallelCars.length > 0 && trBodyInst) {
        var anyTrafficMoved = false;
        for (var pi = 0; pi < parallelCars.length; pi++) {
          var pc = parallelCars[pi];
          var rdx = pc.road.cx - px, rdz = pc.road.cz - pz;
          var maxR = pc.road.radius + 360;
          if ((rdx * rdx + rdz * rdz) > maxR * maxR) continue;

          // Avanzar suavemente en su sentido (+1 o -1) en bucle continuo
          pc.t += (pc.dir * pc.speedMs * stepDt) / pc.road.length;
          if (pc.t >= 1.0) pc.t -= 1.0;
          else if (pc.t < 0.0) pc.t += 1.0;

          var mat = sampleParallelCarPose(pc);
          trBodyInst.setMatrixAt(pi, mat);
          trGlassInst.setMatrixAt(pi, mat);
          trWheelInst.setMatrixAt(pi, mat);
          trHeadInst.setMatrixAt(pi, mat);
          trTailInst.setMatrixAt(pi, mat);
          anyTrafficMoved = true;
        }
        if (anyTrafficMoved) {
          trBodyInst.instanceMatrix.needsUpdate = true;
          trGlassInst.instanceMatrix.needsUpdate = true;
          trWheelInst.instanceMatrix.needsUpdate = true;
          trHeadInst.instanceMatrix.needsUpdate = true;
          trTailInst.instanceMatrix.needsUpdate = true;
        }
      }

      var engR = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var p2R = (engR && engR.isSplitScreen && engR.isSplitScreen() && engR.physics2) ? engR.physics2 : null;
      var p2xR = p2R ? p2R.pos.x : 0, p2zR = p2R ? p2R.pos.z : 0;

      // 2. Comisarios de cruces haciendo señal de alto
      for (var m = 0; m < junctionMarshals.length; m++) {
        var jm = junctionMarshals[m];
        var md2 = (jm.x - px) * (jm.x - px) + (jm.z - pz) * (jm.z - pz);
        var txR = px, tzR = pz;
        if (p2R) {
          var md2_2 = (jm.x - p2xR) * (jm.x - p2xR) + (jm.z - p2zR) * (jm.z - p2zR);
          if (md2_2 < md2) { md2 = md2_2; txR = p2xR; tzR = p2zR; }
        }
        jm.actor.root.visible = (md2 < 36100);
        if (md2 < 22500 && jm.actor.actor && window.CMR.CrowdRig) {
          window.CMR.CrowdRig.animateMarshal(jm.actor.actor, animT, jm.phase, txR - jm.x, tzR - jm.z, jm.actor.root.rotation.y, "stop");
        }
      }

      // 3. Autos civiles de cruces secundarios frenando 10m antes del tramo!
      for (var i = 0; i < civilianCars.length; i++) {
        var c = civilianCars[i];
        var d2 = (c.anchor.x - px) * (c.anchor.x - px) + (c.anchor.z - pz) * (c.anchor.z - pz);
        if (p2R) {
          var d2R = (c.anchor.x - p2xR) * (c.anchor.x - p2xR) + (c.anchor.z - p2zR) * (c.anchor.z - p2zR);
          if (d2R < d2) d2 = d2R;
        }
        c.actor.root.visible = (d2 < 44100);
        if (d2 > 44100) {
          if (c.curLat <= c.stopLat + 0.4) c.curLat = c.initLat;
          continue;
        }

        var rem = c.curLat - c.stopLat;
        var braking = false;
        if (rem > 0.12) {
          var targetSpd = Math.min(7.2, Math.max(0.6, rem * 0.72));
          if (rem < 9.0) braking = true;
          c.speed += (targetSpd - c.speed) * Math.min(1, stepDt * 4.5);
          c.curLat = Math.max(c.stopLat, c.curLat - c.speed * stepDt);
        } else {
          c.speed = 0;
          braking = true;
        }

        c.actor.brakeMat.color.setHex(braking ? 0xff2828 : 0x551010);

        var curP = sampleSideRoadPos(c, c.curLat, _srP0);
        var aheadP = sampleSideRoadPos(c, c.curLat - 1.6, _srP1);
        c.actor.root.position.set(curP.x, curP.y, curP.z);
        c.actor.root.rotation.order = "YXZ";
        c.actor.root.rotation.y = Math.atan2(aheadP.x - curP.x, aheadP.z - curP.z);
        c.actor.root.rotation.x = -Math.atan2(aheadP.y - curP.y, Math.hypot(aheadP.x - curP.x, aheadP.z - curP.z) + 1e-4);
      }

      // 4. Fauna rural (vacas y ovejas) trotando alejándose al pasar el auto
      for (var a = 0; a < animals.length; a++) {
        var an = animals[a];
        var ad2 = (an.x - px) * (an.x - px) + (an.z - pz) * (an.z - pz);
        an.actor.root.visible = (ad2 < 36100);
        if (ad2 > 36100) continue;

        if (ad2 < 4225 && carLoud) {
          an.spooked = Math.min(1.0, an.spooked + stepDt * 2.4);
        } else {
          an.spooked = Math.max(0.0, an.spooked - stepDt * 0.55);
        }

        if (an.spooked > 0.08) {
          var dispFromHome = Math.hypot(an.x - an.homeX, an.z - an.homeZ);
          if (dispFromHome < 9.5) {
            var nx = an.x + an.awayX * (2.6 * an.spooked) * stepDt;
            var nz = an.z + an.awayZ * (2.6 * an.spooked) * stepDt;
            if (isDryFn(nx, nz, 0.55) && !isNearRbFn(nx, nz, 18.0)) {
              an.x = nx; an.z = nz;
            }
            var targetY = Math.atan2(an.awayX, an.awayZ);
            var dy = targetY - an.yaw;
            while (dy >  Math.PI) dy -= Math.PI * 2;
            while (dy < -Math.PI) dy += Math.PI * 2;
            an.yaw += dy * Math.min(1, stepDt * 6.0);
          }
          an.phase += stepDt * (9.5 * an.spooked + 2.0);
          var sw = Math.sin(an.phase) * 0.45 * an.spooked;
          an.actor.legs[0].rotation.x =  sw;
          an.actor.legs[1].rotation.x = -sw;
          an.actor.legs[2].rotation.x = -sw;
          an.actor.legs[3].rotation.x =  sw;
          an.actor.bodyGroup.position.y = Math.abs(Math.cos(an.phase)) * 0.08 * an.spooked;
        } else {
          an.actor.legs[0].rotation.x *= 0.88;
          an.actor.legs[1].rotation.x *= 0.88;
          an.actor.legs[2].rotation.x *= 0.88;
          an.actor.legs[3].rotation.x *= 0.88;
          an.actor.bodyGroup.position.y *= 0.85;
        }

        var anY = getElevationAt(an.x, an.z);
        var sA = Math.sin(an.yaw), cA = Math.cos(an.yaw);
        var anYf = getElevationAt(an.x + sA * 0.6, an.z + cA * 0.6);
        var anYb = getElevationAt(an.x - sA * 0.6, an.z - cA * 0.6);
        var anYl = getElevationAt(an.x + cA * 0.4, an.z - sA * 0.4);
        var anYr = getElevationAt(an.x - cA * 0.4, an.z + sA * 0.4);
        an.actor.root.position.set(an.x, Math.min(anY, anYf, anYb) - 0.05, an.z);
        an.actor.root.rotation.order = "YXZ";
        an.actor.root.rotation.y = an.yaw;
        an.actor.root.rotation.x = Math.max(-0.28, Math.min(0.28, -Math.atan2(anYf - anYb, 1.2)));
        an.actor.root.rotation.z = Math.max(-0.24, Math.min(0.24,  Math.atan2(anYl - anYr, 0.8)));
      }
    }

    var ruralWeatherMats = [];
    var seenRuralM = {};
    group.traverse(function (o) {
      if (o.isMesh && o.material && o.material.userData && o.material.userData.ruralWeather && !seenRuralM[o.material.uuid]) {
        seenRuralM[o.material.uuid] = true;
        ruralWeatherMats.push({
          mat: o.material,
          kind: o.material.userData.ruralWeather,
          origHex: o.material.userData.origHex
        });
      }
    });

    function setWeather(wId) {
      var mode = (wId === "snowfall") ? "snow" : ((wId === "rain") ? "rain" : "dry");
      var tmpC = new THREE.Color();
      var snowC = new THREE.Color(0xeef5fc);
      var mudC  = new THREE.Color(0x523d2b);
      for (var i = 0; i < ruralWeatherMats.length; i++) {
        var r = ruralWeatherMats[i];
        tmpC.setHex(r.origHex);
        if (mode === "snow") tmpC.lerp(snowC, r.kind === "roof" ? 0.88 : 0.86);
        else if (mode === "rain") tmpC.lerp(mudC, r.kind === "road" ? 0.65 : 0.30);
        r.mat.color.copy(tmpC);
        r.mat.needsUpdate = true;
      }
    }

    return {
      update: update,
      setWeather: setWeather,
      cullForCamera: function (cam) {
        if (ruralCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
          window.CMR.SpatialChunks.cullChunks(ruralCullList, null, cam);
        }
      },
      stats: {
        parallelRoads: parallelRoads.length,
        parallelCars: parallelCars.length,
        civilianCars: civilianCars.length,
        animals: animals.length
      }
    };
  }

  window.CMR.RuralLifeHD = {
    populate: populateRuralLife
  };
})();
