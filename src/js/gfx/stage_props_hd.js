/* ==========================================================
   CMR 04 PRO v2 — Ambiente Rally, Start/Finish PRO & Público
   Animado (100% InstancedMesh -> 60 FPS en tramos de 5-8 km!)
   - Zona Start & Finish:
     * Vallas publicitarias/sponsors a ambos lados
     * Carpas de asistencia técnica (mesas, herramientas, neumáticos)
     * Banderas rally ondeando al viento
     * Vehículos de apoyo estacionados (Van WRC + 4x4 Safety/Medical)
   - Recorrido completo:
     * Cintas de seguridad rojas/blancas sujetas con estacas en curvas
     * Cabañas alpinas / graneros nórdicos / masías mediterráneas lejos
     * Público agrupado detrás de las cintas (InstancedMesh con colores
       únicos que salta y levanta los brazos al pasar el auto!)
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var texCache = {};
  var activePropsInstance = null;
  if (window.CMR.Events && window.CMR.Events.on) {
    window.CMR.Events.on("weather:changed", function (w) {
      if (activePropsInstance && activePropsInstance.setWeather) activePropsInstance.setWeather(w);
    });
  }

  function getSponsorBoardTexture(idx) {
    var key = "sp_" + idx;
    if (texCache[key]) return texCache[key];
    var styles = [
      { bg: "#101828", bar: "#e62e2d", txt: "STAGEMETRY", sub: "STAGEMETRY RACING SERIES", fg: "#ffffff" },
      { bg: "#0e43ad", bar: "#f7c91c", txt: "NORDGRIP",   sub: "SM GRAVEL & SNOW",      fg: "#f7c91c" },
      { bg: "#0b0d12", bar: "#e11d28", txt: "KAMIKAZE",   sub: "DRIFT TEAM · OFFICIAL SPONSOR", fg: "#ffffff", accentSlash: true },
      { bg: "#d92027", bar: "#ffffff", txt: "DAITO WORKS", sub: "OFFICIAL SERVICE PARK", fg: "#ffffff" }
    ];
    var st = styles[idx % styles.length];
    var c = document.createElement("canvas");
    c.width = 512; c.height = 192;
    var ctx = c.getContext("2d");
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, 512, 192);
    if (st.accentSlash) {
      ctx.fillStyle = "#e11d28";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(106, 0); ctx.lineTo(54, 192); ctx.lineTo(0, 192); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(458, 0); ctx.lineTo(512, 0); ctx.lineTo(512, 192); ctx.lineTo(406, 192); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = st.bar; ctx.fillRect(0, 0, 512, 22); ctx.fillRect(0, 170, 512, 22);
    ctx.fillStyle = st.fg; ctx.font = "italic 900 66px Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(st.txt, 256, 86, 440);
    ctx.fillStyle = st.accentSlash ? "#fca5a5" : "#e2e8f0"; ctx.font = "bold 20px Consolas, monospace";
    ctx.fillText(st.sub, 256, 138, 448);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    texCache[key] = tex;
    return tex;
  }

  function getSafetyTapeTexture() {
    if (texCache.tape) return texCache.tape;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 32;
    var ctx = c.getContext("2d");
    for (var x = 0; x < 128; x += 32) {
      ctx.fillStyle = ((x / 32) % 2 === 0) ? "#e62424" : "#f5f7fa";
      ctx.fillRect(x, 0, 32, 32);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.encoding = THREE.sRGBEncoding;
    texCache.tape = tex;
    return tex;
  }

  function getCabinWallTexture(countryId) {
    var key = "cab_" + countryId;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    if (countryId === "finland") {
      // Granero nórdico rojo Falu con listones blancos
      ctx.fillStyle = "#8f251e"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#781d17";
      for (var x = 0; x < 128; x += 16) ctx.fillRect(x, 0, 2, 128);
      ctx.fillStyle = "#edf2f7"; ctx.fillRect(0, 0, 8, 128); ctx.fillRect(120, 0, 8, 128);
      ctx.fillStyle = "#ffe596"; ctx.fillRect(24, 38, 28, 30); ctx.fillRect(76, 38, 28, 30);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3;
      ctx.strokeRect(24, 38, 28, 30); ctx.strokeRect(76, 38, 28, 30);
    } else if (countryId === "sweden") {
      // Cabaña alpina de troncos con ventanas cálidas encendidas
      ctx.fillStyle = "#5c3d28"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#452c1b";
      for (var y = 0; y < 128; y += 16) ctx.fillRect(0, y, 128, 3);
      ctx.fillStyle = "#ffca58"; ctx.fillRect(22, 42, 32, 32); ctx.fillRect(74, 42, 32, 32);
      ctx.strokeStyle = "#f2f6fa"; ctx.lineWidth = 3;
      ctx.strokeRect(22, 42, 32, 32); ctx.strokeRect(74, 42, 32, 32);
    } else if (countryId === "monaco") {
      // Chalet alpino de piedra gris con ventanas iluminadas cálidas de noche
      ctx.fillStyle = "#6c727a"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#565b63";
      for (var rm = 0; rm < 128; rm += 18) ctx.fillRect(0, rm, 128, 2);
      ctx.fillStyle = "#ffd166"; ctx.fillRect(22, 38, 28, 32); ctx.fillRect(78, 38, 28, 32);
      ctx.strokeStyle = "#22262e"; ctx.lineWidth = 3; ctx.strokeRect(22, 38, 28, 32); ctx.strokeRect(78, 38, 28, 32);
    } else if (countryId === "argentina") {
      // Casa serrana de Córdoba (adobe claro + zócalo de piedra)
      ctx.fillStyle = "#d9cbb0"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#8c8273"; ctx.fillRect(0, 88, 128, 40);
      ctx.fillStyle = "#3a2d22"; ctx.fillRect(22, 36, 26, 32); ctx.fillRect(80, 36, 26, 32);
      ctx.fillStyle = "#5c3b22"; ctx.fillRect(52, 74, 24, 54);
    } else if (countryId === "uk") {
      // Granja / aldea británica de piedra gris de Gales
      ctx.fillStyle = "#7a7e82"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#62666b";
      for (var rk = 0; rk < 128; rk += 16) ctx.fillRect(0, rk, 128, 2);
      ctx.fillStyle = "#e8edf2"; ctx.fillRect(20, 34, 30, 34); ctx.fillRect(78, 34, 30, 34);
      ctx.fillStyle = "#26323e"; ctx.fillRect(23, 37, 24, 28); ctx.fillRect(81, 37, 24, 28);
      ctx.fillStyle = "#3a281d"; ctx.fillRect(52, 76, 24, 52);
    } else if (countryId === "greece") {
      // Aldea griega de piedra encalada blanca con postigos azules
      ctx.fillStyle = "#f2efe6"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#cfc6b4"; ctx.fillRect(0, 96, 128, 32);
      ctx.fillStyle = "#245ea8"; ctx.fillRect(20, 36, 28, 34); ctx.fillRect(80, 36, 28, 34);
      ctx.fillStyle = "#1a4782"; ctx.fillRect(52, 74, 24, 54);
    } else if (countryId === "germany") {
      // Casa rural alemana entramada (Fachwerk del Mosela!)
      ctx.fillStyle = "#ece5d5"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#4a3322";
      ctx.fillRect(0, 0, 128, 8); ctx.fillRect(0, 60, 128, 7); ctx.fillRect(0, 118, 128, 10);
      ctx.fillRect(8, 0, 7, 128); ctx.fillRect(60, 0, 7, 128); ctx.fillRect(113, 0, 7, 128);
      ctx.fillStyle = "#2a3542"; ctx.fillRect(22, 22, 28, 28); ctx.fillRect(76, 22, 28, 28);
      ctx.fillStyle = "#5c341f"; ctx.fillRect(24, 76, 24, 44);
    } else if (countryId === "japan") {
      // Casa rural japonesa de madera oscura y estuco claro
      ctx.fillStyle = "#dfd9cc"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#3b2c22"; ctx.fillRect(0, 76, 128, 52);
      ctx.fillStyle = "#f7e3a8"; ctx.fillRect(20, 30, 34, 34); ctx.fillRect(74, 30, 34, 34);
      ctx.strokeStyle = "#3b2c22"; ctx.lineWidth = 3;
      ctx.strokeRect(20, 30, 34, 34); ctx.strokeRect(74, 30, 34, 34);
    } else if (countryId === "australia") {
      // Galpón rural australiano de chapa y madera oxidada del outback
      ctx.fillStyle = "#a89882"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#8a7864";
      for (var rx = 0; rx < 128; rx += 12) ctx.fillRect(rx, 0, 2, 128);
      ctx.fillStyle = "#4d3828"; ctx.fillRect(24, 40, 26, 26); ctx.fillRect(78, 40, 26, 26);
      ctx.fillStyle = "#5e3322"; ctx.fillRect(50, 72, 28, 56);
    } else {
      // Masía mediterránea de piedra cálida
      ctx.fillStyle = "#c8b798"; ctx.fillRect(0, 0, 128, 128);
      ctx.fillStyle = "#b09d7c";
      for (var r = 0; r < 128; r += 20) ctx.fillRect(0, r, 128, 2);
      ctx.fillStyle = "#2c3440"; ctx.fillRect(22, 36, 26, 34); ctx.fillRect(80, 36, 26, 34);
      ctx.fillStyle = "#6e472b"; ctx.fillRect(52, 74, 24, 54);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function isNightWeather(wObjOrId) {
    if (window.CMR.StageData && window.CMR.StageData.parseWeather) {
      var ref = wObjOrId || (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrentId ? window.CMR.WeatherSystem.getCurrentId() : "day");
      return window.CMR.StageData.parseWeather(ref).time === "night";
    }
    return String(wObjOrId || "").toLowerCase().indexOf("night") >= 0;
  }

  function isStormWeather(wObjOrId) {
    var w = (wObjOrId && typeof wObjOrId === "object") ? wObjOrId
      : (wObjOrId && window.CMR.StageData && window.CMR.StageData.getWeather ? window.CMR.StageData.getWeather(wObjOrId)
        : (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent ? window.CMR.WeatherSystem.getCurrent() : null));
    if (w && w.precip !== undefined) return (w.precip === "rain" || w.precip === "snow");
    return false;
  }

  function getCrowdJacketTexture() {
    if (texCache.crowdJacket) return texCache.crowdJacket;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    var jg = ctx.createLinearGradient(0, 0, 0, 128);
    jg.addColorStop(0.00, "#d8dce2");
    jg.addColorStop(0.16, "#ffffff");
    jg.addColorStop(0.62, "#e5e7eb");
    jg.addColorStop(0.88, "#c2c6ce");
    jg.addColorStop(1.00, "#9ea4b0");
    ctx.fillStyle = jg; ctx.fillRect(0, 0, 128, 128);
    // Hombros oscuros deportivos + cierre central frontal + bolsillos + pliegues textiles
    ctx.fillStyle = "rgba(16,20,28,0.20)"; ctx.fillRect(0, 0, 128, 18);
    ctx.fillStyle = "rgba(15,18,24,0.34)"; ctx.fillRect(31, 14, 2, 114);
    ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fillRect(33, 14, 1, 114);
    ctx.fillStyle = "rgba(16,20,28,0.16)";
    ctx.fillRect(14, 86, 12, 3); ctx.fillRect(38, 86, 12, 3);
    for (var jf = 0; jf < 10; jf++) {
      ctx.fillStyle = "rgba(18,22,30," + (0.03 + (jf % 3) * 0.015) + ")";
      ctx.fillRect(0, 24 + jf * 9, 128, 1);
    }
    ctx.fillStyle = "rgba(14,17,24,0.28)"; ctx.fillRect(0, 118, 128, 10);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.crowdJacket = tex;
    return tex;
  }

  function getCrowdPantsTexture() {
    if (texCache.crowdPants) return texCache.crowdPants;
    var c = document.createElement("canvas");
    c.width = 64; c.height = 128;
    var ctx = c.getContext("2d");
    var pg = ctx.createLinearGradient(0, 0, 0, 128);
    pg.addColorStop(0.00, "#242e3d");
    pg.addColorStop(0.45, "#2f3b4d");
    pg.addColorStop(0.80, "#232c3a");
    pg.addColorStop(0.84, "#141820"); // Zapatilla / bota oscura abajo
    pg.addColorStop(0.95, "#181d26");
    pg.addColorStop(1.00, "#cfd5de"); // Suela clara
    ctx.fillStyle = pg; ctx.fillRect(0, 0, 64, 128);
    ctx.fillStyle = "rgba(255,255,255,0.06)"; ctx.fillRect(14, 0, 2, 104);
    ctx.fillStyle = "rgba(0,0,0,0.14)"; ctx.fillRect(0, 52, 64, 3);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.crowdPants = tex;
    return tex;
  }

  function getCrowdHeadTexture() {
    if (texCache.crowdHead) return texCache.crowdHead;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    var ctx = c.getContext("2d");
    // Base tono piel claro (se multiplica por el color de piel de cada espectador!)
    var g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0.0, "#ffffff");
    g.addColorStop(0.65, "#f3ece6");
    g.addColorStop(1.0, "#d5c7bc");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 64);
    // Cabello natural cubriendo coronilla, nuca (x=60..128 y x=0..8) y patillas!
    ctx.fillStyle = "#3a2d24";
    ctx.fillRect(0, 0, 128, 20);
    ctx.fillRect(58, 16, 70, 30);
    ctx.fillRect(0, 16, 8, 28);
    ctx.beginPath(); ctx.ellipse(96, 44, 38, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Rasgos sutiles centrados en u=0.25 (x=32 = frente +Z en SphereGeometry): cejas, ojos/lentes y sombra nasal!
    ctx.fillStyle = "rgba(42,30,24,0.52)";
    ctx.fillRect(21, 27, 8, 2);
    ctx.fillRect(35, 27, 8, 2);
    ctx.fillStyle = "rgba(20,24,32,0.72)";
    ctx.fillRect(22, 30, 7, 4);
    ctx.fillRect(35, 30, 7, 4);
    ctx.fillStyle = "rgba(25,28,34,0.35)";
    ctx.fillRect(29, 31, 6, 1.5);
    ctx.fillStyle = "rgba(120,82,66,0.28)";
    ctx.fillRect(31, 33, 2, 7);
    ctx.fillStyle = "rgba(110,66,58,0.32)";
    ctx.fillRect(28, 44, 8, 2);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.crowdHead = tex;
    return tex;
  }

  function getCrowdUmbrellaTexture() {
    if (texCache.crowdUmb) return texCache.crowdUmb;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    var ctx = c.getContext("2d");
    // Gajos alternados claros/blancos (se multiplican por el color vibrante de cada paraguas!)
    for (var i = 0; i < 8; i++) {
      ctx.fillStyle = (i % 2 === 0) ? "#ffffff" : "#cfd8e4";
      ctx.fillRect(i * 16, 0, 16, 64);
      ctx.fillStyle = "rgba(0,0,0,0.28)";
      ctx.fillRect(i * 16, 0, 2, 64);
    }
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 56, 128, 8);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.crowdUmb = tex;
    return tex;
  }

  function makeInstanced(geo, mat, matrices, colors, castSh, recvSh) {
    if (!matrices || !matrices.length) return null;
    var inst = new THREE.InstancedMesh(geo, mat, matrices.length);
    var cTmp = new THREE.Color();
    for (var i = 0; i < matrices.length; i++) {
      inst.setMatrixAt(i, matrices[i]);
      if (colors && colors[i] !== undefined) {
        cTmp.setHex(colors[i]);
        inst.setColorAt(i, cTmp);
      }
    }
    inst.castShadow = !!castSh;
    inst.receiveShadow = !!recvSh;
    return inst;
  }

  // ==========================================================
  // VEHÍCULOS DE APOYO ESTACIONADOS (VAN ASISTENCIA + 4x4 SAFETY)
  // ==========================================================
  function createSupportVehicle(isSafety4x4, accentHex) {
    var g = new THREE.Group();
    var bodyMat = new THREE.MeshStandardMaterial({ color: isSafety4x4 ? 0xf2f5fa : 0xe4e8ee, roughness: 0.45, metalness: 0.25 });
    var stripMat = new THREE.MeshStandardMaterial({ color: accentHex || (isSafety4x4 ? 0xf59e0b : 0x1652b8), roughness: 0.45 });
    var glassMat = new THREE.MeshStandardMaterial({ color: 0x162030, roughness: 0.18, metalness: 0.7 });
    var wheelMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.9 });

    if (isSafety4x4) {
      var low = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.85, 4.35), bodyMat); low.position.y = 0.78; low.castShadow = true;
      var cab = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.72, 2.35), glassMat); cab.position.set(0, 1.48, -0.25);
      var roof = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.12, 2.40), bodyMat); roof.position.set(0, 1.88, -0.25);
      var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.24, 4.38), stripMat); stripe.position.y = 0.78;
      // Barra de balizas naranja/azul en el techo
      var barL = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.14, 0.22), new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
      barL.position.set(0.32, 2.00, 0.20);
      var barR = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.14, 0.22), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
      barR.position.set(-0.32, 2.00, 0.20);
      g.add(low, cab, roof, stripe, barL, barR);
    } else {
      // Van de Asistencia Técnica WRC
      var van = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.95, 5.20), bodyMat); van.position.y = 1.32; van.castShadow = true;
      var vStrip = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.48, 5.24), stripMat); vStrip.position.y = 1.15;
      var wind = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.68, 0.10), glassMat); wind.position.set(0, 1.72, 2.58);
      g.add(van, vStrip, wind);
    }

    var wGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 12); wGeo.rotateZ(Math.PI / 2);
    var wPos = [[0.96, 0.38, 1.45], [-0.96, 0.38, 1.45], [0.96, 0.38, -1.45], [-0.96, 0.38, -1.45]];
    for (var i = 0; i < wPos.length; i++) {
      var wm = new THREE.Mesh(wGeo, wheelMat); wm.position.set(wPos[i][0], wPos[i][1], wPos[i][2]);
      g.add(wm);
    }
    return g;
  }

  // ==========================================================
  // CATÁLOGO COMPLETO DE CARPAS DE CAMPING Y GAZEBOS ESTRUCTURALES 3D
  //   1) Carpa Iglú / Domo 4p (gris, azul, verde, naranja) con varillas cruzadas y cubretecho
  //   2) Carpa Túnel / Familiar con ábside (estilo Spinit Traful 4+ verde lima/gris/azul)
  //   3) Gazebo Estructural Plegable (3x3 pagoda, 3x4.5, 3x6, 4x6, 4x8 — negro, naranja, beige, rojo, azul)
  //      en versión abierta (4/6 patas de aluminio) o cerrada con 3 paredes laterales y ventanas!
  // ==========================================================
  var sharedTentAssets = null;
  function getSharedTentAssets() {
    if (sharedTentAssets) return sharedTentAssets;
    sharedTentAssets = {
      aluMat:   new THREE.MeshStandardMaterial({ color: 0xc8d0da, metalness: 0.65, roughness: 0.36 }),
      steelMat: new THREE.MeshStandardMaterial({ color: 0x2a303a, metalness: 0.60, roughness: 0.48 }),
      darkMat:  new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.92 }),
      floorMat: new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.94 }),
      meshWinM: new THREE.MeshStandardMaterial({ color: 0xd4dde8, roughness: 0.45, transparent: true, opacity: 0.55 }),
      tableMat: new THREE.MeshStandardMaterial({ color: 0x353c48, roughness: 0.72 }),
      toolMat:  new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.42 }),
      coolerM:  new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.45 }),
      chairM:   new THREE.MeshStandardMaterial({ color: 0x222832, roughness: 0.85 })
    };
    for (var sk in sharedTentAssets) {
      if (sharedTentAssets.hasOwnProperty(sk) && sharedTentAssets[sk]) {
        sharedTentAssets[sk].userData = sharedTentAssets[sk].userData || {};
        sharedTentAssets[sk].userData.keepShared = true;
      }
    }
    return sharedTentAssets;
  }

  // 1) CARPA IGLÚ / DOMO 4 PERSONAS (estilo Nawata / Sodimac / Outdoors Professional)
  function createIglooCampingTent(mainHex, accentHex) {
    var g = new THREE.Group();
    var sh = getSharedTentAssets();
    var bodyMat = new THREE.MeshStandardMaterial({ color: mainHex || 0x2563eb, roughness: 0.78, flatShading: true });
    var flyMat  = new THREE.MeshStandardMaterial({ color: accentHex || 0x8b959e, roughness: 0.76, flatShading: true });
    flyMat.userData = { weatherRoofHex: accentHex || 0x8b959e };

    // Piso impermeable oscuro (bathtub floor)
    var base = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 2.35), sh.floorMat);
    base.position.y = 0.12;

    // Domo principal semiesférico facetado
    var domeGeo = new THREE.SphereGeometry(1.52, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.52);
    var dome = new THREE.Mesh(domeGeo, bodyMat);
    dome.scale.set(0.95, 0.94, 0.98);
    dome.position.y = 0.14;
    dome.castShadow = true;

    // Cubretecho superior (rainfly) contrastante
    var flyGeo = new THREE.SphereGeometry(1.56, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.30);
    var fly = new THREE.Mesh(flyGeo, flyMat);
    fly.scale.set(0.96, 0.96, 1.00);
    fly.position.y = 0.17;

    // 2 varillas arqueadas de fibra de vidrio cruzadas en X sobre el domo!
    var poleGeo = new THREE.TorusGeometry(1.48, 0.024, 5, 14, Math.PI);
    var p1 = new THREE.Mesh(poleGeo, sh.steelMat); p1.position.y = 0.12; p1.rotation.y = Math.PI * 0.25;
    var p2 = new THREE.Mesh(poleGeo, sh.steelMat); p2.position.y = 0.12; p2.rotation.y = -Math.PI * 0.25;

    // Entrada frontal arqueada con cierre + pequeño alero
    var door = new THREE.Mesh(new THREE.CircleGeometry(0.68, 8, 0, Math.PI), sh.darkMat);
    door.position.set(0, 0.22, 1.38);
    var visor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.48), flyMat);
    visor.position.set(0, 1.08, 1.24);
    visor.rotation.x = 0.35;

    g.add(base, dome, fly, p1, p2, door, visor);
    return g;
  }

  // 2) CARPA TÚNEL FAMILIAR CON ÁBSIDE (estilo Spinit Traful 4+ verde lima / gris / azul!)
  function createTunnelCampingTent(mainHex, accentHex) {
    var g = new THREE.Group();
    var sh = getSharedTentAssets();
    var mainMat = new THREE.MeshStandardMaterial({ color: mainHex || 0xa3c948, roughness: 0.78, flatShading: true });
    var accMat  = new THREE.MeshStandardMaterial({ color: accentHex || 0x4b5563, roughness: 0.80, flatShading: true });
    mainMat.userData = { weatherRoofHex: mainHex || 0xa3c948 };

    // Base impermeable larga (3.6m x 2.3m)
    var base = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.24, 3.65), sh.floorMat);
    base.position.y = 0.12;

    // Cuerpo principal en túnel cilíndrico (medio cilindro)
    var tunGeo = new THREE.CylinderGeometry(1.18, 1.22, 2.75, 8, 1, false, 0, Math.PI);
    tunGeo.rotateZ(Math.PI / 2);
    tunGeo.rotateY(Math.PI / 2);
    var body = new THREE.Mesh(tunGeo, mainMat);
    body.scale.set(1.0, 1.28, 1.0);
    body.position.set(0, 0.18, -0.35);
    body.castShadow = true;

    // Ábside / vestíbulo delantero contrastante más alto con entrada frontal!
    var vestGeo = new THREE.CylinderGeometry(1.16, 1.20, 1.15, 8, 1, false, 0, Math.PI);
    vestGeo.rotateZ(Math.PI / 2);
    vestGeo.rotateY(Math.PI / 2);
    var vest = new THREE.Mesh(vestGeo, accMat);
    vest.scale.set(1.02, 1.32, 1.0);
    vest.position.set(0, 0.18, 1.38);

    // 3 arcos exteriores de fibra
    var hoopGeo = new THREE.TorusGeometry(1.22, 0.025, 5, 14, Math.PI);
    var hZs = [-1.50, -0.15, 1.15];
    for (var hi = 0; hi < hZs.length; hi++) {
      var hp = new THREE.Mesh(hoopGeo, sh.steelMat);
      hp.scale.set(1.0, 1.28, 1.0);
      hp.position.set(0, 0.18, hZs[hi]);
      g.add(hp);
    }

    // Entrada oscura + 2 ventanitas laterales translúcidas
    var door = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.08), sh.darkMat);
    door.position.set(0, 0.74, 1.94);
    var winL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.72), sh.meshWinM);
    winL.position.set(1.18, 0.88, -0.35);
    var winR = winL.clone(); winR.position.x = -1.18;

    g.add(base, body, vest, door, winL, winR);
    return g;
  }

  // 3) GAZEBO / CARPA ESTRUCTURAL PLEGABLE (3x3 Pagoda, 3x4.5, 3x6, 4x6, 4x8 — abierta o 3 paredes!)
  function createStructuralGazebo(wM, dM, roofHex, optsG) {
    optsG = optsG || {};
    var g = new THREE.Group();
    var sh = getSharedTentAssets();
    var W = wM || 3.2;
    var D = dM || 3.2;
    var H = optsG.height || 2.35;
    var isPagoda = !!optsG.pagoda;
    var hasWalls = !!optsG.walled;
    var isService = !!optsG.serviceProps;

    var roofMat = new THREE.MeshStandardMaterial({ color: roofHex || 0x1e222a, roughness: 0.68, side: THREE.DoubleSide });
    roofMat.userData = { weatherRoofHex: roofHex || 0x1e222a };
    var wallMat = new THREE.MeshStandardMaterial({ color: optsG.wallHex || roofHex || 0x1a1e24, roughness: 0.74, side: THREE.DoubleSide });
    var frameMat = (roofHex === 0x1e222a || roofHex === 0x1a1d24) ? sh.steelMat : sh.aluMat;

    // Patas verticales (4 patas para <=4.6m, 6 patas para 6m/8m!) hundidas -0.95m para 0 flotación en ladera!
    var legTotalH = H + 0.95;
    var legGeo = new THREE.CylinderGeometry(0.042, 0.045, legTotalH, 6);
    var footGeo = new THREE.BoxGeometry(0.18, 0.04, 0.18);
    var legXs = (W >= 5.2) ? [-W * 0.48, 0, W * 0.48] : [-W * 0.48, W * 0.48];
    var legZs = [-D * 0.48, D * 0.48];
    for (var ix = 0; ix < legXs.length; ix++) {
      for (var iz = 0; iz < legZs.length; iz++) {
        var leg = new THREE.Mesh(legGeo, frameMat);
        leg.position.set(legXs[ix], (H - 0.95) * 0.5, legZs[iz]);
        var ft = new THREE.Mesh(footGeo, sh.steelMat);
        ft.position.set(legXs[ix], 0.02, legZs[iz]);
        g.add(leg, ft);
      }
    }

    // Faldón perimetral (valance) + techo a 4 aguas o pagoda alta
    var valH = 0.34;
    var valF = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, valH, 0.04), roofMat); valF.position.set(0, H - valH * 0.35,  D * 0.5);
    var valB = valF.clone(); valB.position.z = -D * 0.5;
    var valL = new THREE.Mesh(new THREE.BoxGeometry(0.04, valH, D + 0.06), roofMat); valL.position.set( W * 0.5, H - valH * 0.35, 0);
    var valR = valL.clone(); valR.position.x = -W * 0.5;
    g.add(valF, valB, valL, valR);

    var peakH = isPagoda ? 1.45 : (W >= 5.2 ? 1.15 : 0.92);
    var roofGeo = new THREE.ConeGeometry(Math.SQRT1_2, peakH, 4);
    roofGeo.rotateY(Math.PI / 4);
    var roofMesh = new THREE.Mesh(roofGeo, roofMat);
    roofMesh.scale.set(W + 0.08, 1.0, D + 0.08);
    roofMesh.position.y = H + peakH * 0.5 - 0.02;
    roofMesh.castShadow = true;
    g.add(roofMesh);

    if (isPagoda) {
      var spire = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.38, 6), sh.aluMat);
      spire.position.y = H + peakH + 0.14;
      g.add(spire);
    }

    // Paredes laterales opcionales (estilo carpa negra cerrada de 3 paredes con ventana lateral translúcida!)
    if (hasWalls) {
      var wallH = H - 0.18;
      var backW = new THREE.Mesh(new THREE.BoxGeometry(W, wallH, 0.04), wallMat);
      backW.position.set(0, wallH * 0.5, -D * 0.49);
      var sideL = new THREE.Mesh(new THREE.BoxGeometry(0.04, wallH, D * 0.96), wallMat);
      sideL.position.set( W * 0.49, wallH * 0.5, 0);
      var sideR = sideL.clone(); sideR.position.x = -W * 0.49;
      g.add(backW, sideL, sideR);

      // Ventana translúcida en las paredes laterales (como las carpas estructurales 3x3 / 3x4.5 negras!)
      var wPaneL = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallH * 0.46, D * 0.52), sh.meshWinM);
      wPaneL.position.set( W * 0.49, wallH * 0.58, 0);
      var wPaneR = wPaneL.clone(); wPaneR.position.x = -W * 0.49;
      g.add(wPaneL, wPaneR);
    }

    // Mobiliario interior (Service Area: mesa+herramientas+neumáticos; Camping: mesa+conservadora+sillas!)
    if (isService) {
      var table = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.6, W * 0.52), 0.88, 0.82), sh.tableMat);
      table.position.set(-W * 0.16, 0.44, -D * 0.20);
      var tools = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.40, 0.36), sh.toolMat);
      tools.position.set(-W * 0.22, 1.08, -D * 0.20);
      g.add(table, tools);
      var tGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 10);
      for (var t = 0; t < 4; t++) {
        var tm = new THREE.Mesh(tGeo, sh.darkMat);
        tm.position.set(W * 0.28, 0.12 + t * 0.24, -D * 0.18);
        g.add(tm);
      }
    } else if (optsG.campProps) {
      var cTab = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.72), sh.tableMat);
      cTab.position.set(0, 0.36, -0.2);
      var cooler = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.36), sh.coolerM);
      cooler.position.set(0.95, 0.21, -0.35);
      var ch1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.78, 0.50), sh.chairM);
      ch1.position.set(-0.92, 0.39, 0.25);
      g.add(cTab, cooler, ch1);
    }
    return g;
  }

  function createDetailedServiceTent(roofHex) {
    return createStructuralGazebo(5.8, 3.4, roofHex || 0xd82828, { walled: true, serviceProps: true, height: 2.55 });
  }

  function createRandomCampTent(randFn) {
    var r = randFn || Math.random;
    var roll = r();
    if (roll < 0.36) {
      // Carpa Iglú / Domo (azul, gris, verde, naranja, amarilla)
      var igCols = [[0x2563eb, 0x1e293b], [0x78828a, 0x4b5563], [0x2d6a4f, 0x95d5b2], [0xea580c, 0x334155], [0xd97706, 0x374151]];
      var pI = igCols[Math.floor(r() * igCols.length)];
      return { mesh: createIglooCampingTent(pI[0], pI[1]), halfW: 1.5, halfD: 1.5 };
    } else if (roll < 0.62) {
      // Carpa Túnel estilo Spinit Traful 4+ (verde lima/gris, azul/negro, arena/oliva)
      var tuCols = [[0x9ec940, 0x4b5563], [0x607d8b, 0x263238], [0x3b82f6, 0x1e293b], [0xc2a878, 0x4a5568]];
      var pT = tuCols[Math.floor(r() * tuCols.length)];
      return { mesh: createTunnelCampingTent(pT[0], pT[1]), halfW: 1.4, halfD: 2.0 };
    } else if (roll < 0.84) {
      // Gazebo abierto 3x4.5m o 4x6m (naranja vivo, arena beige, negro mate, blanco)
      var gzCols = [0xea580c, 0xc7b290, 0x1e222a, 0xe8edf2, 0xd92626];
      var isBig = (r() < 0.35);
      var gw = isBig ? 5.2 : 4.2, gd = isBig ? 3.5 : 3.0;
      return {
        mesh: createStructuralGazebo(gw, gd, gzCols[Math.floor(r() * gzCols.length)], { walled: false, campProps: true, height: 2.35 }),
        halfW: gw * 0.52, halfD: gd * 0.52
      };
    } else {
      // Gazebo cerrado 3 paredes / Pagoda 3x3m (negro mate, naranja, azul)
      var wlCols = [0x1b1f26, 0xea580c, 0x1e40af, 0xb91c1c];
      var isPag = (r() < 0.5);
      var ww = isPag ? 3.2 : 4.4, wd = 3.2;
      return {
        mesh: createStructuralGazebo(ww, wd, wlCols[Math.floor(r() * wlCols.length)], { walled: true, pagoda: isPag, campProps: true, height: 2.40 }),
        halfW: ww * 0.52, halfD: wd * 0.52
      };
    }
  }

  // ==========================================================
  // CONSTRUCCIÓN DE TODO EL AMBIENTE + PÚBLICO ANIMADO
  // ==========================================================
  function populateStageProps(group, pts, totalLength, country, roadHW, getElevationAt, isClearOfRoad, rand, opts) {
    opts = opts || {};
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var isInRbFn     = opts.isInRoundabout || function () { return false; };
    var isNearRbFn   = opts.isNearRoundabout || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var tapeMgr      = opts.tapeManager || null;
    var hasTileFn    = opts.hasTerrainTileAt || function () { return true; };
    var isInRiverFn  = opts.isInBridgeRiver || function () { return false; };
    var isDryFn      = opts.isDryGround || function () { return true; };
    var startIdx     = (opts.startIdx !== undefined) ? opts.startIdx : 2;
    var finishIdx    = (opts.finishIdx !== undefined) ? opts.finishIdx : Math.max(4, pts.length - 10);
    var isTooCloseFn = opts.isTooCloseToTrack || function (x, z, extraR) {
      return !isClearOfRoad(x, z, roadHW + 2.5 + (extraR || 0));
    };
    var reserveClear = opts.reserveClearZone || function () {};
    var isInClearFn  = opts.isInClearZone || function () { return false; };
    var regRoadExcl  = opts.registerRoadExclusion || function () {};
    var chkRoadClr   = opts.checkRoadClearance || function () { return true; };
    var inWallZone   = opts.isInWallZone || function () { return false; };
    var regOpening   = opts.registerRoadOpening || function () {};
    var inOpeningFn  = opts.isInRoadOpening || function () { return false; };

    var dummy = new THREE.Object3D();
    var colWorld = window.CMR.CollisionWorld || null;
    var animatedFlags = [];
    var spectators = [];      // Público base (visible de día, lluvia, nieve y noche)
    var nightSpectators = []; // Capa extra nocturna (duplica/triplica densidad al activar Noche!)
    var isIconicCrowdStage = (country.id === "monaco" || country.id === "argentina");

    // --------------------------------------------------------
    // 1. ZONAS DE SALIDA (START) Y META (FINISH):
    //    Vallas Sponsors, Carpas Técnicas, Banderas y Vehículos de Apoyo
    // --------------------------------------------------------
    function safeFootY(x, z) {
      var y0 = getElevationAt(x, z);
      var y1 = getElevationAt(x + 0.20, z), y2 = getElevationAt(x - 0.20, z);
      var y3 = getElevationAt(x, z + 0.20), y4 = getElevationAt(x, z - 0.20);
      return Math.max(y0, y1, y2, y3, y4);
    }
    function isSlopeTooSteep(x, z, maxDiff) {
      var y0 = getElevationAt(x, z);
      var lim = maxDiff || 0.95;
      return Math.abs(getElevationAt(x + 1.0, z) - y0) > lim ||
             Math.abs(getElevationAt(x - 1.0, z) - y0) > lim ||
             Math.abs(getElevationAt(x, z + 1.0) - y0) > lim ||
             Math.abs(getElevationAt(x, z - 1.0) - y0) > lim;
    }
    var sponsorBoards = [];
    function isBlockedByBoard(x, z, footY) {
      for (var bi = 0; bi < sponsorBoards.length; bi++) {
        var b = sponsorBoards[bi];
        var dx = x - b.x, dz = z - b.z;
        if (dx * dx + dz * dz > 16.0) continue; // > 4m away
        var along = Math.abs(dx * b.tx + dz * b.tz);
        var perp = Math.abs(dx * b.rx + dz * b.rz);
        // Directly inside board footprint OR right behind it without being clearly taller than the board
        if (along < 2.25 && perp < 1.15) return true;
        if (along < 2.15 && perp < 2.4 && (footY + 0.55) < b.topY) return true;
      }
      return false;
    }
    var sponsorMatricesByTex = [[], [], [], []];
    var flagPoleMats = [];
    var flagClothMeshes = [];

    function mergeStaticPropsByMaterialAndChunk(srcGroup, targetGroup, cullList, chunkSize) {
      if (!srcGroup) return;
      var cs = chunkSize || 340;
      srcGroup.updateMatrixWorld(true);
      var buckets = {};
      var bKeys = [];
      var wp = new THREE.Vector3();
      var toDispose = [];
      var seenDisp = {};
      srcGroup.traverse(function (o) {
        if (!o || !o.isMesh || !o.geometry || !o.material || Array.isArray(o.material)) return;
        var srcGeo = o.geometry;
        if (!srcGeo.attributes || !srcGeo.attributes.position) return;
        if (!seenDisp[srcGeo.uuid] && !(srcGeo.userData && srcGeo.userData.keepShared)) {
          seenDisp[srcGeo.uuid] = true;
          toDispose.push(srcGeo);
        }
        wp.setFromMatrixPosition(o.matrixWorld);
        var bk = Math.floor(wp.x / cs) + "," + Math.floor(wp.z / cs) + "|" + o.material.uuid;
        var b = buckets[bk];
        if (!b) {
          b = { mat: o.material, geos: [], totalVerts: 0, hasUv: true, anyUv: false };
          buckets[bk] = b;
          bKeys.push(bk);
        }
        var g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
        g.applyMatrix4(o.matrixWorld);
        if (!g.attributes.normal) g.computeVertexNormals();
        if (g.attributes.uv) b.anyUv = true;
        else b.hasUv = false;
        b.totalVerts += g.attributes.position.count;
        b.geos.push(g);
      });
      for (var ki = 0; ki < bKeys.length; ki++) {
        var bkObj = buckets[bKeys[ki]];
        var nV = bkObj.totalVerts;
        if (!nV) continue;
        var posArr = new Float32Array(nV * 3);
        var normArr = new Float32Array(nV * 3);
        var writeUv = bkObj.hasUv || (bkObj.anyUv && !!bkObj.mat.map) || !!bkObj.mat.map;
        var uvArr = writeUv ? new Float32Array(nV * 2) : null;
        var vOff = 0;
        for (var gi = 0; gi < bkObj.geos.length; gi++) {
          var gg = bkObj.geos[gi];
          var cnt = gg.attributes.position.count;
          posArr.set(gg.attributes.position.array, vOff * 3);
          normArr.set(gg.attributes.normal.array, vOff * 3);
          if (uvArr && gg.attributes.uv) {
            uvArr.set(gg.attributes.uv.array, vOff * 2);
          }
          vOff += cnt;
          gg.dispose();
        }
        var mGeo = new THREE.BufferGeometry();
        mGeo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
        mGeo.setAttribute("normal", new THREE.BufferAttribute(normArr, 3));
        if (uvArr) mGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
        mGeo.computeBoundingSphere();
        var mMesh = new THREE.Mesh(mGeo, bkObj.mat);
        mMesh.castShadow = false;
        mMesh.receiveShadow = true;
        mMesh.frustumCulled = false;
        targetGroup.add(mMesh);
        if (cullList && mGeo.boundingSphere) {
          var sp = mGeo.boundingSphere;
          cullList.push({
            mesh: mMesh, cx: sp.center.x, cz: sp.center.z, rad: sp.radius + 10.0,
            sphere: sp.clone(), baseCast: false, category: "propSmall"
          });
        }
      }
      for (var di = 0; di < toDispose.length; di++) {
        if (toDispose[di] && toDispose[di].dispose) toDispose[di].dispose();
      }
    }

    var staticPropsBatchGroup = new THREE.Group();
    var propCullChunks = [];
    var propCullTick = 0;

    var endZones = [
      { idxStart: Math.max(1, startIdx - 28), idxEnd: Math.min(pts.length - 2, startIdx + 12), isFinish: false, anchor: Math.max(3, startIdx - 10) },
      { idxStart: Math.max(1, finishIdx - 8), idxEnd: Math.min(pts.length - 2, finishIdx + 38), isFinish: true,  anchor: Math.min(pts.length - 6, finishIdx + 14) }
    ];

    for (var ez = 0; ez < endZones.length; ez++) {
      var zone = endZones[ez];

      // A) Vallas publicitarias continuas a ambos costados (cada ~6m)
      for (var i = zone.idxStart; i < zone.idxEnd; i += 2) {
        var nd = pts[i];
        var yaw = Math.atan2(nd.tan.x, nd.tan.z);
        for (var side = -1; side <= 1; side += 2) {
          var bLocHW = nd.halfWidth || roadHW;
          var bx = nd.pos.x + nd.right.x * side * (bLocHW + 2.35);
          var bz = nd.pos.z + nd.right.z * side * (bLocHW + 2.35);
          if (!isClearOfRoad(bx, bz, Math.min(roadHW, bLocHW) + 1.5)) continue;
          if (!hasTileFn(bx, bz) || inWallZone(bx, bz, 1.15)) continue;
          var byC = getElevationAt(bx, bz);
          var byF = getElevationAt(bx + nd.tan.x * 1.6, bz + nd.tan.z * 1.6);
          var byB = getElevationAt(bx - nd.tan.x * 1.6, bz - nd.tan.z * 1.6);
          if (Math.abs(byF - byB) > 1.8) continue;
          var by = Math.max(byC, Math.min(byF, byB)) - 0.08;
          dummy.position.set(bx, by + 0.58, bz);
          dummy.rotation.set(0, yaw + (side > 0 ? -Math.PI / 2 : Math.PI / 2), 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          sponsorMatricesByTex[(i + (side > 0 ? 1 : 0)) % 4].push(dummy.matrix.clone());
          sponsorBoards.push({ x: bx, z: bz, topY: by + 1.24, tx: nd.tan.x, tz: nd.tan.z, rx: nd.right.x, rz: nd.right.z });
          reserveClear(bx, bz, 1.4, 2.0);
          reserveClear(bx + nd.tan.x * 1.25, bz + nd.tan.z * 1.25, 1.1, 1.6);
          reserveClear(bx - nd.tan.x * 1.25, bz - nd.tan.z * 1.25, 1.1, 1.6);
          if (colWorld) {
            colWorld.addSegment(
              bx - nd.tan.x * 1.4, bz - nd.tan.z * 1.4,
              bx + nd.tan.x * 1.4, bz + nd.tan.z * 1.4,
              0.28, "guardrail"
            );
          }
        }
      }

      // B) Carpas Técnicas + Vehículos de Apoyo estacionados detrás de las vallas
      var anchorIdx = zone.anchor;
      var an = pts[anchorIdx];
      var aYaw = Math.atan2(an.tan.x, an.tan.z);

      for (var sideT = -1; sideT <= 1; sideT += 2) {
        var tx = an.pos.x + an.right.x * sideT * (roadHW + 7.4);
        var tz = an.pos.z + an.right.z * sideT * (roadHW + 7.4);
        if (hasTileFn(tx, tz) && isClearOfRoad(tx, tz, roadHW + 5.0) && isDryFn(tx, tz, 0.55)) {
          if (!hasTileFn(tx + 2.1, tz) || !hasTileFn(tx - 2.1, tz) || !hasTileFn(tx, tz + 2.1) || !hasTileFn(tx, tz - 2.1)) continue;
          var ty = Math.min(
            getElevationAt(tx, tz),
            getElevationAt(tx + 2.1, tz), getElevationAt(tx - 2.1, tz),
            getElevationAt(tx, tz + 2.1), getElevationAt(tx, tz - 2.1)
          ) - 0.25;
          var mainRoofHex = zone.isFinish
            ? (sideT > 0 ? 0xea580c : 0x1b1f26)
            : (sideT > 0 ? 0xd82828 : 0x1652b8);
          var tent = createDetailedServiceTent(mainRoofHex);
          tent.position.set(tx, ty, tz);
          tent.rotation.y = aYaw + (sideT > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
          staticPropsBatchGroup.add(tent);
          if (colWorld) colWorld.addCircle(tx, tz, 2.35, "tent");

          // Segundo gazebo estructural (3x4.5 beige arena / naranja o 3x3 pagoda prensa negro) al lado del paddock!
          var anExtra = pts[Math.max(2, Math.min(pts.length - 3, anchorIdx + (zone.isFinish ? 4 : -4)))];
          var tx2 = anExtra.pos.x + anExtra.right.x * sideT * (roadHW + 7.6);
          var tz2 = anExtra.pos.z + anExtra.right.z * sideT * (roadHW + 7.6);
          if (hasTileFn(tx2, tz2) && isClearOfRoad(tx2, tz2, roadHW + 5.0) && isDryFn(tx2, tz2, 0.55)) {
            var ty2 = Math.min(getElevationAt(tx2, tz2), getElevationAt(tx2 + 1.8, tz2), getElevationAt(tx2 - 1.8, tz2), getElevationAt(tx2, tz2 + 1.8), getElevationAt(tx2, tz2 - 1.8)) - 0.25;
            var isPagZ = (sideT < 0);
            var gz2 = createStructuralGazebo(isPagZ ? 3.2 : 4.5, 3.2, isPagZ ? 0x1b1f26 : (zone.isFinish ? 0xc7b290 : 0xea580c), {
              walled: isPagZ, pagoda: isPagZ, serviceProps: !isPagZ, campProps: isPagZ, height: 2.40
            });
            gz2.position.set(tx2, ty2, tz2);
            gz2.rotation.y = Math.atan2(anExtra.tan.x, anExtra.tan.z) + (sideT > 0 ? -Math.PI * 0.5 : Math.PI * 0.5);
            staticPropsBatchGroup.add(gz2);
            if (colWorld) colWorld.addCircle(tx2, tz2, 1.85, "tent");
          }
        }

        // Vehículo de apoyo (Van WRC de un lado, 4x4 Safety/Medical del otro) alineado a la pendiente real!
        var an2 = pts[Math.max(1, Math.min(pts.length - 2, anchorIdx + (zone.isFinish ? -5 : 6)))];
        var vx = an2.pos.x + an2.right.x * sideT * (roadHW + 6.6);
        var vz = an2.pos.z + an2.right.z * sideT * (roadHW + 6.6);
        if (hasTileFn(vx, vz) && isClearOfRoad(vx, vz, roadHW + 4.4) && isDryFn(vx, vz, 0.55)) {
          var vYaw = Math.atan2(an2.tan.x, an2.tan.z) + (sideT > 0 ? -0.35 : 0.35);
          var fX = Math.sin(vYaw), fZ = Math.cos(vYaw);
          var rX = Math.cos(vYaw), rZ = -Math.sin(vYaw);
          var vyC = getElevationAt(vx, vz);
          var vyF = getElevationAt(vx + fX * 1.8, vz + fZ * 1.8);
          var vyB = getElevationAt(vx - fX * 1.8, vz - fZ * 1.8);
          var vyR = getElevationAt(vx + rX * 0.9, vz + rZ * 0.9);
          var vyL = getElevationAt(vx - rX * 0.9, vz - rZ * 0.9);
          var veh = createSupportVehicle(sideT < 0, sideT < 0 ? 0xf59e0b : 0x1652b8);
          veh.position.set(vx, Math.min(vyC, vyF, vyB, vyR, vyL) - 0.25, vz);
          veh.rotation.order = "YXZ";
          veh.rotation.set(-Math.atan2(vyF - vyB, 3.6), vYaw, Math.atan2(vyR - vyL, 1.8) * 0.75);
          staticPropsBatchGroup.add(veh);
          if (colWorld) {
            colWorld.addCircle(vx + fX * 1.05, vz + fZ * 1.05, 1.05, "vehicle");
            colWorld.addCircle(vx - fX * 1.05, vz - fZ * 1.05, 1.05, "vehicle");
          }
        }
      }

      // C) Banderas ondeando flanqueando la salida y la meta
      var flagCols = [0xe62e2d, 0xf4c41c, 0x1652b8, 0xffffff];
      for (var fi = zone.idxStart + 2; fi < zone.idxEnd; fi += 5) {
        var fn = pts[fi];
        for (var fSide = -1; fSide <= 1; fSide += 2) {
          var fx = fn.pos.x + fn.right.x * fSide * (roadHW + 3.2);
          var fz = fn.pos.z + fn.right.z * fSide * (roadHW + 3.2);
          if (!isClearOfRoad(fx, fz, roadHW + 2.2)) continue;
          if (!hasTileFn(fx, fz) || inWallZone(fx, fz, 1.05)) continue;
          var fy = getElevationAt(fx, fz) - 0.20;

          dummy.position.set(fx, fy + 1.75, fz);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          flagPoleMats.push(dummy.matrix.clone());

          var fPivot = new THREE.Group();
          fPivot.position.set(fx, fy + 3.55, fz);
          var cloth = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 0.72, 0.04),
            new THREE.MeshStandardMaterial({ color: flagCols[(fi + (fSide > 0 ? 0 : 2)) % 4], roughness: 0.75 })
          );
          cloth.position.x = 0.58;
          fPivot.add(cloth);
          fPivot.rotation.y = Math.atan2(fn.tan.x, fn.tan.z) + 0.5;
          group.add(fPivot);
          animatedFlags.push({ pivot: fPivot, baseYaw: fPivot.rotation.y, phase: rand() * 6.28, x: fx, y: fy + 0.20, z: fz, brk: null });
        }
      }
    }

    // Instanciar vallas publicitarias (4 draw calls totales) + mástiles de banderas (1 draw call)
    var boardGeo = new THREE.BoxGeometry(3.8, 1.32, 0.14);
    var cwProps = window.CMR.CollisionWorld;
    for (var tIdx = 0; tIdx < 4; tIdx++) {
      var bMat = new THREE.MeshStandardMaterial({ map: getSponsorBoardTexture(tIdx), roughness: 0.50 });
      var bArr = sponsorMatricesByTex[tIdx];
      var bInst = makeInstanced(boardGeo, bMat, bArr, null, false, true);
      if (bInst) {
        group.add(bInst);
        if (cwProps && cwProps.addBreakable) {
          for (var sbi = 0; sbi < bArr.length; sbi++) {
            var eSb = bArr[sbi].elements;
            cwProps.addBreakable({ x: eSb[12], y: eSb[13] - 0.62, z: eSb[14], radius: 0.85, type: "sign", parts: [{ mesh: bInst, index: sbi }] });
          }
        }
      }
    }
    var fpInst = makeInstanced(
      new THREE.CylinderGeometry(0.035, 0.045, 5.0, 5),
      new THREE.MeshStandardMaterial({ color: 0xcfd6e0, metalness: 0.55, roughness: 0.4 }),
      flagPoleMats, null, false, false
    );
    if (fpInst) {
      group.add(fpInst);
      if (cwProps && cwProps.addBreakable) {
        for (var fbi = 0; fbi < animatedFlags.length; fbi++) {
          var afB = animatedFlags[fbi];
          afB.brk = cwProps.addBreakable({
            x: afB.x, y: afB.y, z: afB.z, radius: 0.34, type: "sign",
            parts: [{ mesh: fpInst, index: fbi }, { object: afB.pivot }]
          });
        }
      }
    }

    // --------------------------------------------------------
    // 2. CINTAS DE SEGURIDAD ROJAS/BLANCAS + ESTACAS + PÚBLICO EN CURVAS
    // --------------------------------------------------------
    var tapePos = [], tapeUvs = [], tapeIdx = [], tvc = 0;
    var stakeMats = [];
    // Ropa de abrigo real: mayoría de tonos apagados y algún color de equipo
    var crowdColors = [0x2b3a55, 0x3f4a3c, 0x6b2f2a, 0x4a4f58, 0x8a6f4d, 0x1f2a36, 0x7a8791, 0xb8b2a4, 0x20407a, 0xa32a26, 0xc79a2b, 0x2f5d4a, 0xd9d5cc, 0x5a3a52];

    function addSpectatorCluster(nd, side, baseLat, count) {
      var lookYaw = Math.atan2(-nd.right.x * side, -nd.right.z * side);
      for (var c = 0; c < count; c++) {
        var along = (rand() - 0.5) * 9.0;
        var lat = baseLat + 0.75 + rand() * 2.2;
        var sx = nd.pos.x + nd.right.x * side * lat + nd.tan.x * along;
        var sz = nd.pos.z + nd.right.z * side * lat + nd.tan.z * along;
        if (!hasTileFn(sx, sz) || isTooCloseFn(sx, sz, 0.8) || !isDryFn(sx, sz, 0.55) || inWallZone(sx, sz, 2.6) || inOpeningFn(nd.u, side) || isInClearFn(sx, sz, 2.2, false) || !chkRoadClr(sx, sz, 1.6) || isNearRbFn(sx, sz, 18.0)) continue;
        if (isSlopeTooSteep(sx, sz, 0.95)) continue;
        var sy = safeFootY(sx, sz);
        if (sy < nd.pos.y - 0.85 || isBlockedByBoard(sx, sz, sy)) continue;
        reserveClear(sx, sz, 2.4, 5.2);
        spectators.push({
          x: sx, y: sy, z: sz,
          yaw: lookYaw + (rand() - 0.5) * 0.45,
          phase: rand() * 6.283,
          scale: 0.88 + rand() * 0.24,
          shirtCol: crowdColors[Math.floor(rand() * crowdColors.length)],
          scarfCol: crowdColors[Math.floor(rand() * crowdColors.length)],
          skinCol: [0xe8b991, 0xd9a379, 0xb97f57, 0xeec6a4, 0x8f5f40][Math.floor(rand() * 5)],
          hatCol: crowdColors[Math.floor(rand() * crowdColors.length)],
          hasHat: (country.id === "sweden") ? (rand() < 0.92) : (rand() < 0.72),
          hasUmbrella: rand() < (country.id === "spain" ? 0.88 : 0.76),
          umbCol: crowdColors[Math.floor(rand() * crowdColors.length)],
          umbTilt: (rand() - 0.5) * 0.20,
          jumpOffset: 0,
          armRaise: 0
        });
      }
    }

    function pushSpectatorEntry(targetList, sx, sy, sz, lookYaw, hasPhoneGlow) {
      var argFlagChance = (country.id === "argentina") ? 0.45 : 0.0;
      var shCol = (rand() < argFlagChance)
        ? (rand() < 0.65 ? 0x60b8eb : 0xf4f7fa)
        : crowdColors[Math.floor(rand() * crowdColors.length)];
      if (inWallZone(sx, sz, 2.6) || isInClearFn(sx, sz, 1.6, false) || !chkRoadClr(sx, sz, 1.6) || isNearRbFn(sx, sz, 18.0) || isBlockedByBoard(sx, sz, sy)) return;
      reserveClear(sx, sz, 2.4, 5.2);
      targetList.push({
        x: sx, y: sy, z: sz,
        yaw: lookYaw + (rand() - 0.5) * 0.42,
        phase: rand() * 6.283,
        scale: 0.88 + rand() * 0.24,
        shirtCol: shCol,
        scarfCol: crowdColors[Math.floor(rand() * crowdColors.length)],
        skinCol: [0xe8b991, 0xd9a379, 0xb97f57, 0xeec6a4, 0x8f5f40][Math.floor(rand() * 5)],
        hatCol: crowdColors[Math.floor(rand() * crowdColors.length)],
        hasHat: (country.id === "sweden" || country.id === "monaco") ? (rand() < 0.92) : (rand() < 0.72),
        hasUmbrella: rand() < (country.id === "spain" ? 0.84 : 0.70),
        umbCol: crowdColors[Math.floor(rand() * crowdColors.length)],
        umbTilt: (rand() - 0.5) * 0.20,
        hasPhone: !!hasPhoneGlow,
        jumpOffset: 0,
        armRaise: 0
      });
    }

    // Multitud densa estilo WRC en LARGADA (START), TODO EL CORREDOR FINAL (~385m hasta META) y CONTROL STOP!
    function addZoneGrandstandCrowd(targetList, centerIdx, offsets, perCluster, maxRows, allowHillClimb, phoneProb) {
      for (var oi = 0; oi < offsets.length; oi++) {
        var idxZ = Math.max(2, Math.min(pts.length - 3, centerIdx + offsets[oi]));
        var ndZ = pts[idxZ];
        if (!ndZ || isInTunnelFn(ndZ.u, 0.014) || isInBridgeFn(ndZ.u, 0.014)) continue;
        var locHW = ndZ.halfWidth || roadHW;
        for (var sideZ = -1; sideZ <= 1; sideZ += 2) {
          var lookYawZ = Math.atan2(-ndZ.right.x * sideZ, -ndZ.right.z * sideZ);
          for (var c = 0; c < perCluster; c++) {
            var rowIdx = Math.floor(c / Math.max(1, Math.ceil(perCluster / (maxRows || 2))));
            var alongZ = (rand() - 0.5) * 11.5;
            var hillExtra = (allowHillClimb && rowIdx >= 2) ? (rand() * 4.5) : 0.0;
            var latZ = locHW + 3.65 + rowIdx * 1.25 + rand() * 1.20 + hillExtra;
            var sx = ndZ.pos.x + ndZ.right.x * sideZ * latZ + ndZ.tan.x * alongZ;
            var sz = ndZ.pos.z + ndZ.right.z * sideZ * latZ + ndZ.tan.z * alongZ;
            if (!hasTileFn(sx, sz) || !isClearOfRoad(sx, sz, locHW + 2.8) || !isDryFn(sx, sz, 0.35) || inOpeningFn(ndZ.u, sideZ) || !chkRoadClr(sx, sz, 1.8)) continue;
            if (isSlopeTooSteep(sx, sz, 0.95)) continue;
            var sy = safeFootY(sx, sz);
            if (sy < ndZ.pos.y - 0.65) continue;
            pushSpectatorEntry(targetList, sx, sy, sz, lookYawZ, rand() < (phoneProb || 0.22));
          }
        }
      }
    }

    // 1) Zona de LARGADA (base + refuerzo nocturno)
    addZoneGrandstandCrowd(spectators, startIdx + 2, [-3, 0, 4, 8], isIconicCrowdStage ? 11 : 9, 2, isIconicCrowdStage, 0.25);
    addZoneGrandstandCrowd(nightSpectators, startIdx + 2, [-4, -1, 2, 5, 9], isIconicCrowdStage ? 9 : 6, 3, true, 0.42);

    // 2) CORREDOR FINAL COMPLETO (~385m antes de la Meta hasta la Meta Volante + Zona STOP!)
    var avgSegM = Math.max(1.2, totalLength / Math.max(1, pts.length - 1));
    var finalCorridorSpan = Math.max(40, Math.min(finishIdx - startIdx - 12, Math.round(385 / avgSegM)));
    var corridorStep = isIconicCrowdStage ? 3 : 4;
    for (var fc = finishIdx - finalCorridorSpan; fc <= Math.min(pts.length - 4, finishIdx + 12); fc += corridorStep) {
      var ndF = pts[fc];
      if (!ndF || isInTunnelFn(ndF.u, 0.014) || isInBridgeFn(ndF.u, 0.014)) continue;
      var rampToFin = Math.max(0, Math.min(1, 1.0 - Math.max(0, finishIdx - fc) / Math.max(1, finalCorridorSpan)));
      var basePerSide = Math.round((isIconicCrowdStage ? 4.5 : 3.0) + rampToFin * (isIconicCrowdStage ? 5.5 : 4.0));
      var nightPerSide = Math.round((isIconicCrowdStage ? 5.5 : 3.5) + rampToFin * (isIconicCrowdStage ? 6.5 : 4.5));
      var rowsBase = (rampToFin > 0.55 || isIconicCrowdStage) ? 3 : 2;
      var rowsNight = (rampToFin > 0.40 || isIconicCrowdStage) ? 4 : 3;

      addZoneGrandstandCrowd(spectators, fc, [0], basePerSide, rowsBase, isIconicCrowdStage, 0.28);
      addZoneGrandstandCrowd(nightSpectators, fc, [0], nightPerSide, rowsNight, true, 0.48);
    }

    // Recorrer el tramo buscando curvas para poner cinta DESTRUCTIBLE paralela al borde exterior + público
    var tapeOffset = roadHW + 2.95;
    var crowdCurvThresh = (country.id === "spain") ? 0.052 : 0.072;
    for (var i = 16; i < pts.length - 18; i += 2) {
      var a = pts[i], b = pts[Math.min(pts.length - 1, i + 2)];
      if (isInTunnelFn(a.u, 0.015) || isInBridgeFn(a.u, 0.012) || isInRbFn(a.u, 0.025)) continue;
      if (isInTunnelFn(b.u, 0.015) || isInBridgeFn(b.u, 0.012) || isInRbFn(b.u, 0.025)) continue;
      if (Math.abs(a.curvature) < crowdCurvThresh) continue;

      var outSide = (a.curvature > 0) ? -1 : 1; // Lado exterior de la curva
      // Si el exterior es precipicio/mar (ej. Costa Daurada), colocar público en el lado interior seguro!
      if (getValleyFn(a.u) === outSide) {
        outSide = -outSide;
        if (getValleyFn(a.u) === outSide) continue;
      }

      var ax = a.pos.x + a.right.x * outSide * tapeOffset;
      var az = a.pos.z + a.right.z * outSide * tapeOffset;
      var bx = b.pos.x + b.right.x * outSide * tapeOffset;
      var bz = b.pos.z + b.right.z * outSide * tapeOffset;
      var mxT = (ax + bx) * 0.5, mzT = (az + bz) * 0.5;
      // Garantizar que la cinta corra 100% paralela por fuera de la calzada (NUNCA cruzando la pista principal!)
      if (isTooCloseFn(ax, az, 0.0) || isTooCloseFn(bx, bz, 0.0) || isTooCloseFn(mxT, mzT, 0.0)) continue;
      if (inOpeningFn(a.u, outSide) || inOpeningFn(b.u, outSide) || isInClearFn(mxT, mzT, 1.5, false) || inWallZone(mxT, mzT, 1.15)) continue;

      var ay = getElevationAt(ax, az);
      var by = getElevationAt(bx, bz);

      if (tapeMgr && tapeMgr.addTapeSegment) {
        tapeMgr.addTapeSegment(ax, ay, az, bx, by, bz);
      } else {
        dummy.position.set(ax, ay + 0.55, az);
        dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
        stakeMats.push(dummy.matrix.clone());

        var segLen = Math.hypot(bx - ax, bz - az);
        tapePos.push(
          ax, ay + 0.84, az,   ax, ay + 0.99, az,
          bx, by + 0.84, bz,   bx, by + 0.99, bz
        );
        tapeUvs.push(0, 0, 0, 1, segLen * 0.6, 0, segLen * 0.6, 1);
        tapeIdx.push(tvc, tvc + 1, tvc + 2, tvc + 1, tvc + 3, tvc + 2);
        tvc += 4;
      }

      // Agrupar espectadores detrás de la cinta en curvas destacadas (+ capa nocturna extra!)
      var maxBaseCurve = isIconicCrowdStage ? 920 : 640;
      if (i % (isIconicCrowdStage ? 4 : 6) === 0 && spectators.length < maxBaseCurve) {
        addSpectatorCluster(a, outSide, tapeOffset + 0.45, (isIconicCrowdStage ? 6 : 4) + Math.floor(rand() * 4));
      }
      var maxNightCurve = isIconicCrowdStage ? 1050 : 620;
      if (i % (isIconicCrowdStage ? 4 : 6) === 0 && nightSpectators.length < maxNightCurve) {
        var nLook = Math.atan2(-a.right.x * outSide, -a.right.z * outSide);
        var nCnt = (isIconicCrowdStage ? 7 : 4) + Math.floor(rand() * 4);
        for (var nc = 0; nc < nCnt; nc++) {
          var nAl = (rand() - 0.5) * 10.0;
          var nLat = tapeOffset + 0.55 + rand() * (isIconicCrowdStage ? 5.2 : 2.8);
          var nsx = a.pos.x + a.right.x * outSide * nLat + a.tan.x * nAl;
          var nsz = a.pos.z + a.right.z * outSide * nLat + a.tan.z * nAl;
          if (!hasTileFn(nsx, nsz) || isTooCloseFn(nsx, nsz, 0.7) || !isDryFn(nsx, nsz, 0.45) || isInClearFn(nsx, nsz, 1.8, false) || isNearRbFn(nsx, nsz, 18.0) || !chkRoadClr(nsx, nsz, 1.6)) continue;
          if (isSlopeTooSteep(nsx, nsz, 0.95)) continue;
          var nsy = safeFootY(nsx, nsz);
          if (nsy < a.pos.y - 0.85) continue;
          pushSpectatorEntry(nightSpectators, nsx, nsy, nsz, nLook, rand() < 0.45);
        }
      }
    }

    if (tapePos.length > 0) {
      var tGeo = new THREE.BufferGeometry();
      tGeo.setAttribute("position", new THREE.Float32BufferAttribute(tapePos, 3));
      tGeo.setAttribute("uv", new THREE.Float32BufferAttribute(tapeUvs, 2));
      tGeo.setIndex(tapeIdx);
      tGeo.computeVertexNormals();
      var tapeMesh = new THREE.Mesh(tGeo, new THREE.MeshStandardMaterial({
        map: getSafetyTapeTexture(), roughness: 0.65, side: THREE.DoubleSide
      }));
      group.add(tapeMesh);
    }

    var stakeInst = makeInstanced(
      new THREE.CylinderGeometry(0.035, 0.04, 1.15, 5),
      new THREE.MeshStandardMaterial({ color: 0xe62e2d, roughness: 0.6 }),
      stakeMats, null, false, false
    );
    if (stakeInst) {
      group.add(stakeInst);
      if (cwProps && cwProps.addBreakable) {
        for (var ksi = 0; ksi < stakeMats.length; ksi++) {
          var eKs = stakeMats[ksi].elements;
          cwProps.addBreakable({ x: eKs[12], y: eKs[13] - 0.35, z: eKs[14], radius: 0.24, type: "stake", parts: [{ mesh: stakeInst, index: ksi }] });
        }
      }
    }

    // --------------------------------------------------------
    // 3. CABAÑAS, GRANEROS, PILAS DE MADERA CORTADA & CERCAS RÚSTICAS
    // --------------------------------------------------------
    var cabinWallMats = [];
    var cabinRoofMats = [];
    var cabinFoundMats = [];
    var woodpileMats = [];
    var fencePostMats = [];
    var fenceRailMats = [];

    // Helper: comprueba el desnivel real en las 4 esquinas rotadas de una casa (maxY - minY <= 1.2m!)
    function evalHouseFootprint(hx, hz, yaw, halfW, halfD) {
      if (!hasTileFn(hx, hz)) return null;
      var sY = Math.sin(yaw), cY = Math.cos(yaw);
      var corners = [
        [ halfW,  halfD], [-halfW,  halfD],
        [ halfW, -halfD], [-halfW, -halfD]
      ];
      var minY = getElevationAt(hx, hz);
      var maxY = minY;
      for (var k = 0; k < 4; k++) {
        var cxK = hx + corners[k][0] * cY + corners[k][1] * sY;
        var czK = hz - corners[k][0] * sY + corners[k][1] * cY;
        if (!hasTileFn(cxK, czK)) return null;
        var yK = getElevationAt(cxK, czK);
        if (yK < minY) minY = yK;
        if (yK > maxY) maxY = yK;
      }
      return { minY: minY, maxY: maxY, diff: maxY - minY };
    }

    // --------------------------------------------------------
    // 2B. CAMPAMENTOS DE ESPECTADORES A LO LARGO DE TODO EL TRAMO (TODOS LOS PAÍSES!)
    //     Mezcla realista de carpas iglú, carpas túnel tipo Spinit y gazebos estructurales (3x3, 3x4.5, 4x6)!
    // --------------------------------------------------------
    var isUrbanProps = !!(opts.stageDef && opts.stageDef.urban);
    var campLenScale = Math.max(1.0, Math.min(2.6, (totalLength || 4500) / 4800));
    var campTarget = isUrbanProps ? 0 : Math.round((isIconicCrowdStage ? 26 : 18) * campLenScale);
    var campStep = Math.max(18, Math.round((finishIdx - startIdx) / campTarget));
    var placedCamps = 0;
    for (var cmpI = startIdx + 12; !isUrbanProps && cmpI < Math.min(pts.length - 12, finishIdx + 6); cmpI += campStep) {
      var cmpNd = pts[cmpI];
      if (!cmpNd || isInTunnelFn(cmpNd.u, 0.02) || isInBridgeFn(cmpNd.u, 0.02) || isInRbFn(cmpNd.u, 0.03)) continue;
      var cmpSide = (placedCamps % 2 === 0) ? 1 : -1;
      if (getValleyFn(cmpNd.u) === cmpSide) cmpSide = -cmpSide;
      if (getValleyFn(cmpNd.u) === cmpSide) continue;

      var locHWc = cmpNd.halfWidth || roadHW;
      var baseLatC = locHWc + 6.5 + rand() * 8.5;
      var baseX = cmpNd.pos.x + cmpNd.right.x * cmpSide * baseLatC;
      var baseZ = cmpNd.pos.z + cmpNd.right.z * cmpSide * baseLatC;
      if (!hasTileFn(baseX, baseZ) || !isClearOfRoad(baseX, baseZ, locHWc + 4.8) || isInRiverFn(baseX, baseZ, 6.0) || !isDryFn(baseX, baseZ, 0.55) || inWallZone(baseX, baseZ, 2.5) || isInClearFn(baseX, baseZ, 4.0, false) || !chkRoadClr(baseX, baseZ, 3.5) || isNearRbFn(baseX, baseZ, 26.0)) continue;
      reserveClear(baseX, baseZ, 4.8, 7.6);

      var cmpYaw = Math.atan2(-cmpNd.right.x * cmpSide, -cmpNd.right.z * cmpSide);
      var clusterSize = isIconicCrowdStage ? (2 + Math.floor(rand() * 3)) : (1 + Math.floor(rand() * 2));
      var anyPlaced = false;

      for (var tiC = 0; tiC < clusterSize; tiC++) {
        var offAlong = (tiC - (clusterSize - 1) * 0.5) * 5.2 + (rand() - 0.5) * 1.4;
        var offLat   = (tiC % 2) * 2.8 + (rand() - 0.5) * 1.2;
        var txC = baseX + cmpNd.tan.x * offAlong + cmpNd.right.x * cmpSide * offLat;
        var tzC = baseZ + cmpNd.tan.z * offAlong + cmpNd.right.z * cmpSide * offLat;
        if (!isClearOfRoad(txC, tzC, locHWc + 4.2) || isInRiverFn(txC, tzC, 5.5) || !isDryFn(txC, tzC, 0.45)) continue;

        var builtTent = createRandomCampTent(rand);
        var tYaw = cmpYaw + (rand() - 0.5) * 0.75;
        var fpT = evalHouseFootprint(txC, tzC, tYaw, builtTent.halfW, builtTent.halfD);
        if (!fpT || fpT.diff > 1.45) continue;

        builtTent.mesh.position.set(txC, fpT.minY - 0.16, tzC);
        builtTent.mesh.rotation.y = tYaw;
        staticPropsBatchGroup.add(builtTent.mesh);
        if (colWorld) colWorld.addCircle(txC, tzC, Math.max(1.25, Math.max(builtTent.halfW, builtTent.halfD) * 0.85), "tent");
        anyPlaced = true;
      }
      if (anyPlaced) placedCamps++;
    }

    var dwPos = [], dwUvs = [], dwIdx = [], dwvc = 0;
    var isVillageCountry = (country.id === "uk" || country.id === "spain" || country.id === "greece" || country.id === "germany" || country.id === "japan");
    var cabinStep = Math.max(28, Math.round(pts.length / (isVillageCountry ? 32 : 20)));
    for (var ci = 24; !isUrbanProps && ci < pts.length - 24; ci += cabinStep) {
      var cn = pts[ci];
      if (isInTunnelFn(cn.u, 0.025) || isInBridgeFn(cn.u, 0.025)) continue;
      var cSide = rand() < 0.5 ? -1 : 1;
      if (getValleyFn(cn.u) === cSide) cSide = -cSide;
      if (getValleyFn(cn.u) === cSide) continue;
      var cScale = 0.85 + rand() * 0.35;

      // v5.32 — Regla 6: CERO casas aisladas ni encima de caminos secundarios!
      // Cada casa cercana (< 42m) mira hacia la ruta y tiene entrada particular (driveway <= 12%) empalmada al borde!
      var cx = 0, cz = 0, fp = null, chosenSide = cSide, chosenYaw = 0, chosenLat = 0;
      var locHWc2 = cn.halfWidth || roadHW;
      for (var tries = 0; tries < 4; tries++) {
        var trySide = (tries < 2) ? cSide : -cSide;
        if (getValleyFn(cn.u) === trySide || inOpeningFn(cn.u, trySide)) continue;
        var tryLat = locHWc2 + 11.5 + rand() * 22.0; // Dentro de radio < 42m para acceso real!
        var tx = cn.pos.x + cn.right.x * trySide * tryLat;
        var tz = cn.pos.z + cn.right.z * trySide * tryLat;
        var tryYaw = Math.atan2(-cn.right.x * trySide, -cn.right.z * trySide);
        if (!isClearOfRoad(tx, tz, locHWc2 + 9.5) || isInRiverFn(tx, tz, 8.0) || !isDryFn(tx, tz, 0.75)) continue;
        // Prohibido spawnear sobre cualquier camino secundario, desvío o muro!
        if (!chkRoadClr(tx, tz, 5.5) || inWallZone(tx, tz, 3.5) || isInClearFn(tx, tz, 4.8, false)) continue;
        var cand = evalHouseFootprint(tx, tz, tryYaw, 4.35 * cScale, 3.2 * cScale);
        if (!cand || cand.diff > 1.15) continue;

        // Validar pendiente del driveway desde el frente de la casa hasta el borde exterior de la ruta (<= 12%!)
        var edgeX = cn.pos.x + cn.right.x * trySide * (locHWc2 + 0.05);
        var edgeZ = cn.pos.z + cn.right.z * trySide * (locHWc2 + 0.05);
        var edgeY = cn.pos.y + Math.tan(cn.camber || 0) * (trySide * locHWc2);
        var dwStartX = tx - cn.right.x * trySide * (3.2 * cScale);
        var dwStartZ = tz - cn.right.z * trySide * (3.2 * cScale);
        var dwDist = Math.hypot(dwStartX - edgeX, dwStartZ - edgeZ);
        if (dwDist < 2.2 || dwDist > 34.0) continue;
        var dwSteps = Math.max(4, Math.round(dwDist / 2.4));
        var dwStepL = dwDist / dwSteps;
        var dwOk = true, prevDwY = edgeY;
        for (var dsC = 1; dsC <= dwSteps; dsC++) {
          var dfC = dsC / dwSteps;
          var qxD = edgeX + (dwStartX - edgeX) * dfC;
          var qzD = edgeZ + (dwStartZ - edgeZ) * dfC;
          if (!hasTileFn(qxD, qzD) || !isDryFn(qxD, qzD, 0.35) || inWallZone(qxD, qzD, 1.5)) { dwOk = false; break; }
          var qyD = getElevationAt(qxD, qzD);
          if (Math.abs(qyD - prevDwY) / dwStepL > 0.12) { dwOk = false; break; }
          prevDwY = qyD;
        }
        if (!dwOk) continue;

        cx = tx; cz = tz; fp = cand; chosenSide = trySide; chosenYaw = tryYaw; chosenLat = tryLat;
        break;
      }
      if (!fp) continue;
      var cYaw = chosenYaw;

      // Construir entrada particular (Driveway) empalmada al borde exacto de la pista principal!
      var dEdgeX = cn.pos.x + cn.right.x * chosenSide * (locHWc2 + 0.05);
      var dEdgeZ = cn.pos.z + cn.right.z * chosenSide * (locHWc2 + 0.05);
      var dEdgeY = cn.pos.y + Math.tan(cn.camber || 0) * (chosenSide * locHWc2);
      var dFrontX = cx - cn.right.x * chosenSide * (3.0 * cScale);
      var dFrontZ = cz - cn.right.z * chosenSide * (3.0 * cScale);
      var dSpan = Math.hypot(dFrontX - dEdgeX, dFrontZ - dEdgeZ);
      var dSegs = Math.max(4, Math.round(dSpan / 2.2));
      var dHW = 1.85;
      var prevDL = null, prevDR = null;
      for (var dI = 0; dI <= dSegs; dI++) {
        var dF = dI / dSegs;
        var dxP = dEdgeX + (dFrontX - dEdgeX) * dF;
        var dzP = dEdgeZ + (dFrontZ - dEdgeZ) * dF;
        var wD = (dI === 0) ? (dHW + 0.75) : dHW;
        var dlx = dxP - cn.tan.x * wD, dlz = dzP - cn.tan.z * wD;
        var drx = dxP + cn.tan.x * wD, drz = dzP + cn.tan.z * wD;
        var dly = (dI === 0) ? (dEdgeY + 0.015) : (getElevationAt(dlx, dlz) + 0.065);
        var dry = (dI === 0) ? (dEdgeY + 0.015) : (getElevationAt(drx, drz) + 0.065);
        if (prevDL) {
          dwPos.push(prevDL[0], prevDL[1], prevDL[2], prevDR[0], prevDR[1], prevDR[2], dlx, dly, dlz, drx, dry, drz);
          dwUvs.push(0, (dI - 1) * 0.45, 1, (dI - 1) * 0.45, 0, dI * 0.45, 1, dI * 0.45);
          dwIdx.push(dwvc, dwvc + 1, dwvc + 2, dwvc + 1, dwvc + 3, dwvc + 2);
          dwvc += 4;
        }
        prevDL = [dlx, dly, dlz];
        prevDR = [drx, dry, drz];
      }
      regRoadExcl(dEdgeX, dEdgeZ, dFrontX, dFrontZ, dHW, 3.5);
      regOpening(cn.u, chosenSide, 0.009);

      // Base nivelada justo por encima de la esquina más alta (+0.05m) con terraza/cimiento sólido hasta -6.2m!
      var cy = fp.maxY + 0.05;

      dummy.position.set(cx, cy - 3.05, cz);
      dummy.rotation.set(0, cYaw, 0);
      dummy.scale.set(cScale * 1.06, 1.0, cScale * 1.06);
      dummy.updateMatrix();
      cabinFoundMats.push(dummy.matrix.clone());

      dummy.position.set(cx, cy + 2.25 * cScale, cz);
      dummy.rotation.set(0, cYaw, 0);
      dummy.scale.set(cScale, cScale, cScale);
      dummy.updateMatrix();
      cabinWallMats.push(dummy.matrix.clone());
      if (colWorld) colWorld.addCircle(cx, cz, 3.7 * cScale, "building");
      reserveClear(cx, cz, 5.8 * cScale, 8.8 * cScale);

      dummy.position.set(cx, cy + 5.45 * cScale, cz);
      dummy.rotation.set(0, cYaw + Math.PI / 4, 0);
      dummy.scale.set(cScale, cScale, cScale);
      dummy.updateMatrix();
      cabinRoofMats.push(dummy.matrix.clone());

      // Pila de leña junto a la cabaña solo si la ladera es suficientemente plana (y hundida a cota mínima -> 0 flotación!)
      var wx = cx + Math.cos(cYaw) * (5.6 * cScale);
      var wz = cz - Math.sin(cYaw) * (5.6 * cScale);
      var wyC = getElevationAt(wx, wz);
      var wy1 = getElevationAt(wx + 1.2, wz), wy2 = getElevationAt(wx - 1.2, wz);
      var wy3 = getElevationAt(wx, wz + 1.2), wy4 = getElevationAt(wx, wz - 1.2);
      var wSlope = Math.hypot((wy1 - wy2) / 2.4, (wy3 - wy4) / 2.4);
      if (wSlope < 0.42 && !isTooCloseFn(wx, wz, 1.5) && chkRoadClr(wx, wz, 2.0)) {
        var wy = Math.min(wyC, wy1, wy2, wy3, wy4) - 0.08;
        for (var row = 0; row < 3; row++) {
          var nLogs = 4 - row;
          for (var l = 0; l < nLogs; l++) {
            var ox = (l - (nLogs - 1) * 0.5) * 0.44;
            dummy.position.set(
              wx + Math.cos(cYaw) * ox,
              wy + 0.18 + row * 0.35,
              wz - Math.sin(cYaw) * ox
            );
            dummy.rotation.set(Math.PI / 2, 0, -cYaw);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            woodpileMats.push(dummy.matrix.clone());
          }
        }
        if (colWorld) colWorld.addCircle(wx, wz, 1.15, "wood");
      }
    }

    // Pilas adicionales de madera cortada al costado de sectores boscosos visibles desde la pista
    var wpStep = Math.max(48, Math.round(pts.length / 18));
    for (var wpi = 30; !isUrbanProps && wpi < pts.length - 30; wpi += wpStep) {
      var wn = pts[wpi];
      if (isInTunnelFn(wn.u, 0.02) || isInBridgeFn(wn.u, 0.02)) continue;
      var wSide = (getValleyFn(wn.u) === 1) ? -1 : 1;
      var wLat = roadHW + 5.6 + rand() * 3.5;
      var wpx = wn.pos.x + wn.right.x * wSide * wLat;
      var wpz = wn.pos.z + wn.right.z * wSide * wLat;
      if (!hasTileFn(wpx, wpz) || !hasTileFn(wpx + 1.1, wpz) || !hasTileFn(wpx - 1.1, wpz) || !hasTileFn(wpx, wpz + 1.1) || !hasTileFn(wpx, wpz - 1.1) || isTooCloseFn(wpx, wpz, 2.2) || !chkRoadClr(wpx, wpz, 2.5) || inOpeningFn(wn.u, wSide)) continue;
      var wpyC = getElevationAt(wpx, wpz);
      var wpy1 = getElevationAt(wpx + 1.1, wpz), wpy2 = getElevationAt(wpx - 1.1, wpz);
      var wpy3 = getElevationAt(wpx, wpz + 1.1), wpy4 = getElevationAt(wpx, wpz - 1.1);
      if (Math.hypot((wpy1 - wpy2) / 2.2, (wpy3 - wpy4) / 2.2) > 0.42) continue;
      var wpy = Math.min(wpyC, wpy1, wpy2, wpy3, wpy4) - 0.25;
      var wYaw = Math.atan2(wn.tan.x, wn.tan.z);
      for (var r2 = 0; r2 < 3; r2++) {
        var cnt2 = 4 - r2;
        for (var l2 = 0; l2 < cnt2; l2++) {
          var ox2 = (l2 - (cnt2 - 1) * 0.5) * 0.42;
          dummy.position.set(
            wpx + wn.right.x * ox2,
            wpy + 0.20 + r2 * 0.34,
            wpz + wn.right.z * ox2
          );
          dummy.rotation.set(Math.PI / 2, 0, -wYaw);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          woodpileMats.push(dummy.matrix.clone());
        }
      }
      if (colWorld) colWorld.addCircle(wpx, wpz, 1.15, "wood");
    }

    // Cercas de madera rústicas adaptadas al milímetro a la pendiente del terreno (lookAt 3D -> CERO extremos flotando!)
    var fenceLat = roadHW + 5.1;
    var lastFenceEndKey = "";
    for (var fi = 24; !isUrbanProps && fi < pts.length - 26; fi += 2) {
      var fa = pts[fi], fb = pts[Math.min(pts.length - 1, fi + 2)];
      if (isInTunnelFn(fa.u, 0.018) || isInBridgeFn(fa.u, 0.015)) { lastFenceEndKey = ""; continue; }
      if (isInTunnelFn(fb.u, 0.018) || isInBridgeFn(fb.u, 0.015)) { lastFenceEndKey = ""; continue; }
      if (Math.abs(fa.curvature) > 0.06) { lastFenceEndKey = ""; continue; }
      var isRuralFenceCtry = (country.id === "australia" || country.id === "uk" || country.id === "germany");
      if (!isRuralFenceCtry && Math.floor(fi / 16) % 3 !== 1) { lastFenceEndKey = ""; continue; }
      if (isRuralFenceCtry && Math.floor(fi / 20) % 2 !== 0) { lastFenceEndKey = ""; continue; }

      var fSide = (Math.floor(fi / 48) % 2 === 0) ? 1 : -1;
      if (getValleyFn(fa.u) === fSide || getValleyFn(fb.u) === fSide) { lastFenceEndKey = ""; continue; }

      var fax = fa.pos.x + fa.right.x * fSide * fenceLat;
      var faz = fa.pos.z + fa.right.z * fSide * fenceLat;
      var fbx = fb.pos.x + fb.right.x * fSide * fenceLat;
      var fbz = fb.pos.z + fb.right.z * fSide * fenceLat;
      if (!hasTileFn(fax, faz) || !hasTileFn(fbx, fbz) || !isClearOfRoad(fax, faz, roadHW + 4.2) || !isClearOfRoad(fbx, fbz, roadHW + 4.2) || inOpeningFn(fa.u, fSide) || inOpeningFn(fb.u, fSide) || !chkRoadClr(fax, faz, 1.5) || !chkRoadClr(fbx, fbz, 1.5)) { lastFenceEndKey = ""; continue; }

      var fay = getElevationAt(fax, faz);
      var fby = getElevationAt(fbx, fbz);
      var fdx = fbx - fax, fdy = fby - fay, fdz = fbz - faz;
      var fLen3D = Math.hypot(fdx, fdy, fdz);
      if (fLen3D < 1.0 || fLen3D > 15.0 || Math.hypot(fdx, fdz) < 0.25) { lastFenceEndKey = ""; continue; }
      var fYaw = Math.atan2(fdx, fdz);

      // Poste A (solo si no coincidió con el poste B del segmento inmediato anterior)
      var startKey = fi + "_" + fSide;
      if (lastFenceEndKey !== startKey) {
        // Poste de 1.45m enterrado 0.30m bajo tierra (centro en y + 0.425 -> base en y - 0.30, tope en y + 1.15!)
        dummy.position.set(fax, fay + 0.425, faz);
        dummy.rotation.set(0, fYaw, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        fencePostMats.push(dummy.matrix.clone());
      }

      // Poste B de cierre/continuación (garantiza que NINGÚN extremo quede en el aire!)
      dummy.position.set(fbx, fby + 0.425, fbz);
      dummy.rotation.set(0, fYaw, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      fencePostMats.push(dummy.matrix.clone());
      lastFenceEndKey = (fi + 2) + "_" + fSide;

      // 2 listones horizontales inclinados exactamente de A -> B con lookAt() en 3D!
      var railHeights = [0.46, 0.94];
      for (var rh = 0; rh < railHeights.length; rh++) {
        var hOff = railHeights[rh];
        var ayR = fay + hOff, byR = fby + hOff;
        dummy.position.set((fax + fbx) * 0.5, (ayR + byR) * 0.5, (faz + fbz) * 0.5);
        dummy.scale.set(1, 1, fLen3D + 0.08);
        dummy.up.set(0, 1, 0);
        dummy.lookAt(fbx, byR, fbz);
        dummy.updateMatrix();
        fenceRailMats.push(dummy.matrix.clone());
      }
      if (colWorld) colWorld.addSegment(fax, faz, fbx, fbz, 0.24, "wood");
    }

    var propWeatherMats = [];
    var roofCol = country.id === "sweden" ? 0xdce8f5 : (country.id === "spain" ? 0x9e4326 : 0x262a30);
    var cWallMat = new THREE.MeshStandardMaterial({ map: getCabinWallTexture(country.id), roughness: 0.88 });
    var spBldgTex = (window.CMR.Textures && window.CMR.Textures.createBuildingTextureSet)
      ? window.CMR.Textures.createBuildingTextureSet(country.id)
      : null;
    var cRoofMat = new THREE.MeshStandardMaterial({
      map: spBldgTex ? spBldgTex.roofMap : null,
      color: spBldgTex ? (country.id === "sweden" ? 0xeaf2fa : 0xffffff) : roofCol,
      roughness: 0.85
    });
    var cFoundMat = new THREE.MeshStandardMaterial({
      map: spBldgTex ? spBldgTex.foundationMap : null,
      normalMap: spBldgTex ? spBldgTex.foundationNormalMap : null,
      color: spBldgTex ? 0xffffff : 0x5c5b57,
      roughness: 0.95
    });
    propWeatherMats.push(
      { mat: cRoofMat,  origHex: roofCol,  snowMix: 0.88, rainMix: 0.32 },
      { mat: cWallMat,  origHex: 0xffffff, snowMix: 0.22, rainMix: 0.24 },
      { mat: cFoundMat, origHex: 0x5c5b57, snowMix: 0.55, rainMix: 0.35 }
    );
    var cWallInst = makeInstanced(new THREE.BoxGeometry(8.5, 4.6, 6.2), cWallMat, cabinWallMats, null, false, true);
    var cRoofInst = makeInstanced(new THREE.ConeGeometry(6.8, 3.0, 4), cRoofMat, cabinRoofMats, null, false, true);
    var cFoundInst = makeInstanced(new THREE.BoxGeometry(8.65, 6.2, 6.35), cFoundMat, cabinFoundMats, null, false, true);
    if (dwPos.length > 0) {
      var dwGeo = new THREE.BufferGeometry();
      dwGeo.setAttribute("position", new THREE.Float32BufferAttribute(dwPos, 3));
      dwGeo.setAttribute("uv", new THREE.Float32BufferAttribute(dwUvs, 2));
      dwGeo.setIndex(dwIdx); dwGeo.computeVertexNormals();
      var dwSet = (window.CMR.Textures && window.CMR.Textures.createSecondaryRoadSet)
        ? window.CMR.Textures.createSecondaryRoadSet(country.id, country.id === "sweden" ? "snow" : "dirt")
        : null;
      var dwMat = dwSet
        ? new THREE.MeshStandardMaterial({ map: dwSet.map, roughness: 0.94, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: THREE.DoubleSide })
        : new THREE.MeshLambertMaterial({ color: 0x7c6448, polygonOffset: true, polygonOffsetFactor: -3, side: THREE.DoubleSide });
      var dwMesh = new THREE.Mesh(dwGeo, dwMat);
      dwMesh.receiveShadow = true;
      group.add(dwMesh);
    }
    if (cFoundInst) group.add(cFoundInst);
    if (cWallInst) group.add(cWallInst);
    if (cRoofInst) group.add(cRoofInst);

    if (woodpileMats.length > 0) {
      var barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3e26, roughness: 0.95 });
      var cutMat  = new THREE.MeshStandardMaterial({ color: 0xd9b98b, roughness: 0.90 });
      propWeatherMats.push({ mat: barkMat, origHex: 0x5c3e26, snowMix: 0.65, rainMix: 0.38 });
      var wpInst = makeInstanced(
        new THREE.CylinderGeometry(0.19, 0.20, 2.35, 6),
        [barkMat, cutMat, cutMat],
        woodpileMats, null, false, true
      );
      if (wpInst) group.add(wpInst);
    }

    var fenceOrigHex = country.id === "sweden" ? 0x7c6e62 : 0x6b4e34;
    var woodFenceMat = new THREE.MeshStandardMaterial({
      color: fenceOrigHex,
      roughness: 0.94
    });
    propWeatherMats.push({ mat: woodFenceMat, origHex: fenceOrigHex, snowMix: 0.68, rainMix: 0.38 });

    mergeStaticPropsByMaterialAndChunk(staticPropsBatchGroup, group, propCullChunks, 340);

    var seenTentMat = {};
    group.traverse(function (o) {
      if (o.isMesh && o.material && o.material.userData && o.material.userData.weatherRoofHex !== undefined && !seenTentMat[o.material.uuid]) {
        seenTentMat[o.material.uuid] = true;
        propWeatherMats.push({ mat: o.material, origHex: o.material.userData.weatherRoofHex, snowMix: 0.72, rainMix: 0.28 });
      }
    });
    var fpFenceInst = makeInstanced(new THREE.BoxGeometry(0.14, 1.45, 0.14), woodFenceMat, fencePostMats, null, false, true);
    var frFenceInst = makeInstanced(new THREE.BoxGeometry(0.08, 0.12, 1.0),  woodFenceMat, fenceRailMats, null, false, true);
    if (fpFenceInst) group.add(fpFenceInst);
    if (frFenceInst) group.add(frFenceInst);

    // --------------------------------------------------------
    // 3B. AMBIENTACIÓN EXTRA DE TRAMO v5.65 (comisarios, ambulancia, autos de espectadores y fardos!)
    // --------------------------------------------------------
    var exIsMob = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var exDum = new THREE.Object3D();
    var exPostMats = [], exVestMats = [], exHeadMats = [], exLegMats = [];
    var exBaleMats = [], exVanMats = [], exSpecCarMats = [];
    var exDry = (opts && opts.isDryGround) ? opts.isDryGround : function () { return true; };
    var exCol = window.CMR.CollisionWorld || null;

    // Puestos de comisarios de rally (cada ~450m)
    var exStepM = Math.max(12, Math.floor(pts.length / Math.max(3, Math.round(totalLength / 480))));
    for (var em = exStepM; em < pts.length - 10; em += exStepM) {
      var eNd = pts[em];
      var eS = (em % (exStepM * 2) === 0) ? 1 : -1;
      var eLat = (eNd.halfWidth || roadHW) + 4.8;
      var exX = eNd.pos.x + eNd.right.x * eS * eLat;
      var exZ = eNd.pos.z + eNd.right.z * eS * eLat;
      if (!isClearOfRoad(exX, exZ, (eNd.halfWidth || roadHW) + 3.8) || !exDry(exX, exZ)) continue;
      var exY = getElevationAt(exX, exZ);
      var exYaw = Math.atan2(-eNd.right.x * eS, -eNd.right.z * eS);
      // Poste de seguridad
      exDum.position.set(exX, exY + 1.0, exZ); exDum.rotation.set(0, exYaw, 0); exDum.scale.set(1, 1, 1); exDum.updateMatrix();
      exPostMats.push(exDum.matrix.clone());
      if (exCol) exCol.addCircle(exX, exZ, 0.16, "post");
      // Comisario al lado
      var mx = exX + eNd.tan.x * 0.9, mz = exZ + eNd.tan.z * 0.9;
      var my = getElevationAt(mx, mz);
      exDum.position.set(mx, my + 0.45, mz); exDum.updateMatrix(); exLegMats.push(exDum.matrix.clone());
      exDum.position.set(mx, my + 1.15, mz); exDum.updateMatrix(); exVestMats.push(exDum.matrix.clone());
      exDum.position.set(mx, my + 1.66, mz); exDum.updateMatrix(); exHeadMats.push(exDum.matrix.clone());
    }

    // Fardos de paja en bordes exteriores de curvas (protección clásica de rally)
    for (var eb = 10; eb < pts.length - 10; eb += (exIsMob ? 14 : 8)) {
      var bNd = pts[eb];
      if (Math.abs(bNd.curvature || 0) < 0.085) continue;
      var bS = bNd.curvature > 0 ? -1 : 1;
      var bx = bNd.pos.x + bNd.right.x * bS * ((bNd.halfWidth || roadHW) + 2.8);
      var bz = bNd.pos.z + bNd.right.z * bS * ((bNd.halfWidth || roadHW) + 2.8);
      if (!isClearOfRoad(bx, bz, (bNd.halfWidth || roadHW) + 2.0) || !exDry(bx, bz)) continue;
      var by = getElevationAt(bx, bz);
      var bYaw = Math.atan2(bNd.tan.x, bNd.tan.z);
      exDum.position.set(bx, by + 0.55, bz); exDum.rotation.set(0, bYaw, Math.PI * 0.5); exDum.scale.set(1, 1, 1); exDum.updateMatrix();
      exBaleMats.push(exDum.matrix.clone());
      if (exCol) exCol.addCircle(bx, bz, 0.62, "bale");
    }

    // Autos de espectadores estacionados y furgonetas de asistencia en zonas amplias
    var exStepV = Math.max(18, Math.floor(pts.length / 8));
    for (var ev = 12; ev < pts.length - 12; ev += exStepV) {
      var vNd = pts[ev];
      var vS = (rand() > 0.5) ? 1 : -1;
      var vx = vNd.pos.x + vNd.right.x * vS * ((vNd.halfWidth || roadHW) + 12.5 + rand() * 8.0);
      var vz = vNd.pos.z + vNd.right.z * vS * ((vNd.halfWidth || roadHW) + 12.5 + rand() * 8.0);
      if (!isClearOfRoad(vx, vz, (vNd.halfWidth || roadHW) + 9.5) || !exDry(vx, vz)) continue;
      var vy = getElevationAt(vx, vz);
      var vYaw = Math.atan2(vNd.tan.x, vNd.tan.z) + (rand() - 0.5) * 0.5;
      exDum.position.set(vx, vy + 0.95, vz); exDum.rotation.set(0, vYaw, 0); exDum.scale.set(1, 1, 1); exDum.updateMatrix();
      if (ev === 12) exVanMats.push(exDum.matrix.clone());
      else exSpecCarMats.push(exDum.matrix.clone());
      if (exCol) {
        var vFx = Math.sin(vYaw) * 1.15, vFz = Math.cos(vYaw) * 1.15;
        exCol.addCircle(vx + vFx, vz + vFz, 1.05, "wall");
        exCol.addCircle(vx - vFx, vz - vFz, 1.05, "wall");
      }
    }

    var exInsts = [
      makeInstanced(new THREE.CylinderGeometry(0.06, 0.06, 2.0, 5), new THREE.MeshLambertMaterial({ color: 0xf4f6f8 }), exPostMats, null, false, true),
      makeInstanced(new THREE.BoxGeometry(0.42, 0.85, 0.28), new THREE.MeshLambertMaterial({ color: 0x1e293b }), exLegMats, null, false, true),
      makeInstanced(new THREE.BoxGeometry(0.48, 0.72, 0.30), new THREE.MeshLambertMaterial({ color: 0xf97316 }), exVestMats, null, false, true),
      makeInstanced(new THREE.BoxGeometry(0.28, 0.30, 0.28), new THREE.MeshLambertMaterial({ color: 0xf1c27d }), exHeadMats, null, false, true),
      makeInstanced(new THREE.CylinderGeometry(0.58, 0.58, 1.15, 8), new THREE.MeshLambertMaterial({ color: 0xd4a942 }), exBaleMats, null, false, true),
      makeInstanced(new THREE.BoxGeometry(2.1, 1.9, 4.6), new THREE.MeshLambertMaterial({ color: 0xf4f6f8 }), exVanMats, null, false, true),
      makeInstanced(new THREE.BoxGeometry(1.85, 1.35, 4.1), new THREE.MeshLambertMaterial({ color: 0x3b4859 }), exSpecCarMats, null, false, true)
    ];
    for (var ei = 0; ei < exInsts.length; ei++) { if (exInsts[ei]) group.add(exInsts[ei]); }

    // --------------------------------------------------------
    // 4. PÚBLICO ARTICULADO CON MOVILIDAD ARTICULAR COMPLETA (CrowdRig v5.14)
    // --------------------------------------------------------
    var umbCanopyMat = new THREE.MeshStandardMaterial({
      map: getCrowdUmbrellaTexture(), color: 0xffffff, roughness: 0.52, side: THREE.DoubleSide
    });
    var umbPoleMat = new THREE.MeshStandardMaterial({ color: 0x1e232c, metalness: 0.55, roughness: 0.45 });

    function writeLayerSpectator(L, idx, p, jumpY, excite, headYaw, isStormNow) {
      if (window.CMR.CrowdRig && window.CMR.CrowdRig.writeArticulatedSpectator) {
        var rel = headYaw - ((p.bodyYaw !== undefined) ? p.bodyYaw : p.yaw);
        window.CMR.CrowdRig.writeArticulatedSpectator(L, idx, p, excite, rel, isStormNow);
      }
    }

    function buildCrowdLayer(list, parentGrp, includeUmbrellas, initNight) {
      if (!list.length || !window.CMR.CrowdRig) return null;
      return window.CMR.CrowdRig.createInstancedCrowd(list, parentGrp, {
        includeUmbrellas: includeUmbrellas,
        umbCanopyMat: umbCanopyMat,
        umbPoleMat: umbPoleMat,
        initStorm: isStormWeather(opts.defaultWeather || null),
        initNight: !!initNight
      });
    }

    // v5.4 — El nivel gráfico decide qué parte del público se dibuja
    var crowdKeep = (window.CMR.VisualFX && window.CMR.VisualFX.getCrowdDensity) ? window.CMR.VisualFX.getCrowdDensity() : 1;
    if (crowdKeep < 0.999) {
      var thinCrowd = function (list) {
        var out = [], acc = 0;
        for (var ti = 0; ti < list.length; ti++) {
          acc += crowdKeep;
          if (acc >= 1) { acc -= 1; out.push(list[ti]); }
        }
        return out;
      };
      spectators = thinCrowd(spectators);
      nightSpectators = thinCrowd(nightSpectators);
    }
    for (var nsI = 0; nsI < nightSpectators.length; nsI++) {
      nightSpectators[nsI].nightOnly = true;
      spectators.push(nightSpectators[nsI]);
    }
    var currentStorm = isStormWeather(opts.defaultWeather || null);
    var currentNight = isNightWeather(opts.defaultWeather || null);
    var baseCrowdLayer = buildCrowdLayer(spectators, group, true, currentNight);
    var nightCrowdGroup = new THREE.Group();
    nightCrowdGroup.name = "NightPhonesOverlayHD";
    group.add(nightCrowdGroup);

    // Pantallas de celulares y linternas brillando entre la multitud nocturna (1 solo Points draw call!)
    var phonePos = [], phoneCol = [];
    for (var pi0 = 0; pi0 < spectators.length; pi0++) {
      var spP = spectators[pi0];
      if (!spP.hasPhone) continue;
      phonePos.push(spP.x + Math.sin(spP.yaw) * 0.25, spP.y + 1.48 * spP.scale, spP.z + Math.cos(spP.yaw) * 0.25);
      var warmP = (pi0 % 3 === 0);
      phoneCol.push(warmP ? 1.0 : 0.78, warmP ? 0.90 : 0.92, warmP ? 0.65 : 1.0);
    }
    var nightPhonesPoints = null;
    if (phonePos.length > 0) {
      var phC = document.createElement("canvas"); phC.width = 32; phC.height = 32;
      var phCtx = phC.getContext("2d");
      var phG = phCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
      phG.addColorStop(0, "rgba(255,255,255,1.0)");
      phG.addColorStop(0.45, "rgba(255,245,225,0.55)");
      phG.addColorStop(1, "rgba(255,245,225,0.0)");
      phCtx.fillStyle = phG; phCtx.fillRect(0, 0, 32, 32);
      var phTex = new THREE.CanvasTexture(phC);
      phTex.userData = { keepShared: true };
      var phGeo = new THREE.BufferGeometry();
      phGeo.setAttribute("position", new THREE.Float32BufferAttribute(phonePos, 3));
      phGeo.setAttribute("color", new THREE.Float32BufferAttribute(phoneCol, 3));
      nightPhonesPoints = new THREE.Points(phGeo, new THREE.PointsMaterial({
        map: phTex, size: 1.15, vertexColors: true,
        transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false
      }));
      nightCrowdGroup.add(nightPhonesPoints);
    }

    function applyWeatherVis(isStorm, isNight) {
      currentStorm = !!isStorm;
      currentNight = !!isNight;
      if (window.CMR.CrowdRig && window.CMR.CrowdRig.setStormVisible) {
        window.CMR.CrowdRig.setStormVisible(baseCrowdLayer, currentStorm);
      } else if (baseCrowdLayer && baseCrowdLayer.umbCanopyInst) {
        baseCrowdLayer.umbCanopyInst.visible = currentStorm;
        baseCrowdLayer.umbPoleInst.visible   = currentStorm;
      }
      if (window.CMR.CrowdRig && window.CMR.CrowdRig.setNightMode) {
        window.CMR.CrowdRig.setNightMode(baseCrowdLayer, currentNight);
      }
      nightCrowdGroup.visible = currentNight;
    }
    applyWeatherVis(currentStorm, currentNight);

    var appliedPropWeather = null;
    function applyPropWeatherTint(wObjOrId) {
      var idW = (typeof wObjOrId === "string")
        ? wObjOrId
        : (wObjOrId && wObjOrId.id ? wObjOrId.id : (window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day"));
      var wP = (window.CMR.StageData && window.CMR.StageData.getWeather) ? window.CMR.StageData.getWeather(idW, country ? country.id : null) : null;
      var mode = wP ? (wP.surfaceMode || "dry") : ((idW === "snowfall") ? "snow" : ((idW === "rain") ? "rain" : "dry"));
      if (appliedPropWeather === mode) return;
      appliedPropWeather = mode;
      var tmpC = new THREE.Color();
      var snowC = new THREE.Color(0xeef5fc);
      var wetC  = new THREE.Color(0x3a2e22);
      for (var i = 0; i < propWeatherMats.length; i++) {
        var rec = propWeatherMats[i];
        tmpC.setHex(rec.origHex);
        if (mode === "snow") tmpC.lerp(snowC, rec.snowMix);
        else if (mode === "rain") tmpC.lerp(wetC, rec.rainMix);
        rec.mat.color.copy(tmpC);
        rec.mat.needsUpdate = true;
      }
    }
    applyPropWeatherTint(opts.defaultWeather || "day");

    function setWeather(wObjOrId) {
      applyPropWeatherTint(wObjOrId);
      var st = isStormWeather(wObjOrId);
      var nt = isNightWeather(wObjOrId);
      var stormChanged = (st !== currentStorm);
      if (stormChanged || nt !== currentNight) {
        applyWeatherVis(st, nt);
        if (stormChanged && baseCrowdLayer) {
          if (window.CMR.CrowdRig && window.CMR.CrowdRig.refreshStormPose) {
            window.CMR.CrowdRig.refreshStormPose(baseCrowdLayer, currentStorm);
          } else {
            for (var k = 0; k < baseCrowdLayer.list.length; k++) {
              writeLayerSpectator(baseCrowdLayer, k, baseCrowdLayer.list[k], 0, 0, baseCrowdLayer.list[k].yaw, currentStorm);
            }
            baseCrowdLayer.armRInst.instanceMatrix.needsUpdate = true;
            if (baseCrowdLayer.umbCanopyInst && baseCrowdLayer.umbPoleInst) {
              baseCrowdLayer.umbCanopyInst.instanceMatrix.needsUpdate = true;
              baseCrowdLayer.umbPoleInst.instanceMatrix.needsUpdate = true;
            }
          }
        }
      }
    }

    var frameCrowdScore = 0;
    var frameCrowdPanAcc = 0;
    var frameCrowdWeight = 0;

    function animateCrowdLayer(L, dt, px, pz, vxCar, vzCar, carSpd, rightXCar, rightZCar, stormOn) {
      if (!L || !window.CMR.CrowdRig) return;
      var res = window.CMR.CrowdRig.animateCrowd(
        L, dt, px, pz, vxCar, vzCar, carSpd, rightXCar, rightZCar, stormOn, getElevationAt,
        { maxDistSq: 24025, allowFlee: true, reportAudio: true }
      );
      frameCrowdScore  += res.score;
      frameCrowdPanAcc += res.panAcc;
      frameCrowdWeight += res.weight;
    }

    var animTime = 0;
    var stormPoll = 0;
    function update(dt, phys) {
      animTime += dt;
      stormPoll -= dt;
      if (stormPoll <= 0) {
        stormPoll = 0.25;
        var wNow = window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day";
        if (isStormWeather(wNow) !== currentStorm || isNightWeather(wNow) !== currentNight) {
          setWeather(wNow);
        }
      }

      if (nightPhonesPoints && currentNight) {
        nightPhonesPoints.material.opacity = 0.62 + Math.sin(animTime * 8.0) * 0.20 + Math.cos(animTime * 15.0) * 0.12;
      }

      for (var f = 0; f < animatedFlags.length; f++) {
        var fl = animatedFlags[f];
        if (fl.brk && fl.brk.hit) continue;
        fl.pivot.rotation.y = fl.baseYaw + Math.sin(animTime * 4.5 + fl.phase) * 0.25;
      }

      if (phys) {
        propCullTick++;
        if (propCullChunks.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks && propCullTick % 3 === 0) {
          window.CMR.SpatialChunks.cullChunks(propCullChunks, phys);
        }
        var px = phys.pos.x, pz = phys.pos.z;
        var cRightX = -Math.cos(phys.heading || 0), cRightZ = Math.sin(phys.heading || 0);
        frameCrowdScore = 0; frameCrowdPanAcc = 0; frameCrowdWeight = 0;
        var vxCar = (phys.vel && phys.vel.x) ? phys.vel.x : 0;
        var vzCar = (phys.vel && phys.vel.z) ? phys.vel.z : 0;
        var carSpd = phys.speedMs || Math.hypot(vxCar, vzCar);
        animateCrowdLayer(baseCrowdLayer, dt, px, pz, vxCar, vzCar, carSpd, cRightX, cRightZ, currentStorm);
        if (frameCrowdScore > 0.03 && window.CMR.SoundEngine && window.CMR.SoundEngine.reportCrowdProximity) {
          var normCrowd = Math.min(1.0, frameCrowdScore / 2.8);
          var avgPan = frameCrowdWeight > 0.001 ? (frameCrowdPanAcc / frameCrowdWeight) : 0.0;
          window.CMR.SoundEngine.reportCrowdProximity(normCrowd, avgPan);
        }
      }
    }

    var ctrl = {
      update: update,
      setWeather: setWeather,
      cullForCamera: function (cam) {
        if (propCullChunks.length > 0 && window.CMR.SpatialChunks && window.CMR.SpatialChunks.cullChunks) {
          window.CMR.SpatialChunks.cullChunks(propCullChunks, null, cam);
        }
        if (baseCrowdLayer && window.CMR.CrowdRig && window.CMR.CrowdRig.cullForCamera) {
          window.CMR.CrowdRig.cullForCamera(baseCrowdLayer, cam);
        }
      },
      stats: { spectators: spectators.length, cabins: cabinWallMats.length, flags: animatedFlags.length }
    };
    activePropsInstance = ctrl;
    return ctrl;
  }

  window.CMR.StagePropsHD = {
    populate: populateStageProps,
    createRandomCampTent: createRandomCampTent,
    createStructuralGazebo: createStructuralGazebo,
    createIglooCampingTent: createIglooCampingTent,
    createTunnelCampingTent: createTunnelCampingTent
  };
})();
