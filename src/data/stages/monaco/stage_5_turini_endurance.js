/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_5_turini_endurance.js
   STAGEMETRY v5.42 — TRAMO MARATÓN WRC (11.6 KM • 5–7 MIN)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss5",
  "country": "monaco",
  "code": "MC // SS5",
  "name": "TURINI - LA BOLLÈNE ENDURANCE",
  "subtitle": "11.5 km Endurance • Asfalto alpino técnico, horquillas enlazadas, 2 túneles, viaducto y 9 placas de hielo",
  "defaultWeather": "sunset",
  "surface": "tarmac",
  "baseHalfWidth": 4.85,
  "targetTimes": {
    "gold": 360,
    "silver": 405,
    "bronze": 460
  },
  "seed": 4055,
  "marathon": true,
  "icePatches": [
    {
      "u": 0.11,
      "len": 56
    },
    {
      "u": 0.2,
      "len": 56
    },
    {
      "u": 0.36,
      "len": 56
    },
    {
      "u": 0.45,
      "len": 56
    },
    {
      "u": 0.5,
      "len": 56
    },
    {
      "u": 0.64,
      "len": 56
    },
    {
      "u": 0.72,
      "len": 56
    },
    {
      "u": 0.86,
      "len": 56
    },
    {
      "u": 0.91,
      "len": 56
    }
  ],
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 0,
      "dy": 1.2,
      "wander": 0.9,
      "width": 9.7,
      "forest": 0.52
    },
    {
      "type": "straight",
      "length": 242,
      "turn": -8.4,
      "dy": 7.5,
      "wander": 1.0,
      "width": 9.6,
      "rutDepth": 0.13,
      "forest": 0.62
    },
    {
      "type": "straight",
      "length": 189,
      "turn": -10.0,
      "dy": 7.5,
      "wander": 1.0,
      "width": 9.93,
      "rutDepth": 0.11,
      "forest": 0.43
    },
    {
      "type": "s_bends",
      "length": 371,
      "turn": -26.0,
      "amp": 33,
      "cycles": 2,
      "dy": 5.3,
      "width": 9.47,
      "rutDepth": 0.15,
      "forest": 0.65
    },
    {
      "type": "compound",
      "length": 409,
      "dy": 1.7,
      "parts": [
        {
          "frac": 0.34,
          "turn": 45.2,
          "width": 9.95,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -38.3,
          "width": 9.75
        },
        {
          "frac": 0.32,
          "turn": 26.9,
          "width": 9.95
        }
      ],
      "rutDepth": 0.13,
      "forest": 0.51
    },
    {
      "type": "curve",
      "length": 285,
      "turn": -31.8,
      "dy": 1.4,
      "width": 9.52,
      "tightens": true,
      "rutDepth": 0.13,
      "forest": 0.59
    },
    {
      "type": "compound",
      "length": 451,
      "dy": -0.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": 41.2,
          "width": 9.96,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -43.8,
          "width": 9.76
        },
        {
          "frac": 0.32,
          "turn": 24.8,
          "width": 9.96
        }
      ],
      "rutDepth": 0.18,
      "forest": 0.43
    },
    {
      "type": "compound",
      "length": 464,
      "dy": -3.6,
      "parts": [
        {
          "frac": 0.34,
          "turn": 43.9,
          "width": 9.45,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -39.4,
          "width": 9.25
        },
        {
          "frac": 0.32,
          "turn": 19.5,
          "width": 9.45
        }
      ],
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.14,
      "forest": 0.65
    },
    {
      "type": "compound",
      "length": 462,
      "dy": -0.9,
      "parts": [
        {
          "frac": 0.34,
          "turn": -46.4,
          "width": 9.94,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 43.2,
          "width": 9.74
        },
        {
          "frac": 0.32,
          "turn": -22.7,
          "width": 9.94
        }
      ],
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.16,
      "forest": 0.42
    },
    {
      "type": "compound",
      "length": 499,
      "dy": -1.7,
      "parts": [
        {
          "frac": 0.34,
          "turn": 40.6,
          "width": 9.59,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -33.1,
          "width": 9.39
        },
        {
          "frac": 0.32,
          "turn": 23.1,
          "width": 9.59
        }
      ],
      "valley": -1,
      "rutDepth": 0.19,
      "forest": 0.41
    },
    {
      "type": "tunnel",
      "length": 165,
      "dy": 1.2,
      "width": 9.4,
      "style": "stone_portal_amber",
      "name": "TÚNEL DE LA VÉSUBIE",
      "forest": 0.35
    },
    {
      "type": "curve",
      "length": 239,
      "turn": -37.4,
      "dy": -1.7,
      "width": 9.35,
      "tightens": false,
      "rockCut": 1,
      "rutDepth": 0.14,
      "forest": 0.47
    },
    {
      "type": "compound",
      "length": 486,
      "dy": 1.7,
      "parts": [
        {
          "frac": 0.34,
          "turn": 49.5,
          "width": 9.99,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -38.4,
          "width": 9.79
        },
        {
          "frac": 0.32,
          "turn": 20.0,
          "width": 9.99
        }
      ],
      "rockCut": 1,
      "rutDepth": 0.21,
      "forest": 0.51
    },
    {
      "type": "chicane",
      "length": 175,
      "side": -1,
      "dy": 1.5,
      "width": 9.73,
      "rutDepth": 0.17,
      "forest": 0.62
    },
    {
      "type": "s_bends",
      "length": 320,
      "turn": 14.8,
      "amp": 39,
      "cycles": 2,
      "dy": 2.1,
      "width": 9.5,
      "valley": -1,
      "rutDepth": 0.14,
      "forest": 0.5
    },
    {
      "type": "curve",
      "length": 225,
      "turn": 28.4,
      "dy": 4.6,
      "width": 10.04,
      "tightens": false,
      "rutDepth": 0.18,
      "forest": 0.48
    },
    {
      "type": "compound",
      "length": 460,
      "dy": 5.1,
      "parts": [
        {
          "frac": 0.34,
          "turn": -38.5,
          "width": 9.67,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 32.9,
          "width": 9.47
        },
        {
          "frac": 0.32,
          "turn": -21.4,
          "width": 9.67
        }
      ],
      "rutDepth": 0.15,
      "forest": 0.59
    },
    {
      "type": "s_bends",
      "length": 318,
      "turn": 19.2,
      "amp": 30,
      "cycles": 2,
      "dy": 6.1,
      "width": 9.54,
      "rutDepth": 0.2,
      "forest": 0.66
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 4.3,
      "parts": [
        {
          "frac": 0.34,
          "turn": -46.5,
          "width": 9.36,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 41.5,
          "width": 9.16
        },
        {
          "frac": 0.32,
          "turn": -21.1,
          "width": 9.36
        }
      ],
      "valley": 1,
      "rutDepth": 0.19,
      "forest": 0.47
    },
    {
      "type": "bridge",
      "length": 115,
      "dy": 0,
      "width": 8.4,
      "style": "stone_arch",
      "name": "VIADUCTO COL DE TURINI",
      "forest": 0.3
    },
    {
      "type": "chicane",
      "length": 194,
      "side": 1,
      "dy": 6.6,
      "width": 10.06,
      "valley": -1,
      "rutDepth": 0.12,
      "forest": 0.43
    },
    {
      "type": "compound",
      "length": 384,
      "dy": 6.3,
      "parts": [
        {
          "frac": 0.34,
          "turn": -41.9,
          "width": 10.02,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 44.4,
          "width": 9.82
        },
        {
          "frac": 0.32,
          "turn": -25.0,
          "width": 10.02
        }
      ],
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.16,
      "forest": 0.42
    },
    {
      "type": "curve",
      "length": 306,
      "turn": -51.1,
      "dy": 5.3,
      "width": 10.04,
      "tightens": false,
      "valley": 1,
      "rutDepth": 0.15,
      "forest": 0.65
    },
    {
      "type": "s_bends",
      "length": 303,
      "turn": 23.4,
      "amp": 34,
      "cycles": 2,
      "dy": 3.5,
      "width": 9.87,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.13,
      "forest": 0.5
    },
    {
      "type": "s_bends",
      "length": 310,
      "turn": 25.5,
      "amp": 42,
      "cycles": 2,
      "dy": 3.6,
      "width": 9.54,
      "rutDepth": 0.18,
      "forest": 0.56
    },
    {
      "type": "compound",
      "length": 421,
      "dy": 1.9,
      "parts": [
        {
          "frac": 0.34,
          "turn": -39.7,
          "width": 9.54,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 44.2,
          "width": 9.34
        },
        {
          "frac": 0.32,
          "turn": -24.2,
          "width": 9.54
        }
      ],
      "valley": 1,
      "rutDepth": 0.18,
      "forest": 0.56
    },
    {
      "type": "curve",
      "length": 311,
      "turn": 32.8,
      "dy": -0.3,
      "width": 9.62,
      "tightens": false,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.18,
      "forest": 0.49
    },
    {
      "type": "compound",
      "length": 403,
      "dy": -2.5,
      "parts": [
        {
          "frac": 0.34,
          "turn": 44.0,
          "width": 9.83,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -33.0,
          "width": 9.63
        },
        {
          "frac": 0.32,
          "turn": 19.7,
          "width": 9.83
        }
      ],
      "rutDepth": 0.16,
      "forest": 0.63
    },
    {
      "type": "tunnel",
      "length": 155,
      "dy": -1.0,
      "width": 9.4,
      "style": "stone_portal_amber",
      "name": "TÚNEL MOULINET",
      "forest": 0.35
    },
    {
      "type": "s_bends",
      "length": 311,
      "turn": -16.0,
      "amp": 42,
      "cycles": 2,
      "dy": -4.9,
      "width": 10.09,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.17,
      "forest": 0.56
    },
    {
      "type": "straight",
      "length": 241,
      "turn": 6.1,
      "dy": -4.4,
      "wander": 1.0,
      "width": 9.87,
      "rutDepth": 0.13,
      "forest": 0.41
    },
    {
      "type": "s_bends",
      "length": 323,
      "turn": -15.6,
      "amp": 34,
      "cycles": 2,
      "dy": -2.5,
      "width": 9.71,
      "rutDepth": 0.12,
      "forest": 0.6
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 123,
      "side": 1,
      "dy": -0.2,
      "width": 9.41,
      "apexWiden": 2.3,
      "rockCut": 1,
      "rutDepth": 0.21,
      "forest": 0.38
    },
    {
      "type": "straight",
      "length": 195,
      "turn": 0,
      "dy": 1.8,
      "wander": 0.6,
      "width": 9.81,
      "rockCut": 1,
      "rutDepth": 0.17,
      "forest": 0.38
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 123,
      "side": -1,
      "dy": -0.2,
      "width": 9.41,
      "apexWiden": 2.3,
      "rockCut": 1,
      "rutDepth": 0.15,
      "forest": 0.38
    },
    {
      "type": "compound",
      "length": 462,
      "dy": -6.5,
      "parts": [
        {
          "frac": 0.34,
          "turn": 36.6,
          "width": 9.96,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -42.6,
          "width": 9.76
        },
        {
          "frac": 0.32,
          "turn": 25.9,
          "width": 9.96
        }
      ],
      "valley": -1,
      "rutDepth": 0.16,
      "forest": 0.62
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.5,
      "width": 9.7,
      "forest": 0.52
    }
  ]
});
}
