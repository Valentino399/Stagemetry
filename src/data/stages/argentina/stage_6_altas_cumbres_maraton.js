/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_6_altas_cumbres_maraton.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (12.1 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss6",
  "country": "argentina",
  "code": "AR // SS6",
  "name": "ALTAS CUMBRES MARATÓN",
  "subtitle": "12.3 km Endurance • Sierras de Córdoba: ripio serrano, 2 puentes colgantes, 2 vados, cortes de roca y rotonda rural",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 4.2,
  "targetTimes": {
    "gold": 406,
    "silver": 458,
    "bronze": 522
  },
  "seed": 5066,
  "marathon": true,
  "fords": [
    {
      "u": 0.36,
      "len": 24,
      "name": "VADO RÍO DE LA SUELA"
    },
    {
      "u": 0.65,
      "len": 24,
      "name": "VADO QUEBRADA DEL CONDORITO"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 174,
      "turn": 0,
      "dy": 1.0,
      "wander": 0.9,
      "width": 7.77,
      "forest": 0.62,
      "rutDepth": 0.54,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 362,
      "dy": -5.8,
      "parts": [
        {
          "frac": 0.3,
          "turn": -46,
          "width": 6.37,
          "camber": 0.4
        },
        {
          "frac": 0.36,
          "turn": 57,
          "width": 6.2
        },
        {
          "frac": 0.38,
          "turn": -53,
          "width": 6.25,
          "tightens": true,
          "camber": 0.7
        }
      ],
      "forest": 0.36,
      "rutDepth": 0.52,
      "gripVar": 0.89,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 157,
      "turn": 83,
      "dy": 0.9,
      "width": 7.28,
      "entry": 0.23,
      "exit": 0.25,
      "tightens": true,
      "camber": 3.7,
      "forest": 0.65,
      "rutDepth": 0.43,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 221,
      "turn": -8,
      "dy": -3.3,
      "wander": 0.9,
      "width": 7.85,
      "forest": 0.76,
      "rutDepth": 0.45
    },
    {
      "type": "real_hairpin",
      "length": 165,
      "angle": 175,
      "side": -1,
      "dy": -6.6,
      "width": 7.37,
      "apexPos": 0.48,
      "apexWiden": 1.05,
      "camber": 2.9,
      "forest": 0.8,
      "rutDepth": 0.45,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 164,
      "turn": 16,
      "dy": -8.1,
      "width": 6.54,
      "wander": 0,
      "forest": 0.79,
      "rutDepth": 0.44,
      "gripVar": 0.92,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 160,
      "angle": 174,
      "side": 1,
      "dy": -6.7,
      "width": 6.99,
      "apexPos": 0.42,
      "apexWiden": 1.4,
      "camber": 3.3,
      "forest": 0.87,
      "rutDepth": 0.53,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "crest",
      "length": 245,
      "turn": -21,
      "dy": 6.6,
      "crest": 5.5,
      "crestPos": 0.53,
      "width": 7.63,
      "forest": 0.51,
      "rutDepth": 0.53,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 299,
      "dy": 2.4,
      "parts": [
        {
          "frac": 0.49,
          "turn": -68,
          "width": 7.59,
          "camber": -1.6
        },
        {
          "frac": 0.54,
          "turn": 66,
          "width": 6.76
        }
      ],
      "forest": 0.41,
      "rutDepth": 0.56,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 271,
      "amp": 36,
      "cycles": 2,
      "turn": -21,
      "dy": -1.6,
      "width": 7.71,
      "forest": 0.58,
      "rutDepth": 0.54
    },
    {
      "type": "compound",
      "length": 426,
      "dy": -3.8,
      "parts": [
        {
          "frac": 0.36,
          "turn": -50,
          "width": 7.31,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 66,
          "width": 6.31,
          "tightens": true
        },
        {
          "frac": 0.36,
          "turn": -62,
          "width": 6.3,
          "tightens": true
        }
      ],
      "forest": 0.8,
      "rutDepth": 0.44,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 274,
      "amp": 42,
      "cycles": 2,
      "turn": 14,
      "dy": -0.6,
      "width": 6.79,
      "forest": 0.49,
      "rutDepth": 0.41,
      "gripVar": 0.9,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 115,
      "dy": 0,
      "width": 7.8,
      "style": "hanging_stone",
      "name": "PUENTE COLGANTE COPINA I",
      "forest": 0.25,
      "turn": 0
    },
    {
      "type": "curve",
      "length": 149,
      "turn": 74,
      "dy": 2.9,
      "width": 7.08,
      "entry": 0.3,
      "exit": 0.26,
      "tightens": true,
      "camber": 3.2,
      "forest": 0.49,
      "rutDepth": 0.48,
      "gripVar": 0.95,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 213,
      "turn": -2,
      "dy": -4.9,
      "wander": 1.7,
      "width": 6.61,
      "forest": 0.89,
      "rutDepth": 0.4,
      "gripVar": 0.96,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 423,
      "dy": -10.4,
      "parts": [
        {
          "frac": 0.36,
          "turn": -68,
          "width": 6.26
        },
        {
          "frac": 0.32,
          "turn": 70,
          "width": 7.41
        },
        {
          "frac": 0.35,
          "turn": -52,
          "width": 6.33,
          "tightens": true
        }
      ],
      "forest": 0.59,
      "rutDepth": 0.54,
      "gripVar": 0.95
    },
    {
      "type": "straight",
      "length": 127,
      "turn": 0,
      "dy": 0.1,
      "wander": 0.9,
      "width": 6.89,
      "forest": 0.8,
      "rutDepth": 0.53,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 164,
      "side": 1,
      "dy": 5.1,
      "width": 7.18,
      "apexPos": 0.54,
      "apexWiden": 1.3,
      "camber": 1.6,
      "forest": 0.78,
      "rutDepth": 0.55,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 165,
      "turn": -12,
      "dy": 6.7,
      "width": 7.57,
      "wander": 0,
      "forest": 0.59,
      "rutDepth": 0.55,
      "gripVar": 0.91,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 159,
      "side": -1,
      "dy": 9.8,
      "width": 6.62,
      "apexPos": 0.55,
      "apexWiden": 1.02,
      "camber": -3.8,
      "forest": 0.77,
      "rutDepth": 0.51,
      "rockCut": 1
    },
    {
      "type": "chicane",
      "length": 154,
      "side": -1,
      "turn": 12,
      "dy": 0.8,
      "width": 6.26,
      "forest": 0.5,
      "rutDepth": 0.39,
      "gripVar": 0.88
    },
    {
      "type": "crest",
      "length": 252,
      "turn": -23,
      "dy": 1.6,
      "crest": 4.5,
      "crestPos": 0.54,
      "width": 7.7,
      "forest": 0.84,
      "rutDepth": 0.47,
      "gripVar": 0.89,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 162,
      "side": -1,
      "turn": 0,
      "dy": 0.9,
      "width": 6.68,
      "forest": 0.68,
      "rutDepth": 0.5,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 159,
      "turn": 70,
      "dy": -3.3,
      "width": 6.72,
      "entry": 0.22,
      "exit": 0.26,
      "opens": true,
      "forest": 0.44,
      "rutDepth": 0.45,
      "gripVar": 0.92,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 419,
      "dy": -7.7,
      "parts": [
        {
          "frac": 0.31,
          "turn": -77,
          "width": 7.16,
          "tightens": true,
          "camber": 1.3
        },
        {
          "frac": 0.31,
          "turn": 52,
          "width": 7.12,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": -63,
          "width": 6.52
        }
      ],
      "forest": 0.6,
      "rutDepth": 0.4,
      "gripVar": 0.95,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "crest",
      "length": 209,
      "turn": 40,
      "dy": 7.0,
      "crest": 4.0,
      "crestPos": 0.43,
      "width": 7.74,
      "forest": 0.52,
      "rutDepth": 0.47,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 48,
      "dy": -6.0,
      "width": 7.31,
      "entry": 0.2,
      "exit": 0.29,
      "opens": true,
      "camber": -2.3,
      "forest": 0.78,
      "rutDepth": 0.47,
      "gripVar": 0.93
    },
    {
      "type": "curve",
      "length": 239,
      "turn": -39.1,
      "dy": -1.3,
      "width": 7.43,
      "wander": 0,
      "forest": 0.53,
      "rutDepth": 0.51,
      "gripVar": 0.9,
      "valley": -1
    },
    {
      "type": "roundabout",
      "length": 160,
      "radius": 22,
      "width": 10.6,
      "approachLen": 40,
      "exitLen": 42,
      "exit": "straight",
      "theme": "rural_dirt",
      "name": "ROTONDA ALTAS CUMBRES"
    },
    {
      "type": "straight",
      "length": 158,
      "turn": 0,
      "dy": 1.2,
      "wander": 1.3,
      "width": 7.06,
      "forest": 0.32,
      "rutDepth": 0.41,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 147,
      "turn": -46,
      "dy": -4.0,
      "width": 7.57,
      "entry": 0.28,
      "exit": 0.32,
      "forest": 0.51,
      "rutDepth": 0.39,
      "gripVar": 0.9,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 317,
      "amp": 39,
      "cycles": 2,
      "turn": 15,
      "dy": -1.5,
      "width": 7.06,
      "forest": 0.79,
      "rutDepth": 0.45,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 334,
      "dy": -0.2,
      "parts": [
        {
          "frac": 0.48,
          "turn": 69,
          "width": 6.78,
          "tightens": true
        },
        {
          "frac": 0.53,
          "turn": -78,
          "width": 6.97,
          "opens": true
        }
      ],
      "forest": 0.68,
      "rutDepth": 0.4,
      "gripVar": 0.92,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 135,
      "turn": 0,
      "dy": -2.9,
      "wander": 0.7,
      "width": 6.85,
      "forest": 0.33,
      "rutDepth": 0.48,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 158,
      "angle": 153,
      "side": 1,
      "dy": -6.9,
      "width": 6.41,
      "apexPos": 0.44,
      "apexWiden": 1.44,
      "camber": 1.1,
      "forest": 0.86,
      "rutDepth": 0.54,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 164,
      "turn": 0,
      "dy": -4.7,
      "width": 6.35,
      "wander": 0.7,
      "forest": 0.41,
      "rutDepth": 0.5,
      "gripVar": 0.93,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 161,
      "angle": 147,
      "side": -1,
      "dy": -5.6,
      "width": 6.47,
      "apexPos": 0.51,
      "apexWiden": 1.17,
      "camber": 1.1,
      "forest": 0.71,
      "rutDepth": 0.41,
      "rockCut": 1
    },
    {
      "type": "chicane",
      "length": 156,
      "side": -1,
      "turn": 2,
      "dy": -1.8,
      "width": 6.79,
      "forest": 0.35,
      "rutDepth": 0.51,
      "gripVar": 0.97,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 226,
      "turn": 4,
      "dy": 0.5,
      "wander": 1.2,
      "width": 6.57,
      "forest": 0.7,
      "rutDepth": 0.44,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 271,
      "amp": 44,
      "cycles": 2,
      "turn": 15,
      "dy": -2.9,
      "width": 6.97,
      "forest": 0.65,
      "rutDepth": 0.47
    },
    {
      "type": "compound",
      "length": 321,
      "dy": -1.5,
      "parts": [
        {
          "frac": 0.53,
          "turn": 57,
          "width": 6.63,
          "camber": 1.2
        },
        {
          "frac": 0.51,
          "turn": -71,
          "width": 6.39,
          "tightens": true,
          "camber": 3.4
        }
      ],
      "forest": 0.68,
      "rutDepth": 0.38,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 169,
      "side": 1,
      "turn": 12,
      "dy": 2.5,
      "width": 6.63,
      "forest": 0.35,
      "rutDepth": 0.39,
      "gripVar": 0.9
    },
    {
      "type": "curve",
      "length": 135,
      "turn": 61,
      "dy": 2.1,
      "width": 6.23,
      "entry": 0.2,
      "exit": 0.26,
      "tightens": true,
      "forest": 0.78,
      "rutDepth": 0.4,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 110,
      "dy": 0,
      "width": 7.8,
      "style": "hanging_stone",
      "name": "PUENTE COLGANTE EL CÓNDOR",
      "forest": 0.25,
      "turn": 0
    },
    {
      "type": "jump",
      "length": 205,
      "turn": -6,
      "dy": 0.5,
      "crest": 5.4,
      "crestPos": 0.49,
      "width": 7.28,
      "forest": 0.71,
      "rutDepth": 0.4,
      "gripVar": 0.98
    },
    {
      "type": "s_bends",
      "length": 310,
      "amp": 40,
      "cycles": 2,
      "turn": -15,
      "dy": -4.4,
      "width": 7.19,
      "forest": 0.47,
      "rutDepth": 0.41,
      "gripVar": 0.94,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 429,
      "dy": -5.5,
      "parts": [
        {
          "frac": 0.33,
          "turn": -62,
          "width": 6.96,
          "camber": -2.0
        },
        {
          "frac": 0.3,
          "turn": 70,
          "width": 7.55,
          "tightens": true
        },
        {
          "frac": 0.29,
          "turn": -56,
          "width": 6.34,
          "tightens": true
        }
      ],
      "forest": 0.42,
      "rutDepth": 0.5,
      "gripVar": 0.97,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 150,
      "turn": 0,
      "dy": 2.0,
      "wander": 0.8,
      "width": 6.76,
      "forest": 0.78,
      "rutDepth": 0.47
    },
    {
      "type": "real_hairpin",
      "length": 168,
      "angle": 156,
      "side": 1,
      "dy": -4.9,
      "width": 6.79,
      "apexPos": 0.52,
      "apexWiden": 1.37,
      "camber": -0.3,
      "forest": 0.73,
      "rutDepth": 0.46,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 156,
      "turn": -13,
      "dy": -5.3,
      "width": 7.11,
      "wander": 0,
      "forest": 0.67,
      "rutDepth": 0.45
    },
    {
      "type": "real_hairpin",
      "length": 155,
      "angle": 159,
      "side": -1,
      "dy": -5.8,
      "width": 6.23,
      "apexPos": 0.57,
      "apexWiden": 0.97,
      "camber": 0.7,
      "forest": 0.55,
      "rutDepth": 0.52,
      "gripVar": 0.96,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 313,
      "dy": 8.5,
      "parts": [
        {
          "frac": 0.46,
          "turn": 60,
          "width": 6.82,
          "tightens": true,
          "camber": 2.6
        },
        {
          "frac": 0.47,
          "turn": -62,
          "width": 6.77
        }
      ],
      "forest": 0.83,
      "rutDepth": 0.42,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 275,
      "amp": 34,
      "cycles": 2,
      "turn": 13,
      "dy": -7.6,
      "width": 7.77,
      "forest": 0.76,
      "rutDepth": 0.54
    },
    {
      "type": "curve",
      "length": 131,
      "turn": 74,
      "dy": -1.8,
      "width": 7.41,
      "entry": 0.28,
      "exit": 0.19,
      "camber": -2.2,
      "forest": 0.4,
      "rutDepth": 0.56,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 166,
      "side": 1,
      "turn": -12,
      "dy": -1.7,
      "width": 6.99,
      "forest": 0.66,
      "rutDepth": 0.52,
      "gripVar": 0.97,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 142,
      "turn": -72,
      "dy": -1.6,
      "width": 7.7,
      "entry": 0.17,
      "exit": 0.23,
      "tightens": true,
      "camber": -3.0,
      "forest": 0.83,
      "rutDepth": 0.47,
      "gripVar": 0.91,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 198,
      "turn": 32.3,
      "dy": -0.1,
      "width": 7.17,
      "wander": 0,
      "forest": 0.35,
      "rutDepth": 0.49
    }
  ]
});
}
