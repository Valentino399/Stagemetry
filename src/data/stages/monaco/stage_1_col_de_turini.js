/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_1_col_de_turini.js
   PARTE 5 — ESPAÑA & MONTE CARLO RECONSTRUIDOS
   (Asfalto peraltado, saltos de rasante, horquillas alpinas,
    hielo negro progresivo y atmósfera Col de Turini a full)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss1",
  "country": "monaco",
  "code": "MC // SS1",
  "name": "COL DE TURINI NIGHT",
  "subtitle": "4.6 km La Nuit du Turini • Bengalas rojas, 5 horquillas, 2 saltos alpinos y 6 placas de hielo",
  "defaultWeather": "night",
  "baseHalfWidth": 3.35,
  "icePatches": [
    {
      "u": 0.108,
      "len": 54
    },
    {
      "u": 0.231,
      "len": 50
    },
    {
      "u": 0.416,
      "len": 64
    },
    {
      "u": 0.56,
      "len": 56
    },
    {
      "u": 0.667,
      "len": 62
    },
    {
      "u": 0.852,
      "len": 56
    }
  ],
  "targetTimes": {
    "gold": 199,
    "silver": 230,
    "bronze": 269
  },
  "seed": 411,
  "segments": [
    {
      "type": "straight",
      "length": 137,
      "turn": 0,
      "dy": 0.9,
      "wander": 1.4,
      "width": 6.51,
      "forest": 0.64,
      "rutDepth": 0.18,
      "gripVar": 0.92,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 154,
      "turn": -46,
      "dy": -2.4,
      "width": 7.16,
      "entry": 0.2,
      "exit": 0.21,
      "forest": 0.4,
      "rutDepth": 0.22
    },
    {
      "type": "straight",
      "length": 177,
      "turn": 7,
      "dy": 4.2,
      "wander": 1.0,
      "width": 6.42,
      "forest": 0.69,
      "rutDepth": 0.27,
      "gripVar": 0.85
    },
    {
      "type": "real_hairpin",
      "length": 166,
      "angle": 160,
      "side": 1,
      "dy": -11.2,
      "width": 7.11,
      "apexPos": 0.49,
      "apexWiden": 0.96,
      "camber": 1.7,
      "forest": 0.69,
      "rutDepth": 0.27,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 164,
      "turn": -8,
      "dy": -6.6,
      "width": 6.51,
      "wander": 0,
      "forest": 0.68,
      "rutDepth": 0.28,
      "gripVar": 0.87,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 167,
      "angle": 145,
      "side": -1,
      "dy": -11.9,
      "width": 7.14,
      "apexPos": 0.41,
      "apexWiden": 1.11,
      "camber": 1.6,
      "forest": 0.48,
      "rutDepth": 0.2,
      "gripVar": 0.84,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 171,
      "turn": 5,
      "dy": -4.1,
      "wander": 1.5,
      "width": 6.7,
      "forest": 0.5,
      "rutDepth": 0.23,
      "gripVar": 0.85,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 266,
      "dy": -10.6,
      "parts": [
        {
          "frac": 0.45,
          "turn": 55,
          "width": 6.54,
          "opens": true
        },
        {
          "frac": 0.45,
          "turn": -63,
          "width": 6.42,
          "opens": true
        }
      ],
      "forest": 0.62,
      "rutDepth": 0.23
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 0,
      "dy": 2.4,
      "name": "GALERÍA COL DE TURINI // 175M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "compound",
      "length": 361,
      "dy": 9.6,
      "parts": [
        {
          "frac": 0.32,
          "turn": 57,
          "width": 6.23,
          "camber": 2.7
        },
        {
          "frac": 0.31,
          "turn": -67,
          "width": 6.75,
          "opens": true
        },
        {
          "frac": 0.38,
          "turn": 75,
          "width": 6.29,
          "tightens": true
        }
      ],
      "forest": 0.33,
      "rutDepth": 0.18,
      "gripVar": 0.85
    },
    {
      "type": "straight",
      "length": 138,
      "turn": 0,
      "dy": 0.2,
      "wander": 0.8,
      "width": 7.15,
      "forest": 0.35,
      "rutDepth": 0.2
    },
    {
      "type": "hairpin",
      "length": 159,
      "angle": 161,
      "side": -1,
      "dy": 9.2,
      "width": 6.95,
      "apexPos": 0.43,
      "apexWiden": 1.39,
      "camber": -0.3,
      "forest": 0.55,
      "rutDepth": 0.21,
      "gripVar": 0.9,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 152,
      "turn": 0,
      "dy": 9.3,
      "width": 6.88,
      "wander": 0.7,
      "forest": 0.71,
      "rutDepth": 0.28
    },
    {
      "type": "real_hairpin",
      "length": 156,
      "angle": 157,
      "side": 1,
      "dy": 6.0,
      "width": 7.17,
      "apexPos": 0.57,
      "apexWiden": 1.11,
      "camber": 4.1,
      "forest": 0.34,
      "rutDepth": 0.24,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 117,
      "turn": -72,
      "dy": 3.2,
      "width": 6.42,
      "entry": 0.19,
      "exit": 0.3,
      "tightens": true,
      "camber": -1.5,
      "forest": 0.33,
      "rutDepth": 0.2,
      "gripVar": 0.91,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 275,
      "amp": 33,
      "cycles": 2,
      "turn": 21,
      "dy": 7.6,
      "width": 5.89,
      "forest": 0.71,
      "rutDepth": 0.18,
      "gripVar": 0.86,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 142,
      "turn": 71,
      "dy": 3.8,
      "width": 6.98,
      "entry": 0.27,
      "exit": 0.3,
      "opens": true,
      "camber": -1.2,
      "forest": 0.4,
      "rutDepth": 0.24,
      "gripVar": 0.9
    },
    {
      "type": "crest",
      "length": 199,
      "turn": -18,
      "dy": -5.6,
      "crest": 4.7,
      "crestPos": 0.52,
      "width": 7.0,
      "forest": 0.75,
      "rutDepth": 0.18,
      "gripVar": 0.95,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 86,
      "turn": 0,
      "dy": 0.0,
      "style": "stone_arch",
      "name": "PUENTE DE PIEDRA ROQUEBILLIÈRE",
      "accentColor": 8159882
    },
    {
      "type": "curve",
      "length": 120,
      "turn": -74,
      "dy": -10.1,
      "width": 6.35,
      "entry": 0.18,
      "exit": 0.26,
      "camber": -1.0,
      "forest": 0.36,
      "rutDepth": 0.28,
      "gripVar": 0.94,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 136,
      "turn": 73,
      "dy": -1.9,
      "width": 5.89,
      "entry": 0.17,
      "exit": 0.27,
      "camber": -0.7,
      "forest": 0.33,
      "rutDepth": 0.22,
      "gripVar": 0.84,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 347,
      "amp": 42,
      "cycles": 3,
      "turn": -15,
      "dy": -1.4,
      "width": 6.41,
      "forest": 0.64,
      "rutDepth": 0.17,
      "gripVar": 0.96
    },
    {
      "type": "compound",
      "length": 276,
      "dy": -3.0,
      "parts": [
        {
          "frac": 0.45,
          "turn": -58,
          "width": 6.7
        },
        {
          "frac": 0.53,
          "turn": 72,
          "width": 6.86
        }
      ],
      "forest": 0.39,
      "rutDepth": 0.21
    },
    {
      "type": "curve",
      "length": 173,
      "turn": -22.1,
      "dy": -0.8,
      "width": 6.09,
      "wander": 0,
      "forest": 0.3,
      "rutDepth": 0.22,
      "gripVar": 0.91,
      "rockCut": 1
    }
  ]
});
}
