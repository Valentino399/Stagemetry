/* ==========================================================
   CMR 04 PRO v2 — Eventos Clásicos de Etapa de Rally
   1. Autos Competidores Retirados / Accidentados (1-2 curvas clave):
      - Auto rally low-poly detenido fuera de pista en cuneta/talud.
      - Balizas / intermitentes naranjas parpadeando en 4 esquinas.
      - Capó abierto/levantado + humo fino gris saliendo del motor.
      - Triángulo rojo reflector 14 m antes + Comisario de pista
        (estética limpia Art of Rally) agitando bandera amarilla!
   2. Banderas Nacionales y de Marcas de Rally entre el Público:
      - Animación sinusoidal real de vértices en tela subdividida (6x3)
        solo cuando el jugador está a < 145 m (60 FPS sólidos!).
   3. Bengalas de Humo de Color (Rojo / Naranja) en Horquillas:
      - Tubo de bengala encendido con brasa brillante + columnas de
        humo de color reutilizando `ParticlesHD.spawnPuff` (0 draw calls!).
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var texCache = {};

  function getFlagTexture(style) {
    if (texCache["flg_" + style]) return texCache["flg_" + style];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 80;
    var ctx = c.getContext("2d");

    if (style === "finland") {
      ctx.fillStyle = "#f4f7fa"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#003580"; ctx.fillRect(0, 28, 128, 22); ctx.fillRect(34, 0, 22, 80);
    } else if (style === "sweden") {
      ctx.fillStyle = "#005293"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#fecb00"; ctx.fillRect(0, 32, 128, 16); ctx.fillRect(36, 0, 16, 80);
    } else if (style === "spain") {
      ctx.fillStyle = "#c60b1e"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#ffc400"; ctx.fillRect(0, 20, 128, 40);
      ctx.fillStyle = "#a30a18"; ctx.fillRect(30, 30, 16, 20);
    } else if (style === "argentina") {
      // Bandera Argentina celeste y blanca con Sol de Mayo dorado!
      ctx.fillStyle = "#6cc4ee"; ctx.fillRect(0, 0, 128, 27);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 27, 128, 26);
      ctx.fillStyle = "#6cc4ee"; ctx.fillRect(0, 53, 128, 27);
      ctx.fillStyle = "#f4b41a";
      ctx.beginPath(); ctx.arc(64, 40, 8.5, 0, Math.PI * 2); ctx.fill();
    } else if (style === "monaco") {
      ctx.fillStyle = "#ce1126"; ctx.fillRect(0, 0, 128, 40);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 40, 128, 40);
    } else if (style === "uk") {
      ctx.fillStyle = "#012169"; ctx.fillRect(0, 0, 128, 80);
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(128, 80); ctx.moveTo(128, 0); ctx.lineTo(0, 80); ctx.stroke();
      ctx.strokeStyle = "#c8102e"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(128, 80); ctx.moveTo(128, 0); ctx.lineTo(0, 80); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 28, 128, 24); ctx.fillRect(52, 0, 24, 80);
      ctx.fillStyle = "#c8102e"; ctx.fillRect(0, 33, 128, 14); ctx.fillRect(57, 0, 14, 80);
    } else if (style === "japan") {
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#bc002d"; ctx.beginPath(); ctx.arc(64, 40, 22, 0, Math.PI * 2); ctx.fill();
    } else if (style === "usa") {
      for (var sy = 0; sy < 13; sy++) {
        ctx.fillStyle = (sy % 2 === 0) ? "#b22234" : "#ffffff";
        ctx.fillRect(0, sy * (80 / 13), 128, 80 / 13 + 0.5);
      }
      ctx.fillStyle = "#3c3b6e"; ctx.fillRect(0, 0, 56, 43);
      ctx.fillStyle = "#ffffff";
      for (var sx = 7; sx < 52; sx += 11) for (var ry = 7; ry < 38; ry += 10) ctx.fillRect(sx, ry, 3, 3);
    } else if (style === "australia") {
      ctx.fillStyle = "#012169"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 14, 56, 10); ctx.fillRect(23, 0, 10, 38);
      ctx.fillStyle = "#c8102e"; ctx.fillRect(0, 16, 56, 6);  ctx.fillRect(25, 0, 6, 38);
      ctx.fillStyle = "#ffffff";
      var aStars = [[28, 58, 6], [96, 18, 4], [108, 36, 4], [94, 58, 5], [80, 42, 4]];
      for (var as = 0; as < aStars.length; as++) {
        ctx.beginPath(); ctx.arc(aStars[as][0], aStars[as][1], aStars[as][2], 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === "greece") {
      for (var gy = 0; gy < 9; gy++) {
        ctx.fillStyle = (gy % 2 === 0) ? "#0d5eaf" : "#ffffff";
        ctx.fillRect(0, gy * (80 / 9), 128, 80 / 9 + 0.5);
      }
      ctx.fillStyle = "#0d5eaf"; ctx.fillRect(0, 0, 44, 44);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(18, 0, 9, 44); ctx.fillRect(0, 18, 44, 9);
    } else if (style === "germany") {
      ctx.fillStyle = "#111318"; ctx.fillRect(0, 0, 128, 27);
      ctx.fillStyle = "#dd0000"; ctx.fillRect(0, 27, 128, 26);
      ctx.fillStyle = "#ffce00"; ctx.fillRect(0, 53, 128, 27);
    } else if (style === "subaru") {
      ctx.fillStyle = "#0b3fa8"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#f7c91c";
      ctx.font = "900 34px Arial"; ctx.textAlign = "center"; ctx.fillText("★", 42, 50);
      ctx.font = "italic 900 20px Arial"; ctx.fillText("777", 86, 48);
    } else if (style === "martini") {
      ctx.fillStyle = "#f5f7fa"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 16, 128, 10); ctx.fillRect(0, 54, 128, 10);
      ctx.fillStyle = "#e5a91a"; ctx.fillRect(0, 26, 128, 7);  ctx.fillRect(0, 47, 128, 7);
      ctx.fillStyle = "#b91c1c"; ctx.fillRect(0, 33, 128, 14);
    } else if (style === "ralliart") {
      ctx.fillStyle = "#141820"; ctx.fillRect(0, 0, 128, 80);
      ctx.fillStyle = "#e62228";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(74, 0); ctx.lineTo(44, 80); ctx.lineTo(0, 80); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "italic 900 18px Arial"; ctx.textAlign = "center";
      ctx.fillText("RALLY", 78, 46);
    } else {
      // Bandera a cuadros WRC clásica
      for (var y = 0; y < 5; y++) {
        for (var x = 0; x < 8; x++) {
          ctx.fillStyle = ((x + y) % 2 === 0) ? "#111318" : "#f4f7fa";
          ctx.fillRect(x * 16, y * 16, 16, 16);
        }
      }
    }

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache["flg_" + style] = tex;
    return tex;
  }

  function getGlowTexture(r, g, b) {
    var key = "evg_" + r + "_" + g + "_" + b;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var grd = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grd.addColorStop(0.0, "rgba(" + r + "," + g + "," + b + ",1.0)");
    grd.addColorStop(0.4, "rgba(" + r + "," + g + "," + b + ",0.55)");
    grd.addColorStop(1.0, "rgba(" + r + "," + g + "," + b + ",0.0)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(c);
    texCache[key] = tex;
    return tex;
  }

  // ==========================================================
  // 1. AUTO DE RALLY COMPETIDOR RETIRADO + TRIÁNGULO + COMISARIO
  // ==========================================================
  function createRetiredRallyCar(liveryIdx) {
    var root = new THREE.Group();
    var palettes = [
      { body: 0xe62e2d, stripe: 0xf4f7fa, wheel: 0xeaf0f6 },
      { body: 0x1652c8, stripe: 0xf7c91c, wheel: 0xf4c41c },
      { body: 0x168f42, stripe: 0xf4f7fa, wheel: 0xeaf0f6 }
    ];
    var pal = palettes[liveryIdx % palettes.length];

    var bodyMat   = new THREE.MeshStandardMaterial({ color: pal.body, roughness: 0.35, metalness: 0.35 });
    var stripeMat = new THREE.MeshStandardMaterial({ color: pal.stripe, roughness: 0.38 });
    var glassMat  = new THREE.MeshStandardMaterial({ color: 0x0e1826, roughness: 0.15, metalness: 0.8 });
    var darkMat   = new THREE.MeshStandardMaterial({ color: 0x171b22, roughness: 0.88 });
    var rimMat    = new THREE.MeshStandardMaterial({ color: pal.wheel, roughness: 0.32, metalness: 0.65 });

    // Chasis principal + cabina + alerón
    var chassis = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.56, 3.95), bodyMat);
    chassis.position.set(0, 0.54, 0);
    chassis.castShadow = true;

    var stripe = new THREE.Mesh(new THREE.BoxGeometry(1.79, 0.18, 3.98), stripeMat);
    stripe.position.set(0, 0.54, 0);

    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.52, 1.65), glassMat);
    cabin.position.set(0, 1.04, -0.18);
    var roof = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.08, 1.48), bodyMat);
    roof.position.set(0, 1.32, -0.18);

    // Alerón trasero WRC
    var wingTop = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.06, 0.34), bodyMat);
    wingTop.position.set(0, 1.18, -1.78);
    var wingL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.40, 0.38), stripeMat); wingL.position.set( 0.84, 1.00, -1.78);
    var wingR = wingL.clone(); wingR.position.x = -0.84;

    // Motor visible + CAPÓ ABIERTO / LEVANTADO (detalle clásico de retiro mecánico!)
    var engineBlk = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.34, 0.95), darkMat);
    engineBlk.position.set(0, 0.68, 1.32);
    var hoodPivot = new THREE.Group();
    hoodPivot.position.set(0, 0.84, 0.72);
    hoodPivot.rotation.x = -0.62; // Capó levantado ~35°!
    var hoodPanel = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.06, 1.24), bodyMat);
    hoodPanel.position.set(0, 0.03, 0.62);
    hoodPivot.add(hoodPanel);

    // 4 ruedas
    var wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.26, 12); wGeo.rotateZ(Math.PI / 2);
    var rGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.27, 8);  rGeo.rotateZ(Math.PI / 2);
    var wPos = [[0.86, 0.32, 1.25], [-0.86, 0.32, 1.25], [0.86, 0.32, -1.25], [-0.86, 0.32, -1.25]];
    for (var w = 0; w < wPos.length; w++) {
      var tire = new THREE.Mesh(wGeo, darkMat); tire.position.set(wPos[w][0], wPos[w][1], wPos[w][2]);
      var rim  = new THREE.Mesh(rGeo, rimMat);  rim.position.copy(tire.position);
      root.add(tire, rim);
    }

    // 4 balizas / intermitentes naranjas parpadeantes (delanteras y traseras)
    var hazardMat = new THREE.MeshBasicMaterial({ color: 0xff8c00 });
    var hGeo = new THREE.BoxGeometry(0.24, 0.14, 0.10);
    var hPos = [[0.72, 0.62, 1.98], [-0.72, 0.62, 1.98], [0.72, 0.66, -1.98], [-0.72, 0.66, -1.98]];
    var hazardSprites = [];
    var hGlowTex = getGlowTexture(255, 148, 20);
    for (var h = 0; h < hPos.length; h++) {
      var hm = new THREE.Mesh(hGeo, hazardMat);
      hm.position.set(hPos[h][0], hPos[h][1], hPos[h][2]);
      root.add(hm);
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({
        map: hGlowTex, color: 0xff9a1a, transparent: true, opacity: 0.85,
        blending: THREE.AdditiveBlending, depthWrite: false
      }));
      sp.position.set(hPos[h][0], hPos[h][1], hPos[h][2] + (h < 2 ? 0.12 : -0.12));
      sp.scale.set(0.95, 0.95, 1);
      root.add(sp);
      hazardSprites.push(sp);
    }

    root.add(chassis, stripe, cabin, roof, wingTop, wingL, wingR, engineBlk, hoodPivot);

    return {
      root: root,
      hazardMat: hazardMat,
      hazardSprites: hazardSprites,
      smokeAnchorLocal: new THREE.Vector3(0, 1.05, 1.35)
    };
  }

  // Triángulo reflector rojo de emergencia sobre la cuneta
  function createWarningTriangle() {
    var g = new THREE.Group();
    var triMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    var baseMat = new THREE.MeshStandardMaterial({ color: 0x181c24, roughness: 0.8 });
    var base = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.22), baseMat);
    base.position.y = 0.03;
    var barGeo = new THREE.BoxGeometry(0.64, 0.08, 0.06);
    var bBot = new THREE.Mesh(barGeo, triMat); bBot.position.set(0, 0.10, 0);
    var bL   = new THREE.Mesh(barGeo, triMat); bL.position.set(-0.15, 0.36, 0); bL.rotation.z =  1.05;
    var bR   = new THREE.Mesh(barGeo, triMat); bR.position.set( 0.15, 0.36, 0); bR.rotation.z = -1.05;
    g.add(base, bBot, bL, bR);
    return g;
  }

  // Comisario de pista articulado (CrowdRig v5.14: cadera, rodillas, torso, cabeza, hombros y codos!)
  function createFlagMarshal(isWinter) {
    var actor = (window.CMR.CrowdRig && window.CMR.CrowdRig.createArticulatedActor)
      ? window.CMR.CrowdRig.createArticulatedActor({
          pantsHex: 0x1e2533, vestHex: 0xff7b14, vestEmissive: 0x451a00,
          sleeveHex: 0x202736, skinHex: 0xf1c69e, hatHex: 0x181d26
        })
      : null;
    if (!actor) return { root: new THREE.Group(), actor: null, flagMesh: new THREE.Object3D() };

    // Bandera amarilla acoplada a la mano derecha (acompaña hombro + codo en vivo!)
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.020, 1.12, 5), new THREE.MeshStandardMaterial({ color: 0xd0d6de }));
    pole.position.set(0, -0.52, 0.08);
    pole.rotation.x = -0.22;
    var flagMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 0.48, 4, 2),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    flagMesh.position.set(0.36, -0.84, 0.14);
    actor.armR.hand.add(pole, flagMesh);
    return { root: actor.root, actor: actor, flagMesh: flagMesh };
  }

  // ==========================================================
  // 2. BANDERAS ONDEANTES (ANIMACIÓN SINUSOIDAL DE VÉRTICES)
  // ==========================================================
  function createWavingFlag(style, height) {
    var root = new THREE.Group();
    var h = height || 3.4;
    var pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, h, 5),
      new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.55, roughness: 0.45 })
    );
    pole.position.y = h * 0.5;

    // Plano subdividido 6x3 anclado en su borde izquierdo (x = 0..flagW) para deformación sinusoidal real!
    var flagW = 1.45, flagH = 0.88;
    var geo = new THREE.PlaneGeometry(flagW, flagH, 6, 3);
    geo.translate(flagW * 0.5, 0, 0);
    var basePos = new Float32Array(geo.attributes.position.array);

    var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: getFlagTexture(style),
      roughness: 0.72,
      side: THREE.DoubleSide
    }));
    mesh.position.set(0, h - flagH * 0.5 - 0.08, 0);

    root.add(pole, mesh);
    return { root: root, geo: geo, basePos: basePos, flagW: flagW };
  }

  // ==========================================================
  // POBLADO MODULAR DE TODOS LOS EVENTOS DEL TRAMO
  // ==========================================================
  function populateRallyEvents(group, pts, totalLength, paceNotes, country, roadHW, getElevationAt, isClearOfRoad, rand, opts) {
    opts = opts || {};
    var isInTunnelFn = opts.isInTunnel || function () { return false; };
    var isInBridgeFn = opts.isInBridge || function () { return false; };
    var isInRbFn     = opts.isInRoundabout || function () { return false; };
    var isNearRbFn   = opts.isNearRoundabout || function () { return false; };
    var getValleyFn  = opts.getValleySide || function () { return 0; };
    var isInClearFn  = opts.isInClearZone || function () { return false; };
    var isInWallFn   = opts.isInWallZone || function () { return false; };
    var isInOpenFn   = opts.isInRoadOpening || function () { return false; };
    var reserveClear = opts.reserveClearZone || function () {};
    var isWinter = (country.id === "sweden") || !!(window.CMR.StageData && window.CMR.StageData.getWeather && window.CMR.StageData.getWeather(opts.defaultWeather).surfaceMode === "snow");

    var incidents = [];
    var wavingFlags = [];
    var smokeFlares = [];
    var flareFanList = [];
    var flareFanLayer = null;
    var flareFanCols = [0xd92027, 0x2563eb, 0xfacc15, 0x16a34a, 0xf97316, 0xe2e8f0, 0x38bdf8];
    var flareSkinCols = [0xf2c8a2, 0xe5b388, 0xd0956a, 0xf6d6b8];

    // --------------------------------------------------------
    // A) 1 a 2 AUTOS COMPETIDORES ACCIDENTADOS / RETIRADOS EN CURVAS CERRADAS
    // --------------------------------------------------------
    var lastIncU = -1.0;
    if (paceNotes && paceNotes.length) {
      for (var i = 0; i < paceNotes.length; i++) {
        if (incidents.length >= 2) break;
        var note = paceNotes[i];
        if (note.severity > 3 || note.u < 0.14 || note.u > 0.88) continue;
        if (note.u - lastIncU < 0.30) continue;

        var idx = Math.max(16, Math.min(pts.length - 16, Math.floor(note.u * (pts.length - 1))));
        var nd = pts[idx];
        if (isInTunnelFn(nd.u, 0.025) || isInBridgeFn(nd.u, 0.02)) continue;

        // Exterior de la curva cerrada (donde suelen despistarse los competidores!)
        var outSide = (note.dir === "right") ? -1 : 1;
        if (getValleyFn(nd.u) === outSide) outSide = -outSide;

        var carLat = roadHW + 3.45;
        var cx = nd.pos.x + nd.right.x * outSide * carLat;
        var cz = nd.pos.z + nd.right.z * outSide * carLat;
        if (!isClearOfRoad(cx, cz, roadHW + 2.35)) continue;
        if (isInOpenFn(nd.u, outSide) || isInClearFn(cx, cz, 4.6, false) || isInWallFn(cx, cz, 2.2) || (opts.checkRoadClearance && !opts.checkRoadClearance(cx, cz, 4.5))) continue;
        reserveClear(cx, cz, 5.2, 7.8);

        var cy = getElevationAt(cx, cz);
        var retired = createRetiredRallyCar(incidents.length);
        retired.root.position.set(cx, cy - 0.04, cz);
        // Ángulo cruzado ligeramente clavado hacia afuera en la cuneta
        var roadYaw = Math.atan2(nd.tan.x, nd.tan.z);
        var retYaw = roadYaw + outSide * 0.68;
        retired.root.rotation.set(0.06, retYaw, outSide * -0.09);
        group.add(retired.root);
        var cwEv = window.CMR.CollisionWorld;
        if (cwEv && cwEv.addCircle) {
          var rfX = Math.sin(retYaw) * 1.15, rfZ = Math.cos(retYaw) * 1.15;
          cwEv.addCircle(cx + rfX, cz + rfZ, 1.05, "vehicle");
          cwEv.addCircle(cx - rfX, cz - rfZ, 1.05, "vehicle");
        }

        // Triángulo de advertencia ~14 m antes del auto accidentado
        var triIdx = Math.max(4, idx - 4);
        var tnd = pts[triIdx];
        var tx = tnd.pos.x + tnd.right.x * outSide * (roadHW + 1.85);
        var tz = tnd.pos.z + tnd.right.z * outSide * (roadHW + 1.85);
        if (isClearOfRoad(tx, tz, roadHW + 1.2)) {
          var tri = createWarningTriangle();
          var triY = getElevationAt(tx, tz);
          tri.position.set(tx, triY, tz);
          tri.rotation.y = Math.atan2(tnd.tan.x, tnd.tan.z);
          group.add(tri);
          if (cwEv && cwEv.addBreakable) {
            cwEv.addBreakable({ x: tx, y: triY, z: tz, radius: 0.34, type: "cone", parts: [{ object: tri }] });
          }
        }

        // Comisario de pista agitando bandera amarilla unos metros antes del auto
        var marIdx = Math.max(4, idx - 2);
        var mnd = pts[marIdx];
        var mx = mnd.pos.x + mnd.right.x * outSide * (roadHW + 2.95);
        var mz = mnd.pos.z + mnd.right.z * outSide * (roadHW + 2.95);
        var marshal = null;
        if (isClearOfRoad(mx, mz, roadHW + 2.2) && !isInClearFn(mx, mz, 1.8, false) && !isInWallFn(mx, mz, 1.4)) {
          reserveClear(mx, mz, 2.4, 5.0);
          marshal = createFlagMarshal(isWinter);
          marshal.root.position.set(mx, getElevationAt(mx, mz), mz);
          marshal.root.rotation.y = Math.atan2(-mnd.tan.x, -mnd.tan.z);
          group.add(marshal.root);
        }

        // Posición mundial de salida de humo del motor
        var smokeWorld = retired.smokeAnchorLocal.clone();
        retired.root.updateMatrixWorld(true);
        smokeWorld.applyMatrix4(retired.root.matrixWorld);

        incidents.push({
          retired: retired,
          marshal: marshal,
          pos: new THREE.Vector3(cx, cy, cz),
          smokePos: smokeWorld,
          smokeTimer: 0
        });
        lastIncU = note.u;
      }
    }

    // --------------------------------------------------------
    // B) BANDERAS NACIONALES Y DE MARCAS DE RALLY ONDEANDO ENTRE EL PÚBLICO
    //    + BENGALAS DE HUMO ROJO/NARANJA EN HORQUILLAS PRINCIPALES
    // --------------------------------------------------------
    var countryFlag = country.id; // "finland" | "spain" | "sweden"
    var flagStyles = (countryFlag === "argentina") ? ["argentina", "argentina", "argentina", "argentina", "subaru", "checkered"] : [countryFlag, countryFlag, "subaru", "martini", "ralliart", "checkered"];

    function placeFlag(nd, side, latOff, style) {
      var fx = nd.pos.x + nd.right.x * side * latOff;
      var fz = nd.pos.z + nd.right.z * side * latOff;
      if (!isClearOfRoad(fx, fz, roadHW + 2.5) || isInOpenFn(nd.u, side) || isInClearFn(fx, fz, 2.4, false) || isInWallFn(fx, fz, 1.4)) return;
      var fy = getElevationAt(fx, fz);
      var fl = createWavingFlag(style, 2.9 + rand() * 0.9);
      fl.root.position.set(fx, fy, fz);
      fl.root.rotation.y = Math.atan2(nd.tan.x, nd.tan.z) + (rand() - 0.5) * 0.6;
      group.add(fl.root);
      var cwFl = window.CMR.CollisionWorld;
      var brkFl = (cwFl && cwFl.addBreakable)
        ? cwFl.addBreakable({ x: fx, y: fy, z: fz, radius: 0.34, type: "stake", parts: [{ object: fl.root }] })
        : null;
      wavingFlags.push({
        root: fl.root,
        pos: new THREE.Vector3(fx, fy, fz),
        geo: fl.geo,
        basePos: fl.basePos,
        flagW: fl.flagW,
        phase: rand() * 6.283,
        brk: brkFl
      });
    }

    // Banderas nacionales en Start y Finish entre el público
    placeFlag(pts[5],  1, roadHW + 3.6, countryFlag);
    placeFlag(pts[5], -1, roadHW + 3.6, "checkered");
    placeFlag(pts[Math.max(5, pts.length - 9)],  1, roadHW + 3.6, "checkered");
    placeFlag(pts[Math.max(5, pts.length - 9)], -1, roadHW + 3.6, countryFlag);

    // Banderas entre espectadores + bengalas de humo en curvas clave y horquillas!
    var lastFlareIdx = -40;
    if (paceNotes && paceNotes.length) {
      for (var p = 0; p < paceNotes.length; p++) {
        var pn = paceNotes[p];
        if (pn.severity > 4) continue;
        var pIdx = Math.max(12, Math.min(pts.length - 14, Math.floor(pn.u * (pts.length - 1))));
        var pnd = pts[pIdx];
        if (isInTunnelFn(pnd.u, 0.02) || isInBridgeFn(pnd.u, 0.018)) continue;

        var fOut = (pn.dir === "right") ? -1 : 1;
        if (getValleyFn(pnd.u) === fOut) continue;

        // 1-2 banderas ondeando con vértices sinusoidales en la curva
        if (wavingFlags.length < 34) {
          placeFlag(pnd, fOut, roadHW + 3.8 + rand() * 1.6, flagStyles[Math.floor(rand() * flagStyles.length)]);
          if (pn.severity <= 2 && pIdx + 2 < pts.length - 12) {
            placeFlag(pts[pIdx + 2], fOut, roadHW + 4.0 + rand() * 1.4, flagStyles[Math.floor(rand() * flagStyles.length)]);
          }
        }

        // Bengala de humo rojo o naranja en horquillas / curvas cerradas (sev 1 y 2)
        if ((pn.severity === 1 || pn.severity === 2) && (pIdx - lastFlareIdx > 28) && smokeFlares.length < 8) {
          var flLat = roadHW + 3.55;
          var flx = pnd.pos.x + pnd.right.x * fOut * flLat;
          var flz = pnd.pos.z + pnd.right.z * fOut * flLat;
          if (isClearOfRoad(flx, flz, roadHW + 2.8) && !isInWallFn(flx, flz, 2.0) && !isInClearFn(flx, flz, 1.4, false)) {
            var fly = Math.max(getElevationAt(flx, flz), getElevationAt(flx + 0.16, flz), getElevationAt(flx - 0.16, flz), getElevationAt(flx, flz + 0.16), getElevationAt(flx, flz - 0.16));
            var isOrange = (smokeFlares.length % 2 === 1);
            var emberCol = isOrange ? 0xff7b14 : 0xff2828;

            var can = new THREE.Mesh(
              new THREE.CylinderGeometry(0.06, 0.06, 0.28, 6),
              new THREE.MeshStandardMaterial({ color: 0x20252e, roughness: 0.7 })
            );
            can.position.set(flx, fly + 0.14, flz);
            var ember = new THREE.Sprite(new THREE.SpriteMaterial({
              map: getGlowTexture(255, isOrange ? 120 : 40, 28),
              color: emberCol, transparent: true, opacity: 0.95,
              blending: THREE.AdditiveBlending, depthWrite: false
            }));
            ember.position.set(flx, fly + 0.34, flz);
            ember.scale.set(1.15, 1.15, 1);
            group.add(can, ember);

            smokeFlares.push({
              pos: new THREE.Vector3(flx, fly + 0.32, flz),
              ember: ember,
              colorRgb: isOrange ? [1.0, 0.44, 0.10] : [0.95, 0.16, 0.18],
              timer: 0
            });
            // 1–2 espectadores alentando justo detrás del pote de humo
            var fLook = Math.atan2(-pnd.right.x * fOut, -pnd.right.z * fOut);
            for (var ff = 0; ff < 2; ff++) {
              var ffx = flx + pnd.right.x * fOut * (0.95 + ff * 0.45) + pnd.tan.x * ((ff === 0 ? -0.55 : 0.65) + (rand() - 0.5) * 0.3);
              var ffz = flz + pnd.right.z * fOut * (0.95 + ff * 0.45) + pnd.tan.z * ((ff === 0 ? -0.55 : 0.65) + (rand() - 0.5) * 0.3);
              if (isInWallFn(ffx, ffz, 2.2) || isInClearFn(ffx, ffz, 1.2, false) || !isClearOfRoad(ffx, ffz, roadHW + 2.8)) continue;
              var ffy = Math.max(getElevationAt(ffx, ffz), getElevationAt(ffx + 0.18, ffz), getElevationAt(ffx - 0.18, ffz), getElevationAt(ffx, ffz + 0.18), getElevationAt(ffx, ffz - 0.18));
              if (Math.abs(getElevationAt(ffx + 1.0, ffz) - ffy) > 1.05 || Math.abs(getElevationAt(ffx, ffz + 1.0) - ffy) > 1.05) continue;
              reserveClear(ffx, ffz, 1.2, 3.2);
              flareFanList.push({
                x: ffx, y: ffy, z: ffz,
                yaw: fLook + (rand() - 0.5) * 0.35,
                scale: 0.92 + rand() * 0.18,
                shirtCol: flareFanCols[Math.floor(rand() * flareFanCols.length)],
                skinCol: flareSkinCols[Math.floor(rand() * flareSkinCols.length)],
                actStyle: ff === 0 ? 0 : 2
              });
            }
            lastFlareIdx = pIdx;
          }
        }
      }
    }
    if (flareFanList.length > 0 && window.CMR.CrowdRig && window.CMR.CrowdRig.createInstancedCrowd) {
      flareFanLayer = window.CMR.CrowdRig.createInstancedCrowd(flareFanList, group, { includeUmbrellas: false });
    }

    // ==========================================================
    // ACTUALIZACIÓN EN VIVO (BALIZAS, COMISARIOS, BANDERAS SINUSOIDALES Y BENGALAS)
    // ==========================================================
    var animT = 0;

    function update(dt, phys) {
      if (!phys) return;
      animT += dt;
      var engE = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var p2E = (engE && engE.isSplitScreen && engE.isSplitScreen() && engE.physics2) ? engE.physics2 : null;
      var px = phys.pos.x, pz = phys.pos.z;
      var p2xE = p2E ? p2E.pos.x : 0, p2zE = p2E ? p2E.pos.z : 0;
      var blinkOn = (Math.floor(animT * 2.4) % 2 === 0);

      // 1. Autos retirados: balizas naranjas, humo del motor y comisario agitando bandera amarilla
      for (var i = 0; i < incidents.length; i++) {
        var inc = incidents[i];
        var d2 = (inc.pos.x - px) * (inc.pos.x - px) + (inc.pos.z - pz) * (inc.pos.z - pz);
        var txE = px, tzE = pz;
        if (p2E) {
          var d2_2 = (inc.pos.x - p2xE) * (inc.pos.x - p2xE) + (inc.pos.z - p2zE) * (inc.pos.z - p2zE);
          if (d2_2 < d2) { d2 = d2_2; txE = p2xE; tzE = p2zE; }
        }
        if (d2 > 36100) continue; // > 190m

        inc.retired.hazardMat.color.setHex(blinkOn ? 0xff9810 : 0x422005);
        for (var h = 0; h < inc.retired.hazardSprites.length; h++) {
          inc.retired.hazardSprites[h].visible = blinkOn;
        }

        if (inc.marshal && inc.marshal.actor && window.CMR.CrowdRig) {
          var mPos = inc.marshal.root.position;
          window.CMR.CrowdRig.animateMarshal(inc.marshal.actor, animT, i * 1.9, txE - mPos.x, tzE - mPos.z, inc.marshal.root.rotation.y, "flag");
          inc.marshal.flagMesh.rotation.y = Math.sin(animT * 11.0 + i) * 0.38;
        }

        // Humo suave saliendo del capó abierto (reutiliza ParticlesHD!)
        inc.smokeTimer += dt;
        if (inc.smokeTimer > 0.18 && window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff) {
          inc.smokeTimer = 0;
          window.CMR.ParticlesHD.spawnPuff(
            inc.smokePos.x + (Math.random() - 0.5) * 0.3,
            inc.smokePos.y,
            inc.smokePos.z + (Math.random() - 0.5) * 0.3,
            (Math.random() - 0.5) * 0.6,
            1.4 + Math.random() * 0.8,
            (Math.random() - 0.5) * 0.6,
            0.78, 0.80, 0.84,
            0.55, 1.8, 0.42, 1.6, 0.8
          );
        }
      }

      // 2. Animación sinusoidal real de vértices en las banderas cercanas (< 145m)
      for (var f = 0; f < wavingFlags.length; f++) {
        var fl = wavingFlags[f];
        var fd2 = (fl.pos.x - px) * (fl.pos.x - px) + (fl.pos.z - pz) * (fl.pos.z - pz);
        if (fl.root) fl.root.visible = (fd2 < 32400);
        if (fd2 > 21025 || (fl.brk && fl.brk.hit)) continue;

        var posAttr = fl.geo.attributes.position;
        var arr = posAttr.array;
        var base = fl.basePos;
        var invW = 1.0 / fl.flagW;
        for (var v = 0; v < posAttr.count; v++) {
          var bx = base[v * 3];
          var by = base[v * 3 + 1];
          var uFrac = bx * invW; // 0 en el mástil (fijo) -> 1 en la punta libre (ondea más!)
          var wave = Math.sin(uFrac * 5.2 - animT * 7.2 + fl.phase + by * 0.6) * 0.20 * uFrac;
          arr[v * 3 + 2] = base[v * 3 + 2] + wave;
        }
        posAttr.needsUpdate = true;
      }

      // 3. Bengalas / potes de humo de color (rojo / naranja) en horquillas (< 165m) + audio siseo!
      var nearestFlareD2 = 999999, nearestFlareRef = null;
      if (flareFanLayer && window.CMR.CrowdRig && window.CMR.CrowdRig.animateCrowd) {
        var vxF = (phys.vel && phys.vel.x) ? phys.vel.x : 0;
        var vzF = (phys.vel && phys.vel.z) ? phys.vel.z : 0;
        var spdF = phys.speedMs || Math.hypot(vxF, vzF);
        var rXF = -Math.cos(phys.heading || 0), rZF = Math.sin(phys.heading || 0);
        window.CMR.CrowdRig.animateCrowd(flareFanLayer, dt, px, pz, vxF, vzF, spdF, rXF, rZF, false, getElevationAt, { maxDistSq: 27225, allowFlee: true });
      }
      for (var s = 0; s < smokeFlares.length; s++) {
        var sf = smokeFlares[s];
        var sd2 = (sf.pos.x - px) * (sf.pos.x - px) + (sf.pos.z - pz) * (sf.pos.z - pz);
        if (sd2 < nearestFlareD2) { nearestFlareD2 = sd2; nearestFlareRef = sf; }
        var sd2Vis = sd2;
        if (p2E) {
          var sd2_2 = (sf.pos.x - p2xE) * (sf.pos.x - p2xE) + (sf.pos.z - p2zE) * (sf.pos.z - p2zE);
          if (sd2_2 < sd2Vis) sd2Vis = sd2_2;
        }
        if (sd2Vis > 27225) continue;

        var flicker = 0.9 + Math.sin(animT * 24.0 + s * 3.1) * 0.25;
        sf.ember.scale.set(flicker, flicker, 1);

        sf.timer += dt;
        if (sf.timer > 0.085 && window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff) {
          sf.timer = 0;
          var c = sf.colorRgb;
          window.CMR.ParticlesHD.spawnPuff(
            sf.pos.x + (Math.random() - 0.5) * 0.25,
            sf.pos.y,
            sf.pos.z + (Math.random() - 0.5) * 0.25,
            0.9 + (Math.random() - 0.5) * 1.1,
            2.1 + Math.random() * 1.3,
            (Math.random() - 0.5) * 1.1,
            c[0], c[1], c[2],
            0.85, 3.2, 0.58, 2.2 + Math.random() * 0.7, 0.9
          );
        }
      }
      if (nearestFlareRef && nearestFlareD2 < 3600 && window.CMR.SoundEngine && window.CMR.SoundEngine.reportFlareProximity) {
        var fDist = Math.sqrt(nearestFlareD2);
        var rXf = -Math.cos(phys.heading || 0), rZf = Math.sin(phys.heading || 0);
        var fPan = Math.max(-0.9, Math.min(0.9, ((nearestFlareRef.pos.x - px) * rXf + (nearestFlareRef.pos.z - pz) * rZf) / 14.0));
        window.CMR.SoundEngine.reportFlareProximity(Math.pow(1.0 - fDist / 60.0, 1.15), fPan);
      }
    }

    // ==========================================================
    // 4. FAUNA SILVESTRE CRUZANDO LA RUTA POR BIOMA (DETALLE REALISTA DE RALLY!)
    //    - Finlandia: Alces/Ciervos nórdicos y Zorros rojos
    //    - Suecia: Renos árticos y Liebres blancas
    //    - Argentina: Zorros serranos, Perros de campo y Vacas serranas
    //    - España: Jabalíes y Cabras montesas
    //    - Monte Carlo: Cabras alpinas (Rebecos) y Zorros de montaña
    // ==========================================================
    var wildlifeCrossings = [];

    function buildWildlifeMesh(species) {
      var g = new THREE.Group();
      var cfgMap = {
        deer:     { len: 1.55, h: 0.70, w: 0.46, legH: 0.84, neckH: 0.52, bodyCol: 0x6b482c, bellyCol: 0xa6896b, headCol: 0x593a22, antlers: 1, ears: 1, tailLen: 0.16, spd: 8.8, label: "CIERVO" },
        elk:      { len: 1.92, h: 0.88, w: 0.62, legH: 1.04, neckH: 0.66, bodyCol: 0x735235, bellyCol: 0x422e1d, headCol: 0x3b2819, antlers: 3, ears: 1, tailLen: 0.16, spd: 8.4, label: "ALCE WAPITÍ" },
        sikadeer: { len: 1.42, h: 0.64, w: 0.44, legH: 0.78, neckH: 0.48, bodyCol: 0x8f562e, bellyCol: 0xf4eee2, headCol: 0x704222, antlers: 1, ears: 1, tailLen: 0.18, spd: 9.0, label: "CIERVO SIKA", spotted: 1 },
        reindeer: { len: 1.52, h: 0.68, w: 0.48, legH: 0.78, neckH: 0.48, bodyCol: 0x867d72, bellyCol: 0xd8d4cc, headCol: 0x6c645a, antlers: 1, ears: 1, tailLen: 0.16, spd: 8.2, label: "RENO" },
        guanaco:  { len: 1.52, h: 0.66, w: 0.46, legH: 0.90, neckH: 0.78, bodyCol: 0xb87442, bellyCol: 0xf2ece0, headCol: 0x524c48, antlers: 0, ears: 2, tailLen: 0.24, spd: 9.2, label: "GUANACO" },
        kangaroo: { len: 1.15, h: 0.78, w: 0.48, legH: 0.72, neckH: 0.36, bodyCol: 0xb56638, bellyCol: 0xe6cdb0, headCol: 0xa1552c, antlers: 0, ears: 2, tailLen: 1.18, spd: 11.2, label: "CANGURO", hopper: 1 },
        bear:     { len: 1.72, h: 0.88, w: 0.76, legH: 0.56, neckH: 0.24, bodyCol: 0x362418, bellyCol: 0x261910, headCol: 0x3d281a, antlers: 0, ears: 1, tailLen: 0.14, spd: 7.4, label: "OSO DE LAS ROCOSAS" },
        fox:      { len: 0.88, h: 0.34, w: 0.28, legH: 0.34, neckH: 0.18, bodyCol: 0xc24e1c, bellyCol: 0xf0e8dc, headCol: 0xc24e1c, antlers: 0, ears: 1, tailLen: 0.58, spd: 10.2, label: "ZORRO ROJO" },
        dingo:    { len: 1.02, h: 0.40, w: 0.30, legH: 0.44, neckH: 0.24, bodyCol: 0xc98a42, bellyCol: 0xefe2c6, headCol: 0xb87834, antlers: 0, ears: 1, tailLen: 0.46, spd: 10.4, label: "DINGO" },
        grayfox:  { len: 0.86, h: 0.33, w: 0.27, legH: 0.33, neckH: 0.18, bodyCol: 0x7a746c, bellyCol: 0xd8d0c4, headCol: 0x6b645c, antlers: 0, ears: 1, tailLen: 0.52, spd: 10.0, label: "ZORRO SERRANO" },
        hare:     { len: 0.56, h: 0.28, w: 0.24, legH: 0.22, neckH: 0.14, bodyCol: 0xf2f6fa, bellyCol: 0xffffff, headCol: 0xedf2f8, antlers: 0, ears: 2, tailLen: 0.12, spd: 11.4, label: "LIEBRE ÁRTICA" },
        boar:     { len: 1.18, h: 0.54, w: 0.48, legH: 0.36, neckH: 0.16, bodyCol: 0x362d26, bellyCol: 0x261f1a, headCol: 0x2c241e, antlers: 0, ears: 1, tailLen: 0.20, spd: 9.2, label: "JABALÍ", tusks: 1 },
        macaque:  { len: 0.72, h: 0.42, w: 0.32, legH: 0.34, neckH: 0.12, bodyCol: 0x9c8e7c, bellyCol: 0xc9beae, headCol: 0xc95858, antlers: 0, ears: 1, tailLen: 0.14, spd: 9.4, label: "MACACO JAPONÉS" },
        goat:     { len: 1.10, h: 0.50, w: 0.38, legH: 0.54, neckH: 0.34, bodyCol: 0xa49684, bellyCol: 0xe6dfd4, headCol: 0x5c5044, antlers: 2, ears: 1, tailLen: 0.14, spd: 9.0, label: "CABRA MONTESA" },
        dog:      { len: 0.94, h: 0.38, w: 0.30, legH: 0.40, neckH: 0.22, bodyCol: 0x9c6b38, bellyCol: 0xdcc4a0, headCol: 0x7d5228, antlers: 0, ears: 1, tailLen: 0.40, spd: 9.8, label: "PERRO DE CAMPO" },
        cow:      { len: 1.92, h: 0.90, w: 0.72, legH: 0.78, neckH: 0.36, bodyCol: 0xedeae2, bellyCol: 0x2a2420, headCol: 0x3a2e26, antlers: 2, ears: 1, tailLen: 0.58, spd: 5.4, label: "VACA SERRANA" }
      };
      var sc = cfgMap[species] || cfgMap.fox;
      var bodyMat  = new THREE.MeshLambertMaterial({ color: sc.bodyCol });
      var bellyMat = new THREE.MeshLambertMaterial({ color: sc.bellyCol });
      var headMat  = new THREE.MeshLambertMaterial({ color: sc.headCol });
      var darkM    = new THREE.MeshLambertMaterial({ color: 0x1a1816 });

      var bodyY = sc.legH + sc.h * 0.42;
      var bodyGrp = new THREE.Group();
      g.add(bodyGrp);

      // v5.20 — Silueta orgánica redondeada y aerodinámica (elipsoides/cilindros cónicos -> cero animales bloque!)
      var torso = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), bodyMat);
      torso.scale.set(sc.w, sc.h, sc.len);
      torso.position.set(0, bodyY, 0);
      if (sc.hopper) { torso.rotation.x = -0.46; torso.position.y += 0.16; }
      torso.castShadow = true;
      bodyGrp.add(torso);

      if (species === "cow") {
        var spot1 = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 6), bellyMat);
        spot1.scale.set(sc.w * 1.05, sc.h * 0.70, sc.len * 0.38);
        spot1.position.set(0, bodyY + 0.06, 0.22);
        var spot2 = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), bellyMat);
        spot2.scale.set(sc.w * 1.05, sc.h * 0.58, sc.len * 0.28);
        spot2.position.set(0, bodyY - 0.04, -0.44);
        bodyGrp.add(spot1, spot2);
      } else if (sc.spotted) {
        // Manchas blancas del ciervo Sika japonés + grupa blanca!
        for (var spI = 0; spI < 5; spI++) {
          var sDot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 5), bellyMat);
          sDot.position.set((spI % 2 === 0 ? 1 : -1) * sc.w * 0.42, bodyY + 0.08 + (spI % 3) * 0.04, -0.35 + spI * 0.18);
          bodyGrp.add(sDot);
        }
        var rump = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), bellyMat);
        rump.position.set(0, bodyY + 0.02, -sc.len * 0.45);
        bodyGrp.add(rump);
      } else {
        var belly = new THREE.Mesh(new THREE.SphereGeometry(0.46, 8, 6), bellyMat);
        belly.scale.set(sc.w * 0.88, sc.h * 0.55, sc.len * 0.78);
        belly.position.set(0, bodyY - sc.h * 0.22 + (sc.hopper ? 0.10 : 0), sc.hopper ? 0.10 : 0);
        bodyGrp.add(belly);
      }

      // Cuello cilíndrico cónico + cabeza ovalada + hocico
      var neck = new THREE.Mesh(new THREE.CylinderGeometry(sc.w * 0.22, sc.w * 0.32, sc.neckH, 8), bodyMat);
      var neckBaseY = bodyY + sc.h * 0.26 + (sc.hopper ? 0.26 : 0);
      var neckBaseZ = sc.len * (sc.hopper ? 0.32 : 0.40);
      neck.position.set(0, neckBaseY + sc.neckH * 0.32, neckBaseZ);
      neck.rotation.x = sc.hopper ? 0.14 : 0.30;
      bodyGrp.add(neck);

      var headY = neckBaseY + sc.neckH * 0.74;
      var headZ = neckBaseZ + sc.w * 0.24;
      var head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 9, 7), headMat);
      head.scale.set(sc.w * 0.56, sc.w * 0.50, sc.w * 0.88);
      head.position.set(0, headY, headZ);
      var snout = new THREE.Mesh(new THREE.SphereGeometry(0.5, 7, 6), darkM);
      snout.scale.set(sc.w * 0.34, sc.w * 0.28, sc.w * 0.50);
      snout.position.set(0, headY - sc.w * 0.06, headZ + sc.w * 0.44);
      bodyGrp.add(head, snout);

      // Orejas redondeadas / largas + astas / cuernos / colmillos
      var earH = (sc.ears === 2) ? 0.26 : 0.13;
      var earGeo = new THREE.ConeGeometry(0.045, earH, 6);
      var earL = new THREE.Mesh(earGeo, headMat); earL.position.set( sc.w * 0.20, headY + sc.w * 0.28 + earH * 0.25, headZ - 0.05); earL.rotation.z = -0.22;
      var earR = earL.clone(); earR.position.x = -sc.w * 0.20; earR.rotation.z = 0.22;
      bodyGrp.add(earL, earR);

      if (sc.antlers === 1 || sc.antlers === 3) {
        var antSc = (sc.antlers === 3) ? 1.55 : 1.0;
        var antMat = new THREE.MeshLambertMaterial({ color: 0xd6c8b0 });
        for (var as = -1; as <= 1; as += 2) {
          var mainA = new THREE.Mesh(new THREE.CylinderGeometry(0.014 * antSc, 0.024 * antSc, 0.46 * antSc, 5), antMat);
          mainA.position.set(as * 0.16 * antSc, headY + 0.28 * antSc, headZ - 0.06);
          mainA.rotation.z = -as * 0.46; mainA.rotation.x = -0.24;
          var forkA = new THREE.Mesh(new THREE.CylinderGeometry(0.010 * antSc, 0.018 * antSc, 0.26 * antSc, 5), antMat);
          forkA.position.set(as * 0.26 * antSc, headY + 0.40 * antSc, headZ + 0.03);
          forkA.rotation.z = -as * 0.20; forkA.rotation.x = 0.48;
          bodyGrp.add(mainA, forkA);
        }
      } else if (sc.antlers === 2) {
        var hornMat = new THREE.MeshLambertMaterial({ color: 0x3b3530 });
        for (var hs = -1; hs <= 1; hs += 2) {
          var horn = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.28, 6), hornMat);
          horn.position.set(hs * 0.14, headY + 0.20, headZ - 0.08);
          horn.rotation.x = -0.65; horn.rotation.z = -hs * 0.28;
          bodyGrp.add(horn);
        }
      }
      if (sc.tusks) {
        var tuskMat = new THREE.MeshLambertMaterial({ color: 0xf4efe4 });
        var tkL = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.13, 5), tuskMat);
        tkL.position.set(0.11, headY - 0.05, headZ + sc.w * 0.56); tkL.rotation.x = 0.45;
        var tkR = tkL.clone(); tkR.position.x = -0.11;
        bodyGrp.add(tkL, tkR);
      }

      // Cola cónica aerodinámica (cola larga de contrapeso en canguros, frondosa en zorros!)
      var tailGeo = new THREE.CylinderGeometry(sc.w * 0.06, sc.w * (sc.hopper ? 0.24 : 0.16), sc.tailLen, 7);
      tailGeo.rotateX(Math.PI * 0.5);
      var tail = new THREE.Mesh(tailGeo, bodyMat);
      tail.position.set(0, bodyY + (sc.hopper ? -0.18 : sc.h * 0.14), -sc.len * 0.46 - sc.tailLen * 0.36);
      tail.rotation.x = sc.hopper ? 0.26 : -0.35;
      bodyGrp.add(tail);
      if (species === "fox" || species === "grayfox" || species === "dingo") {
        var tTip = new THREE.Mesh(new THREE.SphereGeometry(sc.w * 0.15, 7, 5), bellyMat);
        tTip.scale.set(1, 1, 1.8);
        tTip.position.set(0, bodyY + sc.h * 0.06, -sc.len * 0.48 - sc.tailLen * 0.72);
        bodyGrp.add(tTip);
      }

      // v5.33 — 4 patas cónicas encastradas DENTRO de hombro/cadera (+0.18m) y pezuñas firmes en tierra (0 patas flotando!)
      var legR = Math.max(0.036, sc.w * 0.12);
      var legs = [];
      var legCoords = sc.hopper
        ? [[sc.w * 0.28, sc.len * 0.24, sc.legH * 0.44], [-sc.w * 0.28, sc.len * 0.24, sc.legH * 0.44], [sc.w * 0.34, -sc.len * 0.20, sc.legH * 1.05], [-sc.w * 0.34, -sc.len * 0.20, sc.legH * 1.05]]
        : [[sc.w * 0.30, sc.len * 0.28, sc.legH], [-sc.w * 0.30, sc.len * 0.28, sc.legH], [sc.w * 0.30, -sc.len * 0.28, sc.legH], [-sc.w * 0.30, -sc.len * 0.28, sc.legH]];
      for (var li = 0; li < 4; li++) {
        var curLH = legCoords[li][2];
        var overlapTop = (sc.hopper && li < 2) ? 0.04 : Math.min(0.22, sc.h * 0.28);
        var fullLen = curLH + overlapTop + 0.05;
        var piv = new THREE.Group();
        piv.position.set(legCoords[li][0], sc.hopper && li < 2 ? (bodyY + 0.16) : (curLH + overlapTop), legCoords[li][1]);
        var lm = new THREE.Mesh(new THREE.CylinderGeometry(legR * 1.25, legR * 0.62, fullLen, 7), li < 2 ? bodyMat : headMat);
        lm.position.y = -fullLen * 0.5;
        piv.add(lm);
        bodyGrp.add(piv);
        legs.push(piv);
      }

      var jumpH = sc.hopper ? 1.85
        : ((species === "deer" || species === "elk" || species === "sikadeer" || species === "reindeer" || species === "guanaco" || species === "goat") ? 1.55
        : ((species === "fox" || species === "dingo" || species === "grayfox" || species === "dog" || species === "hare") ? 1.25 : 1.08));
      return { root: g, bodyGrp: bodyGrp, legs: legs, speed: sc.spd, label: sc.label, radius: sc.len * 0.55, jumpH: jumpH, hopper: !!sc.hopper };
    }

    var biomeSpecies = {
      finland:   ["elk", "fox", "deer"],
      sweden:    ["reindeer", "hare", "reindeer"],
      argentina: ["guanaco", "grayfox", "cow", "dog"],
      spain:     ["boar", "goat", "deer"],
      monaco:    ["goat", "fox", "goat"],
      uk:        ["deer", "fox", "hare"],
      japan:     ["sikadeer", "boar", "macaque"],
      usa:       ["elk", "bear", "deer"],
      australia: ["kangaroo", "kangaroo", "dingo"],
      greece:    ["goat", "fox", "goat"],
      germany:   ["deer", "boar", "fox"]
    };
    var spPool = biomeSpecies[country.id] || ["deer", "fox"];
    // v5.33 — Cruces de fauna SOLO en zonas abiertas SIN muros de piedra, SIN cortes de roca y SIN precipicios!
    var stageRockCuts = (opts.stageDef && Array.isArray(opts.stageDef.rockCuts)) ? opts.stageDef.rockCuts : [];
    var hasTileWild = opts.hasTerrainTileAt || function () { return true; };
    var isDryWild   = opts.isDryGround || function () { return true; };
    function hasRockCutAtU(u) {
      for (var rci = 0; rci < stageRockCuts.length; rci++) {
        if (u >= stageRockCuts[rci].uStart - 0.01 && u <= stageRockCuts[rci].uEnd + 0.01) return true;
      }
      return false;
    }

    var crossUs = (country.edgeStyle === "stonewall") ? [] : [0.22, 0.44, 0.67, 0.84];
    for (var wi = 0; wi < crossUs.length; wi++) {
      var uBase = crossUs[wi] + (rand() - 0.5) * 0.04;
      var chosenW = null;
      var uShifts = [0, 0.03, -0.03, 0.06, -0.06];
      for (var usI = 0; usI < uShifts.length; usI++) {
        var uTry = uBase + uShifts[usI];
        if (uTry < 0.10 || uTry > 0.90) continue;
        if (isInTunnelFn(uTry, 0.035) || isInBridgeFn(uTry, 0.035) || isInRbFn(uTry, 0.055)) continue;
        if (hasRockCutAtU(uTry) || getValleyFn(uTry) !== 0) continue;
        var wIdxT = Math.max(8, Math.min(pts.length - 10, Math.floor(uTry * (pts.length - 1))));
        var wNdT = pts[wIdxT];
        var wHWT = wNdT.halfWidth || roadHW;
        var stSideT = (rand() < 0.5) ? 1 : -1;
        var stLatT = stSideT * (wHWT + 5.6 + rand() * 2.2);
        var enLatT = -stSideT * (wHWT + 9.0 + rand() * 2.5);
        var pathClear = true;
        for (var pS = 0; pS <= 8; pS++) {
          var latP = stLatT + (enLatT - stLatT) * (pS / 8);
          var qxP = wNdT.pos.x + wNdT.right.x * latP;
          var qzP = wNdT.pos.z + wNdT.right.z * latP;
          if (!hasTileWild(qxP, qzP) || !isDryWild(qxP, qzP, 0.40) || isInWallFn(qxP, qzP, 2.4) || isNearRbFn(qxP, qzP, 36.0)) {
            pathClear = false; break;
          }
          if (Math.abs(getElevationAt(qxP, qzP) - wNdT.pos.y) > 3.2) { pathClear = false; break; }
        }
        if (pathClear) {
          chosenW = { nd: wNdT, hw: wHWT, startSide: stSideT, startLat: stLatT, endLat: enLatT };
          break;
        }
      }
      if (!chosenW) continue;

      var wNd = chosenW.nd;
      var wHW = chosenW.hw;
      var startSide = chosenW.startSide;
      var startLat = chosenW.startLat;
      var endLat = chosenW.endLat;
      var spName = spPool[wi % spPool.length];
      var ani = buildWildlifeMesh(spName);

      var sx0 = wNd.pos.x + wNd.right.x * startLat;
      var sz0 = wNd.pos.z + wNd.right.z * startLat;
      var sy0 = getElevationAt(sx0, sz0) - 0.05;
      var dirX = -wNd.right.x * startSide;
      var dirZ = -wNd.right.z * startSide;
      var yawCross = Math.atan2(dirX, dirZ);

      ani.root.position.set(sx0, sy0, sz0);
      ani.root.rotation.y = yawCross;
      group.add(ani.root);

      wildlifeCrossings.push({
        ani: ani,
        nd: wNd,
        roadHW: wHW,
        startLat: startLat,
        endLat: endLat,
        curLat: startLat,
        dirSign: -startSide,
        state: "wait", // wait -> cross -> done
        phase: rand() * 6.28,
        dustTimer: 0,
        warned: false
      });
    }

    var origUpdate = update;
    function updateWithWildlife(dt, phys) {
      origUpdate(dt, phys);
      if (!phys || !wildlifeCrossings.length) return;
      var engW = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      var p2W = (engW && engW.isSplitScreen && engW.isSplitScreen() && engW.physics2) ? engW.physics2 : null;
      var px = phys.pos.x, pz = phys.pos.z;
      var p2xW = p2W ? p2W.pos.x : 0, p2zW = p2W ? p2W.pos.z : 0;
      var spd1W = phys.speedMs || 0, spd2W = p2W ? (p2W.speedMs || 0) : 0;

      for (var w = 0; w < wildlifeCrossings.length; w++) {
        var wc = wildlifeCrossings[w];
        var nd = wc.nd;
        var distToRoadPt = Math.hypot(nd.pos.x - px, nd.pos.z - pz);
        var carSpd = spd1W;
        if (p2W) {
          var dW2 = Math.hypot(nd.pos.x - p2xW, nd.pos.z - p2zW);
          if (dW2 < distToRoadPt) { distToRoadPt = dW2; carSpd = spd2W; }
        }
        var triggerDist = Math.max(58, Math.min(108, 48 + carSpd * 1.45));

        if (wc.state === "wait") {
          // Respiración / cabeza sutil esperando en el borde del camino
          wc.phase += dt * 2.2;
          wc.ani.bodyGrp.position.y = Math.sin(wc.phase) * 0.025;
          if (distToRoadPt < triggerDist && carSpd > 3.5) {
            wc.state = "cross";
          }
        } else if (wc.state === "cross") {
          // Si el auto viene muy cerca, el animal acelera su sprint para esquivarlo!
          var panicBoost = (distToRoadPt < 26) ? 1.65 : 1.0;
          var step = wc.ani.speed * panicBoost * dt;
          wc.curLat += wc.dirSign * step;
          wc.phase += dt * (11.5 * panicBoost);

          var ax = nd.pos.x + nd.right.x * wc.curLat;
          var az = nd.pos.z + nd.right.z * wc.curLat;
          if (isInWallFn(ax, az, 1.4) || isNearRbFn(ax, az, 14.0)) {
            wc.state = "done";
            continue;
          }
          var absLat = Math.abs(wc.curLat);
          var ay = (absLat <= wc.roadHW + 0.5) ? (nd.pos.y + 0.01) : (getElevationAt(ax, az) - 0.05);
          wc.ani.root.position.set(ax, ay, az);

          // SALTO PARABÓLICO REAL SOBRE MUROS, GUARDARRAÍLES Y BANCOS DE NIEVE en ambos bordes de la ruta!
          var barrierCenter = wc.roadHW + 1.85;
          var barrierHalfSpan = 1.65; // Cubre desde roadHW+0.20 hasta roadHW+3.50 (muros, guardarraíles, pircas y nieve!)
          var distFromBarrier = absLat - barrierCenter;
          var isLeaping = Math.abs(distFromBarrier) < barrierHalfSpan;

          if (isLeaping) {
            // uLeap va de 0 (despegue) -> 0.5 (cúspide sobre el muro) -> 1 (aterrizaje)
            var enteringRoad = (wc.curLat * wc.dirSign < 0);
            var uLeap = enteringRoad
              ? ((barrierHalfSpan - distFromBarrier) / (2.0 * barrierHalfSpan))
              : ((distFromBarrier + barrierHalfSpan) / (2.0 * barrierHalfSpan));
            uLeap = Math.max(0, Math.min(1, uLeap));
            var leapArc = Math.sin(uLeap * Math.PI);
            var leapY = (wc.ani.jumpH || 1.35) * Math.pow(leapArc, 0.85);

            wc.ani.bodyGrp.position.y = leapY;
            // Inclinación del torso: nariz arriba al despegar, nariz abajo al aterrizar!
            wc.ani.bodyGrp.rotation.x = -Math.cos(uLeap * Math.PI) * 0.44;
            // Patas delanteras recogidas adelante y traseras extendidas atrás en pleno salto!
            wc.ani.legs[0].rotation.x = -0.95 * leapArc;
            wc.ani.legs[1].rotation.x = -0.82 * leapArc;
            wc.ani.legs[2].rotation.x =  0.98 * leapArc;
            wc.ani.legs[3].rotation.x =  0.86 * leapArc;
          } else {
            // Galope normal o salto de canguro (`hopper`) sobre el camino o pradera!
            var gal = Math.sin(wc.phase);
            if (wc.ani.hopper) {
              var hopArc = Math.max(0, gal);
              wc.ani.bodyGrp.position.y = hopArc * 0.72;
              wc.ani.bodyGrp.rotation.x = -0.18 + Math.cos(wc.phase) * 0.24;
              wc.ani.legs[0].rotation.x = -0.55;
              wc.ani.legs[1].rotation.x = -0.55;
              wc.ani.legs[2].rotation.x =  0.75 * hopArc - 0.25;
              wc.ani.legs[3].rotation.x =  0.75 * hopArc - 0.25;
            } else {
              wc.ani.bodyGrp.position.y = Math.abs(gal) * 0.14;
              wc.ani.bodyGrp.rotation.x = Math.cos(wc.phase) * 0.12;
              wc.ani.legs[0].rotation.x =  gal * 0.68;
              wc.ani.legs[1].rotation.x =  gal * 0.58 + 0.15;
              wc.ani.legs[2].rotation.x = -gal * 0.68;
              wc.ani.legs[3].rotation.x = -gal * 0.58 - 0.15;
            }
          }

          // Pequeñas nubecitas de polvo/nieve bajo las patas al cruzar la ruta
          wc.dustTimer += dt;
          if (wc.dustTimer > 0.14 && Math.abs(wc.curLat) < wc.roadHW + 1.5 && window.CMR.ParticlesHD && window.CMR.ParticlesHD.spawnPuff) {
            wc.dustTimer = 0;
            var isSnowW = (country.id === "sweden") || !!(window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent && window.CMR.WeatherSystem.getCurrent().surfaceMode === "snow");
            window.CMR.ParticlesHD.spawnPuff(
              ax, ay + 0.12, az,
              (Math.random() - 0.5) * 1.2, 0.8 + Math.random() * 0.5, (Math.random() - 0.5) * 1.2,
              isSnowW ? 0.94 : 0.64, isSnowW ? 0.97 : 0.48, isSnowW ? 1.0 : 0.30,
              0.38, 1.4, 0.34, 0.55, 1.4
            );
          }

          // Aviso sutil si pasás muy cerca del animal cruzando
          if (!wc.warned && Math.abs(wc.curLat) < wc.roadHW + 1.0 && distToRoadPt < 36) {
            wc.warned = true;
            var engCtx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
            if (engCtx && engCtx.showToast) engCtx.showToast("¡CUIDADO! " + wc.ani.label + " CRUZANDO LA RUTA");
          }

          if ((wc.dirSign > 0 && wc.curLat >= wc.endLat) || (wc.dirSign < 0 && wc.curLat <= wc.endLat)) {
            wc.state = "done";
            wc.ani.bodyGrp.position.y = 0;
            wc.ani.bodyGrp.rotation.x = 0;
            for (var rli = 0; rli < 4; rli++) wc.ani.legs[rli].rotation.x = 0;
          }
        }
      }
    }

    return {
      update: updateWithWildlife,
      stats: { incidents: incidents.length, flags: wavingFlags.length, flares: smokeFlares.length, wildlife: wildlifeCrossings.length }
    };
  }

  window.CMR.RallyEventsHD = {
    populate: populateRallyEvents
  };
})();
