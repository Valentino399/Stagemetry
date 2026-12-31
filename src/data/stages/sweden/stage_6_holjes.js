/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_6_holjes.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss6",
  "country": "sweden",
  "code": "SE // SS6",
  "name": "HÖLJES",
  "subtitle": "4.1 km Suecia • Bosque boreal nevado cerradísimo, bancos de nieve, puente, túnel y placas de hielo",
  "defaultWeather": "snowfall",
  "surface": "snow",
  "deepForest": true,
  "biome": "deep_boreal_woods",
  "baseHalfWidth": 3.9,
  "icePatches": [
    {
      "u": 0.24,
      "len": 60
    },
    {
      "u": 0.56,
      "len": 64
    },
    {
      "u": 0.82,
      "len": 56
    }
  ],
  "targetTimes": {
    "gold": 187,
    "silver": 215,
    "bronze": 251
  },
  "seed": 216,
  "segments": [
    {
      "type": "straight",
      "length": 168,
      "turn": 0,
      "dy": 0.1,
      "wander": 1.3,
      "width": 8.6,
      "forest": 2.52,
      "rutDepth": 0.45,
      "gripVar": 0.86,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 371,
      "dy": 3.4,
      "parts": [
        {
          "frac": 0.36,
          "turn": -46,
          "width": 7.66
        },
        {
          "frac": 0.34,
          "turn": 66,
          "width": 8.1,
          "opens": true
        },
        {
          "frac": 0.38,
          "turn": -62,
          "width": 8.48
        }
      ],
      "forest": 2.84,
      "rutDepth": 0.46,
      "gripVar": 0.93
    },
    {
      "type": "s_bends",
      "length": 308,
      "amp": 42,
      "cycles": 2,
      "turn": 22,
      "dy": -1.8,
      "width": 7.4,
      "forest": 2.54,
      "rutDepth": 0.35
    },
    {
      "type": "straight",
      "length": 211,
      "turn": 12,
      "dy": 1.2,
      "wander": 1.2,
      "width": 7.34,
      "forest": 2.63,
      "rutDepth": 0.4,
      "gripVar": 0.89
    },
    {
      "type": "curve",
      "length": 156,
      "turn": 54,
      "dy": -3.9,
      "width": 7.46,
      "entry": 0.25,
      "exit": 0.3,
      "opens": true,
      "forest": 2.33,
      "rutDepth": 0.45
    },
    {
      "type": "curve",
      "length": 119,
      "turn": -75,
      "dy": -6.2,
      "width": 8.5,
      "entry": 0.19,
      "exit": 0.27,
      "forest": 2.49,
      "rutDepth": 0.36,
      "gripVar": 0.87,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KLARÄLVEN HÖLJES",
      "style": "hanging_steel",
      "accentColor": 10038052
    },
    {
      "type": "curve",
      "length": 159,
      "turn": 66,
      "dy": 1.7,
      "width": 7.39,
      "entry": 0.28,
      "exit": 0.26,
      "forest": 2.61,
      "rutDepth": 0.47
    },
    {
      "type": "jump",
      "length": 200,
      "turn": -12,
      "dy": -2.0,
      "crest": 5.0,
      "crestPos": 0.45,
      "width": 8.29,
      "forest": 2.69,
      "rutDepth": 0.41,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 174,
      "side": 1,
      "turn": -8,
      "dy": -1.9,
      "width": 7.59,
      "forest": 2.25,
      "rutDepth": 0.42,
      "gripVar": 0.93
    },
    {
      "type": "straight",
      "length": 116,
      "turn": 0,
      "dy": 2.3,
      "wander": 0.6,
      "width": 7.41,
      "forest": 2.85,
      "rutDepth": 0.39
    },
    {
      "type": "real_hairpin",
      "length": 172,
      "angle": 158,
      "side": -1,
      "dy": -4.1,
      "width": 7.47,
      "apexPos": 0.45,
      "apexWiden": 1.07,
      "camber": -3.6,
      "forest": 2.5,
      "rutDepth": 0.45,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 120,
      "turn": 0,
      "dy": -5.5,
      "width": 8.17,
      "wander": 0.6,
      "forest": 2.59,
      "rutDepth": 0.38,
      "gripVar": 0.87
    },
    {
      "type": "real_hairpin",
      "length": 146,
      "angle": 162,
      "side": 1,
      "dy": -5.4,
      "width": 7.1,
      "apexPos": 0.41,
      "apexWiden": 1.11,
      "camber": 1.8,
      "forest": 2.84,
      "rutDepth": 0.37,
      "gripVar": 0.9
    },
    {
      "type": "curve",
      "length": 137,
      "turn": -67,
      "dy": -2.5,
      "width": 8.4,
      "entry": 0.27,
      "exit": 0.27,
      "camber": 0.9,
      "forest": 2.59,
      "rutDepth": 0.48,
      "gripVar": 0.9
    },
    {
      "type": "chicane",
      "length": 178,
      "side": 1,
      "turn": 9,
      "dy": -1.9,
      "width": 7.31,
      "forest": 2.56,
      "rutDepth": 0.46
    },
    {
      "type": "jump",
      "length": 210,
      "turn": 1,
      "dy": -0.6,
      "crest": 4.9,
      "crestPos": 0.43,
      "width": 8.0,
      "forest": 2.4,
      "rutDepth": 0.45,
      "gripVar": 0.93
    },
    {
      "type": "chicane",
      "length": 159,
      "side": -1,
      "turn": 1,
      "dy": -0.2,
      "width": 6.93,
      "forest": 2.69,
      "rutDepth": 0.36,
      "gripVar": 0.94,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 297,
      "dy": -3.8,
      "parts": [
        {
          "frac": 0.48,
          "turn": 54,
          "width": 8.47
        },
        {
          "frac": 0.46,
          "turn": -61,
          "width": 7.66,
          "tightens": true
        }
      ],
      "forest": 2.36,
      "rutDepth": 0.35,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 219,
      "turn": 6,
      "dy": 1.3,
      "wander": 1.4,
      "width": 7.7,
      "forest": 2.46,
      "rutDepth": 0.4
    },
    {
      "type": "curve",
      "length": 194,
      "turn": 30.6,
      "dy": 1.2,
      "width": 8.03,
      "wander": 0,
      "forest": 2.87,
      "rutDepth": 0.36
    }
  ]
});
}
