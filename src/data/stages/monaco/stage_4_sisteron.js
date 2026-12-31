/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_4_sisteron.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss4",
  "country": "monaco",
  "code": "MC // SS4",
  "name": "SISTERON - THOARD",
  "subtitle": "4.3 km Mixto alpino rápido • Curvas ciegas sobre rasante, placas largas de hielo y nieve en cumbre",
  "defaultWeather": "snowfall",
  "baseHalfWidth": 3.35,
  "icePatches": [
    {
      "u": 0.16,
      "len": 64
    },
    {
      "u": 0.42,
      "len": 68
    },
    {
      "u": 0.65,
      "len": 66
    },
    {
      "u": 0.85,
      "len": 60
    }
  ],
  "targetTimes": {
    "gold": 199,
    "silver": 230,
    "bronze": 266
  },
  "seed": 414,
  "segments": [
    {
      "type": "straight",
      "length": 163,
      "turn": 0,
      "dy": -1.9,
      "wander": 1.2,
      "width": 6.76,
      "forest": 0.54,
      "rutDepth": 0.18,
      "gripVar": 0.96,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": -46,
      "dy": 8.5,
      "width": 5.96,
      "entry": 0.28,
      "exit": 0.23,
      "tightens": true,
      "forest": 0.75,
      "rutDepth": 0.24,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 268,
      "amp": 38,
      "cycles": 2,
      "turn": 23,
      "dy": -7.7,
      "width": 6.74,
      "forest": 0.51,
      "rutDepth": 0.28,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 131,
      "turn": 0,
      "dy": -3.1,
      "wander": 1.0,
      "width": 6.62,
      "forest": 0.65,
      "rutDepth": 0.25,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 160,
      "side": 1,
      "dy": -9.7,
      "width": 6.5,
      "apexPos": 0.41,
      "apexWiden": 1.41,
      "camber": 2.6,
      "forest": 0.67,
      "rutDepth": 0.25,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 153,
      "turn": 0,
      "dy": -9.1,
      "width": 6.42,
      "wander": 1.0,
      "forest": 0.53,
      "rutDepth": 0.2,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 171,
      "angle": 162,
      "side": -1,
      "dy": -6.4,
      "width": 6.44,
      "apexPos": 0.42,
      "apexWiden": 0.99,
      "camber": 2.6,
      "forest": 0.73,
      "rutDepth": 0.25,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 141,
      "turn": 71,
      "dy": -7.3,
      "width": 6.45,
      "entry": 0.23,
      "exit": 0.21,
      "forest": 0.5,
      "rutDepth": 0.25
    },
    {
      "type": "straight",
      "length": 157,
      "turn": -9,
      "dy": -3.9,
      "wander": 1.3,
      "width": 6.87,
      "forest": 0.55,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -83,
      "dy": 3.6,
      "width": 6.21,
      "entry": 0.23,
      "exit": 0.24,
      "tightens": true,
      "forest": 0.4,
      "rutDepth": 0.17,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 164,
      "turn": 4,
      "dy": 1.7,
      "wander": 0.8,
      "width": 6.8,
      "forest": 0.61,
      "rutDepth": 0.21
    },
    {
      "type": "curve",
      "length": 120,
      "turn": 73,
      "dy": -6.7,
      "width": 6.69,
      "entry": 0.25,
      "exit": 0.31,
      "tightens": true,
      "camber": -2.7,
      "forest": 0.52,
      "rutDepth": 0.2,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE COL DE FONTBELLE",
      "style": "hanging_stone",
      "accentColor": 8028296
    },
    {
      "type": "compound",
      "length": 447,
      "dy": -9.5,
      "parts": [
        {
          "frac": 0.31,
          "turn": -75,
          "width": 6.61,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 71,
          "width": 6.92,
          "camber": 2.6
        },
        {
          "frac": 0.33,
          "turn": -69,
          "width": 7.07,
          "opens": true
        }
      ],
      "forest": 0.78,
      "rutDepth": 0.18,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 200,
      "turn": 8,
      "dy": -2.2,
      "wander": 2.0,
      "width": 7.14,
      "forest": 0.32,
      "rutDepth": 0.25,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 158,
      "side": 1,
      "dy": 10.9,
      "width": 6.56,
      "apexPos": 0.51,
      "apexWiden": 1.43,
      "camber": -0.1,
      "forest": 0.51,
      "rutDepth": 0.17,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 135,
      "turn": -15,
      "dy": 8.0,
      "width": 6.02,
      "wander": 0,
      "forest": 0.67,
      "rutDepth": 0.28,
      "gripVar": 0.84,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 155,
      "side": -1,
      "dy": 5.4,
      "width": 6.2,
      "apexPos": 0.44,
      "apexWiden": 1.1,
      "camber": -1.2,
      "forest": 0.33,
      "rutDepth": 0.24,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 319,
      "dy": 3.6,
      "parts": [
        {
          "frac": 0.49,
          "turn": 70,
          "width": 6.89,
          "tightens": true
        },
        {
          "frac": 0.47,
          "turn": -66,
          "width": 6.15,
          "camber": -2.6
        }
      ],
      "forest": 0.53,
      "rutDepth": 0.17,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 123,
      "turn": 88,
      "dy": -9.4,
      "width": 6.6,
      "entry": 0.17,
      "exit": 0.22,
      "tightens": true,
      "camber": 0.0,
      "forest": 0.72,
      "rutDepth": 0.2,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": -92,
      "dy": -0.5,
      "width": 6.31,
      "entry": 0.25,
      "exit": 0.24,
      "tightens": true,
      "forest": 0.7,
      "rutDepth": 0.2,
      "gripVar": 0.87,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 117,
      "turn": 91,
      "dy": -9.1,
      "width": 6.87,
      "entry": 0.18,
      "exit": 0.25,
      "forest": 0.72,
      "rutDepth": 0.25,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 140,
      "turn": -91,
      "dy": -5.4,
      "width": 6.43,
      "entry": 0.29,
      "exit": 0.31,
      "forest": 0.4,
      "rutDepth": 0.21,
      "gripVar": 0.87,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 213,
      "turn": 39.1,
      "dy": 1.6,
      "width": 6.81,
      "wander": 0,
      "forest": 0.79,
      "rutDepth": 0.23,
      "gripVar": 0.96,
      "valley": 1
    }
  ]
});
}
