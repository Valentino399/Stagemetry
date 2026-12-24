/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_7_ouninpohja_full.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (14.7 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss7",
  "country": "finland",
  "code": "FI // SS7",
  "name": "OUNINPOHJA FULL",
  "subtitle": "14.5 km Endurance • Grava ultrarrápida, rasantes y saltos encadenados, bosques cerrados, 2 puentes y 2 vados",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 5.8,
  "targetTimes": {
    "gold": 365,
    "silver": 410,
    "bronze": 465
  },
  "seed": 1077,
  "marathon": true,
  "deepForest": true,
  "fords": [
    {
      "u": 0.18,
      "len": 24,
      "name": "VADO LAGO OUNINPOHJA"
    },
    {
      "u": 0.82,
      "len": 24,
      "name": "VADO ARROYO JÄMSÄ"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 0,
      "dy": 1.2,
      "wander": 0.9,
      "width": 11.4,
      "forest": 0.8
    },
    {
      "type": "straight",
      "length": 323,
      "turn": -5.4,
      "dy": 1.2,
      "wander": 1.2,
      "width": 11.63,
      "rutDepth": 0.35,
      "forest": 0.94
    },
    {
      "type": "curve",
      "length": 303,
      "turn": -39.5,
      "dy": -0.4,
      "width": 11.19,
      "tightens": false,
      "rutDepth": 0.38,
      "forest": 0.93
    },
    {
      "type": "compound",
      "length": 419,
      "dy": 0.5,
      "parts": [
        {
          "frac": 0.48,
          "turn": 36.0,
          "width": 11.26
        },
        {
          "frac": 0.52,
          "turn": -22.6,
          "width": 11.06
        }
      ],
      "valley": -1,
      "rutDepth": 0.32,
      "forest": 0.85
    },
    {
      "type": "straight",
      "length": 336,
      "turn": -9.1,
      "dy": 0.0,
      "wander": 1.2,
      "width": 11.53,
      "valley": 1,
      "rutDepth": 0.33,
      "forest": 0.92
    },
    {
      "type": "curve",
      "length": 280,
      "turn": 27.5,
      "dy": 0.2,
      "width": 11.05,
      "tightens": false,
      "valley": -1,
      "rutDepth": 0.32,
      "forest": 0.79
    },
    {
      "type": "jump",
      "length": 218,
      "turn": 2.6,
      "dy": 1.7,
      "crest": 6.7,
      "width": 11.41,
      "rutDepth": 0.32,
      "forest": 0.65
    },
    {
      "type": "compound",
      "length": 386,
      "dy": 0.0,
      "parts": [
        {
          "frac": 0.48,
          "turn": -37.6,
          "width": 11.25
        },
        {
          "frac": 0.52,
          "turn": 30.6,
          "width": 11.05
        }
      ],
      "valley": 1,
      "rutDepth": 0.29,
      "forest": 0.72
    },
    {
      "type": "curve",
      "length": 294,
      "turn": 22.7,
      "dy": 2.5,
      "width": 11.21,
      "tightens": false,
      "rutDepth": 0.31,
      "forest": 0.78
    },
    {
      "type": "jump",
      "length": 219,
      "turn": -5.7,
      "dy": 0.5,
      "crest": 5.0,
      "width": 11.45,
      "valley": 1,
      "rutDepth": 0.29,
      "forest": 0.8
    },
    {
      "type": "compound",
      "length": 385,
      "dy": 1.7,
      "parts": [
        {
          "frac": 0.48,
          "turn": -40.7,
          "width": 11.12
        },
        {
          "frac": 0.52,
          "turn": 30.8,
          "width": 10.92
        }
      ],
      "rutDepth": 0.3,
      "forest": 0.95
    },
    {
      "type": "s_bends",
      "length": 386,
      "turn": -11.1,
      "amp": 30,
      "cycles": 2,
      "dy": 0.9,
      "width": 11.54,
      "rutDepth": 0.36,
      "forest": 0.76
    },
    {
      "type": "straight",
      "length": 270,
      "turn": 7.2,
      "dy": 3.3,
      "wander": 1.2,
      "width": 11.74,
      "rutDepth": 0.39,
      "forest": 0.91
    },
    {
      "type": "s_bends",
      "length": 442,
      "turn": 14.2,
      "amp": 25,
      "cycles": 2,
      "dy": 1.5,
      "width": 11.38,
      "rutDepth": 0.38,
      "forest": 0.87
    },
    {
      "type": "curve",
      "length": 275,
      "turn": -41.7,
      "dy": 2.8,
      "width": 11.79,
      "tightens": false,
      "valley": 1,
      "rutDepth": 0.34,
      "forest": 0.9
    },
    {
      "type": "bridge",
      "length": 105,
      "dy": 0,
      "width": 9.2,
      "style": "timber_truss",
      "name": "PUENTE KAKARISTO",
      "forest": 0.55
    },
    {
      "type": "curve",
      "length": 311,
      "turn": 43.4,
      "dy": 2.2,
      "width": 11.32,
      "tightens": false,
      "rutDepth": 0.35,
      "forest": 0.92
    },
    {
      "type": "straight",
      "length": 337,
      "turn": 5.0,
      "dy": 3.8,
      "wander": 1.2,
      "width": 11.43,
      "valley": -1,
      "rutDepth": 0.36,
      "forest": 0.77
    },
    {
      "type": "straight",
      "length": 357,
      "turn": 13.3,
      "dy": 3.1,
      "wander": 1.2,
      "width": 11.32,
      "rutDepth": 0.3,
      "forest": 0.79
    },
    {
      "type": "jump",
      "length": 254,
      "turn": -9.3,
      "dy": 2.0,
      "crest": 5.4,
      "width": 11.27,
      "rutDepth": 0.37,
      "forest": 0.68
    },
    {
      "type": "jump",
      "length": 256,
      "turn": 4.9,
      "dy": 1.5,
      "crest": 5.7,
      "width": 11.43,
      "rutDepth": 0.3,
      "forest": 0.79
    },
    {
      "type": "jump",
      "length": 249,
      "turn": -3.2,
      "dy": 2.1,
      "crest": 6.0,
      "width": 11.74,
      "rutDepth": 0.38,
      "forest": 0.9
    },
    {
      "type": "curve",
      "length": 261,
      "turn": 23.2,
      "dy": -1.0,
      "width": 11.5,
      "tightens": true,
      "valley": -1,
      "rutDepth": 0.32,
      "forest": 0.9
    },
    {
      "type": "straight",
      "length": 236,
      "turn": -8.0,
      "dy": 1.9,
      "wander": 1.2,
      "width": 11.47,
      "rutDepth": 0.38,
      "forest": 0.9
    },
    {
      "type": "straight",
      "length": 283,
      "turn": -13.4,
      "dy": 1.3,
      "wander": 1.2,
      "width": 11.16,
      "rutDepth": 0.37,
      "forest": 0.93
    },
    {
      "type": "curve",
      "length": 317,
      "turn": 20.3,
      "dy": -1.0,
      "width": 11.17,
      "tightens": false,
      "valley": -1,
      "rutDepth": 0.38,
      "forest": 0.95
    },
    {
      "type": "straight",
      "length": 233,
      "turn": -9.4,
      "dy": -0.6,
      "wander": 1.2,
      "width": 11.67,
      "rutDepth": 0.3,
      "forest": 0.82
    },
    {
      "type": "jump",
      "length": 286,
      "turn": 4.2,
      "dy": -1.7,
      "crest": 6.5,
      "width": 11.47,
      "rutDepth": 0.29,
      "forest": 0.76
    },
    {
      "type": "jump",
      "length": 244,
      "turn": -8.0,
      "dy": -0.0,
      "crest": 6.7,
      "width": 11.76,
      "rutDepth": 0.29,
      "forest": 0.84
    },
    {
      "type": "compound",
      "length": 384,
      "dy": -0.5,
      "parts": [
        {
          "frac": 0.48,
          "turn": 41.3,
          "width": 11.41
        },
        {
          "frac": 0.52,
          "turn": -22.7,
          "width": 11.21
        }
      ],
      "rutDepth": 0.32,
      "forest": 0.8
    },
    {
      "type": "compound",
      "length": 485,
      "dy": -2.8,
      "parts": [
        {
          "frac": 0.48,
          "turn": -43.1,
          "width": 11.38
        },
        {
          "frac": 0.52,
          "turn": 28.5,
          "width": 11.18
        }
      ],
      "rutDepth": 0.38,
      "forest": 0.88
    },
    {
      "type": "curve",
      "length": 317,
      "turn": 42.6,
      "dy": -0.9,
      "width": 11.72,
      "tightens": false,
      "valley": -1,
      "rutDepth": 0.37,
      "forest": 0.91
    },
    {
      "type": "compound",
      "length": 485,
      "dy": -2.0,
      "parts": [
        {
          "frac": 0.48,
          "turn": -28.1,
          "width": 11.4
        },
        {
          "frac": 0.52,
          "turn": 35.6,
          "width": 11.2
        }
      ],
      "valley": 1,
      "rutDepth": 0.35,
      "forest": 0.74
    },
    {
      "type": "curve",
      "length": 220,
      "turn": -36.0,
      "dy": 1.0,
      "width": 11.4,
      "forest": 0.8
    },
    {
      "type": "bridge",
      "length": 110,
      "dy": 0,
      "width": 9.2,
      "style": "timber_truss",
      "name": "PUENTE HASSI",
      "forest": 0.55
    },
    {
      "type": "curve",
      "length": 351,
      "turn": -41.8,
      "dy": -5.1,
      "width": 11.48,
      "tightens": true,
      "rutDepth": 0.31,
      "forest": 0.83
    },
    {
      "type": "s_bends",
      "length": 380,
      "turn": 21.4,
      "amp": 30,
      "cycles": 2,
      "dy": -3.8,
      "width": 11.58,
      "valley": -1,
      "rutDepth": 0.32,
      "forest": 0.75
    },
    {
      "type": "straight",
      "length": 354,
      "turn": -11.1,
      "dy": -4.7,
      "wander": 1.2,
      "width": 11.56,
      "valley": 1,
      "rutDepth": 0.38,
      "forest": 0.69
    },
    {
      "type": "jump",
      "length": 212,
      "turn": -8.2,
      "dy": -3.2,
      "crest": 6.3,
      "width": 11.32,
      "rutDepth": 0.32,
      "forest": 0.85
    },
    {
      "type": "jump",
      "length": 257,
      "turn": 6.1,
      "dy": -1.1,
      "crest": 5.4,
      "width": 11.23,
      "valley": -1,
      "rutDepth": 0.34,
      "forest": 0.89
    },
    {
      "type": "curve",
      "length": 355,
      "turn": 43.1,
      "dy": -1.6,
      "width": 11.44,
      "tightens": false,
      "valley": -1,
      "rutDepth": 0.37,
      "forest": 0.7
    },
    {
      "type": "jump",
      "length": 252,
      "turn": -2.5,
      "dy": -1.4,
      "crest": 5.0,
      "width": 11.56,
      "valley": 1,
      "rutDepth": 0.3,
      "forest": 0.94
    },
    {
      "type": "jump",
      "length": 288,
      "turn": -7.9,
      "dy": -0.9,
      "crest": 6.8,
      "width": 11.42,
      "valley": 1,
      "rutDepth": 0.34,
      "forest": 0.71
    },
    {
      "type": "s_bends",
      "length": 386,
      "turn": -14.7,
      "amp": 26,
      "cycles": 2,
      "dy": -2.0,
      "width": 11.1,
      "valley": 1,
      "rutDepth": 0.35,
      "forest": 0.89
    },
    {
      "type": "s_bends",
      "length": 460,
      "turn": 11.3,
      "amp": 31,
      "cycles": 2,
      "dy": -1.1,
      "width": 11.29,
      "rutDepth": 0.38,
      "forest": 0.92
    },
    {
      "type": "jump",
      "length": 250,
      "turn": -10.0,
      "dy": 0.2,
      "crest": 6.7,
      "width": 11.66,
      "rutDepth": 0.36,
      "forest": 0.66
    },
    {
      "type": "curve",
      "length": 353,
      "turn": -37.7,
      "dy": 0.4,
      "width": 11.75,
      "tightens": false,
      "valley": 1,
      "rutDepth": 0.38,
      "forest": 0.89
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.5,
      "width": 11.4,
      "forest": 0.8
    }
  ]
});
}
