/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_7_are_ski_pass.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss7",
  "country": "sweden",
  "code": "SE // SS7",
  "name": "ÅRE SKI PASS",
  "subtitle": "3.8 km Suecia • Estación de esquí con chalets y telesillas, puente cubierto de madera, mallas naranjas y hielo",
  "defaultWeather": "day",
  "surface": "snow",
  "deepForest": true,
  "biome": "deep_boreal_woods",
  "baseHalfWidth": 3.9,
  "icePatches": [
    {
      "u": 0.19,
      "len": 64
    },
    {
      "u": 0.48,
      "len": 68
    },
    {
      "u": 0.77,
      "len": 62
    }
  ],
  "targetTimes": {
    "gold": 178,
    "silver": 205,
    "bronze": 239
  },
  "seed": 217,
  "segments": [
    {
      "type": "straight",
      "length": 149,
      "turn": 0,
      "dy": 0.7,
      "wander": 1.0,
      "width": 7.75,
      "forest": 2.55,
      "rutDepth": 0.42,
      "gripVar": 0.86
    },
    {
      "type": "jump",
      "length": 240,
      "turn": 6,
      "dy": -6.0,
      "crest": 6.7,
      "crestPos": 0.49,
      "width": 8.32,
      "forest": 2.72,
      "rutDepth": 0.45,
      "gripVar": 0.92
    },
    {
      "type": "chicane",
      "length": 167,
      "side": -1,
      "turn": 5,
      "dy": -1.2,
      "width": 7.6,
      "forest": 2.44,
      "rutDepth": 0.47,
      "gripVar": 0.9,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 403,
      "dy": 0.8,
      "parts": [
        {
          "frac": 0.29,
          "turn": -57,
          "width": 7.65,
          "tightens": true,
          "camber": 2.3
        },
        {
          "frac": 0.36,
          "turn": 58,
          "width": 7.57,
          "tightens": true,
          "camber": -1.1
        },
        {
          "frac": 0.37,
          "turn": -54,
          "width": 7.76
        }
      ],
      "forest": 2.82,
      "rutDepth": 0.4,
      "gripVar": 0.88
    },
    {
      "type": "chicane",
      "length": 172,
      "side": 1,
      "turn": 2,
      "dy": -0.9,
      "width": 6.98,
      "forest": 2.36,
      "rutDepth": 0.36,
      "gripVar": 0.9
    },
    {
      "type": "curve",
      "length": 142,
      "turn": 86,
      "dy": -3.1,
      "width": 8.07,
      "entry": 0.27,
      "exit": 0.2,
      "opens": true,
      "camber": -0.5,
      "forest": 2.81,
      "rutDepth": 0.46,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "style": "covered_timber",
      "accentColor": 5517854,
      "name": "PUENTE CUBIERTO ÅRE"
    },
    {
      "type": "curve",
      "length": 133,
      "turn": -92,
      "dy": -5.8,
      "width": 8.26,
      "entry": 0.28,
      "exit": 0.26,
      "forest": 2.34,
      "rutDepth": 0.38,
      "gripVar": 0.88
    },
    {
      "type": "crest",
      "length": 235,
      "turn": 21,
      "dy": 1.6,
      "crest": 3.9,
      "crestPos": 0.43,
      "width": 7.87,
      "forest": 2.3,
      "rutDepth": 0.42,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 156,
      "side": 1,
      "turn": 9,
      "dy": 0.3,
      "width": 7.03,
      "forest": 2.84,
      "rutDepth": 0.35,
      "gripVar": 0.89,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 126,
      "turn": 0,
      "dy": -0.9,
      "wander": 1.0,
      "width": 8.13,
      "forest": 2.86,
      "rutDepth": 0.35,
      "gripVar": 0.86
    },
    {
      "type": "real_hairpin",
      "length": 174,
      "angle": 160,
      "side": 1,
      "dy": 5.1,
      "width": 6.78,
      "apexPos": 0.54,
      "apexWiden": 1.12,
      "camber": 0.9,
      "forest": 2.61,
      "rutDepth": 0.34,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 166,
      "turn": -11,
      "dy": 3.9,
      "width": 7.43,
      "wander": 0,
      "forest": 2.3,
      "rutDepth": 0.48,
      "gripVar": 0.94
    },
    {
      "type": "real_hairpin",
      "length": 150,
      "angle": 162,
      "side": -1,
      "dy": 5.3,
      "width": 7.53,
      "apexPos": 0.43,
      "apexWiden": 1.08,
      "camber": 3.0,
      "forest": 2.76,
      "rutDepth": 0.41,
      "gripVar": 0.95
    },
    {
      "type": "crest",
      "length": 216,
      "turn": 35,
      "dy": 4.4,
      "crest": 4.0,
      "crestPos": 0.5,
      "width": 7.23,
      "forest": 2.28,
      "rutDepth": 0.42,
      "gripVar": 0.92
    },
    {
      "type": "chicane",
      "length": 150,
      "side": -1,
      "turn": 0,
      "dy": -2.1,
      "width": 7.31,
      "forest": 2.74,
      "rutDepth": 0.43,
      "gripVar": 0.94
    },
    {
      "type": "compound",
      "length": 266,
      "dy": 1.0,
      "parts": [
        {
          "frac": 0.48,
          "turn": -52,
          "width": 8.03,
          "tightens": true
        },
        {
          "frac": 0.51,
          "turn": 64,
          "width": 7.55,
          "tightens": true
        }
      ],
      "forest": 2.77,
      "rutDepth": 0.48
    },
    {
      "type": "curve",
      "length": 162,
      "turn": -64,
      "dy": 0.9,
      "width": 7.09,
      "entry": 0.29,
      "exit": 0.2,
      "tightens": true,
      "camber": 3.9,
      "forest": 2.68,
      "rutDepth": 0.42
    },
    {
      "type": "jump",
      "length": 201,
      "turn": 7,
      "dy": -1.6,
      "crest": 5.3,
      "crestPos": 0.43,
      "width": 7.66,
      "forest": 2.75,
      "rutDepth": 0.4,
      "gripVar": 0.89
    },
    {
      "type": "curve",
      "length": 157,
      "turn": 33.1,
      "dy": -1.7,
      "width": 8.59,
      "wander": 0,
      "forest": 2.48,
      "rutDepth": 0.43,
      "gripVar": 0.95
    }
  ]
});
}
