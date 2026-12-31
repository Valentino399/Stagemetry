/* ==========================================================
   03_PAISES_Y_TRAMOS/07_japon_bosques/tramo_2_tokamachi.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "jp_ss2",
  "country": "japan",
  "code": "JP // SS2",
  "name": "TOKAMACHI",
  "subtitle": "4.7 km Japón • Bosque montañoso denso de cedros japoneses, asfalto mojado y húmedo, puente y enlazadas ciegas",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "japan_cedar_forest",
  "baseHalfWidth": 3.4,
  "targetTimes": {
    "gold": 203,
    "silver": 234,
    "bronze": 271
  },
  "seed": 712,
  "segments": [
    {
      "type": "straight",
      "length": 157,
      "turn": 0,
      "dy": -1.9,
      "wander": 1.2,
      "width": 6.52,
      "forest": 2.22,
      "rutDepth": 0.25,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 136,
      "turn": -46,
      "dy": 6.5,
      "width": 6.81,
      "entry": 0.29,
      "exit": 0.24,
      "forest": 2.33,
      "rutDepth": 0.28,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "jump",
      "length": 237,
      "turn": 11,
      "dy": -4.4,
      "crest": 6.2,
      "crestPos": 0.45,
      "width": 6.97,
      "forest": 2.3,
      "rutDepth": 0.18,
      "gripVar": 0.97
    },
    {
      "type": "compound",
      "length": 450,
      "dy": -4.0,
      "parts": [
        {
          "frac": 0.28,
          "turn": 78,
          "width": 6.17,
          "tightens": true
        },
        {
          "frac": 0.35,
          "turn": -76,
          "width": 6.58
        },
        {
          "frac": 0.32,
          "turn": 60,
          "width": 6.7,
          "tightens": true
        }
      ],
      "forest": 2.59,
      "rutDepth": 0.17,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RÍO SHINANO TOKAMACHI",
      "style": "cable_stayed",
      "accentColor": 15133680
    },
    {
      "type": "straight",
      "length": 202,
      "turn": -7,
      "dy": -1.3,
      "wander": 1.9,
      "width": 7.23,
      "forest": 2.52,
      "rutDepth": 0.27,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 159,
      "side": 1,
      "turn": 12,
      "dy": 1.2,
      "width": 6.85,
      "forest": 2.88,
      "rutDepth": 0.19,
      "gripVar": 0.94
    },
    {
      "type": "curve",
      "length": 125,
      "turn": -78,
      "dy": 4.1,
      "width": 6.65,
      "entry": 0.19,
      "exit": 0.21,
      "tightens": true,
      "camber": -1.7,
      "forest": 2.72,
      "rutDepth": 0.23,
      "gripVar": 0.91,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 283,
      "amp": 33,
      "cycles": 2,
      "turn": 10,
      "dy": 6.8,
      "width": 6.6,
      "forest": 2.77,
      "rutDepth": 0.19
    },
    {
      "type": "curve",
      "length": 128,
      "turn": 81,
      "dy": 6.1,
      "width": 6.79,
      "entry": 0.22,
      "exit": 0.18,
      "tightens": true,
      "camber": 4.0,
      "forest": 2.3,
      "rutDepth": 0.19,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 143,
      "turn": -91,
      "dy": 0.7,
      "width": 6.62,
      "entry": 0.19,
      "exit": 0.23,
      "forest": 2.33,
      "rutDepth": 0.23,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 123,
      "turn": 84,
      "dy": 10.9,
      "width": 6.18,
      "entry": 0.18,
      "exit": 0.25,
      "forest": 2.57,
      "rutDepth": 0.27,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 210,
      "turn": -3,
      "dy": -1.6,
      "crest": 6.0,
      "crestPos": 0.46,
      "width": 6.74,
      "forest": 2.23,
      "rutDepth": 0.27,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 0,
      "dy": -1.4,
      "name": "TÚNEL BOSQUE TOKAMACHI // 185M",
      "style": "stone_portal_amber"
    },
    {
      "type": "compound",
      "length": 364,
      "dy": 5.8,
      "parts": [
        {
          "frac": 0.54,
          "turn": -58,
          "width": 6.67,
          "opens": true,
          "camber": -1.6
        },
        {
          "frac": 0.52,
          "turn": 65,
          "width": 6.26,
          "opens": true
        }
      ],
      "forest": 2.36,
      "rutDepth": 0.23,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 124,
      "turn": 0,
      "dy": 0.6,
      "wander": 0.7,
      "width": 7.38,
      "forest": 2.48,
      "rutDepth": 0.23
    },
    {
      "type": "real_hairpin",
      "length": 162,
      "angle": 178,
      "side": -1,
      "dy": -10.4,
      "width": 6.63,
      "apexPos": 0.48,
      "apexWiden": 1.13,
      "camber": -1.6,
      "forest": 2.25,
      "rutDepth": 0.21,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 136,
      "turn": 11,
      "dy": -8.5,
      "width": 6.7,
      "wander": 0,
      "forest": 2.78,
      "rutDepth": 0.19,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 172,
      "angle": 145,
      "side": 1,
      "dy": -10.3,
      "width": 7.0,
      "apexPos": 0.53,
      "apexWiden": 1.01,
      "camber": 2.7,
      "forest": 2.33,
      "rutDepth": 0.23,
      "gripVar": 0.92,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 347,
      "dy": -0.4,
      "parts": [
        {
          "frac": 0.49,
          "turn": -60,
          "width": 7.27,
          "tightens": true
        },
        {
          "frac": 0.47,
          "turn": 65,
          "width": 6.64,
          "tightens": true
        }
      ],
      "forest": 2.52,
      "rutDepth": 0.25
    },
    {
      "type": "hairpin",
      "length": 173,
      "angle": 166,
      "side": -1,
      "dy": 6.0,
      "width": 6.14,
      "apexPos": 0.41,
      "apexWiden": 1.0,
      "camber": -0.4,
      "forest": 2.43,
      "rutDepth": 0.21,
      "gripVar": 0.96,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 135,
      "turn": 0,
      "dy": 3.8,
      "width": 6.86,
      "wander": 1.0,
      "forest": 2.34,
      "rutDepth": 0.24,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 172,
      "angle": 163,
      "side": 1,
      "dy": 4.8,
      "width": 6.07,
      "apexPos": 0.47,
      "apexWiden": 1.07,
      "camber": -3.9,
      "forest": 2.41,
      "rutDepth": 0.18,
      "gripVar": 0.91,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 135,
      "turn": -18.7,
      "dy": 1.0,
      "width": 6.7,
      "wander": 0,
      "forest": 2.77,
      "rutDepth": 0.25,
      "gripVar": 0.91,
      "rockCut": -1,
      "valley": -1
    }
  ]
});
}
