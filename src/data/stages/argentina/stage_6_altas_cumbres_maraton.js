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
  "subtitle": "12.0 km Endurance • Sierras de Córdoba: ripio serrano, 2 puentes colgantes, 2 vados, cortes de roca y rotonda rural",
  "defaultWeather": "day",
  "surface": "gravel",
  "baseHalfWidth": 5.25,
  "targetTimes": {
    "gold": 350,
    "silver": 395,
    "bronze": 450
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
      "length": 240,
      "turn": 0,
      "dy": 1.2,
      "wander": 0.9,
      "width": 10.5,
      "forest": 0.38
    },
    {
      "type": "straight",
      "length": 224,
      "turn": -7.2,
      "dy": 7.5,
      "wander": 1.3,
      "width": 10.9,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.39,
      "forest": 0.39
    },
    {
      "type": "compound",
      "length": 500,
      "dy": 7.5,
      "parts": [
        {
          "frac": 0.48,
          "turn": 37.4,
          "width": 10.77
        },
        {
          "frac": 0.52,
          "turn": -36.7,
          "width": 10.77,
          "tightens": false
        }
      ],
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.39,
      "forest": 0.27
    },
    {
      "type": "compound",
      "length": 408,
      "dy": 7.5,
      "parts": [
        {
          "frac": 0.48,
          "turn": -41.6,
          "width": 10.82
        },
        {
          "frac": 0.52,
          "turn": 32.1,
          "width": 10.82,
          "tightens": false
        }
      ],
      "rutDepth": 0.42,
      "forest": 0.36
    },
    {
      "type": "s_bends",
      "length": 386,
      "turn": 24.0,
      "amp": 32,
      "cycles": 2,
      "dy": 7.5,
      "width": 10.58,
      "rutDepth": 0.43,
      "forest": 0.52
    },
    {
      "type": "jump",
      "length": 245,
      "turn": -4,
      "dy": 7.5,
      "crest": 5.2,
      "width": 10.79,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.37,
      "forest": 0.39
    },
    {
      "type": "curve",
      "length": 289,
      "turn": 29.7,
      "dy": 6.0,
      "width": 10.76,
      "tightens": false,
      "rutDepth": 0.42,
      "forest": 0.24
    },
    {
      "type": "jump",
      "length": 256,
      "turn": -4,
      "dy": 3.6,
      "crest": 5.6,
      "width": 10.57,
      "valley": 1,
      "rutDepth": 0.37,
      "forest": 0.41
    },
    {
      "type": "compound",
      "length": 412,
      "dy": 3.7,
      "parts": [
        {
          "frac": 0.48,
          "turn": 42.0,
          "width": 10.18
        },
        {
          "frac": 0.52,
          "turn": -41.1,
          "width": 10.18,
          "tightens": true
        }
      ],
      "valley": -1,
      "rutDepth": 0.42,
      "forest": 0.45
    },
    {
      "type": "bridge",
      "length": 115,
      "dy": 0,
      "width": 8.6,
      "style": "hanging_stone",
      "name": "PUENTE COLGANTE COPINA I",
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 240,
      "turn": 33.4,
      "dy": -0.7,
      "width": 10.57,
      "tightens": false,
      "rutDepth": 0.47,
      "forest": 0.3
    },
    {
      "type": "curve",
      "length": 288,
      "turn": -31.8,
      "dy": -2.1,
      "width": 10.7,
      "tightens": false,
      "valley": 1,
      "rutDepth": 0.46,
      "forest": 0.35
    },
    {
      "type": "curve",
      "length": 312,
      "turn": 48.9,
      "dy": -1.2,
      "width": 10.41,
      "tightens": true,
      "rutDepth": 0.39,
      "forest": 0.46
    },
    {
      "type": "compound",
      "length": 459,
      "dy": -3.4,
      "parts": [
        {
          "frac": 0.48,
          "turn": -38.9,
          "width": 10.41
        },
        {
          "frac": 0.52,
          "turn": 32.6,
          "width": 10.41,
          "tightens": false
        }
      ],
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.44,
      "forest": 0.51
    },
    {
      "type": "curve",
      "length": 284,
      "turn": -26.6,
      "dy": -4.4,
      "width": 10.42,
      "tightens": false,
      "rutDepth": 0.42,
      "forest": 0.44
    },
    {
      "type": "curve",
      "length": 330,
      "turn": -36.3,
      "dy": -2.7,
      "width": 10.72,
      "tightens": false,
      "valley": 1,
      "rutDepth": 0.4,
      "forest": 0.37
    },
    {
      "type": "compound",
      "length": 412,
      "dy": -5.3,
      "parts": [
        {
          "frac": 0.48,
          "turn": 41.3,
          "width": 10.39
        },
        {
          "frac": 0.52,
          "turn": -38.5,
          "width": 10.39,
          "tightens": false
        }
      ],
      "rutDepth": 0.43,
      "forest": 0.29
    },
    {
      "type": "curve",
      "length": 231,
      "turn": -45.0,
      "dy": -4.3,
      "width": 10.66,
      "tightens": false,
      "rutDepth": 0.42,
      "forest": 0.41
    },
    {
      "type": "curve",
      "length": 279,
      "turn": 45.2,
      "dy": -3.8,
      "width": 10.19,
      "tightens": false,
      "rutDepth": 0.38,
      "forest": 0.34
    },
    {
      "type": "straight",
      "length": 260,
      "turn": -10.5,
      "dy": -5.3,
      "wander": 1.3,
      "width": 10.71,
      "valley": 1,
      "rutDepth": 0.46,
      "forest": 0.41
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
      "type": "real_hairpin",
      "length": 230,
      "angle": 112,
      "side": 1,
      "dy": 2.2,
      "width": 10.23,
      "apexWiden": 2.2,
      "rutDepth": 0.47,
      "forest": 0.25
    },
    {
      "type": "straight",
      "length": 190,
      "turn": 0,
      "dy": 1.6,
      "wander": 0.8,
      "width": 10.53,
      "rutDepth": 0.42,
      "forest": 0.25
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 112,
      "side": -1,
      "dy": 2.2,
      "width": 10.23,
      "apexWiden": 2.2,
      "rutDepth": 0.43,
      "forest": 0.25
    },
    {
      "type": "compound",
      "length": 444,
      "dy": -3.3,
      "parts": [
        {
          "frac": 0.48,
          "turn": -42.1,
          "width": 10.46
        },
        {
          "frac": 0.52,
          "turn": 36.9,
          "width": 10.46,
          "tightens": false
        }
      ],
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.39,
      "forest": 0.44
    },
    {
      "type": "jump",
      "length": 245,
      "turn": 4,
      "dy": -1.6,
      "crest": 5.5,
      "width": 10.31,
      "rutDepth": 0.43,
      "forest": 0.37
    },
    {
      "type": "straight",
      "length": 287,
      "turn": 10.5,
      "dy": -3.4,
      "wander": 1.3,
      "width": 10.54,
      "rutDepth": 0.42,
      "forest": 0.5
    },
    {
      "type": "curve",
      "length": 232,
      "turn": -35.8,
      "dy": -0.3,
      "width": 10.23,
      "tightens": false,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.44,
      "forest": 0.39
    },
    {
      "type": "s_bends",
      "length": 346,
      "turn": -23.8,
      "amp": 27,
      "cycles": 2,
      "dy": 0.5,
      "width": 10.79,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.41,
      "forest": 0.45
    },
    {
      "type": "curve",
      "length": 259,
      "turn": 50.0,
      "dy": 1.3,
      "width": 10.62,
      "tightens": false,
      "rutDepth": 0.42,
      "forest": 0.48
    },
    {
      "type": "s_bends",
      "length": 406,
      "turn": 11.0,
      "amp": 31,
      "cycles": 2,
      "dy": 1.1,
      "width": 10.42,
      "rutDepth": 0.44,
      "forest": 0.28
    },
    {
      "type": "bridge",
      "length": 110,
      "dy": 0,
      "width": 8.6,
      "style": "hanging_stone",
      "name": "PUENTE COLGANTE EL CÓNDOR",
      "forest": 0.25
    },
    {
      "type": "jump",
      "length": 233,
      "turn": 4,
      "dy": 5.3,
      "crest": 5.6,
      "width": 10.46,
      "valley": -1,
      "rutDepth": 0.42,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 332,
      "turn": -38.7,
      "dy": 3.7,
      "width": 10.42,
      "tightens": true,
      "rutDepth": 0.46,
      "forest": 0.28
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 114,
      "side": 1,
      "dy": 2.2,
      "width": 9.89,
      "apexWiden": 2.2,
      "rockCut": 1,
      "rutDepth": 0.44,
      "forest": 0.33
    },
    {
      "type": "straight",
      "length": 190,
      "turn": 0,
      "dy": 1.6,
      "wander": 0.8,
      "width": 10.19,
      "rockCut": 1,
      "rutDepth": 0.38,
      "forest": 0.33
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 114,
      "side": -1,
      "dy": 2.2,
      "width": 9.89,
      "apexWiden": 2.2,
      "rockCut": 1,
      "rutDepth": 0.44,
      "forest": 0.33
    },
    {
      "type": "s_bends",
      "length": 342,
      "turn": 15.8,
      "amp": 33,
      "cycles": 2,
      "dy": 6.8,
      "width": 10.81,
      "rutDepth": 0.44,
      "forest": 0.46
    },
    {
      "type": "jump",
      "length": 239,
      "turn": 4,
      "dy": 3.1,
      "crest": 4.2,
      "width": 10.81,
      "rutDepth": 0.41,
      "forest": 0.48
    },
    {
      "type": "jump",
      "length": 202,
      "turn": -4,
      "dy": 4.7,
      "crest": 5.0,
      "width": 10.43,
      "valley": 1,
      "rutDepth": 0.46,
      "forest": 0.27
    },
    {
      "type": "curve",
      "length": 263,
      "turn": 38.1,
      "dy": 2.4,
      "width": 10.82,
      "tightens": false,
      "rutDepth": 0.44,
      "forest": 0.42
    },
    {
      "type": "straight",
      "length": 315,
      "turn": -9.8,
      "dy": 2.6,
      "wander": 1.3,
      "width": 10.75,
      "rutDepth": 0.46,
      "forest": 0.45
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.5,
      "width": 10.5,
      "forest": 0.38
    }
  ]
});
}
