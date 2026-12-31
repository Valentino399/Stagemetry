/* ==========================================================
   CMR 04 PRO v2 — Parte 3: Modelador 3D WRC Pro (4 Chasis)
   - Acoplado 1:1 al CG del cuerpo rígido v2 (phys.pos + phys.quat)
     y al recorrido real en mm de cada una de las 4 ruedas.
   - Sistema completo de LUCES como en v1 (y mejorado):
     * Faros delanteros principales con haz SpotLight
     * Parrilla de 4 faros nocturnos WRC (Rally Light Pod — tecla L
       y automático de noche/lluvia/nieve) con doble proyección real
     * Luces de freno intensas + luces blancas de reversa
     * Discos de freno incandescentes + fogonazos Anti-Lag (ALS)
   - Deformación visual progresiva por zona + humo de motor dañado
     + inclinación/camber visual en ruedas con suspensión dañada.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function hexToCss(hex) {
    return "#" + ("000000" + (hex & 0xffffff).toString(16)).slice(-6);
  }

  function createSideLiveryTexture(spec) {
    var c = document.createElement("canvas");
    c.width = 512; c.height = 192;
    var ctx = c.getContext("2d");

    var p = hexToCss(spec.colorPrimary);
    var s = hexToCss(spec.colorSecondary);
    var a = hexToCss(spec.colorAccent);

    ctx.fillStyle = p;
    ctx.fillRect(0, 0, 512, 192);

    if (spec.liveryStyle === "swirl_gold") {
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.moveTo(0, 146); ctx.lineTo(512, 54); ctx.lineTo(512, 94); ctx.lineTo(0, 176);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = s; ctx.fillRect(0, 166, 512, 26);
      ctx.fillStyle = a; ctx.beginPath(); ctx.arc(385, 92, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = p; ctx.beginPath(); ctx.arc(394, 88, 22, 0, Math.PI * 2); ctx.fill();
    } else if (spec.liveryStyle === "chevron_red") {
      ctx.fillStyle = s;
      ctx.beginPath();
      ctx.moveTo(285, 0); ctx.lineTo(410, 0); ctx.lineTo(350, 192); ctx.lineTo(225, 192);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = a; ctx.fillRect(0, 156, 512, 36);
      ctx.fillStyle = s; ctx.fillRect(0, 148, 512, 8);
    } else if (spec.liveryStyle === "slash_silver") {
      ctx.fillStyle = s;
      ctx.beginPath();
      ctx.moveTo(310, 0); ctx.lineTo(512, 0); ctx.lineTo(512, 192); ctx.lineTo(225, 192);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.moveTo(278, 0); ctx.lineTo(310, 0); ctx.lineTo(225, 192); ctx.lineTo(192, 192);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = s;
      ctx.beginPath();
      ctx.moveTo(220, 0); ctx.lineTo(512, 0); ctx.lineTo(512, 192); ctx.lineTo(145, 192);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = a;
      ctx.beginPath();
      ctx.moveTo(195, 0); ctx.lineTo(226, 0); ctx.lineTo(152, 192); ctx.lineTo(120, 192);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = s; ctx.fillRect(0, 162, 512, 30);
    }

    // Dorsal de puerta rally
    ctx.fillStyle = "#ffffff"; ctx.fillRect(190, 32, 118, 108);
    ctx.fillStyle = "#e62e2d"; ctx.fillRect(190, 32, 118, 24);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 14px Arial, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("SM RALLY", 249, 49);
    ctx.fillStyle = "#111318"; ctx.font = "900 66px Arial, sans-serif";
    ctx.fillText(spec.number || "4", 249, 122);

    ctx.fillStyle = "#ffffff"; ctx.font = "italic 900 16px Arial, sans-serif";
    ctx.fillText("SM // TURBO AWD", 95, 178);

    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function createHoodTexture(spec) {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");

    ctx.fillStyle = hexToCss(spec.colorPrimary);
    ctx.fillRect(0, 0, 256, 256);

    if (spec.liveryStyle === "msport_white") {
      ctx.fillStyle = hexToCss(spec.colorSecondary); ctx.fillRect(0, 0, 256, 56);
      ctx.fillStyle = hexToCss(spec.colorAccent);    ctx.fillRect(0, 56, 256, 12);
    } else if (spec.liveryStyle === "swirl_gold") {
      ctx.fillStyle = hexToCss(spec.colorAccent);    ctx.fillRect(118, 0, 20, 256);
    }

    ctx.fillStyle = "#14171d";
    for (var i = 0; i < 4; i++) {
      ctx.fillRect(36, 92 + i * 16, 48, 8);
      ctx.fillRect(172, 92 + i * 16, 48, 8);
    }

    ctx.fillStyle = "#ffffff"; ctx.fillRect(74, 186, 108, 44);
    ctx.fillStyle = "#e62e2d"; ctx.fillRect(74, 186, 108, 14);
    ctx.fillStyle = "#111"; ctx.font = "900 22px Arial, sans-serif"; ctx.textAlign = "center";
    ctx.fillText("STAGEMETRY", 128, 222, 220);

    var tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    return tex;
  }

  function createDetailedWrcCar(spec) {
    spec = spec || (window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : window.CMR.Config.DEFAULT_CAR_SPEC);

    var isHatch = spec.chassisType === "hatch_206" || spec.chassisType === "hatch_focus";
    var isShort = spec.chassisType === "hatch_206";
    var lenScale = isShort ? 0.92 : 1.0;

    var root = new THREE.Group();
    root.name = "WRC_Pro_" + spec.id;

    // chassisGroup sigue directamente phys.pos y phys.quat (CG en origen 0,0,0)
    var chassisGroup = new THREE.Group();
    root.add(chassisGroup);

    // bodyGroup contiene los paneles de carrocería (desplazado -0.36 en Y respecto al formato v1 para centrar en el CG v2)
    var bodyGroup = new THREE.Group();
    bodyGroup.position.y = -0.36;
    chassisGroup.add(bodyGroup);

    var sideTex = createSideLiveryTexture(spec);
    var hoodTex = createHoodTexture(spec);

    var paintMat  = new THREE.MeshStandardMaterial({ color: spec.colorPrimary, roughness: 0.25, metalness: 0.44 });
    var sideMat   = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.29, metalness: 0.36 });
    var hoodMat   = new THREE.MeshStandardMaterial({ map: hoodTex, roughness: 0.27, metalness: 0.38 });
    var secMat    = new THREE.MeshStandardMaterial({ color: spec.colorSecondary || spec.colorPrimary, roughness: 0.30, metalness: 0.36 });
    var accentMat = new THREE.MeshStandardMaterial({ color: spec.colorAccent || 0xf4c41c, roughness: 0.33, metalness: 0.32 });
    var carbonMat = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.65, metalness: 0.35 });
    var glassMat  = new THREE.MeshStandardMaterial({ color: 0x101824, roughness: 0.10, metalness: 0.85, transparent: true, opacity: 0.78 });
    var cageMat   = new THREE.MeshStandardMaterial({ color: 0xd9dee6, roughness: 0.4, metalness: 0.7 });
    var rimMat    = new THREE.MeshStandardMaterial({ color: spec.colorRim || 0xe5e8ee, roughness: 0.28, metalness: 0.74 });
    var tireMat   = new THREE.MeshStandardMaterial({ color: 0x181a1d, roughness: 0.94, metalness: 0.04 });
    var discMat   = new THREE.MeshStandardMaterial({ color: 0x8b929c, emissive: 0xff3b00, emissiveIntensity: 0.0, roughness: 0.35, metalness: 0.85 });
    var caliperMat = new THREE.MeshStandardMaterial({ color: 0xe62e2d, roughness: 0.35, metalness: 0.5 });

    // Subgrupos deformables por zona de impacto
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
    // 1. Chasis central widebody + pasos de rueda WRC
    // --------------------------------------------------------
    var bodyLen = 4.18 * lenScale;
    var coreMats = [sideMat, sideMat, paintMat, carbonMat, paintMat, secMat];
    var lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.52, bodyLen), coreMats);
    lowerBody.position.set(0, 0.42, 0);
    lowerBody.castShadow = true; lowerBody.receiveShadow = true;
    bodyGroup.add(lowerBody);

    var archGeo = new THREE.BoxGeometry(0.14, 0.34, 0.92);
    var archPos = [
      { grp: parts.leftPanel,  x:  0.90, z:  1.26 * lenScale },
      { grp: parts.leftPanel,  x:  0.90, z: -1.26 * lenScale },
      { grp: parts.rightPanel, x: -0.90, z:  1.26 * lenScale },
      { grp: parts.rightPanel, x: -0.90, z: -1.26 * lenScale }
    ];
    for (var a = 0; a < archPos.length; a++) {
      var arch = new THREE.Mesh(archGeo, paintMat);
      arch.position.set(archPos[a].x, 0.38, archPos[a].z);
      arch.castShadow = true;
      archPos[a].grp.add(arch);
    }

    var skirtGeo = new THREE.BoxGeometry(0.12, 0.14, 1.85 * lenScale);
    var skirtL = new THREE.Mesh(skirtGeo, carbonMat); skirtL.position.set(0.89, 0.20, 0);
    var skirtR = new THREE.Mesh(skirtGeo, carbonMat); skirtR.position.set(-0.89, 0.20, 0);
    parts.leftPanel.add(skirtL);
    parts.rightPanel.add(skirtR);

    // --------------------------------------------------------
    // 2. Paragolpes delantero + Intercooler + Faros + Parrilla Nocturna WRC [L]
    // --------------------------------------------------------
    var fz = bodyLen * 0.5;
    var fBump = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.36, 0.46), paintMat);
    fBump.position.set(0, 0.31, fz + 0.10); fBump.castShadow = true;
    parts.frontBumper.add(fBump);

    var splitter = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.06, 0.52), carbonMat);
    splitter.position.set(0, 0.13, fz + 0.14);
    parts.frontBumper.add(splitter);

    var intercooler = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.22, 0.08),
      new THREE.MeshStandardMaterial({ color: 0xbec6d0, roughness: 0.35, metalness: 0.85 })
    );
    intercooler.position.set(0, 0.26, fz + 0.32);
    parts.frontBumper.add(intercooler);

    // Faros delanteros principales (siempre encendidos de día suave, fuertes de noche)
    var headMatL = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5d8, emissiveIntensity: 1.6 });
    var headMatR = headMatL.clone();
    var hlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), headMatL);
    hlL.position.set(0.62, 0.52, fz + 0.31);
    var hlR = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), headMatR);
    hlR.position.set(-0.62, 0.52, fz + 0.31);
    parts.frontBumper.add(hlL, hlR);

    // Parrilla de 4 faros nocturnos WRC (Rally Light Pod — tecla L o automático noche/lluvia)
    var podGroup = new THREE.Group();
    var podHousing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.19, 0.24), carbonMat);
    podHousing.position.set(0, 0.72, fz + 0.06);
    podGroup.add(podHousing);

    var podLampMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff8e2, emissiveIntensity: 0.3 });
    var podOffsets = [-0.42, -0.14, 0.14, 0.42];
    var lampGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.06, 12);
    lampGeo.rotateX(Math.PI / 2);
    for (var pl = 0; pl < podOffsets.length; pl++) {
      var lp = new THREE.Mesh(lampGeo, podLampMat);
      lp.position.set(podOffsets[pl], 0.73, fz + 0.18);
      podGroup.add(lp);
    }
    podGroup.visible = false;
    parts.hood.add(podGroup);

    // Luces reales SpotLight (haz largo central + haz ancho de curva) + luz de relleno frontal
    var mainSpot = new THREE.SpotLight(0xfff5dc, 0.0, 140, Math.PI / 3.8, 0.48, 1.05);
    mainSpot.position.set(0, 0.86, fz + 0.28);
    var spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -0.1, fz + 42);
    bodyGroup.add(mainSpot, spotTarget);
    mainSpot.target = spotTarget;

    var lowBeamGlow = { position: new THREE.Vector3(0, 0.55, fz + 1.15), color: 0xfff3d4, intensity: 0.0, distance: 14, decay: 1.8 };
    var _cbLpTmp = new THREE.Vector3();

    // --------------------------------------------------------
    // 3. Capó específico por modelo
    // --------------------------------------------------------
    var hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.38 * lenScale), [
      paintMat, paintMat, hoodMat, carbonMat, paintMat, paintMat
    ]);
    hoodMesh.position.set(0, 0.70, 1.28 * lenScale);
    hoodMesh.rotation.x = 0.07; hoodMesh.castShadow = true;
    parts.hood.add(hoodMesh);

    if (spec.chassisType === "sedan_impreza") {
      var scoop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.50), paintMat);
      scoop.position.set(0, 0.81, 1.15);
      var vent = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.09, 0.06), carbonMat);
      vent.position.set(0, 0.81, 1.40);
      parts.hood.add(scoop, vent);
    } else if (spec.chassisType === "sedan_evo") {
      var evoVent = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.06, 0.42), carbonMat);
      evoVent.position.set(0, 0.77, 1.22);
      parts.hood.add(evoVent);
    }

    // --------------------------------------------------------
    // 4. Cabina, Jaula Antivuelco, Butacas y Vidrios
    // --------------------------------------------------------
    var cabLen = isHatch ? (2.15 * lenScale) : 1.82;
    var cabZ   = isHatch ? (-0.42 * lenScale) : -0.16;

    var roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, cabLen * 0.82), paintMat);
    roof.position.set(0, 1.23, cabZ); roof.castShadow = true;
    bodyGroup.add(roof);

    var roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.40), accentMat);
    roofScoop.position.set(0, 1.30, cabZ + 0.34);
    bodyGroup.add(roofScoop);

    var pillarGeo = new THREE.BoxGeometry(0.09, 0.56, 0.10);
    var pPos = [
      [ 0.68, 0.95, cabZ + cabLen * 0.40, -0.45],
      [-0.68, 0.95, cabZ + cabLen * 0.40, -0.45],
      [ 0.68, 0.96, cabZ - 0.05, 0.0],
      [-0.68, 0.96, cabZ - 0.05, 0.0],
      [ 0.68, 0.95, cabZ - cabLen * 0.42, isHatch ? 0.22 : 0.48],
      [-0.68, 0.95, cabZ - cabLen * 0.42, isHatch ? 0.22 : 0.48]
    ];
    for (var p = 0; p < pPos.length; p++) {
      var pm = new THREE.Mesh(pillarGeo, paintMat);
      pm.position.set(pPos[p][0], pPos[p][1], pPos[p][2]);
      pm.rotation.x = pPos[p][3];
      bodyGroup.add(pm);
    }

    var cageBarGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.24, 6);
    cageBarGeo.rotateZ(Math.PI / 2);
    var cageCross = new THREE.Mesh(cageBarGeo, cageMat);
    cageCross.position.set(0, 1.12, cabZ - 0.30);
    bodyGroup.add(cageCross);

    var seatMat = new THREE.MeshStandardMaterial({ color: 0xb81d24, roughness: 0.85 });
    var seatGeo = new THREE.BoxGeometry(0.42, 0.54, 0.34);
    var seatL = new THREE.Mesh(seatGeo, seatMat); seatL.position.set(0.35, 0.80, cabZ + 0.05);
    var seatR = new THREE.Mesh(seatGeo, seatMat); seatR.position.set(-0.35, 0.80, cabZ + 0.05);
    bodyGroup.add(seatL, seatR);

    var windFront = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.56, 0.05), glassMat);
    windFront.position.set(0, 0.95, cabZ + cabLen * 0.46); windFront.rotation.x = -0.60;
    var windRear = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.52, 0.05), glassMat);
    windRear.position.set(0, 0.95, cabZ - cabLen * 0.46); windRear.rotation.x = isHatch ? 0.26 : 0.54;
    var sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, cabLen * 0.78), glassMat);
    sideGlassL.position.set(0.70, 0.96, cabZ);
    var sideGlassR = sideGlassL.clone(); sideGlassR.position.x = -0.70;
    bodyGroup.add(windFront, windRear, sideGlassL, sideGlassR);

    var mirGeo = new THREE.BoxGeometry(0.20, 0.11, 0.14);
    var mirL = new THREE.Mesh(mirGeo, accentMat); mirL.position.set(0.86, 0.78, cabZ + cabLen * 0.38);
    var mirR = mirL.clone(); mirR.position.x = -0.86;
    parts.leftPanel.add(mirL); parts.rightPanel.add(mirR);

    // --------------------------------------------------------
    // 5. Parte trasera, Luces de Freno + Reversa, Alerón WRC y Escape
    // --------------------------------------------------------
    var rz = -(bodyLen * 0.5);
    var rBump = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.36, 0.38), secMat);
    rBump.position.set(0, 0.30, rz - 0.06); rBump.castShadow = true;
    parts.rearBumper.add(rBump);

    var diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.14, 0.20), carbonMat);
    diffuser.position.set(0, 0.16, rz - 0.20);
    parts.rearBumper.add(diffuser);

    // Luces traseras de freno + halo rojo en frenada
    var brakeMat = new THREE.MeshStandardMaterial({ color: 0x991111, emissive: 0xff1e1e, emissiveIntensity: 0.45 });
    var revMat   = new THREE.MeshStandardMaterial({ color: 0xd0d6de, emissive: 0xffffff, emissiveIntensity: 0.0 });
    if (spec.chassisType === "hatch_focus") {
      var tlL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.08), brakeMat);
      tlL.position.set(0.68, 0.92, rz - 0.04);
      var tlR = tlL.clone(); tlR.position.x = -0.68;
      parts.rearBumper.add(tlL, tlR);
    } else {
      var tlL2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.08), brakeMat);
      tlL2.position.set(0.60, 0.54, rz - 0.10);
      var tlR2 = tlL2.clone(); tlR2.position.x = -0.60;
      parts.rearBumper.add(tlL2, tlR2);
    }
    var revLamp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.10, 0.06), revMat);
    revLamp.position.set(0.32, 0.42, rz - 0.22);
    parts.rearBumper.add(revLamp);

    var brakeGlow = null;

    // Alerón biplano WRC
    var wingY = isHatch ? 1.28 : 1.18;
    var wingZ = isHatch ? (rz + 0.18) : (rz + 0.14);
    var wingTop = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.07, 0.36), paintMat);
    wingTop.position.set(0, wingY, wingZ); wingTop.rotation.x = 0.12; wingTop.castShadow = true;
    var wingMid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.05, 0.24), accentMat);
    wingMid.position.set(0, wingY - 0.14, wingZ + 0.04);
    var endH = isHatch ? 0.32 : 0.46;
    var wingEndL = new THREE.Mesh(new THREE.BoxGeometry(0.06, endH, 0.42), secMat);
    wingEndL.position.set(0.86, wingY - endH * 0.42, wingZ);
    var wingEndR = wingEndL.clone(); wingEndR.position.x = -0.86;
    parts.wing.add(wingTop, wingMid, wingEndL, wingEndR);

    // Faldones rally (mudflaps)
    var flapMat = new THREE.MeshStandardMaterial({ color: spec.colorFlap || 0xd62828, roughness: 0.72 });
    var flapGeo = new THREE.BoxGeometry(0.36, 0.27, 0.04);
    var wfZ = 1.28 * lenScale;
    var flapPos = [
      [0.84, 0.15, wfZ - 0.34], [-0.84, 0.15, wfZ - 0.34],
      [0.84, 0.15, -wfZ - 0.36], [-0.84, 0.15, -wfZ - 0.36]
    ];
    for (var f = 0; f < flapPos.length; f++) {
      var fl = new THREE.Mesh(flapGeo, flapMat);
      fl.position.set(flapPos[f][0], flapPos[f][1], flapPos[f][2]);
      bodyGroup.add(fl);
    }

    // Escape + llama anti-lag
    var exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.30, 10), carbonMat);
    exhaust.rotation.x = Math.PI / 2; exhaust.position.set(-0.52, 0.20, rz - 0.24);
    parts.rearBumper.add(exhaust);

    var flameMat = new THREE.MeshBasicMaterial({ color: 0xff7b14, transparent: true, opacity: 0.92 });
    var flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56, 8), flameMat);
    flame.rotation.x = -Math.PI / 2; flame.position.set(-0.52, 0.20, rz - 0.56);
    flame.visible = false;
    parts.rearBumper.add(flame);

    // --------------------------------------------------------
    // 6. Ruedas 3D Acopladas al Recorrido Real de Suspensión (v2)
    // --------------------------------------------------------
    var Rw = spec.wheelRadius || 0.33;
    var tireGeo  = new THREE.CylinderGeometry(Rw, Rw, 0.27, 20); tireGeo.rotateZ(Math.PI / 2);
    var rimGeo   = new THREE.CylinderGeometry(Rw * 0.66, Rw * 0.66, 0.285, 12); rimGeo.rotateZ(Math.PI / 2);
    var spokeGeo = new THREE.BoxGeometry(0.30, Rw * 1.15, 0.045);
    var discGeo  = new THREE.CylinderGeometry(Rw * 0.58, Rw * 0.58, 0.04, 14); discGeo.rotateZ(Math.PI / 2);
    var calGeo   = new THREE.BoxGeometry(0.08, 0.14, 0.09);

    var wheelVisuals = {};
    var wKeys = ["fl", "fr", "rl", "rr"];
    for (var w = 0; w < wKeys.length; w++) {
      var k = wKeys[w];
      var isLeft = (k === "fl" || k === "rl");
      var pivot = new THREE.Group();
      var cal = new THREE.Mesh(calGeo, caliperMat);
      cal.position.set(isLeft ? -0.06 : 0.06, 0.05, -0.10);
      pivot.add(cal);

      var spin = new THREE.Group();
      var tire = new THREE.Mesh(tireGeo, tireMat); tire.castShadow = true;
      var rim  = new THREE.Mesh(rimGeo, rimMat);
      var disc = new THREE.Mesh(discGeo, discMat);
      disc.position.x = isLeft ? -0.06 : 0.06;
      spin.add(tire, rim, disc);
      for (var sp = 0; sp < 3; sp++) {
        var spoke = new THREE.Mesh(spokeGeo, rimMat);
        spoke.rotation.x = (sp * Math.PI) / 3;
        spin.add(spoke);
      }
      pivot.add(spin);
      chassisGroup.add(pivot);
      wheelVisuals[k] = { pivot: pivot, spin: spin, isLeft: isLeft };
    }

    // --------------------------------------------------------
    // 7. Humo de motor dañado (< 55% salud)
    // --------------------------------------------------------
    var smokePool = [];
    var smokeGeo = new THREE.SphereGeometry(0.22, 6, 5);
    for (var sm = 0; sm < 16; sm++) {
      var smMat = new THREE.MeshBasicMaterial({ color: 0x3a3d42, transparent: true, opacity: 0, depthWrite: false });
      var smMesh = new THREE.Mesh(smokeGeo, smMat);
      smMesh.visible = false;
      bodyGroup.add(smMesh);
      smokePool.push({ mesh: smMesh, life: 0, maxLife: 0.8 });
    }
    var smokeIdx = 0, smokeTimer = 0, brakeHeat = 0;
    var lightPodOn = false;
    var frontDamageNorm = 0;
    var dmgSnap = { engine: 100, zones: { front: 0, rear: 0, left: 0, right: 0 } };

    function updateLightIntensities() {
      var lBroken = frontDamageNorm > 0.58;
      var rBroken = frontDamageNorm > 0.82;
      headMatL.emissiveIntensity = lBroken ? 0.05 : (lightPodOn ? 2.6 : 1.5);
      headMatR.emissiveIntensity = rBroken ? 0.05 : (lightPodOn ? 2.6 : 1.5);
      podLampMat.emissiveIntensity = lightPodOn ? 3.2 : 0.25;

      var lampScale = (lBroken && rBroken) ? 0.35 : (lBroken ? 0.72 : 1.0);
      mainSpot.intensity = lightPodOn ? (3.2 * lampScale) : 0.0;
      lowBeamGlow.intensity = lightPodOn ? (1.4 * lampScale) : 0.0;
    }

    function setLightPod(enabled) {
      lightPodOn = !!enabled;
      podGroup.visible = lightPodOn;
      updateLightIntensities();
    }

    function applyDamageVisuals(dmg) {
      dmgSnap = dmg;
      var fD = Math.min(1, dmg.zones.front / 100);
      var rD = Math.min(1, dmg.zones.rear / 100);
      var lD = Math.min(1, dmg.zones.left / 100);
      var rtD = Math.min(1, dmg.zones.right / 100);
      frontDamageNorm = fD;

      parts.frontBumper.position.set(fD * 0.06, -fD * 0.07, -fD * 0.14);
      parts.frontBumper.rotation.set(fD * 0.08, fD * 0.05, -fD * 0.07);
      parts.hood.position.set(0, fD * 0.07, -fD * 0.04);
      parts.hood.rotation.set(-fD * 0.14, 0, fD * 0.04);

      parts.rearBumper.position.set(-rD * 0.05, -rD * 0.06, rD * 0.12);
      parts.rearBumper.rotation.set(-rD * 0.06, 0, rD * 0.06);
      if (rD > 0.82) parts.wing.visible = false;
      else { parts.wing.visible = true; parts.wing.rotation.z = rD * 0.14; }

      parts.leftPanel.position.x = -lD * 0.07;
      parts.rightPanel.position.x = rtD * 0.07;
      updateLightIntensities();
    }

    function resetVisualDamage() {
      parts.frontBumper.position.set(0, 0, 0); parts.frontBumper.rotation.set(0, 0, 0);
      parts.hood.position.set(0, 0, 0); parts.hood.rotation.set(0, 0, 0);
      parts.rearBumper.position.set(0, 0, 0); parts.rearBumper.rotation.set(0, 0, 0);
      parts.wing.visible = true; parts.wing.rotation.set(0, 0, 0);
      parts.leftPanel.position.set(0, 0, 0); parts.rightPanel.position.set(0, 0, 0);
      frontDamageNorm = 0;
      dmgSnap = { engine: 100, zones: { front: 0, rear: 0, left: 0, right: 0 } };
      updateLightIntensities();
    }

    return {
      root: root,
      chassisGroup: chassisGroup,
      bodyGroup: bodyGroup,
      spec: spec,
      setLightPod: setLightPod,
      isLightPodOn: function () { return lightPodOn; },
      applyDamageVisuals: applyDamageVisuals,
      resetVisualDamage: resetVisualDamage,

      updateVisuals: function (phys, input) {
        chassisGroup.position.copy(phys.pos);
        chassisGroup.quaternion.copy(phys.quat);

        var restLen = phys.spec.suspRestLen + (phys.setup.rideOffset || 0);
        var maxTravel = phys.spec.suspMaxTravel;

        for (var i = 0; i < phys.wheels.length; i++) {
          var w = phys.wheels[i];
          var vis = wheelVisuals[w.key];
          if (!vis) continue;
          var hubOffsetY = w.localAttach.y - (restLen - Math.min(w.compression, maxTravel));
          vis.pivot.position.set(w.localAttach.x, hubOffsetY, w.localAttach.z);
          vis.pivot.rotation.y = w.steerAngle;
          // Inclinación visual (camber dañado) si esa rueda sufrió golpe fuerte de suspensión
          var camberBend = (1.0 - (w.suspHealth || 1.0)) * 0.28 * (vis.isLeft ? 1 : -1);
          vis.pivot.rotation.z = camberBend;
          vis.spin.rotation.x = w.spinAngle;
        }

        // Luces de freno + reversa + discos incandescentes
        var braking = input.brake > 0.1 || input.handbrake > 0.1;
        brakeMat.emissiveIntensity = braking ? 2.8 : (lightPodOn ? 0.85 : 0.40);
        if (brakeGlow) brakeGlow.intensity = braking ? 1.8 : (lightPodOn ? 0.45 : 0.0);
        revMat.emissiveIntensity = (phys.gear === -1) ? 2.2 : 0.0;

        if (input.brake > 0.25 && phys.speedKmh > 42) brakeHeat = Math.min(1, brakeHeat + 0.045);
        else brakeHeat = Math.max(0, brakeHeat - 0.015);
        discMat.emissiveIntensity = brakeHeat * 1.9;

        // Backfire anti-lag
        flame.visible = phys.backfireTimer > 0;
        if (flame.visible) {
          var s = 0.75 + Math.random() * 0.8;
          flame.scale.set(s, s, s);
          flameMat.color.setHex(Math.random() > 0.4 ? 0xff7b14 : 0x55aaff);
        }

        // Humo de motor dañado
        var engHp = dmgSnap.engine !== undefined ? dmgSnap.engine : 100;
        if (engHp < 55) {
          smokeTimer += 0.016;
          if (smokeTimer > (engHp < 28 ? 0.05 : 0.11)) {
            smokeTimer = 0;
            var smP = smokePool[smokeIdx];
            smokeIdx = (smokeIdx + 1) % smokePool.length;
            smP.mesh.position.set((Math.random() - 0.5) * 0.5, 0.85, 1.35 * lenScale);
            smP.mesh.scale.setScalar(0.5);
            smP.mesh.material.color.setHex(engHp < 28 ? 0x1d1f24 : 0xb8c0ca);
            smP.mesh.material.opacity = 0.55;
            smP.mesh.visible = true;
            smP.life = 0.001;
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
        if (lowBeamGlow.intensity > 0.02 && window.CMR.LightPool && window.CMR.LightPool.request) {
          _cbLpTmp.copy(lowBeamGlow.position).applyQuaternion(phys.quat).add(phys.pos);
          window.CMR.LightPool.request(10, _cbLpTmp.x, _cbLpTmp.y, _cbLpTmp.z, lowBeamGlow.color, lowBeamGlow.intensity, lowBeamGlow.distance, lowBeamGlow.decay);
        }
      },

      cleanDirt: function () {},
      dispose: function (scene) { scene.remove(root); }
    };
  }

  window.CMR.CarBuilder = { create: createDetailedWrcCar };
})();
