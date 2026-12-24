/* ==========================================================
   CMR 04 PRO v2 — Sistema de Huellas de Neumáticos (Skidmarks)
   Continuas en 1 SOLO Draw Call (BufferGeometry + VertexColors)
   - Soporta hasta 1.200 segmentos de rodada/derrape simultáneos
     en 1 solo Draw Call (adiós 480 meshes separados -> más FPS!).
   - Colores diferenciados por superficie:
     * ASFALTO: goma negra intensa al derrapar o frenar fuerte.
     * GRAVA:   surco marrón oscuro al traccionar/cruzar el auto.
     * NIEVE:   rodada azul-gris marcada continuamente en pista.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var sceneRef = null;
  var MAX_QUADS = 1200;
  var skidMesh = null;
  var posArr = null;
  var colArr = null;
  var quadCursor = 0;

  var prevContact = [
    { valid: false, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, cx: 0, cz: 0 },
    { valid: false, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, cx: 0, cz: 0 },
    { valid: false, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, cx: 0, cz: 0 },
    { valid: false, lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, cx: 0, cz: 0 }
  ];

  function initSkidRibbon(scene) {
    sceneRef = scene;
    var verts = MAX_QUADS * 6;
    posArr = new Float32Array(verts * 3);
    colArr = new Float32Array(verts * 3);

    // Inicializar fuera de vista
    for (var i = 0; i < verts; i++) {
      posArr[i * 3 + 1] = -9999;
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colArr, 3));

    var mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      side: THREE.DoubleSide
    });

    skidMesh = new THREE.Mesh(geo, mat);
    skidMesh.name = "DynamicSkidmarksRibbon";
    skidMesh.frustumCulled = false;
    skidMesh.renderOrder = 4;
    scene.add(skidMesh);
  }

  function pushSkidQuad(aL, aR, bL, bR, r, g, b) {
    var base = quadCursor * 18; // 6 vértices * 3 floats
    quadCursor = (quadCursor + 1) % MAX_QUADS;

    // Triángulo 1: aL, aR, bL
    posArr[base + 0] = aL[0]; posArr[base + 1] = aL[1]; posArr[base + 2] = aL[2];
    posArr[base + 3] = aR[0]; posArr[base + 4] = aR[1]; posArr[base + 5] = aR[2];
    posArr[base + 6] = bL[0]; posArr[base + 7] = bL[1]; posArr[base + 8] = bL[2];

    // Triángulo 2: aR, bR, bL
    posArr[base + 9]  = aR[0]; posArr[base + 10] = aR[1]; posArr[base + 11] = aR[2];
    posArr[base + 12] = bR[0]; posArr[base + 13] = bR[1]; posArr[base + 14] = bR[2];
    posArr[base + 15] = bL[0]; posArr[base + 16] = bL[1]; posArr[base + 17] = bL[2];

    for (var k = 0; k < 6; k++) {
      colArr[base + k * 3]     = r;
      colArr[base + k * 3 + 1] = g;
      colArr[base + k * 3 + 2] = b;
    }
  }

  function clearSkids() {
    if (posArr) {
      for (var i = 0; i < MAX_QUADS * 6; i++) posArr[i * 3 + 1] = -9999;
      if (skidMesh) skidMesh.geometry.attributes.position.needsUpdate = true;
    }
    quadCursor = 0;
    for (var w = 0; w < 4; w++) prevContact[w].valid = false;
  }

  function onFrame(payload) {
    if (!skidMesh || !payload || !payload.physics) return;
    var phys = payload.physics;
    var input = payload.input;
    var dirty = false;

    var sinH = Math.sin(phys.heading), cosH = Math.cos(phys.heading);
    var rightX = cosH, rightZ = -sinH;
    var slipDeg = Math.abs(phys.slipAngleDeg || 0);
    var tireHW = (phys.spec && phys.spec.chassisType === "raid_mpr10") ? 0.19 : 0.155;

    for (var i = 0; i < phys.wheels.length; i++) {
      var w = phys.wheels[i];
      var pc = prevContact[i];

      if (!w.contact || !w.surface || phys.speedKmh < 8 || phys.inFord) {
        pc.valid = false;
        continue;
      }

      var surfId = phys.inBridge ? "tarmac" : w.surface.id;
      var brakingHard = (input.brake > 0.60 && phys.speedKmh > 26);
      var hbSlide = (!w.isFront && input.handbrake > 0.14);
      var drifting = (slipDeg > 7.5 || (w.combinedSlip || 0) > 0.24);
      var accelSpin = (input.throttle > 0.72 && (surfId === "gravel" || surfId === "snow") && phys.speedKmh < 110);

      var shouldMark = (surfId === "snow") || drifting || brakingHard || hbSlide || accelSpin;
      if (!shouldMark) {
        pc.valid = false;
        continue;
      }

      var cx = w.worldContact.x;
      var cy = w.worldContact.y + 0.068;
      var cz = w.worldContact.z;

      var lx = cx - rightX * tireHW, lz = cz - rightZ * tireHW;
      var rx = cx + rightX * tireHW, rz = cz + rightZ * tireHW;

      if (!pc.valid) {
        pc.valid = true;
        pc.lx = lx; pc.ly = cy; pc.lz = lz;
        pc.rx = rx; pc.ry = cy; pc.rz = rz;
        pc.cx = cx; pc.cz = cz;
        continue;
      }

      var dist = Math.hypot(cx - pc.cx, cz - pc.cz);
      if (dist > 6.5) {
        // Evitar líneas estiradas si se teletransportó o reseteó el auto
        pc.valid = false;
        continue;
      }
      if (dist < 0.55) continue;

      // Color realista según superficie y grado de deslizamiento
      var r = 0.07, g = 0.07, b = 0.08; // Goma negra en asfalto
      if (surfId === "gravel") {
        r = 0.27; g = 0.18; b = 0.10;   // Surco marrón oscuro en grava
      } else if (surfId === "grass") {
        r = 0.22; g = 0.20; b = 0.10;   // Barro/pasto removido
      } else if (surfId === "snow") {
        r = 0.50; g = 0.62; b = 0.75;   // Rodada azul-gris marcada en la nieve
      }

      pushSkidQuad(
        [pc.lx, pc.ly, pc.lz], [pc.rx, pc.ry, pc.rz],
        [lx, cy, lz], [rx, cy, rz],
        r, g, b
      );
      dirty = true;

      pc.lx = lx; pc.ly = cy; pc.lz = lz;
      pc.rx = rx; pc.ry = cy; pc.rz = rz;
      pc.cx = cx; pc.cz = cz;
    }

    if (dirty) {
      skidMesh.geometry.attributes.position.needsUpdate = true;
      skidMesh.geometry.attributes.color.needsUpdate = true;
    }
  }

  window.CMR.ParticleSystem = { clearSkids: clearSkids, burstImpact: function () {} };

  window.CMR.Events.on("engine:ready", function (ctx) { initSkidRibbon(ctx.scene); });
  window.CMR.Events.on("engine:frame", onFrame);
  window.CMR.Events.on("stage:loaded", clearSkids);
  window.CMR.Events.on("input:resetCar", clearSkids);
})();
