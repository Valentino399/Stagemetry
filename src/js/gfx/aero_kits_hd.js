/* ==========================================================
   Stagemetry v5.122 — Kits aerodinámicos por clase (AeroKitsHD)
   Cada ficha de auto puede traer `aero: { ... }` y este módulo arma,
   sobre la carrocería esculpida de cars_hd.js:
     · Alerón propio (cuello de cisne, biplano, ballena, cola de pato, LMH…)
     · Splitter extendido con tensores, canards apilados, branquias laterales
     · Faldones (pala / widebody / túnel), sobreguardabarros remachados
     · Difusor profundo, aleta de tiburón, toma de techo, escapes
     · Faros escamoteables, defensas, barras de luces, auxilios, snorkel
   Reglas de calidad: toda pieza se apoya o se hunde 1–3 cm en la carrocería
   (nunca flota), respeta patente / ópticas / ruedas, y en rivales IA solo se
   arma el alerón (el resto es exclusivo del auto del jugador para 60 FPS).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }

  // Altura de la envolvente superior de un perfil [z, y] cerrado en una coordenada z
  function envelopeY(profile, z, fallback) {
    var best = -Infinity;
    for (var i = 0; i < profile.length; i++) {
      var a = profile[i], b = profile[(i + 1) % profile.length];
      var z0 = Math.min(a[0], b[0]), z1 = Math.max(a[0], b[0]);
      if (z < z0 || z > z1) continue;
      var y = (z1 - z0 < 1e-5) ? Math.max(a[1], b[1]) : (a[1] + (b[1] - a[1]) * ((z - a[0]) / (b[0] - a[0])));
      if (y > best) best = y;
    }
    return isFinite(best) ? best : fallback;
  }

  function build(c) {
    var T = c.THREE, d = c.dims, m = c.mats, g = c.geo, cfg = c.cfg, P = c.parts, B = c.bodyGroup, spec = c.spec;
    var res = { wingBuilt: false, activeWing: null, exhaustPos: null };
    var ws = d.widthScale, ls = d.lenScale;
    var kit = new T.Group();
    kit.name = "AeroKit_" + spec.id;

    var darkMat = new T.MeshStandardMaterial({ color: 0x07080a, roughness: 0.9, metalness: 0.05 });
    var tiMat = new T.MeshStandardMaterial({ color: 0x9aa3b2, roughness: 0.24, metalness: 0.9, envMap: m.envMap || null, envMapIntensity: 1.0 });
    var accLipMat = new T.MeshStandardMaterial({ color: g.lin(spec.colorAccent || 0xe11d28), roughness: 0.36, metalness: 0.4 });
    var rivetMat = m.chrome;

    function mesh(geo, mat, x, y, z, parent, rx, ry, rz) {
      var o = new T.Mesh(geo, mat);
      o.position.set(x, y, z);
      if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
      (parent || kit).add(o);
      return o;
    }
    function box(w, h, l, mat, x, y, z, parent, rx, ry, rz) {
      return mesh(new T.BoxGeometry(w, h, l), mat, x, y, z, parent, rx, ry, rz);
    }

    var frontMaxZ = -Infinity, rearMinZ = Infinity, i;
    for (i = 0; i < d.frontProfile.length; i++) frontMaxZ = Math.max(frontMaxZ, d.frontProfile[i][0]);
    for (i = 0; i < d.rearProfile.length; i++) rearMinZ = Math.min(rearMinZ, d.rearProfile[i][0]);
    function hoodY(z) { return envelopeY(d.frontProfile, clamp(z, d.cabFrontZ + 0.01, frontMaxZ - 0.01), d.sillTopY); }
    function deckY(z) { return envelopeY(d.rearProfile, clamp(z, rearMinZ + 0.01, d.cabRearZ - 0.01), d.sillTopY); }
    // Medio ancho real de la carrocería en planta (trompa y cola afinadas)
    function bodyHalfAt(z) {
      var hw = d.halfW;
      var ns = d.halfBase + 0.10, ne = d.fz + 0.12;
      if (z > ns) { var nt = clamp((z - ns) / Math.max(0.08, ne - ns), 0, 1); hw *= (1 - d.noseTaper * nt * nt); }
      var tsZ = -d.halfBase - 0.08, te = d.rz - 0.06;
      if (z < tsZ) { var tt = clamp((tsZ - z) / Math.max(0.08, tsZ - te), 0, 1); hw *= (1 - d.tailTaper * tt * tt); }
      return hw;
    }


    // Helpers procedurales exclusivos para detalles ultra-fieles (A70 Kurokaze)
    function createIntercoolerTex() {
      window.CMR._aeroSharedTex = window.CMR._aeroSharedTex || {};
      if (window.CMR._aeroSharedTex.intercooler) return window.CMR._aeroSharedTex.intercooler;
      var cv = document.createElement("canvas");
      cv.width = 256; cv.height = 128;
      var cx = cv.getContext("2d");
      cx.fillStyle = "#16191e"; cx.fillRect(0, 0, 256, 128);
      for (var ry = 6; ry < 124; ry += 10) {
        var gr = cx.createLinearGradient(0, ry, 0, ry + 6);
        gr.addColorStop(0.0, "#eef2f6");
        gr.addColorStop(0.45, "#b9c2ce");
        gr.addColorStop(1.0, "#6d7582");
        cx.fillStyle = gr;
        cx.fillRect(4, ry, 248, 6);
        cx.fillStyle = "#22262e";
        cx.fillRect(4, ry + 6, 248, 4);
      }
      cx.fillStyle = "rgba(40,46,56,0.35)";
      for (var vx = 8; vx < 248; vx += 8) {
        cx.fillRect(vx, 6, 2, 118);
      }
      var tx = new T.CanvasTexture(cv);
      tx.encoding = T.sRGBEncoding;
      tx.userData = { keepShared: true };
      window.CMR._aeroSharedTex.intercooler = tx;
      return tx;
    }
    function createBurntTiTex() {
      window.CMR._aeroSharedTex = window.CMR._aeroSharedTex || {};
      if (window.CMR._aeroSharedTex.burntTi) return window.CMR._aeroSharedTex.burntTi;
      var cv = document.createElement("canvas");
      cv.width = 64; cv.height = 128;
      var cx = cv.getContext("2d");
      var gr = cx.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0.00, "#1d4ed8"); // punta azul quemado
      gr.addColorStop(0.24, "#6d28d9"); // transición violeta
      gr.addColorStop(0.42, "#b45309"); // dorado/bronce térmico
      gr.addColorStop(0.62, "#9ca3af"); // titanio cepillado
      gr.addColorStop(1.00, "#6b7280");
      cx.fillStyle = gr;
      cx.fillRect(0, 0, 64, 128);
      var tx = new T.CanvasTexture(cv);
      tx.encoding = T.sRGBEncoding;
      tx.userData = { keepShared: true };
      window.CMR._aeroSharedTex.burntTi = tx;
      return tx;
    }
    // Medio ancho lateral exacto considerando tumblehome real de puertas/guardabarros y taper de trompa/cola
    function bodyHalfAtY(z, y, isDoor) {
      var bt = d.bodyTumble || 0.09;
      if (isDoor) {
        var mnD = d.floorY - 0.025, mxD = d.sillTopY + 0.025;
        var yND = clamp((y - mnD) / Math.max(0.05, mxD - mnD), 0, 1);
        if (yND > 0.40) {
          var tYD = (yND - 0.40) / 0.60;
          return d.halfW - bt * 0.90 * tYD * tYD * d.halfW;
        }
        return d.halfW;
      }
      var hw = bodyHalfAt(z);
      var bev = (z >= 0) ? (d.frontBevel || 0.055) : (d.rearBevel || 0.055);
      var mnY = d.floorY - bev;
      var mxY = ((z < 0 && d.isGt) ? 0.66 : d.sillTopY) + bev;
      var yN = clamp((y - mnY) / Math.max(0.05, mxY - mnY), 0, 1);
      if (yN > 0.40) {
        var tY = (yN - 0.40) / 0.60;
        hw *= (1.0 - bt * Math.pow(tY, 1.35));
      }
      return hw;
    }
    // Superficie superior EXACTA del capó (considerando bevelSize + crownY + noseDropY + noseCurveZ)
    function a70HoodPt(x, zRaw, lift) {
      var bev = d.frontBevel || 0.055;
      var minYF = d.floorY - bev;
      var maxYF = d.sillTopY + bev;
      var spanYF = Math.max(0.05, maxYF - minYF);
      var best = -1e9;
      for (var pi = 0; pi < d.frontProfile.length; pi++) {
        var a = d.frontProfile[pi], b = d.frontProfile[(pi + 1) % d.frontProfile.length];
        var z0 = Math.min(a[0], b[0]), z1 = Math.max(a[0], b[0]);
        if (zRaw < z0 || zRaw > z1) continue;
        var yBase, ny = 1.0;
        if (z1 - z0 < 1e-5) { yBase = Math.max(a[1], b[1]); }
        else {
          var t = (zRaw - a[0]) / (b[0] - a[0]);
          yBase = a[1] + (b[1] - a[1]) * t;
          ny = Math.abs(b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]);
        }
        var yt = yBase + bev * Math.max(0.75, ny);
        if (yt > best) best = yt;
      }
      var y = (best > -1e8) ? best : (d.sillTopY + bev);
      var absXN = Math.min(1.0, Math.abs(x) / d.halfW);
      var yN = Math.max(0.0, Math.min(1.0, (y - minYF) / spanYF));
      if (d.crownFront && yN > 0.58) {
        y += d.crownFront * (1.0 - absXN * absXN) * ((yN - 0.58) / 0.42);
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
    // Construye una malla de superficie curvada adaptada a la curva real de `frontGeo` (normales +Y hacia arriba!)
    function buildHoodPatch(xHalfFn, zBack, zFront, nx, nz, liftFn, mat, parent) {
      var pos = [], uvs = [], idx = [];
      for (var iz = 0; iz <= nz; iz++) {
        var tz = iz / nz;
        var zr = zBack + (zFront - zBack) * tz;
        var xH = xHalfFn(tz);
        for (var ix = 0; ix <= nx; ix++) {
          var tx = ix / nx;
          var x = -xH + (2 * xH) * tx;
          var pt = a70HoodPt(x, zr, liftFn(tx, tz, x));
          pos.push(pt[0], pt[1], pt[2]);
          uvs.push(tx, tz);
        }
      }
      var row = nx + 1;
      for (var rz = 0; rz < nz; rz++) {
        for (var rx = 0; rx < nx; rx++) {
          var a = rz * row + rx;
          var b = a + 1;
          var c0 = a + row;
          var d0 = c0 + 1;
          // Winding CCW visto desde +Y: (a, c0, d0) y (a, d0, b) -> normal +Y!
          idx.push(a, c0, d0, a, d0, b);
        }
      }
      var bg = new T.BufferGeometry();
      bg.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      bg.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
      bg.setIndex(idx);
      bg.computeVertexNormals();
      var om = new T.Mesh(bg, mat);
      om.castShadow = c.shadows;
      (parent || kit).add(om);
      return om;
    }
    function noseFaceZ(y, x) {
      var zRaw = (y >= 0.20)
        ? ((d.fz + 0.04) + 0.06 * clamp((0.36 - y) / 0.16, 0, 1))
        : ((d.fz + 0.10) - 0.10 * clamp((0.20 - y) / 0.32, 0, 1));
      var zBev = zRaw + (d.frontBevel || 0.055);
      var nt = clamp((zBev - d.noseStartZ) / Math.max(0.08, d.noseEndZ - d.noseStartZ), 0, 1);
      var u = clamp(Math.abs(x) / d.halfW, 0, 1);
      return zBev - (d.noseCurve || 0) * (u * u) * nt;
    }
    function fBumpFaceZ(y, x) {
      var zRaw = (y >= 0.07) ? (d.fz + 0.13) : ((y <= -0.03) ? (d.fz + 0.21) : ((d.fz + 0.13) + 0.08 * ((0.07 - y) / 0.10)));
      var zBev = zRaw + 0.032;
      var nt = clamp((zBev - (d.fz - 0.14)) / 0.36, 0, 1);
      var u = clamp(Math.abs(x) / (0.90 * ws), 0, 1);
      return zBev - (d.noseCurve || 0) * (u * u) * nt;
    }
    function rearFaceZ(y, x) {
      var zRaw = (d.rz - 0.04) + 0.03 * clamp((y - 0.38) / 0.24, 0, 1);
      var zBev = zRaw - (d.rearBevel || 0.055);
      var tt = clamp((d.tailStartZ - zBev) / Math.max(0.08, d.tailStartZ - d.tailEndZ), 0, 1);
      var u = clamp(Math.abs(x) / d.halfW, 0, 1);
      return zBev + (d.tailCurve || 0) * (u * u) * tt;
    }

    // ------------------------------------------------------------------
    // ALERONES PROPIOS (jugador e IA)
    // ------------------------------------------------------------------
    var wingType = cfg.wing || "";
    var wz = d.rz + 0.22;
    var dkY = deckY(wz) + 0.02;                 // altura real de la tapa del baúl en el alerón
    var dkHalf = bodyHalfAt(wz) * 0.90;         // medio ancho útil de la tapa
    var Wg = P.wing;

    function blade(span, chord, thick, mat, y, z, tilt) {
      var b = mesh(g.airfoil(span, chord, thick), mat, 0, y, z, Wg, tilt || 0.12);
      b.castShadow = c.shadows;
      return b;
    }
    function endplates(span, h, len, mat, yMid, z, sweep) {
      var geo = g.endplate(h, len, 0.03, sweep || 0.08);
      mesh(geo, mat,  span * 0.5, yMid, z, Wg);
      mesh(geo, mat, -span * 0.5, yMid, z, Wg);
    }
    // Pilones verticales hundidos 3 cm en la tapa del baúl
    function pylons(x, yTop, z, thick, len, mat, lean) {
      var h = (yTop - dkY) + 0.03;
      box(thick, h, len, mat,  x, dkY - 0.03 + h * 0.5, z, Wg, lean || 0);
      box(thick, h, len, mat, -x, dkY - 0.03 + h * 0.5, z, Wg, lean || 0);
    }

    if (wingType === "none") {
      res.wingBuilt = true;
    } else if (wingType === "swan") {
      // GT3: pala ancha colgada de dos cuellos de cisne que la toman por arriba
      var swY = dkY + 0.42, swSpan = Math.min(d.fullW * 0.98, dkHalf * 2 + 0.26);
      res.activeWing = blade(swSpan, 0.40, 0.05, m.carbon, swY, wz, 0.13);
      blade(swSpan - 0.10, 0.13, 0.022, m.carbon, swY + 0.035, wz - 0.20, 0.34);   // flap Gurney regulable
      endplates(swSpan, 0.22, 0.38, m.carbon, swY - 0.02, wz, 0.07);
      var nkX = Math.min(0.40, dkHalf - 0.10);
      for (var sn = -1; sn <= 1; sn += 2) {
        box(0.035, (swY - dkY) + 0.13, 0.11, m.carbon, sn * nkX, dkY - 0.03 + ((swY - dkY) + 0.13) * 0.5, wz + 0.27, Wg, -0.10);
        box(0.035, 0.045, 0.30, m.carbon, sn * nkX, swY + 0.075, wz + 0.13, Wg, 0.10);
        box(0.035, 0.07, 0.05, m.carbon, sn * nkX, swY + 0.045, wz + 0.02, Wg);
      }
      res.wingBuilt = true;
    } else if (wingType === "biplane") {
      // Time Attack: dos planos enormes con derivas hasta el baúl
      var biY = dkY + 0.50, biSpan = d.fullW * 1.0;
      res.activeWing = blade(biSpan, 0.46, 0.06, m.carbon, biY, wz - 0.02, 0.16);
      blade(biSpan, 0.24, 0.036, m.carbon, biY + 0.13, wz - 0.20, 0.34);
      endplates(biSpan, 0.42, 0.58, m.carbon, biY - 0.03, wz - 0.06, 0.12);
      pylons(Math.min(0.42, dkHalf - 0.10), biY, wz + 0.05, 0.03, 0.22, m.carbon, -0.06);
      res.wingBuilt = true;
    } else if (wingType === "drift_gt") {
      // Drift: pala de aluminio alta sobre dos soportes planos
      var dgY = dkY + 0.34, dgSpan = Math.min(d.fullW * 0.94, dkHalf * 2 + 0.22);
      res.activeWing = blade(dgSpan, 0.30, 0.042, m.carbon, dgY, wz + 0.02, 0.16);
      endplates(dgSpan, 0.16, 0.30, m.accent, dgY, wz + 0.02, 0.05);
      pylons(Math.min(0.36, dkHalf - 0.12), dgY, wz + 0.05, 0.022, 0.20, tiMat, -0.08);
      res.wingBuilt = true;
    } else if (wingType === "whale_a70") {
      // Alerón cola de ballena / ducktail moldeado de A70: perfil curvado hacia arriba, apoyado con patas laterales curvas y SIN pata central
      var waSpan = dkHalf * 2 + 0.10;
      var waZ = d.rz + 0.18;
      var waDeckY = deckY(waZ) + (d.rearBevel || 0.055) - 0.008;
      var waSh = new T.Shape();
      waSh.moveTo(0.28, -0.02);
      waSh.quadraticCurveTo(0.10, 0.02, -0.04, 0.06);
      waSh.quadraticCurveTo(-0.22, 0.14, -0.34, 0.235);
      waSh.lineTo(-0.37, 0.220);
      waSh.quadraticCurveTo(-0.25, 0.09, -0.08, -0.01);
      waSh.quadraticCurveTo(0.08, -0.04, 0.28, -0.02);
      waSh.closePath();
      var waGeo = new T.ExtrudeGeometry(waSh, { depth: waSpan, bevelEnabled: true, bevelThickness: 0.020, bevelSize: 0.016, bevelSegments: 2, curveSegments: 10 });
      waGeo.translate(0, 0, -waSpan * 0.5);
      waGeo.rotateY(-Math.PI / 2);
      var wPos = waGeo.attributes.position;
      for (var wp = 0; wp < wPos.count; wp++) {
        var wx = wPos.getX(wp), wy = wPos.getY(wp), wzp = wPos.getZ(wp);
        var wu = Math.abs(wx) / (waSpan * 0.5);
        wzp += (d.tailCurve || 0.14) * 0.55 * wu * wu;
        wPos.setXYZ(wp, wx, wy, wzp);
      }
      waGeo.computeVertexNormals();
      var waMesh = mesh(waGeo, m.paint, 0, waDeckY, waZ, Wg);
      waMesh.castShadow = c.shadows;
      res.activeWing = waMesh;
      // Laterales envolventes fundidos al borde del baúl (sin soporte central!)
      for (var wsS = -1; wsS <= 1; wsS += 2) {
        var sideSh = new T.Shape();
        sideSh.moveTo(0.28, -0.03);
        sideSh.lineTo(0.28, 0.04);
        sideSh.quadraticCurveTo(0.02, 0.08, -0.32, 0.22);
        sideSh.lineTo(-0.26, -0.04);
        sideSh.closePath();
        var sGeo = new T.ExtrudeGeometry(sideSh, { depth: 0.042, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 8 });
        sGeo.translate(0, 0, -0.021);
        sGeo.rotateY(-Math.PI / 2);
        var sideZ = waZ + (d.tailCurve || 0.14) * 0.55;
        mesh(sGeo, m.paint, wsS * (waSpan * 0.5 - 0.02), waDeckY - 0.006, sideZ, Wg);
      }
      res.wingBuilt = true;
    } else if (wingType === "whale") {
      // Cola de ballena JDM de los 80: pala gruesa del color del auto, con patas laterales macizas y borde levantado
      var whSpan = dkHalf * 2 + 0.06, whY = dkY + 0.17;
      res.activeWing = blade(whSpan, 0.44, 0.06, m.paint, whY, wz - 0.02, 0.30);
      box(whSpan - 0.04, 0.03, 0.10, m.paint, 0, whY + 0.075, wz - 0.235, Wg, 0.62);          // borde levantado
      for (var wh = -1; wh <= 1; wh += 2) {
        box(0.07, (whY - dkY) + 0.07, 0.36, m.paint, wh * (whSpan * 0.5 - 0.035), dkY - 0.03 + ((whY - dkY) + 0.07) * 0.5, wz + 0.02, Wg, 0.10);
      }
      box(0.05, (whY - dkY) + 0.02, 0.22, m.paint, 0, dkY - 0.02 + ((whY - dkY) + 0.02) * 0.5, wz + 0.04, Wg, 0.10); // pata central
      res.wingBuilt = true;
    } else if (wingType === "ducktail") {
      var duSpan = dkHalf * 2 - 0.02;
      blade(duSpan, 0.30, 0.055, m.paint, dkY + 0.085, wz - 0.06, 0.44);
      box(duSpan - 0.04, 0.10, 0.20, m.paint, 0, dkY + 0.02, wz + 0.02, Wg, 0.10);
      res.wingBuilt = true;
    } else if (wingType === "high_classic") {
      // Alerón alto de los 90 sobre dos patas anchas + estabilizador central
      var hcY = dkY + 0.36, hcSpan = dkHalf * 2 + 0.02;
      res.activeWing = blade(hcSpan, 0.36, 0.055, m.paint, hcY, wz + 0.02, 0.14);
      var hcH = (hcY - dkY) + 0.06;
      var hcGeo = g.endplate(hcH, 0.42, 0.06, 0.10);
      mesh(hcGeo, m.paint,  hcSpan * 0.5 - 0.03, dkY - 0.03 + hcH * 0.5, wz + 0.02, Wg);
      mesh(hcGeo, m.paint, -hcSpan * 0.5 + 0.03, dkY - 0.03 + hcH * 0.5, wz + 0.02, Wg);
      blade(hcSpan - 0.14, 0.16, 0.026, m.accent, dkY + 0.16, wz + 0.05, 0.10);
      res.wingBuilt = true;
    } else if (wingType === "street_biplane") {
      // Tuner de autopista: plano bajo del color del auto + plano superior regulable de carbono
      var sbSpan = dkHalf * 2 + 0.02, sbY = dkY + 0.15;
      blade(sbSpan, 0.30, 0.05, m.paint, sbY, wz + 0.02, 0.10);
      res.activeWing = blade(sbSpan - 0.04, 0.24, 0.036, m.carbon, sbY + 0.15, wz - 0.03, 0.20);
      var sbH = (sbY + 0.15 - dkY) + 0.07;
      var sbGeo = g.endplate(sbH, 0.36, 0.05, 0.08);
      mesh(sbGeo, m.paint,  sbSpan * 0.5 - 0.025, dkY - 0.03 + sbH * 0.5, wz + 0.01, Wg);
      mesh(sbGeo, m.paint, -sbSpan * 0.5 + 0.025, dkY - 0.03 + sbH * 0.5, wz + 0.01, Wg);
      res.wingBuilt = true;
    } else if (wingType === "lmh") {
      // Prototipo: ala de ancho completo entre dos derivas fundidas a los pontones traseros
      var lmY = dkY + 0.30, lmSpan = dkHalf * 2 + 0.04;
      res.activeWing = blade(lmSpan, 0.40, 0.05, m.carbon, lmY, wz - 0.02, 0.10);
      blade(lmSpan - 0.04, 0.14, 0.024, m.accent, lmY + 0.05, wz - 0.21, 0.32);
      var lmH = (lmY - dkY) + 0.16;
      var lmGeo = g.endplate(lmH, 0.66, 0.035, 0.16);
      mesh(lmGeo, m.paint,  lmSpan * 0.5, dkY - 0.04 + lmH * 0.5, wz + 0.04, Wg);
      mesh(lmGeo, m.paint, -lmSpan * 0.5, dkY - 0.04 + lmH * 0.5, wz + 0.04, Wg);
      res.wingBuilt = true;
    } else if ((wingType === "roof_biplane" || wingType === "roof_lip") && d.isHatch) {
      // Hatch: alerón apoyado en el borde trasero del techo
      var rfZ = d.zRearTop - 0.12, rfSpan = d.roofW + 0.10;
      if (wingType === "roof_lip") {
        blade(rfSpan - 0.12, 0.30, 0.045, m.paint, d.roofY + 0.012, rfZ + 0.04, 0.10);
        box(0.03, 0.07, 0.26, m.paint,  (rfSpan - 0.12) * 0.5, d.roofY - 0.01, rfZ + 0.04, Wg);
        box(0.03, 0.07, 0.26, m.paint, -(rfSpan - 0.12) * 0.5, d.roofY - 0.01, rfZ + 0.04, Wg);
      } else {
        var rfY = d.roofY + 0.10;
        res.activeWing = blade(rfSpan, 0.38, 0.05, m.carbon, rfY, rfZ, 0.14);
        blade(rfSpan - 0.06, 0.20, 0.03, m.accent, rfY + 0.11, rfZ - 0.15, 0.30);
        var rfH = 0.42;
        var rfGeo = g.endplate(rfH, 0.50, 0.035, 0.12);
        mesh(rfGeo, m.sec,  rfSpan * 0.5, d.roofY - 0.08 + rfH * 0.36, rfZ - 0.02, Wg);
        mesh(rfGeo, m.sec, -rfSpan * 0.5, d.roofY - 0.08 + rfH * 0.36, rfZ - 0.02, Wg);
        var rfFin = g.endplate(0.20, 0.34, 0.024, 0.08);       // derivas centrales apoyadas en el techo
        mesh(rfFin, m.carbon,  0.22, d.roofY + 0.07, rfZ + 0.02, Wg);
        mesh(rfFin, m.carbon, -0.22, d.roofY + 0.07, rfZ + 0.02, Wg);
      }
      res.wingBuilt = true;
    }

    if (c.isAi) return res;

    // ------------------------------------------------------------------
    // PIEZAS FINAS (solo auto del jugador)
    // ------------------------------------------------------------------
    var fB = P.frontBumper, rB = P.rearBumper;
    var noseHalf = bodyHalfAt(d.fz);

    // 1b. LABIO / SPLITTER A70 INTEGRADO AL PARAGOLPES
    if (cfg.splitter === "a70_lip") {
      var lipMat = m.paint;
      var lipGeo = g.splitter(1.88 * ws, 0.34, 0.036);
      mesh(lipGeo, lipMat, 0, d.floorY - 0.012, d.fz - 0.06, fB);
      box(1.74 * ws, 0.018, 0.08, darkMat, 0, d.floorY - 0.036, d.fz + 0.14, fB);
    }

    // 1c. PARRILLA / INTERCOOLER FRONTAL DE ALUMINIO EXPUESTO + TOMAS LATERALES (A70)
    if (cfg.grille === "a70_ic") {
      var icTex = createIntercoolerTex();
      var icMat = new T.MeshStandardMaterial({
        map: icTex, color: 0xe6ecf4, roughness: 0.26, metalness: 0.78,
        envMap: m.envMap || null, envMapIntensity: 0.95
      });
      var icTankMat = new T.MeshStandardMaterial({ color: 0x3b414b, roughness: 0.32, metalness: 0.78 });
      var mouthW = 0.94 * ws, mouthH = 0.135, mouthY = d.floorY + 0.115;
      var mZ0 = fBumpFaceZ(mouthY, 0);
      box(mouthW + 0.05, mouthH + 0.024, 0.06, darkMat, 0, mouthY, mZ0 - 0.016, fB);
      box(mouthW - 0.08, mouthH - 0.014, 0.036, icMat, 0, mouthY, mZ0 + 0.008, fB);
      for (var icS = -1; icS <= 1; icS += 2) {
        box(0.052, mouthH - 0.010, 0.044, icTankMat, icS * (mouthW * 0.5 - 0.02), mouthY, mZ0 + 0.006, fB);
        var pipeStub = new T.CylinderGeometry(0.024, 0.024, 0.07, 10); pipeStub.rotateZ(Math.PI / 2);
        mesh(pipeStub, icTankMat, icS * (mouthW * 0.5 - 0.05), mouthY - 0.02, mZ0 + 0.010, fB);
        var dkX = icS * (0.64 * ws), dkY = d.floorY + 0.058;
        var dkZ = fBumpFaceZ(dkY, dkX);
        box(0.24, 0.058, 0.06, darkMat, dkX, dkY, dkZ - 0.016, fB, 0, icS * -0.22);
        box(0.22, 0.010, 0.03, m.paint, dkX, dkY + 0.002, dkZ + 0.008, fB, 0, icS * -0.22);
      }
      for (var ugS = -1; ugS <= 1; ugS += 2) {
        var ugX = ugS * 0.23 * ws, ugY = 0.255;
        var ugZ = noseFaceZ(ugY, ugX);
        box(0.24, 0.036, 0.045, darkMat, ugX, ugY, ugZ - 0.008, fB, -0.18, ugS * -0.06);
        box(0.22, 0.008, 0.03, m.paint, ugX, ugY, ugZ + 0.012, fB, -0.18, ugS * -0.06);
      }
    }

    // 4b. FALDONES LATERALES ESCULPIDOS DEL COLOR DE LA CARROCERÍA (A70)
    if (cfg.skirts === "a70_skirt") {
      var aSkZ0 = -d.halfBase + d.archWellR + 0.015;
      var aSkZ1 =  d.halfBase - d.archWellR - 0.015;
      var aSkLen = Math.max(0.7, aSkZ1 - aSkZ0);
      var aSkMid = (aSkZ0 + aSkZ1) * 0.5;
      for (var aks = -1; aks <= 1; aks += 2) {
        var akGrp = (aks > 0) ? P.leftPanel : P.rightPanel;
        box(0.10, 0.135, aSkLen, m.paint, aks * (d.halfW - 0.005), d.floorY + 0.065, aSkMid, akGrp);
        box(0.065, 0.028, aSkLen + 0.02, m.paint, aks * (d.halfW + 0.035), d.floorY + 0.012, aSkMid, akGrp);
        box(0.040, 0.055, aSkLen * 0.42, m.paint, aks * (d.halfW + 0.028), d.floorY + 0.048, aSkZ0 + aSkLen * 0.24, akGrp, -0.14);
      }
    }

    // 5b. MOLDURA HORIZONTAL LATERAL + MANIJAS AL RAS (usando bodyHalfAtY para 0 piezas flotantes!)
    if (cfg.sideMolding) {
      var mdY = 0.295;
      var moldMat = new T.MeshStandardMaterial({ color: 0x16181c, roughness: 0.50, metalness: 0.30 });
      var moldHiMat = new T.MeshStandardMaterial({ color: 0x3a3e46, roughness: 0.35, metalness: 0.45 });
      for (var ms = -1; ms <= 1; ms += 2) {
        var mp = (ms > 0) ? P.leftPanel : P.rightPanel;
        var dZ0 = -d.halfBase + d.archWellR + 0.015, dZ1 = d.halfBase - d.archWellR - 0.015;
        var dMid = (dZ0 + dZ1) * 0.5, dLen = dZ1 - dZ0;
        var xSide = ms * (bodyHalfAtY(dMid, mdY, true) + 0.003);
        box(0.026, 0.046, dLen, moldMat, xSide, mdY, dMid, mp);
        box(0.028, 0.009, dLen, moldHiMat, xSide + ms * 0.002, mdY + 0.019, dMid, mp);
        var ffZ0 = d.halfBase + d.archWellR + 0.01, ffZ1 = d.fz - 0.05;
        if (ffZ1 > ffZ0 + 0.05) {
          var ffMid = (ffZ0 + ffZ1) * 0.5, ffLen = ffZ1 - ffZ0;
          var ffX = ms * (bodyHalfAtY(ffMid, mdY, false) + 0.002);
          box(0.028, 0.044, ffLen, moldMat, ffX, mdY, ffMid, mp);
        }
        var rrZ0 = d.rz + 0.04, rrZ1 = -d.halfBase - d.archWellR - 0.01;
        if (rrZ1 > rrZ0 + 0.05) {
          var rrMid = (rrZ0 + rrZ1) * 0.5, rrLen = rrZ1 - rrZ0;
          var rrX = ms * (bodyHalfAtY(rrMid, mdY, false) + 0.002);
          box(0.028, 0.044, rrLen, moldMat, rrX, mdY, rrMid, mp);
        }
        // Manija de puerta rectangular al ras de la puerta con tumblehome real
        var dhZ = -0.34 * ls, dhY = d.sillTopY - 0.145;
        var dhX = ms * bodyHalfAtY(dhZ, dhY, true);
        box(0.026, 0.048, 0.165, darkMat, dhX - ms * 0.002, dhY, dhZ, mp);
        box(0.028, 0.022, 0.125, moldHiMat, dhX + ms * 0.004, dhY + 0.004, dhZ, mp);
      }
    }

    // 5c. TAPA DE COMBUSTIBLE CUADRADA al ras en cuarto trasero derecho (-X)
    if (cfg.fuelCap) {
      var fcZ = -1.52 * ls, fcY = d.sillTopY - 0.15;
      var fcX = -(bodyHalfAtY(fcZ, fcY, false));
      box(0.022, 0.145, 0.155, darkMat, fcX + 0.004, fcY, fcZ, P.rightPanel);
      box(0.022, 0.128, 0.138, m.paint, fcX - 0.002, fcY, fcZ, P.rightPanel);
    }

    // 5d. SPATS / EXTENSIONES INFERIORES DE PARAGOLPES TRASERO CON 6 REMACHES (usando bodyHalfAtY!)
    if (cfg.rearSpat) {
      var spZ0 = d.rz - 0.12, spZ1 = -d.halfBase - d.archWellR - 0.01;
      var spLen = Math.max(0.32, spZ1 - spZ0), spMid = (spZ0 + spZ1) * 0.5;
      var spatMat = new T.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.56, metalness: 0.26 });
      var rivSmallGeo = new T.SphereGeometry(0.0085, 6, 4);
      for (var rss = -1; rss <= 1; rss += 2) {
        var spOuterBase = bodyHalfAtY(spMid, d.floorY + 0.12, false);
        var spX = rss * (spOuterBase + 0.004);
        box(0.078, 0.20, spLen, spatMat, spX, d.floorY + 0.095, spMid, rB);
        box(0.082, 0.23, 0.09, spatMat, spX + rss * 0.006, d.floorY + 0.080, spZ1 - 0.04, rB);
        for (var rvi = 0; rvi < 6; rvi++) {
          var rzR = spZ0 + 0.04 + (rvi / 5) * (spLen - 0.08);
          var rxR = rss * (bodyHalfAtY(rzR, d.floorY + 0.172, false) + 0.043);
          mesh(rivSmallGeo, rivetMat, rxR, d.floorY + 0.172, rzR, rB);
        }
      }
      var valZ = rearFaceZ(d.floorY + 0.06, 0) - 0.06;
      box(1.56 * ws * (1 - d.tailTaper * 0.35), 0.11, 0.10, spatMat, 0, d.floorY + 0.055, valZ + 0.06, rB);
    }

    // 5e. PEQUEÑA ANTENA / PERILLA TRASERA junto al portón
    if (cfg.rearAnt) {
      var raZ = d.rz + 0.44, raX = bodyHalfAt(raZ) * 0.72;
      var raY = deckY(raZ) + (d.rearBevel || 0.055) + 0.004;
      mesh(new T.CylinderGeometry(0.012, 0.018, 0.055, 8), darkMat, raX, raY + 0.025, raZ, kit);
    }

    // 10b. CAPÓ NEGRO BRILLANTE ESCULPIDO CON POWER BULGE, TOMAS EXTRACTORAS EN ÁNGULO, LAMAS Y EMBLEMA (A70)
    if (cfg.hoodLouvers === "a70") {
      var glossHoodMat = new T.MeshStandardMaterial({
        color: 0x16191e, roughness: 0.13, metalness: 0.54,
        envMap: m.envMap || null, envMapIntensity: 1.28
      });
      var hoodEdgeMat = new T.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.85, metalness: 0.10 });
      var hzBack = (d.zFrontBot || 0.94) - 0.02;
      var hzFront = frontMaxZ - 0.36;
      var puZCheck = frontMaxZ - 0.30;
      var puXInner = Math.min(0.56 * ws, bodyHalfAt(puZCheck) - 0.22) - 0.185;
      var hoodHalf = function (tz) {
        var zr = hzBack + (hzFront - hzBack) * tz;
        var baseH = bodyHalfAt(zr) * 0.74 - tz * 0.03;
        // Se angosta suavemente al frente para pasar limpio ENTRE ambos faros escamoteables
        if (tz > 0.74) {
          var ntH = clamp((tz - 0.74) / 0.16, 0, 1);
          var narrowH = Math.min(baseH, Math.max(0.36, puXInner));
          baseH = baseH + (narrowH - baseH) * ntH;
        }
        return baseH;
      };
      buildHoodPatch(function (tz) { return hoodHalf(tz) + 0.016; }, hzBack - 0.012, hzFront + 0.012, 14, 8, function () { return 0.004; }, hoodEdgeMat, kit);
      buildHoodPatch(
        hoodHalf, hzBack, hzFront, 24, 16,
        function (tx, tz, x) {
          var bulgeW = 0.25 - tz * 0.06;
          var ax = Math.abs(x);
          var baseLift = 0.010;
          if (ax < bulgeW) {
            var u = ax / bulgeW;
            var smoothX = Math.cos(u * Math.PI * 0.5);
            var endFade = Math.sin(clamp(tz, 0, 1) * Math.PI * 0.92 + 0.08);
            var frontRamp = 1.0 - Math.pow(tz, 2.2) * 0.55;
            baseLift += 0.052 * Math.pow(smoothX, 0.78) * endFade * frontRamp;
          }
          if (ax > 0.25 && ax < 0.56 && tz > 0.22 && tz < 0.74) {
            baseLift -= 0.003;
          }
          return baseLift;
        },
        glossHoodMat, kit
      );
      for (var avs = -1; avs <= 1; avs += 2) {
        var vzB = hzBack + (hzFront - hzBack) * 0.24;
        var vzF = hzBack + (hzFront - hzBack) * 0.72;
        var vxIn = 0.27 * ws, vxOut = 0.50 * ws;
        var vXMid = avs * (vxIn + vxOut) * 0.5;
        var pB = a70HoodPt(vXMid, vzB, 0.009);
        var pF = a70HoodPt(vXMid, vzF, 0.009);
        var vSlope = -Math.atan2(pF[1] - pB[1], pF[2] - pB[2]);
        var vLen = Math.hypot(pF[2] - pB[2], pF[1] - pB[1]);
        var vW = (vxOut - vxIn);
        box(vW, 0.012, vLen, hoodEdgeMat, vXMid, (pB[1] + pF[1]) * 0.5 + 0.001, (pB[2] + pF[2]) * 0.5, kit, vSlope, avs * -0.04);
        box(0.016, 0.018, vLen + 0.02, glossHoodMat, avs * (vxIn - 0.006), (pB[1] + pF[1]) * 0.5 + 0.005, (pB[2] + pF[2]) * 0.5, kit, vSlope, avs * -0.04);
        box(0.016, 0.018, vLen + 0.02, glossHoodMat, avs * (vxOut + 0.006), (pB[1] + pF[1]) * 0.5 + 0.005, (pB[2] + pF[2]) * 0.5, kit, vSlope, avs * -0.04);
        for (var alv = 0; alv < 4; alv++) {
          var ltz = 0.29 + alv * 0.13;
          var lzR = hzBack + (hzFront - hzBack) * ltz;
          var lp = a70HoodPt(vXMid, lzR, 0.015);
          box(vW - 0.014, 0.009, 0.046, glossHoodMat, lp[0], lp[1], lp[2], kit, vSlope + 0.34, avs * -0.04);
        }
      }
      var embZ = frontMaxZ - 0.25;
      var embP = a70HoodPt(0, embZ, 0.008);
      var embP2 = a70HoodPt(0, embZ + 0.08, 0.008);
      var embSlope = -Math.atan2(embP2[1] - embP[1], embP2[2] - embP[2]);
      var embRing = mesh(new T.TorusGeometry(0.028, 0.005, 6, 16), m.chrome, 0, embP[1] + 0.003, embP[2], kit, Math.PI * 0.5 + embSlope);
      embRing.scale.set(1.45, 0.95, 1.0);
      box(0.044, 0.006, 0.008, m.chrome, 0, embP[1] + 0.005, embP[2], kit, embSlope);
      for (var wns = -1; wns <= 1; wns += 2) {
        var wpN = a70HoodPt(wns * 0.22, hzBack + 0.08, 0.014);
        box(0.022, 0.014, 0.026, hoodEdgeMat, wpN[0], wpN[1], wpN[2], kit);
      }
    }

    // 11b. FAROS ESCAMOTEABLES SLEEPY-EYE CON LED BLANCO + FRANJA CONTINUA ÁMBAR/DRL + MARCADORES LATERALES (A70)
    if (cfg.popups === "a70" && c.lights && c.lights.headGrpL) {
      var aGrpL = c.lights.headGrpL, aGrpR = c.lights.headGrpR;
      var puZ2 = frontMaxZ - 0.30;
      var puX2 = Math.min(0.56 * ws, bodyHalfAt(puZ2) - 0.22);
      var podW = 0.34, podH = 0.068, podD = 0.24;
      var aPods = [[aGrpL, 1], [aGrpR, -1]];
      for (var ap = 0; ap < aPods.length; ap++) {
        var gp2 = aPods[ap][0], sg2 = aPods[ap][1];
        var ppC = a70HoodPt(sg2 * puX2, puZ2, 0.006);
        var pY2 = ppC[1] + podH * 0.45;
        if (gp2.children[0]) gp2.children[0].visible = false;
        if (gp2.children[1]) {
          gp2.children[1].position.set(0, 0, 0);
          gp2.children[1].scale.set(0.86, 0.32, 0.50);
        }
        gp2.position.set(sg2 * puX2, pY2 - 0.002, ppC[2] + 0.026);
        gp2.rotation.set(0, sg2 * -0.06, 0);
        gp2.scale.set(1, 1, 1);
        box(podW, podH + 0.014, podD - 0.02, darkMat, sg2 * puX2, pY2 - 0.006, ppC[2] - podD * 0.5 + 0.028, kit, 0.06, sg2 * -0.06);
        box(podW + 0.02, 0.020, podD + 0.03, m.paint, sg2 * puX2, pY2 + podH * 0.50, ppC[2] - podD * 0.5 + 0.030, kit, 0.14, sg2 * -0.06);
        box(0.018, podH + 0.018, podD, m.paint, sg2 * (puX2 + podW * 0.5 + 0.004), pY2 - 0.004, ppC[2] - podD * 0.5 + 0.028, kit, 0, sg2 * -0.06);
        box(0.018, podH + 0.018, podD, m.paint, sg2 * (puX2 - podW * 0.5 - 0.004), pY2 - 0.004, ppC[2] - podD * 0.5 + 0.028, kit, 0, sg2 * -0.06);
      }
      var ambA70 = new T.MeshStandardMaterial({ color: 0xff8c1a, emissive: 0xff6e00, emissiveIntensity: 0.72, roughness: 0.25 });
      var drlA70 = new T.MeshStandardMaterial({ color: 0xf4f7fb, emissive: 0xfff5dc, emissiveIntensity: 0.65, roughness: 0.18 });
      var sigY = 0.258;
      for (var smk = -1; smk <= 1; smk += 2) {
        var sx1 = smk * 0.48 * ws, sx2 = smk * 0.72 * ws;
        var sz1 = noseFaceZ(sigY, sx1), sz2 = noseFaceZ(sigY, sx2);
        box(0.28, 0.046, 0.044, darkMat, sx1, sigY, sz1 - 0.004, fB, -0.14, smk * -0.12);
        box(0.22, 0.046, 0.044, darkMat, sx2, sigY, sz2 - 0.004, fB, -0.14, smk * -0.26);
        box(0.20, 0.024, 0.022, drlA70, sx1 + smk * 0.02, sigY, sz1 + 0.014, fB, -0.14, smk * -0.12);
        box(0.18, 0.030, 0.024, ambA70, sx2 - smk * 0.01, sigY, sz2 + 0.014, fB, -0.14, smk * -0.26);
        var mkZ = d.halfBase + d.archWellR + 0.16;
        var mkX = smk * (bodyHalfAtY(mkZ, 0.295, false) + 0.004);
        box(0.026, 0.034, 0.16, ambA70, mkX, 0.295, mkZ, fB);
        box(0.020, 0.046, 0.18, darkMat, mkX - smk * 0.005, 0.295, mkZ, fB);
      }
    }

    // 12b. ÓPTICAS TRASERAS AHUMADAS/RUBÍ MULTI-SEGMENTO + PANEL CENTRAL OSCURO (A70 — SIN PATENTE!)
    if (cfg.tailBar === "a70") {
      var aTbY = 0.515;
      var cZ0 = rearFaceZ(aTbY, 0);
      var rubyMat = m.brake || new T.MeshStandardMaterial({ color: 0x9c1018, emissive: 0xcc141e, emissiveIntensity: 0.55, roughness: 0.16, metalness: 0.3 });
      var smokeLensMat = new T.MeshStandardMaterial({ color: 0x201c22, roughness: 0.14, metalness: 0.52, envMap: m.envMap || null, envMapIntensity: 0.9 });
      var garnishMat = new T.MeshStandardMaterial({ color: 0x1a1c21, roughness: 0.42, metalness: 0.35 });
      var trimRedMat = new T.MeshStandardMaterial({ color: 0x7a161c, emissive: 0x48080c, emissiveIntensity: 0.45, roughness: 0.32 });
      box(0.76 * ws, 0.148, 0.036, garnishMat, 0, aTbY, cZ0 - 0.010, rB);
      box(0.72 * ws, 0.018, 0.014, trimRedMat, 0, aTbY - 0.056, cZ0 - 0.026, rB);
      box(0.72 * ws, 0.012, 0.014, darkMat, 0, aTbY + 0.068, cZ0 - 0.024, rB);
      for (var tsa = -1; tsa <= 1; tsa += 2) {
        var txA = tsa * (0.55 * ws);
        var tzA = rearFaceZ(aTbY, txA);
        var tYaw = tsa * 0.16;
        box(0.39, 0.156, 0.052, darkMat, txA, aTbY, tzA - 0.008, rB, 0, tYaw);
        box(0.19, 0.118, 0.026, rubyMat, txA + tsa * 0.075, aTbY + 0.004, tzA - 0.028, rB, 0, tYaw);
        box(0.13, 0.056, 0.024, smokeLensMat, txA - tsa * 0.105, aTbY + 0.034, tzA - 0.028, rB, 0, tYaw);
        box(0.13, 0.048, 0.024, m.rev || smokeLensMat, txA - tsa * 0.105, aTbY - 0.024, tzA - 0.028, rB, 0, tYaw);
        box(0.37, 0.009, 0.028, darkMat, txA, aTbY + 0.004, tzA - 0.030, rB, 0, tYaw);
      }
      // Zona central del paragolpes trasero limpia (SIN PATENTE!)
      var bpCenterZ = rearFaceZ(d.rBumpY + 0.10, 0) - 0.105;
      box(0.84 * ws, 0.016, 0.02, darkMat, 0, d.rBumpY + 0.18, bpCenterZ + 0.045, rB);
    }

    // 13b. ESCAPE DE TITANIO CON PUNTA AZULADA/QUEMADA (lado izquierdo +X)
    if (cfg.exhaust === "ti_burned_left") {
      var btTex = createBurntTiTex();
      var btMat = new T.MeshStandardMaterial({
        map: btTex, roughness: 0.22, metalness: 0.88,
        envMap: m.envMap || null, envMapIntensity: 1.05, side: T.DoubleSide
      });
      var exLX = 0.50 * ws * (1 - d.tailTaper * 0.45);
      var exLY = d.floorY + 0.048;
      var exLZ = rearFaceZ(0.10, exLX) - 0.12;
      var canGeo = new T.CylinderGeometry(0.072, 0.072, 0.26, 12);
      canGeo.rotateX(Math.PI / 2);
      mesh(canGeo, tiMat, exLX, exLY + 0.008, exLZ + 0.16, rB, 0.06, -0.06);
      var tipGeo = new T.CylinderGeometry(0.056, 0.054, 0.20, 14, 1, true);
      tipGeo.rotateX(Math.PI / 2);
      mesh(tipGeo, btMat, exLX + 0.01, exLY + 0.005, exLZ - 0.02, rB, 0.06, -0.06);
      var boreTiGeo = new T.CylinderGeometry(0.046, 0.046, 0.20, 12);
      boreTiGeo.rotateX(Math.PI / 2);
      mesh(boreTiGeo, darkMat, exLX + 0.01, exLY + 0.005, exLZ - 0.012, rB, 0.06, -0.06);
      res.exhaustPos = new T.Vector3(exLX + 0.01, exLY + 0.005, exLZ - 0.13);
    }

    // 13c. GANCHO DE REMOLQUE TRASERO ROJO
    if (cfg.towHookRear) {
      var thMat = new T.MeshStandardMaterial({ color: g.lin(0xd91c22), roughness: 0.34, metalness: 0.45 });
      var thZ = rearFaceZ(d.floorY + 0.06, 0) - 0.105;
      mesh(new T.TorusGeometry(0.036, 0.010, 6, 12), thMat, -0.04, d.floorY + 0.035, thZ, rB, Math.PI * 0.42);
      box(0.026, 0.022, 0.08, thMat, -0.04, d.floorY + 0.048, thZ + 0.04, rB);
      box(0.08, 0.020, 0.05, thMat, 0.04, d.floorY + 0.040, thZ + 0.02, rB);
    }

    // 1. SPLITTER
    var sp = cfg.splitter || "";
    if (sp && !d.isRaid) {
      if (sp === "gt" || sp === "time_attack" || sp === "proto") {
        var spDepth = sp === "time_attack" ? 0.62 : (sp === "proto" ? 0.50 : 0.48);
        var spW = (sp === "time_attack" ? 1.98 : 1.90) * ws;
        mesh(g.splitter(spW, spDepth, 0.022), m.carbon, 0, d.floorY - 0.022, d.fz - 0.08, fB);
        // Derivas verticales en las puntas + tensores hasta el paragolpes
        for (var se = -1; se <= 1; se += 2) {
          box(0.016, 0.10, 0.26, m.carbon, se * spW * 0.47, d.floorY + 0.02, d.fz + 0.04, fB);
          var rodLen = sp === "time_attack" ? 0.26 : 0.19;
          var rod = mesh(new T.CylinderGeometry(0.006, 0.006, rodLen, 5), m.chrome, se * 0.34 * ws, d.floorY + rodLen * 0.42, d.fz + spDepth * 0.42, fB, -0.62);
          rod.castShadow = false;
        }
        box(spW * 0.40, 0.012, 0.022, accLipMat, 0, d.floorY - 0.030, d.fz + spDepth * 1.02 - 0.08, fB);   // filo de color en el borde de ataque
      } else if (sp === "rally") {
        box(1.62 * ws, 0.016, 0.026, accLipMat, 0, d.floorY - 0.012, d.fz + 0.285, fB);
        for (var sr = -1; sr <= 1; sr += 2) {
          mesh(new T.CylinderGeometry(0.007, 0.007, 0.16, 5), m.chrome, sr * 0.36 * ws, d.floorY + 0.065, d.fz + 0.20, fB, -0.28);
        }
      } else if (sp === "lip") {
        // Labio de calle fino, pegado por debajo del paragolpes
        mesh(g.splitter(1.80 * ws, 0.40, 0.018), d.isStreet ? m.sec : m.carbon, 0, d.floorY - 0.020, d.fz - 0.05, fB);
      }
    }

    // 2. CANARDS extra apilados sobre el canard de serie (hundidos en la esquina del paragolpes)
    var nCan = cfg.canards | 0;
    if (nCan > 0 && !d.isRaid) {
      var canX = (0.86 * (1.0 - d.noseTaper * 0.55)) * ws;
      var canZ = d.fz - 0.04 - d.noseCurve * 0.42;
      var canBaseY = d.floorY + (d.isHyper ? 0.075 : (d.isGt ? 0.095 : 0.105));
      var first = d.isStreet ? 0 : 1;          // los autos de calle no traen canard de serie
      for (var cn = first; cn < first + nCan; cn++) {
        var cy = canBaseY + cn * 0.062;
        var cw = 0.13 - cn * 0.012;
        box(cw, 0.014, 0.21 - cn * 0.02, m.carbon,  canX - 0.012 * cn, cy, canZ - 0.012 * cn, fB, 0.30, -0.32, -0.20);
        box(cw, 0.014, 0.21 - cn * 0.02, m.carbon, -canX + 0.012 * cn, cy, canZ - 0.012 * cn, fB, 0.30,  0.32,  0.20);
      }
    }

    // 3. BRANQUIAS laterales detrás de la rueda delantera (3 lamas al ras de la chapa)
    if (cfg.gills) {
      var glZ = d.halfBase - d.archWellR - 0.20;
      var glY = d.floorY + (d.sillTopY - d.floorY) * 0.60;
      if (glZ - 0.10 > d.cabFrontZ + 0.02 || true) {
        for (var gs = -1; gs <= 1; gs += 2) {
          var gx = gs * (bodyHalfAt(glZ) + 0.004);
          box(0.012, 0.19, 0.20, darkMat, gx - gs * 0.004, glY, glZ, kit);
          for (var gl = 0; gl < 3; gl++) {
            box(0.016, 0.022, 0.19, m.carbon, gx + gs * 0.004, glY + 0.06 - gl * 0.06, glZ, kit, 0.30);
          }
        }
      }
    }

    // 4. FALDONES
    var sk = cfg.skirts || "";
    if (sk && !d.isRaid) {
      var skZ0 = -d.halfBase + d.archWellR + 0.05, skZ1 = d.halfBase - d.archWellR - 0.05;
      var skLen = Math.max(0.6, skZ1 - skZ0), skMid = (skZ0 + skZ1) * 0.5;
      for (var ks = -1; ks <= 1; ks += 2) {
        var kx = ks * (d.halfW + 0.012);
        if (sk === "widebody") {
          box(0.10, 0.11, skLen, m.paint, ks * (d.halfW + 0.012), d.floorY + 0.05, skMid, kit);
          box(0.05, 0.014, skLen + 0.04, m.carbon, ks * (d.halfW + 0.066), d.floorY - 0.002, skMid, kit);
        } else {
          box(0.085, 0.022, skLen, m.carbon, kx + ks * 0.012, d.floorY - 0.004, skMid, kit);
        }
        // Aleta de salida delante de la rueda trasera
        box(0.016, 0.12, 0.20, m.carbon, kx + ks * (sk === "widebody" ? 0.085 : 0.048), d.floorY + 0.045, skZ0 + 0.10, kit);
        if (sk === "tunnel") {
          box(0.014, 0.085, skLen * 0.86, m.carbon, kx + ks * 0.050, d.floorY + 0.030, skMid, kit);
          for (var tn = 0; tn < 3; tn++) {
            box(0.07, 0.06, 0.012, m.carbon, kx + ks * 0.018, d.floorY + 0.022, skZ0 + skLen * (0.28 + tn * 0.22), kit, 0, ks * 0.5);
          }
        }
      }
    }

    // 5. SOBREGUARDABARROS atornillados con remaches (widebody de drift)
    var ovf = cfg.overFenders || "";
    if (ovf) {
      var ovR = d.archWellR + 0.045;
      var ovGeo = new T.TorusGeometry(ovR, 0.05, 6, 16, Math.PI);
      ovGeo.rotateY(Math.PI / 2);
      ovGeo.scale(1.25, 1, 1);
      var rivGeo = new T.SphereGeometry(0.011, 6, 4);
      var zs = (ovf === "both") ? [d.halfBase, -d.halfBase] : [-d.halfBase];
      for (var oz = 0; oz < zs.length; oz++) {
        for (var os = -1; os <= 1; os += 2) {
          var ox = os * (0.89 * ws + 0.040);
          var ov = mesh(ovGeo, m.paint, ox, d.archCenterY, zs[oz], kit);
          ov.castShadow = c.shadows;
          for (var rv = 0; rv < 9; rv++) {
            var ra = (0.10 + (rv / 8) * 0.80) * Math.PI;
            mesh(rivGeo, rivetMat, ox + os * 0.030, d.archCenterY + Math.sin(ra) * (ovR + 0.050), zs[oz] + Math.cos(ra) * (ovR + 0.050), kit);
          }
        }
      }
    }

    // 6. DIFUSOR profundo: plano inclinado + aletas largas, siempre por debajo de la patente
    var nDif = cfg.diffuser | 0;
    if (nDif > 0 && !d.isRaid) {
      var dfW = 1.46 * ws * (1 - d.tailTaper * 0.4);
      box(dfW, 0.014, 0.28, m.carbon, 0, d.floorY + 0.045, d.rz - 0.07, rB, 0.24);
      for (var dn = 0; dn < nDif; dn++) {
        var dx = (nDif === 1) ? 0 : (-0.5 + dn / (nDif - 1)) * (dfW - 0.06);
        if (Math.abs(dx) < 0.11 && (cfg.exhaust === "center_dual")) continue;   // deja libre la salida de escape central
        box(0.014, 0.10, 0.27, m.carbon, dx, d.floorY + 0.010, d.rz - 0.075, rB, 0.20);
      }
      box(0.06, 0.05, 0.022, new T.MeshBasicMaterial({ color: 0xff1e2d }), 0, d.floorY + 0.100, d.rz - 0.205, rB); // luz de lluvia
    }

    // 7. ALETA DE TIBURÓN (prototipos)
    if (cfg.sharkFin) {
      var sfZ0 = d.roofZ - d.roofLen * 0.30, sfZ1 = wz + 0.16;
      var sfTop = d.roofY + 0.10;
      var sh = new T.Shape();
      sh.moveTo(sfZ0, d.roofY - 0.03);
      sh.lineTo(sfZ0 - 0.30, sfTop);
      sh.lineTo(sfZ1 + 0.10, sfTop - 0.02);
      sh.lineTo(sfZ1, dkY - 0.03);
      sh.lineTo((sfZ0 + sfZ1) * 0.5, deckY((sfZ0 + sfZ1) * 0.5) - 0.06);
      sh.closePath();
      var sfGeo = new T.ExtrudeGeometry(sh, { depth: 0.022, bevelEnabled: false });
      sfGeo.translate(0, 0, -0.011);
      sfGeo.rotateY(-Math.PI / 2);
      sfGeo.computeVertexNormals();
      var fin = mesh(sfGeo, m.paint, 0, 0, 0, kit);
      fin.castShadow = c.shadows;
    }

    // 8. TOMA DE TECHO (autos de pista y raid; los rally de serie ya la traen)
    if (cfg.roofScoop && (d.isGt || d.isHyper || d.isRaid)) {
      var rsZ = d.roofZ + d.roofLen * 0.18;
      var rsSh = new T.Shape();
      rsSh.moveTo(rsZ + 0.20, d.roofY + 0.005);
      rsSh.lineTo(rsZ + 0.17, d.roofY + 0.085);
      rsSh.lineTo(rsZ - 0.20, d.roofY + 0.060);
      rsSh.lineTo(rsZ - 0.36, d.roofY + 0.000);
      rsSh.closePath();
      var rsGeo = new T.ExtrudeGeometry(rsSh, { depth: 0.24, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 });
      rsGeo.translate(0, 0, -0.12);
      rsGeo.rotateY(-Math.PI / 2);
      rsGeo.computeVertexNormals();
      mesh(rsGeo, m.carbon, 0, 0, 0, kit);
      box(0.20, 0.050, 0.02, darkMat, 0, d.roofY + 0.046, rsZ + 0.196, kit, -0.36);
    }

    // 9. CAJAS DE AIRE LATERALES (Grupo B)
    if (cfg.sideBoxes) {
      var sbZ = -d.halfBase + d.archWellR + 0.26;
      var sbY2 = d.floorY + (d.sillTopY - d.floorY) * 0.66;
      for (var bs = -1; bs <= 1; bs += 2) {
        var bx = bs * (bodyHalfAt(sbZ) + 0.022);
        box(0.09, 0.20, 0.42, m.paint, bx, sbY2, sbZ, kit);
        box(0.07, 0.15, 0.02, darkMat, bx + bs * 0.004, sbY2, sbZ + 0.212, kit);
      }
    }

    // 10. LAMAS DE CAPÓ (dos salidas de aire con persianas, apoyadas sobre el capó)
    if (cfg.hoodLouvers === true) {
      var hlZc = d.cabFrontZ + (frontMaxZ - d.cabFrontZ) * 0.42;
      for (var hs = -1; hs <= 1; hs += 2) {
        var hx = hs * 0.30 * ws;
        var hy0 = hoodY(hlZc) + 0.030;
        var slope = Math.atan2(hoodY(hlZc + 0.2) - hoodY(hlZc - 0.2), 0.4);
        box(0.26, 0.012, 0.40, darkMat, hx, hy0 - 0.004, hlZc, kit, -slope);
        for (var hv = 0; hv < 5; hv++) {
          var hz = hlZc - 0.16 + hv * 0.08;
          box(0.25, 0.012, 0.050, m.paint, hx, hoodY(hz) + 0.036, hz, kit, -slope + 0.42);
        }
      }
      // Lomo central del capó
      box(0.34, 0.03, (frontMaxZ - d.cabFrontZ) * 0.50, m.paint, 0, hoodY(hlZc) + 0.030, hlZc + 0.02, kit, -Math.atan2(hoodY(hlZc + 0.2) - hoodY(hlZc - 0.2), 0.4));
    }

    // 11. FAROS ESCAMOTEABLES levantados + pilotos finos en la trompa
    if (cfg.popups === true && c.lights && c.lights.headGrpL) {
      var grpL = c.lights.headGrpL, grpR = c.lights.headGrpR;
      var oldL = grpL.position.clone(), oldRotL = grpL.rotation.clone();
      var puZ = frontMaxZ - 0.40;
      var puX = Math.min(0.56 * ws, bodyHalfAt(puZ) - 0.26);
      var lensH = 0.085;
      var puY = hoodY(puZ) + 0.02 + lensH * 0.5;
      var pods = [[grpL, 1], [grpR, -1]];
      for (var pp = 0; pp < pods.length; pp++) {
        var gp = pods[pp][0], sg = pods[pp][1];
        gp.position.set(sg * puX, puY, puZ);
        gp.rotation.set(0, 0, 0);
        gp.scale.set(0.82, lensH / Math.max(0.05, (gp.children[0].geometry.parameters.height || 0.115)), 1.0);
        // Tapa del faro (color carrocería) + mejillas, hundidas en el capó
        box(0.36, 0.022, 0.26, m.paint, sg * puX, puY + lensH * 0.5 + 0.008, puZ - 0.085, kit, 0.10);
        box(0.022, lensH + 0.05, 0.24, m.paint, sg * (puX + 0.17), puY - 0.012, puZ - 0.085, kit);
        box(0.022, lensH + 0.05, 0.24, m.paint, sg * (puX - 0.17), puY - 0.012, puZ - 0.085, kit);
        box(0.34, lensH + 0.04, 0.02, darkMat, sg * puX, puY - 0.012, puZ - 0.20, kit);
      }
      // Pilotos / intermitentes ámbar donde estaban las ópticas fijas
      var ambMat = new T.MeshStandardMaterial({ color: 0xff9a1f, emissive: 0xff7a00, emissiveIntensity: 0.55, roughness: 0.3 });
      var mkMat = new T.MeshStandardMaterial({ color: 0xe9eef5, emissive: 0xfff1d0, emissiveIntensity: 0.35, roughness: 0.2 });
      for (var mk = -1; mk <= 1; mk += 2) {
        var mg = new T.Group();
        mg.position.set(mk * oldL.x, oldL.y, oldL.z);
        mg.rotation.set(oldRotL.x, mk * oldRotL.y, 0);
        var b1 = new T.Mesh(new T.BoxGeometry(0.36, 0.050, 0.05), darkMat); b1.position.z = 0.004;
        var b2 = new T.Mesh(new T.BoxGeometry(0.15, 0.036, 0.03), ambMat); b2.position.set(mk * 0.095, 0, 0.030);
        var b3 = new T.Mesh(new T.BoxGeometry(0.15, 0.036, 0.03), mkMat); b3.position.set(-mk * 0.075, 0, 0.030);
        mg.add(b1, b2, b3);
        fB.add(mg);
      }
    }

    // 12. PANEL TRASERO OSCURO entre las ópticas + catadióptrico corrido
    if (cfg.tailBar === true) {
      var tbY = d.isHyper ? 0.45 : (d.isGt ? 0.51 : 0.60);
      var tbW = Math.max(0.30, (0.50 * ws - 0.21) * 2);
      box(tbW, 0.105, 0.03, darkMat, 0, tbY, d.rz - 0.050, rB);
      box(tbW - 0.04, 0.020, 0.012, new T.MeshStandardMaterial({ color: 0x9c1414, emissive: 0x5a0808, emissiveIntensity: 0.6, roughness: 0.3 }), 0, tbY - 0.030, d.rz - 0.068, rB);
    }

    // 13. ESCAPES
    var ex = cfg.exhaust || "";
    var exY = Math.max(d.floorY + 0.06, (d.rBumpY || (d.floorY + 0.12)) - 0.08);
    function pipe(r, len, x, y, z, parent, sideways) {
      var pg = new T.CylinderGeometry(r, r, len, 12, 1, true);
      var bg = new T.CylinderGeometry(r * 0.80, r * 0.80, len * 0.98, 10);
      if (sideways) { pg.rotateZ(Math.PI / 2); bg.rotateZ(Math.PI / 2); } else { pg.rotateX(Math.PI / 2); bg.rotateX(Math.PI / 2); }
      var pm = mesh(pg, tiMat, x, y, z, parent); pm.material.side = T.DoubleSide;
      mesh(bg, darkMat, x, y, z + (sideways ? 0 : 0.012), parent);
    }
    if (ex === "center_dual") {
      pipe(0.046, 0.16, 0.085, d.floorY + 0.045, d.rz - 0.19, rB);
      pipe(0.046, 0.16, -0.085, d.floorY + 0.045, d.rz - 0.19, rB);
      res.exhaustPos = new T.Vector3(0, d.floorY + 0.045, d.rz - 0.20);
    } else if (ex === "single_right") {
      pipe(0.062, 0.30, -0.50 * ws * (1 - d.tailTaper * 0.5), exY, d.rz - 0.17, rB);
      res.exhaustPos = new T.Vector3(-0.50 * ws * (1 - d.tailTaper * 0.5), exY, d.rz - 0.30);
    } else if (ex === "side_dual") {
      var sxZ = -d.halfBase + d.archWellR + 0.20;
      pipe(0.040, 0.16, -(d.halfW + 0.02), d.floorY + 0.050, sxZ, kit, true);
      pipe(0.040, 0.16, -(d.halfW + 0.02), d.floorY + 0.050, sxZ + 0.11, kit, true);
      res.exhaustPos = new T.Vector3(-(d.halfW + 0.16), d.floorY + 0.05, sxZ + 0.05);
      res.exhaustSide = true;
    }

    // ------------------------------------------------------------------
    // OFF-ROAD / RAID
    // ------------------------------------------------------------------
    var ledMat = null;
    function leds() {
      if (!ledMat) ledMat = new T.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xfff3cf, emissiveIntensity: 0.65, roughness: 0.2 });
      return ledMat;
    }
    var tubeMat = new T.MeshStandardMaterial({ color: 0x15181d, roughness: 0.5, metalness: 0.7 });
    function tube(r, ax, ay, az, bx2, by2, bz2, parent) {
      var a = new T.Vector3(ax, ay, az), b = new T.Vector3(bx2, by2, bz2);
      var len = a.distanceTo(b);
      var tg = new T.CylinderGeometry(r, r, len, 7);
      var tm = new T.Mesh(tg, tubeMat);
      tm.position.copy(a).add(b).multiplyScalar(0.5);
      tm.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize());
      (parent || kit).add(tm);
      return tm;
    }

    var bb = cfg.bullbar || "";
    if (bb) {
      var bz = frontMaxZ + 0.03;                      // justo delante de la trompa
      var by = d.isOffroad ? 0.62 : (d.floorY + 0.20);
      var bw = noseHalf * 0.74;
      if (bb === "tube" || bb === "nerf") {
        // Defensa tubular: travesaño bajo + aro superior + dos parantes anclados al paragolpes
        tube(0.030, -bw, by, bz + 0.07, bw, by, bz + 0.07, fB);
        tube(0.026, -bw * 0.62, by + 0.30, bz + 0.05, bw * 0.62, by + 0.30, bz + 0.05, fB);
        for (var tb = -1; tb <= 1; tb += 2) {
          tube(0.026, tb * bw * 0.62, by - 0.06, bz + 0.07, tb * bw * 0.62, by + 0.30, bz + 0.05, fB);
          tube(0.026, tb * bw, by, bz + 0.07, tb * bw * 0.62, by + 0.30, bz + 0.05, fB);
          tube(0.024, tb * bw * 0.62, by + 0.02, bz + 0.07, tb * bw * 0.62, by + 0.02, bz - 0.20, fB);   // anclaje al chasis
          if (bb === "tube") {
            var lampG = new T.CylinderGeometry(0.075, 0.075, 0.05, 14); lampG.rotateX(Math.PI / 2);
            mesh(lampG, tubeMat, tb * bw * 0.30, by + 0.19, bz + 0.07, fB);
            var lensG = new T.CylinderGeometry(0.064, 0.064, 0.012, 14); lensG.rotateX(Math.PI / 2);
            mesh(lensG, leds(), tb * bw * 0.30, by + 0.19, bz + 0.100, fB);
          }
        }
      } else if (bb === "winch") {
        // Paragolpes de acero con malacate y gancho
        box(noseHalf * 1.70, 0.20, 0.16, tubeMat, 0, by - 0.02, bz + 0.07, fB);
        var drum = new T.CylinderGeometry(0.055, 0.055, 0.30, 10); drum.rotateZ(Math.PI / 2);
        mesh(drum, tiMat, 0, by + 0.11, bz + 0.06, fB);
        box(0.36, 0.04, 0.12, tubeMat, 0, by + 0.075, bz + 0.06, fB);
        var hook = new T.TorusGeometry(0.035, 0.011, 6, 10);
        mesh(hook, accLipMat, 0, by - 0.02, bz + 0.165, fB);
        for (var wk = -1; wk <= 1; wk += 2) {
          var shk = new T.TorusGeometry(0.032, 0.012, 6, 10);
          mesh(shk, accLipMat, wk * noseHalf * 0.62, by - 0.03, bz + 0.160, fB);
        }
      } else if (bb === "plate") {
        // Raid de fábrica: travesaño bajo integrado + ganchos de remolque
        tube(0.030, -bw, by - 0.02, bz + 0.06, bw, by - 0.02, bz + 0.06, fB);
        for (var pl = -1; pl <= 1; pl += 2) {
          tube(0.024, pl * bw * 0.7, by - 0.02, bz + 0.06, pl * bw * 0.7, by - 0.02, bz - 0.20, fB);
          mesh(new T.TorusGeometry(0.034, 0.011, 6, 10), accLipMat, pl * bw * 0.36, by - 0.02, bz + 0.10, fB, Math.PI / 2);
        }
      }
    }
    if (cfg.skid && d.isRaid && res.wingBuilt) {
      // (el patín delantero de serie solo se arma junto al alerón Dakar original)
      box(1.24 * ws / 1.10, 0.07, 0.64, m.chrome, 0, 0.27, d.fz + 0.02, fB, -0.40);
    }

    var lb = cfg.lightBar || "";
    if (lb) {
      var lbY = d.roofY + (lb === "rack" ? 0.135 : 0.045);
      var lbZ = (lb === "rack") ? (d.roofZ + d.roofLen * 0.42) : (d.zFrontTop - 0.02);
      var lbW = d.roofW * (lb === "roof_big" ? 0.92 : 0.80);
      if (lb === "roof_big" || lb === "rack") {
        var nL = lb === "roof_big" ? 8 : 4;
        var lr = Math.min(0.075, lbW / (nL * 2.3));
        box(lbW, 0.03, 0.05, tubeMat, 0, lbY - 0.005, lbZ - 0.02, kit);
        for (var bl = 0; bl < nL; bl++) {
          var lx = (-0.5 + (bl + 0.5) / nL) * lbW;
          var hg = new T.CylinderGeometry(lr, lr * 0.86, 0.07, 12); hg.rotateX(Math.PI / 2);
          mesh(hg, tubeMat, lx, lbY + lr + 0.005, lbZ, kit);
          var lg2 = new T.CylinderGeometry(lr * 0.86, lr * 0.86, 0.012, 12); lg2.rotateX(Math.PI / 2);
          mesh(lg2, leds(), lx, lbY + lr + 0.005, lbZ + 0.038, kit);
        }
        if (lb !== "rack") { box(0.03, 0.05, 0.05, tubeMat, lbW * 0.42, lbY - 0.02, lbZ - 0.02, kit); box(0.03, 0.05, 0.05, tubeMat, -lbW * 0.42, lbY - 0.02, lbZ - 0.02, kit); }
      } else {
        // Barra LED recta sobre el borde delantero del techo
        box(lbW, 0.065, 0.075, tubeMat, 0, lbY + 0.012, lbZ - 0.02, kit);
        box(lbW - 0.05, 0.040, 0.012, leds(), 0, lbY + 0.012, lbZ + 0.020, kit);
        box(0.035, 0.05, 0.06, tubeMat, lbW * 0.44, lbY - 0.025, lbZ - 0.02, kit);
        box(0.035, 0.05, 0.06, tubeMat, -lbW * 0.44, lbY - 0.025, lbZ - 0.02, kit);
      }
      res.lightBarPos = {
        x: lbW * 0.28,
        y: lbY + ((lb === "roof_big" || lb === "rack") ? 0.065 : 0.012),
        z: lbZ + 0.04,
        width: lbW
      };
    }

    var spr = cfg.spare || "";
    if (spr && d.isRaid && !d.isOffroad) {
      // Ruedas de auxilio acostadas sobre la caja trasera, siguiendo su pendiente
      var spZ = (d.cabRearZ + d.rz) * 0.5 - 0.10;
      var spR = d.RwArch * 0.90, spT = 0.24;
      var slopeR = Math.atan2(deckY(spZ + 0.25) - deckY(spZ - 0.25), 0.5);
      var xs = (spr === "bed_twin") ? [-(spR + 0.03), (spR + 0.03)] : [0];
      if (spr === "bed_twin" && (spR * 2 + 0.03) > bodyHalfAt(spZ) * 0.92) xs = [0];
      for (var si = 0; si < xs.length; si++) {
        var tg2 = new T.CylinderGeometry(spR, spR, spT, 18);
        var tm2 = mesh(tg2, m.tire, xs[si], deckY(spZ) + spT * 0.5 - 0.02, spZ, kit, -slopeR);
        tm2.castShadow = c.shadows;
        var hb2 = new T.CylinderGeometry(spR * 0.52, spR * 0.52, spT + 0.012, 12);
        mesh(hb2, m.rim, xs[si], deckY(spZ) + spT * 0.5 - 0.02, spZ, kit, -slopeR);
        box(0.05, 0.03, spR * 2.1, accLipMat, xs[si], deckY(spZ) + spT - 0.01, spZ, kit, -slopeR);   // cincha de amarre
      }
    }

    if (cfg.snorkel) {
      // Snorkel: sube pegado al pilar A derecho, desde el guardabarros hasta el techo
      var snZ = d.cabFrontZ + 0.10;
      var snX = -(bodyHalfAt(snZ) - 0.015);
      var snY0 = d.sillTopY - 0.06;
      var topX = -(d.roofW * 0.5 + 0.035);
      tube(0.038, snX, snY0, snZ + 0.20, snX, snY0 + 0.05, snZ, kit);
      tube(0.036, snX, snY0 + 0.03, snZ, topX, d.roofY + 0.02, d.zFrontTop - 0.05, kit);
      box(0.10, 0.11, 0.12, tubeMat, topX, d.roofY + 0.05, d.zFrontTop - 0.02, kit);
      box(0.08, 0.085, 0.012, darkMat, topX, d.roofY + 0.05, d.zFrontTop + 0.042, kit);
    }

    if (cfg.sandLadders && d.isOffroad) {
      var ladMat = new T.MeshStandardMaterial({ color: g.lin(0xea580c), roughness: 0.6, metalness: 0.2 });
      for (var ld = -1; ld <= 1; ld += 2) {
        box(0.30, 0.03, d.roofLen * 0.56, ladMat, ld * d.roofW * 0.26, d.roofY + 0.128, d.roofZ - d.roofLen * 0.08, kit);
      }
    }

    if (c.shadows && !c.lite) {
      kit.traverse(function (o) { if (o.isMesh && o.geometry && o.geometry.boundingSphere === null) { o.geometry.computeBoundingSphere(); } });
    }
    B.add(kit);
    return res;
  }

  window.CMR.AeroKitsHD = { build: build, envelopeY: envelopeY };
})();
