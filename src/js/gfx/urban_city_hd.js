/* ==========================================================
   Stagemetry v5.16 — Motor Urbano 3D (Window.CMR.UrbanCityHD)
   Construye entornos reales de ciudad para tramos callejeros WRC:
   - Veredas elevadas continuas + cordones de granito a ambos lados
   - Sendas peatonales (cebras) + líneas urbanas sobre el asfalto
   - Edificios de 2 a 12 pisos con arquitectura regional (Córdoba/
     Carlos Paz, Barcelona Eixample, Salou Costero, Mónaco Belle
     Époque, Jyväskylä Nórdico), locales comerciales en planta baja,
     balcones, azoteas con equipos HVAC y ventanas iluminadas de noche
   - Farolas urbanas con halo nocturno, semáforos con lentes LED,
     paradas de colectivo, barreras Jersey, chicanas de cubiertas,
     autos estacionados y arboleda urbana en canteros
   - Colisiones sólidas en `CollisionWorld` + 60 FPS por InstancedMesh!
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};
  if (typeof THREE === "undefined") return;

  var texCache = {};

  var CITY_PALETTES = {
    argentina_modern: {
      walls: [0xe6dfd3, 0xd9cbb8, 0xc9b59e, 0xdce2e8, 0xc97b58, 0xbec5ce],
      trim:  0x5a606a,
      roof:  0x484d56,
      awning:[0xc81e1e, 0x1d4ed8, 0x15803d, 0xd97706],
      lampCol: 0xffe4a8,
      palms: false,
      floorsMin: 2, floorsMax: 9
    },
    barcelona_eixample: {
      walls: [0xe3c79e, 0xd8a87c, 0xc98b63, 0xe8d9be, 0xd4b68c, 0xc29b72],
      trim:  0x7a6955,
      roof:  0x6b4432,
      awning:[0xb91c1c, 0x1e3a8a, 0xb45309, 0x166534],
      lampCol: 0xffd792,
      palms: true,
      floorsMin: 4, floorsMax: 8
    },
    salou_coastal: {
      walls: [0xf4f1ea, 0xece3d2, 0xe6cdb0, 0xdbe6ee, 0xe5b89b, 0xf0e9dc],
      trim:  0x8b95a2,
      roof:  0x7d6552,
      awning:[0x0284c7, 0xea580c, 0x0d9488, 0xd97706],
      lampCol: 0xffe6b2,
      palms: true,
      floorsMin: 3, floorsMax: 8
    },
    monaco_belle_epoque: {
      walls: [0xf2e4cc, 0xead0b3, 0xe5be98, 0xd8dfe8, 0xf5efe4, 0xcad4e0],
      trim:  0x9a8f7e,
      roof:  0x5a4c46,
      awning:[0xb91c1c, 0x1e293b, 0x991b1b, 0x0f172a],
      lampCol: 0xffe0a0,
      palms: true,
      floorsMin: 5, floorsMax: 12
    },
    nordic_city: {
      walls: [0xd9dee4, 0xc4ccd4, 0xb56d56, 0xe6e4dc, 0x8e9aa8, 0xc9b9a6],
      trim:  0x3b424c,
      roof:  0x2c333d,
      awning:[0x1e40af, 0x334155, 0x991b1b, 0x0f766e],
      lampCol: 0xe6f0ff,
      palms: false,
      floorsMin: 3, floorsMax: 7
    }
  };

  function getFacadeTextureSet(styleId, variantIdx) {
    var key = styleId + "_" + variantIdx;
    if (texCache[key]) return texCache[key];

    var pal = CITY_PALETTES[styleId] || CITY_PALETTES.argentina_modern;
    var W = 256, H = 512;
    var cAlb = document.createElement("canvas"); cAlb.width = W; cAlb.height = H;
    var ctx = cAlb.getContext("2d");

    var cEm = document.createElement("canvas"); cEm.width = W; cEm.height = H;
    var ectx = cEm.getContext("2d");
    ectx.fillStyle = "#000000";
    ectx.fillRect(0, 0, W, H);

    var baseG = ctx.createLinearGradient(0, 0, 0, H);
    baseG.addColorStop(0.0, "#f8f8f6");
    baseG.addColorStop(0.82, "#e8e7e4");
    baseG.addColorStop(1.0, "#cfd1d6");
    ctx.fillStyle = baseG;
    ctx.fillRect(0, 0, W, H);

    var cols = 4 + (variantIdx % 2);
    var floors = 8;
    var floorH = Math.floor((H - 86) / floors);
    var colW = Math.floor(W / cols);

    for (var f = 0; f < floors; f++) {
      var y0 = 10 + f * floorH;
      ctx.fillStyle = "rgba(25,28,36,0.16)";
      ctx.fillRect(0, y0 + floorH - 4, W, 3);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(0, y0 + floorH - 6, W, 2);

      for (var c = 0; c < cols; c++) {
        var wx = c * colW + 10;
        var ww = colW - 20;
        var wy = y0 + 8;
        var wh = floorH - 18;
        var hSeed = Math.sin((f * 31 + c * 17 + variantIdx * 53) * 12.9898) * 43758.5453;
        hSeed -= Math.floor(hSeed);

        ctx.fillStyle = "#262c36";
        ctx.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);
        var wg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        wg.addColorStop(0, "#1c2838");
        wg.addColorStop(0.5, "#2b3e56");
        wg.addColorStop(1, "#141d29");
        ctx.fillStyle = wg;
        ctx.fillRect(wx, wy, ww, wh);

        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        ctx.fillRect(wx, wy + wh * 0.48, ww, 2);

        if ((variantIdx !== 2) && (f % 2 === 0 || styleId === "barcelona_eixample" || styleId === "monaco_belle_epoque")) {
          ctx.fillStyle = "rgba(20,24,30,0.65)";
          ctx.fillRect(wx - 3, wy + wh - 8, ww + 6, 3);
          for (var bx = wx - 2; bx <= wx + ww + 2; bx += 6) {
            ctx.fillRect(bx, wy + wh - 8, 1.5, 10);
          }
        }

        if (hSeed < 0.46) {
          ectx.fillStyle = (hSeed < 0.30) ? "#ffcf86" : ((hSeed < 0.39) ? "#ffe5b5" : "#d9ecff");
          ectx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          ectx.fillStyle = "rgba(0,0,0,0.35)";
          ectx.fillRect(wx + ww * 0.5 - 1, wy, 2, wh);
        }
      }
    }

    var gY = H - 80;
    ctx.fillStyle = "#2b303a";
    ctx.fillRect(0, gY, W, 80);
    var awHex = pal.awning[variantIdx % pal.awning.length];
    var awCss = "#" + ("000000" + awHex.toString(16)).slice(-6);
    for (var s = 0; s < 3; s++) {
      var sx = 12 + s * 82;
      ctx.fillStyle = "#182330";
      ctx.fillRect(sx, gY + 18, 66, 56);
      ctx.fillStyle = awCss;
      ctx.fillRect(sx - 4, gY + 10, 74, 12);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      ctx.fillRect(sx - 4, gY + 10, 74, 3);
      ectx.fillStyle = (s % 2 === 0) ? "#ffd894" : "#fff0d0";
      ectx.fillRect(sx + 3, gY + 23, 60, 48);
    }

    var albTex = new THREE.CanvasTexture(cAlb);
    if (albTex) { albTex.userData = albTex.userData || {}; albTex.userData.keepShared = true; }
    albTex.encoding = THREE.sRGBEncoding;
    albTex.wrapS = THREE.RepeatWrapping;
    albTex.wrapT = THREE.ClampToEdgeWrapping;
    albTex.anisotropy = 4;

    var emTex = new THREE.CanvasTexture(cEm);
    if (emTex) { emTex.userData = emTex.userData || {}; emTex.userData.keepShared = true; }
    emTex.encoding = THREE.sRGBEncoding;
    emTex.wrapS = THREE.RepeatWrapping;
    emTex.wrapT = THREE.ClampToEdgeWrapping;

    var res = { map: albTex, emissiveMap: emTex };
    texCache[key] = res;
    return res;
  }

  function getSidewalkTexture() {
    if (texCache.sidewalk) return texCache.sidewalk;
    var c = document.createElement("canvas"); c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#a8aeb6";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(42,46,54,0.34)";
    ctx.lineWidth = 2;
    for (var x = 0; x <= 256; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke(); }
    for (var y = 0; y <= 256; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
    for (var i = 0; i < 650; i++) {
      var rx = (Math.sin(i * 12.98) * 43758.5) % 1; rx = (rx - Math.floor(rx)) * 256;
      var ry = (Math.sin(i * 78.23) * 19341.2) % 1; ry = (ry - Math.floor(ry)) * 256;
      ctx.fillStyle = (i % 2 === 0) ? "rgba(255,255,255,0.08)" : "rgba(20,24,30,0.08)";
      ctx.fillRect(rx, ry, 2, 2);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    tex.anisotropy = 4;
    texCache.sidewalk = tex;
    return tex;
  }

  function getLampHaloTex() {
    if (texCache.lampHalo) return texCache.lampHalo;
    var c = document.createElement("canvas"); c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255,248,220,1.0)");
    g.addColorStop(0.32, "rgba(255,222,155,0.52)");
    g.addColorStop(1.0, "rgba(255,195,110,0.0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    texCache.lampHalo = tex;
    return tex;
  }

  var _urbanCullList = [];
  function makeInst(geo, mat, mats, cols, recvSh) {
    if (!mats || !mats.length) return null;
    if (window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced) {
      return window.CMR.SpatialChunks.chunkInstanced(geo, mat, mats, cols, {
        chunkSize: 340, receiveShadow: !!recvSh, castShadow: false, category: "scenery", cullList: _urbanCullList
      });
    }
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
    inst.receiveShadow = !!recvSh;
    inst.castShadow = false;
    inst.frustumCulled = false;
    return inst;
  }

  function populateUrbanCity(group, pts, totalLength, country, roadHW, getElevationAt, isClearOfRoad, colWorld, rand, opts) {
    opts = opts || {};
    _urbanCullList = [];
    var cullList = _urbanCullList;
    var stageDef = opts.stageDef || {};
    if (!stageDef.urban) return null;

    var styleId = stageDef.urbanStyle || "argentina_modern";
    var pal = CITY_PALETTES[styleId] || CITY_PALETTES.argentina_modern;
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var isDryFn      = opts.isDryGround || function () { return true; };
    var startIdx     = opts.startIdx || 8;
    var finishIdx    = opts.finishIdx || (pts.length - 12);

    var cityGroup = new THREE.Group();
    cityGroup.name = "UrbanCityHD_" + styleId;
    group.add(cityGroup);

    var dummy = new THREE.Object3D();
    var swPos = [], swUvs = [], swIdx = [], swVc = 0;
    var cbPos = [], cbUvs = [], cbIdx = [], cbVc = 0;
    var markPos = [], markIdx = [], markVc = 0;

    var swW = 4.4;
    var curbH = 0.17;
    for (var i = 1; i < pts.length - 2; i++) {
      var a = pts[i], b = pts[i + 1];
      if (isInTunnelFn(a.u, 0.008) || isInBridgeFn(a.u, 0.008)) continue;
      if (isInTunnelFn(b.u, 0.008) || isInBridgeFn(b.u, 0.008)) continue;

      var aHW = a.halfWidth || roadHW;
      var bHW = b.halfWidth || roadHW;
      var segL = Math.hypot(b.pos.x - a.pos.x, b.pos.z - a.pos.z);

      for (var side = -1; side <= 1; side += 2) {
        var aInX = a.pos.x + a.right.x * side * (aHW + 0.05);
        var aInZ = a.pos.z + a.right.z * side * (aHW + 0.05);
        var bInX = b.pos.x + b.right.x * side * (bHW + 0.05);
        var bInZ = b.pos.z + b.right.z * side * (bHW + 0.05);

        var aOutX = a.pos.x + a.right.x * side * (aHW + swW);
        var aOutZ = a.pos.z + a.right.z * side * (aHW + swW);
        var bOutX = b.pos.x + b.right.x * side * (bHW + swW);
        var bOutZ = b.pos.z + b.right.z * side * (bHW + swW);

        var aC = Math.tan(a.camber || 0) * (side * aHW);
        var bC = Math.tan(b.camber || 0) * (side * bHW);
        var aY0 = a.pos.y + aC - 0.02, aY1 = a.pos.y + aC + curbH;
        var bY0 = b.pos.y + bC - 0.02, bY1 = b.pos.y + bC + curbH;

        swPos.push(aInX, aY1, aInZ, aOutX, aY1 + 0.04, aOutZ, bInX, bY1, bInZ, bOutX, bY1 + 0.04, bOutZ);
        swUvs.push(0, i * 0.55, 1.1, i * 0.55, 0, (i + 1) * 0.55, 1.1, (i + 1) * 0.55);
        if (side > 0) swIdx.push(swVc, swVc + 2, swVc + 1, swVc + 1, swVc + 2, swVc + 3);
        else          swIdx.push(swVc, swVc + 1, swVc + 2, swVc + 1, swVc + 3, swVc + 2);
        swVc += 4;

        cbPos.push(aInX, aY0, aInZ, aInX, aY1, aInZ, bInX, bY0, bInZ, bInX, bY1, bInZ);
        cbUvs.push(0, 0, 0, 1, 1, 0, 1, 1);
        if (side > 0) cbIdx.push(cbVc, cbVc + 1, cbVc + 2, cbVc + 1, cbVc + 3, cbVc + 2);
        else          cbIdx.push(cbVc, cbVc + 2, cbVc + 1, cbVc + 1, cbVc + 2, cbVc + 3);
        cbVc += 4;
      }

      if (i % 3 !== 2 && segL > 1.0 && segL < 12.0) {
        var lw = 0.11;
        markPos.push(
          a.pos.x - a.right.x * lw, a.pos.y + 0.032, a.pos.z - a.right.z * lw,
          a.pos.x + a.right.x * lw, a.pos.y + 0.032, a.pos.z + a.right.z * lw,
          b.pos.x - b.right.x * lw, b.pos.y + 0.032, b.pos.z - b.right.z * lw,
          b.pos.x + b.right.x * lw, b.pos.y + 0.032, b.pos.z + b.right.z * lw
        );
        markIdx.push(markVc, markVc + 2, markVc + 1, markVc + 1, markVc + 2, markVc + 3);
        markVc += 4;
      }

      if (i > startIdx + 6 && i < finishIdx - 6 && i % 32 === 10 && Math.abs(a.curvature) < 0.035) {
        var nBars = 7;
        for (var zb = 0; zb < nBars; zb++) {
          var latZ = ((zb / (nBars - 1)) - 0.5) * (aHW * 1.65);
          var bw = 0.34, bl = 1.65;
          var cxZ = a.pos.x + a.right.x * latZ;
          var czZ = a.pos.z + a.right.z * latZ;
          var cyZ = a.pos.y + Math.tan(a.camber || 0) * latZ + 0.036;
          markPos.push(
            cxZ - a.right.x * bw - a.tan.x * bl, cyZ, czZ - a.right.z * bw - a.tan.z * bl,
            cxZ + a.right.x * bw - a.tan.x * bl, cyZ, czZ + a.right.z * bw - a.tan.z * bl,
            cxZ - a.right.x * bw + a.tan.x * bl, cyZ, czZ - a.right.z * bw + a.tan.z * bl,
            cxZ + a.right.x * bw + a.tan.x * bl, cyZ, czZ + a.right.z * bw + a.tan.z * bl
          );
          markIdx.push(markVc, markVc + 2, markVc + 1, markVc + 1, markVc + 2, markVc + 3);
          markVc += 4;
        }
      }
    }

    var sidewalkMat = new THREE.MeshStandardMaterial({
      map: getSidewalkTexture(), color: 0xbac0c8, roughness: 0.90, side: THREE.DoubleSide
    });
    var curbMat = new THREE.MeshStandardMaterial({
      color: 0x7a808a, roughness: 0.86, side: THREE.DoubleSide
    });
    if (swPos.length > 0) {
      var swGeo = new THREE.BufferGeometry();
      swGeo.setAttribute("position", new THREE.Float32BufferAttribute(swPos, 3));
      swGeo.setAttribute("uv", new THREE.Float32BufferAttribute(swUvs, 2));
      swGeo.setIndex(swIdx);
      swGeo.computeVertexNormals();
      var swMesh = new THREE.Mesh(swGeo, sidewalkMat);
      swMesh.receiveShadow = true;
      cityGroup.add(swMesh);
    }
    if (cbPos.length > 0) {
      var cbGeo = new THREE.BufferGeometry();
      cbGeo.setAttribute("position", new THREE.Float32BufferAttribute(cbPos, 3));
      cbGeo.setAttribute("uv", new THREE.Float32BufferAttribute(cbUvs, 2));
      cbGeo.setIndex(cbIdx);
      cbGeo.computeVertexNormals();
      var cbMesh = new THREE.Mesh(cbGeo, curbMat);
      cbMesh.receiveShadow = true;
      cityGroup.add(cbMesh);
    }
    if (markPos.length > 0) {
      var mkGeo = new THREE.BufferGeometry();
      mkGeo.setAttribute("position", new THREE.Float32BufferAttribute(markPos, 3));
      mkGeo.setIndex(markIdx);
      mkGeo.computeVertexNormals();
      var mkMat = new THREE.MeshBasicMaterial({
        color: 0xebeef2, transparent: true, opacity: 0.78,
        polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide
      });
      var mkMesh = new THREE.Mesh(mkGeo, mkMat);
      mkMesh.renderOrder = 1;
      cityGroup.add(mkMesh);
    }

    var bldgBuckets = [{ mats: [], cols: [] }, { mats: [], cols: [] }, { mats: [], cols: [] }];
    var roofTrimMats = [], hvacMats = [];
    var jerseyMats = [], tireRedMats = [], tireWhtMats = [];
    var lampPoleMats = [], lampArmMats = [], lampBulbMats = [], lampHaloPos = [];
    var tlPoleMats = [], tlBoxMats = [], tlRedMats = [], tlGrnMats = [];
    var busFrameMats = [], busGlassMats = [];
    var parkCarBodyMats = [], parkCarCols = [], parkCarCabMats = [];
    var planterMats = [], uTreeWoodMats = [], uTreeCanopyMats = [], uTreeCols = [];
    var uGarDoorMats = [], uGarShutterMats = [], uApronPos = [], uApronIdx = [], uAvc = 0;
    var regRoadExclU = opts.registerRoadExclusion || function () {};
    var chkRoadClrU  = opts.checkRoadClearance || function () { return true; };

    var bldgStep = Math.max(4, Math.round(17.5 / (totalLength / Math.max(1, pts.length))));
    var placedBldgs = [];
    function tooCloseToBldg(x, z, minD) {
      var md2 = minD * minD;
      for (var k = Math.max(0, placedBldgs.length - 40); k < placedBldgs.length; k++) {
        var dx = x - placedBldgs[k].x, dz = z - placedBldgs[k].z;
        if (dx * dx + dz * dz < md2) return true;
      }
      return false;
    }

    for (var bi = 6; bi < pts.length - 8; bi += bldgStep) {
      var nd = pts[bi];
      if (isInTunnelFn(nd.u, 0.022) || isInBridgeFn(nd.u, 0.022)) continue;
      var locHW = nd.halfWidth || roadHW;
      var roadYaw = Math.atan2(nd.tan.x, nd.tan.z);

      for (var side = -1; side <= 1; side += 2) {
        if (rand() < 0.16) continue;

        var bw = 11.5 + rand() * 6.5;
        var bd = 9.5 + rand() * 5.0;
        var floors = pal.floorsMin + Math.floor(rand() * (pal.floorsMax - pal.floorsMin + 1));
        var bh = floors * 3.35 + 1.8;

        var lat1 = locHW + swW + bd * 0.5 + 1.4 + rand() * 2.2;
        var bx = nd.pos.x + nd.right.x * side * lat1;
        var bz = nd.pos.z + nd.right.z * side * lat1;
        if (!hasTileFn(bx, bz) || !isClearOfRoad(bx, bz, locHW + bd * 0.5 + 3.2) || !isDryFn(bx, bz, 0.35)) continue;
        if (tooCloseToBldg(bx, bz, bw * 0.62)) continue;

        var by = Math.min(nd.pos.y, getElevationAt(bx, bz)) - 3.5;
        var totH = bh + 3.5;
        var bYaw = roadYaw + (side > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
        var vIdx = Math.floor(rand() * 3);
        var colHex = pal.walls[Math.floor(rand() * pal.walls.length)];

        dummy.position.set(bx, by + totH * 0.5, bz);
        dummy.rotation.set(0, bYaw, 0);
        dummy.scale.set(bw, totH, bd);
        dummy.updateMatrix();
        bldgBuckets[vIdx].mats.push(dummy.matrix.clone());
        bldgBuckets[vIdx].cols.push(colHex);
        placedBldgs.push({ x: bx, z: bz });

        dummy.position.set(bx, by + totH + 0.32, bz);
        dummy.scale.set(bw + 0.45, 0.65, bd + 0.45);
        dummy.updateMatrix();
        roofTrimMats.push(dummy.matrix.clone());

        if (rand() < 0.72) {
          dummy.position.set(bx + (rand() - 0.5) * bw * 0.35, by + totH + 1.15, bz + (rand() - 0.5) * bd * 0.35);
          dummy.scale.set(2.4 + rand() * 2.2, 1.5 + rand() * 1.4, 2.2 + rand() * 1.8);
          dummy.updateMatrix();
          hvacMats.push(dummy.matrix.clone());
        }

        if (colWorld) {
          var halfAlong = bw * 0.48;
          var fx = bx - nd.right.x * side * (bd * 0.48);
          var fz = bz - nd.right.z * side * (bd * 0.48);
          colWorld.addSegment(
            fx - nd.tan.x * halfAlong, fz - nd.tan.z * halfAlong,
            fx + nd.tan.x * halfAlong, fz + nd.tan.z * halfAlong,
            0.95, "building"
          );
        }

        // v5.32 — Regla 6 (Urbano): Garage abierto en planta baja + rampa de acceso sobre vereda al borde del asfalto!
        if (Math.abs(nd.curvature || 0) < 0.032 && (bi % (bldgStep * 3) === 6)) {
          var gFaceLat = lat1 - bd * 0.50 - 0.06;
          var gFx = nd.pos.x + nd.right.x * side * gFaceLat;
          var gFz = nd.pos.z + nd.right.z * side * gFaceLat;
          var gFy = nd.pos.y + Math.tan(nd.camber || 0) * (side * locHW) + curbH;
          dummy.position.set(gFx, gFy + 1.32, gFz);
          dummy.rotation.set(0, bYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          uGarDoorMats.push(dummy.matrix.clone());
          dummy.position.set(gFx, gFy + 2.55, gFz);
          dummy.updateMatrix();
          uGarShutterMats.push(dummy.matrix.clone());

          var rInX = nd.pos.x + nd.right.x * side * (locHW + 0.06), rInZ = nd.pos.z + nd.right.z * side * (locHW + 0.06);
          var rInY = nd.pos.y + Math.tan(nd.camber || 0) * (side * locHW) + 0.03;
          var rHW = 1.95;
          uApronPos.push(
            rInX - nd.tan.x * rHW, rInY, rInZ - nd.tan.z * rHW,
            rInX + nd.tan.x * rHW, rInY, rInZ + nd.tan.z * rHW,
            gFx  - nd.tan.x * rHW, gFy + 0.03, gFz  - nd.tan.z * rHW,
            gFx  + nd.tan.x * rHW, gFy + 0.03, gFz  + nd.tan.z * rHW
          );
          uApronIdx.push(uAvc, uAvc + 1, uAvc + 2, uAvc + 1, uAvc + 3, uAvc + 2);
          uAvc += 4;
          regRoadExclU(rInX, rInZ, gFx, gFz, rHW, 2.2);

          if (rand() < 0.45) {
            var gcLat = gFaceLat - 1.35;
            var gcx = nd.pos.x + nd.right.x * side * gcLat;
            var gcz = nd.pos.z + nd.right.z * side * gcLat;
            var gcYaw = Math.atan2(-nd.right.x * side, -nd.right.z * side);
            dummy.position.set(gcx, gFy + 0.56, gcz);
            dummy.rotation.set(0, gcYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            parkCarBodyMats.push(dummy.matrix.clone());
            parkCarCols.push(carColors[Math.floor(rand() * carColors.length)]);
            dummy.position.set(gcx - nd.right.x * side * 0.15, gFy + 1.12, gcz - nd.right.z * side * 0.15);
            dummy.updateMatrix();
            parkCarCabMats.push(dummy.matrix.clone());
            if (colWorld) colWorld.addCircle(gcx, gcz, 1.55, "vehicle");
          }
        }

        if (rand() < 0.62) {
          var lat2 = lat1 + bd * 0.65 + 11.0 + rand() * 12.0;
          var bx2 = nd.pos.x + nd.right.x * side * lat2 + (rand() - 0.5) * 6.0;
          var bz2 = nd.pos.z + nd.right.z * side * lat2 + (rand() - 0.5) * 6.0;
          if (hasTileFn(bx2, bz2) && isClearOfRoad(bx2, bz2, locHW + 14.0) && !tooCloseToBldg(bx2, bz2, 11.0)) {
            var bw2 = 13.0 + rand() * 8.0;
            var bd2 = 11.0 + rand() * 6.5;
            var bh2 = (pal.floorsMax + 2 + Math.floor(rand() * 6)) * 3.4;
            var by2 = getElevationAt(bx2, bz2) - 4.0;
            dummy.position.set(bx2, by2 + (bh2 + 4.0) * 0.5, bz2);
            dummy.rotation.set(0, bYaw, 0);
            dummy.scale.set(bw2, bh2 + 4.0, bd2);
            dummy.updateMatrix();
            bldgBuckets[(vIdx + 1) % 3].mats.push(dummy.matrix.clone());
            bldgBuckets[(vIdx + 1) % 3].cols.push(pal.walls[Math.floor(rand() * pal.walls.length)]);
            placedBldgs.push({ x: bx2, z: bz2 });
          }
        }
      }
    }

    var lampStep = Math.max(4, Math.round(24.0 / (totalLength / Math.max(1, pts.length))));
    var carColors = [0xd8dde6, 0x252c38, 0xb91c1c, 0x1d4ed8, 0x64748b, 0x15803d, 0xd97706];
    var foliageCol = pal.palms ? [0x2d6a32, 0x3b7d3c, 0x245828] : [0x356b2c, 0x488034, 0x2c5c26];

    for (var mi = 8; mi < pts.length - 10; mi += 2) {
      var nM = pts[mi];
      if (isInTunnelFn(nM.u, 0.015) || isInBridgeFn(nM.u, 0.015)) continue;
      var hwM = nM.halfWidth || roadHW;
      var yawM = Math.atan2(nM.tan.x, nM.tan.z);
      var curvAbs = Math.abs(nM.curvature || 0);

      if (curvAbs > 0.042) {
        var outS = (nM.curvature > 0) ? -1 : 1;
        var jLat = hwM + 0.55;
        var jx = nM.pos.x + nM.right.x * outS * jLat;
        var jz = nM.pos.z + nM.right.z * outS * jLat;
        var jy = nM.pos.y + Math.tan(nM.camber || 0) * (outS * hwM) + 0.45;
        dummy.position.set(jx, jy, jz); dummy.rotation.set(0, yawM, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        jerseyMats.push(dummy.matrix.clone());
        if (colWorld) {
          colWorld.addSegment(jx - nM.tan.x * 1.9, jz - nM.tan.z * 1.9, jx + nM.tan.x * 1.9, jz + nM.tan.z * 1.9, 0.38, "stonewall");
        }
        if (curvAbs > 0.075 && mi % 4 === 0) {
          var inS = -outS;
          var tx = nM.pos.x + nM.right.x * inS * (hwM + 0.62);
          var tz = nM.pos.z + nM.right.z * inS * (hwM + 0.62);
          var ty = nM.pos.y + Math.tan(nM.camber || 0) * (inS * hwM);
          for (var tk = 0; tk < 3; tk++) {
            dummy.position.set(tx, ty + 0.16 + tk * 0.28, tz); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            if (tk % 2 === 0) tireRedMats.push(dummy.matrix.clone());
            else tireWhtMats.push(dummy.matrix.clone());
          }
          if (colWorld) colWorld.addCircle(tx, tz, 0.52, "tent");
        }
      }

      if (mi % lampStep === 0) {
        var lSide = ((Math.floor(mi / lampStep) % 2) === 0) ? 1 : -1;
        var lx = nM.pos.x + nM.right.x * lSide * (hwM + 1.35);
        var lz = nM.pos.z + nM.right.z * lSide * (hwM + 1.35);
        var ly = nM.pos.y + Math.tan(nM.camber || 0) * (lSide * hwM) + curbH;

        dummy.position.set(lx, ly + 3.4, lz); dummy.rotation.set(0, yawM, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        lampPoleMats.push(dummy.matrix.clone());

        var inDirX = -nM.right.x * lSide, inDirZ = -nM.right.z * lSide;
        var armYaw = Math.atan2(inDirX, inDirZ);
        dummy.position.set(lx + inDirX * 0.85, ly + 6.75, lz + inDirZ * 0.85); dummy.rotation.set(0, armYaw, 0); dummy.updateMatrix();
        lampArmMats.push(dummy.matrix.clone());

        var bxL = lx + inDirX * 1.55, byL = ly + 6.62, bzL = lz + inDirZ * 1.55;
        dummy.position.set(bxL, byL, bzL); dummy.rotation.set(0, armYaw, 0); dummy.updateMatrix();
        lampBulbMats.push(dummy.matrix.clone());
        lampHaloPos.push(bxL, byL - 0.15, bzL);
        if (colWorld) colWorld.addCircle(lx, lz, 0.24, "post");
      }

      if (mi % 28 === 4 && curvAbs > 0.045) {
        var tSide = (nM.curvature > 0) ? 1 : -1;
        var sxT = nM.pos.x + nM.right.x * tSide * (hwM + 1.55);
        var szT = nM.pos.z + nM.right.z * tSide * (hwM + 1.55);
        var syT = nM.pos.y + curbH;
        dummy.position.set(sxT, syT + 2.4, szT); dummy.rotation.set(0, yawM, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        tlPoleMats.push(dummy.matrix.clone());
        dummy.position.set(sxT, syT + 4.45, szT); dummy.rotation.set(0, yawM, 0); dummy.updateMatrix();
        tlBoxMats.push(dummy.matrix.clone());
        var isRedTl = ((mi / 28) % 2 === 0);
        dummy.position.set(sxT - nM.tan.x * 0.22, syT + (isRedTl ? 4.72 : 4.18), szT - nM.tan.z * 0.22);
        dummy.rotation.set(0, yawM, 0); dummy.updateMatrix();
        if (isRedTl) tlRedMats.push(dummy.matrix.clone());
        else tlGrnMats.push(dummy.matrix.clone());
        if (colWorld) colWorld.addCircle(sxT, szT, 0.24, "post");
      }

      if (mi % 14 === 6 && curvAbs < 0.05) {
        var uSide = ((mi / 14) % 2 === 0) ? 1 : -1;
        var ux = nM.pos.x + nM.right.x * uSide * (hwM + 2.55);
        var uz = nM.pos.z + nM.right.z * uSide * (hwM + 2.55);
        var uy = nM.pos.y + curbH;
        if (isClearOfRoad(ux, uz, hwM + 1.8) && chkRoadClrU(ux, uz, 1.5)) {
          dummy.position.set(ux, uy + 0.16, uz); dummy.rotation.set(0, yawM, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          planterMats.push(dummy.matrix.clone());
          var tH = pal.palms ? (5.4 + rand() * 2.4) : (3.6 + rand() * 1.8);
          dummy.position.set(ux, uy + tH * 0.5, uz); dummy.rotation.set(0, rand() * 6.28, 0); dummy.scale.set(1, tH, 1); dummy.updateMatrix();
          uTreeWoodMats.push(dummy.matrix.clone());
          dummy.position.set(ux, uy + tH + (pal.palms ? 0.2 : 1.0), uz);
          dummy.rotation.set(0, rand() * 6.28, 0);
          dummy.scale.set(pal.palms ? 2.4 : (1.7 + rand() * 0.7), pal.palms ? 0.75 : (1.5 + rand() * 0.6), pal.palms ? 2.4 : (1.7 + rand() * 0.7));
          dummy.updateMatrix();
          uTreeCanopyMats.push(dummy.matrix.clone());
          uTreeCols.push(foliageCol[Math.floor(rand() * foliageCol.length)]);
          if (colWorld) colWorld.addCircle(ux, uz, 0.42, "tree");
        }
      }

      if (mi > startIdx + 10 && mi < finishIdx - 10 && curvAbs < 0.025) {
        if (mi % 46 === 18) {
          var bsSide = ((mi / 46) % 2 === 0) ? 1 : -1;
          var bsx = nM.pos.x + nM.right.x * bsSide * (hwM + 3.15);
          var bsz = nM.pos.z + nM.right.z * bsSide * (hwM + 3.15);
          var bsy = nM.pos.y + curbH;
          dummy.position.set(bsx, bsy + 1.25, bsz); dummy.rotation.set(0, yawM, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          busFrameMats.push(dummy.matrix.clone());
          dummy.position.set(bsx + nM.right.x * bsSide * 0.55, bsy + 1.20, bsz + nM.right.z * bsSide * 0.55);
          dummy.updateMatrix();
          busGlassMats.push(dummy.matrix.clone());
          if (colWorld) colWorld.addCircle(bsx, bsz, 1.35, "wood");
        } else if (mi % 22 === 12 && rand() < 0.55) {
          var pcSide = rand() < 0.5 ? 1 : -1;
          var pcx = nM.pos.x + nM.right.x * pcSide * (hwM + 2.35);
          var pcz = nM.pos.z + nM.right.z * pcSide * (hwM + 2.35);
          var pcy = nM.pos.y + curbH;
          if (isClearOfRoad(pcx, pcz, hwM + 1.5) && chkRoadClrU(pcx, pcz, 2.0)) {
            dummy.position.set(pcx, pcy + 0.56, pcz); dummy.rotation.set(0, yawM, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            parkCarBodyMats.push(dummy.matrix.clone());
            parkCarCols.push(carColors[Math.floor(rand() * carColors.length)]);
            dummy.position.set(pcx - nM.tan.x * 0.15, pcy + 1.12, pcz - nM.tan.z * 0.15);
            dummy.updateMatrix();
            parkCarCabMats.push(dummy.matrix.clone());
            if (colWorld) colWorld.addCircle(pcx, pcz, 1.55, "vehicle");
          }
        }
      }
    }

    var bldgGeo = new THREE.BoxGeometry(1, 1, 1);
    var roofMat = new THREE.MeshStandardMaterial({ color: pal.roof, roughness: 0.90 });
    var trimMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.84 });
    var hvacMat = new THREE.MeshStandardMaterial({ color: 0x8a929c, roughness: 0.72, metalness: 0.35 });
    var facadeMats = [];

    for (var v = 0; v < 3; v++) {
      if (!bldgBuckets[v].mats.length) continue;
      var fTex = getFacadeTextureSet(styleId, v);
      var fMat = new THREE.MeshStandardMaterial({
        map: fTex.map,
        emissive: new THREE.Color(0xffe0a8),
        emissiveMap: fTex.emissiveMap,
        emissiveIntensity: 0.0,
        roughness: 0.82,
        metalness: 0.08
      });
      facadeMats.push(fMat);
      var bInst = makeInst(bldgGeo, [fMat, fMat, roofMat, roofMat, fMat, fMat], bldgBuckets[v].mats, bldgBuckets[v].cols, true);
      if (bInst) cityGroup.add(bInst);
    }

    var rtInst = makeInst(bldgGeo, trimMat, roofTrimMats, null, false);
    var hvInst = makeInst(bldgGeo, hvacMat, hvacMats, null, false);
    if (rtInst) cityGroup.add(rtInst);
    if (hvInst) cityGroup.add(hvInst);

    var jerseyMat = new THREE.MeshStandardMaterial({ color: 0xb0b6be, roughness: 0.92 });
    var ugDoorInst = makeInst(new THREE.BoxGeometry(3.4, 2.55, 0.24), new THREE.MeshLambertMaterial({ color: 0x101319 }), uGarDoorMats, null, false);
    var ugShutInst = makeInst(new THREE.BoxGeometry(3.5, 0.36, 0.30), new THREE.MeshLambertMaterial({ color: 0x9aa3ae }), uGarShutterMats, null, false);
    if (ugDoorInst) cityGroup.add(ugDoorInst);
    if (ugShutInst) cityGroup.add(ugShutInst);
    if (uApronPos.length > 0) {
      var uaGeo = new THREE.BufferGeometry();
      uaGeo.setAttribute("position", new THREE.Float32BufferAttribute(uApronPos, 3));
      uaGeo.setIndex(uApronIdx); uaGeo.computeVertexNormals();
      var uaMesh = new THREE.Mesh(uaGeo, new THREE.MeshStandardMaterial({ color: 0x7c828a, roughness: 0.90, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide }));
      uaMesh.receiveShadow = true;
      cityGroup.add(uaMesh);
    }

    var jInst = makeInst(new THREE.BoxGeometry(0.58, 0.92, 3.85), jerseyMat, jerseyMats, null, true);
    if (jInst) cityGroup.add(jInst);

    var tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.27, 10);
    var trInst = makeInst(tireGeo, new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.84 }), tireRedMats, null, true);
    var twInst = makeInst(tireGeo, new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.84 }), tireWhtMats, null, true);
    if (trInst) cityGroup.add(trInst);
    if (twInst) cityGroup.add(twInst);

    var metalMat = new THREE.MeshStandardMaterial({ color: 0x3b424d, roughness: 0.55, metalness: 0.55 });
    var lampBulbMat = new THREE.MeshBasicMaterial({ color: pal.lampCol });
    var lpInst = makeInst(new THREE.CylinderGeometry(0.08, 0.13, 6.8, 7), metalMat, lampPoleMats, null, false);
    var laInst = makeInst(new THREE.BoxGeometry(0.10, 0.10, 1.75), metalMat, lampArmMats, null, false);
    var lbInst = makeInst(new THREE.BoxGeometry(0.32, 0.12, 0.62), lampBulbMat, lampBulbMats, null, false);
    if (lpInst) cityGroup.add(lpInst);
    if (laInst) cityGroup.add(laInst);
    if (lbInst) cityGroup.add(lbInst);

    var lampHaloMat = null;
    if (lampHaloPos.length > 0) {
      var lhGeo = new THREE.BufferGeometry();
      lhGeo.setAttribute("position", new THREE.Float32BufferAttribute(lampHaloPos, 3));
      lampHaloMat = new THREE.PointsMaterial({
        map: getLampHaloTex(), color: pal.lampCol, size: 7.5,
        transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthWrite: false
      });
      cityGroup.add(new THREE.Points(lhGeo, lampHaloMat));
    }

    var tlDarkMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.65 });
    var tpInst = makeInst(new THREE.CylinderGeometry(0.08, 0.10, 4.8, 6), metalMat, tlPoleMats, null, false);
    var tbInst = makeInst(new THREE.BoxGeometry(0.38, 1.05, 0.34), tlDarkMat, tlBoxMats, null, false);
    var trlInst = makeInst(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2b2b }), tlRedMats, null, false);
    var tglInst = makeInst(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: 0x22e564 }), tlGrnMats, null, false);
    if (tpInst) cityGroup.add(tpInst);
    if (tbInst) cityGroup.add(tbInst);
    if (trlInst) cityGroup.add(trlInst);
    if (tglInst) cityGroup.add(tglInst);

    var busRoofInst = makeInst(new THREE.BoxGeometry(1.5, 2.5, 3.6), metalMat, busFrameMats, null, false);
    var busGlInst   = makeInst(new THREE.BoxGeometry(0.08, 2.1, 3.3), new THREE.MeshStandardMaterial({ color: 0x94c5e8, transparent: true, opacity: 0.42, roughness: 0.15 }), busGlassMats, null, false);
    if (busRoofInst) cityGroup.add(busRoofInst);
    if (busGlInst) cityGroup.add(busGlInst);

    var pcBodyInst = makeInst(new THREE.BoxGeometry(1.78, 0.72, 4.15), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.32 }), parkCarBodyMats, parkCarCols, true);
    var pcCabInst  = makeInst(new THREE.BoxGeometry(1.48, 0.56, 2.05), new THREE.MeshStandardMaterial({ color: 0x16202e, roughness: 0.18, metalness: 0.68 }), parkCarCabMats, null, false);
    if (pcBodyInst) cityGroup.add(pcBodyInst);
    if (pcCabInst) cityGroup.add(pcCabInst);

    var planterInst = makeInst(new THREE.BoxGeometry(1.45, 0.36, 1.45), curbMat, planterMats, null, true);
    var uWoodInst   = makeInst(new THREE.CylinderGeometry(0.12, 0.18, 1.0, 6), new THREE.MeshLambertMaterial({ color: 0x5c4632 }), uTreeWoodMats, null, false);
    var uCanopyMat  = new THREE.MeshLambertMaterial({ color: 0xffffff });
    var uCanopyInst = makeInst(new THREE.DodecahedronGeometry(1.0, 0), uCanopyMat, uTreeCanopyMats, uTreeCols, false);
    if (planterInst) cityGroup.add(planterInst);
    if (uWoodInst) cityGroup.add(uWoodInst);
    if (uCanopyInst) cityGroup.add(uCanopyInst);

    function setWeather(wId) {
      var wU = (window.CMR.StageData && window.CMR.StageData.getWeather) ? window.CMR.StageData.getWeather(wId) : null;
      var isNight  = wU ? (wU.time === "night") : (wId === "night");
      var isSunset = wU ? (wU.time === "sunset") : (wId === "sunset");
      var isRain   = wU ? (wU.surfaceMode === "rain") : (wId === "rain");
      var isSnow   = wU ? (wU.surfaceMode === "snow") : (wId === "snowfall");

      var winEm = isNight ? 1.05 : (isSunset ? 0.42 : (isRain ? 0.35 : 0.0));
      for (var fi = 0; fi < facadeMats.length; fi++) {
        facadeMats[fi].emissiveIntensity = winEm;
        facadeMats[fi].needsUpdate = true;
      }
      if (lampHaloMat) {
        lampHaloMat.opacity = isNight ? 0.88 : (isSunset ? 0.40 : (isRain ? 0.46 : 0.0));
        lampHaloMat.needsUpdate = true;
      }
      if (isSnow) {
        sidewalkMat.color.setHex(0xe8f1fa);
        curbMat.color.setHex(0xcfdce8);
        roofMat.color.setHex(0xeaf2fa);
        jerseyMat.color.setHex(0xdce8f4);
      } else if (isRain) {
        sidewalkMat.color.setHex(0x646b74);
        sidewalkMat.roughness = 0.42;
        curbMat.color.setHex(0x4c525c);
        roofMat.color.setHex(pal.roof);
        jerseyMat.color.setHex(0x7c828a);
      } else {
        sidewalkMat.color.setHex(0xbac0c8);
        sidewalkMat.roughness = 0.90;
        curbMat.color.setHex(0x7a808a);
        roofMat.color.setHex(pal.roof);
        jerseyMat.color.setHex(0xb0b6be);
      }
      sidewalkMat.needsUpdate = true;
      curbMat.needsUpdate = true;
      roofMat.needsUpdate = true;
      jerseyMat.needsUpdate = true;
    }
    setWeather(opts.defaultWeather || "day");

    var urbanCullTick = 0;
    return {
      setWeather: setWeather,
      update: function (dt, phys) {
        if (!cullList.length || !window.CMR.SpatialChunks) return;
        urbanCullTick++;
        if ((urbanCullTick % 3) === 0) window.CMR.SpatialChunks.cullChunks(cullList, phys);
      },
      cullForCamera: function (cam) {
        if (cullList.length && window.CMR.SpatialChunks) window.CMR.SpatialChunks.cullChunks(cullList, null, cam);
      },
      stats: { buildings: placedBldgs.length, lamps: lampPoleMats.length, parkedCars: parkCarBodyMats.length }
    };
  }

  window.CMR.UrbanCityHD = {
    populate: populateUrbanCity
  };
})();
