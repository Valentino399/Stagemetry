/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_6_myhinpaa_bosque.js
   STAGEMETRY v5.16 — TRAMO REAL (CIUDAD / BOSQUE PROFUNDO)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss6",
  "country": "finland",
  "code": "FI // SS6",
  "name": "MYHINPÄÄ DEEP FOREST",
  "subtitle": "4.7 km Túnel de bosque cerrado • Abetos y abedules gigantes al borde de la pista, rasantes, lagos nórdicos junto al camino, 2 vados y puente",
  "defaultWeather": "day",
  "surface": "gravel",
  "deepForest": true,
  "biome": "deep_forest_tunnel",
  "baseHalfWidth": 4.2,
  "fords": [
    {
      "u": 0.34,
      "len": 24,
      "name": "VADO BOSQUE MYHINPÄÄ"
    },
    {
      "u": 0.76,
      "len": 22,
      "name": "VADO ARROYO KONNEVESI"
    }
  ],
  "targetTimes": {
    "gold": 175,
    "silver": 202,
    "bronze": 233
  },
  "seed": 116,
  "segments": [
    {
      "type": "straight",
      "length": 140,
      "turn": 0,
      "dy": 1.0,
      "wander": 1.0,
      "width": 9.15,
      "forest": 2.82,
      "rutDepth": 0.32
    },
    {
      "type": "crest",
      "length": 204,
      "turn": 37,
      "dy": 3.2,
      "crest": 5.6,
      "crestPos": 0.46,
      "width": 8.51,
      "forest": 2.82,
      "rutDepth": 0.39,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 156,
      "turn": -70,
      "dy": 2.9,
      "width": 7.59,
      "entry": 0.29,
      "exit": 0.29,
      "forest": 2.76,
      "rutDepth": 0.33,
      "gripVar": 0.96,
      "rockCut": 1
    },
    {
      "type": "jump",
      "length": 223,
      "turn": 11,
      "dy": 1.5,
      "crest": 5.5,
      "crestPos": 0.5,
      "width": 7.62,
      "forest": 2.64,
      "rutDepth": 0.31,
      "gripVar": 0.93
    },
    {
      "type": "s_bends",
      "length": 367,
      "amp": 42,
      "cycles": 3,
      "turn": -21,
      "dy": -1.0,
      "width": 9.16,
      "forest": 2.76,
      "rutDepth": 0.36,
      "gripVar": 0.93
    },
    {
      "type": "compound",
      "length": 393,
      "dy": -6.2,
      "parts": [
        {
          "frac": 0.36,
          "turn": 64,
          "width": 7.87
        },
        {
          "frac": 0.29,
          "turn": -59,
          "width": 9.0
        },
        {
          "frac": 0.33,
          "turn": 52,
          "width": 8.95,
          "tightens": true,
          "camber": -0.6
        }
      ],
      "forest": 2.51,
      "rutDepth": 0.42,
      "gripVar": 0.95
    },
    {
      "type": "crest",
      "length": 244,
      "turn": 27,
      "dy": -4.3,
      "crest": 4.3,
      "crestPos": 0.49,
      "width": 8.57,
      "forest": 2.62,
      "rutDepth": 0.34,
      "gripVar": 0.97
    },
    {
      "type": "straight",
      "length": 155,
      "turn": -8,
      "dy": -1.1,
      "wander": 1.0,
      "width": 8.12,
      "forest": 2.68,
      "rutDepth": 0.36,
      "gripVar": 0.94
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE MADERA MYHINPÄÄ",
      "style": "covered_timber",
      "accentColor": 5190944
    },
    {
      "type": "s_bends",
      "length": 345,
      "amp": 36,
      "cycles": 3,
      "turn": -17,
      "dy": -3.4,
      "width": 8.9,
      "forest": 2.51,
      "rutDepth": 0.4,
      "gripVar": 1.0
    },
    {
      "type": "curve",
      "length": 155,
      "turn": -62,
      "dy": -5.6,
      "width": 7.89,
      "entry": 0.19,
      "exit": 0.28,
      "tightens": true,
      "camber": -2.9,
      "forest": 2.77,
      "rutDepth": 0.34,
      "gripVar": 0.97
    },
    {
      "type": "compound",
      "length": 268,
      "dy": 5.8,
      "parts": [
        {
          "frac": 0.53,
          "turn": 69,
          "width": 8.87
        },
        {
          "frac": 0.53,
          "turn": -65,
          "width": 8.26,
          "opens": true,
          "camber": -0.5
        }
      ],
      "forest": 2.89,
      "rutDepth": 0.4,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 132,
      "turn": 0,
      "dy": 1.5,
      "wander": 1.2,
      "width": 7.66,
      "forest": 2.72,
      "rutDepth": 0.34
    },
    {
      "type": "real_hairpin",
      "length": 161,
      "angle": 150,
      "side": 1,
      "dy": 5.4,
      "width": 7.28,
      "apexPos": 0.53,
      "apexWiden": 1.18,
      "camber": -3.8,
      "forest": 2.5,
      "rutDepth": 0.44
    },
    {
      "type": "curve",
      "length": 154,
      "turn": -11,
      "dy": 5.4,
      "width": 8.53,
      "wander": 0,
      "forest": 2.21,
      "rutDepth": 0.44,
      "gripVar": 0.99
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 145,
      "side": -1,
      "dy": 7.7,
      "width": 7.11,
      "apexPos": 0.46,
      "apexWiden": 1.02,
      "camber": 2.4,
      "forest": 2.3,
      "rutDepth": 0.36,
      "gripVar": 0.97
    },
    {
      "type": "s_bends",
      "length": 349,
      "amp": 40,
      "cycles": 3,
      "turn": 10,
      "dy": 4.1,
      "width": 8.83,
      "forest": 2.3,
      "rutDepth": 0.4
    },
    {
      "type": "curve",
      "length": 153,
      "turn": 84,
      "dy": 7.3,
      "width": 7.85,
      "entry": 0.16,
      "exit": 0.19,
      "opens": true,
      "camber": 2.7,
      "forest": 2.39,
      "rutDepth": 0.35,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -67,
      "dy": -5.7,
      "width": 7.76,
      "entry": 0.24,
      "exit": 0.29,
      "tightens": true,
      "forest": 2.23,
      "rutDepth": 0.41,
      "gripVar": 0.98
    },
    {
      "type": "compound",
      "length": 333,
      "dy": 7.2,
      "parts": [
        {
          "frac": 0.46,
          "turn": 67,
          "width": 8.48,
          "camber": -3.6
        },
        {
          "frac": 0.46,
          "turn": -59,
          "width": 8.73,
          "opens": true
        }
      ],
      "forest": 2.65,
      "rutDepth": 0.31,
      "gripVar": 0.93,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 170,
      "turn": 11.0,
      "dy": -0.5,
      "width": 9.18,
      "wander": 0.6,
      "forest": 2.81,
      "rutDepth": 0.37,
      "gripVar": 0.95,
      "rockCut": 1
    }
  ]
});
}
