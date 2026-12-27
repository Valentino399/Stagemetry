/* ==========================================================
   CMR 04 PRO v2 — Auto WRC Base 3D Acoplado 1:1 a la Física 6-DOF
   Cada rueda se posiciona exactamente en su hub físico real
   (recorrido real de suspensión en milímetros) y el chasis sigue
   directamente el Quaternion 3D del cuerpo rígido.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function createBaseWrcCar(spec) {
    spec = spec || window.CMR.Config.DEFAULT_CAR_SPEC;

    // Grupo del chasis (sigue phys.pos y phys.quat exactamente)
    var root = new THREE.Group();
    var chassisGroup = new THREE.Group();
    root.add(chassisGroup);

    var paintMat  = new THREE.MeshStandardMaterial({ color: spec.colorPrimary || 0xf4f6f9, roughness: 0.25, metalness: 0.42 });
    var secMat    = new THREE.MeshStandardMaterial({ color: spec.colorSecondary || 0x0d4ea6, roughness: 0.30, metalness: 0.35 });
    var accentMat = new THREE.MeshStandardMaterial({ color: spec.colorAccent || 0x22b8cf, roughness: 0.32, metalness: 0.30 });
    var darkMat   = new THREE.MeshStandardMaterial({ color: 0x16191f, roughness: 0.72, metalness: 0.25 });
    var glassMat  = new THREE.MeshStandardMaterial({ color: 0x121b28, roughness: 0.10, metalness: 0.85, transparent: true, opacity: 0.82 });
    var rimMat    = new THREE.MeshStandardMaterial({ color: 0xe6e9ef, roughness: 0.30, metalness: 0.72 });
    var tireMat   = new THREE.MeshStandardMaterial({ color: 0x191b1e, roughness: 0.94, metalness: 0.04 });

    // Nota: el origen local (0,0,0) del chasis ES el Centro de Gravedad (CG) real.
    // Los bloques de carrocería están posicionados respecto al CG.
    var lowerShape = new THREE.Shape();
    lowerShape.moveTo(-2.06, -0.18); lowerShape.lineTo(-2.08, 0.24); lowerShape.lineTo(-1.15, 0.30);
    lowerShape.lineTo(0.85, 0.30); lowerShape.lineTo(1.85, 0.18); lowerShape.lineTo(2.10, 0.04);
    lowerShape.lineTo(2.04, -0.18); lowerShape.closePath();
    var lowerGeo = new THREE.ExtrudeGeometry(lowerShape, { depth: 1.66, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2 });
    lowerGeo.translate(0, 0, -0.83); lowerGeo.rotateY(-Math.PI / 2);
    var lower = new THREE.Mesh(lowerGeo, paintMat);
    lower.castShadow = true; lower.receiveShadow = true;
    chassisGroup.add(lower);

    var frontBump = new THREE.Mesh(new THREE.BoxGeometry(1.80, 0.34, 0.44), secMat);
    frontBump.position.set(0, -0.05, 2.02);
    frontBump.castShadow = true;
    chassisGroup.add(frontBump);

    var splitter = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.06, 0.48), darkMat);
    splitter.position.set(0, -0.22, 2.06);
    chassisGroup.add(splitter);

    var hood = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.12, 1.38), paintMat);
    hood.position.set(0, 0.34, 1.28);
    hood.rotation.x = 0.07;
    hood.castShadow = true;
    chassisGroup.add(hood);

    var cabin = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.54, 2.05), paintMat);
    cabin.position.set(0, 0.58, -0.34);
    cabin.castShadow = true;
    chassisGroup.add(cabin);

    var windF = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 0.06), glassMat);
    windF.position.set(0, 0.56, 0.74);
    windF.rotation.x = -0.58;
    chassisGroup.add(windF);

    var windR = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.48, 0.06), glassMat);
    windR.position.set(0, 0.56, -1.42);
    windR.rotation.x = 0.28;
    chassisGroup.add(windR);

    var sideG = new THREE.Mesh(new THREE.BoxGeometry(1.47, 0.36, 1.72), glassMat);
    sideG.position.set(0, 0.59, -0.34);
    chassisGroup.add(sideG);

    var roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.40), accentMat);
    roofScoop.position.set(0, 0.88, 0.05);
    chassisGroup.add(roofScoop);

    // Franja lateral deportiva
    var stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.18, 3.65), secMat);
    stripeL.position.set(0.90, 0.05, -0.05);
    var stripeR = stripeL.clone(); stripeR.position.x = -0.90;
    chassisGroup.add(stripeL, stripeR);

    // Alerón WRC trasero
    var wingTop = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.07, 0.36), secMat);
    wingTop.position.set(0, 0.90, -1.92);
    wingTop.rotation.x = 0.12;
    wingTop.castShadow = true;
    var wEndL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.42), accentMat);
    wEndL.position.set(0.86, 0.74, -1.92);
    var wEndR = wEndL.clone(); wEndR.position.x = -0.86;
    chassisGroup.add(wingTop, wEndL, wEndR);

    // Faros y luces de freno
    var headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff5d6, emissiveIntensity: 1.5 });
    var hlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), headMat);
    hlL.position.set(0.62, 0.14, 2.24);
    var hlR = hlL.clone(); hlR.position.x = -0.62;
    chassisGroup.add(hlL, hlR);

    var brakeMat = new THREE.MeshStandardMaterial({ color: 0x991111, emissive: 0xff1e1e, emissiveIntensity: 0.35 });
    var tlL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.08), brakeMat);
    tlL.position.set(0.68, 0.56, -2.12);
    var tlR = tlL.clone(); tlR.position.x = -0.68;
    chassisGroup.add(tlL, tlR);

    // Llama de escape anti-lag
    var flameMat = new THREE.MeshBasicMaterial({ color: 0xff8214, transparent: true, opacity: 0.9 });
    var flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 8), flameMat);
    flame.rotation.x = -Math.PI / 2;
    flame.position.set(-0.52, -0.14, -2.42);
    flame.visible = false;
    chassisGroup.add(flame);

    // Ruedas 3D independientes acopladas al recorrido real en mm de cada suspensión
    var Rw = spec.wheelRadius || 0.33;
    var tireGeo = new THREE.CylinderGeometry(Rw, Rw, 0.27, 20);
    tireGeo.rotateZ(Math.PI / 2);
    var rimGeo = new THREE.CylinderGeometry(Rw * 0.65, Rw * 0.65, 0.285, 12);
    rimGeo.rotateZ(Math.PI / 2);
    var spokeGeo = new THREE.BoxGeometry(0.30, Rw * 1.15, 0.045);

    var wheelVisuals = {};
    var keys = ["fl", "fr", "rl", "rr"];
    for (var i = 0; i < keys.length; i++) {
      var pivot = new THREE.Group();
      var spin = new THREE.Group();
      var tire = new THREE.Mesh(tireGeo, tireMat); tire.castShadow = true;
      var rim = new THREE.Mesh(rimGeo, rimMat);
      spin.add(tire, rim);
      for (var sp = 0; sp < 3; sp++) {
        var spoke = new THREE.Mesh(spokeGeo, rimMat);
        spoke.rotation.x = (sp * Math.PI) / 3;
        spin.add(spoke);
      }
      pivot.add(spin);
      chassisGroup.add(pivot);
      wheelVisuals[keys[i]] = { pivot: pivot, spin: spin };
    }

    return {
      root: root,
      chassisGroup: chassisGroup,
      updateVisuals: function (phys, input) {
        // Posición y orientación 6-DOF exactas del cuerpo rígido
        chassisGroup.position.copy(phys.pos);
        chassisGroup.quaternion.copy(phys.quat);

        var restLen = phys.spec.suspRestLen + (phys.setup.rideOffset || 0);
        var maxTravel = phys.spec.suspMaxTravel;

        for (var i = 0; i < phys.wheels.length; i++) {
          var w = phys.wheels[i];
          var vis = wheelVisuals[w.key];
          if (!vis) continue;
          // Posición exacta en espacio local del chasis según la compresión real del resorte
          var hubOffsetY = w.localAttach.y - (restLen - Math.min(w.compression, maxTravel));
          vis.pivot.position.set(w.localAttach.x, hubOffsetY, w.localAttach.z);
          vis.pivot.rotation.y = w.steerAngle;
          vis.spin.rotation.x = w.spinAngle;
        }

        brakeMat.emissiveIntensity = (input.brake > 0.1 || input.handbrake > 0.1) ? 2.6 : 0.35;
        flame.visible = phys.backfireTimer > 0;
        if (flame.visible) flame.scale.setScalar(0.75 + Math.random() * 0.7);
      },
      dispose: function (scene) { scene.remove(root); }
    };
  }

  window.CMR.BaseCarVisual = { create: createBaseWrcCar };
})();
