/* ==========================================================
   STAGEMETRY v6.2.21 — Livery y Detalles 3D Oficiales
   BAVARIA E36 DRIFT | LarvaDrift (Córdoba, Argentina)
   EXCLUSIVO para este vehículo. No se aplica a ningún tramo ni otro auto.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var C_LIME     = "#CBD822"; // Amarillo lima / chartreuse oficial
  var C_LIME_DK  = "#A8B518";
  var C_GUNMETAL = "#2B2E33"; // Gris grafito oscuro (capó, baúl, techo trasero)
  var C_MIDGREY  = "#4A4F57"; // Gris medio (cortes diagonales laterales/capó)
  var C_CHARCOAL = "#1B1D22"; // Carbón oscuro (fondo ASTUS)
  var C_BLACK    = "#111216"; // Negro mate (riñones, flares, molduras, contornos)
  var C_WHITE    = "#F4F6F9"; // Blanco puro (ASTUS, pilar C, llantas, jaula)

  function lin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }

  function newTex(canvas) {
    var tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  function poly(ctx, pts, fill) {
    if (fill) ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fill();
  }

  function drawBavariaRoundel(ctx, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "#111216";
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.beginPath(); ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2); ctx.stroke();
    var ir = r * 0.62;
    ctx.fillStyle = "#f4f6f9";
    ctx.beginPath(); ctx.arc(0, 0, ir, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2563eb";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, ir, -Math.PI, -Math.PI * 0.5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, ir, 0, Math.PI * 0.5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Stylized JOMA angular racing wordmark (with twin horizontal speed bar)
  function drawJoma(ctx, cx, cy, scale, color, bgStroke) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 44px 'Arial Black', Arial, sans-serif";
    if (bgStroke) {
      ctx.lineWidth = 6;
      ctx.strokeStyle = bgStroke;
      ctx.strokeText("JOMA", 0, -2, 190);
    }
    ctx.fillStyle = color || C_BLACK;
    ctx.fillText("JOMA", 0, -2, 190);
    // Horizontal racing speed slash under/across bottom
    ctx.fillRect(-86, 17, 172, 5);
    ctx.restore();
  }

  // Stylized ASTUS bold wide futuristic wordmark
  function drawAstus(ctx, cx, cy, scaleX, scaleY, fillCol, strokeCol, lineW) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 185px 'Arial Black', Impact, Arial, sans-serif";
    ctx.lineJoin = "round";
    if (strokeCol && lineW > 0) {
      ctx.lineWidth = lineW;
      ctx.strokeStyle = strokeCol;
      ctx.strokeText("ASTUS", 0, 0, 860);
    }
    ctx.fillStyle = fillCol || C_WHITE;
    ctx.fillText("ASTUS", 0, 0, 860);
    ctx.restore();
  }

  // Stylized RACE DESIGN outlined futuristic subtitle
  function drawRaceDesign(ctx, cx, cy, scaleX, scaleY, lightMode) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 42px 'Arial Black', Arial, sans-serif";
    ctx.lineJoin = "round";
    if (lightMode) {
      ctx.lineWidth = 7;
      ctx.strokeStyle = C_BLACK;
      ctx.strokeText("RACE DESIGN", 0, 0, 480);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = C_WHITE;
      ctx.strokeText("RACE DESIGN", 0, 0, 480);
      ctx.fillStyle = C_CHARCOAL;
      ctx.fillText("RACE DESIGN", 0, 0, 480);
    } else {
      ctx.lineWidth = 5;
      ctx.strokeStyle = C_WHITE;
      ctx.strokeText("RACE DESIGN", 0, 0, 480);
      ctx.fillStyle = C_BLACK;
      ctx.fillText("RACE DESIGN", 0, 0, 480);
    }
    ctx.restore();
  }

  // Stylized slanted "A" chevron emblem for the hood
  function drawAstusAEmblem(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = C_CHARCOAL;
    poly(ctx, [[-110, 48], [-15, -62], [115, -62], [75, 48], [18, 48], [46, -26], [8, -26], [-52, 48]]);
    poly(ctx, [[-44, 14], [38, 14], [26, 38], [-62, 38]]);
    ctx.restore();
  }

  // Small Instagram icon + handle
  function drawIgHandle(ctx, cx, cy, text, color, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.strokeStyle = color || C_BLACK;
    ctx.fillStyle = color || C_BLACK;
    ctx.lineWidth = 2.5;
    // Rounded IG box
    var bx = -132, by = -11, bs = 22;
    ctx.strokeRect(bx, by, bs, bs);
    ctx.beginPath(); ctx.arc(bx + bs * 0.5, by + bs * 0.5, 5.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(bx + bs - 5, by + 5, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "italic 800 22px Arial, sans-serif";
    ctx.fillText(text, bx + 28, 1, 240);
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // 1. SIDE LIVERY (2048 x 512) — Exact UV bounds for E36
  //    Front wheel ~ x=411, cabFront=708, B=1142, cabRear=1567, rear wheel ~ x=1685
  //    sillTop=52, archTop=140, rubStrip=244, skirtTop=396, floor=500
  //    Mirrored geometry, UNMIRRORED readable text!
  // ------------------------------------------------------------------
  function drawSideLivery(isRight) {
    var W = 2048, H = 512;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    function lx(x) { return isRight ? (W - x) : x; }
    function pGeo(pts, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(lx(pts[0][0]), pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(lx(pts[i][0]), pts[i][1]);
      ctx.closePath();
      ctx.fill();
    }

    // Base chartreuse lime-yellow (front bumper, front fender, side skirts, lower rear)
    ctx.fillStyle = C_LIME;
    ctx.fillRect(0, 0, W, H);

    // Subtle dark-grey diagonal slash on front fender above/behind wheel arch
    pGeo([[340, 200], [575, 50], [670, 50], [505, 240]], C_MIDGREY);
    pGeo([[485, 240], [660, 50], [740, 50], [600, 290]], C_GUNMETAL);
    // Yellow wedge peeking back onto upper front fender & door
    pGeo([[240, 50], [545, 50], [320, 210], [180, 210]], C_LIME);

    // Main mid-body charcoal/gunmetal diagonal panel (doors + rear quarter)
    pGeo([[595, 290], [820, 40], [2048, 40], [2048, 300], [1480, 415], [605, 415]], C_CHARCOAL);
    // Mid-grey slanted panels for depth (matching real photo)
    pGeo([[790, 40], [1180, 40], [920, 415], [605, 415]], C_MIDGREY);
    pGeo([[1480, 40], [1860, 40], [1660, 305], [1340, 305]], C_MIDGREY);
    // Dark outline stripe separating lime front fender from dark mid-body
    pGeo([[565, 315], [800, 40], [835, 40], [610, 330]], C_LIME);

    // Yellow lower side skirt with white diagonal accent under rear door
    pGeo([[565, 408], [1545, 408], [1545, H], [565, H]], C_LIME);
    pGeo([[1060, 412], [1295, 412], [1165, H], [985, H]], C_WHITE);
    pGeo([[1010, 412], [1060, 412], [985, H], [945, H]], C_GUNMETAL);

    // White thin horizontal strip on rear quarter above rear bumper
    pGeo([[1790, 286], [2048, 286], [2048, 316], [1790, 316]], C_WHITE);
    // Rear bumper side: chartreuse yellow with subtle dark tire-rub lower edge
    pGeo([[1790, 316], [2048, 316], [2048, H], [1790, H]], C_LIME);
    pGeo([[1810, 465], [2048, 465], [2048, H], [1810, H]], "#3a3d2a");

    // --- READABLE SPONSORS & GIANT ASTUS (NEVER MIRRORED!) ---
    // VOGGA on front fender above arch
    ctx.save();
    ctx.translate(lx(465), 114);
    ctx.rotate(isRight ? 0.24 : -0.24);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 800 28px Arial, sans-serif";
    ctx.fillText("VOGGA", 0, 0, 140);
    ctx.restore();

    // Small Magic Center decal behind VOGGA near A-pillar
    ctx.save();
    ctx.translate(lx(615), 96);
    ctx.rotate(isRight ? 0.14 : -0.14);
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.fillStyle = "#e11d28";
    ctx.font = "italic 900 18px Georgia, serif";
    ctx.fillText("Magic", -2, 0);
    ctx.textAlign = "left";
    ctx.fillStyle = "#38bdf8";
    ctx.font = "italic 800 17px Arial, sans-serif";
    ctx.fillText("Center", 2, 0);
    ctx.restore();

    // Small dark doodle mark on lower outer front bumper corner
    ctx.save();
    ctx.translate(lx(158), 420);
    ctx.fillStyle = C_BLACK;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C_LIME;
    ctx.beginPath(); ctx.arc(-5, -3, 3.5, 0, Math.PI * 2); ctx.arc(5, -3, 3.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-6, 5, 12, 3);
    ctx.restore();

    // GIANT ASTUS spanning doors + rear quarter panel (S clearly visible behind rear flare!)
    ctx.save();
    ctx.translate(lx(1365), 226);
    ctx.rotate(isRight ? 0.075 : -0.082);
    drawAstus(ctx, 0, 0, 1.46, 1.04, C_WHITE, C_BLACK, 22);
    ctx.restore();

    // RACE DESIGN directly below ASTUS on lower doors
    ctx.save();
    ctx.translate(lx(1125), 374);
    ctx.rotate(isRight ? 0.075 : -0.085);
    drawRaceDesign(ctx, 0, 0, 1.15, 0.96, true);
    ctx.restore();

    // Tiny ASTUS text on rear bumper side (matches parked photo)
    ctx.save();
    ctx.translate(lx(1920), 382);
    drawAstus(ctx, 0, 0, 0.16, 0.16, C_BLACK, C_LIME, 4);
    ctx.restore();

    // Classic E36 horizontal black rub strip (drawn OVER ASTUS, just like the real car!)
    pGeo([[0, 232], [235, 232], [235, 256], [0, 256]], C_BLACK);
    pGeo([[580, 236], [1515, 236], [1515, 258], [580, 258]], C_BLACK);
    pGeo([[1855, 236], [2048, 236], [2048, 258], [1855, 258]], C_BLACK);
    // Rear bumper top black rub strip
    pGeo([[1845, 314], [2048, 314], [2048, 332], [1845, 332]], C_BLACK);

    // Door seam lines
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lx(708), 36); ctx.lineTo(lx(708), 406);
    ctx.moveTo(lx(1142), 36); ctx.lineTo(lx(1142), 406);
    ctx.moveTo(lx(1525), 36); ctx.lineTo(lx(1495), 406);
    ctx.stroke();

    // Flush black E36 door handles (4-door)
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(lx(985) - 24, 110, 48, 13);
    ctx.fillRect(lx(1395) - 24, 110, 48, 13);

    return newTex(c);
  }

  // ------------------------------------------------------------------
  // 2. TOP / HOOD / TRUNK LIVERY (1024 x 1024)
  //    Hood: y=24 (front) .. y=354 (windshield)
  //    Trunk: y=864..1010 (clean dark gunmetal)
  //    Hood text drawn with scale(-1, -1) so it reads UPRIGHT and unmirrored from front!
  // ------------------------------------------------------------------
  function createHoodTex() {
    var W = 1024, H = 1024;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    // Chartreuse lime base
    ctx.fillStyle = C_LIME;
    ctx.fillRect(0, 0, W, H);

    // Hood center dark gunmetal + mid-grey wedges + white geometric trapezoid
    poly(ctx, [[150, 0], [W - 150, 0], [W - 70, 380], [70, 380]], C_GUNMETAL);
    poly(ctx, [[85, 0], [160, 0], [85, 380], [20, 380]], C_MIDGREY);
    poly(ctx, [[W - 85, 0], [W - 160, 0], [W - 85, 380], [W - 20, 380]], C_MIDGREY);
    // White graphic shield backing in center of hood
    poly(ctx, [[220, 100], [W - 220, 100], [W - 150, 315], [150, 315]], C_WHITE);
    // Dark stripe across front nose edge (above kidney grilles)
    ctx.fillStyle = C_LIME;
    ctx.fillRect(0, 0, W, 38);
    ctx.fillStyle = C_GUNMETAL;
    ctx.fillRect(210, 26, W - 420, 62);

    // Upright & unmirrored hood ASTUS logo when viewed from front (scale(-1, -1))
    ctx.save();
    ctx.translate(W * 0.5, 205);
    ctx.scale(-1, -1);
    drawAstusAEmblem(ctx, 0, -54, 0.92);
    drawAstus(ctx, 0, 24, 0.62, 0.44, C_WHITE, C_BLACK, 18);
    drawRaceDesign(ctx, 0, 74, 0.88, 0.72, false);
    ctx.restore();

    // Small BAVARIA roundel at front center edge of hood (compensate sx/sz aspect ~ 0.42 so it is a TRUE circle!)
    ctx.save();
    ctx.translate(W * 0.5, 62);
    ctx.scale(1.0, 0.42);
    drawBavariaRoundel(ctx, 0, 0, 22);
    ctx.restore();

    // Trunk lid (y=800..1024): clean dark gunmetal matching photos
    ctx.fillStyle = C_GUNMETAL;
    ctx.fillRect(0, 800, W, H - 800);
    // Thin lime outer fender shoulder strips along rear quarters
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(0, 800, 72, H - 800);
    ctx.fillRect(W - 72, 800, 72, H - 800);

    return newTex(c);
  }

  function createRoofTex() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    // Front lime -> rear gunmetal with crisp white rear side edges
    ctx.fillStyle = C_LIME;
    ctx.fillRect(0, 0, 512, 512);
    poly(ctx, [[0, 230], [512, 230], [512, 512], [0, 512]], C_GUNMETAL);
    poly(ctx, [[0, 195], [512, 165], [512, 240], [0, 265]], C_MIDGREY);
    poly(ctx, [[0, 280], [88, 280], [64, 512], [0, 512]], C_WHITE);
    poly(ctx, [[512, 280], [424, 280], [448, 512], [512, 512]], C_WHITE);
    return newTex(c);
  }

  function createSunstripTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, 1024, 128);
    // AUTOPARTES bold white italic
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 58px 'Arial Black', Arial, sans-serif";
    ctx.fillText("AUTOPARTES", 512, 46, 820);
    // White bar with chevrons + CBA
    ctx.fillStyle = C_WHITE;
    poly(ctx, [[160, 82], [864, 82], [848, 114], [144, 114]]);
    ctx.fillStyle = C_BLACK;
    for (var i = 0; i < 6; i++) {
      var cx = 210 + i * 48;
      poly(ctx, [[cx, 82], [cx + 22, 82], [cx + 6, 98], [cx + 22, 114], [cx, 114], [cx - 16, 98]]);
    }
    ctx.font = "italic 900 28px Arial, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("CBA", 812, 99);
    return newTex(c);
  }

  function createWindshieldBottomTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 96;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 1024, 96);
    // Center JOMA white outlined
    drawJoma(ctx, 512, 54, 1.05, C_WHITE, C_BLACK);
    // Subtle small yellow/white badge on passenger corner
    ctx.fillStyle = "#facc15";
    ctx.fillRect(720, 42, 74, 34);
    ctx.strokeStyle = C_WHITE;
    ctx.lineWidth = 3;
    ctx.strokeRect(720, 42, 74, 34);
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(732, 54, 50, 10);
    return newTex(c);
  }

  function createFrontBumperTex() {
    var W = 1024, H = 384;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_LIME;
    ctx.fillRect(0, 0, W, H);

    // Black horizontal E36 rub strip (left & right segments)
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 52, 315, 36);
    ctx.fillRect(W - 315, 52, 315, 36);

    // Center JOMA black bold logo above lower intake
    drawJoma(ctx, W * 0.5, 112, 1.25, C_BLACK, null);

    // Center M3 lower intake (black rectangle)
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(280, 178, 464, 152);
    // Mesh lines
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 2;
    for (var x = 290; x < 740; x += 18) {
      ctx.beginPath(); ctx.moveTo(x, 182); ctx.lineTo(x, 326); ctx.stroke();
    }
    // Two horizontal white/silver LED light bars inside center intake!
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(306, 206, 152, 34);
    ctx.fillRect(W - 458, 206, 152, 34);
    ctx.fillStyle = "#ffffff";
    for (var li = 0; li < 6; li++) {
      ctx.fillRect(316 + li * 23, 215, 14, 16);
      ctx.fillRect(W - 448 + li * 23, 215, 14, 16);
    }

    // Left & right lower brake duct / fog openings
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(58, 204, 162, 114);
    ctx.fillRect(W - 220, 204, 162, 114);
    ctx.fillStyle = C_LIME_DK;
    ctx.fillRect(132, 204, 14, 114);
    ctx.fillRect(W - 146, 204, 14, 114);

    // Thin matte black lower splitter lip line
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, H - 20, W, 20);

    return newTex(c);
  }

  function createHeadlightXTex() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    // Dark smoked E36 glass
    ctx.fillStyle = "#181b20";
    ctx.fillRect(0, 0, 256, 128);
    // Twin subtle circular reflectors
    for (var i = 0; i < 2; i++) {
      var cx = 68 + i * 116;
      var g = ctx.createRadialGradient(cx, 64, 8, cx, 64, 48);
      g.addColorStop(0, "#4b5563");
      g.addColorStop(0.6, "#272b33");
      g.addColorStop(1, "#111216");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, 64, 48, 0, Math.PI * 2); ctx.fill();
      // Black X-shaped racing tape across each lens!
      ctx.strokeStyle = "#08090c";
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(cx - 42, 22); ctx.lineTo(cx + 42, 106);
      ctx.moveTo(cx + 42, 22); ctx.lineTo(cx - 42, 106);
      ctx.stroke();
    }
    ctx.strokeStyle = "#0b0c0f";
    ctx.lineWidth = 8;
    ctx.strokeRect(0, 0, 256, 128);
    return newTex(c);
  }

  function createRearTrunkTex() {
    var W = 1024, H = 256;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_GUNMETAL;
    ctx.fillRect(0, 0, W, H);
    // Subtle recessed empty license plate pocket (no plate!)
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(365, 62, 294, 118);
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.lineWidth = 4;
    ctx.strokeRect(365, 62, 294, 118);
    // Crisp white lower strip wrapping under trunk & taillights
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(0, H - 54, W, 54);
    return newTex(c);
  }

  function createRearBumperTex() {
    var W = 1024, H = 320;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_LIME;
    ctx.fillRect(0, 0, W, H);
    // Black horizontal E36 rub strip across top of rear bumper
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 26, W, 38);
    // Subtle dark lower edge / diffuser line
    ctx.fillStyle = "#26281e";
    ctx.fillRect(0, H - 36, W, 36);
    // Small ASTUS logo on center-right of bumper
    drawAstus(ctx, W * 0.72, 168, 0.22, 0.20, C_BLACK, C_LIME, 4);
    return newTex(c);
  }

  function createRearGlassTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 1024, 256);
    drawJoma(ctx, 512, 155, 2.35, C_WHITE, C_BLACK);
    return newTex(c);
  }

  function createCPillarTex() {
    var c = document.createElement("canvas");
    c.width = 128; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(0, 0, 128, 512);
    ctx.save();
    ctx.translate(64, 256);
    ctx.rotate(-Math.PI * 0.5);
    drawIgHandle(ctx, 18, 0, "@globalcarcordoba", C_BLACK, 1.15);
    ctx.restore();
    return newTex(c);
  }

  function createOperaGlassStickersTex() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);
    // Two small white/black round stickers
    ctx.fillStyle = C_WHITE;
    ctx.beginPath(); ctx.arc(105, 86, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C_BLACK;
    ctx.beginPath(); ctx.arc(105, 86, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C_WHITE;
    ctx.beginPath(); ctx.arc(165, 134, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C_BLACK;
    ctx.beginPath(); ctx.arc(165, 134, 20, 0, Math.PI * 2); ctx.fill();
    // Small white JOMA sticker at bottom
    drawJoma(ctx, 128, 216, 0.52, C_WHITE, C_BLACK);
    return newTex(c);
  }

  function buildBoltedFlareGeo(innerR, outerR, depthW, segs) {
    var sh = new THREE.Shape();
    for (var i = 0; i <= segs; i++) {
      var a = (i / segs) * Math.PI;
      var px = Math.cos(a) * outerR, py = Math.sin(a) * outerR;
      if (i === 0) sh.moveTo(px, py); else sh.lineTo(px, py);
    }
    for (var j = segs; j >= 0; j--) {
      var a2 = (j / segs) * Math.PI;
      sh.lineTo(Math.cos(a2) * innerR, Math.sin(a2) * innerR);
    }
    sh.closePath();
    var geo = new THREE.ExtrudeGeometry(sh, { depth: depthW, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.010, bevelSegments: 2 });
    geo.translate(0, 0, -depthW * 0.5);
    geo.rotateY(Math.PI * 0.5);
    return geo;
  }

  function decalMat(tex, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({
      map: tex,
      transparent: true,
      depthWrite: false,
      roughness: 0.34,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    }, extra || {}));
  }

  function decorate(ctx) {
    var bodyGroup = ctx.bodyGroup;
    var P = ctx.parts;
    var fB = P.frontBumper;
    var rB = P.rearBumper;
    var Wg = P.wing;
    var m = ctx.mats || {};
    var d = ctx.dims;
    var fz = d.fz, rz = d.rz, halfW = d.halfW, fullW = d.fullW;
    var roofY = d.roofY, floorY = d.floorY, sillTopY = d.sillTopY;
    var halfCabBot = d.halfCabBot, halfCabTop = d.halfCabTop;
    var halfBase = d.halfBase, archWellR = d.archWellR;
    var archCenterY = (d.archCenterY !== undefined) ? d.archCenterY : 0.216;
    var ws = d.widthScale || 1.02;
    var noseCurve = (d.noseCurve !== undefined) ? d.noseCurve : 0.08;
    var tailCurve = (d.tailCurve !== undefined) ? d.tailCurve : 0.07;

    var zRearBot = d.cab.rearBot[0], yRearBot = d.cab.rearBot[1];
    var zRearTop = d.cab.rearTop[0], yRearTop = d.cab.rearTop[1];
    var zFrontTop = d.cab.frontTop[0], yFrontTop = d.cab.frontTop[1];
    var zFrontBot = d.cab.frontBot[0], yFrontBot = d.cab.frontBot[1];

    var blackMat = new THREE.MeshStandardMaterial({ color: lin(0x111216), roughness: 0.80, metalness: 0.10 });
    var gunmetalMat = new THREE.MeshStandardMaterial({ color: lin(0x26292e), roughness: 0.56, metalness: 0.22, envMap: m.envMap, envMapIntensity: 0.45 });
    var whiteMat = new THREE.MeshStandardMaterial({ color: lin(0xf4f6f9), roughness: 0.38, metalness: 0.06 });
    var limeMat = m.paint || new THREE.MeshStandardMaterial({ color: lin(0xcbd822), roughness: 0.28, metalness: 0.24 });
    var rivetMat = new THREE.MeshStandardMaterial({ color: lin(0xcbd5e1), roughness: 0.28, metalness: 0.85 });
    var exhaustMat = new THREE.MeshStandardMaterial({ color: lin(0x6b7280), roughness: 0.34, metalness: 0.82 });
    var boreMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
    var brakeMat = m.brake || new THREE.MeshStandardMaterial({ color: lin(0xb91c1c), emissive: 0xcc141e, emissiveIntensity: 0.55, roughness: 0.18 });
    var revMat = m.rev || new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.22 });
    var smokeMat = new THREE.MeshStandardMaterial({ color: lin(0x2a1418), roughness: 0.16, metalness: 0.38 });

    var mkCurved = (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.createCurvedPlane)
      ? window.CMR.CarProfilesHD.createCurvedPlane
      : function (w, h) { return new THREE.PlaneGeometry(w, h); };

    // 1. Windshield sunstrip (AUTOPARTES CBA) + lower windshield JOMA
    var wsAng = Math.atan2(zFrontBot - zFrontTop, yFrontTop - yFrontBot);
    var ssT = 0.88;
    var ssPlane = new THREE.Mesh(
      mkCurved(halfCabTop * 1.92, 0.125, 8, 2, 0.024, 0.004),
      new THREE.MeshBasicMaterial({ map: createSunstripTex(), transparent: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    ssPlane.position.set(
      0,
      yFrontBot + (yFrontTop - yFrontBot) * ssT + Math.sin(wsAng) * 0.042,
      zFrontBot + (zFrontTop - zFrontBot) * ssT + Math.cos(wsAng) * 0.042
    );
    ssPlane.rotation.x = -wsAng;
    bodyGroup.add(ssPlane);

    var wbT = 0.12;
    var wbPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(halfCabBot * 1.66, 0.105),
      decalMat(createWindshieldBottomTex(), { roughness: 0.22 })
    );
    wbPlane.position.set(
      0,
      yFrontBot + (yFrontTop - yFrontBot) * wbT + Math.sin(wsAng) * 0.042,
      zFrontBot + (zFrontTop - zFrontBot) * wbT + Math.cos(wsAng) * 0.042
    );
    wbPlane.rotation.x = -wsAng;
    bodyGroup.add(wbPlane);

    var CB = window.CMR.CarBodies;
    var noseTaper = (d.noseTaper !== undefined) ? d.noseTaper : 0.08;
    var tailTaper = (d.tailTaper !== undefined) ? d.tailTaper : 0.07;
    var fbOpts = {
      isFront: true, profile: d.fbProf, bevel: d.fbBevel || 0.024,
      refHalfW: 0.90 * ws, startZ: fz - 0.14, endZ: fz + 0.22,
      taper: noseTaper, curveZ: noseCurve
    };
    var frontBodyOpts = {
      isFront: true, profile: d.frontProfile, bevel: d.frontBevel || 0.052,
      refHalfW: halfW, startZ: d.noseStartZ, endZ: d.noseEndZ,
      taper: noseTaper, curveZ: noseCurve,
      tumble: d.bodyTumble, tumbleStart: 0.38, minY: floorY - 0.052, maxY: sillTopY + 0.052
    };
    var rearBodyOpts = {
      isFront: false, profile: d.rearProfile, bevel: d.rearBevel || 0.052,
      refHalfW: halfW, startZ: d.tailStartZ, endZ: d.tailEndZ,
      taper: tailTaper, curveZ: tailCurve,
      tumble: d.bodyTumble, tumbleStart: 0.38, minY: floorY - 0.052, maxY: sillTopY + 0.052
    };
    var rbOpts = {
      isFront: false, profile: d.rbProf, bevel: d.rbBevel || 0.024,
      refHalfW: 0.89 * ws, startZ: rz + 0.12, endZ: rz - 0.20,
      taper: tailTaper, curveZ: tailCurve
    };

    // 2. Front M3-style bumper decal — 100% adherent to fbProf (CERO bordes flotando!)
    if (CB && CB.buildSculptedFacePatch && d.fbProf) {
      CB.buildSculptedFacePatch(Object.assign({
        yMin: floorY - 0.015, yMax: 0.435,
        halfSpan: 0.90 * ws - 0.032, nx: 18, ny: 10, push: 0.005
      }, fbOpts), decalMat(createFrontBumperTex(), { transparent: false, roughness: 0.34 }), fB);
    }

    // 3. Dual black E36 kidney grilles + smoked rectangular XX headlights flush with frontProfile
    var hlY = 0.515;
    var kgPt = (CB && CB.evalSculptedFace) ? CB.evalSculptedFace(frontBodyOpts, 0, hlY, 0.004) : [0, hlY, fz + 0.10];
    for (var ks = -1; ks <= 1; ks += 2) {
      var kp = (CB && CB.evalSculptedFace) ? CB.evalSculptedFace(frontBodyOpts, ks * 0.145, hlY, 0.002) : [ks * 0.145, hlY, kgPt[2]];
      var kg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.115, 0.022), blackMat);
      kg.position.set(kp[0], kp[1], kp[2] - 0.004);
      fB.add(kg);
    }

    var hlXTex = createHeadlightXTex();
    var hlXMat = new THREE.MeshStandardMaterial({
      map: hlXTex, emissive: 0xdbeafe, emissiveMap: hlXTex, emissiveIntensity: 0.18,
      roughness: 0.14, metalness: 0.32
    });
    for (var hs = -1; hs <= 1; hs += 2) {
      var hp = (CB && CB.evalSculptedFace) ? CB.evalSculptedFace(frontBodyOpts, hs * 0.54 * ws, hlY, 0.004) : [hs * 0.54 * ws, hlY, kgPt[2] - 0.02];
      var hlMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.115, 0.024), hlXMat);
      hlMesh.position.set(hp[0], hp[1], hp[2] - 0.004);
      hlMesh.rotation.y = hs * 0.09;
      fB.add(hlMesh);
      var cpH = (CB && CB.evalSculptedFace) ? CB.evalSculptedFace(frontBodyOpts, hs * 0.72 * ws, hlY, 0.003) : [hs * 0.72 * ws, hlY, hp[2] - 0.015];
      var corn = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.110, 0.022), smokeMat);
      corn.position.set(cpH[0], cpH[1], cpH[2] - 0.004);
      corn.rotation.y = hs * 0.22;
      fB.add(corn);
      var hGrp = (hs > 0) ? ctx.hlGrpL : ctx.hlGrpR;
      if (hGrp) {
        hGrp.position.set(hp[0], hp[1], hp[2] + 0.02);
        hGrp.rotation.set(0, 0, 0);
      }
    }

    // 4. Bolted matte-black overfender flares + silver rivets on all 4 wheels
    var flareOut = 0.056;
    var flareGeo = buildBoltedFlareGeo(archWellR, archWellR + flareOut, 0.125, ctx.isMobCar ? 10 : 18);
    var rivGeo = new THREE.SphereGeometry(0.008, 6, 4);
    var archX = Math.max(halfW, 0.91) + 0.012;
    var wheelSpots = [
      [1, halfBase, P.leftPanel], [1, -halfBase, P.leftPanel],
      [-1, halfBase, P.rightPanel], [-1, -halfBase, P.rightPanel]
    ];
    for (var wi = 0; wi < wheelSpots.length; wi++) {
      var sgn = wheelSpots[wi][0], wz = wheelSpots[wi][1], grp = wheelSpots[wi][2];
      var fl = new THREE.Mesh(flareGeo, blackMat);
      fl.position.set(sgn * archX, archCenterY, wz);
      fl.castShadow = !ctx.isShadowLite;
      grp.add(fl);
      if (!ctx.isMobCar) {
        var rRiv = archWellR + flareOut * 0.62;
        for (var ri = 0; ri < 7; ri++) {
          var ang = 0.22 + (ri / 6) * (Math.PI - 0.44);
          var rv = new THREE.Mesh(rivGeo, rivetMat);
          rv.position.set(sgn * (archX + 0.068), archCenterY + Math.sin(ang) * rRiv, wz + Math.cos(ang) * rRiv);
          grp.add(rv);
        }
      }
    }

    // 5. Chartreuse side skirts + subtle 3D black E36 rub strip
    var skLen = Math.max(0.7, (halfBase - archWellR - 0.02) * 2.0);
    for (var ss = -1; ss <= 1; ss += 2) {
      var sp = (ss > 0) ? P.leftPanel : P.rightPanel;
      var sk = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, skLen), limeMat);
      sk.position.set(ss * (halfW - 0.006), floorY + 0.055, 0);
      sp.add(sk);
    }

    // 6. White C-pillar @globalcarcordoba (exact 3D basis matching addExactPillar!) + opera-glass stickers
    var pBotX = (d.pBotX !== undefined) ? d.pBotX : (halfCabBot - 0.025);
    var pTopX = (d.pTopX !== undefined) ? d.pTopX : (halfCabTop - 0.015);
    var cPW = (d.cPW !== undefined) ? d.cPW : 0.155;
    var cpMat = decalMat(createCPillarTex(), { transparent: true, roughness: 0.40 });
    var opMat = decalMat(createOperaGlassStickersTex(), { roughness: 0.22 });
    var tumbleAng = Math.atan2(halfCabBot - halfCabTop, yRearTop - yRearBot);
    var halfCabMid = (halfCabBot + halfCabTop) * 0.5 + 0.030;
    var midCabY = (yRearBot + yRearTop) * 0.5 - 0.02;
    var cpMidZ = (zRearBot + zRearTop) * 0.5;
    for (var cs = -1; cs <= 1; cs += 2) {
      var cpLen = Math.hypot((pTopX - pBotX), (yRearTop - yRearBot + 0.02), (zRearTop - zRearBot - 0.01));
      var cp = new THREE.Mesh(new THREE.PlaneGeometry(cPW * 0.84, cpLen * 0.86), cpMat);
      if (CB && CB.placePillarDecal) {
        CB.placePillarDecal(cp, cs, pBotX, yRearBot - 0.01, zRearBot + 0.02, pTopX, yRearTop + 0.01, zRearTop + 0.01, 0.064, 0.005);
      }
      bodyGroup.add(cp);

      var op = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), opMat);
      op.position.set(cs * halfCabMid, midCabY, cpMidZ + 0.22);
      op.rotation.order = "YXZ";
      op.rotation.y = cs * Math.PI * 0.5;
      op.rotation.x = -tumbleAng;
      bodyGroup.add(op);
    }

    // 7. High molded dark gunmetal ducktail spoiler (FIXED, no airbrake!)
    var dkSpan = fullW * 0.88;
    var dkZ = rz + 0.06;
    var dkY = 0.705;
    var dkSh = new THREE.Shape();
    dkSh.moveTo(0.20, -0.01);
    dkSh.quadraticCurveTo(0.05, 0.02, -0.06, 0.08);
    dkSh.quadraticCurveTo(-0.16, 0.145, -0.22, 0.205);
    dkSh.lineTo(-0.25, 0.190);
    dkSh.quadraticCurveTo(-0.17, 0.10, -0.04, -0.01);
    dkSh.closePath();
    var dkGeo = new THREE.ExtrudeGeometry(dkSh, { depth: dkSpan, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.010, bevelSegments: 2, curveSegments: 10 });
    dkGeo.translate(0, 0, -dkSpan * 0.5);
    dkGeo.rotateY(-Math.PI * 0.5);
    var dkPos = dkGeo.attributes.position;
    for (var di = 0; di < dkPos.count; di++) {
      var dx = dkPos.getX(di), dz = dkPos.getZ(di);
      var du = Math.abs(dx) / (dkSpan * 0.5);
      dkPos.setZ(di, dz + tailCurve * 0.72 * du * du);
    }
    dkGeo.computeVertexNormals();
    var dkMesh = new THREE.Mesh(dkGeo, gunmetalMat);
    dkMesh.position.set(0, dkY, dkZ);
    dkMesh.castShadow = !ctx.isShadowLite;
    Wg.add(dkMesh);

    // 8. Rear trunk face & rear bumper — 100% adherent patches (CERO piezas flotantes ni clipping!)
    if (CB && CB.buildSculptedFacePatch && d.rearProfile) {
      CB.buildSculptedFacePatch(Object.assign({
        yMin: 0.445, yMax: 0.675,
        halfSpan: halfW - 0.065, nx: 16, ny: 6, push: 0.005
      }, rearBodyOpts), decalMat(createRearTrunkTex(), { transparent: false, roughness: 0.50 }), rB);
    }
    if (CB && CB.buildSculptedFacePatch && d.rbProf) {
      CB.buildSculptedFacePatch(Object.assign({
        yMin: floorY - 0.005, yMax: 0.435,
        halfSpan: 0.89 * ws - 0.032, nx: 18, ny: 8, push: 0.005
      }, rbOpts), decalMat(createRearBumperTex(), { transparent: false, roughness: 0.36 }), rB);
    }

    // E36 red/smoked horizontal rectangular 3D taillights strictly OUTSIDE trunk patch!
    var tlY = 0.580;
    for (var ts = -1; ts <= 1; ts += 2) {
      var tp = (CB && CB.evalSculptedFace) ? CB.evalSculptedFace(rearBodyOpts, ts * 0.58 * ws, tlY, 0.018) : [ts * 0.58 * ws, tlY, rz - 0.11];
      var tg = new THREE.Group();
      tg.position.set(tp[0], tp[1], tp[2]);
      tg.rotation.y = ts * -0.07;
      var tHouse = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.145, 0.026), blackMat);
      tHouse.position.z = 0.006;
      var tRedBot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.070, 0.012), brakeMat);
      tRedBot.position.set(0, -0.028, -0.009);
      var tRedTop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.056, 0.012), brakeMat);
      tRedTop.position.set(ts * 0.07, 0.034, -0.009);
      var tRev = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.054, 0.012), revMat);
      tRev.position.set(-ts * 0.105, 0.034, -0.009);
      var tLine = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.007, 0.015), blackMat);
      tLine.position.set(0, 0.006, -0.010);
      tg.add(tHouse, tRedBot, tRedTop, tRev, tLine);
      rB.add(tg);
    }

    // 9. Rear glass large white JOMA decal (YXZ order -> normal UP & BACK!)
    var rgAng = Math.atan2(zRearTop - zRearBot, yRearTop - yRearBot);
    var tRG = 0.26;
    var rgDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(halfCabTop * 1.62, 0.20),
      decalMat(createRearGlassTex(), { roughness: 0.24 })
    );
    rgDecal.rotation.order = "YXZ";
    rgDecal.rotation.y = Math.PI;
    rgDecal.rotation.x = -rgAng;
    rgDecal.position.set(
      0,
      yRearBot + (yRearTop - yRearBot) * tRG + Math.sin(rgAng) * 0.042,
      zRearBot + (zRearTop - zRearBot) * tRG - Math.cos(rgAng) * 0.042
    );
    bodyGroup.add(rgDecal);

    // 10. Single exhaust pipe on LEFT side (+X)
    var exX = 0.48 * ws, exY = floorY + 0.055, exZ = rz - 0.21;
    var exGeo = new THREE.CylinderGeometry(0.052, 0.052, 0.24, 12);
    exGeo.rotateX(Math.PI * 0.5);
    var exMesh = new THREE.Mesh(exGeo, exhaustMat);
    exMesh.position.set(exX, exY, exZ);
    exMesh.rotation.y = 0.08;
    var exBore = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.040, 0.25, 10), boreMat);
    exBore.rotateX(Math.PI * 0.5);
    exBore.position.copy(exMesh.position);
    exBore.rotation.y = 0.08;
    rB.add(exMesh, exBore);

    // 11. Short roof antenna on rear-center
    var ant = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.010, 0.24, 6), blackMat);
    ant.position.set(0, roofY + 0.12, zRearTop + 0.14);
    ant.rotation.x = -0.22;
    bodyGroup.add(ant);

    return { wingBuilt: true, activeWing: null, exhaustPos: new THREE.Vector3(exX, exY, exZ - 0.12) };
  }

  window.CMR.E36LarvaLivery = {
    drawSideLivery: drawSideLivery,
    createHoodTex: createHoodTex,
    createRoofTex: createRoofTex,
    decorate: decorate
  };
})();
