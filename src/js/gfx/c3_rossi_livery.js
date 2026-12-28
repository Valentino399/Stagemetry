/* ==========================================================
   STAGEMETRY v6.2.20 — Livery y Detalles 3D Oficiales
   Lumière C3 Rally2 | Santino Rossi / M. Baucero (#49 / #78)
   EXCLUSIVO para este vehículo. No se aplica a ningún tramo ni otro auto.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var C_PURPLE   = "#6D2FA8";
  var C_BLACK    = "#141417";
  var C_WHITE    = "#FFFFFF";
  var C_YELLOW   = "#F2E205";
  var C_ORANGE49 = "#F26E1B";
  var C_GOLD     = "#E8A317";
  var C_GOLD_HI  = "#F5CB42";
  var C_RED_RG   = "#E6332A";
  var C_RED_RG2  = "#C81E1A";
  var C_TEAL_V   = "#2BB5A0";
  var C_SILVER   = "#8E9299";
  var C_DAVANTI  = "#F06A24";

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

  function drawArgFlag(ctx, x, y, w, h) {
    ctx.fillStyle = "#74ACDF";
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y + h / 3, w, h / 3);
    ctx.fillStyle = "#F6B40E";
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawVialRG(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    var rg = ctx.createRadialGradient(132, -16, 4, 126, -8, 42);
    rg.addColorStop(0, C_RED_RG);
    rg.addColorStop(0.65, C_RED_RG);
    rg.addColorStop(1, C_RED_RG2);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(124, -6, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = C_RED_RG2;
    ctx.beginPath();
    ctx.arc(134, 8, 28, Math.PI * 0.1, Math.PI * 0.9);
    ctx.fill();

    ctx.fillStyle = C_WHITE;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.font = "900 84px Arial, sans-serif";
    ctx.fillText("vial", -2, 0);
    ctx.textAlign = "left";
    ctx.font = "900 86px Arial, sans-serif";
    ctx.fillText("RG", 6, 0);
    ctx.restore();
  }

  function drawRossiAuto(ctx, cx, cy, scale, stacked) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    var gg = ctx.createLinearGradient(0, -28, 0, 22);
    gg.addColorStop(0, C_GOLD_HI);
    gg.addColorStop(1, C_GOLD);
    ctx.fillStyle = gg;
    ctx.textBaseline = "middle";
    if (stacked) {
      ctx.textAlign = "center";
      ctx.font = "italic 900 54px Arial, sans-serif";
      ctx.fillText("rossi", 0, -4);
      ctx.fillStyle = C_WHITE;
      ctx.font = "700 18px Arial, sans-serif";
      ctx.fillText("AUTOMOTORES", 0, 30);
    } else {
      ctx.textAlign = "right";
      ctx.font = "italic 900 58px Arial, sans-serif";
      ctx.fillText("rossi", -6, 0);
      ctx.fillStyle = C_WHITE;
      ctx.textAlign = "left";
      ctx.font = "700 22px Arial, sans-serif";
      ctx.fillText("AUTOMOTORES", 12, 2);
    }
    ctx.restore();
  }

  function drawAutorace(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = C_BLACK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 32px Arial, sans-serif";
    ctx.fillText("autorace", 0, 0);
    ctx.restore();
  }

  function drawRUS(ctx, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = C_WHITE;
    for (var f = 0; f < 3; f++) {
      ctx.beginPath();
      ctx.moveTo(-48 + f * 3, -10 + f * 7);
      ctx.lineTo(-22 + f * 2, -16 + f * 7);
      ctx.lineTo(-26 + f * 2, -9 + f * 7);
      ctx.closePath();
      ctx.fill();
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "900 34px Arial, sans-serif";
    ctx.fillText("RUS", -16, 2);
    ctx.restore();
  }

  // ------------------------------------------------------------------
  // 1. SIDE LIVERY (2048 x 512) — Aligned to real C3 Rally2 UV bounds!
  //    Front wheel ~ x=358, doors ~ x=659..1510, rear wheel ~ x=1751
  //    Mirrored geometry on right side, UNMIRRORED readable text!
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

    // Base violeta
    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, W, H);

    // Front bumper lower dark panel + white autorace diagonal band
    pGeo([[0, 355], [175, 355], [195, H], [0, H]], C_BLACK);
    pGeo([[0, 275], [165, 225], [200, 272], [0, 340]], C_WHITE);
    for (var fi = 0; fi < 3; fi++) {
      var fx = 18 + fi * 34;
      pGeo([[fx, 366], [fx + 16, 366], [fx + 48, 468], [fx + 32, 468]], C_WHITE);
    }

    // White arch contour around front wheel (x=358, arch top y=180)
    pGeo([[120, 512], [148, 285], [268, 160], [448, 160], [568, 285], [596, 512],
          [556, 512], [532, 305], [428, 198], [288, 198], [184, 305], [160, 512]], C_WHITE);

    // 4 short white diagonal bars under front window
    for (var bi = 0; bi < 4; bi++) {
      var bx = 700 + bi * 56;
      pGeo([[bx, 56], [bx + 32, 56], [bx - 4, 114], [bx - 36, 114]], C_WHITE);
    }

    // Lower door dark carbon/black panel + violet rocker with diagonal white stripes
    pGeo([[590, 360], [1495, 360], [1445, 458], [590, 458]], C_BLACK);
    pGeo([[590, 458], [1455, 458], [1435, 512], [590, 512]], C_PURPLE);
    for (var si = 0; si < 3; si++) {
      var sx = 720 + si * 235;
      pGeo([[sx, 458], [sx + 56, 458], [sx + 26, 512], [sx - 30, 512]], C_WHITE);
    }

    // Rear quarter & C-pillar base in matte black
    pGeo([[1385, 360], [1615, 0], [W, 0], [W, H], [1310, H]], C_BLACK);

    // Aggressive jagged lightning-cut white diagonal band rising from rear door to C-pillar
    pGeo([
      [1215, 458], [1545, 0], [1640, 0],
      [1395, 265], [1448, 265], [1312, 458]
    ], C_WHITE);

    // Secondary white highlight cut above rear wheel arch
    pGeo([
      [1425, 230], [1655, 30], [1835, 30], [1935, 165],
      [1890, 178], [1805, 74], [1670, 74], [1465, 252]
    ], C_WHITE);

    // White arch contour around rear wheel (x=1751, arch top y=180)
    pGeo([[1515, 512], [1542, 285], [1662, 160], [1840, 160], [1960, 285], [1986, 512],
          [1946, 512], [1922, 305], [1820, 198], [1682, 198], [1578, 305], [1554, 512]], C_WHITE);

    // Rear bumper corner purple triangle + white diagonal stripes
    pGeo([[1948, 325], [W, 325], [W, 472], [1970, 472]], C_PURPLE);
    for (var ri = 0; ri < 3; ri++) {
      var rx = 1962 + ri * 28;
      pGeo([[rx, 376], [rx + 14, 376], [rx + 36, 466], [rx + 22, 466]], C_WHITE);
    }

    // Door panel seam lines
    ctx.strokeStyle = "rgba(0,0,0,0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx(660), 36); ctx.lineTo(lx(660), 452);
    ctx.moveTo(lx(1080), 36); ctx.lineTo(lx(1080), 452);
    ctx.moveTo(lx(1490), 36); ctx.lineTo(lx(1450), 452);
    ctx.stroke();

    // Door handles
    ctx.fillStyle = "#0e0e12";
    ctx.fillRect(lx(955) - 24, 118, 48, 12);
    ctx.fillRect(lx(1360) - 24, 118, 48, 12);

    // --- READABLE TEXT & SPONSORS (NEVER MIRRORED!) ---
    drawAutorace(ctx, lx(88), 282, 0.86);

    // DAVANTI (above front wheel arch)
    ctx.save();
    ctx.translate(lx(358), 112);
    ctx.fillStyle = C_DAVANTI;
    ctx.beginPath();
    ctx.moveTo(-108, 0);
    ctx.quadraticCurveTo(-92, -22, -74, -4);
    ctx.quadraticCurveTo(-90, 18, -108, 0);
    ctx.fill();
    ctx.fillStyle = C_WHITE;
    ctx.beginPath();
    ctx.arc(-88, -2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "900 34px Arial, sans-serif";
    ctx.fillText("DAVANTI", -64, 1);
    ctx.restore();

    // Huge center door sponsor: vial RG
    drawVialRG(ctx, lx(1040), 255, 1.56);

    // Lower black door panel sponsors
    // 1. BARRACA MALDONADO
    ctx.save();
    ctx.translate(lx(810), 408);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 22px Arial, sans-serif";
    ctx.fillText("BARRACA", -6, -12);
    ctx.font = "900 21px Arial, sans-serif";
    ctx.fillText("MALDONADO", 0, 10);
    ctx.font = "700 8px Arial, sans-serif";
    ctx.fillText("MATERIALES DE CONSTRUCCIÓN", 0, 27);
    ctx.beginPath();
    ctx.moveTo(52, -16); ctx.lineTo(66, -26); ctx.lineTo(80, -16);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // 2. FRCN RACING BRAKES
    ctx.save();
    ctx.translate(lx(1065), 408);
    ctx.fillStyle = C_WHITE;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.font = "900 42px Arial, sans-serif";
    ctx.fillText("FRCN", -4, 0);
    ctx.textAlign = "left";
    ctx.font = "800 16px Arial, sans-serif";
    ctx.fillText("RACING", 2, -10);
    ctx.fillText("BRAKES", 2, 10);
    ctx.restore();

    // 3. Venezia & ASOCIADOS
    ctx.save();
    ctx.translate(lx(1310), 406);
    ctx.textBaseline = "middle";
    ctx.fillStyle = C_TEAL_V;
    ctx.textAlign = "right";
    ctx.font = "900 48px Arial, sans-serif";
    ctx.fillText("V", -44, -2);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "left";
    ctx.font = "800 28px Arial, sans-serif";
    ctx.fillText("enezia", -44, 0);
    ctx.fillStyle = "#CBD5E1";
    ctx.font = "700 11px Arial, sans-serif";
    ctx.fillText("& ASOCIADOS", -40, 20);
    ctx.restore();

    // RUS (rear bumper side corner)
    drawRUS(ctx, lx(1975), 240, 0.56);

    return newTex(c);
  }

  // ------------------------------------------------------------------
  // 2. TOP / HOOD LIVERY (1024 x 1024)
  //    In buildSculptedExtrude: uTop = 1 - (x-minX)/sx, vTop = (z-minZ)/sz
  //    Hood sits at canvas y=28 (front) .. y=330 (windshield).
  //    Text is drawn with scale(-1, -1) so it reads UPRIGHT and unmirrored from the front!
  // ------------------------------------------------------------------
  function createHoodTex() {
    var W = 1024, H = 1024;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, W, H);

    // Front black edge wrapping upper grille emblem (y=0..82)
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, W, 82);

    // White & black dynamic side slashes near hood vents
    poly(ctx, [[0, 62], [195, 62], [135, 330], [0, 275]], C_BLACK);
    poly(ctx, [[W, 62], [W - 195, 62], [W - 135, 330], [W, 275]], C_BLACK);
    poly(ctx, [[26, 78], [122, 78], [84, 282], [12, 248]], C_WHITE);
    poly(ctx, [[W - 26, 78], [W - 122, 78], [W - 84, 282], [W - 12, 248]], C_WHITE);

    // Hood side vents (dark)
    ctx.fillStyle = "#0e0e12";
    ctx.fillRect(196, 150, 124, 78);
    ctx.fillRect(W - 320, 150, 124, 78);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 3;
    ctx.strokeRect(196, 150, 124, 78);
    ctx.strokeRect(W - 320, 150, 124, 78);

    // Upright & unmirrored hood text when viewed from the front (scale(-1, -0.64) keeps red circle well-proportioned on elongated UV!)
    ctx.save();
    ctx.translate(W * 0.5, 195);
    ctx.scale(-1, -0.64);
    drawVialRG(ctx, -20, 18, 1.38);
    // Small white mark above vial RG (closer to windshield = larger canvas y = negative local y)
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(-92, -68, 184, 10);
    ctx.fillRect(-74, -84, 148, 8);
    ctx.restore();

    // Rear hatch top shoulder (y=700..1024): clean matte black matching tailgate
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 700, W, H - 700);
    poly(ctx, [[0, 680], [240, 680], [160, 725], [0, 725]], C_WHITE);
    poly(ctx, [[W, 680], [W - 240, 680], [W - 160, 725], [W, 725]], C_WHITE);

    return newTex(c);
  }

  function createRoofTex() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, 512, 512);
    poly(ctx, [[0, 345], [512, 345], [512, 512], [0, 512]], C_BLACK);
    poly(ctx, [[0, 290], [512, 290], [512, 350], [0, 350]], C_WHITE);
    return newTex(c);
  }

  function createSunstripTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, 1024, 16);
    ctx.fillRect(0, 114, 1024, 14);
    ctx.fillStyle = C_YELLOW;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 84px Arial, sans-serif";
    ctx.fillText("CROSSMASTER", 512, 66, 940);
    return newTex(c);
  }

  function createFrontNoseTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 384;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, 1024, 384);

    // Lower matte black bumper skirt
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 232, 1024, 152);

    // Diagonal white autorace bands on left & right sides
    poly(ctx, [[0, 134], [240, 190], [240, 250], [0, 204]], C_WHITE);
    poly(ctx, [[1024, 134], [784, 190], [784, 250], [1024, 204]], C_WHITE);

    // White diagonal corner stripes
    for (var i = 0; i < 3; i++) {
      var lx = 18 + i * 26;
      poly(ctx, [[lx, 248], [lx + 12, 248], [lx + 42, 348], [lx + 30, 348]], C_WHITE);
      var rx = 1006 - i * 26;
      poly(ctx, [[rx, 248], [rx - 12, 248], [rx - 42, 348], [rx - 30, 348]], C_WHITE);
    }

    // Center lower trapezoidal black grille with thin white outline
    poly(ctx, [[268, 112], [756, 112], [790, 338], [234, 338]], C_WHITE);
    poly(ctx, [[276, 120], [748, 120], [780, 330], [244, 330]], C_BLACK);

    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    for (var gx = 260; gx < 770; gx += 18) {
      ctx.beginPath(); ctx.moveTo(gx, 124); ctx.lineTo(gx, 326); ctx.stroke();
    }

    // GP/// inside lower grille
    ctx.fillStyle = C_SILVER;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 108px Arial, sans-serif";
    ctx.fillText("GP///", 512, 228);

    // santinorossi.com.ar above lower grille
    ctx.fillStyle = C_WHITE;
    ctx.font = "800 34px Arial, sans-serif";
    ctx.fillText("santinorossi.com.ar", 512, 62);

    // Side sponsors: autorace + rossi AUTOMOTORES
    drawAutorace(ctx, 118, 194, 0.90);
    drawAutorace(ctx, 906, 194, 0.90);
    drawRossiAuto(ctx, 134, 304, 0.78, true);
    drawRossiAuto(ctx, 890, 304, 0.78, true);

    return newTex(c);
  }

  // Split rear tailgate texture into UPPER (hatch) and LOWER (bumper) so neither clips!
  function createRearUpperTex() {
    var W = 1024, H = 280;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, W, H);

    // Two thick jagged white diagonal bands descending left-ward
    poly(ctx, [[780, 0], [935, 0], [740, H], [595, H]], C_WHITE);
    poly(ctx, [[640, 0], [740, 0], [545, H], [445, H]], C_WHITE);

    // Rear number 78 (black bold italic on upper-right white band)
    ctx.fillStyle = C_BLACK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 112px Arial, sans-serif";
    ctx.fillText("78", 748, 88);

    // Left top: LOOM FOREST VILLAGE
    ctx.save();
    ctx.translate(290, 78);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 50px Arial, sans-serif";
    ctx.fillText("L  OM", 0, 0);
    ctx.strokeStyle = C_WHITE;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-26, -2, 18, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-26, -2, 10, 0, Math.PI * 1.5); ctx.stroke();
    ctx.font = "600 11px Arial, sans-serif";
    ctx.fillText("FOREST VILLAGE", 0, 32);
    ctx.restore();

    // Left bottom: tecnomyl with circled T
    ctx.save();
    ctx.translate(310, 206);
    ctx.fillStyle = C_WHITE;
    ctx.beginPath(); ctx.arc(-112, 0, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C_BLACK;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 30px Arial, sans-serif";
    ctx.fillText("T", -112, 2);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "left";
    ctx.font = "italic 900 38px Arial, sans-serif";
    ctx.fillText("tecnomyl", -78, 2);
    ctx.restore();

    // Center-right: TECKART with top swoosh
    ctx.save();
    ctx.translate(610, 206);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "italic 900 36px Arial, sans-serif";
    ctx.fillText("TECKART", 0, 4);
    ctx.beginPath();
    ctx.moveTo(-80, -16); ctx.quadraticCurveTo(0, -30, 84, -14);
    ctx.lineTo(76, -8); ctx.quadraticCurveTo(0, -22, -76, -10);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    return newTex(c);
  }

  function createRearLowerTex() {
    var W = 1024, H = 320;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, W, H);

    // Continue the two diagonal white bands into center bumper
    poly(ctx, [[595, 0], [740, 0], [580, 175], [450, 175]], C_WHITE);
    poly(ctx, [[445, 0], [545, 0], [390, 175], [295, 175]], C_WHITE);

    // Subtle matte black lower bumper plate recess outline
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 4;
    ctx.strokeRect(365, 118, 294, 96);

    // Lower purple triangles with 4 white diagonal stripes at outer corners
    poly(ctx, [[0, 110], [180, 175], [180, H], [0, H]], C_PURPLE);
    poly(ctx, [[W, 110], [W - 180, 175], [W - 180, H], [W, H]], C_PURPLE);
    for (var i = 0; i < 4; i++) {
      var lx = 18 + i * 32;
      poly(ctx, [[lx, 198], [lx + 14, 198], [lx + 42, 292], [lx + 28, 292]], C_WHITE);
      var rx = W - 18 - i * 32;
      poly(ctx, [[rx, 198], [rx - 14, 198], [rx - 42, 292], [rx - 28, 292]], C_WHITE);
    }

    // Bumper corners: RUS
    drawRUS(ctx, 102, 72, 0.90);
    drawRUS(ctx, 882, 72, 0.90);

    return newTex(c);
  }

  function createRearGlassDecalTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 192;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 1024, 192);
    drawRossiAuto(ctx, 512, 110, 1.48, false);
    return newTex(c);
  }

  function createSideWindowDecalTex() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 256);

    ctx.fillStyle = C_ORANGE49;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 132px Arial, sans-serif";
    ctx.fillText("49", 210, 74);

    drawArgFlag(ctx, 90, 152, 46, 28);
    drawArgFlag(ctx, 90, 196, 46, 28);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "left";
    ctx.font = "800 32px Arial, sans-serif";
    ctx.fillText("S. Rossi", 148, 168);
    ctx.fillText("M. Baucero", 148, 212);

    return newTex(c);
  }

  function createCPillarTex() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, 256, 512);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 44px Arial, sans-serif";
    ctx.fillText("ZONA", 128, 100);
    ctx.fillText("RACE", 128, 144);
    ctx.beginPath();
    ctx.moveTo(56, 270); ctx.lineTo(74, 238); ctx.lineTo(92, 270);
    ctx.closePath(); ctx.fill();
    ctx.textAlign = "left";
    ctx.font = "900 40px Arial, sans-serif";
    ctx.fillText("GEA", 104, 258);
    ctx.textAlign = "center";
    ctx.font = "italic 900 44px Arial, sans-serif";
    ctx.lineWidth = 5;
    ctx.strokeStyle = C_WHITE;
    ctx.strokeText("Curletto", 128, 376);
    ctx.fillStyle = C_BLACK;
    ctx.fillText("Curletto", 128, 376);
    return newTex(c);
  }

  function createWingTextTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 160;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, 1024, 160);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 84px Arial, sans-serif";
    ctx.fillText("GP-MOTORSPORT", 512, 82, 960);
    return newTex(c);
  }

  function createEndplateTex() {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = C_WHITE;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    ctx.font = "italic 900 72px Arial, sans-serif";
    ctx.fillText("4", 82, 66);
    ctx.textAlign = "left";
    ctx.font = "italic 900 38px Arial, sans-serif";
    ctx.fillText("NODOS", 86, 68);
    return newTex(c);
  }

  function createRoofSideMarkTex() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 64);
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(28, 18, 86, 18);
    ctx.fillRect(36, 10, 70, 5);
    ctx.fillRect(380, 20, 92, 14);
    ctx.fillRect(392, 10, 68, 5);
    return newTex(c);
  }

  function decalMat(tex, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({
      map: tex,
      transparent: true,
      depthWrite: false,
      roughness: 0.36,
      metalness: 0.10,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    }, extra || {}));
  }

  // Attach Lumière C3 Rally2 decals & exclusive 3D geometry
  function decorate(ctx) {
    var bodyGroup = ctx.bodyGroup;
    var parts = ctx.parts;
    var m = ctx.mats || {};
    var d = ctx.dims;
    var fz = d.fz, rz = d.rz, halfW = d.halfW, roofY = d.roofY, roofZ = d.roofZ;
    var zFrontTop = d.zFrontTop, zFrontBot = d.zFrontBot, zRearTop = d.zRearTop;
    var zRearBot = (d.zRearBot !== undefined) ? d.zRearBot : (rz + 0.16);
    var yFrontTop = (d.yFrontTop !== undefined) ? d.yFrontTop : 1.25;
    var yFrontBot = (d.yFrontBot !== undefined) ? d.yFrontBot : 0.73;
    var yRearTop = (d.yRearTop !== undefined) ? d.yRearTop : 1.24;
    var yRearBot = (d.yRearBot !== undefined) ? d.yRearBot : 0.75;
    var halfCabBot = d.halfCabBot, halfCabTop = d.halfCabTop;
    var sillTopY = d.sillTopY, floorY = d.floorY;
    var ws = d.widthScale || 1.0;
    var noseCurve = (d.noseCurve !== undefined) ? d.noseCurve : 0.14;
    var tailCurve = (d.tailCurve !== undefined) ? d.tailCurve : 0.10;

    var blackMat = new THREE.MeshStandardMaterial({ color: lin(0x141417), roughness: 0.72, metalness: 0.12 });
    var darkBoreMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
    var purpleMat = m.paint || new THREE.MeshStandardMaterial({ color: lin(0x6D2FA8), roughness: 0.36, metalness: 0.32 });
    var redStopMat = new THREE.MeshStandardMaterial({ color: lin(0xe62020), emissive: 0xff1e1e, emissiveIntensity: 0.78, roughness: 0.24 });
    var drlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef6ff, emissiveIntensity: 0.92, roughness: 0.14 });
    var brakeMat = m.brake || redStopMat;
    var revMat = m.rev || new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.25 });

    var mkCurved = (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.createCurvedPlane)
      ? window.CMR.CarProfilesHD.createCurvedPlane
      : function (w, h) { return new THREE.PlaneGeometry(w, h); };

    // 1. Windshield CROSSMASTER yellow sunstrip (aligned to exact windshield slope & bevel)
    var wsAng = Math.atan2(zFrontBot - zFrontTop, yFrontTop - yFrontBot);
    var tSS = 0.87;
    var ssY = yFrontBot + (yFrontTop - yFrontBot) * tSS + Math.sin(wsAng) * 0.044;
    var ssZ = zFrontBot + (zFrontTop - zFrontBot) * tSS + Math.cos(wsAng) * 0.044;
    var ssPlane = new THREE.Mesh(
      mkCurved(halfCabTop * 1.88, 0.125, 8, 2, 0.032, 0.004),
      new THREE.MeshBasicMaterial({ map: createSunstripTex(), transparent: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    ssPlane.position.set(0, ssY, ssZ);
    ssPlane.rotation.x = -wsAng;
    bodyGroup.add(ssPlane);

    var CB = window.CMR.CarBodies;
    var noseTaper = (d.noseTaper !== undefined) ? d.noseTaper : 0.14;
    var tailTaper = (d.tailTaper !== undefined) ? d.tailTaper : 0.11;
    var hb = (d.halfBase !== undefined) ? d.halfBase : 1.27;
    var fbOpts = {
      isFront: true, profile: d.fbProf, bevel: d.fbBevel || 0.026,
      refHalfW: 0.90 * ws, startZ: fz - 0.14, endZ: fz + 0.22,
      taper: noseTaper, curveZ: noseCurve
    };
    var frontBodyOpts = {
      isFront: true, profile: d.frontProfile, bevel: d.frontBevel || 0.052,
      refHalfW: halfW, startZ: hb + 0.08, endZ: fz + 0.12,
      taper: noseTaper, curveZ: noseCurve,
      tumble: d.bodyTumble || 0.078, tumbleStart: 0.38, minY: floorY - 0.052, maxY: sillTopY + 0.052
    };
    var rearBodyOpts = {
      isFront: false, profile: d.rearProfile, bevel: d.rearBevel || 0.052,
      refHalfW: halfW, startZ: -hb - 0.06, endZ: rz - 0.06,
      taper: tailTaper, curveZ: tailCurve,
      tumble: d.bodyTumble || 0.078, tumbleStart: 0.38, minY: floorY - 0.052, maxY: sillTopY + 0.052
    };
    var rbOpts = {
      isFront: false, profile: d.rbProf, bevel: d.rbBevel || 0.026,
      refHalfW: 0.89 * ws, startZ: rz + 0.12, endZ: rz - 0.20,
      taper: tailTaper, curveZ: tailCurve
    };

    // 2. Front nose fascia — 100% adherent to fbProf (CERO bordes flotando!)
    if (CB && CB.buildSculptedFacePatch && d.fbProf) {
      CB.buildSculptedFacePatch(Object.assign({
        yMin: floorY - 0.015, yMax: 0.440,
        halfSpan: 0.90 * ws - 0.034, nx: 18, ny: 10, push: 0.005
      }, fbOpts), decalMat(createFrontNoseTex(), { transparent: false, roughness: 0.44 }), parts.frontBumper);
    }

    // Upper matte black grille bar + Lumière diamond emblem flush with frontProfile
    var epC = (CB && CB.evalSculptedFace && d.frontProfile) ? CB.evalSculptedFace(frontBodyOpts, 0, 0.505, 0.006) : [0, 0.505, fz + 0.10];
    var embGroup = new THREE.Group();
    var embOuter = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.105, 0.020), blackMat);
    embOuter.rotation.z = Math.PI * 0.25;
    embOuter.scale.set(0.78, 1.08, 1.0);
    var embBar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.026, 0.018), blackMat);
    embGroup.add(embOuter, embBar);
    embGroup.position.set(epC[0], epC[1], epC[2] - 0.003);
    parts.frontBumper.add(embGroup);

    // Upper split DRL LED strips flush with frontProfile
    for (var ds = -1; ds <= 1; ds += 2) {
      var dpC = (CB && CB.evalSculptedFace && d.frontProfile) ? CB.evalSculptedFace(frontBodyOpts, ds * 0.52 * ws, 0.575, 0.006) : [ds * 0.52 * ws, 0.575, fz + 0.04];
      var drl = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.022, 0.026), drlMat);
      drl.position.set(dpC[0], dpC[1], dpC[2] - 0.004);
      drl.rotation.y = ds * 0.22;
      parts.frontBumper.add(drl);
    }

    // Align lower split headlights flush with frontProfile
    if (CB && CB.evalSculptedFace && d.frontProfile && ctx.hlGrpL && ctx.hlGrpR) {
      var hlPL = CB.evalSculptedFace(frontBodyOpts,  0.54 * ws, 0.495, 0.002);
      var hlPR = CB.evalSculptedFace(frontBodyOpts, -0.54 * ws, 0.495, 0.002);
      ctx.hlGrpL.position.set(hlPL[0], hlPL[1], hlPL[2] - 0.018);
      ctx.hlGrpR.position.set(hlPR[0], hlPR[1], hlPR[2] - 0.018);
    }

    // 3. Rear tailgate: split UPPER (hatch) + LOWER (bumper) — 100% adherent patches!
    if (CB && CB.buildSculptedFacePatch && d.rearProfile) {
      CB.buildSculptedFacePatch(Object.assign({
        yMin: 0.455, yMax: 0.705,
        halfSpan: halfW - 0.068, nx: 16, ny: 6, push: 0.005
      }, rearBodyOpts), decalMat(createRearUpperTex(), { transparent: false, roughness: 0.46 }), parts.rearBumper);
    }
    if (CB && CB.buildSculptedFacePatch && d.rbProf) {
      CB.buildSculptedFacePatch(Object.assign({
        yMin: floorY - 0.005, yMax: 0.445,
        halfSpan: 0.89 * ws - 0.034, nx: 18, ny: 8, push: 0.005
      }, rbOpts), decalMat(createRearLowerTex(), { transparent: false, roughness: 0.50 }), parts.rearBumper);
    }

    // Rounded-square 3D C3 Rally2 taillights strictly OUTSIDE upper hatch patch!
    for (var ts = -1; ts <= 1; ts += 2) {
      var tpC = (CB && CB.evalSculptedFace && d.rearProfile) ? CB.evalSculptedFace(rearBodyOpts, ts * 0.60 * ws, 0.605, 0.020) : [ts * 0.60 * ws, 0.605, rz - 0.11];
      var tlG = new THREE.Group();
      tlG.position.set(tpC[0], tpC[1], tpC[2]);
      tlG.rotation.y = ts * -0.14;
      var tlHouse = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.19, 0.030), blackMat);
      tlHouse.position.z = 0.008;
      var tlLens = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.165, 0.014), brakeMat);
      tlLens.position.z = -0.010;
      var tlRev = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.048, 0.016), revMat);
      tlRev.position.set(-ts * 0.05, -0.03, -0.011);
      tlG.add(tlHouse, tlLens, tlRev);
      parts.rearBumper.add(tlG);
    }

    // Purple upper strip above rear window + third brake light
    var rgAng = Math.atan2(zRearTop - zRearBot, yRearTop - yRearBot);
    var topStrip = new THREE.Mesh(new THREE.BoxGeometry(halfCabTop * 1.88, 0.048, 0.045), purpleMat);
    topStrip.position.set(0, roofY - 0.022, zRearTop - 0.052);
    var thirdStop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.028, 0.032), redStopMat);
    thirdStop.position.set(0, roofY - 0.022, zRearTop - 0.078);
    bodyGroup.add(topStrip, thirdStop);

    // Rear glass decal: rossi AUTOMOTORES (YXZ order so normal points UP & BACK!)
    var tRG = 0.22;
    var rgY = yRearBot + (yRearTop - yRearBot) * tRG + Math.sin(rgAng) * 0.044;
    var rgZ = zRearBot + (zRearTop - zRearBot) * tRG - Math.cos(rgAng) * 0.044;
    var rgDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(halfCabTop * 1.56, 0.16),
      decalMat(createRearGlassDecalTex(), { roughness: 0.25 })
    );
    rgDecal.rotation.order = "YXZ";
    rgDecal.rotation.y = Math.PI;
    rgDecal.rotation.x = -rgAng;
    rgDecal.position.set(0, rgY, rgZ);
    bodyGroup.add(rgDecal);

    // 4. Side rear windows (49 + Arg flags + S. Rossi / M. Baucero) & C-pillar (ZONA RACE, GEA, Curletto)
    var swTex = createSideWindowDecalTex();
    var swMat = decalMat(swTex, { roughness: 0.22 });
    var cpTex = createCPillarTex();
    var cpMat = decalMat(cpTex, { transparent: false, roughness: 0.44 });
    var rmTex = createRoofSideMarkTex();
    var rmMat = decalMat(rmTex, { roughness: 0.40 });
    var tumbleAng = Math.atan2(halfCabBot - halfCabTop, yRearTop - yRearBot);
    var halfCabMid = (halfCabBot + halfCabTop) * 0.5 + 0.040;
    var midCabY = (sillTopY + roofY) * 0.5 - 0.02;
    var cpMidZ = (zRearBot + zRearTop) * 0.5 + 0.06;

    var pBotX = (d.pBotX !== undefined) ? d.pBotX : (halfCabBot - 0.025);
    var pTopX = (d.pTopX !== undefined) ? d.pTopX : (halfCabTop - 0.015);
    var cPW = (d.cPW !== undefined) ? d.cPW : 0.095;
    var cpLenC = Math.hypot(pTopX - pBotX, yRearTop - yRearBot + 0.02, zRearTop - zRearBot - 0.01);
    for (var s = -1; s <= 1; s += 2) {
      var sw = new THREE.Mesh(new THREE.PlaneGeometry(0.50, 0.24), swMat);
      sw.position.set(s * (halfCabMid - 0.010), midCabY, -0.58);
      sw.rotation.order = "YXZ";
      sw.rotation.y = s * Math.PI * 0.5;
      sw.rotation.x = -tumbleAng;
      bodyGroup.add(sw);

      // C-pillar sail panel glued directly onto addExactPillar (ZONA RACE, GEA, Curletto)
      var cp = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(0.18, cPW * 1.4), cpLenC * 0.84), cpMat);
      if (CB && CB.placePillarDecal) {
        CB.placePillarDecal(cp, s, pBotX, yRearBot - 0.01, zRearBot + 0.02, pTopX, yRearTop + 0.01, zRearTop + 0.01, 0.064, 0.005);
      }
      bodyGroup.add(cp);

      // Two small white roof-edge marks above side windows
      var rm = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.075), rmMat);
      rm.position.set(s * (halfCabTop + 0.026), roofY - 0.014, roofZ);
      rm.rotation.y = s * Math.PI * 0.5;
      bodyGroup.add(rm);
    }

    // 5. Large matte black hatchback rear wing (GP-MOTORSPORT + 4NODOS endplates, FIXED — no airbrake!)
    var wSpan = halfCabTop * 2.28;
    var wY = roofY + 0.055;
    var wZ = zRearTop - 0.18;
    var wingPlane = new THREE.Mesh(new THREE.BoxGeometry(wSpan, 0.055, 0.34), blackMat);
    wingPlane.position.set(0, wY, wZ);
    wingPlane.rotation.x = 0.14;
    wingPlane.castShadow = !ctx.isShadowLite;

    var wingText = new THREE.Mesh(
      new THREE.PlaneGeometry(wSpan * 0.94, 0.12),
      decalMat(createWingTextTex(), { transparent: false, roughness: 0.42 })
    );
    wingText.position.set(0, wY + 0.020, wZ - 0.175);
    wingText.rotation.y = Math.PI;
    parts.wing.add(wingPlane, wingText);

    var epTex = createEndplateTex();
    var epMat = new THREE.MeshStandardMaterial({ map: epTex, roughness: 0.48, metalness: 0.14 });
    var epGeo = new THREE.BoxGeometry(0.036, 0.22, 0.40);
    for (var es = -1; es <= 1; es += 2) {
      var ep = new THREE.Mesh(epGeo, [epMat, epMat, blackMat, blackMat, blackMat, blackMat]);
      ep.position.set(es * wSpan * 0.5, wY - 0.04, wZ + 0.02);
      parts.wing.add(ep);
      var st = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.16), blackMat);
      st.position.set(es * 0.34, wY - 0.12, wZ + 0.08);
      parts.wing.add(st);
    }

    // 6. Single dark round exhaust on LEFT side (+X is left in vehicle local coords!)
    var exGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.26, 12);
    exGeo.rotateX(Math.PI * 0.5);
    var exMesh = new THREE.Mesh(exGeo, blackMat);
    exMesh.position.set(0.46, floorY + 0.055, rz - 0.205);
    var exBore = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.27, 10), darkBoreMat);
    exBore.rotateX(Math.PI * 0.5);
    exBore.position.copy(exMesh.position);
    parts.rearBumper.add(exMesh, exBore);

    return { wingBuilt: true, activeWing: null, exhaustPos: exMesh.position.clone() };
  }

  window.CMR.C3RossiLivery = {
    drawSideLivery: drawSideLivery,
    createHoodTex: createHoodTex,
    createRoofTex: createRoofTex,
    decorate: decorate
  };
})();
