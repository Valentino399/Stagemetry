/* ==========================================================
   CMR 04 PRO v2 — GFX Parte 1 (v1.1 Optimizada 60 FPS)
   Texturas PBR de alta nitidez optimizadas para GPU integrada/media:
   - Albedo 512x512 nítido (4x menos ancho de banda GPU que 1024px)
   - Normal Map 256x256 Sobel solo en carreteras (relieve sin sobrecarga)
   - Grava y terreno 100% mates (cero manchas blancas/aceitosas al sol)
   - Asfalto mojado con brillo selectivo en lluvia + hielo en nieve.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function hash2(ix, iy, seed) {
    var h = (ix * 374761393 + iy * 668265263 + seed * 1442695041) | 0;
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function tileNoise(u, v, period, seed) {
    var x = u * period, y = v * period;
    var ix = Math.floor(x), iy = Math.floor(y);
    var fx = x - ix, fy = y - iy;
    var sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    var x0 = ((ix % period) + period) % period;
    var y0 = ((iy % period) + period) % period;
    var x1 = (x0 + 1) % period, y1 = (y0 + 1) % period;
    var a = hash2(x0, y0, seed), b = hash2(x1, y0, seed);
    var c = hash2(x0, y1, seed), d = hash2(x1, y1, seed);
    return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
  }

  function tileFbm(u, v, basePeriod, octaves, seed) {
    var sum = 0, amp = 0.5, norm = 0, p = basePeriod;
    for (var o = 0; o < octaves; o++) {
      sum += tileNoise(u, v, p, seed + o * 31) * amp;
      norm += amp; amp *= 0.5; p *= 2;
    }
    return sum / norm;
  }

  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
  function clamp255(x) { return x < 0 ? 0 : (x > 255 ? 255 : (x | 0)); }

  function heightToNormalCanvas(heights, size, strength) {
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d");
    var img = ctx.createImageData(size, size);
    var data = img.data;
    function hAt(x, y) { return heights[((y + size) & (size - 1)) * size + ((x + size) & (size - 1))]; }

    for (var y = 0; y < size; y++) {
      for (var x = 0; x < size; x++) {
        var tl = hAt(x - 1, y - 1), t = hAt(x, y - 1), tr = hAt(x + 1, y - 1);
        var l  = hAt(x - 1, y),                        r  = hAt(x + 1, y);
        var bl = hAt(x - 1, y + 1), b = hAt(x, y + 1), br = hAt(x + 1, y + 1);
        var dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
        var dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
        var nx = -dx * strength, ny = -dy * strength, nz = 1.0;
        var inv = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        var idx = (y * size + x) * 4;
        data[idx]     = clamp255((nx * inv * 0.5 + 0.5) * 255);
        data[idx + 1] = clamp255((ny * inv * 0.5 + 0.5) * 255);
        data[idx + 2] = clamp255((nz * inv * 0.5 + 0.5) * 255);
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function arrayToGrayCanvas(arr, size) {
    var c = document.createElement("canvas");
    c.width = size; c.height = size;
    var ctx = c.getContext("2d");
    var img = ctx.createImageData(size, size);
    var data = img.data;
    for (var i = 0; i < arr.length; i++) {
      var v = clamp255(arr[i] * 255);
      var idx = i * 4;
      data[idx] = v; data[idx + 1] = v; data[idx + 2] = v; data[idx + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function wrapTex(canvas, rx, ry, isColor) {
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    tex.anisotropy = 4; // Equilibrio ideal entre nitidez y FPS
    if (isColor) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function rutProfile(u) {
    var d1 = (u - 0.29) / 0.11;
    var d2 = (u - 0.71) / 0.11;
    return Math.exp(-d1 * d1) + Math.exp(-d2 * d2);
  }

  function edgeProfile(u) {
    var distEdge = Math.min(u, 1 - u);
    return clamp01(1.0 - distEdge / 0.13);
  }

  // 1. GRAVA HD MATE (Tierra natural, roderas profundas, cero reflejo plástico/aceitoso)
  function buildGravelSet() {
    var HSIZE = 256, ASIZE = 512;
    var heights = new Float32Array(HSIZE * HSIZE);

    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    for (var y = 0; y < HSIZE; y++) {
      var v = y / HSIZE;
      for (var x = 0; x < HSIZE; x++) {
        var u = x / HSIZE;
        var rut = rutProfile(u), edge = edgeProfile(u);
        var nMacro = tileFbm(u, v, 6, 3, 101);
        var nPebble = tileNoise(u, v, 44, 131);
        // Sutil efecto "serrucho" (washboard) transversal típico de caminos de ripio + canto rodado en bordes!
        var washboard = Math.sin(v * Math.PI * 16.0 + nMacro * 2.4) * 0.032 * (0.4 + rut * 0.6);
        heights[y * HSIZE + x] = clamp01(0.52 - rut * 0.25 + edge * 0.24 + washboard + (nMacro - 0.5) * 0.18 + (nPebble - 0.5) * 0.20);
      }
    }

    for (var y = 0; y < ASIZE; y++) {
      var hy = (y >> 1);
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE, hx = (x >> 1);
        var rut = rutProfile(u), edge = edgeProfile(u);
        var hVal = heights[hy * HSIZE + hx];
        var micro = hash2(x, y, 199);

        var r = 158 - rut * 36 - edge * 40 + (hVal - 0.5) * 40 + (micro - 0.5) * 24;
        var g = 120 - rut * 30 - edge * 26 + (hVal - 0.5) * 32 + (micro - 0.5) * 18;
        var b = 78  - rut * 20 - edge * 18 + (hVal - 0.5) * 22 + (micro - 0.5) * 14;

        if (edge > 0.55) {
          var mf = (edge - 0.55) / 0.45;
          r = r * (1 - mf * 0.35) + 80 * mf * 0.35;
          g = g * (1 - mf * 0.25) + 92 * mf * 0.25;
        }
        var idx = (y * ASIZE + x) * 4;
        d[idx] = clamp255(r); d[idx + 1] = clamp255(g); d[idx + 2] = clamp255(b); d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Marcas sutiles longitudinales de barro seco y arrastre en roderas
    ctx.fillStyle = "rgba(62, 42, 24, 0.14)";
    ctx.fillRect(ASIZE * 0.24, 0, ASIZE * 0.11, ASIZE);
    ctx.fillRect(ASIZE * 0.65, 0, ASIZE * 0.11, ASIZE);

    // Ripio mineral variado: cuarzo claro, granito gris y tierra oscura (más grueso hacia los bordes sueltos!)
    for (var p = 0; p < 3000; p++) {
      var px = hash2(p, 1, 211) * ASIZE;
      var py = hash2(p, 2, 223) * ASIZE;
      var pr = 1.0 + hash2(p, 3, 227) * 3.1;
      var edgeBias = Math.abs(px / ASIZE - 0.5) * 2.0;
      if (edgeBias > 0.64) pr *= 1.40;
      ctx.fillStyle = (p % 4 === 0) ? "rgba(224,204,172,0.48)"
        : ((p % 4 === 1) ? "rgba(138,128,116,0.45)"
        : ((p % 4 === 2) ? "rgba(96,74,52,0.40)" : "rgba(48,32,18,0.45)"));
      ctx.fillRect(px, py, pr, pr * 0.78);
    }

    return {
      map: wrapTex(cAlb, 1, 1, true),
      normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 1.8), 1, 1, false),
      roughnessMap: null,
      normalScale: 0.65,
      roughnessDry: 0.96,   // Tierra 100% mate (cero brillo blanco!)
      roughnessWet: 0.72,
      metalnessDry: 0.0,
      metalnessWet: 0.04,
      useEnvDry: false,
      useEnvWet: true
    };
  }

  // 2. ASFALTO HD (Grano mineral limpio + charcos reales SOLO en lluvia)
  function buildTarmacSet() {
    var HSIZE = 256, ASIZE = 512;
    var heights = new Float32Array(HSIZE * HSIZE);
    var roughsWet = new Float32Array(HSIZE * HSIZE);

    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    for (var y = 0; y < HSIZE; y++) {
      var v = y / HSIZE;
      for (var x = 0; x < HSIZE; x++) {
        var u = x / HSIZE;
        var rut = rutProfile(u), edge = edgeProfile(u);
        var nMacro = tileFbm(u, v, 5, 3, 307);
        var nGrain = tileNoise(u, v, 64, 313);
        var nCrack = Math.abs(tileFbm(u, v, 8, 3, 331) - 0.5);
        var crackMask = nCrack < 0.016 ? (1.0 - nCrack / 0.016) : 0.0;

        heights[y * HSIZE + x] = clamp01(0.54 - rut * 0.06 - crackMask * 0.22 + (nMacro - 0.5) * 0.08 + (nGrain - 0.5) * 0.12);
        var puddle = clamp01((0.50 - nMacro) * 3.2 + rut * 0.40);
        roughsWet[y * HSIZE + x] = clamp01(0.55 - puddle * 0.34 + edge * 0.25);
      }
    }

    for (var y = 0; y < ASIZE; y++) {
      var hy = (y >> 1);
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE, hx = (x >> 1);
        var rut = rutProfile(u), edge = edgeProfile(u);
        var hVal = heights[hy * HSIZE + hx];
        var grain = hash2(x, y, 353);

        // v5.24 — Asfalto de montaña CMR 2005: bordes sucios con gravilla, tierra y musgo húmedo en costados!
        var base = 50 - rut * 11 + (hVal - 0.5) * 28 + (grain - 0.5) * 18;
        var r = base, g = base + 2, b = base + 5;
        if (edge > 0.38) {
          var ef = (edge - 0.38) / 0.62;
          var mossMix = (grain > 0.55) ? 0.32 : 0.0;
          r = r * (1 - ef * 0.58) + (118 * (1 - mossMix) + 54 * mossMix) * ef * 0.58;
          g = g * (1 - ef * 0.58) + (102 * (1 - mossMix) + 74 * mossMix) * ef * 0.58;
          b = b * (1 - ef * 0.58) + (78  * (1 - mossMix) + 42 * mossMix) * ef * 0.58;
        }
        var idx = (y * ASIZE + x) * 4;
        d[idx] = clamp255(r); d[idx + 1] = clamp255(g); d[idx + 2] = clamp255(b); d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    for (var pt = 0; pt < 7; pt++) {
      var rx = 56 + hash2(pt, 11, 367) * (ASIZE - 190);
      var ry = hash2(pt, 13, 373) * (ASIZE - 90);
      var rw = 52 + hash2(pt, 17, 379) * 86;
      var rh = 38 + hash2(pt, 19, 383) * 72;
      ctx.fillStyle = (pt % 2 === 0) ? "rgba(32, 35, 41, 0.42)" : "rgba(74, 78, 86, 0.34)";
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = "rgba(18, 20, 24, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(rx, ry, rw, rh);
    }
    ctx.strokeStyle = "rgba(18, 20, 24, 0.52)";
    ctx.lineWidth = 1.6;
    for (var cr = 0; cr < 8; cr++) {
      var cx0 = 48 + hash2(cr, 23, 401) * (ASIZE - 96);
      var cy0 = hash2(cr, 29, 409) * ASIZE;
      ctx.beginPath();
      ctx.moveTo(cx0, cy0);
      for (var st = 1; st <= 5; st++) {
        cx0 += (hash2(cr * 10 + st, 31, 419) - 0.5) * 34;
        cy0 += 14 + hash2(cr * 10 + st, 37, 421) * 18;
        ctx.lineTo(cx0, cy0);
      }
      ctx.stroke();
    }

    // Huellas oscuras sutiles de goma en la trazada ideal + gravilla fina arrastrada en los bordes
    ctx.fillStyle = "rgba(20, 22, 26, 0.20)";
    ctx.fillRect(ASIZE * 0.25, 0, ASIZE * 0.09, ASIZE);
    ctx.fillRect(ASIZE * 0.66, 0, ASIZE * 0.09, ASIZE);
    for (var gr = 0; gr < 700; gr++) {
      var sideGr = (gr % 2 === 0) ? (hash2(gr, 5, 431) * 44) : (ASIZE - 44 + hash2(gr, 5, 433) * 44);
      var gy = hash2(gr, 6, 439) * ASIZE;
      ctx.fillStyle = (gr % 3 === 0) ? "rgba(150,136,114,0.34)" : "rgba(92,86,78,0.30)";
      ctx.fillRect(sideGr, gy, 2.2, 2.0);
    }

    ctx.fillStyle = "rgba(226, 231, 238, 0.74)";
    ctx.fillRect(29, 0, 9, ASIZE);
    ctx.fillRect(ASIZE - 38, 0, 9, ASIZE);

    ctx.fillStyle = "rgba(238, 192, 58, 0.76)";
    for (var y = 0; y < ASIZE; y += 128) ctx.fillRect(ASIZE * 0.5 - 5, y + 15, 10, 68);

    // Desgaste orgánico sobre las líneas laterales y centrales
    ctx.fillStyle = "rgba(46, 50, 56, 0.42)";
    for (var s = 0; s < 220; s++) {
      var sy = hash2(s, 7, 389) * ASIZE;
      ctx.fillRect(27, sy, 14, 2.4);
      ctx.fillRect(ASIZE - 41, sy, 14, 2.4);
      if (s % 2 === 0) ctx.fillRect(ASIZE * 0.5 - 7, sy, 14, 2.2);
    }

    return {
      map: wrapTex(cAlb, 1, 1, true),
      normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 1.5), 1, 1, false),
      roughnessMap: null,
      roughnessMapWet: wrapTex(arrayToGrayCanvas(roughsWet, HSIZE), 1, 1, false),
      normalScale: 0.55,
      roughnessDry: 0.84,
      roughnessWet: 0.36,
      metalnessDry: 0.02,
      metalnessWet: 0.12,
      useEnvDry: false,
      useEnvWet: true
    };
  }

  // 3. NIEVE HD (Nieve alpina limpia + roderas celestes satinadas sin destellos quemados)
  function buildSnowSet() {
    var HSIZE = 256, ASIZE = 512;
    var heights = new Float32Array(HSIZE * HSIZE);
    var roughs  = new Float32Array(HSIZE * HSIZE);

    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    for (var y = 0; y < HSIZE; y++) {
      var v = y / HSIZE;
      for (var x = 0; x < HSIZE; x++) {
        var u = x / HSIZE;
        var rut = rutProfile(u), edge = edgeProfile(u);
        var nDrift = tileFbm(u, v, 5, 3, 503);
        var nCrisp = tileNoise(u, v, 48, 521);
        heights[y * HSIZE + x] = clamp01(0.56 - rut * 0.28 + edge * 0.24 + (nDrift - 0.5) * 0.16 + (nCrisp - 0.5) * 0.08);
        roughs[y * HSIZE + x]  = clamp01(0.92 - rut * 0.38 + edge * 0.06);
      }
    }

    for (var y = 0; y < ASIZE; y++) {
      var hy = (y >> 1);
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE, hx = (x >> 1);
        var rut = rutProfile(u), edge = edgeProfile(u);
        var hVal = heights[hy * HSIZE + hx];
        var sparkle = hash2(x, y, 547);

        // v5.24 — Nieve CMR 2005 realista: bancos blancos claros + roderas oscuras de hielo/aguanieve marcadas!
        var r = 208 - rut * 92 - edge * 14 + (hVal - 0.5) * 26 + (sparkle - 0.5) * 12;
        var g = 216 - rut * 80 - edge * 10 + (hVal - 0.5) * 22 + (sparkle - 0.5) * 10;
        var b = 228 - rut * 62 - edge * 4  + (hVal - 0.5) * 18 + (sparkle - 0.5) * 8;
        if (rut > 0.55 && sparkle > 0.72) { r -= 26; g -= 24; b -= 20; }
        // Franja de nieve removida oscura justo en los límites de la pista
        if (edge > 0.65) { r -= 16; g -= 12; b -= 6; }

        var idx = (y * ASIZE + x) * 4;
        d[idx] = clamp255(r); d[idx + 1] = clamp255(g); d[idx + 2] = clamp255(b); d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Surcos longitudinales finos de neumáticos con clavos dentro de las roderas suecas!
    ctx.strokeStyle = "rgba(96, 128, 160, 0.28)";
    ctx.lineWidth = 1.4;
    var grooveXs = [0.24, 0.27, 0.30, 0.33, 0.67, 0.70, 0.73, 0.76];
    for (var gi = 0; gi < grooveXs.length; gi++) {
      ctx.beginPath();
      var gx0 = grooveXs[gi] * ASIZE;
      ctx.moveTo(gx0, 0);
      for (var gy0 = 32; gy0 <= ASIZE; gy0 += 32) {
        ctx.lineTo(gx0 + Math.sin(gy0 * 0.05 + gi * 1.7) * 2.4, gy0);
      }
      ctx.stroke();
    }
    // Pequeños parches de tierra/grava asomando bajo la nieve pisada en roderas
    for (var sd = 0; sd < 380; sd++) {
      var sx = ((sd % 2 === 0) ? 0.29 : 0.71) * ASIZE + (hash2(sd, 1, 563) - 0.5) * 46;
      var sy = hash2(sd, 2, 569) * ASIZE;
      ctx.fillStyle = "rgba(88, 76, 66, 0.22)";
      ctx.fillRect(sx, sy, 2.2, 5.5);
    }

    return {
      map: wrapTex(cAlb, 1, 1, true),
      normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 1.8), 1, 1, false),
      roughnessMap: wrapTex(arrayToGrayCanvas(roughs, HSIZE), 1, 1, false),
      normalScale: 0.65,
      roughnessDry: 0.90,
      roughnessWet: 0.68,
      metalnessDry: 0.02,
      metalnessWet: 0.05,
      useEnvDry: false,
      useEnvWet: true
    };
  }

  // 4. TERRENO / LADERAS HD (100% mate, sin normalMap costoso para disparar los FPS a 60!)
  function buildTerrainSet() {
    var ASIZE = 512;
    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    // Ruido multi-octava suave + variación orgánica sutil de pradera (sin patrón de grilla repetitivo!)
    for (var y = 0; y < ASIZE; y++) {
      var v = y / ASIZE;
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE;
        var macro = tileFbm(u, v, 3, 3, 701);
        var med   = tileFbm(u, v, 9, 3, 811);
        var fine  = tileNoise(u, v, 36, 853);
        var micro = hash2(x, y, 751);
        var lum = 196 + (macro - 0.5) * 38 + (med - 0.5) * 24 + (fine - 0.5) * 18 + (micro - 0.5) * 14;
        var warmPatch = (macro - 0.5) * 0.12 + (med - 0.5) * 0.05;
        var idx = (y * ASIZE + x) * 4;
        d[idx]     = clamp255(lum * (0.97 + warmPatch));
        d[idx + 1] = clamp255(lum * (1.02 - warmPatch * 0.30));
        d[idx + 2] = clamp255(lum * (0.90 - warmPatch * 0.52));
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Sutiles briznas, piedritas y grietas orgánicas en el terreno base para que nunca se vea plástico
    for (var tg = 0; tg < 1600; tg++) {
      var tx = hash2(tg, 3, 877) * ASIZE;
      var ty = hash2(tg, 4, 881) * ASIZE;
      var tw = 1.5 + hash2(tg, 5, 883) * 3.0;
      ctx.fillStyle = (tg % 3 === 0) ? "rgba(255,248,228,0.11)" : "rgba(42,36,26,0.14)";
      ctx.fillRect(tx, ty, tw, tw * 0.85);
    }

    return {
      map: wrapTex(cAlb, 26, 26, true),
      normalMap: null,
      roughnessMap: null,
      normalScale: 0.0,
      roughnessDry: 0.98,
      roughnessWet: 0.90,
      metalnessDry: 0.0,
      metalnessWet: 0.0,
      useEnvDry: false,
      useEnvWet: false
    };
  }

  // 5. BARRO HÚMEDO HD (Lluvia intensa en grava/tierra: roderas profundas brillosas y arcilla saturada!)
  function buildMudSet() {
    var HSIZE = 256, ASIZE = 512;
    var heights = new Float32Array(HSIZE * HSIZE);
    var roughsWet = new Float32Array(HSIZE * HSIZE);

    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    for (var y = 0; y < HSIZE; y++) {
      var v = y / HSIZE;
      for (var x = 0; x < HSIZE; x++) {
        var u = x / HSIZE;
        var rut = rutProfile(u), edge = edgeProfile(u);
        var nMacro = tileFbm(u, v, 5, 3, 907);
        var nSlop  = tileNoise(u, v, 36, 919);
        heights[y * HSIZE + x] = clamp01(0.54 - rut * 0.32 + edge * 0.26 + (nMacro - 0.5) * 0.18 + (nSlop - 0.5) * 0.16);
        var wetPool = clamp01(rut * 0.72 + (0.52 - nMacro) * 1.9);
        roughsWet[y * HSIZE + x] = clamp01(0.72 - wetPool * 0.52 + edge * 0.18);
      }
    }

    for (var y = 0; y < ASIZE; y++) {
      var hy = (y >> 1);
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE, hx = (x >> 1);
        var rut = rutProfile(u), edge = edgeProfile(u);
        var hVal = heights[hy * HSIZE + hx];
        var micro = hash2(x, y, 937);

        var r = 88 - rut * 30 - edge * 14 + (hVal - 0.5) * 28 + (micro - 0.5) * 16;
        var g = 60 - rut * 22 - edge * 10 + (hVal - 0.5) * 20 + (micro - 0.5) * 12;
        var b = 38 - rut * 14 - edge * 6  + (hVal - 0.5) * 14 + (micro - 0.5) * 8;
        var idx = (y * ASIZE + x) * 4;
        d[idx] = clamp255(r); d[idx + 1] = clamp255(g); d[idx + 2] = clamp255(b); d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    ctx.fillStyle = "rgba(32, 20, 11, 0.34)";
    ctx.fillRect(ASIZE * 0.23, 0, ASIZE * 0.12, ASIZE);
    ctx.fillRect(ASIZE * 0.65, 0, ASIZE * 0.12, ASIZE);

    for (var p = 0; p < 2200; p++) {
      var px = hash2(p, 1, 947) * ASIZE;
      var py = hash2(p, 2, 953) * ASIZE;
      var pr = 1.2 + hash2(p, 3, 967) * 3.4;
      ctx.fillStyle = (p % 3 === 0) ? "rgba(116,84,54,0.38)" : ((p % 4 === 0) ? "rgba(36,24,14,0.48)" : "rgba(62,42,26,0.42)");
      ctx.fillRect(px, py, pr, pr * 0.85);
    }

    return {
      map: wrapTex(cAlb, 1, 1, true),
      normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 2.0), 1, 1, false),
      roughnessMap: wrapTex(arrayToGrayCanvas(roughsWet, HSIZE), 1, 1, false),
      roughnessMapWet: wrapTex(arrayToGrayCanvas(roughsWet, HSIZE), 1, 1, false),
      normalScale: 0.72,
      roughnessDry: 0.54,
      roughnessWet: 0.36,
      metalnessDry: 0.04,
      metalnessWet: 0.10,
      useEnvDry: true,
      useEnvWet: true
    };
  }

  // 6. TERRENO NEVADO COMPLETO (Tormenta de nieve sobre cualquier país!)
  function buildSnowTerrainSet() {
    var ASIZE = 512;
    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    for (var y = 0; y < ASIZE; y++) {
      var v = y / ASIZE;
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE;
        var drift = tileFbm(u, v, 3, 3, 971);
        var ripple = tileFbm(u * 1.5, v * 0.8, 8, 2, 977);
        var micro = hash2(x, y, 983);
        var base = 216 + (drift - 0.5) * 26 + (ripple - 0.5) * 16 + (micro - 0.5) * 10;
        var idx = (y * ASIZE + x) * 4;
        d[idx]     = clamp255(base * 0.94);
        d[idx + 1] = clamp255(base * 0.97);
        d[idx + 2] = clamp255(base * 1.03);
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return {
      map: wrapTex(cAlb, 22, 22, true),
      normalMap: null, roughnessMap: null, normalScale: 0.0,
      roughnessDry: 0.93, roughnessWet: 0.88, metalnessDry: 0.0, metalnessWet: 0.0,
      useEnvDry: false, useEnvWet: false
    };
  }

  // 7. TERRENO EMBARRADO / HÚMEDO (Lluvia intensa cubriendo laderas y suelo!)
  function buildMudTerrainSet() {
    var ASIZE = 512;
    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;

    for (var y = 0; y < ASIZE; y++) {
      var v = y / ASIZE;
      for (var x = 0; x < ASIZE; x++) {
        var u = x / ASIZE;
        var macro = tileFbm(u, v, 4, 3, 991);
        var med   = tileFbm(u, v, 10, 2, 997);
        var micro = hash2(x, y, 1009);
        var mudMix = clamp01((macro - 0.35) * 2.2);
        var lum = 132 + (macro - 0.5) * 44 + (med - 0.5) * 24 + (micro - 0.5) * 16;
        var idx = (y * ASIZE + x) * 4;
        d[idx]     = clamp255(lum * (0.98 + mudMix * 0.08));
        d[idx + 1] = clamp255(lum * (0.86 - mudMix * 0.12));
        d[idx + 2] = clamp255(lum * (0.68 - mudMix * 0.16));
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    for (var tg = 0; tg < 1400; tg++) {
      var tx = hash2(tg, 3, 1013) * ASIZE;
      var ty = hash2(tg, 4, 1019) * ASIZE;
      var tw = 2.0 + hash2(tg, 5, 1021) * 4.0;
      ctx.fillStyle = (tg % 3 === 0) ? "rgba(44,28,16,0.28)" : "rgba(74,56,36,0.22)";
      ctx.fillRect(tx, ty, tw, tw * 0.8);
    }
    return {
      map: wrapTex(cAlb, 24, 24, true),
      normalMap: null, roughnessMap: null, normalScale: 0.0,
      roughnessDry: 0.78, roughnessWet: 0.70, metalnessDry: 0.02, metalnessWet: 0.04,
      useEnvDry: false, useEnvWet: false
    };
  }

  // 8. CAMINOS SECUNDARIOS BLOQUEADOS HD (v5.31 — 512x512 Albedo + 256x256 NormalMap!)
  //    Roderas sinuosas naturales, corona central con piedritas y grava variada, y bordes orgánicos
  //    difuminados hacia el color exacto del bioma de cada país (cero rayas rígidas ni píxeles planos!).
  var secRoadCache = {};

  var SEC_BIOME_PALETTES = {
    australia: {
      base: [152, 82, 46], rut: [104, 48, 24], crown: [176, 102, 58],
      edge: [154, 90, 52], grassTuft: false,
      pebLight: "rgba(232,188,142,0.72)", pebMid: "rgba(176,112,72,0.68)", pebDark: "rgba(82,36,18,0.65)",
      skirtHex: 0x8d5230
    },
    finland: {
      base: [146, 112, 74], rut: [98, 70, 44], crown: [168, 134, 92],
      edge: [94, 114, 62], grassTuft: true,
      pebLight: "rgba(228,210,178,0.72)", pebMid: "rgba(156,142,122,0.68)", pebDark: "rgba(74,52,32,0.62)",
      skirtHex: 0x5c6e3c
    },
    uk: {
      base: [128, 98, 66], rut: [82, 60, 38], crown: [148, 116, 80],
      edge: [74, 102, 54], grassTuft: true,
      pebLight: "rgba(216,204,182,0.70)", pebMid: "rgba(140,132,120,0.66)", pebDark: "rgba(62,46,30,0.64)",
      skirtHex: 0x486236
    },
    germany: {
      base: [142, 108, 72], rut: [94, 68, 42], crown: [164, 128, 88],
      edge: [104, 126, 68], grassTuft: true,
      pebLight: "rgba(226,214,188,0.72)", pebMid: "rgba(154,144,128,0.68)", pebDark: "rgba(74,54,34,0.62)",
      skirtHex: 0x647842
    },
    usa: {
      base: [140, 104, 68], rut: [92, 64, 40], crown: [162, 124, 84],
      edge: [96, 114, 62], grassTuft: true,
      pebLight: "rgba(224,208,180,0.70)", pebMid: "rgba(150,136,118,0.66)", pebDark: "rgba(70,48,30,0.64)",
      skirtHex: 0x5d6e3d
    },
    japan: {
      base: [124, 96, 66], rut: [80, 58, 38], crown: [144, 114, 80],
      edge: [68, 106, 60], grassTuft: true,
      pebLight: "rgba(214,204,186,0.68)", pebMid: "rgba(136,130,122,0.65)", pebDark: "rgba(58,44,30,0.64)",
      skirtHex: 0x44683b
    },
    argentina: {
      base: [158, 128, 86], rut: [110, 84, 52], crown: [182, 152, 106],
      edge: [138, 126, 80], grassTuft: true,
      pebLight: "rgba(236,222,192,0.74)", pebMid: "rgba(168,150,122,0.68)", pebDark: "rgba(86,64,40,0.62)",
      skirtHex: 0x867a4e
    },
    spain: {
      base: [154, 122, 86], rut: [108, 82, 54], crown: [176, 144, 104],
      edge: [132, 118, 80], grassTuft: true,
      pebLight: "rgba(234,220,194,0.72)", pebMid: "rgba(166,152,130,0.66)", pebDark: "rgba(84,64,42,0.62)",
      skirtHex: 0x7e724e
    },
    greece: {
      base: [172, 150, 112], rut: [124, 104, 74], crown: [194, 172, 134],
      edge: [152, 134, 96], grassTuft: false,
      pebLight: "rgba(242,234,214,0.76)", pebMid: "rgba(182,168,142,0.68)", pebDark: "rgba(96,80,58,0.60)",
      skirtHex: 0x92815d
    },
    monaco: {
      base: [132, 124, 114], rut: [88, 82, 74], crown: [154, 146, 136],
      edge: [116, 124, 130], grassTuft: false,
      pebLight: "rgba(222,222,218,0.70)", pebMid: "rgba(150,148,144,0.66)", pebDark: "rgba(72,70,68,0.62)",
      skirtHex: 0x70777e
    },
    sweden: {
      base: [194, 208, 222], rut: [122, 138, 156], crown: [214, 224, 236],
      edge: [204, 218, 232], grassTuft: false,
      pebLight: "rgba(236,244,252,0.72)", pebMid: "rgba(148,158,170,0.58)", pebDark: "rgba(92,80,68,0.44)",
      skirtHex: 0xc2d2e2
    }
  };

  function buildSecondaryRoadSet(countryId, surfaceKind) {
    var cId = SEC_BIOME_PALETTES[countryId] ? countryId : "germany";
    var kind = (surfaceKind === "tarmac") ? "tarmac" : ((surfaceKind === "snow" || cId === "sweden") ? "snow" : "dirt");
    var cacheKey = cId + "_" + kind;
    if (secRoadCache[cacheKey]) return secRoadCache[cacheKey];

    var pal = SEC_BIOME_PALETTES[cId];
    var HSIZE = 256, ASIZE = 512;
    var heights = new Float32Array(HSIZE * HSIZE);
    var cAlb = document.createElement("canvas");
    cAlb.width = ASIZE; cAlb.height = ASIZE;
    var ctx = cAlb.getContext("2d");
    var img = ctx.createImageData(ASIZE, ASIZE);
    var d = img.data;
    var seedBase = (cId.charCodeAt(0) * 19 + cId.charCodeAt(1) * 37) + (kind === "tarmac" ? 700 : (kind === "snow" ? 1100 : 300));

    function wavyTrackRut(u, v, nWob) {
      var wave = Math.sin(v * Math.PI * 2.0) * 0.017 + Math.sin(v * Math.PI * 4.0 + 1.3) * 0.008 + (nWob - 0.5) * 0.022;
      var d1 = (u - (0.30 + wave)) / 0.115;
      var d2 = (u - (0.70 + wave)) / 0.115;
      return Math.min(1.0, Math.exp(-d1 * d1) + Math.exp(-d2 * d2));
    }

    if (kind === "dirt") {
      for (var y = 0; y < HSIZE; y++) {
        var v = y / HSIZE;
        for (var x = 0; x < HSIZE; x++) {
          var u = x / HSIZE;
          var nMacro = tileFbm(u, v, 5, 3, seedBase + 11);
          var nDetail = tileFbm(u, v, 14, 3, seedBase + 43);
          var nPeb = tileNoise(u, v, 48, seedBase + 89);
          var rut = wavyTrackRut(u, v, nMacro);
          var centerCrown = Math.exp(-Math.pow((u - 0.50) / 0.14, 2));
          var distEdge = Math.min(u, 1.0 - u);
          var edgeNoise = (nMacro - 0.5) * 0.055 + (nDetail - 0.5) * 0.028;
          var edgeMound = clamp01(1.0 - (distEdge + edgeNoise) / 0.16);
          var wash = Math.sin(v * Math.PI * 14.0 + nMacro * 3.2) * 0.028 * (0.35 + rut * 0.65);
          heights[y * HSIZE + x] = clamp01(
            0.52 - rut * 0.27 + centerCrown * 0.13 + edgeMound * 0.18 + wash +
            (nMacro - 0.5) * 0.16 + (nDetail - 0.5) * 0.14 + (nPeb - 0.5) * 0.16
          );
        }
      }

      for (var py = 0; py < ASIZE; py++) {
        var vA = py / ASIZE, hy = (py >> 1);
        for (var px = 0; px < ASIZE; px++) {
          var uA = px / ASIZE, hx = (px >> 1);
          var hVal = heights[hy * HSIZE + hx];
          var nMacroA = tileFbm(uA, vA, 5, 2, seedBase + 11);
          var nEdgeA  = tileFbm(uA, vA, 9, 3, seedBase + 157);
          var micro = hash2(px, py, seedBase + 211);
          var rutA = wavyTrackRut(uA, vA, nMacroA);
          var crownA = Math.exp(-Math.pow((uA - 0.50) / 0.145, 2));

          // Mezcla natural de base -> corona seca clara -> rodera húmeda compactada
          var r = pal.base[0] * (1 - crownA * 0.42) + pal.crown[0] * (crownA * 0.42);
          var g = pal.base[1] * (1 - crownA * 0.42) + pal.crown[1] * (crownA * 0.42);
          var b = pal.base[2] * (1 - crownA * 0.42) + pal.crown[2] * (crownA * 0.42);

          var rutMix = rutA * 0.80;
          r = r * (1 - rutMix) + pal.rut[0] * rutMix;
          g = g * (1 - rutMix) + pal.rut[1] * rutMix;
          b = b * (1 - rutMix) + pal.rut[2] * rutMix;

          // Variación natural de humedad / relieve / grano fino
          var relief = (hVal - 0.5) * 44.0 + (nMacroA - 0.5) * 20.0 + (micro - 0.5) * 20.0;
          r += relief; g += relief * 0.88; b += relief * 0.72;

          // Transición orgánica ondulada del borde de tierra hacia el terreno/pasto del bioma!
          var dEdgeA = Math.min(uA, 1.0 - uA);
          var wavyRim = dEdgeA + (nEdgeA - 0.5) * 0.068;
          if (wavyRim < 0.145) {
            var ef = clamp01(1.0 - wavyRim / 0.145);
            ef = ef * ef * (3.0 - 2.0 * ef);
            var blendE = ef * 0.86;
            r = r * (1 - blendE) + (pal.edge[0] + (micro - 0.5) * 18) * blendE;
            g = g * (1 - blendE) + (pal.edge[1] + (micro - 0.5) * 18) * blendE;
            b = b * (1 - blendE) + (pal.edge[2] + (micro - 0.5) * 14) * blendE;
          }

          var idx = (py * ASIZE + px) * 4;
          d[idx] = clamp255(r); d[idx + 1] = clamp255(g); d[idx + 2] = clamp255(b); d[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);

      // Surcos suaves de rodadura longitudinal dentro de las 2 huellas (sin bandas rígidas)
      ctx.lineWidth = 1.6;
      var trackLines = [0.26, 0.30, 0.34, 0.66, 0.70, 0.74];
      for (var tl = 0; tl < trackLines.length; tl++) {
        ctx.strokeStyle = (tl % 2 === 0) ? "rgba(42,26,14,0.16)" : "rgba(255,240,215,0.09)";
        ctx.beginPath();
        for (var sy = 0; sy <= ASIZE; sy += 16) {
          var vf = sy / ASIZE;
          var waveX = Math.sin(vf * Math.PI * 2.0) * 0.017 + Math.sin(vf * Math.PI * 4.0 + 1.3) * 0.008;
          var xPos = (trackLines[tl] + waveX) * ASIZE + Math.sin(sy * 0.06 + tl * 2.1) * 2.0;
          if (sy === 0) ctx.moveTo(xPos, sy); else ctx.lineTo(xPos, sy);
        }
        ctx.stroke();
      }

      // Piedritas, canto rodado y terrones redondeados de distintos tamaños (estilo imagen objetivo!)
      for (var st = 0; st < 2200; st++) {
        var su = hash2(st, 1, seedBase + 307);
        var sv = hash2(st, 2, seedBase + 313);
        var sr = hash2(st, 3, seedBase + 331);
        var sTone = hash2(st, 4, seedBase + 347);
        var nearShoulder = (Math.min(su, 1.0 - su) < 0.19);
        var nearCenter = (Math.abs(su - 0.50) < 0.14);
        var inTrack = (Math.abs(su - 0.30) < 0.09 || Math.abs(su - 0.70) < 0.09);
        if (inTrack && sr < 0.55) continue; // Menos piedras sueltas en medio de la huella pisada
        var radX = (1.1 + sr * (nearShoulder || nearCenter ? 3.8 : 2.2));
        var radY = radX * (0.58 + hash2(st, 5, seedBase + 353) * 0.48);
        var sxP = su * ASIZE, syP = sv * ASIZE;
        var angP = hash2(st, 6, seedBase + 359) * Math.PI;

        if (radX > 2.3) {
          ctx.fillStyle = "rgba(28,18,10,0.34)";
          ctx.beginPath();
          ctx.ellipse(sxP + 1.0, syP + 1.1, radX * 1.05, radY * 0.95, angP, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = (sTone > 0.62) ? pal.pebLight : ((sTone > 0.28) ? pal.pebMid : pal.pebDark);
        ctx.beginPath();
        ctx.ellipse(sxP, syP, radX, radY, angP, 0, Math.PI * 2);
        ctx.fill();
      }

      // Sutiles matitas de pasto orgánicas en la orilla externa y centro (solo biomas verdes/rurales!)
      if (pal.grassTuft) {
        for (var gt = 0; gt < 240; gt++) {
          var sideT = (gt % 2 === 0) ? 0 : 1;
          var gu = (gt % 7 === 0)
            ? (0.45 + hash2(gt, 1, seedBase + 401) * 0.10)
            : (sideT === 0 ? (0.015 + hash2(gt, 1, seedBase + 409) * 0.095) : (0.89 + hash2(gt, 1, seedBase + 419) * 0.095));
          var gv = hash2(gt, 2, seedBase + 431);
          var gx = gu * ASIZE, gy = gv * ASIZE;
          var gr = 2.0 + hash2(gt, 3, seedBase + 439) * 3.8;
          ctx.fillStyle = "rgba(" + clamp255(pal.edge[0] * 0.86) + "," + clamp255(pal.edge[1] * 0.96) + "," + clamp255(pal.edge[2] * 0.78) + ",0.55)";
          ctx.beginPath();
          ctx.ellipse(gx, gy, gr, gr * 0.62, hash2(gt, 4, seedBase + 443) * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      var dirtSet = {
        map: wrapTex(cAlb, 1, 1, true),
        normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 1.9), 1, 1, false),
        normalScale: 0.72,
        roughness: 0.95,
        roughnessWet: 0.70,
        skirtHex: pal.skirtHex
      };
      secRoadCache[cacheKey] = dirtSet;
      return dirtSet;
    }

    if (kind === "snow") {
      for (var sy2 = 0; sy2 < HSIZE; sy2++) {
        var vs = sy2 / HSIZE;
        for (var sx2 = 0; sx2 < HSIZE; sx2++) {
          var us = sx2 / HSIZE;
          var nDrift = tileFbm(us, vs, 5, 3, seedBase + 17);
          var nCrisp = tileNoise(us, vs, 44, seedBase + 53);
          var rutS = wavyTrackRut(us, vs, nDrift);
          var edgeS = edgeProfile(us);
          heights[sy2 * HSIZE + sx2] = clamp01(0.56 - rutS * 0.28 + edgeS * 0.22 + (nDrift - 0.5) * 0.16 + (nCrisp - 0.5) * 0.08);
        }
      }
      for (var spy = 0; spy < ASIZE; spy++) {
        var vsA = spy / ASIZE, hys = (spy >> 1);
        for (var spx = 0; spx < ASIZE; spx++) {
          var usA = spx / ASIZE, hxs = (spx >> 1);
          var hV = heights[hys * HSIZE + hxs];
          var nD = tileFbm(usA, vsA, 5, 2, seedBase + 17);
          var rutSA = wavyTrackRut(usA, vsA, nD);
          var spk = hash2(spx, spy, seedBase + 97);
          var rS = 208 - rutSA * 86 + (hV - 0.5) * 26 + (spk - 0.5) * 12;
          var gS = 218 - rutSA * 74 + (hV - 0.5) * 22 + (spk - 0.5) * 10;
          var bS = 230 - rutSA * 56 + (hV - 0.5) * 18 + (spk - 0.5) * 8;
          var idxS = (spy * ASIZE + spx) * 4;
          d[idxS] = clamp255(rS); d[idxS + 1] = clamp255(gS); d[idxS + 2] = clamp255(bS); d[idxS + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      for (var sg = 0; sg < 420; sg++) {
        var sgu = ((sg % 2 === 0) ? 0.30 : 0.70) + (hash2(sg, 1, seedBase + 131) - 0.5) * 0.11;
        var sgv = hash2(sg, 2, seedBase + 139);
        ctx.fillStyle = "rgba(86,74,62,0.28)";
        ctx.beginPath();
        ctx.ellipse(sgu * ASIZE, sgv * ASIZE, 2.0, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      var snowSet = {
        map: wrapTex(cAlb, 1, 1, true),
        normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 1.75), 1, 1, false),
        normalScale: 0.65,
        roughness: 0.88,
        roughnessWet: 0.64,
        skirtHex: pal.skirtHex
      };
      secRoadCache[cacheKey] = snowSet;
      return snowSet;
    }

    // ASFALTO SECUNDARIO / CORTE DE CARRETERA PRINCIPAL HD (512x512 + NormalMap + bordes sucios al bioma!)
    for (var ty = 0; ty < HSIZE; ty++) {
      var vt = ty / HSIZE;
      for (var tx = 0; tx < HSIZE; tx++) {
        var ut = tx / HSIZE;
        var nAgg = tileNoise(ut, vt, 64, seedBase + 23);
        var nM = tileFbm(ut, vt, 6, 3, seedBase + 59);
        var rutT = rutProfile(ut), edgeT = edgeProfile(ut);
        heights[ty * HSIZE + tx] = clamp01(0.50 - rutT * 0.08 + edgeT * 0.14 + (nM - 0.5) * 0.14 + (nAgg - 0.5) * 0.14);
      }
    }
    for (var tpy = 0; tpy < ASIZE; tpy++) {
      var vtA = tpy / ASIZE, hyt = (tpy >> 1);
      for (var tpx = 0; tpx < ASIZE; tpx++) {
        var utA = tpx / ASIZE, hxt = (tpx >> 1);
        var hVt = heights[hyt * HSIZE + hxt];
        var rutTA = rutProfile(utA);
        var nEdT = tileFbm(utA, vtA, 9, 2, seedBase + 163);
        var gr = hash2(tpx, tpy, seedBase + 193);
        var baseA = 54 - rutTA * 10 + (hVt - 0.5) * 28 + (gr - 0.5) * 18;
        var rT = baseA, gT = baseA + 2, bT = baseA + 5;
        var dEdT = Math.min(utA, 1.0 - utA) + (nEdT - 0.5) * 0.036;
        if (dEdT < 0.095) {
          var efT = clamp01(1.0 - dEdT / 0.095);
          efT = efT * efT * (3.0 - 2.0 * efT);
          var mDirt = efT * 0.78;
          rT = rT * (1 - mDirt) + (pal.base[0] * 0.85) * mDirt;
          gT = gT * (1 - mDirt) + (pal.base[1] * 0.85) * mDirt;
          bT = bT * (1 - mDirt) + (pal.base[2] * 0.85) * mDirt;
        }
        var idxT = (tpy * ASIZE + tpx) * 4;
        d[idxT] = clamp255(rT); d[idxT + 1] = clamp255(gT); d[idxT + 2] = clamp255(bT); d[idxT + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // Parches sutiles de bacheo y grietas de alquitrán
    for (var pt = 0; pt < 6; pt++) {
      var rxP = 68 + hash2(pt, 11, seedBase + 223) * (ASIZE - 200);
      var ryP = hash2(pt, 13, seedBase + 229) * (ASIZE - 90);
      ctx.fillStyle = (pt % 2 === 0) ? "rgba(30,34,40,0.40)" : "rgba(74,78,86,0.30)";
      ctx.fillRect(rxP, ryP, 48 + hash2(pt, 17, seedBase + 233) * 76, 36 + hash2(pt, 19, seedBase + 239) * 64);
    }
    ctx.strokeStyle = "rgba(18,20,24,0.48)";
    ctx.lineWidth = 1.5;
    for (var crI = 0; crI < 7; crI++) {
      var cx0 = 56 + hash2(crI, 23, seedBase + 251) * (ASIZE - 112);
      var cy0 = hash2(crI, 29, seedBase + 257) * ASIZE;
      ctx.beginPath(); ctx.moveTo(cx0, cy0);
      for (var stC = 1; stC <= 5; stC++) {
        cx0 += (hash2(crI * 10 + stC, 31, seedBase + 263) - 0.5) * 30;
        cy0 += 20 + hash2(crI * 10 + stC, 37, seedBase + 269) * 26;
        ctx.lineTo(cx0, cy0);
      }
      ctx.stroke();
    }
    // Líneas laterales blancas gastadas + línea central punteada amarilla/blanca
    ctx.fillStyle = "rgba(232,235,238,0.68)";
    ctx.fillRect(ASIZE * 0.088, 0, ASIZE * 0.018, ASIZE);
    ctx.fillRect(ASIZE * 0.894, 0, ASIZE * 0.018, ASIZE);
    ctx.fillStyle = "rgba(238,194,42,0.72)";
    for (var dy = 14; dy < ASIZE; dy += 64) {
      ctx.fillRect(ASIZE * 0.493, dy, ASIZE * 0.014, 34);
    }
    // Gravilla suelta en banquinas externas del asfalto
    for (var gp = 0; gp < 420; gp++) {
      var gSide = (gp % 2 === 0) ? (0.01 + hash2(gp, 1, seedBase + 281) * 0.08) : (0.91 + hash2(gp, 1, seedBase + 283) * 0.08);
      var gY = hash2(gp, 2, seedBase + 293) * ASIZE;
      ctx.fillStyle = (gp % 2 === 0) ? pal.pebLight : pal.pebMid;
      ctx.beginPath();
      ctx.ellipse(gSide * ASIZE, gY, 1.5 + hash2(gp, 3, seedBase + 307) * 2.2, 1.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    var tarmacSet = {
      map: wrapTex(cAlb, 1, 1, true),
      normalMap: wrapTex(heightToNormalCanvas(heights, HSIZE, 1.45), 1, 1, false),
      normalScale: 0.58,
      roughness: 0.84,
      roughnessWet: 0.36,
      skirtHex: pal.skirtHex
    };
    secRoadCache[cacheKey] = tarmacSet;
    return tarmacSet;
  }

  // 9. TEXTURAS ARQUITECTÓNICAS PBR PARA CASAS, GRANJAS, CHALETS Y CIMIENTOS (v5.35!)
  //    Elimina 100% los cubos grises/blancos lisos en los 46 tramos: revoque/piedra/madera regional,
  //    ventanas con marcos/postigos, puerta de madera, techo de tejas/pizarra y cimientos de piedra!
  var bldgTexCache = {};

  function buildBuildingTextureSet(countryId) {
    var cId = countryId || "argentina";
    if (bldgTexCache[cId]) return bldgTexCache[cId];

    var styleMap = {
      argentina: { wall: "#e2d4bc", wall2: "#cdbba0", trim: "#78573b", shutter: "#3c5a44", roof: "#9c472b", roof2: "#7c331c", style: "stucco", stone: "#7e7668" },
      spain:     { wall: "#ebd9bd", wall2: "#d8c09e", trim: "#6e4e34", shutter: "#2f5741", roof: "#a84c2c", roof2: "#86371e", style: "stucco", stone: "#877c6b" },
      greece:    { wall: "#f2eee6", wall2: "#e0d9cc", trim: "#2563a8", shutter: "#1e508c", roof: "#b25636", roof2: "#8f3f24", style: "stucco", stone: "#998f7e" },
      germany:   { wall: "#ebe2d0", wall2: "#d7ccb6", trim: "#473323", shutter: "#2b4d37", roof: "#5b3228", roof2: "#42221a", style: "timber", stone: "#737068" },
      uk:        { wall: "#969084", wall2: "#7d776b", trim: "#383c42", shutter: "#283c4a", roof: "#3c424c", roof2: "#2c3139", style: "stone",  stone: "#6e6b62" },
      finland:   { wall: "#9a2c24", wall2: "#7d201a", trim: "#f0ece4", shutter: "#e8e4dc", roof: "#2c323b", roof2: "#1f242b", style: "planks", stone: "#6a6c70" },
      sweden:    { wall: "#8f2b24", wall2: "#74211b", trim: "#f2f4f8", shutter: "#e6ecf2", roof: "#363e4a", roof2: "#262c36", style: "planks", stone: "#747b85" },
      usa:       { wall: "#7c5838", wall2: "#634328", trim: "#dfd6c6", shutter: "#2d4c3b", roof: "#3d4248", roof2: "#2b2f35", style: "planks", stone: "#726a5e" },
      japan:     { wall: "#e8e3d8", wall2: "#d6cfc0", trim: "#3b2c22", shutter: "#4a382a", roof: "#343b46", roof2: "#252b34", style: "timber", stone: "#6e7278" },
      monaco:    { wall: "#ead7bc", wall2: "#d5be9e", trim: "#6b5444", shutter: "#355c6e", roof: "#a04f32", roof2: "#7d3a22", style: "stucco", stone: "#7c7a74" },
      australia: { wall: "#cbb99c", wall2: "#b49f7e", trim: "#59412d", shutter: "#3d5444", roof: "#6e4d3b", roof2: "#543829", style: "planks", stone: "#876e54" }
    };
    var st = styleMap[cId] || styleMap.argentina;
    var seedB = (cId.charCodeAt(0) * 29 + cId.charCodeAt(1) * 47);

    // 1) FACHADA 512x256 (revoque/piedra/tablas + zócalo + ventanas con marcos/postigos + puerta de madera!)
    var cW = document.createElement("canvas"); cW.width = 512; cW.height = 256;
    var ctx = cW.getContext("2d");
    var bgG = ctx.createLinearGradient(0, 0, 0, 256);
    bgG.addColorStop(0.0, st.wall);
    bgG.addColorStop(0.84, st.wall2);
    bgG.addColorStop(1.0, "#6e665c");
    ctx.fillStyle = bgG; ctx.fillRect(0, 0, 512, 256);

    // Textura base del material del muro
    if (st.style === "planks") {
      for (var py = 0; py < 256; py += 16) {
        ctx.fillStyle = (py % 32 === 0) ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)";
        ctx.fillRect(0, py, 512, 14);
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fillRect(0, py + 14, 512, 2);
      }
    } else if (st.style === "stone") {
      for (var row = 0; row < 14; row++) {
        var sy = row * 18;
        var off = (row % 2) * 24;
        for (var sx = -24; sx < 520; sx += 48) {
          var v = hash2(sx, row, seedB + 11);
          ctx.fillStyle = (v > 0.6) ? "rgba(255,255,255,0.09)" : (v < 0.3 ? "rgba(0,0,0,0.12)" : "rgba(0,0,0,0.04)");
          ctx.fillRect(sx + off + 2, sy + 2, 44, 14);
          ctx.strokeStyle = "rgba(38,36,32,0.34)"; ctx.lineWidth = 2;
          ctx.strokeRect(sx + off + 1, sy + 1, 46, 16);
        }
      }
    } else {
      for (var gr = 0; gr < 1400; gr++) {
        var gx = hash2(gr, 1, seedB + 17) * 512;
        var gy = hash2(gr, 2, seedB + 23) * 256;
        ctx.fillStyle = (gr % 2 === 0) ? "rgba(255,255,255,0.06)" : "rgba(42,32,20,0.07)";
        ctx.fillRect(gx, gy, 4 + (gr % 5), 4 + (gr % 4));
      }
    }

    // Entramado de madera (Fachwerk alemán / japonés)
    if (st.style === "timber") {
      ctx.fillStyle = st.trim;
      ctx.fillRect(0, 12, 512, 10);
      ctx.fillRect(0, 124, 512, 10);
      ctx.fillRect(0, 214, 512, 10);
      for (var tx = 0; tx <= 512; tx += 128) ctx.fillRect(tx - 5, 0, 10, 224);
      ctx.strokeStyle = st.trim; ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(6, 128); ctx.lineTo(122, 18);
      ctx.moveTo(506, 128); ctx.lineTo(390, 18);
      ctx.stroke();
    }

    // Zócalo inferior de piedra + alero sombreado arriba
    ctx.fillStyle = "rgba(28,24,20,0.22)"; ctx.fillRect(0, 0, 512, 16);
    ctx.fillStyle = st.stone; ctx.fillRect(0, 222, 512, 34);
    ctx.fillStyle = "rgba(0,0,0,0.22)"; ctx.fillRect(0, 220, 512, 4);

    // 4 ventanas detalladas con marco, postigos laterales, reflejo diagonal y alféizar
    var winCenters = [78, 194, 318, 434];
    for (var wi = 0; wi < winCenters.length; wi++) {
      var wx = winCenters[wi] - 28, wy = 46;
      // Postigos laterales
      ctx.fillStyle = st.shutter;
      ctx.fillRect(wx - 15, wy, 14, 62);
      ctx.fillRect(wx + 57, wy, 14, 62);
      // Marco + vidrio oscuro
      ctx.fillStyle = st.trim; ctx.fillRect(wx - 3, wy - 3, 62, 68);
      var wg = ctx.createLinearGradient(wx, wy, wx + 56, wy + 62);
      wg.addColorStop(0, "#1d2d40"); wg.addColorStop(0.55, "#111b28"); wg.addColorStop(1, "#2a3c52");
      ctx.fillStyle = wg; ctx.fillRect(wx, wy, 56, 62);
      // Brillo de cristal + cruz divisoria
      ctx.fillStyle = "rgba(215,235,255,0.16)";
      ctx.beginPath(); ctx.moveTo(wx + 4, wy + 4); ctx.lineTo(wx + 32, wy + 4); ctx.lineTo(wx + 4, wy + 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = st.trim;
      ctx.fillRect(wx + 26, wy, 4, 62);
      ctx.fillRect(wx, wy + 29, 56, 4);
      // Alféizar inferior
      ctx.fillStyle = "#c8c2b6"; ctx.fillRect(wx - 6, wy + 64, 68, 7);
    }

    // Ventana planta baja izq + puerta principal madera centro-der + ventana der
    var lowWins = [78, 434];
    for (var lwi = 0; lwi < lowWins.length; lwi++) {
      var lwx = lowWins[lwi] - 26, lwy = 144;
      ctx.fillStyle = st.shutter;
      ctx.fillRect(lwx - 14, lwy, 13, 56); ctx.fillRect(lwx + 53, lwy, 13, 56);
      ctx.fillStyle = st.trim; ctx.fillRect(lwx - 3, lwy - 3, 58, 62);
      ctx.fillStyle = "#141f2e"; ctx.fillRect(lwx, lwy, 52, 56);
      ctx.fillStyle = st.trim; ctx.fillRect(lwx + 24, lwy, 4, 56); ctx.fillRect(lwx, lwy + 26, 52, 4);
      ctx.fillStyle = "#c8c2b6"; ctx.fillRect(lwx - 5, lwy + 58, 62, 6);
    }
    // Puerta principal de madera con dintel y escalón
    var dx = 224, dy = 136;
    ctx.fillStyle = "#b8b0a2"; ctx.fillRect(dx - 7, dy - 10, 78, 12);
    ctx.fillStyle = st.trim; ctx.fillRect(dx - 4, dy, 72, 114);
    ctx.fillStyle = "#5c3921"; ctx.fillRect(dx + 2, dy + 6, 60, 108);
    ctx.strokeStyle = "#3b2314"; ctx.lineWidth = 3;
    ctx.strokeRect(dx + 10, dy + 14, 44, 40);
    ctx.strokeRect(dx + 10, dy + 62, 44, 42);
    ctx.fillStyle = "#e0b84c"; ctx.beginPath(); ctx.arc(dx + 52, dy + 62, 3.5, 0, Math.PI * 2); ctx.fill();

    // 2) TECHO DE TEJAS / PIZARRA 256x256
    var cR = document.createElement("canvas"); cR.width = 256; cR.height = 256;
    var rctx = cR.getContext("2d");
    rctx.fillStyle = st.roof; rctx.fillRect(0, 0, 256, 256);
    for (var ry = 0; ry < 256; ry += 16) {
      var rOff = ((ry / 16) % 2) * 16;
      rctx.fillStyle = "rgba(0,0,0,0.22)"; rctx.fillRect(0, ry + 13, 256, 3);
      for (var rx = -16; rx < 272; rx += 32) {
        var rv = hash2(rx, ry, seedB + 71);
        rctx.fillStyle = (rv > 0.55) ? st.roof : st.roof2;
        rctx.fillRect(rx + rOff + 1, ry + 1, 30, 12);
        rctx.fillStyle = "rgba(255,255,255,0.08)";
        rctx.fillRect(rx + rOff + 2, ry + 2, 28, 3);
      }
    }

    // 3) CIMIENTO DE PIEDRA / MAMPOSTERÍA 256x256 (0% bloques grises lisos!)
    var cF = document.createElement("canvas"); cF.width = 256; cF.height = 256;
    var fctx = cF.getContext("2d");
    var fHeights = new Float32Array(128 * 128);
    fctx.fillStyle = "#4d4a44"; fctx.fillRect(0, 0, 256, 256);
    for (var fy = 0; fy < 256; fy += 24) {
      var fOff = ((fy / 24) % 2) * 28;
      for (var fx = -32; fx < 288; fx += 56) {
        var fv = hash2(fx, fy, seedB + 113);
        var luma = 96 + Math.round((fv - 0.5) * 44);
        fctx.fillStyle = "rgb(" + (luma + 6) + "," + (luma + 2) + "," + (luma - 6) + ")";
        fctx.fillRect(fx + fOff + 2, fy + 2, 52, 20);
        fctx.fillStyle = "rgba(255,255,255,0.12)";
        fctx.fillRect(fx + fOff + 3, fy + 3, 50, 4);
        fctx.fillStyle = "rgba(20,18,14,0.28)";
        fctx.fillRect(fx + fOff + 2, fy + 20, 52, 2);
      }
    }
    // Sombreo terroso en la base del cimiento para integrarse al pasto/tierra
    var fMoss = fctx.createLinearGradient(0, 140, 0, 256);
    fMoss.addColorStop(0, "rgba(42,46,28,0)"); fMoss.addColorStop(1, "rgba(42,46,28,0.42)");
    fctx.fillStyle = fMoss; fctx.fillRect(0, 140, 256, 116);
    for (var fhY = 0; fhY < 128; fhY++) {
      for (var fhX = 0; fhX < 128; fhX++) {
        var isJoint = ((fhY % 12) === 0) || ((((fhX + (((fhY / 12) | 0) % 2) * 14) % 28) === 0));
        fHeights[fhY * 128 + fhX] = isJoint ? 0.20 : (0.68 + hash2(fhX, fhY, seedB + 137) * 0.22);
      }
    }

    var wallTex  = wrapTex(cW, 1, 1, true);
    var roofTex  = wrapTex(cR, 2, 2, true);
    var foundTex = wrapTex(cF, 2, 2, true);
    var foundNrm = wrapTex(heightToNormalCanvas(fHeights, 128, 1.8), 2, 2, false);
    bldgTexCache[cId] = {
      wallMap: wallTex,
      roofMap: roofTex,
      foundationMap: foundTex,
      foundationNormalMap: foundNrm
    };
    return bldgTexCache[cId];
  }

  // 10. TEXTURAS PBR HD PARA ROTONDAS (512x512 Albedo + 256x256 NormalMap — Cero círculos tipo lunar ni isletas planas!)
  var rbTexCache = {};

  function buildRoundaboutTextureSet(countryId, surfaceKind) {
    var cId = SEC_BIOME_PALETTES[countryId] ? countryId : "argentina";
    var kind = (surfaceKind === "tarmac") ? "tarmac" : ((surfaceKind === "snow" || cId === "sweden") ? "snow" : "dirt");
    var cacheKey = "rb535_" + cId + "_" + kind;
    if (rbTexCache[cacheKey]) return rbTexCache[cacheKey];

    var pal = SEC_BIOME_PALETTES[cId];
    var HSIZE = 256, ASIZE = 512;
    var seedR = (cId.charCodeAt(0) * 31 + cId.charCodeAt(1) * 53) + (kind === "tarmac" ? 900 : 400);

    // A) ANILLO CIRCULAR (512x512 FBM + 256x256 Sobel NormalMap -> igual nitidez que la ruta principal!)
    var rH = new Float32Array(HSIZE * HSIZE);
    var cRing = document.createElement("canvas"); cRing.width = ASIZE; cRing.height = ASIZE;
    var rctx = cRing.getContext("2d");
    var rImg = rctx.createImageData(ASIZE, ASIZE);
    var rd = rImg.data;

    for (var y = 0; y < HSIZE; y++) {
      var v = y / HSIZE;
      for (var x = 0; x < HSIZE; x++) {
        var u = x / HSIZE;
        var nMac = tileFbm(u, v, 6, 3, seedR + 13);
        var nDet = tileFbm(u, v, 18, 3, seedR + 37);
        var nGrn = tileNoise(u, v, 56, seedR + 71);
        var rut1 = Math.exp(-Math.pow((u - 0.32) / 0.13, 2));
        var rut2 = Math.exp(-Math.pow((u - 0.68) / 0.13, 2));
        var ruts = Math.min(1.0, rut1 + rut2);
        var apron = (kind === "tarmac" && u < 0.11) ? 0.14 : 0.0;
        rH[y * HSIZE + x] = clamp01(0.52 - ruts * (kind === "tarmac" ? 0.08 : 0.24) + apron + (nMac - 0.5) * 0.16 + (nDet - 0.5) * 0.14 + (nGrn - 0.5) * 0.14);
      }
    }

    for (var py = 0; py < ASIZE; py++) {
      var vA = py / ASIZE, hy = (py >> 1);
      for (var px = 0; px < ASIZE; px++) {
        var uA = px / ASIZE, hx = (px >> 1);
        var hV = rH[hy * HSIZE + hx];
        var nMacA = tileFbm(uA, vA, 6, 2, seedR + 13);
        var micro = hash2(px, py, seedR + 109);
        var rutA = Math.min(1.0, Math.exp(-Math.pow((uA - 0.32) / 0.13, 2)) + Math.exp(-Math.pow((uA - 0.68) / 0.13, 2)));
        var r, g, b;
        if (kind === "tarmac") {
          var baseT = 56 - rutA * 12 + (hV - 0.5) * 26 + (micro - 0.5) * 16;
          r = baseT; g = baseT + 2; b = baseT + 5;
          if (uA < 0.105) {
            // Delantal interior adoquinado realista con juntas
            var cob = (((px >> 4) + (py >> 4)) & 1) ? 10 : -8;
            r = 104 + cob + (micro - 0.5) * 14;
            g = 106 + cob + (micro - 0.5) * 14;
            b = 112 + cob + (micro - 0.5) * 14;
          }
        } else if (kind === "snow") {
          r = 204 - rutA * 68 + (hV - 0.5) * 24 + (micro - 0.5) * 12;
          g = 216 - rutA * 56 + (hV - 0.5) * 20 + (micro - 0.5) * 10;
          b = 228 - rutA * 40 + (hV - 0.5) * 16 + (micro - 0.5) * 8;
        } else {
          // Tierra/ripio natural igualado al país (SIN círculos grandes tipo lunar!)
          var crA = Math.exp(-Math.pow((uA - 0.50) / 0.18, 2));
          r = pal.base[0] * (1 - crA * 0.25) + pal.crown[0] * (crA * 0.25);
          g = pal.base[1] * (1 - crA * 0.25) + pal.crown[1] * (crA * 0.25);
          b = pal.base[2] * (1 - crA * 0.25) + pal.crown[2] * (crA * 0.25);
          var rm = rutA * 0.65;
          r = r * (1 - rm) + pal.rut[0] * rm;
          g = g * (1 - rm) + pal.rut[1] * rm;
          b = b * (1 - rm) + pal.rut[2] * rm;
          var rel = (hV - 0.5) * 42 + (nMacA - 0.5) * 18 + (micro - 0.5) * 18;
          r += rel; g += rel * 0.88; b += rel * 0.74;
        }
        var idx = (py * ASIZE + px) * 4;
        rd[idx] = clamp255(r); rd[idx + 1] = clamp255(g); rd[idx + 2] = clamp255(b); rd[idx + 3] = 255;
      }
    }
    rctx.putImageData(rImg, 0, 0);

    if (kind === "tarmac") {
      rctx.fillStyle = "rgba(238,242,248,0.82)";
      rctx.fillRect(54, 0, 8, 512);
      rctx.fillRect(486, 0, 8, 512);
      rctx.fillStyle = "rgba(240,244,248,0.68)";
      for (var dy = 14; dy < 512; dy += 64) rctx.fillRect(264, dy, 6, 32);
    } else if (kind === "dirt") {
      // Gravilla muy fina natural (1.2-2.2px, cero puntos gigantes!)
      for (var sg = 0; sg < 1600; sg++) {
        var gu = hash2(sg, 1, seedR + 211), gv = hash2(sg, 2, seedR + 223);
        var grR = 0.8 + hash2(sg, 3, seedR + 227) * 1.5;
        rctx.fillStyle = (sg % 3 === 0) ? pal.pebLight : ((sg % 3 === 1) ? pal.pebMid : pal.pebDark);
        rctx.beginPath(); rctx.ellipse(gu * ASIZE, gv * ASIZE, grR * 1.2, grR * 0.75, sg * 0.7, 0, Math.PI * 2); rctx.fill();
      }
    }

    // B) ISLETA CENTRAL 512x512 (pasto/tierra orgánica + anillo exterior de grava/piedras + NormalMap!)
    var iH = new Float32Array(HSIZE * HSIZE);
    var cIsl = document.createElement("canvas"); cIsl.width = ASIZE; cIsl.height = ASIZE;
    var ictx = cIsl.getContext("2d");
    var iImg = ictx.createImageData(ASIZE, ASIZE);
    var id = iImg.data;
    for (var iy = 0; iy < HSIZE; iy++) {
      var iv = iy / HSIZE;
      for (var ix = 0; ix < HSIZE; ix++) {
        var iu = ix / HSIZE;
        var rad = Math.hypot(iu - 0.5, iv - 0.5) * 2.0;
        var n1 = tileFbm(iu, iv, 6, 3, seedR + 301);
        var n2 = tileFbm(iu, iv, 18, 3, seedR + 331);
        var dome = Math.max(0, 1.0 - rad * rad) * 0.24;
        iH[iy * HSIZE + ix] = clamp01(0.45 + dome + (n1 - 0.5) * 0.24 + (n2 - 0.5) * 0.16);
      }
    }
    for (var ipy = 0; ipy < ASIZE; ipy++) {
      var ivA = ipy / ASIZE, ihy = (ipy >> 1);
      for (var ipx = 0; ipx < ASIZE; ipx++) {
        var iuA = ipx / ASIZE, ihx = (ipx >> 1);
        var radA = Math.hypot(iuA - 0.5, ivA - 0.5) * 2.0;
        var ihV = iH[ihy * HSIZE + ihx];
        var nPatch = tileFbm(iuA, ivA, 5, 2, seedR + 353);
        var micI = hash2(ipx, ipy, seedR + 367);
        var ir, ig, ib;
        if (kind === "snow") {
          ir = 210 + (ihV - 0.5) * 26 + (micI - 0.5) * 12;
          ig = 220 + (ihV - 0.5) * 22 + (micI - 0.5) * 10;
          ib = 232 + (ihV - 0.5) * 18 + (micI - 0.5) * 8;
        } else {
          // Mezcla orgánica de pasto natural del bioma + claros de tierra/grava hacia el cordón exterior!
          var rimMix = clamp01((radA - 0.76) / 0.22);
          var dryMix = clamp01((nPatch - 0.38) * 1.45) * (kind === "dirt" ? 0.55 : 0.22);
          var gR = pal.edge[0] * 0.92, gG = pal.edge[1] * 1.02, gB = pal.edge[2] * 0.84;
          var eR = pal.base[0], eG = pal.base[1], eB = pal.base[2];
          var mT = Math.min(1.0, dryMix + rimMix * 0.72);
          ir = gR * (1 - mT) + eR * mT + (ihV - 0.5) * 38 + (micI - 0.5) * 20;
          ig = gG * (1 - mT) + eG * mT + (ihV - 0.5) * 36 + (micI - 0.5) * 18;
          ib = gB * (1 - mT) + eB * mT + (ihV - 0.5) * 28 + (micI - 0.5) * 14;
        }
        var idxI = (ipy * ASIZE + ipx) * 4;
        id[idxI] = clamp255(ir); id[idxI + 1] = clamp255(ig); id[idxI + 2] = clamp255(ib); id[idxI + 3] = 255;
      }
    }
    ictx.putImageData(iImg, 0, 0);
    // Piedritas y matas sutiles sobre la isleta
    for (var kp = 0; kp < 650; kp++) {
      var ku = hash2(kp, 1, seedR + 401), kv = hash2(kp, 2, seedR + 409);
      if (Math.hypot(ku - 0.5, kv - 0.5) > 0.48) continue;
      ictx.fillStyle = (kp % 2 === 0) ? "rgba(42,58,28,0.28)" : pal.pebMid;
      ictx.beginPath(); ictx.ellipse(ku * ASIZE, kv * ASIZE, 1.5 + (kp % 3), 1.2, kp, 0, Math.PI * 2); ictx.fill();
    }

    // C) CORDÓN DE PIEDRA / HORMIGÓN CON JUNTAS Y SUCIEDAD INFERIOR (256x64)
    var cC = document.createElement("canvas"); cC.width = 256; cC.height = 64;
    var cctx = cC.getContext("2d");
    for (var cxB = 0; cxB < 256; cxB += 32) {
      var alt = ((cxB / 32) % 2 === 0);
      cctx.fillStyle = (kind === "dirt") ? (alt ? "#b9afa0" : "#968a78") : (alt ? "#e4e8ee" : "#c8302a");
      cctx.fillRect(cxB, 0, 30, 64);
      cctx.fillStyle = "rgba(255,255,255,0.18)"; cctx.fillRect(cxB, 0, 30, 8);
      cctx.fillStyle = "rgba(24,20,16,0.45)"; cctx.fillRect(cxB + 30, 0, 2, 64);
    }
    for (var cg = 0; cg < 350; cg++) {
      cctx.fillStyle = (cg % 2 === 0) ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.12)";
      cctx.fillRect((cg * 37) % 256, (cg * 19) % 64, 3, 3);
    }
    var cDirt = cctx.createLinearGradient(0, 34, 0, 64);
    cDirt.addColorStop(0, "rgba(62,48,32,0)"); cDirt.addColorStop(1, "rgba(62,48,32,0.58)");
    cctx.fillStyle = cDirt; cctx.fillRect(0, 34, 256, 30);

    rbTexCache[cacheKey] = {
      ringMap: wrapTex(cRing, 1, 1, true),
      ringNormalMap: wrapTex(heightToNormalCanvas(rH, HSIZE, kind === "tarmac" ? 1.35 : 1.95), 1, 1, false),
      islandMap: wrapTex(cIsl, 1, 1, true),
      islandNormalMap: wrapTex(heightToNormalCanvas(iH, HSIZE, 1.55), 1, 1, false),
      curbMap: wrapTex(cC, 1, 1, true)
    };
    return rbTexCache[cacheKey];
  }

  window.CMR.Textures = {
    createSecondaryRoadSet: buildSecondaryRoadSet,
    createBuildingTextureSet: buildBuildingTextureSet,
    createRoundaboutTextureSet: buildRoundaboutTextureSet,
    createRoadTextures: function () {
      var gravel      = buildGravelSet();
      var tarmac      = buildTarmacSet();
      var snow        = buildSnowSet();
      var mud         = buildMudSet();
      var terrain     = buildTerrainSet();
      var snowTerrain = buildSnowTerrainSet();
      var mudTerrain  = buildMudTerrainSet();
      return {
        gravel:      gravel.map,
        tarmac:      tarmac.map,
        snow:        snow.map,
        mud:         mud.map,
        grass:       terrain.map,
        snowTerrain: snowTerrain.map,
        mudTerrain:  mudTerrain.map,
        pbr: {
          gravel: gravel, tarmac: tarmac, snow: snow, mud: mud,
          grass: terrain, snowTerrain: snowTerrain, mudTerrain: mudTerrain
        }
      };
    },

    createChevronTexture: function () {
      var c = document.createElement("canvas");
      c.width = 256; c.height = 128;
      var ctx = c.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, "#ffd426"); g.addColorStop(1, "#e5a800");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 128);
      ctx.fillStyle = "#12151a";
      for (var x = -64; x < 280; x += 72) {
        ctx.beginPath();
        ctx.moveTo(x, 0); ctx.lineTo(x + 36, 0); ctx.lineTo(x + 84, 64);
        ctx.lineTo(x + 36, 128); ctx.lineTo(x, 128); ctx.lineTo(x + 48, 64);
        ctx.closePath(); ctx.fill();
      }
      ctx.strokeStyle = "#111"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 120);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    },

    createBannerTexture: function (title, sub) {
      var c = document.createElement("canvas");
      c.width = 512; c.height = 96;
      var ctx = c.getContext("2d");
      var bg = ctx.createLinearGradient(0, 0, 0, 96);
      bg.addColorStop(0, "#151b26"); bg.addColorStop(1, "#0b0e14");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = "#e62e2d"; ctx.fillRect(0, 0, 512, 9); ctx.fillRect(0, 87, 512, 9);
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(0, 9, 512, 2); ctx.fillRect(0, 85, 512, 2);
      for (var r = 0; r < 6; r++) {
        for (var col = 0; col < 4; col++) {
          ctx.fillStyle = (r + col) % 2 === 0 ? "#ffffff" : "#10141c";
          ctx.fillRect(8 + col * 12, 12 + r * 12, 12, 12);
          ctx.fillRect(512 - 56 + col * 12, 12 + r * 12, 12, 12);
        }
      }
      ctx.fillStyle = "#ffffff"; ctx.font = "italic 900 28px Arial, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(title || "STAGEMETRY", 256, 41);
      ctx.fillStyle = "#f4c41c"; ctx.font = "bold 12px monospace";
      ctx.fillText(sub || "240HZ RALLY CHAMPIONSHIP", 256, 69);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
  };
})();
