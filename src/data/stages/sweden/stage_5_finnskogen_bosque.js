/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_5_finnskogen_bosque.js
   STAGEMETRY v5.16 — TRAMO REAL (CIUDAD / BOSQUE PROFUNDO)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss5",
  "country": "sweden",
  "code": "SE // SS5",
  "name": "FINNSKOGEN DEEP WOODS",
  "subtitle": "4.1 km Bosque boreal cerrado • Pinos gigantes al ras del camino, bancos de nieve, puente y placas de hielo",
  "defaultWeather": "overcast",
  "surface": "snow",
  "deepForest": true,
  "biome": "deep_boreal_woods",
  "baseHalfWidth": 3.9,
  "icePatches": [
    {
      "u": 0.21,
      "len": 58
    },
    {
      "u": 0.51,
      "len": 62
    },
    {
      "u": 0.79,
      "len": 60
    }
  ],
  "targetTimes": {
    "gold": 173,
    "silver": 199,
    "bronze": 233
  },
  "seed": 215,
  "segments": [
    {
      "type": "straight",
      "length": 149,
      "turn": 0,
      "dy": -0.4,
      "wander": 1.2,
      "width": 8.2,
      "forest": 2.73,
      "rutDepth": 0.49,
      "gripVar": 0.91
    },
    {
      "type": "chicane",
      "length": 171,
      "side": 1,
      "turn": 11,
      "dy": 2.2,
      "width": 7.27,
      "forest": 2.78,
      "rutDepth": 0.37,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 385,
      "dy": -2.2,
      "parts": [
        {
          "frac": 0.32,
          "turn": -57,
          "width": 8.19
        },
        {
          "frac": 0.38,
          "turn": 59,
          "width": 8.27
        },
        {
          "frac": 0.29,
          "turn": -55,
          "width": 7.43,
          "tightens": true,
          "camber": 0.8
        }
      ],
      "forest": 2.64,
      "rutDepth": 0.45
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 88,
      "dy": 0.1,
      "width": 7.39,
      "entry": 0.2,
      "exit": 0.21,
      "camber": -0.8,
      "forest": 2.44,
      "rutDepth": 0.49,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 240,
      "turn": -6,
      "dy": -3.4,
      "crest": 5.3,
      "crestPos": 0.5,
      "width": 7.47,
      "forest": 2.87,
      "rutDepth": 0.4,
      "gripVar": 0.96,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 330,
      "dy": -2.5,
      "parts": [
        {
          "frac": 0.51,
          "turn": -60,
          "width": 7.55
        },
        {
          "frac": 0.5,
          "turn": 55,
          "width": 8.38,
          "camber": 2.8
        }
      ],
      "forest": 2.75,
      "rutDepth": 0.39,
      "gripVar": 0.88
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE FORESTAL FINNSKOGEN",
      "style": "covered_timber",
      "accentColor": 4666148
    },
    {
      "type": "compound",
      "length": 442,
      "dy": 0.4,
      "parts": [
        {
          "frac": 0.36,
          "turn": -52,
          "width": 7.28,
          "opens": true
        },
        {
          "frac": 0.34,
          "turn": 63,
          "width": 8.35,
          "camber": 2.4
        },
        {
          "frac": 0.31,
          "turn": -56,
          "width": 8.14
        }
      ],
      "forest": 2.81,
      "rutDepth": 0.48,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 124,
      "turn": 56,
      "dy": 0.3,
      "width": 7.6,
      "entry": 0.2,
      "exit": 0.27,
      "tightens": true,
      "forest": 2.41,
      "rutDepth": 0.37,
      "gripVar": 0.86,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 148,
      "turn": -84,
      "dy": 4.0,
      "width": 8.05,
      "entry": 0.27,
      "exit": 0.28,
      "tightens": true,
      "camber": 0.1,
      "forest": 2.73,
      "rutDepth": 0.42,
      "gripVar": 0.9
    },
    {
      "type": "tunnel",
      "length": 165,
      "turn": 0,
      "dy": 1.0,
      "name": "TÚNEL ROCA BOREAL // 165M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "curve",
      "length": 158,
      "turn": 83,
      "dy": -1.3,
      "width": 7.34,
      "entry": 0.21,
      "exit": 0.29,
      "forest": 2.64,
      "rutDepth": 0.46,
      "gripVar": 0.96
    },
    {
      "type": "chicane",
      "length": 168,
      "side": -1,
      "turn": -3,
      "dy": 2.0,
      "width": 7.83,
      "forest": 2.37,
      "rutDepth": 0.35,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 448,
      "dy": 1.7,
      "parts": [
        {
          "frac": 0.31,
          "turn": -70,
          "width": 7.19,
          "tightens": true
        },
        {
          "frac": 0.38,
          "turn": 74,
          "width": 7.82
        },
        {
          "frac": 0.32,
          "turn": -67,
          "width": 7.2
        }
      ],
      "forest": 2.6,
      "rutDepth": 0.37
    },
    {
      "type": "straight",
      "length": 148,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.6,
      "width": 7.77,
      "forest": 2.3,
      "rutDepth": 0.4,
      "gripVar": 0.96
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 152,
      "side": 1,
      "dy": -4.4,
      "width": 6.82,
      "apexPos": 0.45,
      "apexWiden": 1.18,
      "camber": 0.8,
      "forest": 2.35,
      "rutDepth": 0.4,
      "gripVar": 0.94
    },
    {
      "type": "straight",
      "length": 120,
      "turn": 0,
      "dy": -5.6,
      "width": 8.36,
      "wander": 0.5,
      "forest": 2.43,
      "rutDepth": 0.4
    },
    {
      "type": "real_hairpin",
      "length": 148,
      "angle": 156,
      "side": -1,
      "dy": -4.8,
      "width": 7.64,
      "apexPos": 0.44,
      "apexWiden": 1.34,
      "camber": 3.1,
      "forest": 2.58,
      "rutDepth": 0.44,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 208,
      "turn": 21.2,
      "dy": 1.5,
      "width": 7.32,
      "wander": 0,
      "forest": 2.41,
      "rutDepth": 0.41
    }
  ]
});
}
