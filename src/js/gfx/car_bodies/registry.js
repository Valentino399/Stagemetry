/* ==========================================================
   STAGEMETRY v6.2.16 — Per-Car Isolated Bodywork Registry
   Cada vehículo tiene su propia definición de carrocería, cabina
   exacta de 4 esquinas (cero pilares/techos sueltos) y builder
   de detalles 3D aislado.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var BODIES = {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }

  function register(id, def) {
    if (!id || !def) return;
    BODIES[String(id)] = def;
  }

  function get(id) {
    return BODIES[String(id || "")] || null;
  }

  function sampleProfileY(profile, z, fallback) {
    if (!Array.isArray(profile) || profile.length < 2) return { y: fallback || 0, ny: 1.0 };
    var best = -1e9;
    var bestNy = 1.0;
    for (var i = 0; i < profile.length; i++) {
      var a = profile[i];
      var b = profile[(i + 1) % profile.length];
      var z0 = Math.min(a[0], b[0]);
      var z1 = Math.max(a[0], b[0]);
      if (z < z0 - 1e-4 || z > z1 + 1e-4) continue;
      var y, ny = 1.0;
      if (z1 - z0 < 1e-5) {
        y = Math.max(a[1], b[1]);
      } else {
        var t = clamp((z - a[0]) / (b[0] - a[0]), 0, 1);
        y = a[1] + (b[1] - a[1]) * t;
        ny = Math.abs(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
      }
      if (y > best) { best = y; bestNy = ny; }
    }
    return { y: (best > -1e8) ? best : (fallback || 0), ny: bestNy };
  }

  function sampleHoodPt(d, x, zRaw, lift) {
    var bev = d.frontBevel || 0.052;
    var s = sampleProfileY(d.frontProfile, zRaw, d.sillTopY);
    var y = s.y + bev * Math.max(0.78, s.ny);
    var minY = d.floorY - bev;
    var maxY = d.sillTopY + bev;
    var spanY = Math.max(0.05, maxY - minY);
    var absXN = clamp(Math.abs(x) / Math.max(0.1, d.halfW), 0, 1);
    var yN = clamp((y - minY) / spanY, 0, 1);
    var crownMin = d.crownMinFront !== undefined ? d.crownMinFront : 0.56;
    if (d.crownFront && yN > crownMin) {
      y += d.crownFront * (1.0 - absXN * absXN) * ((yN - crownMin) / Math.max(0.05, 1.0 - crownMin));
    }
    var zOut = zRaw;
    if (d.noseStartZ !== undefined && zRaw > d.noseStartZ) {
      var nt = clamp((zRaw - d.noseStartZ) / Math.max(0.08, d.noseEndZ - d.noseStartZ), 0, 1);
      if (d.noseDrop && yN > 0.55) {
        y -= d.noseDrop * (absXN * absXN) * nt * ((yN - 0.55) / 0.45);
      }
      zOut -= (d.noseCurve || 0) * (absXN * absXN) * nt;
    }
    return [x, y + (lift || 0), zOut];
  }

  function sampleDeckPt(d, x, zRaw, lift) {
    var bev = d.rearBevel || 0.052;
    var s = sampleProfileY(d.rearProfile, zRaw, d.sillTopY);
    var y = s.y + bev * Math.max(0.78, s.ny);
    var minY = d.floorY - bev;
    var maxY = d.sillTopY + bev + 0.08;
    var spanY = Math.max(0.05, maxY - minY);
    var absXN = clamp(Math.abs(x) / Math.max(0.1, d.halfW), 0, 1);
    var yN = clamp((y - minY) / spanY, 0, 1);
    var crownMin = 0.58;
    if (d.crownRear && yN > crownMin) {
      y += d.crownRear * (1.0 - absXN * absXN) * ((yN - crownMin) / (1.0 - crownMin));
    }
    var zOut = zRaw;
    if (d.tailStartZ !== undefined && zRaw < d.tailStartZ) {
      var tt = clamp((d.tailStartZ - zRaw) / Math.max(0.08, d.tailStartZ - d.tailEndZ), 0, 1);
      zOut += (d.tailCurve || 0) * (absXN * absXN) * tt;
    }
    return [x, y + (lift || 0), zOut];
  }

  function sampleNoseZ(d, x) {
    var absXN = clamp(Math.abs(x) / Math.max(0.1, d.halfW), 0, 1);
    return (d.fz + 0.145) - (d.noseCurve || 0) * (absXN * absXN);
  }

  function sampleRearZ(d, x) {
    var absXN = clamp(Math.abs(x) / Math.max(0.1, d.halfW), 0, 1);
    return (d.rz - 0.135) + (d.tailCurve || 0) * (absXN * absXN);
  }

  // Muestrea la Z exterior exacta (con bevel) de un perfil 2D [z, y] en altura `y`
  function sampleProfileFaceZ(profile, bevel, y, isFront) {
    if (!Array.isArray(profile) || profile.length < 2) return 0;
    var bev = bevel || 0;
    var best = isFront ? -1e9 : 1e9;
    var n = profile.length;
    for (var i = 0; i < n; i++) {
      var a = profile[i];
      var b = profile[(i + 1) % n];
      var y0 = Math.min(a[1], b[1]);
      var y1 = Math.max(a[1], b[1]);
      if (y < y0 - 1e-4 || y > y1 + 1e-4) continue;
      var z, nz = 1.0;
      if (y1 - y0 < 1e-5) {
        z = isFront ? Math.max(a[0], b[0]) : Math.min(a[0], b[0]);
      } else {
        var t = clamp((y - a[1]) / (b[1] - a[1]), 0, 1);
        z = a[0] + (b[0] - a[0]) * t;
        nz = Math.abs(b[1] - a[1]) / Math.max(1e-5, Math.hypot(b[0] - a[0], b[1] - a[1]));
      }
      var zOut = isFront ? (z + bev * nz) : (z - bev * nz);
      if (isFront ? (zOut > best) : (zOut < best)) best = zOut;
    }
    return best;
  }

  // Evalúa un punto [x, y, z] exactamente sobre la cara frontal/trasera de `buildSculptedExtrude`
  function evalSculptedFace(opts, xBase, y, pushOut) {
    var isFront = !!opts.isFront;
    var zRaw = sampleProfileFaceZ(opts.profile, opts.bevel || 0, y, isFront);
    var refHW = Math.max(0.05, opts.refHalfW || 0.9);
    var absXN = clamp(Math.abs(xBase) / refHW, 0, 1);
    var xMult = 1.0;

    if (opts.tumble && opts.maxY !== undefined && opts.minY !== undefined) {
      var spanY = Math.max(0.05, opts.maxY - opts.minY);
      var yN = clamp((y - opts.minY) / spanY, 0, 1);
      var tStart = opts.tumbleStart !== undefined ? opts.tumbleStart : 0.38;
      if (yN > tStart) {
        var tY = (yN - tStart) / Math.max(0.05, 1.0 - tStart);
        xMult *= (1.0 - opts.tumble * Math.pow(tY, 1.35));
      }
    }

    var z = zRaw;
    if (isFront && opts.startZ !== undefined && zRaw > opts.startZ) {
      var nzDen = Math.max(0.08, (opts.endZ !== undefined ? opts.endZ : (zRaw + 0.05)) - opts.startZ);
      var nt = clamp((zRaw - opts.startZ) / nzDen, 0, 1);
      if (opts.taper) xMult *= (1.0 - opts.taper * nt * nt);
      if (opts.curveZ) z -= opts.curveZ * (absXN * absXN) * nt;
    } else if (!isFront && opts.startZ !== undefined && zRaw < opts.startZ) {
      var tzDen = Math.max(0.08, opts.startZ - (opts.endZ !== undefined ? opts.endZ : (zRaw - 0.05)));
      var tt = clamp((opts.startZ - zRaw) / tzDen, 0, 1);
      if (opts.taper) xMult *= (1.0 - opts.taper * tt * tt);
      if (opts.curveZ) z += opts.curveZ * (absXN * absXN) * tt;
    }

    var push = pushOut !== undefined ? pushOut : 0.006;
    z += isFront ? push : -push;
    return [xBase * xMult, y, z];
  }

  // Construye un parche curvado adherido 1:1 al perfil y taper real de `buildSculptedExtrude` (CERO flotación!)
  function buildSculptedFacePatch(opts, mat, parent) {
    var nx = opts.nx || 16;
    var ny = opts.ny || 10;
    var isFront = !!opts.isFront;
    var hw = opts.halfSpan || ((opts.refHalfW || 0.9) - (opts.bevel || 0.032) * 1.15);
    var yMin = opts.yMin, yMax = opts.yMax;
    var push = opts.push !== undefined ? opts.push : 0.006;
    var pos = [], uvs = [], idx = [];

    for (var iy = 0; iy <= ny; iy++) {
      var tv = iy / ny;
      var y = yMin + (yMax - yMin) * tv;
      for (var ix = 0; ix <= nx; ix++) {
        var tu = ix / nx;
        // Mirando desde adelante (+Z hacia -Z): izquierda del observador es -X (derecho del auto).
        // Mirando desde atrás (-Z hacia +Z): izquierda del observador es +X (izquierdo del auto).
        var xBase = isFront ? (-hw + 2 * hw * tu) : (hw - 2 * hw * tu);
        var pt = evalSculptedFace(opts, xBase, y, push);
        pos.push(pt[0], pt[1], pt[2]);
        uvs.push(tu, tv);
      }
    }
    var stride = nx + 1;
    for (var j = 0; j < ny; j++) {
      for (var i = 0; i < nx; i++) {
        var a = j * stride + i;
        var b = a + 1;
        var c = a + stride;
        var e = c + 1;
        // Winding verificado: (+X) x (+Y) = +Z en frente; (-X) x (+Y) = -Z atrás
        idx.push(a, b, c, b, e, c);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, mat);
    if (parent) parent.add(m);
    return m;
  }

  // Orienta un decal exactamente sobre la cara exterior de un pilar creado por `addExactPillar`
  function placePillarDecal(mesh, sideSign, pBotX, yBot, zBot, pTopX, yTop, zTop, pillarWX, outPad) {
    var vA = new THREE.Vector3(sideSign * pBotX, yBot, zBot);
    var vB = new THREE.Vector3(sideSign * pTopX, yTop, zTop);
    var up = new THREE.Vector3().subVectors(vB, vA).normalize();
    var outHint = new THREE.Vector3(sideSign, 0, 0);
    var right = new THREE.Vector3().crossVectors(up, outHint).normalize();
    var normal = new THREE.Vector3().crossVectors(right, up).normalize();
    var basis = new THREE.Matrix4().makeBasis(right, up, normal);
    mesh.quaternion.setFromRotationMatrix(basis);
    mesh.position.addVectors(vA, vB).multiplyScalar(0.5);
    mesh.position.addScaledVector(normal, (pillarWX || 0.064) * 0.5 + (outPad !== undefined ? outPad : 0.005));
    return vA.distanceTo(vB);
  }

  function bodyHalfAt(d, z) {
    var hw = d.halfW;
    if (d.noseStartZ !== undefined && z > d.noseStartZ) {
      var nt = clamp((z - d.noseStartZ) / Math.max(0.08, d.noseEndZ - d.noseStartZ), 0, 1);
      hw *= (1.0 - (d.noseTaper || 0) * nt * nt);
    } else if (d.tailStartZ !== undefined && z < d.tailStartZ) {
      var tt = clamp((d.tailStartZ - z) / Math.max(0.08, d.tailStartZ - d.tailEndZ), 0, 1);
      hw *= (1.0 - (d.tailTaper || 0) * tt * tt);
    }
    return hw;
  }

  function bodyHalfAtY(d, z, y) {
    var hw = bodyHalfAt(d, z);
    var bev = d.frontBevel || 0.052;
    var minY = d.floorY - bev;
    var maxY = d.sillTopY + bev;
    var yN = clamp((y - minY) / Math.max(0.05, maxY - minY), 0, 1);
    var tStart = 0.38;
    if (d.bodyTumble && yN > tStart) {
      var tY = (yN - tStart) / (1.0 - tStart);
      hw *= (1.0 - d.bodyTumble * Math.pow(tY, 1.35));
    }
    return hw;
  }

  function buildHoodPatch(d, xHalfFn, zBack, zFront, nx, nz, liftFn, mat, parent) {
    var pos = [], uvs = [], idx = [];
    for (var iz = 0; iz <= nz; iz++) {
      var tz = iz / nz;
      var zr = zBack + (zFront - zBack) * tz;
      var hw = xHalfFn(tz);
      for (var ix = 0; ix <= nx; ix++) {
        var tx = ix / nx;
        var x = -hw + 2 * hw * tx;
        var lift = liftFn ? liftFn(tx, tz, x) : 0.008;
        var pt = sampleHoodPt(d, x, zr, lift);
        pos.push(pt[0], pt[1], pt[2]);
        uvs.push(tx, tz);
      }
    }
    var stride = nx + 1;
    for (var j = 0; j < nz; j++) {
      for (var i = 0; i < nx; i++) {
        var a = j * stride + i;
        var b = a + 1;
        var c = a + stride;
        var e = c + 1;
        // Winding (+Z) x (+X) = +Y para que la normal apunte hacia arriba (visible desde afuera!)
        idx.push(a, c, b, b, c, e);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, mat);
    if (parent) parent.add(m);
    return m;
  }

  function addFlushHoodVent(d, x, z, w, len, mat, parent, slats, slatMat) {
    var pB = sampleHoodPt(d, x, z - len * 0.5, 0.006);
    var pF = sampleHoodPt(d, x, z + len * 0.5, 0.006);
    var slope = -Math.atan2(pF[1] - pB[1], pF[2] - pB[2]);
    var realLen = Math.hypot(pF[2] - pB[2], pF[1] - pB[1]);
    var g = new THREE.Group();
    g.position.set(x, (pB[1] + pF[1]) * 0.5, (pB[2] + pF[2]) * 0.5);
    g.rotation.x = slope;
    var base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, realLen), mat);
    g.add(base);
    if (slats && slats > 0) {
      var sm = slatMat || mat;
      for (var i = 0; i < slats; i++) {
        var lz = -realLen * 0.36 + (i / Math.max(1, slats - 1)) * realLen * 0.72;
        var sl = new THREE.Mesh(new THREE.BoxGeometry(w - 0.016, 0.008, realLen * 0.14), sm);
        sl.position.set(0, 0.006, lz);
        sl.rotation.x = 0.32;
        g.add(sl);
      }
    }
    if (parent) parent.add(g);
    return g;
  }

  function addHoodPins(d, xOff, zOff, chromeMat, darkMat, parent) {
    var z = d.fz - (zOff || 0.22);
    for (var s = -1; s <= 1; s += 2) {
      var p = sampleHoodPt(d, s * xOff, z, 0.008);
      var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.006, 10), chromeMat);
      disc.position.set(p[0], p[1], p[2]);
      var pin = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.014, 6), darkMat);
      pin.position.set(p[0], p[1] + 0.005, p[2]);
      if (parent) parent.add(disc, pin);
    }
  }

  function addSolidPillarStrip(d, sideSign, zBot, yBot, zTop, yTop, wZBot, wZTop, mat, parent) {
    var xB = sideSign * (d.halfCabBot - 0.022);
    var xT = sideSign * (d.halfCabTop - 0.014);
    var thick = 0.055;
    var hwB = wZBot * 0.5, hwT = wZTop * 0.5;
    var pos = [
      xB, yBot, zBot - hwB,
      xB, yBot, zBot + hwB,
      xT, yTop, zTop + hwT,
      xT, yTop, zTop - hwT,
      xB - sideSign * thick, yBot, zBot - hwB,
      xB - sideSign * thick, yBot, zBot + hwB,
      xT - sideSign * thick, yTop, zTop + hwT,
      xT - sideSign * thick, yTop, zTop - hwT
    ];
    var idx = sideSign > 0
      ? [0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 1, 2, 6, 1, 6, 5, 0, 4, 7, 0, 7, 3]
      : [0, 1, 2, 0, 2, 3, 4, 6, 5, 4, 7, 6, 1, 6, 2, 1, 5, 6, 0, 7, 4, 0, 3, 7];
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    var mesh = new THREE.Mesh(geo, mat);
    if (parent) parent.add(mesh);
    return mesh;
  }

  function createArgPlateTexture(codeText) {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#e6e8ec";
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#111216";
    ctx.fillRect(10, 10, 236, 108);
    ctx.strokeStyle = "#d4d8de";
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, 236, 108);
    ctx.fillStyle = "#cfd4dc";
    ctx.font = "700 18px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("ARGENTINA", 128, 30);
    ctx.fillStyle = "#f4f6f9";
    ctx.font = "900 58px 'Arial Narrow', Arial, sans-serif";
    ctx.fillText(codeText || "", 128, 80, 212);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createCenterCapTexture(label, bgHex, fgHex) {
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = bgHex || "#6e563b";
    ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = fgHex || "#181410";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = fgHex || "#181410";
    ctx.font = "900 52px 'Arial Narrow', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(label || "ST"), 64, 67, 92);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createIntercoolerTexture() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#1c2026";
    ctx.fillRect(0, 0, 256, 96);
    for (var y = 4; y < 92; y += 8) {
      ctx.fillStyle = "#cfd6df";
      ctx.fillRect(0, y, 256, 3);
      ctx.fillStyle = "#8d96a2";
      ctx.fillRect(0, y + 3, 256, 2);
      ctx.fillStyle = "#2b3038";
      for (var x = 0; x < 256; x += 6) ctx.fillRect(x, y + 5, 2, 3);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function createBurntTiTexture() {
    var c = document.createElement("canvas");
    c.width = 128; c.height = 32;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 128, 0);
    g.addColorStop(0.0, "#1d4ed8");
    g.addColorStop(0.28, "#6d28d9");
    g.addColorStop(0.55, "#b45309");
    g.addColorStop(0.82, "#a8b2bf");
    g.addColorStop(1.0, "#cbd5e1");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 32);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function box(w, h, l, mat, x, y, z, parent, rx, ry, rz) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    if (parent) parent.add(m);
    return m;
  }

  window.CMR.CarBodies = {
    register: register,
    get: get,
    allIds: function () { return Object.keys(BODIES); },
    clamp: clamp,
    lin: lin,
    sampleProfileY: sampleProfileY,
    sampleHoodPt: sampleHoodPt,
    sampleDeckPt: sampleDeckPt,
    sampleNoseZ: sampleNoseZ,
    sampleRearZ: sampleRearZ,
    sampleProfileFaceZ: sampleProfileFaceZ,
    evalSculptedFace: evalSculptedFace,
    buildSculptedFacePatch: buildSculptedFacePatch,
    placePillarDecal: placePillarDecal,
    bodyHalfAt: bodyHalfAt,
    bodyHalfAtY: bodyHalfAtY,
    buildHoodPatch: buildHoodPatch,
    addFlushHoodVent: addFlushHoodVent,
    addHoodPins: addHoodPins,
    addSolidPillarStrip: addSolidPillarStrip,
    createArgPlateTexture: createArgPlateTexture,
    createCenterCapTexture: createCenterCapTexture,
    createIntercoolerTexture: createIntercoolerTexture,
    createBurntTiTexture: createBurntTiTexture,
    box: box
  };
})();
