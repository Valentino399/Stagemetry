/* ==========================================================
   03_PAISES_Y_TRAMOS/10_grecia_acropolis/tramo_3_tarzan.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (11.8 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "gr_ss3",
  "country": "greece",
  "code": "GR // SS3",
  "name": "FTIÓTIDE TARZÁN",
  "subtitle": "11.5 km Endurance • Montaña árida y rocosa, tierra rota técnica, barrancos, cortes de caliza y puente",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 5.0,
  "targetTimes": {
    "gold": 370,
    "silver": 418,
    "bronze": 475
  },
  "seed": 1033,
  "marathon": true,
  "biome": "greece_arid",
  "fords": [
    {
      "u": 0.58,
      "len": 24,
      "name": "VADO ARROYO TARZÁN"
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 0,
      "dy": 1.2,
      "wander": 0.9,
      "width": 10.0,
      "forest": 0.26
    },
    {
      "type": "straight",
      "length": 234,
      "turn": -8.3,
      "dy": 3.5,
      "wander": 1.0,
      "width": 9.88,
      "valley": 1,
      "rutDepth": 0.51,
      "forest": 0.35
    },
    {
      "type": "curve",
      "length": 225,
      "turn": 35.4,
      "dy": 2.6,
      "width": 9.74,
      "tightens": false,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.53,
      "forest": 0.18
    },
    {
      "type": "straight",
      "length": 203,
      "turn": 6.8,
      "dy": 0.3,
      "wander": 1.0,
      "width": 10.0,
      "rutDepth": 0.5,
      "forest": 0.41
    },
    {
      "type": "straight",
      "length": 187,
      "turn": 11.8,
      "dy": -0.7,
      "wander": 1.0,
      "width": 9.9,
      "rutDepth": 0.54,
      "forest": 0.26
    },
    {
      "type": "curve",
      "length": 301,
      "turn": -50.1,
      "dy": -0.7,
      "width": 9.98,
      "tightens": false,
      "rutDepth": 0.55,
      "forest": 0.14
    },
    {
      "type": "chicane",
      "length": 179,
      "side": -1,
      "dy": -0.3,
      "width": 9.82,
      "valley": 1,
      "rutDepth": 0.52,
      "forest": 0.28
    },
    {
      "type": "curve",
      "length": 243,
      "turn": 50.9,
      "dy": 0.9,
      "width": 10.18,
      "tightens": true,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.59,
      "forest": 0.39
    },
    {
      "type": "curve",
      "length": 234,
      "turn": -42.1,
      "dy": 2.7,
      "width": 10.19,
      "tightens": false,
      "rutDepth": 0.51,
      "forest": 0.12
    },
    {
      "type": "s_bends",
      "length": 347,
      "turn": -21.6,
      "amp": 31,
      "cycles": 2,
      "dy": 1.8,
      "width": 9.95,
      "rutDepth": 0.55,
      "forest": 0.22
    },
    {
      "type": "s_bends",
      "length": 376,
      "turn": 15.4,
      "amp": 39,
      "cycles": 2,
      "dy": 1.7,
      "width": 9.68,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.54,
      "forest": 0.17
    },
    {
      "type": "s_bends",
      "length": 315,
      "turn": 19.5,
      "amp": 40,
      "cycles": 2,
      "dy": 2.1,
      "width": 10.31,
      "rutDepth": 0.49,
      "forest": 0.39
    },
    {
      "type": "compound",
      "length": 409,
      "dy": 5.0,
      "parts": [
        {
          "frac": 0.34,
          "turn": 47.9,
          "width": 10.12,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -43.6,
          "width": 9.92
        },
        {
          "frac": 0.32,
          "turn": 28.4,
          "width": 10.12
        }
      ],
      "valley": -1,
      "rutDepth": 0.49,
      "forest": 0.41
    },
    {
      "type": "curve",
      "length": 243,
      "turn": -39.2,
      "dy": 5.1,
      "width": 10.26,
      "tightens": false,
      "rutDepth": 0.54,
      "forest": 0.2
    },
    {
      "type": "curve",
      "length": 274,
      "turn": 40.5,
      "dy": 4.6,
      "width": 10.2,
      "tightens": false,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.52,
      "forest": 0.12
    },
    {
      "type": "compound",
      "length": 398,
      "dy": 3.5,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44.0,
          "width": 10.23,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 32.3,
          "width": 10.03
        },
        {
          "frac": 0.32,
          "turn": -19.8,
          "width": 10.23
        }
      ],
      "valley": 1,
      "rutDepth": 0.51,
      "forest": 0.21
    },
    {
      "type": "chicane",
      "length": 196,
      "side": 1,
      "dy": 5.0,
      "width": 10.17,
      "rutDepth": 0.58,
      "forest": 0.28
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 117,
      "side": 1,
      "dy": 4.1,
      "width": 9.53,
      "apexWiden": 2.3,
      "rutDepth": 0.5,
      "forest": 0.23
    },
    {
      "type": "straight",
      "length": 195,
      "turn": 0,
      "dy": 1.8,
      "wander": 0.6,
      "width": 9.93,
      "rutDepth": 0.51,
      "forest": 0.23
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 117,
      "side": -1,
      "dy": 4.1,
      "width": 9.53,
      "apexWiden": 2.3,
      "rutDepth": 0.55,
      "forest": 0.23
    },
    {
      "type": "bridge",
      "length": 105,
      "dy": 0,
      "width": 8.4,
      "style": "stone_arch",
      "name": "PUENTE TARZÁN",
      "forest": 0.2
    },
    {
      "type": "curve",
      "length": 301,
      "turn": 46.3,
      "dy": 3.6,
      "width": 10.33,
      "tightens": true,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.54,
      "forest": 0.12
    },
    {
      "type": "compound",
      "length": 466,
      "dy": 3.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": -41.3,
          "width": 10.1,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 42.1,
          "width": 9.9
        },
        {
          "frac": 0.32,
          "turn": -28.9,
          "width": 10.1
        }
      ],
      "rutDepth": 0.53,
      "forest": 0.34
    },
    {
      "type": "s_bends",
      "length": 354,
      "turn": -21.0,
      "amp": 40,
      "cycles": 2,
      "dy": 1.2,
      "width": 10.28,
      "rutDepth": 0.58,
      "forest": 0.23
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 121,
      "side": -1,
      "dy": 3.2,
      "width": 9.78,
      "apexWiden": 2.3,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.52,
      "forest": 0.17
    },
    {
      "type": "straight",
      "length": 195,
      "turn": 0,
      "dy": 1.8,
      "wander": 0.6,
      "width": 10.18,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.59,
      "forest": 0.17
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 121,
      "side": 1,
      "dy": 3.2,
      "width": 9.78,
      "apexWiden": 2.3,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.5,
      "forest": 0.17
    },
    {
      "type": "compound",
      "length": 405,
      "dy": -3.5,
      "parts": [
        {
          "frac": 0.34,
          "turn": -36.2,
          "width": 9.97,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 41.0,
          "width": 9.77
        },
        {
          "frac": 0.32,
          "turn": -26.9,
          "width": 9.97
        }
      ],
      "valley": 1,
      "rutDepth": 0.51,
      "forest": 0.37
    },
    {
      "type": "compound",
      "length": 391,
      "dy": -3.9,
      "parts": [
        {
          "frac": 0.34,
          "turn": 45.4,
          "width": 9.82,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -36.1,
          "width": 9.62
        },
        {
          "frac": 0.32,
          "turn": 26.3,
          "width": 9.82
        }
      ],
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.55,
      "forest": 0.4
    },
    {
      "type": "s_bends",
      "length": 304,
      "turn": -12.3,
      "amp": 32,
      "cycles": 2,
      "dy": -4.2,
      "width": 10.01,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.5,
      "forest": 0.32
    },
    {
      "type": "compound",
      "length": 459,
      "dy": -4.9,
      "parts": [
        {
          "frac": 0.34,
          "turn": 44.1,
          "width": 10.33,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -43.4,
          "width": 10.13
        },
        {
          "frac": 0.32,
          "turn": 26.6,
          "width": 10.33
        }
      ],
      "rutDepth": 0.5,
      "forest": 0.21
    },
    {
      "type": "curve",
      "length": 220,
      "turn": -29.8,
      "dy": 1.0,
      "width": 10.0,
      "forest": 0.26
    },
    {
      "type": "bridge",
      "length": 98,
      "dy": 0,
      "width": 8.4,
      "style": "steel_arch",
      "name": "PUENTE FTIÓTIDE",
      "forest": 0.2
    },
    {
      "type": "straight",
      "length": 232,
      "turn": 5.2,
      "dy": -6.4,
      "wander": 1.0,
      "width": 9.92,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.56,
      "forest": 0.33
    },
    {
      "type": "straight",
      "length": 254,
      "turn": -8.3,
      "dy": -4.0,
      "wander": 1.0,
      "width": 10.27,
      "rutDepth": 0.56,
      "forest": 0.19
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 123,
      "side": -1,
      "dy": -0.4,
      "width": 9.98,
      "apexWiden": 2.3,
      "rockCut": 1,
      "rutDepth": 0.55,
      "forest": 0.31
    },
    {
      "type": "straight",
      "length": 195,
      "turn": 0,
      "dy": 1.8,
      "wander": 0.6,
      "width": 10.38,
      "rockCut": 1,
      "rutDepth": 0.52,
      "forest": 0.31
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 123,
      "side": 1,
      "dy": -0.4,
      "width": 9.98,
      "apexWiden": 2.3,
      "rockCut": 1,
      "rutDepth": 0.52,
      "forest": 0.31
    },
    {
      "type": "chicane",
      "length": 180,
      "side": -1,
      "dy": -6.5,
      "width": 9.85,
      "rutDepth": 0.53,
      "forest": 0.39
    },
    {
      "type": "curve",
      "length": 241,
      "turn": -38.7,
      "dy": -3.9,
      "width": 9.87,
      "tightens": false,
      "rockCut": 1,
      "rutDepth": 0.57,
      "forest": 0.12
    },
    {
      "type": "chicane",
      "length": 219,
      "side": -1,
      "dy": -3.7,
      "width": 9.65,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.55,
      "forest": 0.16
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 46.3,
      "dy": -2.6,
      "width": 10.35,
      "tightens": false,
      "valley": -1,
      "rutDepth": 0.58,
      "forest": 0.36
    },
    {
      "type": "s_bends",
      "length": 369,
      "turn": 12.9,
      "amp": 33,
      "cycles": 2,
      "dy": -2.6,
      "width": 9.77,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.51,
      "forest": 0.3
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.5,
      "width": 10.0,
      "forest": 0.26
    }
  ]
});
}
