/* ==========================================================
   Stagemetry v5.39 — Motor 3D de Rotondas e Intercambiadores
   (window.CMR.RoundaboutsHD)
   - Anillo circular 360° con winding CCW verificado (+Y arriba),
     textura PBR HD armonizada con la ruta principal y delantal
     interior adoquinado / de grava.
   - Embocaduras curvas en trompeta (flared bellmouth aprons) en
     los 4 brazos (entrada, salida oficial y 2 brazos bloqueados)
     para conectar suavemente la rotonda con todas las calles.
   - Banquina exterior y cordón perimetral curvo con filetes en
     las 8 esquinas de empalme + hitos reflectantes y cercas
     rústicas en rotondas de ripio.
   - Isleta central detallada según bioma:
     * rural_dirt: aro de piedras, poste indicador con 3 flechas
       de madera, rocas graníticas y arbustos variados.
     * european_fields: obelisco/monumento sobre pedestal, seto
       circular con flores y borde de piedra.
     * urban_plaza / overpass: jardinera escalonada, bolardos y
       árboles ornamentales (si no hay puente).
   - Isletas separadoras (planas pintadas en entrada/salida para
     no trabar el auto a fondo; elevadas con cordón y señal azul
     de giro en los 2 brazos bloqueados).
   - Señalización completa: cartel azul de rotonda en la entrada,
     carteles direccionales regionales en brazos bloqueados,
     chevrones rojos/blancos en la isleta, líneas de ceda el paso
     y flechas curvas pintadas en asfalto, cinta roja/blanca en
     barreras y comisario articulado.
   - Intercambiador de 2 niveles (`overpass: true`): viaducto de
     autopista de 4 carriles cruzando a +6.8 m con tráfico vivo.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};
  if (typeof THREE === "undefined") return;

  var texCache = {};

  function getRingTexture(isDirt, isSnow) {
    var key = isSnow ? "rb_snow" : (isDirt ? "rb_dirt" : "rb_tarmac");
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 512; c.height = 512;
    var ctx = c.getContext("2d");

    if (isSnow) {
      ctx.fillStyle = "#c8d6e4"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "rgba(92,110,128,0.45)";
      ctx.fillRect(110, 0, 74, 512); ctx.fillRect(318, 0, 74, 512);
      for (var i = 0; i < 900; i++) {
        ctx.fillStyle = (i % 2 === 0) ? "rgba(255,255,255,0.14)" : "rgba(65,78,94,0.10)";
        ctx.fillRect((i * 73) % 512, (i * 131) % 512, 4, 4);
      }
    } else if (isDirt) {
      ctx.fillStyle = "#9b7b55"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "rgba(116,90,60,0.65)";
      ctx.fillRect(0, 0, 62, 512); ctx.fillRect(450, 0, 62, 512);
      var g1 = ctx.createLinearGradient(85, 0, 210, 0);
      g1.addColorStop(0, "rgba(74,54,32,0)"); g1.addColorStop(0.5, "rgba(74,54,32,0.52)"); g1.addColorStop(1, "rgba(74,54,32,0)");
      ctx.fillStyle = g1; ctx.fillRect(85, 0, 125, 512);
      var g2 = ctx.createLinearGradient(295, 0, 420, 0);
      g2.addColorStop(0, "rgba(74,54,32,0)"); g2.addColorStop(0.5, "rgba(74,54,32,0.52)"); g2.addColorStop(1, "rgba(74,54,32,0)");
      ctx.fillStyle = g2; ctx.fillRect(295, 0, 125, 512);
    } else {
      ctx.fillStyle = "#353a42"; ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = "rgba(18,20,24,0.32)";
      ctx.fillRect(110, 0, 82, 512); ctx.fillRect(306, 0, 82, 512);
      ctx.fillStyle = "#6e737c"; ctx.fillRect(0, 0, 48, 512);
      ctx.fillStyle = "rgba(238,242,248,0.88)";
      ctx.fillRect(48, 0, 10, 512); ctx.fillRect(486, 0, 10, 512);
      ctx.fillStyle = "rgba(240,244,248,0.74)";
      for (var y = 16; y < 512; y += 64) ctx.fillRect(256, y, 8, 34);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    texCache[key] = tex;
    return tex;
  }

  function getHighwayDeckTexture() {
    if (texCache.hwy) return texCache.hwy;
    var c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#323740"; ctx.fillRect(0, 0, 512, 256);
    for (var i = 0; i < 800; i++) {
      ctx.fillStyle = (i % 2 === 0) ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.07)";
      ctx.fillRect((i * 59) % 512, (i * 97) % 256, 4, 4);
    }
    ctx.fillStyle = "#eef2f6";
    ctx.fillRect(18, 0, 8, 256); ctx.fillRect(486, 0, 8, 256);
    ctx.fillStyle = "#f4c41c";
    ctx.fillRect(246, 0, 7, 256); ctx.fillRect(259, 0, 7, 256);
    ctx.fillStyle = "rgba(236,240,246,0.76)";
    for (var y = 12; y < 256; y += 56) {
      ctx.fillRect(132, y, 6, 28); ctx.fillRect(374, y, 6, 28);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    texCache.hwy = tex;
    return tex;
  }

  function getCurbStripeTexture(isDirt) {
    var key = isDirt ? "rb_curb_d" : "rb_curb_t";
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 256; c.height = 32;
    var ctx = c.getContext("2d");
    for (var x = 0; x < 256; x += 32) {
      ctx.fillStyle = isDirt
        ? (((x / 32) % 2 === 0) ? "#b8ad9a" : "#8b7f6e")
        : (((x / 32) % 2 === 0) ? "#e8ecf2" : "#646c78");
      ctx.fillRect(x, 0, 30, 32);
      ctx.fillStyle = "rgba(20,18,16,0.35)";
      ctx.fillRect(x + 30, 0, 2, 32);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    texCache[key] = tex;
    return tex;
  }

  function getOuterCurbTexture(isDirt) {
    var key = isDirt ? "rb_ocurb_d" : "rb_ocurb_t";
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 256; c.height = 32;
    var ctx = c.getContext("2d");
    for (var x = 0; x < 256; x += 32) {
      ctx.fillStyle = isDirt
        ? (((x / 32) % 2 === 0) ? "#a89d8a" : "#8c806d")
        : (((x / 32) % 2 === 0) ? "#d0d5dc" : "#9aa2ac");
      ctx.fillRect(x, 0, 30, 32);
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(x + 30, 0, 2, 32);
    }
    var tex = new THREE.CanvasTexture(c);
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    texCache[key] = tex;
    return tex;
  }

  function getBarrelTex() {
    if (texCache.rb_barrel) return texCache.rb_barrel;
    var c = document.createElement("canvas"); c.width = 64; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#d92620"; ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = "#f4f6f8"; ctx.fillRect(0, 34, 64, 24); ctx.fillRect(0, 82, 64, 20);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_barrel = tex;
    return tex;
  }

  function getBarricadeTex() {
    if (texCache.rb_barricade) return texCache.rb_barricade;
    var c = document.createElement("canvas"); c.width = 256; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f4f6f8"; ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = "#dc2626";
    for (var x = -64; x < 320; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 64); ctx.lineTo(x + 24, 64); ctx.lineTo(x + 48, 0); ctx.lineTo(x + 24, 0); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#181c22"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 60);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_barricade = tex;
    return tex;
  }

  function getTapeTex() {
    if (texCache.rb_tape) return texCache.rb_tape;
    var c = document.createElement("canvas"); c.width = 128; c.height = 16;
    var ctx = c.getContext("2d");
    for (var x = 0; x < 128; x += 32) {
      ctx.fillStyle = ((x / 32) % 2 === 0) ? "#e02424" : "#f8fafc";
      ctx.fillRect(x, 0, 32, 16);
    }
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(5, 1);
    texCache.rb_tape = tex;
    return tex;
  }

  function getChevronTex() {
    if (texCache.rb_chev) return texCache.rb_chev;
    var c = document.createElement("canvas"); c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f4f6f8"; ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#dc2626";
    for (var x = -48; x < 280; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, 0); ctx.lineTo(x + 42, 0); ctx.lineTo(x + 92, 64);
      ctx.lineTo(x + 42, 128); ctx.lineTo(x, 128); ctx.lineTo(x + 50, 64);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#181c22"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 122);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_chev = tex;
    return tex;
  }

  function getNoEntryTex() {
    if (texCache.rb_noentry) return texCache.rb_noentry;
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fillStyle = "#dc2626"; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.fillRect(24, 53, 80, 22);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_noentry = tex;
    return tex;
  }

  function getRoundaboutBlueSignTex() {
    if (texCache.rb_bluesign) return texCache.rb_bluesign;
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.beginPath(); ctx.arc(64, 64, 56, 0, Math.PI * 2);
    ctx.fillStyle = "#1d4ed8"; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (var i = 0; i < 3; i++) {
      var a0 = (i * Math.PI * 2) / 3 + 0.25;
      var a1 = a0 + 1.35;
      ctx.beginPath(); ctx.arc(64, 64, 30, a0, a1); ctx.stroke();
      var tipX = 64 + Math.cos(a0) * 30, tipY = 64 + Math.sin(a0) * 30;
      var tx = Math.sin(a0), ty = -Math.cos(a0);
      var nx = Math.cos(a0), ny = Math.sin(a0);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(tipX + tx * 8, tipY + ty * 8);
      ctx.lineTo(tipX - tx * 5 + nx * 8, tipY - ty * 5 + ny * 8);
      ctx.lineTo(tipX - tx * 5 - nx * 8, tipY - ty * 5 - ny * 8);
      ctx.closePath(); ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_bluesign = tex;
    return tex;
  }

  function getDirectionSignTex(label, distStr, bgHex) {
    var key = "rb_dir_" + label + "_" + distStr + "_" + bgHex;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 256; c.height = 72;
    var ctx = c.getContext("2d");
    ctx.fillStyle = bgHex || "#166534";
    ctx.fillRect(0, 0, 256, 72);
    ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 5;
    ctx.strokeRect(4, 4, 248, 64);
    ctx.fillStyle = "#f8fafc";
    ctx.font = "900 22px Arial, sans-serif";
    ctx.textAlign = "left"; ctx.textBaseline = "middle";
    ctx.fillText(label, 18, 28);
    ctx.font = "700 17px Arial, sans-serif";
    ctx.fillStyle = "#fef08a";
    ctx.fillText(distStr, 18, 52);
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.moveTo(238, 36); ctx.lineTo(214, 18); ctx.lineTo(214, 28);
    ctx.lineTo(196, 28); ctx.lineTo(196, 44); ctx.lineTo(214, 44);
    ctx.lineTo(214, 54); ctx.closePath(); ctx.fill();
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache[key] = tex;
    return tex;
  }

  function getWoodArrowTex(text) {
    var key = "rb_warr_" + text;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 256; c.height = 56;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#e6dcc8"; ctx.fillRect(0, 0, 256, 56);
    ctx.strokeStyle = "#5c3f26"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 250, 50);
    ctx.fillStyle = "#2c1d10"; ctx.font = "900 22px Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 29);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache[key] = tex;
    return tex;
  }

  function getCrosswalkTex() {
    if (texCache.rb_zebra) return texCache.rb_zebra;
    var c = document.createElement("canvas"); c.width = 256; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = "rgba(244,246,248,0.88)";
    for (var x = 12; x < 248; x += 36) ctx.fillRect(x, 6, 20, 52);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_zebra = tex;
    return tex;
  }

  function getYieldLineTex() {
    if (texCache.rb_yield) return texCache.rb_yield;
    var c = document.createElement("canvas"); c.width = 256; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = "rgba(244,246,248,0.88)";
    for (var x = 8; x < 248; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 14); ctx.lineTo(x + 26, 14); ctx.lineTo(x + 13, 50);
      ctx.closePath(); ctx.fill();
    }
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_yield = tex;
    return tex;
  }

  function getHatchTex(isDirt) {
    var key = isDirt ? "rb_hatch_d" : "rb_hatch_t";
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas"); c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = isDirt ? "rgba(182,166,140,0.42)" : "rgba(241,245,249,0.22)";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = isDirt ? "rgba(224,212,190,0.45)" : "rgba(244,246,248,0.82)";
    ctx.lineWidth = isDirt ? 8 : 12;
    for (var i = -128; i < 256; i += 32) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 128, 128); ctx.stroke();
    }
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    texCache[key] = tex;
    return tex;
  }

  function getLaneArrowTex() {
    if (texCache.rb_larrow) return texCache.rb_larrow;
    var c = document.createElement("canvas"); c.width = 64; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 64, 128);
    ctx.fillStyle = "rgba(244,246,248,0.72)";
    ctx.beginPath();
    ctx.moveTo(32, 10); ctx.lineTo(54, 48); ctx.lineTo(40, 48);
    ctx.lineTo(40, 116); ctx.lineTo(24, 116); ctx.lineTo(24, 48);
    ctx.lineTo(10, 48); ctx.closePath(); ctx.fill();
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_larrow = tex;
    return tex;
  }

  function getDelineatorTex() {
    if (texCache.rb_delin) return texCache.rb_delin;
    var c = document.createElement("canvas"); c.width = 32; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f1f5f9"; ctx.fillRect(0, 0, 32, 128);
    ctx.fillStyle = "#dc2626"; ctx.fillRect(0, 14, 32, 24);
    ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 48, 32, 10);
    var tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    if (tex) { tex.userData = tex.userData || {}; tex.userData.keepShared = true; }
    texCache.rb_delin = tex;
    return tex;
  }

  function makeInst(geo, mat, mats, cols, opts) {
    if (!mats || !mats.length) return null;
    if (opts && opts.cullList && window.CMR.SpatialChunks && window.CMR.SpatialChunks.chunkInstanced) {
      return window.CMR.SpatialChunks.chunkInstanced(geo, mat, mats, cols, opts);
    }
    var im = new THREE.InstancedMesh(geo, mat, mats.length);
    var tmpC = cols ? new THREE.Color() : null;
    for (var i = 0; i < mats.length; i++) {
      im.setMatrixAt(i, mats[i]);
      if (cols && cols[i] !== undefined) {
        tmpC.setHex(cols[i]);
        im.setColorAt(i, tmpC);
      }
      if (opts && opts.slotMapOut) opts.slotMapOut[i] = { mesh: im, index: i };
    }
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.receiveShadow = true;
    im.frustumCulled = false;
    return im;
  }

  function normAngle(a) {
    while (a < 0) a += Math.PI * 2;
    while (a >= Math.PI * 2) a -= Math.PI * 2;
    return a;
  }

  var REGION_DESTS = {
    argentina: [["SAN AGUSTÍN", "8 KM"], ["LAS BAJADAS", "3 KM"], ["ALTA GRACIA", "24 KM"]],
    germany:   [["BERNKASTEL", "6 KM"], ["TRIER", "14 KM"], ["BAUMHOLDER", "11 KM"]],
    spain:     [["SALOU", "9 KM"], ["REUS", "12 KM"], ["TARRAGONA", "18 KM"]],
    uk:        [["CARDIFF", "11 KM"], ["PONTYPRIDD", "7 KM"], ["SWANSEA", "28 KM"]]
  };

  function populateRoundabouts(group, roundabouts, country, getElevationAt, colWorld, rand, opts) {
    if (!Array.isArray(roundabouts) || !roundabouts.length) return null;
    opts = opts || {};
    var reserveClear = opts.reserveClearZone || function () {};
    var regRoadExcl  = opts.registerRoadExclusion || function () {};
    var regOpening   = opts.registerRoadOpening || function () {};
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var tapeMgr      = opts.tapeManager || null;
    var isDryFn      = opts.isDryGround || function () { return true; };
    var isTooCloseFn = opts.isTooCloseToTrack || function () { return false; };
    var roadTintHex  = (opts.roadTintHex !== undefined) ? opts.roadTintHex : 0xffffff;
    var mainTextures = opts.textures || null;
    var isMobRB      = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());

    var rbGrp = new THREE.Group();
    rbGrp.name = "RoundaboutsHD";
    group.add(rbGrp);

    var dummy = new THREE.Object3D();
    var barrelMats = [], barBoardMats = [], barLegMats = [], coneMats = [], noEntryMats = [], poleMats = [];
    var chevBoardMats = [], chevPostMats = [], blueSignMats = [], delinMats = [], bollardMats = [];
    var rbSignLinks = []; // { x, y, z, poleIdx, signKind: "blue"|"noentry", signIdx }
    var rbDirSigns = [];  // { x, y, z, post, board }
    var houseFoundMats = [], houseWallMats = [], houseRoofMats = [];
    var bushMats = [], bushCols = [], flowerMats = [], flowerCols = [], rockMats = [], rockCols = [];
    var treeTrunkMats = [], treeCanopyMats = [];
    var lampPoleMats = [], lampArmMats = [], lampBulbMats = [];
    var rbFencePostMats = [], rbFenceRailMats = [], rbUtilPoleMats = [], rbUtilArmMats = [], rbUtilWireVerts = [];
    var rbMileMats = [], rbArmSkirtPos = [], rbArmSkirtIdx = [], rbSkVc = 0;
    var outerShPos = [], outerShUv = [], outerShIdx = [], osVc = 0;
    var outerCurbPos = [], outerCurbUv = [], outerCurbIdx = [], ocVc = 0;
    var overpassTraffic = [];
    var marshals = [];
    var weatherMats = [];

    var carPalette   = [0xe2e8f0, 0x1e40af, 0xb91c1c, 0x334155, 0x15803d, 0xd97706, 0x64748b];
    var bushPalette  = (country.id === "sweden") ? [0xc8d8e6, 0xb6cadc] : ((country.id === "argentina") ? [0x4c6830, 0x627336, 0x3d5426, 0x7a7b3d] : [0x2f6025, 0x3d6d2c, 0x4b7a34, 0x264d1f]);
    var flowerPal    = [0xeab308, 0xf97316, 0xe11d48, 0xfef08a, 0xa855f7];
    var rockPal      = (country.id === "argentina") ? [0x9c8e7c, 0x877a6a, 0xafa18f] : [0x6e747c, 0x7e838a, 0x5c626a];
    var destList     = REGION_DESTS[country.id] || [["PUEBLO", "5 KM"], ["RUTA NAC.", "12 KM"]];

    var anyDirt = false;

    function tryPlaceRbHouse(hx, hz, hYaw, scXZ) {
      if (!hasTileFn(hx, hz) || isTooCloseFn(hx, hz, 8.5 * (scXZ || 1.0))) return false;
      var y0 = getElevationAt(hx, hz);
      var y1 = getElevationAt(hx + 4.2, hz), y2 = getElevationAt(hx - 4.2, hz);
      var y3 = getElevationAt(hx, hz + 3.4), y4 = getElevationAt(hx, hz - 3.4);
      var yMin = Math.min(y0, y1, y2, y3, y4);
      var yMax = Math.max(y0, y1, y2, y3, y4);
      if ((yMax - yMin) > 1.15) return false;
      var baseY = yMax + 0.02;
      dummy.position.set(hx, baseY - 1.35, hz); dummy.rotation.set(0, hYaw, 0); dummy.scale.set(scXZ, 1, scXZ); dummy.updateMatrix();
      houseFoundMats.push(dummy.matrix.clone());
      dummy.position.set(hx, baseY + 2.20, hz); dummy.updateMatrix();
      houseWallMats.push(dummy.matrix.clone());
      dummy.position.set(hx, baseY + 5.60, hz); dummy.rotation.set(0, hYaw + Math.PI * 0.25, 0); dummy.updateMatrix();
      houseRoofMats.push(dummy.matrix.clone());
      if (colWorld && colWorld.addCircle) colWorld.addCircle(hx, hz, 3.9 * scXZ, "building");
      reserveClear(hx, hz, 7.2 * scXZ, 10.0 * scXZ);
      return true;
    }

    for (var rbi = 0; rbi < roundabouts.length; rbi++) {
      var rb = roundabouts[rbi];
      var cx = rb.cx, cy = rb.cy, cz = rb.cz;
      var R = rb.radius || 22.0;
      var ringHW = rb.ringHW || 5.4;
      var innerR = Math.max(8.5, R - ringHW);
      var outerR = R + ringHW;
      var theme = rb.theme || (country.surface === "gravel" ? "rural_dirt" : "european_fields");
      var isDirtRB = (theme === "rural_dirt" || country.surface === "gravel");
      var isSnowRB = (country.surface === "snow");
      if (isDirtRB) anyDirt = true;

      for (var ra = 0; ra < 16; ra++) {
        var angR = (ra / 16) * Math.PI * 2;
        reserveClear(cx + Math.cos(angR) * R, cz + Math.sin(angR) * R, ringHW + 9.5, ringHW + 12.5);
      }
      reserveClear(cx, cz, innerR + 6.5, outerR + 11.0);
      regOpening((rb.uStart + rb.uEnd) * 0.5, 0, Math.abs(rb.uEnd - rb.uStart) * 0.55 + 0.014);

      // 1. ANILLO CIRCULAR COMPLETO 360° (winding CCW verificado -> normales apuntando ARRIBA +Y!)
      var ringSegs = isMobRB ? 40 : 56;
      var ringPos = [], ringUvs = [], ringIdx = [];
      var ringY = cy + 0.068;
      for (var s = 0; s <= ringSegs; s++) {
        var th = (s / ringSegs) * Math.PI * 2;
        var ct = Math.cos(th), st = Math.sin(th);
        var uArc = (s / ringSegs) * (Math.PI * 2 * R / 11.5);
        ringPos.push(
          cx + ct * innerR, ringY, cz + st * innerR,
          cx + ct * outerR, ringY, cz + st * outerR
        );
        ringUvs.push(0.0, uArc, 1.0, uArc);
        if (s < ringSegs) {
          var v0 = s * 2;
          ringIdx.push(v0, v0 + 2, v0 + 1, v0 + 1, v0 + 2, v0 + 3);
        }
      }
      var ringGeo = new THREE.BufferGeometry();
      ringGeo.setAttribute("position", new THREE.Float32BufferAttribute(ringPos, 3));
      ringGeo.setAttribute("uv", new THREE.Float32BufferAttribute(ringUvs, 2));
      ringGeo.setIndex(ringIdx); ringGeo.computeVertexNormals();

      var rbPbr = (window.CMR.Textures && window.CMR.Textures.createRoundaboutTextureSet)
        ? window.CMR.Textures.createRoundaboutTextureSet(country.id, isSnowRB ? "snow" : (isDirtRB ? "dirt" : "tarmac"))
        : null;
      var rbLite = !!(window.CMR.Perf && window.CMR.Perf.isLite && window.CMR.Perf.isLite());
      var ringMatCfg = {
        map: rbPbr ? rbPbr.ringMap : getRingTexture(isDirtRB, isSnowRB),
        color: isDirtRB ? roadTintHex : 0xffffff,
        roughness: isDirtRB ? 0.94 : 0.80,
        metalness: 0.02,
        polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4
      };
      if (rbPbr && rbPbr.ringNormalMap && !rbLite) {
        ringMatCfg.normalMap = rbPbr.ringNormalMap;
        ringMatCfg.normalScale = new THREE.Vector2(isDirtRB ? 0.72 : 0.52, isDirtRB ? 0.72 : 0.52);
      }
      var ringMat = new THREE.MeshStandardMaterial(ringMatCfg);
      weatherMats.push({ mat: ringMat, origHex: ringMatCfg.color, kind: isDirtRB ? "dirt" : "tarmac" });
      var ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.receiveShadow = true;
      rbGrp.add(ringMesh);

      var mainSurfTex = (mainTextures && mainTextures[country.surface]) ? mainTextures[country.surface] : null;
      var armSet = (window.CMR.Textures && window.CMR.Textures.createSecondaryRoadSet)
        ? window.CMR.Textures.createSecondaryRoadSet(country.id, isSnowRB ? "snow" : (isDirtRB ? "dirt" : "tarmac"))
        : null;
      var apronMatCfg = {
        map: (isDirtRB && mainSurfTex) ? mainSurfTex : (armSet ? armSet.map : ringMatCfg.map),
        color: isDirtRB ? roadTintHex : 0xffffff,
        roughness: isDirtRB ? 0.94 : 0.80,
        metalness: 0.02,
        polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3
      };
      if (armSet && armSet.normalMap && !rbLite) {
        apronMatCfg.normalMap = armSet.normalMap;
        apronMatCfg.normalScale = new THREE.Vector2(isDirtRB ? 0.62 : 0.45, isDirtRB ? 0.62 : 0.45);
      }
      var apronMat = new THREE.MeshStandardMaterial(apronMatCfg);
      weatherMats.push({ mat: apronMat, origHex: apronMatCfg.color, kind: isDirtRB ? "dirt" : "tarmac" });

      var armMatCfg = {
        map: armSet ? armSet.map : getRingTexture(isDirtRB, isSnowRB),
        color: isDirtRB ? roadTintHex : 0xffffff,
        roughness: isDirtRB ? 0.94 : 0.82,
        polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2
      };
      if (armSet && armSet.normalMap && !rbLite) {
        armMatCfg.normalMap = armSet.normalMap;
        armMatCfg.normalScale = new THREE.Vector2(isDirtRB ? 0.58 : 0.42, isDirtRB ? 0.58 : 0.42);
      }
      var armMat = new THREE.MeshStandardMaterial(armMatCfg);
      weatherMats.push({ mat: armMat, origHex: armMatCfg.color, kind: isDirtRB ? "dirt" : "tarmac" });

      // Delantal interior (adoquinado / grava suelta) entre innerR y innerR + 1.35m
      var inApronGeo = new THREE.RingGeometry(innerR, innerR + (isDirtRB ? 1.15 : 1.35), isMobRB ? 32 : 44);
      inApronGeo.rotateX(-Math.PI * 0.5);
      var inApronMat = new THREE.MeshStandardMaterial({
        color: isSnowRB ? 0xd2e0ee : (isDirtRB ? 0x8b7050 : 0x626770),
        roughness: 0.92,
        polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5
      });
      var inApronMesh = new THREE.Mesh(inApronGeo, inApronMat);
      inApronMesh.position.set(cx, ringY + 0.008, cz);
      inApronMesh.receiveShadow = true;
      rbGrp.add(inApronMesh);

      // 2. ISLETA CENTRAL ELEVADA CON TEXTURA PBR + DECORACIÓN REGIONAL RICA
      var curbH = isDirtRB ? 0.28 : 0.34;
      var curbTex = (rbPbr && rbPbr.curbMap) ? rbPbr.curbMap.clone() : getCurbStripeTexture(isDirtRB);
      curbTex.needsUpdate = true;
      curbTex.wrapS = THREE.RepeatWrapping; curbTex.wrapT = THREE.ClampToEdgeWrapping;
      curbTex.repeat.set(Math.max(8, Math.round(innerR * 0.85)), 1);
      var islandCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(innerR - 0.12, innerR + 0.14, curbH + 0.36, isMobRB ? 28 : 36, 1, true),
        new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.88 })
      );
      islandCyl.position.set(cx, cy + curbH * 0.5 - 0.08, cz);
      rbGrp.add(islandCyl);

      var islandTopCfg = {
        map: (rbPbr && rbPbr.islandMap) ? rbPbr.islandMap : null,
        color: (rbPbr && rbPbr.islandMap) ? 0xffffff : (isSnowRB ? 0xdbe8f4 : (isDirtRB ? 0x8f7450 : 0x4d7332)),
        roughness: 0.95
      };
      if (rbPbr && rbPbr.islandNormalMap && !rbLite) {
        islandTopCfg.normalMap = rbPbr.islandNormalMap;
        islandTopCfg.normalScale = new THREE.Vector2(0.65, 0.65);
      }
      var islandTopMat = new THREE.MeshStandardMaterial(islandTopCfg);
      weatherMats.push({ mat: islandTopMat, origHex: islandTopCfg.color, kind: "grass" });
      var islandCap = new THREE.Mesh(new THREE.CylinderGeometry(innerR - 0.55, innerR - 0.12, 0.52, isMobRB ? 26 : 34), islandTopMat);
      islandCap.position.set(cx, cy + curbH + 0.14, cz);
      islandCap.receiveShadow = true;
      rbGrp.add(islandCap);

      var moundR = Math.max(4.5, innerR * 0.68);
      var moundCap = new THREE.Mesh(new THREE.CylinderGeometry(moundR * 0.65, moundR, 0.42, isMobRB ? 18 : 26), islandTopMat);
      moundCap.position.set(cx, cy + curbH + 0.52, cz);
      moundCap.receiveShadow = true;
      rbGrp.add(moundCap);

      if (colWorld) colWorld.addCircle(cx, cz, innerR - 0.35, "stonewall");

      if (!rb.overpass) {
        var topY = cy + curbH + 0.72;
        if (theme === "rural_dirt" || isDirtRB) {
          var nStonesC = isMobRB ? 12 : 18;
          var stRingR = Math.min(3.8, innerR * 0.32);
          for (var scI = 0; scI < nStonesC; scI++) {
            var sAng = (scI / nStonesC) * Math.PI * 2;
            var sSc = 0.55 + rand() * 0.38;
            dummy.position.set(cx + Math.cos(sAng) * stRingR, topY + 0.08, cz + Math.sin(sAng) * stRingR);
            dummy.rotation.set(rand() * 0.5, sAng, rand() * 0.5);
            dummy.scale.set(sSc * 1.15, sSc * 0.72, sSc * 1.0);
            dummy.updateMatrix();
            rockMats.push(dummy.matrix.clone());
            rockCols.push(rockPal[scI % rockPal.length]);
          }
          var spPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.8, 6), new THREE.MeshLambertMaterial({ color: 0x5c3f26 }));
          spPole.position.set(cx, topY + 1.8, cz);
          rbGrp.add(spPole);
          var wLabels = [destList[0][0], destList[1 % destList.length][0], "ROTONDA"];
          for (var wl = 0; wl < 3; wl++) {
            var wYaw = rb.entryHdg + wl * 2.08 + 0.35;
            var wBrd = new THREE.Mesh(
              new THREE.BoxGeometry(1.95, 0.36, 0.08),
              new THREE.MeshLambertMaterial({ map: getWoodArrowTex(wLabels[wl]) })
            );
            wBrd.position.set(cx + Math.sin(wYaw) * 0.85, topY + 3.15 - wl * 0.44, cz + Math.cos(wYaw) * 0.85);
            wBrd.rotation.y = wYaw + Math.PI * 0.5;
            rbGrp.add(wBrd);
          }
          for (var rk = 0; rk < (isMobRB ? 6 : 10); rk++) {
            var rAng = rand() * Math.PI * 2;
            var rRad = stRingR + 1.4 + rand() * Math.max(1.2, innerR - stRingR - 3.6);
            var rSc = 0.5 + rand() * 0.65;
            dummy.position.set(cx + Math.cos(rAng) * rRad, cy + curbH + 0.42, cz + Math.sin(rAng) * rRad);
            dummy.rotation.set(rand(), rand() * 6.28, rand());
            dummy.scale.set(rSc * 1.3, rSc * 0.78, rSc * 1.1);
            dummy.updateMatrix();
            rockMats.push(dummy.matrix.clone());
            rockCols.push(rockPal[rk % rockPal.length]);
          }
        } else if (theme === "european_fields") {
          var ped1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.7, 3.8), new THREE.MeshStandardMaterial({ color: 0x7b766c, roughness: 0.92 }));
          ped1.position.set(cx, topY + 0.25, cz);
          var ped2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 2.6), new THREE.MeshStandardMaterial({ color: 0x948e84, roughness: 0.90 }));
          ped2.position.set(cx, topY + 1.05, cz);
          var ob = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.82, 4.4, 4), new THREE.MeshStandardMaterial({ color: 0xc8c2b6, roughness: 0.88 }));
          ob.position.set(cx, topY + 3.65, cz); ob.rotation.y = Math.PI * 0.25;
          rbGrp.add(ped1, ped2, ob);
          var nFl = isMobRB ? 14 : 24;
          for (var fi = 0; fi < nFl; fi++) {
            var fAng = (fi / nFl) * Math.PI * 2;
            var fRad = 3.6 + (fi % 2) * 1.1;
            dummy.position.set(cx + Math.cos(fAng) * fRad, topY + 0.14, cz + Math.sin(fAng) * fRad);
            dummy.rotation.set(0, fAng, 0);
            var fSc = 0.36 + rand() * 0.28;
            dummy.scale.set(fSc * 1.2, fSc * 0.65, fSc * 1.2);
            dummy.updateMatrix();
            flowerMats.push(dummy.matrix.clone());
            flowerCols.push(flowerPal[fi % flowerPal.length]);
          }
        } else {
          var rimP = new THREE.Mesh(
            new THREE.CylinderGeometry(4.8, 5.1, 0.85, 24),
            new THREE.MeshStandardMaterial({ color: 0xb0b5bc, roughness: 0.86 })
          );
          rimP.position.set(cx, topY + 0.35, cz);
          var soilP = new THREE.Mesh(
            new THREE.CylinderGeometry(4.3, 4.3, 0.12, 24),
            new THREE.MeshLambertMaterial({ color: 0x4b3b2c })
          );
          soilP.position.set(cx, topY + 0.78, cz);
          rbGrp.add(rimP, soilP);
          var nFlU = isMobRB ? 12 : 20;
          for (var fu = 0; fu < nFlU; fu++) {
            var uAng = (fu / nFlU) * Math.PI * 2;
            dummy.position.set(cx + Math.cos(uAng) * 3.1, topY + 0.96, cz + Math.sin(uAng) * 3.1);
            dummy.rotation.set(0, uAng, 0); dummy.scale.set(0.45, 0.32, 0.45); dummy.updateMatrix();
            flowerMats.push(dummy.matrix.clone());
            flowerCols.push(flowerPal[fu % flowerPal.length]);
          }
          if (innerR >= 12.5) {
            for (var it = 0; it < 3; it++) {
              var tAng = (it / 3) * Math.PI * 2 + 0.4;
              var tRad = 1.9;
              var txI = cx + Math.cos(tAng) * tRad, tzI = cz + Math.sin(tAng) * tRad;
              dummy.position.set(txI, topY + 2.7, tzI);
              dummy.rotation.set(0, tAng, 0); dummy.scale.set(0.95, 1.0, 0.95); dummy.updateMatrix();
              treeTrunkMats.push(dummy.matrix.clone());
              dummy.position.set(txI, topY + 5.2, tzI);
              dummy.scale.set(2.1, 1.85, 2.1); dummy.updateMatrix();
              treeCanopyMats.push(dummy.matrix.clone());
            }
          }
          for (var blI = 0; blI < 12; blI++) {
            var blAng = (blI / 12) * Math.PI * 2;
            var blR = innerR - 0.75;
            dummy.position.set(cx + Math.cos(blAng) * blR, cy + curbH + 0.68, cz + Math.sin(blAng) * blR);
            dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            bollardMats.push(dummy.matrix.clone());
          }
        }

        var nIslBush = isDirtRB ? (isMobRB ? 8 : 13) : (isMobRB ? 10 : 16);
        for (var ib = 0; ib < nIslBush; ib++) {
          var bAng = (ib / nIslBush) * Math.PI * 2 + rand() * 0.35;
          var bRad = 4.2 + rand() * Math.max(1.2, innerR - 6.2);
          var bElev = (bRad < moundR) ? (cy + curbH + 0.66) : (cy + curbH + 0.48);
          dummy.position.set(cx + Math.cos(bAng) * bRad, bElev, cz + Math.sin(bAng) * bRad);
          dummy.rotation.set(0, rand() * 6.28, 0);
          var bSc = 0.72 + rand() * 0.78;
          dummy.scale.set(bSc * 1.25, bSc * 0.78, bSc * 1.15);
          dummy.updateMatrix();
          bushMats.push(dummy.matrix.clone());
          bushCols.push(bushPalette[ib % bushPalette.length]);
        }
      }

      if (!isDirtRB && !isSnowRB) {
        var arrowMat = new THREE.MeshBasicMaterial({ map: getLaneArrowTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 });
        for (var arI = 0; arI < 4; arI++) {
          var aTh = rb.entryHdg + Math.PI * 0.25 + arI * (Math.PI * 0.5);
          var arMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 3.0), arrowMat);
          arMesh.rotation.x = -Math.PI * 0.5;
          arMesh.rotation.z = -(aTh + Math.PI * 0.5);
          arMesh.position.set(cx + Math.sin(aTh) * R, ringY + 0.015, cz + Math.cos(aTh) * R);
          rbGrp.add(arMesh);
        }
      }

      // 3. EMBOCADURAS CURVAS EN TROMPETA (FLARED BELLMOUTH APRONS) PARA LOS 4 BRAZOS + DETALLES
      var arms = rb.arms || [];
      var FLARE_EXTRA = 5.8;
      var FLARE_LEN   = 13.0;
      var FLARE_IN    = 2.6;
      var mouthInfos  = [];

      var secArmCount = 0;
      for (var ai = 0; ai < arms.length; ai++) {
        var arm = arms[ai];
        var dX = Math.sin(arm.hdg), dZ = Math.cos(arm.hdg);
        var rX = -dZ, rZ = dX;
        var armHW = arm.halfWidth || (ringHW * 0.92);
        var halfAngMouth = Math.atan2(armHW + FLARE_EXTRA, outerR);
        mouthInfos.push({ hdg: normAngle(arm.hdg), halfAng: halfAngMouth });

        var apSteps = 7;
        var apPos = [], apUv = [], apIdx = [];
        var curbSideL = [], curbSideR = [];
        for (var fs = 0; fs <= apSteps; fs++) {
          var f = fs / apSteps;
          var flareT = Math.pow(1.0 - f, 2.25);
          var rad = (outerR - FLARE_IN) + f * (FLARE_LEN + FLARE_IN);
          var wNowF = armHW + FLARE_EXTRA * flareT;
          var yF = ringY * (1.0 - f) + (cy + 0.056) * f;
          if (arm.role === "blocked") yF = ringY * (1.0 - f) + (cy + 0.080) * f;

          var lxF, lzF, cxF, czF, rxF, rzF;
          cxF = cx + dX * rad; czF = cz + dZ * rad;
          if (fs <= 2) {
            var aOff = Math.atan2(wNowF, rad);
            var aL = arm.hdg + aOff;
            var aR = arm.hdg - aOff;
            lxF = cx + Math.sin(aL) * rad; lzF = cz + Math.cos(aL) * rad;
            rxF = cx + Math.sin(aR) * rad; rzF = cz + Math.cos(aR) * rad;
          } else {
            lxF = cxF - rX * wNowF; lzF = czF - rZ * wNowF;
            rxF = cxF + rX * wNowF; rzF = czF + rZ * wNowF;
          }
          apPos.push(lxF, yF, lzF, cxF, yF + 0.012, czF, rxF, yF, rzF);
          apUv.push(0.0, f * 1.4, 0.5, f * 1.4, 1.0, f * 1.4);
          if (fs > 0) {
            var p0 = (fs - 1) * 3, c0 = fs * 3;
            apIdx.push(p0, p0 + 1, c0, p0 + 1, c0 + 1, c0, p0 + 1, p0 + 2, c0 + 1, p0 + 2, c0 + 2, c0 + 1);
          }
          if (rad >= outerR - 0.1) {
            curbSideL.push([lxF, yF, lzF]);
            curbSideR.push([rxF, yF, rzF]);
          }
        }
        var apGeo = new THREE.BufferGeometry();
        apGeo.setAttribute("position", new THREE.Float32BufferAttribute(apPos, 3));
        apGeo.setAttribute("uv", new THREE.Float32BufferAttribute(apUv, 2));
        apGeo.setIndex(apIdx); apGeo.computeVertexNormals();
        var apMesh = new THREE.Mesh(apGeo, apronMat);
        apMesh.receiveShadow = true;
        rbGrp.add(apMesh);

        var sideLists = [
          { pts: curbSideL, sgn: -1 },
          { pts: curbSideR, sgn: 1 }
        ];
        for (var slI = 0; slI < sideLists.length; slI++) {
          var sPts = sideLists[slI].pts;
          var sSgn = sideLists[slI].sgn;
          for (var k = 0; k < sPts.length - 1; k++) {
            var pA = sPts[k], pB = sPts[k + 1];
            var segLen = Math.hypot(pB[0] - pA[0], pB[2] - pA[2]) || 1;
            var outX = -(pB[2] - pA[2]) / segLen * sSgn;
            var outZ = (pB[0] - pA[0]) / segLen * sSgn;
            var shW = isDirtRB ? 2.8 : 2.2;
            outerShPos.push(
              pA[0], pA[1] - 0.01, pA[2],
              pB[0], pB[1] - 0.01, pB[2],
              pA[0] + outX * shW, cy - 0.16, pA[2] + outZ * shW,
              pB[0] + outX * shW, cy - 0.16, pB[2] + outZ * shW
            );
            outerShUv.push(0, k * 0.5, 0, (k + 1) * 0.5, 1, k * 0.5, 1, (k + 1) * 0.5);
            if (sSgn < 0) outerShIdx.push(osVc, osVc + 1, osVc + 2, osVc + 1, osVc + 3, osVc + 2);
            else          outerShIdx.push(osVc, osVc + 2, osVc + 1, osVc + 1, osVc + 2, osVc + 3);
            osVc += 4;

            if (!isDirtRB) {
              var chF = 0.20;
              outerCurbPos.push(
                pA[0], pA[1], pA[2],
                pB[0], pB[1], pB[2],
                pA[0] + outX * 0.18, pA[1] + chF, pA[2] + outZ * 0.18,
                pB[0] + outX * 0.18, pB[1] + chF, pB[2] + outZ * 0.18
              );
              outerCurbUv.push(k * 0.8, 0, (k + 1) * 0.8, 0, k * 0.8, 1, (k + 1) * 0.8, 1);
              if (sSgn > 0) outerCurbIdx.push(ocVc, ocVc + 1, ocVc + 2, ocVc + 1, ocVc + 3, ocVc + 2);
              else          outerCurbIdx.push(ocVc, ocVc + 2, ocVc + 1, ocVc + 1, ocVc + 2, ocVc + 3);
              ocVc += 4;
            }
          }
        }

        // 3B. ISLETA SEPARADORA: plana pintada en entrada/salida (0 riesgo de trabarse); 3D con cordón en brazos bloqueados
        var spNear = outerR + 0.6;
        var spFar  = outerR + 7.8;
        if (arm.role === "blocked") {
          var spH = isDirtRB ? 0.10 : 0.16;
          var spShape = new THREE.Shape();
          spShape.moveTo(-1.35, spNear);
          spShape.lineTo(1.35, spNear);
          spShape.lineTo(0.22, spFar);
          spShape.lineTo(-0.22, spFar);
          spShape.closePath();
          var spExt = new THREE.ExtrudeGeometry(spShape, { depth: spH, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.06, bevelSegments: 1 });
          spExt.rotateX(Math.PI * 0.5);
          var spMat3 = new THREE.MeshStandardMaterial({ map: getHatchTex(isDirtRB), color: isDirtRB ? 0xc2b49c : 0xe2e8f0, roughness: 0.88 });
          var spMesh3 = new THREE.Mesh(spExt, spMat3);
          spMesh3.position.set(cx, ringY + spH, cz);
          spMesh3.rotation.y = arm.hdg;
          spMesh3.receiveShadow = true;
          rbGrp.add(spMesh3);

          var bsX = cx + dX * (spNear + 1.6), bsZ = cz + dZ * (spNear + 1.6);
          dummy.position.set(bsX, ringY + spH + 0.72, bsZ); dummy.rotation.set(0, arm.hdg + Math.PI, 0); dummy.scale.set(1, 0.65, 1); dummy.updateMatrix();
          rbSignLinks.push({ x: bsX, y: ringY + spH, z: bsZ, poleIdx: poleMats.length, signKind: "blue", signIdx: blueSignMats.length });
          poleMats.push(dummy.matrix.clone());
          dummy.position.set(bsX, ringY + spH + 1.38, bsZ); dummy.scale.set(0.85, 0.85, 0.85); dummy.updateMatrix();
          blueSignMats.push(dummy.matrix.clone());
        } else {
          var spGeo = new THREE.BufferGeometry();
          spGeo.setAttribute("position", new THREE.Float32BufferAttribute([
            cx + dX * spNear - rX * 1.15, ringY + 0.016, cz + dZ * spNear - rZ * 1.15,
            cx + dX * spNear + rX * 1.15, ringY + 0.016, cz + dZ * spNear + rZ * 1.15,
            cx + dX * spFar,              ringY + 0.012, cz + dZ * spFar
          ], 3));
          spGeo.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
          spGeo.computeVertexNormals();
          var spMesh = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({
            map: getHatchTex(isDirtRB), transparent: true, opacity: isDirtRB ? 0.36 : 0.78,
            depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5
          }));
          rbGrp.add(spMesh);
        }

        if (!isDirtRB && !isSnowRB) {
          var ylMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(armHW * 2.15, 0.95),
            new THREE.MeshBasicMaterial({ map: getYieldLineTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })
          );
          ylMesh.rotation.x = -Math.PI * 0.5;
          ylMesh.rotation.z = -arm.hdg;
          ylMesh.position.set(cx + dX * (outerR + 0.55), ringY + 0.016, cz + dZ * (outerR + 0.55));
          rbGrp.add(ylMesh);
        }

        if (theme === "urban_plaza" || theme === "overpass_interchange") {
          var zbX = cx + dX * (outerR + 3.6), zbZ = cz + dZ * (outerR + 3.6);
          var zbMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(armHW * 1.95, 2.4),
            new THREE.MeshBasicMaterial({ map: getCrosswalkTex(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 })
          );
          zbMesh.rotation.x = -Math.PI * 0.5;
          zbMesh.rotation.z = -arm.hdg;
          zbMesh.position.set(zbX, ringY + 0.016, zbZ);
          rbGrp.add(zbMesh);
        }

        if (!isDirtRB) {
          var lpAng = arm.hdg + Math.PI * 0.25;
          var lpR = outerR + 3.0;
          var lx = cx + Math.sin(lpAng) * lpR, lz = cz + Math.cos(lpAng) * lpR;
          var ly = getElevationAt(lx, lz);
          var inYaw = Math.atan2(-Math.sin(lpAng), -Math.cos(lpAng));
          dummy.position.set(lx, ly + 3.4, lz); dummy.rotation.set(0, inYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          lampPoleMats.push(dummy.matrix.clone());
          if (colWorld) colWorld.addCircle(lx, lz, 0.26, "post");
          dummy.position.set(lx - Math.sin(lpAng) * 0.85, ly + 6.75, lz - Math.cos(lpAng) * 0.85);
          dummy.updateMatrix();
          lampArmMats.push(dummy.matrix.clone());
          dummy.position.set(lx - Math.sin(lpAng) * 1.55, ly + 6.65, lz - Math.cos(lpAng) * 1.55);
          dummy.updateMatrix();
          lampBulbMats.push(dummy.matrix.clone());
        }

        if (arm.role === "entry") {
          var wsX = cx + dX * (outerR + 22.0) - rX * (armHW + 2.4);
          var wsZ = cz + dZ * (outerR + 22.0) - rZ * (armHW + 2.4);
          var wsY = getElevationAt(wsX, wsZ);
          dummy.position.set(wsX, wsY + 1.15, wsZ); dummy.rotation.set(0, arm.hdg, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          rbSignLinks.push({ x: wsX, y: wsY, z: wsZ, poleIdx: poleMats.length, signKind: "blue", signIdx: blueSignMats.length });
          poleMats.push(dummy.matrix.clone());
          dummy.position.set(wsX, wsY + 2.15, wsZ); dummy.scale.set(1.05, 1.05, 1.05); dummy.updateMatrix();
          blueSignMats.push(dummy.matrix.clone());
          continue;
        }

        if (arm.role === "exit") {
          var entAng = rb.entryHdg + Math.PI;
          for (var chI = -1; chI <= 1; chI++) {
            var chAng = entAng + chI * 0.22;
            var chR = Math.max(4.5, innerR - 0.85);
            var chX = cx + Math.sin(chAng) * chR, chZ = cz + Math.cos(chAng) * chR;
            var chY = cy + curbH + 0.35;
            dummy.position.set(chX, chY + 1.15, chZ); dummy.rotation.set(0, chAng, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            chevBoardMats.push(dummy.matrix.clone());
            dummy.position.set(chX, chY + 0.45, chZ); dummy.updateMatrix();
            chevPostMats.push(dummy.matrix.clone());
          }
          continue;
        }

        // 3C. BRAZO SECUNDARIO CONTINUO DE 380 METROS TALLADO EN EL TERRENO
        secArmCount++;
        var stepM = 4.5;
        var armPts = (Array.isArray(arm.carvedPts) && arm.carvedPts.length >= 10) ? arm.carvedPts : [];
        if (armPts.length < 10) {
          armPts = [];
          var cXfb = cx + dX * (outerR - 1.2), cZfb = cz + dZ * (outerR - 1.2);
          for (var fb = 0; fb <= 60; fb++) {
            var qxF = cXfb + dX * (fb * stepM), qzF = cZfb + dZ * (fb * stepM);
            armPts.push({ x: qxF, y: (fb <= 6 ? cy : getElevationAt(qxF, qzF)), z: qzF, yaw: arm.hdg, tx: dX, tz: dZ, rx: rX, rz: rZ });
          }
        }

        var destPair = destList[(secArmCount - 1 + rbi) % destList.length];
        var dsX = cx + dX * (outerR + 4.8) + rX * (armHW + 5.4);
        var dsZ = cz + dZ * (outerR + 4.8) + rZ * (armHW + 5.4);
        var dsY = getElevationAt(dsX, dsZ);
        var dsBg = (theme === "overpass_interchange") ? "#1d4ed8" : "#166534";
        var dsPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.7, 6), new THREE.MeshLambertMaterial({ color: 0x64748b }));
        dsPost.position.set(dsX, dsY + 1.35, dsZ);
        var dsBoard = new THREE.Mesh(
          new THREE.BoxGeometry(2.45, 0.72, 0.08),
          new THREE.MeshLambertMaterial({ map: getDirectionSignTex(destPair[0], destPair[1], dsBg) })
        );
        dsBoard.position.set(dsX, dsY + 2.45, dsZ);
        dsBoard.rotation.y = arm.hdg + Math.PI;
        rbGrp.add(dsPost, dsBoard);
        rbDirSigns.push({ x: dsX, y: dsY, z: dsZ, post: dsPost, board: dsBoard });

        var aPos = [], aUvs = [], aIdx = [], avc = 0;
        var prevRowA = null;
        var prevFL = null, prevFR = null, prevPoleTop = null;

        for (var as = 0; as < armPts.length; as++) {
          var ap = armPts[as];
          var isEndA = (as === armPts.length - 1);
          var wNow = (as === 0) ? (armHW * 1.18) : ((as === 1) ? (armHW * 1.06) : armHW);
          var lxA = ap.x - ap.rx * wNow, lzA = ap.z - ap.rz * wNow;
          var rxA = ap.x + ap.rx * wNow, rzA = ap.z + ap.rz * wNow;
          var liftA = (as === 0) ? 0.060 : (isEndA ? -0.02 : 0.080);
          var yLA = (as <= 2) ? (cy + liftA) : (ap.y + liftA);
          var yCA = (as <= 2) ? (cy + liftA + 0.015) : (ap.y + liftA + 0.035);
          var yRA = (as <= 2) ? (cy + liftA) : (ap.y + liftA);

          var skLx = lxA - ap.rx * 1.5, skLz = lzA - ap.rz * 1.5;
          var skRx = rxA + ap.rx * 1.5, skRz = rzA + ap.rz * 1.5;
          var skLy = getElevationAt(skLx, skLz) - 0.38;
          var skRy = getElevationAt(skRx, skRz) - 0.38;
          var curRowA = { lx: lxA, ly: yLA, lz: lzA, cx: ap.x, cy: yCA, cz: ap.z, rx: rxA, ry: yRA, rz: rzA, skLx: skLx, skLy: skLy, skLz: skLz, skRx: skRx, skRy: skRy, skRz: skRz, uV: as * 0.45 };

          if (prevRowA) {
            regRoadExcl(prevRowA.cx, prevRowA.cz, ap.x, ap.z, wNow, 4.2);
            aPos.push(
              prevRowA.lx, prevRowA.ly, prevRowA.lz,  prevRowA.cx, prevRowA.cy, prevRowA.cz,  prevRowA.rx, prevRowA.ry, prevRowA.rz,
              curRowA.lx,  curRowA.ly,  curRowA.lz,   curRowA.cx,  curRowA.cy,  curRowA.cz,   curRowA.rx,  curRowA.ry,  curRowA.rz
            );
            aUvs.push(
              0.0, prevRowA.uV,  0.5, prevRowA.uV,  1.0, prevRowA.uV,
              0.0, curRowA.uV,   0.5, curRowA.uV,   1.0, curRowA.uV
            );
            aIdx.push(
              avc, avc + 1, avc + 3,  avc + 1, avc + 4, avc + 3,
              avc + 1, avc + 2, avc + 4,  avc + 2, avc + 5, avc + 4
            );
            avc += 6;

            if (as >= 3) {
              rbArmSkirtPos.push(prevRowA.skLx, prevRowA.skLy, prevRowA.skLz, prevRowA.lx, prevRowA.ly, prevRowA.lz, curRowA.skLx, curRowA.skLy, curRowA.skLz, curRowA.lx, curRowA.ly, curRowA.lz);
              rbArmSkirtIdx.push(rbSkVc, rbSkVc + 1, rbSkVc + 2, rbSkVc + 1, rbSkVc + 3, rbSkVc + 2);
              rbSkVc += 4;
              rbArmSkirtPos.push(prevRowA.rx, prevRowA.ry, prevRowA.rz, prevRowA.skRx, prevRowA.skRy, prevRowA.skRz, curRowA.rx, curRowA.ry, curRowA.rz, curRowA.skRx, curRowA.skRy, curRowA.skRz);
              rbArmSkirtIdx.push(rbSkVc, rbSkVc + 1, rbSkVc + 2, rbSkVc + 1, rbSkVc + 3, rbSkVc + 2);
              rbSkVc += 4;
            }
          }
          prevRowA = curRowA;

          if (as >= 4 && as <= armPts.length - 2) {
            if (as % 2 === 0) {
              var fOffA = armHW + 1.95;
              var flx = ap.x - ap.rx * fOffA, flz = ap.z - ap.rz * fOffA, fly = getElevationAt(flx, flz);
              var frx = ap.x + ap.rx * fOffA, frz = ap.z + ap.rz * fOffA, fry = getElevationAt(frx, frz);
              var okFL = !isTooCloseFn(flx, flz, 0.8);
              var okFR = !isTooCloseFn(frx, frz, 0.8);
              if (okFL && prevFL && !isTooCloseFn((prevFL[0] + flx) * 0.5, (prevFL[2] + flz) * 0.5, 0.8)) {
                var lenFL = Math.hypot(flx - prevFL[0], fly - prevFL[1], flz - prevFL[2]);
                if (lenFL > 1.0 && lenFL < 14.0) {
                  dummy.position.set(flx, fly + 0.48, flz); dummy.rotation.set(0, ap.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
                  rbFencePostMats.push(dummy.matrix.clone());
                  for (var rh1 = 0; rh1 < 2; rh1++) {
                    var hR = rh1 === 0 ? 0.44 : 0.84;
                    dummy.position.set((prevFL[0] + flx) * 0.5, (prevFL[1] + fly) * 0.5 + hR, (prevFL[2] + flz) * 0.5);
                    dummy.scale.set(1, 1, lenFL + 0.08); dummy.up.set(0, 1, 0); dummy.lookAt(flx, fly + hR, flz); dummy.updateMatrix();
                    rbFenceRailMats.push(dummy.matrix.clone());
                  }
                  if (colWorld && colWorld.addSegment) colWorld.addSegment(prevFL[0], prevFL[2], flx, flz, 0.24, "wood");
                }
              }
              if (okFR && prevFR && !isTooCloseFn((prevFR[0] + frx) * 0.5, (prevFR[2] + frz) * 0.5, 0.8)) {
                var lenFR = Math.hypot(frx - prevFR[0], fry - prevFR[1], frz - prevFR[2]);
                if (lenFR > 1.0 && lenFR < 14.0) {
                  dummy.position.set(frx, fry + 0.48, frz); dummy.rotation.set(0, ap.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
                  rbFencePostMats.push(dummy.matrix.clone());
                  for (var rh2 = 0; rh2 < 2; rh2++) {
                    var hR2 = rh2 === 0 ? 0.44 : 0.84;
                    dummy.position.set((prevFR[0] + frx) * 0.5, (prevFR[1] + fry) * 0.5 + hR2, (prevFR[2] + frz) * 0.5);
                    dummy.scale.set(1, 1, lenFR + 0.08); dummy.up.set(0, 1, 0); dummy.lookAt(frx, fry + hR2, frz); dummy.updateMatrix();
                    rbFenceRailMats.push(dummy.matrix.clone());
                  }
                  if (colWorld && colWorld.addSegment) colWorld.addSegment(prevFR[0], prevFR[2], frx, frz, 0.24, "wood");
                }
              }
              prevFL = okFL ? [flx, fly, flz] : null;
              prevFR = okFR ? [frx, fry, frz] : null;
            }

            if (as % 7 === 4) {
              var pSideA = (secArmCount === 1) ? 1 : -1;
              var pxU = ap.x + ap.rx * pSideA * (armHW + 3.4);
              var pzU = ap.z + ap.rz * pSideA * (armHW + 3.4);
              if (!isTooCloseFn(pxU, pzU, 2.2)) {
                var pyU = getElevationAt(pxU, pzU);
                dummy.position.set(pxU, pyU + 3.6, pzU); dummy.rotation.set(0, ap.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
                rbUtilPoleMats.push(dummy.matrix.clone());
                if (colWorld && colWorld.addCircle) colWorld.addCircle(pxU, pzU, 0.28, "post");
                dummy.position.set(pxU, pyU + 6.9, pzU); dummy.updateMatrix();
                rbUtilArmMats.push(dummy.matrix.clone());
                var curTop = [pxU, pyU + 6.9, pzU, ap.rx, ap.rz];
                if (prevPoleTop && !isTooCloseFn((prevPoleTop[0] + pxU) * 0.5, (prevPoleTop[2] + pzU) * 0.5, 1.5)) {
                  for (var wOff = -0.85; wOff <= 0.85; wOff += 1.7) {
                    var x0w = prevPoleTop[0] + prevPoleTop[3] * wOff, y0w = prevPoleTop[1], z0w = prevPoleTop[2] + prevPoleTop[4] * wOff;
                    var x1w = curTop[0] + curTop[3] * wOff,           y1w = curTop[1],      z1w = curTop[2] + curTop[4] * wOff;
                    var xm = (x0w + x1w) * 0.5, ym = (y0w + y1w) * 0.5 - 0.72, zm = (z0w + z1w) * 0.5;
                    rbUtilWireVerts.push(x0w, y0w, z0w, xm, ym, zm, xm, ym, zm, x1w, y1w, z1w);
                  }
                }
                prevPoleTop = curTop;
              } else {
                prevPoleTop = null;
              }
            }

            if (as % 12 === 8) {
              var mxA = ap.x - ap.rx * (armHW + 1.55), mzA = ap.z - ap.rz * (armHW + 1.55);
              if (!isTooCloseFn(mxA, mzA, 1.0)) {
                dummy.position.set(mxA, getElevationAt(mxA, mzA) + 0.42, mzA);
                dummy.rotation.set(0, ap.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
                rbMileMats.push(dummy.matrix.clone());
              }
            }
            if (as >= 8 && (as % 4 === 0)) {
              var trSide = (as % 8 === 0) ? 1 : -1;
              var trLat = armHW + 6.8 + rand() * 4.5;
              var txR = ap.x + ap.rx * trSide * trLat, tzR = ap.z + ap.rz * trSide * trLat;
              if (hasTileFn(txR, tzR) && isDryFn(txR, tzR, 0.35) && !isTooCloseFn(txR, tzR, 2.8)) {
                var tyR = getElevationAt(txR, tzR);
                var trSc = 0.9 + rand() * 0.55;
                dummy.position.set(txR, tyR + 2.0 * trSc, tzR); dummy.rotation.set(0, rand() * 6.28, 0); dummy.scale.set(trSc, trSc, trSc); dummy.updateMatrix();
                treeTrunkMats.push(dummy.matrix.clone());
                dummy.position.set(txR, tyR + 4.4 * trSc, tzR); dummy.scale.set(2.1 * trSc, 1.7 * trSc, 2.1 * trSc); dummy.updateMatrix();
                treeCanopyMats.push(dummy.matrix.clone());
                if (colWorld && colWorld.addCircle) colWorld.addCircle(txR, tzR, 0.36 * trSc, "tree");
              }
            }
          }
        }
        var aGeo = new THREE.BufferGeometry();
        aGeo.setAttribute("position", new THREE.Float32BufferAttribute(aPos, 3));
        aGeo.setAttribute("uv", new THREE.Float32BufferAttribute(aUvs, 2));
        aGeo.setIndex(aIdx); aGeo.computeVertexNormals();
        var aMesh = new THREE.Mesh(aGeo, armMat);
        aMesh.receiveShadow = true;
        rbGrp.add(aMesh);

        var blkDist = outerR + 10.2;
        var bx = cx + dX * blkDist, bz = cz + dZ * blkDist;
        var by = cy + 0.08;
        var bYaw = arm.hdg;
        var spanB = armHW + 0.85;

        var bOffs = [-spanB * 0.92, -spanB * 0.48, spanB * 0.48, spanB * 0.92];
        for (var bo = 0; bo < bOffs.length; bo++) {
          dummy.position.set(bx + rX * bOffs[bo], by + 0.56, bz + rZ * bOffs[bo]);
          dummy.rotation.set(0, bYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          barrelMats.push(dummy.matrix.clone());
        }
        dummy.position.set(bx, by + 0.78, bz);
        dummy.rotation.set(0, bYaw, 0); dummy.scale.set(Math.max(0.95, (armHW * 0.95) / 3.4), 1, 1); dummy.updateMatrix();
        barBoardMats.push(dummy.matrix.clone());
        if (tapeMgr && tapeMgr.addTapeSegment) {
          tapeMgr.addTapeSegment(
            bx - rX * (spanB * 0.92), by, bz - rZ * (spanB * 0.92),
            bx + rX * (spanB * 0.92), by, bz + rZ * (spanB * 0.92)
          );
        } else {
          var tapeMesh = new THREE.Mesh(
            new THREE.PlaneGeometry(spanB * 1.9, 0.14),
            new THREE.MeshBasicMaterial({ map: getTapeTex(), side: THREE.DoubleSide })
          );
          tapeMesh.position.set(bx, by + 0.92, bz);
          tapeMesh.rotation.y = bYaw;
          rbGrp.add(tapeMesh);
        }

        for (var bl = -1; bl <= 1; bl += 2) {
          dummy.position.set(bx + rX * bl * 1.5, by + 0.50, bz + rZ * bl * 1.5);
          dummy.rotation.set(0, bYaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          barLegMats.push(dummy.matrix.clone());
        }
        var cSpots = [[-spanB * 0.75, -1.5], [0, -1.4], [spanB * 0.75, -1.5]];
        for (var cs = 0; cs < cSpots.length; cs++) {
          dummy.position.set(bx + rX * cSpots[cs][0] + dX * cSpots[cs][1], by + 0.36, bz + rZ * cSpots[cs][0] + dZ * cSpots[cs][1]);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          coneMats.push(dummy.matrix.clone());
        }
        var neX = bx - rX * (spanB * 0.80) - dX * 0.5, neZ = bz - rZ * (spanB * 0.80) - dZ * 0.5;
        dummy.position.set(neX, by + 1.05, neZ); dummy.rotation.set(0, bYaw + Math.PI, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        rbSignLinks.push({ x: neX, y: by, z: neZ, poleIdx: poleMats.length, signKind: "noentry", signIdx: noEntryMats.length });
        poleMats.push(dummy.matrix.clone());
        dummy.position.set(neX, by + 2.02, neZ); dummy.updateMatrix();
        noEntryMats.push(dummy.matrix.clone());

        if (window.CMR.CrowdRig && window.CMR.CrowdRig.createArticulatedActor) {
          var mActor = window.CMR.CrowdRig.createArticulatedActor({
            vestHex: 0xd9f91a, vestEmissive: 0x3b4800, pantsHex: 0x1e293b, sleeveHex: 0x263244, hatHex: 0x181e28
          });
          var padG = new THREE.Group();
          var pSt = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 5), new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }));
          pSt.position.y = 0.18;
          var pDk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10), new THREE.MeshLambertMaterial({ color: 0xdc2626 }));
          pDk.rotation.x = Math.PI * 0.5; pDk.position.y = 0.44;
          padG.add(pSt, pDk);
          if (mActor.handR) mActor.handR.add(padG);
          mActor.root.position.set(bx + rX * (spanB * 0.92) + dX * 0.9, by - 0.04, bz + rZ * (spanB * 0.92) + dZ * 0.9);
          mActor.root.rotation.y = bYaw + Math.PI;
          rbGrp.add(mActor.root);
          marshals.push({ actor: mActor, phase: rand() * 6.28 });
        }

        if (colWorld) {
          colWorld.addSegment(bx - rX * (spanB + 0.8), bz - rZ * (spanB + 0.8), bx + rX * (spanB + 0.8), bz + rZ * (spanB + 0.8), 0.78, "roadblock");
        }

        if (secArmCount === 1) {
          var vIdxSlots = [[5, 1], [7, -1], [14, 1], [20, -1], [28, 1]];
          for (var vs = 0; vs < vIdxSlots.length; vs++) {
            var aIdxH = vIdxSlots[vs][0];
            if (aIdxH >= armPts.length - 3) continue;
            var apH = armPts[aIdxH];
            var vSide = vIdxSlots[vs][1];
            tryPlaceRbHouse(apH.x + apH.rx * vSide * (armHW + 8.4), apH.z + apH.rz * vSide * (armHW + 8.4), Math.atan2(-apH.rx * vSide, -apH.rz * vSide), 1.0);
          }
        } else {
          var fIdxSlots = [6, 15, 24];
          for (var fsi = 0; fsi < fIdxSlots.length; fsi++) {
            var aIdxF = fIdxSlots[fsi];
            if (aIdxF >= armPts.length - 3) continue;
            var apF = armPts[aIdxF];
            var fSide = (fsi % 2 === 0) ? 1 : -1;
            tryPlaceRbHouse(apF.x + apF.rx * fSide * (armHW + 8.6), apF.z + apF.rz * fSide * (armHW + 8.6), Math.atan2(-apF.rx * fSide, -apF.rz * fSide), 1.08);
          }
        }
      }

      // 3D. BANQUINA EXTERIOR, CORDÓN PERIMETRAL, HITOS REFLECTANTES Y CERCAS EN LOS 4 ARCOS ENTRE EMBOCADURAS
      mouthInfos.sort(function (a, b) { return a.hdg - b.hdg; });
      for (var qi = 0; qi < mouthInfos.length; qi++) {
        var mA = mouthInfos[qi];
        var mB = mouthInfos[(qi + 1) % mouthInfos.length];
        var aStart = mA.hdg + mA.halfAng;
        var aEnd   = mB.hdg - mB.halfAng;
        if (qi === mouthInfos.length - 1) aEnd += Math.PI * 2;
        var spanA = aEnd - aStart;
        if (spanA < 0.08) continue;

        var qSegs = Math.max(4, Math.round(spanA / 0.14));
        var prevFp = null;
        for (var qs = 0; qs < qSegs; qs++) {
          var t0 = aStart + spanA * (qs / qSegs);
          var t1 = aStart + spanA * ((qs + 1) / qSegs);
          var s0 = Math.sin(t0), c0 = Math.cos(t0);
          var s1 = Math.sin(t1), c1 = Math.cos(t1);
          var shOutR = outerR + (isDirtRB ? 3.2 : 2.6);

          outerShPos.push(
            cx + s0 * outerR, ringY - 0.01, cz + c0 * outerR,
            cx + s1 * outerR, ringY - 0.01, cz + c1 * outerR,
            cx + s0 * shOutR, cy - 0.16,    cz + c0 * shOutR,
            cx + s1 * shOutR, cy - 0.16,    cz + c1 * shOutR
          );
          outerShUv.push(0, qs * 0.5, 0, (qs + 1) * 0.5, 1, qs * 0.5, 1, (qs + 1) * 0.5);
          outerShIdx.push(osVc, osVc + 1, osVc + 2, osVc + 1, osVc + 3, osVc + 2);
          osVc += 4;

          var cH = isDirtRB ? 0.11 : 0.20;
          var cR1 = outerR + 0.18;
          outerCurbPos.push(
            cx + s0 * outerR, ringY,      cz + c0 * outerR,
            cx + s1 * outerR, ringY,      cz + c1 * outerR,
            cx + s0 * cR1,    ringY + cH, cz + c0 * cR1,
            cx + s1 * cR1,    ringY + cH, cz + c1 * cR1
          );
          outerCurbUv.push(qs * 0.9, 0, (qs + 1) * 0.9, 0, qs * 0.9, 1, (qs + 1) * 0.9, 1);
          outerCurbIdx.push(ocVc, ocVc + 2, ocVc + 1, ocVc + 1, ocVc + 2, ocVc + 3);
          ocVc += 4;

          if (qs % 2 === 1) {
            var dR = outerR + 1.45;
            var dxP = cx + s0 * dR, dzP = cz + c0 * dR;
            dummy.position.set(dxP, cy + 0.44, dzP);
            dummy.rotation.set(0, t0 + Math.PI, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
            delinMats.push(dummy.matrix.clone());
          }
          if (isDirtRB) {
            if (qs % 2 === 0 && !isMobRB) {
              var brR = outerR + 0.65 + rand() * 0.85;
              var brSc = 0.28 + rand() * 0.24;
              var brX = cx + s0 * brR, brZ = cz + c0 * brR;
              dummy.position.set(brX, cy + 0.04, brZ);
              dummy.rotation.set(rand(), t0, rand()); dummy.scale.set(brSc * 1.2, brSc * 0.7, brSc); dummy.updateMatrix();
              rockMats.push(dummy.matrix.clone());
              rockCols.push(rockPal[(qs + qi) % rockPal.length]);
              if (colWorld && colWorld.addCircle) colWorld.addCircle(brX, brZ, Math.max(0.28, brSc * 0.95), "small_rock");
            }
            var fR = outerR + 3.6;
            var fxP = cx + s0 * fR, fzP = cz + c0 * fR;
            var fyP = getElevationAt(fxP, fzP);
            if (prevFp && qs >= 1 && qs <= qSegs - 1) {
              var fLen = Math.hypot(fxP - prevFp[0], fzP - prevFp[2]);
              if (fLen > 1.0 && fLen < 12.0) {
                dummy.position.set(fxP, fyP + 0.48, fzP); dummy.rotation.set(0, t0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
                rbFencePostMats.push(dummy.matrix.clone());
                for (var frH = 0; frH < 2; frH++) {
                  var hh = frH === 0 ? 0.42 : 0.82;
                  dummy.position.set((prevFp[0] + fxP) * 0.5, (prevFp[1] + fyP) * 0.5 + hh, (prevFp[2] + fzP) * 0.5);
                  dummy.scale.set(1, 1, fLen + 0.08); dummy.up.set(0, 1, 0); dummy.lookAt(fxP, fyP + hh, fzP); dummy.updateMatrix();
                  rbFenceRailMats.push(dummy.matrix.clone());
                }
                if (colWorld && colWorld.addSegment) colWorld.addSegment(prevFp[0], prevFp[2], fxP, fzP, 0.24, "wood");
              }
            }
            prevFp = [fxP, fyP, fzP];
          }
        }
      }

      // 4. INTERCAMBIADOR DE 2 NIVELES — PUENTE ELEVADO DE AUTOPISTA SOBRE LA ROTONDA (`overpass: true`)
      if (rb.overpass) {
        var ovAng = (rb.overpassAngleRad !== undefined) ? rb.overpassAngleRad : (rb.entryHdg + Math.PI * 0.5);
        var oDX = Math.sin(ovAng), oDZ = Math.cos(ovAng);
        var oRX = -oDZ, oRZ = oDX;
        var deckY = cy + 6.8;
        var deckW = 15.6;
        var deckLen = 270.0;

        var ovGrp = new THREE.Group();
        ovGrp.position.set(cx, deckY, cz);
        ovGrp.rotation.y = ovAng;
        rbGrp.add(ovGrp);

        var concreteMat = new THREE.MeshStandardMaterial({ color: 0x9aa2ac, roughness: 0.90 });
        var deckTex = getHighwayDeckTexture();
        deckTex.repeat.set(1, 24);
        var deckTopMat = new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.78 });
        weatherMats.push({ mat: deckTopMat, origHex: 0xffffff, kind: "tarmac" });

        var slab = new THREE.Mesh(new THREE.BoxGeometry(deckW, 0.95, deckLen), [concreteMat, concreteMat, deckTopMat, concreteMat, concreteMat, concreteMat]);
        slab.position.y = 0; slab.receiveShadow = true; slab.castShadow = !isMobRB;
        ovGrp.add(slab);

        var barrierMat = new THREE.MeshStandardMaterial({ color: 0xc2c8d0, roughness: 0.88 });
        for (var bs = -1; bs <= 1; bs += 2) {
          var sideB = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.05, deckLen), barrierMat);
          sideB.position.set(bs * (deckW * 0.5 - 0.25), 0.95, 0);
          ovGrp.add(sideB);
        }
        var medB = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.85, deckLen), barrierMat);
        medB.position.set(0, 0.85, 0);
        ovGrp.add(medB);

        var pierZs = [0, -(outerR + 15.0), (outerR + 15.0), -(outerR + 52.0), (outerR + 52.0), -(outerR + 92.0), (outerR + 92.0)];
        for (var pi = 0; pi < pierZs.length; pi++) {
          var pzLocal = pierZs[pi];
          var capBeam = new THREE.Mesh(new THREE.BoxGeometry(deckW - 1.2, 1.05, 1.85), concreteMat);
          capBeam.position.set(0, -0.95, pzLocal);
          ovGrp.add(capBeam);
          var xOffs = (pzLocal === 0) ? [-2.6, 2.6] : [-4.6, 4.6];
          for (var pxI = 0; pxI < xOffs.length; pxI++) {
            var colH = 12.5;
            var colM = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.95, colH, 10), concreteMat);
            colM.position.set(xOffs[pxI], -0.95 - colH * 0.5, pzLocal);
            ovGrp.add(colM);
          }
          if (pzLocal !== 0) {
            reserveClear(cx + oDX * pzLocal, cz + oDZ * pzLocal, 9.0, 12.0);
          }
        }
        regRoadExcl(
          cx - oDX * (deckLen * 0.5), cz - oDZ * (deckLen * 0.5),
          cx + oDX * (deckLen * 0.5), cz + oDZ * (deckLen * 0.5),
          deckW * 0.55, 4.5
        );

        var lanesOv = [-4.2, -1.9, 1.9, 4.2];
        for (var tc = 0; tc < 6; tc++) {
          var dirOv = (tc < 3) ? 1 : -1;
          var laneX = dirOv > 0 ? lanesOv[2 + (tc % 2)] : lanesOv[tc % 2];
          overpassTraffic.push({
            cx: cx, cy: deckY + 0.50, cz: cz,
            oDX: oDX, oDZ: oDZ, oRX: oRX, oRZ: oRZ,
            laneX: laneX, dir: dirOv,
            s: ((tc % 3) / 3.0 - 0.5) * deckLen,
            halfLen: deckLen * 0.5,
            speed: 19.0 + rand() * 8.0,
            yaw: dirOv > 0 ? ovAng : (ovAng + Math.PI),
            color: carPalette[Math.floor(rand() * carPalette.length)]
          });
        }
      }
    }

    if (outerShPos.length > 0) {
      var osGeo = new THREE.BufferGeometry();
      osGeo.setAttribute("position", new THREE.Float32BufferAttribute(outerShPos, 3));
      osGeo.setAttribute("uv", new THREE.Float32BufferAttribute(outerShUv, 2));
      osGeo.setIndex(outerShIdx); osGeo.computeVertexNormals();
      var osCol = (country.id === "sweden") ? 0xd8e6f2 : (country.id === "australia" ? 0x9c6240 : (country.id === "argentina" ? 0xb8966c : 0x7c786a));
      var osMat = new THREE.MeshStandardMaterial({
        map: (mainTextures && mainTextures.shoulder) ? mainTextures.shoulder : null,
        color: osCol, roughness: 0.96, side: THREE.DoubleSide
      });
      weatherMats.push({ mat: osMat, origHex: osCol, kind: "grass" });
      var osMesh = new THREE.Mesh(osGeo, osMat);
      osMesh.receiveShadow = true;
      rbGrp.add(osMesh);
    }
    if (outerCurbPos.length > 0) {
      var ocGeo = new THREE.BufferGeometry();
      ocGeo.setAttribute("position", new THREE.Float32BufferAttribute(outerCurbPos, 3));
      ocGeo.setAttribute("uv", new THREE.Float32BufferAttribute(outerCurbUv, 2));
      ocGeo.setIndex(outerCurbIdx); ocGeo.computeVertexNormals();
      var ocMat = new THREE.MeshStandardMaterial({ map: getOuterCurbTexture(anyDirt), roughness: 0.88, side: THREE.DoubleSide });
      var ocMesh = new THREE.Mesh(ocGeo, ocMat);
      ocMesh.receiveShadow = true;
      rbGrp.add(ocMesh);
    }

    var bldgTex = (window.CMR.Textures && window.CMR.Textures.createBuildingTextureSet)
      ? window.CMR.Textures.createBuildingTextureSet(country.id)
      : null;

    var rbCullList = [];
    var rbCullTick = 0;
    var rbConeSlots = [], rbNoEntSlots = [], rbBlueSlots = [], rbPoleSlots = [];
    var rbDelinSlots = [], rbChevBSlots = [], rbChevPSlots = [], rbMileSlots = [];
    var _rbOptProp = function (slots) { return { chunkSize: 340, category: "propSmall", cullList: rbCullList, receiveShadow: true, slotMapOut: slots || null }; };
    var _rbOptScn = { chunkSize: 340, category: "scenery", cullList: rbCullList, receiveShadow: true };

    var batches = [
      makeInst(new THREE.CylinderGeometry(0.36, 0.36, 1.12, 10), new THREE.MeshLambertMaterial({ map: getBarrelTex() }), barrelMats, null, _rbOptProp()),
      makeInst(new THREE.BoxGeometry(3.4, 0.56, 0.14), new THREE.MeshLambertMaterial({ map: getBarricadeTex() }), barBoardMats, null, _rbOptProp()),
      makeInst(new THREE.BoxGeometry(0.14, 1.05, 0.42), new THREE.MeshLambertMaterial({ color: 0x3b424c }), barLegMats, null, _rbOptProp()),
      makeInst(new THREE.ConeGeometry(0.24, 0.72, 8), new THREE.MeshLambertMaterial({ color: 0xf97316 }), coneMats, null, _rbOptProp(rbConeSlots)),
      makeInst(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ map: getNoEntryTex(), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }), noEntryMats, null, _rbOptProp(rbNoEntSlots)),
      makeInst(new THREE.PlaneGeometry(0.76, 0.76), new THREE.MeshBasicMaterial({ map: getRoundaboutBlueSignTex(), transparent: true, alphaTest: 0.2, side: THREE.DoubleSide }), blueSignMats, null, _rbOptProp(rbBlueSlots)),
      makeInst(new THREE.CylinderGeometry(0.04, 0.045, 2.35, 5), new THREE.MeshLambertMaterial({ color: 0x7b828c }), poleMats, null, _rbOptProp(rbPoleSlots)),
      makeInst(new THREE.BoxGeometry(0.12, 0.92, 0.08), new THREE.MeshLambertMaterial({ map: getDelineatorTex() }), delinMats, null, _rbOptProp(rbDelinSlots)),
      makeInst(new THREE.CylinderGeometry(0.08, 0.09, 0.78, 6), new THREE.MeshLambertMaterial({ color: 0x334155 }), bollardMats, null, _rbOptProp()),
      makeInst(new THREE.BoxGeometry(2.05, 0.90, 0.09), new THREE.MeshLambertMaterial({ map: getChevronTex() }), chevBoardMats, null, _rbOptProp(rbChevBSlots)),
      makeInst(new THREE.CylinderGeometry(0.06, 0.06, 1.95, 6), new THREE.MeshLambertMaterial({ color: 0x4b5563 }), chevPostMats, null, _rbOptProp(rbChevPSlots)),
      makeInst(new THREE.BoxGeometry(8.5, 2.8, 6.5), new THREE.MeshStandardMaterial({ map: bldgTex ? bldgTex.foundationMap : null, normalMap: bldgTex ? bldgTex.foundationNormalMap : null, color: bldgTex ? 0xffffff : 0x5c5b57, roughness: 0.94 }), houseFoundMats, null, _rbOptScn),
      makeInst(new THREE.BoxGeometry(8.2, 4.4, 6.2), new THREE.MeshStandardMaterial({ map: bldgTex ? bldgTex.wallMap : null, color: 0xffffff, roughness: 0.88 }), houseWallMats, null, _rbOptScn),
      makeInst(new THREE.ConeGeometry(6.7, 2.8, 4), new THREE.MeshStandardMaterial({ map: bldgTex ? bldgTex.roofMap : null, color: bldgTex ? 0xffffff : 0x3b424c, roughness: 0.86 }), houseRoofMats, null, _rbOptScn),
      makeInst(new THREE.DodecahedronGeometry(0.95, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), bushMats, bushCols, _rbOptScn),
      makeInst(new THREE.DodecahedronGeometry(0.85, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), flowerMats, flowerCols, _rbOptScn),
      makeInst(new THREE.DodecahedronGeometry(0.90, 0), new THREE.MeshLambertMaterial({ color: 0xffffff }), rockMats, rockCols, _rbOptScn),
      makeInst(new THREE.CylinderGeometry(0.18, 0.28, 4.4, 6), new THREE.MeshLambertMaterial({ color: 0x6b4d32 }), treeTrunkMats, null, _rbOptScn),
      makeInst(new THREE.DodecahedronGeometry(1.15, 0), new THREE.MeshLambertMaterial({ color: 0x2f6829 }), treeCanopyMats, null, _rbOptScn),
      makeInst(new THREE.CylinderGeometry(0.08, 0.12, 6.8, 6), new THREE.MeshLambertMaterial({ color: 0x3b424c }), lampPoleMats, null, _rbOptScn),
      makeInst(new THREE.BoxGeometry(0.10, 0.10, 1.75), new THREE.MeshLambertMaterial({ color: 0x3b424c }), lampArmMats, null, _rbOptScn),
      makeInst(new THREE.BoxGeometry(0.32, 0.12, 0.58), new THREE.MeshBasicMaterial({ color: 0xffe6b2 }), lampBulbMats, null, _rbOptScn),
      makeInst(new THREE.BoxGeometry(0.14, 1.15, 0.14), new THREE.MeshLambertMaterial({ color: 0x6b4c32 }), rbFencePostMats, null, _rbOptProp()),
      makeInst(new THREE.BoxGeometry(0.08, 0.11, 1.0), new THREE.MeshLambertMaterial({ color: 0x7d5a3b }), rbFenceRailMats, null, _rbOptProp()),
      makeInst(new THREE.CylinderGeometry(0.11, 0.16, 7.6, 6), new THREE.MeshLambertMaterial({ color: 0x5c422c }), rbUtilPoleMats, null, _rbOptScn),
      makeInst(new THREE.BoxGeometry(2.1, 0.12, 0.12), new THREE.MeshLambertMaterial({ color: 0x4b3522 }), rbUtilArmMats, null, _rbOptScn),
      makeInst(new THREE.BoxGeometry(0.28, 0.92, 0.16), new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }), rbMileMats, null, _rbOptProp(rbMileSlots))
    ];
    for (var bi = 0; bi < batches.length; bi++) if (batches[bi]) rbGrp.add(batches[bi]);

    // v5.40 — Registrar conos, delimitadores, hitos, chevrons y señales de rotonda como derribables!
    if (colWorld && colWorld.addBreakable) {
      var rbConeI = batches[3], rbNoEntI = batches[4], rbBlueI = batches[5], rbPoleI = batches[6];
      var rbDelinI = batches[7], rbChevBI = batches[9], rbChevPI = batches[10], rbMileI = batches[26];
      var _eRb;
      if (rbConeI) {
        for (var cbi = 0; cbi < coneMats.length; cbi++) {
          _eRb = coneMats[cbi].elements;
          colWorld.addBreakable({ x: _eRb[12], y: _eRb[13] - 0.36, z: _eRb[14], radius: 0.28, type: "cone", parts: [rbConeSlots[cbi] || { mesh: rbConeI, index: cbi }] });
        }
      }
      if (rbDelinI) {
        for (var dbi = 0; dbi < delinMats.length; dbi++) {
          _eRb = delinMats[dbi].elements;
          colWorld.addBreakable({ x: _eRb[12], y: _eRb[13] - 0.44, z: _eRb[14], radius: 0.26, type: "delineator", parts: [rbDelinSlots[dbi] || { mesh: rbDelinI, index: dbi }] });
        }
      }
      if (rbMileI) {
        for (var mbi = 0; mbi < rbMileMats.length; mbi++) {
          _eRb = rbMileMats[mbi].elements;
          colWorld.addBreakable({ x: _eRb[12], y: _eRb[13] - 0.42, z: _eRb[14], radius: 0.30, type: "delineator", parts: [rbMileSlots[mbi] || { mesh: rbMileI, index: mbi }] });
        }
      }
      if (rbChevBI && rbChevPI) {
        for (var chbi = 0; chbi < chevBoardMats.length; chbi++) {
          _eRb = chevPostMats[chbi].elements;
          colWorld.addBreakable({ x: _eRb[12], y: _eRb[13] - 0.45, z: _eRb[14], radius: 0.65, type: "sign", parts: [rbChevBSlots[chbi] || { mesh: rbChevBI, index: chbi }, rbChevPSlots[chbi] || { mesh: rbChevPI, index: chbi }] });
        }
      }
      for (var sli = 0; sli < rbSignLinks.length; sli++) {
        var sl = rbSignLinks[sli];
        var sParts = [];
        if (rbPoleI) sParts.push(rbPoleSlots[sl.poleIdx] || { mesh: rbPoleI, index: sl.poleIdx });
        if (sl.signKind === "blue" && rbBlueI) sParts.push(rbBlueSlots[sl.signIdx] || { mesh: rbBlueI, index: sl.signIdx });
        else if (sl.signKind === "noentry" && rbNoEntI) sParts.push(rbNoEntSlots[sl.signIdx] || { mesh: rbNoEntI, index: sl.signIdx });
        if (sParts.length) colWorld.addBreakable({ x: sl.x, y: sl.y, z: sl.z, radius: 0.38, type: "sign", parts: sParts });
      }
      for (var dsi = 0; dsi < rbDirSigns.length; dsi++) {
        var ds = rbDirSigns[dsi];
        colWorld.addBreakable({ x: ds.x, y: ds.y, z: ds.z, radius: 0.62, type: "sign", parts: [{ object: ds.post }, { object: ds.board }] });
      }
    }

    if (rbUtilWireVerts.length > 0) {
      var uwGeo = new THREE.BufferGeometry();
      uwGeo.setAttribute("position", new THREE.Float32BufferAttribute(rbUtilWireVerts, 3));
      rbGrp.add(new THREE.LineSegments(uwGeo, new THREE.LineBasicMaterial({ color: 0x1c2026, transparent: true, opacity: 0.72 })));
    }
    if (rbArmSkirtPos.length > 0) {
      var rbsGeo = new THREE.BufferGeometry();
      rbsGeo.setAttribute("position", new THREE.Float32BufferAttribute(rbArmSkirtPos, 3));
      rbsGeo.setIndex(rbArmSkirtIdx); rbsGeo.computeVertexNormals();
      var rbsCol = (country.id === "sweden") ? 0xc4d4e4 : (country.id === "australia" ? 0x7a4224 : 0x5c683e);
      var rbsMesh = new THREE.Mesh(rbsGeo, new THREE.MeshLambertMaterial({ color: rbsCol, side: THREE.DoubleSide }));
      rbsMesh.receiveShadow = true;
      rbGrp.add(rbsMesh);
    }

    var ovBodyInst = null, ovCabInst = null;
    if (overpassTraffic.length > 0) {
      ovBodyInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1.85, 0.68, 4.35), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45, metalness: 0.25 }), overpassTraffic.length);
      ovCabInst  = new THREE.InstancedMesh(new THREE.BoxGeometry(1.54, 0.54, 2.05), new THREE.MeshStandardMaterial({ color: 0x182230, roughness: 0.20, metalness: 0.65 }), overpassTraffic.length);
      var cTmp = new THREE.Color();
      for (var oc = 0; oc < overpassTraffic.length; oc++) {
        cTmp.setHex(overpassTraffic[oc].color);
        ovBodyInst.setColorAt(oc, cTmp);
      }
      if (ovBodyInst.instanceColor) ovBodyInst.instanceColor.needsUpdate = true;
      ovBodyInst.frustumCulled = false; ovCabInst.frustumCulled = false;
      rbGrp.add(ovBodyInst, ovCabInst);
    }

    var animT = 0;
    function update(dt, phys) {
      var stepDt = Math.min(0.05, dt || 0.016);
      animT += stepDt;
      rbCullTick++;
      if (rbCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks && rbCullTick % 3 === 0) {
        window.CMR.SpatialChunks.cullChunks(rbCullList, phys || null);
      }
      if (ovBodyInst && overpassTraffic.length > 0) {
        for (var i = 0; i < overpassTraffic.length; i++) {
          var tc = overpassTraffic[i];
          tc.s += tc.dir * tc.speed * stepDt;
          if (tc.s > tc.halfLen) tc.s -= tc.halfLen * 2.0;
          else if (tc.s < -tc.halfLen) tc.s += tc.halfLen * 2.0;
          var wx = tc.cx + tc.oDX * tc.s + tc.oRX * tc.laneX;
          var wz = tc.cz + tc.oDZ * tc.s + tc.oRZ * tc.laneX;
          dummy.position.set(wx, tc.cy + 0.34, wz);
          dummy.rotation.set(0, tc.yaw, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          ovBodyInst.setMatrixAt(i, dummy.matrix);
          dummy.position.set(wx - Math.sin(tc.yaw) * 0.15, tc.cy + 0.90, wz - Math.cos(tc.yaw) * 0.15);
          dummy.updateMatrix();
          ovCabInst.setMatrixAt(i, dummy.matrix);
        }
        ovBodyInst.instanceMatrix.needsUpdate = true;
        ovCabInst.instanceMatrix.needsUpdate = true;
      }
      if (marshals.length > 0 && window.CMR.CrowdRig && window.CMR.CrowdRig.poseActor) {
        for (var m = 0; m < marshals.length; m++) {
          window.CMR.CrowdRig.poseActor(marshals[m].actor, animT * 3.8 + marshals[m].phase, "marshal_stop");
        }
      }
    }

    function setWeather(wId) {
      var isSnow = (wId === "snowfall");
      var isRain = (wId === "rain");
      var tmpC = new THREE.Color();
      for (var i = 0; i < weatherMats.length; i++) {
        var r = weatherMats[i];
        tmpC.setHex(r.origHex);
        if (isSnow) tmpC.lerp(new THREE.Color(0xeef5fc), r.kind === "grass" ? 0.88 : 0.72);
        else if (isRain) tmpC.lerp(new THREE.Color(r.kind === "tarmac" ? 0x56606c : 0x544230), 0.55);
        r.mat.color.copy(tmpC);
        if (r.mat.isMeshStandardMaterial) {
          r.mat.roughness = isRain ? (r.kind === "tarmac" ? 0.32 : 0.58) : (r.kind === "tarmac" ? 0.80 : 0.94);
        }
        r.mat.needsUpdate = true;
      }
    }

    return {
      update: update,
      setWeather: setWeather,
      cullForCamera: function (cam) {
        if (rbCullList.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
          window.CMR.SpatialChunks.cullChunks(rbCullList, null, cam);
        }
      },
      count: roundabouts.length
    };
  }

  window.CMR.RoundaboutsHD = {
    populate: populateRoundabouts
  };
})();
