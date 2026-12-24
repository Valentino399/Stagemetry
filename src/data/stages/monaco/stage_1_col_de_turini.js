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
  "baseHalfWidth": 4.85,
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
    "gold": 166,
    "silver": 192,
    "bronze": 224
  },
  "seed": 411,
  "segments": [
    {
      "type": "straight",
      "length": 165,
      "turn": 8,
      "dy": 4.0,
      "wander": 1.8,
      "width": 9.8,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.5
    },
    {
      "type": "compound",
      "length": 370,
      "dy": 8.0,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.5,
      "undulation": 0.3,
      "parts": [
        {
          "frac": 0.36,
          "turn": 30,
          "width": 9.4,
          "tightens": true,
          "camber": -3.2
        },
        {
          "frac": 0.28,
          "turn": -22,
          "width": 9.2
        },
        {
          "frac": 0.36,
          "turn": 28,
          "width": 8.9,
          "tightens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 126,
      "side": -1,
      "dy": 7.2,
      "width": 8.6,
      "apexPos": 0.44,
      "apexWiden": 2.1,
      "camber": 4.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 270,
      "turn": 16,
      "dy": 6.4,
      "width": 9.4,
      "crest": 3.8,
      "crestPos": 0.48,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.6
    },
    {
      "type": "real_hairpin",
      "length": 250,
      "angle": 132,
      "side": 1,
      "dy": 7.4,
      "width": 8.6,
      "apexPos": 0.54,
      "apexWiden": 2.1,
      "camber": -4.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 115,
      "turn": 6,
      "dy": 2.0,
      "wander": 1.2,
      "width": 9.0,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 12,
      "dy": 2.4,
      "name": "GALERÍA COL DE TURINI // 175M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "compound",
      "length": 460,
      "dy": 5.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.7,
      "undulation": 0.32,
      "parts": [
        {
          "frac": 0.32,
          "turn": -34,
          "width": 9.2,
          "tightens": true,
          "gripVar": 0.92
        },
        {
          "frac": 0.34,
          "turn": 26,
          "width": 9.4
        },
        {
          "frac": 0.34,
          "turn": -26,
          "width": 8.8,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 124,
      "side": -1,
      "dy": 3.4,
      "width": 8.5,
      "apexPos": 0.44,
      "apexWiden": 2.2,
      "camber": 4.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 285,
      "turn": 18,
      "dy": -3.0,
      "width": 9.4,
      "crest": 4.4,
      "crestPos": 0.45,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 250,
      "angle": 128,
      "side": 1,
      "dy": -5.8,
      "width": 8.6,
      "apexPos": 0.55,
      "apexWiden": 2.0,
      "camber": -4.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 455,
      "dy": -7.8,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.6,
      "parts": [
        {
          "frac": 0.34,
          "turn": -32,
          "width": 9.2,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 24,
          "width": 9.4
        },
        {
          "frac": 0.34,
          "turn": -24,
          "width": 9.0,
          "opens": true
        }
      ]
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
      "type": "real_hairpin",
      "length": 245,
      "angle": 120,
      "side": -1,
      "dy": -6.2,
      "width": 8.6,
      "apexPos": 0.46,
      "apexWiden": 2.0,
      "camber": 4.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 455,
      "dy": -7.0,
      "valley": 1,
      "rockCut": -1,
      "parts": [
        {
          "frac": 0.36,
          "turn": 32,
          "width": 9.4,
          "opens": true
        },
        {
          "frac": 0.3,
          "turn": -22,
          "width": 9.2
        },
        {
          "frac": 0.34,
          "turn": 24,
          "width": 9.6,
          "tightens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 375,
      "turn": 16,
      "dy": -4.4,
      "width": 10.0,
      "opens": true,
      "forest": 1.5
    }
  ]
});
}
