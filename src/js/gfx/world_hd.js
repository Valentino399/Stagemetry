/* ==========================================================
   Stagemetry v5.24 — Motor de Ambientación CMR 2005 Realista
   Implementa los Bloques A y B de forma fiel por país en TODOS
   los tramos (100% InstancedMesh / BufferGeometry -> 60 FPS!):
   1. Cruces y Desvíos Reales (`junctions`): ramal secundario de
      48m que continúa recto en curvas cerradas, bloqueado con
      malla naranja y flechas de desvío (tenés que doblar bien!).
   2. Muros de Contención de Piedra Altos (4.2m) con Musgo/Hiedra
      en cortes de montaña (`rockCut`) y horquillas de montaña
      (España, Mónaco, Japón, Alemania, Reino Unido, Grecia, Arg).
   3. Mallas Naranjas Continuas de Rally (`Orange Mesh Fence`)
      tensadas en exteriores de curvas y zonas de público.
   4. Camionetas 4x4 / Pickups Estacionadas + Carteles Elevados
      de Sponsors sobre postes de madera (Pipercross, Compomotive,
      Brembo, Certina, Michelin, Stagemetry).
   5. Señales Viales Triangulares Reales (Desprendimiento de rocas,
      Cruce/Desvío, Curva peligrosa, Puente estrecho).
   6. Campos Agrícolas de Trigo/Maíz Dorado (Alemania, UK, España).
   7. Torres Metálicas de Alta Tensión con cables colgando (DE/ES/UK/FI/US).
   8. Estaciones de Esquí: Chalets alpinos de madera y Telesillas
      subiendo la ladera nevada (solo Suecia y Monte Carlo!).
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};
  if (typeof THREE === "undefined") return;

  var texCache = {};

  function getOrangeMeshTexture() {
    if (texCache.orangeMesh) return texCache.orangeMesh;
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    // Malla plástica naranja rally con cuadrícula semitransparente!
    ctx.fillStyle = "rgba(235, 102, 18, 0.34)";
    ctx.fillRect(0, 8, 128, 112);
    ctx.strokeStyle = "#f26a1b";
    ctx.lineWidth = 4;
    for (var x = 0; x <= 128; x += 16) { ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, 122); ctx.stroke(); }
    for (var y = 10; y <= 120; y += 16) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(128, y); ctx.stroke(); }
    ctx.fillStyle = "#d94e0f";
    ctx.fillRect(0, 4, 128, 8);
    ctx.fillRect(0, 116, 128, 8);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    texCache.orangeMesh = tex;
    return tex;
  }

  function getRetainingWallTexture() {
    if (texCache.retainWall) return texCache.retainWall;
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#3c3a35";
    ctx.fillRect(0, 0, 256, 256);
    // Hiladas inclinadas de bloques irregulares de piedra + musgo/humedad en juntas!
    for (var row = 0; row < 14; row++) {
      var y0 = row * 18.2;
      var xShift = (row % 2) * 20;
      for (var col = -1; col < 8; col++) {
        var x0 = col * 36 + xShift;
        var v = 72 + ((row * 29 + col * 43) & 39);
        ctx.fillStyle = "rgb(" + v + "," + (v - 2) + "," + (v - 7) + ")";
        ctx.fillRect(x0 + 2, y0 + 2, 32, 15);
        // Parches sutiles de musgo verde oscuro y humedad vertical (Fotos 6 y 8!)
        if (((row * 11 + col * 17) % 7) === 0) {
          ctx.fillStyle = "rgba(42, 74, 30, 0.45)";
          ctx.fillRect(x0 + 3, y0 + 2, 24, 12);
        }
      }
    }
    // Franja frondosa de musgo/hiedra en el borde superior y base húmeda oscura
    var gTop = ctx.createLinearGradient(0, 0, 0, 48);
    gTop.addColorStop(0.0, "rgba(38, 72, 26, 0.82)");
    gTop.addColorStop(1.0, "rgba(38, 72, 26, 0.0)");
    ctx.fillStyle = gTop; ctx.fillRect(0, 0, 256, 48);

    var gBot = ctx.createLinearGradient(0, 210, 0, 256);
    gBot.addColorStop(0.0, "rgba(18, 22, 16, 0.0)");
    gBot.addColorStop(1.0, "rgba(18, 22, 16, 0.62)");
    ctx.fillStyle = gBot; ctx.fillRect(0, 210, 256, 46);

    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    texCache.retainWall = tex;
    return tex;
  }

  function getTriangleSignTexture(kind) {
    var key = "tri_" + kind;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    // Triángulo vial europeo blanco con grueso borde rojo!
    ctx.beginPath();
    ctx.moveTo(64, 10); ctx.lineTo(118, 114); ctx.lineTo(10, 114); ctx.closePath();
    ctx.fillStyle = "#f4f6f8"; ctx.fill();
    ctx.lineWidth = 13; ctx.lineJoin = "round"; ctx.strokeStyle = "#d61e24"; ctx.stroke();

    ctx.fillStyle = "#16191f"; ctx.strokeStyle = "#16191f";
    if (kind === "rocks") {
      // Desprendimiento de rocas (Foto 3!)
      ctx.beginPath(); ctx.moveTo(30, 104); ctx.lineTo(54, 46); ctx.lineTo(58, 104); ctx.closePath(); ctx.fill();
      var rks = [[68, 64, 5], [76, 80, 6], [66, 94, 5], [84, 96, 6], [74, 52, 3.5]];
      for (var i = 0; i < rks.length; i++) {
        ctx.beginPath(); ctx.arc(rks[i][0], rks[i][1], rks[i][2], 0, Math.PI * 2); ctx.fill();
      }
    } else if (kind === "junction") {
      // Cruce / Desvío
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(64, 104); ctx.lineTo(64, 46); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(42, 74); ctx.lineTo(86, 74); ctx.stroke();
    } else if (kind === "bridge") {
      // Puente estrecho
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(48, 104); ctx.lineTo(48, 78); ctx.lineTo(56, 66); ctx.lineTo(56, 46); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(80, 104); ctx.lineTo(80, 78); ctx.lineTo(72, 66); ctx.lineTo(72, 46); ctx.stroke();
    } else {
      // Curva peligrosa
      ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(54, 104); ctx.lineTo(54, 72); ctx.quadraticCurveTo(54, 52, 78, 52); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(84, 52); ctx.lineTo(72, 42); ctx.lineTo(72, 62); ctx.closePath(); ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getSponsorBillboardTexture(idx) {
    var key = "spb_" + idx;
    if (texCache[key]) return texCache[key];
    var brands = [
      { bg: "#e8ecef", fg: "#b91c1c", sub: "#1e293b", name: "AEROFLOW", tag: "PERFORMANCE AIR FILTERS" },
      { bg: "#d9b81e", fg: "#162d6b", sub: "#162d6b", name: "KRONWHEEL", tag: "MOTORSPORT WHEELS" },
      { bg: "#d92228", fg: "#ffffff", sub: "#fde68a", name: "BRENNO", tag: "HIGH PERFORMANCE BRAKES" },
      { bg: "#141820", fg: "#ffffff", sub: "#e62e2d", name: "TEMPORA", tag: "PRECISION TIMING · SM" },
      { bg: "#1c3d8f", fg: "#facc15", sub: "#ffffff", name: "NORDGRIP", tag: "RALLY GRAVEL & TARMAC" },
      { bg: "#f4f6f8", fg: "#16181c", sub: "#c81e1e", name: "STAGEMETRY", tag: "OFFICIAL CHAMPIONSHIP" }
    ];
    var b = brands[idx % brands.length];
    var c = document.createElement("canvas"); c.width = 256; c.height = 96;
    var ctx = c.getContext("2d");
    ctx.fillStyle = b.bg; ctx.fillRect(0, 0, 256, 96);
    ctx.strokeStyle = b.fg; ctx.lineWidth = 5; ctx.strokeRect(4, 4, 248, 88);
    ctx.fillStyle = b.fg;
    ctx.font = "italic 900 30px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(b.name, 128, 42);
    ctx.fillStyle = b.sub;
    ctx.font = "700 13px Arial";
    ctx.fillText(b.tag, 128, 72);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getWheatTexture() {
    if (texCache.wheat) return texCache.wheat;
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, "#e0c46c");
    g.addColorStop(0.55, "#c9a44b");
    g.addColorStop(1.0, "#6e5628");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 160; i++) {
      var x = (i * 19) % 128;
      ctx.strokeStyle = (i % 3 === 0) ? "rgba(246,228,158,0.65)" : "rgba(116,88,36,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, 128); ctx.lineTo(x + ((i % 5) - 2) * 3, 6 + (i % 18)); ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    texCache.wheat = tex;
    return tex;
  }

  function getDecoyRoadSet(countryId, surface) {
    var surfKind = (surface === "tarmac") ? "tarmac" : ((surface === "snow" || countryId === "sweden") ? "snow" : "dirt");
    if (window.CMR.Textures && window.CMR.Textures.createSecondaryRoadSet) {
      return window.CMR.Textures.createSecondaryRoadSet(countryId, surfKind);
    }
    var key = "decoy_" + countryId + "_" + surfKind;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = surfKind === "tarmac" ? "#363b42" : (surfKind === "snow" ? "#cddae8" : "#8f6f4c");
    ctx.fillRect(0, 0, 256, 256);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    texCache[key] = { map: tex, normalMap: null, normalScale: 0.65, roughness: 0.94, roughnessWet: 0.65, skirtHex: 0x5c6e3c };
    return texCache[key];
  }

  function getRallyBarrelTexture() {
    if (texCache.barrel) return texCache.barrel;
    var c = document.createElement("canvas"); c.width = 64; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#d92620"; ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = "#f2f4f7";
    ctx.fillRect(0, 34, 64, 24);
    ctx.fillRect(0, 82, 64, 20);
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 32, 64, 3); ctx.fillRect(0, 80, 64, 3);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache.barrel = tex;
    return tex;
  }

  function getBarricadeBoardTexture() {
    if (texCache.barricade) return texCache.barricade;
    var c = document.createElement("canvas"); c.width = 256; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f4f6f8"; ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = "#dc2626";
    for (var x = -64; x < 320; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 64); ctx.lineTo(x + 24, 64); ctx.lineTo(x + 48, 0); ctx.lineTo(x + 24, 0);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#1e2228"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 60);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache.barricade = tex;
    return tex;
  }

  function getNoEntrySignTexture() {
    if (texCache.noEntry) return texCache.noEntry;
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fillStyle = "#dc2626"; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(24, 53, 80, 22);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache.noEntry = tex;
    return tex;
  }

  function makeInst(geo, mat, mats, cols, opts) {
    if (!mats || !mats.length) return null;
    if (opts && opts.cullList && window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced) {
      return window.CMR.SpatialChunks.chunkInstanced(geo, mat, mats, cols, opts);
    }
    var inst = new THREE.InstancedMesh(geo, mat, mats.length);
    var cTmp = cols ? new THREE.Color() : null;
    for (var i = 0; i < mats.length; i++) {
      inst.setMatrixAt(i, mats[i]);
      if (cols && cols[i] !== undefined) {
        cTmp.setHex(cols[i]);
        inst.setColorAt(i, cTmp);
      }
      if (opts && opts.slotMapOut) opts.slotMapOut[i] = { mesh: inst, index: i };
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.frustumCulled = false;
    return inst;
  }

  function populateCMR2005World(group, pts, totalLength, country, roadHW, getElevationAt, isClearOfRoad, colWorld, rand, opts) {
    opts = opts || {};
    var stageDef = opts.stageDef || {};
    if (stageDef.urban) return null;

    var cId = country ? country.id : "finland";
    var surf = country ? country.surface : "gravel";
    var isMob = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var isInRbFn     = opts.isInRoundabout || function () { return false; };
    var isNearRbFn   = opts.isNearRoundabout || function () { return false; };
    var isInRiverFn  = opts.isInBridgeRiver || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var isDryFn      = opts.isDryGround || function () { return true; };
    var startIdx     = opts.startIdx || 12;
    var finishIdx    = opts.finishIdx || (pts.length - 16);
    var rockCuts     = Array.isArray(stageDef.rockCuts) ? stageDef.rockCuts : [];
    var junctionUs   = Array.isArray(stageDef.junctionZones) ? stageDef.junctionZones : [];
    var reserveClear = opts.reserveClearZone || function () {};
    var isInClearFn  = opts.isInClearZone || function () { return false; };
    var regRoadExcl  = opts.registerRoadExclusion || function () {};
    var chkRoadClr   = opts.checkRoadClearance || function () { return true; };
    var regWallZone  = opts.registerWallZone || function () {};
    var inWallZone   = opts.isInWallZone || function () { return false; };
    var regOpening   = opts.registerRoadOpening || function () {};

    var worldGrp = new THREE.Group();
    worldGrp.name = "CMR2005WorldHD_" + cId;
    group.add(worldGrp);

    var dummy = new THREE.Object3D();
    var meshPos = [], meshUvs = [], meshIdx = [], mvc = 0;
    var meshStakeMats = [];
    // v5.41 — Malla naranja destructible (se rompe y queda caída en el suelo igual que la cinta roja!)
    var orangeMeshMgr = (window.CMR.SafetyTapeHD && window.CMR.SafetyTapeHD.create)
      ? window.CMR.SafetyTapeHD.create(worldGrp, getElevationAt, {
          texture: getOrangeMeshTexture(),
          yBottom: 0.0,
          yTop: 1.12,
          uRepeatPerM: 0.55,
          stakeColor: 0x5c4028,
          stakeHeight: 1.35,
          transparent: true,
          alphaTest: 0.12,
          gravity: 16.5,
          drag: 4.2,
          flutterAmp: 0.012
        })
      : null;
    var decoyPos = [], decoyUvs = [], decoyIdx = [], dvc = 0;
    var decoySkirtPos = [], decoySkirtIdx = [], dskvc = 0;
    var retainPos = [], retainUvs = [], retainIdx = [], rvc = 0;
    var pickupBodyMats = [], pickupCols = [], pickupCabMats = [], pickupWheelMats = [];
    var billPostMats = [];
    var billBuckets = [[], [], [], [], [], []];
    var signPoleMats = [];
    var signBuckets = { rocks: [], junction: [], curve: [], bridge: [] };
    var cmrSignLinks = []; // { x, y, z, poleIdx, kind: "noentry"|bucketKey, signIdx }
    var pylonMats = [], pylonArmMats = [], wireVerts = [];
    var wheatMats = [];
    var chaletWallMats = [], chaletRoofMats = [], liftPoleMats = [], liftBarMats = [], liftWireVerts = [];
    var barrelMats = [], barricadeMats = [], barricadeLegMats = [], coneMats = [], coneCollarMats = [];
    var noEntryMats = [], hayBlockMats = [], lowSponsorMats = [];
    var redChevBoardMats = [], redChevPostMats = [], roadMarshalRoots = [];
    var farmWallMats = [], farmRoofMats = [], farmFoundMats = [], farmStopBeamMats = [];
    var chaletFoundMats = [];

    function getRedChevronTexture() {
      if (texCache.redChev) return texCache.redChev;
      var c = document.createElement("canvas"); c.width = 256; c.height = 128;
      var ctx = c.getContext("2d");
      ctx.fillStyle = "#f4f6f8"; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = "#dc2626";
      for (var x = -48; x < 280; x += 84) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + 42, 0); ctx.lineTo(x + 92, 64);
        ctx.lineTo(x + 42, 128); ctx.lineTo(x, 128); ctx.lineTo(x + 50, 64);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "#181c22"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 122);
      var tex = new THREE.CanvasTexture(c);
      if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
      tex.encoding = THREE.sRGBEncoding;
      texCache.redChev = tex;
      return tex;
    }

    // Coloca 3 carteles chevron rojos/blancos (`>>>`) guiando la trazada oficial en cada bifurcación (estilo Panzerplatte!)
    function placeJunctionChevrons(centerIdx, sideOfRoad) {
      var offsets = [-3, 0, 3];
      for (var ci = 0; ci < offsets.length; ci++) {
        var idxC = Math.max(startIdx + 4, Math.min(finishIdx - 4, centerIdx + offsets[ci]));
        var cn = pts[idxC];
        if (!cn || isInTunnelFn(cn.u, 0.015) || isInBridgeFn(cn.u, 0.015)) continue;
        var latC = (cn.halfWidth || roadHW) + 1.95;
        var cx = cn.pos.x + cn.right.x * sideOfRoad * latC;
        var cz = cn.pos.z + cn.right.z * sideOfRoad * latC;
        if (!hasTileFn(cx, cz) || !isDryFn(cx, cz, 0.30) || inWallZone(cx, cz, 1.35)) continue;
        var cy = getElevationAt(cx, cz) - 0.12;
        var yawC = Math.atan2(cn.tan.x, cn.tan.z) + (sideOfRoad > 0 ? 0.36 : -0.36);
        dummy.position.set(cx, cy + 1.28, cz);
        dummy.rotation.set(0, yawC, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        redChevBoardMats.push(dummy.matrix.clone());
        dummy.position.set(cx, cy + 0.55, cz);
        dummy.updateMatrix();
        redChevPostMats.push(dummy.matrix.clone());
        reserveClear(cx, cz, 1.8, 3.8);
      }
    }

    function placeBlockMarshal(mx, mz, yaw) {
      if (!window.CMR.CrowdRig || !window.CMR.CrowdRig.createArticulatedActor) return;
      if (!hasTileFn(mx, mz) || !isDryFn(mx, mz, 0.35)) return;
      var actor = window.CMR.CrowdRig.createArticulatedActor({
        vestHex: 0xd9f91a, vestEmissive: 0x3b4800, pantsHex: 0x1e293b, sleeveHex: 0x263244, hatHex: 0x181e28
      });
      var paddle = new THREE.Group();
      var stM = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 5), new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
      stM.position.y = 0.18;
      var dsk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
      dsk.rotation.x = Math.PI * 0.5; dsk.position.y = 0.44;
      paddle.add(stM, dsk);
      if (actor.handR) actor.handR.add(paddle);
      actor.root.position.set(mx, getElevationAt(mx, mz), mz);
      actor.root.rotation.y = yaw;
      worldGrp.add(actor.root);
      roadMarshalRoots.push({ actor: actor, phase: rand() * 6.28 });
      reserveClear(mx, mz, 2.2, 4.6);
    }

    function placeRallyRoadblock(cx, cz, dirX, dirZ, rX, rZ, roadHalfW, style) {
      var bYaw = Math.atan2(dirX, dirZ);
      var spanW = roadHalfW + 0.65;
      var cyCenter = getElevationAt(cx, cz) + 0.095;

      var barrelOffsets = (style === "main_cut")
        ? [-spanW, -spanW * 0.62, spanW * 0.62, spanW]
        : [-spanW * 0.92, -spanW * 0.48, spanW * 0.48, spanW * 0.92];
      for (var bi = 0; bi < barrelOffsets.length; bi++) {
        var bx = cx + rX * barrelOffsets[bi];
        var bz = cz + rZ * barrelOffsets[bi];
        var by = getElevationAt(bx, bz) + 0.095;
        dummy.position.set(bx, by + 0.56, bz);
        dummy.rotation.set(0, bYaw + bi * 0.5, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        barrelMats.push(dummy.matrix.clone());
      }

      dummy.position.set(cx, cyCenter + 0.78, cz);
      dummy.rotation.set(0, bYaw, 0);
      dummy.scale.set(Math.max(0.85, (roadHalfW * 0.92) / 3.4), 1, 1);
      dummy.updateMatrix();
      barricadeMats.push(dummy.matrix.clone());
      for (var lg = -1; lg <= 1; lg += 2) {
        var lx = cx + rX * lg * Math.min(1.6, roadHalfW * 0.40);
        var lz = cz + rZ * lg * Math.min(1.6, roadHalfW * 0.40);
        dummy.position.set(lx, getElevationAt(lx, lz) + 0.59, lz);
        dummy.rotation.set(0, bYaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        barricadeLegMats.push(dummy.matrix.clone());
      }

      var coneSpots = [[-spanW * 0.78, -1.6], [spanW * 0.78, -1.6], [0, -1.35]];
      for (var ci = 0; ci < coneSpots.length; ci++) {
        var kX = cx + rX * coneSpots[ci][0] + dirX * coneSpots[ci][1];
        var kZ = cz + rZ * coneSpots[ci][0] + dirZ * coneSpots[ci][1];
        var kY = getElevationAt(kX, kZ) + 0.095;
        dummy.position.set(kX, kY + 0.36, kZ);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        coneMats.push(dummy.matrix.clone());
        dummy.position.set(kX, kY + 0.42, kZ);
        dummy.updateMatrix();
        coneCollarMats.push(dummy.matrix.clone());
      }

      var neX = cx - rX * (spanW * 0.76) - dirX * 0.45;
      var neZ = cz - rZ * (spanW * 0.76) - dirZ * 0.45;
      var neY = getElevationAt(neX, neZ) + 0.095;
      dummy.position.set(neX, neY + 1.05, neZ);
      dummy.rotation.set(0, bYaw + Math.PI, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cmrSignLinks.push({ x: neX, y: neY, z: neZ, poleIdx: signPoleMats.length, kind: "noentry", signIdx: noEntryMats.length });
      signPoleMats.push(dummy.matrix.clone());
      dummy.position.set(neX, neY + 2.02, neZ);
      dummy.updateMatrix();
      noEntryMats.push(dummy.matrix.clone());

      if (style === "main_cut") {
        var nHay = 4;
        for (var hi = 0; hi < nHay; hi++) {
          var hf = ((hi + 0.5) / nHay - 0.5) * (roadHalfW * 1.65);
          var hx = cx + rX * hf + dirX * 2.15;
          var hz = cz + rZ * hf + dirZ * 2.15;
          var hy = getElevationAt(hx, hz);
          dummy.position.set(hx, hy + 0.62, hz);
          dummy.rotation.set(0, bYaw + (hi % 2 === 0 ? 0.06 : -0.05), 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          hayBlockMats.push(dummy.matrix.clone());
        }
        for (var sb = -1; sb <= 1; sb += 2) {
          var sbx = cx + rX * sb * (roadHalfW * 0.44) + dirX * 0.95;
          var sbz = cz + rZ * sb * (roadHalfW * 0.44) + dirZ * 0.95;
          var sby = getElevationAt(sbx, sbz);
          dummy.position.set(sbx, sby + 0.48, sbz);
          dummy.rotation.set(0, bYaw + Math.PI, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          lowSponsorMats.push(dummy.matrix.clone());
        }
        // v5.37 — Sin autos-caja bloqueando la vista detrás del corte de ruta!
      }

      // Comisario de pista con chaleco reflectante junto al bloqueo
      placeBlockMarshal(cx + rX * (spanW * 0.78) + dirX * 0.65, cz + rZ * (spanW * 0.78) + dirZ * 0.65, bYaw + Math.PI);

      // v5.37 — Camino secundario limpio sin autos-caja detrás de la barrera!

      pushOrangeMeshSpan(cx - rX * (spanW + 0.5), cz - rZ * (spanW + 0.5), cx + rX * (spanW + 0.5), cz + rZ * (spanW + 0.5), 1.05);
      // Colisionador sólido `roadblock` de espesor 0.72m -> impide atravesar la barrera o salir del mapa!
      if (colWorld) {
        colWorld.addSegment(cx - rX * (spanW + 0.6), cz - rZ * (spanW + 0.6), cx + rX * (spanW + 0.6), cz + rZ * (spanW + 0.6), 0.72, "roadblock");
      }
    }

    function pushOrangeMeshSpan(x0, z0, x1, z1, hMesh) {
      var segs = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / 3.4));
      var hm = hMesh || 1.15;
      for (var s = 0; s < segs; s++) {
        var f0 = s / segs, f1 = (s + 1) / segs;
        var ax = x0 + (x1 - x0) * f0, az = z0 + (z1 - z0) * f0;
        var bx = x0 + (x1 - x0) * f1, bz = z0 + (z1 - z0) * f1;
        if (!hasTileFn(ax, az) || !hasTileFn(bx, bz)) continue;
        var ay = getElevationAt(ax, az) - 0.04;
        var by = getElevationAt(bx, bz) - 0.04;
        if (orangeMeshMgr) {
          orangeMeshMgr.addTapeSegment(ax, ay, az, bx, by, bz);
        } else {
          meshPos.push(ax, ay, az, ax, ay + hm, az, bx, by, bz, bx, by + hm, bz);
          meshUvs.push(s * 1.4, 0, s * 1.4, 1, (s + 1) * 1.4, 0, (s + 1) * 1.4, 1);
          meshIdx.push(mvc, mvc + 1, mvc + 2, mvc + 1, mvc + 3, mvc + 2);
          mvc += 4;
          dummy.position.set(ax, ay + hm * 0.5, az);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          meshStakeMats.push(dummy.matrix.clone());
        }
      }
      if (!orangeMeshMgr) {
        var ey = getElevationAt(x1, z1) - 0.06;
        dummy.position.set(x1, ey + hm * 0.5, z1);
        dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        meshStakeMats.push(dummy.matrix.clone());
      }
    }

    function addTriangleSignAt(idxNode, side, kind) {
      if (idxNode < startIdx + 4 || idxNode > finishIdx - 6) return;
      var nd = pts[idxNode];
      if (!nd || isInTunnelFn(nd.u, 0.015) || isInBridgeFn(nd.u, 0.015)) return;
      var sLat = (nd.halfWidth || roadHW) + 1.85;
      var sx = nd.pos.x + nd.right.x * side * sLat;
      var sz = nd.pos.z + nd.right.z * side * sLat;
      if (!hasTileFn(sx, sz) || !isDryFn(sx, sz, 0.35) || inWallZone(sx, sz, 1.35)) return;
      var sy = getElevationAt(sx, sz) - 0.15;
      var sYaw = Math.atan2(nd.tan.x, nd.tan.z) + Math.PI;
      dummy.position.set(sx, sy + 1.20, sz);
      dummy.rotation.set(0, sYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      cmrSignLinks.push({ x: sx, y: sy + 0.15, z: sz, poleIdx: signPoleMats.length, kind: kind, signIdx: signBuckets[kind].length });
      signPoleMats.push(dummy.matrix.clone());
      dummy.position.set(sx, sy + 2.38, sz);
      dummy.updateMatrix();
      signBuckets[kind].push(dummy.matrix.clone());
      reserveClear(sx, sz, 1.8, 4.2);
    }

    // ========================================================
    // 1A. CRUCES DONDE LA CARRETERA PRINCIPAL SIGUE RECTA Y SE CORTA (Foto WRC!)
    //     El camino principal continúa ~56m haciendo tope exacto en la intersección,
    //     bloqueado con fardos, sponsors, barriles rojo/blanco, barrera, conos y auto!
    // ========================================================
    // v5.29 — Constructor de ramal 3D con corona de 3 vértices + faldones de terraplén (-1.20m) y costura exacta al borde!
    //   Si `seamTanX/Z` se pasa, la fila s=0 se alinea 100% paralela al borde exterior de la pista (0% cuña sobre la calzada!)
    function appendBranchRibbon(startX, startZ, startY, dirX, dirZ, rX, rZ, halfW, lengthM, steps, curveAng, seamTanX, seamTanZ) {
      var stepL = lengthM / steps;
      var curX = startX, curZ = startZ;
      var curYaw = Math.atan2(dirX, dirZ);
      var prev = null;
      for (var s = 0; s <= steps; s++) {
        if (s > 0) {
          curYaw += (curveAng || 0) / steps;
          curX += Math.sin(curYaw) * stepL;
          curZ += Math.cos(curYaw) * stepL;
        }
        var dX = Math.sin(curYaw), dZ = Math.cos(curYaw);
        var rtX = dZ, rtZ = -dX;
        var flareT = Math.max(0, Math.min(1, s / 4.0));
        var flareSmooth = flareT * flareT * (3.0 - 2.0 * flareT);
        var wNow = halfW * (1.0 + (1.0 - flareSmooth) * 0.42);
        var axX = rtX, axZ = rtZ;
        if (s < 4 && seamTanX !== undefined && seamTanZ !== undefined) {
          var sDot = seamTanX * rtX + seamTanZ * rtZ;
          var sg = (sDot >= 0) ? 1 : -1;
          axX = seamTanX * sg * (1.0 - flareSmooth) + rtX * flareSmooth;
          axZ = seamTanZ * sg * (1.0 - flareSmooth) + rtZ * flareSmooth;
          var axL = Math.hypot(axX, axZ) + 1e-6;
          axX /= axL; axZ /= axL;
        }
        var lx = curX - axX * wNow, lz = curZ - axZ * wNow;
        var rx = curX + axX * wNow, rz = curZ + axZ * wNow;

        var yL, yC, yR;
        var distEndB = steps - s;
        var lift = (distEndB === 0) ? -0.03 : ((distEndB === 1) ? 0.025 : 0.085);
        var gL = getElevationAt(lx, lz);
        var gC = getElevationAt(curX, curZ);
        var gR = getElevationAt(rx, rz);
        var rawYL = gL + lift;
        var rawYC = Math.max(gC, 0.5 * (gL + gR)) + lift + 0.025;
        var rawYR = gR + lift;
        if (s < 4) {
          yL = (startY + 0.018) * (1.0 - flareSmooth) + rawYL * flareSmooth;
          yC = (startY + 0.024) * (1.0 - flareSmooth) + rawYC * flareSmooth;
          yR = (startY + 0.018) * (1.0 - flareSmooth) + rawYR * flareSmooth;
        } else {
          yL = rawYL; yC = rawYC; yR = rawYR;
        }

        var sxL = lx - (curX - lx) * 0.24, szL = lz - (curZ - lz) * 0.24;
        var sxR = rx + (rx - curX) * 0.24, szR = rz + (rz - curZ) * 0.24;
        var ySkL = getElevationAt(sxL, szL) - 0.20;
        var ySkR = getElevationAt(sxR, szR) - 0.20;

        if (prev) regRoadExcl(prev.cx, prev.cz, curX, curZ, wNow, 3.6);
        reserveClear(curX, curZ, wNow + 3.8, wNow + 7.0);

        var cur = { lx: lx, ly: yL, lz: lz, cx: curX, cy: yC, cz: curZ, rx: rx, ry: yR, rz: rz, sxL: sxL, ySkL: ySkL, szL: szL, sxR: sxR, ySkR: ySkR, szR: szR, uV: s * 0.36 };
        if (prev) {
          decoyPos.push(
            prev.lx, prev.ly, prev.lz,  prev.cx, prev.cy, prev.cz,  prev.rx, prev.ry, prev.rz,
            cur.lx,  cur.ly,  cur.lz,   cur.cx,  cur.cy,  cur.cz,   cur.rx,  cur.ry,  cur.rz
          );
          decoyUvs.push(
            0.0, prev.uV,  0.5, prev.uV,  1.0, prev.uV,
            0.0, cur.uV,   0.5, cur.uV,   1.0, cur.uV
          );
          decoyIdx.push(
            dvc, dvc + 1, dvc + 3,  dvc + 1, dvc + 4, dvc + 3,
            dvc + 1, dvc + 2, dvc + 4,  dvc + 2, dvc + 5, dvc + 4
          );
          dvc += 6;

          // Taludes sólidos de terraplén a ambos costados (omitidos en la embocadura s < 3 como en rotondas!)
          if (s >= 3) {
          decoySkirtPos.push(
            prev.sxL, prev.ySkL, prev.szL,  prev.lx, prev.ly, prev.lz,
            cur.sxL,  cur.ySkL,  cur.szL,   cur.lx,  cur.ly,  cur.lz
          );
          decoySkirtIdx.push(dskvc, dskvc + 1, dskvc + 2, dskvc + 1, dskvc + 3, dskvc + 2);
          dskvc += 4;

          decoySkirtPos.push(
            prev.rx, prev.ry, prev.rz,  prev.sxR, prev.ySkR, prev.szR,
            cur.rx,  cur.ry,  cur.rz,   cur.sxR,  cur.ySkR,  cur.szR
          );
          decoySkirtIdx.push(dskvc, dskvc + 1, dskvc + 2, dskvc + 1, dskvc + 3, dskvc + 2);
          dskvc += 4;
          }
        }
        prev = cur;
      }
    }

    var junctionNodes = [];
    for (var ju = 0; ju < junctionUs.length; ju++) {
      var jiExp = Math.max(startIdx + 12, Math.min(finishIdx - 12, Math.floor(junctionUs[ju] * (pts.length - 1))));
      junctionNodes.push(jiExp);
    }
    var maxJunc = isMob ? 3 : 4;
    var lastJuncIdx = -60;
    for (var ji = startIdx + 18; ji < finishIdx - 18 && junctionNodes.length < maxJunc; ji += 6) {
      if (ji - lastJuncIdx < 70) continue;
      var jn = pts[ji];
      if (isInTunnelFn(jn.u, 0.025) || isInBridgeFn(jn.u, 0.025)) continue;
      if (Math.abs(jn.curvature) < 0.095) continue;
      var outSide = (jn.curvature > 0) ? -1 : 1;
      if (getValleyFn(jn.u) === outSide) continue;
      var alreadyNear = false;
      for (var k = 0; k < junctionNodes.length; k++) {
        if (Math.abs(junctionNodes[k] - ji) < 55) { alreadyNear = true; break; }
      }
      if (alreadyNear) continue;
      junctionNodes.push(ji);
      lastJuncIdx = ji;
    }

    // ========================================================
    // 1A. CAMINOS SECUNDARIOS HERMITE QUE SE DESVÍAN Y VUELVEN A EMPALMAR (v5.32!)
    //     Reglas estrictas:
    //     - Empalme tangencial exacto en inicio (iA) y fin (iB) heredando X,Y,Z, ancho y peralte!
    //     - Pendiente estricta <= 12% (`maxSlope = 0.12`) tanto global como paso a paso + transversal <= 10%!
    //     - Si no hay reincorporación válida <= 12%, sigue curva de nivel hacia un caserío/granja plano con tope!
    // ========================================================
    var MAX_SLOPE = 0.12;
    var builtJunctionZones = [];

    function clampVertexOutsideMain(vx, vz, node, side, margin) {
      if (!node) return [vx, vz];
      var hw = (node.halfWidth || roadHW) + (margin || 0);
      var dx = vx - node.pos.x, dz = vz - node.pos.z;
      var lat = (dx * node.right.x + dz * node.right.z) * side;
      if (lat < hw) {
        var push = hw - lat;
        return [vx + node.right.x * side * push, vz + node.right.z * side * push];
      }
      return [vx, vz];
    }

    function appendHermiteBypassMesh(samples, halfW, startNode, endNode, sideA, sideB, isLoop) {
      var prev = null;
      var nS = samples.length;
      var BLEND_ROWS = 5;
      var yAnchorA = samples[0].y;
      var yAnchorB = samples[nS - 1].y;
      for (var s = 0; s < nS; s++) {
        var sp = samples[s];
        var isEnd = (s === nS - 1);
        var dStart = s;
        var dEnd = (nS - 1) - s;

        var wStart = (startNode && dStart < BLEND_ROWS) ? (1.0 - (dStart / BLEND_ROWS)) : 0.0;
        var wEnd   = (isLoop && endNode && dEnd < BLEND_ROWS) ? (1.0 - (dEnd / BLEND_ROWS)) : 0.0;
        wStart = wStart * wStart * (3.0 - 2.0 * wStart);
        wEnd   = wEnd * wEnd * (3.0 - 2.0 * wEnd);
        var wFlare = Math.max(wStart, wEnd);

        // Embocadura curva progresiva (estilo rotondas): ensanche suave de 1.52x -> 1.0x sin corte rectangular!
        var wNow = halfW * (1.0 + wFlare * 0.52);

        var axX = sp.rx, axZ = sp.rz;
        if (wStart > 0.001 && startNode) {
          var dotA = startNode.tan.x * sp.rx + startNode.tan.z * sp.rz;
          var sgA = (dotA >= 0) ? 1 : -1;
          axX = startNode.tan.x * sgA * wStart + sp.rx * (1.0 - wStart);
          axZ = startNode.tan.z * sgA * wStart + sp.rz * (1.0 - wStart);
          var lenA = Math.hypot(axX, axZ) + 1e-6;
          axX /= lenA; axZ /= lenA;
        } else if (wEnd > 0.001 && endNode) {
          var dotB = endNode.tan.x * sp.rx + endNode.tan.z * sp.rz;
          var sgB = (dotB >= 0) ? 1 : -1;
          axX = endNode.tan.x * sgB * wEnd + sp.rx * (1.0 - wEnd);
          axZ = endNode.tan.z * sgB * wEnd + sp.rz * (1.0 - wEnd);
          var lenB = Math.hypot(axX, axZ) + 1e-6;
          axX /= lenB; axZ /= lenB;
        }

        var lx = sp.x - axX * wNow, lz = sp.z - axZ * wNow;
        var rx = sp.x + axX * wNow, rz = sp.z + axZ * wNow;

        // Evitar que el vértice interior se pliegue dentro del carril principal en ángulos agudos!
        if (startNode && dStart <= BLEND_ROWS + 1) {
          var cLA = clampVertexOutsideMain(lx, lz, startNode, sideA, -0.18);
          var cRA = clampVertexOutsideMain(rx, rz, startNode, sideA, -0.18);
          lx = cLA[0]; lz = cLA[1]; rx = cRA[0]; rz = cRA[1];
        }
        if (isLoop && endNode && dEnd <= BLEND_ROWS + 1) {
          var cLB = clampVertexOutsideMain(lx, lz, endNode, sideB, -0.18);
          var cRB = clampVertexOutsideMain(rx, rz, endNode, sideB, -0.18);
          lx = cLB[0]; lz = cLB[1]; rx = cRB[0]; rz = cRB[1];
        }

        var lift = (!isLoop && isEnd) ? -0.02 : 0.075;
        var gL = getElevationAt(lx, lz);
        var gC = getElevationAt(sp.x, sp.z);
        var gR = getElevationAt(rx, rz);
        var rawYL = gL + lift;
        var rawYC = Math.max(gC, 0.5 * (gL + gR)) + lift + 0.022;
        var rawYR = gR + lift;

        var yL = rawYL, yC = rawYC, yR = rawYR;
        if (wStart > 0.001) {
          yL = (yAnchorA + 0.016) * wStart + rawYL * (1.0 - wStart);
          yC = (yAnchorA + 0.022) * wStart + rawYC * (1.0 - wStart);
          yR = (yAnchorA + 0.016) * wStart + rawYR * (1.0 - wStart);
        } else if (wEnd > 0.001) {
          yL = (yAnchorB + 0.016) * wEnd + rawYL * (1.0 - wEnd);
          yC = (yAnchorB + 0.022) * wEnd + rawYC * (1.0 - wEnd);
          yR = (yAnchorB + 0.016) * wEnd + rawYR * (1.0 - wEnd);
        }

        var sxL = lx - (sp.x - lx) * 0.28, szL = lz - (sp.z - lz) * 0.28;
        var sxR = rx + (rx - sp.x) * 0.28, szR = rz + (rz - sp.z) * 0.28;
        var ySkL = getElevationAt(sxL, szL) - 0.24;
        var ySkR = getElevationAt(sxR, szR) - 0.24;

        var emitSkirt = (s >= 3) && !(isLoop && s >= nS - 3);
        if (prev) {
          regRoadExcl(prev.cx, prev.cz, sp.x, sp.z, wNow, 3.6);
          decoyPos.push(
            prev.lx, prev.ly, prev.lz,  prev.cx, prev.cy, prev.cz,  prev.rx, prev.ry, prev.rz,
            lx,      yL,      lz,       sp.x,    yC,      sp.z,     rx,      yR,      rz
          );
          decoyUvs.push(
            0.0, prev.uV,  0.5, prev.uV,  1.0, prev.uV,
            0.0, sp.uV,    0.5, sp.uV,    1.0, sp.uV
          );
          decoyIdx.push(
            dvc, dvc + 1, dvc + 3,  dvc + 1, dvc + 4, dvc + 3,
            dvc + 1, dvc + 2, dvc + 4,  dvc + 2, dvc + 5, dvc + 4
          );
          dvc += 6;

          if (emitSkirt) {
            decoySkirtPos.push(
              prev.sxL, prev.ySkL, prev.szL,  prev.lx, prev.ly, prev.lz,
              sxL,      ySkL,      szL,       lx,      yL,      lz
            );
            decoySkirtIdx.push(dskvc, dskvc + 1, dskvc + 2, dskvc + 1, dskvc + 3, dskvc + 2);
            dskvc += 4;

            decoySkirtPos.push(
              prev.rx, prev.ry, prev.rz,  prev.sxR, prev.ySkR, prev.szR,
              rx,      yR,      rz,       sxR,      ySkR,      szR
            );
            decoySkirtIdx.push(dskvc, dskvc + 1, dskvc + 2, dskvc + 1, dskvc + 3, dskvc + 2);
            dskvc += 4;
          }
        }
        reserveClear(sp.x, sp.z, wNow + 3.8, wNow + 6.8);
        prev = { lx: lx, ly: yL, lz: lz, cx: sp.x, cy: yC, cz: sp.z, rx: rx, ry: yR, rz: rz, sxL: sxL, ySkL: ySkL, szL: szL, sxR: sxR, ySkR: ySkR, szR: szR, uV: sp.uV };
      }
    }

    function placeTerminalHamletStop(endPt, dirX, dirZ, halfW) {
      // Terminación orgánica en rellano plano (granja/caseta + viga tope de madera: NUNCA corte en el vacío!)
      var yawH = Math.atan2(dirX, dirZ);
      var rX = dirZ, rZ = -dirX;
      var stopX = endPt.x - dirX * 1.2, stopZ = endPt.z - dirZ * 1.2;
      var stopY = getElevationAt(stopX, stopZ);
      dummy.position.set(stopX, stopY + 0.55, stopZ);
      dummy.rotation.set(0, yawH, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      farmStopBeamMats.push(dummy.matrix.clone());

      var hx = endPt.x + dirX * 6.5, hz = endPt.z + dirZ * 6.5;
      if (hasTileFn(hx, hz) && isDryFn(hx, hz, 0.45) && isClearOfRoad(hx, hz, roadHW + 10.0)) {
        var hy = getElevationAt(hx, hz);
        var hMax = Math.max(hy, getElevationAt(hx + 3.5, hz), getElevationAt(hx - 3.5, hz), getElevationAt(hx, hz + 3.5), getElevationAt(hx, hz - 3.5));
        var hMin = Math.min(hy, getElevationAt(hx + 3.5, hz), getElevationAt(hx - 3.5, hz), getElevationAt(hx, hz + 3.5), getElevationAt(hx, hz - 3.5));
        if (hMax - hMin <= 1.35) {
          var baseFY = hMax + 0.04;
          dummy.position.set(hx, baseFY - 3.05, hz);
          dummy.rotation.set(0, yawH + Math.PI, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          farmFoundMats.push(dummy.matrix.clone());
          dummy.position.set(hx, baseFY + 2.05, hz);
          dummy.rotation.set(0, yawH + Math.PI, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          farmWallMats.push(dummy.matrix.clone());
          dummy.position.set(hx, baseFY + 5.20, hz);
          dummy.rotation.set(0, yawH + Math.PI * 0.25, 0); dummy.updateMatrix();
          farmRoofMats.push(dummy.matrix.clone());
          reserveClear(hx, hz, 6.8, 9.8);
          if (colWorld) colWorld.addCircle(hx, hz, 3.8, "building");
        }
      }
      reserveClear(stopX, stopZ, halfW + 2.5, halfW + 5.0);
    }

    function tryBuildHermiteBypassLoop(idxA, side) {
      var nA = pts[idxA];
      if (!nA || isInTunnelFn(nA.u, 0.025) || isInBridgeFn(nA.u, 0.025) || isInRbFn(nA.u, 0.04)) return false;
      if (getValleyFn(nA.u) === side) return false;
      var hwA = nA.halfWidth || roadHW;
      var yEdgeA = nA.pos.y + Math.tan(nA.camber || 0) * (side * hwA);
      var p0x = nA.pos.x + nA.right.x * side * (hwA - 0.14);
      var p0z = nA.pos.z + nA.right.z * side * (hwA - 0.14);

      // Buscar nodo de reincorporación `idxB` adelante (20..56 nodos = ~85m..235m) con pendiente global <= 12%!
      var spanCands = [28, 36, 44, 22, 52];
      var latCands  = [18, 25, 32];
      var bypassHW  = Math.min(3.4, hwA * 0.68);

      for (var scI = 0; scI < spanCands.length; scI++) {
        var idxB = idxA + spanCands[scI];
        if (idxB >= finishIdx - 14) continue;
        var nB = pts[idxB];
        if (!nB || isInTunnelFn(nB.u, 0.025) || isInBridgeFn(nB.u, 0.025) || isInRbFn(nB.u, 0.04)) continue;
        if (getValleyFn(nB.u) === side) continue;
        var hwB = nB.halfWidth || roadHW;
        var yEdgeB = nB.pos.y + Math.tan(nB.camber || 0) * (side * hwB);
        var p3x = nB.pos.x + nB.right.x * side * (hwB - 0.14);
        var p3z = nB.pos.z + nB.right.z * side * (hwB - 0.14);
        var chordLen = Math.hypot(p3x - p0x, p3z - p0z);
        if (chordLen < 55.0 || chordLen > 260.0) continue;
        if (Math.abs(yEdgeB - yEdgeA) / chordLen > MAX_SLOPE) continue;

        var idxMid = Math.floor((idxA + idxB) * 0.5);
        var nMid = pts[idxMid];
        if (getValleyFn(nMid.u) === side) continue;

        for (var lcI = 0; lcI < latCands.length; lcI++) {
          var bow = latCands[lcI];
          // 4 puntos de control Catmull-Rom con tangentes de salida y llegada alineadas a la ruta principal!
          var lead = Math.min(18.0, chordLen * 0.18);
          var c1x = p0x + nA.tan.x * lead + nA.right.x * side * (bow * 0.48);
          var c1z = p0z + nA.tan.z * lead + nA.right.z * side * (bow * 0.48);
          var cMidX = nMid.pos.x + nMid.right.x * side * (hwA + bow);
          var cMidZ = nMid.pos.z + nMid.right.z * side * (hwA + bow);
          var c2x = p3x - nB.tan.x * lead + nB.right.x * side * (bow * 0.48);
          var c2z = p3z - nB.tan.z * lead + nB.right.z * side * (bow * 0.48);

          var curveB = new THREE.CatmullRomCurve3([
            new THREE.Vector3(p0x, yEdgeA, p0z),
            new THREE.Vector3(c1x, getElevationAt(c1x, c1z), c1z),
            new THREE.Vector3(cMidX, getElevationAt(cMidX, cMidZ), cMidZ),
            new THREE.Vector3(c2x, getElevationAt(c2x, c2z), c2z),
            new THREE.Vector3(p3x, yEdgeB, p3z)
          ], false, "centripetal", 0.5);

          var lenB = curveB.getLength();
          if (lenB < 60.0 || Math.abs(yEdgeB - yEdgeA) / lenB > MAX_SLOPE) continue;

          var nSamp = Math.max(26, Math.min(96, Math.round(lenB / 2.5)));
          var stepLen = lenB / nSamp;
          var samps = [];
          var okLoop = true;
          var prevY = yEdgeA;

          for (var s = 0; s <= nSamp; s++) {
            var f = s / nSamp;
            var pt = curveB.getPointAt(f);
            var tn = curveB.getTangentAt(f);
            var tXZ = Math.hypot(tn.x, tn.z) + 1e-6;
            var tx = tn.x / tXZ, tz = tn.z / tXZ;
            var rx = tz, rz = -tx;
            var gy = (s === 0) ? yEdgeA : ((s === nSamp) ? yEdgeB : getElevationAt(pt.x, pt.z));

            if (!hasTileFn(pt.x, pt.z) || !isDryFn(pt.x, pt.z, 0.35) || isInRiverFn(pt.x, pt.z, 3.0)) { okLoop = false; break; }
            if (s >= 4 && s <= nSamp - 4 && !isClearOfRoad(pt.x, pt.z, roadHW + 4.5)) { okLoop = false; break; }
            if (s > 0) {
              var lGrade = Math.abs(gy - prevY) / stepLen;
              var gL = getElevationAt(pt.x - rx * bypassHW, pt.z - rz * bypassHW);
              var gR = getElevationAt(pt.x + rx * bypassHW, pt.z + rz * bypassHW);
              var cGrade = Math.abs(gR - gL) / (bypassHW * 2.0);
              if (lGrade > MAX_SLOPE || cGrade > 0.10) { okLoop = false; break; }
            }
            prevY = gy;
            samps.push({ x: pt.x, y: gy, z: pt.z, tx: tx, tz: tz, rx: rx, rz: rz, uV: s * 0.36 });
          }
          if (!okLoop) continue;

          // ¡BYPASS HERMITE/CATMULL-ROM 100% VÁLIDO! Construir malla + empalmes + bloqueos en ambas bocas + chevrons!
          appendHermiteBypassMesh(samps, bypassHW, nA, nB, side, side, true);
          var openPadU = Math.min(0.018, 18.0 / Math.max(200, totalLength));
          regOpening(nA.u, side, openPadU);
          regOpening(nB.u, side, openPadU);

          // Bloqueo completo en la entrada (`s = 4`) y cierre en la salida (`s = nSamp - 5`) bien dentro del ramal!
          var bEnt = samps[Math.min(4, samps.length - 2)];
          placeRallyRoadblock(bEnt.x, bEnt.z, bEnt.tx, bEnt.tz, bEnt.rx, bEnt.rz, bypassHW, "y_branch");
          var bExt = samps[Math.max(1, samps.length - 5)];
          placeRallyRoadblock(bExt.x, bExt.z, -bExt.tx, -bExt.tz, -bExt.rx, -bExt.rz, bypassHW, "rejoin_only");

          // Carteles chevron rojo/blanco (`>>>`) guiando la curva oficial principal + señal triangular de cruce!
          placeJunctionChevrons(idxA + 3, side);
          addTriangleSignAt(idxA - 9, side, "junction");
          builtJunctionZones.push({ u: nA.u, uEnd: nB.u, x: p0x, z: p0z, dirX: nA.tan.x, dirZ: nA.tan.z, isLoop: true });
          return true;
        }
      }
      return false;
    }

    // Construir primero bypasses reales que empalman de vuelta a la ruta (2 a 3 por tramo)!
    var maxLoops = isMob ? 2 : 3;
    var loopsBuilt = 0;
    var loopStep = Math.max(44, Math.floor((finishIdx - startIdx) / (maxLoops + 2)));
    for (var liB = startIdx + 20; liB < finishIdx - 56 && loopsBuilt < maxLoops; liB += loopStep) {
      var lNd = pts[liB];
      var prefSide = (Math.abs(lNd.curvature) > 0.04) ? ((lNd.curvature > 0) ? -1 : 1) : ((loopsBuilt % 2 === 0) ? 1 : -1);
      if (tryBuildHermiteBypassLoop(liB, prefSide) || tryBuildHermiteBypassLoop(liB, -prefSide)) {
        loopsBuilt++;
        liB += 24;
      }
    }

    // 1B. Continuaciones de carretera principal en curvas cerradas (siempre <= 12% y con remate en granja/tope!)
    for (var jb = 0; jb < junctionNodes.length; jb++) {
      var jIdx = junctionNodes[jb];
      var nPre = pts[Math.max(2, jIdx - 5)];
      var nApx = pts[jIdx];
      var overlapLoop = false;
      for (var lj = 0; lj < builtJunctionZones.length; lj++) {
        var bzJ = builtJunctionZones[lj];
        if (nApx.u >= bzJ.u - 0.04 && nApx.u <= (bzJ.uEnd || bzJ.u) + 0.04) { overlapLoop = true; break; }
      }
      if (overlapLoop) continue;

      var outS = (nApx.curvature > 0) ? -1 : 1;
      if (tryBuildHermiteBypassLoop(Math.max(startIdx + 12, jIdx - 3), outS)) continue;

      var jHW = (nPre.halfWidth || roadHW) * 0.88;
      var dirX = nPre.tan.x, dirZ = nPre.tan.z;
      var rX = nPre.right.x, rZ = nPre.right.z;
      var branchLen = 132.0;
      var bSteps = 34;
      var bStepL = branchLen / bSteps;
      var apxHW = nApx.halfWidth || roadHW;
      var startBX = nApx.pos.x + nApx.right.x * outS * (apxHW - 0.14);
      var startBZ = nApx.pos.z + nApx.right.z * outS * (apxHW - 0.14);
      var apxEdgeY = nApx.pos.y + Math.tan(nApx.camber || 0) * (outS * apxHW);

      // Seguir la curva de nivel (ajustando levemente el rumbo para mantener pendiente <= 12%!)
      var contourSamps = [{ x: startBX, y: apxEdgeY, z: startBZ, tx: dirX, tz: dirZ, rx: rX, rz: rZ, uV: 0 }];
      var curYawC = Math.atan2(dirX, dirZ);
      var cX = startBX, cZ = startBZ, prevCY = apxEdgeY;
      var okContour = true;
      for (var bs = 1; bs <= bSteps; bs++) {
        var bestYaw = curYawC, bestGrade = Infinity, bestX = cX, bestZ = cZ, bestY = prevCY;
        var tryAngs = [0, 0.14, -0.14, 0.26, -0.26];
        for (var ta = 0; ta < tryAngs.length; ta++) {
          var yTry = curYawC + tryAngs[ta];
          var nxT = cX + Math.sin(yTry) * bStepL;
          var nzT = cZ + Math.cos(yTry) * bStepL;
          if (!hasTileFn(nxT, nzT) || !isDryFn(nxT, nzT, 0.35) || isInRiverFn(nxT, nzT, 3.0)) continue;
          var nyT = getElevationAt(nxT, nzT);
          var grT = Math.abs(nyT - prevCY) / bStepL;
          if (grT < bestGrade) { bestGrade = grT; bestYaw = yTry; bestX = nxT; bestZ = nzT; bestY = nyT; }
        }
        var bRx = Math.cos(bestYaw), bRz = -Math.sin(bestYaw);
        var gCL = getElevationAt(bestX - bRx * jHW, bestZ - bRz * jHW);
        var gCR = getElevationAt(bestX + bRx * jHW, bestZ + bRz * jHW);
        if (bestGrade > 0.16 || Math.abs(gCR - gCL) / (jHW * 2.0) > 0.13) {
          if (bs < 14) okContour = false;
          break;
        }
        if (bs >= 4 && !isClearOfRoad(bestX, bestZ, roadHW + 5.5)) {
          if (bs < 14) okContour = false;
          break;
        }
        curYawC = bestYaw; cX = bestX; cZ = bestZ; prevCY = bestY;
        contourSamps.push({ x: cX, y: bestY, z: cZ, tx: Math.sin(curYawC), tz: Math.cos(curYawC), rx: bRx, rz: bRz, uV: bs * 0.36 });
      }
      if (!okContour || contourSamps.length < 14) continue;

      appendHermiteBypassMesh(contourSamps, jHW, nApx, null, outS, outS, false);
      regOpening(nApx.u, outS, Math.min(0.018, 18.0 / Math.max(200, totalLength)));
      var barPt = contourSamps[Math.min(4, contourSamps.length - 2)];
      placeRallyRoadblock(barPt.x, barPt.z, barPt.tx, barPt.tz, barPt.rx, barPt.rz, jHW, "main_cut");
      placeTerminalHamletStop(contourSamps[contourSamps.length - 1], contourSamps[contourSamps.length - 1].tx, contourSamps[contourSamps.length - 1].tz, jHW);
      placeJunctionChevrons(jIdx + 2, outS);
      addTriangleSignAt(jIdx - 9, (nApx.curvature > 0) ? 1 : -1, "junction");
      builtJunctionZones.push({ u: nApx.u, x: startBX, z: startBZ, dirX: dirX, dirZ: dirZ });
    }

    // ========================================================
    // 2. MUROS DE CONTENCIÓN DE PIEDRA 100% SÓLIDOS Y CERRADOS (v5.25!)
    //    Prisma cerrado con cara frontal inclinada + coronación superior +
    //    CARA TRASERA SÓLIDA ENTERRADA + TAPAS LATERALES EN INICIO Y FIN!
    //    Cero lados invisibles ni huecos al mirar de costado o desde atrás!
    // ========================================================
    var allowRetainWall = (cId === "spain" || cId === "monaco" || cId === "japan" || cId === "germany" || cId === "uk" || cId === "greece" || cId === "argentina");
    if (allowRetainWall) {
      function getRockCutSideAt(u) {
        for (var rci = 0; rci < rockCuts.length; rci++) {
          var rc = rockCuts[rci];
          if (u >= rc.uStart && u <= rc.uEnd) return rc.side;
        }
        return 0;
      }
      function nearAnyJunction(u) {
        for (var jk = 0; jk < builtJunctionZones.length; jk++) {
          if (Math.abs(u - builtJunctionZones[jk].u) < 0.018) return true;
        }
        return false;
      }
      function pushQuadRetain(p0, p1, p2, p3, u0, v0, u1, v1, flip) {
        retainPos.push(
          p0[0], p0[1], p0[2],
          p1[0], p1[1], p1[2],
          p2[0], p2[1], p2[2],
          p3[0], p3[1], p3[2]
        );
        retainUvs.push(u0, v0, u0, v1, u1, v0, u1, v1);
        if (flip) retainIdx.push(rvc, rvc + 2, rvc + 1, rvc + 1, rvc + 2, rvc + 3);
        else      retainIdx.push(rvc, rvc + 1, rvc + 2, rvc + 1, rvc + 3, rvc + 2);
        rvc += 4;
      }

      // 1) Detectar tramos contiguos válidos de muro (solo donde hay ladera real detrás!)
      var wallSideByNode = new Int8Array(pts.length);
      for (var rw0 = startIdx + 6; rw0 < finishIdx - 8; rw0++) {
        var ndW = pts[rw0];
        if (isInTunnelFn(ndW.u, 0.018) || isInBridgeFn(ndW.u, 0.018) || isInRbFn(ndW.u, 0.03) || nearAnyJunction(ndW.u)) continue;
        if ((Math.floor(rw0 / 12) % 3) === 2) continue;

        var wSide = getRockCutSideAt(ndW.u);
        if (!wSide && Math.abs(ndW.curvature) > 0.115) {
          var inS = (ndW.curvature > 0) ? 1 : -1;
          if (getValleyFn(ndW.u) !== inS) wSide = inS;
        }
        if (!wSide || getValleyFn(ndW.u) === wSide) continue;

        // Validar que el terreno detrás del muro exista y acompañe la ladera (jamás flotando sobre un barranco!)
        var chkLat = (ndW.halfWidth || roadHW) + 3.6;
        var chkX = ndW.pos.x + ndW.right.x * wSide * chkLat;
        var chkZ = ndW.pos.z + ndW.right.z * wSide * chkLat;
        if (!hasTileFn(chkX, chkZ) || isInRiverFn(chkX, chkZ, 3.0)) continue;
        if (getElevationAt(chkX, chkZ) < ndW.pos.y - 1.35) continue;

        wallSideByNode[rw0] = wSide;
      }

      // Agrupar en corridas contiguas del mismo lado (descartar fragmentos muy cortos < 4 nodos)
      var wallRuns = [];
      var curRun = null;
      for (var rw1 = startIdx + 6; rw1 < finishIdx - 8; rw1++) {
        var ws1 = wallSideByNode[rw1];
        if (ws1 !== 0) {
          if (!curRun || curRun.side !== ws1 || rw1 > curRun.end + 1) {
            if (curRun && (curRun.end - curRun.start) >= 3) wallRuns.push(curRun);
            curRun = { start: rw1, end: rw1, side: ws1 };
          } else {
            curRun.end = rw1;
          }
        } else if (curRun) {
          if ((curRun.end - curRun.start) >= 3) wallRuns.push(curRun);
          curRun = null;
        }
      }
      if (curRun && (curRun.end - curRun.start) >= 3) wallRuns.push(curRun);

      // 2) Construir cada corrida como un BLOQUE 3D CERRADO (frente + tope + espalda + tapas laterales!)
      var lastWallSign = 0;
      for (var rIdx = 0; rIdx < wallRuns.length; rIdx++) {
        var run = wallRuns[rIdx];
        var wallSide = run.side;
        var runLen = run.end - run.start;
        if (run.start - lastWallSign > 38) {
          addTriangleSignAt(run.start - 7, wallSide, "rocks");
          lastWallSign = run.start;
        }

        // Precalcular los 4 vértices de la sección transversal en cada nodo de la corrida:
        // [frontBot, frontTop, backTop, backBot]
        var secs = [];
        for (var k = run.start; k <= run.end; k++) {
          var nd = pts[k];
          var dEdge = Math.min(k - run.start, run.end - k);
          // Altura suavizada en los extremos del muro (1.75m -> 3.85m -> 1.75m: encaja natural en la montaña!)
          var taperF = (dEdge === 0) ? 0.46 : ((dEdge === 1) ? 0.78 : 1.0);
          var wH = 3.85 * taperF;
          var hwF = (nd.halfWidth || roadHW) + 1.12;
          var hwT = hwF + 0.72 * taperF;
          var hwB = hwT + 2.85;

          var fx = nd.pos.x + nd.right.x * wallSide * hwF, fz = nd.pos.z + nd.right.z * wallSide * hwF;
          var tx = nd.pos.x + nd.right.x * wallSide * hwT, tz = nd.pos.z + nd.right.z * wallSide * hwT;
          var bx = nd.pos.x + nd.right.x * wallSide * hwB, bz = nd.pos.z + nd.right.z * wallSide * hwB;

          var gFront = getElevationAt(fx, fz);
          var gBack  = getElevationAt(bx, bz);
          var yBotF  = Math.min(nd.pos.y, gFront) - 2.40;
          var yTopF  = nd.pos.y + wH;
          var yTopB  = Math.max(yTopF - 0.10, Math.min(yTopF + 0.35, gBack + 0.25));
          var yBotB  = Math.min(nd.pos.y, gBack) - 3.60;

          secs.push({
            fBot: [fx, yBotF, fz],
            fTop: [tx, yTopF, tz],
            bTop: [bx, yTopB, bz],
            bBot: [bx, yBotB, bz]
          });

          // Registrar zona de muro + exclusión de árboles, carteles y espectadores (sin huecos entre nodos!)
          var midWx = (fx + bx) * 0.5, midWz = (fz + bz) * 0.5;
          regWallZone(midWx, midWz, 2.55);
          if (secs.length >= 2) {
            var prevSec = secs[secs.length - 2];
            var pMidX = (prevSec.fBot[0] + prevSec.bBot[0]) * 0.5;
            var pMidZ = (prevSec.fBot[2] + prevSec.bBot[2]) * 0.5;
            regWallZone((pMidX + midWx) * 0.5, (pMidZ + midWz) * 0.5, 2.55);
          }
          reserveClear(midWx, midWz, 2.8, 5.2);
        }

        var flipSide = (wallSide > 0);
        for (var s = 0; s < secs.length - 1; s++) {
          var sA = secs[s], sB = secs[s + 1];
          var u0 = s * 0.55, u1 = (s + 1) * 0.55;
          // Cara 1: Frente inclinado (hacia la pista)
          pushQuadRetain(sA.fBot, sA.fTop, sB.fBot, sB.fTop, u0, 1, u1, 0, flipSide);
          // Cara 2: Coronación superior
          pushQuadRetain(sA.fTop, sA.bTop, sB.fTop, sB.bTop, u0, 0, u1, 0.25, flipSide);
          // Cara 3: Espalda trasera SÓLIDA enterrada (100% visible al mirar desde atrás o desde una curva!)
          pushQuadRetain(sA.bTop, sA.bBot, sB.bTop, sB.bBot, u0, 0, u1, 1, flipSide);

          // v5.32 — Colisionador continuo en CADA segmento (frente + espalda) -> 0% huecos para entrar dentro del muro!
          if (colWorld) {
            colWorld.addSegment(sA.fBot[0], sA.fBot[2], sB.fBot[0], sB.fBot[2], 0.46, "stonewall");
            colWorld.addSegment(sA.bBot[0], sA.bBot[2], sB.bBot[0], sB.bBot[2], 0.42, "stonewall");
          }
        }
        // Cara 4 y Cara 5: TAPAS LATERALES SÓLIDAS + colisionadores cerrando ambos extremos del muro!
        var firstS = secs[0];
        var lastS  = secs[secs.length - 1];
        pushQuadRetain(firstS.fBot, firstS.fTop, firstS.bBot, firstS.bTop, 0, 1, 0.5, 0, !flipSide);
        pushQuadRetain(lastS.fBot,  lastS.fTop,  lastS.bBot,  lastS.bTop,  0, 1, 0.5, 0,  flipSide);
        if (colWorld) {
          colWorld.addSegment(firstS.fBot[0], firstS.fBot[2], firstS.bBot[0], firstS.bBot[2], 0.46, "stonewall");
          colWorld.addSegment(lastS.fBot[0],  lastS.fBot[2],  lastS.bBot[0],  lastS.bBot[2],  0.46, "stonewall");
        }
      }
    }

    // ========================================================
    // 3. MALLAS NARANJAS DE SEGURIDAD + PICKUPS 4x4 + CARTELES SPONSORS (Fotos 2 y 4!)
    // ========================================================
    var pickupColors = [0x4c545c, 0x6b7268, 0x8f2822, 0x2c3b52, 0xd8dce2, 0x5c4c38];
    var meshZonesPlaced = 0;
    var maxMeshZones = isMob ? 6 : 11;
    var meshStep = Math.max(26, Math.floor((finishIdx - startIdx) / (maxMeshZones + 1)));

    for (var mi = startIdx + 14; mi < finishIdx - 14 && meshZonesPlaced < maxMeshZones; mi += meshStep) {
      var mn = pts[mi];
      if (isInTunnelFn(mn.u, 0.022) || isInBridgeFn(mn.u, 0.022)) continue;
      var outS = (Math.abs(mn.curvature) > 0.04) ? ((mn.curvature > 0) ? -1 : 1) : ((meshZonesPlaced % 2 === 0) ? 1 : -1);
      if (getValleyFn(mn.u) === outS) outS = -outS;
      if (getValleyFn(mn.u) === outS) continue;

      var spanNodes = 7;
      var m0 = pts[Math.max(startIdx + 4, mi - 3)];
      var m1 = pts[Math.min(finishIdx - 4, mi + spanNodes - 3)];
      var latM = (mn.halfWidth || roadHW) + 2.65;
      var mx0 = m0.pos.x + m0.right.x * outS * latM, mz0 = m0.pos.z + m0.right.z * outS * latM;
      var mx1 = m1.pos.x + m1.right.x * outS * latM, mz1 = m1.pos.z + m1.right.z * outS * latM;
      if (!hasTileFn(mx0, mz0) || !hasTileFn(mx1, mz1) || !isDryFn(mx0, mz0, 0.4) || !isDryFn(mx1, mz1, 0.4)) continue;
      if (inWallZone(mx0, mz0, 1.0) || inWallZone(mx1, mz1, 1.0)) continue;
      if (!chkRoadClr(mx0, mz0, 1.2) || !chkRoadClr(mx1, mz1, 1.2)) continue;

      pushOrangeMeshSpan(mx0, mz0, mx1, mz1, 1.12);
      meshZonesPlaced++;

      // Cartel elevado de Sponsor sobre postes de madera (estilo Pipercross / Compomotive de Foto 4!)
      var spYaw = Math.atan2(mn.tan.x, mn.tan.z) + (outS > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
      var bLat = latM + 3.2;
      var bx = mn.pos.x + mn.right.x * outS * bLat;
      var bz = mn.pos.z + mn.right.z * outS * bLat;
      if (hasTileFn(bx, bz) && isDryFn(bx, bz, 0.45) && isClearOfRoad(bx, bz, roadHW + 3.5) && !inWallZone(bx, bz, 1.5)) {
        var by = getElevationAt(bx, bz) - 0.15;
        dummy.position.set(bx, by + 2.85, bz);
        dummy.rotation.set(0, spYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        billBuckets[meshZonesPlaced % 6].push(dummy.matrix.clone());
        reserveClear(bx, bz, 3.6, 6.2);
        for (var psB = -1; psB <= 1; psB += 2) {
          var pbx = bx + mn.tan.x * psB * 1.9;
          var pbz = bz + mn.tan.z * psB * 1.9;
          dummy.position.set(pbx, by + 1.35, pbz);
          dummy.rotation.set(0, spYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          billPostMats.push(dummy.matrix.clone());
          if (colWorld) colWorld.addCircle(pbx, pbz, 0.30, "post");
        }
      }

      // v5.37 — Sin camionetas-caja en los bordes de ruta!
      var nPick = 0;
      for (var pk = 0; pk < nPick; pk++) {
        var pkLat = latM + 4.4 + pk * 0.8;
        var pkAlong = (pk === 0 ? -4.2 : 4.6) + (rand() - 0.5) * 1.6;
        var px4 = mn.pos.x + mn.right.x * outS * pkLat + mn.tan.x * pkAlong;
        var pz4 = mn.pos.z + mn.right.z * outS * pkLat + mn.tan.z * pkAlong;
        if (!hasTileFn(px4, pz4) || !isClearOfRoad(px4, pz4, roadHW + 4.8) || !isDryFn(px4, pz4, 0.5) || inWallZone(px4, pz4, 1.8)) continue;
        var py4 = getElevationAt(px4, pz4) - 0.12;
        if (Math.abs(getElevationAt(px4 + 1.8, pz4) - py4) > 1.1) continue;
        var pkYaw = spYaw + (rand() - 0.5) * 0.45;
        var sP = Math.sin(pkYaw), cP = Math.cos(pkYaw);

        dummy.position.set(px4, py4 + 0.72, pz4);
        dummy.rotation.set(0, pkYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        pickupBodyMats.push(dummy.matrix.clone());
        pickupCols.push(pickupColors[Math.floor(rand() * pickupColors.length)]);

        dummy.position.set(px4 + sP * 0.55, py4 + 1.34, pz4 + cP * 0.55);
        dummy.updateMatrix();
        pickupCabMats.push(dummy.matrix.clone());

        var wCoords = [[-0.92, 1.45], [0.92, 1.45], [-0.92, -1.45], [0.92, -1.45]];
        for (var wc = 0; wc < 4; wc++) {
          var wx4 = px4 + cP * wCoords[wc][0] + sP * wCoords[wc][1];
          var wz4 = pz4 - sP * wCoords[wc][0] + cP * wCoords[wc][1];
          dummy.position.set(wx4, py4 + 0.42, wz4);
          dummy.rotation.set(0, pkYaw, Math.PI * 0.5); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          pickupWheelMats.push(dummy.matrix.clone());
        }
        if (colWorld) colWorld.addCircle(px4, pz4, 2.0, "vehicle");
        reserveClear(px4, pz4, 3.8, 6.6);
      }
    }

    // Señales triangulares antes de puentes y horquillas cerradas!
    var bridgesList = stageDef.bridges || [];
    for (var biS = 0; biS < bridgesList.length; biS++) {
      var bIdx0 = Math.floor(bridgesList[biS].uStart * (pts.length - 1)) - 8;
      addTriangleSignAt(bIdx0, 1, "bridge");
    }
    for (var ciS = startIdx + 24; ciS < finishIdx - 20; ciS += 48) {
      if (Math.abs(pts[ciS].curvature) > 0.12) {
        addTriangleSignAt(ciS - 8, (pts[ciS].curvature > 0) ? 1 : -1, "curve");
      }
    }

    // ========================================================
    // 4. CAMPOS AGRÍCOLAS DE TRIGO ADAPTADOS AL RELIEVE (v5.33!)
    //    Malla 4x4 pegada punto a punto al terreno + faldones enterrados -0.25m +
    //    reserva completa en `reserveClear` -> CERO bloques amarillos flotantes y CERO árboles/personas adentro!
    // ========================================================
    function populateSecondaryFields() {
      if (cId !== "germany" && cId !== "uk" && cId !== "spain") return;
      var wPos = [], wUvs = [], wIdx = [], wvc = 0;
      var wStep = isMob ? 22 : 14;
      for (var wi = startIdx + 12; wi < finishIdx - 12; wi += wStep) {
        var wn = pts[wi];
        if (isInTunnelFn(wn.u, 0.025) || isInBridgeFn(wn.u, 0.025) || isInRbFn(wn.u, 0.04)) continue;
        for (var sideW = -1; sideW <= 1; sideW += 2) {
          if (getValleyFn(wn.u) === sideW) continue;
          var hwF = 6.5 + rand() * 2.5;
          var hlF = 8.0 + rand() * 3.5;
          var wLat = (wn.halfWidth || roadHW) + hwF + 5.5 + rand() * 12.0;
          var wx = wn.pos.x + wn.right.x * sideW * wLat;
          var wz = wn.pos.z + wn.right.z * sideW * wLat;
          var wRad = Math.hypot(hwF, hlF);
          if (!hasTileFn(wx, wz) || !isClearOfRoad(wx, wz, roadHW + hwF + 3.2) || !isDryFn(wx, wz, 0.45)) continue;
          if (inWallZone(wx, wz, hwF + 2.5) || isInClearFn(wx, wz, wRad + 1.5, false) || !chkRoadClr(wx, wz, wRad + 1.0) || isNearRbFn(wx, wz, wRad + 20.0)) continue;

          var tX = wn.tan.x, tZ = wn.tan.z;
          var rX = wn.right.x, rZ = wn.right.z;
          var G = 4;
          var gridPts = [];
          var minGY = Infinity, maxGY = -Infinity;
          var okCrop = true;
          for (var gz = 0; gz <= G && okCrop; gz++) {
            var fz = (gz / G) * 2 - 1;
            for (var gx = 0; gx <= G; gx++) {
              var fx = (gx / G) * 2 - 1;
              var px = wx + rX * (fx * hwF) + tX * (fz * hlF);
              var pz = wz + rZ * (fx * hwF) + tZ * (fz * hlF);
              if (!hasTileFn(px, pz) || !isDryFn(px, pz, 0.35) || !isClearOfRoad(px, pz, roadHW + 3.0) || !chkRoadClr(px, pz, 2.2)) {
                okCrop = false; break;
              }
              var py = getElevationAt(px, pz);
              if (py < minGY) minGY = py;
              if (py > maxGY) maxGY = py;
              gridPts.push([px, py, pz, gx / G, gz / G]);
            }
          }
          if (!okCrop || (maxGY - minGY) > 1.65) continue;

          // Reservar TODA la huella del trigal (grilla 3x3 ampliada) -> CERO árboles, carpas, banderas ni personas adentro!
          var clrInR  = Math.max(5.5, hwF * 0.72);
          var clrOutR = Math.max(8.0, hlF * 0.85);
          for (var rxC = -1; rxC <= 1; rxC++) {
            for (var rzC = -1; rzC <= 1; rzC++) {
              reserveClear(wx + rX * (rxC * hwF * 0.65) + tX * (rzC * hlF * 0.65), wz + rZ * (rxC * hwF * 0.65) + tZ * (rzC * hlF * 0.65), clrInR, clrOutR);
            }
          }

          var cropH = 0.62;
          var baseV = wvc;
          var stride = G + 1;
          for (var gI = 0; gI < gridPts.length; gI++) {
            var gp = gridPts[gI];
            wPos.push(gp[0], gp[1] + cropH, gp[2]);
            wUvs.push(gp[3] * 3.0, gp[4] * 3.0);
          }
          for (var rz2 = 0; rz2 < G; rz2++) {
            for (var rx2 = 0; rx2 < G; rx2++) {
              var i0 = baseV + rz2 * stride + rx2;
              wIdx.push(i0, i0 + stride, i0 + 1, i0 + 1, i0 + stride, i0 + stride + 1);
            }
          }
          wvc += gridPts.length;

          // Faldones perimetrales enterrados -0.25m en los 4 lados (abraza 100% el terreno sin jamás flotar!)
          function pushCropEdge(idxArr) {
            for (var ei = 0; ei < idxArr.length - 1; ei++) {
              var aP = gridPts[idxArr[ei]], bP = gridPts[idxArr[ei + 1]];
              wPos.push(
                aP[0], aP[1] - 0.25, aP[2],  aP[0], aP[1] + cropH, aP[2],
                bP[0], bP[1] - 0.25, bP[2],  bP[0], bP[1] + cropH, bP[2]
              );
              wUvs.push(ei * 0.8, 1, ei * 0.8, 0, (ei + 1) * 0.8, 1, (ei + 1) * 0.8, 0);
              wIdx.push(wvc, wvc + 1, wvc + 2, wvc + 1, wvc + 3, wvc + 2);
              wvc += 4;
            }
          }
          var eTop = [], eBot = [], eLeft = [], eRight = [];
          for (var kE = 0; kE <= G; kE++) {
            eTop.push(kE);
            eBot.push(G * stride + kE);
            eLeft.push(kE * stride);
            eRight.push(kE * stride + G);
          }
          pushCropEdge(eTop); pushCropEdge(eBot); pushCropEdge(eLeft); pushCropEdge(eRight);
        }
      }
      if (wPos.length > 0) {
        var wGeo = new THREE.BufferGeometry();
        wGeo.setAttribute("position", new THREE.Float32BufferAttribute(wPos, 3));
        wGeo.setAttribute("uv", new THREE.Float32BufferAttribute(wUvs, 2));
        wGeo.setIndex(wIdx); wGeo.computeVertexNormals();
        var wMesh = new THREE.Mesh(wGeo, new THREE.MeshLambertMaterial({ map: getWheatTexture(), side: THREE.DoubleSide }));
        wMesh.receiveShadow = true;
        worldGrp.add(wMesh);
      }
    }

    // ========================================================
    // 5. TORRES METÁLICAS DE ALTA TENSIÓN CON CABLES (DE, ES, UK, FI, US — Foto 1!)
    // ========================================================
    if (cId === "germany" || cId === "spain" || cId === "uk" || cId === "finland" || cId === "usa") {
      var pStep = Math.max(48, Math.floor((finishIdx - startIdx) / (isMob ? 5 : 8)));
      var prevPylonTops = null;
      var pSideLine = (rand() < 0.5) ? 1 : -1;
      for (var pi = startIdx + 20; pi < finishIdx - 20; pi += pStep) {
        var pn = pts[pi];
        var pLat = 56 + rand() * 34;
        var px = pn.pos.x + pn.right.x * pSideLine * pLat;
        var pz = pn.pos.z + pn.right.z * pSideLine * pLat;
        if (!hasTileFn(px, pz) || !isClearOfRoad(px, pz, 26.0)) { prevPylonTops = null; continue; }
        var py = getElevationAt(px, pz) - 0.5;
        var pYaw = Math.atan2(pn.tan.x, pn.tan.z);

        dummy.position.set(px, py + 14.0, pz);
        dummy.rotation.set(0, pYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        pylonMats.push(dummy.matrix.clone());
        if (colWorld && colWorld.addCircle) colWorld.addCircle(px, pz, 1.35, "post");

        dummy.position.set(px, py + 23.5, pz);
        dummy.updateMatrix();
        pylonArmMats.push(dummy.matrix.clone());
        dummy.position.set(px, py + 18.8, pz);
        dummy.scale.set(0.78, 1, 1); dummy.updateMatrix();
        pylonArmMats.push(dummy.matrix.clone());

        var cP = Math.cos(pYaw), sP = Math.sin(pYaw);
        var curTops = [
          [px - cP * 4.4, py + 23.3, pz + sP * 4.4],
          [px + cP * 4.4, py + 23.3, pz - sP * 4.4]
        ];
        if (prevPylonTops) {
          var distP = Math.hypot(curTops[0][0] - prevPylonTops[0][0], curTops[0][2] - prevPylonTops[0][2]);
          if (distP < 280) {
            for (var wI = 0; wI < 2; wI++) {
              var aW = prevPylonTops[wI], bW = curTops[wI];
              var segW = 6;
              for (var kW = 0; kW < segW; kW++) {
                var t0 = kW / segW, t1 = (kW + 1) / segW;
                var sag0 = Math.sin(t0 * Math.PI) * 3.8;
                var sag1 = Math.sin(t1 * Math.PI) * 3.8;
                wireVerts.push(
                  aW[0] + (bW[0] - aW[0]) * t0, aW[1] + (bW[1] - aW[1]) * t0 - sag0, aW[2] + (bW[2] - aW[2]) * t0,
                  aW[0] + (bW[0] - aW[0]) * t1, aW[1] + (bW[1] - aW[1]) * t1 - sag1, aW[2] + (bW[2] - aW[2]) * t1
                );
              }
            }
          }
        }
        prevPylonTops = curTops;
      }
    }

    // ========================================================
    // 6. ESTACIONES DE ESQUÍ: CHALETS DE MADERA Y TELESILLAS (SOLO SUECIA Y MONTE CARLO — Foto 2!)
    // ========================================================
    if (cId === "sweden" || cId === "monaco") {
      var skiRuns = isMob ? 2 : 3;
      var sStep = Math.max(40, Math.floor((finishIdx - startIdx) / (skiRuns + 1)));
      for (var sr = 0; sr < skiRuns; sr++) {
        var sIdx = startIdx + Math.round((sr + 0.6) * sStep);
        if (sIdx >= finishIdx - 12) break;
        var sn = pts[sIdx];
        var sSide = (getValleyFn(sn.u) === 1) ? -1 : 1;
        var chLat = 28 + rand() * 20;
        var chX = sn.pos.x + sn.right.x * sSide * chLat;
        var chZ = sn.pos.z + sn.right.z * sSide * chLat;
        if (!hasTileFn(chX, chZ) || !isClearOfRoad(chX, chZ, 18.0) || !chkRoadClr(chX, chZ, 8.5)) continue;
        var chYaw = Math.atan2(sn.tan.x, sn.tan.z);
        var chY0 = getElevationAt(chX, chZ);
        var chMax = Math.max(chY0, getElevationAt(chX + 6.0, chZ), getElevationAt(chX - 6.0, chZ), getElevationAt(chX, chZ + 4.5), getElevationAt(chX, chZ - 4.5));
        var chMin = Math.min(chY0, getElevationAt(chX + 6.0, chZ), getElevationAt(chX - 6.0, chZ), getElevationAt(chX, chZ + 4.5), getElevationAt(chX, chZ - 4.5));
        if ((chMax - chMin) > 2.6) continue;
        var chBaseY = chMax + 0.05;

        // Chalet grande de estación de esquí con basamento de piedra enterrado -7.0m (0% flotación!)
        reserveClear(chX, chZ, 8.2, 11.2);
        dummy.position.set(chX, chBaseY - 3.45, chZ);
        dummy.rotation.set(0, chYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chaletFoundMats.push(dummy.matrix.clone());
        dummy.position.set(chX, chBaseY + 3.1, chZ);
        dummy.rotation.set(0, chYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chaletWallMats.push(dummy.matrix.clone());
        if (colWorld && colWorld.addCircle) colWorld.addCircle(chX, chZ, 5.2, "building");
        dummy.position.set(chX, chBaseY + 7.2, chZ);
        dummy.rotation.set(0, chYaw + Math.PI * 0.25, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        chaletRoofMats.push(dummy.matrix.clone());

        // Línea de 4 torres de telesilla subiendo por la ladera nevada!
        var prevLift = null;
        for (var lt = 0; lt < 4; lt++) {
          var lLat = chLat + 14 + lt * 26;
          var lx = sn.pos.x + sn.right.x * sSide * lLat + sn.tan.x * (lt * 8);
          var lz = sn.pos.z + sn.right.z * sSide * lLat + sn.tan.z * (lt * 8);
          if (!hasTileFn(lx, lz)) break;
          var ly = getElevationAt(lx, lz) - 0.5;
          dummy.position.set(lx, ly + 4.8, lz);
          dummy.rotation.set(0, chYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          liftPoleMats.push(dummy.matrix.clone());
          if (colWorld && colWorld.addCircle) colWorld.addCircle(lx, lz, 0.55, "post");
          dummy.position.set(lx, ly + 9.2, lz);
          dummy.updateMatrix();
          liftBarMats.push(dummy.matrix.clone());
          var curL = [lx, ly + 9.1, lz];
          if (prevLift) {
            liftWireVerts.push(prevLift[0], prevLift[1], prevLift[2], curL[0], curL[1], curL[2]);
          }
          prevLift = curL;
        }
      }
    }

    // ========================================================
    // 7. INSTANCIAR Y AGREGAR TODOS LOS BATCHES AL ESCENARIO
    // ========================================================
    var decoyRoadMatRef = null;
    var decoyRoadSetRef = null;
    var decoySkirtMatRef = null;
    var decoySkirtOrigHex = 0x5c6e3c;
    if (decoyPos.length > 0) {
      var dGeo = new THREE.BufferGeometry();
      dGeo.setAttribute("position", new THREE.Float32BufferAttribute(decoyPos, 3));
      dGeo.setAttribute("uv", new THREE.Float32BufferAttribute(decoyUvs, 2));
      dGeo.setIndex(decoyIdx); dGeo.computeVertexNormals();
      decoyRoadSetRef = getDecoyRoadSet(cId, surf);
      var isLiteDecoy = !!(window.CMR.Perf && window.CMR.Perf.isLite && window.CMR.Perf.isLite());
      if (isLiteDecoy) {
        decoyRoadMatRef = new THREE.MeshLambertMaterial({
          map: decoyRoadSetRef.map, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide
        });
      } else {
        var dMatCfg = {
          map: decoyRoadSetRef.map,
          roughness: decoyRoadSetRef.roughness || 0.94,
          metalness: 0.0,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
          side: THREE.DoubleSide
        };
        if (decoyRoadSetRef.normalMap) {
          dMatCfg.normalMap = decoyRoadSetRef.normalMap;
          dMatCfg.normalScale = new THREE.Vector2(decoyRoadSetRef.normalScale || 0.68, decoyRoadSetRef.normalScale || 0.68);
        }
        decoyRoadMatRef = new THREE.MeshStandardMaterial(dMatCfg);
      }
      var dMesh = new THREE.Mesh(dGeo, decoyRoadMatRef);
      dMesh.receiveShadow = true;
      worldGrp.add(dMesh);
    }
    if (decoySkirtPos.length > 0) {
      var dskGeo = new THREE.BufferGeometry();
      dskGeo.setAttribute("position", new THREE.Float32BufferAttribute(decoySkirtPos, 3));
      dskGeo.setIndex(decoySkirtIdx); dskGeo.computeVertexNormals();
      var skRefC = decoyRoadSetRef || getDecoyRoadSet(cId, surf);
      decoySkirtOrigHex = (skRefC && skRefC.skirtHex) ? skRefC.skirtHex : 0x5c6e3c;
      decoySkirtMatRef = new THREE.MeshLambertMaterial({ color: decoySkirtOrigHex, side: THREE.DoubleSide });
      var dskMesh = new THREE.Mesh(dskGeo, decoySkirtMatRef);
      dskMesh.receiveShadow = true;
      worldGrp.add(dskMesh);
    }

    if (retainPos.length > 0) {
      var rGeo = new THREE.BufferGeometry();
      rGeo.setAttribute("position", new THREE.Float32BufferAttribute(retainPos, 3));
      rGeo.setAttribute("uv", new THREE.Float32BufferAttribute(retainUvs, 2));
      rGeo.setIndex(retainIdx); rGeo.computeVertexNormals();
      var rMat = new THREE.MeshLambertMaterial({ map: getRetainingWallTexture(), side: THREE.DoubleSide });
      var rMesh = new THREE.Mesh(rGeo, rMat);
      rMesh.receiveShadow = true;
      worldGrp.add(rMesh);
    }

    if (orangeMeshMgr && orangeMeshMgr.finalize) orangeMeshMgr.finalize();
    if (meshPos.length > 0) {
      var mGeo = new THREE.BufferGeometry();
      mGeo.setAttribute("position", new THREE.Float32BufferAttribute(meshPos, 3));
      mGeo.setAttribute("uv", new THREE.Float32BufferAttribute(meshUvs, 2));
      mGeo.setIndex(meshIdx); mGeo.computeVertexNormals();
      var mMat = new THREE.MeshLambertMaterial({
        map: getOrangeMeshTexture(), transparent: true, alphaTest: 0.12, side: THREE.DoubleSide
      });
      worldGrp.add(new THREE.Mesh(mGeo, mMat));
    }
    var worldCullList = [];
    var worldCullTick = 0;
    var stakeSlots = [];
    var stakeInst = makeInst(new THREE.CylinderGeometry(0.04, 0.045, 1.35, 5), new THREE.MeshLambertMaterial({ color: 0x5c4028 }), meshStakeMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: stakeSlots });
    if (stakeInst) worldGrp.add(stakeInst);

    var pkBodyInst = makeInst(new THREE.BoxGeometry(1.92, 0.78, 4.75), new THREE.MeshLambertMaterial({ color: 0xffffff }), pickupBodyMats, pickupCols, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var pkCabInst  = makeInst(new THREE.BoxGeometry(1.74, 0.64, 1.95), new THREE.MeshLambertMaterial({ color: 0x1c2532 }), pickupCabMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var pkWhlInst  = makeInst(new THREE.CylinderGeometry(0.40, 0.40, 0.30, 8), new THREE.MeshLambertMaterial({ color: 0x181a1e }), pickupWheelMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    if (pkBodyInst) worldGrp.add(pkBodyInst);
    if (pkCabInst)  worldGrp.add(pkCabInst);
    if (pkWhlInst)  worldGrp.add(pkWhlInst);

    var bpInst = makeInst(new THREE.CylinderGeometry(0.09, 0.11, 3.0, 5), new THREE.MeshLambertMaterial({ color: 0x543c26 }), billPostMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    if (bpInst) worldGrp.add(bpInst);
    var billGeo = new THREE.BoxGeometry(4.8, 1.65, 0.12);
    for (var bb = 0; bb < 6; bb++) {
      if (!billBuckets[bb].length) continue;
      var biMesh = makeInst(billGeo, new THREE.MeshLambertMaterial({ map: getSponsorBillboardTexture(bb) }), billBuckets[bb], null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
      if (biMesh) worldGrp.add(biMesh);
    }

    var coneSlots = [], coneColSlots = [], neSlots = [], lSpSlots = [];
    var brlInst = makeInst(new THREE.CylinderGeometry(0.36, 0.36, 1.12, 10), new THREE.MeshLambertMaterial({ map: getRallyBarrelTexture() }), barrelMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList });
    var brcInst = makeInst(new THREE.BoxGeometry(3.4, 0.56, 0.14), new THREE.MeshLambertMaterial({ map: getBarricadeBoardTexture() }), barricadeMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList });
    var brlLegI = makeInst(new THREE.BoxGeometry(0.14, 1.05, 0.42), new THREE.MeshLambertMaterial({ color: 0x3b424c }), barricadeLegMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList });
    var cnInst  = makeInst(new THREE.ConeGeometry(0.24, 0.72, 8), new THREE.MeshLambertMaterial({ color: 0xf97316 }), coneMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: coneSlots });
    var cnColI  = makeInst(new THREE.CylinderGeometry(0.11, 0.15, 0.16, 8), new THREE.MeshLambertMaterial({ color: 0xf8fafc }), coneCollarMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: coneColSlots });
    var neInst  = makeInst(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ map: getNoEntrySignTexture(), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }), noEntryMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: neSlots });
    var hayBMat = new THREE.MeshLambertMaterial({ map: getWheatTexture() });
    var hayInst = makeInst(new THREE.BoxGeometry(1.55, 1.18, 1.12), hayBMat, hayBlockMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList });
    var lSpInst = makeInst(new THREE.BoxGeometry(2.6, 0.92, 0.10), new THREE.MeshLambertMaterial({ map: getSponsorBillboardTexture(2) }), lowSponsorMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: lSpSlots });
    if (brlInst) worldGrp.add(brlInst);
    if (brcInst) worldGrp.add(brcInst);
    if (brlLegI) worldGrp.add(brlLegI);
    if (cnInst)  worldGrp.add(cnInst);
    if (cnColI)  worldGrp.add(cnColI);
    if (neInst)  worldGrp.add(neInst);
    if (hayInst) worldGrp.add(hayInst);
    if (lSpInst) worldGrp.add(lSpInst);

    var spSlots = [];
    var spInst = makeInst(new THREE.CylinderGeometry(0.04, 0.045, 2.55, 5), new THREE.MeshLambertMaterial({ color: 0x7b828c }), signPoleMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: spSlots });
    if (spInst) worldGrp.add(spInst);
    var triGeo = new THREE.PlaneGeometry(0.95, 0.95);
    var sKeys = ["rocks", "junction", "curve", "bridge"];
    var triInstByKey = {};
    var triSlotsByKey = {};
    for (var sk = 0; sk < sKeys.length; sk++) {
      var arrS = signBuckets[sKeys[sk]];
      if (!arrS.length) continue;
      var sSlots = [];
      var sMat = new THREE.MeshBasicMaterial({ map: getTriangleSignTexture(sKeys[sk]), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide });
      var sInst = makeInst(triGeo, sMat, arrS, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: sSlots });
      if (sInst) { worldGrp.add(sInst); triInstByKey[sKeys[sk]] = sInst; triSlotsByKey[sKeys[sk]] = sSlots; }
    }

    var rcBrdSlots = [], rcPstSlots = [];
    var rcBrdI = makeInst(new THREE.BoxGeometry(2.05, 0.90, 0.09), new THREE.MeshLambertMaterial({ map: getRedChevronTexture() }), redChevBoardMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: rcBrdSlots });
    var rcPstI = makeInst(new THREE.CylinderGeometry(0.06, 0.06, 1.95, 6), new THREE.MeshLambertMaterial({ color: 0x4b5563 }), redChevPostMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList, slotMapOut: rcPstSlots });

    // v5.40 — Registrar conos, chevrons rojos, señales triangulares, Prohibido Pasar, sponsors bajos y estacas como derribables!
    if (colWorld && colWorld.addBreakable) {
      var _eCmr;
      if (cnInst) {
        for (var kci = 0; kci < coneMats.length; kci++) {
          _eCmr = coneMats[kci].elements;
          var cParts = [coneSlots[kci] || { mesh: cnInst, index: kci }];
          if (cnColI && kci < coneCollarMats.length) cParts.push(coneColSlots[kci] || { mesh: cnColI, index: kci });
          colWorld.addBreakable({ x: _eCmr[12], y: _eCmr[13] - 0.36, z: _eCmr[14], radius: 0.28, type: "cone", parts: cParts });
        }
      }
      if (rcBrdI && rcPstI) {
        for (var rci = 0; rci < redChevBoardMats.length; rci++) {
          _eCmr = redChevPostMats[rci].elements;
          colWorld.addBreakable({
            x: _eCmr[12], y: _eCmr[13] - 0.55, z: _eCmr[14], radius: 0.68, type: "sign",
            parts: [rcBrdSlots[rci] || { mesh: rcBrdI, index: rci }, rcPstSlots[rci] || { mesh: rcPstI, index: rci }]
          });
        }
      }
      for (var csi = 0; csi < cmrSignLinks.length; csi++) {
        var csL = cmrSignLinks[csi];
        var sgParts = [];
        if (spInst) sgParts.push(spSlots[csL.poleIdx] || { mesh: spInst, index: csL.poleIdx });
        if (csL.kind === "noentry" && neInst) sgParts.push(neSlots[csL.signIdx] || { mesh: neInst, index: csL.signIdx });
        else if (triInstByKey[csL.kind]) sgParts.push((triSlotsByKey[csL.kind] && triSlotsByKey[csL.kind][csL.signIdx]) || { mesh: triInstByKey[csL.kind], index: csL.signIdx });
        if (sgParts.length) colWorld.addBreakable({ x: csL.x, y: csL.y, z: csL.z, radius: 0.40, type: "sign", parts: sgParts });
      }
      if (lSpInst) {
        for (var lsi = 0; lsi < lowSponsorMats.length; lsi++) {
          _eCmr = lowSponsorMats[lsi].elements;
          colWorld.addBreakable({ x: _eCmr[12], y: _eCmr[13] - 0.48, z: _eCmr[14], radius: 0.78, type: "sign", parts: [lSpSlots[lsi] || { mesh: lSpInst, index: lsi }] });
        }
      }
      if (stakeInst) {
        for (var msi = 0; msi < meshStakeMats.length; msi++) {
          _eCmr = meshStakeMats[msi].elements;
          colWorld.addBreakable({ x: _eCmr[12], y: _eCmr[13] - 0.50, z: _eCmr[14], radius: 0.24, type: "stake", parts: [stakeSlots[msi] || { mesh: stakeInst, index: msi }] });
        }
      }
    }
    var cmrBldgTex = (window.CMR.Textures && window.CMR.Textures.createBuildingTextureSet)
      ? window.CMR.Textures.createBuildingTextureSet(cId)
      : null;
    var stoneFoundMat = new THREE.MeshStandardMaterial({
      map: cmrBldgTex ? cmrBldgTex.foundationMap : null,
      normalMap: cmrBldgTex ? cmrBldgTex.foundationNormalMap : null,
      color: cmrBldgTex ? 0xffffff : 0x5c5b57, roughness: 0.94
    });
    var fmFndI = makeInst(new THREE.BoxGeometry(8.5, 6.2, 6.5), stoneFoundMat, farmFoundMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    if (fmFndI) worldGrp.add(fmFndI);
    var fmWllI = makeInst(new THREE.BoxGeometry(8.2, 4.2, 6.2), new THREE.MeshStandardMaterial({ map: cmrBldgTex ? cmrBldgTex.wallMap : null, color: 0xffffff, roughness: 0.88 }), farmWallMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var fmRofI = makeInst(new THREE.ConeGeometry(6.6, 2.8, 4), new THREE.MeshStandardMaterial({ map: cmrBldgTex ? cmrBldgTex.roofMap : null, color: cmrBldgTex ? 0xffffff : 0x434a54, roughness: 0.86 }), farmRoofMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var fmStpI = makeInst(new THREE.BoxGeometry(5.8, 0.42, 0.28), new THREE.MeshLambertMaterial({ map: getBarricadeBoardTexture() }), farmStopBeamMats, null, { chunkSize: 340, category: "propSmall", cullList: worldCullList });
    if (rcBrdI) worldGrp.add(rcBrdI);
    if (rcPstI) worldGrp.add(rcPstI);
    if (fmWllI) worldGrp.add(fmWllI);
    if (fmRofI) worldGrp.add(fmRofI);
    if (fmStpI) worldGrp.add(fmStpI);

    var steelMat = new THREE.MeshLambertMaterial({ color: 0x5c646e });
    var pyInst = makeInst(new THREE.CylinderGeometry(0.55, 2.2, 28.0, 4), steelMat, pylonMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var paInst = makeInst(new THREE.BoxGeometry(9.6, 0.75, 0.95), steelMat, pylonArmMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    if (pyInst) worldGrp.add(pyInst);
    if (paInst) worldGrp.add(paInst);
    if (wireVerts.length > 0) {
      var wGeo = new THREE.BufferGeometry();
      wGeo.setAttribute("position", new THREE.Float32BufferAttribute(wireVerts, 3));
      worldGrp.add(new THREE.LineSegments(wGeo, new THREE.LineBasicMaterial({ color: 0x1e2228, transparent: true, opacity: 0.72 })));
    }

    var chFndInst  = makeInst(new THREE.BoxGeometry(12.9, 7.0, 9.2), stoneFoundMat, chaletFoundMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    if (chFndInst) worldGrp.add(chFndInst);
    var chWallInst = makeInst(new THREE.BoxGeometry(12.5, 6.2, 8.8), new THREE.MeshStandardMaterial({ map: cmrBldgTex ? cmrBldgTex.wallMap : null, color: 0xead8c6, roughness: 0.88 }), chaletWallMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var chRoofInst = makeInst(new THREE.ConeGeometry(9.8, 3.6, 4), new THREE.MeshLambertMaterial({ color: 0xeaf3fc }), chaletRoofMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var lpInst = makeInst(new THREE.CylinderGeometry(0.18, 0.30, 9.6, 6), steelMat, liftPoleMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    var lbInst = makeInst(new THREE.BoxGeometry(3.6, 0.25, 0.30), steelMat, liftBarMats, null, { chunkSize: 340, category: "scenery", cullList: worldCullList });
    if (chWallInst) worldGrp.add(chWallInst);
    if (chRoofInst) worldGrp.add(chRoofInst);
    if (lpInst) worldGrp.add(lpInst);
    if (lbInst) worldGrp.add(lbInst);
    if (liftWireVerts.length > 0) {
      var lwGeo = new THREE.BufferGeometry();
      lwGeo.setAttribute("position", new THREE.Float32BufferAttribute(liftWireVerts, 3));
      worldGrp.add(new THREE.LineSegments(lwGeo, new THREE.LineBasicMaterial({ color: 0x262b32 })));
    }

    function setWeather(wId) {
      var isSnowW = (wId === "snowfall");
      var isRainW = (wId === "rain");
      if (decoyRoadMatRef) {
        decoyRoadMatRef.color.setHex(isSnowW ? 0xeaf2fa : (isRainW ? 0x6f6860 : 0xffffff));
        if (decoyRoadMatRef.isMeshStandardMaterial && decoyRoadSetRef) {
          decoyRoadMatRef.roughness = isRainW ? (decoyRoadSetRef.roughnessWet || 0.55) : (decoyRoadSetRef.roughness || 0.94);
        }
        decoyRoadMatRef.needsUpdate = true;
      }
      if (decoySkirtMatRef) {
        var skC = new THREE.Color(decoySkirtOrigHex);
        if (isSnowW) skC.lerp(new THREE.Color(0xeef5fc), 0.86);
        else if (isRainW) skC.lerp(new THREE.Color(0x3f3224), 0.45);
        decoySkirtMatRef.color.copy(skC);
        decoySkirtMatRef.needsUpdate = true;
      }
    }

    return {
      junctionZones: builtJunctionZones,
      populateSecondaryFields: populateSecondaryFields,
      setWeather: setWeather,
      update: function (dt, phys) {
        if (orangeMeshMgr && orangeMeshMgr.update) orangeMeshMgr.update(dt, phys);
        worldCullTick++;
        if (worldCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks && worldCullTick % 3 === 0) {
          window.CMR.SpatialChunks.cullChunks(worldCullList, phys);
        }
      },
      cullForCamera: function (cam) {
        if (worldCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
          window.CMR.SpatialChunks.cullChunks(worldCullList, null, cam);
        }
        if (orangeMeshMgr && orangeMeshMgr.cullForCamera) orangeMeshMgr.cullForCamera(cam);
      },
      resetAll: function () { if (orangeMeshMgr && orangeMeshMgr.resetAll) orangeMeshMgr.resetAll(); },
      dispose: function () { if (orangeMeshMgr && orangeMeshMgr.dispose) orangeMeshMgr.dispose(); }
    };
  }

  window.CMR.CMR2005WorldHD = {
    populate: populateCMR2005World
  };
})();
