/* ==========================================================
   STAGEMETRY v6.2.26 — HAFREN — SWEET LAMB (GALES/UK, 13.9 KM)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss4",
  "country": "uk",
  "code": "UK // SS4",
  "name": "HAFREN — SWEET LAMB",
  "subtitle": "13.8 km Endurance • Bosque denso de Gales, grava húmeda y barro, saltos moderados, 3 puentes y 2 vados",
  "defaultWeather": "overcast",
  "surface": "gravel",
  "biome": "uk_wales_forest",
  "baseHalfWidth": 3.65,
  "marathon": true,
  "deepForest": true,
  "fords": [
    {
      "u": 0.27,
      "len": 24,
      "name": "VADO SWEET LAMB"
    },
    {
      "u": 0.72,
      "len": 26,
      "name": "VADO BOSQUE HAFREN"
    }
  ],
  "targetTimes": {
    "gold": 460,
    "silver": 494,
    "bronze": 535
  },
  "seed": 1401,
  "segments": [
    {
      "type": "straight",
      "length": 172,
      "turn": 0,
      "dy": 0.6,
      "wander": 1.1,
      "width": 6.97,
      "forest": 2.32,
      "rutDepth": 0.64,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 284,
      "amp": 37,
      "cycles": 2,
      "turn": 20,
      "dy": -3.6,
      "width": 6.71,
      "forest": 2.74,
      "rutDepth": 0.49,
      "gripVar": 0.89
    },
    {
      "type": "curve",
      "length": 145,
      "turn": -66,
      "dy": -1.3,
      "width": 6.48,
      "entry": 0.29,
      "exit": 0.21,
      "tightens": true,
      "camber": 1.9,
      "forest": 2.75,
      "rutDepth": 0.5,
      "gripVar": 0.89
    },
    {
      "type": "chicane",
      "length": 152,
      "side": 1,
      "turn": 2,
      "dy": -0.1,
      "width": 6.98,
      "forest": 2.51,
      "rutDepth": 0.49
    },
    {
      "type": "curve",
      "length": 118,
      "turn": 72,
      "dy": 1.7,
      "width": 6.61,
      "entry": 0.29,
      "exit": 0.25,
      "camber": 0.9,
      "forest": 2.78,
      "rutDepth": 0.57
    },
    {
      "type": "compound",
      "length": 362,
      "dy": 5.4,
      "parts": [
        {
          "frac": 0.31,
          "turn": -74,
          "width": 7.57,
          "tightens": true
        },
        {
          "frac": 0.35,
          "turn": 67,
          "width": 7.28
        },
        {
          "frac": 0.34,
          "turn": -63,
          "width": 6.72,
          "opens": true
        }
      ],
      "forest": 2.58,
      "rutDepth": 0.56,
      "gripVar": 0.84
    },
    {
      "type": "curve",
      "length": 162,
      "turn": 82,
      "dy": 7.8,
      "width": 6.42,
      "entry": 0.22,
      "exit": 0.3,
      "camber": -3.0,
      "forest": 2.22,
      "rutDepth": 0.55,
      "gripVar": 0.88
    },
    {
      "type": "curve",
      "length": 133,
      "turn": -86,
      "dy": 0.9,
      "width": 7.12,
      "entry": 0.21,
      "exit": 0.2,
      "tightens": true,
      "forest": 2.5,
      "rutDepth": 0.56
    },
    {
      "type": "s_bends",
      "length": 279,
      "amp": 42,
      "cycles": 2,
      "turn": 14,
      "dy": -4.9,
      "width": 6.43,
      "forest": 2.53,
      "rutDepth": 0.63,
      "gripVar": 0.88,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 130,
      "turn": 76,
      "dy": 5.8,
      "width": 7.04,
      "entry": 0.2,
      "exit": 0.19,
      "tightens": true,
      "camber": -1.7,
      "forest": 2.23,
      "rutDepth": 0.53,
      "gripVar": 0.81,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -90,
      "dy": 5.3,
      "width": 6.79,
      "entry": 0.27,
      "exit": 0.19,
      "forest": 2.78,
      "rutDepth": 0.65,
      "gripVar": 0.9,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 135,
      "turn": 69,
      "dy": 7.7,
      "width": 7.92,
      "entry": 0.23,
      "exit": 0.27,
      "tightens": true,
      "forest": 2.7,
      "rutDepth": 0.64,
      "gripVar": 0.83,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 185,
      "turn": 22,
      "dy": -3.5,
      "crest": 5.8,
      "crestPos": 0.55,
      "width": 7.29,
      "forest": 2.86,
      "rutDepth": 0.57,
      "gripVar": 0.91
    },
    {
      "type": "bridge",
      "length": 150,
      "turn": 0,
      "dy": 0,
      "width": 7.8
    },
    {
      "type": "s_bends",
      "length": 332,
      "amp": 41,
      "cycles": 3,
      "turn": -14,
      "dy": -1.6,
      "width": 6.9,
      "forest": 2.58,
      "rutDepth": 0.6,
      "gripVar": 0.8
    },
    {
      "type": "jump",
      "length": 230,
      "turn": -8,
      "dy": -3.6,
      "crest": 4.7,
      "crestPos": 0.45,
      "width": 7.14,
      "forest": 2.78,
      "rutDepth": 0.54
    },
    {
      "type": "chicane",
      "length": 150,
      "side": -1,
      "turn": -2,
      "dy": -0.7,
      "width": 6.33,
      "forest": 2.58,
      "rutDepth": 0.63
    },
    {
      "type": "curve",
      "length": 150,
      "turn": -67,
      "dy": -3.5,
      "width": 6.7,
      "entry": 0.21,
      "exit": 0.28,
      "tightens": true,
      "camber": 0.2,
      "forest": 2.27,
      "rutDepth": 0.55,
      "gripVar": 0.92
    },
    {
      "type": "curve",
      "length": 119,
      "turn": 90,
      "dy": -4.6,
      "width": 7.49,
      "entry": 0.28,
      "exit": 0.25,
      "tightens": true,
      "forest": 2.69,
      "rutDepth": 0.59,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 176,
      "turn": -10,
      "dy": -0.8,
      "wander": 0.9,
      "width": 7.06,
      "forest": 2.84,
      "rutDepth": 0.56,
      "gripVar": 0.81
    },
    {
      "type": "curve",
      "length": 146,
      "turn": -80,
      "dy": 3.2,
      "width": 6.45,
      "entry": 0.29,
      "exit": 0.27,
      "tightens": true,
      "forest": 2.7,
      "rutDepth": 0.57,
      "gripVar": 0.82,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 382,
      "dy": 7.6,
      "parts": [
        {
          "frac": 0.35,
          "turn": 56,
          "width": 7.73,
          "camber": -3.1
        },
        {
          "frac": 0.29,
          "turn": -56,
          "width": 7.55
        },
        {
          "frac": 0.32,
          "turn": 61,
          "width": 7.85,
          "camber": 2.5
        }
      ],
      "forest": 2.39,
      "rutDepth": 0.5,
      "gripVar": 0.89,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 133,
      "turn": 0,
      "dy": 0.8,
      "wander": 0.9,
      "width": 7.82,
      "forest": 2.36,
      "rutDepth": 0.61,
      "gripVar": 0.92
    },
    {
      "type": "hairpin",
      "length": 166,
      "angle": 157,
      "side": 1,
      "dy": -5.8,
      "width": 7.31,
      "apexPos": 0.55,
      "apexWiden": 1.29,
      "camber": 4.2,
      "forest": 2.28,
      "rutDepth": 0.63
    },
    {
      "type": "curve",
      "length": 132,
      "turn": -9,
      "dy": -3.2,
      "width": 7.74,
      "wander": 0,
      "forest": 2.75,
      "rutDepth": 0.55,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 162,
      "angle": 153,
      "side": -1,
      "dy": -7.8,
      "width": 6.55,
      "apexPos": 0.47,
      "apexWiden": 0.99,
      "camber": -0.6,
      "forest": 2.66,
      "rutDepth": 0.57,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 271,
      "amp": 38,
      "cycles": 2,
      "turn": -11,
      "dy": 4.9,
      "width": 7.56,
      "forest": 2.64,
      "rutDepth": 0.62
    },
    {
      "type": "chicane",
      "length": 175,
      "side": 1,
      "turn": -9,
      "dy": -0.2,
      "width": 6.91,
      "forest": 2.59,
      "rutDepth": 0.49,
      "gripVar": 0.86
    },
    {
      "type": "compound",
      "length": 438,
      "dy": -4.6,
      "parts": [
        {
          "frac": 0.3,
          "turn": 53,
          "width": 7.66
        },
        {
          "frac": 0.34,
          "turn": -54,
          "width": 6.53
        },
        {
          "frac": 0.34,
          "turn": 53,
          "width": 7.4,
          "opens": true
        }
      ],
      "forest": 2.84,
      "rutDepth": 0.53,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 223,
      "turn": -3,
      "dy": -2.1,
      "crest": 4.6,
      "crestPos": 0.5,
      "width": 7.93,
      "forest": 2.28,
      "rutDepth": 0.55,
      "gripVar": 0.89,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 320,
      "amp": 33,
      "cycles": 2,
      "turn": -16,
      "dy": 2.6,
      "width": 7.04,
      "forest": 2.24,
      "rutDepth": 0.56,
      "gripVar": 0.84
    },
    {
      "type": "compound",
      "length": 430,
      "dy": 6.9,
      "parts": [
        {
          "frac": 0.35,
          "turn": -69,
          "width": 7.27,
          "opens": true
        },
        {
          "frac": 0.29,
          "turn": 72,
          "width": 7.13
        },
        {
          "frac": 0.35,
          "turn": -61,
          "width": 7.62
        }
      ],
      "forest": 2.66,
      "rutDepth": 0.51
    },
    {
      "type": "s_bends",
      "length": 328,
      "amp": 42,
      "cycles": 2,
      "turn": 23,
      "dy": 3.5,
      "width": 7.49,
      "forest": 2.88,
      "rutDepth": 0.54,
      "gripVar": 0.81
    },
    {
      "type": "bridge",
      "length": 150,
      "turn": 0,
      "dy": 0,
      "width": 7.8
    },
    {
      "type": "curve",
      "length": 135,
      "turn": 58,
      "dy": -1.3,
      "width": 6.82,
      "entry": 0.17,
      "exit": 0.31,
      "tightens": true,
      "forest": 2.44,
      "rutDepth": 0.65
    },
    {
      "type": "curve",
      "length": 115,
      "turn": -92,
      "dy": -5.0,
      "width": 6.8,
      "entry": 0.2,
      "exit": 0.3,
      "tightens": true,
      "forest": 2.57,
      "rutDepth": 0.62,
      "gripVar": 0.91,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 160,
      "turn": 78,
      "dy": -0.1,
      "width": 7.02,
      "entry": 0.24,
      "exit": 0.3,
      "opens": true,
      "forest": 2.54,
      "rutDepth": 0.63,
      "gripVar": 0.89
    },
    {
      "type": "crest",
      "length": 225,
      "turn": -20,
      "dy": -1.6,
      "crest": 4.0,
      "crestPos": 0.53,
      "width": 6.97,
      "forest": 2.55,
      "rutDepth": 0.62
    },
    {
      "type": "compound",
      "length": 300,
      "dy": -4.4,
      "parts": [
        {
          "frac": 0.5,
          "turn": -58,
          "width": 7.38,
          "tightens": true,
          "camber": 3.2
        },
        {
          "frac": 0.53,
          "turn": 73,
          "width": 6.79,
          "opens": true
        }
      ],
      "forest": 2.56,
      "rutDepth": 0.5,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 138,
      "turn": 0,
      "dy": 2.2,
      "wander": 1.0,
      "width": 7.93,
      "forest": 2.87,
      "rutDepth": 0.48
    },
    {
      "type": "real_hairpin",
      "length": 150,
      "angle": 159,
      "side": -1,
      "dy": 6.8,
      "width": 7.12,
      "apexPos": 0.55,
      "apexWiden": 0.97,
      "camber": 0.6,
      "forest": 2.64,
      "rutDepth": 0.52,
      "gripVar": 0.84
    },
    {
      "type": "straight",
      "length": 123,
      "turn": 0,
      "dy": 3.6,
      "width": 7.23,
      "wander": 0.9,
      "forest": 2.77,
      "rutDepth": 0.65,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 173,
      "angle": 154,
      "side": 1,
      "dy": 7.9,
      "width": 7.44,
      "apexPos": 0.44,
      "apexWiden": 1.22,
      "camber": -2.7,
      "forest": 2.29,
      "rutDepth": 0.51
    },
    {
      "type": "s_bends",
      "length": 311,
      "amp": 33,
      "cycles": 2,
      "turn": -18,
      "dy": -0.9,
      "width": 7.13,
      "forest": 2.59,
      "rutDepth": 0.49,
      "gripVar": 0.84,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 457,
      "dy": 5.1,
      "parts": [
        {
          "frac": 0.31,
          "turn": -50,
          "width": 7.13
        },
        {
          "frac": 0.33,
          "turn": 61,
          "width": 7.84,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -57,
          "width": 7.37
        }
      ],
      "forest": 2.44,
      "rutDepth": 0.49
    },
    {
      "type": "curve",
      "length": 160,
      "turn": 83,
      "dy": -4.3,
      "width": 7.35,
      "entry": 0.25,
      "exit": 0.3,
      "forest": 2.42,
      "rutDepth": 0.64,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 450,
      "dy": -3.5,
      "parts": [
        {
          "frac": 0.36,
          "turn": -58,
          "width": 6.59,
          "opens": true,
          "camber": -1.9
        },
        {
          "frac": 0.36,
          "turn": 56,
          "width": 6.7,
          "camber": 1.0
        },
        {
          "frac": 0.31,
          "turn": -74,
          "width": 6.93,
          "tightens": true
        }
      ],
      "forest": 2.28,
      "rutDepth": 0.64,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 123,
      "turn": 0,
      "dy": -1.8,
      "wander": 1.0,
      "width": 7.41,
      "forest": 2.88,
      "rutDepth": 0.51,
      "gripVar": 0.84
    },
    {
      "type": "real_hairpin",
      "length": 162,
      "angle": 159,
      "side": 1,
      "dy": 6.0,
      "width": 6.62,
      "apexPos": 0.56,
      "apexWiden": 1.17,
      "camber": -0.8,
      "forest": 2.89,
      "rutDepth": 0.56,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 120,
      "turn": -11,
      "dy": 3.8,
      "width": 6.55,
      "wander": 0,
      "forest": 2.26,
      "rutDepth": 0.63,
      "gripVar": 0.86
    },
    {
      "type": "real_hairpin",
      "length": 170,
      "angle": 160,
      "side": -1,
      "dy": 5.8,
      "width": 7.55,
      "apexPos": 0.45,
      "apexWiden": 1.4,
      "camber": -2.9,
      "forest": 2.37,
      "rutDepth": 0.64,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 151,
      "turn": 77,
      "dy": 1.6,
      "width": 7.85,
      "entry": 0.27,
      "exit": 0.25,
      "camber": 1.2,
      "forest": 2.44,
      "rutDepth": 0.58,
      "gripVar": 0.82,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 378,
      "dy": -3.8,
      "parts": [
        {
          "frac": 0.28,
          "turn": -73,
          "width": 7.45,
          "tightens": true,
          "camber": 2.6
        },
        {
          "frac": 0.29,
          "turn": 60,
          "width": 7.63,
          "opens": true
        },
        {
          "frac": 0.37,
          "turn": -54,
          "width": 7.62,
          "tightens": true,
          "camber": 0.7
        }
      ],
      "forest": 2.76,
      "rutDepth": 0.54
    },
    {
      "type": "chicane",
      "length": 177,
      "side": 1,
      "turn": 0,
      "dy": -1.2,
      "width": 7.24,
      "forest": 2.78,
      "rutDepth": 0.65,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 266,
      "amp": 36,
      "cycles": 2,
      "turn": 17,
      "dy": -0.1,
      "width": 6.68,
      "forest": 2.27,
      "rutDepth": 0.51
    },
    {
      "type": "curve",
      "length": 159,
      "turn": 66,
      "dy": 6.1,
      "width": 7.65,
      "entry": 0.3,
      "exit": 0.31,
      "forest": 2.22,
      "rutDepth": 0.5
    },
    {
      "type": "chicane",
      "length": 170,
      "side": 1,
      "turn": -8,
      "dy": -1.6,
      "width": 6.43,
      "forest": 2.39,
      "rutDepth": 0.49,
      "gripVar": 0.85,
      "valley": -1
    },
    {
      "type": "hairpin",
      "length": 155,
      "angle": 153,
      "side": -1,
      "dy": 5.0,
      "width": 7.07,
      "apexPos": 0.46,
      "apexWiden": 1.05,
      "camber": -3.3,
      "forest": 2.77,
      "rutDepth": 0.53,
      "gripVar": 0.86,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 159,
      "turn": 0,
      "dy": 6.2,
      "width": 7.12,
      "wander": 1.1,
      "forest": 2.47,
      "rutDepth": 0.52
    },
    {
      "type": "real_hairpin",
      "length": 146,
      "angle": 145,
      "side": 1,
      "dy": 6.2,
      "width": 7.1,
      "apexPos": 0.41,
      "apexWiden": 1.26,
      "camber": -2.7,
      "forest": 2.72,
      "rutDepth": 0.58,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 150,
      "turn": 0,
      "dy": 0,
      "width": 7.8
    },
    {
      "type": "compound",
      "length": 379,
      "dy": 3.1,
      "parts": [
        {
          "frac": 0.31,
          "turn": -63,
          "width": 7.51,
          "camber": 2.0
        },
        {
          "frac": 0.3,
          "turn": 59,
          "width": 7.5
        },
        {
          "frac": 0.29,
          "turn": -67,
          "width": 6.4,
          "camber": 0.5
        }
      ],
      "forest": 2.64,
      "rutDepth": 0.61,
      "gripVar": 0.82
    },
    {
      "type": "s_bends",
      "length": 379,
      "amp": 42,
      "cycles": 3,
      "turn": 16,
      "dy": -3.7,
      "width": 7.14,
      "forest": 2.3,
      "rutDepth": 0.55,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 115,
      "turn": 71,
      "dy": 0.7,
      "width": 6.81,
      "entry": 0.23,
      "exit": 0.23,
      "tightens": true,
      "camber": -1.5,
      "forest": 2.76,
      "rutDepth": 0.5
    },
    {
      "type": "curve",
      "length": 215,
      "turn": -39.1,
      "dy": 0.0,
      "width": 7.89,
      "wander": 0,
      "forest": 2.57,
      "rutDepth": 0.54,
      "rockCut": -1
    }
  ]
});
}
