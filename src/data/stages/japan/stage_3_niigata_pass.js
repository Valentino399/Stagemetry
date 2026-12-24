/* ==========================================================
   03_PAISES_Y_TRAMOS/07_japon_bosques/tramo_3_niigata_pass.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (12.5 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "jp_ss3",
  "country": "japan",
  "code": "JP // SS3",
  "name": "NIIGATA MOUNTAIN PASS",
  "subtitle": "12.5 km Endurance • Asfalto mojado bajo lluvia, bosque denso de cedros, 2 túneles, 2 puentes y horquillas",
  "defaultWeather": "rain",
  "surface": "tarmac",
  "baseHalfWidth": 4.95,
  "targetTimes": {
    "gold": 365,
    "silver": 412,
    "bronze": 470
  },
  "seed": 733,
  "marathon": true,
  "biome": "japan_cedar_forest",
  "deepForest": true,
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 0,
      "dy": 1.2,
      "wander": 0.9,
      "width": 9.9,
      "forest": 0.86
    },
    {
      "type": "straight",
      "length": 277,
      "turn": -13.2,
      "dy": 7.5,
      "wander": 1.3,
      "width": 9.91,
      "rutDepth": 0.14,
      "forest": 0.77
    },
    {
      "type": "straight",
      "length": 215,
      "turn": 14.0,
      "dy": 7.5,
      "wander": 1.3,
      "width": 9.65,
      "valley": -1,
      "rutDepth": 0.13,
      "forest": 0.81
    },
    {
      "type": "curve",
      "length": 332,
      "turn": -49.3,
      "dy": 7.5,
      "width": 9.69,
      "tightens": true,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.2,
      "forest": 0.78
    },
    {
      "type": "curve",
      "length": 277,
      "turn": 44.6,
      "dy": 7.5,
      "width": 9.98,
      "tightens": true,
      "rutDepth": 0.15,
      "forest": 0.87
    },
    {
      "type": "compound",
      "length": 487,
      "dy": 5.8,
      "parts": [
        {
          "frac": 0.48,
          "turn": 43.8,
          "width": 10.29
        },
        {
          "frac": 0.52,
          "turn": -30.5,
          "width": 10.29,
          "tightens": true
        }
      ],
      "rutDepth": 0.18,
      "forest": 0.79
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 120,
      "side": -1,
      "dy": 2.2,
      "width": 9.56,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.17,
      "forest": 0.95
    },
    {
      "type": "straight",
      "length": 190,
      "turn": 0,
      "dy": 1.6,
      "wander": 0.8,
      "width": 9.86,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.22,
      "forest": 0.95
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 120,
      "side": 1,
      "dy": 2.2,
      "width": 9.56,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.15,
      "forest": 0.95
    },
    {
      "type": "straight",
      "length": 301,
      "turn": 7.0,
      "dy": -0.8,
      "wander": 1.3,
      "width": 9.55,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.17,
      "forest": 0.92
    },
    {
      "type": "bridge",
      "length": 110,
      "dy": 0,
      "width": 8.5,
      "style": "steel_arch",
      "name": "PUENTE SHINANO",
      "forest": 0.65
    },
    {
      "type": "compound",
      "length": 457,
      "dy": -3.1,
      "parts": [
        {
          "frac": 0.48,
          "turn": -38.0,
          "width": 10.13
        },
        {
          "frac": 0.52,
          "turn": 34.4,
          "width": 10.13,
          "tightens": false
        }
      ],
      "rutDepth": 0.2,
      "forest": 0.88
    },
    {
      "type": "curve",
      "length": 241,
      "turn": 25.4,
      "dy": -1.6,
      "width": 9.74,
      "tightens": false,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.17,
      "forest": 0.87
    },
    {
      "type": "curve",
      "length": 233,
      "turn": -28.2,
      "dy": -2.4,
      "width": 9.92,
      "tightens": true,
      "rutDepth": 0.21,
      "forest": 0.95
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 111,
      "side": 1,
      "dy": 2.2,
      "width": 9.93,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.22,
      "forest": 0.86
    },
    {
      "type": "straight",
      "length": 190,
      "turn": 0,
      "dy": 1.6,
      "wander": 0.8,
      "width": 10.23,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.22,
      "forest": 0.86
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 111,
      "side": -1,
      "dy": 2.2,
      "width": 9.93,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.19,
      "forest": 0.86
    },
    {
      "type": "compound",
      "length": 483,
      "dy": -6.5,
      "parts": [
        {
          "frac": 0.48,
          "turn": 40.4,
          "width": 10.06
        },
        {
          "frac": 0.52,
          "turn": -38.6,
          "width": 10.06,
          "tightens": true
        }
      ],
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.23,
      "forest": 0.91
    },
    {
      "type": "straight",
      "length": 299,
      "turn": 9.5,
      "dy": -4.9,
      "wander": 1.3,
      "width": 9.75,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.16,
      "forest": 0.77
    },
    {
      "type": "curve",
      "length": 245,
      "turn": -36.6,
      "dy": -4.3,
      "width": 10.26,
      "tightens": false,
      "valley": 1,
      "rockCut": 1,
      "rutDepth": 0.17,
      "forest": 0.9
    },
    {
      "type": "straight",
      "length": 235,
      "turn": -7.7,
      "dy": -3.2,
      "wander": 1.3,
      "width": 10.03,
      "rutDepth": 0.23,
      "forest": 0.82
    },
    {
      "type": "compound",
      "length": 402,
      "dy": -3.4,
      "parts": [
        {
          "frac": 0.48,
          "turn": -39.9,
          "width": 9.91
        },
        {
          "frac": 0.52,
          "turn": 40.5,
          "width": 9.91,
          "tightens": true
        }
      ],
      "rockCut": 1,
      "rutDepth": 0.21,
      "forest": 0.74
    },
    {
      "type": "tunnel",
      "length": 160,
      "dy": 1.0,
      "width": 9.4,
      "style": "stone_portal_amber",
      "name": "TÚNEL TOKAMACHI",
      "forest": 0.7
    },
    {
      "type": "curve",
      "length": 331,
      "turn": 41.1,
      "dy": -4.6,
      "width": 9.66,
      "tightens": false,
      "rutDepth": 0.14,
      "forest": 0.93
    },
    {
      "type": "jump",
      "length": 203,
      "turn": 4,
      "dy": -3.1,
      "crest": 5.5,
      "width": 10.19,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.17,
      "forest": 0.84
    },
    {
      "type": "compound",
      "length": 498,
      "dy": -0.4,
      "parts": [
        {
          "frac": 0.48,
          "turn": 33.0,
          "width": 10.07
        },
        {
          "frac": 0.52,
          "turn": -41.1,
          "width": 10.07,
          "tightens": true
        }
      ],
      "rutDepth": 0.21,
      "forest": 0.72
    },
    {
      "type": "curve",
      "length": 328,
      "turn": 41.6,
      "dy": 0.9,
      "width": 10.22,
      "tightens": false,
      "valley": -1,
      "rutDepth": 0.18,
      "forest": 0.87
    },
    {
      "type": "compound",
      "length": 493,
      "dy": 2.0,
      "parts": [
        {
          "frac": 0.48,
          "turn": -35.8,
          "width": 10.25
        },
        {
          "frac": 0.52,
          "turn": 40.5,
          "width": 10.25,
          "tightens": false
        }
      ],
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.17,
      "forest": 0.95
    },
    {
      "type": "compound",
      "length": 432,
      "dy": 1.3,
      "parts": [
        {
          "frac": 0.48,
          "turn": -35.4,
          "width": 9.66
        },
        {
          "frac": 0.52,
          "turn": 30.0,
          "width": 9.66,
          "tightens": true
        }
      ],
      "rutDepth": 0.2,
      "forest": 0.74
    },
    {
      "type": "curve",
      "length": 220,
      "turn": -36.0,
      "dy": 1.0,
      "width": 9.9,
      "forest": 0.86
    },
    {
      "type": "bridge",
      "length": 105,
      "dy": 0,
      "width": 8.5,
      "style": "steel_arch",
      "name": "PUENTE YUZAWA",
      "forest": 0.65
    },
    {
      "type": "jump",
      "length": 252,
      "turn": 4,
      "dy": 3.8,
      "crest": 5.6,
      "width": 9.97,
      "valley": -1,
      "rutDepth": 0.14,
      "forest": 0.82
    },
    {
      "type": "s_bends",
      "length": 353,
      "turn": 22.8,
      "amp": 26,
      "cycles": 2,
      "dy": 4.4,
      "width": 9.87,
      "valley": -1,
      "rutDepth": 0.18,
      "forest": 0.95
    },
    {
      "type": "compound",
      "length": 472,
      "dy": 5.3,
      "parts": [
        {
          "frac": 0.48,
          "turn": -36.7,
          "width": 9.51
        },
        {
          "frac": 0.52,
          "turn": 33.0,
          "width": 9.51,
          "tightens": true
        }
      ],
      "rutDepth": 0.17,
      "forest": 0.84
    },
    {
      "type": "curve",
      "length": 328,
      "turn": -46.3,
      "dy": 5.8,
      "width": 9.64,
      "tightens": true,
      "valley": 1,
      "rutDepth": 0.21,
      "forest": 0.95
    },
    {
      "type": "curve",
      "length": 285,
      "turn": 45.5,
      "dy": 3.5,
      "width": 9.63,
      "tightens": true,
      "rutDepth": 0.15,
      "forest": 0.9
    },
    {
      "type": "tunnel",
      "length": 145,
      "dy": -0.8,
      "width": 9.4,
      "style": "stone_portal_amber",
      "name": "TÚNEL NIIGATA",
      "forest": 0.7
    },
    {
      "type": "curve",
      "length": 284,
      "turn": -34.3,
      "dy": 4.0,
      "width": 10.11,
      "tightens": false,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.23,
      "forest": 0.95
    },
    {
      "type": "straight",
      "length": 304,
      "turn": -9.2,
      "dy": 4.1,
      "wander": 1.3,
      "width": 10.3,
      "rutDepth": 0.2,
      "forest": 0.72
    },
    {
      "type": "curve",
      "length": 315,
      "turn": -26.4,
      "dy": 1.5,
      "width": 10.01,
      "tightens": false,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.21,
      "forest": 0.92
    },
    {
      "type": "compound",
      "length": 383,
      "dy": 0.7,
      "parts": [
        {
          "frac": 0.48,
          "turn": -33.8,
          "width": 10.17
        },
        {
          "frac": 0.52,
          "turn": 33.8,
          "width": 10.17,
          "tightens": false
        }
      ],
      "valley": 1,
      "rutDepth": 0.2,
      "forest": 0.88
    },
    {
      "type": "straight",
      "length": 217,
      "turn": 11.7,
      "dy": 1.3,
      "wander": 1.3,
      "width": 9.61,
      "rutDepth": 0.18,
      "forest": 0.92
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.5,
      "width": 9.9,
      "forest": 0.86
    }
  ]
});
}
