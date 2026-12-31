/* ==========================================================
   CMR 04 PRO v2 — Modelador 3D WRC & Rally Raid ULTRA-DETALLADO
   (Exterior 2048px + Primera Persona Cabina/Capó + Faros Fijos [L])
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function hexToCss(hex) {
    return "#" + ("000000" + (hex & 0xffffff).toString(16)).slice(-6);
  }

  // Extrusión aerodinámica con esculpido 3D (estrechamiento de trompa/cola, tumblehome lateral, domo en capó/techo y UVs continuas!)
  function buildSculptedExtrude(points2D, width, bevelSize, globalBounds, xOffset, sculpt) {
    var shape = new THREE.Shape();
    shape.moveTo(points2D[0][0], points2D[0][1]);
    for (var i = 1; i < points2D.length; i++) {
      shape.lineTo(points2D[i][0], points2D[i][1]);
    }
    shape.closePath();

    var bev = (bevelSize !== undefined) ? bevelSize : 0.05;
    var depth = Math.max(0.05, width - bev * 2);
    var stepsX = (sculpt && sculpt.steps) ? sculpt.steps : (sculpt ? 6 : 1);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: depth,
      steps: stepsX,
      bevelEnabled: bev > 0.001,
      bevelThickness: bev,
      bevelSize: bev,
      bevelSegments: (sculpt && sculpt.bevelSegs) ? sculpt.bevelSegs : (sculpt ? 4 : 2),
      curveSegments: (sculpt && sculpt.curveSegs) ? sculpt.curveSegs : 10
    });

    geo.translate(0, 0, -depth * 0.5);
    geo.rotateY(-Math.PI / 2);
    if (xOffset) geo.translate(xOffset, 0, 0);
    geo.computeBoundingBox();

    var pos = geo.attributes.position;
    if (sculpt) {
      var minX = geo.boundingBox.min.x, maxX = geo.boundingBox.max.x;
      var minY = geo.boundingBox.min.y, maxY = geo.boundingBox.max.y;
      var minZ = geo.boundingBox.min.z, maxZ = geo.boundingBox.max.z;
      var halfSpanX = Math.max(0.05, (sculpt.refHalfW || Math.max(Math.abs(minX), Math.abs(maxX))));
      var spanY = Math.max(0.05, maxY - minY);

      for (var sv = 0; sv < pos.count; sv++) {
        var vx = pos.getX(sv), vy = pos.getY(sv), vz = pos.getZ(sv);
        var absXNorm = Math.min(1.0, Math.abs(vx) / halfSpanX);
        var yNorm = Math.max(0.0, Math.min(1.0, (vy - minY) / spanY));
        var xMult = 1.0;

        // 1. Tumblehome lateral (los flancos superiores convergen suavemente hacia el techo/capó)
        if (sculpt.tumble && yNorm > (sculpt.tumbleStart || 0.25)) {
          var tY = (yNorm - (sculpt.tumbleStart || 0.25)) / Math.max(0.05, 1.0 - (sculpt.tumbleStart || 0.25));
          if (sculpt.sideOnlyOuter) {
            // Para puertas huecas: esculpir solo la cara exterior sin invadir la cabina interior!
            var isOuterFace = (xOffset > 0) ? (vx > xOffset) : (vx < xOffset);
            if (isOuterFace) vx -= Math.sign(vx) * sculpt.tumble * tY * tY * halfSpanX;
          } else {
            xMult *= (1.0 - sculpt.tumble * Math.pow(tY, 1.35));
          }
        }

        // 2. Estrechamiento y redondeo de trompa en planta (plan-view aerodynamic prow!)
        if (sculpt.noseStartZ !== undefined && vz > sculpt.noseStartZ) {
          var nzDen = Math.max(0.08, (sculpt.noseEndZ !== undefined ? sculpt.noseEndZ : maxZ) - sculpt.noseStartZ);
          var nt = Math.max(0.0, Math.min(1.0, (vz - sculpt.noseStartZ) / nzDen));
          if (sculpt.noseTaper) xMult *= (1.0 - sculpt.noseTaper * nt * nt);
          if (sculpt.noseCurveZ) vz -= sculpt.noseCurveZ * (absXNorm * absXNorm) * nt;
          if (sculpt.noseDropY && yNorm > 0.55) {
            vy -= sculpt.noseDropY * (absXNorm * absXNorm) * nt * ((yNorm - 0.55) / 0.45);
          }
        }

        // 3. Estrechamiento y redondeo de cola en planta
        if (sculpt.tailStartZ !== undefined && vz < sculpt.tailStartZ) {
          var tzDen = Math.max(0.08, sculpt.tailStartZ - (sculpt.tailEndZ !== undefined ? sculpt.tailEndZ : minZ));
          var tt = Math.max(0.0, Math.min(1.0, (sculpt.tailStartZ - vz) / tzDen));
          if (sculpt.tailTaper) xMult *= (1.0 - sculpt.tailTaper * tt * tt);
          if (sculpt.tailCurveZ) vz += sculpt.tailCurveZ * (absXNorm * absXNorm) * tt;
        }

        // 4. Curvatura convexa lateral (crown) en superficies superiores (capó, techo y baúl)
        if (sculpt.crownY && yNorm > (sculpt.crownMinYNorm !== undefined ? sculpt.crownMinYNorm : 0.65)) {
          var cWeight = (yNorm - (sculpt.crownMinYNorm !== undefined ? sculpt.crownMinYNorm : 0.65)) /
                        Math.max(0.05, 1.0 - (sculpt.crownMinYNorm !== undefined ? sculpt.crownMinYNorm : 0.65));
          vy += sculpt.crownY * (1.0 - absXNorm * absXNorm) * cWeight;
        }

        // 5. Parabrisas panorámico curvo (para la cabina de cristal)
        if (sculpt.glassCurveZ && vz > 0) {
          var gt = Math.max(0.0, Math.min(1.0, vz / Math.max(0.2, maxZ)));
          vz -= sculpt.glassCurveZ * (absXNorm * absXNorm) * gt;
        }

        // 6. Hombros convexos y cintura orgánica ("coke-bottle") para evitar paneles laterales planos
        if (!sculpt.sideOnlyOuter && sculpt.shoulderBulge && yNorm > 0.18 && yNorm < 0.88) {
          var sWave = Math.sin(((yNorm - 0.18) / 0.70) * Math.PI);
          xMult += sculpt.shoulderBulge * sWave;
        }
        if (!sculpt.sideOnlyOuter && sculpt.cokeWaist && sculpt.waistLen) {
          var wDist = Math.min(1.0, Math.abs(vz) / sculpt.waistLen);
          xMult -= sculpt.cokeWaist * (1.0 - wDist * wDist);
        }

        if (!sculpt.sideOnlyOuter) vx *= xMult;
        pos.setXYZ(sv, vx, vy, vz);
      }
      pos.needsUpdate = true;
      geo.computeBoundingBox();
    }

    geo.computeVertexNormals();

    var bb = globalBounds || {
      minX: geo.boundingBox.min.x, maxX: geo.boundingBox.max.x,
      minY: geo.boundingBox.min.y, maxY: geo.boundingBox.max.y,
      minZ: geo.boundingBox.min.z, maxZ: geo.boundingBox.max.z
    };
    var sx = (bb.maxX - bb.minX) || 1;
    var sy = (bb.maxY - bb.minY) || 1;
    var sz = (bb.maxZ - bb.minZ) || 1;

    var norm = geo.attributes.normal;
    var uv = geo.attributes.uv;

    for (var v = 0; v < pos.count; v++) {
      var px = pos.getX(v), py = pos.getY(v), pz = pos.getZ(v);
      var nx = norm.getX(v);
      if (Math.abs(nx) > 0.55) {
        var uSide = (pz - bb.minZ) / sz;
        if (nx > 0) uSide = 1.0 - uSide;
        uv.setXY(v, uSide, (py - bb.minY) / sy);
      } else {
        var uTop = 1.0 - (px - bb.minX) / sx;
        var vTop = (pz - bb.minZ) / sz;
        uv.setXY(v, uTop, vTop);
      }
    }
    uv.needsUpdate = true;
    return geo;
  }

  // Perfil alar aerodinámico (cambered airfoil con Gurney flap) para alerones WRC / Grupo B / Dakar!
  function buildAirfoilWingGeo(spanW, chord, thickness) {
    var sh = new THREE.Shape();
    var c = chord || 0.36;
    var t = thickness || 0.055;
    sh.moveTo( c * 0.50,  0.00);
    sh.quadraticCurveTo( c * 0.20,  t * 0.65, -c * 0.15,  t * 0.50);
    sh.quadraticCurveTo(-c * 0.38,  t * 0.38, -c * 0.50,  t * 0.55); // Gurney flap trasero
    sh.lineTo(-c * 0.50,  t * 0.15);
    sh.quadraticCurveTo(-c * 0.12, -t * 0.35,  c * 0.28, -t * 0.25);
    sh.quadraticCurveTo( c * 0.46, -t * 0.18,  c * 0.50,  0.00);
    var g = new THREE.ExtrudeGeometry(sh, { depth: spanW, bevelEnabled: false, curveSegments: 8 });
    g.translate(0, 0, -spanW * 0.5);
    g.rotateY(-Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }

  // Placa lateral trapezoidal / barrida hacia atrás para alerones de rally
  function buildSweptEndplateGeo(h, len, thick, sweepTop) {
    var sh = new THREE.Shape();
    var hh = h * 0.5, hl = len * 0.5, sw = sweepTop || 0.10;
    sh.moveTo(-hl - sw,  hh);
    sh.lineTo( hl - sw * 0.5, hh * 0.92);
    sh.lineTo( hl,      -hh * 0.45);
    sh.lineTo( hl * 0.35, -hh);
    sh.lineTo(-hl,      -hh * 0.85);
    sh.closePath();
    var g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1 });
    g.translate(0, 0, -thick * 0.5);
    g.rotateY(-Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }

  // Splitter aerodinámico de carbono con borde de ataque curvo (cero plancha rectangular!)
  function buildCurvedSplitterGeo(width, depthZ, thick) {
    var hw = width * 0.5;
    var sh = new THREE.Shape();
    sh.moveTo(-hw, 0);
    sh.lineTo(-hw * 0.84, depthZ * 0.72);
    sh.quadraticCurveTo(-hw * 0.52, depthZ * 1.04, 0, depthZ * 1.08);
    sh.quadraticCurveTo( hw * 0.52, depthZ * 1.04, hw * 0.84, depthZ * 0.72);
    sh.lineTo( hw, 0);
    sh.closePath();
    var g = new THREE.ExtrudeGeometry(sh, { depth: thick, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 10 });
    g.rotateX(Math.PI / 2);
    g.computeVertexNormals();
    return g;
  }

  // ==========================================================
  // TEXTURAS COMPARTIDAS HD (Carbono, Parrilla, Ópticas, Ruedas)
  // ==========================================================
  var sharedTex = {};

  function getCarbonTexture() {
    if (sharedTex.carbon) return sharedTex.carbon;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#0e1015";
    ctx.fillRect(0, 0, 256, 256);
    // Trama diagonal 2x2 twill realista
    for (var y = 0; y < 256; y += 8) {
      var shift = ((y / 8) % 4) * 4;
      for (var x = -16; x < 272; x += 16) {
        var gx = x + shift;
        ctx.fillStyle = "#1f242e"; ctx.fillRect(gx, y, 8, 7);
        ctx.fillStyle = "#2b313e"; ctx.fillRect(gx + 1, y + 1, 6, 3);
        ctx.fillStyle = "#12151b"; ctx.fillRect(gx + 8, y, 8, 7);
        ctx.fillStyle = "#191d25"; ctx.fillRect(gx + 9, y + 4, 6, 2);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 7);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    tex.userData = { keepShared: true };
    sharedTex.carbon = tex;
    return tex;
  }

  function getCarbonBumpTexture() {
    if (sharedTex.carbonBump) return sharedTex.carbonBump;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#606060"; ctx.fillRect(0, 0, 128, 128);
    for (var y = 0; y < 128; y += 8) {
      var shift = ((y / 8) % 4) * 4;
      for (var x = -16; x < 144; x += 16) {
        ctx.fillStyle = "#d8d8d8"; ctx.fillRect(x + shift + 1, y + 1, 6, 5);
        ctx.fillStyle = "#484848"; ctx.fillRect(x + shift + 9, y + 1, 6, 5);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 7);
    tex.userData = { keepShared: true };
    sharedTex.carbonBump = tex;
    return tex;
  }

  function getGrilleTexture() {
    if (sharedTex.grille) return sharedTex.grille;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 96;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#0e1116";
    ctx.fillRect(0, 0, 256, 96);
    // Malla hexagonal / panal de abeja motorsport
    ctx.strokeStyle = "#2b323e";
    ctx.lineWidth = 2;
    for (var x = -96; x < 350; x += 14) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 96, 96); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 96, 0); ctx.lineTo(x, 96); ctx.stroke();
    }
    // Borde metálico
    ctx.strokeStyle = "#5a6372"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 90);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    sharedTex.grille = tex;
    return tex;
  }

  function getHeadlightTexture() {
    if (sharedTex.headlight) return sharedTex.headlight;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#181d26";
    ctx.fillRect(0, 0, 256, 128);
    // Dos reflectores parabólicos internos con óptica estriada
    var centers = [[76, 64, 44], [180, 64, 40]];
    for (var i = 0; i < centers.length; i++) {
      var cx = centers[i][0], cy = centers[i][1], r = centers[i][2];
      var g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
      g.addColorStop(0.0, "#ffffff");
      g.addColorStop(0.45, "#d8e2ee");
      g.addColorStop(0.82, "#7e8b9c");
      g.addColorStop(1.0, "#242b36");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2); ctx.stroke();
    }
    // Giro ámbar en la esquina exterior
    ctx.fillStyle = "rgba(245, 160, 20, 0.78)";
    ctx.fillRect(6, 14, 24, 100);
    // Marco negro nítido
    ctx.strokeStyle = "#0c0f14"; ctx.lineWidth = 8; ctx.strokeRect(4, 4, 248, 120);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    sharedTex.headlight = tex;
    return tex;
  }

  function getPodLensTexture() {
    if (sharedTex.podLens) return sharedTex.podLens;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0.0, "#ffffff");
    g.addColorStop(0.42, "#dce6f2");
    g.addColorStop(0.78, "#728094");
    g.addColorStop(1.0, "#1d232c");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(64, 64, 60, 0, Math.PI * 2); ctx.fill();
    // Líneas fresnel de vidrio rally
    ctx.strokeStyle = "rgba(255,255,255,0.32)";
    ctx.lineWidth = 2;
    for (var y = 18; y < 112; y += 12) {
      ctx.beginPath(); ctx.moveTo(14, y); ctx.lineTo(114, y); ctx.stroke();
    }
    ctx.strokeStyle = "#11151c"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(64, 64, 59, 0, Math.PI * 2); ctx.stroke();
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    sharedTex.podLens = tex;
    return tex;
  }

  function getTailLightTexture() {
    if (sharedTex.taillight) return sharedTex.taillight;
    // v6.2.32 — Lente óptica rubí LED 100% simétrica (sin giro ámbar ni reversa pintados dentro,
    // para que los segmentos 3D, aros, barras C y ópticas dedicadas de los 32 autos se vean limpios y simétricos).
    var W = 256, H = 128;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    // Fondo rubí profundo
    ctx.fillStyle = "#2b0306";
    ctx.fillRect(0, 0, W, H);

    // Gradiente radial simétrico de brillo óptico (núcleo carmesí intenso, bordes rubí oscuro)
    var rg = ctx.createRadialGradient(W * 0.5, H * 0.5, 10, W * 0.5, H * 0.5, W * 0.56);
    rg.addColorStop(0.00, "#ff222a");
    rg.addColorStop(0.42, "#dc1018");
    rg.addColorStop(0.78, "#8c080e");
    rg.addColorStop(1.00, "#420307");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    // Franjas horizontales de reflector Fresnel simétricas
    for (var y = 0; y < H; y += 8) {
      ctx.fillStyle = (y % 16 === 0) ? "rgba(255, 120, 120, 0.14)" : "rgba(20, 0, 2, 0.16)";
      ctx.fillRect(0, y, W, 3);
    }

    // Estriado vertical muy sutil para sensación de acrílico óptico
    for (var x = 0; x < W; x += 12) {
      ctx.fillStyle = "rgba(255, 160, 160, 0.08)";
      ctx.fillRect(x, 0, 3, H);
    }

    // Banda central luminosa horizontal (efecto firma LED moderna)
    var cg = ctx.createLinearGradient(0, H * 0.25, 0, H * 0.75);
    cg.addColorStop(0.0, "rgba(255, 60, 65, 0.0)");
    cg.addColorStop(0.5, "rgba(255, 95, 95, 0.28)");
    cg.addColorStop(1.0, "rgba(255, 60, 65, 0.0)");
    ctx.fillStyle = cg;
    ctx.fillRect(0, H * 0.25, W, H * 0.5);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    sharedTex.taillight = tex;
    return tex;
  }

  function getTailFlareTexture() {
    if (sharedTex.tailFlare) return sharedTex.tailFlare;
    var W = 128, H = 64;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.save();
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(1.0, 0.55);
    var g = ctx.createRadialGradient(0, 0, 2, 0, 0, W * 0.48);
    g.addColorStop(0.00, "rgba(255, 210, 210, 0.92)");
    g.addColorStop(0.20, "rgba(255, 42, 48, 0.72)");
    g.addColorStop(0.52, "rgba(215, 12, 20, 0.28)");
    g.addColorStop(1.00, "rgba(160, 0, 10, 0.0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, W * 0.48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    sharedTex.tailFlare = new THREE.CanvasTexture(c);
    sharedTex.tailFlare.userData = { keepShared: true };
    return sharedTex.tailFlare;
  }

  function getTireTreadTexture(isRaid, isSlick) {
    var key = isSlick ? "tireTreadSlick" : (isRaid ? "tireTreadRaid" : "tireTreadWrc");
    if (sharedTex[key]) return sharedTex[key];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#1a1d22";
    ctx.fillRect(0, 0, 256, 512);

    if (isSlick) {
      // Slick semi-pista ultra-liso con sutil grano de caucho y 2 canales finos
      ctx.fillStyle = "#181a1f";
      ctx.fillRect(0, 0, 256, 512);
      ctx.fillStyle = "#0f1115";
      ctx.fillRect(92, 0, 6, 512);
      ctx.fillRect(158, 0, 6, 512);
      var texSl = new THREE.CanvasTexture(c);
      texSl.wrapS = THREE.RepeatWrapping; texSl.wrapT = THREE.RepeatWrapping;
      texSl.repeat.set(1, 2);
      texSl.encoding = THREE.sRGBEncoding;
      sharedTex[key] = texSl;
      return texSl;
    }
    // Canales longitudinales de evacuación de agua/barro
    ctx.fillStyle = "#0a0c0f";
    ctx.fillRect(80, 0, 14, 512);
    ctx.fillRect(162, 0, 14, 512);
    if (!isRaid) ctx.fillRect(122, 0, 12, 512);

    // Tacos direccionales en V típicos de cubiertas WRC / Dakar Rally
    var step = isRaid ? 44 : 32;
    for (var y = -step; y < 512 + step; y += step) {
      // Hombro izquierdo y derecho con tacos marcados
      ctx.fillStyle = "#252930";
      ctx.beginPath();
      ctx.moveTo(6, y); ctx.lineTo(74, y + 12); ctx.lineTo(74, y + step - 8); ctx.lineTo(6, y + step - 14);
      ctx.closePath(); ctx.fill();

      ctx.beginPath();
      ctx.moveTo(250, y + step * 0.5); ctx.lineTo(182, y + step * 0.5 + 12);
      ctx.lineTo(182, y + step * 1.5 - 8); ctx.lineTo(250, y + step * 1.5 - 14);
      ctx.closePath(); ctx.fill();

      // Bloques centrales con ranuras (sipes)
      ctx.fillStyle = "#20242b";
      ctx.fillRect(98, y + 4, 22, step - 12);
      ctx.fillRect(136, y + step * 0.45, 22, step - 12);

      // Sombras profundas de surco
      ctx.strokeStyle = "#08090c";
      ctx.lineWidth = isRaid ? 5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(0, y + step - 4); ctx.lineTo(78, y + step + 8);
      ctx.moveTo(256, y + step * 1.5 - 4); ctx.lineTo(178, y + step * 1.5 + 8);
      ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, isRaid ? 3 : 4);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    sharedTex[key] = tex;
    return tex;
  }

  function getTireSidewallTexture(isRaid, isSlick) {
    var key = isSlick ? "tireSideSlick" : (isRaid ? "tireSideRaid" : "tireSideWrc");
    if (sharedTex[key]) return sharedTex[key];
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#16191e";
    ctx.fillRect(0, 0, 512, 512);

    // Anillos moldeados realistas del flanco + protector de llanta
    var g = ctx.createRadialGradient(256, 256, 130, 256, 256, 254);
    g.addColorStop(0.0, "#12151a");
    g.addColorStop(0.58, "#1e222a");
    g.addColorStop(0.84, "#15181d");
    g.addColorStop(1.0, "#0d0f13");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(256, 256, 254, 0, Math.PI * 2); ctx.fill();

    // Estrías sutiles de hombro exterior (tacos laterales de tierra/nieve)
    ctx.strokeStyle = "rgba(8, 10, 14, 0.72)";
    ctx.lineWidth = isRaid ? 10 : 6;
    for (var s = 0; s < 36; s++) {
      var sa = (s / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(256 + Math.cos(sa) * 224, 256 + Math.sin(sa) * 224);
      ctx.lineTo(256 + Math.cos(sa) * 252, 256 + Math.sin(sa) * 252);
      ctx.stroke();
    }

    // Relieves concéntricos finos del caucho
    ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(256, 256, 214, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(256, 256, 168, 0, Math.PI * 2); ctx.stroke();

    // Letras curvas de competición en el flanco (MICHELIN / RALLY SPORT o BFGOODRICH / RAID)
    var wordA = isRaid ? "TERRAMAX" : "NORDGRIP";
    var wordB = isSlick ? "SLICK GT" : (isRaid ? "ALL-TERRAIN" : "SM RALLY");
    function drawArcText(str, r, startA, stepA, col, fontStr) {
      ctx.save();
      ctx.font = fontStr;
      ctx.fillStyle = col;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (var i = 0; i < str.length; i++) {
        var ang = startA + i * stepA;
        ctx.save();
        ctx.translate(256 + Math.cos(ang) * r, 256 + Math.sin(ang) * r);
        ctx.rotate(ang + Math.PI * 0.5);
        ctx.fillText(str.charAt(i), 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
    drawArcText(wordA, 192, -Math.PI * 0.68, 0.13, "rgba(242, 245, 248, 0.84)", "900 22px Arial, sans-serif");
    drawArcText(wordB, 192,  Math.PI * 0.30, 0.125, "rgba(244, 196, 28, 0.78)", "900 19px Arial, sans-serif");

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    sharedTex[key] = tex;
    return tex;
  }

  function getBrakeDiscTexture() {
    if (sharedTex.brakeDisc) return sharedTex.brakeDisc;
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(128, 128, 30, 128, 128, 126);
    g.addColorStop(0.0, "#3b4048");
    g.addColorStop(0.38, "#525864");
    g.addColorStop(0.42, "#9ca4b0");
    g.addColorStop(0.88, "#828b98");
    g.addColorStop(1.0, "#505762");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    // Surcos de cepillado circular metálico
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.2;
    for (var rr = 58; rr < 120; rr += 5) {
      ctx.beginPath(); ctx.arc(128, 128, rr, 0, Math.PI * 2); ctx.stroke();
    }
    // Ranuras de ventilación + perforaciones cruzadas estilo Brembo WRC
    for (var sl = 0; sl < 12; sl++) {
      var a = (sl / 12) * Math.PI * 2;
      ctx.strokeStyle = "rgba(18, 22, 28, 0.72)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 62, 128 + Math.sin(a) * 62);
      ctx.lineTo(128 + Math.cos(a + 0.22) * 116, 128 + Math.sin(a + 0.22) * 116);
      ctx.stroke();

      for (var d = 0; d < 3; d++) {
        var dr = 68 + d * 18;
        var da = a + 0.28 + d * 0.05;
        ctx.fillStyle = "#161a20";
        ctx.beginPath();
        ctx.arc(128 + Math.cos(da) * dr, 128 + Math.sin(da) * dr, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.userData = { keepShared: true };
    sharedTex.brakeDisc = tex;
    return tex;
  }

  function getLampFlareTexture() {
    if (sharedTex.flare) return sharedTex.flare;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0.0, "rgba(255,255,240,0.95)");
    g.addColorStop(0.32, "rgba(255,240,190,0.52)");
    g.addColorStop(1.0, "rgba(255,220,150,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    sharedTex.flare = new THREE.CanvasTexture(c);
    sharedTex.flare.userData = { keepShared: true };
    return sharedTex.flare;
  }

  function getVolumetricBeamTexture() {
    if (sharedTex.beam) return sharedTex.beam;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 128;
    var ctx = c.getContext("2d");
    // Textura blanca neutra (se tiñe con el color propio de cada auto) con entrada suave para evitar bordes cortados
    var g = ctx.createLinearGradient(0, 128, 0, 0);
    g.addColorStop(0.00, "rgba(255, 255, 255, 0.00)");
    g.addColorStop(0.09, "rgba(255, 255, 255, 0.52)");
    g.addColorStop(0.28, "rgba(255, 255, 255, 0.28)");
    g.addColorStop(0.62, "rgba(255, 255, 255, 0.09)");
    g.addColorStop(1.00, "rgba(255, 255, 255, 0.00)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    // Suavizar bordes laterales de forma continua (sin costuras ni tubos duros)
    ctx.globalCompositeOperation = "destination-in";
    var gx = ctx.createLinearGradient(0, 0, 64, 0);
    gx.addColorStop(0.00, "rgba(255,255,255,0.0)");
    gx.addColorStop(0.32, "rgba(255,255,255,0.95)");
    gx.addColorStop(0.50, "rgba(255,255,255,1.0)");
    gx.addColorStop(0.68, "rgba(255,255,255,0.95)");
    gx.addColorStop(1.00, "rgba(255,255,255,0.0)");
    ctx.fillStyle = gx;
    ctx.fillRect(0, 0, 64, 128);
    sharedTex.beam = new THREE.CanvasTexture(c);
    sharedTex.beam.userData = { keepShared: true };
    return sharedTex.beam;
  }

  // Perfil de iluminación único por auto / categoría / época (color, alcance y apertura de haces)
  function resolveHeadlightProfile(spec, isGt, isHyper, isRaid, isOffroad) {
    var id = String((spec && spec.id) || "");
    var cat = String((spec && spec.category) || "");
    var base = {
      mainEmissive: 0xfff1d0, mainBeam: 0xffefd0, spotColor: 0xfff2d6,
      podEmissive: 0xfff6dc,  podBeam: 0xeaf4ff,
      len: 11.5, rNear: 0.11, rFar: 1.38,
      podLen: 14.0, podRNear: 0.13, podRFar: 1.58,
      spotInt: 4.1, lowInt: 1.45, beamOp: 0.42, podOp: 0.34,
      angle: Math.PI / 3.6, penumbra: 0.65, range: 185
    };
    var byId = {
      // Rally moderno (LED frío de alta potencia)
      akira_gr_rally1:      { mainEmissive: 0xf4f8ff, mainBeam: 0xe6f2ff, spotColor: 0xf0f6ff, podEmissive: 0xffffff, podBeam: 0xd8ecff, len: 13.0, rNear: 0.11, rFar: 1.50, podLen: 16.0, podRFar: 1.80, spotInt: 4.6 },
      calder_kestrel_rally1:{ mainEmissive: 0xebf3ff, mainBeam: 0xdcebff, spotColor: 0xeaf2ff, podEmissive: 0xf7fbff, podBeam: 0xcfe7ff, len: 12.8, rNear: 0.10, rFar: 1.48, podLen: 15.8, podRFar: 1.78, spotInt: 4.5 },
      haneul_n20_rally1:    { mainEmissive: 0xf7fbff, mainBeam: 0xe8f5ff, spotColor: 0xf2f8ff, podEmissive: 0xe6f4ff, podBeam: 0xd2eaff, len: 13.2, rNear: 0.11, rFar: 1.52, podLen: 16.0, podRFar: 1.82, spotInt: 4.6 },
      lumiere_c3_rally2_rossi: { mainEmissive: 0xf7fbff, mainBeam: 0xe8f4ff, spotColor: 0xf2f7ff, podEmissive: 0xffffff, podBeam: 0xdceeff, len: 12.6, rNear: 0.10, rFar: 1.48, podLen: 14.5, podRFar: 1.65, spotInt: 4.4 },
      // Rally clásico / Grupo B (halógeno cálido y auxiliares ámbar/amarillos)
      hoshino_kaze_wrc98:   { mainEmissive: 0xffe4b3, mainBeam: 0xffdca0, spotColor: 0xffe8bd, podEmissive: 0xffd26a, podBeam: 0xffca58, len: 11.5, rNear: 0.12, rFar: 1.40, podLen: 14.5, podRFar: 1.65, spotInt: 4.0 },
      nordwerk_s1_e2:       { mainEmissive: 0xffd996, mainBeam: 0xffd082, spotColor: 0xffe0a8, podEmissive: 0xffc64d, podBeam: 0xffbe3b, len: 11.2, rNear: 0.13, rFar: 1.42, podLen: 14.2, podRFar: 1.68, spotInt: 3.9 },
      valois_t16_evo2:      { mainEmissive: 0xffdf80, mainBeam: 0xffd666, spotColor: 0xffe296, podEmissive: 0xffea9c, podBeam: 0xffe27a, len: 11.0, rNear: 0.12, rFar: 1.38, podLen: 14.0, podRFar: 1.62, spotInt: 3.9 },
      // Circuito GT3 / Time Attack / Hyper LMH
      bellini_296_gt3:      { mainEmissive: 0xffe066, mainBeam: 0xffd94d, spotColor: 0xffe580, len: 13.5, rNear: 0.10, rFar: 1.62, spotInt: 4.7, angle: Math.PI / 3.3, range: 205 },
      stern_v8_gt3:         { mainEmissive: 0xffe999, mainBeam: 0xffe080, spotColor: 0xffecb0, len: 13.2, rNear: 0.11, rFar: 1.58, spotInt: 4.5, angle: Math.PI / 3.4, range: 200 },
      zuffen_992_gt3:       { mainEmissive: 0xf0f6ff, mainBeam: 0xe2eeff, spotColor: 0xedf4ff, len: 13.8, rNear: 0.10, rFar: 1.60, spotInt: 4.7, angle: Math.PI / 3.3, range: 205 },
      kuroda_r35_time_attack:{ mainEmissive: 0xd9f0ff, mainBeam: 0xc4e6ff, spotColor: 0xdbf0ff, len: 14.2, rNear: 0.10, rFar: 1.66, spotInt: 4.8, angle: Math.PI / 3.2, range: 210 },
      akira_gr10_lmh:       { mainEmissive: 0xe8f4ff, mainBeam: 0xd6ecff, spotColor: 0xe6f3ff, len: 15.5, rNear: 0.08, rFar: 1.48, spotInt: 5.0, angle: Math.PI / 3.5, range: 220 },
      merton_apex_p1r:      { mainEmissive: 0xffffff, mainBeam: 0xebf4ff, spotColor: 0xf5f9ff, len: 15.2, rNear: 0.08, rFar: 1.46, spotInt: 4.9, angle: Math.PI / 3.5, range: 220 },
      // Drift
      akira_a70_kurokaze:   { mainEmissive: 0xf7fbff, mainBeam: 0xedf5ff, spotColor: 0xf2f7ff, len: 11.2, rNear: 0.075, rFar: 1.22, beamOp: 0.36, spotInt: 4.2 },
      hiro_rotor7_fd:       { mainEmissive: 0xffeac4, mainBeam: 0xffe0ad, spotColor: 0xffecd0, len: 10.8, rNear: 0.09, rFar: 1.26, spotInt: 3.8 },
      kuroda_s15_dspec:     { mainEmissive: 0xe0efff, mainBeam: 0xcce4ff, spotColor: 0xdcecff, len: 11.8, rNear: 0.10, rFar: 1.38, spotInt: 4.2 },
      bavaria_e36_larvadrift: { mainEmissive: 0xdbeafe, mainBeam: 0xdceeff, spotColor: 0xe6f2ff, len: 11.8, rNear: 0.11, rFar: 1.38, spotInt: 4.2 },
      bavaria_e46_drift:    { mainEmissive: 0xfff0cc, mainBeam: 0xffe6ad, spotColor: 0xfff0d1, len: 11.6, rNear: 0.11, rFar: 1.36, spotInt: 4.1 },
      daito_jz_tourer:      { mainEmissive: 0xffe28a, mainBeam: 0xffd66b, spotColor: 0xffe49e, len: 11.4, rNear: 0.11, rFar: 1.40, spotInt: 4.0 },
      valiant_z08_formula:  { mainEmissive: 0xedf6ff, mainBeam: 0xdceeff, spotColor: 0xeaf4ff, len: 12.2, rNear: 0.10, rFar: 1.44, spotInt: 4.3 },
      // Street / Clásicos
      akira_apex_86:        { mainEmissive: 0xffd996, mainBeam: 0xffce7d, spotColor: 0xffe0a8, len: 10.2, rNear: 0.09, rFar: 1.24, spotInt: 3.6 },
      akira_ns_r:           { mainEmissive: 0xffe6b8, mainBeam: 0xffdba0, spotColor: 0xffeac7, len: 11.0, rNear: 0.085, rFar: 1.26, spotInt: 3.9 },
      zuffen_73_rs:         { mainEmissive: 0xffcf78, mainBeam: 0xffc35e, spotColor: 0xffd891, len: 10.0, rNear: 0.095, rFar: 1.28, spotInt: 3.6 },
      kuroda_r34_vspec:     { mainEmissive: 0xdbeeff, mainBeam: 0xc7e2ff, spotColor: 0xd8ecff, len: 12.2, rNear: 0.10, rFar: 1.42, spotInt: 4.3 },
      hoshino_kaze_22s:     { mainEmissive: 0xffebc2, mainBeam: 0xffe2ab, spotColor: 0xffeed0, len: 11.4, rNear: 0.11, rFar: 1.36, spotInt: 4.0 },
      nordwerk_r32_street:  { mainEmissive: 0xf2f6fc, mainBeam: 0xe3ecfa, spotColor: 0xeef3fb, len: 11.6, rNear: 0.11, rFar: 1.36, spotInt: 4.1 },
      // Off-Road / Raid / 4x4 (con barra LED auxiliar en techo)
      akira_dkr_hiryu_t1:   { mainEmissive: 0xfff3d6, mainBeam: 0xffecc2, spotColor: 0xfff4db, podEmissive: 0xf0f8ff, podBeam: 0xdceeff, len: 12.2, rNear: 0.12, rFar: 1.65, podLen: 16.5, podRNear: 0.14, podRFar: 2.05, spotInt: 4.7, angle: Math.PI / 3.1, range: 205 },
      daito_mpr10_dakar:    { mainEmissive: 0xffe6b0, mainBeam: 0xffdc96, spotColor: 0xffeac0, podEmissive: 0xfff2cc, podBeam: 0xffe8ad, len: 12.0, rNear: 0.12, rFar: 1.68, podLen: 16.0, podRNear: 0.14, podRFar: 2.00, spotInt: 4.5, angle: Math.PI / 3.1, range: 200 },
      sierra_baja_tt1000:   { mainEmissive: 0xfff5dc, mainBeam: 0xffeec7, spotColor: 0xfff6e0, podEmissive: 0xffe8a3, podBeam: 0xffdc7d, len: 12.8, rNear: 0.13, rFar: 1.78, podLen: 17.5, podRNear: 0.15, podRFar: 2.25, spotInt: 4.9, angle: Math.PI / 3.0, range: 215 },
      sierra_canyon_4x4:    { mainEmissive: 0xffe8bd, mainBeam: 0xffdfa6, spotColor: 0xffedd0, podEmissive: 0xf4f9ff, podBeam: 0xe0efff, len: 11.6, rNear: 0.12, rFar: 1.62, podLen: 15.0, podRNear: 0.13, podRFar: 1.90, spotInt: 4.4, angle: Math.PI / 3.2, range: 195 },
      vanguard_sandstorm_buggy:{ mainEmissive: 0xeef7ff, mainBeam: 0xd9ecff, spotColor: 0xeaf5ff, podEmissive: 0xffffff, podBeam: 0xd6ebff, len: 12.6, rNear: 0.11, rFar: 1.72, podLen: 17.0, podRNear: 0.14, podRFar: 2.15, spotInt: 4.8, angle: Math.PI / 3.0, range: 210 },
      warwick_highland_d110:{ mainEmissive: 0xffdba1, mainBeam: 0xffcf87, spotColor: 0xffe3b5, podEmissive: 0xffe59e, podBeam: 0xffd97d, len: 11.4, rNear: 0.12, rFar: 1.60, podLen: 14.8, podRNear: 0.13, podRFar: 1.88, spotInt: 4.3, angle: Math.PI / 3.2, range: 190 }
    };
    if (byId[id]) return Object.assign({}, base, byId[id]);
    if (isHyper) return Object.assign({}, base, { mainEmissive: 0xeaf4ff, mainBeam: 0xdbeeff, spotColor: 0xeaf4ff, len: 15.0, rNear: 0.085, rFar: 1.48, spotInt: 4.8 });
    if (isGt || cat === "circuit") return Object.assign({}, base, { mainEmissive: 0xfff4d9, mainBeam: 0xffedc4, len: 13.0, rNear: 0.10, rFar: 1.56, spotInt: 4.5 });
    if (isOffroad || isRaid) return Object.assign({}, base, { mainEmissive: 0xffeac2, mainBeam: 0xffe0ab, len: 12.0, rNear: 0.12, rFar: 1.68, podLen: 16.0, podRFar: 2.0 });
    return base;
  }

  function getSunstripTexture(spec) {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#10141c";
    ctx.fillRect(0, 0, 512, 64);
    ctx.fillStyle = "#e62e2d";
    ctx.fillRect(0, 56, 512, 8);
    ctx.fillStyle = "#ffffff";
    ctx.font = "italic 900 32px Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "italic 900 28px Arial, sans-serif";
    ctx.fillText("STAGEMETRY // " + (spec.categoryLabel || "PRO RALLY"), 256, 30, 480);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ==========================================================
  // TEXTURAS HD DE CARROCERÍA (SIDE 2048x512 + TOP/HOOD 1024x1024)
  // ==========================================================
  // ==========================================================
  // v5.122 — Decoraciones paramétricas (usan los 3 colores de la ficha del auto):
  // p_slash · p_bands · p_shards · p_gt_stripes · p_dunes
  // ==========================================================
  function polyFill(ctx, pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath(); ctx.fill();
  }
  function drawParamLiverySide(ctx, W, H, spec, st) {
    var c1 = hexToCss(spec.colorPrimary), c2 = hexToCss(spec.colorSecondary || 0x101318), c3 = hexToCss(spec.colorAccent || 0xffffff);
    ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
    if (st === "p_slash") {
      ctx.fillStyle = c2; polyFill(ctx, [[520, 0], [980, 0], [700, H], [240, H]]);
      polyFill(ctx, [[1500, 0], [W, 0], [W, H], [1300, H]]);
      ctx.fillStyle = c3; polyFill(ctx, [[1000, 0], [1070, 0], [790, H], [720, H]]);
      polyFill(ctx, [[1410, 0], [1470, 0], [1270, H], [1210, H]]);
    } else if (st === "p_bands") {
      ctx.fillStyle = c2; polyFill(ctx, [[0, 330], [W, 150], [W, 300], [0, 440]]);
      ctx.fillStyle = c3; polyFill(ctx, [[0, 300], [W, 122], [W, 144], [0, 322]]);
      polyFill(ctx, [[0, 452], [W, 312], [W, 326], [0, 466]]);
    } else if (st === "p_shards") {
      ctx.fillStyle = c2;
      polyFill(ctx, [[0, 210], [520, 120], [760, 300], [300, 420], [0, 400]]);
      polyFill(ctx, [[900, 250], [1500, 90], [1700, 250], [1180, 430]]);
      polyFill(ctx, [[1640, 330], [W, 210], [W, 470], [1760, 470]]);
      ctx.fillStyle = c3;
      polyFill(ctx, [[420, 60], [860, 0], [980, 0], [560, 130]]);
      polyFill(ctx, [[760, 330], [1160, 230], [1220, 290], [840, 400]]);
      polyFill(ctx, [[1480, 60], [1820, 0], [1900, 0], [1600, 110]]);
    } else if (st === "p_gt_stripes") {
      ctx.fillStyle = c2; ctx.fillRect(0, 372, W, 60);
      ctx.fillStyle = c3; ctx.fillRect(0, 356, W, 12); ctx.fillRect(0, 436, W, 6);
      ctx.fillStyle = c2; polyFill(ctx, [[1560, 0], [W, 0], [W, 356], [1380, 356]]);
    } else {
      // p_dunes: ondas de desierto
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.moveTo(0, 300);
      for (var x = 0; x <= W; x += 32) ctx.lineTo(x, 280 + Math.sin(x / 190) * 70 - (x / W) * 90);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath(); ctx.moveTo(0, 400);
      for (var x2 = 0; x2 <= W; x2 += 32) ctx.lineTo(x2, 390 + Math.sin(x2 / 150 + 1.3) * 42 - (x2 / W) * 40);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#14171d"; ctx.fillRect(0, 470, W, 42);
  }
  function drawParamLiveryTop(ctx, W, H, spec, st) {
    var c1 = hexToCss(spec.colorPrimary), c2 = hexToCss(spec.colorSecondary || 0x101318), c3 = hexToCss(spec.colorAccent || 0xffffff);
    ctx.fillStyle = c1; ctx.fillRect(0, 0, W, H);
    if (st === "p_slash") {
      ctx.fillStyle = c2; polyFill(ctx, [[0, 300], [W, 120], [W, 420], [0, 600]]);
      ctx.fillStyle = c3; polyFill(ctx, [[0, 610], [W, 430], [W, 470], [0, 650]]);
    } else if (st === "p_bands") {
      ctx.fillStyle = c2; ctx.fillRect(390, 0, 244, H);
      ctx.fillStyle = c3; ctx.fillRect(372, 0, 12, H); ctx.fillRect(640, 0, 12, H);
    } else if (st === "p_shards") {
      ctx.fillStyle = c2; polyFill(ctx, [[0, 140], [600, 0], [W, 260], [420, 480]]);
      polyFill(ctx, [[W, 560], [W, 900], [300, H], [520, 700]]);
      ctx.fillStyle = c3; polyFill(ctx, [[0, 520], [460, 500], [520, 560], [0, 640]]);
      polyFill(ctx, [[640, 300], [W, 330], [W, 400], [700, 360]]);
    } else if (st === "p_gt_stripes") {
      ctx.fillStyle = c2; ctx.fillRect(420, 0, 72, H); ctx.fillRect(532, 0, 72, H);
      ctx.fillStyle = c3; ctx.fillRect(408, 0, 8, H); ctx.fillRect(608, 0, 8, H);
    } else {
      ctx.fillStyle = c2;
      ctx.beginPath(); ctx.moveTo(0, 520);
      for (var x = 0; x <= W; x += 24) ctx.lineTo(x, 520 + Math.sin(x / 110) * 70);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = c3;
      ctx.beginPath(); ctx.moveTo(0, 800);
      for (var x2 = 0; x2 <= W; x2 += 24) ctx.lineTo(x2, 800 + Math.sin(x2 / 90 + 0.8) * 46);
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    }
  }

  function createSideLiveryHD(spec) {
    var W = 2048, H = 512;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    ctx.fillStyle = hexToCss(spec.colorPrimary);
    ctx.fillRect(0, 0, W, H);

    var st = spec.liveryStyle || "";
    if (st === "c3_rossi" && window.CMR.C3RossiLivery && window.CMR.C3RossiLivery.drawSideLivery) {
      return window.CMR.C3RossiLivery.drawSideLivery(false);
    }
    if (st === "e36_larvadrift" && window.CMR.E36LarvaLivery && window.CMR.E36LarvaLivery.drawSideLivery) {
      return window.CMR.E36LarvaLivery.drawSideLivery(false);
    }
    var isFactory = !!(spec.isStreet || st.indexOf("factory_") === 0);
    if (isFactory) {
      var gF = ctx.createLinearGradient(0, 0, 0, H);
      gF.addColorStop(0.0, hexToCss(spec.colorPrimary));
      gF.addColorStop(1.0, hexToCss(spec.colorPrimary));
      ctx.fillStyle = gF; ctx.fillRect(0, 0, W, H);
      if (st === "factory_two_tone") {
        ctx.fillStyle = hexToCss(spec.colorSecondary || 0x14171d);
        ctx.fillRect(0, 412, W, 100);
        ctx.beginPath(); ctx.moveTo(960, 290); ctx.lineTo(1360, 210); ctx.lineTo(1420, 412); ctx.lineTo(910, 412); ctx.closePath(); ctx.fill();
        ctx.fillStyle = hexToCss(spec.colorAccent || spec.colorPrimary);
        ctx.fillRect(0, 404, W, 8);
      } else if (st === "factory_stripe") {
        ctx.fillStyle = hexToCss(spec.colorSecondary || 0x14171d);
        ctx.fillRect(0, 424, W, 88);
        ctx.fillStyle = hexToCss(spec.colorAccent || 0xffffff);
        ctx.fillRect(0, 396, W, 10);
        ctx.fillRect(0, 412, W, 5);
      } else {
        ctx.fillStyle = hexToCss(spec.colorSecondary || 0x161920);
        ctx.fillRect(0, 438, W, 74);
      }
      var cleanShade = ctx.createLinearGradient(0, 0, 0, H);
      cleanShade.addColorStop(0.0, "rgba(255,255,255,0.16)");
      cleanShade.addColorStop(0.35, "rgba(255,255,255,0.03)");
      cleanShade.addColorStop(0.72, "rgba(0,0,0,0.08)");
      cleanShade.addColorStop(1.0, "rgba(0,0,0,0.28)");
      ctx.fillStyle = cleanShade; ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(0,0,0,0.34)"; ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(690, 44); ctx.lineTo(690, 422);
      ctx.moveTo(1360, 44); ctx.lineTo(1360, 422);
      ctx.moveTo(690, 420); ctx.lineTo(1360, 420);
      ctx.stroke();

      if (!(spec.aero && spec.aero.sideMolding)) {
        ctx.fillStyle = "rgba(18,22,28,0.85)"; ctx.fillRect(774, 178, 78, 18);
        ctx.fillStyle = "rgba(255,255,255,0.22)"; ctx.fillRect(778, 182, 70, 4);
        if (spec.chassisType === "coupe_gt" || spec.chassisType === "hyper_mid") {
          ctx.fillStyle = "rgba(10,12,16,0.78)";
          for (var fv = 0; fv < 3; fv++) ctx.fillRect(1430, 218 + fv * 26, 78, 10);
        }
      }
      var texF = new THREE.CanvasTexture(c);
      texF.encoding = THREE.sRGBEncoding; texF.anisotropy = 4;
      return texF;
    } else if (st.indexOf("p_") === 0) {
      drawParamLiverySide(ctx, W, H, spec, st);
    } else if (st === "chevron_red") {
      ctx.fillStyle = "#111319"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f2f4f8";
      ctx.beginPath(); ctx.moveTo(0, 120); ctx.lineTo(620, 40); ctx.lineTo(840, 260); ctx.lineTo(280, 390); ctx.lineTo(0, 360); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(1080, 180); ctx.lineTo(1720, 70); ctx.lineTo(1880, 290); ctx.lineTo(1320, 410); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e01e26";
      ctx.beginPath(); ctx.moveTo(380, 0); ctx.lineTo(1040, 0); ctx.lineTo(720, H); ctx.lineTo(180, H); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(1280, 210); ctx.lineTo(W, 80); ctx.lineTo(W, 340); ctx.lineTo(1440, 470); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#12151c";
      ctx.beginPath(); ctx.moveTo(620, 180); ctx.lineTo(1180, 90); ctx.lineTo(1280, 240); ctx.lineTo(780, 340); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#161922"; ctx.fillRect(0, 418, W, 94);
      ctx.fillStyle = "#e01e26"; ctx.fillRect(0, 404, W, 14);
    } else if (st === "swirl_gold") {
      var gB = ctx.createLinearGradient(0, 0, W, H);
      gB.addColorStop(0, "#0b358f"); gB.addColorStop(1, "#1252cc");
      ctx.fillStyle = gB; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f7c91c";
      ctx.beginPath(); ctx.moveTo(0, 355); ctx.lineTo(W, 95); ctx.lineTo(W, 195); ctx.lineTo(0, 435); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe26a";
      ctx.beginPath(); ctx.moveTo(0, 326); ctx.lineTo(W, 68); ctx.lineTo(W, 88); ctx.lineTo(0, 346); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#082055"; ctx.fillRect(0, 424, W, 88);
      ctx.fillStyle = "#f7c91c"; ctx.beginPath(); ctx.arc(410, 215, 76, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0e43ad"; ctx.beginPath(); ctx.arc(434, 205, 62, 0, Math.PI * 2); ctx.fill();
    } else if (st === "slash_silver") {
      var gS = ctx.createLinearGradient(0, 0, 0, H);
      gS.addColorStop(0, "#e3e8f0"); gS.addColorStop(1, "#b4becb");
      ctx.fillStyle = gS; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#d92027";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(790, 0); ctx.lineTo(490, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#163f9e";
      ctx.beginPath(); ctx.moveTo(790, 0); ctx.lineTo(936, 0); ctx.lineTo(636, H); ctx.lineTo(490, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#141821"; ctx.fillRect(0, 428, W, 84);
    } else if (st === "fabia_green") {
      ctx.fillStyle = "#f4f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#148f40";
      ctx.beginPath(); ctx.moveTo(0, 260); ctx.lineTo(W, 85); ctx.lineTo(W, 240); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e02424";
      ctx.beginPath(); ctx.moveTo(0, 232); ctx.lineTo(W, 57); ctx.lineTo(W, 83); ctx.lineTo(0, 258); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#141820"; ctx.fillRect(0, 418, W, 94);
    } else if (st === "xsara_red") {
      ctx.fillStyle = "#d41b22"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f4f6fa";
      ctx.beginPath(); ctx.moveTo(280, 0); ctx.lineTo(680, 0); ctx.lineTo(360, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1442a6";
      ctx.beginPath(); ctx.moveTo(680, 0); ctx.lineTo(840, 0); ctx.lineTo(520, H); ctx.lineTo(360, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#141820"; ctx.fillRect(0, 422, W, 90);
    } else if (st === "golf_r32") {
      var gG = ctx.createLinearGradient(0, 0, W, H);
      gG.addColorStop(0, "#1242b0"); gG.addColorStop(1, "#1e66e0");
      ctx.fillStyle = gG; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#dde4ee";
      ctx.beginPath(); ctx.moveTo(0, 320); ctx.lineTo(W, 145); ctx.lineTo(W, 225); ctx.lineTo(0, 395); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(0, 398, W, 16);
      ctx.fillStyle = "#121620"; ctx.fillRect(0, 414, W, 98);
    } else if (st === "quattro_hb") {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(0, 270, W, 150);
      ctx.fillStyle = "#2b2f38"; ctx.beginPath(); ctx.moveTo(240, 0); ctx.lineTo(480, 0); ctx.lineTo(240, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6c7380"; ctx.beginPath(); ctx.moveTo(480, 0); ctx.lineTo(620, 0); ctx.lineTo(380, H); ctx.lineTo(240, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#d92228"; ctx.beginPath(); ctx.moveTo(620, 0); ctx.lineTo(720, 0); ctx.lineTo(480, H); ctx.lineTo(380, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#14171e"; ctx.fillRect(0, 420, W, 92);
    } else if (st === "t16_stripes") {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, W, H);
      var stCols = ["#123b96", "#22a8e0", "#f4c41c", "#e02424"];
      for (var si = 0; si < stCols.length; si++) {
        ctx.fillStyle = stCols[si];
        var ox = 280 + si * 92;
        ctx.beginPath(); ctx.moveTo(ox, 0); ctx.lineTo(ox + 92, 0); ctx.lineTo(ox - 240, H); ctx.lineTo(ox - 332, H); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = "#123b96"; ctx.fillRect(0, 418, W, 94);
    } else if (st === "delta_martini") {
      ctx.fillStyle = "#f6f8fb"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 214, W, 32);
      ctx.fillStyle = "#e5a91a"; ctx.fillRect(0, 246, W, 18);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 264, W, 46);
      ctx.fillStyle = "#e5a91a"; ctx.fillRect(0, 310, W, 18);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 328, W, 28);
      ctx.fillStyle = "#141820"; ctx.fillRect(0, 428, W, 84);
    } else if (st === "raid_mpr10") {
      ctx.fillStyle = "#d92622"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#d0dae4";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(880, 0); ctx.lineTo(620, 240); ctx.lineTo(1040, 290); ctx.lineTo(580, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f4f7fa";
      ctx.beginPath(); ctx.moveTo(820, 0); ctx.lineTo(1020, 0); ctx.lineTo(720, 260); ctx.lineTo(550, 240); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#b8201c";
      ctx.beginPath(); ctx.moveTo(0, 360); ctx.lineTo(480, 290); ctx.lineTo(280, 430); ctx.lineTo(0, 460); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#181c24"; ctx.fillRect(0, 432, W, 80);
    } else {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0b4ba3"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(980, 0); ctx.lineTo(640, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1ec5de"; ctx.beginPath(); ctx.moveTo(980, 0); ctx.lineTo(1136, 0); ctx.lineTo(796, H); ctx.lineTo(640, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#093a80"; ctx.fillRect(0, 412, W, 100);
      ctx.fillStyle = "#1ec5de"; ctx.fillRect(0, 400, W, 12);
    }

    // Sombreado sutil de carrocería (luz superior + suciedad ligera en zócalo)
    var bodyShade = ctx.createLinearGradient(0, 0, 0, H);
    bodyShade.addColorStop(0.0, "rgba(255,255,255,0.12)");
    bodyShade.addColorStop(0.5, "rgba(0,0,0,0.0)");
    bodyShade.addColorStop(0.86, "rgba(0,0,0,0.22)");
    bodyShade.addColorStop(1.0, "rgba(28,22,16,0.45)");
    ctx.fillStyle = bodyShade;
    ctx.fillRect(0, 0, W, H);

    // Costuras de paneles, puertas, tapa de combustible y branquias laterales
    ctx.strokeStyle = "rgba(0,0,0,0.58)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(690, 36); ctx.lineTo(690, 424);
    ctx.moveTo(1360, 36); ctx.lineTo(1360, 424);
    ctx.moveTo(690, 420); ctx.lineTo(1360, 420);
    ctx.stroke();

    // Rejilla de extracción de aire detrás del paso de rueda delantero
    ctx.fillStyle = "#101318";
    for (var gv = 0; gv < 4; gv++) {
      ctx.fillRect(1425, 195 + gv * 28, 86, 14);
    }

    // Manija de puerta con detalle metálico + boca de combustible rally
    ctx.fillStyle = "#14171d"; ctx.fillRect(770, 175, 86, 26);
    ctx.fillStyle = "#8a95a5"; ctx.fillRect(776, 182, 74, 8);
    ctx.fillStyle = "#8b94a2"; ctx.beginPath(); ctx.arc(470, 145, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#15181e"; ctx.lineWidth = 4; ctx.stroke();

    // Placa dorsal con proporción correcta (sin aplastarse!)
    ctx.fillStyle = "#ffffff"; ctx.fillRect(885, 86, 260, 286);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 6; ctx.strokeRect(885, 86, 260, 286);
    ctx.fillStyle = "#e62e2d"; ctx.fillRect(885, 86, 260, 60);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 30px Arial, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SM RALLY", 1015, 127);
    ctx.fillStyle = "#111318"; ctx.font = "900 170px Arial, sans-serif";
    ctx.fillText(spec.number || "4", 1015, 326);

    // Patrocinios nítidos en zócalo
    ctx.fillStyle = "#ffffff"; ctx.font = "italic 900 34px Arial, sans-serif"; ctx.textAlign = "left";
    ctx.fillText("SM // TURBO 4WD", 1360, 476);
    ctx.fillStyle = "#f4c41c";
    ctx.fillText("PRO 240HZ • RACING", 190, 476);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // Textura 1024x1024 de Capó & Techo ultra nítida (protagonista en vista Primera Persona!)
  function createTopLiveryHD(spec) {
    var W = 1024, H = 1024;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    ctx.fillStyle = hexToCss(spec.colorPrimary);
    ctx.fillRect(0, 0, W, H);

    var st = spec.liveryStyle || "";
    if (st === "c3_rossi" && window.CMR.C3RossiLivery && window.CMR.C3RossiLivery.createHoodTex) {
      return window.CMR.C3RossiLivery.createHoodTex();
    }
    if (st === "e36_larvadrift" && window.CMR.E36LarvaLivery && window.CMR.E36LarvaLivery.createHoodTex) {
      return window.CMR.E36LarvaLivery.createHoodTex();
    }
    var isFactoryTop = !!(spec.isStreet || st.indexOf("factory_") === 0);
    if (isFactoryTop) {
      if (st === "factory_stripe") {
        ctx.fillStyle = hexToCss(spec.colorAccent || 0xffffff);
        ctx.fillRect(442, 0, 56, H);
        ctx.fillRect(526, 0, 56, H);
      } else if (st === "factory_two_tone") {
        ctx.fillStyle = hexToCss(spec.colorSecondary || 0x14171d);
        ctx.fillRect(360, 0, 304, H);
        ctx.fillStyle = hexToCss(spec.colorAccent || spec.colorPrimary);
        ctx.fillRect(352, 0, 8, H); ctx.fillRect(664, 0, 8, H);
      }
      if (!(spec.aero && spec.aero.hoodLouvers === "a70")) {
        ctx.strokeStyle = "rgba(0,0,0,0.34)"; ctx.lineWidth = 4;
        ctx.strokeRect(114, 638, 796, 342);
        if (spec.chassisType !== "hyper_mid") {
          ctx.fillStyle = "rgba(14,17,22,0.86)";
          ctx.fillRect(210, 725, 160, 92);
          ctx.fillRect(654, 725, 160, 92);
          ctx.strokeStyle = "rgba(255,255,255,0.14)"; ctx.lineWidth = 2;
          ctx.strokeRect(210, 725, 160, 92); ctx.strokeRect(654, 725, 160, 92);
        }
        ctx.fillStyle = "#161920";
        ctx.fillRect(362, 652, 20, 14); ctx.fillRect(642, 652, 20, 14);
      }
      var texTF = new THREE.CanvasTexture(c);
      texTF.encoding = THREE.sRGBEncoding; texTF.anisotropy = 4;
      return texTF;
    } else if (st.indexOf("p_") === 0) {
      drawParamLiveryTop(ctx, W, H, spec, st);
    } else if (st === "chevron_red") {
      ctx.fillStyle = "#12151c"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f2f4f8";
      ctx.beginPath(); ctx.moveTo(0, 180); ctx.lineTo(W, 80); ctx.lineTo(W, 460); ctx.lineTo(0, 580); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e01e26";
      ctx.beginPath(); ctx.moveTo(0, 520); ctx.lineTo(W, 390); ctx.lineTo(W, 840); ctx.lineTo(0, 960); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#111318";
      ctx.beginPath(); ctx.moveTo(300, 620); ctx.lineTo(W, 540); ctx.lineTo(W, 740); ctx.lineTo(440, 820); ctx.closePath(); ctx.fill();
    } else if (st === "swirl_gold") {
      ctx.fillStyle = "#0e43ad"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f7c91c"; ctx.fillRect(456, 0, 112, H);
      ctx.fillStyle = "#082460"; ctx.fillRect(0, 0, 148, H); ctx.fillRect(W - 148, 0, 148, H);
    } else if (st === "slash_silver") {
      ctx.fillStyle = "#d4dae3"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#d92027";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 340); ctx.lineTo(0, 480); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#163f9e";
      ctx.beginPath(); ctx.moveTo(0, 480); ctx.lineTo(W, 340); ctx.lineTo(W, 410); ctx.lineTo(0, 550); ctx.closePath(); ctx.fill();
    } else if (st === "fabia_green") {
      ctx.fillStyle = "#f4f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#148f40"; ctx.fillRect(0, 0, W, 260);
      ctx.fillStyle = "#148f40"; ctx.fillRect(390, 520, 244, 504);
      ctx.fillStyle = "#e02424"; ctx.fillRect(356, 520, 34, 504); ctx.fillRect(634, 520, 34, 504);
    } else if (st === "xsara_red") {
      ctx.fillStyle = "#d41b22"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f4f6fa"; ctx.fillRect(0, 240, W, 290);
      ctx.fillStyle = "#1442a6"; ctx.fillRect(0, 220, W, 20); ctx.fillRect(0, 530, W, 20);
    } else if (st === "golf_r32") {
      ctx.fillStyle = "#1652c8"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#dde4ee"; ctx.fillRect(432, 0, 160, H);
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(408, 0, 24, H); ctx.fillRect(592, 0, 24, H);
    } else if (st === "quattro_hb") {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(0, 620, W, 404);
      ctx.fillStyle = "#2b2f38"; ctx.fillRect(0, 560, W, 34);
      ctx.fillStyle = "#d92228"; ctx.fillRect(0, 594, W, 26);
    } else if (st === "t16_stripes") {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#123b96"; ctx.fillRect(312, 0, 100, H);
      ctx.fillStyle = "#22a8e0"; ctx.fillRect(412, 0, 100, H);
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(512, 0, 100, H);
      ctx.fillStyle = "#e02424"; ctx.fillRect(612, 0, 100, H);
    } else if (st === "delta_martini") {
      ctx.fillStyle = "#f6f8fb"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(376, 0, 52, H); ctx.fillRect(596, 0, 52, H);
      ctx.fillStyle = "#e5a91a"; ctx.fillRect(428, 0, 32, H); ctx.fillRect(564, 0, 32, H);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(460, 0, 104, H);
    } else if (st === "raid_mpr10") {
      ctx.fillStyle = "#d92622"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#f4f7fa"; ctx.fillRect(0, 210, W, 330);
      ctx.fillStyle = "#d0dae4"; ctx.fillRect(0, 0, W, 210);
      ctx.fillStyle = "#f4f7fa";
      ctx.beginPath(); ctx.moveTo(560, 580); ctx.lineTo(W, 540); ctx.lineTo(W, 740); ctx.lineTo(680, 820); ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = "#0b4ba3"; ctx.fillRect(0, 0, W, 430);
      ctx.fillStyle = "#1ec5de"; ctx.fillRect(0, 430, W, 34);
    }

    // --- DETALLES ULTRA NÍTIDOS DE CAPÓ (VISTOS EN 1RA PERSONA CAPÓ Y CABINA!) ---
    // Líneas de corte del capó (juntas laterales y traseras)
    ctx.strokeStyle = "rgba(0,0,0,0.62)";
    ctx.lineWidth = 6;
    ctx.strokeRect(108, 635, 808, 348);

    // Rejillas de extracción de calor del motor con marco y lamas oscuras
    function drawHoodVent(vx, vy, vw, vh) {
      ctx.fillStyle = "#151820";
      ctx.fillRect(vx, vy, vw, vh);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 3;
      ctx.strokeRect(vx, vy, vw, vh);
      for (var ly = vy + 12; ly < vy + vh - 8; ly += 18) {
        ctx.fillStyle = "#090b0f";
        ctx.fillRect(vx + 8, ly, vw - 16, 8);
        ctx.fillStyle = "#2c3340";
        ctx.fillRect(vx + 8, ly + 8, vw - 16, 3);
      }
    }
    drawHoodVent(164, 705, 196, 134);
    drawHoodVent(664, 705, 196, 134);

    // Cierres rápidos metálicos de capó (Rally Hood Pins) en ambas esquinas frontales
    var pins = [[190, 922], [834, 922]];
    for (var hp = 0; hp < pins.length; hp++) {
      var px = pins[hp][0], py = pins[hp][1];
      ctx.fillStyle = "#cfd6e0";
      ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#1c2028"; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = "#1c2028";
      ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
      // Pasador metálico
      ctx.strokeStyle = "#e62e2d"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(px - 24, py); ctx.lineTo(px + 24, py - 10); ctx.stroke();
    }

    // Sapitos limpiaparabrisas en la base del capó
    ctx.fillStyle = "#161920";
    ctx.fillRect(360, 650, 22, 16);
    ctx.fillRect(642, 650, 22, 16);

    // Placa CMR 04 nítida y derecha (nunca invertida!)
    ctx.fillStyle = "#ffffff"; ctx.fillRect(362, 868, 300, 82);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 5; ctx.strokeRect(362, 868, 300, 82);
    ctx.fillStyle = "#e62e2d"; ctx.fillRect(362, 868, 300, 24);
    ctx.fillStyle = "#111"; ctx.font = "900 36px Arial, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("STAGEMETRY", 512, 932, 276);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // Textura dedicada exclusivamente al techo (dorsal nítido sin rejillas de capó!)
  function createRoofTexture(spec) {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = hexToCss(spec.colorPrimary);
    ctx.fillRect(0, 0, 512, 512);

    var st = spec.liveryStyle || "";
    if (st === "c3_rossi" && window.CMR.C3RossiLivery && window.CMR.C3RossiLivery.createRoofTex) {
      return window.CMR.C3RossiLivery.createRoofTex();
    }
    if (st === "e36_larvadrift" && window.CMR.E36LarvaLivery && window.CMR.E36LarvaLivery.createRoofTex) {
      return window.CMR.E36LarvaLivery.createRoofTex();
    }
    var isFactoryRoof = !!(spec.isStreet || st.indexOf("factory_") === 0);
    if (isFactoryRoof) {
      if (st === "factory_two_tone") {
        ctx.fillStyle = hexToCss(spec.colorSecondary || 0x12151b);
        ctx.fillRect(0, 0, 512, 512);
      } else if (st === "factory_stripe") {
        ctx.fillStyle = hexToCss(spec.colorAccent || 0xffffff);
        ctx.fillRect(220, 0, 28, 512);
        ctx.fillRect(264, 0, 28, 512);
      }
      var texRF = new THREE.CanvasTexture(c);
      texRF.encoding = THREE.sRGBEncoding; texRF.anisotropy = 4;
      return texRF;
    } else if (st === "swirl_gold") {
      ctx.fillStyle = "#0e43ad"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#f7c91c"; ctx.fillRect(226, 0, 60, 512);
    } else if (st === "t16_stripes") {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#123b96"; ctx.fillRect(156, 0, 50, 512);
      ctx.fillStyle = "#22a8e0"; ctx.fillRect(206, 0, 50, 512);
      ctx.fillStyle = "#f4c41c"; ctx.fillRect(256, 0, 50, 512);
      ctx.fillStyle = "#e02424"; ctx.fillRect(306, 0, 50, 512);
    } else if (st === "delta_martini") {
      ctx.fillStyle = "#f6f8fb"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(188, 0, 26, 512); ctx.fillRect(298, 0, 26, 512);
      ctx.fillStyle = "#e5a91a"; ctx.fillRect(214, 0, 16, 512); ctx.fillRect(282, 0, 16, 512);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(230, 0, 52, 512);
    } else if (st === "chevron_red") {
      ctx.fillStyle = "#141820"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#e01e26"; ctx.fillRect(0, 0, 512, 160);
    } else if (st === "raid_mpr10") {
      ctx.fillStyle = "#f4f7fa"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "#d92622"; ctx.fillRect(0, 0, 512, 95);
    }

    ctx.fillStyle = "rgba(255,255,255,0.95)";
    ctx.fillRect(146, 130, 220, 240);
    ctx.strokeStyle = "#111"; ctx.lineWidth = 6; ctx.strokeRect(146, 130, 220, 240);
    ctx.fillStyle = "#e62e2d"; ctx.fillRect(146, 130, 220, 40);
    ctx.fillStyle = "#ffffff"; ctx.font = "900 22px Arial"; ctx.textAlign = "center";
    ctx.fillText("STAGEMETRY", 256, 158, 204);
    ctx.fillStyle = "#111318"; ctx.font = "900 144px Arial";
    ctx.fillText(spec.number || "4", 256, 326);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // ==========================================================
  // DISPLAY DIGITAL DE CABINA EN VIVO (RPM LEDs + GEAR + KM/H + BAR)
  // ==========================================================
  function createLiveDashScreen() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    function draw(phys) {
      ctx.fillStyle = "#0a0e16";
      ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = "#2b3648";
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, 252, 124);

      // 10 LEDs Shift Light arriba
      var rpmFrac = Math.min(1, (phys.rpm || 1100) / (phys.spec.redlineRpm || 7800));
      for (var i = 0; i < 10; i++) {
        var lit = rpmFrac >= (0.45 + i * 0.055);
        ctx.fillStyle = lit ? (i < 5 ? "#2ecc71" : (i < 8 ? "#f5a623" : "#ff2e2e")) : "#1b2230";
        ctx.fillRect(14 + i * 23, 12, 18, 14);
      }

      // Velocidad a la izquierda
      ctx.fillStyle = "#ffffff";
      ctx.font = "900 44px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(String(Math.round(phys.speedKmh || 0)), 16, 82);
      ctx.fillStyle = "#7a8aa0";
      ctx.font = "bold 14px Consolas, monospace";
      ctx.fillText("KM/H", 18, 108);

      // Marcha gigante a la derecha
      var gStr = phys.gear === -1 ? "R" : String(phys.gear || 1);
      ctx.fillStyle = "#f5a623";
      ctx.font = "900 66px Consolas, monospace";
      ctx.textAlign = "right";
      ctx.fillText(gStr, 238, 92);

      // Turbo BAR centro abajo
      ctx.fillStyle = "#4db8ff";
      ctx.font = "bold 16px Consolas, monospace";
      ctx.textAlign = "center";
      ctx.fillText((phys.turboBar || 0).toFixed(1) + " BAR", 136, 110);

      tex.needsUpdate = true;
    }

    return { tex: tex, draw: draw };
  }

  // ==========================================================
  // CONSTRUCTOR PRINCIPAL DEL AUTO WRC / RAID HD
  // ==========================================================
  function createSculptedWrcCar(spec, opts) {
    opts = opts || {};
    var isAiCar = !!opts.isAi;
    spec = spec || (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : window.CMR.Config.DEFAULT_CAR_SPEC);

    var isOffroad = spec.chassisType === "offroad_4x4";
    var isRaid = spec.chassisType === "raid_mpr10" || isOffroad;
    var isGt = spec.chassisType === "coupe_gt";
    var isHyper = spec.chassisType === "hyper_mid";
    var isTrackCar = isGt || isHyper;
    var isStreet = !!(spec.isStreet || (spec.liveryStyle && spec.liveryStyle.indexOf("factory_") === 0));
    var isSlickTire = isTrackCar;
    var isQuattro = spec.chassisType === "coupe_quattro";
    var isHatch = (spec.chassisType === "hatch_206" || spec.chassisType === "hatch_focus" ||
                   spec.chassisType === "hatch_fabia" || spec.chassisType === "hatch_xsara" ||
                   spec.chassisType === "hatch_golf" || spec.chassisType === "hatch_205t16" ||
                   spec.chassisType === "hatch_delta");
    var isShort = (spec.chassisType === "hatch_206" || spec.chassisType === "hatch_205t16" || spec.chassisType === "hatch_fabia");
    var lenScale = isHyper ? 1.07 : (isGt ? 1.04 : (isOffroad ? 1.02 : (isRaid ? 1.08 : (isShort ? 0.93 : 1.0))));
    // v5.122 — Silueta propia por auto: largo/ancho relativos a su chasis base (0.90–1.10)
    lenScale *= Math.max(0.90, Math.min(1.10, spec.lenMult || 1.0));
    var isKitCar = spec.bodyVariant === "kit_car";
    var isManta  = spec.bodyVariant === "manta";
    var widthScale = isHyper ? 1.18 : (isGt ? 1.12 : (isOffroad ? 1.08 : (isRaid ? 1.10 : (isManta ? 0.99 : (isQuattro ? 1.04 : (isKitCar ? 1.03 : 1.0))))));
    widthScale *= Math.max(0.90, Math.min(1.10, spec.widthMult || 1.0));
    var aeroCfg = (spec.aero && typeof spec.aero === "object") ? spec.aero : null;
    var rimCfg = (spec.rim && typeof spec.rim === "object") ? spec.rim : {};
    var heightBoost = isOffroad ? 0.32 : (isRaid ? 0.24 : (isHyper ? -0.22 : (isGt ? -0.14 : 0.0)));
    var hasLightPod = (spec.hasLightPod !== undefined) ? !!spec.hasLightPod : (!isTrackCar && !isOffroad && !isStreet);
    var activeWingMesh = null;

    var root = new THREE.Group();
    root.name = "WRC_HD_" + spec.id;

    var chassisGroup = new THREE.Group();
    root.add(chassisGroup);

    var stanceV2 = (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.computeStance)
      ? window.CMR.CarProfilesHD.computeStance(spec)
      : null;
    var bodyDef = (window.CMR.CarBodies && window.CMR.CarBodies.get)
      ? window.CMR.CarBodies.get(spec.id)
      : null;
    var visualStyle = (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.getStyle)
      ? window.CMR.CarProfilesHD.getStyle(spec)
      : null;
    if (bodyDef) {
      visualStyle = Object.assign({}, visualStyle || {}, {
        finish: bodyDef.finish || (visualStyle && visualStyle.finish),
        caliper: bodyDef.caliper || (visualStyle && visualStyle.caliper),
        head: (bodyDef.optics && bodyDef.optics.head) || (visualStyle && visualStyle.head),
        tail: (bodyDef.optics && bodyDef.optics.tail) || (visualStyle && visualStyle.tail)
      });
    }
    var bodyGroup = new THREE.Group();
    bodyGroup.position.y = stanceV2 ? stanceV2.bodyOffsetY : ((spec.bodyOffsetY !== undefined) ? spec.bodyOffsetY : -0.36);
    chassisGroup.add(bodyGroup);

    // v5.121 — isAiCar desacoplado del perfil móvil: los rivales IA conservan la geometría liviana
    // (isMobCar = LOD de malla), pero en PC usan las mismas sombras, livery y acabado que el jugador.
    var isMobDevice  = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var isMobCar     = isAiCar || isMobDevice;   // solo LOD de geometría / luces dinámicas extra
    var noCarLights  = isMobCar || !!opts.noLights;
    var isShadowLite = isMobDevice;              // sombras y resolución de livery: solo se recortan en móvil
    var isEntryMob = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var isLowCar   = !!(window.CMR.Perf && window.CMR.Perf.isLowGfx && window.CMR.Perf.isLowGfx());
    var envMap = (!isLowCar && !isEntryMob && window.CMR.SkyDome && window.CMR.SkyDome.getEnvMap) ? window.CMR.SkyDome.getEnvMap() : null;
    var sideTex = createSideLiveryHD(spec);
    var topTex  = createTopLiveryHD(spec);

    // v5.38 — En móvil, canvas de suciedad/livery 4x más livianos (512x128 / 256x256 / 128x128) y liberar fuente 2048px!
    var isHiResLiv = ((spec.liveryStyle === "c3_rossi" || spec.liveryStyle === "e36_larvadrift") && !isShadowLite);
    var sideCW = isShadowLite ? 512 : (isHiResLiv ? 2048 : 1024);
    var sideCH = isShadowLite ? 128 : (isHiResLiv ? 512 : 256);
    var topCW  = isShadowLite ? 256 : (isHiResLiv ? 1024 : 512);
    var topCH  = isShadowLite ? 256 : (isHiResLiv ? 1024 : 512);
    var glassCW = isMobCar ? 128 : 256;

    var origSideImg = sideTex.image;
    var sideCleanCanvas = document.createElement("canvas");
    sideCleanCanvas.width = sideCW; sideCleanCanvas.height = sideCH;
    sideCleanCanvas.getContext("2d").drawImage(origSideImg, 0, 0, sideCW, sideCH);
    if (origSideImg && origSideImg.tagName === "CANVAS") { origSideImg.width = 0; origSideImg.height = 0; }

    var sideWorkCanvas = null, sideWorkCtx = null;
    if (isAiCar) {
      sideTex.image = sideCleanCanvas;
    } else {
      sideWorkCanvas = document.createElement("canvas");
      sideWorkCanvas.width = sideCW; sideWorkCanvas.height = sideCH;
      sideWorkCtx = sideWorkCanvas.getContext("2d");
      sideWorkCtx.drawImage(sideCleanCanvas, 0, 0);
      sideTex.image = sideWorkCanvas;
    }
    sideTex.generateMipmaps = false;
    sideTex.minFilter = THREE.LinearFilter;
    sideTex.needsUpdate = true;

    var origTopImg = topTex.image;
    var topCleanCanvas = document.createElement("canvas");
    topCleanCanvas.width = topCW; topCleanCanvas.height = topCH;
    topCleanCanvas.getContext("2d").drawImage(origTopImg, 0, 0, topCW, topCH);
    if (origTopImg && origTopImg.tagName === "CANVAS") { origTopImg.width = 0; origTopImg.height = 0; }

    var topWorkCanvas = null, topWorkCtx = null;
    if (isAiCar) {
      topTex.image = topCleanCanvas;
    } else {
      topWorkCanvas = document.createElement("canvas");
      topWorkCanvas.width = topCW; topWorkCanvas.height = topCH;
      topWorkCtx = topWorkCanvas.getContext("2d");
      topWorkCtx.drawImage(topCleanCanvas, 0, 0);
      topTex.image = topWorkCanvas;
    }
    topTex.generateMipmaps = false;
    topTex.minFilter = THREE.LinearFilter;
    topTex.needsUpdate = true;

    // Textura dinámica de cristales (omitida en autos IA: usan vidrio oscuro tintado estático)
    var glassWorkCanvas = null, glassWorkCtx = null, glassDynTex = null;
    if (!isAiCar) {
      glassWorkCanvas = document.createElement("canvas");
      glassWorkCanvas.width = glassCW; glassWorkCanvas.height = glassCW;
      glassWorkCtx = glassWorkCanvas.getContext("2d");
      glassWorkCtx.fillStyle = "#0b121e";
      glassWorkCtx.fillRect(0, 0, glassCW, glassCW);
      glassDynTex = new THREE.CanvasTexture(glassWorkCanvas);
      glassDynTex.encoding = THREE.sRGBEncoding;
      glassDynTex.generateMipmaps = false;
      glassDynTex.minFilter = THREE.LinearFilter;
    }

    function srgbToLin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
    var basePaintColor = srgbToLin(spec.colorPrimary);
    var baseSecColor   = srgbToLin(spec.colorSecondary || spec.colorPrimary);
    var finishKind = (spec.paintFinish) ? spec.paintFinish : ((visualStyle && visualStyle.finish) ? visualStyle.finish : "gloss");
    var isMattePaint = finishKind === "matte";
    var isSatinPaint = finishKind === "satin";
    var useClearcoat = (!isMobCar && !isLowCar && !isMattePaint && typeof THREE.MeshPhysicalMaterial === "function");

    function makeCarPaintMat(baseCfg) {
      var r = isMattePaint ? 0.78 : (isSatinPaint ? 0.38 : 0.18);
      var met = isMattePaint ? 0.06 : (isSatinPaint ? 0.24 : 0.34);
      var eInt = isMattePaint ? 0.18 : (isSatinPaint ? 0.56 : 0.88);
      var cfg = Object.assign({ roughness: r, metalness: met, envMap: envMap, envMapIntensity: eInt }, baseCfg);
      var mat;
      if (useClearcoat) {
        cfg.clearcoat = isSatinPaint ? 0.45 : 1.0;
        cfg.clearcoatRoughness = isSatinPaint ? 0.28 : 0.06;
        mat = new THREE.MeshPhysicalMaterial(cfg);
      } else {
        mat = new THREE.MeshStandardMaterial(cfg);
      }
      mat.userData = { targetEnvInt: eInt, isMatte: isMattePaint, isSatin: isSatinPaint };
      return mat;
    }

    var sideMat  = makeCarPaintMat({ map: sideTex });
    var topMat   = makeCarPaintMat({ map: topTex });
    var paintMat = makeCarPaintMat({ color: basePaintColor.clone() });
    var secMat   = makeCarPaintMat({ color: baseSecColor.clone(), roughness: isMattePaint ? 0.64 : 0.28 });
    var accentMat = new THREE.MeshStandardMaterial({
      color: srgbToLin(spec.colorAccent || 0xf4c41c), roughness: 0.26, metalness: 0.36, envMap: envMap, envMapIntensity: 0.78
    });
    var carbonMat = new THREE.MeshStandardMaterial({
      map: getCarbonTexture(), bumpMap: isMobCar ? null : getCarbonBumpTexture(), bumpScale: 0.008,
      roughness: 0.38, metalness: 0.32, envMap: envMap, envMapIntensity: 0.68
    });
    var alcantaraMat = new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.96, metalness: 0.02 });
    var chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdbe2ec, roughness: 0.16, metalness: 0.90, envMap: envMap, envMapIntensity: 0.94
    });
    var glassMat = isAiCar
      // v5.121 — Vidrio IA: sin cabina detrás, así que es opaco, pero con el mismo pulido y reflejo de
      // cielo que el parabrisas del jugador (tono azulado tintado, no un bloque metálico apagado).
      ? new THREE.MeshStandardMaterial(envMap
          ? { color: 0x46566c, roughness: 0.08, metalness: 0.86, envMap: envMap, envMapIntensity: 0.72 }
          : { color: 0x101a28, roughness: 0.08, metalness: 0.45 })
      : ((!isMobCar && !isLowCar && typeof THREE.MeshPhysicalMaterial === "function")
          ? new THREE.MeshPhysicalMaterial({
              color: 0xffffff, map: glassDynTex, roughness: 0.04, metalness: 0.14,
              clearcoat: 1.0, clearcoatRoughness: 0.03,
              transparent: true, opacity: 0.50, depthWrite: false,
              envMap: envMap, envMapIntensity: 0.95
            })
          : new THREE.MeshStandardMaterial({
              color: 0xffffff, map: glassDynTex, roughness: 0.06, metalness: 0.42,
              transparent: true, opacity: 0.42, depthWrite: false,
              envMap: envMap, envMapIntensity: 0.76
            }));
    if (!isAiCar) glassMat.userData = { targetEnvInt: (!isMobCar && !isLowCar) ? 0.95 : 0.76 };
    var cageColHex = (bodyDef && bodyDef.cageColor !== undefined) ? bodyDef.cageColor : 0xd8dfe8;
    var cageMat = new THREE.MeshStandardMaterial({ color: (bodyDef && bodyDef.cageColor !== undefined) ? srgbToLin(cageColHex) : cageColHex, roughness: 0.32, metalness: (bodyDef && bodyDef.cageColor !== undefined) ? 0.25 : 0.72 });
    var rimMat  = new THREE.MeshStandardMaterial({
      color: srgbToLin(spec.colorRim || 0xe8ecf2), roughness: 0.24, metalness: 0.74, envMap: envMap, envMapIntensity: 0.82
    });
    var rimInnerMat = new THREE.MeshStandardMaterial({
      color: srgbToLin(spec.colorRim || 0xe8ecf2).multiplyScalar(0.55), roughness: 0.38, metalness: 0.62, envMap: envMap, envMapIntensity: 0.55, side: THREE.DoubleSide
    });
    var tireMat = new THREE.MeshStandardMaterial({ map: getTireTreadTexture(isRaid, isSlickTire), roughness: 0.93, metalness: 0.02, side: THREE.DoubleSide });
    var sidewallMat = new THREE.MeshStandardMaterial({ map: getTireSidewallTexture(isRaid, isSlickTire), roughness: 0.90, metalness: 0.02 });
    var discTex = getBrakeDiscTexture();
    var discMatFront = new THREE.MeshStandardMaterial({ map: discTex, color: 0xc2cad6, emissive: 0xff3a00, emissiveIntensity: 0, roughness: 0.30, metalness: 0.84, envMap: envMap });
    var discMatRear  = new THREE.MeshStandardMaterial({ map: discTex, color: 0xc2cad6, emissive: 0xff2b00, emissiveIntensity: 0, roughness: 0.30, metalness: 0.84, envMap: envMap });
    var calHex = (visualStyle && visualStyle.caliper) ? visualStyle.caliper : (spec.chassisType === "sedan_impreza" ? 0xe0a810 : 0xcc1818);
    var caliperMat = new THREE.MeshStandardMaterial({ color: srgbToLin(calHex), roughness: 0.26, metalness: 0.54 });

    var parts = {
      frontBumper: new THREE.Group(),
      hood: new THREE.Group(),
      rearBumper: new THREE.Group(),
      wing: new THREE.Group(),
      leftPanel: new THREE.Group(),
      rightPanel: new THREE.Group()
    };
    bodyGroup.add(parts.frontBumper, parts.hood, parts.rearBumper, parts.wing, parts.leftPanel, parts.rightPanel);

    // --------------------------------------------------------
    // 1. Carrocería Inferior HUECA EN CABINA (4 piezas con UVs continuas!)
    //    Cero geometría sólida atravesando el interior, el volante o el tablero!
    // --------------------------------------------------------
    var fz = 2.08 * lenScale;
    var rz = -2.04 * lenScale;
    var fullW = 1.78 * widthScale;
    var halfW = fullW * 0.5;

    var cabFrontZ = (isHyper ? 1.04 : (isGt ? 0.62 : (isOffroad ? 0.78 : (isRaid ? 0.86 : 0.82)))) * lenScale;
    var cabRearZ  = isHyper ? (-0.58 * lenScale) : (isGt ? (-1.08 * lenScale) : (isOffroad ? (-1.12 * lenScale) : (isRaid ? -0.78 : (isHatch ? (-0.92 * lenScale) : -1.05))));
    // v5.122 — Postura por auto (`stance: { floorDrop, archRaise }`): baja el zócalo y mete las ruedas en los
    // pasarruedas para que los autos de pista, drift y calle queden pegados al piso (el rally conserva su altura).
    var stanceCfg = (spec.stance && typeof spec.stance === "object" && !isRaid) ? spec.stance : {};
    var floorDrop = stanceV2 ? stanceV2.floorDrop : Math.max(0, Math.min(0.36, stanceCfg.floorDrop || 0));
    var archRaise = Math.max(0, Math.min(0.18, stanceCfg.archRaise || 0));
    var floorY    = stanceV2 ? stanceV2.floorY : ((isHyper ? 0.11 : (isGt ? 0.14 : (isOffroad ? 0.38 : (isRaid ? 0.34 : 0.20)))) - floorDrop);
    var sillTopY  = isHyper ? 0.56 : (isGt ? 0.64 : (isOffroad ? 1.04 : (isRaid ? 0.99 : 0.76)));
    var bdDims = (bodyDef && typeof bodyDef.dims === "function") ? bodyDef.dims({ lenScale: lenScale, widthScale: widthScale }) : null;
    if (bdDims) {
      if (bdDims.fz !== undefined) fz = bdDims.fz;
      if (bdDims.rz !== undefined) rz = bdDims.rz;
      if (bdDims.cabFrontZ !== undefined) cabFrontZ = bdDims.cabFrontZ;
      if (bdDims.cabRearZ !== undefined) cabRearZ = bdDims.cabRearZ;
      if (bdDims.sillTopY !== undefined) sillTopY = bdDims.sillTopY;
    }

    // Bounds globales del casco completo para que el livery lateral y superior sean 100% continuos
    var bodyBounds = {
      minX: -halfW, maxX: halfW,
      minY: isRaid ? (floorY - 0.02) : Math.min(floorY - 0.02, 0.16),
      maxY: isRaid ? 1.38 : Math.max(sillTopY + 0.06, 0.82),
      minZ: rz - 0.06, maxZ: fz + 0.10
    };

    // Parámetros geométricos exactos de los pasos de rueda (cero penetración de neumáticos en carrocería!)
    var halfBase = (spec.wheelbase || 2.58) * 0.5;
    var RwArch = spec.wheelRadius || 0.33;
    var archWellR = stanceV2 ? stanceV2.archWellR : (RwArch + (isOffroad ? 0.14 : (isRaid ? 0.11 : (isTrackCar ? 0.065 : 0.105))));
    var archCenterY = stanceV2 ? stanceV2.archCenterY : ((isOffroad ? 0.22 : (isRaid ? 0.18 : (isTrackCar ? 0.02 : 0.04))) + archRaise);
    var archTopY = archCenterY + archWellR;

    // Helper: genera arco semicircular cóncavo en el borde inferior de trompa/cola alrededor de zCenter
    function buildArchCutoutPts(zCenter, baseY, goForward) {
      var ptsOut = [];
      var angs = goForward
        ? [Math.PI * 0.94, Math.PI * 0.84, Math.PI * 0.72, Math.PI * 0.61, Math.PI * 0.50, Math.PI * 0.39, Math.PI * 0.28, Math.PI * 0.16, Math.PI * 0.06]
        : [Math.PI * 0.06, Math.PI * 0.16, Math.PI * 0.28, Math.PI * 0.39, Math.PI * 0.50, Math.PI * 0.61, Math.PI * 0.72, Math.PI * 0.84, Math.PI * 0.94];
      if (archCenterY - baseY > 0.05) {
        // Pasarruedas elevado: el recorte baja por los costados de la rueda hasta el zócalo
        angs = goForward
          ? [Math.PI * 1.20, Math.PI * 1.07].concat(angs, [Math.PI * -0.07, Math.PI * -0.20])
          : [Math.PI * -0.20, Math.PI * -0.07].concat(angs, [Math.PI * 1.07, Math.PI * 1.20]);
      }
      for (var ai = 0; ai < angs.length; ai++) {
        var pz = zCenter + Math.cos(angs[ai]) * archWellR;
        var py = Math.max(baseY, archCenterY + Math.sin(angs[ai]) * archWellR);
        ptsOut.push([pz, py]);
      }
      return ptsOut;
    }

    // 1A. Sección Delantera AERODINÁMICA (Capó en cuña curvada + trompa afinada en planta + arcos de rueda!)
    var frontArchCut = buildArchCutoutPts(halfBase, floorY, false);
    var frontProfile;
    if (isHyper) {
      frontProfile = [
        [cabFrontZ,       floorY],
        [cabFrontZ,       sillTopY],
        [1.52 * lenScale, 0.49],
        [1.92 * lenScale, 0.38],
        [fz + 0.08,       0.24],
        [fz + 0.12,       0.14],
        [fz,              floorY]
      ].concat(frontArchCut);
    } else if (isGt) {
      frontProfile = [
        [cabFrontZ,       floorY],
        [cabFrontZ,       sillTopY],
        [1.24 * lenScale, 0.60],
        [1.76 * lenScale, 0.50],
        [fz + 0.04,       0.36],
        [fz + 0.10,       0.20],
        [fz,              floorY]
      ].concat(frontArchCut);
    } else if (isOffroad) {
      frontProfile = [
        [cabFrontZ,       floorY],
        [cabFrontZ,       sillTopY],
        [1.55 * lenScale, 1.03],
        [fz + 0.02,       0.98],
        [fz + 0.06,       0.56],
        [fz - 0.02,       floorY]
      ].concat(frontArchCut);
    } else if (isRaid) {
      frontProfile = [
        [cabFrontZ,         0.34],
        [cabFrontZ,         0.99],
        [1.46 * lenScale,   0.92],
        [1.90 * lenScale,   0.81],
        [fz + 0.06,         0.64],
        [fz + 0.12,         0.48],
        [fz - 0.04,         0.34]
      ].concat(frontArchCut);
    } else {
      frontProfile = [
        [cabFrontZ,         floorY],
        [cabFrontZ,         0.76],
        [1.36 * lenScale,   0.71],
        [1.76 * lenScale,   0.62],
        [fz - 0.02,         0.50],
        [fz + 0.09,         0.35],
        [fz + 0.02,         floorY]
      ].concat(frontArchCut);
    }
    var noseTaperVal = (bdDims && bdDims.noseTaper !== undefined) ? bdDims.noseTaper : (isHyper ? 0.20 : (isGt ? 0.17 : (isOffroad ? 0.08 : (isRaid ? 0.14 : 0.15))));
    var noseCurveVal = (bdDims && bdDims.noseCurve !== undefined) ? bdDims.noseCurve : (isHyper ? 0.22 : (isGt ? 0.19 : (isOffroad ? 0.10 : (isRaid ? 0.16 : 0.16))));
    var bodyTumble   = (bdDims && bdDims.bodyTumble !== undefined) ? bdDims.bodyTumble : (isHyper ? 0.105 : (isGt ? 0.090 : (isOffroad ? 0.040 : (isRaid ? 0.055 : 0.078))));
    var crownFrontVal = (bdDims && bdDims.crownFront !== undefined) ? bdDims.crownFront : (isHyper ? 0.048 : 0.042);
    var profV2 = (!bodyDef && window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.getProfiles)
      ? window.CMR.CarProfilesHD.getProfiles(spec, {
          fz: fz, rz: rz, lenScale: lenScale, floorY: floorY, sillTopY: sillTopY,
          cabFrontZ: cabFrontZ, cabRearZ: cabRearZ,
          isHyper: isHyper, isGt: isGt, isOffroad: isOffroad, isRaid: isRaid, isHatch: isHatch
        })
      : null;
    if (bodyDef && typeof bodyDef.frontProfile === "function") {
      frontProfile = bodyDef.frontProfile({ fz: fz, rz: rz, lenScale: lenScale, floorY: floorY, sillTopY: sillTopY, cabFrontZ: cabFrontZ, cabRearZ: cabRearZ }).concat(frontArchCut);
    } else if (profV2 && profV2.frontProfile) {
      frontProfile = profV2.frontProfile.concat(frontArchCut);
    }
    var bodySteps = isMobCar ? 5 : 8;
    var bodyBevSegs = isMobCar ? 2 : 4;
    var frontGeo = buildSculptedExtrude(frontProfile, fullW, 0.052, bodyBounds, 0, {
      steps: bodySteps,
      bevelSegs: bodyBevSegs,
      curveSegs: isMobCar ? 6 : 10,
      refHalfW: halfW,
      tumble: bodyTumble,
      tumbleStart: 0.38,
      noseStartZ: halfBase + 0.08,
      noseEndZ: fz + 0.12,
      noseTaper: noseTaperVal,
      noseCurveZ: noseCurveVal,
      noseDropY: isHyper ? 0.072 : (isGt ? 0.062 : 0.052),
      crownY: crownFrontVal,
      crownMinYNorm: 0.56
    });
    function splitExtrudeSideGroups(geo) {
      if (!geo || !geo.attributes || !geo.attributes.normal || !geo.groups || !geo.groups.length) return false;
      var norm = geo.attributes.normal;
      var out = [];
      for (var gi = 0; gi < geo.groups.length; gi++) {
        var g = geo.groups[gi];
        if (g.materialIndex !== 0) {
          out.push({ start: g.start, count: g.count, materialIndex: g.materialIndex });
          continue;
        }
        var curStart = g.start, curMat = -1;
        for (var vi = g.start; vi < g.start + g.count; vi += 3) {
          var avgNx = (norm.getX(vi) + norm.getX(vi + 1) + norm.getX(vi + 2)) / 3;
          var mIdx = (avgNx < 0) ? 2 : 0;
          if (mIdx !== curMat) {
            if (curMat !== -1) out.push({ start: curStart, count: vi - curStart, materialIndex: curMat });
            curStart = vi;
            curMat = mIdx;
          }
        }
        if (curMat !== -1) out.push({ start: curStart, count: (g.start + g.count) - curStart, materialIndex: curMat });
      }
      geo.clearGroups();
      for (var oi = 0; oi < out.length; oi++) geo.addGroup(out[oi].start, out[oi].count, out[oi].materialIndex);
      return true;
    }
    var sideMatR = sideMat;
    if (spec.liveryStyle === "c3_rossi" && window.CMR.C3RossiLivery && window.CMR.C3RossiLivery.drawSideLivery) {
      var rSideTex = window.CMR.C3RossiLivery.drawSideLivery(true);
      sideMatR = makeCarPaintMat({ map: rSideTex });
      splitExtrudeSideGroups(frontGeo);
    } else if (spec.liveryStyle === "e36_larvadrift" && window.CMR.E36LarvaLivery && window.CMR.E36LarvaLivery.drawSideLivery) {
      var rSideTexE36 = window.CMR.E36LarvaLivery.drawSideLivery(true);
      sideMatR = makeCarPaintMat({ map: rSideTexE36 });
      splitExtrudeSideGroups(frontGeo);
    }
    var frontMesh = new THREE.Mesh(frontGeo, (sideMatR !== sideMat) ? [sideMat, topMat, sideMatR] : [sideMat, topMat]);
    frontMesh.castShadow = true;
    frontMesh.receiveShadow = !isShadowLite;
    bodyGroup.add(frontMesh);

    // 1B. Sección Trasera AERODINÁMICA (Fastback / cola perfilada y afinada en planta + arcos de rueda!)
    var rearArchCut = buildArchCutoutPts(-halfBase, floorY, false);
    var rearProfile;
    if (isHyper) {
      rearProfile = [
        [rz + 0.02,        floorY],
        [rz - 0.04,        0.32],
        [rz - 0.02,        0.56],
        [-1.35 * lenScale, 0.72],
        [cabRearZ,         0.78],
        [cabRearZ,         floorY]
      ].concat(rearArchCut);
    } else if (isGt) {
      rearProfile = [
        [rz + 0.02,        floorY],
        [rz - 0.04,        0.38],
        [rz - 0.01,        0.62],
        [-1.48 * lenScale, 0.66],
        [cabRearZ,         sillTopY],
        [cabRearZ,         floorY]
      ].concat(rearArchCut);
    } else if (isOffroad) {
      rearProfile = [
        [rz + 0.02,        floorY],
        [rz - 0.02,        0.78],
        [rz + 0.04,        1.06],
        [cabRearZ,         1.06],
        [cabRearZ,         floorY]
      ].concat(rearArchCut);
    } else if (isRaid) {
      rearProfile = [
        [rz + 0.02,         0.34],
        [rz - 0.04,         0.62],
        [rz + 0.02,         1.04],
        [-1.38 * lenScale,  1.22],
        [cabRearZ,          1.32],
        [cabRearZ,          0.34]
      ].concat(rearArchCut);
    } else if (isHatch) {
      rearProfile = [
        [rz + 0.02,     floorY],
        [rz - 0.05,     0.46],
        [rz - 0.01,     0.72],
        [rz + 0.24,     0.80],
        [cabRearZ,      0.76],
        [cabRearZ,      floorY]
      ].concat(rearArchCut);
    } else {
      rearProfile = [
        [rz + 0.02,     floorY],
        [rz - 0.05,     0.46],
        [rz - 0.02,     0.69],
        [-1.45,         0.74],
        [cabRearZ,      0.76],
        [cabRearZ,      floorY]
      ].concat(rearArchCut);
    }
    var tailTaperVal = (bdDims && bdDims.tailTaper !== undefined) ? bdDims.tailTaper : (isHyper ? 0.16 : (isGt ? 0.14 : (isOffroad ? 0.06 : 0.12)));
    var tailCurveVal = (bdDims && bdDims.tailCurve !== undefined) ? bdDims.tailCurve : (isHyper ? 0.16 : (isGt ? 0.14 : (isOffroad ? 0.07 : 0.12)));
    var crownRearVal = (bdDims && bdDims.crownRear !== undefined) ? bdDims.crownRear : (isHyper ? 0.040 : 0.034);
    if (bodyDef && typeof bodyDef.rearProfile === "function") {
      rearProfile = bodyDef.rearProfile({ fz: fz, rz: rz, lenScale: lenScale, floorY: floorY, sillTopY: sillTopY, cabFrontZ: cabFrontZ, cabRearZ: cabRearZ }).concat(rearArchCut);
    } else if (profV2 && profV2.rearProfile) {
      rearProfile = profV2.rearProfile.concat(rearArchCut);
    }
    var rearGeo = buildSculptedExtrude(rearProfile, fullW, 0.052, bodyBounds, 0, {
      steps: bodySteps,
      bevelSegs: bodyBevSegs,
      curveSegs: isMobCar ? 6 : 10,
      refHalfW: halfW,
      tumble: bodyTumble,
      tumbleStart: 0.38,
      tailStartZ: -halfBase - 0.06,
      tailEndZ: rz - 0.06,
      tailTaper: tailTaperVal,
      tailCurveZ: tailCurveVal,
      crownY: crownRearVal,
      crownMinYNorm: 0.58
    });
    if (sideMatR !== sideMat) splitExtrudeSideGroups(rearGeo);
    var rearMesh = new THREE.Mesh(rearGeo, (sideMatR !== sideMat) ? [sideMat, topMat, sideMatR] : [sideMat, topMat]);
    rearMesh.castShadow = true;
    rearMesh.receiveShadow = !isShadowLite;
    bodyGroup.add(rearMesh);

    // 1C. Puertas Exteriores Esculpidas con Tumblehome Exterior (dejan la cabina 100% HUECA y libre!)
    var wallThick = 0.15;
    var wallProfile = [
      [cabRearZ  - 0.04, floorY],
      [cabRearZ  - 0.04, sillTopY],
      [cabFrontZ + 0.04, sillTopY],
      [cabFrontZ + 0.04, floorY]
    ];
    var doorSculpt = { steps: 2, refHalfW: halfW, tumble: bodyTumble * 0.90, tumbleStart: 0.40, sideOnlyOuter: true };
    var doorOuterGeoL = buildSculptedExtrude(wallProfile, wallThick, 0.025, bodyBounds,  halfW - wallThick * 0.5, doorSculpt);
    var doorOuterGeoR = buildSculptedExtrude(wallProfile, wallThick, 0.025, bodyBounds, -halfW + wallThick * 0.5, doorSculpt);
    var doorMatsL = [sideMat, paintMat];
    var doorMatsR = [sideMatR, paintMat];
    if (sideMatR !== sideMat) {
      splitExtrudeSideGroups(doorOuterGeoL);
      splitExtrudeSideGroups(doorOuterGeoR);
      doorMatsL = [sideMat, paintMat, alcantaraMat];
      doorMatsR = [alcantaraMat, paintMat, sideMatR];
    }
    var doorOuterL = new THREE.Mesh(doorOuterGeoL, doorMatsL);
    var doorOuterR = new THREE.Mesh(doorOuterGeoR, doorMatsR);
    doorOuterL.castShadow = !isShadowLite; doorOuterL.receiveShadow = !isShadowLite;
    doorOuterR.castShadow = !isShadowLite; doorOuterR.receiveShadow = !isShadowLite;
    bodyGroup.add(doorOuterL, doorOuterR);

    // 1D. Piso inferior de la cabina
    var cabinFloorLen = (cabFrontZ - cabRearZ) + 0.12;
    var cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(fullW - 0.08, 0.08, cabinFloorLen), alcantaraMat);
    cabinFloor.position.set(0, floorY + 0.04, (cabFrontZ + cabRearZ) * 0.5);
    bodyGroup.add(cabinFloor);

    // --------------------------------------------------------
    // 2. Cabina Aerodinámica con Tumblehome Pronunciado, Parabrisas Raked y Techo Arqueado!
    // --------------------------------------------------------
    var cabProfile;
    if (isHyper) {
      cabProfile = [
        [-1.08 * lenScale, 0.62],
        [-0.36 * lenScale, 0.96],
        [ 0.42 * lenScale, 0.97],
        [ 1.24 * lenScale, 0.54]
      ];
    } else if (isGt) {
      cabProfile = [
        [-1.48 * lenScale, 0.63],
        [-0.76 * lenScale, 1.07],
        [ 0.14 * lenScale, 1.08],
        [ 0.92 * lenScale, 0.63]
      ];
    } else if (isOffroad) {
      cabProfile = [
        [rz + 0.10,        1.04],
        [rz + 0.18,        1.62],
        [ 0.66 * lenScale, 1.62],
        [ 0.92 * lenScale, 1.03]
      ];
    } else if (isRaid) {
      cabProfile = [
        [-1.08,            0.98],
        [-0.48,            1.52],
        [ 0.44 * lenScale, 1.52],
        [ 1.12 * lenScale, 0.96]
      ];
    } else if (isHatch) {
      cabProfile = [
        [rz + 0.16,        0.74],
        [rz + 0.56,        1.24],
        [ 0.34 * lenScale, 1.25],
        [ 1.04 * lenScale, 0.73]
      ];
    } else {
      cabProfile = [
        [-1.46, 0.72],
        [-0.84, 1.23],
        [ 0.32, 1.24],
        [ 1.05, 0.72]
      ];
    }

    var cabBaseW = (bdDims && bdDims.cabBaseW !== undefined) ? bdDims.cabBaseW : ((isHyper ? 1.50 : (isGt ? 1.52 : (isOffroad ? 1.62 : 1.56))) * widthScale);
    var cabTumble = (bdDims && bdDims.cabTumble !== undefined) ? bdDims.cabTumble : (isHyper ? 0.25 : (isGt ? 0.235 : (isOffroad ? 0.14 : (isRaid ? 0.18 : 0.22))));
    var glassCurveVal = (bdDims && bdDims.glassCurve !== undefined) ? bdDims.glassCurve : (isHyper ? 0.12 : (isGt ? 0.11 : (isOffroad ? 0.05 : 0.095)));
    var bdCab = (bodyDef && typeof bodyDef.cab === "function") ? bodyDef.cab({ fz: fz, rz: rz, lenScale: lenScale, sillTopY: sillTopY }) : null;
    if (bdCab) {
      cabProfile = [bdCab.rearBot, bdCab.rearTop, bdCab.frontTop, bdCab.frontBot];
    } else if (profV2 && profV2.cabProfile) {
      cabProfile = profV2.cabProfile;
    }
    var cabGlassGeo = buildSculptedExtrude(cabProfile, cabBaseW, 0.036, null, 0, {
      steps: isMobCar ? 5 : 8,
      bevelSegs: isMobCar ? 2 : 4,
      curveSegs: isMobCar ? 6 : 10,
      refHalfW: cabBaseW * 0.5,
      tumble: cabTumble,
      tumbleStart: 0.04,
      glassCurveZ: glassCurveVal,
      crownY: (bdCab && bdCab.roofCrown !== undefined) ? bdCab.roofCrown : (isHyper ? 0.042 : 0.035),
      crownMinYNorm: 0.70
    });
    var cabGlassMesh = new THREE.Mesh(cabGlassGeo, [glassMat, glassMat]);
    cabGlassMesh.renderOrder = 6; // Siempre dibuja el vidrio DESPUÉS de todo el interior (cero recorte Z en 3ra persona!)
    bodyGroup.add(cabGlassMesh);

    // Techo alineado EXACTAMENTE a las esquinas superiores del vidrio (`cabProfile[1]` -> `cabProfile[2]`) -> 0 vidrio sobrando!
    var zRearBot  = cabProfile[0][0], yRearBot  = cabProfile[0][1];
    var zFrontBot = cabProfile[cabProfile.length - 1][0], yFrontBot = cabProfile[cabProfile.length - 1][1];
    var maxCabY = -Infinity;
    for (var cpi = 0; cpi < cabProfile.length; cpi++) if (cabProfile[cpi][1] > maxCabY) maxCabY = cabProfile[cpi][1];
    var zRearTop = zRearBot, yRearTop = maxCabY, zFrontTop = zFrontBot, yFrontTop = maxCabY;
    var foundRT = false;
    for (var cpj = 1; cpj < cabProfile.length - 1; cpj++) {
      if (cabProfile[cpj][1] >= maxCabY - 0.05) {
        if (!foundRT) { zRearTop = cabProfile[cpj][0]; yRearTop = cabProfile[cpj][1]; foundRT = true; }
        zFrontTop = cabProfile[cpj][0]; yFrontTop = cabProfile[cpj][1];
      }
    }

    var roofLen = (zFrontTop - zRearTop) + 0.10;
    var roofZ   = 0.5 * (zRearTop + zFrontTop);
    var roofY   = Math.max(yRearTop, yFrontTop) + 0.02;
    var roofTex = createRoofTexture(spec);
    var roofMat = new THREE.MeshStandardMaterial({
      map: roofTex, roughness: 0.22, metalness: 0.44, envMap: envMap, envMapIntensity: 0.92
    });
    if (isMattePaint) { roofMat.roughness = 0.58; roofMat.metalness = 0.26; roofMat.envMapIntensity = 0.34; }
    var halfCabBot = cabBaseW * 0.5;
    var halfCabTop = halfCabBot * (1.0 - cabTumble);
    var roofW = (halfCabTop * 2.0) + 0.04;
    var roofProfile = [
      [zRearTop  - 0.05, roofY - 0.035],
      [zRearTop  + 0.03, roofY + 0.014],
      [roofZ,            roofY + 0.030],
      [zFrontTop - 0.03, roofY + 0.014],
      [zFrontTop + 0.05, roofY - 0.035]
    ];
    var roofGeo = buildSculptedExtrude(roofProfile, roofW, 0.022, {
      minX: -roofW * 0.5, maxX: roofW * 0.5,
      minY: roofY - 0.05, maxY: roofY + 0.06,
      minZ: zRearTop - 0.06, maxZ: zFrontTop + 0.06
    }, 0, {
      steps: 6,
      refHalfW: roofW * 0.5,
      crownY: 0.034,
      crownMinYNorm: 0.42,
      noseStartZ: roofZ + roofLen * 0.18,
      noseEndZ: zFrontTop + 0.05,
      noseCurveZ: glassCurveVal * 0.45,
      tailStartZ: roofZ - roofLen * 0.20,
      tailEndZ: zRearTop - 0.05,
      tailCurveZ: glassCurveVal * 0.35
    });
    var roofMesh = new THREE.Mesh(roofGeo, [paintMat, roofMat]);
    roofMesh.castShadow = true;
    bodyGroup.add(roofMesh);

    // Limpiaparabrisas 3D animados (se mueven con lluvia/nieve y se ven en Capó y Cabina!)
    var wiperPivotL = new THREE.Group();
    var wiperPivotR = new THREE.Group();
    var wpY = yFrontBot + 0.025;
    var wpZ = zFrontBot - 0.05;
    wiperPivotL.position.set(0.32, wpY, wpZ);
    wiperPivotR.position.set(-0.24, wpY, wpZ);
    var armGeo = new THREE.BoxGeometry(0.46, 0.022, 0.022);
    var armL = new THREE.Mesh(armGeo, alcantaraMat); armL.position.set(-0.20, 0.02, 0.02);
    var armR = new THREE.Mesh(armGeo, alcantaraMat); armR.position.set(-0.20, 0.02, 0.02);
    wiperPivotL.add(armL); wiperPivotR.add(armR);
    wiperPivotL.rotation.x = -0.68; wiperPivotR.rotation.x = -0.68;
    bodyGroup.add(wiperPivotL, wiperPivotR);

    // Toma de aire de techo esculpida en lágrima (NACA WRC, cero caja rectangular!)
    var scoopProf = [
      [roofZ + 0.02, roofY + 0.025],
      [roofZ + 0.26, roofY + 0.095],
      [roofZ + 0.44, roofY + 0.092],
      [roofZ + 0.46, roofY + 0.020]
    ];
    var roofScoopGeo = buildSculptedExtrude(scoopProf, 0.26, 0.018, null, 0, {
      steps: 4, refHalfW: 0.13, tumble: 0.18, tumbleStart: 0.1, tailStartZ: roofZ + 0.22, tailEndZ: roofZ + 0.02, tailTaper: 0.35
    });
    var roofScoop = new THREE.Mesh(roofScoopGeo, spec.liveryStyle === "c3_rossi" ? carbonMat : accentMat);
    var roofScoopMouth = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.052, 0.03), carbonMat);
    roofScoopMouth.position.set(0, roofY + 0.062, roofZ + 0.465);
    if (!isKitCar && !isManta && !isTrackCar && !isOffroad && !isStreet && !(bodyDef && bodyDef.hideDefaultRoofScoop)) bodyGroup.add(roofScoop, roofScoopMouth);

    // Pilares A, B y C calculados PUNTO-A-PUNTO sobre las aristas exactas del vidrio -> 0 pilares sueltos ni flotando!
    var _pUp = new THREE.Vector3(0, 1, 0);
    function addExactPillar(ax, ay, az, bx, by, bz, wX, wZ, mat) {
      var vA = new THREE.Vector3(ax, ay, az);
      var vB = new THREE.Vector3(bx, by, bz);
      var dir = new THREE.Vector3().subVectors(vB, vA);
      var len = dir.length();
      if (len < 0.05) return null;
      var mesh = new THREE.Mesh(new THREE.BoxGeometry(wX, len, wZ), mat);
      mesh.position.addVectors(vA, vB).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(_pUp, dir.normalize());
      bodyGroup.add(mesh);
      return mesh;
    }

    var cabMaxZ = Math.max(0.2, zFrontBot);
    var zFrontBotOuter = zFrontBot - glassCurveVal * Math.max(0, zFrontBot / cabMaxZ);
    var zFrontTopOuter = zFrontTop - glassCurveVal * Math.max(0, zFrontTop / cabMaxZ) * ((1.0 - cabTumble) * (1.0 - cabTumble));
    var pBotX = halfCabBot - 0.025;
    var pTopX = halfCabTop - 0.015;
    var bPillarZ = (bdDims && bdDims.bPillarZ !== undefined) ? bdDims.bPillarZ : (isRaid ? -0.10 : (-0.18 * lenScale));
    var aPW = (bdDims && bdDims.aPillarW) ? bdDims.aPillarW : 0.072;
    var bPW = (bdDims && bdDims.bPillarW) ? bdDims.bPillarW : 0.088;
    var cPW = (bdDims && bdDims.cPillarW) ? bdDims.cPillarW : 0.095;
    var resolvePillarMat = function (k, fb) {
      var key = k || fb || "paint";
      return key === "carbon" ? carbonMat : (key === "sec" ? secMat : (key === "accent" ? accentMat : paintMat));
    };
    var pMatKey = (bdDims && bdDims.pillarMatKey) ? bdDims.pillarMatKey : "paint";
    var aPillarMat = resolvePillarMat(pMatKey, "paint");
    var bPillarMat = resolvePillarMat(bdDims && bdDims.bPillarMatKey, pMatKey);
    var cPillarMat = resolvePillarMat(bdDims && bdDims.cPillarMatKey, pMatKey);

    for (var ps = -1; ps <= 1; ps += 2) {
      addExactPillar(ps * pBotX, yFrontBot - 0.01, zFrontBotOuter, ps * pTopX, yFrontTop + 0.01, zFrontTopOuter, 0.062, aPW, aPillarMat);
      if (!(bodyDef && bodyDef.customBPillar)) {
        addExactPillar(ps * pBotX, yFrontBot,        bPillarZ,       ps * pTopX, yFrontTop + 0.01, bPillarZ,       0.060, bPW, bPillarMat);
      }
      addExactPillar(ps * pBotX, yRearBot - 0.01,  zRearBot + 0.02, ps * pTopX, yRearTop + 0.01, zRearTop + 0.01, 0.064, cPW, cPillarMat);
    }

    var antGeo = new THREE.CylinderGeometry(0.008, 0.014, 0.55, 4);
    var antL = new THREE.Mesh(antGeo, carbonMat);
    antL.position.set(0.14, roofY + 0.28, roofZ - 0.34); antL.rotation.x = -0.22;
    var antR = new THREE.Mesh(antGeo, carbonMat);
    antR.position.set(-0.14, roofY + 0.22, roofZ - 0.42); antR.rotation.x = -0.26; antR.scale.y = 0.72;
    var rallyTrim = !(aeroCfg && aeroCfg.rallyTrim === false);
    if (!isTrackCar && !isOffroad && !isStreet && rallyTrim && !(bodyDef && bodyDef.hideDefaultAntennas)) bodyGroup.add(antL, antR);

    // --------------------------------------------------------
    // 3. CABINA 3D ÚNICA POR AUTO (CockpitsHD) + Jaula Trasera y Butacas
    //    Se pasan los vértices internos exactos del pilar A para que la jaula interior NUNCA atraviese el vidrio!
    // --------------------------------------------------------
    var intY = isRaid ? 0.26 : 0.0;
    var cockpitCtrl = null;
    if (!isAiCar && window.CMR.CockpitsHD && window.CMR.CockpitsHD.build) {
      cockpitCtrl = window.CMR.CockpitsHD.build(spec, bodyGroup, {
        carbonMat: carbonMat,
        chromeMat: chromeMat
      }, {
        isRaid: isRaid,
        beltY: sillTopY + 0.01,
        dashZ: (isHyper ? 0.66 : (isGt ? 0.38 : (isOffroad ? 0.54 : (isRaid ? 0.62 : 0.52)))) * lenScale,
        widthScale: widthScale,
        lenScale: lenScale,
        roofY: roofY,
        roofZ: roofZ,
        winTopZ: zFrontTop,
        rz: rz,
        aPillarBot: { x: pBotX - 0.08, y: yFrontBot + 0.02, z: zFrontBotOuter - 0.09 },
        aPillarTop: { x: pTopX - 0.065, y: yFrontTop - 0.03, z: zFrontTopOuter - 0.06 }
      });
    }

    // Jaula trasera + butacas visibles desde exterior
    var barGeo = new THREE.CylinderGeometry(0.026, 0.026, 1.18 * widthScale, 6);
    barGeo.rotateZ(Math.PI / 2);
    var cageTopRear = new THREE.Mesh(barGeo, cageMat); cageTopRear.position.set(0, roofY - 0.10, roofZ - 0.35);
    var cageDiag = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.12, 6), cageMat);
    cageDiag.position.set(0, roofY - 0.32, roofZ - 0.35); cageDiag.rotation.z = 0.92;
    if (!isHyper && !isOffroad && !isStreet) {
      var cageLegH = Math.max(0.55, (roofY - 0.10) - floorY);
      var cageLegGeo = new THREE.CylinderGeometry(0.025, 0.025, cageLegH, 6);
      var cageLegX = 0.56 * widthScale;
      var cageLegL = new THREE.Mesh(cageLegGeo, cageMat);
      cageLegL.position.set( cageLegX, floorY + cageLegH * 0.5, roofZ - 0.35);
      var cageLegR = new THREE.Mesh(cageLegGeo, cageMat);
      cageLegR.position.set(-cageLegX, floorY + cageLegH * 0.5, roofZ - 0.35);
      bodyGroup.add(cageTopRear, cageDiag, cageLegL, cageLegR);
    } else if (isOffroad) {
      // Piso de baúl oscuro mate + asiento trasero (evita ver la textura exterior dentro de la cabina del 4x4!)
      var cargoLen = Math.max(0.65, Math.abs(rz - cabRearZ) + 0.10);
      var cargoDeck = new THREE.Mesh(new THREE.BoxGeometry(fullW - 0.24, 0.06, cargoLen), alcantaraMat);
      cargoDeck.position.set(0, 1.07, (cabRearZ + rz) * 0.5 + 0.04);
      var rearBench = new THREE.Mesh(new THREE.BoxGeometry(fullW - 0.34, 0.42, 0.36), alcantaraMat);
      rearBench.position.set(0, 1.24, cabRearZ - 0.04);
      bodyGroup.add(cargoDeck, rearBench);
      var sportBar = new THREE.Mesh(barGeo, carbonMat); sportBar.position.set(0, roofY - 0.08, cabRearZ - 0.06);
      bodyGroup.add(sportBar);
    } else if (isHyper) {
      // Mamparo trasero de carbono detrás de las butacas (motor central)
      var midWall = new THREE.Mesh(new THREE.BoxGeometry(fullW - 0.42, 0.52, 0.08), carbonMat);
      midWall.position.set(0, 0.62, cabRearZ - 0.02);
      bodyGroup.add(midWall);
    }

    // v5.12 — Butacas carbono envolventes + PILOTO Y COPILOTO AERODINÁMICOS ESCULPIDOS!
    // Posicionados bajos dentro del habitáculo para que ambos cascos queden 100% visibles por el parabrisas!
    var crewBaseY = isHyper ? 0.34 : (isGt ? 0.40 : (isOffroad ? 0.84 : (isRaid ? 0.78 : 0.52)));
    var seatMat = new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.78, metalness: 0.18 });
    var seatPadMat = new THREE.MeshStandardMaterial({ color: 0x202632, roughness: 0.92 });
    var seatAccentMat = new THREE.MeshStandardMaterial({ color: srgbToLin(spec.colorAccent || 0xdc2626), roughness: 0.72 });
    function buildBucketSeat(sx) {
      var sg = new THREE.Group();
      sg.position.set(sx, crewBaseY - 0.04, -0.28);
      var base = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.08, 0.42), seatMat);
      base.position.set(0, 0.02, 0.12);
      var back = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.075), seatMat);
      back.position.set(0, 0.30, -0.09); back.rotation.x = -0.24;
      var pad  = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.44, 0.04), seatPadMat);
      pad.position.set(0, 0.28, -0.05); pad.rotation.x = -0.24;
      var sideGeo = new THREE.BoxGeometry(0.048, 0.40, 0.15);
      var wingL = new THREE.Mesh(sideGeo, seatMat); wingL.position.set( 0.185, 0.26, -0.02); wingL.rotation.set(-0.24, -0.18, 0);
      var wingR = new THREE.Mesh(sideGeo, seatMat); wingR.position.set(-0.185, 0.26, -0.02); wingR.rotation.set(-0.24,  0.18, 0);
      // Orejeras envolventes FIA para cabeza (estilo Sparco Circuit / Recaro Pro)
      var railH = Math.max(0.06, (crewBaseY - 0.04) - (floorY + 0.04));
      var railGeo = new THREE.BoxGeometry(0.036, railH, 0.44);
      var railL = new THREE.Mesh(railGeo, carbonMat); railL.position.set( 0.14, -railH * 0.5, 0.08);
      var railR = new THREE.Mesh(railGeo, carbonMat); railR.position.set(-0.14, -railH * 0.5, 0.08);
      sg.add(railL, railR);
      var earGeo = new THREE.BoxGeometry(0.042, 0.18, 0.19);
      var earL = new THREE.Mesh(earGeo, seatMat); earL.position.set( 0.155, 0.52, -0.05); earL.rotation.set(-0.18, -0.14, 0);
      var earR = new THREE.Mesh(earGeo, seatMat); earR.position.set(-0.155, 0.52, -0.05); earR.rotation.set(-0.18,  0.14, 0);
      var headStripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.02), seatAccentMat);
      headStripe.position.set(0, 0.53, -0.115); headStripe.rotation.x = -0.24;
      sg.add(base, back, pad, wingL, wingR, headStripe);
      if (!isStreet && !isOffroad) sg.add(earL, earR);
      return sg;
    }
    var seatL = null, seatR = null;
    if (!isAiCar) {
      seatL = buildBucketSeat( 0.34);
      seatR = buildBucketSeat(-0.34);
      bodyGroup.add(seatL, seatR);
    }

    var suitPrimMat = new THREE.MeshStandardMaterial({ color: srgbToLin(spec.colorPrimary || 0x1d4ed8), roughness: 0.72, metalness: 0.08 });
    var suitSecMat  = new THREE.MeshStandardMaterial({ color: srgbToLin(spec.colorSecondary || 0xe02828), roughness: 0.68, metalness: 0.12 });
    var suitDarkMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.80 });
    var beltMat     = new THREE.MeshStandardMaterial({ color: 0xe02828, roughness: 0.70 });
    var hansMat     = new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.38, metalness: 0.45 });
    var helmetDriverMat = new THREE.MeshStandardMaterial({ color: 0xf6f8fc, roughness: 0.16, metalness: 0.28, envMap: envMap, envMapIntensity: 0.95 });
    var helmetCoMat     = new THREE.MeshStandardMaterial({ color: 0x181e28, roughness: 0.18, metalness: 0.35, envMap: envMap, envMapIntensity: 0.95 });
    var visorMat        = new THREE.MeshStandardMaterial({ color: 0x0a1426, roughness: 0.06, metalness: 0.92, envMap: envMap, envMapIntensity: 1.35 });
    var skinCrewMat     = new THREE.MeshStandardMaterial({ color: 0xe2b494, roughness: 0.74 });
    var gloveCrewMat    = new THREE.MeshStandardMaterial({ color: srgbToLin(spec.colorAccent || spec.colorSecondary || 0x22c55e), roughness: 0.68 });
    var notePaperMat    = new THREE.MeshStandardMaterial({ color: 0xf8f6ee, roughness: 0.88 });

    // Geometría esculpida aerodinámica compartida: torso atlético en V + casco lágrima con alerón trasero!
    function buildLatheMesh(pts2d, segs, sx, sy, sz) {
      var arr = [];
      for (var i = 0; i < pts2d.length; i++) arr.push(new THREE.Vector2(pts2d[i][0], pts2d[i][1]));
      var g = new THREE.LatheGeometry(arr, segs);
      g.scale(sx || 1, sy || 1, sz || 1);
      g.computeVertexNormals();
      return g;
    }
    var aeroTorsoGeo = buildLatheMesh([
      [0.00, 0.00], [0.105, 0.01], [0.115, 0.08], [0.132, 0.17],
      [0.156, 0.27], [0.152, 0.34], [0.105, 0.39], [0.064, 0.41], [0.00, 0.41]
    ], 14, 1.06, 1.0, 0.66);
    var aeroArmUpperGeo = new THREE.CylinderGeometry(0.038, 0.031, 0.24, 10);
    var aeroArmForeGeo  = new THREE.CylinderGeometry(0.030, 0.023, 0.25, 10);
    var aeroHelmetGeo   = buildLatheMesh([
      [0.00, -0.095], [0.072, -0.090], [0.102, -0.045], [0.108, 0.015],
      [0.102, 0.065], [0.076, 0.102], [0.038, 0.118], [0.00, 0.122]
    ], 16, 0.90, 1.02, 1.14);

    function buildCrewMember(isDriver) {
      var g = new THREE.Group();
      var sx = isDriver ? 0.34 : -0.34;
      g.position.set(sx, crewBaseY, -0.24);

      // 1. Torso atlético reclinado en posición de manejo rally + hombreras + collarín + HANS de carbono!
      var torso = new THREE.Group();
      torso.rotation.x = -0.20;
      var chest = new THREE.Mesh(aeroTorsoGeo, suitPrimMat);
      var shL = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), suitSecMat);
      shL.scale.set(0.95, 0.85, 1.05); shL.position.set( 0.155, 0.33, 0.0);
      var shR = shL.clone(); shR.position.x = -0.155;
      var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.074, 0.055, 12), suitDarkMat);
      collar.position.set(0, 0.41, 0.0);

      // Correas del arnés FIA de 6 puntos con hebilla central metálica
      var strapGeo = new THREE.BoxGeometry(0.034, 0.32, 0.016);
      var strapL = new THREE.Mesh(strapGeo, beltMat); strapL.position.set( 0.068, 0.23, 0.095); strapL.rotation.z = -0.09;
      var strapR = new THREE.Mesh(strapGeo, beltMat); strapR.position.set(-0.068, 0.23, 0.095); strapR.rotation.z =  0.09;
      var buckle = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.018, 10), chromeMat);
      buckle.rotation.x = Math.PI * 0.5; buckle.position.set(0, 0.10, 0.098);

      // Dispositivo HANS aerodinámico de carbono abrazando los hombros
      var hansArc = new THREE.Mesh(new THREE.TorusGeometry(0.074, 0.015, 8, 16, Math.PI * 1.35), hansMat);
      hansArc.rotation.set(Math.PI * 0.5, 0, Math.PI * 0.82);
      hansArc.position.set(0, 0.40, -0.005);
      var hansLegGeo = new THREE.BoxGeometry(0.026, 0.16, 0.016);
      var hansLegL = new THREE.Mesh(hansLegGeo, hansMat); hansLegL.position.set( 0.066, 0.33, 0.082); hansLegL.rotation.x = -0.35;
      var hansLegR = new THREE.Mesh(hansLegGeo, hansMat); hansLegR.position.set(-0.066, 0.33, 0.082); hansLegR.rotation.x = -0.35;
      torso.add(chest, shL, shR, collar, strapL, strapR, buckle, hansArc, hansLegL, hansLegR);

      // 2. Casco WRC aerodinámico (silueta lágrima + alerón trasero + visera iridio curva + franja de equipo!)
      var headPivot = new THREE.Group();
      headPivot.position.set(0, 0.47, -0.04); // Altura perfecta: 14–15 cm debajo del techo, 100% visible por el parabrisas!
      var shell = new THREE.Mesh(aeroHelmetGeo, isDriver ? helmetDriverMat : helmetCoMat);
      var spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.024, 0.075), isDriver ? suitSecMat : hansMat);
      spoiler.position.set(0, 0.052, -0.105); spoiler.rotation.x = -0.26;
      var aeroStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.032, 16, 1, true, -Math.PI * 0.48, Math.PI * 0.96), suitSecMat);
      aeroStripe.rotation.z = Math.PI * 0.5; aeroStripe.scale.set(1.02, 1.0, 1.15);
      aeroStripe.position.set(0, 0.008, -0.004);
      var visor = new THREE.Mesh(new THREE.CylinderGeometry(0.106, 0.104, 0.058, 16, 1, true, -Math.PI * 0.38, Math.PI * 0.76), visorMat);
      visor.scale.set(0.92, 1.0, 1.14);
      visor.position.set(0, 0.012, 0.010);
      var peak = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.012, 0.058), hansMat);
      peak.position.set(0, 0.068, 0.102); peak.rotation.x = 0.22;
      headPivot.add(shell, spoiler, aeroStripe, visor, peak);

      if (isDriver) {
        var chin = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.056, 0.056, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84), helmetDriverMat);
        chin.scale.set(0.95, 1.0, 1.24);
        chin.position.set(0, -0.046, 0.032);
        var vent = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.016, 0.022), hansMat);
        vent.position.set(0, -0.048, 0.125);
        headPivot.add(chin, vent);
      } else {
        var face = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), skinCrewMat);
        face.position.set(0, -0.022, 0.044);
        var earCupGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.024, 10);
        earCupGeo.rotateZ(Math.PI * 0.5);
        var earCL = new THREE.Mesh(earCupGeo, hansMat); earCL.position.set( 0.095, -0.025, 0.012);
        var earCR = earCL.clone(); earCR.position.x = -0.095;
        var micBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.095, 6), hansMat);
        micBoom.rotation.set(Math.PI * 0.44, 0, -0.58);
        micBoom.position.set(0.058, -0.042, 0.095);
        var micFoam = new THREE.Mesh(new THREE.SphereGeometry(0.010, 8, 6), hansMat);
        micFoam.position.set(0.012, -0.048, 0.122);
        headPivot.add(face, earCL, earCR, micBoom, micFoam);
      }

      // 3. Brazos articulados en 2 segmentos (hombro -> codo -> antebrazo -> guante esculpido!)
      var bookGroup = null;
      var armGrp = new THREE.Group();
      function addArticulatedArm(shPos, elbPos, handPos) {
        var dir1 = new THREE.Vector3().subVectors(elbPos, shPos);
        var len1 = dir1.length();
        var m1 = new THREE.Mesh(aeroArmUpperGeo, suitPrimMat);
        m1.position.copy(shPos).add(elbPos).multiplyScalar(0.5);
        m1.scale.set(1, len1 / 0.24, 1);
        m1.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir1.normalize());
        var elbBall = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), suitDarkMat);
        elbBall.position.copy(elbPos);

        var dir2 = new THREE.Vector3().subVectors(handPos, elbPos);
        var len2 = dir2.length();
        var m2 = new THREE.Mesh(aeroArmForeGeo, suitSecMat);
        m2.position.copy(elbPos).add(handPos).multiplyScalar(0.5);
        m2.scale.set(1, len2 / 0.25, 1);
        m2.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir2.normalize());

        var glv = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), gloveCrewMat);
        glv.scale.set(0.86, 0.92, 1.38);
        glv.position.copy(handPos);
        glv.quaternion.copy(m2.quaternion);
        armGrp.add(m1, elbBall, m2, glv);
      }

      if (isDriver) {
        addArticulatedArm(
          new THREE.Vector3( 0.155, 0.32, 0.00),
          new THREE.Vector3( 0.175, 0.17, 0.20),
          new THREE.Vector3( 0.130, 0.27, 0.44)
        );
        addArticulatedArm(
          new THREE.Vector3(-0.155, 0.32, 0.00),
          new THREE.Vector3(-0.175, 0.17, 0.20),
          new THREE.Vector3(-0.130, 0.27, 0.44)
        );
      } else {
        addArticulatedArm(
          new THREE.Vector3( 0.150, 0.32, 0.00),
          new THREE.Vector3( 0.155, 0.15, 0.16),
          new THREE.Vector3( 0.088, 0.20, 0.34)
        );
        addArticulatedArm(
          new THREE.Vector3(-0.150, 0.32, 0.00),
          new THREE.Vector3(-0.155, 0.15, 0.16),
          new THREE.Vector3(-0.088, 0.20, 0.34)
        );
        bookGroup = new THREE.Group();
        bookGroup.position.set(0.0, 0.22, 0.36);
        bookGroup.rotation.set(-0.62, 0.06, 0);
        var bkCover = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.145, 0.012), hansMat);
        var bkPageL = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.130, 0.006), notePaperMat); bkPageL.position.set( 0.045, 0, -0.008);
        var bkPageR = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.130, 0.006), notePaperMat); bkPageR.position.set(-0.045, 0, -0.008);
        var bkMark  = new THREE.Mesh(new THREE.BoxGeometry(0.060, 0.014, 0.008), beltMat); bkMark.position.set( 0.045, 0.035, -0.010);
        bookGroup.add(bkCover, bkPageL, bkPageR, bkMark);
        armGrp.add(bookGroup);
      }
      torso.add(armGrp);

      g.add(torso, headPivot);
      return { root: g, torso: torso, head: headPivot, arms: armGrp, book: bookGroup };
    }

    var driverCrew = null, codriverCrew = null;
    if (!isAiCar) {
      driverCrew = buildCrewMember(true);
      codriverCrew = buildCrewMember(false);
      bodyGroup.add(driverCrew.root, codriverCrew.root);
    }

    // --------------------------------------------------------
    // 4. Pasos de Rueda Widebody HUECOS EN ARCO + Guardabarros Interiores + Faldones + Subchasis
    // --------------------------------------------------------
    function buildHollowFenderArch(innerR, outerR, depthW) {
      var sh = new THREE.Shape();
      var segs = isMobCar ? 12 : 22;
      for (var i = 0; i <= segs; i++) {
        var a = (i / segs) * Math.PI;
        var px = Math.cos(a) * outerR;
        var py = Math.sin(a) * outerR;
        if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py);
      }
      for (var j = segs; j >= 0; j--) {
        var a2 = (j / segs) * Math.PI;
        sh.lineTo(Math.cos(a2) * innerR, Math.sin(a2) * innerR);
      }
      sh.closePath();
      var extDepth = Math.max(0.04, depthW - 0.04);
      var geo = new THREE.ExtrudeGeometry(sh, { depth: extDepth, bevelEnabled: true, bevelThickness: 0.020, bevelSize: 0.016, bevelSegments: 2, curveSegments: 16 });
      geo.translate(0, 0, -extDepth * 0.5);
      geo.rotateY(Math.PI / 2);
      return geo;
    }

    var flareOut = (bdDims && bdDims.flareOut !== undefined) ? bdDims.flareOut : (isHyper ? 0.055 : (isGt ? 0.068 : (isKitCar ? 0.145 : (isManta ? 0.075 : (isStreet ? 0.078 : 0.098)))));
    var flareDepth = (bdDims && bdDims.flareDepth !== undefined) ? bdDims.flareDepth : (isHyper ? 0.14 : (isGt ? 0.16 : (isKitCar ? 0.25 : (isManta ? 0.16 : (isStreet ? 0.17 : 0.18)))));
    var flareGeo    = buildHollowFenderArch(archWellR, archWellR + flareOut, flareDepth);
    var flareLipGeo = buildHollowFenderArch(archWellR - 0.008, archWellR + 0.032, flareDepth + 0.02);
    // Medio cilindro orientado SOLO con rotateZ(PI/2) -> 100% arco SUPERIOR sobre el neumático (cero falda colgando abajo!)
    var wellLinerGeo = new THREE.CylinderGeometry(archWellR + 0.008, archWellR + 0.008, 0.36, 18, 1, true, 0, Math.PI);
    wellLinerGeo.rotateZ(Math.PI / 2);
    var wellMat = new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.96, side: THREE.DoubleSide });

    var archX = Math.max(0.89 * widthScale, ((spec.trackWidth || 1.80) * 0.5) - 0.03);
    var arches = [
      { grp: parts.leftPanel,  x:  archX, lx:  archX - 0.13, z:  halfBase },
      { grp: parts.leftPanel,  x:  archX, lx:  archX - 0.13, z: -halfBase },
      { grp: parts.rightPanel, x: -archX, lx: -archX + 0.13, z:  halfBase },
      { grp: parts.rightPanel, x: -archX, lx: -archX + 0.13, z: -halfBase }
    ];
    for (var ar = 0; ar < arches.length; ar++) {
      if (!(bodyDef && bodyDef.hideDefaultFlares)) {
        var flMesh = new THREE.Mesh(flareGeo, (spec.liveryStyle === "chevron_red" && ar % 2 === 0) ? secMat : paintMat);
        flMesh.position.set(arches[ar].x, archCenterY, arches[ar].z);
        flMesh.castShadow = !isShadowLite;
        arches[ar].grp.add(flMesh);

        var lipMesh = new THREE.Mesh(flareLipGeo, (aeroCfg && aeroCfg.skirts === "a70_skirt") ? paintMat : carbonMat);
        lipMesh.position.set(arches[ar].x, archCenterY, arches[ar].z);
        arches[ar].grp.add(lipMesh);
      }

      var liner = new THREE.Mesh(wellLinerGeo, wellMat);
      liner.position.set(arches[ar].lx, archCenterY, arches[ar].z);
      bodyGroup.add(liner);
    }

    var skirtLen = Math.max(0.70, (halfBase - archWellR - 0.03) * 2.0);
    var skirtGeo = new THREE.BoxGeometry(0.18, 0.13, skirtLen);
    var skirtY = floorY + 0.045;
    var skirtL = new THREE.Mesh(skirtGeo, carbonMat); skirtL.position.set(0.89 * widthScale, skirtY, 0);
    var skirtR = new THREE.Mesh(skirtGeo, carbonMat); skirtR.position.set(-0.89 * widthScale, skirtY, 0);
    if (!(aeroCfg && aeroCfg.skirts === "a70_skirt") && !(bodyDef && bodyDef.hideDefaultSkirts)) {
      parts.leftPanel.add(skirtL); parts.rightPanel.add(skirtR);
    }

    // Chasis inferior reforzado, cubre-cárter de aluminio y diferenciales delantero/trasero
    var underFrame = new THREE.Mesh(new THREE.BoxGeometry(0.68 * widthScale, 0.12, halfBase * 2.05), alcantaraMat);
    underFrame.position.set(0, (isRaid ? 0.24 : 0.16) - floorDrop, 0);
    var skidPlate = new THREE.Mesh(new THREE.BoxGeometry(0.76 * widthScale, 0.05, 0.85), chromeMat);
    skidPlate.position.set(0, (isRaid ? 0.24 : 0.16) - floorDrop, halfBase + 0.26);
    skidPlate.rotation.x = -0.26;
    var diffGeo = new THREE.BoxGeometry(0.32, 0.18, 0.26);
    var diffF = new THREE.Mesh(diffGeo, carbonMat); diffF.position.set(0, (isRaid ? 0.22 : 0.14) - floorDrop,  halfBase);
    var diffR = new THREE.Mesh(diffGeo, carbonMat); diffR.position.set(0, (isRaid ? 0.22 : 0.14) - floorDrop, -halfBase);
    bodyGroup.add(underFrame, skidPlate, diffF, diffR);

    // Espejos retrovisores exteriores esculpidos por estilo + vidrio reflectante real en cara trasera
    var extMirrorGlassMat = new THREE.MeshStandardMaterial({
      color: 0xd8e2ee, roughness: 0.04, metalness: 0.96, envMap: envMap, envMapIntensity: 1.5
    });
    function buildAeroMirror(sideSign) {
      var mg = new THREE.Group();
      var mStyle = (bodyDef && bodyDef.mirrorStyle) ? bodyDef.mirrorStyle : "street_sleek";
      var mKey = (bodyDef && bodyDef.mirrorMatKey) ? bodyDef.mirrorMatKey : "paint";
      var shellMatMir = mKey === "carbon" ? carbonMat : (mKey === "chrome" ? chromeMat : paintMat);
      if (spec.liveryStyle === "c3_rossi") shellMatMir = carbonMat;
      var stalk = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.024, 0.055), carbonMat);
      stalk.position.set(sideSign * 0.04, 0, 0);
      stalk.rotation.z = sideSign * 0.18;
      mg.add(stalk);

      var mw = 0.165, mh = 0.088, md = 0.105;
      if (mStyle === "offroad_box") { mw = 0.18; mh = 0.145; md = 0.095; }
      else if (mStyle === "gt3_aero") { mw = 0.175; mh = 0.068; md = 0.125; }
      else if (mStyle === "rally_wrc") { mw = 0.155; mh = 0.072; md = 0.115; }
      else if (mStyle === "a70_retro") { mw = 0.168; mh = 0.086; md = 0.112; }

      var shellGeo = (mStyle === "offroad_box" || mStyle === "a70_retro")
        ? new THREE.BoxGeometry(mw, mh, md)
        : new THREE.SphereGeometry(0.5, 12, 8);
      var shell = new THREE.Mesh(shellGeo, shellMatMir);
      if (!(mStyle === "offroad_box" || mStyle === "a70_retro")) {
        shell.scale.set(mw, mh, md * 1.15);
      }
      shell.position.set(sideSign * (0.09 + mw * 0.25), 0.028, -0.02);
      shell.rotation.y = sideSign * -0.14;
      mg.add(shell);

      var gPane = new THREE.Mesh(new THREE.PlaneGeometry(mw * 0.84, mh * 0.80), extMirrorGlassMat);
      gPane.rotation.y = Math.PI + sideSign * -0.14;
      gPane.position.set(sideSign * (0.09 + mw * 0.25), 0.028, -0.02 - md * 0.51);
      mg.add(gPane);
      return mg;
    }
    var mirX = halfCabBot * 0.96;
    var mirY = sillTopY + 0.032;
    var mirZ = zFrontBot - (isHyper ? 0.30 : 0.24);
    var mirL = buildAeroMirror(1);  mirL.position.set(mirX, mirY, mirZ);
    var mirR = buildAeroMirror(-1); mirR.position.set(-mirX, mirY, mirZ);
    parts.leftPanel.add(mirL); parts.rightPanel.add(mirR);

    // Faldillas rally (mudflaps) despejadas DETRÁS de cada paso de rueda (cero contacto con la goma!)
    var flapMat = new THREE.MeshStandardMaterial({ color: srgbToLin(spec.colorFlap || 0xd62828), roughness: 0.72 });
    var flapGeo = new THREE.BoxGeometry(0.34, 0.26, 0.035);
    var flapClearZ = archWellR + 0.06;
    var flapY = (isRaid ? 0.22 : 0.12) - floorDrop;
    var flapPos = [
      [0.84 * widthScale, flapY,  halfBase - flapClearZ], [-0.84 * widthScale, flapY,  halfBase - flapClearZ],
      [0.84 * widthScale, flapY, -halfBase - flapClearZ], [-0.84 * widthScale, flapY, -halfBase - flapClearZ]
    ];
    for (var fp = 0; !isTrackCar && !isStreet && rallyTrim && fp < flapPos.length; fp++) {
      var fl = new THREE.Mesh(flapGeo, flapMat);
      fl.position.set(flapPos[fp][0], flapPos[fp][1], flapPos[fp][2]);
      bodyGroup.add(fl);
    }

    // --------------------------------------------------------
    // 5. FRENTE AERODINÁMICO ESCULPIDO + SPLITTER CURVO + PARRILLA FAROS EN LÁGRIMA
    // --------------------------------------------------------
    var fBumpY = isHyper ? (0.21 - floorDrop) : (isGt ? (0.25 - floorDrop) : (isOffroad ? 0.54 : (isRaid ? 0.48 : (0.31 - floorDrop * 0.5))));
    var fbProf = isRaid
      ? [
          [fz - 0.16, floorY],
          [fz - 0.16, floorY + 0.28],
          [fz + 0.14, floorY + 0.24],
          [fz + 0.20, floorY + 0.11],
          [fz + 0.08, floorY]
        ]
      : (isHyper
        ? [
            [fz - 0.14, floorY],
            [fz - 0.14, floorY + 0.18],
            [fz + 0.14, floorY + 0.15],
            [fz + 0.22, floorY + 0.06],
            [fz + 0.14, floorY]
          ]
        : (isGt
          ? [
              [fz - 0.14, floorY],
              [fz - 0.14, floorY + 0.23],
              [fz + 0.13, floorY + 0.19],
              [fz + 0.21, floorY + 0.09],
              [fz + 0.14, floorY]
            ]
          : [
              [fz - 0.14, floorY - 0.03],
              [fz - 0.14, 0.45],
              [fz + 0.12, 0.42],
              [fz + 0.20, 0.28 - floorDrop * 0.6],
              [fz + 0.14, floorY - 0.04]
            ]));
    var fbBevel = (bodyDef && bodyDef.bumperBevel !== undefined) ? bodyDef.bumperBevel : 0.032;
    if (bodyDef && typeof bodyDef.frontBumperProfile === "function") {
      fbProf = bodyDef.frontBumperProfile({ fz: fz, rz: rz, floorY: floorY, floorDrop: floorDrop, sillTopY: sillTopY });
    }
    var fBumpGeo = buildSculptedExtrude(fbProf, 1.80 * widthScale, fbBevel, null, 0, {
      steps: 6,
      refHalfW: 0.90 * widthScale,
      noseStartZ: fz - 0.14,
      noseEndZ: fz + 0.22,
      noseTaper: noseTaperVal,
      noseCurveZ: noseCurveVal
    });
    var fBumpMat = (bodyDef && bodyDef.frontBumperMatKey === "sec") ? secMat : paintMat;
    var fBump = new THREE.Mesh(fBumpGeo, fBumpMat);
    fBump.castShadow = !isShadowLite;
    parts.frontBumper.add(fBump);

    if (!isRaid && !(aeroCfg && aeroCfg.grille === "a70_ic") && !(bodyDef && bodyDef.hideDefaultSplitter)) {
      // Splitter aerodinámico de carbono con borde de ataque curvo + canards inclinados (dive-planes)
      var splitterGeo = buildCurvedSplitterGeo(1.84 * widthScale, 0.38, 0.038);
      var splitter = new THREE.Mesh(splitterGeo, carbonMat);
      splitter.position.set(0, floorY - 0.005, fz - 0.05);
      parts.frontBumper.add(splitter);

      if (!isStreet) {
        var canX = (0.86 * (1.0 - noseTaperVal * 0.55)) * widthScale;
        var canY = floorY + (isHyper ? 0.075 : (isGt ? 0.095 : 0.105));
        var canZ = fz - 0.04 - noseCurveVal * 0.42;
        var canGeo = new THREE.BoxGeometry(0.11, 0.022, 0.20);
        var canL = new THREE.Mesh(canGeo, carbonMat);
        canL.position.set(canX, canY, canZ);
        canL.rotation.set(0.24, -0.32, -0.14);
        var canR = new THREE.Mesh(canGeo, carbonMat);
        canR.position.set(-canX, canY, canZ);
        canR.rotation.set(0.24, 0.32, 0.14);
        parts.frontBumper.add(canL, canR);
      }
    }

    // Parrilla superior + boca de intercooler curvada a medida sobre la trompa (CERO intersección / z-fighting!)
    var grilleMat = new THREE.MeshStandardMaterial({ map: getGrilleTexture(), roughness: 0.45, metalness: 0.55 });
    var grilleH = isHyper ? 0.10 : (isGt ? 0.13 : 0.18);
    var grilleY = isHyper ? 0.24 : (isGt ? 0.34 : (isOffroad ? 0.76 : (isRaid ? 0.68 : 0.48)));
    var grilleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.94 * widthScale, grilleH, 0.05), grilleMat);
    grilleMesh.position.set(0, grilleY, fz + 0.05);
    grilleMesh.rotation.x = -0.24;

    var icBotY = Math.max(floorY + 0.015, fBumpY - (isHyper ? 0.07 : 0.095));
    var icTopY = fBumpY + (isHyper ? 0.045 : 0.068);
    var icFrameProf = [
      [fz + 0.12, icBotY],
      [fz + 0.12, icTopY],
      [fz + 0.215, icTopY - 0.01],
      [fz + 0.215, icBotY + 0.005]
    ];
    var icFrameGeo = buildSculptedExtrude(icFrameProf, 0.94 * widthScale, 0.012, null, 0, {
      steps: 4, refHalfW: 0.90 * widthScale, noseStartZ: fz - 0.14, noseEndZ: fz + 0.24, noseCurveZ: noseCurveVal
    });
    var icFrame = new THREE.Mesh(icFrameGeo, alcantaraMat);
    var icCoreProf = [
      [fz + 0.15, icBotY + 0.015],
      [fz + 0.15, icTopY - 0.015],
      [fz + 0.226, icTopY - 0.022],
      [fz + 0.226, icBotY + 0.018]
    ];
    var icCoreGeo = buildSculptedExtrude(icCoreProf, 0.84 * widthScale, 0.008, null, 0, {
      steps: 4, refHalfW: 0.90 * widthScale, noseStartZ: fz - 0.14, noseEndZ: fz + 0.24, noseCurveZ: noseCurveVal
    });
    var intercooler = new THREE.Mesh(icCoreGeo, grilleMat);
    var towHook = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 6, 12), new THREE.MeshStandardMaterial({ color: srgbToLin(0xe62e2d), roughness: 0.4 }));
    towHook.position.set(-0.44, fBumpY - 0.09, fz + 0.22);
    if (!(aeroCfg && aeroCfg.grille === "a70_ic") && !(bodyDef && bodyDef.hideDefaultGrille)) {
      parts.frontBumper.add(icFrame);
      towHook.rotation.x = Math.PI / 2;
      if (isStreet) parts.frontBumper.add(grilleMesh, intercooler);
      else parts.frontBumper.add(grilleMesh, intercooler, towHook);
    }

    // Tomas de capó 3D esculpidas en cuña (visibles en primera persona!)
    if (spec.chassisType === "sedan_impreza") {
      var impScoopProf = [[0.92, 0.72], [1.14, 0.85], [1.44, 0.82], [1.46, 0.69]];
      var scoop = new THREE.Mesh(buildSculptedExtrude(impScoopProf, 0.64, 0.02, null, 0, {
        steps: 4, refHalfW: 0.32, tumble: 0.16, tailStartZ: 1.15, tailEndZ: 0.92, tailTaper: 0.22
      }), paintMat);
      var vent = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.08, 0.04), carbonMat);
      vent.position.set(0, 0.77, 1.45);
      parts.hood.add(scoop, vent);
    } else if (spec.chassisType === "sedan_evo" && !(bodyDef && bodyDef.hideDefaultHoodVent)) {
      var eVent = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.045, 0.42), carbonMat);
      eVent.position.set(0, 0.72, 1.24);
      eVent.rotation.x = 0.08;
      parts.hood.add(eVent);
    }

    // FAROS PRINCIPALES INCLINADOS Y ENVUELTOS AL CONTORNO DE LA TROMPA!
    var hlProf = resolveHeadlightProfile(spec, isGt, isHyper, isRaid, isOffroad);
    var hlY = isHyper ? 0.28 : (isGt ? 0.36 : (isOffroad ? 0.78 : (isRaid ? 0.68 : 0.52)));
    var hlZ = fz + 0.025;
    var hlTex = getHeadlightTexture();
    var headMatL = new THREE.MeshStandardMaterial({
      map: hlTex, emissive: hlProf.mainEmissive, emissiveMap: hlTex, emissiveIntensity: 0.45,
      roughness: 0.12, metalness: 0.45, envMap: envMap, envMapIntensity: 1.0
    });
    var headMatR = headMatL.clone();

    var hlH = isHyper ? 0.095 : (isGt ? 0.115 : 0.16);
    var hlHousingGeo = new THREE.BoxGeometry(0.38, hlH, 0.10);
    var hlLensGeo    = new THREE.BoxGeometry(0.35, hlH * 0.80, 0.035);

    var hlX = 0.56 * (1.0 - noseTaperVal * 0.25) * widthScale;
    var hlZAdj = hlZ - noseCurveVal * 0.34;
    var hlGrpL = new THREE.Group();
    hlGrpL.position.set(hlX, hlY, hlZAdj);
    hlGrpL.rotation.set(isHyper ? -0.34 : -0.24, 0.24, 0);
    var hlBoxL = new THREE.Mesh(hlHousingGeo, alcantaraMat); hlBoxL.position.z = -0.02;
    var hlL    = new THREE.Mesh(hlLensGeo, headMatL);        hlL.position.z =  0.03;
    hlGrpL.add(hlBoxL, hlL);

    var hlGrpR = new THREE.Group();
    hlGrpR.position.set(-hlX, hlY, hlZAdj);
    hlGrpR.rotation.set(isHyper ? -0.34 : -0.24, -0.24, 0);
    var hlBoxR = new THREE.Mesh(hlHousingGeo, alcantaraMat); hlBoxR.position.z = -0.02;
    var hlR    = new THREE.Mesh(hlLensGeo, headMatR);        hlR.position.z =  0.03;
    hlGrpR.add(hlBoxR, hlR);
    if (isManta) {
      // Cuatro faros redondos en una trompa plana
      hlBoxL.visible = hlBoxR.visible = false;
      hlL.visible = hlR.visible = false;
      var mLampGeo = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 18);
      mLampGeo.rotateX(Math.PI / 2);
      var mRimGeo = new THREE.TorusGeometry(0.088, 0.012, 6, 18);
      var mLampX = [-0.11, 0.11];
      for (var ml = 0; ml < mLampX.length; ml++) {
        var lampL = new THREE.Mesh(mLampGeo, headMatL); lampL.position.set(mLampX[ml], 0, 0.02);
        var rimL = new THREE.Mesh(mRimGeo, chromeMat);  rimL.position.set(mLampX[ml], 0, 0.046);
        var lampR = new THREE.Mesh(mLampGeo, headMatR); lampR.position.set(mLampX[ml], 0, 0.02);
        var rimR = new THREE.Mesh(mRimGeo, chromeMat);  rimR.position.set(mLampX[ml], 0, 0.046);
        hlGrpL.add(lampL, rimL); hlGrpR.add(lampR, rimR);
      }
      hlGrpL.rotation.set(-0.06, 0.05, 0); hlGrpR.rotation.set(-0.06, -0.05, 0);
      hlGrpL.position.x = 0.50 * widthScale; hlGrpR.position.x = -0.50 * widthScale;
      var mGrille = new THREE.Mesh(new THREE.BoxGeometry(0.50 * widthScale, 0.12, 0.04), alcantaraMat);
      mGrille.position.set(0, hlY, hlZ + 0.012);
      parts.frontBumper.add(mGrille);
    }
    parts.frontBumper.add(hlGrpL, hlGrpR);

    // PARRILLA DE 4 FAROS RALLY AERODINÁMICA (Carcasa en lágrima barrida al ras del capó, CERO bloque rectangular!)
    var podZ = isRaid ? (fz - 0.34) : (fz - 0.32);
    var podY = isRaid ? 0.90 : 0.72;
    if (window.CMR.CarBodies && window.CMR.CarBodies.sampleHoodPt) {
      var podSurf = window.CMR.CarBodies.sampleHoodPt({
        frontProfile: frontProfile, frontBevel: 0.052, floorY: floorY, sillTopY: sillTopY,
        halfW: halfW, crownFront: crownFrontVal, crownMinFront: 0.56,
        noseStartZ: halfBase + 0.08, noseEndZ: fz + 0.12, noseCurve: noseCurveVal,
        noseDrop: isHyper ? 0.072 : (isGt ? 0.062 : 0.052)
      }, 0, podZ, 0.0);
      podY = podSurf[1] + 0.075;
    }
    var podGroup = new THREE.Group();
    podGroup.position.set(0, podY - 0.08, podZ);

    var podProf = [
      [-0.36, 0.00],
      [-0.14, 0.14],
      [ 0.08, 0.175],
      [ 0.18, 0.155],
      [ 0.18, 0.015],
      [ 0.00, -0.02]
    ];
    var podCowlGeo = buildSculptedExtrude(podProf, 1.06, 0.028, null, 0, {
      steps: 4,
      refHalfW: 0.53,
      tumble: 0.14,
      tumbleStart: 0.2,
      tailStartZ: -0.04,
      tailEndZ: -0.36,
      tailTaper: 0.26,
      noseStartZ: 0.04,
      noseEndZ: 0.19,
      noseCurveZ: 0.05,
      crownY: 0.022,
      crownMinYNorm: 0.6
    });
    var podCowl = new THREE.Mesh(podCowlGeo, carbonMat);
    podCowl.castShadow = !isShadowLite;
    podGroup.add(podCowl);

    // 4 ópticas parabólicas con bisel metálico + lente fresnel (se ven detalladas incluso APAGADAS!)
    var podLensTex = getPodLensTexture();
    var podLampMat = new THREE.MeshStandardMaterial({
      map: podLensTex,
      emissive: hlProf.podEmissive,
      emissiveMap: podLensTex,
      emissiveIntensity: 0.0,
      roughness: 0.10,
      metalness: 0.50,
      envMap: envMap,
      envMapIntensity: 1.1
    });

    var podOffsets = [-0.41, -0.14, 0.14, 0.41];
    var rimPodGeo  = new THREE.CylinderGeometry(0.102, 0.106, 0.08, 14); rimPodGeo.rotateX(Math.PI / 2);
    var lensPodGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.04, 14); lensPodGeo.rotateX(Math.PI / 2);

    var flareMat = new THREE.SpriteMaterial({
      map: getLampFlareTexture(), color: hlProf.podEmissive, transparent: true, opacity: 0.62,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    var podFlares = [];

    for (var pl = 0; pl < podOffsets.length; pl++) {
      var bezel = new THREE.Mesh(rimPodGeo, chromeMat);
      bezel.position.set(podOffsets[pl], 0.085, 0.16);
      var lp = new THREE.Mesh(lensPodGeo, podLampMat);
      lp.position.set(podOffsets[pl], 0.085, 0.19);
      podGroup.add(bezel, lp);

      if (pl === 0 || pl === 3) {
        var flSpr = new THREE.Sprite(flareMat);
        flSpr.position.set(podOffsets[pl], 0.085, 0.25);
        flSpr.scale.set(0.58, 0.58, 1);
        flSpr.visible = false;
        podFlares.push(flSpr);
        podGroup.add(flSpr);
      }
    }
    // Montado en bodyGroup sobre su propia base: vibra/inclina levemente al chocar sin despegarse del capó!
    podGroup.visible = hasLightPod;
    bodyGroup.add(podGroup);

    var mainSpot = null, spotTarget = null;
    if (!isAiCar && !opts.noLights) {
      mainSpot = new THREE.SpotLight(hlProf.spotColor, 0.0, hlProf.range, hlProf.angle, hlProf.penumbra, 1.45);
      // Posicionado por delante del paragolpes para que la propia carrocería nunca bloquee su sombra!
      mainSpot.position.set(0, podY + 0.22, fz + 0.95);
      mainSpot.castShadow = false;
      mainSpot.shadow.mapSize.set(512, 512);
      mainSpot.shadow.camera.near = 1.3;
      mainSpot.shadow.camera.far = 115;
      mainSpot.shadow.bias = -0.0005;
      mainSpot.shadow.normalBias = 0.04;
      spotTarget = new THREE.Object3D();
      spotTarget.position.set(0, -0.1, fz + 44);
      bodyGroup.add(mainSpot, spotTarget);
      mainSpot.target = spotTarget;
    }
    // Flares delanteros y haz plano en asfalto para autos IA (0 SpotLight/PointLight extra!)
    var aiHeadFlareMat = null, aiHeadFlares = [], aiBeamPool = null, aiBeamMat = null;
    if (isAiCar) {
      aiHeadFlareMat = new THREE.SpriteMaterial({
        map: getLampFlareTexture(), color: hlProf.mainEmissive, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      var hfL = new THREE.Sprite(aiHeadFlareMat);
      hfL.position.set(hlX, hlY, hlZAdj + 0.08);
      hfL.scale.set(1.05, 0.65, 1); hfL.visible = false;
      var hfR = new THREE.Sprite(aiHeadFlareMat);
      hfR.position.set(-hlX, hlY, hlZAdj + 0.08);
      hfR.scale.set(1.05, 0.65, 1); hfR.visible = false;
      bodyGroup.add(hfL, hfR);
      aiHeadFlares.push(hfL, hfR);
      aiBeamMat = new THREE.MeshBasicMaterial({
        map: getVolumetricBeamTexture(), color: hlProf.mainBeam, transparent: true, opacity: 0.0,
        blending: THREE.AdditiveBlending, depthWrite: false,
        polygonOffset: true, polygonOffsetFactor: -3
      });
      aiBeamPool = new THREE.Mesh(new THREE.PlaneGeometry(3.6 * widthScale, 13.5), aiBeamMat);
      aiBeamPool.rotation.set(-Math.PI * 0.5, 0, Math.PI);
      aiBeamPool.position.set(0, 0.055, fz + 6.4);
      aiBeamPool.visible = false;
      root.add(aiBeamPool);
    }

    var lowBeamGlow = null;
    if (!noCarLights) {
      lowBeamGlow = new THREE.PointLight(hlProf.mainBeam, 0.0, 22, 1.75);
      lowBeamGlow.userData.liteOff = true;
      lowBeamGlow.position.set(0, hlY + 0.10, fz + 2.55);
      bodyGroup.add(lowBeamGlow);
    }

    // Conos volumétricos suaves (tintados según el perfil propio de cada auto y alineados tras AeroKitsHD)
    var volBeamsGroup = new THREE.Group();
    var beamTex = getVolumetricBeamTexture();
    var volBeamMatMain = new THREE.MeshBasicMaterial({
      map: beamTex, color: hlProf.mainBeam, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });
    var volBeamMatPod = new THREE.MeshBasicMaterial({
      map: beamTex, color: hlProf.podBeam, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
    });

    function makeVolBeam(len, rNear, rFar, mat) {
      var segs = isMobCar ? 10 : 16;
      var g = new THREE.CylinderGeometry(rFar, rNear, len, segs, 1, true);
      g.translate(0, len * 0.5, 0);
      g.rotateX(Math.PI / 2);
      return new THREE.Mesh(g, mat);
    }

    var beamMainL = makeVolBeam(hlProf.len, hlProf.rNear, hlProf.rFar, volBeamMatMain);
    beamMainL.position.set(hlX, hlY, hlZAdj + 0.04);
    beamMainL.rotation.x = 0.025;
    var beamMainR = makeVolBeam(hlProf.len, hlProf.rNear, hlProf.rFar, volBeamMatMain);
    beamMainR.position.set(-hlX, hlY, hlZAdj + 0.04);
    beamMainR.rotation.x = 0.025;

    // Haces auxiliares: solo se activan si el auto lleva parrilla de rally (hasLightPod) o barra LED de techo (aero.lightBar)
    var hasAuxBeams = !!hasLightPod;
    var beamPodL = makeVolBeam(hlProf.podLen, hlProf.podRNear, hlProf.podRFar, volBeamMatPod);
    beamPodL.position.set( 0.28, podY + 0.02, podZ + 0.24);
    beamPodL.rotation.set(0.015, 0.035, 0);
    beamPodL.visible = hasAuxBeams;
    var beamPodR = makeVolBeam(hlProf.podLen, hlProf.podRNear, hlProf.podRFar, volBeamMatPod);
    beamPodR.position.set(-0.28, podY + 0.02, podZ + 0.24);
    beamPodR.rotation.set(0.015, -0.035, 0);
    beamPodR.visible = hasAuxBeams;

    volBeamsGroup.add(beamMainL, beamMainR, beamPodL, beamPodR);
    volBeamsGroup.visible = false;
    bodyGroup.add(volBeamsGroup);

    // --------------------------------------------------------
    // 6. TRASERA AERODINÁMICA (Paragolpes Envolvente, Difusor Venturi, LEDs y Alerón con Perfil Alar!)
    // --------------------------------------------------------
    var rBumpY = isHyper ? (0.22 - floorDrop) : (isGt ? (0.26 - floorDrop) : (isOffroad ? 0.54 : (isRaid ? 0.48 : (0.31 - floorDrop * 0.5))));
    var rbProf = isRaid
      ? [
          [rz - 0.14, floorY + 0.02],
          [rz - 0.18, floorY + 0.20],
          [rz - 0.08, floorY + 0.30],
          [rz + 0.12, floorY + 0.30],
          [rz + 0.12, floorY]
        ]
      : (isHyper
        ? [
            [rz - 0.12, floorY + 0.01],
            [rz - 0.18, floorY + 0.14],
            [rz - 0.10, floorY + 0.28],
            [rz + 0.12, floorY + 0.28],
            [rz + 0.12, floorY]
          ]
        : (isGt
          ? [
              [rz - 0.12, floorY + 0.01],
              [rz - 0.18, floorY + 0.16],
              [rz - 0.10, floorY + 0.31],
              [rz + 0.12, floorY + 0.31],
              [rz + 0.12, floorY]
            ]
          : [
              [rz - 0.12, floorY - 0.01],
              [rz - 0.18, 0.32 - floorDrop * 0.6],
              [rz - 0.10, 0.46],
              [rz + 0.12, 0.46],
              [rz + 0.12, floorY - 0.03]
            ]));
    var rbBevel = (bodyDef && bodyDef.bumperBevel !== undefined) ? bodyDef.bumperBevel : 0.032;
    if (bodyDef && typeof bodyDef.rearBumperProfile === "function") {
      rbProf = bodyDef.rearBumperProfile({ fz: fz, rz: rz, floorY: floorY, floorDrop: floorDrop, sillTopY: sillTopY });
    }
    var rBumpGeo = buildSculptedExtrude(rbProf, 1.78 * widthScale, rbBevel, null, 0, {
      steps: 6,
      refHalfW: 0.89 * widthScale,
      tailStartZ: rz + 0.12,
      tailEndZ: rz - 0.20,
      tailTaper: tailTaperVal,
      tailCurveZ: tailCurveVal
    });
    var rBumpMat = (bodyDef && bodyDef.rearBumperMatKey === "paint") ? paintMat : (spec.liveryStyle === "chevron_red" ? carbonMat : secMat);
    var rBump = new THREE.Mesh(rBumpGeo, rBumpMat);
    rBump.castShadow = !isShadowLite;
    parts.rearBumper.add(rBump);

    // Difusor Venturi ascendente en carbono con 5 aletas aerodinámicas (omitido si usa valance A70)
    if (!(aeroCfg && aeroCfg.tailBar === "a70") && !(bodyDef && bodyDef.hideDefaultDiffuser)) {
      var diffY = floorY + 0.025;
      var diffBase = new THREE.Mesh(new THREE.BoxGeometry(1.36 * widthScale, 0.09, 0.26), carbonMat);
      diffBase.position.set(0, diffY, rz - 0.11);
      diffBase.rotation.x = 0.20;
      parts.rearBumper.add(diffBase);
      var finH = isHyper ? 0.10 : (isGt ? 0.11 : 0.13);
      var finGeo = new THREE.BoxGeometry(0.030, finH, 0.26);
      for (var df = -2; df <= 2; df++) {
        var fin = new THREE.Mesh(finGeo, carbonMat);
        fin.position.set(df * 0.25 * widthScale, diffY - 0.015, rz - 0.13);
        fin.rotation.x = 0.16;
        parts.rearBumper.add(fin);
      }
    }

    // Marco oscuro de matrícula + patente centrada (omitidos si spec.hidePlate = true)
    if (!spec.hidePlate) {
      var plateBezel = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.032), alcantaraMat);
      plateBezel.position.set(0, rBumpY + 0.055, rz - 0.198);
      var plateBg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.115, 0.036), new THREE.MeshStandardMaterial({ color: 0xf4c41c, roughness: 0.42 }));
      plateBg.position.set(0, rBumpY + 0.055, rz - 0.208);
      parts.rearBumper.add(plateBezel, plateBg);
    }

    var tailTex = getTailLightTexture();
    var brakeMat = new THREE.MeshStandardMaterial({
      color: 0xcc0c14, map: tailTex, emissive: 0xff0c14, emissiveMap: tailTex,
      emissiveIntensity: 0.28, roughness: 0.14, metalness: 0.12,
      envMap: envMap, envMapIntensity: 0.85
    });
    var revMat = new THREE.MeshStandardMaterial({
      color: 0xc8d0da, emissive: 0xf4f8ff, emissiveIntensity: 0.0, roughness: 0.14, metalness: 0.18
    });
    var tailFlarePos = [];
    if (spec.chassisType === "hatch_focus") {
      var tlL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.44, 0.06), brakeMat);
      tlL.position.set(0.64, 0.94, rz + 0.09);
      tlL.rotation.x = 0.38;
      var tlR = tlL.clone(); tlR.position.x = -0.64;
      parts.rearBumper.add(tlL, tlR);
      tailFlarePos.push([0.64, 0.94, rz + 0.03], [-0.64, 0.94, rz + 0.03]);
    } else {
      // Ópticas traseras integradas al ras de la carrocería trasera (sin flotar hacia afuera!)
      var tlH = isHyper ? 0.085 : (isGt ? 0.105 : 0.14);
      var tlY = isHyper ? 0.45 : (isGt ? 0.51 : (isOffroad ? 0.86 : (isRaid ? 0.78 : 0.60)));
      var tlL2 = new THREE.Mesh(new THREE.BoxGeometry(0.40, tlH, 0.06), brakeMat);
      tlL2.position.set(0.50 * widthScale, tlY, rz - 0.03);
      tlL2.rotation.y = -0.14;
      var tlR2 = new THREE.Mesh(new THREE.BoxGeometry(0.40, tlH, 0.06), brakeMat);
      tlR2.position.set(-0.50 * widthScale, tlY, rz - 0.03);
      tlR2.rotation.y = 0.14;
      if (!(aeroCfg && aeroCfg.tailBar === "a70")) {
        parts.rearBumper.add(tlL2, tlR2);
      }
      tailFlarePos.push([0.50 * widthScale, tlY, rz - 0.065], [-0.50 * widthScale, tlY, rz - 0.065]);
    }
    var tailFlareMat = new THREE.SpriteMaterial({
      map: getTailFlareTexture(), color: 0xff141c, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    var tailFlares = [];
    for (var tfi = 0; tfi < tailFlarePos.length; tfi++) {
      var tfSpr = new THREE.Sprite(tailFlareMat);
      tfSpr.position.set(tailFlarePos[tfi][0], tailFlarePos[tfi][1], tailFlarePos[tfi][2]);
      tfSpr.scale.set(0.55, 0.34, 1);
      tfSpr.visible = false;
      parts.rearBumper.add(tfSpr);
      tailFlares.push(tfSpr);
    }
    if (!(aeroCfg && aeroCfg.tailBar === "a70")) {
      var revLamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.036), revMat);
      revLamp.position.set(0.36, rBumpY + 0.055, rz - 0.198);
      parts.rearBumper.add(revLamp);
    }

    var brakeGlow = null;
    if (!noCarLights) {
      // v6.2.32 — Posicionada más baja y atrás para bañar la calzada de rojo sin generar punto especular en el centro del baúl
      brakeGlow = new THREE.PointLight(0xff0c14, 0.0, 5.2, 2.2);
      brakeGlow.userData.liteOff = true;
      brakeGlow.position.set(0, Math.max(0.18, rBumpY - 0.08), rz - 2.55);
      parts.rearBumper.add(brakeGlow);
    }

    // Sombra de contacto (AO) bajo el chasis para asentar el auto sobre el asfalto
    if (!window.CMR._carContactShadowTex) {
      var csc = document.createElement("canvas"); csc.width = 128; csc.height = 128;
      var csx = csc.getContext("2d");
      var csg = csx.createRadialGradient(64, 64, 14, 64, 64, 60);
      csg.addColorStop(0.0, "rgba(0,0,0,0.84)");
      csg.addColorStop(0.55, "rgba(0,0,0,0.48)");
      csg.addColorStop(1.0, "rgba(0,0,0,0.0)");
      csx.fillStyle = csg; csx.fillRect(0, 0, 128, 128);
      window.CMR._carContactShadowTex = new THREE.CanvasTexture(csc);
      window.CMR._carContactShadowTex.userData = { keepShared: true };
    }
    var contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.55 * (widthScale || 1), 4.95),
      new THREE.MeshBasicMaterial({
        map: window.CMR._carContactShadowTex,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -3
      })
    );
    contactShadow.rotation.x = -Math.PI * 0.5;
    contactShadow.position.y = 0.045;
    root.add(contactShadow);

    // KIT AERODINÁMICO ULTRA-DETAIL (v5.119 Clean Fix — al ras de la carrocería, sin duplicados ni piezas flotantes)
    var heroKit = !!(spec.ultraDetail && !isAiCar && !aeroCfg);
    if (heroKit) {
      var uGrp = new THREE.Group();
      var ws = widthScale || 1.0;
      var fB = parts.frontBumper || bodyGroup;
      var rB = parts.rearBumper || bodyGroup;
      var towMat = new THREE.MeshStandardMaterial({ color: 0xe11d28, roughness: 0.35, metalness: 0.45 });
      var tiMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.88 });
      var boreMat = new THREE.MeshBasicMaterial({ color: 0x050608 });
      var rainLedMat = new THREE.MeshBasicMaterial({ color: 0xff1e2d });

      // 1. Labio rojo fino al ras del splitter existente + 2 tensores cortos pegados al paragolpes
      var uSplitLip = new THREE.Mesh(new THREE.BoxGeometry(1.70 * ws, 0.016, 0.025), towMat);
      uSplitLip.position.set(0, floorY - 0.010, fz + 0.285);
      fB.add(uSplitLip);
      var rodGeo = new THREE.CylinderGeometry(0.007, 0.007, 0.16, 5);
      for (var ri = -1; ri <= 1; ri += 2) {
        var rod = new THREE.Mesh(rodGeo, chromeMat);
        rod.position.set(ri * 0.36, floorY + 0.065, fz + 0.20);
        rod.rotation.x = -0.28;
        fB.add(rod);
      }

      // 2. Faldones laterales aero al ras de halfW + tomas híbridas traseras integradas
      var skirtGeo = new THREE.BoxGeometry(0.08, 0.026, 1.82);
      var ductGeo = new THREE.BoxGeometry(0.10, 0.20, 0.40);
      for (var ss = -1; ss <= 1; ss += 2) {
        var sk = new THREE.Mesh(skirtGeo, carbonMat);
        sk.position.set(ss * (halfW + 0.02), floorY - 0.005, -0.05);
        var skFin = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.11, 0.22), carbonMat);
        skFin.position.set(ss * (halfW + 0.055), floorY + 0.04, -0.78);
        var hDuct = new THREE.Mesh(ductGeo, carbonMat);
        hDuct.position.set(ss * (halfW - 0.01), floorY + 0.52, rz + 0.82);
        var hDuctIn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.03), boreMat);
        hDuctIn.position.set(ss * (halfW + 0.01), floorY + 0.52, rz + 1.01);
        uGrp.add(sk, skFin, hDuct, hDuctIn);
      }

      // 3. Generadores de vórtice al ras del techo (roofY) + doble antena delgada
      var vgGeo = new THREE.BoxGeometry(0.018, 0.042, 0.12);
      for (var vi = 0; vi < 6; vi++) {
        var vx = -0.38 + (vi / 5) * 0.76;
        var vg = new THREE.Mesh(vgGeo, carbonMat);
        vg.position.set(vx, roofY + 0.015, zRearTop + 0.14);
        vg.rotation.x = -0.18;
        uGrp.add(vg);
      }
      var antGeoU = new THREE.CylinderGeometry(0.005, 0.008, 0.36, 4);
      for (var as = -1; as <= 1; as += 2) {
        var antU = new THREE.Mesh(antGeoU, carbonMat);
        antU.position.set(as * 0.20, roofY + 0.18, roofZ - 0.05);
        antU.rotation.x = -0.14;
        uGrp.add(antU);
      }

      // 4. Doble escape central de titanio HUECO + luz de lluvia FIA en el difusor (muy por debajo de la patente)
      var exhGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.14, 10);
      exhGeo.rotateX(Math.PI * 0.5);
      var boreGeo = new THREE.CylinderGeometry(0.034, 0.034, 0.15, 8);
      boreGeo.rotateX(Math.PI * 0.5);
      for (var exs = -1; exs <= 1; exs += 2) {
        var exh = new THREE.Mesh(exhGeo, tiMat);
        exh.position.set(exs * 0.08, floorY + 0.02, rz - 0.18);
        var bore = new THREE.Mesh(boreGeo, boreMat);
        bore.position.set(exs * 0.08, floorY + 0.02, rz - 0.182);
        rB.add(exh, bore);
      }
      var rainLed = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.055, 0.025), rainLedMat);
      rainLed.position.set(0, floorY + 0.03, rz - 0.265);
      var towR = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.010, 6, 10), towMat);
      towR.rotation.x = Math.PI * 0.5;
      towR.position.set(-0.48, floorY + 0.10, rz - 0.17);
      rB.add(rainLed, towR);

      if (!isMobCar) {
        uGrp.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
      }
      bodyGroup.add(uGrp);
    }

    // v5.122 — Kit aerodinámico por clase (js/gfx/aero_kits_hd.js): alerón propio para todos (jugador e IA)
    // y piezas finas (splitter, canards, branquias, difusor, widebody, defensas…) solo en el auto del jugador.
    var aeroRes = null;
    var aeroCtx = null;
    if (aeroCfg && !(bodyDef && bodyDef.ownsAero) && window.CMR.AeroKitsHD && window.CMR.AeroKitsHD.build) {
      aeroCtx = {
        THREE: THREE, spec: spec, cfg: aeroCfg, isAi: isAiCar, lite: isMobCar, shadows: !isShadowLite,
        parts: parts, bodyGroup: bodyGroup,
        mats: { paint: paintMat, sec: secMat, accent: accentMat, carbon: carbonMat, chrome: chromeMat, dark: alcantaraMat, tire: tireMat, rim: rimMat, headL: headMatL, headR: headMatR, brake: brakeMat, rev: revMat, envMap: envMap },
        geo: { extrude: buildSculptedExtrude, airfoil: buildAirfoilWingGeo, endplate: buildSweptEndplateGeo, splitter: buildCurvedSplitterGeo, lin: srgbToLin },
        dims: {
          fz: fz, rz: rz, halfW: halfW, fullW: fullW, floorY: floorY, floorDrop: floorDrop, sillTopY: sillTopY, halfBase: halfBase,
          roofY: roofY, roofZ: roofZ, roofW: roofW, roofLen: roofLen, zRearTop: zRearTop, zFrontTop: zFrontTop, zFrontBot: zFrontBot,
          cabFrontZ: cabFrontZ, cabRearZ: cabRearZ, RwArch: RwArch, archWellR: archWellR, archCenterY: archCenterY,
          widthScale: widthScale, lenScale: lenScale, noseTaper: noseTaperVal, noseCurve: noseCurveVal, tailTaper: tailTaperVal, tailCurve: tailCurveVal,
          frontBevel: 0.055, rearBevel: 0.055, noseStartZ: halfBase + 0.10, noseEndZ: fz + 0.12,
          noseDrop: isHyper ? 0.072 : (isGt ? 0.064 : 0.055), crownFront: isHyper ? 0.048 : 0.042,
          tailStartZ: -halfBase - 0.08, tailEndZ: rz - 0.06, bodyTumble: bodyTumble,
          frontProfile: frontProfile, rearProfile: rearProfile, hlY: hlY, rBumpY: rBumpY, fBumpY: fBumpY,
          isHatch: isHatch, isGt: isGt, isHyper: isHyper, isRaid: isRaid, isOffroad: isOffroad, isStreet: isStreet,
          isQuattro: isQuattro, isManta: isManta
        },
        lights: { headGrpL: hlGrpL, headGrpR: hlGrpR }
      };
      try { aeroRes = window.CMR.AeroKitsHD.build(aeroCtx); }
      catch (eAero) { aeroRes = null; if (window.console) console.warn("[AeroKitsHD] " + spec.id, eAero); }
    }
    if (spec.liveryStyle === "c3_rossi" && window.CMR.C3RossiLivery && window.CMR.C3RossiLivery.decorate) {
      var c3Res = window.CMR.C3RossiLivery.decorate({
        spec: spec, bodyGroup: bodyGroup, parts: parts, isShadowLite: isShadowLite,
        hlGrpL: hlGrpL, hlGrpR: hlGrpR,
        mats: { brake: brakeMat, rev: revMat, envMap: envMap, paint: paintMat, sec: secMat, carbon: carbonMat },
        dims: {
          fz: fz, rz: rz, halfW: halfW, fullW: fullW, roofY: roofY, roofZ: roofZ,
          zFrontTop: zFrontTop, zFrontBot: zFrontBot, zRearTop: zRearTop, zRearBot: zRearBot,
          yFrontTop: yFrontTop, yFrontBot: yFrontBot, yRearTop: yRearTop, yRearBot: yRearBot,
          halfCabBot: halfCabBot, halfCabTop: halfCabTop, sillTopY: sillTopY,
          floorY: floorY, halfBase: halfBase, lenScale: lenScale, widthScale: widthScale,
          pBotX: pBotX, pTopX: pTopX, cPW: cPW, bodyTumble: bodyTumble,
          noseTaper: noseTaperVal, noseCurve: noseCurveVal, tailTaper: tailTaperVal, tailCurve: tailCurveVal,
          bPillarZ: bPillarZ,
          frontProfile: frontProfile, rearProfile: rearProfile, frontBevel: 0.052, rearBevel: 0.052,
          fbProf: fbProf, rbProf: rbProf, fbBevel: fbBevel, rbBevel: rbBevel
        }
      });
      if (c3Res) {
        aeroRes = Object.assign({}, aeroRes || {}, c3Res);
      }
    }
    if (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.decorateCar) {
      var decRes = window.CMR.CarProfilesHD.decorateCar({
        spec: spec, bodyGroup: bodyGroup, parts: parts, aeroCfg: aeroCfg,
        isMobCar: isMobCar, isEntryMob: isEntryMob, isAi: isAiCar,
        hlGrpL: hlGrpL, hlGrpR: hlGrpR,
        mats: { paint: paintMat, top: topMat, sec: secMat, carbon: carbonMat, chrome: chromeMat, headL: headMatL, headR: headMatR, brake: brakeMat, rev: revMat, envMap: envMap },
        dims: {
          fz: fz, rz: rz, halfW: halfW, sillTopY: sillTopY, floorY: floorY, roofY: roofY,
          cabFrontZ: cabFrontZ, cabRearZ: cabRearZ, halfCabBot: halfCabBot, halfBase: halfBase,
          lenScale: lenScale, widthScale: widthScale, bodyTumble: bodyTumble,
          isHyper: isHyper, isGt: isGt, isRaid: isRaid, isOffroad: isOffroad, isHatch: isHatch, isManta: isManta
        }
      });
      if (decRes && decRes.customHead) {
        if (hlBoxL) hlBoxL.visible = false; if (hlL) hlL.visible = false;
        if (hlBoxR) hlBoxR.visible = false; if (hlR) hlR.visible = false;
      }
      if (decRes && decRes.customTail) {
        if (typeof tlL2 !== "undefined" && tlL2) tlL2.visible = false;
        if (typeof tlR2 !== "undefined" && tlR2) tlR2.visible = false;
        if (typeof revLamp !== "undefined" && revLamp) revLamp.visible = false;
      }
    }
    if (bodyDef && typeof bodyDef.buildCustom === "function") {
      try {
        var bdRes = bodyDef.buildCustom({
          spec: spec, bodyGroup: bodyGroup, parts: parts,
          hlGrpL: hlGrpL, hlGrpR: hlGrpR,
          isMobCar: isMobCar, isLowCar: isLowCar, isShadowLite: isShadowLite, isAi: isAiCar, isEntryMob: isEntryMob,
          mats: { paint: paintMat, top: topMat, sec: secMat, accent: accentMat, carbon: carbonMat, chrome: chromeMat, dark: alcantaraMat, brake: brakeMat, rev: revMat, envMap: envMap },
          dims: {
            fz: fz, rz: rz, halfW: halfW, fullW: fullW, floorY: floorY, sillTopY: sillTopY, roofY: roofY,
            cabFrontZ: cabFrontZ, cabRearZ: cabRearZ, halfCabBot: halfCabBot, halfCabTop: halfCabTop, halfBase: halfBase,
            archWellR: archWellR, archCenterY: archCenterY, lenScale: lenScale, widthScale: widthScale,
            frontBevel: 0.052, rearBevel: 0.052, frontProfile: frontProfile, rearProfile: rearProfile,
            noseStartZ: halfBase + 0.08, noseEndZ: fz + 0.12, noseTaper: noseTaperVal, noseCurve: noseCurveVal,
            noseDrop: isHyper ? 0.072 : (isGt ? 0.062 : 0.052), crownFront: crownFrontVal, crownMinFront: 0.56,
            tailStartZ: -halfBase - 0.06, tailEndZ: rz - 0.06, tailTaper: tailTaperVal, tailCurve: tailCurveVal, crownRear: crownRearVal,
            bodyTumble: bodyTumble,
            pBotX: pBotX, pTopX: pTopX, cPW: cPW,
            fbProf: fbProf, rbProf: rbProf, fbBevel: fbBevel, rbBevel: rbBevel,
            cab: { rearBot: cabProfile[0], rearTop: cabProfile[1], frontTop: cabProfile[cabProfile.length - 2], frontBot: cabProfile[cabProfile.length - 1] }
          }
        });
        if (bdRes) aeroRes = Object.assign({}, aeroRes || {}, bdRes);
      } catch (eBd) { if (window.console) console.warn("[CarBodies] " + spec.id, eBd); }
    }
    if (bodyDef && bodyDef.hideDefaultHeadlights) {
      if (hlBoxL) hlBoxL.visible = false; if (hlL) hlL.visible = false;
      if (hlBoxR) hlBoxR.visible = false; if (hlR) hlR.visible = false;
    }
    if (bodyDef && bodyDef.hideDefaultTaillights) {
      if (typeof tlL2 !== "undefined" && tlL2) tlL2.visible = false;
      if (typeof tlR2 !== "undefined" && tlR2) tlR2.visible = false;
      if (typeof revLamp !== "undefined" && revLamp) revLamp.visible = false;
    }
    // v6.2.32 — Alinear los halos traseros con las ópticas reales de cada carrocería/livery
    if (tailFlares.length >= 2) {
      if (spec.liveryStyle === "c3_rossi") {
        tailFlares[0].position.set( 0.60 * widthScale, 0.605, rz - 0.148);
        tailFlares[1].position.set(-0.60 * widthScale, 0.605, rz - 0.148);
      } else if (spec.liveryStyle === "e36_larvadrift") {
        tailFlares[0].position.set( 0.58 * widthScale, 0.580, rz - 0.148);
        tailFlares[1].position.set(-0.58 * widthScale, 0.580, rz - 0.148);
      } else if (aeroCfg && aeroCfg.tailBar === "a70") {
        tailFlares[0].position.set( 0.55 * widthScale, 0.515, rz - 0.138);
        tailFlares[1].position.set(-0.55 * widthScale, 0.515, rz - 0.138);
      } else if (decRes && decRes.tailFlarePos && decRes.tailFlarePos.length >= 2) {
        tailFlares[0].position.set(decRes.tailFlarePos[0][0], decRes.tailFlarePos[0][1], decRes.tailFlarePos[0][2]);
        tailFlares[1].position.set(decRes.tailFlarePos[1][0], decRes.tailFlarePos[1][1], decRes.tailFlarePos[1][2]);
      }
    }
    var customWing = !!(aeroRes && aeroRes.wingBuilt) || !!(bodyDef && bodyDef.hideDefaultWing);
    if (aeroRes && aeroRes.activeWing !== undefined) activeWingMesh = aeroRes.activeWing;

    // Alinear haces volumétricos y flares con la posición FINAL real de los faros (incluye pop-ups y barra LED off-road!)
    if (hlGrpL && hlGrpR) {
      beamMainL.position.set(hlGrpL.position.x, hlGrpL.position.y, hlGrpL.position.z + 0.04);
      beamMainR.position.set(hlGrpR.position.x, hlGrpR.position.y, hlGrpR.position.z + 0.04);
      if (aiHeadFlares.length >= 2) {
        aiHeadFlares[0].position.set(hlGrpL.position.x, hlGrpL.position.y, hlGrpL.position.z + 0.08);
        aiHeadFlares[1].position.set(hlGrpR.position.x, hlGrpR.position.y, hlGrpR.position.z + 0.08);
      }
      if (lowBeamGlow) lowBeamGlow.position.set(0, hlGrpL.position.y + 0.08, hlGrpL.position.z + 2.45);
      if (mainSpot) mainSpot.position.set(0, hlGrpL.position.y + 0.16, hlGrpL.position.z + 0.85);
    }
    if (aeroRes && aeroRes.lightBarPos) {
      hasAuxBeams = true;
      var lbp = aeroRes.lightBarPos;
      beamPodL.position.set( lbp.x, lbp.y, lbp.z);
      beamPodR.position.set(-lbp.x, lbp.y, lbp.z);
      beamPodL.rotation.set(0.055, 0.03, 0);
      beamPodR.rotation.set(0.055, -0.03, 0);
      beamPodL.visible = true;
      beamPodR.visible = true;
    } else if (!hasLightPod) {
      hasAuxBeams = false;
      beamPodL.visible = false;
      beamPodR.visible = false;
    }

        // ALERONES AERODINÁMICOS CON PERFIL ALAR Y DETALLES DE NUEVAS SILUETAS (GT / HYPER / 4x4)!
    if (customWing) {
      // El alerón ya lo armó el kit propio del auto
    } else if (isOffroad) {
      // Portaequipajes tubular + rueda de auxilio trasera + defensa delantera bull-bar
      var rackFrame = new THREE.Mesh(new THREE.BoxGeometry(roofW * 0.94, 0.06, roofLen * 0.84), carbonMat);
      rackFrame.position.set(0, roofY + 0.08, roofZ);
      var rLegGeo = new THREE.BoxGeometry(0.05, 0.08, 0.06);
      var rLegX = roofW * 0.42, rLegZ = roofLen * 0.36;
      var rl1 = new THREE.Mesh(rLegGeo, carbonMat); rl1.position.set( rLegX, roofY + 0.035, roofZ + rLegZ);
      var rl2 = rl1.clone(); rl2.position.x = -rLegX;
      var rl3 = rl1.clone(); rl3.position.z = roofZ - rLegZ;
      var rl4 = rl2.clone(); rl4.position.z = roofZ - rLegZ;
      bodyGroup.add(rackFrame, rl1, rl2, rl3, rl4);
      var spareGeo = new THREE.CylinderGeometry(RwArch * 0.88, RwArch * 0.88, 0.26, 16);
      spareGeo.rotateX(Math.PI / 2);
      var spareMesh = new THREE.Mesh(spareGeo, tireMat);
      spareMesh.position.set(0, 0.94, rz - 0.20);
      var spareHub = new THREE.Mesh(new THREE.CylinderGeometry(RwArch * 0.42, RwArch * 0.42, 0.28, 12), chromeMat);
      spareHub.rotateX(Math.PI / 2); spareHub.position.copy(spareMesh.position);
      parts.rearBumper.add(spareMesh, spareHub);
      var bullBar = new THREE.Mesh(new THREE.BoxGeometry(1.18 * widthScale, 0.28, 0.14), carbonMat);
      bullBar.position.set(0, 0.62, fz + 0.16);
      var skid4 = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.58), chromeMat);
      skid4.position.set(0, 0.32, fz + 0.02); skid4.rotation.x = -0.38;
      parts.frontBumper.add(bullBar, skid4);
    } else if (isHyper) {
      // Alerón trasero activo (airbrake) + cubierta de motor central con aletas
      var hWingY = 0.82, hWingZ = rz + 0.18;
      var hSpan = 1.72 * widthScale * 0.90;
      var hBlade = new THREE.Mesh(buildAirfoilWingGeo(hSpan, 0.34, 0.042), isStreet ? paintMat : carbonMat);
      hBlade.position.set(0, hWingY, hWingZ); hBlade.rotation.x = 0.08; hBlade.castShadow = !isShadowLite;
      var hEndGeo = buildSweptEndplateGeo(0.14, 0.36, 0.028, 0.06);
      var hEL = new THREE.Mesh(hEndGeo, carbonMat); hEL.position.set( hSpan * 0.5, hWingY - 0.02, hWingZ);
      var hER = new THREE.Mesh(hEndGeo, carbonMat); hER.position.set(-hSpan * 0.5, hWingY - 0.02, hWingZ);
      var hStL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.28, 0.14), carbonMat);
      hStL.position.set(0.38, hWingY - 0.14, hWingZ + 0.04);
      var hStR = hStL.clone(); hStR.position.x = -0.38;
      parts.wing.add(hBlade, hEL, hER, hStL, hStR);
      activeWingMesh = hBlade;
      var spine = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.05, 1.05), carbonMat);
      spine.position.set(0, 0.72, -1.25 * lenScale); spine.rotation.x = 0.14;
      bodyGroup.add(spine);
    } else if (isGt) {
      if (isStreet) {
        // Spoiler lip / ducktail integrado de fábrica al ras del baúl (sin alerón GT3 gigante!)
        var lipSpan = 1.56 * widthScale * (1.0 - tailTaperVal * 0.35);
        var lipZ = rz + 0.14;
        var lipBlade = new THREE.Mesh(buildAirfoilWingGeo(lipSpan, 0.22, 0.038), paintMat);
        lipBlade.position.set(0, 0.67, lipZ); lipBlade.rotation.x = 0.32; lipBlade.castShadow = !isShadowLite;
        var lipBase = new THREE.Mesh(new THREE.BoxGeometry(lipSpan - 0.06, 0.07, 0.14), paintMat);
        lipBase.position.set(0, 0.62, lipZ + 0.04);
        parts.wing.add(lipBlade, lipBase);
      } else {
        // Alerón GT3 de carbono ancho con soportes cuello de cisne
        var gtWingY = 1.06, gtWingZ = rz + 0.20, gtSpan = 1.78 * widthScale * 0.92;
        var gtBlade = new THREE.Mesh(buildAirfoilWingGeo(gtSpan, 0.38, 0.048), carbonMat);
        gtBlade.position.set(0, gtWingY, gtWingZ); gtBlade.rotation.x = 0.12; gtBlade.castShadow = !isShadowLite;
        var gtEndGeo = buildSweptEndplateGeo(0.28, 0.40, 0.034, 0.08);
        var gtEL = new THREE.Mesh(gtEndGeo, accentMat); gtEL.position.set( gtSpan * 0.5, gtWingY - 0.04, gtWingZ);
        var gtER = new THREE.Mesh(gtEndGeo, accentMat); gtER.position.set(-gtSpan * 0.5, gtWingY - 0.04, gtWingZ);
        var gtSL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.46, 0.16), carbonMat);
        gtSL.position.set(0.38, gtWingY - 0.24, gtWingZ + 0.04); gtSL.rotation.x = -0.18;
        var gtSR = gtSL.clone(); gtSR.position.x = -0.38;
        parts.wing.add(gtBlade, gtEL, gtER, gtSL, gtSR);
      }
    } else if (isRaid) {
      var dWingY = 1.62, dWingZ = rz + 0.36;
      var dTop = new THREE.Mesh(buildAirfoilWingGeo(1.80, 0.42, 0.065), carbonMat);
      dTop.position.set(0, dWingY, dWingZ); dTop.rotation.x = 0.14; dTop.castShadow = !isShadowLite;
      var dStrutL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.22), carbonMat);
      dStrutL.position.set(0.52, dWingY - 0.30, dWingZ + 0.06);
      dStrutL.rotation.x = -0.26;
      var dStrutR = dStrutL.clone(); dStrutR.position.x = -0.52;
      parts.wing.add(dTop, dStrutL, dStrutR);
      var dEndGeo = buildSweptEndplateGeo(0.38, 0.50, 0.04, 0.12);
      var finPositions = [-0.88, -0.32, 0.32, 0.88];
      for (var fi = 0; fi < finPositions.length; fi++) {
        var dFin = new THREE.Mesh(dEndGeo, carbonMat);
        dFin.position.set(finPositions[fi], dWingY - 0.03, dWingZ);
        parts.wing.add(dFin);
      }
      var skidPlateFront = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.07, 0.64), chromeMat);
      skidPlateFront.position.set(0, 0.27, fz + 0.02); skidPlateFront.rotation.x = -0.40;
      parts.frontBumper.add(skidPlateFront);
    } else if (isManta) {
      // Cola de pato baja sobre la tapa del baúl, apoyada en toda su base
      var mDeckY = 0.68, mSpan = 1.50, mZ = rz + 0.20;
      var mLip = new THREE.Mesh(buildAirfoilWingGeo(mSpan, 0.34, 0.06), paintMat);
      mLip.position.set(0, mDeckY + 0.13, mZ); mLip.rotation.x = 0.42; mLip.castShadow = !isShadowLite;
      var mBase = new THREE.Mesh(new THREE.BoxGeometry(mSpan - 0.04, 0.12, 0.20), paintMat);
      mBase.position.set(0, mDeckY + 0.05, mZ + 0.06);
      parts.wing.add(mLip, mBase);
      // Faldón delantero bajo, sin la cuña del Quattro
      var mAir = new THREE.Mesh(new THREE.BoxGeometry(1.58 * widthScale, 0.11, 0.16), secMat);
      mAir.position.set(0, 0.20, fz + 0.10);
      parts.frontBumper.add(mAir);
    } else if (isQuattro) {
      var qWingY = 1.24, qWingZ = rz + 0.22;
      var qDeckY = 0.68;
      var qSpan = 1.66;
      var qEndH = (qWingY - qDeckY) + 0.08;
      var qTop = new THREE.Mesh(buildAirfoilWingGeo(qSpan, 0.42, 0.056), paintMat);
      qTop.position.set(0, qWingY, qWingZ); qTop.rotation.x = 0.16; qTop.castShadow = !isShadowLite;
      var qLow = new THREE.Mesh(buildAirfoilWingGeo(qSpan - 0.08, 0.26, 0.036), secMat);
      qLow.position.set(0, qWingY - 0.20, qWingZ + 0.04); qLow.rotation.x = 0.12;
      var qEndGeo = buildSweptEndplateGeo(qEndH, 0.50, 0.044, 0.12);
      var qEndL = new THREE.Mesh(qEndGeo, paintMat); qEndL.position.set( qSpan * 0.5, qDeckY + qEndH * 0.5, qWingZ);
      var qEndR = new THREE.Mesh(qEndGeo, paintMat); qEndR.position.set(-qSpan * 0.5, qDeckY + qEndH * 0.5, qWingZ);
      parts.wing.add(qTop, qLow, qEndL, qEndR);

      // Legendario faldón aerodinámico en cuña del Audi Quattro S1 E2 (anclado a floorY real!)
      var qPlowY0 = floorY - 0.01;
      var plowProf = [[fz - 0.06, qPlowY0], [fz + 0.32, qPlowY0], [fz + 0.28, qPlowY0 + 0.09], [fz + 0.08, qPlowY0 + 0.22], [fz - 0.06, qPlowY0 + 0.22]];
      var plow = new THREE.Mesh(buildSculptedExtrude(plowProf, 1.84 * widthScale, 0.018, null, 0, {
        steps: 6, refHalfW: 0.92 * widthScale, noseStartZ: fz - 0.04, noseEndZ: fz + 0.32, noseTaper: 0.08, noseCurveZ: 0.08
      }), paintMat);
      parts.frontBumper.add(plow);
    } else {
      // Alerón WRC apoyado 100% sobre el baúl (sedan) o borde trasero del techo (hatch) -> CERO soportes flotando!
      var wingY = isHatch ? (roofY + 0.04) : 1.18;
      var wingZ = isHatch ? (zRearTop - 0.14) : (rz + 0.26);
      var wingSpan = isHatch ? (roofW + 0.14) : 1.54;
      var wingBaseY = isHatch ? (roofY - 0.22) : 0.67;
      var endH = Math.max(0.32, (wingY - wingBaseY) + 0.06);

      if (isKitCar) { wingY = roofY + 0.07; wingBaseY = roofY - 0.04; endH = 0.16; }
      var wingMainMat = (spec.liveryStyle === "chevron_red") ? carbonMat : paintMat;
      var wingTop = new THREE.Mesh(buildAirfoilWingGeo(wingSpan, 0.36, 0.052), wingMainMat);
      wingTop.position.set(0, wingY, wingZ); wingTop.rotation.x = 0.14; wingTop.castShadow = !isShadowLite;
      var wingMid = new THREE.Mesh(buildAirfoilWingGeo(wingSpan - 0.06, 0.22, 0.034), accentMat);
      wingMid.position.set(0, wingY - 0.14, wingZ + 0.04); wingMid.rotation.x = 0.10;

      var wEndGeo = buildSweptEndplateGeo(endH, 0.44, 0.042, 0.10);
      var wingEndL = new THREE.Mesh(wEndGeo, secMat); wingEndL.position.set( wingSpan * 0.5, wingBaseY + endH * 0.5, wingZ);
      var wingEndR = new THREE.Mesh(wEndGeo, secMat); wingEndR.position.set(-wingSpan * 0.5, wingBaseY + endH * 0.5, wingZ);

      // Soportes / estabilizadores centrales bajando completos hasta la tapa del baúl o portón!
      var stabH = Math.max(0.24, (wingY - wingBaseY) + 0.02);
      var stabGeo = buildSweptEndplateGeo(stabH, 0.30, 0.028, 0.06);
      var stabL = new THREE.Mesh(stabGeo, carbonMat); stabL.position.set( 0.34, wingBaseY + stabH * 0.5, wingZ + 0.03);
      var stabR = new THREE.Mesh(stabGeo, carbonMat); stabR.position.set(-0.34, wingBaseY + stabH * 0.5, wingZ + 0.03);
      if (isKitCar) {
        // Alerón de techo de una sola pala, con placas cortas
        wingEndL.geometry = wingEndR.geometry = buildSweptEndplateGeo(endH, 0.34, 0.04, 0.06);
        parts.wing.add(wingTop, wingEndL, wingEndR);
      } else {
        parts.wing.add(wingTop, wingMid, wingEndL, wingEndR, stabL, stabR);
      }
    }

    var exX = isHyper ? -0.18 : -0.48;
    var exY = Math.max(floorY + 0.06, rBumpY - 0.08);
    var exhaust = null;
    var aeroExh = (aeroRes && aeroRes.exhaustPos) ? aeroRes.exhaustPos : null;
    if (!aeroExh && !(bodyDef && bodyDef.hideDefaultExhaust) && (!spec.ultraDetail || isAiCar || aeroCfg)) {
      exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.32, 12), chromeMat);
      exhaust.rotation.x = Math.PI / 2; exhaust.position.set(exX, exY, rz - 0.22);
      parts.rearBumper.add(exhaust);
      if (isTrackCar) {
        var exR = exhaust.clone(); exR.position.x = -exX;
        parts.rearBumper.add(exR);
      }
    }

    var flameGroup = new THREE.Group();
    flameGroup.position.set(heroKit ? 0 : exX, heroKit ? (floorY + 0.02) : exY, heroKit ? (rz - 0.28) : (rz - 0.40));
    if (aeroExh) {
      flameGroup.position.set(aeroExh.x, aeroExh.y, aeroExh.z - 0.10);
      if (aeroRes && aeroRes.exhaustSide) flameGroup.rotation.y = Math.PI * 0.5;
    }
    var flameOuterMat = new THREE.MeshBasicMaterial({
      color: 0xff6a14, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var flameInnerMat = new THREE.MeshBasicMaterial({
      color: 0x60c5ff, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var flameOuter = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 8), flameOuterMat);
    flameOuter.rotation.x = -Math.PI / 2; flameOuter.position.z = -0.26;
    var flameInner = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.48, 8), flameInnerMat);
    flameInner.rotation.x = -Math.PI / 2; flameInner.position.z = -0.16;
    flameGroup.add(flameOuter, flameInner);
    flameGroup.visible = false;
    parts.rearBumper.add(flameGroup);

    var backfireLight = null;
    if (!noCarLights) {
      backfireLight = new THREE.PointLight(0xff7820, 0.0, 11.0, 1.8);
      backfireLight.userData.liteOff = true;
      if (aeroExh) backfireLight.position.set(aeroExh.x, aeroExh.y + 0.04, aeroExh.z - 0.44);
      else backfireLight.position.set(exX, exY + 0.04, rz - 0.74);
      parts.rearBumper.add(backfireLight);
    }

    // --------------------------------------------------------
    // 7. Ruedas WRC / Grupo B / Dakar Esculpidas 3D (LatheGeometry + Llantas Deep-Dish + Brembo!)
    // --------------------------------------------------------
    var Rw = spec.wheelRadius || 0.33;
    var tireW = isHyper ? 0.37 : (isGt ? 0.34 : (isRaid ? 0.36 : 0.295));
    var halfTW = tireW * 0.5;
    var rimR = Rw * (isHyper ? 0.74 : (isGt ? 0.72 : (isOffroad ? 0.54 : (isRaid ? 0.56 : 0.65))));

    // Perfil esculpido real del neumático (hombros redondeados, flanco limpio sin solapamiento -> 32 segmentos!)
    var tireProfile = [
      new THREE.Vector2(rimR * 0.94, -halfTW * 0.88),
      new THREE.Vector2(rimR * 1.01, -halfTW * 0.97),
      new THREE.Vector2(Rw * 0.92,   -halfTW * 0.97),
      new THREE.Vector2(Rw * 0.975,  -halfTW * 0.90),
      new THREE.Vector2(Rw,          -halfTW * 0.74),
      new THREE.Vector2(Rw * 1.005,   0.0),
      new THREE.Vector2(Rw,           halfTW * 0.74),
      new THREE.Vector2(Rw * 0.975,   halfTW * 0.90),
      new THREE.Vector2(Rw * 0.92,    halfTW * 0.97),
      new THREE.Vector2(rimR * 1.01,  halfTW * 0.97),
      new THREE.Vector2(rimR * 0.94,  halfTW * 0.88)
    ];
    var wSeg = isEntryMob ? 14 : (isMobCar ? 16 : 32);
    var wSegB = isEntryMob ? 12 : (isMobCar ? 14 : 28);
    var tireBodyGeo = new THREE.LatheGeometry(tireProfile, wSeg);
    tireBodyGeo.rotateZ(Math.PI / 2);

    // Dos discos laterales independientes (+X y -X) -> CERO anillos atravesados ni rotaciones invertidas!
    var sideRingPosX = new THREE.RingGeometry(rimR * 0.96, Rw * 0.935, wSeg);
    sideRingPosX.rotateY(Math.PI / 2);
    var sideRingNegX = new THREE.RingGeometry(rimR * 0.96, Rw * 0.935, wSeg);
    sideRingNegX.rotateY(-Math.PI / 2);

    // Barril profundo (deep-dish) DoubleSide + tambor interior sólido sellando 100% la rueda (cero huecos blancos!)
    var barrelGeo = new THREE.CylinderGeometry(rimR * 0.98, rimR * 0.96, tireW * 0.88, wSegB, 1, true);
    barrelGeo.rotateZ(Math.PI / 2);
    var backPlateGeo = new THREE.CylinderGeometry(rimR * 0.955, rimR * 0.955, tireW * 0.56, wSegB);
    backPlateGeo.rotateZ(Math.PI / 2);
    var rimLipOuterGeo = new THREE.TorusGeometry(rimR * 0.98, 0.020, isMobCar ? 5 : 10, wSeg);
    rimLipOuterGeo.rotateY(Math.PI / 2);
    var rimStepGeo = isEntryMob ? null : new THREE.TorusGeometry(rimR * 0.88, 0.012, isMobCar ? 5 : 8, wSegB);
    if (rimStepGeo) rimStepGeo.rotateY(Math.PI / 2);

    // Disco de freno ventilado y perforado + pinza Brembo 3D de doble cuerpo
    var discR = rimR * 0.80;
    var discGeo = new THREE.CylinderGeometry(discR, discR, 0.024, isMobCar ? 12 : 24);
    discGeo.rotateZ(Math.PI / 2);
    var calMainGeo = new THREE.BoxGeometry(0.056, discR * 0.62, discR * 0.36);
    var calSubGeo  = isEntryMob ? null : new THREE.BoxGeometry(0.064, discR * 0.24, discR * 0.26);

    // Buje central + 5 tuercas metálicas (o tornillos beadlock en Raid)
    var rimHubGeo = new THREE.CylinderGeometry(rimR * 0.27, rimR * 0.31, 0.044, isMobCar ? 10 : 16);
    rimHubGeo.rotateZ(Math.PI / 2);
    var capGeo = new THREE.CylinderGeometry(rimR * 0.14, rimR * 0.14, 0.048, isMobCar ? 8 : 14);
    capGeo.rotateZ(Math.PI / 2);
    var lugGeo = new THREE.CylinderGeometry(0.010, 0.010, 0.024, 5);
    lugGeo.rotateZ(Math.PI / 2);

    // Estilo de llanta según el auto (WRC 12 radios OZ / Grupo B Turbofan-5 radios / Dakar 6 radios Beadlock!)
    var isGroupBWheel = (spec.chassisType === "coupe_quattro" || spec.chassisType === "hatch_205t16" || spec.chassisType === "hatch_delta");
    var spokeCount = isRaid ? 6 : (isHyper ? 5 : (isGt ? 10 : (isGroupBWheel ? 5 : 12)));
    var spokeLen = rimR * 0.74;
    var spokeThickY = isRaid ? 0.046 : (isGroupBWheel ? 0.056 : 0.022);
    // v5.122 — Llanta propia por auto: cantidad de rayos, estrella de 3 piezas con labio pulido y remaches
    var isStar3pc = rimCfg.style === "star3pc";
    if (rimCfg.spokes) spokeCount = Math.max(3, Math.min(20, Math.round(rimCfg.spokes)));
    if (isStar3pc) spokeThickY = rimR * 0.34;
    else if (rimCfg.spokes && rimCfg.spokes <= 6 && !isRaid) spokeThickY = 0.052;
    var rimLipMat = (rimCfg.lip !== undefined)
      ? new THREE.MeshStandardMaterial({ color: srgbToLin(rimCfg.lip), roughness: rimCfg.style === "star3pc" ? 0.22 : 0.14, metalness: rimCfg.style === "star3pc" ? 0.80 : 0.92, envMap: envMap, envMapIntensity: rimCfg.style === "star3pc" ? 0.95 : 1.1 })
      : rimMat;
    var rimStepMat = (rimCfg.stepColor !== undefined)
      ? new THREE.MeshStandardMaterial({ color: srgbToLin(rimCfg.stepColor), roughness: 0.30, metalness: 0.72, envMap: envMap, envMapIntensity: 0.75, side: THREE.DoubleSide })
      : rimInnerMat;
    var rimLugMat = (rimCfg.lugColor !== undefined)
      ? new THREE.MeshStandardMaterial({ color: srgbToLin(rimCfg.lugColor), roughness: 0.38, metalness: 0.65 })
      : chromeMat;
    var spokeGeo = new THREE.BoxGeometry(0.022, spokeLen, spokeThickY);
    var rearSpokeCount = (rimCfg.rearSpokes) ? Math.max(3, Math.min(20, Math.round(rimCfg.rearSpokes))) : spokeCount;
    var rearSpokeThickY = (rearSpokeCount !== spokeCount) ? (rearSpokeCount <= 6 && !isRaid ? 0.052 : 0.022) : spokeThickY;
    var rearSpokeGeo = (rearSpokeCount !== spokeCount) ? new THREE.BoxGeometry(0.022, spokeLen, rearSpokeThickY) : spokeGeo;
    var beadBoltGeo = new THREE.CylinderGeometry(0.008, 0.008, 0.016, 6);
    beadBoltGeo.rotateZ(Math.PI / 2);

    // v5.38 — Materiales y geometrías compartidas de suspensión y aro Turbofan (fuera del bucle de 4 ruedas!)
    var fanRingGeo = (spec.chassisType === "coupe_quattro")
      ? new THREE.TorusGeometry(rimR * 0.64, 0.014, isMobCar ? 5 : 8, isMobCar ? 14 : 24)
      : null;
    if (fanRingGeo) fanRingGeo.rotateY(Math.PI / 2);

    var suspTubeMat = null, shockSpringMat = null, suspLinkUnitGeo = null;
    if (!isMobCar) {
      suspTubeMat = new THREE.MeshStandardMaterial({ color: 0x262c36, roughness: 0.45, metalness: 0.72 });
      var springColHex = isRaid ? 0xe02828 : (spec.chassisType === "sedan_impreza" ? 0xe8b010 : 0xd82020);
      shockSpringMat = new THREE.MeshStandardMaterial({ color: srgbToLin(springColHex), roughness: 0.34, metalness: 0.36 });
      suspLinkUnitGeo = new THREE.CylinderGeometry(1.0, 1.0, 1.0, 8);
      suspLinkUnitGeo.rotateX(Math.PI / 2);
    }
    var _wDummy = new THREE.Object3D();
    var _wPivotMat = new THREE.Matrix4();
    var _wLocalMat = new THREE.Matrix4();

    var wheelVisuals = {};
    var wKeys = ["fl", "fr", "rl", "rr"];
    for (var w = 0; w < wKeys.length; w++) {
      var k = wKeys[w];
      var isLeft = (k === "fl" || k === "rl");
      var outSign = isLeft ? 1 : -1;
      var outX = outSign * (halfTW * 0.90);

      var pivot = new THREE.Group();
      // Pinza Brembo orientada delante/detrás del disco (no gira con la rueda!)
      var isFrontW = (k === "fl" || k === "fr");
      var calGroup = new THREE.Group();
      var calA = new THREE.Mesh(calMainGeo, caliperMat);
      calGroup.add(calA);
      if (calSubGeo) {
        var calB = new THREE.Mesh(calSubGeo, carbonMat);
        calB.position.x = outSign * 0.004;
        calGroup.add(calB);
      }
      calGroup.position.set(outX - outSign * 0.052, 0.02, isFrontW ? -discR * 0.62 : discR * 0.58);
      pivot.add(calGroup);

      var spin = new THREE.Group();
      var tire = new THREE.Mesh(tireBodyGeo, tireMat);
      tire.castShadow = !isShadowLite;
      spin.add(tire);

      // Flancos laterales con geometría orientada exacta (+X en cara izq, -X en cara der -> 100% alineados!)
      var sideOut = new THREE.Mesh(isLeft ? sideRingPosX : sideRingNegX, sidewallMat);
      sideOut.position.x = outSign * (halfTW * 0.978);
      spin.add(sideOut);
      if (!isEntryMob) {
        var sideIn = new THREE.Mesh(isLeft ? sideRingNegX : sideRingPosX, sidewallMat);
        sideIn.position.x = -outSign * (halfTW * 0.978);
        spin.add(sideIn);
      }

      // Barril interior profundo (DoubleSide) + núcleo oscuro sellado detrás del disco de freno
      var barrel = new THREE.Mesh(barrelGeo, rimInnerMat);
      var backPlate = new THREE.Mesh(backPlateGeo, alcantaraMat);
      backPlate.position.x = -outSign * (halfTW * 0.22);
      spin.add(barrel, backPlate);

      // Labios torneados de la llanta (efecto deep-dish!)
      var rimLip = new THREE.Mesh(rimLipOuterGeo, rimLipMat);
      rimLip.position.x = outX + outSign * 0.004;
      spin.add(rimLip);
      if (rimStepGeo) {
        var rimStep = new THREE.Mesh(rimStepGeo, rimStepMat);
        rimStep.position.x = outX - outSign * 0.022;
        spin.add(rimStep);
      }

      // Disco de freno metálico perforado visible detrás de los radios
      var disc = new THREE.Mesh(discGeo, isFrontW ? discMatFront : discMatRear);
      disc.position.x = outX - outSign * 0.052;
      spin.add(disc);

      // Buje central cóncavo + tapa central + 5 tuercas cromadas (InstancedMesh = 1 draw call!)
      var rimHub = new THREE.Mesh(rimHubGeo, rimMat);
      rimHub.position.x = outX - outSign * 0.018;
      var capLabel = (bodyDef && bodyDef.capText) || (rimCfg && rimCfg.capText);
      var capMatUse = carbonMat;
      if (capLabel && window.CMR.CarBodies && window.CMR.CarBodies.createCenterCapTexture) {
        if (!sharedTex["cap_" + capLabel]) {
          sharedTex["cap_" + capLabel] = window.CMR.CarBodies.createCenterCapTexture(
            capLabel, (bodyDef && bodyDef.capBg) || "#6e563b", (bodyDef && bodyDef.capFg) || "#14110e"
          );
          sharedTex["cap_" + capLabel].userData = { keepShared: true };
        }
        var capFaceMat = new THREE.MeshStandardMaterial({ map: sharedTex["cap_" + capLabel], roughness: 0.34, metalness: 0.65 });
        capMatUse = [carbonMat, capFaceMat, capFaceMat];
      }
      var rimCap = new THREE.Mesh(capGeo, capMatUse);
      rimCap.position.x = outX - outSign * 0.012;
      spin.add(rimHub, rimCap);

      if (!isEntryMob) {
        var lugInst = new THREE.InstancedMesh(lugGeo, rimLugMat, 5);
        for (var lg = 0; lg < 5; lg++) {
          var la = (lg / 5) * Math.PI * 2;
          _wDummy.position.set(outX - outSign * 0.002, Math.cos(la) * (rimR * 0.21), Math.sin(la) * (rimR * 0.21));
          _wDummy.rotation.set(0, 0, 0);
          _wDummy.scale.set(1, 1, 1);
          _wDummy.updateMatrix();
          lugInst.setMatrixAt(lg, _wDummy.matrix);
        }
        lugInst.instanceMatrix.needsUpdate = true;
        spin.add(lugInst);
      }

      // Radios 3D inclinados hacia el centro en 1 solo InstancedMesh por rueda (soporta rearSpokes distinto!)
      var spCntUse = isFrontW ? spokeCount : rearSpokeCount;
      var spGeoUse = isFrontW ? spokeGeo : rearSpokeGeo;
      var spokeInst = new THREE.InstancedMesh(spGeoUse, rimMat, spCntUse);
      for (var sp = 0; sp < spCntUse; sp++) {
        var ang = (sp / spCntUse) * Math.PI * 2;
        _wPivotMat.makeRotationX(ang);
        _wDummy.position.set(outX - outSign * 0.014, rimR * 0.54, 0);
        _wDummy.rotation.set(0, 0, outSign * 0.10);
        _wDummy.scale.set(1, 1, 1);
        _wDummy.updateMatrix();
        _wLocalMat.multiplyMatrices(_wPivotMat, _wDummy.matrix);
        spokeInst.setMatrixAt(sp, _wLocalMat);
      }
      spokeInst.instanceMatrix.needsUpdate = true;
      spin.add(spokeInst);

      // Aro Turbofan en Quattro S1 o anillo Beadlock con pernos en Pajero Dakar (InstancedMesh!)
      if (fanRingGeo) {
        var fanRing = new THREE.Mesh(fanRingGeo, rimMat);
        fanRing.position.x = outX - outSign * 0.006;
        spin.add(fanRing);
      } else if ((isRaid || isStar3pc) && !isEntryMob) {
        var boltN = rimCfg.boltCount || (isStar3pc ? 24 : 12);
        var boltRad = rimR * (isStar3pc ? 0.86 : 0.94);
        var boltMatUse = (bodyDef && bodyDef.boltColor !== undefined)
          ? new THREE.MeshStandardMaterial({ color: srgbToLin(bodyDef.boltColor), roughness: 0.38, metalness: 0.70 })
          : chromeMat;
        var boltInst = new THREE.InstancedMesh(beadBoltGeo, boltMatUse, boltN);
        for (var bb = 0; bb < boltN; bb++) {
          var ba = (bb / boltN) * Math.PI * 2;
          _wDummy.position.set(outX + outSign * (isStar3pc ? 0.002 : 0.012), Math.cos(ba) * boltRad, Math.sin(ba) * boltRad);
          _wDummy.rotation.set(0, 0, 0);
          _wDummy.scale.set(1, 1, 1);
          _wDummy.updateMatrix();
          boltInst.setMatrixAt(bb, _wDummy.matrix);
        }
        boltInst.instanceMatrix.needsUpdate = true;
        spin.add(boltInst);
      }

      pivot.add(spin);
      chassisGroup.add(pivot);

      // 7B. BRAZOS DE SUSPENSIÓN 3D (en móvil se omiten los 24 cilindros internos ocultos para ahorrar 24 draw calls + 24 lookAt/frame!)
      var suspLinksObj = null;
      if (!isMobCar && suspLinkUnitGeo) {
        var makeLink = function (radius, mat) {
          var m = new THREE.Mesh(suspLinkUnitGeo, mat);
          m.userData.linkR = radius;
          return m;
        };
        var armLowerF = makeLink(isRaid ? 0.028 : 0.022, suspTubeMat);
        var armLowerR = makeLink(isRaid ? 0.028 : 0.022, suspTubeMat);
        var armUpper  = makeLink(isRaid ? 0.022 : 0.017, suspTubeMat);
        var driveAxle = makeLink(isRaid ? 0.032 : 0.024, alcantaraMat);
        var shockRod  = makeLink(isRaid ? 0.022 : 0.017, chromeMat);
        var shockCoil = makeLink(isRaid ? 0.052 : 0.042, shockSpringMat);
        chassisGroup.add(armLowerF, armLowerR, armUpper, driveAxle, shockRod, shockCoil);
        suspLinksObj = {
          armLowerF: armLowerF, armLowerR: armLowerR, armUpper: armUpper,
          driveAxle: driveAxle, shockRod: shockRod, shockCoil: shockCoil
        };
      }

      wheelVisuals[k] = {
        pivot: pivot, spin: spin, isLeft: isLeft, outSign: outSign,
        suspLinks: suspLinksObj
      };
    }

    var _sA = new THREE.Vector3(), _sB = new THREE.Vector3(), _sMid = new THREE.Vector3(), _sDir = new THREE.Vector3(), _sZAxis = new THREE.Vector3(0, 0, 1);
    function positionSuspLink(mesh, ax, ay, az, bx, by, bz, lenFrac) {
      _sA.set(ax, ay, az);
      _sB.set(bx, by, bz);
      _sDir.subVectors(_sB, _sA);
      var d = _sDir.length();
      if (d < 0.01) return;
      _sDir.divideScalar(d);
      var lr = (mesh.userData && mesh.userData.linkR) ? mesh.userData.linkR : 0.022;
      if (lenFrac !== undefined && lenFrac < 1.0) {
        _sMid.lerpVectors(_sA, _sB, lenFrac * 0.5);
        mesh.position.copy(_sMid);
        mesh.quaternion.setFromUnitVectors(_sZAxis, _sDir);
        mesh.scale.set(lr, lr, d * lenFrac);
      } else {
        _sMid.addVectors(_sA, _sB).multiplyScalar(0.5);
        mesh.position.copy(_sMid);
        mesh.quaternion.setFromUnitVectors(_sZAxis, _sDir);
        mesh.scale.set(lr, lr, d);
      }
    }

    // --------------------------------------------------------
    // 8. Humo de motor, Luces (sin ocultar geometría!) y Daños
    // --------------------------------------------------------
    var smokePool = [];
    if (!isAiCar) {
      var smokeGeo = new THREE.SphereGeometry(0.22, 6, 5);
      for (var sm = 0; sm < 16; sm++) {
        var smMat = new THREE.MeshBasicMaterial({ color: 0x3a3d42, transparent: true, opacity: 0, depthWrite: false });
        var smMesh = new THREE.Mesh(smokeGeo, smMat);
        smMesh.visible = false;
        bodyGroup.add(smMesh);
        smokePool.push({ mesh: smMesh, life: 0, maxLife: 0.8 });
      }
    }
    var smokeIdx = 0, smokeTimer = 0, brakeHeatF = 0, brakeHeatR = 0, wiperPhase = 0, curWiperSweep = 0, lastVisTimeMs = 0;
    var lightPodOn = false;
    var frontDamageNorm = 0;
    var dmgSnap = { engine: 100, zones: { front: 0, rear: 0, left: 0, right: 0 }, headlights: { left: 100, right: 100 } };
    var dmgRattleT = 0;

    var hlStateL = 1.0, hlStateR = 1.0; // 1 = OK, 0.5 = parpadeando, 0 = roto
    function updateLightIntensities(flickerSeed) {
      var hl = dmgSnap.headlights || { left: 100, right: 100 };
      var lHp = (hl.left !== undefined) ? hl.left : (100 - frontDamageNorm * 100);
      var rHp = (hl.right !== undefined) ? hl.right : (100 - frontDamageNorm * 100);

      var flkT = flickerSeed || 0;
      var lFlicker = (lHp >= 30 && lHp < 70) ? (Math.sin(flkT * 29.0) * Math.cos(flkT * 17.0) > -0.15 ? 1.0 : 0.08) : 1.0;
      var rFlicker = (rHp >= 30 && rHp < 70) ? (Math.sin(flkT * 23.0 + 1.4) * Math.cos(flkT * 19.0) > -0.15 ? 1.0 : 0.08) : 1.0;

      hlStateL = (lHp < 30) ? 0.0 : lFlicker;
      hlStateR = (rHp < 30) ? 0.0 : rFlicker;

      // Apagados: lentes reflectantes; Rotos: vidrio oscuro apagado; Parpadeando: flicker eléctrico!
      headMatL.emissiveIntensity = (lHp < 30) ? 0.0 : (lightPodOn ? (2.4 * hlStateL) : (0.12 * hlStateL));
      headMatR.emissiveIntensity = (rHp < 30) ? 0.0 : (lightPodOn ? (2.4 * hlStateR) : (0.12 * hlStateR));
      headMatL.color.setHex(lHp < 30 ? 0x1b1e24 : 0xffffff);
      headMatR.color.setHex(rHp < 30 ? 0x1b1e24 : 0xffffff);
      podLampMat.emissiveIntensity = lightPodOn ? 2.8 : 0.0;

      for (var i = 0; i < podFlares.length; i++) {
        podFlares[i].visible = lightPodOn;
      }

      var avgHl = 0.5 * (hlStateL + hlStateR);
      var lampScale = 0.28 + 0.72 * avgHl;
      if (mainSpot) {
        mainSpot.intensity = lightPodOn ? (hlProf.spotInt * lampScale) : 0.0;
        var ctxSp = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var isP2Sp = !!(ctxSp && ctxSp.carVisual2 && ctxSp.carVisual2.root === root);
        var isStudioSp = !!(ctxSp && ctxSp.carVisual && ctxSp.carVisual.root !== root && !isP2Sp);
        var isSplitSp = !!(ctxSp && ctxSp.isSplitScreen && ctxSp.isSplitScreen());
        var shCfgSp = (window.CMR.VisualFX && window.CMR.VisualFX.getShadowConfig)
          ? window.CMR.VisualFX.getShadowConfig()
          : { enabled: false, headlightShadow: false, headlightMapSize: 512, headlightFar: 85, level: "OFF" };
        var wantSpotSh = !!(!isAiCar && !isP2Sp && !isStudioSp && !isSplitSp && shCfgSp.enabled && shCfgSp.headlightShadow && lightPodOn && mainSpot.intensity > 0.15);
        if (wantSpotSh) {
          var tgtSz = shCfgSp.headlightMapSize || 512;
          if (mainSpot.shadow.mapSize.width !== tgtSz) {
            if (mainSpot.shadow.map) { mainSpot.shadow.map.dispose(); mainSpot.shadow.map = null; }
            mainSpot.shadow.mapSize.set(tgtSz, tgtSz);
          }
          var tgtFar = shCfgSp.headlightFar || 115;
          if (mainSpot.shadow.camera.far !== tgtFar) {
            mainSpot.shadow.camera.far = tgtFar;
            mainSpot.shadow.camera.updateProjectionMatrix();
          }
          mainSpot.shadow.bias = (shCfgSp.level === "HIGH") ? -0.0004 : -0.0005;
          mainSpot.shadow.normalBias = (shCfgSp.level === "HIGH") ? 0.03 : 0.04;
        }
        if (mainSpot.castShadow !== wantSpotSh) {
          mainSpot.castShadow = wantSpotSh;
          if (ctxSp && ctxSp.renderer && ctxSp.renderer.shadowMap) ctxSp.renderer.shadowMap.needsUpdate = true;
        }
      }
      if (lowBeamGlow) lowBeamGlow.intensity = lightPodOn ? (hlProf.lowInt * avgHl) : 0.0;
    }

    function setLightPod(enabled) {
      lightPodOn = !!enabled;
      podGroup.visible = hasLightPod;
      updateLightIntensities();
      // Sincronizar al instante haces volumétricos y luces traseras (clave en Modo Foto congelado)
      var ctxLp = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var isP2Lp = !!(ctxLp && ctxLp.carVisual2 && ctxLp.carVisual2.root === root);
      var rigLp = isP2Lp ? (ctxLp && ctxLp.camRig2) : (ctxLp && ctxLp.camRig);
      var inPhotoLp = !!(ctxLp && ctxLp.isPhotoMode && ctxLp.isPhotoMode());
      var camIdLp = (rigLp && rigLp.getMode && !inPhotoLp) ? rigLp.getMode().id : "chase";
      var inCockLp = (camIdLp === "cockpit");
      var wLp = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
      var bAtmo = (wLp && wLp.time === "night") ? 1.0 : ((wLp && (wLp.precip !== "none" || wLp.cond === "fog" || wLp.time === "sunset")) ? 0.48 : 0.0);
      var showB = lightPodOn && bAtmo > 0.05 && !inCockLp;
      if (volBeamsGroup) {
        volBeamsGroup.visible = showB;
        if (showB) {
          var isHoodLp = (camIdLp === "hood");
          beamMainL.visible = (hlStateL > 0.2);
          beamMainR.visible = (hlStateR > 0.2);
          var auxOnLp = hasAuxBeams && !isHoodLp;
          beamPodL.visible = auxOnLp;
          beamPodR.visible = auxOnLp;
          volBeamMatMain.opacity = 0.24 * bAtmo * (isHoodLp ? 0.12 : hlProf.beamOp);
          volBeamMatPod.opacity = auxOnLp ? (0.22 * bAtmo * hlProf.podOp) : 0.0;
        }
      }
      if (brakeMat) brakeMat.emissiveIntensity = lightPodOn ? 1.15 : 0.28;
      if (brakeGlow) brakeGlow.intensity = lightPodOn ? 0.22 : 0.0;
      if (tailFlareMat && tailFlares) {
        var tfOn = lightPodOn && !inCockLp;
        tailFlareMat.opacity = tfOn ? 0.44 : 0.0;
        for (var tfi3 = 0; tfi3 < tailFlares.length; tfi3++) {
          tailFlares[tfi3].visible = tfOn;
          if (tfOn) tailFlares[tfi3].scale.set(0.68, 0.34, 1);
        }
      }
    }

    var detachedParts = {};
    function getDetachableNode(partKey) {
      if (partKey === "frontBumper") return parts.frontBumper;
      if (partKey === "rearBumper")  return parts.rearBumper;
      if (partKey === "hood")        return parts.hood;
      if (partKey === "wing")        return parts.wing;
      if (partKey === "leftPanel")   return parts.leftPanel;
      if (partKey === "rightPanel")  return parts.rightPanel;
      if (partKey === "mirrorL")     return (typeof mirL !== "undefined") ? mirL : null;
      if (partKey === "mirrorR")     return (typeof mirR !== "undefined") ? mirR : null;
      if (partKey === "wheelFL")     return wheelVisuals.fl ? wheelVisuals.fl.spin : null;
      if (partKey === "wheelFR")     return wheelVisuals.fr ? wheelVisuals.fr.spin : null;
      if (partKey === "wheelRL")     return wheelVisuals.rl ? wheelVisuals.rl.spin : null;
      if (partKey === "wheelRR")     return wheelVisuals.rr ? wheelVisuals.rr.spin : null;
      return null;
    }

    function cloneWithoutLights(src) {
      if (!src || src.isLight || src.isCamera) return null;
      var copy;
      if (src.isInstancedMesh) {
        copy = new THREE.InstancedMesh(src.geometry, src.material, src.count);
        copy.instanceMatrix.copy(src.instanceMatrix);
      } else if (src.isMesh) {
        copy = new THREE.Mesh(src.geometry, src.material);
      } else {
        copy = new THREE.Group();
      }
      copy.position.copy(src.position);
      copy.quaternion.copy(src.quaternion);
      copy.scale.copy(src.scale);
      copy.castShadow = false;
      copy.receiveShadow = false;
      for (var ci = 0; ci < src.children.length; ci++) {
        var chCopy = cloneWithoutLights(src.children[ci]);
        if (chCopy) copy.add(chCopy);
      }
      return copy;
    }

    var _detPos = new THREE.Vector3();
    var _detQuat = new THREE.Quaternion();
    var _detScale = new THREE.Vector3();
    function detachPart(partKey, targetScene) {
      if (detachedParts[partKey]) return null;
      var node = getDetachableNode(partKey);
      if (!node || !node.visible) return null;
      node.updateWorldMatrix(true, false);
      node.matrixWorld.decompose(_detPos, _detQuat, _detScale);
      detachedParts[partKey] = true;
      var debris = null;
      if (targetScene) {
        debris = cloneWithoutLights(node);
        if (debris) {
          debris.position.copy(_detPos);
          debris.quaternion.copy(_detQuat);
          debris.scale.copy(_detScale);
          debris.visible = true;
          targetScene.add(debris);
        }
      }
      node.visible = false;
      return debris;
    }

    function setDetachedState(map) {
      if (!map) return;
      var keys = ["frontBumper", "rearBumper", "hood", "wing", "leftPanel", "rightPanel", "mirrorL", "mirrorR", "wheelFL", "wheelFR", "wheelRL", "wheelRR"];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var isDet = !!map[k];
        detachedParts[k] = isDet;
        var node = getDetachableNode(k);
        if (node) node.visible = !isDet;
      }
    }

    function applyDamageVisuals(dmg) {
      dmgSnap = dmg;
      var fD = Math.min(1, dmg.zones.front / 100);
      var rD = Math.min(1, dmg.zones.rear / 100);
      var lD = Math.min(1, dmg.zones.left / 100);
      var rtD = Math.min(1, dmg.zones.right / 100);
      var mnt = (dmg && dmg.advMounts) ? dmg.advMounts : null;
      var fbSag = (mnt && mnt.frontBumper < 60) ? ((60 - mnt.frontBumper) / 60) * 0.08 : 0;
      var rbSag = (mnt && mnt.rearBumper < 60) ? ((60 - mnt.rearBumper) / 60) * 0.08 : 0;
      var hdPop = (mnt && mnt.hood < 60) ? ((60 - mnt.hood) / 60) * 0.09 : 0;
      frontDamageNorm = fD;

      if (!detachedParts.frontBumper) {
        parts.frontBumper.position.set(fD * 0.05, -fD * 0.06 - fbSag, -fD * 0.12);
        parts.frontBumper.rotation.set(fD * 0.07 + fbSag * 0.8, fD * 0.04, -fD * 0.06 - fbSag * 1.1);
      }
      if (!detachedParts.hood) {
        parts.hood.position.set(0, fD * 0.015 + hdPop * 0.4, -fD * 0.02);
        parts.hood.rotation.set(-fD * 0.045 - hdPop * 1.6, 0, fD * 0.03);
      }
      podGroup.position.set(fD * 0.02, podY - 0.08 - fD * 0.015, podZ - fD * 0.03);
      podGroup.rotation.set(fD * 0.06, fD * 0.04, -fD * 0.05);

      if (!detachedParts.rearBumper) {
        parts.rearBumper.position.set(-rD * 0.05, -rD * 0.06 - rbSag, rD * 0.12);
        parts.rearBumper.rotation.set(-rD * 0.06 - rbSag * 0.8, 0, rD * 0.06 + rbSag * 1.1);
      }
      if (!detachedParts.wing) {
        parts.wing.visible = true;
        parts.wing.rotation.z = rD * 0.16;
      } else {
        parts.wing.visible = false;
      }

      if (!detachedParts.leftPanel)  parts.leftPanel.position.x = -lD * 0.07;
      if (!detachedParts.rightPanel) parts.rightPanel.position.x = rtD * 0.07;
      if (dmg && dmg.advDetached) setDetachedState(dmg.advDetached);
      updateLightIntensities();
    }

    // --------------------------------------------------------
    // 8B. SISTEMA DE SUCIEDAD & BARRO / NIEVE PROGRESIVA
    //     Acumula barro marrón (GRAVA / FUERA DE PISTA) o nieve blanca
    //     (NIEVE) en bajos, guardabarros, paragolpes y luneta trasera!
    // --------------------------------------------------------
    var mudLevel = 0.0;
    var snowLevel = 0.0;
    var lastDrawnMud = -1;
    var lastDrawnSnow = -1;
    var dirtRedrawQueue = 0; // 0=idle, 1=sideTex, 2=topTex, 3=glassTex (escalonado en 3 cuadros -> 0 tirones!)
    var dirtCooldown = 0.0;
    var queuedDirtTotal = 0.0;
    var queuedSnowShare = 0.0;

    // Patrón determinista precalculado de salpicaduras (evita flicker entre actualizaciones!)
    var dirtBlobs = [];
    for (var db = 0; db < 140; db++) {
      var s1 = Math.sin(db * 12.9898) * 43758.5453; s1 -= Math.floor(s1);
      var s2 = Math.sin(db * 78.233 + 1.7) * 43758.5453; s2 -= Math.floor(s2);
      var s3 = Math.sin(db * 39.425 + 4.1) * 43758.5453; s3 -= Math.floor(s3);
      var s4 = Math.sin(db * 91.173 + 2.3) * 43758.5453; s4 -= Math.floor(s4);
      dirtBlobs.push({ u: s1, v: s2, r: s3, t: s4 });
    }

    var _mudCol  = new THREE.Color(0x5a4027);
    var _snowCol = new THREE.Color(0xe3edf7);

    function redrawDirtPhase(phase, totalDirt, snowShare) {
      if (isAiCar || !sideWorkCtx || !topWorkCtx || !glassWorkCtx) return;
      var cr = Math.round(92 * (1 - snowShare) + 234 * snowShare);
      var cg = Math.round(64 * (1 - snowShare) + 242 * snowShare);
      var cb = Math.round(38 * (1 - snowShare) + 250 * snowShare);
      var dr = Math.round(62 * (1 - snowShare) + 206 * snowShare);
      var dg = Math.round(42 * (1 - snowShare) + 220 * snowShare);
      var db2 = Math.round(24 * (1 - snowShare) + 236 * snowShare);

      if (phase === 1) {
        var sW = sideWorkCanvas.width, sH = sideWorkCanvas.height;
        var sSc = sW / 1024;
        sideWorkCtx.drawImage(sideCleanCanvas, 0, 0);
        if (totalDirt > 0.01) {
          var gSide = sideWorkCtx.createLinearGradient(0, sH, 0, sH * 0.46);
          gSide.addColorStop(0.0, "rgba(" + cr + "," + cg + "," + cb + "," + (totalDirt * 0.86).toFixed(2) + ")");
          gSide.addColorStop(0.55, "rgba(" + cr + "," + cg + "," + cb + "," + (totalDirt * 0.42).toFixed(2) + ")");
          gSide.addColorStop(1.0, "rgba(" + cr + "," + cg + "," + cb + ",0.0)");
          sideWorkCtx.fillStyle = gSide;
          sideWorkCtx.fillRect(0, sH * 0.46, sW, sH * 0.54);

          var colLight = "rgba(" + cr + "," + cg + "," + cb + "," + (0.28 + totalDirt * 0.44).toFixed(2) + ")";
          var colDark  = "rgba(" + dr + "," + dg + "," + db2 + "," + (0.24 + totalDirt * 0.38).toFixed(2) + ")";
          var activeCount = Math.floor(Math.min(isMobCar ? 40 : 72, dirtBlobs.length) * totalDirt);
          for (var i = 0; i < activeCount; i++) {
            var bl = dirtBlobs[i];
            var sx = bl.u * sW;
            var nearArch = (Math.abs(bl.u - 0.28) < 0.12 || Math.abs(bl.u - 0.72) < 0.12);
            var sy = sH - Math.pow(bl.v, nearArch ? 1.45 : 2.35) * sH * (nearArch ? 0.64 : 0.45);
            var rad = (4 + bl.r * 16) * (0.55 + totalDirt * 0.65) * sSc;
            sideWorkCtx.fillStyle = (bl.t > 0.45) ? colLight : colDark;
            sideWorkCtx.fillRect(sx - rad * 1.2, sy - rad * 0.55, rad * 2.4, rad * 1.1);
          }
        }
        sideTex.needsUpdate = true;
      } else if (phase === 2) {
        var tW = topWorkCanvas.width, tH = topWorkCanvas.height;
        var tSc = tW / 512;
        topWorkCtx.drawImage(topCleanCanvas, 0, 0);
        if (totalDirt > 0.01) {
          var gRear = topWorkCtx.createLinearGradient(0, 0, 0, tH * 0.29);
          gRear.addColorStop(0.0, "rgba(" + cr + "," + cg + "," + cb + "," + (totalDirt * 0.78).toFixed(2) + ")");
          gRear.addColorStop(1.0, "rgba(" + cr + "," + cg + "," + cb + ",0.0)");
          topWorkCtx.fillStyle = gRear;
          topWorkCtx.fillRect(0, 0, tW, tH * 0.29);

          var gFront = topWorkCtx.createLinearGradient(0, tH, 0, tH * 0.77);
          gFront.addColorStop(0.0, "rgba(" + cr + "," + cg + "," + cb + "," + (totalDirt * 0.58).toFixed(2) + ")");
          gFront.addColorStop(1.0, "rgba(" + cr + "," + cg + "," + cb + ",0.0)");
          topWorkCtx.fillStyle = gFront;
          topWorkCtx.fillRect(0, tH * 0.77, tW, tH * 0.23);

          var nTop = Math.floor((isMobCar ? 26 : 48) * totalDirt);
          topWorkCtx.fillStyle = "rgba(" + dr + "," + dg + "," + db2 + "," + (0.25 + totalDirt * 0.40).toFixed(2) + ")";
          for (var j = 0; j < nTop; j++) {
            var tb = dirtBlobs[j];
            var tx = tb.u * tW;
            var ty = (j % 2 === 0) ? (tb.v * tH * 0.28) : (tH - tb.v * tH * 0.24);
            var tr = (3 + tb.r * 11) * (0.6 + totalDirt * 0.5) * tSc;
            topWorkCtx.fillRect(tx - tr, ty - tr * 0.8, tr * 2.0, tr * 1.6);
          }
        }
        topTex.needsUpdate = true;
      } else if (phase === 3) {
        var gW = glassWorkCanvas.width, gH = glassWorkCanvas.height;
        glassWorkCtx.fillStyle = "#0b121e";
        glassWorkCtx.fillRect(0, 0, gW, gH);
        if (totalDirt > 0.02) {
          var gGlass = glassWorkCtx.createLinearGradient(0, 0, 0, gH * 0.5);
          gGlass.addColorStop(0.0, "rgba(" + cr + "," + cg + "," + cb + "," + (totalDirt * 0.72).toFixed(2) + ")");
          gGlass.addColorStop(1.0, "rgba(" + cr + "," + cg + "," + cb + ",0.0)");
          glassWorkCtx.fillStyle = gGlass;
          glassWorkCtx.fillRect(0, 0, gW, gH * 0.5);

          glassWorkCtx.fillStyle = "rgba(" + cr + "," + cg + "," + cb + "," + (totalDirt * 0.36).toFixed(2) + ")";
          glassWorkCtx.fillRect(0, gH * 0.64, gW, gH * 0.36);
          glassWorkCtx.fillStyle = "#0b121e";
          glassWorkCtx.beginPath(); glassWorkCtx.arc(gW * 0.34, gH * 0.98, gW * 0.265, Math.PI, 0); glassWorkCtx.fill();
          glassWorkCtx.beginPath(); glassWorkCtx.arc(gW * 0.695, gH * 0.98, gW * 0.265, Math.PI, 0); glassWorkCtx.fill();
        }
        glassDynTex.needsUpdate = true;

        sideMat.roughness = 0.25 + totalDirt * 0.54;
        topMat.roughness  = 0.23 + totalDirt * 0.48;
        paintMat.roughness = 0.23 + totalDirt * 0.50;
        secMat.roughness   = 0.27 + totalDirt * 0.50;
        glassMat.roughness = 0.10 + totalDirt * 0.42;
        glassMat.opacity   = 0.48 + totalDirt * 0.34;

        var tintTarget = snowShare > 0.5 ? _snowCol : _mudCol;
        paintMat.color.copy(basePaintColor).lerp(tintTarget, totalDirt * 0.28);
        secMat.color.copy(baseSecColor).lerp(tintTarget, totalDirt * 0.38);
      }
    }

    function scheduleDirtRedraw(immediate) {
      queuedDirtTotal = Math.min(1.0, mudLevel + snowLevel);
      queuedSnowShare = queuedDirtTotal > 0.001 ? (snowLevel / (mudLevel + snowLevel + 1e-4)) : 0.0;
      lastDrawnMud = mudLevel;
      lastDrawnSnow = snowLevel;
      if (immediate) {
        redrawDirtPhase(1, queuedDirtTotal, queuedSnowShare);
        redrawDirtPhase(2, queuedDirtTotal, queuedSnowShare);
        redrawDirtPhase(3, queuedDirtTotal, queuedSnowShare);
        dirtRedrawQueue = 0;
      } else if (dirtRedrawQueue === 0) {
        dirtRedrawQueue = 1;
      }
    }

    function redrawDirtTextures() {
      scheduleDirtRedraw(true);
    }

    // v5.27 — Escalonamiento en 3 frames + paso optimizado para CERO micro-tirones al acelerar (Web y Móvil!)
    function dirtRedrawStep() {
      if (window.CMR.Perf && window.CMR.Perf.isLite && window.CMR.Perf.isLite()) return 0.26;
      if (window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile()) return 0.22;
      return 0.12;
    }

    function cleanDirt() {
      if (isAiCar) return;
      mudLevel = 0.0;
      snowLevel = 0.0;
      if (lastDrawnMud !== 0 || lastDrawnSnow !== 0) {
        redrawDirtTextures();
      }
    }

    function accumulateDirt(phys, dt, wId) {
      if (isAiCar) return;
      // Procesar 1 sola textura pendiente por cuadro si hay actualización en cola (0 tirones!)
      if (dirtRedrawQueue > 0) {
        redrawDirtPhase(dirtRedrawQueue, queuedDirtTotal, queuedSnowShare);
        dirtRedrawQueue = (dirtRedrawQueue < 3) ? (dirtRedrawQueue + 1) : 0;
      }
      if (dirtCooldown > 0) dirtCooldown -= dt;
      if (!phys || !phys.grounded || phys.speedMs < 2.0) return;

      // Vado de agua limpia parcialmente el barro acumulado en la carrocería!
      if (phys.inFord && phys.fordDepth > 0.06) {
        var washRate = (0.28 + Math.min(0.65, phys.speedMs * 0.022)) * phys.fordDepth;
        mudLevel = Math.max(0.08 * mudLevel, mudLevel - washRate * dt);
        snowLevel = Math.max(0.0, snowLevel - washRate * 1.4 * dt);
        if (dirtCooldown <= 0 && (Math.abs(mudLevel - lastDrawnMud) >= dirtRedrawStep() || Math.abs(snowLevel - lastDrawnSnow) >= dirtRedrawStep())) {
          dirtCooldown = 1.25;
          scheduleDirtRedraw(false);
        }
        return;
      }
      if (phys.inBridge) return;
      var surfId = phys.surface ? phys.surface.id : "gravel";
      var slipBoost = 1.0 + Math.min(2.2, Math.abs(phys.slipAngleDeg || 0) * 0.10);
      var distStep = phys.speedMs * dt;

      if (phys.inPuddle && phys.puddleDepth > 0.025) {
        if (phys.puddleType === "mud") {
          mudLevel = Math.min(1.0, mudLevel + dt * (0.30 + phys.speedMs * 0.015));
          snowLevel = Math.max(0.0, snowLevel - dt * 0.35);
        } else {
          mudLevel = Math.max(0.12 * mudLevel, mudLevel - dt * (0.14 + phys.speedMs * 0.006));
        }
      }
      if (surfId === "gravel") {
        var _wD = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
        var _isWetD = _wD ? (_wD.surfaceMode === "rain") : (wId === "rain");
        mudLevel = Math.min(1.0, mudLevel + distStep * 0.00055 * slipBoost * (_isWetD ? 2.4 : 1.0));
        snowLevel = Math.max(0.0, snowLevel - distStep * 0.00025);
      } else if (surfId === "grass") {
        // FUERA DE PISTA embarra el auto muy rápido!
        mudLevel = Math.min(1.0, mudLevel + distStep * 0.00165 * slipBoost);
        snowLevel = Math.max(0.0, snowLevel - distStep * 0.0003);
      } else if (surfId === "snow") {
        snowLevel = Math.min(1.0, snowLevel + distStep * 0.00062 * slipBoost);
        mudLevel = Math.max(0.0, mudLevel - distStep * 0.00025);
      } else if (surfId === "tarmac" && (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent && window.CMR.WeatherSystem.getCurrent().surfaceMode === "rain")) {
        // La lluvia en asfalto limpia gradualmente un poco del polvo/barro
        mudLevel = Math.max(0.0, mudLevel - distStep * 0.00018);
      }
      if (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent && window.CMR.WeatherSystem.getCurrent().surfaceMode === "snow") {
        snowLevel = Math.min(1.0, snowLevel + distStep * 0.00068 * slipBoost);
        mudLevel = Math.max(0.0, mudLevel - distStep * 0.00020);
      }

      if (dirtCooldown <= 0 && (Math.abs(mudLevel - lastDrawnMud) >= dirtRedrawStep() || Math.abs(snowLevel - lastDrawnSnow) >= dirtRedrawStep())) {
        dirtCooldown = 1.45;
        scheduleDirtRedraw(false);
      }
    }

    function resetVisualDamage() {
      detachedParts = {};
      var detKeys = ["frontBumper", "rearBumper", "hood", "wing", "leftPanel", "rightPanel", "mirrorL", "mirrorR", "wheelFL", "wheelFR", "wheelRL", "wheelRR"];
      for (var dk = 0; dk < detKeys.length; dk++) {
        var dn = getDetachableNode(detKeys[dk]);
        if (dn) dn.visible = true;
      }
      parts.frontBumper.position.set(0, 0, 0); parts.frontBumper.rotation.set(0, 0, 0);
      parts.hood.position.set(0, 0, 0); parts.hood.rotation.set(0, 0, 0);
      podGroup.position.set(0, podY - 0.08, podZ); podGroup.rotation.set(0, 0, 0);
      parts.rearBumper.position.set(0, 0, 0); parts.rearBumper.rotation.set(0, 0, 0);
      parts.wing.visible = true; parts.wing.rotation.set(0, 0, 0);
      parts.leftPanel.position.set(0, 0, 0); parts.rightPanel.position.set(0, 0, 0);
      frontDamageNorm = 0;
      dmgSnap = { engine: 100, zones: { front: 0, rear: 0, left: 0, right: 0 }, headlights: { left: 100, right: 100 } };
      cleanDirt();
      updateLightIntensities();
    }



    var aiShadowMeshes = [], aiShadowsOn = false;
    var aiBaseBodyY = bodyGroup.position.y;
    var aiChassisY = 0.62;
    if (isAiCar) {
      var hwAi = (spec.trackWidth || 1.88) * 0.5;
      var hbAi = (spec.wheelbase || 2.74) * 0.5;
      var ayAi = (spec.suspAttachY !== undefined) ? spec.suspAttachY : -0.02;
      var restAi = (spec.suspRestLen !== undefined) ? spec.suspRestLen : 0.39;
      var sagAi = stanceV2 ? stanceV2.sag : Math.min((spec.suspMaxTravel || 0.20) * 0.55, 0.13);
      var hubYAi = ayAi - (restAi - sagAi);
      aiChassisY = Rw - hubYAi;
      chassisGroup.position.set(0, aiChassisY, 0);
      if (wheelVisuals.fl) wheelVisuals.fl.pivot.position.set( hwAi, hubYAi,  hbAi);
      if (wheelVisuals.fr) wheelVisuals.fr.pivot.position.set(-hwAi, hubYAi,  hbAi);
      if (wheelVisuals.rl) wheelVisuals.rl.pivot.position.set( hwAi, hubYAi, -hbAi);
      if (wheelVisuals.rr) wheelVisuals.rr.pivot.position.set(-hwAi, hubYAi, -hbAi);
      root.rotation.order = "YXZ";
      bodyGroup.rotation.order = "YXZ";
      if (volBeamsGroup) volBeamsGroup.visible = false;
      // v5.121 — Sombras de la carrocería principal: se encienden por cercanía al jugador
      // (CircuitAI.setAiShadows) para mantener 60 FPS. En móvil quedan siempre apagadas.
      root.traverse(function (o) {
        if (!o.isMesh) return;
        if (!isShadowLite && o.castShadow && o.geometry) {
          if (!o.geometry.boundingSphere) { try { o.geometry.computeBoundingSphere(); } catch (eBs) {} }
          var bsR = o.geometry.boundingSphere ? o.geometry.boundingSphere.radius : 0;
          if (bsR >= 0.30) aiShadowMeshes.push(o);
        }
        o.castShadow = false;
        if (isShadowLite) o.receiveShadow = false;
      });
    }

    function setAiShadows(on) {
      var v = !!on && !isShadowLite;
      if (v === aiShadowsOn) return;
      aiShadowsOn = v;
      for (var si = 0; si < aiShadowMeshes.length; si++) aiShadowMeshes[si].castShadow = v;
    }

    function updateAi(x, y, z, pitch, yaw, roll, bodyPitch, steerAngle, spinAngle, isNight, isDim, braking) {
      root.position.set(x, y, z);
      root.rotation.set(pitch, yaw, 0);
      bodyGroup.position.y = aiBaseBodyY;
      bodyGroup.rotation.set(bodyPitch, 0, roll);
      if (wheelVisuals.fl) { wheelVisuals.fl.pivot.rotation.y = steerAngle; wheelVisuals.fl.spin.rotation.x = spinAngle; }
      if (wheelVisuals.fr) { wheelVisuals.fr.pivot.rotation.y = steerAngle; wheelVisuals.fr.spin.rotation.x = spinAngle; }
      if (wheelVisuals.rl) { wheelVisuals.rl.spin.rotation.x = spinAngle; }
      if (wheelVisuals.rr) { wheelVisuals.rr.spin.rotation.x = spinAngle; }
      var lightsOn = !!(isNight || isDim);
      // v5.121 — Misma intensidad de ópticas que el jugador (2.4 encendidas / 0.12 apagadas)
      headMatL.emissiveIntensity = lightsOn ? 2.4 : 0.12;
      headMatR.emissiveIntensity = lightsOn ? 2.4 : 0.12;
      if (aiHeadFlareMat) {
        aiHeadFlareMat.opacity = isNight ? 0.96 : (isDim ? 0.62 : 0.0);
        for (var hi = 0; hi < aiHeadFlares.length; hi++) aiHeadFlares[hi].visible = lightsOn;
      }
      if (aiBeamPool && aiBeamMat) {
        aiBeamPool.visible = lightsOn;
        aiBeamMat.opacity = isNight ? 0.36 : (isDim ? 0.17 : 0.0);
      }
      brakeMat.emissiveIntensity = braking ? 3.2 : (lightsOn ? 1.15 : 0.28);
      if (tailFlareMat && tailFlares) {
        var tfShow = lightsOn || braking;
        tailFlareMat.opacity = braking ? 0.90 : (lightsOn ? 0.46 : 0.0);
        var tfW = braking ? 1.25 : 0.70, tfH = braking ? 0.62 : 0.34;
        for (var ti = 0; ti < tailFlares.length; ti++) {
          tailFlares[ti].visible = tfShow;
          if (tfShow) tailFlares[ti].scale.set(tfW, tfH, 1);
        }
      }
    }

    return {
      root: root,
      chassisGroup: chassisGroup,
      bodyGroup: bodyGroup,
      updateAi: updateAi,
      setAiShadows: setAiShadows,
      spec: spec,
      cockpitCtrl: cockpitCtrl,
      driverEye: cockpitCtrl ? cockpitCtrl.driverEye : null,
      driverLookTarget: cockpitCtrl ? cockpitCtrl.driverLookTarget : null,
      renderRearMirror: function (renderer, scene, isCockpitView) {
        if (cockpitCtrl && cockpitCtrl.renderRearMirror) {
          cockpitCtrl.renderRearMirror(renderer, scene, isCockpitView);
        }
      },
      setLightPod: setLightPod,
      isLightPodOn: function () { return lightPodOn; },
      syncHeadlightShadows: function () { updateLightIntensities(); },
      applyDamageVisuals: applyDamageVisuals,
      resetVisualDamage: resetVisualDamage,
      detachPart: detachPart,
      setDetachedState: setDetachedState,
      cleanDirt: cleanDirt,
      getDirtLevel: function () { return { mud: mudLevel, snow: snowLevel }; },
      setCockpitViewForPass: function (inCock) {
        var v = !!inCock;
        if (cabGlassMesh) cabGlassMesh.visible = !v;
        if (seatL) seatL.visible = !v;
        if (driverCrew && driverCrew.root) driverCrew.root.visible = !v;
        if (cockpitCtrl && cockpitCtrl.group) cockpitCtrl.group.visible = v;
      },

      updateVisuals: function (phys, input, camIdOverride, frameDtArg) {
        var nowVisMs = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
        var visDt = (typeof frameDtArg === "number" && frameDtArg > 0) ? Math.min(0.06, frameDtArg) : (lastVisTimeMs ? Math.min(0.06, Math.max(0.004, (nowVisMs - lastVisTimeMs) / 1000)) : 0.016);
        lastVisTimeMs = nowVisMs;
        chassisGroup.position.copy(phys.pos);
        chassisGroup.quaternion.copy(phys.quat);

        // Evaluar contexto exterior (estudio/garaje/menú/foto) ANTES de ocultar el vidrio de cabina!
        var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
        var isSplitNow = !!(engCtx && engCtx.isSplitScreen && engCtx.isSplitScreen());
        var isP2Car = !!(engCtx && engCtx.carVisual2 && engCtx.carVisual2.root === root);
        var isStudioCar = (camIdOverride === "studio") || !!(engCtx && engCtx.carVisual && engCtx.carVisual.root !== root && !isP2Car);
        var inPhotoNow  = !!(engCtx && engCtx.isPhotoMode && engCtx.isPhotoMode());
        var isMenuNow   = !!(window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen());
        var camId = camIdOverride || ((engCtx && engCtx.camRig && engCtx.camRig.getMode) ? engCtx.camRig.getMode().id : "chase");
        var inCockpit = (camId === "cockpit") && !isStudioCar && !inPhotoNow && !isMenuNow;
        cabGlassMesh.visible = !inCockpit;
        if (seatL) seatL.visible = !inCockpit;
        if (driverCrew) {
          driverCrew.root.visible = !inCockpit && !isStudioCar;
          if (driverCrew.root.visible) {
            driverCrew.head.rotation.y = (phys.steerAngle || 0) * 0.62;
            driverCrew.head.rotation.z = -(phys.gLat || 0) * 0.07;
            if (driverCrew.arms) driverCrew.arms.rotation.z = -(phys.steerAngle || 0) * 0.24;
          }
        }
        if (codriverCrew) {
          codriverCrew.root.visible = (!isTrackCar && !isOffroad && !isStreet) && !isStudioCar;
          if (codriverCrew.root.visible) {
            var coBob = Math.sin((performance.now ? performance.now() : 0) * 0.012) * Math.min(1, (phys.speedKmh || 0) / 110);
            codriverCrew.head.rotation.x = 0.24 + (phys.gLon || 0) * 0.05 + coBob * 0.03;
            codriverCrew.head.rotation.y = 0.10 + (phys.steerAngle || 0) * 0.22;
            codriverCrew.head.rotation.z = -(phys.gLat || 0) * 0.07;
            if (codriverCrew.book) {
              codriverCrew.book.rotation.x = -0.55 + coBob * 0.04;
            }
          }
        }
        var showCockpitNow = (isSplitNow && !isStudioCar && !inPhotoNow)
          ? inCockpit
          : (!isMobCar || inCockpit || isStudioCar || inPhotoNow);
        if (cockpitCtrl && cockpitCtrl.group) cockpitCtrl.group.visible = showCockpitNow;

        // Limpiaparabrisas animados en tiempo real (independiente de FPS, incluso en 2P!)
        var wCurC = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
        var wId = wCurC ? wCurC.id : "day";
        var trkInfoCar = isP2Car ? (engCtx && engCtx.lastTrackInfo2) : ((engCtx && engCtx.physics === phys) ? engCtx.lastTrackInfo : null);
        var inTunVis = !!(trkInfoCar && trkInfoCar.inTunnel);
        var wiperMaxAng = 1.50;
        if (wCurC && (wCurC.precip === "rain" || wCurC.precip === "snow")) {
          var wRadPerSec = wCurC.precip === "rain"
            ? (wCurC.intensity >= 2 ? 15.5 : 10.2)
            : (wCurC.intensity >= 2 ? 10.2 : 6.8);
          wiperPhase += wRadPerSec * visDt;
          curWiperSweep = (Math.sin(wiperPhase) * 0.5 + 0.5);
          wiperPivotL.rotation.z = -curWiperSweep * wiperMaxAng;
          wiperPivotR.rotation.z = -curWiperSweep * wiperMaxAng;
        } else if (curWiperSweep > 0.002) {
          curWiperSweep = Math.max(0, curWiperSweep - visDt * 3.0);
          wiperPivotL.rotation.z = -curWiperSweep * wiperMaxAng;
          wiperPivotR.rotation.z = -curWiperSweep * wiperMaxAng;
        }

        // Actualizar cabina única del auto solo cuando está visible!
        if (cockpitCtrl && showCockpitNow) {
          cockpitCtrl.update(phys, input, inCockpit, { weatherId: wId, wiperSweep: curWiperSweep, camId: camId, dt: visDt, inTunnel: inTunVis });
        }

        var restLen = phys.spec.suspRestLen + (phys.setup.rideOffset || 0);
        var maxTravel = phys.spec.suspMaxTravel;
        var chassisLowY  = bodyGroup.position.y + (isRaid ? 0.26 : 0.16);
        var chassisHighY = bodyGroup.position.y + (isRaid ? 0.46 : 0.34);
        var towerTopY    = bodyGroup.position.y + (isRaid ? 0.68 : 0.48);

        for (var i = 0; i < phys.wheels.length; i++) {
          var w = phys.wheels[i];
          var vis = wheelVisuals[w.key];
          if (!vis) continue;
          var hubOffsetY = w.localAttach.y - (restLen - Math.min(w.compression, maxTravel));
          vis.pivot.position.set(w.localAttach.x, hubOffsetY, w.localAttach.z);
          vis.pivot.rotation.y = w.steerAngle;
          var staticCamber = stanceV2 ? (w.isFront ? stanceV2.camberFront : stanceV2.camberRear) : 0;
          var camberBend = (1.0 - (w.suspHealth || 1.0)) * 0.28;
          // En coordenadas +X = izquierda, Rz(+) inclina la parte superior hacia adentro (camber negativo real)
          vis.pivot.rotation.z = (-staticCamber + camberBend) * (vis.isLeft ? 1 : -1);
          vis.spin.rotation.x = w.spinAngle;

          // Articular en tiempo real los trapecios, palier y amortiguador coilover entre el chasis y la maza!
          if (vis.suspLinks) {
            var sl = vis.suspLinks;
            var sgn = vis.outSign;
            var hubX = w.localAttach.x - sgn * (tireW * 0.36);
            var hubY = hubOffsetY;
            var hubZ = w.localAttach.z;
            positionSuspLink(sl.armLowerF, sgn * 0.28, chassisLowY,  hubZ + 0.18, hubX, hubY - 0.08, hubZ);
            positionSuspLink(sl.armLowerR, sgn * 0.28, chassisLowY,  hubZ - 0.18, hubX, hubY - 0.08, hubZ);
            positionSuspLink(sl.armUpper,  sgn * 0.36, chassisHighY, hubZ,        hubX, hubY + 0.09, hubZ);
            positionSuspLink(sl.driveAxle, sgn * 0.14, chassisLowY + 0.04, hubZ,  hubX + sgn * 0.06, hubY, hubZ);
            positionSuspLink(sl.shockRod,  sgn * 0.56, towerTopY,    hubZ,        hubX - sgn * 0.05, hubY - 0.04, hubZ);
            positionSuspLink(sl.shockCoil, sgn * 0.56, towerTopY,    hubZ,        hubX - sgn * 0.05, hubY - 0.04, hubZ, 0.58);
          }
        }

        var braking = input.brake > 0.1 || input.handbrake > 0.1;
        brakeMat.emissiveIntensity = braking ? 3.0 : (lightPodOn ? 1.15 : 0.28);
        if (brakeGlow) brakeGlow.intensity = braking ? 1.05 : (lightPodOn ? 0.22 : 0.0);
        var tfShow = (braking || lightPodOn) && !inCockpit;
        tailFlareMat.opacity = braking ? 0.86 : (lightPodOn ? 0.44 : 0.0);
        var tfW = braking ? 1.12 : 0.68, tfH = braking ? 0.54 : 0.34;
        for (var tfi2 = 0; tfi2 < tailFlares.length; tfi2++) {
          tailFlares[tfi2].visible = tfShow;
          if (tfShow) tailFlares[tfi2].scale.set(tfW, tfH, 1);
        }
        revMat.emissiveIntensity = (phys.gear === -1) ? 2.2 : 0.0;
        if (activeWingMesh) {
          var targetWingPitch = (braking && (phys.speedKmh || 0) > 65) ? 0.58 : 0.08;
          activeWingMesh.rotation.x += (targetWingPitch - activeWingMesh.rotation.x) * 0.22;
        }

        // Acumular suciedad/barro/nieve progresiva según superficie y deslizamiento
        accumulateDirt(phys, 0.016, wId);

        // Reutilizar trackInfo del frame en curso (0 queries espaciales duplicadas -> +FPS!)
        var inTunnelNow = inTunVis;

        // Actualizar parpadeo/rotura de faros y vibración viva de piezas dañadas (paragolpes, capó y alerón)!
        dmgRattleT += 0.016;
        updateLightIntensities(dmgRattleT);

        var fD = dmgSnap.zones ? Math.min(1, (dmgSnap.zones.front || 0) / 100) : 0;
        var rD = dmgSnap.zones ? Math.min(1, (dmgSnap.zones.rear  || 0) / 100) : 0;
        var spdVib = Math.min(1.0, (phys.speedKmh || 0) / 85.0);
        if (fD > 0.14) {
          var fShake = Math.sin(dmgRattleT * 34.0) * 0.020 * fD * (0.25 + spdVib);
          parts.frontBumper.position.set(fD * 0.05, -fD * 0.06 + fShake * 0.4, -fD * 0.12);
          parts.frontBumper.rotation.set(fD * 0.08 + fShake, fD * 0.04, -fD * 0.07 + fShake * 1.2);
          parts.hood.rotation.set(-fD * 0.05 + Math.abs(fShake) * 0.6, 0, fD * 0.03);
          podGroup.rotation.set(fD * 0.06 + fShake * 0.7, fD * 0.04, -fD * 0.05 + fShake * 0.9);
        }
        if (rD > 0.14) {
          var rShake = Math.sin(dmgRattleT * 29.0 + 1.2) * 0.025 * rD * (0.25 + spdVib);
          parts.rearBumper.position.set(-rD * 0.05, -rD * 0.07 + rShake * 0.5, rD * 0.12);
          parts.rearBumper.rotation.set(-rD * 0.07 + rShake, 0, rD * 0.08 + rShake * 1.3);
          if (parts.wing.visible) parts.wing.rotation.set(rShake * 0.8, 0, rD * 0.16 + rShake * 1.2);
        }

        // Conos volumétricos suaves por faro individual (se apagan o parpadean si se rompe un faro!)
        var beamAtmo = ((wCurC && wCurC.time === "night") || inTunnelNow) ? 1.0 : ((wCurC && (wCurC.precip !== "none" || wCurC.cond === "fog" || wCurC.time === "sunset")) ? 0.52 : 0.0);
        var showVolBeams = (lightPodOn || inTunnelNow) && beamAtmo > 0.05 && !inCockpit;
        volBeamsGroup.visible = showVolBeams;
        if (showVolBeams) {
          var isHoodCam = (camId === "hood");
          var mainOp = (inTunnelNow && !lightPodOn ? 0.16 : 0.24) * beamAtmo;
          var auxOn = hasAuxBeams && lightPodOn && !isHoodCam;
          beamMainL.visible = (hlStateL > 0.2);
          beamMainR.visible = (hlStateR > 0.2);
          beamPodL.visible = auxOn;
          beamPodR.visible = auxOn;
          volBeamMatMain.opacity = mainOp * (isHoodCam ? 0.12 : hlProf.beamOp);
          volBeamMatPod.opacity  = auxOn ? (0.22 * beamAtmo * hlProf.podOp) : 0.0;
        }

        // Frenos incandescentes realistas (calentamiento proporcional a energía de frenada a 120–160+ km/h y enfriamiento gradual por flujo de aire)
        var spdKmh = phys.speedKmh || 0;
        var brkBias = (phys.setup && phys.setup.brakeBiasFront) ? phys.setup.brakeBiasFront : 0.62;
        var coolRate = 0.0055 + Math.min(0.014, spdKmh * 0.000075);
        if (input.brake > 0.22 && spdKmh > 30) {
          var energy = input.brake * Math.pow(Math.min(1.35, spdKmh / 135.0), 1.45);
          brakeHeatF = Math.min(1.0, brakeHeatF + energy * (0.042 * (brkBias / 0.60)));
          brakeHeatR = Math.min(1.0, brakeHeatR + energy * (0.032 * ((1 - brkBias) / 0.40)));
        } else {
          brakeHeatF = Math.max(0.0, brakeHeatF - coolRate);
          brakeHeatR = Math.max(0.0, brakeHeatR - coolRate * 1.1);
        }
        if (input.handbrake > 0.25 && spdKmh > 35) {
          brakeHeatR = Math.min(1.0, brakeHeatR + 0.025);
        }

        // Color evoluciona de rojo cereza oscuro -> naranja brillante incandescente!
        discMatFront.emissive.setRGB(1.0, 0.16 + brakeHeatF * 0.46, brakeHeatF * 0.08);
        discMatFront.emissiveIntensity = Math.pow(brakeHeatF, 1.35) * 3.6;
        discMatRear.emissive.setRGB(1.0, 0.14 + brakeHeatR * 0.42, brakeHeatR * 0.06);
        discMatRear.emissiveIntensity = Math.pow(brakeHeatR, 1.35) * 3.2;

        // Petardeo del escape (Backfire): doble cono naranja/azul + PointLight reactiva!
        var bfActive = phys.backfireTimer > 0;
        flameGroup.visible = bfActive;
        if (bfActive) {
          var sf = 0.72 + Math.random() * 0.85;
          flameGroup.scale.set(sf * 0.9, sf * 0.9, sf * (0.85 + Math.random() * 0.55));
          var isBluePop = Math.random() > 0.42;
          flameOuterMat.color.setHex(isBluePop ? 0xff6210 : 0xff9820);
          flameInnerMat.color.setHex(isBluePop ? 0x52c8ff : 0xfff0a0);
          if (backfireLight) {
            backfireLight.color.setHex(isBluePop ? 0xff7824 : 0x68b8ff);
            backfireLight.intensity = (((wCurC && wCurC.time === "night") || inTunnelNow) ? 5.2 : 2.6) * (0.65 + Math.random() * 0.45);
          }
        } else if (backfireLight) {
          backfireLight.intensity *= 0.65;
          if (backfireLight.intensity < 0.04) backfireLight.intensity = 0.0;
        }

        var engHp = dmgSnap.engine !== undefined ? dmgSnap.engine : 100;
        var frontDmg = (dmgSnap.zones && dmgSnap.zones.front) ? dmgSnap.zones.front : 0;
        if (engHp < 78 || frontDmg > 35) {
          var sevSmoke = Math.max((78 - engHp) / 66, (frontDmg - 35) / 65);
          smokeTimer += 0.016;
          var emitGap = sevSmoke > 0.65 ? 0.045 : (sevSmoke > 0.30 ? 0.085 : 0.14);
          if (smokeTimer > emitGap) {
            smokeTimer = 0;
            if (window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff) {
              var sSin = Math.sin(phys.heading), sCos = Math.cos(phys.heading);
              var isDark = engHp < 40;
              var colV = isDark ? 0.24 : 0.86;
              window.CMR.ParticlesHD.spawnPuff(
                phys.pos.x + sSin * (1.72 * lenScale) + (Math.random() - 0.5) * 0.45,
                phys.pos.y + 0.42 + intY,
                phys.pos.z + sCos * (1.72 * lenScale) + (Math.random() - 0.5) * 0.45,
                phys.vel.x * 0.45 + (Math.random() - 0.5) * 1.1,
                1.45 + Math.random() * 0.85,
                phys.vel.z * 0.45 + (Math.random() - 0.5) * 1.1,
                colV, colV + (isDark ? 0.01 : 0.02), colV + (isDark ? 0.03 : 0.05),
                0.55 + sevSmoke * 0.45, 2.4, 0.35 + sevSmoke * 0.26, 0.85 + Math.random() * 0.45, 1.5
              );
            } else {
              if (smokePool.length > 0) {
              var smP = smokePool[smokeIdx];
              smokeIdx = (smokeIdx + 1) % smokePool.length;
              smP.mesh.position.set((Math.random() - 0.5) * 0.5, 0.85 + intY, 1.35 * lenScale);
              smP.mesh.scale.setScalar(0.5);
              smP.mesh.material.color.setHex(engHp < 40 ? 0x242830 : 0xd2dae4);
              smP.mesh.material.opacity = 0.55;
              smP.mesh.visible = true;
              smP.life = 0.001;
              }
            }
          }
        }
        for (var j = 0; j < smokePool.length; j++) {
          var sp = smokePool[j];
          if (sp.life <= 0) continue;
          sp.life += 0.016;
          if (sp.life >= sp.maxLife) { sp.life = 0; sp.mesh.visible = false; continue; }
          var k = sp.life / sp.maxLife;
          sp.mesh.position.y += 0.032;
          sp.mesh.position.z -= 0.045 + phys.speedMs * 0.004;
          sp.mesh.scale.addScalar(0.035);
          sp.mesh.material.opacity = (1 - k) * 0.48;
        }
      },

      dispose: function (scene) {
        if (cockpitCtrl && cockpitCtrl.dispose) cockpitCtrl.dispose();
        if (scene) scene.remove(root);
        else if (root.parent) root.parent.remove(root);
        if (isAiCar) {
          var isShTex = function (t) {
            if (!t || (t.userData && t.userData.keepShared)) return true;
            for (var sk in sharedTex) { if (sharedTex[sk] === t) return true; }
            if (window.CMR && t === window.CMR._carContactShadowTex) return true;
            return false;
          };
          root.traverse(function (o) {
            if (o.geometry && o.geometry.dispose) { try { o.geometry.dispose(); } catch (e) {} }
            if (o.material) {
              var ms = Array.isArray(o.material) ? o.material : [o.material];
              for (var mi = 0; mi < ms.length; mi++) {
                var m = ms[mi];
                if (!m) continue;
                for (var mk in m) {
                  var mv = m[mk];
                  if (mv && mv.isTexture && !isShTex(mv) && mv.dispose) { try { mv.dispose(); } catch (e) {} }
                }
                if (m.dispose) { try { m.dispose(); } catch (e) {} }
              }
            }
          });
        }
      }
    };
  }

  window.CMR.CarBuilder = { create: createSculptedWrcCar };
  window.CMR.CarsHD = { create: createSculptedWrcCar };
})();
