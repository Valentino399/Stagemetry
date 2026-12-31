/* ==========================================================
   03_PAISES_Y_TRAMOS/08_usa_bosques/tramo_2_wood_cove.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "us_ss2",
  "country": "usa",
  "code": "US // SS2",
  "name": "WOOD COVE",
  "subtitle": "4.0 km EE.UU. • Bosque cerrado de pinos y abetos al atardecer, rocas con musgo, puente y vado de montaña • Desfiladeros rocosos tipo Colorado (Rocosas) y puentes de madera",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "deepForest": true,
  "biome": "usa_pine_forest",
  "baseHalfWidth": 3.65,
  "fords": [
    {
      "u": 0.68,
      "len": 22,
      "name": "VADO ARROYO WOOD COVE"
    }
  ],
  "targetTimes": {
    "gold": 176,
    "silver": 203,
    "bronze": 236
  },
  "seed": 812,
  "segments": [
    {
      "type": "straight",
      "length": 137,
      "turn": 0,
      "dy": 3.0,
      "wander": 1.0,
      "width": 7.91,
      "forest": 2.32,
      "rutDepth": 0.38,
      "gripVar": 0.91,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 157,
      "side": -1,
      "turn": -8,
      "dy": 2.1,
      "width": 6.98,
      "forest": 2.8,
      "rutDepth": 0.49,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "crest",
      "length": 238,
      "turn": 21,
      "dy": -4.9,
      "crest": 5.9,
      "crestPos": 0.5,
      "width": 7.32,
      "forest": 2.37,
      "rutDepth": 0.43,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 153,
      "side": -1,
      "turn": 5,
      "dy": 0.7,
      "width": 7.03,
      "forest": 2.61,
      "rutDepth": 0.4
    },
    {
      "type": "curve",
      "length": 139,
      "turn": -64,
      "dy": -6.2,
      "width": 7.29,
      "entry": 0.26,
      "exit": 0.2,
      "forest": 2.6,
      "rutDepth": 0.5,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 236,
      "turn": 30,
      "dy": 5.8,
      "crest": 5.6,
      "crestPos": 0.44,
      "width": 6.67,
      "forest": 2.74,
      "rutDepth": 0.47,
      "gripVar": 0.92
    },
    {
      "type": "curve",
      "length": 119,
      "turn": 62,
      "dy": 2.5,
      "width": 7.65,
      "entry": 0.25,
      "exit": 0.27,
      "tightens": true,
      "camber": -0.8,
      "forest": 2.88,
      "rutDepth": 0.5,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 163,
      "turn": -8,
      "dy": 2.3,
      "wander": 1.1,
      "width": 6.76,
      "forest": 2.22,
      "rutDepth": 0.5
    },
    {
      "type": "curve",
      "length": 152,
      "turn": -84,
      "dy": 1.6,
      "width": 6.67,
      "entry": 0.2,
      "exit": 0.3,
      "camber": 1.2,
      "forest": 2.54,
      "rutDepth": 0.51,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE MADERA WOOD COVE",
      "style": "hanging_steel",
      "accentColor": 8141602
    },
    {
      "type": "straight",
      "length": 151,
      "turn": 10,
      "dy": 3.1,
      "wander": 2.0,
      "width": 6.8,
      "forest": 2.7,
      "rutDepth": 0.4,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 293,
      "dy": -5.2,
      "parts": [
        {
          "frac": 0.5,
          "turn": 68,
          "width": 7.52,
          "opens": true,
          "camber": -0.3
        },
        {
          "frac": 0.46,
          "turn": -74,
          "width": 6.93,
          "tightens": true
        }
      ],
      "forest": 2.44,
      "rutDepth": 0.47,
      "gripVar": 0.97
    },
    {
      "type": "crest",
      "length": 187,
      "turn": 37,
      "dy": 3.8,
      "crest": 4.7,
      "crestPos": 0.5,
      "width": 7.28,
      "forest": 2.56,
      "rutDepth": 0.38
    },
    {
      "type": "real_hairpin",
      "length": 170,
      "angle": 169,
      "side": -1,
      "dy": -5.9,
      "width": 6.62,
      "apexPos": 0.58,
      "apexWiden": 1.23,
      "camber": -1.8,
      "forest": 2.62,
      "rutDepth": 0.4,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 126,
      "turn": 0,
      "dy": -5.7,
      "width": 6.45,
      "wander": 0.6,
      "forest": 2.63,
      "rutDepth": 0.42,
      "gripVar": 0.93
    },
    {
      "type": "real_hairpin",
      "length": 151,
      "angle": 164,
      "side": 1,
      "dy": -4.5,
      "width": 7.36,
      "apexPos": 0.48,
      "apexWiden": 1.22,
      "camber": 0.6,
      "forest": 2.86,
      "rutDepth": 0.42,
      "gripVar": 0.94,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 201,
      "turn": -19,
      "dy": 2.1,
      "crest": 5.8,
      "crestPos": 0.55,
      "width": 7.8,
      "forest": 2.43,
      "rutDepth": 0.48,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 136,
      "turn": 75,
      "dy": -3.4,
      "width": 7.37,
      "entry": 0.27,
      "exit": 0.22,
      "camber": -0.3,
      "forest": 2.86,
      "rutDepth": 0.41,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 161,
      "side": -1,
      "turn": -7,
      "dy": -1.5,
      "width": 7.02,
      "forest": 2.47,
      "rutDepth": 0.37,
      "gripVar": 0.96
    },
    {
      "type": "curve",
      "length": 142,
      "turn": -75,
      "dy": 7.3,
      "width": 7.71,
      "entry": 0.26,
      "exit": 0.27,
      "opens": true,
      "camber": 1.9,
      "forest": 2.7,
      "rutDepth": 0.42,
      "valley": -1
    },
    {
      "type": "crest",
      "length": 251,
      "turn": 20,
      "dy": 4.8,
      "crest": 5.4,
      "crestPos": 0.44,
      "width": 6.89,
      "forest": 2.39,
      "rutDepth": 0.48,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 117,
      "turn": 62,
      "dy": -10.0,
      "width": 6.65,
      "entry": 0.21,
      "exit": 0.3,
      "tightens": true,
      "camber": -3.2,
      "forest": 2.54,
      "rutDepth": 0.5,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 175,
      "turn": -39.1,
      "dy": -0.6,
      "width": 6.74,
      "wander": 0,
      "forest": 2.29,
      "rutDepth": 0.48,
      "gripVar": 0.9,
      "valley": -1
    }
  ]
});
}
