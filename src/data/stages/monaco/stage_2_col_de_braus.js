/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_2_col_de_braus.js
   PARTE 5 — ESPAÑA & MONTE CARLO RECONSTRUIDOS
   (Asfalto peraltado, saltos de rasante, horquillas alpinas,
    hielo negro progresivo y atmósfera Col de Turini a full)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss2",
  "country": "monaco",
  "code": "MC // SS2",
  "name": "COL DE BRAUS ICE PASS",
  "subtitle": "4.3 km Puerto alpino helado • 4 horquillas, 2 saltos, túnel Sospel, bengalas y 5 placas de hielo",
  "defaultWeather": "sunset",
  "baseHalfWidth": 3.35,
  "icePatches": [
    {
      "u": 0.11,
      "len": 56
    },
    {
      "u": 0.308,
      "len": 58
    },
    {
      "u": 0.534,
      "len": 54
    },
    {
      "u": 0.666,
      "len": 64
    },
    {
      "u": 0.828,
      "len": 52
    }
  ],
  "targetTimes": {
    "gold": 182,
    "silver": 211,
    "bronze": 245
  },
  "seed": 412,
  "segments": [
    {
      "type": "straight",
      "length": 151,
      "turn": 0,
      "dy": 1.4,
      "wander": 1.1,
      "width": 7.03,
      "forest": 0.77,
      "rutDepth": 0.19,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 158,
      "turn": -46,
      "dy": 2.3,
      "width": 6.42,
      "entry": 0.16,
      "exit": 0.23,
      "tightens": true,
      "forest": 0.55,
      "rutDepth": 0.21,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 162,
      "side": 1,
      "turn": 8,
      "dy": 1.4,
      "width": 5.94,
      "forest": 0.57,
      "rutDepth": 0.27,
      "gripVar": 0.87,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 137,
      "turn": 0,
      "dy": -4.0,
      "wander": 0.6,
      "width": 6.16,
      "forest": 0.67,
      "rutDepth": 0.27,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 162,
      "angle": 171,
      "side": 1,
      "dy": 8.3,
      "width": 6.42,
      "apexPos": 0.48,
      "apexWiden": 1.01,
      "camber": 2.9,
      "forest": 0.45,
      "rutDepth": 0.21,
      "gripVar": 0.88,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 166,
      "turn": 0,
      "dy": 5.3,
      "width": 6.53,
      "wander": 0.8,
      "forest": 0.79,
      "rutDepth": 0.22,
      "gripVar": 0.86,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 151,
      "angle": 165,
      "side": -1,
      "dy": 9.6,
      "width": 6.9,
      "apexPos": 0.49,
      "apexWiden": 1.29,
      "camber": 4.1,
      "forest": 0.56,
      "rutDepth": 0.23,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 134,
      "turn": 78,
      "dy": -9.5,
      "width": 6.23,
      "entry": 0.29,
      "exit": 0.25,
      "camber": -1.9,
      "forest": 0.7,
      "rutDepth": 0.26,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "crest",
      "length": 195,
      "turn": -32,
      "dy": -5.3,
      "crest": 3.9,
      "crestPos": 0.44,
      "width": 6.33,
      "forest": 0.39,
      "rutDepth": 0.2,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 379,
      "dy": -10.8,
      "parts": [
        {
          "frac": 0.33,
          "turn": -60,
          "width": 5.97,
          "opens": true
        },
        {
          "frac": 0.31,
          "turn": 64,
          "width": 6.58,
          "tightens": true
        },
        {
          "frac": 0.33,
          "turn": -60,
          "width": 6.6,
          "opens": true
        }
      ],
      "forest": 0.63,
      "rutDepth": 0.23,
      "gripVar": 0.91
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 0,
      "dy": 1.6,
      "name": "TÚNEL ROCA SOSPEL // 185M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 77,
      "dy": -0.1,
      "width": 5.98,
      "entry": 0.25,
      "exit": 0.32,
      "tightens": true,
      "forest": 0.36,
      "rutDepth": 0.26,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 427,
      "dy": -6.1,
      "parts": [
        {
          "frac": 0.32,
          "turn": -59,
          "width": 6.41,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 70,
          "width": 5.86,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -64,
          "width": 6.6,
          "tightens": true,
          "camber": 1.1
        }
      ],
      "forest": 0.35,
      "rutDepth": 0.24,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 157,
      "turn": 64,
      "dy": -7.0,
      "width": 6.23,
      "entry": 0.24,
      "exit": 0.3,
      "camber": -1.4,
      "forest": 0.71,
      "rutDepth": 0.26,
      "gripVar": 0.87,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 126,
      "turn": 0,
      "dy": 4.4,
      "wander": 0.6,
      "width": 6.08,
      "forest": 0.55,
      "rutDepth": 0.24,
      "gripVar": 0.85
    },
    {
      "type": "real_hairpin",
      "length": 164,
      "angle": 175,
      "side": -1,
      "dy": 7.9,
      "width": 6.95,
      "apexPos": 0.54,
      "apexWiden": 1.39,
      "camber": -3.1,
      "forest": 0.53,
      "rutDepth": 0.22,
      "gripVar": 0.87,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 135,
      "turn": 15,
      "dy": 9.3,
      "width": 6.65,
      "wander": 0,
      "forest": 0.44,
      "rutDepth": 0.19,
      "gripVar": 0.91,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 154,
      "angle": 145,
      "side": 1,
      "dy": 8.0,
      "width": 6.77,
      "apexPos": 0.42,
      "apexWiden": 1.02,
      "camber": -2.2,
      "forest": 0.63,
      "rutDepth": 0.18,
      "gripVar": 0.87,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 427,
      "dy": -6.8,
      "parts": [
        {
          "frac": 0.29,
          "turn": -73,
          "width": 6.16,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 52,
          "width": 6.13
        },
        {
          "frac": 0.38,
          "turn": -52,
          "width": 6.76
        }
      ],
      "forest": 0.56,
      "rutDepth": 0.17,
      "gripVar": 0.84,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 161,
      "turn": 7,
      "dy": 5.9,
      "wander": 1.3,
      "width": 6.5,
      "forest": 0.38,
      "rutDepth": 0.2,
      "gripVar": 0.84,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 126,
      "turn": 72,
      "dy": 6.2,
      "width": 6.83,
      "entry": 0.26,
      "exit": 0.2,
      "forest": 0.7,
      "rutDepth": 0.22
    },
    {
      "type": "curve",
      "length": 166,
      "turn": -31.4,
      "dy": 0.8,
      "width": 6.11,
      "wander": 0,
      "forest": 0.38,
      "rutDepth": 0.18,
      "gripVar": 0.88,
      "rockCut": -1,
      "valley": 1
    }
  ]
});
}
