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
  "baseHalfWidth": 4.75,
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
    "gold": 152,
    "silver": 176,
    "bronze": 204
  },
  "seed": 412,
  "segments": [
    {
      "type": "straight",
      "length": 170,
      "turn": -8,
      "dy": 3.6,
      "wander": 1.6,
      "width": 9.6,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.5
    },
    {
      "type": "curve",
      "length": 360,
      "turn": -34,
      "dy": 8.0,
      "width": 9.4,
      "tightens": true,
      "camber": 3.8,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.5
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 126,
      "side": 1,
      "dy": 7.6,
      "width": 8.4,
      "apexPos": 0.46,
      "apexWiden": 2.1,
      "camber": -4.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 265,
      "turn": 14,
      "dy": 5.4,
      "width": 9.2,
      "crest": 3.8,
      "crestPos": 0.46,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 440,
      "dy": 6.8,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.3,
      "parts": [
        {
          "frac": 0.34,
          "turn": 34,
          "width": 9.2,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -24,
          "width": 9.0
        },
        {
          "frac": 0.34,
          "turn": 28,
          "width": 8.8,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 130,
      "side": -1,
      "dy": 6.8,
      "width": 8.4,
      "apexPos": 0.54,
      "apexWiden": 2.2,
      "camber": 4.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 110,
      "turn": -6,
      "dy": 1.4,
      "wander": 1.2,
      "width": 8.8,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": -12,
      "dy": 1.6,
      "name": "TÚNEL ROCA SOSPEL // 185M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "crest",
      "length": 275,
      "turn": 16,
      "dy": -3.8,
      "width": 9.2,
      "crest": 4.2,
      "crestPos": 0.48,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 124,
      "side": 1,
      "dy": -6.8,
      "width": 8.5,
      "apexPos": 0.45,
      "apexWiden": 2.0,
      "camber": -4.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 485,
      "dy": -8.2,
      "valley": 1,
      "rockCut": -1,
      "parts": [
        {
          "frac": 0.36,
          "turn": -36,
          "width": 9.0,
          "tightens": true,
          "gripVar": 0.92
        },
        {
          "frac": 0.3,
          "turn": 26,
          "width": 9.2
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 9.0,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 122,
      "side": -1,
      "dy": -6.2,
      "width": 8.4,
      "apexPos": 0.52,
      "apexWiden": 2.0,
      "camber": 4.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 485,
      "dy": -5.4,
      "valley": 1,
      "rockCut": -1,
      "parts": [
        {
          "frac": 0.45,
          "turn": 28,
          "width": 9.4,
          "opens": true
        },
        {
          "frac": 0.55,
          "turn": -22,
          "width": 9.6
        }
      ]
    },
    {
      "type": "curve",
      "length": 395,
      "turn": -14,
      "dy": -3.4,
      "width": 9.8,
      "opens": true
    }
  ]
});
}
