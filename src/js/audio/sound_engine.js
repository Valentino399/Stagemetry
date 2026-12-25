/* ==========================================================
   STAGEMETRY v4.12 — Motor de Audio de Combustión Real (Web Audio API)
   Síntesis orgánica multi-capa SIN sonido eléctrico, con 11 motores únicos:
   - Tablas armónicas `PeriodicWave` por arquitectura real:
     * Subaru Impreza WRC '04 (EJ20 Boxer UEL: golpe desigual grave)
     * Audi Quattro S1 E2 (5 cilindros en línea: warble mítico + flutter)
     * VW Golf IV R32 '05 (3.2 VR6 atmosférico: aullido metálico sin turbo)
     * Pajero Evo MPR10 (4.0 V6 Dakar atmosférico: trueno grave profundo)
     * Lancer Evo VIII (4G63 4-cil rasposo + ALS agresivo)
     * Focus RS WRC (Duratec barítono profundo + burbujeo de escape)
     * Peugeot 206 WRC / Citroën Xsara WRC / Škoda Fabia WRC (I4 competición)
     * Lancia Delta Integrale (16v italiano áspero + descarga turbo)
     * Peugeot 205 T16 Evo 2 (motor central 8300 RPM chillón Grupo B)
   - Modulación por pulsos de explosión + ruido de escape/admisión filtrado
     + doble resonador de caño de escape + saturación asimétrica de válvulas.
   - Cambios secuenciales con corte seco de encendido, clunk mecánico y
     burbujeo real de retención (overrun) al soltar el acelerador!
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var audioCtx = null;
  var masterGain = null;
  var worldGain = null;
  var intercomDuckGain = null;
  var ambientGain = null;
  var noiseBuffer = null;
  var brownNoiseBuffer = null;
  var crowdVoiceBuffer = null;
  var crowdClapBuffer = null;
  var cabinExtFilter = null;
  var cabinBodyResFilter = null;
  var gearboxHarmOsc = null;
  var gearboxHarmGain = null;
  var cabinBlend = 0.0;
  var underbodyPingTimer = 0.0;
  var initialized = false;
  var muted = false;
  var isMobAudio = false;
  var lastWorldSilent = null;
  var lastResumeTryMs = 0;
  var mobAmbTick = 0;
  var mobAmbDtAcc = 0;
  var masterVolume = 0.76;
  var ambientVolume = 0.85;

  // Cadena de Combustión del Motor (6 capas orgánicas)
  var engineOsc1 = null, engineOsc2 = null, engineSub = null;
  var osc2Gain = null, subGain = null;
  var chugOsc = null, chugDepthGain = null, combModGain = null;
  var exhaustNoiseSrc = null, exhaustNoiseFilter = null, exhaustNoiseGain = null;
  var intakeNoiseSrc = null, intakeNoiseFilter = null, intakeNoiseGain = null;
  var engineShaper = null;
  var formant1 = null, formant2 = null;
  var engineFilter = null, engineGain = null;

  // Transmisión secuencial sutil + Turbo de aire real (SIN pitido eléctrico!)
  var gearboxOsc = null, gearboxFilter = null, gearboxGain = null;
  var turboAirSrc = null, turboAirFilter = null, turboAirGain = null;
  var turboWhistleOsc = null, turboWhistleGain = null;

  // Superficie y ambiente
  var gravelSrc = null, gravelFilter = null, gravelGain = null;
  var screechSrc = null, screechFilter = null, screechGain = null;
  var rainSrc = null, rainFilter = null, rainGain = null;
  var tunnelSendBus = null, tunnelWetGain = null, tunnelEchoGain = null, tunnelResFilter = null;
  var heliGain = null, heliChopLfo = null, heliPanner = null, heliTurbOsc = null, heliSubOsc = null, heliAirFilter = null;
  var splashGain = null, splashFilter = null;

  // Ambiente WRC Pro: Multitud 3-formantes (gritos/ovación), viento alpino, siseo de bengalas e intercomunicador de casco!
  var crowdGain = null, crowdPanner = null, crowdFilter = null;
  var clapBedGain = null, clapBedPanner = null;
  var windGain = null, windFilter = null, windLfo = null;
  var flareGain = null, flareFilter = null, flareRoarGain = null, flareRoarFilter = null;
  var flareSputterTimer = 0.0;
  var liveFlarePan = 0.0;
  var intercomBedGain = null;

  var liveCrowdTarget = 0.0;
  var liveCrowdSmooth = 0.0;
  var liveCrowdPan = 0.0;
  var liveFlareTarget = 0.0;
  var crowdEventTimer = 1.4;
  var airhornCooldown = 2.0;
  var gaspCooldown = 0.0;
  var clapBurstCooldown = 0.0;
  var shutterCooldown = 0.0;
  var finishCheerTimer = 0.0;
  var intercomActive = false;

  // 11 PERFILES REALES DE MOTOR DE COMBUSTIÓN (arquitectura, orden de encendido, formantes y carácter!)
  var ENGINE_PROFILES = {
    sedan_impreza: {
      name: "2.0L H4 TURBO",
      arch: "boxer",
      cyl: 4, pitchScale: 0.90,
      order2: 0.50, osc2Mix: 0.68, subMix: 0.62, detune2: -14,
      chugOrder: 0.25, chugAmt: 0.36, // Golpe desigual característico Subaru!
      drive: 34, asym: 0.22,
      f1Hz: 155, f1Gain: 9.5, f1Q: 1.8,
      f2Hz: 520, f2Gain: 5.5, f2Q: 1.5,
      lpBase: 260, lpRange: 2100,
      exhaustNoise: 0.28, intakeNoise: 0.14,
      isTurbo: true, turboVol: 0.85, gbVol: 0.55, burble: 0.85
    },
    coupe_quattro: {
      name: "2.1L I5 TURBO CLASE B",
      arch: "inline5",
      cyl: 5, pitchScale: 0.92,
      order2: 0.40, osc2Mix: 0.62, subMix: 0.56, detune2: -16,
      chugOrder: 0.20, chugAmt: 0.34, // Warble inconfundible de 5 cilindros!
      drive: 44, asym: 0.28,
      f1Hz: 195, f1Gain: 10.0, f1Q: 2.1,
      f2Hz: 760, f2Gain: 7.2, f2Q: 1.8,
      lpBase: 300, lpRange: 2650,
      exhaustNoise: 0.34, intakeNoise: 0.20,
      isTurbo: true, turboVol: 1.25, gbVol: 0.45, burble: 1.00
    },
    // Cuatro cilindros atmosférico de carrera: sube alto, sin turbo ni soplido
    i4_na_race: {
      name: "2.0L 16V ATMOSFÉRICO",
      arch: "i4",
      cyl: 4, pitchScale: 1.06,
      order2: 2.0, osc2Mix: 0.58, subMix: 0.30, detune2: 6,
      chugOrder: 0.5, chugAmt: 0.14,
      drive: 30, asym: 0.16,
      f1Hz: 300, f1Gain: 8.0, f1Q: 2.2,
      f2Hz: 1350, f2Gain: 9.5, f2Q: 2.6,
      lpBase: 380, lpRange: 3600,
      exhaustNoise: 0.24, intakeNoise: 0.34,
      isTurbo: false, turboVol: 0.0, gbVol: 0.50, burble: 0.60
    },
    // Cuatro cilindros grande de dos árboles: más grave y áspero
    i4_na_big: {
      name: "2.4L 16V ATMOSFÉRICO",
      arch: "i4",
      cyl: 4, pitchScale: 0.94,
      order2: 2.0, osc2Mix: 0.62, subMix: 0.46, detune2: -8,
      chugOrder: 0.5, chugAmt: 0.20,
      drive: 36, asym: 0.20,
      f1Hz: 210, f1Gain: 9.0, f1Q: 2.0,
      f2Hz: 900, f2Gain: 8.0, f2Q: 2.0,
      lpBase: 300, lpRange: 2900,
      exhaustNoise: 0.30, intakeNoise: 0.30,
      isTurbo: false, turboVol: 0.0, gbVol: 0.55, burble: 0.75
    },
    // Seis cilindros en línea turbo (3.0L I6 Turbo JDM estilo 7M-GTE / 2JZ)
    i6_turbo: {
      name: "3.0L I6 TURBO",
      arch: "inline6",
      cyl: 6, pitchScale: 0.90,
      order2: 1.50, osc2Mix: 0.64, subMix: 0.50, detune2: -6,
      chugOrder: 0.333, chugAmt: 0.14,
      drive: 34, asym: 0.16,
      f1Hz: 225, f1Gain: 9.8, f1Q: 2.3,
      f2Hz: 1180, f2Gain: 9.2, f2Q: 2.5,
      lpBase: 320, lpRange: 3500,
      exhaustNoise: 0.30, intakeNoise: 0.28,
      isTurbo: true, turboVol: 1.15, gbVol: 0.28, burble: 0.92
    },
    hatch_golf: {
      name: "3.2L V6 ATMOSFÉRICO",
      arch: "vr6",
      cyl: 6, pitchScale: 0.86,
      order2: 1.50, osc2Mix: 0.52, subMix: 0.44, detune2: -5,
      chugOrder: 0.333, chugAmt: 0.18,
      drive: 24, asym: 0.12,
      f1Hz: 240, f1Gain: 8.5, f1Q: 2.3,
      f2Hz: 1080, f2Gain: 8.0, f2Q: 2.2, // Aullido metálico VR6 limpio!
      lpBase: 340, lpRange: 3000,
      exhaustNoise: 0.22, intakeNoise: 0.26,
      isTurbo: false, turboVol: 0.0, gbVol: 0.35, burble: 0.45
    },
    raid_mpr10: {
      name: "4.0L V6 RALLY RAID",
      arch: "v6_raid",
      cyl: 6, pitchScale: 0.68,
      order2: 0.50, osc2Mix: 0.58, subMix: 0.72, detune2: -8,
      chugOrder: 0.333, chugAmt: 0.26,
      drive: 32, asym: 0.18,
      f1Hz: 125, f1Gain: 11.0, f1Q: 1.7, // Trueno grave de 4.0L!
      f2Hz: 460, f2Gain: 6.5, f2Q: 1.5,
      lpBase: 220, lpRange: 1950,
      exhaustNoise: 0.32, intakeNoise: 0.24,
      isTurbo: false, turboVol: 0.0, gbVol: 0.30, burble: 0.55
    },
    sedan_evo: {
      name: "2.0L I4-R TURBO",
      arch: "i4_rasp",
      cyl: 4, pitchScale: 1.02,
      order2: 1.50, osc2Mix: 0.48, subMix: 0.38, detune2: 7,
      chugOrder: 0.50, chugAmt: 0.24,
      drive: 42, asym: 0.26,
      f1Hz: 215, f1Gain: 8.0, f1Q: 1.8,
      f2Hz: 940, f2Gain: 8.2, f2Q: 2.0, // Rasp metálico agresivo 4G63!
      lpBase: 290, lpRange: 2700,
      exhaustNoise: 0.32, intakeNoise: 0.18,
      isTurbo: true, turboVol: 1.05, gbVol: 0.65, burble: 0.95
    },
    hatch_focus: {
      name: "2.0L I4 PRO TURBO",
      arch: "i4_deep",
      cyl: 4, pitchScale: 0.94,
      order2: 0.75, osc2Mix: 0.52, subMix: 0.50, detune2: -6,
      chugOrder: 0.50, chugAmt: 0.28,
      drive: 36, asym: 0.20,
      f1Hz: 180, f1Gain: 9.2, f1Q: 1.7, // Barítono WRC profundo!
      f2Hz: 680, f2Gain: 6.4, f2Q: 1.6,
      lpBase: 265, lpRange: 2350,
      exhaustNoise: 0.30, intakeNoise: 0.16,
      isTurbo: true, turboVol: 0.90, gbVol: 0.60, burble: 0.90
    },
    hatch_206: {
      name: "2.0L I4-S TURBO",
      arch: "i4_scream",
      cyl: 4, pitchScale: 1.12,
      order2: 1.50, osc2Mix: 0.45, subMix: 0.30, detune2: 9,
      chugOrder: 0.50, chugAmt: 0.20,
      drive: 36, asym: 0.22,
      f1Hz: 255, f1Gain: 7.5, f1Q: 2.0,
      f2Hz: 1180, f2Gain: 8.5, f2Q: 2.1, // Agudo chillón francés!
      lpBase: 320, lpRange: 2900,
      exhaustNoise: 0.28, intakeNoise: 0.20,
      isTurbo: true, turboVol: 0.95, gbVol: 0.70, burble: 0.85
    },
    hatch_xsara: {
      name: "2.0L I4-X TURBO",
      arch: "i4_crisp",
      cyl: 4, pitchScale: 1.08,
      order2: 2.00, osc2Mix: 0.42, subMix: 0.34, detune2: 5,
      chugOrder: 0.50, chugAmt: 0.22,
      drive: 38, asym: 0.20,
      f1Hz: 235, f1Gain: 8.2, f1Q: 2.1,
      f2Hz: 1020, f2Gain: 7.8, f2Q: 1.9,
      lpBase: 300, lpRange: 2750,
      exhaustNoise: 0.28, intakeNoise: 0.19,
      isTurbo: true, turboVol: 0.92, gbVol: 0.68, burble: 0.88
    },
    hatch_fabia: {
      name: "2.0L 20V PRO TURBO",
      arch: "i4_deep",
      cyl: 4, pitchScale: 0.98,
      order2: 1.33, osc2Mix: 0.48, subMix: 0.42, detune2: -7,
      chugOrder: 0.50, chugAmt: 0.25,
      drive: 33, asym: 0.18,
      f1Hz: 205, f1Gain: 8.4, f1Q: 1.9,
      f2Hz: 810, f2Gain: 6.8, f2Q: 1.7,
      lpBase: 280, lpRange: 2500,
      exhaustNoise: 0.29, intakeNoise: 0.18,
      isTurbo: true, turboVol: 0.88, gbVol: 0.60, burble: 0.80
    },
    hatch_delta: {
      name: "2.0L 16V TURBO",
      arch: "i4_rasp",
      cyl: 4, pitchScale: 0.96,
      order2: 0.66, osc2Mix: 0.56, subMix: 0.48, detune2: -11,
      chugOrder: 0.25, chugAmt: 0.31, // Carácter italiano áspero!
      drive: 43, asym: 0.27,
      f1Hz: 175, f1Gain: 9.4, f1Q: 1.9,
      f2Hz: 720, f2Gain: 7.6, f2Q: 1.8,
      lpBase: 270, lpRange: 2550,
      exhaustNoise: 0.34, intakeNoise: 0.18,
      isTurbo: true, turboVol: 1.15, gbVol: 0.42, burble: 0.95
    },
    hatch_205t16: {
      name: "1.8L MID-ENGINE GROUP B",
      arch: "i4_scream",
      cyl: 4, pitchScale: 1.18,
      order2: 1.50, osc2Mix: 0.50, subMix: 0.28, detune2: 11,
      chugOrder: 0.50, chugAmt: 0.26,
      drive: 46, asym: 0.28,
      f1Hz: 270, f1Gain: 8.5, f1Q: 2.2,
      f2Hz: 1320, f2Gain: 9.0, f2Q: 2.2, // Chillido brutal motor central detrás del piloto!
      lpBase: 340, lpRange: 3150,
      exhaustNoise: 0.35, intakeNoise: 0.24,
      isTurbo: true, turboVol: 1.30, gbVol: 0.58, burble: 1.00
    },
    coupe_gt: {
      name: "4.0L V8 TWIN-TURBO",
      arch: "i4_deep",
      cyl: 8, pitchScale: 0.84,
      order2: 1.50, osc2Mix: 0.62, subMix: 0.68, detune2: -10,
      chugOrder: 0.25, chugAmt: 0.22,
      drive: 38, asym: 0.20,
      f1Hz: 155, f1Gain: 10.2, f1Q: 1.8,
      f2Hz: 780, f2Gain: 8.4, f2Q: 2.0,
      lpBase: 280, lpRange: 3100,
      exhaustNoise: 0.30, intakeNoise: 0.24,
      isTurbo: true, turboVol: 0.92, gbVol: 0.40, burble: 0.78
    },
    hyper_mid: {
      name: "8.0L W16 QUAD-TURBO",
      arch: "i4_scream",
      cyl: 12, pitchScale: 1.18,
      order2: 2.00, osc2Mix: 0.58, subMix: 0.54, detune2: 8,
      chugOrder: 0.125, chugAmt: 0.10,
      drive: 32, asym: 0.14,
      f1Hz: 240, f1Gain: 9.0, f1Q: 2.2,
      f2Hz: 1420, f2Gain: 9.6, f2Q: 2.4,
      lpBase: 360, lpRange: 3900,
      exhaustNoise: 0.26, intakeNoise: 0.34,
      isTurbo: true, turboVol: 1.15, gbVol: 0.28, burble: 0.52
    },
    offroad_4x4: {
      name: "3.6L V6 4X4",
      arch: "v6_raid",
      cyl: 6, pitchScale: 0.66,
      order2: 0.50, osc2Mix: 0.60, subMix: 0.76, detune2: -10,
      chugOrder: 0.333, chugAmt: 0.28,
      drive: 28, asym: 0.16,
      f1Hz: 120, f1Gain: 10.5, f1Q: 1.6,
      f2Hz: 420, f2Gain: 6.0, f2Q: 1.5,
      lpBase: 210, lpRange: 1750,
      exhaustNoise: 0.30, intakeNoise: 0.22,
      isTurbo: false, turboVol: 0.0, gbVol: 0.18, burble: 0.38
    },
    flat6_gt3: {
      name: "4.0L FLAT-6 GT3",
      arch: "i4_scream", cyl: 6, pitchScale: 1.08,
      order2: 1.50, osc2Mix: 0.64, subMix: 0.42, detune2: 6,
      chugOrder: 0.33, chugAmt: 0.18, drive: 34, asym: 0.18,
      f1Hz: 210, f1Gain: 9.8, f1Q: 2.3, f2Hz: 1280, f2Gain: 9.4, f2Q: 2.5,
      lpBase: 340, lpRange: 3800, exhaustNoise: 0.32, intakeNoise: 0.28,
      isTurbo: false, turboVol: 0.0, gbVol: 0.56, burble: 0.62
    },
    v10_gt3: {
      name: "5.2L V10 GT3",
      arch: "i4_scream", cyl: 10, pitchScale: 1.24,
      order2: 2.00, osc2Mix: 0.60, subMix: 0.40, detune2: 9,
      chugOrder: 0.20, chugAmt: 0.14, drive: 36, asym: 0.16,
      f1Hz: 260, f1Gain: 9.2, f1Q: 2.4, f2Hz: 1520, f2Gain: 10.2, f2Q: 2.6,
      lpBase: 380, lpRange: 4200, exhaustNoise: 0.30, intakeNoise: 0.32,
      isTurbo: false, turboVol: 0.0, gbVol: 0.52, burble: 0.58
    },
    v12_na: {
      name: "6.5L V12 NA",
      arch: "i4_scream", cyl: 12, pitchScale: 1.32,
      order2: 1.50, osc2Mix: 0.56, subMix: 0.36, detune2: 5,
      chugOrder: 0.16, chugAmt: 0.10, drive: 30, asym: 0.12,
      f1Hz: 290, f1Gain: 8.8, f1Q: 2.5, f2Hz: 1680, f2Gain: 10.5, f2Q: 2.8,
      lpBase: 400, lpRange: 4500, exhaustNoise: 0.28, intakeNoise: 0.36,
      isTurbo: false, turboVol: 0.0, gbVol: 0.34, burble: 0.48
    },
    rotary_13b: {
      name: "1.3L ROTARY TWIN-TURBO",
      arch: "i4_scream", cyl: 4, pitchScale: 1.42,
      order2: 2.00, osc2Mix: 0.72, subMix: 0.28, detune2: 14,
      chugOrder: 0.50, chugAmt: 0.16, drive: 38, asym: 0.22,
      f1Hz: 320, f1Gain: 10.4, f1Q: 2.6, f2Hz: 1850, f2Gain: 9.8, f2Q: 2.4,
      lpBase: 420, lpRange: 4600, exhaustNoise: 0.34, intakeNoise: 0.24,
      isTurbo: true, turboVol: 0.88, gbVol: 0.24, burble: 0.86
    },
    v8_lmdh: {
      name: "5.5L V8 HYBRID PROTO",
      arch: "i4_deep", cyl: 8, pitchScale: 0.78,
      order2: 0.50, osc2Mix: 0.66, subMix: 0.78, detune2: -12,
      chugOrder: 0.25, chugAmt: 0.26, drive: 42, asym: 0.22,
      f1Hz: 138, f1Gain: 11.2, f1Q: 1.9, f2Hz: 720, f2Gain: 8.8, f2Q: 2.0,
      lpBase: 260, lpRange: 3000, exhaustNoise: 0.36, intakeNoise: 0.26,
      isTurbo: false, turboVol: 0.0, gbVol: 0.62, burble: 0.72
    },
    i4_rally1: {
      name: "1.6L RALLY1 HYBRID",
      arch: "i4_scream", cyl: 4, pitchScale: 0.96,
      order2: 1.50, osc2Mix: 0.58, subMix: 0.52, detune2: 4,
      chugOrder: 0.25, chugAmt: 0.24, drive: 40, asym: 0.24,
      f1Hz: 185, f1Gain: 10.6, f1Q: 2.1, f2Hz: 960, f2Gain: 9.2, f2Q: 2.2,
      lpBase: 300, lpRange: 3400, exhaustNoise: 0.34, intakeNoise: 0.30,
      isTurbo: true, turboVol: 1.25, gbVol: 0.64, burble: 0.96
    }
  };
  var activeChassisType = "hatch_focus";
  var currentProfile = ENGINE_PROFILES.hatch_focus;
  var waveCache = {};

  var prevThrottle = 0;
  var prevBoost = 0;
  var bovCooldown = 0;
  var limiterPhase = 0;
  var jitterPhase = 0;
  var shiftCutAudioTimer = 0;
  var burbleTimer = 0;
  var lastBackfireTime = 0;
  var lastBottomOutTime = 0;

  // Saturación asimétrica (simula pulsos de escape de combustión con armónicos pares+impares orgánicos!)
  function makeCombustionCurve(amount, asym) {
    var n = 512;
    var curve = new Float32Array(n);
    var bias = asym || 0.20;
    var k = Math.max(4, amount || 30);
    for (var i = 0; i < n; i++) {
      var x = (i * 2) / n - 1;
      var xb = x + bias * x * x;
      curve[i] = Math.tanh(xb * (k * 0.085));
    }
    return curve;
  }

  // Tablas armónicas PeriodicWave únicas por arquitectura de motor (nunca un diente de sierra puro!)
  function getEnginePeriodicWave(ctx, arch) {
    if (waveCache[arch]) return waveCache[arch];
    var N = 24;
    var real = new Float32Array(N);
    var imag = new Float32Array(N);
    var mags;
    if (arch === "boxer") {
      // Boxer UEL: gran 1ra, 2da y 3ra con pulsación grave llena
      mags = [0, 1.00, 0.82, 0.45, 0.52, 0.26, 0.32, 0.16, 0.18, 0.11, 0.10, 0.07, 0.06, 0.04, 0.04, 0.03];
    } else if (arch === "inline5") {
      // 5 cilindros: ricos armónicos impares + 2do/5to con timbre ronco y metálico
      mags = [0, 0.92, 0.65, 0.78, 0.34, 0.68, 0.28, 0.42, 0.20, 0.26, 0.22, 0.14, 0.12, 0.08, 0.07, 0.05];
    } else if (arch === "inline6") {
      // Seis en línea turbo: fundamental plena + 3ra y 6ta armónicas suaves y metálicas
      mags = [0, 0.94, 0.66, 0.92, 0.36, 0.28, 0.72, 0.20, 0.26, 0.42, 0.16, 0.13, 0.22, 0.09, 0.07, 0.05];
    } else if (arch === "vr6") {
      // VR6 atmosférico: limpio, denso en 2da, 3ra y 6ta (canto metálico sedoso!)
      mags = [0, 0.85, 0.72, 0.96, 0.40, 0.32, 0.64, 0.22, 0.24, 0.36, 0.14, 0.12, 0.16, 0.08, 0.06, 0.05];
    } else if (arch === "v6_raid") {
      // V6 4.0L Dakar: fundamental y 2do/3ro masivos, agudos contenidos
      mags = [0, 1.00, 0.88, 0.66, 0.42, 0.28, 0.24, 0.14, 0.11, 0.08, 0.06, 0.04, 0.03, 0.02, 0.02, 0.01];
    } else if (arch === "i4_scream") {
      // I4 16v/Grupo B chillón: fuerte presencia en armónicos 3-10
      mags = [0, 0.78, 0.86, 0.74, 0.62, 0.54, 0.44, 0.38, 0.30, 0.24, 0.19, 0.15, 0.12, 0.09, 0.07, 0.05];
    } else if (arch === "i4_rasp") {
      // 4G63 / Delta: mordida agresiva en medios-altos
      mags = [0, 0.88, 0.78, 0.72, 0.54, 0.48, 0.36, 0.32, 0.24, 0.18, 0.15, 0.11, 0.09, 0.07, 0.05, 0.04];
    } else {
      // WRC I4 barítono / crisp
      mags = [0, 0.95, 0.84, 0.60, 0.48, 0.34, 0.30, 0.22, 0.18, 0.13, 0.10, 0.08, 0.06, 0.05, 0.04, 0.03];
    }
    for (var i = 1; i < mags.length && i < N; i++) {
      // Fases ligeramente escalonadas para simular pulsos impulsivos de escape en vez de onda de sintetizador
      var ph = i * 0.62;
      real[i] = mags[i] * Math.cos(ph);
      imag[i] = mags[i] * Math.sin(ph);
    }
    var wave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
    waveCache[arch] = wave;
    return wave;
  }

  function createNoiseBuffer(ctx) {
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Ruido rosa/marrón suave ideal para el rugido de gases del escape y admisión de aire!
  function createBrownNoiseBuffer(ctx) {
    var len = ctx.sampleRate * 2;
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.08 * w) / 1.08;
      data[i] = Math.max(-1, Math.min(1, last * 3.4));
    }
    return buf;
  }

  // Buffers estéreo pre-renderizados de multitud real y aplausos (0 estática VHS!)
  function createCrowdVoiceBuffer(ctx) {
    var sr = ctx.sampleRate || 44100;
    var dur = 4.6;
    var len = Math.floor(sr * dur);
    var buf = ctx.createBuffer(2, len, sr);
    var L = buf.getChannelData(0), R = buf.getChannelData(1);
    var vowels = [[710, 1120], [540, 860], [520, 1680], [430, 980]];
    var numVoices = 30;
    for (var v = 0; v < numVoices; v++) {
      var isFemale = (v % 3 === 0);
      var f0Base = isFemale ? (215 + Math.random() * 90) : (118 + Math.random() * 60);
      var vw = vowels[v % vowels.length];
      var f1 = vw[0] * (0.92 + Math.random() * 0.16);
      var f2 = vw[1] * (0.92 + Math.random() * 0.16);
      var pan = (Math.random() * 2 - 1) * 0.85;
      var gL = Math.cos((pan + 1) * Math.PI * 0.25);
      var gR = Math.sin((pan + 1) * Math.PI * 0.25);
      var r1 = Math.exp(-Math.PI * 105 / sr), a1_1 = -2.0 * r1 * Math.cos(2.0 * Math.PI * f1 / sr), a2_1 = r1 * r1;
      var r2 = Math.exp(-Math.PI * 145 / sr), a1_2 = -2.0 * r2 * Math.cos(2.0 * Math.PI * f2 / sr), a2_2 = r2 * r2;
      var vSamples = Math.floor((0.65 + Math.random() * 0.80) * sr);
      var startIdx = Math.floor(Math.random() * len);
      var pitchLift = (Math.random() - 0.35) * 0.18;
      var vibRate = 4.6 + Math.random() * 2.0;
      var ampV = 0.75 + Math.random() * 0.50;
      var ph = Math.random() * 6.283, y1a = 0, y2a = 0, y1b = 0, y2b = 0;
      for (var s = 0; s < vSamples; s++) {
        var frac = s / vSamples;
        var env = Math.sin(frac * Math.PI); env = env * env;
        var fNow = f0Base * (1.0 + pitchLift * Math.sin(frac * Math.PI) + 0.014 * Math.sin(2.0 * Math.PI * vibRate * (s / sr)));
        ph += (2.0 * Math.PI * fNow) / sr;
        var glot = Math.sin(ph) + 0.54 * Math.sin(2 * ph) + 0.30 * Math.sin(3 * ph) + 0.16 * Math.sin(4 * ph);
        var o1 = (1.0 - r1) * glot - a1_1 * y1a - a2_1 * y2a; y2a = y1a; y1a = o1;
        var o2 = (1.0 - r2) * glot - a1_2 * y1b - a2_2 * y2b; y2b = y1b; y1b = o2;
        var sm = (o1 * 0.68 + o2 * 0.32) * env * ampV;
        var idx = (startIdx + s) % len;
        L[idx] += sm * gL; R[idx] += sm * gR;
      }
    }
    var lpA = 1.0 - Math.exp(-2.0 * Math.PI * 2100 / sr), lpL = 0, lpR = 0, peak = 0.001;
    for (var i = 0; i < len; i++) {
      lpL += lpA * (L[i] - lpL); lpR += lpA * (R[i] - lpR);
      L[i] = lpL; R[i] = lpR;
      var a = Math.max(Math.abs(lpL), Math.abs(lpR)); if (a > peak) peak = a;
    }
    var norm = 0.70 / peak;
    for (var j = 0; j < len; j++) { L[j] *= norm; R[j] *= norm; }
    return buf;
  }

  function createCrowdClapBuffer(ctx) {
    var sr = ctx.sampleRate || 44100;
    var len = Math.floor(sr * 3.8);
    var buf = ctx.createBuffer(2, len, sr);
    var L = buf.getChannelData(0), R = buf.getChannelData(1);
    for (var c = 0; c < 180; c++) {
      var startIdx = Math.floor(Math.random() * len);
      var pan = (Math.random() * 2 - 1) * 0.88;
      var gL = Math.cos((pan + 1) * Math.PI * 0.25), gR = Math.sin((pan + 1) * Math.PI * 0.25);
      var amp = 0.45 + Math.random() * 0.60;
      var fC1 = 880 + Math.random() * 440, fC2 = 1750 + Math.random() * 680;
      var r1 = Math.exp(-Math.PI * 280 / sr), a1_1 = -2.0 * r1 * Math.cos(2.0 * Math.PI * fC1 / sr), a2_1 = r1 * r1;
      var r2 = Math.exp(-Math.PI * 420 / sr), a1_2 = -2.0 * r2 * Math.cos(2.0 * Math.PI * fC2 / sr), a2_2 = r2 * r2;
      var decayS = 0.015 + Math.random() * 0.012, tapGap = Math.floor((0.007 + Math.random() * 0.005) * sr);
      var cLen = Math.floor(0.052 * sr), y1a = 0, y2a = 0, y1b = 0, y2b = 0;
      for (var s = 0; s < cLen; s++) {
        var t = s / sr;
        var exc = (Math.random() * 2 - 1) * (Math.exp(-t / decayS) + (s >= tapGap ? 0.55 * Math.exp(-(s - tapGap) / (sr * decayS * 0.85)) : 0));
        var o1 = (1.0 - r1) * exc - a1_1 * y1a - a2_1 * y2a; y2a = y1a; y1a = o1;
        var o2 = (1.0 - r2) * exc - a1_2 * y1b - a2_2 * y2b; y2b = y1b; y1b = o2;
        var idx = (startIdx + s) % len;
        L[idx] += (o1 * 0.65 + o2 * 0.35) * amp * gL; R[idx] += (o1 * 0.65 + o2 * 0.35) * amp * gR;
      }
    }
    var peak = 0.001;
    for (var i = 0; i < len; i++) { var a = Math.max(Math.abs(L[i]), Math.abs(R[i])); if (a > peak) peak = a; }
    var norm = 0.66 / peak;
    for (var j = 0; j < len; j++) { L[j] *= norm; R[j] *= norm; }
    return buf;
  }

  function playUnderbodyPing(intensity) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.2, Math.min(1.0, intensity || 0.6));
    var osc = audioCtx.createOscillator();
    osc.type = "triangle";
    var f0 = 1450 + Math.random() * 2200;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f0 * 0.48, now + 0.028);
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.055 * k, now + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.032);
    osc.connect(g); g.connect(worldGain);
    osc.start(now); osc.stop(now + 0.038);
  }

  function createTunnelImpulseBuffer(ctx) {
    var dur = 1.35;
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var data = buf.getChannelData(ch);
      for (var i = 0; i < len; i++) {
        var t = i / len;
        var env = Math.pow(1.0 - t, 2.6);
        var early = (i === Math.floor(ctx.sampleRate * (0.022 + ch * 0.004)) ||
                     i === Math.floor(ctx.sampleRate * (0.054 + ch * 0.007)) ||
                     i === Math.floor(ctx.sampleRate * (0.095 + ch * 0.005))) ? 0.85 : 0.0;
        data[i] = ((Math.random() * 2 - 1) * 0.65 * env) + early;
      }
    }
    return buf;
  }

  function unlockSilentBuffer(ctx) {
    try {
      var b = ctx.createBuffer(1, 1, ctx.sampleRate || 22050);
      var s = ctx.createBufferSource();
      s.buffer = b;
      s.connect(ctx.destination);
      s.start(0);
    } catch (e) {}
  }

  function tryResumeContext() {
    if (!audioCtx || document.hidden) return;
    if (audioCtx.state === "suspended" || audioCtx.state === "interrupted") {
      try {
        var p = audioCtx.resume();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } catch (e) {}
    }
  }

  function initAudio() {
    try {
      if (navigator.audioSession && navigator.audioSession.type !== "playback") {
        navigator.audioSession.type = "playback";
      }
    } catch (eSess) {}
    if (initialized) {
      tryResumeContext();
      return;
    }
    var AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    isMobAudio = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    try {
      audioCtx = new AudioCtor({ latencyHint: isMobAudio ? "playback" : "interactive" });
    } catch (eOpt) {
      try { audioCtx = new AudioCtor(); } catch (e) { return; }
    }
    tryResumeContext();
    unlockSilentBuffer(audioCtx);

    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : masterVolume;
    // Limitador de salida: en celular más suave (-6 dB) para evitar bombeo al competir con bajos
    var outLimiter = audioCtx.createDynamicsCompressor ? audioCtx.createDynamicsCompressor() : null;
    if (outLimiter) {
      outLimiter.threshold.value = isMobAudio ? -6 : -9;
      outLimiter.knee.value = isMobAudio ? 10 : 8;
      outLimiter.ratio.value = isMobAudio ? 8 : 12;
      outLimiter.attack.value = 0.004;
      outLimiter.release.value = 0.20;
      masterGain.connect(outLimiter);
      outLimiter.connect(audioCtx.destination);
    } else {
      masterGain.connect(audioCtx.destination);
    }
    worldGain = audioCtx.createGain();
    worldGain.gain.value = 0.0;
    if (isMobAudio) {
      // En parlantes de celular (< 85 Hz es inaudible y solo dispara el limitador aplastando el motor)
      var mobHp = audioCtx.createBiquadFilter();
      mobHp.type = "highpass";
      mobHp.frequency.value = 85;
      mobHp.Q.value = 0.707;
      worldGain.connect(mobHp);
      mobHp.connect(masterGain);
    } else {
      worldGain.connect(masterGain);
    }

    // Bus con atenuación automática (ducking estilo WRC 25) cuando habla el copiloto por intercomunicador!
    intercomDuckGain = audioCtx.createGain();
    intercomDuckGain.gain.value = 1.0;
    intercomDuckGain.connect(worldGain);

    // v5.10 — Filtro acústico de cabina: en 1ra persona amortigua viento/público/lluvia/rodadura detrás de los vidrios!
    cabinExtFilter = audioCtx.createBiquadFilter();
    cabinExtFilter.type = "lowpass";
    cabinExtFilter.frequency.value = 18000;
    cabinExtFilter.Q.value = 0.72;
    cabinExtFilter.connect(worldGain);

    // Resonador de carrocería interior (realce cálido en 185 Hz SOLO dentro de la cabina!)
    cabinBodyResFilter = audioCtx.createBiquadFilter();
    cabinBodyResFilter.type = "peaking";
    cabinBodyResFilter.frequency.value = 185;
    cabinBodyResFilter.Q.value = 1.25;
    cabinBodyResFilter.gain.value = 0.0;
    cabinBodyResFilter.connect(intercomDuckGain);

    // Bus dedicado de sonido ambiental conectado a través del filtro de cabina!
    ambientGain = audioCtx.createGain();
    ambientGain.gain.value = ambientVolume;
    ambientGain.connect(cabinExtFilter);

    noiseBuffer = createNoiseBuffer(audioCtx);
    brownNoiseBuffer = createBrownNoiseBuffer(audioCtx);
    crowdVoiceBuffer = createCrowdVoiceBuffer(audioCtx);
    crowdClapBuffer  = createCrowdClapBuffer(audioCtx);

    // 0. Cadena de Reverberación + Eco Slapback para Túneles
    tunnelSendBus = audioCtx.createGain();
    tunnelSendBus.gain.value = 1.0;

    tunnelResFilter = audioCtx.createBiquadFilter();
    tunnelResFilter.type = "bandpass";
    tunnelResFilter.frequency.value = 520;
    tunnelResFilter.Q.value = 0.72;

    // v5.5 — En celular o nivel Bajo no se arma la reverberación larga del túnel (queda el eco corto):
    // es el nodo más pesado del hilo de sonido.
    var audioLite = isMobAudio || !!(window.CMR.Perf && window.CMR.Perf.isLite());
    var convolver = null;
    if (!audioLite) {
      convolver = audioCtx.createConvolver();
      convolver.buffer = createTunnelImpulseBuffer(audioCtx);
    }

    tunnelWetGain = audioCtx.createGain();
    tunnelWetGain.gain.value = 0.0;

    var echoDelay = audioCtx.createDelay(0.25);
    echoDelay.delayTime.value = 0.064;
    var echoFeedback = audioCtx.createGain();
    echoFeedback.gain.value = 0.34;
    tunnelEchoGain = audioCtx.createGain();
    tunnelEchoGain.gain.value = 0.0;

    tunnelSendBus.connect(tunnelResFilter);
    if (convolver) {
      tunnelResFilter.connect(convolver);
      convolver.connect(tunnelWetGain);
    }
    tunnelWetGain.connect(intercomDuckGain);

    tunnelResFilter.connect(echoDelay);
    echoDelay.connect(echoFeedback);
    echoFeedback.connect(echoDelay);
    echoDelay.connect(tunnelEchoGain);
    tunnelEchoGain.connect(intercomDuckGain);

    // 1. MOTOR DE COMBUSTIÓN MULTI-CAPA (PeriodicWave + Chug AM + Ruido Escape/Admisión + Formantes!)
    combModGain = audioCtx.createGain();
    combModGain.gain.value = 0.85;

    chugOsc = audioCtx.createOscillator();
    chugOsc.type = "triangle";
    chugOsc.frequency.value = 18;
    chugDepthGain = audioCtx.createGain();
    chugDepthGain.gain.value = 0.22;
    chugOsc.connect(chugDepthGain);
    chugDepthGain.connect(combModGain.gain);
    chugOsc.start();

    engineShaper = audioCtx.createWaveShaper();
    engineShaper.curve = makeCombustionCurve(currentProfile.drive, currentProfile.asym);
    engineShaper.oversample = isMobAudio ? "none" : "2x";

    formant1 = audioCtx.createBiquadFilter();
    formant1.type = "peaking";
    formant1.frequency.value = currentProfile.f1Hz;
    formant1.Q.value = currentProfile.f1Q;
    formant1.gain.value = currentProfile.f1Gain;

    formant2 = audioCtx.createBiquadFilter();
    formant2.type = "peaking";
    formant2.frequency.value = currentProfile.f2Hz;
    formant2.Q.value = currentProfile.f2Q;
    formant2.gain.value = currentProfile.f2Gain;

    engineFilter = audioCtx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 420;
    engineFilter.Q.value = 1.6;

    engineGain = audioCtx.createGain();
    engineGain.gain.value = 0.001;

    engineOsc1 = audioCtx.createOscillator();
    engineOsc1.setPeriodicWave(getEnginePeriodicWave(audioCtx, currentProfile.arch));
    engineOsc1.frequency.value = 42;

    engineOsc2 = audioCtx.createOscillator();
    engineOsc2.setPeriodicWave(getEnginePeriodicWave(audioCtx, currentProfile.arch));
    engineOsc2.frequency.value = 32;
    engineOsc2.detune.value = currentProfile.detune2;
    osc2Gain = audioCtx.createGain();
    osc2Gain.gain.value = currentProfile.osc2Mix;

    engineSub = audioCtx.createOscillator();
    engineSub.type = "triangle";
    engineSub.frequency.value = 22;
    subGain = audioCtx.createGain();
    subGain.gain.value = currentProfile.subMix * (isMobAudio ? 0.55 : 1.0);

    // Capa de rugido de gases de escape (ruido marrón modulado por las explosiones!)
    exhaustNoiseSrc = audioCtx.createBufferSource();
    exhaustNoiseSrc.buffer = brownNoiseBuffer;
    exhaustNoiseSrc.loop = true;
    exhaustNoiseFilter = audioCtx.createBiquadFilter();
    exhaustNoiseFilter.type = "bandpass";
    exhaustNoiseFilter.frequency.value = 260;
    exhaustNoiseFilter.Q.value = 1.1;
    exhaustNoiseGain = audioCtx.createGain();
    exhaustNoiseGain.gain.value = 0.16;
    exhaustNoiseSrc.connect(exhaustNoiseFilter);
    exhaustNoiseFilter.connect(exhaustNoiseGain);
    exhaustNoiseSrc.start();

    // Capa de admisión de aire (roar gutural cuando pisás a fondo!)
    intakeNoiseSrc = audioCtx.createBufferSource();
    intakeNoiseSrc.buffer = noiseBuffer;
    intakeNoiseSrc.loop = true;
    intakeNoiseFilter = audioCtx.createBiquadFilter();
    intakeNoiseFilter.type = "bandpass";
    intakeNoiseFilter.frequency.value = 680;
    intakeNoiseFilter.Q.value = 1.5;
    intakeNoiseGain = audioCtx.createGain();
    intakeNoiseGain.gain.value = 0.0;
    intakeNoiseSrc.connect(intakeNoiseFilter);
    intakeNoiseFilter.connect(intakeNoiseGain);
    intakeNoiseSrc.start();

    engineOsc1.connect(combModGain);
    engineOsc2.connect(osc2Gain); osc2Gain.connect(combModGain);
    engineSub.connect(subGain);   subGain.connect(combModGain);
    exhaustNoiseGain.connect(combModGain);

    combModGain.connect(engineShaper);
    engineShaper.connect(formant1);
    formant1.connect(formant2);
    formant2.connect(engineFilter);
    intakeNoiseGain.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(cabinBodyResFilter);
    engineGain.connect(tunnelSendBus);
    engineOsc1.start(); engineOsc2.start(); engineSub.start();

    // 2. Caja secuencial WRC de dientes rectos (sutil afuera, nítida y metálica adentro en 1ra persona!)
    gearboxOsc = audioCtx.createOscillator();
    gearboxOsc.type = "sawtooth";
    gearboxOsc.frequency.value = 380;
    gearboxFilter = audioCtx.createBiquadFilter();
    gearboxFilter.type = "bandpass"; gearboxFilter.frequency.value = 1250; gearboxFilter.Q.value = 8.0;
    gearboxGain = audioCtx.createGain();
    gearboxGain.gain.value = 0;
    gearboxOsc.connect(gearboxFilter); gearboxFilter.connect(gearboxGain); gearboxGain.connect(intercomDuckGain);
    gearboxGain.connect(tunnelSendBus);
    gearboxOsc.start();

    gearboxHarmOsc = audioCtx.createOscillator();
    gearboxHarmOsc.type = "triangle";
    gearboxHarmOsc.frequency.value = 760;
    gearboxHarmGain = audioCtx.createGain();
    gearboxHarmGain.gain.value = 0;
    gearboxHarmOsc.connect(gearboxHarmGain); gearboxHarmGain.connect(intercomDuckGain);
    gearboxHarmOsc.start();

    // 3. Turbo REAL de aire comprimido (whoosh filtrado + silbido súper fino SOLO en autos turbo!)
    turboAirSrc = audioCtx.createBufferSource();
    turboAirSrc.buffer = noiseBuffer; turboAirSrc.loop = true;
    turboAirFilter = audioCtx.createBiquadFilter();
    turboAirFilter.type = "bandpass"; turboAirFilter.frequency.value = 2600; turboAirFilter.Q.value = 3.2;
    turboAirGain = audioCtx.createGain(); turboAirGain.gain.value = 0;
    turboAirSrc.connect(turboAirFilter); turboAirFilter.connect(turboAirGain);
    turboAirGain.connect(intercomDuckGain); turboAirGain.connect(tunnelSendBus);
    turboAirSrc.start();

    turboWhistleOsc = audioCtx.createOscillator();
    turboWhistleOsc.type = "sine"; turboWhistleOsc.frequency.value = 2200;
    turboWhistleGain = audioCtx.createGain(); turboWhistleGain.gain.value = 0;
    turboWhistleOsc.connect(turboWhistleGain); turboWhistleGain.connect(intercomDuckGain);
    turboWhistleOsc.start();

    // 4. Rodadura de Grava / Nieve / Fuera de pista
    gravelSrc = audioCtx.createBufferSource();
    gravelSrc.buffer = noiseBuffer; gravelSrc.loop = true;
    gravelFilter = audioCtx.createBiquadFilter();
    gravelFilter.type = "bandpass"; gravelFilter.frequency.value = 720; gravelFilter.Q.value = 0.9;
    gravelGain = audioCtx.createGain(); gravelGain.gain.value = 0;
    gravelSrc.connect(gravelFilter); gravelFilter.connect(gravelGain); gravelGain.connect(cabinExtFilter);
    gravelSrc.start();

    // 5. Chirrido de neumáticos en Asfalto
    screechSrc = audioCtx.createBufferSource();
    screechSrc.buffer = noiseBuffer; screechSrc.loop = true;
    screechFilter = audioCtx.createBiquadFilter();
    screechFilter.type = "bandpass"; screechFilter.frequency.value = 1160; screechFilter.Q.value = 11.5;
    screechGain = audioCtx.createGain(); screechGain.gain.value = 0;
    screechSrc.connect(screechFilter); screechFilter.connect(screechGain); screechGain.connect(cabinExtFilter);
    screechSrc.start();

    // 6. Lluvia ambiental
    rainSrc = audioCtx.createBufferSource();
    rainSrc.buffer = noiseBuffer; rainSrc.loop = true;
    rainFilter = audioCtx.createBiquadFilter();
    rainFilter.type = "highpass"; rainFilter.frequency.value = 1850;
    rainGain = audioCtx.createGain(); rainGain.gain.value = 0;
    rainSrc.connect(rainFilter); rainFilter.connect(rainGain); rainGain.connect(cabinExtFilter);
    rainSrc.start();

    // 7. Helicóptero TV Pro (3 capas: Golpe rítmico de aspas WOP-WOP + Sub-bajo rotor + Turbina + Estéreo/Doppler!)
    var heliNoise = audioCtx.createBufferSource();
    heliNoise.buffer = noiseBuffer; heliNoise.loop = true;
    var heliFilter = audioCtx.createBiquadFilter();
    heliFilter.type = "lowpass"; heliFilter.frequency.value = 420; heliFilter.Q.value = 1.8;

    heliAirFilter = audioCtx.createBiquadFilter();
    heliAirFilter.type = "bandpass"; heliAirFilter.frequency.value = 920; heliAirFilter.Q.value = 0.85;
    var heliAirGain = audioCtx.createGain(); heliAirGain.gain.value = 0.55;

    heliSubOsc = audioCtx.createOscillator();
    heliSubOsc.type = "sawtooth"; heliSubOsc.frequency.value = 56;
    var heliSubLp = audioCtx.createBiquadFilter();
    heliSubLp.type = "lowpass"; heliSubLp.frequency.value = 145; heliSubLp.Q.value = 1.4;
    var heliSubGain = audioCtx.createGain(); heliSubGain.gain.value = 0.42;

    var heliChopNode = audioCtx.createGain();
    heliChopNode.gain.value = 0.58;
    heliChopLfo = audioCtx.createOscillator();
    heliChopLfo.type = "sawtooth"; heliChopLfo.frequency.value = 13.6;
    var lfoSmooth = audioCtx.createBiquadFilter();
    lfoSmooth.type = "lowpass"; lfoSmooth.frequency.value = 42;
    var lfoDepth = audioCtx.createGain(); lfoDepth.gain.value = 0.54;
    heliChopLfo.connect(lfoSmooth); lfoSmooth.connect(lfoDepth);
    lfoDepth.connect(heliChopNode.gain);

    // Silbido sutil de turbina del helicóptero (AS350 / Eurocopter TV)
    heliTurbOsc = audioCtx.createOscillator();
    heliTurbOsc.type = "triangle"; heliTurbOsc.frequency.value = 1520;
    var heliTurbBp = audioCtx.createBiquadFilter();
    heliTurbBp.type = "bandpass"; heliTurbBp.frequency.value = 1560; heliTurbBp.Q.value = 3.2;
    var heliTurbGain = audioCtx.createGain(); heliTurbGain.gain.value = 0.055;

    heliGain = audioCtx.createGain();
    heliGain.gain.value = 0.0;
    heliPanner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;

    heliNoise.connect(heliFilter); heliFilter.connect(heliChopNode);
    heliNoise.connect(heliAirFilter); heliAirFilter.connect(heliAirGain); heliAirGain.connect(heliChopNode);
    heliSubOsc.connect(heliSubLp); heliSubLp.connect(heliSubGain); heliSubGain.connect(heliChopNode);
    heliChopNode.connect(heliGain);
    heliTurbOsc.connect(heliTurbBp); heliTurbBp.connect(heliTurbGain); heliTurbGain.connect(heliGain);
    if (heliPanner) {
      heliGain.connect(heliPanner);
      heliPanner.connect(cabinExtFilter);
    } else {
      heliGain.connect(cabinExtFilter);
    }
    heliNoise.start(); heliSubOsc.start(); heliChopLfo.start(); heliTurbOsc.start();

    // 8. Chapoteo hidrodinámico al atravesar Vados y Charcos
    var spSrc = audioCtx.createBufferSource();
    spSrc.buffer = noiseBuffer; spSrc.loop = true;
    splashFilter = audioCtx.createBiquadFilter();
    splashFilter.type = "bandpass"; splashFilter.frequency.value = 950; splashFilter.Q.value = 0.7;
    splashGain = audioCtx.createGain(); splashGain.gain.value = 0.0;
    spSrc.connect(splashFilter); splashFilter.connect(splashGain); splashGain.connect(cabinExtFilter);
    spSrc.start();

    // 9A. MULTITUD HUMANA ESTÉREO PRE-RENDERIZADA (0 ruido VHS!)
    var crowdSrc = audioCtx.createBufferSource();
    crowdSrc.buffer = crowdVoiceBuffer; crowdSrc.loop = true;
    crowdFilter = audioCtx.createBiquadFilter();
    crowdFilter.type = "lowpass"; crowdFilter.frequency.value = 2400; crowdFilter.Q.value = 0.7;
    crowdGain = audioCtx.createGain(); crowdGain.gain.value = 0.0;
    crowdPanner = (audioCtx.createStereoPanner) ? audioCtx.createStereoPanner() : null;
    crowdSrc.connect(crowdFilter); crowdFilter.connect(crowdGain);
    if (crowdPanner) { crowdGain.connect(crowdPanner); crowdPanner.connect(ambientGain); }
    else { crowdGain.connect(ambientGain); }
    crowdSrc.start();

    // 9B. APLAUSOS ESTÉREO ORGÁNICOS CONTINUOS
    var clapSrc = audioCtx.createBufferSource();
    clapSrc.buffer = crowdClapBuffer; clapSrc.loop = true;
    var clapLp = audioCtx.createBiquadFilter();
    clapLp.type = "lowpass"; clapLp.frequency.value = 3400;
    clapBedGain = audioCtx.createGain(); clapBedGain.gain.value = 0.0;
    clapBedPanner = (audioCtx.createStereoPanner) ? audioCtx.createStereoPanner() : null;
    clapSrc.connect(clapLp); clapLp.connect(clapBedGain);
    if (clapBedPanner) { clapBedGain.connect(clapBedPanner); clapBedPanner.connect(ambientGain); }
    else { clapBedGain.connect(ambientGain); }
    clapSrc.start();

    // 10. VIENTO ALPINO / BOSQUE / MONTAÑA (Ambiente orgánico continuo!)
    var windSrc = audioCtx.createBufferSource();
    windSrc.buffer = brownNoiseBuffer; windSrc.loop = true;
    windFilter = audioCtx.createBiquadFilter();
    windFilter.type = "bandpass"; windFilter.frequency.value = 290; windFilter.Q.value = 1.4;
    var windMod = audioCtx.createGain(); windMod.gain.value = 0.82;
    windLfo = audioCtx.createOscillator(); windLfo.type = "sine"; windLfo.frequency.value = 0.24;
    var wLfoG = audioCtx.createGain(); wLfoG.gain.value = 0.22;
    windLfo.connect(wLfoG); wLfoG.connect(windMod.gain);
    windGain = audioCtx.createGain(); windGain.gain.value = 0.0;
    windSrc.connect(windFilter); windFilter.connect(windMod); windMod.connect(windGain);
    windGain.connect(ambientGain);
    windSrc.start(); windLfo.start();

    // 11. BENGALAS Y POTES DE HUMO DE COLOR (Ruido marrón cálido -> cero estática VHS!)
    var flSrc = audioCtx.createBufferSource();
    flSrc.buffer = brownNoiseBuffer; flSrc.loop = true;
    flareFilter = audioCtx.createBiquadFilter();
    flareFilter.type = "bandpass"; flareFilter.frequency.value = 2450; flareFilter.Q.value = 1.1;
    flareGain = audioCtx.createGain(); flareGain.gain.value = 0.0;
    flSrc.connect(flareFilter); flareFilter.connect(flareGain); flareGain.connect(ambientGain);

    flareRoarFilter = audioCtx.createBiquadFilter();
    flareRoarFilter.type = "bandpass"; flareRoarFilter.frequency.value = 720; flareRoarFilter.Q.value = 1.25;
    flareRoarGain = audioCtx.createGain(); flareRoarGain.gain.value = 0.0;
    flSrc.connect(flareRoarFilter); flareRoarFilter.connect(flareRoarGain); flareRoarGain.connect(ambientGain);
    flSrc.start();

    // 12. BASE DE INTERCOMUNICADOR DE CASCO STILO / PELTOR (sutilísimo carrier de radio mientras habla el copiloto!)
    var icSrc = audioCtx.createBufferSource();
    icSrc.buffer = noiseBuffer; icSrc.loop = true;
    var icFlt = audioCtx.createBiquadFilter();
    icFlt.type = "bandpass"; icFlt.frequency.value = 1850; icFlt.Q.value = 2.4;
    intercomBedGain = audioCtx.createGain();
    intercomBedGain.gain.value = 0.0;
    icSrc.connect(icFlt); icFlt.connect(intercomBedGain); intercomBedGain.connect(masterGain);
    icSrc.start();

    initialized = true;
    applyCarProfile(window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : null);
    syncWorldAudioGate();
    window.CMR.Events.emit("audio:ready");
  }

  function isWorldAudioSilent() {
    if (document.hidden || muted) return true;
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx) return true;
    if (ctx.isPhotoMode && ctx.isPhotoMode()) return true;
    if (ctx.isFlashbackMode && ctx.isFlashbackMode()) return true;
    if (ctx.isReplayMode && ctx.isReplayMode()) {
      return !!(window.CMR.TVReplay && window.CMR.TVReplay.isPaused && window.CMR.TVReplay.isPaused());
    }
    if (ctx.isPaused && ctx.isPaused()) return true;
    if (window.CMR.Menus && window.CMR.Menus.isMenuOpen && window.CMR.Menus.isMenuOpen()) return true;
    if (window.CMR.GarageSetup && window.CMR.GarageSetup.isOpen && window.CMR.GarageSetup.isOpen()) return true;
    if (window.CMR.Championship && window.CMR.Championship.isOverlayOpen && window.CMR.Championship.isOverlayOpen()) return true;
    return false;
  }

  function syncWorldAudioGate(force) {
    if (!initialized || !worldGain || !audioCtx) return;
    var silent = isWorldAudioSilent();
    if (!force && silent === lastWorldSilent) return;
    lastWorldSilent = silent;
    if (!silent) tryResumeContext();
    worldGain.gain.setTargetAtTime(silent ? 0.0 : 1.0, audioCtx.currentTime, 0.03);
    if (silent && window.speechSynthesis) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch (e) {}
    }
  }

  function applyCarProfile(spec) {
    if (!spec || !spec.chassisType) return;
    activeChassisType = spec.chassisType;
    currentProfile = ENGINE_PROFILES[spec.soundProfile] || ENGINE_PROFILES[spec.chassisType] || ENGINE_PROFILES.hatch_focus;
    if (!initialized || !audioCtx) return;

    var wave = getEnginePeriodicWave(audioCtx, currentProfile.arch);
    engineOsc1.setPeriodicWave(wave);
    engineOsc2.setPeriodicWave(wave);
    engineOsc2.detune.value = currentProfile.detune2;
    osc2Gain.gain.setTargetAtTime(currentProfile.osc2Mix, audioCtx.currentTime, 0.04);
    subGain.gain.setTargetAtTime(currentProfile.subMix * (isMobAudio ? 0.55 : 1.0), audioCtx.currentTime, 0.04);
    engineShaper.curve = makeCombustionCurve(currentProfile.drive, currentProfile.asym);

    formant1.frequency.setTargetAtTime(currentProfile.f1Hz, audioCtx.currentTime, 0.04);
    formant1.Q.value = currentProfile.f1Q;
    formant1.gain.setTargetAtTime(currentProfile.f1Gain, audioCtx.currentTime, 0.04);

    formant2.frequency.setTargetAtTime(currentProfile.f2Hz, audioCtx.currentTime, 0.04);
    formant2.Q.value = currentProfile.f2Q;
    formant2.gain.setTargetAtTime(currentProfile.f2Gain, audioCtx.currentTime, 0.04);
  }

  // Descarga de válvula wastegate / flutter (solo autos turbo; Quattro S1 & 205 T16 suenan brutales!)
  function playTurboFlutter(intensity) {
    if (!initialized || muted || !audioCtx || !currentProfile.isTurbo || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "bandpass";
    var topHz = 2300 + intensity * 1250;
    flt.frequency.setValueAtTime(topHz, now);
    flt.frequency.exponentialRampToValueAtTime(1050, now + 0.34);
    flt.Q.value = 4.8;

    var g = audioCtx.createGain();
    var vol = Math.min(0.28, (0.09 + intensity * 0.14) * currentProfile.turboVol);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.018);
    g.gain.linearRampToValueAtTime(vol * 0.20, now + 0.068);
    g.gain.linearRampToValueAtTime(vol * 0.78, now + 0.110);
    g.gain.linearRampToValueAtTime(vol * 0.16, now + 0.162);
    g.gain.linearRampToValueAtTime(vol * 0.54, now + 0.205);
    g.gain.linearRampToValueAtTime(vol * 0.14, now + 0.255);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    src.connect(flt); flt.connect(g); g.connect(worldGain); g.connect(tunnelSendBus);
    src.start(now); src.stop(now + 0.37);
  }

  // Petardeo Anti-Lag / Overrun en escape (doble cuerpo: trueno grave + chasquido metálico!)
  function playBackfire(strength) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var minGap = (strength && strength < 0.6) ? 0.075 : 0.11;
    if (now - lastBackfireTime < minGap) return;
    lastBackfireTime = now;

    var st = strength || 1.0;
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(1600 * (0.75 + 0.25 * st), now);
    flt.frequency.exponentialRampToValueAtTime(150, now + 0.12);

    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.30 * st, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    src.connect(flt); flt.connect(g); g.connect(worldGain); g.connect(tunnelSendBus);
    src.start(now); src.stop(now + 0.14);
  }

  // Clunk metálico de caja secuencial + pop de corte de encendido al pasar de marcha!
  function playGearShiftMechanical(dir) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    shiftCutAudioTimer = (dir > 0) ? 0.075 : 0.045;

    // Golpe seco mecánico de piñones rectos entrando
    var thump = audioCtx.createOscillator();
    thump.type = "triangle";
    thump.frequency.setValueAtTime(dir > 0 ? 145 : 190, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.055);
    var tg = audioCtx.createGain();
    tg.gain.setValueAtTime(0.16, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    thump.connect(tg); tg.connect(worldGain);
    thump.start(now); thump.stop(now + 0.07);

    // Chasquido corto de corte de encendido en el escape al subir marcha
    if (dir > 0 && currentProfile.burble > 0.5) {
      playBackfire(0.65);
    }
  }

  function playImpact(data) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var intensity = Math.min(1, (data.speed || 10) / 28);
    var matType = data.material || "rock";

    var osc = audioCtx.createOscillator();
    osc.type = (matType === "guardrail") ? "sawtooth" : "triangle";
    var f0 = (matType === "snowbank") ? 72 : (matType === "guardrail" ? 185 : 135);
    var f1 = (matType === "snowbank") ? 28 : (matType === "guardrail" ? 68 : 34);
    var dur = (matType === "snowbank") ? 0.24 : 0.19;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(f1, now + dur);

    var og = audioCtx.createGain();
    og.gain.setValueAtTime(0.30 * intensity, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.02);
    osc.connect(og); og.connect(worldGain);
    osc.start(now); osc.stop(now + dur + 0.03);

    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = (matType === "guardrail") ? 1850 : (matType === "snowbank" ? 420 : 880);
    flt.Q.value = (matType === "guardrail") ? 2.6 : 0.9;
    var ng = audioCtx.createGain();
    ng.gain.setValueAtTime((matType === "snowbank" ? 0.20 : 0.28) * intensity, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    src.connect(flt); flt.connect(ng); ng.connect(worldGain);
    src.start(now); src.stop(now + 0.28);
  }

  function playLanding(force) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.min(1, Math.max(0.2, force || 0.5));
    var osc = audioCtx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(92, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.17);
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.28 * k, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g); g.connect(worldGain);
    osc.start(now); osc.stop(now + 0.20);
  }

  function playBottomOut(intensity) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    if (now - lastBottomOutTime < 0.14) return;
    lastBottomOutTime = now;
    var k = Math.min(1, Math.max(0.25, (intensity || 3) / 7));

    var osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.10);
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.24 * k, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g); g.connect(worldGain);
    osc.start(now); osc.stop(now + 0.13);
  }

  function playTone(freq, dur, vol, delay) {
    if (!initialized || muted || !audioCtx) return;
    var now = audioCtx.currentTime + (delay || 0);
    var osc = audioCtx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(vol || 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(masterGain);
    osc.start(now); osc.stop(now + dur + 0.02);
  }

  function playTapeSnap(data) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var spdNorm = Math.min(1.0, Math.max(0.28, ((data && data.speedKmh) || 55) / 115));
    var isStake = !!(data && data.isStake);

    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(2400 + Math.random() * 650, now);
    flt.frequency.exponentialRampToValueAtTime(780, now + 0.14);
    flt.Q.value = 1.65;

    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.20 * spdNorm, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.05 * spdNorm, now + 0.055);
    g.gain.linearRampToValueAtTime(0.11 * spdNorm, now + 0.075);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

    src.connect(flt); flt.connect(g); g.connect(worldGain);
    src.start(now); src.stop(now + 0.16);

    if (isStake) {
      var osc = audioCtx.createOscillator();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(215, now);
      osc.frequency.exponentialRampToValueAtTime(88, now + 0.065);
      var og = audioCtx.createGain();
      og.gain.setValueAtTime(0.14 * spdNorm, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(og); og.connect(worldGain);
      osc.start(now); osc.stop(now + 0.085);
    }
  }

  function routeAmbientNode(node, panVal) {
    if (audioCtx && audioCtx.createStereoPanner && panVal !== undefined) {
      var p = audioCtx.createStereoPanner();
      p.pan.value = Math.max(-0.92, Math.min(0.92, panVal));
      node.connect(p);
      p.connect(ambientGain);
    } else {
      node.connect(ambientGain);
    }
  }

  // ==========================================================
  // FUEGOS ARTIFICIALES EN 3 FASES REALES (Mortero/Silbido -> Explosión + Eco de Montaña -> Chisporroteo!)
  // ==========================================================
  function playFireworkLaunch(panVal, volScale) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.25, Math.min(1.0, volScale || 0.72));

    // 1. Golpe sordo del tubo mortero
    var th = audioCtx.createOscillator();
    th.type = "sine";
    th.frequency.setValueAtTime(88, now);
    th.frequency.exponentialRampToValueAtTime(34, now + 0.14);
    var tg = audioCtx.createGain();
    tg.gain.setValueAtTime(0.11 * k, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    th.connect(tg); routeAmbientNode(tg, panVal);
    th.start(now); th.stop(now + 0.17);

    // 2. Silbido ascendente de pólvora del cohete subiendo al cielo
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.setValueAtTime(1150 + Math.random() * 280, now);
    flt.frequency.exponentialRampToValueAtTime(2650 + Math.random() * 450, now + 0.62);
    flt.Q.value = 6.5;
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.065 * k, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    src.connect(flt); flt.connect(g); routeAmbientNode(g, panVal);
    src.start(now); src.stop(now + 0.70);
  }

  function playFireworkCrackle(panVal, volScale, count) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.25, Math.min(1.0, volScale || 0.75));
    var nPops = count || 12;
    for (var i = 0; i < nPops; i++) {
      var t0 = now + 0.14 + Math.random() * 0.92;
      var src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      var flt = audioCtx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = 2600 + Math.random() * 2600;
      flt.Q.value = 2.8;
      var g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime((0.055 + Math.random() * 0.05) * k, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.036 + Math.random() * 0.025);
      src.connect(flt); flt.connect(g);
      routeAmbientNode(g, (panVal || 0) + (Math.random() - 0.5) * 0.35);
      src.start(t0); src.stop(t0 + 0.07);
    }
  }

  function playFireworkExplosion(style, panVal, volScale) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.28, Math.min(1.0, volScale || 0.80));

    // 1. Estallido inicial nítido + golpe subgrave en el pecho
    var snap = audioCtx.createBufferSource();
    snap.buffer = noiseBuffer;
    var sFlt = audioCtx.createBiquadFilter();
    sFlt.type = "bandpass";
    sFlt.frequency.setValueAtTime(1280, now);
    sFlt.frequency.exponentialRampToValueAtTime(190, now + 0.22);
    sFlt.Q.value = 0.9;
    var sg = audioCtx.createGain();
    sg.gain.setValueAtTime(0.24 * k, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    snap.connect(sFlt); sFlt.connect(sg); routeAmbientNode(sg, panVal);
    snap.start(now); snap.stop(now + 0.28);

    var sub = audioCtx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.34);
    var subG = audioCtx.createGain();
    subG.gain.setValueAtTime(0.22 * k, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    sub.connect(subG); routeAmbientNode(subG, panVal);
    sub.start(now); sub.stop(now + 0.40);

    // 2. Eco retumbante del valle/montaña (2 rebotes acústicos profundos!)
    var echoDelays = [0.26, 0.58];
    var echoGains  = [0.15 * k, 0.085 * k];
    for (var e = 0; e < echoDelays.length; e++) {
      var te = now + echoDelays[e];
      var eSrc = audioCtx.createBufferSource();
      eSrc.buffer = brownNoiseBuffer || noiseBuffer;
      var eFlt = audioCtx.createBiquadFilter();
      eFlt.type = "lowpass";
      eFlt.frequency.setValueAtTime(240 - e * 60, te);
      eFlt.frequency.exponentialRampToValueAtTime(58, te + 0.55);
      var eg = audioCtx.createGain();
      eg.gain.setValueAtTime(0.001, te);
      eg.gain.linearRampToValueAtTime(echoGains[e], te + 0.045);
      eg.gain.exponentialRampToValueAtTime(0.001, te + 0.62);
      eSrc.connect(eFlt); eFlt.connect(eg);
      routeAmbientNode(eg, -(panVal || 0) * 0.5);
      eSrc.start(te); eSrc.stop(te + 0.65);
    }

    // 3. Crackle / chisporroteo de pólvora cayendo (especialmente en strobe, willow y doble corona!)
    if (style === "strobe") playFireworkCrackle(panVal, k * 1.05, 18);
    else if (style === "willow" || style === "double_ring") playFireworkCrackle(panVal, k * 0.80, 11);
    else if (Math.random() < 0.6) playFireworkCrackle(panVal, k * 0.65, 8);
  }

  function playDistantBoom(volScale) {
    playFireworkExplosion("chrysanthemum", (Math.random() - 0.5) * 0.9, volScale || 0.72);
  }

  // ==========================================================
  // PÚBLICO DE RALLY: APLAUSOS REALES, GRITOS/SILBIDOS Y BOCINA DE AIRE WRC!
  // ==========================================================
  function playCrowdClapBurst(intensity, panVal, clapCount) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.25, Math.min(1.0, intensity || 0.72));
    var n = clapCount || Math.round(14 + k * 18);
    for (var i = 0; i < n; i++) {
      var t0 = now + Math.random() * 0.85;
      var src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      var flt = audioCtx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = 1150 + Math.random() * 1350;
      flt.Q.value = 1.35 + Math.random() * 0.75; // Q más abierto -> palmas secas y bien audibles!
      var g = audioCtx.createGain();
      var amp = (0.19 + Math.random() * 0.18) * k;
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(amp * 0.35, t0 + 0.015);
      g.gain.linearRampToValueAtTime(amp * 0.62, t0 + 0.022); // Doble transiente real de palma!
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.068 + Math.random() * 0.03);
      src.connect(flt); flt.connect(g);
      routeAmbientNode(g, (panVal || 0) + (Math.random() - 0.5) * 0.75);
      src.start(t0); src.stop(t0 + 0.11);
    }
  }

  // Silbidos claros de hinchada ("fiu-fiiiu!" / silbato de estadio) y gritos de aliento bien audibles!
  function playCrowdWhoop(intensity, panVal) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.30, Math.min(1.0, intensity || 0.78));
    var roll = Math.random();

    if (roll < 0.52) {
      // Silbido deportivo bien nítido (dos tonos ascendente-descendente o trino de silbato de rally!)
      var osc = audioCtx.createOscillator();
      osc.type = "sine";
      var isTrill = (Math.random() < 0.42);
      var f0 = isTrill ? (2450 + Math.random() * 450) : (1850 + Math.random() * 550);
      if (isTrill) {
        osc.frequency.setValueAtTime(f0, now);
        var lfo = audioCtx.createOscillator();
        lfo.frequency.value = 32;
        var lfoG = audioCtx.createGain();
        lfoG.gain.value = 135;
        lfo.connect(lfoG); lfoG.connect(osc.frequency);
        lfo.start(now); lfo.stop(now + 0.48);
      } else {
        osc.frequency.setValueAtTime(f0 * 0.80, now);
        osc.frequency.linearRampToValueAtTime(f0 * 1.15, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(f0 * 0.74, now + 0.42);
      }
      var g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.15 * k, now + 0.045);
      g.gain.setValueAtTime(0.13 * k, now + 0.24);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.46);
      osc.connect(g); routeAmbientNode(g, panVal);
      osc.start(now); osc.stop(now + 0.48);
    } else {
      // Grito vocal de hinchada ("¡Wooooh! / ¡Eeeeh!") con doble formante vocal claro sobre el motor!
      var vOsc = audioCtx.createOscillator();
      vOsc.type = "sawtooth";
      var basePitch = 240 + Math.random() * 145;
      vOsc.frequency.setValueAtTime(basePitch * 0.84, now);
      vOsc.frequency.linearRampToValueAtTime(basePitch * 1.28, now + 0.15);
      vOsc.frequency.exponentialRampToValueAtTime(basePitch * 0.94, now + 0.54);

      var vf1 = audioCtx.createBiquadFilter();
      vf1.type = "bandpass";
      vf1.frequency.setValueAtTime(760 + Math.random() * 240, now);
      vf1.frequency.linearRampToValueAtTime(1120 + Math.random() * 280, now + 0.18);
      vf1.Q.value = 2.4;

      var vf2 = audioCtx.createBiquadFilter();
      vf2.type = "bandpass";
      vf2.frequency.value = 1850 + Math.random() * 450;
      vf2.Q.value = 2.8;

      var vg = audioCtx.createGain();
      vg.gain.setValueAtTime(0.001, now);
      vg.gain.linearRampToValueAtTime(0.24 * k, now + 0.055);
      vg.gain.setValueAtTime(0.20 * k, now + 0.28);
      vg.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

      vOsc.connect(vf1); vf1.connect(vg);
      vOsc.connect(vf2); vf2.connect(vg);
      routeAmbientNode(vg, panVal);
      vOsc.start(now); vOsc.stop(now + 0.58);
    }
  }

  // Grito de susto / sobresalto del público cuando el auto pasa rozando o despista hacia ellos!
  function playCrowdGasp(intensity, panVal) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    if (gaspCooldown > 0) return;
    gaspCooldown = 1.35;
    var now = audioCtx.currentTime;
    var k = Math.max(0.28, Math.min(1.0, intensity || 0.78));
    var voices = [320 + Math.random() * 90, 480 + Math.random() * 140];
    for (var vi = 0; vi < voices.length; vi++) {
      var t0 = now + vi * 0.045;
      var osc = audioCtx.createOscillator();
      osc.type = "triangle";
      var f0 = voices[vi];
      osc.frequency.setValueAtTime(f0 * 0.85, t0);
      osc.frequency.linearRampToValueAtTime(f0 * 1.48, t0 + 0.09);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.05, t0 + 0.34);
      var flt = audioCtx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(980 + vi * 380, t0);
      flt.frequency.linearRampToValueAtTime(1650 + vi * 320, t0 + 0.10);
      flt.Q.value = 2.4;
      var g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.19 * k, t0 + 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.36);
      osc.connect(flt); flt.connect(g); routeAmbientNode(g, panVal);
      osc.start(t0); osc.stop(t0 + 0.38);
    }
  }

  // Bocina de aire / Corneta de hinchada WRC bien presente (clásica en Col de Turini y Rally de Argentina!)
  function playRallyAirhorn(intensity, panVal, isDouble) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.35, Math.min(1.0, intensity || 0.82));
    var hits = isDouble ? [[0.0, 0.22], [0.27, 0.48]] : [[0.0, 0.38 + Math.random() * 0.22]];
    var baseHz = 390 + Math.random() * 55;

    for (var h = 0; h < hits.length; h++) {
      var t0 = now + hits[h][0];
      var dur = hits[h][1];
      var o1 = audioCtx.createOscillator();
      var o2 = audioCtx.createOscillator();
      o1.type = "sawtooth"; o2.type = "sawtooth";
      o1.frequency.setValueAtTime(baseHz, t0);
      o2.frequency.setValueAtTime(baseHz * 1.258, t0);
      o2.detune.value = 8;

      var flt = audioCtx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = baseHz * 2.4;
      flt.Q.value = 1.65;

      var g = audioCtx.createGain();
      g.gain.setValueAtTime(0.001, t0);
      g.gain.linearRampToValueAtTime(0.21 * k, t0 + 0.025);
      g.gain.setValueAtTime(0.19 * k, t0 + Math.max(0.04, dur - 0.06));
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      o1.connect(flt); o2.connect(flt); flt.connect(g);
      routeAmbientNode(g, panVal);
      o1.start(t0); o2.start(t0);
      o1.stop(t0 + dur + 0.02); o2.stop(t0 + dur + 0.02);
    }
  }

  // Chisporroteo breve del pote de humo / bengala química ardiendo a alta presión
  function playFlareSputter(intensity, panVal) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    var now = audioCtx.currentTime;
    var k = Math.max(0.2, Math.min(1.0, intensity || 0.65));
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = 3200 + Math.random() * 2000;
    flt.Q.value = 1.8;
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18 * k, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055 + Math.random() * 0.04);
    src.connect(flt); flt.connect(g); routeAmbientNode(g, panVal);
    src.start(now); src.stop(now + 0.11);
  }

  // Disparo mecánico de cámara DSLR de los fotógrafos de prensa en pista!
  function playCameraShutter(distM, panVal) {
    if (!initialized || muted || !audioCtx || isWorldAudioSilent()) return;
    if (shutterCooldown > 0) return;
    shutterCooldown = 0.22;
    var k = Math.max(0.15, Math.min(1.0, 1.0 - (distM || 20) / 52.0));
    var now = audioCtx.currentTime;
    var clicks = [0.0, 0.032];
    for (var c = 0; c < clicks.length; c++) {
      var tc = now + clicks[c];
      var src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      var flt = audioCtx.createBiquadFilter();
      flt.type = "bandpass"; flt.frequency.value = (c === 0 ? 3600 : 2800); flt.Q.value = 3.2;
      var g = audioCtx.createGain();
      g.gain.setValueAtTime(0.085 * k, tc);
      g.gain.exponentialRampToValueAtTime(0.001, tc + 0.022);
      src.connect(flt); flt.connect(g); routeAmbientNode(g, panVal);
      src.start(tc); src.stop(tc + 0.026);
    }
  }

  // ==========================================================
  // INTERCOMUNICADOR DE CASCO WRC (Stilo / Peltor PTT + Ducking de motor!)
  // ==========================================================
  function playRadioClick(isClose) {
    if (!initialized || muted || !audioCtx) return;
    var now = audioCtx.currentTime;
    var src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    var flt = audioCtx.createBiquadFilter();
    flt.type = "bandpass";
    flt.frequency.value = isClose ? 1950 : 2850;
    flt.Q.value = isClose ? 3.8 : 4.2;
    var g = audioCtx.createGain();
    g.gain.setValueAtTime(isClose ? 0.045 : 0.068, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isClose ? 0.032 : 0.024));
    src.connect(flt); flt.connect(g); g.connect(masterGain);
    src.start(now); src.stop(now + 0.04);
  }

  function setIntercomActive(active) {
    intercomActive = !!active;
    if (!initialized || !audioCtx) return;
    var now = audioCtx.currentTime;
    if (intercomDuckGain) {
      // Atenuación firme del motor (-44%) estilo Colin McRae 2005 para oír al copiloto cristalino sobre las 8.000 RPM!
      intercomDuckGain.gain.setTargetAtTime(intercomActive ? 0.56 : 1.0, now, intercomActive ? 0.035 : 0.14);
    }
    if (intercomBedGain) {
      intercomBedGain.gain.setTargetAtTime((intercomActive && !muted && !isWorldAudioSilent()) ? 0.011 : 0.0, now, 0.03);
    }
  }

  function reportCrowdProximity(level, pan) {
    var lv = Math.max(0, Math.min(1.0, level || 0));
    if (lv > liveCrowdTarget) {
      liveCrowdTarget = lv;
      if (pan !== undefined && isFinite(pan)) liveCrowdPan = Math.max(-0.9, Math.min(0.9, pan));
    }
  }

  function reportFlareProximity(level, pan) {
    var lv = Math.max(0, Math.min(1.0, level || 0));
    if (lv > liveFlareTarget) {
      liveFlareTarget = lv;
      if (pan !== undefined && isFinite(pan)) liveFlarePan = Math.max(-0.9, Math.min(0.9, pan));
    }
  }

  function onFrame(payload) {
    if (!initialized || !audioCtx || !payload) return;
    syncWorldAudioGate(false);
    if (isWorldAudioSilent()) return;
    if (audioCtx.state !== "running") {
      var nowMsR = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
      if (nowMsR - lastResumeTryMs > 800) {
        lastResumeTryMs = nowMsR;
        tryResumeContext();
      }
      return;
    }
    var now = audioCtx.currentTime;
    var dt = payload.dt;
    var phys = payload.physics;
    var input = payload.input;

    // Garantizar que el perfil acústico coincida 100% con el vehículo activo!
    if (phys.spec && phys.spec.chassisType && phys.spec.chassisType !== activeChassisType) {
      applyCarProfile(phys.spec);
    }

    if (bovCooldown > 0) bovCooldown -= dt;
    if (shiftCutAudioTimer > 0) shiftCutAudioTimer = Math.max(0, shiftCutAudioTimer - dt);
    if (burbleTimer > 0) burbleTimer = Math.max(0, burbleTimer - dt);

    var p = currentProfile;
    var red = (phys.spec && phys.spec.redlineRpm) ? phys.spec.redlineRpm : 7800;
    var maxR = (phys.spec && phys.spec.maxRpm) ? phys.spec.maxRpm : 8300;
    var idleR = (phys.spec && phys.spec.idleRpm) ? phys.spec.idleRpm : 1150;
    var rpm = Math.max(idleR * 0.85, phys.rpm || idleR);
    var rpmNorm = Math.max(0, Math.min(1.15, (rpm - idleR) / Math.max(1000, red - idleR)));

    // Micro-inestabilidad orgánica de combustión (ralentí irregular de árbol de levas de rally -> CERO sonido sintético!)
    jitterPhase += dt * (11.5 + rpmNorm * 18.0);
    var idleLope = (1.0 - Math.min(1.0, rpmNorm * 2.4)) * 0.032;
    var jitter = 1.0 + Math.sin(jitterPhase) * (0.007 + idleLope) + Math.cos(jitterPhase * 1.73) * (0.005 + idleLope * 0.6);

    // 1. Frecuencia REAL de encendido de cilindros: fFire = (RPM / 60) * (cyl / 2)
    var fFire = (rpm / 60.0) * (p.cyl * 0.5) * p.pitchScale * jitter;
    var fOrder2 = fFire * p.order2;
    var fSub = fFire * 0.50;
    var fChug = Math.max(7.0, (rpm / 60.0) * p.cyl * p.chugOrder);

    // Corte seco de encendido al cambiar de marcha o al llegar al limitador de RPM!
    var cut = 1.0;
    if (shiftCutAudioTimer > 0) {
      cut = 0.24;
    } else if (rpm > red + 160) {
      limiterPhase += dt * 26;
      cut = (Math.sin(limiterPhase * Math.PI * 2) > 0) ? 1.0 : 0.16;
    }

    engineOsc1.frequency.setTargetAtTime(fFire, now, 0.016);
    engineOsc2.frequency.setTargetAtTime(fOrder2, now, 0.016);
    engineSub.frequency.setTargetAtTime(fSub, now, 0.018);
    chugOsc.frequency.setTargetAtTime(fChug, now, 0.02);

    // Modulación de explosiones más marcada en bajas/medias RPM y suavizada arriba
    var chugNow = p.chugAmt * (1.15 - rpmNorm * 0.52) * (0.65 + input.throttle * 0.55);
    chugDepthGain.gain.setTargetAtTime(Math.max(0.05, chugNow), now, 0.025);

    // Ruido de escape y admisión acoplado a carga del acelerador y RPM!
    var load = 0.22 + input.throttle * 0.78;
    exhaustNoiseFilter.frequency.setTargetAtTime(p.f1Hz * (0.85 + rpmNorm * 2.15), now, 0.025);
    exhaustNoiseGain.gain.setTargetAtTime(p.exhaustNoise * (0.45 + rpmNorm * 0.85) * (0.55 + input.throttle * 0.65), now, 0.025);

    intakeNoiseFilter.frequency.setTargetAtTime(p.f2Hz * (0.75 + rpmNorm * 1.45), now, 0.025);
    intakeNoiseGain.gain.setTargetAtTime(p.intakeNoise * input.throttle * (0.25 + rpmNorm * 0.95) * cut, now, 0.025);

    // v5.10 — Acústica diferenciada en 1ra persona (Cabina cerrada + caja secuencial + bajos + filtro exterior!)
    var engCtxS = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    var camModeId = (engCtxS && engCtxS.camRig && engCtxS.camRig.getMode) ? engCtxS.camRig.getMode().id : "chase";
    var targetCab = (camModeId === "cockpit") ? 1.0 : ((camModeId === "hood") ? 0.25 : 0.0);
    cabinBlend += (targetCab - cabinBlend) * Math.min(1, dt * 10.0);

    if (cabinExtFilter) {
      // Afuera: 18000 Hz cristalino. En Cabina 1P: 1380 Hz amortiguado por vidrios/chasis/casco!
      var extHz = 18000 * Math.pow(1380 / 18000, cabinBlend);
      cabinExtFilter.frequency.setTargetAtTime(extHz, now, 0.06);
    }
    if (cabinBodyResFilter) {
      cabinBodyResFilter.gain.setTargetAtTime(cabinBlend * 5.8, now, 0.06);
    }
    if (ambientGain) {
      ambientGain.gain.setTargetAtTime(ambientVolume * (1.0 - cabinBlend * 0.42), now, 0.08);
    }

    // Filtro principal del escape: más cálido y encerrado en cabina (-28% agudos), más abierto afuera
    var cutoff = (p.lpBase + Math.pow(Math.min(1.05, rpm / maxR), 1.15) * p.lpRange * load) * (1.0 - cabinBlend * 0.28);
    engineFilter.frequency.setTargetAtTime(cutoff, now, 0.022);
    var engVol = (0.14 + input.throttle * 0.14 + rpmNorm * 0.04) * cut * (1.0 - cabinBlend * 0.14);
    engineGain.gain.setTargetAtTime(engVol, now, 0.02);

    // Burbujeo de retención (overrun crackle) al soltar el gas en medias/altas RPM!
    if (input.throttle < 0.08 && rpm > red * 0.46 && phys.speedKmh > 32 && burbleTimer <= 0 && p.burble > 0.3) {
      if (Math.random() < (0.24 * p.burble)) {
        playBackfire(0.34 + Math.random() * 0.28);
        burbleTimer = 0.11 + Math.random() * 0.16;
      } else {
        burbleTimer = 0.08;
      }
    }

    // 2. Caja secuencial WRC de dientes rectos: sutil afuera, protagonista en 1ra persona (cabina!)
    var speedNorm = Math.min(1, phys.speedKmh / 220);
    var gbFreq = 310 + speedNorm * 900 + Math.abs(phys.gear) * 48 + rpmNorm * 140;
    gearboxOsc.frequency.setTargetAtTime(gbFreq, now, 0.025);
    gearboxFilter.frequency.setTargetAtTime(gbFreq * (1.45 + cabinBlend * 0.35), now, 0.025);
    var gbCabinBoost = 1.0 + cabinBlend * 3.2;
    var gbMinSpd = 0.18 - cabinBlend * 0.11;
    var gbVol = (speedNorm > gbMinSpd) ? ((speedNorm - gbMinSpd) * 0.018 * p.gbVol * gbCabinBoost * (0.30 + input.throttle * 0.70)) : 0.0;
    gearboxGain.gain.setTargetAtTime(gbVol, now, 0.035);
    if (gearboxHarmOsc && gearboxHarmGain) {
      gearboxHarmOsc.frequency.setTargetAtTime(gbFreq * 2.02, now, 0.025);
      gearboxHarmGain.gain.setTargetAtTime(gbVol * 0.36 * cabinBlend, now, 0.035);
    }

    // 3. Turbo de aire comprimido (más presente cerca del mamparo en 1ra persona!)
    var boostNorm = p.isTurbo ? Math.min(1, (phys.turboBar || 0) / 1.85) : 0.0;
    var turboCabMult = 1.0 + cabinBlend * 0.38;
    turboAirFilter.frequency.setTargetAtTime(2100 + boostNorm * 2400, now, 0.04);
    turboAirGain.gain.setTargetAtTime(boostNorm * 0.048 * p.turboVol * turboCabMult * input.throttle, now, 0.04);
    turboWhistleOsc.frequency.setTargetAtTime(2200 + boostNorm * 2200, now, 0.04);
    turboWhistleGain.gain.setTargetAtTime((boostNorm > 0.36 ? (boostNorm - 0.36) * 0.017 * p.turboVol * turboCabMult : 0.0), now, 0.05);

    if (prevThrottle > 0.55 && input.throttle < 0.15 && prevBoost > 0.70 && bovCooldown <= 0) {
      if (p.isTurbo) playTurboFlutter(prevBoost / 1.85);
      bovCooldown = 0.42;
      if (rpm > red * 0.62) playBackfire(0.95);
    }
    prevThrottle = input.throttle;
    prevBoost = phys.turboBar || 0;
    if (phys.backfireTimer > 0.14) playBackfire(0.90);

    // 4. Rodadura y Chirrido calculados desde las 4 ruedas
    var tarmacSlipSum = 0, looseSlipSum = 0, snowSlipSum = 0, groundedWheels = 0;
    if (phys.wheels && phys.speedKmh > 9) {
      for (var i = 0; i < phys.wheels.length; i++) {
        var w = phys.wheels[i];
        if (!w.contact || !w.surface) continue;
        groundedWheels++;
        var s = w.combinedSlip || 0;
        if (w.surface.id === "tarmac") tarmacSlipSum += s;
        else if (w.surface.id === "snow") snowSlipSum += (0.25 + s);
        else looseSlipSum += (0.28 + s);
      }
    }

    if (groundedWheels > 0) {
      var looseAvg = looseSlipSum / 4;
      var snowAvg  = snowSlipSum / 4;
      var tarmacAvg = tarmacSlipSum / 4;
      // Ruedas motrices patinando: más piedra en tierra, chillido en asfalto
      var spinSnd = phys.driveSpin || 0;
      if (spinSnd > 0.02) {
        if (phys.surface && phys.surface.id === "tarmac") tarmacAvg += spinSnd * 0.55;
        else if (phys.surface && phys.surface.id === "snow") snowAvg += spinSnd * 0.5;
        else looseAvg += spinSnd * 0.6;
      }

      if (looseAvg > 0.05 || snowAvg > 0.05) {
        var isSnowDom = snowAvg > looseAvg;
        var freq = isSnowDom ? (460 + speedNorm * 420) : (640 + speedNorm * 650 + looseAvg * 360);
        var vol  = isSnowDom ? Math.min(0.19, speedNorm * 0.11 + snowAvg * 0.09) : Math.min(0.25, speedNorm * 0.12 + looseAvg * 0.15);
        gravelFilter.frequency.setTargetAtTime(freq, now, 0.04);
        gravelGain.gain.setTargetAtTime(vol, now, 0.04);
        if (cabinBlend > 0.5 && !isSnowDom && phys.speedKmh > 34) {
          underbodyPingTimer -= dt;
          if (underbodyPingTimer <= 0) {
            playUnderbodyPing(Math.min(1.0, speedNorm * 0.8 + looseAvg * 0.5));
            underbodyPingTimer = 0.045 + Math.random() * (0.14 - Math.min(0.08, speedNorm * 0.08));
          }
        }
      } else {
        gravelGain.gain.setTargetAtTime(speedNorm * 0.028, now, 0.05);
      }

      var screechVol = (tarmacAvg > 0.24) ? Math.min(0.22, (tarmacAvg - 0.22) * 0.34) : 0;
      screechFilter.frequency.setTargetAtTime(1020 + speedNorm * 340 + tarmacAvg * 160, now, 0.03);
      screechGain.gain.setTargetAtTime(screechVol, now, 0.03);
    } else {
      gravelGain.gain.setTargetAtTime(0, now, 0.05);
      screechGain.gain.setTargetAtTime(0, now, 0.05);
    }

    // En celular actualizar capas ambientales 1 de cada 2 cuadros (acumulando dt) para aliviar el hilo de audio
    if (isMobAudio) {
      mobAmbDtAcc += dt;
      mobAmbTick++;
      if ((mobAmbTick & 1) !== 0) return;
      dt = mobAmbDtAcc;
      mobAmbDtAcc = 0;
    }

    // 5. Lluvia ambiental (se amortigua dentro del túnel!)
    var inTun = !!(payload.trackInfo && payload.trackInfo.inTunnel);
    var wSnd = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
    var isRain = !!(wSnd && wSnd.precip === "rain");
    var rainVol = (isRain && !inTun) ? (wSnd.intensity >= 2 ? 0.135 : 0.065) : 0.0;
    rainGain.gain.setTargetAtTime(rainVol, now, 0.22);

    // 6. Reverberación & Eco reactivo en Túneles
    if (tunnelWetGain && tunnelEchoGain) {
      tunnelWetGain.gain.setTargetAtTime(inTun ? 0.95 : 0.0, now, inTun ? 0.10 : 0.24);
      tunnelEchoGain.gain.setTargetAtTime(inTun ? 0.42 : 0.0, now, inTun ? 0.10 : 0.24);
    }

    // 7. Sonido de helicóptero TV con golpe de aspas, turbina, paneo estéreo y Doppler!
    if (heliGain && window.CMR.TVHelicopter) {
      var hSt = window.CMR.TVHelicopter.getAudioState
        ? window.CMR.TVHelicopter.getAudioState()
        : { factor: (window.CMR.TVHelicopter.getAudioFactor ? window.CMR.TVHelicopter.getAudioFactor() : 0), pan: 0, doppler: 1.0 };
      var hf = hSt.factor || 0;
      var hDop = hSt.doppler || 1.0;
      // Audible y envolvente tanto en 3ra persona como en cabina (refuerzo en sobrepasos bajos!)
      var targetHeliVol = Math.min(0.62, hf * 0.44);
      heliGain.gain.setTargetAtTime(targetHeliVol, now, 0.10);
      if (heliPanner) heliPanner.pan.setTargetAtTime(hSt.pan || 0, now, 0.08);
      if (heliChopLfo) heliChopLfo.frequency.setTargetAtTime((13.4 + hf * 2.2) * hDop, now, 0.14);
      if (heliSubOsc) heliSubOsc.frequency.setTargetAtTime(55.0 * hDop, now, 0.14);
      if (heliTurbOsc) heliTurbOsc.frequency.setTargetAtTime((1480 + hf * 190) * hDop, now, 0.14);
      if (heliAirFilter) heliAirFilter.frequency.setTargetAtTime(780 + hf * 520, now, 0.14);
    }

    // 8. Chapoteo de agua y barro al atravesar vados o charcos de lluvia
    if (splashGain && splashFilter) {
      var fd = phys.fordDepth || 0;
      var pd = phys.puddleDepth || 0;
      var spVol = 0.0;
      var spFreq = 750 + Math.min(1400, phys.speedKmh * 11);
      if (phys.inFord && fd > 0.04 && phys.speedKmh > 8) {
        spVol = Math.min(0.32, (phys.speedKmh / 100) * fd * 0.34);
      } else if (phys.inPuddle && pd > 0.025 && phys.speedKmh > 10) {
        spVol = Math.min(0.28, (phys.speedKmh / 95) * pd * 1.15);
        spFreq = (phys.puddleType === "mud") ? (420 + Math.min(750, phys.speedKmh * 6)) : (920 + Math.min(1500, phys.speedKmh * 12));
      }
      splashFilter.frequency.setTargetAtTime(spFreq, now, 0.04);
      splashGain.gain.setTargetAtTime(spVol, now, 0.04);
    }

    // 9. AMBIENTE DE MULTITUD (GRITOS, OVACIÓN, APLAUSOS, SILBIDOS Y CORNETAS WRC!)
    if (shutterCooldown > 0) shutterCooldown = Math.max(0, shutterCooldown - dt);
    if (airhornCooldown > 0) airhornCooldown = Math.max(0, airhornCooldown - dt);
    if (gaspCooldown > 0) gaspCooldown = Math.max(0, gaspCooldown - dt);
    if (clapBurstCooldown > 0) clapBurstCooldown = Math.max(0, clapBurstCooldown - dt);
    if (finishCheerTimer > 0) finishCheerTimer = Math.max(0, finishCheerTimer - dt);

    var targetCrowd = Math.max(liveCrowdTarget, finishCheerTimer > 0 ? 0.95 : 0.0);
    if (inTun) targetCrowd *= 0.08;
    liveCrowdSmooth += (targetCrowd - liveCrowdSmooth) * Math.min(1, dt * 4.5);
    liveCrowdTarget *= Math.max(0, 1.0 - dt * 6.0); // decae si el escenario no reporta público en este frame

    if (crowdGain) {
      var exciteBoost = 0.85 + Math.min(0.35, speedNorm * 0.35);
      var cVol = liveCrowdSmooth * 0.36 * exciteBoost;
      crowdGain.gain.setTargetAtTime(cVol, now, 0.09);
      if (crowdFilter) crowdFilter.frequency.setTargetAtTime(1650 + liveCrowdSmooth * 1100, now, 0.12);
      if (crowdPanner) crowdPanner.pan.setTargetAtTime(liveCrowdPan * 0.75, now, 0.09);
      if (clapBedGain) {
        var clapVol = (liveCrowdSmooth > 0.06 && !inTun) ? (liveCrowdSmooth * 0.26 * exciteBoost) : 0.0;
        clapBedGain.gain.setTargetAtTime(clapVol, now, 0.10);
        if (clapBedPanner) clapBedPanner.pan.setTargetAtTime(liveCrowdPan * 0.80, now, 0.10);
      }
      if (liveCrowdSmooth > 0.12 && !inTun) {
        var effInt = Math.min(1.0, 0.35 + liveCrowdSmooth * 0.70);
        crowdEventTimer -= dt;
        if (crowdEventTimer <= 0) {
          crowdEventTimer = 1.05 + Math.random() * 1.45;
          var rEv = Math.random();
          if (rEv < 0.28 && airhornCooldown <= 0 && liveCrowdSmooth > 0.24) {
            playRallyAirhorn(effInt, liveCrowdPan + (Math.random() - 0.5) * 0.4, Math.random() < 0.40);
            airhornCooldown = 4.0 + Math.random() * 3.8;
          } else {
            playCrowdWhoop(effInt, liveCrowdPan + (Math.random() - 0.5) * 0.65);
          }
        }
      }
    }

    // 10. VIENTO ALPINO / BOSQUE / TORMENTA
    if (windGain && windFilter) {
      var stormWind = (wSnd && wSnd.isStorm) ? 0.165 : ((wSnd && wSnd.precip !== "none") ? 0.085 : ((wSnd && wSnd.time === "night") ? 0.052 : 0.036));
      var spdWind = speedNorm * speedNorm * 0.075;
      var wTarget = inTun ? 0.010 : (stormWind + spdWind);
      windFilter.frequency.setTargetAtTime(240 + speedNorm * 460 + ((wSnd && (wSnd.precip === "snow" || wSnd.isStorm)) ? 160 : 0), now, 0.15);
      windGain.gain.setTargetAtTime(wTarget, now, 0.18);
    }

    // 11. POTES DE HUMO DE COLOR Y BENGALAS (Chorro de gas FSSSSSH + llama + chisporroteo químico!)
    if (flareGain) {
      var flVol = (!inTun) ? (liveFlareTarget * 0.36) : 0.0;
      flareGain.gain.setTargetAtTime(flVol, now, 0.06);
      if (flareRoarGain) {
        flareRoarGain.gain.setTargetAtTime((!inTun) ? (liveFlareTarget * 0.24) : 0.0, now, 0.06);
      }
      if (!inTun && liveFlareTarget > 0.16) {
        flareSputterTimer -= dt;
        if (flareSputterTimer <= 0) {
          flareSputterTimer = 0.08 + Math.random() * 0.14;
          playFlareSputter(liveFlareTarget, liveFlarePan);
        }
      }
      liveFlareTarget *= Math.max(0, 1.0 - dt * 5.0);
    }
  }

  function setMuted(val) {
    muted = !!val;
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : masterVolume, audioCtx.currentTime, 0.03);
    }
    syncWorldAudioGate();
    window.CMR.Events.emit("audio:muteChanged", muted);
  }

  function toggleMute() {
    initAudio();
    setMuted(!muted);
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (ctx && ctx.showToast) ctx.showToast(muted ? "AUDIO: SILENCIADO [U]" : "AUDIO: ACTIVADO [U]");
  }

  function onUserAudioGesture() {
    if (!initialized) {
      initAudio();
    } else if (audioCtx && (audioCtx.state === "suspended" || audioCtx.state === "interrupted")) {
      tryResumeContext();
      unlockSilentBuffer(audioCtx);
    }
  }
  ["pointerdown", "touchstart", "touchend", "click", "keydown"].forEach(function (ev) {
    window.addEventListener(ev, onUserAudioGesture, { passive: true, capture: true });
  });
  window.addEventListener("keydown", function (e) { if (!e.repeat && e.code === "KeyU") toggleMute(); });

  function onAudioForeground() {
    if (!masterGain || !audioCtx) return;
    if (!document.hidden) tryResumeContext();
    masterGain.gain.setTargetAtTime((document.hidden || muted) ? 0 : masterVolume, audioCtx.currentTime, 0.05);
    syncWorldAudioGate(true);
  }
  document.addEventListener("visibilitychange", onAudioForeground);
  window.addEventListener("pageshow", onAudioForeground);
  window.addEventListener("focus", onAudioForeground);

  window.CMR.SoundEngine = {
    init: initAudio,
    isMuted: function () { return muted; },
    setMuted: setMuted,
    toggleMute: toggleMute,
    getVolume: function () { return masterVolume; },
    setVolume: function (v) {
      masterVolume = Math.max(0, Math.min(1, v));
      if (masterGain && audioCtx && !muted) masterGain.gain.setTargetAtTime(masterVolume, audioCtx.currentTime, 0.04);
    },
    getAmbientVolume: function () { return ambientVolume; },
    setAmbientVolume: function (v) {
      ambientVolume = Math.max(0, Math.min(1, v));
      if (ambientGain && audioCtx) ambientGain.gain.setTargetAtTime(ambientVolume, audioCtx.currentTime, 0.04);
    },
    playRadioClick: playRadioClick,
    setIntercomActive: setIntercomActive,
    playTapeSnap: playTapeSnap,
    playTone: playTone,
    playDistantBoom: playDistantBoom,
    playFireworkLaunch: playFireworkLaunch,
    playFireworkExplosion: playFireworkExplosion,
    playFireworkCrackle: playFireworkCrackle,
    playCrowdClapBurst: playCrowdClapBurst,
    playCrowdWhoop: playCrowdWhoop,
    playCrowdGasp: playCrowdGasp,
    playRallyAirhorn: playRallyAirhorn,
    playCameraShutter: playCameraShutter,
    reportCrowdProximity: reportCrowdProximity,
    reportFlareProximity: reportFlareProximity
  };

  window.CMR.Events.on("engine:frame", onFrame);
  window.CMR.Events.on("engine:pauseChanged", syncWorldAudioGate);
  window.CMR.Events.on("replay:pauseChanged", syncWorldAudioGate);
  window.CMR.Events.on("vehicle:changed", applyCarProfile);
  window.CMR.Events.on("physics:shift", function (d) {
    if (!initialized) return;
    playGearShiftMechanical(d.dir);
    if (d.dir > 0 && prevBoost > 0.45 && currentProfile.isTurbo) playTurboFlutter(prevBoost / 1.85);
    if (d.dir < 0) playBackfire(0.85);
  });
  window.CMR.Events.on("physics:impact", playImpact);
  window.CMR.Events.on("physics:backfire", function () { playBackfire(1.0); });
  window.CMR.Events.on("physics:landing", function (d) { playLanding(d.force); });
  window.CMR.Events.on("physics:bottomOut", function (d) { playBottomOut(d.intensity); });
  window.CMR.Events.on("fx:tapeSnap", playTapeSnap);
  window.CMR.Events.on("stage:split", function (d) {
    if (d.diff <= 0) { playTone(880, 0.11, 0.14, 0); playTone(1174, 0.16, 0.14, 0.12); }
    else { playTone(440, 0.12, 0.14, 0); playTone(349, 0.18, 0.14, 0.13); }
  });
  window.CMR.Events.on("stage:finish", function () {
    playTone(587, 0.12, 0.16, 0); playTone(784, 0.12, 0.16, 0.13); playTone(1174, 0.28, 0.18, 0.26);
    finishCheerTimer = 5.5;
    playCrowdClapBurst(1.0, 0.0, 26);
    playCrowdWhoop(0.95, -0.45);
    playCrowdWhoop(0.95,  0.45);
    playRallyAirhorn(0.95, 0.18, true);
  });
})();
