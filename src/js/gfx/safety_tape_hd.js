/* ==========================================================
   CMR 04 PRO v2 — Cintas de Seguridad Destructibles (Estilo CMR 2005)
   - Sistema modular centralizado para todas las cintas rojas/blancas
     y sus estacas (bordes exteriores de curvas + desvíos cerrados).
   - 0 colisión sólida: nunca frena ni daña el auto (solo emite un
     sonido ligero de roce plástico `fx:tapeSnap`).
   - Intersección precisa del Bounding Box orientado del auto contra
     el segmento entre dos estacas:
       * La cinta se rompe exactamente en el punto de impacto en DOS
         mitades flexibles (6 nodos c/u) que salen impulsadas, caen
         por gravedad hasta el suelo real y ondean suavemente en el piso.
       * Si el auto golpea una estaca, la estaca sale volando/tumbada
         hacia adelante con rotación física y suelta las cintas unidas.
   - `resetAll()` restaura todas las cintas y estacas al reiniciar tramo.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var tapeTexCache = null;
  function getTapeTexture() {
    if (tapeTexCache) return tapeTexCache;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 32;
    var ctx = c.getContext("2d");
    for (var x = 0; x < 128; x += 32) {
      ctx.fillStyle = ((x / 32) % 2 === 0) ? "#e62424" : "#f5f7fa";
      ctx.fillRect(x, 0, 32, 32);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    tapeTexCache = tex;
    return tex;
  }

  // Intersección 2D de segmentos P1-P2 y P3-P4; retorna parámetro `t` sobre P1-P2 (0..1) o -1 si no cruzan
  function segIntersect2D(x1, z1, x2, z2, x3, z3, x4, z4) {
    var dx1 = x2 - x1, dz1 = z2 - z1;
    var dx2 = x4 - x3, dz2 = z4 - z3;
    var denom = dx1 * dz2 - dz1 * dx2;
    if (Math.abs(denom) < 1e-6) return -1;
    var ox = x3 - x1, oz = z3 - z1;
    var t = (ox * dz2 - oz * dx2) / denom;
    var u = (ox * dz1 - oz * dx1) / denom;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return t;
    return -1;
  }

  // Distancia 2D más cercana de un punto (px, pz) al segmento (ax, az)-(bx, bz); devuelve { dist2, t }
  function pointToSeg2D(px, pz, ax, az, bx, bz) {
    var dx = bx - ax, dz = bz - az;
    var len2 = dx * dx + dz * dz + 1e-6;
    var t = ((px - ax) * dx + (pz - az) * dz) / len2;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    var cx = ax + dx * t, cz = az + dz * t;
    var ddx = px - cx, ddz = pz - cz;
    return { dist2: ddx * ddx + ddz * ddz, t: t };
  }

  function createTapeManager(group, getElevationAt, opts) {
    opts = opts || {};
    var cfgTex        = opts.texture || null;
    var cfgYBot       = (opts.yBottom !== undefined) ? opts.yBottom : 0.84;
    var cfgYTop       = (opts.yTop !== undefined) ? opts.yTop : 1.00;
    var cfgRibbonW    = Math.max(0.08, cfgYTop - cfgYBot);
    var cfgURepeat    = (opts.uRepeatPerM !== undefined) ? opts.uRepeatPerM : 0.60;
    var cfgStakeCol   = (opts.stakeColor !== undefined) ? opts.stakeColor : 0xe62e2d;
    var cfgStakeH     = (opts.stakeHeight !== undefined) ? opts.stakeHeight : 1.15;
    var cfgTransp     = !!opts.transparent;
    var cfgAlphaTest  = (opts.alphaTest !== undefined) ? opts.alphaTest : 0.0;
    var cfgGrav       = (opts.gravity !== undefined) ? opts.gravity : 9.8;
    var cfgDrag       = (opts.drag !== undefined) ? opts.drag : 3.4;
    var cfgFlutter    = (opts.flutterAmp !== undefined) ? opts.flutterAmp : 0.045;
    function resolveTex() { return cfgTex || getTapeTexture(); }

    var stakes = [];     // { id, x, y, z, origX, origY, origZ, hit, vx, vy, vz, rx, rz, vrx, vrz, settled, segIds: [] }
    var segments = [];   // { id, sA, sB, ax, ay, az, bx, by, bz, mx, mz, len, broken, quadOffset, origPos: Float32Array(12) }
    var brokenHalves = []; // Mitades de cinta cayendo / ondeando en el suelo!

    var tapeChunks = [];
    var stakeChunks = [];
    var tapeCullList = [];
    var tapeCullTick = 0;
    var dummy = new THREE.Object3D();
    var animTime = 0;
    var finalized = false;

    // Reutilizar estaca cercana (< 0.45m) para no duplicar postes entre segmentos consecutivos
    function getOrAddStake(x, y, z) {
      for (var i = Math.max(0, stakes.length - 12); i < stakes.length; i++) {
        var s = stakes[i];
        var d2 = (s.origX - x) * (s.origX - x) + (s.origZ - z) * (s.origZ - z);
        if (d2 < 0.20) return s.id;
      }
      var id = stakes.length;
      stakes.push({
        id: id,
        x: x, y: y, z: z,
        origX: x, origY: y, origZ: z,
        hit: false,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vrz: 0,
        settled: false,
        segIds: []
      });
      return id;
    }

    function addTapeSegment(ax, ay, az, bx, by, bz) {
      if (finalized) return;
      var len = Math.hypot(bx - ax, bz - az);
      if (len < 0.4 || len > 18.0) return;

      var sA = getOrAddStake(ax, ay, az);
      var sB = getOrAddStake(bx, by, bz);
      var segId = segments.length;

      var orig = new Float32Array([
        ax, ay + cfgYBot, az,
        ax, ay + cfgYTop, az,
        bx, by + cfgYBot, bz,
        bx, by + cfgYTop, bz
      ]);

      segments.push({
        id: segId,
        sA: sA, sB: sB,
        ax: ax, ay: ay, az: az,
        bx: bx, by: by, bz: bz,
        mx: (ax + bx) * 0.5,
        mz: (az + bz) * 0.5,
        len: len,
        broken: false,
        chunkIdx: 0,
        localQuadOffset: 0,
        origPos: orig
      });
      stakes[sA].segIds.push(segId);
      stakes[sB].segIds.push(segId);
    }

    function finalize() {
      if (finalized) return;
      finalized = true;
      var CHUNK = 340;

      if (segments.length > 0) {
        var matCfgI = {
          map: resolveTex(),
          roughness: 0.60,
          side: THREE.DoubleSide
        };
        if (cfgTransp) { matCfgI.transparent = true; matCfgI.alphaTest = cfgAlphaTest; }
        var intactMat = new THREE.MeshStandardMaterial(matCfgI);

        var tBuckets = {}, tKeys = [];
        for (var i = 0; i < segments.length; i++) {
          var sg = segments[i];
          var tk = Math.floor(sg.mx / CHUNK) + "," + Math.floor(sg.mz / CHUNK);
          if (!tBuckets[tk]) { tBuckets[tk] = []; tKeys.push(tk); }
          tBuckets[tk].push(sg);
        }
        for (var ki = 0; ki < tKeys.length; ki++) {
          var list = tBuckets[tKeys[ki]];
          var cnt = list.length;
          var pos = new Float32Array(cnt * 12);
          var uvs = new Float32Array(cnt * 8);
          var idx = [];
          var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
          for (var j = 0; j < cnt; j++) {
            var s = list[j];
            s.chunkIdx = tapeChunks.length;
            s.localQuadOffset = j * 12;
            pos.set(s.origPos, j * 12);
            var uEnd = s.len * cfgURepeat;
            var uOff = j * 8;
            uvs[uOff] = 0; uvs[uOff + 1] = 0;
            uvs[uOff + 2] = 0; uvs[uOff + 3] = 1;
            uvs[uOff + 4] = uEnd; uvs[uOff + 5] = 0;
            uvs[uOff + 6] = uEnd; uvs[uOff + 7] = 1;
            var v0 = j * 4;
            idx.push(v0, v0 + 1, v0 + 2, v0 + 1, v0 + 3, v0 + 2);
            if (s.mx < minX) minX = s.mx; if (s.mx > maxX) maxX = s.mx;
            if (s.ay < minY) minY = s.ay; if (s.ay > maxY) maxY = s.ay;
            if (s.mz < minZ) minZ = s.mz; if (s.mz > maxZ) maxZ = s.mz;
          }
          var tGeo = new THREE.BufferGeometry();
          var pAttr = new THREE.BufferAttribute(pos, 3);
          pAttr.setUsage(THREE.DynamicDrawUsage);
          tGeo.setAttribute("position", pAttr);
          tGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
          tGeo.setIndex(idx);
          tGeo.computeVertexNormals();
          var mesh = new THREE.Mesh(tGeo, intactMat);
          mesh.frustumCulled = false;
          group.add(mesh);
          var cx = (minX + maxX) * 0.5, cy = (minY + maxY) * 0.5, cz = (minZ + maxZ) * 0.5;
          var rad = Math.hypot((maxX - minX) * 0.5, (maxY - minY) * 0.5, (maxZ - minZ) * 0.5) + 12.0;
          tapeChunks.push({ mesh: mesh, posAttr: pAttr });
          tapeCullList.push({
            mesh: mesh, cx: cx, cz: cz, rad: rad,
            sphere: new THREE.Sphere(new THREE.Vector3(cx, cy, cz), rad),
            baseCast: false, category: "propSmall"
          });
        }
      }

      if (stakes.length > 0) {
        var stakeGeo = new THREE.CylinderGeometry(0.036, 0.044, cfgStakeH, 5);
        var stakeMat = new THREE.MeshStandardMaterial({ color: cfgStakeCol, roughness: 0.62 });
        var sBuckets = {}, sKeys = [];
        for (var k = 0; k < stakes.length; k++) {
          var st = stakes[k];
          var sk = Math.floor(st.origX / CHUNK) + "," + Math.floor(st.origZ / CHUNK);
          if (!sBuckets[sk]) { sBuckets[sk] = []; sKeys.push(sk); }
          sBuckets[sk].push(st);
        }
        for (var ski = 0; ski < sKeys.length; ski++) {
          var slist = sBuckets[sKeys[ski]];
          var scnt = slist.length;
          var inst = new THREE.InstancedMesh(stakeGeo, stakeMat, scnt);
          var cIdx = stakeChunks.length;
          var sminX = 1e9, smaxX = -1e9, sminY = 1e9, smaxY = -1e9, sminZ = 1e9, smaxZ = -1e9;
          for (var sj = 0; sj < scnt; sj++) {
            var stRec = slist[sj];
            stRec.chunkIdx = cIdx;
            stRec.localIdx = sj;
            dummy.position.set(stRec.origX, stRec.origY + cfgStakeH * 0.48, stRec.origZ);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            inst.setMatrixAt(sj, dummy.matrix);
            if (stRec.origX < sminX) sminX = stRec.origX; if (stRec.origX > smaxX) smaxX = stRec.origX;
            if (stRec.origY < sminY) sminY = stRec.origY; if (stRec.origY > smaxY) smaxY = stRec.origY;
            if (stRec.origZ < sminZ) sminZ = stRec.origZ; if (stRec.origZ > smaxZ) smaxZ = stRec.origZ;
          }
          inst.instanceMatrix.needsUpdate = true;
          inst.frustumCulled = false;
          group.add(inst);
          var scx = (sminX + smaxX) * 0.5, scy = (sminY + smaxY) * 0.5, scz = (sminZ + smaxZ) * 0.5;
          var srad = Math.hypot((smaxX - sminX) * 0.5, (smaxY - sminY) * 0.5, (smaxZ - sminZ) * 0.5) + 6.0;
          stakeChunks.push({ mesh: inst, dirty: false });
          tapeCullList.push({
            mesh: inst, cx: scx, cz: scz, rad: srad,
            sphere: new THREE.Sphere(new THREE.Vector3(scx, scy, scz), srad),
            baseCast: false, category: "propSmall"
          });
        }
      }
    }

    // Crea 1 mitad flexible de cinta rota (6 nodos) que cae por gravedad y ondea en el suelo!
    function spawnBrokenHalf(stakeId, x0, y0, z0, x1, y1, z1, carVx, carVz, sideKickX, sideKickZ) {
      var NODES = 6;
      var nodes = [];
      var len = Math.max(0.35, Math.hypot(x1 - x0, z1 - z0));
      var segRest = len / (NODES - 1);

      for (var i = 0; i < NODES; i++) {
        var f = i / (NODES - 1);
        var nx = x0 + (x1 - x0) * f;
        var ny = y0 + (y1 - y0) * f;
        var nz = z0 + (z1 - z0) * f;
        // La punta cortada (f=1) sale disparada hacia adelante con la velocidad del auto!
        var kick = f * f;
        nodes.push({
          x: nx, y: ny, z: nz,
          vx: carVx * 0.42 * kick + sideKickX * (1.4 + f * 2.2),
          vy: (0.8 + Math.random() * 1.1) * kick,
          vz: carVz * 0.42 * kick + sideKickZ * (1.4 + f * 2.2),
          grounded: false
        });
      }

      var posArr = new Float32Array(NODES * 2 * 3);
      var uvArr  = new Float32Array(NODES * 2 * 2);
      var idx = [];
      for (var j = 0; j < NODES; j++) {
        var fj = j / (NODES - 1);
        uvArr[j * 4]     = fj * len * cfgURepeat; uvArr[j * 4 + 1] = 0;
        uvArr[j * 4 + 2] = fj * len * cfgURepeat; uvArr[j * 4 + 3] = 1;
        if (j < NODES - 1) {
          var v = j * 2;
          idx.push(v, v + 1, v + 2, v + 1, v + 3, v + 2);
        }
      }

      var geo = new THREE.BufferGeometry();
      var pAttr = new THREE.BufferAttribute(posArr, 3);
      pAttr.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute("position", pAttr);
      geo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
      geo.setIndex(idx);

      var matCfgB = {
        map: resolveTex(),
        roughness: 0.62,
        side: THREE.DoubleSide
      };
      if (cfgTransp) { matCfgB.transparent = true; matCfgB.alphaTest = cfgAlphaTest; }
      var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial(matCfgB));
      mesh.frustumCulled = false;
      group.add(mesh);

      var half = {
        stakeId: stakeId,
        nodes: nodes,
        segRest: segRest,
        mesh: mesh,
        posAttr: pAttr,
        age: 0,
        phase: Math.random() * 6.283
      };
      syncBrokenHalfGeometry(half);
      brokenHalves.push(half);
    }

    function syncBrokenHalfGeometry(half) {
      var nodes = half.nodes;
      var arr = half.posAttr.array;
      var ribbonW = cfgRibbonW;

      for (var i = 0; i < nodes.length; i++) {
        var nd = nodes[i];
        var next = nodes[Math.min(nodes.length - 1, i + 1)];
        var prev = nodes[Math.max(0, i - 1)];
        var tx = next.x - prev.x, tz = next.z - prev.z;
        var tLen = Math.hypot(tx, tz) + 1e-5;
        // Cuando cae al suelo, la cinta/malla se acuesta horizontalmente (plano XZ)!
        var isTall = (ribbonW > 0.40);
        var flatMix = nd.grounded ? (isTall ? 0.96 : 0.92) : (isTall ? 0.35 : 0.18);
        var px = (-tz / tLen) * ribbonW * flatMix;
        var pz = ( tx / tLen) * ribbonW * flatMix;
        var py = ribbonW * (1.0 - flatMix * (isTall ? 0.94 : 0.85));

        var flutter = (i > 0)
          ? Math.sin(animTime * 5.2 + half.phase + i * 0.95) * (nd.grounded ? cfgFlutter : cfgFlutter * 0.45) * (i / (nodes.length - 1))
          : 0;

        var base = i * 6;
        arr[base]     = nd.x;
        arr[base + 1] = nd.y + Math.abs(flutter) * 0.45;
        arr[base + 2] = nd.z;

        arr[base + 3] = nd.x + px + flutter;
        arr[base + 4] = nd.y + py + Math.abs(flutter) * 0.6;
        arr[base + 5] = nd.z + pz + flutter;
      }
      half.posAttr.needsUpdate = true;
    }

    function breakSegment(sg, tHit, phys) {
      if (sg.broken) return;
      sg.broken = true;

      // 1. Ocultar el tramo intacto colapsando su quad en el chunk BufferGeometry compartido
      var chT = tapeChunks[sg.chunkIdx];
      if (chT && chT.posAttr) {
        var arr = chT.posAttr.array;
        for (var k = 0; k < 12; k++) arr[sg.localQuadOffset + k] = 0;
        chT.posAttr.needsUpdate = true;
      }

      // 2. Calcular punto exacto de corte entre las dos estacas
      var t = Math.max(0.15, Math.min(0.85, tHit));
      var hx = sg.ax + (sg.bx - sg.ax) * t;
      var hy = (sg.ay + (sg.by - sg.ay) * t) + cfgYBot + (cfgRibbonW > 0.40 ? 0.22 : 0.08);
      var hz = sg.az + (sg.bz - sg.az) * t;

      var dirX = (sg.bx - sg.ax) / (sg.len + 1e-5);
      var dirZ = (sg.bz - sg.az) / (sg.len + 1e-5);
      var cvx = phys ? phys.vel.x : 0;
      var cvz = phys ? phys.vel.z : 0;

      spawnBrokenHalf(sg.sA, sg.ax, sg.ay + cfgYBot, sg.az, hx, hy, hz, cvx, cvz, -dirX, -dirZ);
      spawnBrokenHalf(sg.sB, sg.bx, sg.by + cfgYBot, sg.bz, hx, hy, hz, cvx, cvz,  dirX,  dirZ);

      window.CMR.Events.emit("fx:tapeSnap", { speedKmh: phys ? phys.speedKmh : 45, isStake: false });
    }

    function knockDownStake(st, phys) {
      if (st.hit) return;
      st.hit = true;
      var cvx = phys ? phys.vel.x : 0;
      var cvz = phys ? phys.vel.z : 0;
      var spd = Math.hypot(cvx, cvz);
      var dirX = spd > 1.0 ? (cvx / spd) : Math.sin(phys ? phys.heading : 0);
      var dirZ = spd > 1.0 ? (cvz / spd) : Math.cos(phys ? phys.heading : 0);

      // Impulso liviano hacia adelante + pequeño salto y giro (sin frenar ni dañar el auto!)
      var launchSpd = Math.max(4.5, Math.min(22.0, spd * 0.85 + 3.0));
      st.vx = dirX * launchSpd + (Math.random() - 0.5) * 2.2;
      st.vy = 2.6 + Math.min(3.5, spd * 0.14);
      st.vz = dirZ * launchSpd + (Math.random() - 0.5) * 2.2;
      st.vrx = (Math.random() > 0.5 ? 1 : -1) * (5.5 + Math.random() * 4.5);
      st.vrz = (Math.random() > 0.5 ? 1 : -1) * (5.5 + Math.random() * 4.5);
      st.settled = false;

      // Romper cualquier cinta intacta conectada a esta estaca para que caiga al piso!
      for (var i = 0; i < st.segIds.length; i++) {
        var sg = segments[st.segIds[i]];
        if (sg && !sg.broken) {
          breakSegment(sg, (sg.sA === st.id) ? 0.20 : 0.80, phys);
        }
      }

      window.CMR.Events.emit("fx:tapeSnap", { speedKmh: phys ? phys.speedKmh : 45, isStake: true });
    }

    // Restaura TODAS las cintas rotas y estacas tumbadas al reiniciar el tramo
    function resetAll() {
      // Eliminar mitades rotas dinámicas
      for (var i = 0; i < brokenHalves.length; i++) {
        var bh = brokenHalves[i];
        group.remove(bh.mesh);
        if (bh.mesh.geometry) bh.mesh.geometry.dispose();
        if (bh.mesh.material) bh.mesh.material.dispose();
      }
      brokenHalves.length = 0;

      // Restaurar cintas intactas por chunk
      for (var tc = 0; tc < tapeChunks.length; tc++) {
        tapeChunks[tc].dirty = false;
      }
      for (var s = 0; s < segments.length; s++) {
        var sgR = segments[s];
        sgR.broken = false;
        var chR = tapeChunks[sgR.chunkIdx];
        if (chR && chR.posAttr) {
          chR.posAttr.array.set(sgR.origPos, sgR.localQuadOffset);
          chR.dirty = true;
        }
      }
      for (var tc2 = 0; tc2 < tapeChunks.length; tc2++) {
        if (tapeChunks[tc2].dirty && tapeChunks[tc2].posAttr) {
          tapeChunks[tc2].posAttr.needsUpdate = true;
          tapeChunks[tc2].dirty = false;
        }
      }

      // Restaurar estacas derechas en su posición original por chunk
      if (stakeChunks.length > 0) {
        for (var sc = 0; sc < stakeChunks.length; sc++) stakeChunks[sc].dirty = false;
        for (var k = 0; k < stakes.length; k++) {
          var st = stakes[k];
          st.hit = false; st.settled = false;
          st.x = st.origX; st.y = st.origY; st.z = st.origZ;
          st.vx = 0; st.vy = 0; st.vz = 0;
          st.rx = 0; st.ry = 0; st.rz = 0;
          var chS = stakeChunks[st.chunkIdx];
          if (chS && chS.mesh) {
            dummy.position.set(st.origX, st.origY + cfgStakeH * 0.48, st.origZ);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            chS.mesh.setMatrixAt(st.localIdx, dummy.matrix);
            chS.dirty = true;
          }
        }
        for (var sc2 = 0; sc2 < stakeChunks.length; sc2++) {
          if (stakeChunks[sc2].dirty && stakeChunks[sc2].mesh) {
            stakeChunks[sc2].mesh.instanceMatrix.needsUpdate = true;
            stakeChunks[sc2].dirty = false;
          }
        }
      }
    }

    function checkCarCollisions(carPhys) {
      var px = carPhys.pos.x, pz = carPhys.pos.z;
      var sinH = Math.sin(carPhys.heading || 0), cosH = Math.cos(carPhys.heading || 0);
      var hw = 1.02, hl = 2.25;
      var fx = sinH * hl, fz = cosH * hl;
      var rx = cosH * hw, rz = -sinH * hw;

      var c0x = px + fx + rx, c0z = pz + fz + rz; // Front-Left
      var c1x = px + fx - rx, c1z = pz + fz - rz; // Front-Right
      var c2x = px - fx - rx, c2z = pz - fz - rz; // Rear-Right
      var c3x = px - fx + rx, c3z = pz - fz + rz; // Rear-Left
      var boxEdges = [
        [c0x, c0z, c1x, c1z],
        [c1x, c1z, c2x, c2z],
        [c2x, c2z, c3x, c3z],
        [c3x, c3z, c0x, c0z]
      ];

      for (var i = 0; i < segments.length; i++) {
        var sg = segments[i];
        if (sg.broken) continue;
        var ddx = sg.mx - px, ddz = sg.mz - pz;
        if (ddx * ddx + ddz * ddz > 324) continue;
        var hitT = -1;
        for (var e = 0; e < 4; e++) {
          var ed = boxEdges[e];
          var t = segIntersect2D(sg.ax, sg.az, sg.bx, sg.bz, ed[0], ed[1], ed[2], ed[3]);
          if (t >= 0) { hitT = t; break; }
        }
        if (hitT < 0) {
          var p2s = pointToSeg2D(px, pz, sg.ax, sg.az, sg.bx, sg.bz);
          if (p2s.dist2 < 1.85) hitT = p2s.t;
        }
        if (hitT >= 0) breakSegment(sg, hitT, carPhys);
      }

      var hitAnyStake = false;
      for (var k = 0; k < stakes.length; k++) {
        var st = stakes[k];
        if (st.hit) continue;
        var sdx = st.origX - px, sdz = st.origZ - pz;
        if (sdx * sdx + sdz * sdz < 2.25) {
          knockDownStake(st, carPhys);
          hitAnyStake = true;
        }
      }
      return hitAnyStake;
    }

    function update(dt, phys) {
      if (!finalized || !phys) return;
      var stepDt = Math.min(0.05, dt || 0.016);
      animTime += stepDt;

      // 1-2. Comprobar colisión de P1 y (en pantalla dividida) P2 contra cintas y estacas
      var stakesDirty = checkCarCollisions(phys);
      var engT = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      if (engT && engT.isSplitScreen && engT.isSplitScreen() && engT.physics2) {
        if (checkCarCollisions(engT.physics2)) stakesDirty = true;
      }

      // 3. Animar estacas volando/tumbándose
      for (var scR = 0; scR < stakeChunks.length; scR++) stakeChunks[scR].dirty = false;
      for (var k = 0; k < stakes.length; k++) {
        var st = stakes[k];
        if (st.hit && !st.settled) {
          st.vy -= 14.5 * stepDt;
          st.x += st.vx * stepDt;
          st.y += st.vy * stepDt;
          st.z += st.vz * stepDt;
          st.rx += st.vrx * stepDt;
          st.rz += st.vrz * stepDt;

          var gY = getElevationAt(st.x, st.z);
          if (st.y <= gY + 0.06) {
            st.y = gY + 0.06;
            if (Math.abs(st.vy) > 1.4) {
              st.vy = -st.vy * 0.28;
              st.vx *= 0.55; st.vz *= 0.55;
              st.vrx *= 0.45; st.vrz *= 0.45;
            } else {
              // Queda tumbada plana en el terreno
              st.vy = 0; st.vx = 0; st.vz = 0;
              st.rx = Math.PI * 0.5;
              st.settled = true;
            }
          }
          var chSu = stakeChunks[st.chunkIdx];
          if (chSu && chSu.mesh) {
            dummy.position.set(st.x, st.y, st.z);
            dummy.rotation.set(st.rx, st.ry, st.rz);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            chSu.mesh.setMatrixAt(st.localIdx, dummy.matrix);
            chSu.dirty = true;
          }
        }
      }
      if (stakeChunks.length > 0) {
        for (var scU = 0; scU < stakeChunks.length; scU++) {
          if (stakeChunks[scU].dirty && stakeChunks[scU].mesh) {
            stakeChunks[scU].mesh.instanceMatrix.needsUpdate = true;
            stakeChunks[scU].dirty = false;
          }
        }
      }
      tapeCullTick++;
      if (tapeCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks && tapeCullTick % 3 === 0) {
        window.CMR.SpatialChunks.cullChunks(tapeCullList, phys);
      }

      // 4. Animar todas las mitades rotas de cintas (gravedad + restricción de longitud + ondeo en el suelo!)
      for (var b = 0; b < brokenHalves.length; b++) {
        var half = brokenHalves[b];
        half.age += stepDt;
        var nodes = half.nodes;
        var stAnchor = stakes[half.stakeId];
        var anchorFixed = stAnchor && !stAnchor.hit;

        for (var n = 0; n < nodes.length; n++) {
          var nd = nodes[n];
          if (n === 0 && anchorFixed) {
            // Anclado a la estaca que sigue de pie
            nd.x = stAnchor.origX;
            nd.y = stAnchor.origY + cfgYBot;
            nd.z = stAnchor.origZ;
            nd.grounded = false;
            continue;
          }
          // Gravedad suave + resistencia del aire (cinta plástica liviana!)
          nd.vy -= cfgGrav * stepDt;
          var airDamp = Math.max(0, 1.0 - stepDt * cfgDrag);
          nd.vx *= airDamp;
          nd.vz *= airDamp;
          nd.x += nd.vx * stepDt;
          nd.y += nd.vy * stepDt;
          nd.z += nd.vz * stepDt;

          var groundY = getElevationAt(nd.x, nd.z) + 0.045;
          if (nd.y <= groundY) {
            nd.y = groundY;
            nd.vy = 0;
            nd.vx *= 0.72;
            nd.vz *= 0.72;
            nd.grounded = true;
          } else {
            nd.grounded = false;
          }
        }

        // 2 iteraciones de restricción de distancia entre nodos (mantiene longitud realista de la cinta!)
        for (var iter = 0; iter < 2; iter++) {
          for (var m = 1; m < nodes.length; m++) {
            var a = nodes[m - 1], c = nodes[m];
            var dx = c.x - a.x, dy = c.y - a.y, dz = c.z - a.z;
            var dist = Math.hypot(dx, dy, dz) + 1e-5;
            var diff = (dist - half.segRest) / dist;
            if (m === 1 && anchorFixed) {
              c.x -= dx * diff; c.y -= dy * diff; c.z -= dz * diff;
            } else {
              a.x += dx * diff * 0.45; a.y += dy * diff * 0.45; a.z += dz * diff * 0.45;
              c.x -= dx * diff * 0.55; c.y -= dy * diff * 0.55; c.z -= dz * diff * 0.55;
            }
            // No dejar que ningún nodo atraviese debajo del suelo tras el constraint
            var gC = getElevationAt(c.x, c.z) + 0.04;
            if (c.y < gC) { c.y = gC; c.grounded = true; }
          }
        }

        syncBrokenHalfGeometry(half);
      }
    }

    function dispose() {
      for (var i = 0; i < brokenHalves.length; i++) {
        var bh = brokenHalves[i];
        group.remove(bh.mesh);
        if (bh.mesh.geometry) bh.mesh.geometry.dispose();
        if (bh.mesh.material) bh.mesh.material.dispose();
      }
      brokenHalves.length = 0;
    }

    return {
      addTapeSegment: addTapeSegment,
      finalize: finalize,
      update: update,
      resetAll: resetAll,
      dispose: dispose,
      cullForCamera: function (cam) {
        if (tapeCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
          window.CMR.SpatialChunks.cullChunks(tapeCullList, null, cam);
        }
      },
      getStats: function () { return { segments: segments.length, stakes: stakes.length, broken: brokenHalves.length }; }
    };
  }

  window.CMR.SafetyTapeHD = {
    create: createTapeManager
  };
})();
