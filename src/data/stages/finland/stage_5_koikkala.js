/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_5_koikkala.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss5",
  "country": "finland",
  "code": "FI // SS5",
  "name": "KOIKKALA",
  "subtitle": "4.4 km Finlandia • Bosque cerrado de abetos y abedules, grandes saltos, lagos nórdicos junto a la pista, puente de madera y vado",
  "defaultWeather": "day",
  "surface": "gravel",
  "deepForest": true,
  "biome": "deep_forest_tunnel",
  "baseHalfWidth": 4.2,
  "fords": [
    {
      "u": 0.62,
      "len": 22,
      "name": "VADO ARROYO KOIKKALA"
    }
  ],
  "targetTimes": {
    "gold": 177,
    "silver": 204,
    "bronze": 237
  },
  "seed": 115,
  "segments": [
    {
      "type": "straight",
      "length": 176,
      "turn": 0,
      "dy": 1.9,
      "wander": 1.1,
      "width": 8.28,
      "forest": 2.75,
      "rutDepth": 0.36,
      "gripVar": 0.99
    },
    {
      "type": "jump",
      "length": 206,
      "turn": -7,
      "dy": -0.4,
      "crest": 6.1,
      "crestPos": 0.5,
      "width": 7.67,
      "forest": 2.32,
      "rutDepth": 0.33,
      "gripVar": 0.97
    },
    {
      "type": "compound",
      "length": 351,
      "dy": 1.3,
      "parts": [
        {
          "frac": 0.5,
          "turn": 53,
          "width": 8.71
        },
        {
          "frac": 0.52,
          "turn": -58,
          "width": 8.69
        }
      ],
      "forest": 2.72,
      "rutDepth": 0.44,
      "gripVar": 0.97
    },
    {
      "type": "straight",
      "length": 172,
      "turn": 0,
      "dy": 3.5,
      "wander": 1.0,
      "width": 9.43,
      "forest": 2.49,
      "rutDepth": 0.39,
      "gripVar": 0.92,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 367,
      "amp": 37,
      "cycles": 3,
      "turn": -11,
      "dy": -3.5,
      "width": 8.13,
      "forest": 2.44,
      "rutDepth": 0.32,
      "gripVar": 0.92,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 69,
      "dy": -1.9,
      "width": 7.76,
      "entry": 0.28,
      "exit": 0.27,
      "tightens": true,
      "camber": -3.4,
      "forest": 2.75,
      "rutDepth": 0.32,
      "gripVar": 0.94
    },
    {
      "type": "jump",
      "length": 227,
      "turn": -6,
      "dy": -3.5,
      "crest": 5.6,
      "crestPos": 0.44,
      "width": 8.12,
      "forest": 2.76,
      "rutDepth": 0.45,
      "gripVar": 0.99
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE MADERA KOIKKALA",
      "style": "timber_truss",
      "accentColor": 5519394
    },
    {
      "type": "jump",
      "length": 205,
      "turn": -2,
      "dy": -3.3,
      "crest": 5.3,
      "crestPos": 0.43,
      "width": 7.89,
      "forest": 2.84,
      "rutDepth": 0.37,
      "gripVar": 1.0
    },
    {
      "type": "curve",
      "length": 161,
      "turn": -80,
      "dy": -4.5,
      "width": 7.43,
      "entry": 0.17,
      "exit": 0.3,
      "forest": 2.48,
      "rutDepth": 0.3
    },
    {
      "type": "curve",
      "length": 134,
      "turn": 64,
      "dy": -3.8,
      "width": 9.04,
      "entry": 0.24,
      "exit": 0.23,
      "camber": 2.5,
      "forest": 2.57,
      "rutDepth": 0.42,
      "gripVar": 0.99
    },
    {
      "type": "compound",
      "length": 419,
      "dy": -4.7,
      "parts": [
        {
          "frac": 0.36,
          "turn": -68,
          "width": 7.62
        },
        {
          "frac": 0.3,
          "turn": 60,
          "width": 8.06,
          "camber": 1.9
        },
        {
          "frac": 0.29,
          "turn": -55,
          "width": 7.72,
          "opens": true,
          "camber": -1.5
        }
      ],
      "forest": 2.57,
      "rutDepth": 0.44,
      "gripVar": 0.98
    },
    {
      "type": "straight",
      "length": 145,
      "turn": 0,
      "dy": 2.0,
      "wander": 0.9,
      "width": 9.13,
      "forest": 2.57,
      "rutDepth": 0.36,
      "gripVar": 0.98,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 159,
      "angle": 164,
      "side": 1,
      "dy": 7.2,
      "width": 8.19,
      "apexPos": 0.54,
      "apexWiden": 0.98,
      "camber": 3.6,
      "forest": 2.21,
      "rutDepth": 0.31,
      "gripVar": 0.96
    },
    {
      "type": "straight",
      "length": 138,
      "turn": 0,
      "dy": 4.9,
      "width": 8.13,
      "wander": 0.8,
      "forest": 2.74,
      "rutDepth": 0.31
    },
    {
      "type": "real_hairpin",
      "length": 171,
      "angle": 145,
      "side": -1,
      "dy": 4.2,
      "width": 7.22,
      "apexPos": 0.57,
      "apexWiden": 1.39,
      "camber": 1.8,
      "forest": 2.37,
      "rutDepth": 0.39,
      "gripVar": 0.99
    },
    {
      "type": "s_bends",
      "length": 305,
      "amp": 38,
      "cycles": 2,
      "turn": -13,
      "dy": -2.3,
      "width": 7.77,
      "forest": 2.33,
      "rutDepth": 0.33
    },
    {
      "type": "curve",
      "length": 127,
      "turn": 66,
      "dy": -1.9,
      "width": 8.91,
      "entry": 0.24,
      "exit": 0.27,
      "camber": -3.3,
      "forest": 2.39,
      "rutDepth": 0.39
    },
    {
      "type": "crest",
      "length": 248,
      "turn": -30,
      "dy": -3.2,
      "crest": 5.0,
      "crestPos": 0.43,
      "width": 8.02,
      "forest": 2.71,
      "rutDepth": 0.39,
      "gripVar": 0.93,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 148,
      "turn": -47,
      "dy": -5.2,
      "width": 8.46,
      "entry": 0.26,
      "exit": 0.26,
      "tightens": true,
      "camber": -2.7,
      "forest": 2.68,
      "rutDepth": 0.38,
      "gripVar": 0.99
    },
    {
      "type": "curve",
      "length": 168,
      "turn": 39.1,
      "dy": -0.2,
      "width": 8.32,
      "wander": 0,
      "forest": 2.69,
      "rutDepth": 0.41,
      "rockCut": -1
    }
  ]
});
}
