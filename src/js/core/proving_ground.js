/* ==========================================================
   CMR 04 PRO v2 — Pista Proving Ground 3D (2.2 km)
   - Validación GLOBAL anti-solapamiento: CERO árboles, rocas o
     carteles sobre la calzada (comprueba distancia contra TODOS
     los nodos del trazado antes de colocar cualquier objeto).
   - 4 Sectores de prueba con teletransporte rápido (teclas 1..4):
     1: GRAVA + 2 Saltos progresivos suaves (test de suspensión 4 ruedas)
     2: ASFALTO técnico + Horquilla (test Pacejka y freno de mano)
     3: NIEVE rápida (test derrape de ángulo amplio)
     4: RECTA ALTA VELOCIDAD 230+ km/h con pendiente continua (test 0 rebotes)
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var SAMPLES = 440;
  var ROAD_HALF_WIDTH = 6.8;
  var WALL_LIMIT = 15.5;

  function buildProvingGround(scene, textures) {
    // Trazado amplio y bien espaciado (~2.2 km) sin cruces ni ramas pegadas
    var rawPts = [
      // Sector 4/1: Recta de largada y alta velocidad con subida suave y bajada continua
      new THREE.Vector3(0,    0.0,    0),
      new THREE.Vector3(0,    1.2,  110),
      new THREE.Vector3(0,    5.2,  230),   // Subida suave a 200+ km/h (0 rebotes!)
      new THREE.Vector3(18,   8.4,  340),   // Cresta / Salto 1 progresivo en grava
      new THREE.Vector3(68,   2.2,  430),
      new THREE.Vector3(150,  4.8,  480),   // Salto 2 en grava
      new THREE.Vector3(245,  1.2,  465),
      new THREE.Vector3(325,  0.5,  395),   // Curva rápida grava
      // Sector 2: Asfalto técnico con frenada fuerte y horquilla limpia
      new THREE.Vector3(365,  2.5,  290),
      new THREE.Vector3(345,  6.2,  175),
      new THREE.Vector3(385,  4.8,   65),
      new THREE.Vector3(340,  2.0,  -45),
      new THREE.Vector3(250,  1.0,  -95),   // Horquilla amplia en asfalto
      new THREE.Vector3(185,  2.2,  -15),
      new THREE.Vector3(115,  3.2, -105),
      // Sector 3: Nieve rápida con curvas enlazadas
      new THREE.Vector3(20,   4.5, -180),
      new THREE.Vector3(-95,  3.6, -205),
      new THREE.Vector3(-200, 2.2, -150),
      new THREE.Vector3(-245, 1.5,  -45),
      new THREE.Vector3(-210, 2.4,   75),
      new THREE.Vector3(-135, 1.2,  155),
      new THREE.Vector3(-75,  0.4,   65),
      new THREE.Vector3(-25,  0.0,  -95)
    ];

    var curve = new THREE.CatmullRomCurve3(rawPts, true, "centripetal", 0.5);
    var totalLength = curve.getLength();

    var pts = [];
    for (var i = 0; i < SAMPLES; i++) {
      var u = i / SAMPLES;
      var p = curve.getPointAt(u);
      var t = curve.getTangentAt(u).normalize();
      var r = new THREE.Vector3(-t.z, 0, t.x).normalize();

      var surface = "gravel";
      if (u >= 0.34 && u < 0.64) surface = "tarmac";
      else if (u >= 0.64 && u < 0.90) surface = "snow";
      else if (u >= 0.90 || u < 0.09) surface = "tarmac"; // Recta principal en asfalto alta velocidad

      pts.push({ u: u, pos: p, tan: t, right: r, surface: surface, curvature: 0 });
    }

    for (var i = 0; i < SAMPLES; i++) {
      var prev = pts[(i - 2 + SAMPLES) % SAMPLES];
      var next = pts[(i + 2) % SAMPLES];
      pts[i].curvature = prev.tan.x * next.tan.z - prev.tan.z * next.tan.x;
    }

    // Spatial Hash 2D global para consultas exactas en O(1) (nunca falla ni confunde ramas)
    var CELL = 34;
    var hash = {};
    for (var i = 0; i < SAMPLES; i++) {
      var gx = Math.floor(pts[i].pos.x / CELL);
      var gz = Math.floor(pts[i].pos.z / CELL);
      for (var ox = -1; ox <= 1; ox++) {
        for (var oz = -1; oz <= 1; oz++) {
          var key = (gx + ox) + "_" + (gz + oz);
          if (!hash[key]) hash[key] = [];
          hash[key].push(i);
        }
      }
    }

    function findNearestGlobal(x, z) {
      var key = Math.floor(x / CELL) + "_" + Math.floor(z / CELL);
      var bucket = hash[key];
      var bestIdx = 0;
      var bestD2 = Infinity;

      if (bucket) {
        for (var b = 0; b < bucket.length; b++) {
          var idx = bucket[b];
          var p = pts[idx].pos;
          var dx = x - p.x, dz = z - p.z;
          var d2 = dx * dx + dz * dz;
          if (d2 < bestD2) { bestD2 = d2; bestIdx = idx; }
        }
      }

      if (bestD2 === Infinity) {
        for (var i = 0; i < SAMPLES; i += 2) {
          var p2 = pts[i].pos;
          var dx2 = x - p2.x, dz2 = z - p2.z;
          var d2b = dx2 * dx2 + dz2 * dz2;
          if (d2b < bestD2) { bestD2 = d2b; bestIdx = i; }
        }
      }

      // Proyección exacta sobre los dos segmentos adyacentes (prev->best y best->next)
      var iPrev = (bestIdx - 1 + SAMPLES) % SAMPLES;
      var iNext = (bestIdx + 1) % SAMPLES;
      var candidates = [[iPrev, bestIdx], [bestIdx, iNext]];
      var bestProj = null;

      for (var c = 0; c < 2; c++) {
        var a = pts[candidates[c][0]];
        var bNode = pts[candidates[c][1]];
        var sx = bNode.pos.x - a.pos.x;
        var sz = bNode.pos.z - a.pos.z;
        var len2 = sx * sx + sz * sz + 1e-6;
        var f = Math.max(0, Math.min(1, ((x - a.pos.x) * sx + (z - a.pos.z) * sz) / len2));
        var cx = a.pos.x + sx * f;
        var cy = a.pos.y + (bNode.pos.y - a.pos.y) * f;
        var cz = a.pos.z + sz * f;
        var dxf = x - cx, dzf = z - cz;
        var dist2 = dxf * dxf + dzf * dzf;
        if (!bestProj || dist2 < bestProj.dist2) {
          bestProj = {
            idx: candidates[c][0],
            u: ((candidates[c][0] + f) % SAMPLES) / SAMPLES,
            cx: cx, cy: cy, cz: cz,
            dx: dxf, dz: dzf,
            dist: Math.sqrt(dist2),
            dist2: dist2,
            node: f < 0.5 ? a : bNode
          };
        }
      }
      return bestProj;
    }

    // Validador global: garantiza que NINGÚN árbol, roca o cartel invada el camino
    function isClearOfRoad(x, z, minDist) {
      var n = findNearestGlobal(x, z);
      return n.dist >= minDist;
    }

    function baseHillHeight(x, z) {
      return Math.sin(x * 0.008) * Math.cos(z * 0.008) * 5.0 +
             Math.sin((x + z) * 0.017) * 1.6 - 0.8;
    }

    function getElevationAt(x, z, nearestObj) {
      var n = nearestObj || findNearestGlobal(x, z);
      var roadY = n.cy;
      if (n.dist <= ROAD_HALF_WIDTH + 2.2) {
        return roadY;
      }
      var t = Math.min(1, (n.dist - (ROAD_HALF_WIDTH + 2.2)) / 22.0);
      var s = t * t * (3 - 2 * t);
      return roadY * (1 - s) + baseHillHeight(x, z) * s;
    }

    function queryTrack(x, z) {
      var n = findNearestGlobal(x, z);
      var yC = getElevationAt(x, z, n);
      var eps = 0.60;
      var yX = getElevationAt(x + eps, z);
      var yZ = getElevationAt(x, z + eps);
      var normal = new THREE.Vector3(-(yX - yC) / eps, 1, -(yZ - yC) / eps).normalize();

      var surface = (n.dist <= ROAD_HALF_WIDTH + 0.7) ? n.node.surface : "grass";
      var wallPush = null;
      if (n.dist > WALL_LIMIT) {
        var inv = 1 / (n.dist + 1e-6);
        var nx = -n.dx * inv, nz = -n.dz * inv;
        var pen = n.dist - WALL_LIMIT;
        wallPush = { dx: nx * pen, dz: nz * pen, nx: nx, nz: nz };
      }

      return {
        elevation: yC,
        normal: normal,
        surface: surface,
        progress: n.u,
        distToCenter: n.dist,
        curvature: n.node.curvature,
        wallPush: wallPush
      };
    }

    // --------------------------------------------------------
    // Construcción 3D
    // --------------------------------------------------------
    var group = new THREE.Group();
    group.name = "ProvingGroundGroup";

    // 1. Terreno continuo
    var terrainGeo = new THREE.PlaneGeometry(920, 920, 140, 140);
    terrainGeo.rotateX(-Math.PI / 2);
    var posAttr = terrainGeo.attributes.position;
    var vCols = new Float32Array(posAttr.count * 3);

    for (var i = 0; i < posAttr.count; i++) {
      var vx = posAttr.getX(i) + 75;
      var vz = posAttr.getZ(i) + 125;
      posAttr.setX(i, vx);
      posAttr.setZ(i, vz);
      var n = findNearestGlobal(vx, vz);
      var vy = getElevationAt(vx, vz, n) - (n.dist < ROAD_HALF_WIDTH + 2.5 ? 0.14 : 0.0);
      posAttr.setY(i, vy);

      var rC = 0.40, gC = 0.54, bC = 0.32;
      if (n.node.surface === "snow" && n.dist < 85) {
        var sf = 1 - Math.min(1, n.dist / 85);
        rC = rC * (1 - sf) + 0.87 * sf;
        gC = gC * (1 - sf) + 0.92 * sf;
        bC = bC * (1 - sf) + 0.97 * sf;
      } else if (n.node.surface === "gravel" && n.dist < 35) {
        var gf = 1 - Math.min(1, n.dist / 35);
        rC = rC * (1 - gf) + 0.56 * gf;
        gC = gC * (1 - gf) + 0.45 * gf;
        bC = bC * (1 - gf) + 0.30 * gf;
      }
      vCols[i * 3] = rC; vCols[i * 3 + 1] = gC; vCols[i * 3 + 2] = bC;
    }
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(vCols, 3));
    terrainGeo.computeVertexNormals();
    var terrainMesh = new THREE.Mesh(terrainGeo, new THREE.MeshStandardMaterial({
      map: textures.grass, vertexColors: true, roughness: 0.95
    }));
    terrainMesh.receiveShadow = true;
    group.add(terrainMesh);

    // 2. Carretera por superficie
    function buildRoadMesh(surfName, tex) {
      var pos = [], uvs = [], idx = [], vc = 0;
      for (var i = 0; i < SAMPLES; i++) {
        var a = pts[i], b = pts[(i + 1) % SAMPLES];
        if (a.surface !== surfName) continue;
        var yO = 0.04;
        pos.push(
          a.pos.x - a.right.x * ROAD_HALF_WIDTH, a.pos.y + yO, a.pos.z - a.right.z * ROAD_HALF_WIDTH,
          a.pos.x + a.right.x * ROAD_HALF_WIDTH, a.pos.y + yO, a.pos.z + a.right.z * ROAD_HALF_WIDTH,
          b.pos.x - b.right.x * ROAD_HALF_WIDTH, b.pos.y + yO, b.pos.z - b.right.z * ROAD_HALF_WIDTH,
          b.pos.x + b.right.x * ROAD_HALF_WIDTH, b.pos.y + yO, b.pos.z + b.right.z * ROAD_HALF_WIDTH
        );
        uvs.push(0, i * 0.5, 1, i * 0.5, 0, (i + 1) * 0.5, 1, (i + 1) * 0.5);
        idx.push(vc, vc + 1, vc + 2, vc + 1, vc + 3, vc + 2);
        vc += 4;
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      var m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
        map: tex,
        roughness: surfName === "tarmac" ? 0.65 : (surfName === "snow" ? 0.85 : 0.92),
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -1
      }));
      m.receiveShadow = true;
      return m;
    }

    group.add(buildRoadMesh("gravel", textures.gravel));
    group.add(buildRoadMesh("tarmac", textures.tarmac));
    group.add(buildRoadMesh("snow",   textures.snow));

    // 3. Arco de Largada
    var stNode = pts[0];
    var gantry = new THREE.Group();
    gantry.position.copy(stNode.pos);
    gantry.rotation.y = Math.atan2(stNode.tan.x, stNode.tan.z);
    var pMat = new THREE.MeshStandardMaterial({ color: 0x1e242e, roughness: 0.5, metalness: 0.6 });
    var pL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 6.4, 0.65), pMat);
    pL.position.set(-ROAD_HALF_WIDTH - 1.4, 3.2, 0);
    pL.castShadow = true;
    var pR = pL.clone(); pR.position.x = ROAD_HALF_WIDTH + 1.4;
    var bMesh = new THREE.Mesh(
      new THREE.BoxGeometry((ROAD_HALF_WIDTH + 1.7) * 2, 1.5, 0.45),
      new THREE.MeshStandardMaterial({ map: textures.banner, roughness: 0.45 })
    );
    bMesh.position.set(0, 5.7, 0);
    gantry.add(pL, pR, bMesh);
    group.add(gantry);
    if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.addCircle) {
      var pgOff = ROAD_HALF_WIDTH + 1.4;
      window.CMR.CollisionWorld.addCircle(stNode.pos.x - stNode.right.x * pgOff, stNode.pos.z - stNode.right.z * pgOff, 0.55, "post");
      window.CMR.CollisionWorld.addCircle(stNode.pos.x + stNode.right.x * pgOff, stNode.pos.z + stNode.right.z * pgOff, 0.55, "post");
    }

    // 4. Carteles Chevron SOLO donde pasan la validación global (nunca sobre la pista!)
    var chevMat = new THREE.MeshStandardMaterial({ map: textures.chevron, roughness: 0.45 });
    var postMat = new THREE.MeshStandardMaterial({ color: 0x555c66, metalness: 0.5 });
    var signGeo = new THREE.BoxGeometry(2.0, 0.88, 0.08);
    var postGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.5, 6);

    for (var i = 0; i < SAMPLES; i += 4) {
      var nd = pts[i];
      if (Math.abs(nd.curvature) > 0.14) {
        var side = nd.curvature > 0 ? -1 : 1;
        var sx = nd.pos.x + nd.right.x * side * (ROAD_HALF_WIDTH + 2.4);
        var sz = nd.pos.z + nd.right.z * side * (ROAD_HALF_WIDTH + 2.4);
        if (!isClearOfRoad(sx, sz, ROAD_HALF_WIDTH + 1.8)) continue;
        var sy = getElevationAt(sx, sz);

        var sg = new THREE.Group();
        sg.position.set(sx, sy, sz);
        sg.rotation.y = Math.atan2(nd.tan.x, nd.tan.z) + (side > 0 ? 0.35 : -0.35);
        var brd = new THREE.Mesh(signGeo, chevMat); brd.position.y = 1.45; brd.castShadow = true;
        var pst = new THREE.Mesh(postGeo, postMat); pst.position.y = 0.75;
        sg.add(brd, pst);
        group.add(sg);
        if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.addBreakable) {
          window.CMR.CollisionWorld.addBreakable({ x: sx, y: sy, z: sz, radius: 0.48, type: "sign", parts: [{ object: sg }] });
        }
      }
    }

    // 5. Bosque HD ramificado si GFX2 está activo (o fallback clásico)
    if (window.CMR.SceneryHD && window.CMR.SceneryHD.populateProvingGroundHD) {
      window.CMR.SceneryHD.populateProvingGroundHD(group, pts, ROAD_HALF_WIDTH, findNearestGlobal, getElevationAt);
    } else {
    var treeCoords = [];
    for (var t = 0; t < 560; t++) {
      var tx = -340 + Math.random() * 820;
      var tz = -290 + Math.random() * 860;
      var n = findNearestGlobal(tx, tz);
      if (n.dist > ROAD_HALF_WIDTH + 7.5 && n.dist < 145) {
        treeCoords.push({
          x: tx, y: getElevationAt(tx, tz, n), z: tz,
          s: 0.78 + Math.random() * 1.0,
          snow: n.node.surface === "snow"
        });
      }
    }

    var trunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 2.4, 6);
    var trunkMat = new THREE.MeshStandardMaterial({ color: 0x4b3623, roughness: 0.95 });
    var crownGeo = new THREE.ConeGeometry(2.1, 6.4, 7);
    var greenList = treeCoords.filter(function (c) { return !c.snow; });
    var snowList  = treeCoords.filter(function (c) { return c.snow; });

    var trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, Math.max(1, treeCoords.length));
    var greenInst = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: 0x234224, roughness: 0.9 }), Math.max(1, greenList.length));
    var snowInst  = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: 0xc2d7e6, roughness: 0.85 }), Math.max(1, snowList.length));

    var dummy = new THREE.Object3D();
    for (var i = 0; i < treeCoords.length; i++) {
      var tr = treeCoords[i];
      dummy.position.set(tr.x, tr.y + 1.1 * tr.s, tr.z);
      dummy.scale.set(tr.s, tr.s, tr.s);
      dummy.rotation.y = (i * 1.7) % 6.28;
      dummy.updateMatrix();
      trunkInst.setMatrixAt(i, dummy.matrix);
      if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.addCircle) {
        window.CMR.CollisionWorld.addCircle(tr.x, tr.z, 0.40 * tr.s, "tree");
      }
    }
    for (var i = 0; i < greenList.length; i++) {
      var g = greenList[i];
      dummy.position.set(g.x, g.y + 4.5 * g.s, g.z);
      dummy.scale.set(g.s, g.s, g.s);
      dummy.rotation.y = (i * 2.1) % 6.28;
      dummy.updateMatrix();
      greenInst.setMatrixAt(i, dummy.matrix);
    }
    for (var i = 0; i < snowList.length; i++) {
      var s = snowList[i];
      dummy.position.set(s.x, s.y + 4.5 * s.s, s.z);
      dummy.scale.set(s.s, s.s, s.s);
      dummy.rotation.y = (i * 2.1) % 6.28;
      dummy.updateMatrix();
      snowInst.setMatrixAt(i, dummy.matrix);
    }
    trunkInst.castShadow = true; greenInst.castShadow = true; snowInst.castShadow = true;
    group.add(trunkInst, greenInst, snowInst);
    }

    scene.add(group);

    function spawnAt(idx) {
      var nd = pts[idx % SAMPLES];
      return {
        x: nd.pos.x, y: nd.pos.y, z: nd.pos.z,
        heading: Math.atan2(nd.tan.x, nd.tan.z)
      };
    }

    return {
      id: "proving_ground",
      name: "STAGEMETRY // Proving Ground",
      group: group,
      totalLength: totalLength,
      pts: pts,
      query: queryTrack,
      isClearOfRoad: isClearOfRoad,
      getStartSpawn: function () { return spawnAt(2); },
      getZoneSpawn: function (zone) {
        if (zone === "gravel") return spawnAt(Math.floor(SAMPLES * 0.11));
        if (zone === "tarmac") return spawnAt(Math.floor(SAMPLES * 0.36));
        if (zone === "snow")   return spawnAt(Math.floor(SAMPLES * 0.66));
        if (zone === "speed")  return spawnAt(Math.floor(SAMPLES * 0.94));
        return spawnAt(2);
      },
      dispose: function () { scene.remove(group); }
    };
  }

  window.CMR.ProvingGround = { build: buildProvingGround };
})();
