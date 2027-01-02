/* ==========================================================
   CMR 04 PRO v2 — Motor Global de Poblamiento Masivo (4m–200m)
   + Referencias Continuas de Velocidad en Borde de Carretera
   - Distribuye uniformemente ~2.500–3.500 instancias compuestas
     de principio a fin del spline (u = 0.01..0.99) en 1 solo
     `THREE.InstancedMesh` por tipo de objeto -> 60+ FPS!
   - Cero laderas vacías: cada instancia de `grassPatch`, `pajonal`,
     `smallStones` y `rockOutcrop` agrupa múltiples elementos para
     multiplicar la riqueza visual con bajo costo de vértices.
   - Borde de carretera continuo: hitos kilométricos, postes de
     madera/luz paralelos y pircas/muros bajos discontinuos en curvas.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function mergeGeos(geoList) {
    var expanded = [];
    var totalVerts = 0;
    for (var i = 0; i < geoList.length; i++) {
      var g = geoList[i];
      var nonIdx = g.index ? g.toNonIndexed() : g.clone();
      if (!nonIdx.attributes.normal) nonIdx.computeVertexNormals();
      totalVerts += nonIdx.attributes.position.count;
      expanded.push(nonIdx);
    }
    var posArr = new Float32Array(totalVerts * 3);
    var normArr = new Float32Array(totalVerts * 3);
    var offset = 0;
    for (var j = 0; j < expanded.length; j++) {
      var p = expanded[j].attributes.position.array;
      var n = expanded[j].attributes.normal.array;
      posArr.set(p, offset);
      normArr.set(n, offset);
      offset += p.length;
      expanded[j].dispose();
    }
    var merged = new THREE.BufferGeometry();
    merged.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    merged.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
    return merged;
  }

  function makeBox(w, h, d, tx, ty, tz, rx, ry, rz) {
    var g = new THREE.BoxGeometry(w, h, d);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    g.translate(tx || 0, ty || 0, tz || 0);
    return g;
  }

  function makeCyl(rTop, rBot, h, segs, tx, ty, tz, rx, ry, rz) {
    var g = new THREE.CylinderGeometry(rTop, rBot, h, segs || 5, 1);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    g.translate(tx || 0, ty || 0, tz || 0);
    return g;
  }

  function makeCone(r, h, segs, tx, ty, tz, rx, ry, rz) {
    var g = new THREE.ConeGeometry(r, h, segs || 5, 1);
    if (rx) g.rotateX(rx);
    if (ry) g.rotateY(ry);
    if (rz) g.rotateZ(rz);
    g.translate(tx || 0, ty || 0, tz || 0);
    return g;
  }

  var archCache = null;
  var activeLampGlowMat = null;
  var activeLampSprites = [];
  function treeCellKey(gx, gz) {
    return (gx + 32768) * 65536 + (gz + 32768);
  }
  var activeTreeGrid = new Map();
  var TREE_GRID_CELL = 20.0;

  function registerTreeSpot(x, y, z, colHex, kind, sc) {
    var gx = Math.floor(x / TREE_GRID_CELL);
    var gz = Math.floor(z / TREE_GRID_CELL);
    var k = treeCellKey(gx, gz);
    var bk = activeTreeGrid.get(k);
    if (!bk) { bk = []; activeTreeGrid.set(k, bk); }
    if (bk.length < 18) {
      bk.push({ x: x, y: y, z: z, col: colHex, kind: kind, sc: sc || 1.0 });
    }
  }

  function findNearbyTrees(x, z, maxR, maxCount, outArr) {
    var r = maxR || 22.0;
    var lim = maxCount || 5;
    var r2 = r * r;
    var cx = Math.floor(x / TREE_GRID_CELL);
    var cz = Math.floor(z / TREE_GRID_CELL);
    var out = outArr || [];
    out.length = 0;
    for (var ox = -1; ox <= 1; ox++) {
      for (var oz = -1; oz <= 1; oz++) {
        var bucket = activeTreeGrid.get(treeCellKey(cx + ox, cz + oz));
        if (!bucket) continue;
        for (var i = 0; i < bucket.length; i++) {
          var t = bucket[i];
          var dx = t.x - x, dz = t.z - z;
          if (dx * dx + dz * dz <= r2) {
            out.push(t);
            if (out.length >= lim) return out;
          }
        }
      }
    }
    return out;
  }

  function isMobGpu() {
    return !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
  }

  function makeCanopyBlob(rad, sx, sy, sz, tx, ty, tz, detail, twistSeed) {
    // v5.22 — Esfera indexada con normales SUAVES (Gouraud): luce MÁS lisa y aerodinámica con 60% menos triángulos!
    var mob = isMobGpu();
    var wSeg = (detail === 0) ? 5 : (mob ? 6 : 7);
    var hSeg = (detail === 0) ? 4 : (mob ? 4 : 5);
    var g = new THREE.SphereGeometry(rad, wSeg, hSeg);
    var p = g.attributes.position;
    var sd = twistSeed || 0.7;
    for (var k = 0; k < p.count; k++) {
      var vx = p.getX(k), vy = p.getY(k), vz = p.getZ(k);
      var taper = 1.0 - Math.max(0, vy / (rad + 1e-4)) * 0.18;
      var org = 0.91 + 0.15 * Math.sin(vx * 2.1 + vz * 1.9 + sd) * Math.cos(vy * 1.7 - sd);
      p.setXYZ(k, vx * sx * taper * org, vy * sy * org, vz * sz * taper * org);
    }
    g.translate(tx || 0, ty || 0, tz || 0);
    g.computeVertexNormals();
    return g;
  }

  function makeSweptBoughTier(rBot, h, segs, ty, swayX, swayZ, yaw) {
    // Copa cónica curva acampanada optimizada: 5 anillos suaves (-45% vértices, idéntica silueta curva!)
    var mob = isMobGpu();
    var effSegs = mob ? Math.min(6, segs || 6) : Math.min(8, segs || 8);
    var pts = [
      new THREE.Vector2(0.00,        h * 0.56),
      new THREE.Vector2(rBot * 0.34, h * 0.22),
      new THREE.Vector2(rBot * 0.74, -h * 0.14),
      new THREE.Vector2(rBot * 1.00, -h * 0.44),
      new THREE.Vector2(0.00,        -h * 0.46)
    ];
    var g = new THREE.LatheGeometry(pts, effSegs);
    if (yaw) g.rotateY(yaw);
    g.translate(swayX || 0, ty || 0, swayZ || 0);
    g.computeVertexNormals();
    return g;
  }

  function buildArchetypes() {
    if (archCache) return archCache;

    // 1. Abeto Nórdico Boreal Aerodinámico (4 niveles acampanados curvos -> silueta orgánica real!)
    var spruceWood = mergeGeos([makeCyl(0.18, 0.42, 5.0, 7, 0, 1.50, 0)]);
    var spruceFoliage = mergeGeos([
      makeSweptBoughTier(2.95, 3.0, 9, 2.30,  0.00,  0.00, 0.0),
      makeSweptBoughTier(2.35, 2.8, 9, 3.95,  0.04, -0.04, 0.4),
      makeSweptBoughTier(1.72, 2.5, 8, 5.55, -0.04,  0.04, 0.9),
      makeSweptBoughTier(1.02, 2.2, 8, 7.05,  0.02, -0.02, 1.4)
    ]);

    // 2. Abedul Blanco Nórdico (tronco esbelto bifurcado + copas ovaladas suaves aerodinámicas!)
    var birchWood = mergeGeos([
      makeCyl(0.13, 0.28, 5.4, 7, 0, 1.70, 0, 0.03, 0, -0.02),
      makeCyl(0.06, 0.13, 2.6, 6, 0.44, 4.85, 0.12, 0.12, 0, -0.34),
      makeCyl(0.06, 0.12, 2.4, 6, -0.40, 4.65, -0.14, -0.14, 0, 0.36)
    ]);
    var birchFoliage = mergeGeos([
      makeCanopyBlob(1.62, 1.05, 1.18, 1.02,  0.70, 6.05,  0.22, 1, 0.5),
      makeCanopyBlob(1.48, 1.02, 1.15, 1.00, -0.58, 5.80, -0.22, 1, 1.4),
      makeCanopyBlob(1.44, 0.96, 1.24, 0.96,  0.08, 6.95, -0.05, 1, 2.3),
      makeCanopyBlob(1.22, 1.05, 1.05, 1.00,  0.00, 5.15,  0.42, 1, 3.1)
    ]);

    // 3. ÁRBOL CADUCIFOLIO DESNUDO (tronco robusto y copa ramificada natural, raíz -1.0m)
    var bareParts = [
      makeCyl(0.24, 0.42, 4.4, 5, 0.00, 1.20, 0.00, 0.03, 0, -0.02),
      makeCyl(0.08, 0.22, 3.4, 5, -0.06, 4.80, 0.05, -0.03, 0, 0.03)
    ];
    var bareBranches = [
      { y: 2.3, len: 2.5, r: 0.115, az: 0.3, tilt: 1.05 },
      { y: 2.9, len: 2.6, r: 0.105, az: 2.4, tilt: 1.08 },
      { y: 3.5, len: 2.3, r: 0.095, az: 4.5, tilt: 0.98 },
      { y: 4.1, len: 2.1, r: 0.088, az: 1.3, tilt: 0.92 },
      { y: 4.8, len: 1.8, r: 0.078, az: 3.6, tilt: 0.86 },
      { y: 5.4, len: 1.5, r: 0.066, az: 5.5, tilt: 0.78 },
      { y: 6.0, len: 1.1, r: 0.054, az: 0.8, tilt: 0.70 }
    ];
    for (var bi = 0; bi < bareBranches.length; bi++) {
      var br = bareBranches[bi];
      var bGeo = new THREE.CylinderGeometry(br.r * 0.32, br.r, br.len, 4, 1);
      bGeo.translate(0, br.len * 0.5, 0); bGeo.rotateZ(br.tilt); bGeo.rotateY(br.az); bGeo.translate(0, br.y, 0);
      bareParts.push(bGeo);
      if (bi < 5) {
        var twLen = br.len * 0.52;
        var tw = new THREE.CylinderGeometry(br.r * 0.22, br.r * 0.48, twLen, 3, 1);
        tw.translate(0, twLen * 0.5, 0); tw.rotateZ(br.tilt - 0.52); tw.rotateY(br.az + (bi % 2 === 0 ? 0.5 : -0.5));
        tw.translate(-Math.cos(br.az) * br.len * 0.54 * Math.sin(br.tilt), br.y + br.len * 0.54 * Math.cos(br.tilt), Math.sin(br.az) * br.len * 0.54 * Math.sin(br.tilt));
        bareParts.push(tw);
      }
    }
    var bareTree = mergeGeos(bareParts);

    // 4. Pino / Abeto Nevado Aerodinámico (copas acampanadas caídas por el peso de la nieve!)
    var snowPineWood = mergeGeos([makeCyl(0.20, 0.40, 4.4, 7, 0, 1.20, 0)]);
    var snowPineFoliage = mergeGeos([
      makeSweptBoughTier(2.58, 3.0, 9, 2.65, 0, 0, 0.0),
      makeSweptBoughTier(2.00, 2.7, 9, 4.35, 0, 0, 0.5),
      makeSweptBoughTier(1.28, 2.3, 8, 5.95, 0, 0, 1.1)
    ]);
    var snowPineCap = mergeGeos([
      makeSweptBoughTier(2.26, 1.15, 9, 3.60, 0, 0, 0.0),
      makeSweptBoughTier(1.72, 1.05, 9, 5.20, 0, 0, 0.5),
      makeSweptBoughTier(1.08, 0.95, 8, 6.72, 0, 0, 1.1)
    ]);

    // 5. Pino Mediterráneo (sombrilla aerodinámica suave con 4 nubes orgánicas!)
    var medPineWood = mergeGeos([
      makeCyl(0.22, 0.40, 4.8, 7, 0, 1.40, 0, 0.03, 0, 0.02),
      makeCyl(0.10, 0.18, 2.2, 6, 0.48, 4.05, 0.16, 0.12, 0, -0.46),
      makeCyl(0.10, 0.17, 2.1, 6, -0.44, 3.95, -0.18, -0.14, 0, 0.48)
    ]);
    var medPineFoliage = mergeGeos([
      makeCanopyBlob(1.88, 1.42, 0.56, 1.32,  0.94, 5.10,  0.28, 1, 0.4),
      makeCanopyBlob(1.76, 1.38, 0.54, 1.30, -0.86, 4.95, -0.30, 1, 1.5),
      makeCanopyBlob(1.86, 1.46, 0.58, 1.36,  0.04, 5.75,  0.04, 1, 2.6)
    ]);

    // 6. Ciprés / Cedro Estilizado en Llama Orgánica (`LatheGeometry` aerodinámica suave!)
    var cypressWood = mergeGeos([makeCyl(0.15, 0.28, 2.6, 7, 0, 0.30, 0)]);
    var cypPts = [
      new THREE.Vector2(0.00, 1.2), new THREE.Vector2(0.75, 1.6),
      new THREE.Vector2(1.16, 2.7), new THREE.Vector2(1.08, 4.1),
      new THREE.Vector2(0.84, 5.5), new THREE.Vector2(0.44, 6.7),
      new THREE.Vector2(0.00, 7.5)
    ];
    var cypressFoliage = new THREE.LatheGeometry(cypPts, 10);
    cypressFoliage.computeVertexNormals();

    // 7. Olivo Mediterráneo (tronco nudoso + copa redondeada sedosa)
    var oliveWood = mergeGeos([
      makeCyl(0.22, 0.40, 3.0, 7, 0, 0.50, 0, 0.05, 0, -0.04),
      makeCyl(0.10, 0.19, 1.6, 6, 0.46, 2.35, 0.12, 0.12, 0, -0.52),
      makeCyl(0.10, 0.18, 1.5, 6, -0.44, 2.30, -0.15, -0.14, 0, 0.54)
    ]);
    var oliveFoliage = mergeGeos([
      makeCanopyBlob(1.42, 1.24, 0.72, 1.18,  0.66, 3.60,  0.20, 1, 0.8),
      makeCanopyBlob(1.36, 1.22, 0.70, 1.16, -0.64, 3.50, -0.22, 1, 1.9),
      makeCanopyBlob(1.48, 1.26, 0.74, 1.20,  0.00, 4.15,  0.05, 1, 2.8)
    ]);

    // 7B. TABAQUILLO / ALGARROBO SERRANO (Sierras de Córdoba: copa aparasolada suave!)
    var tabaquilloWood = mergeGeos([
      makeCyl(0.17, 0.32, 2.4, 7,  0.00, 0.20,  0.00,  0.14, 0, -0.12),
      makeCyl(0.10, 0.20, 2.2, 6,  0.55, 1.55,  0.18,  0.16, 0, -0.58),
      makeCyl(0.09, 0.19, 2.1, 6, -0.52, 1.45, -0.22, -0.18, 0,  0.62),
      makeCyl(0.08, 0.15, 1.8, 5,  0.12, 1.65, -0.48, -0.52, 0, -0.10)
    ]);
    var tabaquilloFoliage = mergeGeos([
      makeCanopyBlob(1.38, 1.42, 0.54, 1.30,  0.90, 2.75,  0.28, 1, 0.3),
      makeCanopyBlob(1.30, 1.38, 0.52, 1.28, -0.86, 2.65, -0.30, 1, 1.6),
      makeCanopyBlob(1.24, 1.34, 0.52, 1.24,  0.15, 3.15, -0.55, 1, 2.5),
      makeCanopyBlob(1.42, 1.44, 0.56, 1.32,  0.00, 3.25,  0.12, 1, 3.4)
    ]);

    // 8. AFLORAMIENTO COMPUESTO DE GRANITO (facetado optimizado -> misma silueta monumental con 55% menos vértices!)
    var outParts = [];
    var o1 = new THREE.DodecahedronGeometry(1.45, 0); o1.scale(1.38, 0.82, 1.12); o1.translate(0.0, 0.45, 0.0);
    var o2 = new THREE.DodecahedronGeometry(1.05, 0); o2.scale(1.22, 0.74, 1.15); o2.translate(1.55, 0.25, 0.72);
    var o3 = new THREE.DodecahedronGeometry(0.92, 0); o3.scale(1.30, 0.68, 1.05); o3.translate(-1.35, 0.20, -0.60);
    outParts.push(o1, o2, o3);
    var rockOutcropGeo = mergeGeos(outParts);

    // 8B. Bochón individual de granito (non-indexed para sombreado facetado ultrarrápido con Lambert!)
    var bRaw = new THREE.DodecahedronGeometry(1.28, 0);
    bRaw.scale(1.30, 0.78, 1.10);
    bRaw.translate(0, 0.42, 0);
    var boulderGeo = mergeGeos([bRaw]);

    // 9. Roca facetada + Musgo (non-indexed)
    var rRaw = new THREE.DodecahedronGeometry(1.05, 0);
    rRaw.scale(1.25, 0.76, 1.05);
    rRaw.translate(0, 0.35, 0);
    var rockGeo = mergeGeos([rRaw]);

    var rmRaw = new THREE.DodecahedronGeometry(0.96, 0);
    rmRaw.scale(1.18, 0.38, 0.98);
    rmRaw.translate(0, 0.78, 0);
    var rockMossGeo = mergeGeos([rmRaw]);

    // 9B. PIEDRAS PEQUEÑAS COMPUESTAS (3 piedritas agrupadas en 1 instancia -> rompe el suelo liso!)
    var smParts = [];
    var s1 = new THREE.DodecahedronGeometry(0.46, 0); s1.scale(1.35, 0.62, 1.10); s1.translate(0.0, 0.14, 0.0);
    var s2 = new THREE.DodecahedronGeometry(0.32, 0); s2.scale(1.25, 0.58, 1.15); s2.translate(0.92, 0.10, 0.48);
    var s3 = new THREE.DodecahedronGeometry(0.28, 0); s3.scale(1.20, 0.55, 1.05); s3.translate(-0.78, 0.08, -0.52);
    smParts.push(s1, s2, s3);
    var smallStonesGeo = mergeGeos(smParts);

    // 10. PAJONAL SERRANO REALISTA (matas bajas orgánicas de ~0.65m de alto, CERO picos gigantes!)
    var pajParts = [];
    var pCenters = [[0.0, 0.0, 1.0], [0.88, 0.48, 0.84], [-0.82, 0.52, 0.80], [0.18, -0.84, 0.76]];
    for (var pc = 0; pc < pCenters.length; pc++) {
      var cxP = pCenters[pc][0], czP = pCenters[pc][1], scP = pCenters[pc][2];
      for (var pj = 0; pj < 5; pj++) {
        var angP = (pj / 5) * Math.PI * 2 + pc * 0.55;
        var hP = (0.58 + (pj % 2) * 0.16) * scP;
        var tiltP = 0.36 + (pj % 2) * 0.16;
        pajParts.push(makeCone(0.18 * scP, hP, 4, cxP + Math.cos(angP) * 0.20 * scP, hP * 0.38 - 0.08, czP + Math.sin(angP) * 0.20 * scP, Math.sin(angP) * tiltP, angP, -Math.cos(angP) * tiltP));
      }
    }
    var pajonalGeo = mergeGeos(pajParts);

    // 11. MANCHA DE PASTO / MATAS NATURALES (~0.50m de alto, aspecto tupido no puntiagudo!)
    var gpParts = [];
    var gCenters = [[0.0, 0.0, 1.0], [0.85, 0.44, 0.88], [-0.80, -0.48, 0.84], [-0.36, 0.82, 0.78]];
    for (var gc = 0; gc < gCenters.length; gc++) {
      var gx = gCenters[gc][0], gz = gCenters[gc][1], gsc = gCenters[gc][2];
      for (var gb = 0; gb < 4; gb++) {
        var angG = (gb / 4) * Math.PI * 2 + gc * 0.7;
        gpParts.push(makeCone(0.22 * gsc, 0.52 * gsc, 4, gx + Math.cos(angG) * 0.18 * gsc, 0.16 * gsc, gz + Math.sin(angG) * 0.18 * gsc, Math.sin(angG) * 0.40, angG, -Math.cos(angG) * 0.40));
      }
    }
    var grassPatchGeo = mergeGeos(gpParts);

    // 12. Helechos silvestres con frondas curvas aerodinámicas (cero placas rectangulares!)
    var fernParts = [];
    for (var wf = 0; wf < 6; wf++) {
      var angW = (wf / 6) * Math.PI * 2 + (wf % 2) * 0.18;
      var fr = new THREE.ConeGeometry(0.24, 1.32, 5, 1);
      fr.scale(1.0, 1.0, 0.28);
      fr.rotateX(1.08);
      fr.rotateY(angW);
      fr.translate(Math.sin(angW) * 0.56, 0.30, Math.cos(angW) * 0.56);
      fernParts.push(fr);
    }
    var wildFernGeo = mergeGeos(fernParts);

    // 13. Arbusto / Matorral compuesto orgánico y redondeado
    var bushGeo = mergeGeos([
      makeCanopyBlob(0.88, 1.24, 0.78, 1.18,  0.00, 0.50,  0.00, 1, 0.4),
      makeCanopyBlob(0.66, 1.18, 0.74, 1.12,  0.64, 0.38,  0.30, 1, 1.7),
      makeCanopyBlob(0.68, 1.18, 0.74, 1.14, -0.56, 0.40, -0.26, 1, 2.9)
    ]);

    // 14. Tronco caído
    var fallenLogGeo = mergeGeos([
      makeCyl(0.22, 0.30, 3.9, 5, 0, 0.22, 0, 0, 0, Math.PI / 2),
      makeCyl(0.08, 0.14, 1.15, 4, 0.65, 0.44, 0.38, 0.55, 0.2, -0.65)
    ]);

    // 14B. PAREDÓN / MORRO DE ROCAS APILADAS (5 bloques facetados superpuestos con raíz profunda -1.6m!)
    function makeCragRock(rad, sx, sy, sz, tx, ty, tz, rx, ry, rz) {
      var g = new THREE.DodecahedronGeometry(rad, 0);
      var p = g.attributes.position;
      for (var k = 0; k < p.count; k++) {
        var vx = p.getX(k), vy = p.getY(k), vz = p.getZ(k);
        var j = 0.86 + 0.26 * Math.abs(Math.sin(vx * 3.1 + vy * 2.3 + vz * 1.9));
        p.setXYZ(k, vx * sx * j, vy * sy * j, vz * sz * j);
      }
      if (rx) g.rotateX(rx);
      if (ry) g.rotateY(ry);
      if (rz) g.rotateZ(rz);
      g.translate(tx, ty, tz);
      return g;
    }
    var rockWallStackGeo = mergeGeos([
      makeCragRock(1.85, 1.35, 1.05, 1.15,  0.00,  0.25,  0.00, 0.0, 0.2, 0.0),
      makeCragRock(1.45, 1.25, 0.95, 1.10,  1.85, -0.05,  0.55, 0.1, 1.1, 0.0),
      makeCragRock(1.35, 1.20, 0.92, 1.05, -1.75, -0.10, -0.45, 0.0, 2.3, 0.1),
      makeCragRock(1.20, 1.15, 0.88, 1.02,  0.45,  1.65, -0.25, 0.1, 0.8, 0.0),
      makeCragRock(1.05, 1.10, 0.80, 0.95, -0.75,  1.35,  0.42, 0.0, 1.9, 0.1),
      // Base enterrada profunda para laderas muy empinadas (CERO huecos!)
      makeCragRock(1.90, 1.45, 0.90, 1.22,  0.00, -1.15,  0.00, 0.0, 0.5, 0.0)
    ]);

    // 15. MONTÍCULO DE NIEVE IRREGULAR FACETADO LOW-POLY (reemplaza cajas y discos planos!)
    function buildSculptedSnowDrift() {
      var parts = [];
      var specs = [
        [1.95, 1.45, 0.52, 1.05,  0.00,  0.05,  0.00, 0.2],
        [1.35, 1.25, 0.46, 0.95,  1.55, -0.08,  0.45, 1.4],
        [1.20, 1.20, 0.42, 0.92, -1.42, -0.10, -0.38, 2.5]
      ];
      for (var i = 0; i < specs.length; i++) {
        var sp = specs[i];
        var g = new THREE.DodecahedronGeometry(sp[0], 0);
        var pa = g.attributes.position;
        for (var k = 0; k < pa.count; k++) {
          var x = pa.getX(k), y = pa.getY(k), z = pa.getZ(k);
          var n = 0.84 + 0.28 * Math.sin(x * 1.9 + z * 2.1 + sp[7]);
          var ny = (y < 0) ? (y * sp[2] * 0.65 - 0.35) : (y * sp[2] * n);
          pa.setXYZ(k, x * sp[1] * n, ny, z * sp[3] * n);
        }
        g.rotateY(sp[7]);
        g.translate(sp[4], sp[5], sp[6]);
        parts.push(g);
      }
      return mergeGeos(parts);
    }
    var snowDriftGeo = buildSculptedSnowDrift();

    // 15B. ROCA FACETADA CUBIERTA DE NIEVE (base rocosa angular + gorro irregular de nieve!)
    var snowRockBaseGeo = mergeGeos([
      makeCragRock(1.55, 1.30, 0.96, 1.12,  0.00,  0.22,  0.00, 0.0, 0.4, 0.0),
      makeCragRock(1.12, 1.20, 0.85, 1.00,  1.35, -0.06,  0.42, 0.1, 1.5, 0.0),
      makeCragRock(1.05, 1.15, 0.82, 0.96, -1.20, -0.10, -0.35, 0.0, 2.4, 0.1),
      makeCragRock(1.50, 1.32, 0.80, 1.14,  0.00, -0.95,  0.00, 0.0, 0.9, 0.0)
    ]);
    var snowRockCapGeo = mergeGeos([
      makeCragRock(1.38, 1.24, 0.42, 1.06,  0.02,  1.10,  0.00, 0.0, 0.4, 0.0),
      makeCragRock(0.98, 1.12, 0.36, 0.92,  1.35,  0.62,  0.42, 0.1, 1.5, 0.0),
      makeCragRock(0.92, 1.08, 0.34, 0.88, -1.20,  0.54, -0.35, 0.0, 2.4, 0.1)
    ]);

    // 16. Pirca / muro de piedras irregulares apiladas (NUNCA una caja lisa rectangular!)
    var pircaStones = [];
    for (var ps = 0; ps < 7; ps++) {
      var pz = -2.1 + ps * 0.70;
      var py = (ps % 2 === 0) ? 0.20 : 0.42;
      pircaStones.push(makeCragRock(0.46 + (ps % 3) * 0.08, 0.88, 0.95, 1.05, (ps % 2 === 0 ? 0.05 : -0.05), py, pz, 0, ps * 0.9, 0));
      pircaStones.push(makeCragRock(0.50, 0.95, 1.10, 1.12, 0, -0.58, pz, 0, ps * 1.3, 0));
    }
    var pircaGeo = mergeGeos(pircaStones);

    // 16C. Poste de madera / luz paralelo al camino (referencia visual continua de velocidad!)
    var roadPostGeo = mergeGeos([
      makeCyl(0.08, 0.11, 5.6, 5, 0, 1.65, 0),
      makeBox(1.15, 0.10, 0.10, 0, 4.15, 0)
    ]);

    // 16D. Hito kilométrico clásico de rally (poste de hormigón blanco con capuchón rojo!)
    var milestoneBodyGeo = makeBox(0.34, 1.12, 0.22, 0, 0.38, 0);
    var milestoneCapGeo  = makeBox(0.36, 0.26, 0.24, 0, 0.98, 0);

    // 18. Guardarrail, Poste, Farola y Carpa
    var railGeo = mergeGeos([
      makeBox(0.14, 0.14, 5.8,  0.00,  0.14, 0),
      makeBox(0.08, 0.10, 5.8, -0.03,  0.00, 0),
      makeBox(0.14, 0.14, 5.8,  0.00, -0.14, 0)
    ]);
    var postGeo = mergeGeos([
      makeBox(0.10, 1.95, 0.12, 0, 0.02, 0),
      makeBox(0.18, 0.08, 0.18, 0, 0.04, 0)
    ]);
    var lampPoleGeo = mergeGeos([
      makeCyl(0.07, 0.11, 7.6, 5, 0, 2.4, 0),
      makeCyl(0.05, 0.06, 1.9, 4, 0.78, 6.25, 0, 0, 0, -1.22),
      makeBox(0.55, 0.14, 0.28, 1.65, 6.50, 0)
    ]);
    var tentPolesGeo = mergeGeos([
      makeCyl(0.05, 0.05, 4.4, 4, -2.0, 0.4, -2.0),
      makeCyl(0.05, 0.05, 4.4, 4,  2.0, 0.4, -2.0),
      makeCyl(0.05, 0.05, 4.4, 4, -2.0, 0.4,  2.0),
      makeCyl(0.05, 0.05, 4.4, 4,  2.0, 0.4,  2.0)
    ]);
    var tentRoofGeo = mergeGeos([
      makeCone(3.15, 1.25, 4, 0, 3.15, 0, 0, Math.PI / 4, 0),
      makeBox(4.35, 0.35, 4.35, 0, 2.48, 0)
    ]);

    // v5.20 — 1) Eucalipto Australiano (Ghost Gum: tronco claro estilizado + nubes foliares orgánicas, CERO cajas!)
    var eucWood = mergeGeos([
      makeCyl(0.14, 0.32, 8.6, 7,  0.00, 4.10,  0.00, 0.03, 0, -0.02),
      makeCyl(0.07, 0.14, 3.6, 6,  0.92, 7.65,  0.30, 0.12, 0, -0.45),
      makeCyl(0.07, 0.13, 3.2, 6, -0.82, 7.35, -0.25, -0.10, 0, 0.42),
      makeCyl(0.06, 0.11, 2.6, 5,  0.22, 8.25, -0.52, -0.35, 0, -0.08)
    ]);
    var eucFoliage = mergeGeos([
      makeCanopyBlob(1.75, 1.28, 0.62, 1.18,  0.00, 9.25,  0.00, 1, 0.5),
      makeCanopyBlob(1.48, 1.25, 0.58, 1.12,  1.65, 8.75,  0.48, 1, 1.6),
      makeCanopyBlob(1.42, 1.22, 0.56, 1.10, -1.52, 8.45, -0.40, 1, 2.7),
      makeCanopyBlob(1.30, 1.18, 0.55, 1.08,  0.36, 9.95, -0.42, 1, 3.5)
    ]);

    // v5.20 — 2) Viñedo en Pendiente Orgánico (3 hileras de postes + hileras frondosas redondeadas de vid, CERO cajas!)
    var vineWoodParts = [];
    var vineFolParts = [];
    for (var vr = -1; vr <= 1; vr++) {
      var vz = vr * 1.95;
      vineWoodParts.push(
        makeCyl(0.048, 0.058, 1.48, 5, -2.2, 0.72, vz),
        makeCyl(0.048, 0.058, 1.48, 5,  0.0, 0.72, vz),
        makeCyl(0.048, 0.058, 1.48, 5,  2.2, 0.72, vz)
      );
      for (var vx = -1.85; vx <= 1.90; vx += 0.92) {
        vineFolParts.push(makeCanopyBlob(0.56, 1.15, 0.96, 0.76, vx, 0.98 + ((Math.round(vx * 3) % 2) * 0.08), vz, 0, vx + vr));
      }
    }
    var vineWoodGeo = mergeGeos(vineWoodParts);
    var vineFolGeo  = mergeGeos(vineFolParts);

    // v5.20 — 3) Fardo / Rollo de Heno Agrícola (cilindro suave 12-lados)
    var hayBaleGeo = mergeGeos([
      makeCyl(0.76, 0.76, 1.42, 12, 0, 0.72, 0, Math.PI * 0.5, 0.15, 0)
    ]);

    // v5.20 — 4) ARCE JAPONÉS / MOMIJI (Japón: tronco sinuoso oscuro + capas horizontales planas aerodinámicas carmesí/otoño!)
    var jpMapleWood = mergeGeos([
      makeCyl(0.16, 0.34, 3.2, 7,  0.00, 1.35,  0.00,  0.10, 0, -0.08),
      makeCyl(0.09, 0.16, 2.8, 6,  0.95, 3.30,  0.22,  0.14, 0, -0.62),
      makeCyl(0.08, 0.15, 2.6, 6, -0.88, 3.10, -0.26, -0.16, 0,  0.58),
      makeCyl(0.07, 0.13, 2.3, 5,  0.15, 3.70, -0.62, -0.46, 0, -0.06)
    ]);
    var jpMapleFoliage = mergeGeos([
      makeCanopyBlob(1.75, 1.52, 0.42, 1.36,  1.45, 4.15,  0.35, 1, 0.4),
      makeCanopyBlob(1.62, 1.46, 0.40, 1.32, -1.35, 3.90, -0.36, 1, 1.5),
      makeCanopyBlob(1.58, 1.44, 0.42, 1.30,  0.22, 4.95, -0.58, 1, 2.6),
      makeCanopyBlob(1.82, 1.55, 0.46, 1.42, -0.08, 5.40,  0.14, 1, 3.7)
    ]);

    // v5.20 — 5) BAMBÚ MOSO JAPONÉS (mata de 5 cañas esbeltas arqueadas + penachos plumosos!)
    var bamWoodParts = [], bamFolParts = [];
    var bamSpecs = [
      [ 0.00,  0.00, 9.2,  0.05,  0.04],
      [ 0.55,  0.32, 8.4,  0.10, -0.08],
      [-0.48,  0.40, 8.8, -0.08,  0.11],
      [ 0.35, -0.52, 7.8,  0.09,  0.09],
      [-0.54, -0.34, 8.2, -0.11, -0.07]
    ];
    for (var bm = 0; bm < bamSpecs.length; bm++) {
      var bs = bamSpecs[bm];
      var bH = bs[2];
      bamWoodParts.push(makeCyl(0.042, 0.078, bH, 6, bs[0], bH * 0.45, bs[1], bs[3], 0, bs[4]));
      var topX = bs[0] - Math.sin(bs[4]) * bH * 0.46;
      var topZ = bs[1] + Math.sin(bs[3]) * bH * 0.46;
      bamFolParts.push(
        makeCanopyBlob(1.05, 1.35, 0.42, 1.25, topX, bH * 0.88, topZ, 0, bm * 1.3),
        makeCanopyBlob(0.88, 1.25, 0.38, 1.18, topX * 1.12, bH * 0.72, topZ * 1.12, 0, bm * 2.1)
      );
    }
    var bambooWood = mergeGeos(bamWoodParts);
    var bambooFoliage = mergeGeos(bamFolParts);

    // v5.20 — 6) ÁLAMO TEMBLÓN DORADO (Colorado EE.UU.: tronco blanco muy alto + copa ovalada dorada aerodinámica!)
    var aspenWood = mergeGeos([
      makeCyl(0.10, 0.24, 7.6, 7,  0.00, 3.20,  0.00,  0.02, 0, -0.02),
      makeCyl(0.05, 0.10, 2.2, 5,  0.34, 6.20,  0.12,  0.10, 0, -0.28),
      makeCyl(0.05, 0.10, 2.1, 5, -0.32, 5.95, -0.10, -0.10, 0,  0.30)
    ]);
    var aspenFoliage = mergeGeos([
      makeCanopyBlob(1.42, 0.92, 1.55, 0.92,  0.00, 7.35,  0.00, 1, 0.6),
      makeCanopyBlob(1.18, 0.88, 1.42, 0.88,  0.55, 6.55,  0.20, 1, 1.7),
      makeCanopyBlob(1.14, 0.88, 1.38, 0.88, -0.52, 6.30, -0.18, 1, 2.8),
      makeCanopyBlob(1.02, 0.82, 1.35, 0.82,  0.04, 8.75,  0.02, 1, 3.6)
    ]);

    // v5.20 — 7) ROBLE BRITÁNICO / EUROPEO (Reino Unido & Alemania: tronco robusto + gran cúpula orgánica ancha!)
    var oakWood = mergeGeos([
      makeCyl(0.32, 0.56, 3.8, 8,  0.00, 1.40,  0.00, 0.02, 0, -0.02),
      makeCyl(0.14, 0.26, 2.8, 6,  0.88, 3.55,  0.28, 0.14, 0, -0.58),
      makeCyl(0.14, 0.25, 2.7, 6, -0.84, 3.45, -0.26, -0.14, 0, 0.56),
      makeCyl(0.12, 0.22, 2.5, 6,  0.12, 3.70, -0.68, -0.48, 0, -0.05)
    ]);
    var oakFoliage = mergeGeos([
      makeCanopyBlob(2.25, 1.34, 0.86, 1.28,  0.00, 5.85,  0.00, 1, 0.3),
      makeCanopyBlob(1.88, 1.28, 0.78, 1.22,  1.55, 4.95,  0.48, 1, 1.5),
      makeCanopyBlob(1.82, 1.26, 0.78, 1.20, -1.48, 4.85, -0.45, 1, 2.6),
      makeCanopyBlob(1.68, 1.24, 0.76, 1.18,  0.18, 5.05, -1.25, 1, 3.8)
    ]);

    // v5.20 — 8) ACACIA / WATTLE AUSTRALIANA (Outback: tronco inclinado abierto + gran parasol plano aerodinámico!)
    var acaciaWood = mergeGeos([
      makeCyl(0.16, 0.30, 3.4, 7,  0.00, 1.35,  0.00,  0.12, 0, -0.15),
      makeCyl(0.08, 0.15, 2.9, 5,  0.98, 3.20,  0.24,  0.15, 0, -0.72),
      makeCyl(0.08, 0.14, 2.8, 5, -0.92, 3.05, -0.22, -0.15, 0,  0.68)
    ]);
    var acaciaFoliage = mergeGeos([
      makeCanopyBlob(2.20, 1.62, 0.36, 1.48,  0.15, 4.45,  0.05, 1, 0.7),
      makeCanopyBlob(1.68, 1.50, 0.34, 1.38,  1.62, 4.05,  0.38, 1, 1.8),
      makeCanopyBlob(1.62, 1.48, 0.34, 1.35, -1.52, 3.92, -0.35, 1, 2.9)
    ]);

    // v5.20 — 9) BREZO FLORIDO / HEATHER (Gales & montaña: cojines bajos ondulados morados/dorados)
    var heatherGeo = mergeGeos([
      makeCanopyBlob(0.72, 1.45, 0.44, 1.35,  0.00, 0.24,  0.00, 1, 0.5),
      makeCanopyBlob(0.56, 1.35, 0.40, 1.25,  0.76, 0.18,  0.42, 1, 1.9),
      makeCanopyBlob(0.54, 1.30, 0.38, 1.22, -0.72, 0.18, -0.38, 1, 3.1)
    ]);

    // v5.20 — 10) SALVIA / MATORRAL SECO PLATEADO (Colorado, Grecia & Outback: arbusto abierto redondeado)
    var sagebrushGeo = mergeGeos([
      makeCanopyBlob(0.68, 1.18, 0.72, 1.12,  0.00, 0.42,  0.00, 1, 0.8),
      makeCanopyBlob(0.52, 1.15, 0.65, 1.10,  0.58, 0.32, -0.34, 1, 2.0),
      makeCanopyBlob(0.50, 1.12, 0.64, 1.08, -0.54, 0.34,  0.36, 1, 3.2)
    ]);

    archCache = {
      spruceWood: spruceWood, spruceFoliage: spruceFoliage,
      eucWood: eucWood, eucFoliage: eucFoliage,
      vineWood: vineWoodGeo, vineFoliage: vineFolGeo,
      hayBale: hayBaleGeo,
      jpMapleWood: jpMapleWood, jpMapleFoliage: jpMapleFoliage,
      bambooWood: bambooWood, bambooFoliage: bambooFoliage,
      aspenWood: aspenWood, aspenFoliage: aspenFoliage,
      oakWood: oakWood, oakFoliage: oakFoliage,
      acaciaWood: acaciaWood, acaciaFoliage: acaciaFoliage,
      heather: heatherGeo,
      sagebrush: sagebrushGeo,
      birchWood: birchWood, birchFoliage: birchFoliage,
      bareTree: bareTree,
      snowPineWood: snowPineWood, snowPineFoliage: snowPineFoliage, snowPineCap: snowPineCap,
      medPineWood: medPineWood, medPineFoliage: medPineFoliage,
      cypressWood: cypressWood, cypressFoliage: cypressFoliage,
      oliveWood: oliveWood, oliveFoliage: oliveFoliage,
      tabaquilloWood: tabaquilloWood, tabaquilloFoliage: tabaquilloFoliage,
      rockOutcrop: rockOutcropGeo,
      boulder: boulderGeo,
      rock: rockGeo, rockMoss: rockMossGeo,
      smallStones: smallStonesGeo,
      pajonal: pajonalGeo,
      grassPatch: grassPatchGeo,
      wildFern: wildFernGeo,
      bush: bushGeo,
      fallenLog: fallenLogGeo,
      rockWallStack: rockWallStackGeo,
      snowDrift: snowDriftGeo,
      snowRockBase: snowRockBaseGeo,
      snowRockCap: snowRockCapGeo,
      pirca: pircaGeo,
      roadPost: roadPostGeo,
      milestoneBody: milestoneBodyGeo,
      milestoneCap: milestoneCapGeo,
      rail: railGeo, post: postGeo,
      lampPole: lampPoleGeo, tentPoles: tentPolesGeo, tentRoof: tentRoofGeo
    };
    return archCache;
  }

  var markerTexCache = null;
  function getRallyMarkerTexture() {
    if (markerTexCache) return markerTexCache;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#14171d"; ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#f4c41c"; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 116, 116);
    ctx.fillStyle = "#f4c41c"; ctx.beginPath(); ctx.arc(64, 64, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14171d";
    for (var r = 0; r < 4; r++) {
      for (var col = 0; col < 4; col++) {
        if ((r + col) % 2 === 0) ctx.fillRect(42 + col * 11, 42 + r * 11, 11, 11);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    markerTexCache = tex;
    return tex;
  }

  var glowTexCache = null;
  function getLampGlowTexture() {
    if (glowTexCache) return glowTexCache;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255, 250, 224, 1.0)");
    g.addColorStop(0.28, "rgba(255, 224, 150, 0.65)");
    g.addColorStop(0.65, "rgba(255, 195, 110, 0.16)");
    g.addColorStop(1.0, "rgba(255, 180, 90, 0.0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    glowTexCache = new THREE.CanvasTexture(c);
    glowTexCache.userData = { keepShared: true };
    return glowTexCache;
  }

  // v6.2.29 — Paso 1 revisado: matas 3D low-poly livianas para la franja densa de borde.
  // Sin textura ni alphaTest: reutiliza `lambWhiteMat` (early-Z activo y mismo lenguaje visual que `grassPatch` y `pajonal`).
  // Se crea nueva por tramo (15 triángulos en PC / 9 en móvil y LOW) para que `releaseStageGpuResources` la libere al cambiar de tramo.
  function createEdgeGrassGeo(isLite) {
    // [cx, cz, rBase, height, lean, rotY]
    var blades = isLite ? [
      [ 0.00,  0.00, 0.145, 0.46, 0.05, 0.20],
      [ 0.11,  0.08, 0.130, 0.39, 0.14, 2.30],
      [-0.10,  0.07, 0.130, 0.41, 0.13, 4.40]
    ] : [
      [ 0.00,  0.00, 0.130, 0.50, 0.04, 0.10],
      [ 0.13,  0.04, 0.115, 0.44, 0.15, 1.35],
      [ 0.05,  0.13, 0.110, 0.40, 0.16, 2.65],
      [-0.12,  0.07, 0.115, 0.43, 0.15, 3.90],
      [-0.07, -0.11, 0.110, 0.38, 0.16, 5.15]
    ];

    var triCount = blades.length * 3;
    var pos = new Float32Array(triCount * 3 * 3);
    var nrm = new Float32Array(triCount * 3 * 3);
    var ptr = 0;
    var TAU = Math.PI * 2.0;

    for (var b = 0; b < blades.length; b++) {
      var bl = blades[b];
      var cx = bl[0], cz = bl[1], r = bl[2], h = bl[3], lean = bl[4], rot = bl[5];
      var ax = cx + Math.cos(rot) * lean;
      var ay = h;
      var az = cz - Math.sin(rot) * lean;

      for (var k = 0; k < 3; k++) {
        var a0 = rot + (k / 3.0) * TAU;
        var a1 = rot + ((k + 1) / 3.0) * TAU;
        var v0x = cx + Math.cos(a0) * r, v0y = -0.02, v0z = cz - Math.sin(a0) * r;
        var v1x = cx + Math.cos(a1) * r, v1y = -0.02, v1z = cz - Math.sin(a1) * r;

        var e1x = v1x - v0x, e1y = v1y - v0y, e1z = v1z - v0z;
        var e2x = ax - v0x,  e2y = ay - v0y,  e2z = az - v0z;
        var nx = e1y * e2z - e1z * e2y;
        var ny = e1z * e2x - e1x * e2z;
        var nz = e1x * e2y - e1y * e2x;
        var nl = Math.hypot(nx, ny, nz) || 1.0;
        nx /= nl; ny /= nl; nz /= nl;

        // Mezclar normal 58% hacia arriba para integrar el sombreado con el terreno sin caras negras
        nx *= 0.42;
        ny = ny * 0.42 + 0.58;
        nz *= 0.42;
        var nl2 = Math.hypot(nx, ny, nz) || 1.0;
        nx /= nl2; ny /= nl2; nz /= nl2;

        pos[ptr]     = v0x; pos[ptr + 1] = v0y; pos[ptr + 2] = v0z;
        pos[ptr + 3] = v1x; pos[ptr + 4] = v1y; pos[ptr + 5] = v1z;
        pos[ptr + 6] = ax;  pos[ptr + 7] = ay;  pos[ptr + 8] = az;

        nrm[ptr]     = nx; nrm[ptr + 1] = ny; nrm[ptr + 2] = nz;
        nrm[ptr + 3] = nx; nrm[ptr + 4] = ny; nrm[ptr + 5] = nz;
        nrm[ptr + 6] = nx; nrm[ptr + 7] = ny; nrm[ptr + 8] = nz;
        ptr += 9;
      }
    }

    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.BufferAttribute(nrm, 3));
    return g;
  }

  function makeEdgeSeededRng(seedVal) {
    var a = ((Math.floor(seedVal || 77) * 1664525 + 1013904223) | 0) ^ 0x2c1b3c6d;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Ruido de alta frecuencia (~15 m + ~6,5 m) para modular densidad sin vaciar tramos largos
  function edgePatchNoise(x, z, seed) {
    function eh(ix, iz) {
      var h = Math.sin(ix * 127.1 + iz * 311.7 + seed) * 43758.5453123;
      return h - Math.floor(h);
    }
    var fx = x / 15.0, fz = z / 15.0;
    var ix = Math.floor(fx), iz = Math.floor(fz);
    var tx = fx - ix, tz = fz - iz;
    tx = tx * tx * (3.0 - 2.0 * tx); tz = tz * tz * (3.0 - 2.0 * tz);
    var a = eh(ix, iz), b = eh(ix + 1, iz), c = eh(ix, iz + 1), d = eh(ix + 1, iz + 1);
    var n1 = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * tz;

    var gx = x / 6.5 + 11.4, gz = z / 6.5 - 5.2;
    var jx = Math.floor(gx), jz = Math.floor(gz);
    var ux = gx - jx, uz = gz - jz;
    ux = ux * ux * (3.0 - 2.0 * ux); uz = uz * uz * (3.0 - 2.0 * uz);
    var e = eh(jx + 53, jz), f = eh(jx + 54, jz), g = eh(jx + 53, jz + 1), h2 = eh(jx + 54, jz + 1);
    var n2 = (e + (f - e) * ux) + ((g + (h2 - g) * ux) - (e + (f - e) * ux)) * uz;
    return n1 * 0.68 + n2 * 0.32;
  }

  // v6.2.30 — Paso 2: silueta liviana de pino alto y estrecho para crestas y paredes lejanas (> 40 m, sin colisión).
  // Se crea fresca por tramo (~60 tris PC / ~36 tris móvil) para que `releaseStageGpuResources` la libere al cambiar de tramo.
  function createTallPineGeo(isLite, withSnowCap) {
    var segs = isLite ? 4 : 5;
    var wood = mergeGeos([makeCyl(0.10, 0.28, 7.2, segs, 0, 2.6, 0)]);
    var folParts = isLite ? [
      makeCone(1.85, 5.2, segs, 0, 6.2, 0),
      makeCone(1.38, 4.8, segs, 0, 9.6, 0, 0, 0.7, 0),
      makeCone(0.86, 4.2, segs, 0, 12.8, 0, 0, 1.4, 0)
    ] : [
      makeCone(1.90, 4.6, segs, 0, 5.4, 0),
      makeCone(1.56, 4.4, segs, 0, 8.2, 0, 0, 0.6, 0),
      makeCone(1.18, 4.1, segs, 0, 10.9, 0, 0, 1.2, 0),
      makeCone(0.76, 3.8, segs, 0, 13.5, 0, 0, 1.8, 0)
    ];
    var cap = null;
    if (withSnowCap) {
      var capParts = isLite ? [
        makeCone(1.42, 1.7, segs, 0, 7.6, 0),
        makeCone(1.04, 1.6, segs, 0, 10.9, 0, 0, 0.7, 0),
        makeCone(0.64, 1.5, segs, 0, 14.0, 0, 0, 1.4, 0)
      ] : [
        makeCone(1.45, 1.5, segs, 0, 6.7, 0),
        makeCone(1.18, 1.4, segs, 0, 9.4, 0, 0, 0.6, 0),
        makeCone(0.88, 1.35, segs, 0, 12.0, 0, 0, 1.2, 0),
        makeCone(0.56, 1.3, segs, 0, 14.5, 0, 0, 1.8, 0)
      ];
      cap = mergeGeos(capParts);
    }
    return { wood: wood, foliage: mergeGeos(folParts), cap: cap };
  }

  // Constructor InstancedMesh con CHUNKING ESPACIAL SEGURO PARA THREE.JS r128:
  // - SIEMPRE mantiene `frustumCulled = false` (en r128 Three.js evalúa `geo.boundingSphere` en (0,0,0), lo que hacía
  //   desaparecer rocas y arbustos al girar la cámara!).
  // - En su lugar registra el `THREE.Sphere` real en coordenadas del mundo (`cx, cy, cz, rad + 35`) para culling exacto sin pop-in!
  function makeInstanced(geo, mat, matrices, castSh, recvSh, colors, cullRegistry, isGroundLayer, slotMapOut, chunkOpts) {
    if (!geo || !mat || !matrices || !matrices.length) return null;
    // v5.23 — Chunks de 320m en móvil reducen draw calls de ~500 a ~55 (8x menos llamadas WebGL!)
    var CHUNK_THRESHOLD = (chunkOpts && chunkOpts.chunkThreshold !== undefined) ? chunkOpts.chunkThreshold : 32;
    var CHUNK_SIZE = (chunkOpts && chunkOpts.chunkSize) ? chunkOpts.chunkSize : (isMobGpu() ? 220.0 : 300.0);
    var SPHERE_PAD = (chunkOpts && chunkOpts.spherePad !== undefined) ? chunkOpts.spherePad : 35.0;

    if (matrices.length <= CHUNK_THRESHOLD || !cullRegistry) {
      var inst = new THREE.InstancedMesh(geo, mat, matrices.length);
      var cTmp = colors ? new THREE.Color() : null;
      var sMinX = Infinity, sMaxX = -Infinity, sMinY = Infinity, sMaxY = -Infinity, sMinZ = Infinity, sMaxZ = -Infinity;
      for (var i = 0; i < matrices.length; i++) {
        inst.setMatrixAt(i, matrices[i]);
        var se = matrices[i].elements;
        if (se[12] < sMinX) sMinX = se[12]; if (se[12] > sMaxX) sMaxX = se[12];
        if (se[13] < sMinY) sMinY = se[13]; if (se[13] > sMaxY) sMaxY = se[13];
        if (se[14] < sMinZ) sMinZ = se[14]; if (se[14] > sMaxZ) sMaxZ = se[14];
        if (colors && colors[i] !== undefined) {
          cTmp.setHex(colors[i]);
          inst.setColorAt(i, cTmp);
        }
        if (slotMapOut) slotMapOut[i] = { mesh: inst, index: i };
      }
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      inst.castShadow = !!castSh;
      inst.receiveShadow = !!recvSh;
      inst.frustumCulled = false;
      inst.updateMatrix();
      inst.matrixAutoUpdate = false;
      if (cullRegistry) {
        var sCx = (sMinX + sMaxX) * 0.5, sCy = (sMinY + sMaxY) * 0.5, sCz = (sMinZ + sMaxZ) * 0.5;
        var sRad = Math.hypot((sMaxX - sMinX) * 0.5, (sMaxY - sMinY) * 0.5, (sMaxZ - sMinZ) * 0.5) + SPHERE_PAD;
        var sRec = { mesh: inst, cx: sCx, cz: sCz, rad: sRad, sphere: new THREE.Sphere(new THREE.Vector3(sCx, sCy, sCz), sRad), isGround: !!isGroundLayer, baseCast: !!castSh };
        if (chunkOpts && chunkOpts.customDistPc) {
          sRec.customDistPc = chunkOpts.customDistPc;
          sRec.customDistMob = chunkOpts.customDistMob || 60.0;
          sRec.customDistSplit = chunkOpts.customDistSplit || 85.0;
        }
        cullRegistry.push(sRec);
      }
      return inst;
    }

    var buckets = new Map();
    for (var m = 0; m < matrices.length; m++) {
      var e = matrices[m].elements;
      var bx = Math.floor(e[12] / CHUNK_SIZE);
      var bz = Math.floor(e[14] / CHUNK_SIZE);
      var key = treeCellKey(bx, bz);
      var bk = buckets.get(key);
      if (!bk) {
        bk = { mats: [], cols: colors ? [] : null, origIdx: slotMapOut ? [] : null, minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity };
        buckets.set(key, bk);
      }
      bk.mats.push(matrices[m]);
      if (colors) bk.cols.push(colors[m]);
      if (slotMapOut) bk.origIdx.push(m);
      if (e[12] < bk.minX) bk.minX = e[12]; if (e[12] > bk.maxX) bk.maxX = e[12];
      if (e[13] < bk.minY) bk.minY = e[13]; if (e[13] > bk.maxY) bk.maxY = e[13];
      if (e[14] < bk.minZ) bk.minZ = e[14]; if (e[14] > bk.maxZ) bk.maxZ = e[14];
    }

    var chunkGroup = new THREE.Group();
    var cTmp2 = colors ? new THREE.Color() : null;
    buckets.forEach(function (bk2) {
      var cInst = new THREE.InstancedMesh(geo, mat, bk2.mats.length);
      for (var j = 0; j < bk2.mats.length; j++) {
        cInst.setMatrixAt(j, bk2.mats[j]);
        if (bk2.cols && bk2.cols[j] !== undefined) {
          cTmp2.setHex(bk2.cols[j]);
          cInst.setColorAt(j, cTmp2);
        }
        if (slotMapOut) slotMapOut[bk2.origIdx[j]] = { mesh: cInst, index: j };
      }
      cInst.instanceMatrix.needsUpdate = true;
      if (cInst.instanceColor) cInst.instanceColor.needsUpdate = true;
      cInst.castShadow = !!castSh;
      cInst.receiveShadow = !!recvSh;
      // CRÍTICO en Three.js r128: `frustumCulled = false` evita el bug de desaparición al salir (0,0,0) de pantalla!
      cInst.frustumCulled = false;
      cInst.updateMatrix();
      cInst.matrixAutoUpdate = false;

      var cx = (bk2.minX + bk2.maxX) * 0.5;
      var cy = (bk2.minY + bk2.maxY) * 0.5;
      var cz = (bk2.minZ + bk2.maxZ) * 0.5;
      var rad = Math.hypot((bk2.maxX - bk2.minX) * 0.5, (bk2.maxY - bk2.minY) * 0.5, (bk2.maxZ - bk2.minZ) * 0.5) + SPHERE_PAD;
      var worldSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), rad);

      chunkGroup.add(cInst);
      var ckRec = { mesh: cInst, cx: cx, cz: cz, rad: rad, sphere: worldSphere, isGround: !!isGroundLayer, baseCast: !!castSh };
      if (chunkOpts && chunkOpts.customDistPc) {
        ckRec.customDistPc = chunkOpts.customDistPc;
        ckRec.customDistMob = chunkOpts.customDistMob || 60.0;
        ckRec.customDistSplit = chunkOpts.customDistSplit || 85.0;
      }
      cullRegistry.push(ckRec);
    });
    chunkGroup.updateMatrix();
    chunkGroup.matrixAutoUpdate = false;
    return chunkGroup;
  }

  // ==========================================================
  // 1. GUARDARRAILS METÁLICOS CON POSTES REALES
  // ==========================================================
  function buildDetailedGuardrails(group, pts, offset, countryId, isClearOfRoad, colWorld, opts) {
    var arch = buildArchetypes();
    var railMats = [], postMats = [], studMats = [];
    var dummy = new THREE.Object3D();
    opts = opts || {};
    var isInTunnelFn  = opts.isInTunnel || null;
    var isInBridgeFn  = opts.isInBridge || null;
    var isInRbFn      = opts.isInRoundabout || null;
    var getValleyFn   = opts.getValleySide || null;
    var isInOpeningFn = opts.isInRoadOpening || null;
    var isInWallFn    = opts.isInWallZone || null;
    var getElevFn     = opts.getElevationAt || null;
    var hasTileFn     = opts.hasTerrainTileAt || null;
    var seedG         = (opts.stageDef && opts.stageDef.seed) ? opts.stageDef.seed : 77;

    var isAsphaltMtn = (countryId === "spain" || countryId === "japan" || countryId === "germany");
    // v6.2.37 — Umbrales calibrados para las curvas más cerradas de v6.2.33+ (sin llenar TODAS las curvas de vallas)
    var curvThresh = isAsphaltMtn ? 0.22 : 0.30;
    var curveKeepRatio = isAsphaltMtn ? 0.55 : 0.38;

    function railHash(n) {
      var x = Math.sin(n * 127.1 + seedG * 311.7 + 19.3) * 43758.5453;
      return x - Math.floor(x);
    }

    function nodeEdgeInfo(nd, side) {
      var locHW = nd.halfWidth || (offset - 1.15);
      var locOff = locHW + 1.15;
      var rx = nd.pos.x + nd.right.x * side * locOff;
      var rz = nd.pos.z + nd.right.z * side * locOff;
      var edgeY = nd.pos.y + Math.tan(nd.camber || 0) * (side * locHW);
      return { locHW: locHW, locOff: locOff, rx: rx, rz: rz, edgeY: edgeY };
    }

    function canPlaceNode(nd, side, isValley) {
      if (isInOpeningFn && isInOpeningFn(nd.u, side)) return false;
      var info = nodeEdgeInfo(nd, side);
      if (hasTileFn && !hasTileFn(info.rx, info.rz)) return false;
      if (!isClearOfRoad(info.rx, info.rz, Math.min(offset - 0.35, info.locHW + 0.55))) return false;
      if (isInWallFn && isInWallFn(info.rx, info.rz, 0.95)) return false;
      if (getElevFn) {
        var outX = nd.pos.x + nd.right.x * side * (info.locHW + 3.2);
        var outZ = nd.pos.z + nd.right.z * side * (info.locHW + 3.2);
        var outY = getElevFn(outX, outZ);
        if (!isValley) {
          // En curvas sin precipicio, no clavar guardarrail metálico contra una ladera que sube!
          if (outY > info.edgeY + 1.05) return false;
        } else if (!isAsphaltMtn) {
          // En tramos de tierra/nieve, conservar valla de valle solo donde realmente hay caída o curva marcada
          if (outY > info.edgeY - 0.70 && Math.abs(nd.curvature) < 0.16) return false;
        }
      }
      return true;
    }

    function addRailNode(idx, side, nextIdx) {
      var nd = pts[idx];
      var info = nodeEdgeInfo(nd, side);
      var yaw = Math.atan2(nd.tan.x, nd.tan.z);
      var segDist = 6.2;
      if (nextIdx >= 0 && nextIdx < pts.length) {
        var nInfo = nodeEdgeInfo(pts[nextIdx], side);
        segDist = Math.hypot(nInfo.rx - info.rx, nInfo.rz - info.rz);
        if (segDist < 1.5 || segDist > 16.0) segDist = 6.2;
      }
      var scaleZ = Math.max(0.85, Math.min(1.55, (segDist + 0.28) / 6.4));

      dummy.position.set(info.rx, info.edgeY + 0.72, info.rz);
      dummy.rotation.set(0, yaw, 0); dummy.scale.set(1, 1, scaleZ); dummy.updateMatrix();
      railMats.push(dummy.matrix.clone());

      dummy.scale.set(1, 1, 1);
      for (var p = -1; p <= 1; p += 2) {
        var px = info.rx + nd.tan.x * (p * 1.45 * scaleZ);
        var pz = info.rz + nd.tan.z * (p * 1.45 * scaleZ);
        dummy.position.set(px, info.edgeY, pz); dummy.updateMatrix();
        postMats.push(dummy.matrix.clone());
      }

      dummy.position.set(info.rx, info.edgeY + 0.94, info.rz); dummy.updateMatrix();
      studMats.push(dummy.matrix.clone());

      if (colWorld) {
        var halfL = 3.1 * scaleZ;
        var crx = nd.pos.x + nd.right.x * side * (info.locOff - 0.18);
        var crz = nd.pos.z + nd.right.z * side * (info.locOff - 0.18);
        colWorld.addSegment(
          crx - nd.tan.x * halfL, crz - nd.tan.z * halfL,
          crx + nd.tan.x * halfL, crz + nd.tan.z * halfL,
          0.45, "guardrail"
        );
      }
    }

    // Construir corridas contiguas por lado (sin muñones sueltos de 1 solo tramo ni vallas en todas las curvas)
    var sides = [-1, 1];
    for (var si = 0; si < 2; si++) {
      var side = sides[si];
      var runId = 0;
      var curRun = [];
      var curHasValley = false;
      var curMaxCurv = 0;

      var flushRun = function () {
        if (curRun.length >= 2) {
          var keep = curHasValley;
          if (!keep) {
            // Horquillas muy cerradas (> 0.42) tienen algo más de chance; el resto se filtra de forma determinista
            var effRatio = (curMaxCurv > 0.42) ? Math.min(0.68, curveKeepRatio + 0.18) : curveKeepRatio;
            keep = (railHash(runId * 7 + (side > 0 ? 1 : 2)) < effRatio);
          }
          if (keep) {
            for (var r = 0; r < curRun.length; r++) {
              var nxt = (r + 1 < curRun.length) ? curRun[r + 1] : ((r > 0) ? curRun[r - 1] : -1);
              addRailNode(curRun[r], side, nxt);
            }
          }
          runId++;
        }
        curRun = [];
        curHasValley = false;
        curMaxCurv = 0;
      };

      for (var i = 4; i < pts.length - 5; i += 2) {
        var nd = pts[i];
        var skipGlobal = (isInTunnelFn && isInTunnelFn(nd.u, 0.012)) ||
                         (isInBridgeFn && isInBridgeFn(nd.u, 0.010)) ||
                         (isInRbFn && isInRbFn(nd.u, 0.025));
        if (skipGlobal) { flushRun(); continue; }

        var vSide = getValleyFn ? getValleyFn(nd.u) : 0;
        var isValley = (vSide === side);
        var absC = Math.abs(nd.curvature || 0);
        var isOuterCurve = (absC > curvThresh) && ((nd.curvature > 0 ? -1 : 1) === side);

        if ((isValley || isOuterCurve) && canPlaceNode(nd, side, isValley)) {
          curRun.push(i);
          if (isValley) curHasValley = true;
          if (absC > curMaxCurv) curMaxCurv = absC;
        } else {
          flushRun();
        }
      }
      flushRun();
    }

    var env = (window.CMR.SkyDome && window.CMR.SkyDome.getEnvMap) ? window.CMR.SkyDome.getEnvMap() : null;
    var railMat = new THREE.MeshStandardMaterial({ color: 0xd0d7e0, roughness: 0.38, metalness: 0.58, envMap: env, envMapIntensity: 0.7 });
    var postMat = new THREE.MeshStandardMaterial({ color: 0x353b45, roughness: 0.62, metalness: 0.45 });
    var studMat = new THREE.MeshBasicMaterial({ color: 0xffc832 });

    var rInst = makeInstanced(arch.rail, railMat, railMats, false, true);
    var pInst = makeInstanced(arch.post, postMat, postMats, false, false);
    var sInst = makeInstanced(new THREE.BoxGeometry(0.16, 0.08, 0.16), studMat, studMats, false, false);
    if (rInst) group.add(rInst);
    if (pInst) group.add(pInst);
    if (sInst) group.add(sInst);
  }

  // ==========================================================
  // 2. POBLAMIENTO MASIVO UNIFORME (4m–200m, 2.500–3.500 INST.)
  //    + BORDE DE CARRETERA CONTINUO (Hitos, Postes y Pircas!)
  // ==========================================================
  function populateStageHD(group, pts, country, roadHW, getElevationAt, isClearOfRoad, colWorld, rand, opts) {
    activeTreeGrid.clear();
    var arch = buildArchetypes();
    var dummy = new THREE.Object3D();
    opts = opts || {};
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var getForestFn  = opts.getForestDensity || function () { return 1.0; };
    var stageDef     = opts.stageDef || null;
    var weatherId    = opts.defaultWeather || "day";
    var totalLen     = opts.totalLength || (pts.length * 4.2);
    var isInRiverFn  = opts.isInBridgeRiver || function () { return false; };
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var isDryFn      = opts.isDryGround || function () { return true; };

    var isTooCloseFn = opts.isTooCloseToTrack || function (x, z, extraR) {
      return !isClearOfRoad(x, z, roadHW + 3.0 + (extraR || 0));
    };
    var isInClearFn = opts.isInClearZone || function () { return false; };
    var chkRoadClr  = opts.checkRoadClearance || function () { return true; };
    var isInWallFn  = opts.isInWallZone || function () { return false; };
    var isInOpenFn  = opts.isInRoadOpening || function () { return false; };

    var preset = (window.CMR.BiomePresets && window.CMR.BiomePresets.resolveBiome)
      ? window.CMR.BiomePresets.resolveBiome(stageDef, country, weatherId)
      : null;

    var buckets = {
      spruce:       { mats: [], cols: [], colliders: [] },
      birch:        { mats: [], cols: [], colliders: [] },
      bareTree:     { mats: [], cols: [], colliders: [] },
      snowPine:     { mats: [], cols: [], colliders: [] },
      medPine:      { mats: [], cols: [], colliders: [] },
      cypress:      { mats: [], cols: [], colliders: [] },
      olive:        { mats: [], cols: [], colliders: [] },
      sierraTree:   { mats: [], cols: [], colliders: [] },
      eucalyptus:   { mats: [], cols: [], colliders: [] },
      vineyardRow:  { mats: [], cols: [], colliders: [] },
      hayBale:      { mats: [], cols: [], colliders: [] },
      jpMaple:      { mats: [], cols: [], colliders: [] },
      bamboo:       { mats: [], cols: [], colliders: [] },
      aspen:        { mats: [], cols: [], colliders: [] },
      oak:          { mats: [], cols: [], colliders: [] },
      acacia:       { mats: [], cols: [], colliders: [] },
      heather:      { mats: [], cols: [], colliders: [] },
      sagebrush:    { mats: [], cols: [], colliders: [] },
      rockWallStack:{ mats: [], cols: [], colliders: [] },
      rockOutcrop:  { mats: [], cols: [], colliders: [] },
      boulder:      { mats: [], cols: [], colliders: [] },
      rock:         { mats: [], cols: [], colliders: [] },
      rockMoss:     { mats: [], cols: [], colliders: [] },
      snowRock:     { mats: [], cols: [], colliders: [] },
      snowDrift:    { mats: [], cols: [], colliders: [] },
      smallStones:  { mats: [], cols: [], colliders: [] },
      pajonal:      { mats: [], cols: [], colliders: [] },
      grassPatch:   { mats: [], cols: [], colliders: [] },
      fern:         { mats: [], cols: [], colliders: [] },
      bush:         { mats: [], cols: [], colliders: [] },
      fallenLog:    { mats: [], cols: [], colliders: [] }
    };
    var rockAnchors = [];

    var TYPE_META = {
      spruce:       { isTree: true,  isRock: false, extraClear: 2.3, colRad: 0.36, footR: 1.4, alignSlope: 0.08, sink: 0.45 },
      birch:        { isTree: true,  isRock: false, extraClear: 2.0, colRad: 0.30, footR: 1.2, alignSlope: 0.08, sink: 0.45 },
      bareTree:     { isTree: true,  isRock: false, extraClear: 2.0, colRad: 0.34, footR: 1.2, alignSlope: 0.10, sink: 0.45 },
      snowPine:     { isTree: true,  isRock: false, extraClear: 2.2, colRad: 0.36, footR: 1.4, alignSlope: 0.08, sink: 0.45 },
      medPine:      { isTree: true,  isRock: false, extraClear: 2.5, colRad: 0.36, footR: 1.5, alignSlope: 0.08, sink: 0.45 },
      cypress:      { isTree: true,  isRock: false, extraClear: 1.2, colRad: 0.28, footR: 0.8, alignSlope: 0.05, sink: 0.45 },
      olive:        { isTree: true,  isRock: false, extraClear: 1.5, colRad: 0.36, footR: 1.1, alignSlope: 0.10, sink: 0.45 },
      sierraTree:   { isTree: true,  isRock: false, extraClear: 1.5, colRad: 0.34, footR: 1.1, alignSlope: 0.10, sink: 0.45 },
      eucalyptus:   { isTree: true,  isRock: false, extraClear: 1.6, colRad: 0.32, footR: 1.1, alignSlope: 0.06, sink: 0.45 },
      vineyardRow:  { isTree: false, isRock: false, extraClear: 2.2, colRad: 1.35, footR: 2.0, alignSlope: 0.72, sink: 0.25, followRoadYaw: true, colType: "wood" },
      hayBale:      { isTree: false, isRock: false, extraClear: 1.6, colRad: 0.85, footR: 1.0, alignSlope: 0.45, sink: 0.20, colType: "tent" },
      jpMaple:      { isTree: true,  isRock: false, extraClear: 1.6, colRad: 0.34, footR: 1.1, alignSlope: 0.08, sink: 0.45 },
      bamboo:       { isTree: true,  isRock: false, extraClear: 1.4, colRad: 0.42, footR: 1.0, alignSlope: 0.05, sink: 0.45 },
      aspen:        { isTree: true,  isRock: false, extraClear: 1.4, colRad: 0.28, footR: 1.0, alignSlope: 0.06, sink: 0.45 },
      oak:          { isTree: true,  isRock: false, extraClear: 2.0, colRad: 0.50, footR: 1.4, alignSlope: 0.08, sink: 0.45 },
      acacia:       { isTree: true,  isRock: false, extraClear: 1.8, colRad: 0.34, footR: 1.2, alignSlope: 0.08, sink: 0.45 },
      heather:      { isTree: false, cover: true, isRock: false, extraClear: 0.6, colRad: 0.0,  footR: 0.9, alignSlope: 0.58, sink: 0.26 },
      sagebrush:    { isTree: false, cover: true, isRock: false, extraClear: 0.7, colRad: 0.0,  footR: 0.9, alignSlope: 0.52, sink: 0.28 },
      rockWallStack:{ isTree: false, isRock: true,  extraClear: 2.3, colRad: 2.45, footR: 2.0, alignSlope: 0.28, sink: 0.62 },
      rockOutcrop:  { isTree: false, isRock: true,  extraClear: 2.1, colRad: 1.95, footR: 1.8, alignSlope: 0.34, sink: 0.56 },
      boulder:      { isTree: false, isRock: true,  extraClear: 1.7, colRad: 1.58, footR: 1.3, alignSlope: 0.36, sink: 0.64 },
      rock:         { isTree: false, isRock: true,  extraClear: 1.4, colRad: 1.25, footR: 1.0, alignSlope: 0.36, sink: 0.46 },
      snowRock:     { isTree: false, isRock: true,  extraClear: 1.9, colRad: 1.85, footR: 1.6, alignSlope: 0.30, sink: 0.54 },
      snowDrift:    { isTree: false, isRock: false, extraClear: 1.8, colRad: 0.0,  footR: 1.8, alignSlope: 0.45, sink: 0.45 },
      smallStones:  { isTree: false, cover: true, isRock: true,  extraClear: 0.5, colRad: 0.60, footR: 0.8, alignSlope: 0.65, sink: 0.28, colType: "small_rock" },
      pajonal:      { isTree: false, cover: true, isRock: false, extraClear: 0.6, colRad: 0.0,  footR: 1.1, alignSlope: 0.55, sink: 0.30 },
      grassPatch:   { isTree: false, cover: true, isRock: false, extraClear: 0.5, colRad: 0.0,  footR: 1.0, alignSlope: 0.60, sink: 0.30 },
      fern:         { isTree: false, cover: true, isRock: false, extraClear: 0.5, colRad: 0.0,  footR: 0.8, alignSlope: 0.55, sink: 0.30 },
      bush:         { isTree: false, cover: true, isRock: false, extraClear: 0.8, colRad: 0.0,  footR: 0.9, alignSlope: 0.48, sink: 0.30 },
      fallenLog:    { isTree: false, isRock: false, extraClear: 1.6, colRad: 0.55, footR: 1.4, alignSlope: 0.65, sink: 0.30, colType: "small_rock" }
    };

    var _jitCol = new THREE.Color();
    function pickColor(paletteArr) {
      if (!paletteArr || !paletteArr.length) return 0xffffff;
      var baseHex = paletteArr[Math.floor(rand() * paletteArr.length)];
      _jitCol.setHex(baseHex);
      // Variación orgánica ±8% en luminosidad y leve matiz para que los bosques/rocas no parezcan clonados!
      var lumShift = 0.91 + rand() * 0.18;
      var warmShift = (rand() - 0.5) * 0.06;
      _jitCol.r = Math.max(0, Math.min(1, _jitCol.r * lumShift + warmShift));
      _jitCol.g = Math.max(0, Math.min(1, _jitCol.g * lumShift + warmShift * 0.35));
      _jitCol.b = Math.max(0, Math.min(1, _jitCol.b * lumShift - warmShift * 0.45));
      return _jitCol.getHex();
    }

    // Muestreo exacto sobre `getTerrainHeight(x, z)` en centro + 4 esquinas: apoya en `minY - 0.25m` con escala uniforme en árboles!
    function computeGroundedMatrix(x, z, yaw, sx, sy, sz, meta, maxSlope) {
      var r = (meta.footR || 1.0) * Math.max(0.8, sx * 0.70);
      if (!hasTileFn(x, z) || !hasTileFn(x + r, z) || !hasTileFn(x - r, z) || !hasTileFn(x, z + r) || !hasTileFn(x, z - r)) return false;
      var yC = getElevationAt(x, z);
      var yPx = getElevationAt(x + r, z);
      var yNx = getElevationAt(x - r, z);
      var yPz = getElevationAt(x, z + r);
      var yNz = getElevationAt(x, z - r);

      var dxSlope = (yPx - yNx) / (2.0 * r);
      var dzSlope = (yPz - yNz) / (2.0 * r);
      var slopeMag = Math.hypot(dxSlope, dzSlope);
      if (slopeMag > maxSlope) return false;

      var minY = Math.min(yC, yPx, yNx, yPz, yNz);
      // Cobertura baja (pasto, matas, piedritas): apoyada en el centro. El hundido fijo sobre `minY` la enterraba.
      var groundedY = meta.cover ? (yC - 0.04) : (minY - Math.max(0.25, meta.sink || 0.30));

      var aF = meta.isTree ? 0.04 : (meta.cover ? 1.0 : (meta.alignSlope || 0.1));
      var tiltZ = Math.max(-0.55, Math.min(0.55, Math.atan(dxSlope) * aF));
      var tiltX = Math.max(-0.55, Math.min(0.55, -Math.atan(dzSlope) * aF));

      dummy.position.set(x, groundedY, z);
      dummy.rotation.order = "XZY";
      dummy.rotation.set(tiltX, yaw, tiltZ);
      // Escala ESTRICTAMENTE UNIFORME (s, s, s) para todos los árboles (cero árboles estirados!)
      if (meta.isTree) {
        dummy.scale.set(sx, sx, sx);
      } else {
        dummy.scale.set(sx, sy, sz);
      }
      dummy.updateMatrix();
      dummy.rotation.order = "XYZ";
      return true;
    }

    // ========================================================
    // MUESTREO UNIFORME EN TODO EL SPLINE (u = 0.015 .. 0.985)
    // Garantiza cobertura homogénea en km 0, km 2, km 4 y km 6
    // desde 4m hasta 200m a ambos lados sin agotar presupuestos!
    // ========================================================
    // Densidad de vegetación/naturaleza configurada por el jugador (100% = actual completo; 0% = sin vegetación/rocas decorativas!)
    // v5.2 — Vegetación con criterio: los árboles se agrupan en manchas de monte con claros entre medio
    // (ruido de baja frecuencia en el plano del terreno) y respetan la densidad `forest` de cada segmento del tramo.
    // v5.17 — Cobertura vegetal densa y realista al nivel de Finnskogen en TODOS los países!
    var TREE_COVER = {
      finland: 0.92, sweden: 0.90, uk: 0.92, japan: 0.96, usa: 0.92,
      monaco: 0.82, spain: 0.72, germany: 0.76, australia: 0.54, greece: 0.34, argentina: 0.62
    };
    var baseTreeCover = (opts.stageDef && opts.stageDef.deepForest)
      ? 0.97
      : ((opts.stageDef && opts.stageDef.urban)
          ? 0.48
          : ((country && TREE_COVER[country.id] !== undefined) ? TREE_COVER[country.id] : 0.82));
    var standSeed = ((opts.stageDef && opts.stageDef.seed) || 77) * 0.731 + 13.7;
    function standHash(ix, iz) {
      var h = Math.sin(ix * 127.1 + iz * 311.7 + standSeed) * 43758.5453123;
      return h - Math.floor(h);
    }
    function standNoise(x, z) {
      var fx = x / 105.0, fz = z / 105.0;
      var ix = Math.floor(fx), iz = Math.floor(fz);
      var tx = fx - ix, tz = fz - iz;
      tx = tx * tx * (3 - 2 * tx); tz = tz * tz * (3 - 2 * tz);
      var a = standHash(ix, iz), b = standHash(ix + 1, iz), c = standHash(ix, iz + 1), d = standHash(ix + 1, iz + 1);
      var n1 = (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * tz;
      var gx = x / 41.0 + 7.3, gz = z / 41.0 - 3.1;
      var jx = Math.floor(gx), jz = Math.floor(gz);
      var ux = gx - jx, uz = gz - jz;
      var e = standHash(jx + 91, jz), f = standHash(jx + 92, jz), g = standHash(jx + 91, jz + 1), h2 = standHash(jx + 92, jz + 1);
      var n2 = (e + (f - e) * ux) + ((g + (h2 - g) * ux) - (e + (f - e) * ux)) * uz;
      return n1 * 0.72 + n2 * 0.28;
    }
    // Fracción de terreno cubierta por monte en este punto del tramo (0.06 .. 0.97)
    function treeCoverAt(u) {
      return Math.max(0.06, Math.min(0.97, baseTreeCover * getForestFn(u)));
    }
    // ¿Cae este punto dentro de una mancha de monte? (el ruido se reparte ~uniforme entre 0.22 y 0.78)
    function isInsideStand(x, z, u) {
      var rank = (standNoise(x, z) - 0.22) / 0.56;
      return rank < treeCoverAt(u);
    }

    var vegPct = (window.CMR.VisualFX && window.CMR.VisualFX.getVegetationDensity)
      ? window.CMR.VisualFX.getVegetationDensity()
      : 100;
    var vegRatio = Math.max(0, Math.min(1, vegPct / 100));

    if (preset && preset.layers && vegRatio > 0.001) {
      var maxSlopeTree   = preset.maxSlopeTree || 1.22;
      var maxSlopeGround = preset.maxSlopeGround || 1.65;
      var maxSlopeRock   = preset.maxSlopeRock || 2.00;
      var nearBand = preset.nearBand || { min: 3.2,  max: 30.0  };
      var farBand  = preset.farBand  || { min: 30.0, max: 190.0 };
      var palettes = preset.palettes || {};

      for (var li = 0; li < preset.layers.length; li++) {
        var layer = preset.layers[li];
        var bucket = buckets[layer.type];
        var meta = TYPE_META[layer.type];
        if (!bucket || !meta) continue;

        // 4x densidad visual real en laderas escalada linealmente por el slider de Vegetación (100% -> 0%)
        var densityMult = 1.0;
        if (country && country.id === "argentina" && (layer.type === "rockWallStack" || layer.type === "rockOutcrop" || layer.type === "boulder" || layer.type === "smallStones" || layer.type === "pajonal" || layer.type === "bush" || layer.type === "sierraTree")) {
          densityMult = 4.0;
        } else if (country && (country.id === "finland" || country.id === "uk" || country.id === "japan" || country.id === "usa") && (layer.type === "spruce" || layer.type === "birch" || layer.type === "cypress" || layer.type === "medPine" || layer.type === "bush" || layer.type === "fern")) {
          densityMult = 4.0;
        } else if (layer.type === "vineyardRow" || layer.type === "eucalyptus" || layer.type === "jpMaple" || layer.type === "bamboo" || layer.type === "aspen" || layer.type === "oak" || layer.type === "acacia" || layer.type === "heather" || layer.type === "sagebrush") {
          densityMult = 3.4;
        } else if (country && country.id === "sweden" && (layer.type === "bareTree" || layer.type === "snowPine" || layer.type === "snowRock" || layer.type === "snowDrift")) {
          densityMult = 4.0;
        } else if (layer.type === "medPine" || layer.type === "olive" || layer.type === "cypress" || layer.type === "spruce" || layer.type === "rockWallStack" || layer.type === "snowPine" || layer.type === "bareTree" || layer.type === "snowRock" || layer.type === "bush" || layer.type === "fern") {
          densityMult = 3.5;
        } else {
          densityMult = 2.4;
        }
        // Bosques cerrados y países forestales: cubrir también las lomas del fondo sin parches vacíos!
        if (country && (country.id === "finland" || country.id === "uk" || country.id === "japan" || country.id === "usa" || (opts.stageDef && opts.stageDef.deepForest)) && layer.band === "far" && meta.isTree) densityMult *= 1.45;
        // v5.23 / v6.2.41 — En celular: presupuesto compensado por tier (low-end reduce fondo/ground manteniendo borde denso)
        var mobScen = isMobGpu();
        var lowEndScen = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
        if (mobScen) {
          if (lowEndScen) {
            if (layer.band === "far") densityMult *= 0.16;
            else if (!meta.isTree && !meta.isRock) densityMult *= 0.30;
            else densityMult *= 0.44;
          } else {
            if (layer.band === "far") densityMult *= 0.34;
            else if (!meta.isTree && !meta.isRock) densityMult *= 0.42;
            else densityMult *= 0.54;
          }
        }
        var stageLenScale = Math.max(1.0, Math.min(lowEndScen ? 1.45 : (mobScen ? 1.85 : 2.55), (totalLen || 4500) / 4800.0));
        var target = Math.round((layer.targetCount || 200) * densityMult * vegRatio * stageLenScale);
        if (target < 1) continue;
        var avgCluster = (layer.minN + layer.maxN) * 0.5;
        var numClusters = Math.max(4, Math.ceil((target * 1.25) / Math.max(1, avgCluster)));
        var isCircScen = !!(opts.stageDef && (opts.stageDef.isCircuit || opts.stageDef.closed));
        if (isCircScen && layer.band !== "far" && (meta.isTree || meta.isRock)) continue;
        var band = (layer.band === "far") ? farBand : nearBand;
        var pal = palettes[layer.type];
        var addedInLayer = 0;
        var layerMax = Math.round(target * 1.08);

        for (var ci = 0; ci < numClusters; ci++) {
          if (addedInLayer >= layerMax) break;

          // Los árboles buscan una mancha de monte (hasta 6 intentos); el resto se reparte a lo largo de todo el tramo.
          var nd = null, inTun = false, side = 1, latDist = 0, cx = 0, cz = 0;
          var maxTries = meta.isTree ? 6 : 1;
          var placed = false;
          for (var tr = 0; tr < maxTries && !placed; tr++) {
            var uBase = (tr === 0)
              ? 0.005 + ((ci + rand() * 0.90) / numClusters) * 0.990
              : 0.005 + rand() * 0.990;
            var idx = Math.max(2, Math.min(pts.length - 3, Math.floor(uBase * (pts.length - 1))));
            nd = pts[idx];

            inTun = isInTunnelFn(nd.u, 0.016);
            // Sobre el puente no se planta nada pegado al camino; en las cabeceras sí (el cauce ya se excluye aparte)
            var inBr  = isInBridgeFn(nd.u, 0.003);
            if (inBr && layer.band === "near") continue;

            var vSide = getValleyFn(nd.u);
            // Lado al azar (sin alternancia izquierda/derecha que delate el patrón)
            side = (rand() < 0.5) ? 1 : -1;

            // En cornisas con vista al valle, dejar despejados los primeros 18m del lado precipicio para no tapar el lago/mar
            var minEdge = band.min;
            if (vSide !== 0 && side === vSide && layer.band === "near") {
              if (meta.isTree) continue;
              minEdge = Math.max(minEdge, 14.0);
            }
            if (inTun && layer.band === "near") {
              minEdge = Math.max(minEdge, 15.0);
            }

            // Un tercio de los grupos lejanos de árboles sube hasta las lomas del fondo (acotado a 200m en low-end)
            var bandMax = band.max;
            var rFarBand = rand();
            if (meta.isTree && layer.band === "far" && rFarBand < 0.36) bandMax = lowEndScen ? 200.0 : 330.0;
            var bandSpan = Math.max(4.0, bandMax - minEdge);
            var fracLat = (layer.band === "near") ? Math.pow(rand(), 1.08) : Math.pow(rand(), 0.86);
            latDist = roadHW + minEdge + fracLat * bandSpan;
            var alongJitter = (rand() - 0.5) * (layer.band === "near" ? 16.0 : 34.0);

            cx = nd.pos.x + nd.right.x * side * latDist + nd.tan.x * alongJitter;
            cz = nd.pos.z + nd.right.z * side * latDist + nd.tan.z * alongJitter;

            if (meta.isTree && !isInsideStand(cx, cz, nd.u)) continue;
            placed = true;
          }
          if (!placed) continue;

          var countInCluster = layer.minN + Math.floor(rand() * (layer.maxN - layer.minN + 1));
          var cRadius = layer.radius || 10.0;
          var roadYaw = Math.atan2(nd.tan.x, nd.tan.z);

          for (var m = 0; m < countInCluster; m++) {
            if (addedInLayer >= layerMax) break;
            var ang = rand() * 6.283185;
            // En `stackCluster`, compactar más los bloques para que se apilen y superpongan formando paredones reales!
            var distR = Math.pow(rand(), layer.stackCluster ? 1.15 : 0.72) * cRadius;
            var ox = cx + Math.cos(ang) * distR;
            var oz = cz + Math.sin(ang) * distR;

            if (isInRiverFn(ox, oz, meta.isTree ? 2.5 : 1.0)) continue;
            if (!isDryFn(ox, oz, meta.isTree ? 0.55 : 0.25)) continue;

            var sc = (layer.scaleMin + rand() * (layer.scaleMax - layer.scaleMin)) * ((mobScen && meta.isTree) ? 1.12 : 1.0);
            var extraClr = Math.min(5.2, meta.extraClear * Math.min(1.5, sc)) + (inTun ? 6.0 : 0.0);
            if (isTooCloseFn(ox, oz, extraClr)) continue;

            // v5.25 — Prohibido colocar árboles, ramas/hojas, arbustos ni rocas sobre personas, fotógrafos, muros o desvíos!
            var objPad = meta.isTree ? ((meta.footR || 1.2) * sc + 1.45) : ((meta.footR || 0.85) * sc + 0.55);
            if (!chkRoadClr(ox, oz, meta.isTree ? (objPad + 1.2) : objPad)) continue;
            if (isInClearFn(ox, oz, objPad, meta.isTree)) continue;
            if (isInWallFn(ox, oz, meta.isTree ? 2.6 : 1.2)) continue;

            var yaw = meta.followRoadYaw
              ? (roadYaw + Math.PI * 0.5 + (rand() - 0.5) * 0.25)
              : (rand() * 6.283185);
            var sy = meta.isTree ? sc : sc * (layer.stackCluster ? (0.85 + rand() * 0.30) : (0.90 + rand() * 0.20));

            var maxSl = meta.isRock ? maxSlopeRock : (meta.isTree ? maxSlopeTree : maxSlopeGround);
            if (!computeGroundedMatrix(ox, oz, yaw, sc, sy, sc, meta, maxSl)) continue;

            var matClone = dummy.matrix.clone();
            var pickedCol = pickColor(pal);
            bucket.mats.push(matClone);
            bucket.cols.push(pickedCol);
            addedInLayer++;
            if (meta.isRock && layer.type !== "smallStones" && latDist < roadHW + 46.0) {
              rockAnchors.push({ x: ox, z: oz, r: (meta.footR || 1.2) * sc });
            }

            if (meta.isTree && latDist < roadHW + 68.0) {
              registerTreeSpot(ox, dummy.position.y + 5.6 * sc, oz, pickedCol, layer.type, sc);
            }

            if (layer.withMoss && rand() < layer.withMoss) {
              buckets.rockMoss.mats.push(matClone);
              buckets.rockMoss.cols.push(pickColor(palettes.moss || [0x2e5c24]));
            }

            var colItem = null;
            var nearTrackCol = !!(colWorld && meta.colRad > 0 && (layer.collide || latDist < roadHW + 78.0) && !isClearOfRoad(ox, oz, roadHW + 65.0));
            if (nearTrackCol) {
              var cType = meta.colType || (meta.isTree ? "tree" : "rock");
              var colMeta = {
                propType: layer.type,
                isTree: !!meta.isTree,
                isRock: !!meta.isRock,
                scale: sc,
                y: dummy.position.y,
                color: pickedCol,
                countryId: country ? country.id : "finland"
              };
              colItem = colWorld.addCircle(ox, oz, meta.colRad * sc, cType, colMeta);
              // Círculos secundarios para props compuestos (rocas, snowRock, smallStones y troncos caídos)
              var subOffs = null;
              if (layer.type === "rockOutcrop") subOffs = [[1.55, 0.72, 1.30], [-1.35, -0.60, 1.15]];
              else if (layer.type === "rockWallStack") subOffs = [[1.85, 0.55, 1.85], [-1.75, -0.45, 1.70]];
              else if (layer.type === "snowRock") subOffs = [[1.35, 0.42, 1.25], [-1.20, -0.35, 1.15]];
              else if (layer.type === "smallStones") subOffs = [[0.92, 0.48, 0.38], [-0.78, -0.52, 0.34]];
              else if (layer.type === "fallenLog") subOffs = [[1.35, 0.0, 0.48], [-1.35, 0.0, 0.48]];
              if (subOffs) {
                var cY = Math.cos(yaw), sY = Math.sin(yaw);
                for (var so = 0; so < subOffs.length; so++) {
                  var lxS = subOffs[so][0] * sc, lzS = subOffs[so][1] * sc;
                  var wxS = ox + lxS * cY + lzS * sY;
                  var wzS = oz - lxS * sY + lzS * cY;
                  colWorld.addCircle(wxS, wzS, subOffs[so][2] * sc, cType, colMeta);
                }
              }
            }
            bucket.colliders.push(colItem);
          }
        }
      }
    }

    // --------------------------------------------------------
    // INSTANCIADO OPTIMIZADO 60 FPS (Misma densidad 4x + MeshLambertMaterial + Chunking sin pop-in!)
    // --------------------------------------------------------
    var cullChunks = [];
    var weatherColorMeshes = [];
    var weatherSolidMats = [];
    var lambWhiteMat = new THREE.MeshLambertMaterial({ color: 0xffffff });

    function regWeatherObj(obj, kind) {
      if (!obj) return;
      if (obj.isInstancedMesh && obj.instanceColor && obj.instanceColor.array) {
        weatherColorMeshes.push({ inst: obj, orig: new Float32Array(obj.instanceColor.array), kind: kind });
      } else if (obj.children && obj.children.length) {
        for (var ci = 0; ci < obj.children.length; ci++) regWeatherObj(obj.children[ci], kind);
      }
    }
    function makeSolidMat(hex, kind) {
      var m = new THREE.MeshLambertMaterial({ color: hex });
      weatherSolidMats.push({ mat: m, origHex: hex, kind: kind });
      return m;
    }

    function bindSlotsToColliders(bucket, slotMap) {
      if (!bucket || !bucket.colliders || !slotMap) return;
      var n = Math.min(bucket.colliders.length, slotMap.length);
      for (var i = 0; i < n; i++) {
        var ci = bucket.colliders[i];
        var sl = slotMap[i];
        if (!ci || !sl) continue;
        if (!ci.parts) ci.parts = [];
        ci.parts.push(sl);
        if (ci.meta) ci.meta.parts = ci.parts;
      }
    }

    // v6.2.30 — Paso 2: variación de tono extra por instancia en rocas (sin consumir `rand` compartido ni mover colliders)
    (function () {
      var p2ColRand = makeEdgeSeededRng(((stageDef && stageDef.seed) || 77) + 4409);
      var rc = new THREE.Color();
      var rKeys = ["rockWallStack", "rockOutcrop", "boulder", "rock", "snowRock", "smallStones"];
      for (var rki = 0; rki < rKeys.length; rki++) {
        var rkName = rKeys[rki];
        var rb = buckets[rkName];
        if (!rb || !rb.cols || !rb.cols.length) continue;
        var isSnowR = (rkName === "snowRock");
        for (var ri = 0; ri < rb.cols.length; ri++) {
          rc.setHex(rb.cols[ri]);
          var lum = 0.78 + p2ColRand() * 0.42;
          var shift = (p2ColRand() - 0.5) * 0.09;
          var moss = (!isSnowR && country && (country.id === "finland" || country.id === "uk" || country.id === "japan") && p2ColRand() < 0.28) ? 0.05 : 0.0;
          rc.r = Math.max(0.06, Math.min(0.76, rc.r * lum + shift - moss * 0.4));
          rc.g = Math.max(0.06, Math.min(0.74, rc.g * lum + shift * 0.35 + moss));
          rc.b = Math.max(0.06, Math.min(0.74, rc.b * lum - (isSnowR ? -shift * 0.4 : shift * 0.55) - moss * 0.3));
          rb.cols[ri] = rc.getHex();
        }
      }
    })();

    var castTreeSh = !isMobGpu();
    function addDualTree(bucket, woodGeo, woodHex, folGeo) {
      if (!bucket.mats.length) return;
      var wSlots = [], fSlots = [];
      var wInst = makeInstanced(woodGeo, makeSolidMat(woodHex, "wood"), bucket.mats, castTreeSh, false, null, cullChunks, false, wSlots);
      var fInst = makeInstanced(folGeo, lambWhiteMat, bucket.mats, castTreeSh, false, bucket.cols, cullChunks, false, fSlots);
      bindSlotsToColliders(bucket, wSlots);
      bindSlotsToColliders(bucket, fSlots);
      regWeatherObj(fInst, "canopy");
      if (wInst) group.add(wInst);
      if (fInst) group.add(fInst);
    }

    addDualTree(buckets.spruce,     arch.spruceWood,     0x3b2c1e, arch.spruceFoliage);
    addDualTree(buckets.birch,      arch.birchWood,      0xdce1e6, arch.birchFoliage);
    addDualTree(buckets.medPine,    arch.medPineWood,    0x543c2b, arch.medPineFoliage);
    addDualTree(buckets.cypress,    arch.cypressWood,    0x4b3526, arch.cypressFoliage);
    addDualTree(buckets.olive,      arch.oliveWood,      0x5d4c3b, arch.oliveFoliage);
    addDualTree(buckets.sierraTree,  arch.tabaquilloWood, 0x6e472d, arch.tabaquilloFoliage);
    addDualTree(buckets.eucalyptus,  arch.eucWood,        0xc9c2b4, arch.eucFoliage);
    addDualTree(buckets.vineyardRow, arch.vineWood,       0x5a402a, arch.vineFoliage);
    addDualTree(buckets.jpMaple,     arch.jpMapleWood,    0x3a2a24, arch.jpMapleFoliage);
    addDualTree(buckets.bamboo,      arch.bambooWood,     0x4e7c34, arch.bambooFoliage);
    addDualTree(buckets.aspen,       arch.aspenWood,      0xe2e4e6, arch.aspenFoliage);
    addDualTree(buckets.oak,         arch.oakWood,        0x483628, arch.oakFoliage);
    addDualTree(buckets.acacia,      arch.acaciaWood,     0x5b4634, arch.acaciaFoliage);
    addWeatherBucket(arch.hayBale,   buckets.hayBale,     "ground");
    addWeatherBucket(arch.heather,   buckets.heather,     "ground");
    addWeatherBucket(arch.sagebrush, buckets.sagebrush,   "ground");

    function addWeatherBucket(geo, bucket, kind) {
      if (!bucket.mats.length) return;
      var slots = (kind === "rock" || kind === "bark_bare") ? [] : null;
      var castRockSh = !isMobGpu() && (kind === "rock");
      var o = makeInstanced(geo, lambWhiteMat, bucket.mats, castRockSh, false, bucket.cols, cullChunks, kind === "ground", slots);
      if (slots) bindSlotsToColliders(bucket, slots);
      if (o) { regWeatherObj(o, kind); group.add(o); }
    }

    // v5.10 — Las ramas desnudas y troncos se mantienen oscuros en nieve (nunca pintados de blanco!)
    addWeatherBucket(arch.bareTree, buckets.bareTree, "bark_bare");
    if (buckets.snowPine.mats.length) {
      var spFSlots = [], spWSlots = [], spCSlots = [];
      var spF = makeInstanced(arch.snowPineFoliage, lambWhiteMat, buckets.snowPine.mats, false, false, buckets.snowPine.cols, cullChunks, false, spFSlots);
      var spW = makeInstanced(arch.snowPineWood, makeSolidMat(0x261d18, "wood"), buckets.snowPine.mats, false, false, null, cullChunks, false, spWSlots);
      var spC = makeInstanced(arch.snowPineCap, makeSolidMat(0xeaf3fc, "snowcap"), buckets.snowPine.mats, false, false, null, cullChunks, false, spCSlots);
      bindSlotsToColliders(buckets.snowPine, spWSlots);
      bindSlotsToColliders(buckets.snowPine, spFSlots);
      bindSlotsToColliders(buckets.snowPine, spCSlots);
      // Los pinos nevados ya tienen su propia capa blanca (snowPineCap): conservar follaje verde pino oscuro debajo!
      regWeatherObj(spF, "snowpine_foliage");
      group.add(spW, spF, spC);
    }

    addWeatherBucket(arch.rockWallStack, buckets.rockWallStack, "rock");
    addWeatherBucket(arch.rockOutcrop,   buckets.rockOutcrop,   "rock");
    addWeatherBucket(arch.boulder,       buckets.boulder,       "rock");
    addWeatherBucket(arch.rock,          buckets.rock,          "rock");
    addWeatherBucket(arch.rockMoss,      buckets.rockMoss,      "ground");
    addWeatherBucket(arch.smallStones,   buckets.smallStones,   "ground");
    addWeatherBucket(arch.pajonal,       buckets.pajonal,       "ground");
    addWeatherBucket(arch.grassPatch,    buckets.grassPatch,    "ground");
    addWeatherBucket(arch.wildFern,      buckets.fern,          "ground");
    addWeatherBucket(arch.bush,          buckets.bush,          "canopy");
    if (buckets.fallenLog.mats.length) {
      var lgCol = (country && country.id === "sweden") ? 0x3b2e26 : 0x4d3623;
      group.add(makeInstanced(arch.fallenLog, makeSolidMat(lgCol, "wood"), buckets.fallenLog.mats, false, false, null, cullChunks));
    }
    var snowDriftObj = null;
    if (buckets.snowDrift.mats.length) {
      snowDriftObj = makeInstanced(arch.snowDrift, lambWhiteMat, buckets.snowDrift.mats, false, false, buckets.snowDrift.cols, cullChunks);
      if (snowDriftObj) { regWeatherObj(snowDriftObj, "snowdrift"); group.add(snowDriftObj); }
    }
    if (buckets.snowRock.mats.length) {
      var srBSlots = [], srCSlots = [];
      var srBase = makeInstanced(arch.snowRockBase, lambWhiteMat, buckets.snowRock.mats, !isMobGpu(), false, buckets.snowRock.cols, cullChunks, false, srBSlots);
      var srCap  = makeInstanced(arch.snowRockCap, makeSolidMat(0xe6f1fb, "snowcap"), buckets.snowRock.mats, false, false, null, cullChunks, false, srCSlots);
      bindSlotsToColliders(buckets.snowRock, srBSlots);
      bindSlotsToColliders(buckets.snowRock, srCSlots);
      if (srBase) { regWeatherObj(srBase, "rock"); group.add(srBase); }
      if (srCap) group.add(srCap);
    }

    // ========================================================
    // 2B. BORDE DE CARRETERA CONTINUO (Referencias de velocidad!)
    //     - Hitos kilométricos cada 250m (blancos con tope rojo)
    //     - Postes de madera / luz paralelos al camino cada ~34m
    //     - Pircas / muros bajos de piedra discontinuos en curvas!
    // ========================================================
    var isCircRefs = !!(opts.stageDef && (opts.stageDef.isCircuit || opts.stageDef.closed));
    var refCfg = isCircRefs
      ? { posts: false, milestones: false, pircas: false, pircaColor: 0x827b6f }
      : ((preset && preset.roadsideRefs) ? preset.roadsideRefs : { posts: true, milestones: true, pircas: true, pircaColor: 0x827b6f });
    var mileMats = [], roadPostMats = [], pircaMats = [];

    // A) Hitos kilométricos cada 250m exactos sobre la longitud real del tramo
    if (refCfg.milestones) {
      for (var dM = 250; dM < totalLen - 140; dM += 250) {
        var uM = dM / totalLen;
        if (isInTunnelFn(uM, 0.015) || isInBridgeFn(uM, 0.014)) continue;
        var idxM = Math.max(2, Math.min(pts.length - 3, Math.floor(uM * (pts.length - 1))));
        var mnd = pts[idxM];
        var mSide = ((Math.round(dM / 250) % 2) === 0) ? 1 : -1;
        if (getValleyFn(uM) === mSide) mSide = -mSide;
        var mLocHW = mnd.halfWidth || roadHW;
        var mx = mnd.pos.x + mnd.right.x * mSide * (mLocHW + 2.35);
        var mz = mnd.pos.z + mnd.right.z * mSide * (mLocHW + 2.35);
        if (!hasTileFn(mx, mz) || !isClearOfRoad(mx, mz, Math.min(roadHW, mLocHW) + 1.65) || isInOpenFn(uM, mSide) || isInWallFn(mx, mz, 1.15) || isInClearFn(mx, mz, 2.5, false) || !chkRoadClr(mx, mz, 1.2)) continue;
        var my = getElevationAt(mx, mz);
        dummy.position.set(mx, my - 0.25, mz);
        dummy.rotation.set(0, Math.atan2(mnd.tan.x, mnd.tan.z), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mileMats.push(dummy.matrix.clone());
        // v5.40 — Los hitos kilométricos pasan a ser `delineator` derribables (se registran abajo al instanciar)
      }
    }

    // B) Postes de madera / luz paralelos al camino cada ~34m en el lado no-valle
    if (refCfg.posts) {
      var postStepIdx = Math.max(6, Math.round(34.0 / (totalLen / Math.max(1, pts.length))));
      for (var pi = 12; pi < pts.length - 14; pi += postStepIdx) {
        var pnd = pts[pi];
        if (isInTunnelFn(pnd.u, 0.016) || isInBridgeFn(pnd.u, 0.014)) continue;
        var pSide = (getValleyFn(pnd.u) === 1) ? -1 : 1;
        var px = pnd.pos.x + pnd.right.x * pSide * (roadHW + 4.35);
        var pz = pnd.pos.z + pnd.right.z * pSide * (roadHW + 4.35);
        if (!hasTileFn(px, pz) || isTooCloseFn(px, pz, 0.4) || isInRiverFn(px, pz, 1.5) || !isDryFn(px, pz, 0.45) || isInOpenFn(pnd.u, pSide) || isInWallFn(px, pz, 1.2) || isInClearFn(px, pz, 2.2, false) || !chkRoadClr(px, pz, 1.5)) continue;
        var py = getElevationAt(px, pz);
        dummy.position.set(px, py - 0.35, pz);
        dummy.rotation.set(0, Math.atan2(pnd.tan.x, pnd.tan.z) + Math.PI * 0.5, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        roadPostMats.push(dummy.matrix.clone());
        if (colWorld) colWorld.addCircle(px, pz, 0.30, "post");
      }
    }

    // C) Pircas / muros bajos de piedra discontinuos en curvas (lado interior/exterior seguro!)
    if (refCfg.pircas) {
      for (var wi = 14; wi < pts.length - 16; wi += 2) {
        var wnd = pts[wi];
        if (isInTunnelFn(wnd.u, 0.015) || isInBridgeFn(wnd.u, 0.014)) continue;
        var isStoneWallCountry = (country && (country.id === "uk" || country.id === "spain" || country.id === "greece" || country.id === "germany"));
        if (!isStoneWallCountry && Math.abs(wnd.curvature) < 0.055) continue;
        // En Gales/España/Grecia/Alemania: cercas de piedra largas a lo largo de la campiña y viñedos!
        if (Math.floor(wi / (isStoneWallCountry ? 10 : 6)) % (isStoneWallCountry ? 3 : 2) === 1) continue;
        var wSide = (wnd.curvature > 0) ? 1 : -1;
        if (getValleyFn(wnd.u) === wSide) wSide = -wSide;
        if (getValleyFn(wnd.u) === wSide) continue;
        var wx = wnd.pos.x + wnd.right.x * wSide * (roadHW + 3.25);
        var wz = wnd.pos.z + wnd.right.z * wSide * (roadHW + 3.25);
        if (!hasTileFn(wx, wz) || isTooCloseFn(wx, wz, 0.1) || isInRiverFn(wx, wz, 2.0) || !isDryFn(wx, wz, 0.45) || isInWallFn(wx, wz, 1.4) || isInClearFn(wx, wz, 1.4, false) || !chkRoadClr(wx, wz, 1.5)) continue;
        var wy = Math.min(getElevationAt(wx, wz), getElevationAt(wx + 1.2, wz), getElevationAt(wx - 1.2, wz), getElevationAt(wx, wz + 1.2), getElevationAt(wx, wz - 1.2));
        dummy.position.set(wx, wy - 0.25, wz);
        dummy.rotation.set(0, Math.atan2(wnd.tan.x, wnd.tan.z), 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        pircaMats.push(dummy.matrix.clone());
        if (colWorld) {
          if (colWorld.addSegment) {
            colWorld.addSegment(wx - wnd.tan.x * 2.15, wz - wnd.tan.z * 2.15, wx + wnd.tan.x * 2.15, wz + wnd.tan.z * 2.15, 0.56, "stonewall");
          } else {
            colWorld.addCircle(wx, wz, 0.72, "stonewall");
          }
        }
      }
    }

    if (mileMats.length > 0) {
      var mbInst = makeInstanced(arch.milestoneBody, new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 }), mileMats, false, true);
      var mcInst = makeInstanced(arch.milestoneCap,  new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.55 }), mileMats, false, false);
      group.add(mbInst, mcInst);
      if (colWorld && colWorld.addBreakable && mbInst && mcInst) {
        for (var mki = 0; mki < mileMats.length; mki++) {
          var eMk = mileMats[mki].elements;
          colWorld.addBreakable({
            x: eMk[12], y: eMk[13] + 0.25, z: eMk[14], radius: 0.34, type: "delineator",
            parts: [{ mesh: mbInst, index: mki }, { mesh: mcInst, index: mki }]
          });
        }
      }
    }
    if (roadPostMats.length > 0) {
      var postMat = new THREE.MeshStandardMaterial({ color: 0x5c4632, roughness: 0.92 });
      weatherSolidMats.push({ mat: postMat, origHex: 0x5c4632, kind: "wood" });
      group.add(makeInstanced(arch.roadPost, postMat, roadPostMats, false, true));
    }
    if (pircaMats.length > 0) {
      var pircaOrigHex = refCfg.pircaColor || 0x827b6f;
      var pircaMat = new THREE.MeshStandardMaterial({ color: pircaOrigHex, roughness: 0.94, flatShading: true });
      weatherSolidMats.push({ mat: pircaMat, origHex: pircaOrigHex, kind: "rock" });
      group.add(makeInstanced(arch.pirca, pircaMat, pircaMats, false, true));
    }

    // --------------------------------------------------------
    // 3. Farolas Alpinas con Halo Luminoso
    // --------------------------------------------------------
    var lampMats = [], bulbMats = [];
    activeLampSprites = [];
    var glowMat = new THREE.SpriteMaterial({
      map: getLampGlowTexture(), color: 0xfff0c8, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    activeLampGlowMat = glowMat;

    var lampStep = Math.max(24, Math.round(pts.length / 24));
    for (var l = 14; !isCircRefs && l < pts.length - 14; l += lampStep) {
      var ln = pts[l];
      if (isInTunnelFn(ln.u, 0.015) || isInBridgeFn(ln.u, 0.010)) continue;
      var lSide = (ln.curvature >= 0) ? -1 : 1;
      var lx = ln.pos.x + ln.right.x * lSide * (roadHW + 2.4);
      var lz = ln.pos.z + ln.right.z * lSide * (roadHW + 2.4);
      if (!hasTileFn(lx, lz) || !isClearOfRoad(lx, lz, roadHW + 1.8) || isInOpenFn(ln.u, lSide) || isInClearFn(lx, lz, 2.8, false) || isInWallFn(lx, lz, 1.4) || !chkRoadClr(lx, lz, 1.8)) continue;
      var ly = getElevationAt(lx, lz) - 0.28;
      var aimYaw = Math.atan2(-ln.right.x * lSide, -ln.right.z * lSide) - Math.PI / 2;

      dummy.position.set(lx, ly, lz); dummy.rotation.set(0, aimYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      lampMats.push(dummy.matrix.clone());
      if (colWorld) colWorld.addCircle(lx, lz, 0.28, "post");

      var headX = lx - ln.right.x * lSide * 1.65;
      var headZ = lz - ln.right.z * lSide * 1.65;
      var headY = ly + 6.42;
      dummy.position.set(headX, headY, headZ); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      bulbMats.push(dummy.matrix.clone());

      var sprite = new THREE.Sprite(glowMat);
      sprite.position.set(headX, headY - 0.08, headZ);
      sprite.scale.set(2.1, 2.1, 1);
      activeLampSprites.push(sprite);
      group.add(sprite);
    }

    var lpInst = makeInstanced(arch.lampPole, new THREE.MeshStandardMaterial({ color: 0x2a303a, roughness: 0.55, metalness: 0.5 }), lampMats, false, false);
    var lbInst = makeInstanced(new THREE.BoxGeometry(0.42, 0.12, 0.22), new THREE.MeshBasicMaterial({ color: 0xfff8dc }), bulbMats, false, false);
    if (lpInst) group.add(lpInst);
    if (lbInst) group.add(lbInst);

    // --------------------------------------------------------
    // 4. Marcadores Amarillos de Control/Sector
    // --------------------------------------------------------
    var markerBoardMats = [], markerPostMats = [];
    var markStep = Math.max(36, Math.round(pts.length / 18));
    for (var m = 18; !isCircRefs && m < pts.length - 12; m += markStep) {
      var mn = pts[m];
      if (isInTunnelFn(mn.u, 0.015) || isInBridgeFn(mn.u, 0.010)) continue;
      for (var ms = -1; ms <= 1; ms += 2) {
        var mx = mn.pos.x + mn.right.x * ms * (roadHW + 1.75);
        var mz = mn.pos.z + mn.right.z * ms * (roadHW + 1.75);
        if (!hasTileFn(mx, mz) || !isClearOfRoad(mx, mz, roadHW + 1.25)) continue;
        var my = getElevationAt(mx, mz) - 0.25;
        var mYaw = Math.atan2(mn.tan.x, mn.tan.z);

        dummy.position.set(mx, my + 0.36, mz); dummy.rotation.set(0, mYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        markerPostMats.push(dummy.matrix.clone());
        dummy.position.set(mx, my + 1.08, mz); dummy.updateMatrix();
        markerBoardMats.push(dummy.matrix.clone());
      }
    }
    var mpInst = makeInstanced(new THREE.CylinderGeometry(0.05, 0.055, 0.76, 5), new THREE.MeshStandardMaterial({ color: 0x3b424d, metalness: 0.5, roughness: 0.5 }), markerPostMats, false, false);
    var mInst  = makeInstanced(new THREE.BoxGeometry(0.92, 0.92, 0.10), new THREE.MeshStandardMaterial({ map: getRallyMarkerTexture(), roughness: 0.45 }), markerBoardMats, false, false);
    if (mpInst) group.add(mpInst);
    if (mInst) group.add(mInst);
    if (colWorld && colWorld.addBreakable && mpInst && mInst) {
      for (var ymi = 0; ymi < markerPostMats.length; ymi++) {
        var eYm = markerPostMats[ymi].elements;
        colWorld.addBreakable({
          x: eYm[12], y: eYm[13] - 0.11, z: eYm[14], radius: 0.44, type: "sign",
          parts: [{ mesh: mpInst, index: ymi }, { mesh: mInst, index: ymi }]
        });
      }
    }

    // --------------------------------------------------------
    // 5. Carpas de Asistencia WRC cerca de Largada y Meta
    // --------------------------------------------------------
    var tentPoleMats = [], tentRoofMatsRed = [], tentRoofMatsBlue = [];
    var sIdx0 = (opts.startIdx !== undefined) ? opts.startIdx : 4;
    var fIdx0 = (opts.finishIdx !== undefined) ? opts.finishIdx : (pts.length - 10);
    var tentIndices = [Math.max(2, sIdx0 - 8), Math.max(4, sIdx0 - 3), Math.min(pts.length - 4, fIdx0 + 5), Math.min(pts.length - 2, fIdx0 + 12)];
    for (var ti = 0; !isCircRefs && ti < tentIndices.length; ti++) {
      var tn = pts[Math.max(0, Math.min(pts.length - 1, tentIndices[ti]))];
      var tSide = (ti % 2 === 0) ? 1 : -1;
      var ttx = tn.pos.x + tn.right.x * tSide * (roadHW + 7.2);
      var ttz = tn.pos.z + tn.right.z * tSide * (roadHW + 7.2);
      if (!hasTileFn(ttx, ttz) || !hasTileFn(ttx + 2.0, ttz) || !hasTileFn(ttx - 2.0, ttz) || !hasTileFn(ttx, ttz + 2.0) || !hasTileFn(ttx, ttz - 2.0) || !isClearOfRoad(ttx, ttz, roadHW + 5.2)) continue;
      var tty = Math.min(getElevationAt(ttx, ttz), getElevationAt(ttx + 2.0, ttz), getElevationAt(ttx - 2.0, ttz), getElevationAt(ttx, ttz + 2.0), getElevationAt(ttx, ttz - 2.0)) - 0.25;
      dummy.position.set(ttx, tty, ttz); dummy.rotation.set(0, Math.atan2(tn.tan.x, tn.tan.z), 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      tentPoleMats.push(dummy.matrix.clone());
      if (ti % 2 === 0) tentRoofMatsRed.push(dummy.matrix.clone());
      else tentRoofMatsBlue.push(dummy.matrix.clone());
    }
    var tpInst = makeInstanced(arch.tentPoles, new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.6, roughness: 0.4 }), tentPoleMats, false, false);
    var trInst = makeInstanced(arch.tentRoof, new THREE.MeshStandardMaterial({ color: 0xd82828, roughness: 0.65 }), tentRoofMatsRed, false, true);
    var tbInst = makeInstanced(arch.tentRoof, new THREE.MeshStandardMaterial({ color: 0x1652b8, roughness: 0.65 }), tentRoofMatsBlue, false, true);
    if (tpInst) group.add(tpInst);
    if (trInst) group.add(trInst);
    if (tbInst) group.add(tbInst);

    // --------------------------------------------------------
    // 6. v6.2.29 — Paso 1 revisado: Franja densa de borde 3D low-poly
    //    - Matas 3D low-poly con `lambWhiteMat` (sin textura ni alphaTest).
    //    - Color mezclado con `country.terrainTint` + paleta del bioma.
    //    - Cobertura continua con `edgePatchNoise` (sin huecos de 20–100 m ni corte de `isInRoadOpening`).
    //    - RNG propio con semilla (NO consume `rand` ni `pickColor` compartidos). Sin colliders.
    //    - Chunks propios de 80 m (180 m PC / 75 m móvil / 105 m split). Tope suave en maratón (> 10 km).
    // --------------------------------------------------------
    var edgeMats = [];
    var edgeCols = [];
    var edgeChunkCount = 0;
    var rockTuftCount = 0;
    var isEdgeLowEndMob = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var isEdgeMob = isMobGpu();
    var edgeQualId = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";

    if (!isCircRefs && pts && pts.length >= 4 && vegRatio > 0.001) {
      var isInRbtFn    = opts.isInRoundabout || function () { return false; };
      var isNearRbtFn  = opts.isNearRoundabout || function () { return false; };
      var cIdEdge      = country ? country.id : "";
      var pIdEdge      = preset ? preset.id : "";
      var edgePalettes = (preset && preset.palettes) ? preset.palettes : {};
      var terrainTintE = (country && Array.isArray(country.terrainTint) && country.terrainTint.length >= 3)
        ? country.terrainTint
        : null;

      // Paleta de borde según bioma/país (sin cargar de tonos oscuros de `bush`)
      var edgePal = [];
      function pushPal(arr, weight) {
        if (!arr || !arr.length) return;
        for (var pw = 0; pw < (weight || 1); pw++) {
          for (var pi2 = 0; pi2 < arr.length; pi2++) edgePal.push(arr[pi2]);
        }
      }
      var isSnowEdge = (cIdEdge === "sweden" || pIdEdge === "winter_snow" || pIdEdge === "deep_boreal_woods" ||
        pIdEdge === "alpine_night" || (country && country.surface === "snow") || weatherId === "snowfall");
      var isAridEdge = (cIdEdge === "argentina" || cIdEdge === "greece" || cIdEdge === "italy" ||
        cIdEdge === "portugal" || cIdEdge === "australia" || pIdEdge === "rocky_sierra" ||
        pIdEdge === "greece_arid" || pIdEdge === "australia_outback");

      if (isSnowEdge) {
        pushPal(edgePalettes.snowDrift, 3);
        pushPal(edgePalettes.grassPatch, 2);
      } else if (isAridEdge) {
        pushPal(edgePalettes.pajonal, 3);
        pushPal(edgePalettes.grassPatch, 2);
        pushPal(edgePalettes.sagebrush, 1);
      } else if (cIdEdge === "uk" || pIdEdge === "uk_wales_forest") {
        pushPal(edgePalettes.grassPatch, 3);
        pushPal(edgePalettes.fern, 2);
        pushPal(edgePalettes.heather, 1);
      } else if (cIdEdge === "usa" || pIdEdge === "usa_pine_forest") {
        pushPal(edgePalettes.grassPatch, 3);
        pushPal(edgePalettes.sagebrush, 2);
        pushPal(edgePalettes.fern, 1);
      } else {
        pushPal(edgePalettes.grassPatch, 3);
        pushPal(edgePalettes.fern, 2);
      }
      if (!edgePal.length) edgePal = [0x6e8540, 0x8a9648, 0x5c7838, 0x9c9850];

      // 4,5 matas/m/lado en HIGH (PC), escalado por perfil, slider, móvil y tramos urbanos
      var edgeQualMult  = (edgeQualId === "ULTRA") ? 1.15 : (edgeQualId === "HIGH" ? 1.0 : (edgeQualId === "MEDIUM" ? 0.85 : 0.70));
      var edgeMobMult   = isEdgeMob ? (isEdgeLowEndMob ? 0.28 : 0.50) : 1.0;
      var edgeUrbanMult = (stageDef && stageDef.urban) ? 0.25 : 1.0;
      var tuftsPerMSide = 4.5 * vegRatio * edgeQualMult * edgeMobMult * edgeUrbanMult;

      // Tope suave en TODOS los tramos en móvil (y en maratón > 10 km en PC): reduce densidad uniformemente sin cortar antes de meta
      var edgeStartDist = totalLen * 0.010;
      var edgeEndDist   = totalLen * 0.990;
      var edgeUsableLen = Math.max(0, edgeEndDist - edgeStartDist);
      var edgeMaxCap    = isEdgeMob ? (isEdgeLowEndMob ? 8500 : 18000) : 55000;
      if ((isEdgeMob || totalLen > 10000.0) && tuftsPerMSide > 0) {
        var estPlaced = edgeUsableLen * 2.0 * tuftsPerMSide * 0.80;
        if (estPlaced > edgeMaxCap) {
          tuftsPerMSide *= (edgeMaxCap / estPlaced);
        }
      }

      if (tuftsPerMSide >= 0.08 && edgeUsableLen > 20.0) {
        var edgeSeed = (stageDef && stageDef.seed) || 77;
        var eRand = makeEdgeSeededRng(edgeSeed + 9187);
        var eNoiseSeed = edgeSeed * 0.731 + 31.4;
        var eCol = new THREE.Color();
        var eTintBlend = isSnowEdge ? 0.42 : (isAridEdge ? 0.45 : 0.54);
        var eDummy = new THREE.Object3D();
        eDummy.rotation.order = "XZY";

        var stepM = Math.max(0.14, 1.0 / tuftsPerMSide);
        var maxEdgeSlope = (preset && preset.maxSlopeGround) ? preset.maxSlopeGround : 1.65;
        var pCursor = 0;
        var lastPtIdx = pts.length - 1;
        var hardEdgeCap = (isEdgeMob || totalLen > 10000.0) ? edgeMaxCap : 120000;

        for (var ed = edgeStartDist; ed < edgeEndDist && edgeMats.length < hardEdgeCap; ed += stepM) {
          while (pCursor < lastPtIdx - 1 && (pts[pCursor + 1].dist || 0) < ed) {
            pCursor++;
          }
          var pa = pts[pCursor];
          var pb = pts[pCursor + 1];
          var dA = pa.dist || 0;
          var dB = pb.dist || (dA + 1);
          var segSpan = Math.max(0.001, dB - dA);
          var fBase = (ed - dA) / segSpan;
          if (fBase < 0) fBase = 0; else if (fBase > 1) fBase = 1;

          var uBase = pa.u + (pb.u - pa.u) * fBase;
          if (isInTunnelFn(uBase, 0.006) || isInBridgeFn(uBase, 0.004) || isInRbtFn(uBase, 0.006)) continue;

          var cxR = pa.pos.x + (pb.pos.x - pa.pos.x) * fBase;
          var czR = pa.pos.z + (pb.pos.z - pa.pos.z) * fBase;
          var rxR = pa.right.x + (pb.right.x - pa.right.x) * fBase;
          var rzR = pa.right.z + (pb.right.z - pa.right.z) * fBase;
          var rLen = Math.hypot(rxR, rzR) || 1.0;
          rxR /= rLen; rzR /= rLen;
          var txR = pa.tan.x + (pb.tan.x - pa.tan.x) * fBase;
          var tzR = pa.tan.z + (pb.tan.z - pa.tan.z) * fBase;
          var tLen = Math.hypot(txR, tzR) || 1.0;
          txR /= tLen; tzR /= tLen;
          var locHW = (pa.halfWidth || roadHW) + ((pb.halfWidth || roadHW) - (pa.halfWidth || roadHW)) * fBase;
          var safeClrHW = Math.min(locHW, roadHW);

          for (var es = -1; es <= 1; es += 2) {
            if (edgeMats.length >= hardEdgeCap) break;

            var alongJit = (eRand() - 0.5) * stepM * 0.90;
            // Concentrado más cerca del borde en low-end móvil (0.35..6.35m) para mantener aspecto denso pegado a la pista
            var latOff = isEdgeLowEndMob
              ? (0.35 + Math.pow(eRand(), 2.2) * 6.0)
              : (0.35 + Math.pow(eRand(), 1.95) * 8.65);
            var ox = cxR + txR * alongJit + rxR * es * (locHW + latOff);
            var oz = czR + tzR * alongJit + rzR * es * (locHW + latOff);

            // Modulación suave de densidad (48%–100%) con micro-claros chicos, sin vaciar tramos largos
            var patchN = edgePatchNoise(ox, oz, eNoiseSeed);
            if (patchN < 0.14 || eRand() > (0.48 + 0.52 * patchN)) continue;

            if (!hasTileFn(ox, oz)) continue;
            if (!isClearOfRoad(ox, oz, safeClrHW + 0.32)) continue;
            if (!chkRoadClr(ox, oz, 0.35)) continue;
            if (isNearRbtFn(ox, oz, 1.8)) continue;
            if (isInClearFn(ox, oz, 0.45, false)) continue;
            if (isInWallFn(ox, oz, 0.65)) continue;
            if (isInRiverFn(ox, oz, 0.9)) continue;
            if (!isDryFn(ox, oz, 0.14)) continue;

            var yC = getElevationAt(ox, oz);
            var yPx = getElevationAt(ox + 0.5, oz);
            var yPz = getElevationAt(ox, oz + 0.5);
            var dxSl = (yPx - yC) * 2.0;
            var dzSl = (yPz - yC) * 2.0;
            var slMag = Math.hypot(dxSl, dzSl);
            if (slMag > maxEdgeSlope) continue;

            var sc = 0.70 + eRand() * 0.80;
            var edgeH = (latOff < 1.35) ? (0.62 + ((latOff - 0.35) / 1.0) * 0.38) : 1.0;
            var sy = sc * edgeH * (0.85 + eRand() * 0.30);
            var sinkE = 0.03 + Math.max(0, slMag - 0.55) * 0.08;

            var tZ = Math.max(-0.62, Math.min(0.62, Math.atan(dxSl)));
            var tX = Math.max(-0.62, Math.min(0.62, -Math.atan(dzSl)));
            eDummy.position.set(ox, yC - sinkE, oz);
            eDummy.rotation.set(tX, eRand() * 6.283185, tZ);
            eDummy.scale.set(sc, sy, sc);
            eDummy.updateMatrix();
            edgeMats.push(eDummy.matrix.clone());

            eCol.setHex(edgePal[Math.floor(eRand() * edgePal.length)]);
            if (terrainTintE) {
              var invB = 1.0 - eTintBlend;
              eCol.r = eCol.r * invB + terrainTintE[0] * eTintBlend;
              eCol.g = eCol.g * invB + terrainTintE[1] * eTintBlend;
              eCol.b = eCol.b * invB + terrainTintE[2] * eTintBlend;
            }
            var lumE = 0.90 + eRand() * 0.26;
            var warmE = (eRand() - 0.5) * 0.06;
            eCol.r = Math.max(0, Math.min(1, eCol.r * lumE + warmE));
            eCol.g = Math.max(0, Math.min(1, eCol.g * lumE + warmE * 0.35));
            eCol.b = Math.max(0, Math.min(1, eCol.b * lumE - warmE * 0.45));
            edgeCols.push(eCol.getHex());
          }
        }

        // v6.2.30 — Paso 2B: matas 3D low-poly alrededor de la base de las rocas (<= 46 m del camino, sin colisión)
        if (rockAnchors.length > 0 && tuftsPerMSide >= 0.08) {
          var rockTuftCap = isEdgeMob ? (isEdgeLowEndMob ? 1500 : 3800) : 12000;
          var rtPerRockBase = isEdgeMob ? (isEdgeLowEndMob ? 1.0 : 2.0) : (edgeQualId === "ULTRA" ? 5.2 : (edgeQualId === "HIGH" ? 4.4 : 3.2));
          rtPerRockBase *= vegRatio;
          var rtRand = makeEdgeSeededRng(edgeSeed + 14057);
          for (var rai = 0; rai < rockAnchors.length && rockTuftCount < rockTuftCap; rai++) {
            var ra = rockAnchors[rai];
            var nRt = Math.max(1, Math.min(7, Math.round(rtPerRockBase * (0.65 + ra.r * 0.25))));
            var baseAng = rtRand() * 6.283185;
            for (var rti = 0; rti < nRt && rockTuftCount < rockTuftCap; rti++) {
              var angR = baseAng + (rti / nRt) * 6.283185 + (rtRand() - 0.5) * 0.55;
              var radR = ra.r * (0.76 + rtRand() * 0.48);
              var rtx = ra.x + Math.cos(angR) * radR;
              var rtz = ra.z + Math.sin(angR) * radR;
              if (!hasTileFn(rtx, rtz)) continue;
              if (!isClearOfRoad(rtx, rtz, roadHW + 0.35)) continue;
              if (!chkRoadClr(rtx, rtz, 0.35)) continue;
              if (isInClearFn(rtx, rtz, 0.40, false)) continue;
              if (isInRiverFn(rtx, rtz, 0.8)) continue;
              if (!isDryFn(rtx, rtz, 0.14)) continue;

              var ryC = getElevationAt(rtx, rtz);
              var ryPx = getElevationAt(rtx + 0.5, rtz);
              var ryPz = getElevationAt(rtx, rtz + 0.5);
              var rdxSl = (ryPx - ryC) * 2.0;
              var rdzSl = (ryPz - ryC) * 2.0;
              var rSl = Math.hypot(rdxSl, rdzSl);
              if (rSl > maxEdgeSlope) continue;

              var rsc = 0.72 + rtRand() * 0.78;
              var rsy = rsc * (0.85 + rtRand() * 0.32);
              eDummy.position.set(rtx, ryC - (0.04 + Math.max(0, rSl - 0.55) * 0.08), rtz);
              eDummy.rotation.set(
                Math.max(-0.62, Math.min(0.62, -Math.atan(rdzSl))),
                rtRand() * 6.283185,
                Math.max(-0.62, Math.min(0.62, Math.atan(rdxSl)))
              );
              eDummy.scale.set(rsc, rsy, rsc);
              eDummy.updateMatrix();
              edgeMats.push(eDummy.matrix.clone());

              eCol.setHex(edgePal[Math.floor(rtRand() * edgePal.length)]);
              if (terrainTintE) {
                var invBR = 1.0 - eTintBlend;
                eCol.r = eCol.r * invBR + terrainTintE[0] * eTintBlend;
                eCol.g = eCol.g * invBR + terrainTintE[1] * eTintBlend;
                eCol.b = eCol.b * invBR + terrainTintE[2] * eTintBlend;
              }
              // Levemente más oscuro (~7%) para oclusión ambiental pegada a la roca
              var rLum = 0.84 + rtRand() * 0.24;
              eCol.r = Math.max(0, Math.min(1, eCol.r * rLum));
              eCol.g = Math.max(0, Math.min(1, eCol.g * rLum));
              eCol.b = Math.max(0, Math.min(1, eCol.b * rLum));
              edgeCols.push(eCol.getHex());
              rockTuftCount++;
            }
          }
        }

        if (edgeMats.length > 0) {
          var edgeGeo = createEdgeGrassGeo(isEdgeMob || edgeQualId === "LOW");
          var chunksBeforeEdge = cullChunks.length;
          var edgeInst = makeInstanced(edgeGeo, lambWhiteMat, edgeMats, false, false, edgeCols, cullChunks, true, null, {
            chunkSize: 80.0,
            chunkThreshold: 1,
            spherePad: 4.0,
            customDistPc: 180.0,
            customDistMob: isEdgeLowEndMob ? 58.0 : 75.0,
            customDistSplit: 105.0
          });
          edgeChunkCount = cullChunks.length - chunksBeforeEdge;
          if (edgeInst) {
            regWeatherObj(edgeInst, "ground");
            group.add(edgeInst);
          }
        }
      }
    }

    // --------------------------------------------------------
    // 7. v6.2.30 — Paso 2C: Árboles en crestas y laderas lejanas (> 40 m, sin colisión)
    //    - En Finlandia, Suecia y Gales: paredes densas de pinos altos y estrechos.
    //    - RNG propio con semilla (NO consume `rand` compartido). Chunks de 320 m, sin sombras.
    // --------------------------------------------------------
    var ridgeTreeCount = 0;
    var ridgeChunkCount = 0;
    if (!isCircRefs && pts && pts.length >= 6 && vegRatio > 0.001 && !(stageDef && stageDef.urban)) {
      var rCId = country ? country.id : "";
      var isPineWall = (rCId === "finland" || rCId === "sweden" || rCId === "uk");
      var isAridRidge = (rCId === "argentina" || rCId === "greece" || rCId === "italy" || rCId === "australia");
      var rPalettes = (preset && preset.palettes) ? preset.palettes : {};

      var rQualMult = (edgeQualId === "ULTRA") ? 1.20 : (edgeQualId === "HIGH" ? 1.0 : (edgeQualId === "MEDIUM" ? 0.72 : 0.42));
      var rMobMult  = isEdgeMob ? (isEdgeLowEndMob ? 0.14 : 0.38) : 1.0;
      var rLenScale = Math.max(1.0, Math.min(isEdgeMob ? 1.50 : 2.10, (totalLen || 4500) / 4800.0));
      var rBaseTarget = isPineWall ? 1850 : (isAridRidge ? 380 : 920);
      var rTarget = Math.round(rBaseTarget * vegRatio * rQualMult * rMobMult * rLenScale);
      if (isEdgeLowEndMob && rTarget > 280) rTarget = 280;

      if (rTarget >= 12) {
        var rRand = makeEdgeSeededRng(((stageDef && stageDef.seed) || 77) + 27449);
        var rDummy = new THREE.Object3D();
        rDummy.rotation.order = "XZY";
        var rCol = new THREE.Color();
        var rMats = [];
        var rCols = [];

        var rFolPal = null;
        var rWoodHex = 0x3b2c1e;
        var rUseTallPine = isPineWall || rCId === "usa" || rCId === "monaco";
        if (rCId === "sweden") {
          rFolPal = rPalettes.snowPine || [0x1c3527, 0x172d21, 0x243f30];
          rWoodHex = 0x261d18;
        } else if (rUseTallPine) {
          rFolPal = rPalettes.spruce || rPalettes.medPine || rPalettes.snowPine || [0x15361b, 0x1c4422, 0x235229, 0x112d16];
          rWoodHex = 0x34261a;
        } else if (rCId === "argentina") {
          rFolPal = rPalettes.sierraTree || [0x475c2a, 0x596b34, 0x3c4d24];
          rWoodHex = 0x5e3e28;
        } else if (rCId === "greece" || rCId === "italy" || rCId === "japan") {
          rFolPal = rPalettes.cypress || [0x1d381d, 0x244224, 0x162e18];
          rWoodHex = 0x453123;
        } else if (rCId === "portugal" || rCId === "australia") {
          rFolPal = rPalettes.eucalyptus || [0x4c6b48, 0x5d7a52, 0x3e5c3e];
          rWoodHex = 0xb5ae9f;
        } else if (rCId === "spain") {
          rFolPal = rPalettes.medPine || [0x294d21, 0x345d28, 0x21421b];
          rWoodHex = 0x4f3827;
        } else {
          rFolPal = rPalettes.spruce || rPalettes.oak || [0x15361b, 0x235229, 0x285622];
          rWoodHex = 0x3b2c1e;
        }

        var rMaxSlope = ((preset && preset.maxSlopeTree) ? preset.maxSlopeTree : 1.22) * 1.18;
        var rAttempts = Math.round(rTarget * (isAridRidge ? 7.5 : 4.2));
        var rLastIdx = pts.length - 1;

        for (var rAt = 0; rAt < rAttempts && rMats.length < rTarget; rAt++) {
          var uR = 0.01 + rRand() * 0.98;
          var pIdxR = Math.max(1, Math.min(rLastIdx - 1, Math.floor(uR * rLastIdx)));
          var ndR = pts[pIdxR];
          var sideR = (rRand() < 0.5) ? -1 : 1;
          var latR = 42.0 + Math.pow(rRand(), isPineWall ? 1.15 : 0.95) * 136.0;
          var rx = ndR.pos.x + ndR.right.x * sideR * (roadHW + latR) + ndR.tan.x * ((rRand() - 0.5) * 18.0);
          var rz = ndR.pos.z + ndR.right.z * sideR * (roadHW + latR) + ndR.tan.z * ((rRand() - 0.5) * 18.0);

          if (!hasTileFn(rx, rz)) continue;
          if (!isClearOfRoad(rx, rz, roadHW + 40.0)) continue;
          if (!chkRoadClr(rx, rz, 4.0)) continue;
          if (isInRiverFn(rx, rz, 4.0)) continue;
          if (!isDryFn(rx, rz, 0.8)) continue;
          if (isInClearFn(rx, rz, 4.5, true)) continue;

          var yC = getElevationAt(rx, rz);
          var yN = getElevationAt(rx, rz - 14.0);
          var yS = getElevationAt(rx, rz + 14.0);
          var yE = getElevationAt(rx + 14.0, rz);
          var yW = getElevationAt(rx - 14.0, rz);
          var dxR = (yE - yW) / 28.0;
          var dzR = (yS - yN) / 28.0;
          var slR = Math.hypot(dxR, dzR);
          if (slR > rMaxSlope) continue;

          // Preferir crestas (yC > promedio local) y laderas elevadas sobre la ruta
          var ridgeScore = yC - (yN + yS + yE + yW) * 0.25;
          var relHR = yC - ndR.pos.y;
          var keepProb;
          if (isPineWall) {
            keepProb = (ridgeScore > 0.15) ? 0.96 : (relHR > 1.0 ? 0.82 : 0.52);
          } else if (isAridRidge) {
            if (relHR < 1.5 && ridgeScore < 0.25) continue;
            keepProb = (ridgeScore > 0.55) ? 0.85 : (ridgeScore > 0.15 ? 0.48 : 0.18);
          } else {
            keepProb = (ridgeScore > 0.25) ? 0.90 : (relHR > 1.5 ? 0.65 : 0.30);
          }
          if (rRand() > keepProb) continue;

          var snR = standNoise(rx, rz);
          if (!isPineWall && snR < (isAridRidge ? 0.46 : 0.34) && ridgeScore < 0.6) continue;

          var sxR, syR;
          if (isPineWall) {
            sxR = 0.82 + rRand() * 0.52;
            syR = sxR * (1.08 + rRand() * 0.42) * ((isEdgeMob) ? 1.10 : 1.0);
          } else {
            sxR = (isAridRidge ? 0.78 : 0.95) + rRand() * 0.55;
            syR = sxR * (0.95 + rRand() * 0.25);
          }

          var sinkR = 0.65 + slR * 0.55;
          rDummy.position.set(rx, yC - sinkR, rz);
          rDummy.rotation.set(
            Math.max(-0.07, Math.min(0.07, -Math.atan(dzR) * 0.08)),
            rRand() * 6.283185,
            Math.max(-0.07, Math.min(0.07, Math.atan(dxR) * 0.08))
          );
          rDummy.scale.set(sxR, syR, sxR);
          rDummy.updateMatrix();
          rMats.push(rDummy.matrix.clone());

          rCol.setHex(rFolPal[Math.floor(rRand() * rFolPal.length)]);
          var rLumT = 0.86 + rRand() * 0.28;
          rCol.r = Math.max(0, Math.min(1, rCol.r * rLumT));
          rCol.g = Math.max(0, Math.min(1, rCol.g * rLumT));
          rCol.b = Math.max(0, Math.min(1, rCol.b * rLumT));
          rCols.push(rCol.getHex());
        }

        if (rMats.length > 0) {
          ridgeTreeCount = rMats.length;
          var rChunksBefore = cullChunks.length;
          var rWoodGeo, rFolGeo, rCapGeo = null;
          if (rUseTallPine) {
            var tpPack = createTallPineGeo(isEdgeMob || edgeQualId === "LOW", rCId === "sweden");
            rWoodGeo = tpPack.wood;
            rFolGeo = tpPack.foliage;
            rCapGeo = tpPack.cap;
          } else if (rCId === "argentina") {
            rWoodGeo = arch.tabaquilloWood; rFolGeo = arch.tabaquilloFoliage;
          } else if (rCId === "greece" || rCId === "italy" || rCId === "japan") {
            rWoodGeo = arch.cypressWood; rFolGeo = arch.cypressFoliage;
          } else if (rCId === "portugal" || rCId === "australia") {
            rWoodGeo = arch.eucWood; rFolGeo = arch.eucFoliage;
          } else if (rCId === "spain") {
            rWoodGeo = arch.medPineWood; rFolGeo = arch.medPineFoliage;
          } else {
            rWoodGeo = arch.spruceWood; rFolGeo = arch.spruceFoliage;
          }

          var rwInst = makeInstanced(rWoodGeo, makeSolidMat(rWoodHex, "wood"), rMats, false, false, null, cullChunks, false, null);
          var rfInst = makeInstanced(rFolGeo, lambWhiteMat, rMats, false, false, rCols, cullChunks, false, null);
          if (rwInst) group.add(rwInst);
          if (rfInst) { regWeatherObj(rfInst, rCId === "sweden" ? "snowpine_foliage" : "canopy"); group.add(rfInst); }
          if (rCapGeo) {
            var rcInst = makeInstanced(rCapGeo, makeSolidMat(0xeaf3fc, "snowcap"), rMats, false, false, null, cullChunks, false, null);
            if (rcInst) group.add(rcInst);
          }
          ridgeChunkCount = cullChunks.length - rChunksBefore;
        }
      }
    }

    var totalProps = mileMats.length + roadPostMats.length + pircaMats.length + edgeMats.length + ridgeTreeCount;
    for (var bk in buckets) totalProps += buckets[bk].mats.length;
    console.log("[CMR BiomeScenery] Bioma='" + (preset ? preset.id : "fallback") + "' | Instancias=" + totalProps + " (borde=" + (edgeMats.length - rockTuftCount) + ", matasRoca=" + rockTuftCount + ", crestas=" + ridgeTreeCount + ") | Chunks seguros=" + cullChunks.length + " (borde80m=" + edgeChunkCount + ", crestas320m=" + ridgeChunkCount + ")");

    var cullTick = 0;
    var _cullFrustum = new THREE.Frustum();
    var _cullProjMat = new THREE.Matrix4();
    var _cullFrustum2 = new THREE.Frustum();
    var _cullProjMat2 = new THREE.Matrix4();
    var appliedSceneryWeather = null;
    function applySceneryWeather(wId) {
      var mode = (wId === "snowfall") ? "snow" : ((wId === "rain") ? "rain" : "dry");
      if (appliedSceneryWeather === mode) return;
      appliedSceneryWeather = mode;

      for (var wi = 0; wi < weatherColorMeshes.length; wi++) {
        var rec = weatherColorMeshes[wi];
        var arr = rec.inst.instanceColor.array;
        var orig = rec.orig;
        var len = arr.length;
        if (mode === "dry") {
          arr.set(orig);
        } else if (mode === "snow") {
          // v5.10 — Realismo invernal: suelo/pajonal cubierto de nieve, pero ramas secas (bark_bare),
          // troncos (wood) y follaje bajo capucha de pino (snowpine_foliage) mantienen su color oscuro natural!
          var sm = (rec.kind === "ground") ? 0.92
            : (rec.kind === "snowdrift" ? 0.96
            : (rec.kind === "canopy" ? 0.40
            : (rec.kind === "rock" ? 0.38
            : (rec.kind === "snowpine_foliage" ? 0.12
            : (rec.kind === "bark_bare" ? 0.04 : 0.06)))));
          var invS = 1.0 - sm;
          for (var j = 0; j < len; j += 3) {
            arr[j]     = orig[j]     * invS + 0.91 * sm;
            arr[j + 1] = orig[j + 1] * invS + 0.94 * sm;
            arr[j + 2] = orig[j + 2] * invS + 0.99 * sm;
          }
        } else {
          var mm = (rec.kind === "snowdrift") ? 0.78
            : (rec.kind === "ground" ? 0.64
            : (rec.kind === "rock" ? 0.44 : 0.30));
          var invM = 1.0 - mm;
          var tr = (rec.kind === "canopy") ? 0.12 : 0.25;
          var tg = (rec.kind === "canopy") ? 0.16 : 0.18;
          var tb = (rec.kind === "canopy") ? 0.10 : 0.12;
          for (var k = 0; k < len; k += 3) {
            arr[k]     = orig[k]     * invM + tr * mm;
            arr[k + 1] = orig[k + 1] * invM + tg * mm;
            arr[k + 2] = orig[k + 2] * invM + tb * mm;
          }
        }
        rec.inst.instanceColor.needsUpdate = true;
      }

      if (snowDriftObj) {
        snowDriftObj.visible = (mode !== "rain");
      }

      var tmpC = new THREE.Color();
      var snowC = new THREE.Color(0xeaf3fc);
      var mudC  = new THREE.Color(0x4a3826);
      for (var si = 0; si < weatherSolidMats.length; si++) {
        var smRec = weatherSolidMats[si];
        tmpC.setHex(smRec.origHex);
        if (mode === "snow" && smRec.kind !== "snowcap") {
          // Troncos y postes de madera se mantienen oscuros en nieve (0.06); rocas/pircas con escarcha moderada (0.38)
          tmpC.lerp(snowC, smRec.kind === "rock" ? 0.38 : 0.06);
        } else if (mode === "rain") {
          tmpC.lerp(mudC, smRec.kind === "snowcap" ? 0.76 : (smRec.kind === "rock" ? 0.42 : 0.36));
        }
        smRec.mat.color.copy(tmpC);
        smRec.mat.needsUpdate = true;
      }
    }

    return {
      biomeId: preset ? preset.id : "fallback",
      totalInstances: totalProps,
      edgeGrassInstances: edgeMats.length - rockTuftCount,
      rockTuftInstances: rockTuftCount,
      ridgeTreeInstances: ridgeTreeCount,
      edgeGrassChunks: edgeChunkCount,
      ridgeTreeChunks: ridgeChunkCount,
      chunkCount: cullChunks.length,
      setWeather: applySceneryWeather,
      update: function (phys) {
        if (!phys || !cullChunks.length) return;
        cullTick++;
        // Actualizar cada 3 frames (~20 Hz) para respuesta instantánea al girar cámara sin costo CPU
        if (cullTick % 3 !== 0) return;
        var maxDist = (window.CMR.VisualFX && window.CMR.VisualFX.getSceneryDistance) ? window.CMR.VisualFX.getSceneryDistance() : 720;
        if (window.CMR.VisualFX && window.CMR.VisualFX.getCullRadius) {
          maxDist = Math.min(maxDist, window.CMR.VisualFX.getCullRadius() - 18);
        }

        var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var cam = (engCtx && engCtx.camera) ? engCtx.camera : null;
        var isSplitS = !!(engCtx && engCtx.isSplitScreen && engCtx.isSplitScreen() && engCtx.physics2);
        var cam2 = isSplitS ? engCtx.camera2 : null;
        var freeCam = !!(engCtx && ((engCtx.isPhotoMode && engCtx.isPhotoMode()) || (engCtx.isReplayMode && engCtx.isReplayMode())));
        var useFrustum = !!(cam && !freeCam);
        if (useFrustum) {
          cam.updateMatrixWorld();
          _cullProjMat.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
          _cullFrustum.setFromProjectionMatrix(_cullProjMat);
          if (isSplitS && cam2) {
            cam2.updateMatrixWorld();
            _cullProjMat2.multiplyMatrices(cam2.projectionMatrix, cam2.matrixWorldInverse);
            _cullFrustum2.setFromProjectionMatrix(_cullProjMat2);
          }
        }

        if (isSplitS) maxDist = Math.min(maxDist, 420);
        var px = phys.pos.x, pz = phys.pos.z;
        var p2x = isSplitS ? engCtx.physics2.pos.x : px;
        var p2z = isSplitS ? engCtx.physics2.pos.z : pz;
        var mobNow = isMobGpu();
        var camIdNow = (engCtx && engCtx.camRig && engCtx.camRig.getMode) ? engCtx.camRig.getMode().id : "chase";
        var nearSafeR = isSplitS ? 90.0 : ((mobNow && camIdNow !== "cockpit") ? 75.0 : 165.0);
        var bScen = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("sceneryDist") || maxDist) : maxDist;
        var bGrass = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("grassDist") || 165) : 165;
        var bProp = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("propSmallDist") || 240) : 240;
        var bFarAdv = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("farAdverse") || maxDist) : maxDist;
        var wCurS = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
        var isAdvS = !!(wCurS && (wCurS.time === "night" || wCurS.precip !== "none" || wCurS.cond === "fog" || wCurS.cond === "storm"));
        var shCastDist = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("shadowCasterDist") || 0) : 65;
        if (mobNow) shCastDist = 0;
        for (var ci = 0; ci < cullChunks.length; ci++) {
          var ck = cullChunks[ci];
          var ddx = ck.cx - px, ddz = ck.cz - pz;
          var d2 = ddx * ddx + ddz * ddz;
          if (isSplitS) {
            var ddx2 = ck.cx - p2x, ddz2 = ck.cz - p2z;
            var d2_2 = ddx2 * ddx2 + ddz2 * ddz2;
            if (d2_2 < d2) d2 = d2_2;
          }
          var effMaxD;
          if (ck.customDistPc) {
            effMaxD = Math.min(isSplitS ? ck.customDistSplit : (mobNow ? ck.customDistMob : ck.customDistPc), bProp);
            if (ck.isGround && bGrass < effMaxD) effMaxD = bGrass;
          } else if (ck.isGround) {
            effMaxD = isSplitS ? Math.min(bGrass, 120.0) : (mobNow ? Math.min(bGrass, 150.0) : bGrass);
          } else {
            effMaxD = Math.min(maxDist, bScen);
          }
          if (isAdvS) effMaxD = Math.min(effMaxD, bFarAdv - 10);
          var ckSafeR = ck.customDistPc ? 28.0 : nearSafeR;
          var lim = effMaxD + ck.rad;
          if (d2 >= lim * lim) {
            ck.mesh.visible = false;
            if (ck.baseCast) ck.mesh.castShadow = false;
          } else if (useFrustum && d2 > (ckSafeR + ck.rad) * (ckSafeR + ck.rad)) {
            var inF = _cullFrustum.intersectsSphere(ck.sphere);
            if (!inF && isSplitS && cam2) inF = _cullFrustum2.intersectsSphere(ck.sphere);
            ck.mesh.visible = inF;
            if (ck.baseCast) {
              var shLim = shCastDist + ck.rad;
              ck.mesh.castShadow = inF && shCastDist > 0 && d2 <= shLim * shLim;
            }
          } else {
            ck.mesh.visible = true;
            if (ck.baseCast) {
              var shLimN = shCastDist + ck.rad;
              ck.mesh.castShadow = shCastDist > 0 && d2 <= shLimN * shLimN;
            }
          }
        }
      },
      cullForCamera: function (camO) {
        if (!camO || !cullChunks || !cullChunks.length) return;
        var bScenO = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("sceneryDist") || 640) : 640;
        var bGrassO = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("grassDist") || 190) : 190;
        var bPropO = (window.CMR.Perf && window.CMR.Perf.budget) ? (window.CMR.Perf.budget("propSmallDist") || 280) : 280;
        var cxO = camO.position.x, czO = camO.position.z;
        for (var oi = 0; oi < cullChunks.length; oi++) {
          var ckO = cullChunks[oi];
          var ddxO = ckO.cx - cxO, ddzO = ckO.cz - czO;
          var d2O = ddxO * ddxO + ddzO * ddzO;
          var effO = ckO.customDistPc ? Math.min(ckO.customDistPc, bPropO) : (ckO.isGround ? bGrassO : bScenO);
          var limO = effO + ckO.rad;
          ckO.mesh.visible = (d2O < limO * limO);
        }
      }
    };
  }

  function populateProvingGroundHD(group, pts, roadHW, findNearestGlobal, getElevationAt) {
    var vegPctPG = (window.CMR.VisualFX && window.CMR.VisualFX.getVegetationDensity)
      ? window.CMR.VisualFX.getVegetationDensity()
      : 100;
    var pgCount = Math.round(480 * Math.max(0, Math.min(1, vegPctPG / 100)));
    if (pgCount <= 0) return;
    var arch = buildArchetypes();
    var dummy = new THREE.Object3D();
    var greenMats = [], birchMats = [], snowMats = [];
    for (var t = 0; t < pgCount; t++) {
      var tx = -340 + Math.random() * 820;
      var tz = -290 + Math.random() * 860;
      var n = findNearestGlobal(tx, tz);
      if (n.dist > roadHW + 5.5 && n.dist < 160) {
        var ty = getElevationAt(tx, tz, n);
        var sc = 0.75 + Math.random() * 0.70;
        dummy.position.set(tx, ty - 0.25, tz);
        dummy.rotation.set(0, Math.random() * 6.28, 0);
        dummy.scale.set(sc, sc, sc);
        dummy.updateMatrix();
        if (n.node.surface === "snow") snowMats.push(dummy.matrix.clone());
        else if (Math.random() < 0.72) greenMats.push(dummy.matrix.clone());
        else birchMats.push(dummy.matrix.clone());
        if (window.CMR.CollisionWorld && window.CMR.CollisionWorld.addCircle && n.dist < roadHW + 85) {
          window.CMR.CollisionWorld.addCircle(tx, tz, 0.38 * sc, "tree");
        }
      }
    }
    var g1 = makeInstanced(arch.spruceWood, new THREE.MeshStandardMaterial({ color: 0x3b2c1e, roughness: 0.95 }), greenMats, false, false);
    var g2 = makeInstanced(arch.spruceFoliage, new THREE.MeshStandardMaterial({ color: 0x1d3c23, roughness: 0.92, flatShading: true }), greenMats, false, true);
    var b1 = makeInstanced(arch.birchWood, new THREE.MeshStandardMaterial({ color: 0xd9dde2, roughness: 0.86 }), birchMats, false, false);
    var b2 = makeInstanced(arch.birchFoliage, new THREE.MeshStandardMaterial({ color: 0x4f7c34, roughness: 0.90, flatShading: true }), birchMats, false, true);
    var s1 = makeInstanced(arch.bareTree, new THREE.MeshStandardMaterial({ color: 0x241d19, roughness: 0.95 }), snowMats, false, true);
    [g1, g2, b1, b2, s1].forEach(function (m) { if (m) group.add(m); });
  }

  var brakeTexCache = {};
  function getBrakeBoardTexture(meters) {
    if (brakeTexCache[meters]) return brakeTexCache[meters];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 192;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f4f6fa"; ctx.fillRect(0, 0, 128, 192);
    ctx.strokeStyle = "#161920"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 120, 184);
    var bars = meters >= 300 ? 3 : (meters >= 200 ? 2 : 1);
    ctx.fillStyle = "#e02424";
    for (var b = 0; b < bars; b++) {
      var y0 = 18 + b * 28;
      ctx.beginPath(); ctx.moveTo(14, y0 + 14); ctx.lineTo(114, y0); ctx.lineTo(114, y0 + 16); ctx.lineTo(14, y0 + 30); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#11141a"; ctx.font = "900 46px Arial, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(String(meters), 64, 148);
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    brakeTexCache[meters] = tex;
    return tex;
  }

  function buildBrakingBoards(group, pts, totalLength, paceNotes, roadHW, getElevationAt, isClearOfRoad, isInTunnelFn, isInBridgeFn, opts) {
    if (!paceNotes || !paceNotes.length) return;
    opts = opts || {};
    var isInWallFn = opts.isInWallZone || null;
    var isInRbFn   = opts.isInRoundabout || null;
    var isInOpenFn = opts.isInRoadOpening || null;
    var hasTileFn  = opts.hasTerrainTileAt || null;
    var chkRoadClr = opts.checkRoadClearance || null;
    var postMatrices = [];
    var boardByDist = { 300: [], 200: [], 100: [], 50: [] };
    var dummy = new THREE.Object3D();

    for (var i = 0; i < paceNotes.length; i++) {
      var note = paceNotes[i];
      if (note.severity !== 1 && note.severity !== 2 && note.severity !== 3) continue;
      var dists = (note.severity === 1) ? [300, 200, 100, 50] : [300, 200, 100];

      for (var d = 0; d < dists.length; d++) {
        var mDist = dists[d];
        var targetDist = note.dist - mDist;
        if (targetDist < 85) continue;
        var u = targetDist / totalLength;
        if (u <= 0.02 || u >= 0.96) continue;
        if (isInTunnelFn && isInTunnelFn(u, 0.014)) continue;
        if (isInBridgeFn && isInBridgeFn(u, 0.010)) continue;

        var idx = Math.max(1, Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))));
        var nd = pts[idx];
        var side = (note.dir === "right") ? -1 : 1;
        if (isInRbFn && isInRbFn(u, 0.025)) continue;
        if (isInOpenFn && isInOpenFn(u, side)) continue;
        var locHWb = nd.halfWidth || roadHW;
        var bx = nd.pos.x + nd.right.x * side * (locHWb + 2.05);
        var bz = nd.pos.z + nd.right.z * side * (locHWb + 2.05);
        if (hasTileFn && !hasTileFn(bx, bz)) continue;
        if (!isClearOfRoad(bx, bz, Math.min(roadHW, locHWb) + 1.40)) continue;
        if (isInWallFn && isInWallFn(bx, bz, 1.25)) continue;
        if (chkRoadClr && !chkRoadClr(bx, bz, 1.2)) continue;

        var by = getElevationAt(bx, bz) - 0.22;
        var bYaw = Math.atan2(nd.tan.x, nd.tan.z) + Math.PI;

        dummy.position.set(bx, by + 0.52, bz); dummy.rotation.set(0, bYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        postMatrices.push(dummy.matrix.clone());
        dummy.position.set(bx, by + 1.34, bz); dummy.updateMatrix();
        boardByDist[mDist].push(dummy.matrix.clone());
      }
    }

    var pInst = makeInstanced(new THREE.CylinderGeometry(0.05, 0.05, 1.85, 5), new THREE.MeshStandardMaterial({ color: 0x454c57, metalness: 0.5, roughness: 0.5 }), postMatrices, false, false);
    if (pInst) group.add(pInst);

    var boardGeo = new THREE.BoxGeometry(0.78, 1.14, 0.06);
    var keys = [300, 200, 100, 50];
    for (var k = 0; k < keys.length; k++) {
      var km = keys[k];
      if (!boardByDist[km].length) continue;
      var bInst = makeInstanced(boardGeo, new THREE.MeshStandardMaterial({ map: getBrakeBoardTexture(km), roughness: 0.4 }), boardByDist[km], false, false);
      if (bInst) group.add(bInst);
    }
  }

  function updateLampGlow(opacity, scale) {
    if (activeLampGlowMat) activeLampGlowMat.opacity = (opacity !== undefined) ? opacity : 0.25;
    var s = (scale !== undefined) ? scale : 2.2;
    for (var i = 0; i < activeLampSprites.length; i++) {
      activeLampSprites[i].scale.set(s, s, 1);
    }
  }

  window.CMR.SceneryHD = {
    buildDetailedGuardrails: buildDetailedGuardrails,
    buildBrakingBoards: buildBrakingBoards,
    populateStageHD: populateStageHD,
    populateProvingGroundHD: populateProvingGroundHD,
    updateLampGlow: updateLampGlow,
    findNearbyTrees: findNearbyTrees
  };
})();
