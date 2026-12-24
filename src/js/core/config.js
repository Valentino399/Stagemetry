/* ==========================================================
   CMR 04 PRO v2.3 — Configuración Física "CMR 04 Simcade" (240Hz)
   Realista en peso, suspensión 4 ruedas, saltos y transferencia
   de carga, con el manejo ágil y noble de Colin McRae Rally 04.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  window.CMR.Config = {
    FIXED_DT: 1 / 240,
    MAX_FRAME_DT: 0.04,
    MAX_SUBSTEPS: 10,
    GRAVITY: 14.5, // Gravedad firme de rally: saltos con arco limpio y aterrizajes con peso real
    SURFACE_BLEND_RATE: 11.5, // Transición progresiva de agarre entre superficies (sin escalones bruscos!)
    LANDING_SETTLE_TIME: 0.24, // Estabilización hidráulica de suspensión al aterrizar rasantes/saltos

    SURFACES: {
      tarmac: {
        id: "tarmac",
        label: "ASFALTO",
        muLon: 1.32,           // Tracción longitudinal alta
        muLat: 1.38,           // Agarre lateral firme y directo
        latStiffness: 11.5,    // Qué tan rápido muerde lateralmente (asfalto = rieles)
        driftLatStiff: 4.2,    // Agarre lateral residual en freno de mano
        turnAgility: 1.08,     // Respuesta de giro
        rollingResistance: 0.014,
        microBumpAmp: 0.004,
        microBumpFreq: 1.1,
        particleColor: 0xd0d4da
      },
      gravel: {
        id: "gravel",
        label: "GRAVA",
        muLon: 1.04,
        muLat: 1.04,
        latStiffness: 7.4,     // Permite ese derrape rally leve y controlable al estilo CMR 04
        driftLatStiff: 2.5,
        turnAgility: 1.04,
        rollingResistance: 0.025,
        microBumpAmp: 0.018,
        microBumpFreq: 2.2,
        particleColor: 0xc2935b
      },
      snow: {
        id: "snow",
        label: "NIEVE",
        muLon: 0.88,
        muLat: 0.86,
        latStiffness: 5.6,     // Derrape largo y fluido sobre clavos en nieve
        driftLatStiff: 1.95,
        turnAgility: 0.98,
        rollingResistance: 0.030,
        microBumpAmp: 0.013,
        microBumpFreq: 1.6,
        particleColor: 0xeef7ff
      },
      grass: {
        id: "grass",
        label: "FUERA DE PISTA",
        muLon: 0.92,           // Tracción AWD suficiente para volver a la pista subiendo taludes
        muLat: 0.86,
        latStiffness: 6.0,
        driftLatStiff: 2.2,
        turnAgility: 0.92,
        rollingResistance: 0.048,
        microBumpAmp: 0.030,
        microBumpFreq: 2.7,
        particleColor: 0x5c7238
      }
    },

    BASE_CAR_SPEC: null,
    DEFAULT_CAR_SPEC: {
      id: "wrc_pro_04",
      name: "CALDER KESTREL RS PRO",
      mass: 1230,
      inertia: [1750, 1480, 920],
      wheelbase: 2.58,
      trackWidth: 1.76,
      wheelRadius: 0.33,
      wheelInertia: 1.35,

      // Suspensión independiente 4 ruedas (recorrido real, 0 rebotes en subidas, 0 vuelcos en plano)
      suspAttachY: -0.02,
      suspRestLen: 0.52,
      suspMaxTravel: 0.34,
      springFront: 36000,      // Calibrados para GRAVITY = 14.5 (sag estático ~120mm)
      springRear:  34000,
      damperBumpFront:    3400,
      damperReboundFront: 5200,
      damperBumpRear:     3200,
      damperReboundRear:  5000,
      arbFront: 16000,
      arbRear:  16000,

      // Motor WRC Turbo AWD (305+ HP, salida explosiva y ~220 km/h punta)
      peakForceN: 16200,       // Fuerza máxima de empuje en 1ra/2da
      maxBrakeForceN: 24500,   // Frenada potente WRC
      handbrakeForceN: 11500,  // Frena atrás mientras suelta la cola
      topSpeedKmh: 222,
      brakeBiasFront: 0.62,
      centerDiffRearBias: 0.52,
      lsdLocking: 0.55,

      gearRatios: [-3.35, 0, 3.65, 2.48, 1.78, 1.34, 1.04, 0.83],
      finalDrive: 4.18,
      idleRpm: 1150,
      redlineRpm: 7800,
      maxRpm: 8300,

      dragArea: 0.66,
      downforceArea: 0.78,
      maxSteerAngle: 0.58,

      colorPrimary: 0xf4f6f9,
      colorSecondary: 0x0d4ea6,
      colorAccent: 0x22b8cf
    }
  };
  window.CMR.Config.BASE_CAR_SPEC = Object.assign({}, window.CMR.Config.DEFAULT_CAR_SPEC);
})();
