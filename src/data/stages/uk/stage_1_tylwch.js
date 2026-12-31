/* ==========================================================
   03_PAISES_Y_TRAMOS/06_reino_unido_gales/tramo_1_tylwch.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss1",
  "country": "uk",
  "code": "UK // SS1",
  "name": "TYLWCH",
  "subtitle": "4.6 km Reino Unido • Bosque galés cerradísimo bajo lluvia, grava ligera y barro, 2 vados y puente de piedra • Cercas de piedra y pasos por granjas",
  "defaultWeather": "rain",
  "surface": "gravel",
  "deepForest": true,
  "biome": "uk_wales_forest",
  "baseHalfWidth": 3.65,
  "fords": [
    {
      "u": 0.31,
      "len": 24,
      "name": "VADO BOSQUE TYLWCH"
    },
    {
      "u": 0.72,
      "len": 26,
      "name": "VADO ARROYO SEVERN"
    }
  ],
  "targetTimes": {
    "gold": 202,
    "silver": 232,
    "bronze": 270
  },
  "seed": 611,
  "segments": [
    {
      "type": "straight",
      "length": 169,
      "turn": 0,
      "dy": -1.1,
      "wander": 0.9,
      "width": 7.94,
      "forest": 2.7,
      "rutDepth": 0.66,
      "gripVar": 0.87
    },
    {
      "type": "chicane",
      "length": 165,
      "side": -1,
      "turn": -5,
      "dy": 0.1,
      "width": 6.45,
      "forest": 2.42,
      "rutDepth": 0.52,
      "gripVar": 0.87
    },
    {
      "type": "s_bends",
      "length": 352,
      "amp": 41,
      "cycles": 3,
      "turn": -20,
      "dy": -3.5,
      "width": 7.68,
      "forest": 2.58,
      "rutDepth": 0.62,
      "gripVar": 0.89
    },
    {
      "type": "crest",
      "length": 188,
      "turn": 35,
      "dy": 5.3,
      "crest": 3.9,
      "crestPos": 0.43,
      "width": 6.92,
      "forest": 2.73,
      "rutDepth": 0.49,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 151,
      "side": 1,
      "turn": 0,
      "dy": -1.6,
      "width": 6.31,
      "forest": 2.76,
      "rutDepth": 0.6,
      "gripVar": 0.88,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 277,
      "dy": 1.0,
      "parts": [
        {
          "frac": 0.46,
          "turn": -56,
          "width": 6.45
        },
        {
          "frac": 0.5,
          "turn": 63,
          "width": 7.22,
          "camber": 2.8
        }
      ],
      "forest": 2.89,
      "rutDepth": 0.48,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 152,
      "side": -1,
      "turn": -12,
      "dy": 1.9,
      "width": 6.69,
      "forest": 2.67,
      "rutDepth": 0.48,
      "gripVar": 0.9
    },
    {
      "type": "straight",
      "length": 155,
      "turn": 0,
      "dy": -1.9,
      "wander": 1.4,
      "width": 8.19,
      "forest": 2.58,
      "rutDepth": 0.62
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE PIEDRA TYLWCH",
      "style": "stone_arch",
      "accentColor": 7238520
    },
    {
      "type": "chicane",
      "length": 183,
      "side": -1,
      "turn": 4,
      "dy": 0.7,
      "width": 7.17,
      "forest": 2.71,
      "rutDepth": 0.51,
      "gripVar": 0.89
    },
    {
      "type": "jump",
      "length": 207,
      "turn": -7,
      "dy": -0.2,
      "crest": 5.8,
      "crestPos": 0.43,
      "width": 7.58,
      "forest": 2.33,
      "rutDepth": 0.52,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 161,
      "turn": -48,
      "dy": -2.7,
      "width": 7.07,
      "entry": 0.2,
      "exit": 0.32,
      "tightens": true,
      "forest": 2.61,
      "rutDepth": 0.6,
      "gripVar": 0.81
    },
    {
      "type": "chicane",
      "length": 151,
      "side": 1,
      "turn": 8,
      "dy": -2.0,
      "width": 7.14,
      "forest": 2.75,
      "rutDepth": 0.56,
      "gripVar": 0.86
    },
    {
      "type": "curve",
      "length": 155,
      "turn": 84,
      "dy": 0.4,
      "width": 7.97,
      "entry": 0.26,
      "exit": 0.2,
      "forest": 2.36,
      "rutDepth": 0.6,
      "gripVar": 0.88
    },
    {
      "type": "straight",
      "length": 130,
      "turn": 0,
      "dy": -1.6,
      "wander": 0.7,
      "width": 7.89,
      "forest": 2.34,
      "rutDepth": 0.62,
      "rockCut": -1
    },
    {
      "type": "hairpin",
      "length": 160,
      "angle": 163,
      "side": -1,
      "dy": 6.4,
      "width": 6.99,
      "apexPos": 0.45,
      "apexWiden": 1.04,
      "camber": -3.1,
      "forest": 2.61,
      "rutDepth": 0.61,
      "gripVar": 0.87
    },
    {
      "type": "straight",
      "length": 129,
      "turn": 0,
      "dy": 6.1,
      "width": 6.95,
      "wander": 0.6,
      "forest": 2.6,
      "rutDepth": 0.52
    },
    {
      "type": "real_hairpin",
      "length": 161,
      "angle": 145,
      "side": 1,
      "dy": 6.6,
      "width": 7.56,
      "apexPos": 0.57,
      "apexWiden": 1.1,
      "camber": 1.0,
      "forest": 2.31,
      "rutDepth": 0.56,
      "gripVar": 0.88
    },
    {
      "type": "compound",
      "length": 269,
      "dy": -7.0,
      "parts": [
        {
          "frac": 0.46,
          "turn": -67,
          "width": 6.44,
          "tightens": true
        },
        {
          "frac": 0.55,
          "turn": 63,
          "width": 6.63
        }
      ],
      "forest": 2.42,
      "rutDepth": 0.49,
      "gripVar": 0.85
    },
    {
      "type": "curve",
      "length": 161,
      "turn": -70,
      "dy": -6.9,
      "width": 6.52,
      "entry": 0.17,
      "exit": 0.19,
      "opens": true,
      "forest": 2.66,
      "rutDepth": 0.66,
      "gripVar": 0.9,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 152,
      "turn": 87,
      "dy": -5.7,
      "width": 6.74,
      "entry": 0.19,
      "exit": 0.2,
      "opens": true,
      "forest": 2.8,
      "rutDepth": 0.64
    },
    {
      "type": "crest",
      "length": 218,
      "turn": -25,
      "dy": 1.7,
      "crest": 5.1,
      "crestPos": 0.55,
      "width": 6.92,
      "forest": 2.55,
      "rutDepth": 0.56,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 256,
      "dy": -1.7,
      "parts": [
        {
          "frac": 0.52,
          "turn": -62,
          "width": 7.49
        },
        {
          "frac": 0.52,
          "turn": 65,
          "width": 6.79,
          "camber": 1.7
        }
      ],
      "forest": 2.47,
      "rutDepth": 0.48,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 240,
      "turn": -16.1,
      "dy": -0.3,
      "width": 7.78,
      "wander": 0,
      "forest": 2.59,
      "rutDepth": 0.58
    }
  ]
});
}
