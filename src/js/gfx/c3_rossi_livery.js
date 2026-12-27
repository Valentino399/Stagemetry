/* ==========================================================
   STAGEMETRY v6.2.12 — Livery y Detalles 3D Oficiales
   Lumière C3 Rally2 | Santino Rossi (#49 / #78)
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
    // Red/coral circle behind/right of G
    var rg = ctx.createRadialGradient(132, -16, 4, 126, -8, 42);
    rg.addColorStop(0, C_RED_RG);
    rg.addColorStop(0.65, C_RED_RG);
    rg.addColorStop(1, C_RED_RG2);
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(124, -6, 38, 0, Math.PI * 2);
    ctx.fill();
    // Subtle dark cut crescent for two-tone feel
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
    // Wing/feather icon on left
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
  // 1. SIDE LIVERY (2048 x 512) — Mirrored geometry, UNMIRRORED text!
  // ------------------------------------------------------------------
  function drawSideLivery(isRight) {
    var W = 2048, H = 512;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    // Helper maps logical X (0 = FRONT, W = REAR) to canvas X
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

    // Front bumper lower dark panel
    pGeo([[0, 360], [235, 360], [260, H], [0, H]], C_BLACK);
    // White autorace band on front bumper
    pGeo([[0, 290], [210, 240], [260, 286], [0, 355]], C_WHITE);
    // Diagonal white stripes on lower front bumper corner
    for (var fi = 0; fi < 3; fi++) {
      var fx = 42 + fi * 38;
      pGeo([[fx, 368], [fx + 20, 368], [fx + 62, 468], [fx + 42, 468]], C_WHITE);
    }

    // White arch contour around front wheel (approx x=470)
    pGeo([[265, 512], [295, 290], [420, 175], [585, 175], [685, 285], [705, 512],
          [660, 512], [642, 305], [558, 212], [440, 212], [335, 305], [308, 512]], C_WHITE);

    // 4 short white diagonal bars under front window
    for (var bi = 0; bi < 4; bi++) {
      var bx = 735 + bi * 52;
      pGeo([[bx, 78], [bx + 30, 78], [bx - 6, 134], [bx - 36, 134]], C_WHITE);
    }

    // Lower door dark carbon/black panel + violet base with diagonal white stripes
    pGeo([[685, 375], [1395, 375], [1345, 470], [685, 470]], C_BLACK);
    pGeo([[685, 470], [1355, 470], [1335, 512], [685, 512]], C_PURPLE);
    for (var si = 0; si < 3; si++) {
      var sx = 770 + si * 210;
      pGeo([[sx, 470], [sx + 54, 470], [sx + 26, 512], [sx - 28, 512]], C_WHITE);
    }

    // Rear quarter & C-pillar in matte black
    pGeo([[1285, 375], [1565, 0], [W, 0], [W, H], [1220, H]], C_BLACK);

    // Aggressive jagged lightning-cut white diagonal band rising from rear door to C-pillar
    pGeo([
      [1110, 470], [1485, 0], [1585, 0],
      [1315, 275], [1370, 275], [1215, 470]
    ], C_WHITE);
    // Secondary white highlight cut above rear wheel arch
    pGeo([
      [1345, 235], [1615, 25], [1765, 25], [1875, 165],
      [1825, 175], [1730, 72], [1625, 72], [1390, 258]
    ], C_WHITE);

    // White arch contour around rear wheel (approx x=1580)
    pGeo([[1385, 512], [1415, 285], [1535, 175], [1705, 175], [1810, 285], [1835, 512],
          [1790, 512], [1770, 305], [1685, 212], [1555, 212], [1455, 305], [1428, 512]], C_WHITE);

    // Rear bumper corner purple triangle + white diagonal stripes
    pGeo([[1850, 330], [W, 330], [W, 475], [1890, 475]], C_PURPLE);
    for (var ri = 0; ri < 3; ri++) {
      var rx = 1880 + ri * 40;
      pGeo([[rx, 378], [rx + 18, 378], [rx + 46, 466], [rx + 28, 466]], C_WHITE);
    }

    // Panel seam lines
    ctx.strokeStyle = "rgba(0,0,0,0.42)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(lx(700), 42); ctx.lineTo(lx(700), 455);
    ctx.moveTo(lx(1120), 42); ctx.lineTo(lx(1120), 455);
    ctx.moveTo(lx(1420), 42); ctx.lineTo(lx(1380), 455);
    ctx.stroke();

    // Door handles
    ctx.fillStyle = "#0e0e12";
    ctx.fillRect(lx(975) - 24, 132, 48, 12);
    ctx.fillRect(lx(1310) - 24, 132, 48, 12);

    // --- READABLE TEXT & SPONSORS (NEVER MIRRORED!) ---
    // autorace (front bumper white band)
    drawAutorace(ctx, lx(102), 298, 1.0);

    // DAVANTI (front fender, orange drop/arrow icon on left of text)
    ctx.save();
    ctx.translate(lx(460), 134);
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
    ctx.font = "900 32px Arial, sans-serif";
    ctx.fillText("DAVANTI", -66, 1);
    ctx.restore();

    // Huge center door sponsor: vial RG
    drawVialRG(ctx, lx(995), 278, 1.48);

    // Lower black door panel sponsors (left-to-right logically)
    // 1. BARRACA MALDONADO
    ctx.save();
    ctx.translate(lx(815), 422);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 22px Arial, sans-serif";
    ctx.fillText("BARRACA", -6, -12);
    ctx.font = "900 21px Arial, sans-serif";
    ctx.fillText("MALDONADO", 0, 10);
    ctx.font = "700 8px Arial, sans-serif";
    ctx.fillText("MATERIALES DE CONSTRUCCIÓN", 0, 27);
    // Small roof/house icon upper-right of BARRACA
    ctx.beginPath();
    ctx.moveTo(52, -16); ctx.lineTo(66, -26); ctx.lineTo(80, -16);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // 2. FRCN RACING BRAKES
    ctx.save();
    ctx.translate(lx(1045), 422);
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
    ctx.translate(lx(1250), 420);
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

    // RUS (rear bumper corner)
    drawRUS(ctx, lx(1930), 278, 0.72);

    return newTex(c);
  }

  // ------------------------------------------------------------------
  // 2. FRONT FASCIA / HOOD / BUMPER DECAL (1024 x 512)
  // ------------------------------------------------------------------
  function createHoodTex() {
    var W = 1024, H = 1024;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    // Clean roof-tone base on lower half of top map, hood on upper/front area
    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, W, H);

    // Hood panel area (v=0.60..1.0 -> y=0..410 in UV vTop flipped or drawn near bottom; in buildSculptedExtrude vTop = (pz - minZ)/sz, canvas y=0 is v=1 -> front!)
    // Front black edge wrapping upper grille emblem
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, W, 86);
    // White & black dynamic side slashes near hood vents
    poly(ctx, [[0, 60], [185, 60], [130, 320], [0, 260]], C_BLACK);
    poly(ctx, [[W, 60], [W - 185, 60], [W - 130, 320], [W, 260]], C_BLACK);
    poly(ctx, [[30, 80], [120, 80], [82, 270], [15, 240]], C_WHITE);
    poly(ctx, [[W - 30, 80], [W - 120, 80], [W - 82, 270], [W - 15, 240]], C_WHITE);

    // Hood side vents (dark)
    ctx.fillStyle = "#0e0e12";
    ctx.fillRect(190, 145, 130, 82);
    ctx.fillRect(W - 320, 145, 130, 82);
    ctx.strokeStyle = "rgba(255,255,255,0.16)";
    ctx.lineWidth = 3;
    ctx.strokeRect(190, 145, 130, 82);
    ctx.strokeRect(W - 320, 145, 130, 82);

    // Small white top-of-hood mark (faithful geometric mark near windshield)
    ctx.fillStyle = C_WHITE;
    ctx.fillRect(420, 268, 184, 10);
    ctx.fillRect(438, 250, 148, 8);

    // Large center hood: vial RG
    drawVialRG(ctx, W * 0.5 - 20, 165, 1.38);

    // Clean roof-back blend (no invented sponsors)
    poly(ctx, [[0, 740], [W, 740], [W, H], [0, H]], C_BLACK);
    poly(ctx, [[120, 740], [420, 740], [260, H], [0, H]], C_WHITE);
    poly(ctx, [[W - 120, 740], [W - 420, 740], [W - 260, H], [W, H]], C_WHITE);

    return newTex(c);
  }

  function createRoofTex() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");
    // Clean violet -> white -> black toward rear/C-pillar (NO invented sponsors)
    ctx.fillStyle = C_PURPLE;
    ctx.fillRect(0, 0, 512, 512);
    poly(ctx, [[0, 340], [512, 340], [512, 512], [0, 512]], C_BLACK);
    poly(ctx, [[0, 285], [512, 285], [512, 348], [0, 348]], C_WHITE);
    return newTex(c);
  }

  function createSunstripTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, 1024, 128);
    // Subtle violet top/bottom trim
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
    ctx.fillRect(0, 238, 1024, 146);

    // Diagonal white autorace bands on left & right sides
    poly(ctx, [[0, 140], [235, 195], [235, 255], [0, 210]], C_WHITE);
    poly(ctx, [[1024, 140], [789, 195], [789, 255], [1024, 210]], C_WHITE);

    // Subtle white diagonal corner stripes
    for (var i = 0; i < 3; i++) {
      var lx = 18 + i * 26;
      poly(ctx, [[lx, 250], [lx + 12, 250], [lx + 42, 350], [lx + 30, 350]], C_WHITE);
      var rx = 1006 - i * 26;
      poly(ctx, [[rx, 250], [rx - 12, 250], [rx - 42, 350], [rx - 30, 350]], C_WHITE);
    }

    // Center lower trapezoidal black grille with thin white outline
    poly(ctx, [[268, 118], [756, 118], [790, 336], [234, 336]], C_WHITE);
    poly(ctx, [[276, 126], [748, 126], [780, 328], [244, 328]], C_BLACK);

    // Grille mesh
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 2;
    for (var gx = 260; gx < 770; gx += 18) {
      ctx.beginPath(); ctx.moveTo(gx, 130); ctx.lineTo(gx, 325); ctx.stroke();
    }

    // GP/// inside lower grille
    ctx.fillStyle = C_SILVER;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 108px Arial, sans-serif";
    ctx.fillText("GP///", 512, 232);

    // santinorossi.com.ar above lower grille
    ctx.fillStyle = C_WHITE;
    ctx.font = "800 34px Arial, sans-serif";
    ctx.fillText("santinorossi.com.ar", 512, 66);

    // Side sponsors: autorace + rossi AUTOMOTORES
    drawAutorace(ctx, 115, 200, 0.92);
    drawAutorace(ctx, 909, 200, 0.92);
    drawRossiAuto(ctx, 132, 304, 0.78, true);
    drawRossiAuto(ctx, 892, 304, 0.78, true);

    return newTex(c);
  }

  function createRearTailgateTex() {
    var W = 1024, H = 512;
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");

    // Matte black tailgate base
    ctx.fillStyle = C_BLACK;
    ctx.fillRect(0, 0, W, H);

    // Two thick aggressive jagged white diagonal bands from upper-right to lower-center
    poly(ctx, [[760, 0], [920, 0], [640, 390], [490, 390]], C_WHITE);
    poly(ctx, [[620, 0], [720, 0], [440, 390], [340, 390]], C_WHITE);

    // Lower purple triangles with 3-4 white diagonal stripes at outer bottom corners
    poly(ctx, [[0, 330], [185, 390], [185, H], [0, H]], C_PURPLE);
    poly(ctx, [[W, 330], [W - 185, 390], [W - 185, H], [W, H]], C_PURPLE);
    for (var i = 0; i < 4; i++) {
      var lx = 18 + i * 32;
      poly(ctx, [[lx, 412], [lx + 14, 412], [lx + 42, 492], [lx + 28, 492]], C_WHITE);
      var rx = W - 18 - i * 32;
      poly(ctx, [[rx, 412], [rx - 14, 412], [rx - 42, 492], [rx - 28, 492]], C_WHITE);
    }

    // Rear number 78 (black bold italic on upper-right white band)
    ctx.fillStyle = C_BLACK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 108px Arial, sans-serif";
    ctx.fillText("78", 748, 88);

    // Left top: LOOM FOREST VILLAGE
    ctx.save();
    ctx.translate(215, 86);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 54px Arial, sans-serif";
    ctx.fillText("L  OM", 0, 0);
    // Spiral globe replacing first O
    ctx.strokeStyle = C_WHITE;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-28, -2, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-28, -2, 11, 0, Math.PI * 1.5); ctx.stroke();
    ctx.font = "600 12px Arial, sans-serif";
    ctx.fillText("FOREST VILLAGE", 0, 34);
    ctx.restore();

    // Left bottom: tecnomyl with circled T
    ctx.save();
    ctx.translate(225, 214);
    ctx.fillStyle = C_WHITE;
    ctx.beginPath(); ctx.arc(-118, 0, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C_BLACK;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "900 32px Arial, sans-serif";
    ctx.fillText("T", -118, 2);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "left";
    ctx.font = "italic 900 42px Arial, sans-serif";
    ctx.fillText("tecnomyl", -82, 2);
    ctx.restore();

    // Center-right: TECKART with top swoosh
    ctx.save();
    ctx.translate(580, 214);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "italic 900 40px Arial, sans-serif";
    ctx.fillText("TECKART", 0, 4);
    ctx.beginPath();
    ctx.moveTo(-88, -18); ctx.quadraticCurveTo(0, -34, 92, -16);
    ctx.lineTo(84, -10); ctx.quadraticCurveTo(0, -24, -84, -12);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // Bumper corners: RUS
    drawRUS(ctx, 98, 305, 0.90);
    drawRUS(ctx, 882, 305, 0.90);

    return newTex(c);
  }

  function createRearGlassDecalTex() {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 192;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 1024, 192);
    drawRossiAuto(ctx, 512, 118, 1.48, false);
    return newTex(c);
  }

  function createSideWindowDecalTex() {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 512, 256);

    // 49 bold italic orange
    ctx.fillStyle = C_ORANGE49;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "italic 900 132px Arial, sans-serif";
    ctx.fillText("49", 210, 74);

    // Two Argentine flags + S. Rossi / M. Baucero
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
    ctx.clearRect(0, 0, 256, 512);
    ctx.fillStyle = C_WHITE;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    // ZONA RACE
    ctx.font = "italic 900 44px Arial, sans-serif";
    ctx.fillText("ZONA", 128, 92);
    ctx.fillText("RACE", 128, 134);
    // GEA + triangle icon
    ctx.beginPath();
    ctx.moveTo(56, 266); ctx.lineTo(74, 234); ctx.lineTo(92, 266);
    ctx.closePath(); ctx.fill();
    ctx.textAlign = "left";
    ctx.font = "900 40px Arial, sans-serif";
    ctx.fillText("GEA", 104, 254);
    // Curletto (retro white outline)
    ctx.textAlign = "center";
    ctx.font = "italic 900 44px Arial, sans-serif";
    ctx.lineWidth = 5;
    ctx.strokeStyle = C_WHITE;
    ctx.strokeText("Curletto", 128, 368);
    ctx.fillStyle = C_BLACK;
    ctx.fillText("Curletto", 128, 368);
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
      roughness: 0.34,
      metalness: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    }, extra || {}));
  }

  // Attach Lumière C3 Rally2 decals & exclusive 3D geometry
  function decorate(ctx) {
    var spec = ctx.spec;
    var bodyGroup = ctx.bodyGroup;
    var parts = ctx.parts;
    var d = ctx.dims;
    var fz = d.fz, rz = d.rz, halfW = d.halfW, roofY = d.roofY, roofZ = d.roofZ;
    var zFrontTop = d.zFrontTop, zFrontBot = d.zFrontBot, zRearTop = d.zRearTop;
    var halfCabBot = d.halfCabBot, halfCabTop = d.halfCabTop;
    var sillTopY = d.sillTopY, floorY = d.floorY;

    var blackMat = new THREE.MeshStandardMaterial({ color: 0x141417, roughness: 0.62, metalness: 0.18 });
    var redStopMat = new THREE.MeshStandardMaterial({ color: 0xe62020, emissive: 0xff1e1e, emissiveIntensity: 0.75, roughness: 0.25 });
    var drlMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xeef6ff, emissiveIntensity: 0.85, roughness: 0.15 });

    // 1. Windshield CROSSMASTER yellow sunstrip
    var ssPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(halfCabTop * 1.92, 0.13),
      new THREE.MeshBasicMaterial({ map: createSunstripTex(), transparent: false, polygonOffset: true, polygonOffsetFactor: -3 })
    );
    ssPlane.position.set(0, roofY - 0.055, zFrontTop + 0.065);
    ssPlane.rotation.x = -0.78;
    bodyGroup.add(ssPlane);

    // 2. Front nose fascia (curvada al contorno real del paragolpes, sin bordes flotantes!)
    var mkCurved = (window.CMR.CarProfilesHD && window.CMR.CarProfilesHD.createCurvedPlane)
      ? window.CMR.CarProfilesHD.createCurvedPlane
      : function (w, h) { return new THREE.PlaneGeometry(w, h); };
    var noseDecal = new THREE.Mesh(
      mkCurved(halfW * 1.66, 0.38, 10, 4, 0.11, 0.01),
      decalMat(createFrontNoseTex(), { transparent: false, roughness: 0.42 })
    );
    noseDecal.position.set(0, 0.33, fz + 0.192);
    parts.frontBumper.add(noseDecal);

    // Matte black Lumière diamond emblem on upper grille (IP-safe)
    var embGroup = new THREE.Group();
    var embOuter = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.022), blackMat);
    embOuter.rotation.z = Math.PI * 0.25;
    embOuter.scale.set(0.78, 1.08, 1.0);
    var embBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.018, 0.020), blackMat);
    embGroup.add(embOuter, embBar);
    embGroup.position.set(0, 0.525, fz + 0.095);
    parts.frontBumper.add(embGroup);

    // Upper split DRL LED strips
    for (var ds = -1; ds <= 1; ds += 2) {
      var drl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.024, 0.04), drlMat);
      drl.position.set(ds * 0.56 * d.widthScale, 0.625, fz + 0.01);
      drl.rotation.y = ds * 0.20;
      parts.frontBumper.add(drl);
    }

    // 3. Rear tailgate decal (curvada al portón trasero, sin bordes flotantes!)
    var tgDecal = new THREE.Mesh(
      mkCurved(halfW * 1.68, 0.50, 10, 4, 0.09, 0.01),
      decalMat(createRearTailgateTex(), { transparent: false, roughness: 0.44 })
    );
    tgDecal.position.set(0, 0.45, rz - 0.155);
    tgDecal.rotation.y = Math.PI;
    parts.rearBumper.add(tgDecal);

    // Third brake light centered above rear window
    var thirdStop = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.036, 0.032), redStopMat);
    thirdStop.position.set(0, roofY - 0.02, zRearTop - 0.06);
    bodyGroup.add(thirdStop);

    // Rear glass decal: rossi AUTOMOTORES
    var rgDecal = new THREE.Mesh(
      new THREE.PlaneGeometry(halfCabTop * 1.56, 0.16),
      decalMat(createRearGlassDecalTex(), { roughness: 0.25 })
    );
    rgDecal.position.set(0, 0.85, rz + 0.22);
    rgDecal.rotation.y = Math.PI;
    rgDecal.rotation.x = 0.52;
    bodyGroup.add(rgDecal);

    // 4. Side rear windows: 49 + Arg flags + S. Rossi / M. Baucero (readable BOTH sides!)
    var swTex = createSideWindowDecalTex();
    var swMat = decalMat(swTex, { roughness: 0.2 });
    var cpTex = createCPillarTex();
    var cpMat = decalMat(cpTex, { roughness: 0.4 });
    var rmTex = createRoofSideMarkTex();
    var rmMat = decalMat(rmTex, { roughness: 0.4 });

    for (var s = -1; s <= 1; s += 2) {
      var sw = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.25), swMat);
      sw.position.set(s * (halfCabBot * 0.895), sillTopY + 0.24, -0.56 * d.lenScale);
      sw.rotation.order = "YXZ";
      sw.rotation.y = s * Math.PI * 0.5;
      sw.rotation.x = -0.30;
      bodyGroup.add(sw);

      // C-pillar logos (ZONA RACE, GEA, Curletto)
      var cp = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.40), cpMat);
      cp.position.set(s * (halfCabBot * 0.890), sillTopY + 0.22, -1.02 * d.lenScale);
      cp.rotation.order = "YXZ";
      cp.rotation.y = s * Math.PI * 0.5;
      cp.rotation.x = -0.30;
      bodyGroup.add(cp);

      // Two small white roof-edge marks above side windows
      var rm = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.08), rmMat);
      rm.position.set(s * (halfCabTop + 0.015), roofY - 0.015, roofZ);
      rm.rotation.y = s * Math.PI * 0.5;
      bodyGroup.add(rm);
    }

    // 5. Large matte black hatchback rear wing (GP-MOTORSPORT + 4NODOS endplates)
    var wSpan = halfCabTop * 2.28;
    var wY = roofY + 0.05;
    var wZ = zRearTop - 0.20;
    var wingPlane = new THREE.Mesh(new THREE.BoxGeometry(wSpan, 0.05, 0.34), blackMat);
    wingPlane.position.set(0, wY, wZ);
    wingPlane.rotation.x = 0.14;
    wingPlane.castShadow = !ctx.isShadowLite;

    var wingText = new THREE.Mesh(
      new THREE.PlaneGeometry(wSpan * 0.94, 0.12),
      decalMat(createWingTextTex(), { transparent: false, roughness: 0.4 })
    );
    wingText.position.set(0, wY + 0.015, wZ - 0.175);
    wingText.rotation.y = Math.PI;
    parts.wing.add(wingPlane, wingText);

    var epTex = createEndplateTex();
    var epMat = new THREE.MeshStandardMaterial({ map: epTex, roughness: 0.48, metalness: 0.15 });
    var epGeo = new THREE.BoxGeometry(0.036, 0.22, 0.40);
    for (var es = -1; es <= 1; es += 2) {
      var ep = new THREE.Mesh(epGeo, [epMat, epMat, blackMat, blackMat, blackMat, blackMat]);
      ep.position.set(es * wSpan * 0.5, wY - 0.04, wZ + 0.02);
      parts.wing.add(ep);
      var st = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.16), blackMat);
      st.position.set(es * 0.34, wY - 0.12, wZ + 0.08);
      parts.wing.add(st);
    }

    // 6. Single dark round exhaust on LEFT side (+X is left in vehicle local coords)
    var exGeo = new THREE.CylinderGeometry(0.058, 0.058, 0.28, 12);
    exGeo.rotateX(Math.PI * 0.5);
    var exMesh = new THREE.Mesh(exGeo, blackMat);
    exMesh.position.set(-0.46, floorY + 0.05, rz - 0.20);
    parts.rearBumper.add(exMesh);

    return { wingBuilt: true, activeWing: wingPlane, exhaustPos: exMesh.position.clone() };
  }

  window.CMR.C3RossiLivery = {
    drawSideLivery: drawSideLivery,
    createHoodTex: createHoodTex,
    createRoofTex: createRoofTex,
    decorate: decorate
  };
})();
