/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_3_el_montmell.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss3",
  "country": "spain",
  "code": "ES // SS3",
  "name": "EL MONTMELL FAST",
  "subtitle": "4.9 km Asfalto ancho de enlazadas rápidas • Curvas peraltadas de 5ta, túnel del Penedès y viaducto",
  "defaultWeather": "day",
  "baseHalfWidth": 3.85,
  "targetTimes": {
    "gold": 168,
    "silver": 193,
    "bronze": 224
  },
  "seed": 313,
  "segments": [
    {
      "type": "straight",
      "length": 151,
      "turn": 0,
      "dy": -0.0,
      "wander": 0.8,
      "width": 8.05,
      "forest": 0.8,
      "rutDepth": 0.19
    },
    {
      "type": "compound",
      "length": 289,
      "dy": -5.1,
      "parts": [
        {
          "frac": 0.48,
          "turn": -46,
          "width": 7.21,
          "tightens": true,
          "camber": 2.8
        },
        {
          "frac": 0.49,
          "turn": 63,
          "width": 7.18
        }
      ],
      "forest": 1.11,
      "rutDepth": 0.18,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 162,
      "turn": -63,
      "dy": -4.6,
      "width": 7.67,
      "entry": 0.17,
      "exit": 0.26,
      "forest": 0.51,
      "rutDepth": 0.19,
      "gripVar": 0.98
    },
    {
      "type": "crest",
      "length": 203,
      "turn": 21,
      "dy": 1.8,
      "crest": 4.5,
      "crestPos": 0.52,
      "width": 7.12,
      "forest": 0.82,
      "rutDepth": 0.17,
      "gripVar": 1.0,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 449,
      "dy": 8.1,
      "parts": [
        {
          "frac": 0.37,
          "turn": 71,
          "width": 7.26,
          "camber": -1.7
        },
        {
          "frac": 0.35,
          "turn": -78,
          "width": 7.38
        },
        {
          "frac": 0.3,
          "turn": 54,
          "width": 7.26,
          "opens": true,
          "camber": -2.0
        }
      ],
      "forest": 1.15,
      "rutDepth": 0.2,
      "gripVar": 0.97
    },
    {
      "type": "jump",
      "length": 224,
      "turn": -7,
      "dy": 0.5,
      "crest": 4.7,
      "crestPos": 0.43,
      "width": 7.46,
      "forest": 0.52,
      "rutDepth": 0.24
    },
    {
      "type": "straight",
      "length": 151,
      "turn": 7,
      "dy": 4.3,
      "wander": 0.9,
      "width": 7.71,
      "forest": 0.89,
      "rutDepth": 0.14,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 145,
      "turn": -68,
      "dy": -0.5,
      "width": 7.94,
      "entry": 0.18,
      "exit": 0.32,
      "camber": -2.3,
      "forest": 1.12,
      "rutDepth": 0.22
    },
    {
      "type": "tunnel",
      "length": 190,
      "turn": 0,
      "dy": 1.2,
      "name": "TÚNEL ROCA EL MONTMELL // 190M",
      "style": "raw_rock",
      "rockTone": "dark"
    },
    {
      "type": "crest",
      "length": 209,
      "turn": 26,
      "dy": 1.8,
      "crest": 4.2,
      "crestPos": 0.5,
      "width": 6.88,
      "forest": 0.77,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 162,
      "turn": 66,
      "dy": -5.3,
      "width": 7.64,
      "entry": 0.19,
      "exit": 0.28,
      "tightens": true,
      "forest": 1.03,
      "rutDepth": 0.23
    },
    {
      "type": "curve",
      "length": 125,
      "turn": -68,
      "dy": -0.5,
      "width": 7.03,
      "entry": 0.29,
      "exit": 0.31,
      "tightens": true,
      "camber": 2.3,
      "forest": 0.95,
      "rutDepth": 0.14,
      "gripVar": 0.98
    },
    {
      "type": "compound",
      "length": 291,
      "dy": -0.5,
      "parts": [
        {
          "frac": 0.47,
          "turn": 63,
          "width": 8.14,
          "tightens": true
        },
        {
          "frac": 0.53,
          "turn": -56,
          "width": 8.28
        }
      ],
      "forest": 0.66,
      "rutDepth": 0.22,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 112,
      "turn": 0,
      "dy": 0.0,
      "name": "VIADUCTO DEL PENEDÈS",
      "style": "cable_stayed",
      "accentColor": 14410474
    },
    {
      "type": "curve",
      "length": 137,
      "turn": 61,
      "dy": -4.3,
      "width": 8.0,
      "entry": 0.24,
      "exit": 0.32,
      "opens": true,
      "forest": 0.87,
      "rutDepth": 0.19
    },
    {
      "type": "compound",
      "length": 295,
      "dy": -0.6,
      "parts": [
        {
          "frac": 0.54,
          "turn": -55,
          "width": 7.94,
          "tightens": true,
          "camber": 0.9
        },
        {
          "frac": 0.5,
          "turn": 51,
          "width": 8.24,
          "camber": -3.3
        }
      ],
      "forest": 0.51,
      "rutDepth": 0.23
    },
    {
      "type": "curve",
      "length": 120,
      "turn": -84,
      "dy": 4.4,
      "width": 7.93,
      "entry": 0.23,
      "exit": 0.24,
      "tightens": true,
      "camber": 0.7,
      "forest": 1.17,
      "rutDepth": 0.2,
      "gripVar": 0.97
    },
    {
      "type": "straight",
      "length": 154,
      "turn": 0,
      "dy": -0.8,
      "wander": 0.5,
      "width": 7.69,
      "forest": 0.68,
      "rutDepth": 0.18
    },
    {
      "type": "hairpin",
      "length": 169,
      "angle": 152,
      "side": 1,
      "dy": 6.6,
      "width": 6.45,
      "apexPos": 0.5,
      "apexWiden": 1.3,
      "camber": -0.4,
      "forest": 1.05,
      "rutDepth": 0.19,
      "gripVar": 0.97,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -16,
      "dy": 6.0,
      "width": 7.47,
      "wander": 0,
      "forest": 0.79,
      "rutDepth": 0.17,
      "gripVar": 0.94,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 174,
      "angle": 145,
      "side": -1,
      "dy": 6.8,
      "width": 6.94,
      "apexPos": 0.58,
      "apexWiden": 1.05,
      "camber": 3.7,
      "forest": 1.09,
      "rutDepth": 0.15,
      "gripVar": 0.95,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 146,
      "turn": 94,
      "dy": -7.3,
      "width": 7.42,
      "entry": 0.25,
      "exit": 0.19,
      "forest": 0.59,
      "rutDepth": 0.16,
      "gripVar": 0.98
    },
    {
      "type": "compound",
      "length": 381,
      "dy": -8.9,
      "parts": [
        {
          "frac": 0.32,
          "turn": -58,
          "width": 7.81,
          "camber": -0.2
        },
        {
          "frac": 0.29,
          "turn": 61,
          "width": 8.11,
          "tightens": true,
          "camber": -2.2
        },
        {
          "frac": 0.32,
          "turn": -69,
          "width": 8.17,
          "tightens": true,
          "camber": 1.1
        }
      ],
      "forest": 1.08,
      "rutDepth": 0.16
    },
    {
      "type": "curve",
      "length": 162,
      "turn": 19.6,
      "dy": -0.1,
      "width": 7.45,
      "wander": 0,
      "forest": 0.78,
      "rutDepth": 0.16
    }
  ]
});
}
