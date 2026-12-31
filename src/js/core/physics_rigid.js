/* ==========================================================
   CMR 04 PRO v2.3 — Motor Físico "Colin McRae 04" a 240 Hz
   Híbrido Simcade de alta precisión:
   1. Suspensión 4 ruedas 3D real (resortes, amortiguadores asimétricos,
      barras estabilizadoras y tope progresivo). Cero micro-rebotes.
   2. Anti-vuelco estructural en pista: el centro de rolido bajo produce
      inclinación lateral realista (3°-6°), imposible volcar por doblar.
      Solo permite vuelco si aterrizás muy torcido tras un salto fuerte.
   3. Dinámica horizontal estilo CMR 04: giro ágil y directo en teclado,
      derrape progresivo en grava/nieve, freno de mano limpio en horquillas,
      caja automática por velocidad real y tracción AWD imparable en subidas.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  function clamp(v, lo, hi) { return v < lo ? lo : (v > hi ? hi : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var _v0 = new THREE.Vector3();
  var _v1 = new THREE.Vector3();
  var _v2 = new THREE.Vector3();
  var _fwd = new THREE.Vector3();
  var _up = new THREE.Vector3();
  var _left = new THREE.Vector3();
  var _groundN = new THREE.Vector3();
  var _euler = new THREE.Euler(0, 0, 0, "YXZ");
  var _targetQuat = new THREE.Quaternion();
  var _flatQuat = new THREE.Quaternion();

  function createWheelState(key, x, y, z, isFront) {
    return {
      key: key,
      localAttach: new THREE.Vector3(x, y, z),
      isFront: isFront,
      omega: 0,
      spinAngle: 0,
      steerAngle: 0,
      compression: 0.12,
      prevCompression: 0.12,
      compressionRatio: 0.35,
      contact: true,
      normalLoad: 3000,
      fx: 0, fy: 0,
      slipRatio: 0, slipAngle: 0, combinedSlip: 0,
      surface: null,
      worldHub: new THREE.Vector3(),
      worldContact: new THREE.Vector3(),
      groundNormal: new THREE.Vector3(0, 1, 0),
      suspHealth: 1.0,
      gripHealth: 1.0,
      detached: false
    };
  }

  function RallyRigidPhysics(spec, opts) {
    this.silentEvents = !!(opts && opts.silentEvents);
    var baseSp = (window.CMR.Config && (window.CMR.Config.BASE_CAR_SPEC || window.CMR.Config.DEFAULT_CAR_SPEC)) || {};
    var defSp = (window.CMR.Config && window.CMR.Config.DEFAULT_CAR_SPEC) || {};
    this.spec = Object.assign({}, baseSp, spec ? spec : defSp);
    this.setup = {
      springMultFront: 1.0,
      springMultRear: 1.0,
      damperMult: 1.0,
      arbMult: 1.0,
      rideOffset: 0.0,
      gearScale: 1.0,
      brakeBiasFront: this.spec.brakeBiasFront,
      centerDiffRearBias: this.spec.centerDiffRearBias,
      lsdLocking: this.spec.lsdLocking,
      steerMult: 1.0
    };
    this.damageMult = { engine: 1.0, turbo: 1.0, steering: 1.0, brakes: 1.0, steeringBias: 0.0, transmission: 1.0, overheat: 1.0 };
    this.transmission = "AUTO";
    this.handlingMode = "PRO"; // "PRO" (CMR 04 equilibrado) | "SIM" (cola más suelta)
    this.absEnabled = false;
    this.colliderQuery = null;

    this._initWheels();
    this.reset(0, 0, 0, 0);
  }

  RallyRigidPhysics.prototype._initWheels = function () {
    var hw = (this.spec.trackWidth || 1.76) * 0.5;
    var hb = (this.spec.wheelbase || 2.58) * 0.5;
    var ay = this.spec.suspAttachY !== undefined ? this.spec.suspAttachY : -0.02;

    this.wheels = [
      createWheelState("fl",  hw, ay,  hb, true),
      createWheelState("fr", -hw, ay,  hb, true),
      createWheelState("rl",  hw, ay, -hb, false),
      createWheelState("rr", -hw, ay, -hb, false)
    ];
    this.wheelMap = {
      fl: this.wheels[0], fr: this.wheels[1],
      rl: this.wheels[2], rr: this.wheels[3]
    };
  };

  RallyRigidPhysics.prototype.setSpec = function (newSpec) {
    var baseSp = (window.CMR.Config && (window.CMR.Config.BASE_CAR_SPEC || window.CMR.Config.DEFAULT_CAR_SPEC)) || {};
    this.spec = Object.assign({}, baseSp, newSpec || {});
    this.setup.brakeBiasFront = (this.spec.brakeBiasFront !== undefined) ? this.spec.brakeBiasFront : 0.62;
    this.setup.centerDiffRearBias = (this.spec.centerDiffRearBias !== undefined) ? this.spec.centerDiffRearBias : 0.52;
    this.setup.lsdLocking = (this.spec.lsdLocking !== undefined) ? this.spec.lsdLocking : 0.55;
    this._initWheels();
  };

  RallyRigidPhysics.prototype.setSetup = function (partial) { Object.assign(this.setup, partial || {}); };
  RallyRigidPhysics.prototype.setColliderQuery = function (fn) { this.colliderQuery = fn; };
  RallyRigidPhysics.prototype._emit = function (name, data) { if (!this.silentEvents && window.CMR && window.CMR.Events) window.CMR.Events.emit(name, data); };

  RallyRigidPhysics.prototype.reset = function (x, y, z, heading) {
    var sRest = isFinite(this.spec.suspRestLen) ? this.spec.suspRestLen : 0.52;
    var sRw   = isFinite(this.spec.wheelRadius) ? this.spec.wheelRadius : 0.33;
    var sAttY = isFinite(this.spec.suspAttachY) ? this.spec.suspAttachY : -0.02;
    var restHeight = (sRest - 0.12) + sRw - sAttY;
    if (!isFinite(restHeight)) restHeight = 0.75;
    this.pos = new THREE.Vector3(isFinite(x) ? x : 0, (isFinite(y) ? y : 0) + restHeight, isFinite(z) ? z : 0);
    this.vel = new THREE.Vector3(0, 0, 0);
    this.angVel = new THREE.Vector3(0, 0, 0);

    this.heading = heading || 0;
    this.pitch = 0;
    this.roll = 0;
    this.yawRate = 0;
    this.pitchRate = 0;
    this.rollRate = 0;
    this.quat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, this.heading, 0, "YXZ"));

    this.gear = 1;
    this.rpm = isFinite(this.spec.idleRpm) ? this.spec.idleRpm : 1150;
    this.turboBar = 0;
    this.shiftCooldown = 0;
    this.backfireTimer = 0;
    this.prevThrottleInput = 0;
    this.backfireCooldown = 0;

    this.groundedCount = 4;
    this.grounded = true;
    this.airTime = 0;
    this.isFlipped = false;
    this.flipTimer = 0;
    this.surface = window.CMR.Config.SURFACES.gravel;
    this.speedMs = 0;
    this.speedKmh = 0;
    this.forwardSpeed = 0;
    this.lateralSpeed = 0;
    this.slipAngleDeg = 0;
    this.gLon = 0;
    this.gLat = 0;
    this.steerAngle = 0;
    this.isDrifting = false;
    this.inBridge = false;
    this.inFord = false;
    this.fordDepth = 0;
    this.inPuddle = false;
    this.puddleDepth = 0;
    this.puddleType = null;
    this.impactCooldown = 0;
    this.landingSettleTimer = 0;
    this.onIce = false;
    this.loadGripFactor = 1.0;
    this.effSurf = {
      muLon: this.surface.muLon,
      muLat: this.surface.muLat,
      latStiffness: this.surface.latStiffness,
      driftLatStiff: this.surface.driftLatStiff,
      turnAgility: this.surface.turnAgility,
      rollingResistance: this.surface.rollingResistance
    };
    this.prevVel = new THREE.Vector3();
    this.bumpDist = 0;

    for (var i = 0; i < this.wheels.length; i++) {
      var w = this.wheels[i];
      w.omega = 0; w.spinAngle = 0; w.steerAngle = 0;
      w.compression = 0.12; w.prevCompression = 0.12; w.compressionRatio = 0.35;
      w.contact = true;
      w.normalLoad = (this.spec.mass * window.CMR.Config.GRAVITY) * 0.25;
      w.fx = 0; w.fy = 0;
      w.slipRatio = 0; w.slipAngle = 0; w.combinedSlip = 0;
      w.surface = this.surface;
      w.prevSurfaceId = this.surface.id;
      w.microRipple = 0;
    }
  };

  // Relación cerrada de caja secuencial WRC de 6 marchas calibrada a la punta real de CADA vehículo
  // Garantiza que en rectas y tramos rápidos el auto pase limpiamente por 1ra -> 2da -> 3ra -> 4ta -> 5ta -> 6ta!
  var GEAR_SPREADS = {
    6: [0.27, 0.41, 0.56, 0.71, 0.86, 1.00],
    7: [0.24, 0.36, 0.48, 0.61, 0.74, 0.87, 1.00],
    8: [0.21, 0.32, 0.43, 0.54, 0.65, 0.77, 0.88, 1.00]
  };
  var GEAR_FORCE_SCALES = {
    6: [1.42, 1.08, 0.84, 0.66, 0.52, 0.42],
    7: [1.45, 1.12, 0.89, 0.72, 0.58, 0.47, 0.39],
    8: [1.48, 1.15, 0.92, 0.75, 0.62, 0.51, 0.43, 0.36]
  };
  RallyRigidPhysics.prototype.getMaxGears = function () {
    var mg = (this.spec && this.spec.maxGears) ? Math.round(this.spec.maxGears) : 6;
    return clamp(mg, 6, 8);
  };
  RallyRigidPhysics.prototype.getEffectiveGearRatio = function (gearNum) {
    var spec = this.spec;
    var setupScale = this.setup.gearScale || 1.0;
    var fd = spec.finalDrive || 4.12;
    if (gearNum === -1) {
      return Math.abs(spec.gearRatios[0] || 3.35) * setupScale;
    }
    var maxG = this.getMaxGears();
    var spread = GEAR_SPREADS[maxG] || GEAR_SPREADS[6];
    var g = clamp(Math.round(gearNum || 1), 1, maxG);
    var vRedTopMs = ((spec.topSpeedKmh || 195) * 1.12) / 3.6;
    var vGearRedMs = (vRedTopMs * spread[g - 1]) / setupScale;
    var omegaRed = vGearRedMs / Math.max(0.22, spec.wheelRadius || 0.33);
    var totalRatio = (spec.redlineRpm || 7800) / Math.max(1e-4, omegaRed * (60 / (2 * Math.PI)));
    return totalRatio / fd;
  };

  RallyRigidPhysics.prototype.shiftUp = function () {
    if (this.gear < this.getMaxGears()) {
      this.gear = (this.gear === -1) ? 1 : this.gear + 1;
      this.shiftCooldown = 0.088;
      this.turboBar *= 0.62;
      // Breve corte de encendido secuencial con chispa/pop en escape al subir marcha a fondo!
      if (this.rpm > (this.spec.redlineRpm * 0.76)) {
        this.backfireTimer = 0.11;
      }
      this._emit("physics:shift", { gear: this.gear, dir: 1, rpm: this.rpm });
    }
  };

  RallyRigidPhysics.prototype.shiftDown = function () {
    if (this.gear > 1) {
      this.gear -= 1;
      this.shiftCooldown = 0.092;
      // Golpe de gas automático (rev-match) + petardeo Anti-Lag pronunciado al reducir marchas!
      this.backfireTimer = (this.rpm > 3200) ? 0.25 : 0.16;
      this._emit("physics:shift", { gear: this.gear, dir: -1, rpm: this.rpm });
      if (this.rpm > 2600) {
        this._emit("physics:backfire", { rpm: this.rpm, downshift: true });
      }
    } else if (this.gear === 1 && this.forwardSpeed < 2.5) {
      this.gear = -1;
      this.shiftCooldown = 0.14;
      this._emit("physics:shift", { gear: this.gear, dir: -1, rpm: this.rpm });
    }
  };

  // Impulso externo limpio para colisiones con árboles, rocas, guardarrails (Parte 2)
  RallyRigidPhysics.prototype.applyImpulseAtPoint = function (impulseWorld, pointWorld) {
    var invMass = 1 / this.spec.mass;
    this.vel.addScaledVector(impulseWorld, invMass);

    // Calcular torque de giro (yaw) realista según de qué lado pegó el choque
    var rx = pointWorld.x - this.pos.x;
    var rz = pointWorld.z - this.pos.z;
    var yawImp = rz * impulseWorld.x - rx * impulseWorld.z;
    this.yawRate += clamp(yawImp / this.spec.inertia[1], -3.2, 3.2);
  };

  RallyRigidPhysics.prototype.step = function (dt, input, trackQuery) {
    var spec = this.spec;
    var cfg = window.CMR.Config;
    var mass = (spec.mass || 1230) + (spec.bopMassDelta || 0);
    var Rw = spec.wheelRadius;
    var isSim = (this.handlingMode === "SIM");

    this.prevVel.copy(this.vel);

    // Orientación horizontal limpia del chasis
    var sinH = Math.sin(this.heading);
    var cosH = Math.cos(this.heading);
    var fwdX = sinH, fwdZ = cosH;
    var leftX = cosH, leftZ = -sinH;

    var vFwd = this.vel.x * fwdX + this.vel.z * fwdZ;
    var vLeft = this.vel.x * leftX + this.vel.z * leftZ;
    this.forwardSpeed = vFwd;
    this.lateralSpeed = -vLeft;
    this.speedMs = Math.hypot(this.vel.x, this.vel.z);
    this.speedKmh = this.speedMs * 3.6;
    this.bumpDist += this.speedMs * dt;

    if (this.shiftCooldown > 0) this.shiftCooldown -= dt;
    if (this.backfireTimer > 0) this.backfireTimer -= dt;
    if (this.backfireCooldown > 0) this.backfireCooldown -= dt;
    if (this.impactCooldown > 0) this.impactCooldown -= dt;
    if (this.landingSettleTimer > 0) this.landingSettleTimer = Math.max(0, this.landingSettleTimer - dt);

    // --------------------------------------------------------
    // 1. Transmisión (AUTO por velocidad real / MANUAL)
    // --------------------------------------------------------
    var throttle = input.throttle;
    var brake = input.brake;
    var handbrake = input.handbrake;
    var hbOn = handbrake > 0.12;

    if (this.transmission === "AUTO") {
      if (this.gear >= 1 && vFwd < 0.7 && brake > 0.45 && throttle < 0.1) {
        this.gear = -1;
      } else if (this.gear === -1 && throttle > 0.15 && vFwd > -1.0) {
        this.gear = 1;
      }
      if (this.gear === -1) {
        var sw = throttle; throttle = brake; brake = sw;
      }
    }

    var gearRatio = this.getEffectiveGearRatio(this.gear);
    var groundOmega = Math.abs(vFwd) / Rw;
    var groundRpm = groundOmega * gearRatio * spec.finalDrive * (60 / (2 * Math.PI));

    // Cambio automático deportivo WRC: sube justo al corte de potencia (1ra -> 6ta) y reduce agresivo al frenar o trepar!
    if (this.transmission === "AUTO" && this.shiftCooldown <= 0 && this.gear >= 1) {
      var upShiftRpm = spec.redlineRpm - (this.gear >= 4 ? 140 : 200);
      if (groundRpm >= upShiftRpm && this.gear < this.getMaxGears() && throttle > 0.25) {
        this.shiftUp();
      } else if (this.gear > 1) {
        var lowerRatio = this.getEffectiveGearRatio(this.gear - 1) * spec.finalDrive;
        var rpmInLower = groundOmega * lowerRatio * (60 / (2 * Math.PI));
        var downBand = (brake > 0.25) ? (spec.redlineRpm * 0.80) : (spec.redlineRpm * 0.72);
        if (groundRpm < spec.redlineRpm * 0.48 ||
            (rpmInLower < downBand && throttle > 0.50 && groundRpm < spec.redlineRpm * 0.66) ||
            (brake > 0.35 && rpmInLower < spec.redlineRpm * 0.84 && groundRpm < spec.redlineRpm * 0.64)) {
          this.shiftDown();
        }
      }
    }

    gearRatio = this.getEffectiveGearRatio(this.gear);
    groundRpm = groundOmega * gearRatio * spec.finalDrive * (60 / (2 * Math.PI));

    // RPM visual/acústico con patinaje real bajo gas + breve caída al engranar la marcha siguiente
    var wheelSlipRpm = (this.grounded && throttle > 0.4 && this.surface.muLon < 1.1 && this.shiftCooldown <= 0)
      ? throttle * (1.15 - this.surface.muLon) * 850
      : 0;
    var targetRpm = this.grounded
      ? Math.max(spec.idleRpm + throttle * 950, groundRpm + wheelSlipRpm)
      : (spec.idleRpm + throttle * (spec.redlineRpm - spec.idleRpm));
    targetRpm = clamp(targetRpm, spec.idleRpm, spec.maxRpm);
    var rpmFollow = (this.shiftCooldown > 0) ? 32 : 22;
    this.rpm = lerp(this.rpm, targetRpm, clamp(rpmFollow * dt, 0, 1));

    // Turbo spool (soporta aspirados = 0 y biturbo/quad-turbo de hiperautos)
    var baseTurbo = (spec.maxTurboBar !== undefined) ? spec.maxTurboBar : 1.85;
    var turboCap = baseTurbo * this.damageMult.turbo;
    var targetBoost = (throttle > 0.2 && this.rpm > 1900 && this.shiftCooldown <= 0)
      ? clamp((this.rpm - 1700) / 3100, 0, 1) * turboCap * throttle
      : 0;
    this.turboBar = lerp(this.turboBar, targetBoost, (targetBoost > this.turboBar ? 6.0 : 9.0) * dt);

    // Petardeo Anti-Lag (Backfire) al soltar acelerador de golpe a altas RPM!
    if (this.prevThrottleInput > 0.50 && throttle < 0.12 && this.rpm > spec.redlineRpm * 0.62 && this.backfireCooldown <= 0) {
      this.backfireTimer = 0.22;
      this.backfireCooldown = 0.42;
      this._emit("physics:backfire", { rpm: this.rpm });
    }
    this.prevThrottleInput = lerp(this.prevThrottleInput, throttle, clamp(10 * dt, 0, 1));

    // --------------------------------------------------------
    // 2. Suspensión Independiente 4 Ruedas (Física Vertical 240Hz)
    //    Cero saltos falsos en subidas + aterrizajes suaves + saltos reales!
    // --------------------------------------------------------
    _fwd.set(0, 0, 1).applyQuaternion(this.quat).normalize();
    _up.set(0, 1, 0).applyQuaternion(this.quat).normalize();
    _left.set(1, 0, 0).applyQuaternion(this.quat).normalize();

    var restLen = spec.suspRestLen + (this.setup.rideOffset || 0);
    var maxTravel = spec.suspMaxTravel;
    var groundedNow = 0;
    var surfVotes = {};
    var avgNormal = _groundN.set(0, 0, 0);
    var wheelGroundY = [0, 0, 0, 0];
    var totalVertForce = -mass * cfg.GRAVITY;
    var totalNormalLoad = 0;
    var iceWheelVotes = 0;
    var suspPitchTq = 0;
    var suspRollTq = 0;

    // Fase 2A: Medir contacto y compresión de cada una de las 4 ruedas
    for (var i = 0; i < 4; i++) {
      var w = this.wheels[i];
      w.prevContact = !!w.contact;
      w.prevCompression = w.compression;

      _v0.copy(w.localAttach).applyQuaternion(this.quat).add(this.pos);
      var q = trackQuery ? trackQuery(_v0.x, _v0.z) : {
        elevation: 0, normal: _v1.set(0, 1, 0), surface: "gravel"
      };
      var nextSurf = cfg.SURFACES[q.surface] || cfg.SURFACES.gravel;
      var prevSurfId = w.prevSurfaceId || nextSurf.id;
      w.surface = nextSurf;
      w.gripScale = (q.gripScale !== undefined) ? q.gripScale : 1.0;
      w.rollScale = (q.rollScale !== undefined) ? q.rollScale : 1.0;
      w.onIce = !!(q && q.onIce);
      w.inPuddle = !!(q && q.inPuddle);
      w.puddleDepth = (q && q.puddleDepth) ? q.puddleDepth : 0;
      w.puddleType = (q && q.puddleType) ? q.puddleType : null;
      w.roughIntensity = (q && q.roughIntensity) ? q.roughIntensity : 0;
      var bScale  = (q.bumpScale !== undefined) ? q.bumpScale : 1.0;
      w.groundNormal.copy(q.normal);
      wheelGroundY[i] = q.elevation;
      avgNormal.add(q.normal);

      // Rugosidad táctil sin derivada en el amortiguador (evita el efecto rectificador que levantaba el auto a 200 km/h!)
      var spatialBump = Math.sin(_v0.x * 0.72 + _v0.z * 0.58) * Math.cos(_v0.x * 0.31 - _v0.z * 0.89);
      w.microRipple = (Math.sin(this.bumpDist * w.surface.microBumpFreq * 1.6 + i * 1.9) * 0.45 + spatialBump * 0.55) *
                      w.surface.microBumpAmp * bScale * clamp(this.speedMs / 18, 0, 1);

      // Sacudida realista SOLO al cruzar un escalón real de superficie (ej. tierra/pasto <-> asfalto a alta velocidad!)
      if (prevSurfId !== nextSurf.id && this.speedMs > 16 && (prevSurfId === "tarmac" || nextSurf.id === "tarmac")) {
        var stepDir = (nextSurf.id === "tarmac") ? 1 : -1;
        this.pitchRate += (w.isFront ? -0.14 : 0.10) * stepDir * clamp(this.speedMs / 35, 0.3, 1.0);
        this.rollRate  += (w.localAttach.x > 0 ? 0.14 : -0.14) * stepDir * clamp(this.speedMs / 35, 0.3, 1.0);
      }
      w.prevSurfaceId = nextSurf.id;

      // Contacto físico puro sobre la elevación real de la calzada (CERO falsos rebotes en rectas rápidas!)
      var groundY = q.elevation;

      var distToGround = _v0.y - groundY;
      var effRw = w.detached ? 0.09 : Rw;
      var maxReach = restLen + effRw;

      if (distToGround < maxReach) {
        w.contact = true;
        groundedNow++;
        if (w.onIce) iceWheelVotes++;
        surfVotes[w.surface.id] = (surfVotes[w.surface.id] || 0) + 1;

        var rawComp = maxReach - distToGround;
        w.compression = clamp(rawComp, 0, maxTravel + 0.08);
        w.compressionRatio = clamp(w.compression / maxTravel, 0, 1);

        var hubDist = restLen - Math.min(w.compression, maxTravel);
        w.worldHub.copy(_v0).addScaledVector(_up, -hubDist);
        w.worldContact.copy(w.worldHub).addScaledVector(_up, -Rw);
      } else {
        w.contact = false;
        w.compression = lerp(w.compression, 0, clamp(16 * dt, 0, 1));
        w.compressionRatio = 0;
        w.normalLoad = 0;
        w.worldHub.copy(_v0).addScaledVector(_up, -restLen);
        w.worldContact.copy(w.worldHub).addScaledVector(_up, -Rw);
      }
    }

    // Fase 2B: Fuerzas de Resorte + Amortiguador Asimétrico + ARB SIMÉTRICO (cero efecto gato en curvas rápidas!)
    var baseWheelFn = [0, 0, 0, 0];
    for (var i = 0; i < 4; i++) {
      var w = this.wheels[i];
      if (!w.contact) continue;

      var kSpring = (w.isFront ? spec.springFront * this.setup.springMultFront : spec.springRear * this.setup.springMultRear) * w.suspHealth;
      var cBump   = (w.isFront ? spec.damperBumpFront : spec.damperBumpRear) * this.setup.damperMult * w.suspHealth;
      var cReb    = (w.isFront ? spec.damperReboundFront : spec.damperReboundRear) * this.setup.damperMult * w.suspHealth;

      // Evitar pico de derivada en el primer frame de contacto (240 Hz) y limitar vComp a ±7.5 m/s
      var rawVComp = w.prevContact ? ((w.compression - w.prevCompression) / dt) : (-this.vel.y);
      var vComp = clamp(rawVComp, -7.5, 7.5);
      // Textura de grava aplicada solo como vibración elástica mínima (sin pasar por vComp -> 0 elevación falsa!)
      var fSpring = kSpring * (w.compression + (w.microRipple || 0) * 0.28);

      // Amortiguación WRC de doble etapa: en aterrizaje frena el rebote pogo
      var rebBoost = (this.landingSettleTimer > 0 && vComp < 0) ? 1.65 : 1.0;
      var bumpBoost = (vComp > 2.8) ? (1.0 + Math.min(0.50, (vComp - 2.8) * 0.12)) : 1.0;
      var fDamper = (vComp >= 0 ? (cBump * bumpBoost) : (cReb * rebBoost)) * vComp;

      // Tope hidráulico progresivo (>86%): suavizado al subir una rampa (vel.y > 0.5) para no catapultar el auto
      var bumpStop = 0;
      var stopThresh = maxTravel * 0.86;
      if (w.compression > stopThresh) {
        var pen = w.compression - stopThresh;
        var penRatio = pen / Math.max(0.04, maxTravel * 0.14);
        if (this.vel.y > 0.5) {
          bumpStop = pen * kSpring * (1.8 + 1.2 * penRatio) + Math.max(0, vComp) * cBump * 1.0;
        } else {
          bumpStop = pen * kSpring * (3.0 + 2.8 * penRatio) + Math.max(0, vComp) * cBump * (2.0 + 1.0 * penRatio);
        }
        if (pen > 0.042 && vComp > 3.2) {
          this._emit("physics:bottomOut", { wheel: w.key, intensity: vComp });
        }
      }

      baseWheelFn[i] = Math.max(0, fSpring + fDamper + bumpStop);
    }

    // Barra estabilizadora (ARB) de suma vertical estrictamente CERO por eje:
    // transfiere carga lateral sin levantar nunca las 2 ruedas interiores en curvas rápidas!
    for (var axIdx = 0; axIdx < 2; axIdx++) {
      var iL = axIdx * 2, iR = iL + 1;
      var wL = this.wheels[iL], wR = this.wheels[iR];
      var fnL = baseWheelFn[iL], fnR = baseWheelFn[iR];
      if (wL.contact && wR.contact) {
        var kArbAx = (axIdx === 0 ? spec.arbFront : spec.arbRear) * this.setup.arbMult;
        var rawArb = kArbAx * (wL.compression - wR.compression);
        var maxShift = rawArb >= 0 ? Math.min(rawArb, fnR * 0.60) : -Math.min(-rawArb, fnL * 0.60);
        fnL += maxShift;
        fnR -= maxShift;
      }
      if (wL.contact) {
        wL.normalLoad = fnL; totalNormalLoad += fnL; totalVertForce += fnL;
        suspPitchTq += -wL.localAttach.z * fnL; suspRollTq += wL.localAttach.x * fnL;
      }
      if (wR.contact) {
        wR.normalLoad = fnR; totalNormalLoad += fnR; totalVertForce += fnR;
        suspPitchTq += -wR.localAttach.z * fnR; suspRollTq += wR.localAttach.x * fnR;
      }
    }

    // Amortiguación progresiva de despegue en rasantes muy agudas (conserva saltos naturales bajos, frena vuelos excesivos)
    if (groundedNow === 0 && this.groundedCount > 0 && this.vel.y > 3.8) {
      this.vel.y = Math.min(5.8, 3.8 + (this.vel.y - 3.8) * 0.38);
    }

    // Evento de aterrizaje tras salto real (absorción hidráulica + cabeceo realista sin rebote pogo!)
    if (groundedNow > 0 && this.groundedCount === 0 && this.airTime > 0.16) {
      var landForce = Math.abs(this.vel.y);
      this.landingSettleTimer = Math.max(cfg.LANDING_SETTLE_TIME || 0.24, 0.28);
      // Amortiguar energía vertical progresivamente al aterrizar para sensación de chasis WRC plantado sin rebote pogo
      if (this.vel.y < -2.0) {
        var dampK = landForce > 8.0 ? 0.48 : 0.58;
        this.vel.y *= dampK;
        this.pitchRate += clamp((landForce - 1.8) * 0.062, 0.0, 0.82);
        var landScrub = clamp((landForce - 4.0) * 0.008, 0.0, 0.065);
        this.vel.x *= (1.0 - landScrub);
        this.vel.z *= (1.0 - landScrub);
      }
      this._emit("physics:landing", { force: landForce, airTime: this.airTime });
      if (this.airTime > 0.80 && Math.abs(vLeft) > 16 && landForce > 10) {
        this.rollRate += Math.sign(-vLeft) * 1.4;
      }
    }

    this.groundedCount = groundedNow;
    this.grounded = groundedNow > 0;
    this.onIce = (groundedNow > 0 && iceWheelVotes >= Math.ceil(groundedNow * 0.5));
    if (this.grounded) this.airTime = 0;
    else this.airTime += dt;

    if (avgNormal.lengthSq() > 0.001) avgNormal.normalize();
    else avgNormal.set(0, 1, 0);

    var bestSurf = this.surface.id, bestVotes = 0;
    for (var sk in surfVotes) {
      if (surfVotes[sk] > bestVotes) { bestVotes = surfVotes[sk]; bestSurf = sk; }
    }
    if (bestVotes > 0 && cfg.SURFACES[bestSurf]) this.surface = cfg.SURFACES[bestSurf];

    // Promedio ponderado por las 4 ruedas + transición suave de superficie (asfalto <-> grava <-> nieve <-> hielo <-> pasto!)
    if (groundedNow > 0) {
      var tMuLon = 0, tMuLat = 0, tLatSt = 0, tDrSt = 0, tAgil = 0, tRollR = 0;
      for (var swi = 0; swi < 4; swi++) {
        var sw = this.wheels[swi];
        if (!sw.contact || !sw.surface) continue;
        tMuLon += sw.surface.muLon;
        tMuLat += sw.surface.muLat;
        tLatSt += sw.surface.latStiffness;
        tDrSt  += sw.surface.driftLatStiff;
        tAgil  += sw.surface.turnAgility;
        tRollR += sw.surface.rollingResistance;
      }
      var invG = 1.0 / groundedNow;
      var blendAlpha = clamp((cfg.SURFACE_BLEND_RATE || 11.5) * dt, 0, 1);
      this.effSurf.muLon             = lerp(this.effSurf.muLon,             tMuLon * invG, blendAlpha);
      this.effSurf.muLat             = lerp(this.effSurf.muLat,             tMuLat * invG, blendAlpha);
      this.effSurf.latStiffness      = lerp(this.effSurf.latStiffness,      tLatSt * invG, blendAlpha);
      this.effSurf.driftLatStiff     = lerp(this.effSurf.driftLatStiff,     tDrSt  * invG, blendAlpha);
      this.effSurf.turnAgility       = lerp(this.effSurf.turnAgility,       tAgil  * invG, blendAlpha);
      this.effSurf.rollingResistance = lerp(this.effSurf.rollingResistance, tRollR * invG, blendAlpha);

      // Factor dinámico de carga vertical: al coronar una rasante el auto se aliviana (menos grip);
      // al comprimir en una depresión o curva peraltada muerde con más fuerza!
      var staticWeight = mass * cfg.GRAVITY;
      var rawLoadRatio = clamp(totalNormalLoad / Math.max(1, staticWeight), 0.25, 1.75);
      var targetLoadGrip = clamp(0.62 + 0.38 * rawLoadRatio, 0.58, 1.24);
      this.loadGripFactor = lerp(this.loadGripFactor, targetLoadGrip, clamp(16 * dt, 0, 1));
    } else {
      this.loadGripFactor = lerp(this.loadGripFactor, 0.65, clamp(8 * dt, 0, 1));
    }

    // --------------------------------------------------------
    // 3. Dinámica Horizontal Estilo COLIN MCRAE RALLY 04
    //    Ágil, obediente en teclado, cero subviraje frustrante,
    //    derrape progresivo en grava/nieve y horquillas de película!
    // --------------------------------------------------------
    var surf = this.surface;
    var rawSteerDir = -input.steer; // +1 izq, -1 der
    var chassisSlipRad = (this.speedMs > 2.0) ? Math.atan2(-vLeft, Math.abs(vFwd) + 0.5) : 0;

    // Ángulo visual de ruedas delanteras (con suavizado según velocidad, estable >240 km/h)
    var steerRefKmh = Math.max(240, (spec.topSpeedKmh || 240) * 1.08);
    var visSteerFloor = (this.speedKmh > 240 || (spec.topSpeedKmh || 0) > 250) ? 0.16 : 0.35;
    var visSteerScale = clamp(1.0 - (this.speedKmh / steerRefKmh) * (1.0 - visSteerFloor), visSteerFloor, 1.0);
    this.steerAngle = (rawSteerDir * spec.maxSteerAngle * visSteerScale * this.setup.steerMult * this.damageMult.steering) +
                      (this.damageMult.steeringBias || 0);

    var aFwd = 0;
    var aLeft = 0;

    if (groundedNow >= 1 && !this.isFlipped) {
      var contactFactor = clamp(groundedNow / 3.0, 0.45, 1.0);
      var dirSign = vFwd >= -0.25 ? 1 : -1;

      var avgGripScale = 0, avgRollScale = 0, leftGrip = 0, rightGrip = 0;
      for (var wi = 0; wi < 4; wi++) {
        var ww = this.wheels[wi];
        if (!ww.contact) continue;
        var gs = ww.gripScale !== undefined ? ww.gripScale : 1.0;
        avgGripScale += gs;
        avgRollScale += (ww.rollScale !== undefined ? ww.rollScale : 1.0);
        if (ww.localAttach.x > 0) leftGrip += gs; else rightGrip += gs;
      }
      avgGripScale = groundedNow > 0 ? (avgGripScale / groundedNow) : 1.0;
      avgRollScale = groundedNow > 0 ? (avgRollScale / groundedNow) : 1.0;

      var sb = spec.surfaceBonus || {};
      var gripBonus = (sb[surf.id + "Grip"] || 1.0) * avgGripScale;
      var rollMult  = (sb[surf.id + "Roll"] || 1.0) * avgRollScale;
      // Multiplicador de punta más realista y progresivo: permite estirar 5ta y 6ta en rectas largas de grava, nieve y asfalto!
      var rawTopMult = sb[surf.id + "TopMult"] || (surf.id === "snow" ? 0.78 : (surf.id === "gravel" ? 0.86 : (surf.id === "grass" ? 0.72 : 1.0)));
      var topMult = (surf.id === "tarmac")
        ? Math.max(1.06, rawTopMult * 1.08)
        : (surf.id === "gravel"
            ? Math.max(0.95, rawTopMult * 1.14)
            : (surf.id === "snow" ? Math.max(0.89, rawTopMult * 1.18) : Math.max(0.76, rawTopMult * 1.08)));

      // 3A. Fuerza de Motor AWD con curva de par elástica + multiplicación real por marcha (1ra brutal -> 6ta estirada!)
      var driveDir = this.gear === -1 ? -1 : 1;
      var rpmNorm = clamp((this.rpm - spec.idleRpm) / (spec.redlineRpm - spec.idleRpm), 0, 1.15);
      var torqueCurve = 0.74 + 0.36 * Math.sin(clamp(rpmNorm, 0, 1) * Math.PI * 0.88) + (this.turboBar / 1.85) * 0.22;
      if (this.rpm > spec.redlineRpm + 180) torqueCurve *= 0.14;

      // Curva física de potencia real WRC (F = min(ParPorMarcha, Potencia / v)):
      // 1ra y 2da explosivas, 3ra-4ta progresivas, 5ta-6ta luchando contra aerodinámica y subidas reales!
      var absV = Math.abs(vFwd);
      var maxGNow = this.getMaxGears();
      var gScales = GEAR_FORCE_SCALES[maxGNow] || GEAR_FORCE_SCALES[6];
      var gearForceScale = gScales[clamp((this.gear || 1) - 1, 0, maxGNow - 1)];
      var fTorque = spec.peakForceN * torqueCurve * gearForceScale;
      var bopPwr = (spec.bopPowerMult !== undefined) ? spec.bopPowerMult : 1.0;
      var wheelPowerW = spec.peakForceN * ((spec.topSpeedKmh || 195) / 3.6) * 0.255 * (spec.powerScale || 1.0) * bopPwr;
      var fPower  = (wheelPowerW / Math.max(17.5, absV)) * (0.78 + 0.32 * torqueCurve);
      var detCount = 0;
      for (var dci = 0; dci < 4; dci++) if (this.wheels[dci].detached) detCount++;
      var wheelDriveMult = detCount >= 3 ? 0.0 : Math.max(0.18, 1.0 - detCount * 0.28);
      var fEngine = throttle * Math.min(fTorque, fPower) * this.damageMult.engine *
                    (this.damageMult.transmission || 1.0) * (this.damageMult.overheat || 1.0) * wheelDriveMult;
      if (this.shiftCooldown > 0) fEngine *= 0.10; // Corte breve nítido al pasar de marcha!

      // Transición progresiva de punta por arrastre aerodinámico (en bajadas y rectas largas estira hasta 6ta!)
      var gearTopFactor = 1.0 / (0.60 + 0.40 * (this.setup.gearScale || 1.0));
      var softTopMs = (this.gear === -1) ? 20.0 : ((spec.topSpeedKmh * topMult * gearTopFactor) / 3.6);
      if (this.gear === -1) {
        if (absV > softTopMs) fEngine = 0;
      } else {
        var topWindow = softTopMs * 0.24;
        var overSoft = absV - softTopMs * 0.90;
        if (overSoft > 0) {
          var fade = clamp(1.0 - (overSoft / Math.max(2.0, topWindow)), 0.0, 1.0);
          fEngine *= (0.12 + 0.88 * fade * fade);
          if (absV > softTopMs * 1.12) fEngine = 0;
        }
      }

      var eSurf = this.effSurf;
      var loadGrip = this.loadGripFactor;

      // Límite de tracción AWD según superficie mezclada por rueda + carga vertical dinámica (rasantes/depresiones!)
      var DT = window.CMR.Drivetrain;
      var drv = DT ? DT.resolve(spec) : null;
      var tracShare = drv ? DT.tractionShare(drv, this.gLon) : 1;
      var downforceGrip = clamp(1.0 + (spec.downforceArea * this.speedMs * this.speedMs) / (mass * 38.0), 1.0, 2.85);
      var aeroTracMult = (spec.downforceTracMult > 0) ? (1.0 + (downforceGrip - 1.0) * spec.downforceTracMult) : 1.0;
      var maxTraction = mass * cfg.GRAVITY * eSurf.muLon * gripBonus * loadGrip * 1.06 * contactFactor * tracShare * aeroTracMult;
      // Fuerza pedida contra fuerza que el piso aguanta: por encima de 1 las ruedas motrices patinan
      var driveUsage = Math.abs(fEngine) / Math.max(1, maxTraction);
      var drvFx = drv ? DT.cornering(drv, throttle, driveUsage, Math.abs(input.steer), this.speedMs)
                      : { agility: 1, latGrip: 1, yawKick: 0, exitPull: 1, spin: 0 };
      this.driveSpin = lerp(this.driveSpin || 0, drvFx.spin, clamp(10 * dt, 0, 1));
      this.driveType = drv ? drv.type : "AWD";
      fEngine = clamp(fEngine, -maxTraction, maxTraction);
      // Patinando se pierde algo de empuje: conviene dosificar el gas
      if (drvFx.spin > 0) fEngine *= (1 - 0.18 * drvFx.spin);

      // 3B. Frenos y Freno de mano (sensibles a la descarga de rasantes y parches de hielo!)
      var fBrake = 0;
      if (brake > 0.02) {
        if (Math.abs(vFwd) > 0.35) {
          var aeroBrakeMult = (spec.downforceBrakeMult > 0) ? clamp(1.0 + (downforceGrip - 1.0) * spec.downforceBrakeMult, 1.0, 2.25) : 1.0;
          fBrake = -Math.sign(vFwd) * brake * spec.maxBrakeForceN * aeroBrakeMult * eSurf.muLon * gripBonus * loadGrip * this.damageMult.brakes * contactFactor;
          if (spec.airbrakeDrag > 0 && brake > 0.35 && Math.abs(vFwd) > 28) {
            fBrake += -Math.sign(vFwd) * 0.5 * 1.225 * spec.airbrakeDrag * vFwd * vFwd;
          }
        } else {
          vFwd *= 0.75;
        }
      }
      if (hbOn && Math.abs(vFwd) > 0.5) {
        fBrake += -Math.sign(vFwd) * handbrake * spec.handbrakeForceN * eSurf.muLon * gripBonus * loadGrip * contactFactor;
      }

      // 3C. Resistencia aerodinámica + rodadura + resistencia hidrodinámica en vados y charcos de agua/barro!
      var fAero = -0.5 * 1.225 * spec.dragArea * vFwd * Math.abs(vFwd);
      if (this.inFord && this.fordDepth > 0.04) {
        fAero += -vFwd * Math.abs(vFwd) * (10.5 * this.fordDepth);
      }
      var maxWheelPuddle = 0, mudPuddleHit = false, leftPud = 0, rightPud = 0;
      for (var pwi = 0; pwi < 4; pwi++) {
        var pw = this.wheels[pwi];
        if (!pw.contact || !pw.inPuddle) continue;
        if (pw.puddleDepth > maxWheelPuddle) maxWheelPuddle = pw.puddleDepth;
        if (pw.puddleType === "mud") mudPuddleHit = true;
        if (pw.localAttach.x > 0) leftPud += pw.puddleDepth; else rightPud += pw.puddleDepth;
      }
      if (maxWheelPuddle > 0.025) {
        var pudDragK = mudPuddleHit ? 14.5 : 8.5;
        // v5.122 — Off-road / raid: ruedas altas y protecciones -> mucha menos penalización en barro y charcos
        if (spec.mudDragMult > 0) pudDragK *= spec.mudDragMult;
        fAero += -vFwd * Math.abs(vFwd) * (pudDragK * maxWheelPuddle);
        var pudAsym = leftPud - rightPud;
        if (Math.abs(pudAsym) > 0.05 && this.speedMs > 10) {
          this.yawRate += pudAsym * 0.42 * clamp(this.speedMs / 30, 0, 1) * dt * 5.0;
        }
      }
      var fRoll = (Math.abs(vFwd) > 0.08)
        ? (-Math.sign(vFwd) * mass * cfg.GRAVITY * eSurf.rollingResistance * rollMult * (0.65 + 0.014 * Math.abs(vFwd)))
        : 0;
      var detDragL = 0, detDragR = 0;
      for (var ddi = 0; ddi < 4; ddi++) {
        var dw = this.wheels[ddi];
        if (!dw.detached || !dw.contact) continue;
        if (Math.abs(vFwd) > 0.1) fRoll += -Math.sign(vFwd) * mass * cfg.GRAVITY * 0.22;
        if (dw.localAttach.x > 0) detDragL++; else detDragR++;
      }
      if (detDragL !== detDragR && this.speedMs > 2.5) {
        this.yawRate += (detDragL - detDragR) * 0.34 * Math.sign(vFwd || 1) * clamp(this.speedMs / 20, 0.2, 1.0) * dt * 4.5;
      }
      // Sacudida y frenado por baches/serruchos/badenes cuando pasás muy rápido sobre terreno roto!
      var avgRough = 0, roughAsym = 0;
      for (var rwi = 0; rwi < 4; rwi++) {
        var rw = this.wheels[rwi];
        if (!rw.contact) continue;
        var ri = rw.roughIntensity || 0;
        avgRough += ri;
        if (rw.localAttach.x > 0) roughAsym += ri; else roughAsym -= ri;
      }
      avgRough *= 0.25;
      if (avgRough > 0.10 && absV > 14) {
        var hiSpdRough = clamp((absV - 14) / 28, 0, 1.4);
        fRoll += -Math.sign(vFwd) * mass * (avgRough * 1.45 * hiSpdRough);
        // Sutil tirón de volante en baches asimétricos a alta velocidad (como en CMR 2005!)
        if (Math.abs(roughAsym) > 0.08) {
          this.yawRate += roughAsym * 0.24 * hiSpdRough * dt * 4.5;
        }
      }

      // Gravedad proyectada real sobre subidas y bajadas (subidas fuertes exigen bajar marcha 6->5->4!)
      var slopeAccelFwd  = (avgNormal.x * fwdX + avgNormal.z * fwdZ) * cfg.GRAVITY * 1.12;
      var slopeAccelLeft = (avgNormal.x * leftX + avgNormal.z * leftZ) * cfg.GRAVITY * 0.96;

      aFwd = (driveDir * fEngine + fBrake + fAero + fRoll) / mass + slopeAccelFwd;

      // 3D. Giro (Yaw Rate) estilo COLIN MCRAE RALLY 04:
      //     - En baja y media velocidad: gira cerrado y súper obediente.
      //     - En alta velocidad (150-210 km/h): gira con autoridad real sin ser nervioso.
      //     - Al frenar entrando a curva (trail-braking) o con freno de mano: rota extra el tren trasero.
      var spdTurnRamp = clamp(this.speedMs / 5.2, 0, 1);
      // Curva de velocidad angular objetivo (rad/s): ~2.55 rad/s en curvas lentas, ~0.88 rad/s a 180 km/h
      var yawFloor = (spec.highSpeedYawFloor !== undefined)
        ? spec.highSpeedYawFloor
        : ((this.speedKmh > 220) ? clamp(0.78 - ((this.speedKmh - 220) / 180) * 0.38, 0.40, 0.78) : 0.78);
      var maxYawAtSpeed = 2.62 / (1.0 + Math.pow(this.speedKmh / 92.0, 1.12));
      maxYawAtSpeed = clamp(maxYawAtSpeed, yawFloor, 2.70);

      var steerInputEff = (rawSteerDir * this.setup.steerMult * this.damageMult.steering) +
                          (this.damageMult.steeringBias || 0);

      var agilityMult = eSurf.turnAgility * (0.94 + (this.setup.centerDiffRearBias - 0.50) * 0.6);
      if (brake > 0.25 && Math.abs(input.steer) > 0.2) agilityMult *= 1.16; // trail braking
      if (hbOn) agilityMult *= 1.62;                                       // horquilla con freno de mano
      if (isSim) agilityMult *= 1.08;
      // En rasantes muy descargadas la dirección responde ligeramente más floja; en curvas peraltadas apoya firme!
      agilityMult *= clamp(0.84 + 0.16 * loadGrip, 0.80, 1.06);
      if (!hbOn) agilityMult *= drvFx.agility;

      var targetYawRate = steerInputEff * dirSign * spdTurnRamp * maxYawAtSpeed * agilityMult;
      var yawResp = hbOn ? 7.8 : (isSim ? 9.5 : 13.5);
      this.yawRate = lerp(this.yawRate, targetYawRate, clamp(yawResp * dt, 0, 1));
      if (spec.yawStability > 0 && !hbOn && this.speedKmh > 140) {
        var stabF = clamp((this.speedKmh - 140) / 180, 0, 1) * spec.yawStability;
        if (Math.abs(input.steer) < 0.08 || Math.sign(targetYawRate) !== Math.sign(this.yawRate)) {
          this.yawRate *= Math.max(0.0, 1.0 - stabF * 5.2 * dt);
        }
      }
      // Tracción trasera pasada de gas: la cola empuja hacia afuera de la curva
      if (drvFx.yawKick > 0 && !hbOn && this.gear >= 1) {
        this.yawRate += (steerInputEff >= 0 ? 1 : -1) * dirSign * drvFx.yawKick * dt * 2.6;
      }

      // Sutil empuje direccional por peralte/contraperalte (el peralte ayuda a meter el morro; el contraperalte exige más volante!)
      var bankYawPull = clamp(slopeAccelLeft * 0.048, -0.22, 0.22) * spdTurnRamp * dirSign;
      this.yawRate += bankYawPull * dt * 4.5;

      var splitMuDiff = (leftGrip - rightGrip) * 0.5;
      if (Math.abs(splitMuDiff) > 0.04 && (brake > 0.25 || throttle > 0.45)) {
        this.yawRate += splitMuDiff * (brake > 0.25 ? -0.52 : 0.28) * clamp(this.speedMs / 25, 0, 1) * dt * 6.0;
      }

      // 3E. Agarre Lateral Progresivo (control total del derrape CMR 04 + peraltes + carga dinámica):
      var latStiff = hbOn ? eSurf.driftLatStiff : eSurf.latStiffness;
      if (isSim && !hbOn) latStiff *= 0.72;
      // Estabilidad extra durante 0.24s justo al aterrizar de una rasante
      if (this.landingSettleTimer > 0 && !hbOn) latStiff *= 1.12;
      if (!hbOn) latStiff *= drvFx.latGrip;

      // v6.2.33 — Calibración realista de agarre lateral y deslizamiento combinado para autos de rally/calle/offroad
      // (antes ~2.25G en grava y ~3.0G en asfalto para Rally1). Los autos de circuito y drift conservan su curva original.
      var isCircuitCar = (spec.category === "circuit");
      var isLooseSurf = (surf.id === "gravel" || surf.id === "snow" || surf.id === "grass");
      var latGMult = isCircuitCar ? 1.18 : (isLooseSurf ? 0.74 : 0.78);
      if (spec.category !== "drift" && !isCircuitCar) {
        if (!hbOn) latStiff *= isLooseSurf ? 0.88 : 0.94;
        var steerAbsP = Math.abs(input.steer);
        if (!hbOn && steerAbsP > 0.22) {
          if (brake > 0.30) latGMult *= (1.0 - 0.16 * clamp((brake - 0.30) / 0.70, 0, 1));
          else if (isLooseSurf && throttle > 0.55) latGMult *= (1.0 - 0.10 * clamp((throttle - 0.55) / 0.45, 0, 1));
        }
      }
      var maxLatAccel = eSurf.muLat * gripBonus * loadGrip * cfg.GRAVITY * latGMult * downforceGrip * contactFactor;

      // v5.122 — Autos de DRIFT (category === "drift"): la caída de agarre lateral es progresiva (sin el corte
      // seco del resto) y hay una leve asistencia de contraviraje para poder sostener el derrape con teclado.
      var isDriftCar = (spec.category === "drift");
      var driftSlipAbs = Math.abs(chassisSlipRad);
      if (isDriftCar && this.speedMs > 4.0) {
        var driftK = (spec.driftAssist !== undefined) ? clamp(spec.driftAssist, 0, 1.5) : 1.0;
        // 1) Con gas y ángulo, el tren trasero cede de a poco: menos rigidez lateral y un pico que baja suave
        var slideF = clamp((driftSlipAbs - 0.06) / 0.50, 0, 1);
        var gasF = clamp(throttle, 0, 1);
        latStiff *= 1.0 - 0.34 * slideF * (0.45 + 0.55 * gasF);
        maxLatAccel *= 1.0 - 0.36 * slideF * (0.40 + 0.60 * gasF);
        // Las traseras patinando siguen empujando: el derrape con gas no se queda sin velocidad
        if (this.gear >= 1 && !hbOn) aFwd += gasF * slideF * 4.0 * surf.muLon;
        // 2) Contraviraje asistido: pasado cierto ángulo, la rotación del auto se acerca a la de su trayectoria
        //    (el derrape se sostiene en vez de terminar en trompo) y, si el ángulo se pasa, lo devuelve de a poco.
        //    El jugador sigue mandando: contravolantear o soltar gas cierra el ángulo antes.
        var pathYaw = (this._driftLatA || 0) / Math.max(4.0, Math.abs(vFwd)) * dirSign;
        var holdF = clamp((driftSlipAbs - 0.40) / 0.36, 0, 2.5) * driftK;
        var overF = Math.max(0, driftSlipAbs - 0.78);
        var yawGoal = pathYaw - Math.sign(chassisSlipRad) * overF * 2.4;
        // Volante suelto o contravolante: el auto se endereza solo, de forma progresiva
        var steerInto = (Math.abs(input.steer) > 0.15) && (Math.sign(rawSteerDir * dirSign) === Math.sign(chassisSlipRad));
        if (!steerInto && driftSlipAbs > 0.05) {
          yawGoal -= Math.sign(chassisSlipRad) * (0.5 + 1.5 * clamp(driftSlipAbs / 0.5, 0, 1));
          holdF = Math.max(holdF, clamp(driftSlipAbs / 0.20, 0, 1) * 0.6 * driftK);
        }
        this.yawRate = lerp(this.yawRate, yawGoal, clamp(holdF * 30.0 * dt, 0, 1));
      }

      var rawLatAccel = -vLeft * latStiff * contactFactor * downforceGrip * (0.85 + 0.15 * loadGrip);
      if (isDriftCar) {
        // Saturación suave (tanh): pasado el límite el agarre no se corta de golpe, se va aplanando
        aLeft = maxLatAccel * Math.tanh(rawLatAccel / Math.max(0.5, maxLatAccel)) + slopeAccelLeft;
        this._driftLatA = aLeft;
      } else {
        aLeft = clamp(rawLatAccel, -maxLatAccel, maxLatAccel) + slopeAccelLeft;
        // Subviraje progresivo si el jugador entra muy pasado a alta velocidad sin freno de mano
        if (!isCircuitCar && !hbOn && this.speedKmh > 100 && Math.abs(rawLatAccel) > maxLatAccel * 0.92) {
          var overLat = clamp((Math.abs(rawLatAccel) - maxLatAccel * 0.92) / Math.max(2.0, maxLatAccel), 0, 1);
          this.yawRate *= (1.0 - 0.28 * overLat * clamp(dt * 24.0, 0, 1));
        }
      }

      // Al salir de una curva acelerando con AWD en grava/nieve, pequeño empuje de tracción en línea recta
      if (Math.abs(chassisSlipRad) > 0.14 && throttle > 0.5 && !hbOn && this.gear >= 1) {
        aFwd += throttle * 1.8 * surf.muLon * drvFx.exitPull;
      }

      // Integrar velocidades locales -> mundiales
      vFwd  += aFwd * dt;
      vLeft += aLeft * dt;

      // Fricción estática al estar casi detenido sin gas
      if (this.speedMs < 0.30 && throttle < 0.05) {
        vFwd *= 0.86;
        vLeft *= 0.75;
        this.yawRate *= 0.75;
      }

      this.vel.x = fwdX * vFwd + leftX * vLeft;
      this.vel.z = fwdZ * vFwd + leftZ * vLeft;
      this.heading += this.yawRate * dt;
    } else {
      // En el aire (salto real): conserva inercia horizontal y amortigua suavemente el giro
      this.yawRate *= (1 - 1.2 * dt);
      this.heading += this.yawRate * dt;
      this.vel.x *= (1 - 0.06 * dt);
      this.vel.z *= (1 - 0.06 * dt);
    }

    // --------------------------------------------------------
    // 4. Física Vertical (Saltos + Downforce) + Panza de Chasis
    // --------------------------------------------------------
    if (vFwd > 3 && groundedNow >= 2) {
      var dfVert = Math.min(mass * cfg.GRAVITY * 1.65, 0.5 * 1.225 * spec.downforceArea * 1.15 * vFwd * vFwd);
      totalVertForce -= dfVert;
    } else if (groundedNow === 1 && vFwd > 3) {
      var dfVert1 = Math.min(mass * cfg.GRAVITY * 1.65, 0.5 * 1.225 * spec.downforceArea * 1.15 * vFwd * vFwd) * 0.70;
      totalVertForce -= dfVert1;
    } else if (groundedNow === 0) {
      // Gravedad aérea firme estilo WRC (1.28x subiendo / 1.22x bajando) + 50% de downforce + freno vertical en ascenso
      var airGravMult = (this.vel.y > 0) ? 1.28 : 1.22;
      totalVertForce -= mass * cfg.GRAVITY * (airGravMult - 1.0);
      if (vFwd > 3) {
        var dfVertAir = Math.min(mass * cfg.GRAVITY * 1.65, 0.5 * 1.225 * spec.downforceArea * 1.15 * vFwd * vFwd) * 0.50;
        totalVertForce -= dfVertAir;
      }
      if (this.vel.y > 0) {
        totalVertForce -= mass * this.vel.y * 1.15;
      }
    }
    this.vel.y += (totalVertForce / mass) * dt;
    this.pos.x += this.vel.x * dt;
    this.pos.y += this.vel.y * dt;
    this.pos.z += this.vel.z * dt;

    // Límite de panza y muros de pista
    if (trackQuery) {
      var cq = trackQuery(this.pos.x, this.pos.z);
      this.inBridge    = !!(cq && cq.inBridge);
      this.inFord      = !!(cq && cq.inFord);
      this.fordDepth   = (cq && cq.fordDepth) ? cq.fordDepth : 0;
      var anyWheelPud  = 0;
      var anyWheelType = null;
      for (var cpw = 0; cpw < 4; cpw++) {
        if (this.wheels[cpw].inPuddle && this.wheels[cpw].puddleDepth > anyWheelPud) {
          anyWheelPud  = this.wheels[cpw].puddleDepth;
          anyWheelType = this.wheels[cpw].puddleType;
        }
      }
      var cPudD = (cq && cq.puddleDepth) ? cq.puddleDepth : 0;
      this.puddleDepth = Math.max(cPudD, anyWheelPud);
      this.inPuddle    = this.puddleDepth > 0.025;
      this.puddleType  = (cq && cq.puddleType) ? cq.puddleType : anyWheelType;
      var minY = cq.elevation + 0.25;
      if (this.pos.y < minY) {
        this.pos.y = minY;
        // Sin rebote artificial al tocar panza: absorbe el impacto vertical como cubre-cárter WRC!
        if (this.vel.y < 0) this.vel.y = -this.vel.y * 0.03;
      }

      if (cq.wallPush) {
        var wp = cq.wallPush;
        this.pos.x += wp.dx;
        this.pos.z += wp.dz;
        var vn = this.vel.x * wp.nx + this.vel.z * wp.nz;
        if (vn < 0) {
          var impSpeed = -vn;
          // Descomponer en normal (rebote mínimo) + tangencial (roce proporcional contra talud/muro sin pegar frenazo seco!)
          var txW = -wp.nz, tzW = wp.nx;
          var vtW = this.vel.x * txW + this.vel.z * tzW;
          var restW = (cq.inTunnel || cq.inBridge) ? 0.10 : 0.06;
          var newVn = impSpeed * restW;
          var scrapeDamp = Math.max(0.72, 1.0 - Math.min(0.24, impSpeed * 0.022));
          var newVt = vtW * scrapeDamp;
          this.vel.x = wp.nx * newVn + txW * newVt;
          this.vel.z = wp.nz * newVn + tzW * newVt;

          // Leve guiñada alineando el auto hacia el talud/pared si raspa de costado
          if (impSpeed > 1.2 && Math.abs(vtW) > 3.0) {
            var wallAlign = (wp.nx * fwdX + wp.nz * fwdZ);
            this.yawRate *= 0.82;
            this.rollRate += clamp(impSpeed * 0.09, 0, 0.9) * (wp.nx * leftX + wp.nz * leftZ >= 0 ? -1 : 1);
          }

          if (impSpeed > 3.5 && this.impactCooldown <= 0) {
            this.impactCooldown = 0.28;
            this._emit("physics:impact", {
              speed: impSpeed,
              pos: this.pos.clone(),
              normal: new THREE.Vector3(wp.nx, 0, wp.nz),
              obstacleType: (cq.inTunnel || cq.inBridge) ? "stonewall" : "embankment"
            });
          }
        }
      }
    }

    // Colisionadores sólidos 3D (árboles, rocas, guardarrails en Parte 2)
    if (this.colliderQuery) {
      this.colliderQuery(this, dt);
    }

    // --------------------------------------------------------
    // 5. Pitch & Roll Realistas ANTI-VUELCO (el alma visual y física)
    //    - En el suelo: sigue la pendiente exacta del terreno + cabeceo al
    //      frenar/acelerar + rolido lateral realista (máx ~6.5°), CERO vuelcos
    //      al doblar en asfalto/grava/nieve!
    //    - En el aire: cabeceo físico libre en saltos.
    // --------------------------------------------------------
    var ax = (this.vel.x - this.prevVel.x) / dt;
    var az = (this.vel.z - this.prevVel.z) / dt;
    var realAFwd = ax * fwdX + az * fwdZ;
    var realARight = -(ax * leftX + az * leftZ);
    this.gLon = lerp(this.gLon, clamp(realAFwd / 9.81, -2.2, 2.2), clamp(14 * dt, 0, 1));
    this.gLat = lerp(this.gLat, clamp(realARight / 9.81, -2.2, 2.2), clamp(14 * dt, 0, 1));

    // Plano exacto de las 4 ruedas (signos verificados en matriz Euler YXZ):
    //   frontY > rearY (subida)   => pitch < 0 (levanta la trompa siguiendo el talud)
    //   leftY  > rightY (izq alta)=> roll  > 0 (sube costado izq, baja der, las 4 ruedas apoyadas)
    var frontGroundY = 0.5 * (wheelGroundY[0] + wheelGroundY[1]);
    var rearGroundY  = 0.5 * (wheelGroundY[2] + wheelGroundY[3]);
    var leftGroundY  = 0.5 * (wheelGroundY[0] + wheelGroundY[2]);
    var rightGroundY = 0.5 * (wheelGroundY[1] + wheelGroundY[3]);
    var slopePitch = -Math.atan2(frontGroundY - rearGroundY, spec.wheelbase || 2.58);
    var slopeRoll  =  Math.atan2(leftGroundY  - rightGroundY, spec.trackWidth || 1.76);

    if (this.grounded) {
      var suspSoft = 1.0 / Math.max(0.75, (this.setup.springMultFront + this.setup.springMultRear) * 0.5);
      // Chasis WRC plantado estilo Colin McRae Rally 04 / DiRT:
      // - Cabeceo realista (~1.8° acelerando, ~2.2° frenando -> CERO wheelie / levantamiento de eje en rectas!)
      // - Rolido lateral contenido (~2.6° máx, más firme >100 km/h -> las 4 ruedas siempre apoyadas en curvas rápidas!)
      var hiSpdStiff = 1.0 - clamp((this.speedKmh - 90) / 130, 0, 1) * 0.35;
      var pitchMult = spec.chassisPitchMult || 1.0;
      var rollMultC = spec.chassisRollMult || 1.0;
      var dynPitch = clamp(-this.gLon * 0.020 * suspSoft * hiSpdStiff * pitchMult, -0.048, 0.052);
      var dynRoll  = clamp(-this.gLat * 0.024 * suspSoft * hiSpdStiff * rollMultC, -0.068, 0.068);

      var dropPitch = 0, dropRoll = 0;
      for (var dpi = 0; dpi < 4; dpi++) {
        var dpw = this.wheels[dpi];
        if (!dpw.detached) continue;
        dropPitch += dpw.isFront ? 0.055 : -0.055;
        dropRoll  += (dpw.localAttach.x > 0) ? -0.075 : 0.075;
      }
      var targetPitch = clamp(slopePitch + dynPitch + dropPitch, -0.58, 0.58);
      var targetRoll  = clamp(slopeRoll  + dynRoll  + dropRoll,  -0.52, 0.52);

      // Al coronar una rasante (<=2 ruedas apoyadas y velocidad/subida), aflojar la rigidez de cabeceo para no clavar la trompa
      var crestScale = 1.0;
      if (groundedNow <= 2 && (this.speedKmh > 35 || this.vel.y > 0.4)) {
        crestScale = (groundedNow === 1) ? 0.22 : 0.44;
      }
      var pErr = targetPitch - this.pitch;
      var rErr = targetRoll  - this.roll;
      this.pitchRate += (pErr * (102.0 * crestScale) - this.pitchRate * (17.5 * Math.sqrt(crestScale))) * dt;
      this.rollRate  += (rErr * 112.0 - this.rollRate  * 18.5) * dt;

      this.pitch = clamp(this.pitch + this.pitchRate * dt, -0.68, 0.68);
      this.roll  = clamp(this.roll  + this.rollRate  * dt, -0.68, 0.68);
    } else {
      // En el aire (salto): conserva inercia natural + leve control de cabeceo con gas (levanta morro) y freno (baja morro)
      var airTrim = (throttle * -0.48 + brake * 0.58);
      var airPitchTarget = clamp(-this.vel.y * 0.018 + 0.03, -0.22, 0.24);
      this.pitchRate += ((airPitchTarget - this.pitch) * 2.4 - this.pitchRate * 1.9 + airTrim * 1.8) * dt;
      this.rollRate  += (-this.roll * 1.6 - this.rollRate * 2.2) * dt;
      this.pitch = clamp(this.pitch + this.pitchRate * dt, -0.68, 0.68);
      this.roll  = clamp(this.roll  + this.rollRate  * dt, -0.78, 0.78);
    }

    // Construir Quaternion limpio y coherente desde (pitch, heading, roll)
    _euler.set(this.pitch, this.heading, this.roll, "YXZ");
    this.quat.setFromEuler(_euler);
    this.angVel.set(this.pitchRate, this.yawRate, this.rollRate);

    // --------------------------------------------------------
    // 6. Actualizar telemetría individual de las 4 ruedas
    //    (giro, dirección y slip para audio, partículas y HUD)
    // --------------------------------------------------------
    this.slipAngleDeg = THREE.MathUtils.radToDeg(chassisSlipRad);
    var slipMag = Math.abs(this.slipAngleDeg);
    this.isDrifting = this.grounded && this.speedKmh > 24 && (slipMag > 10 || hbOn);

    for (var i = 0; i < 4; i++) {
      var w = this.wheels[i];
      w.steerAngle = w.isFront ? this.steerAngle : 0;

      // Velocidad angular realista por rueda (bloqueo real al frenar/freno de mano)
      var targetOmega = vFwd / Rw;
      if (!w.isFront && hbOn) {
        targetOmega = 0; // ruedas traseras bloqueadas con freno de mano
      } else if (brake > 0.75 && !this.absEnabled && this.speedKmh > 25) {
        targetOmega *= 0.25;
      } else if (throttle > 0.6 && surf.muLon < 1.1 && this.grounded) {
        targetOmega += throttle * (1.2 - surf.muLon) * 10.0;
      }

      w.omega = lerp(w.omega, targetOmega, clamp(22 * dt, 0, 1));
      w.spinAngle += w.omega * dt;

      var wSpeed = w.omega * Rw;
      var denom = Math.max(Math.abs(vFwd), Math.abs(wSpeed), 2.0);
      w.slipRatio = clamp((wSpeed - vFwd) / denom, -1.0, 1.0);
      w.slipAngle = chassisSlipRad;
      w.combinedSlip = w.contact
        ? clamp(Math.hypot(w.slipRatio * 0.8, Math.sin(chassisSlipRad) * 1.4) + (!w.isFront && hbOn ? 0.8 : 0), 0, 1.0)
        : 0;
    }
  };

  window.CMR.RallyRigidPhysics = RallyRigidPhysics;
})();
