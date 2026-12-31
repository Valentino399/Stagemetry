/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_1_cataluna.js
   PARTE 5 — ESPAÑA & MONTE CARLO RECONSTRUIDOS
   (Asfalto peraltado, saltos de rasante, horquillas alpinas,
    hielo negro progresivo y atmósfera Col de Turini a full)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss1",
  "country": "spain",
  "code": "ES // SS1",
  "name": "CATALUNYA GRAND PASS",
  "subtitle": "4.7 km Asfalto mediterráneo • Curvas peraltadas, 2 saltos, viaducto Priorat y 2 túneles",
  "defaultWeather": "day",
  "baseHalfWidth": 3.85,
  "fords": [
    {
      "u": 0.56,
      "len": 20,
      "name": "TORRENTE PRIORAT"
    },
    {
      "u": 0.875,
      "len": 22,
      "name": "VADO MONTSERRAT"
    }
  ],
  "targetTimes": {
    "gold": 170,
    "silver": 195,
    "bronze": 228
  },
  "seed": 211,
  "segments": [
    {
      "type": "straight",
      "length": 176,
      "turn": 0,
      "dy": -0.9,
      "wander": 1.1,
      "width": 7.25,
      "forest": 0.62,
      "rutDepth": 0.14,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 441,
      "dy": -8.4,
      "parts": [
        {
          "frac": 0.29,
          "turn": -46,
          "width": 7.28
        },
        {
          "frac": 0.35,
          "turn": 68,
          "width": 7.04,
          "tightens": true
        },
        {
          "frac": 0.35,
          "turn": -64,
          "width": 6.89,
          "opens": true
        }
      ],
      "forest": 1.12,
      "rutDepth": 0.21,
      "gripVar": 0.98
    },
    {
      "type": "chicane",
      "length": 150,
      "side": 1,
      "turn": 6,
      "dy": -1.1,
      "width": 7.08,
      "forest": 0.92,
      "rutDepth": 0.16
    },
    {
      "type": "curve",
      "length": 143,
      "turn": 74,
      "dy": 4.2,
      "width": 8.18,
      "entry": 0.25,
      "exit": 0.25,
      "tightens": true,
      "camber": -3.3,
      "forest": 0.87,
      "rutDepth": 0.16,
      "gripVar": 0.96
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 0,
      "dy": 2.6,
      "name": "GALERÍA COLL DE LILLA // 185M",
      "style": "avalanche_gallery",
      "openSide": 1
    },
    {
      "type": "curve",
      "length": 159,
      "turn": -84,
      "dy": -4.4,
      "width": 6.84,
      "entry": 0.19,
      "exit": 0.28,
      "forest": 0.9,
      "rutDepth": 0.21,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 125,
      "turn": 78,
      "dy": 3.3,
      "width": 8.23,
      "entry": 0.27,
      "exit": 0.2,
      "opens": true,
      "forest": 1.18,
      "rutDepth": 0.23,
      "gripVar": 0.98
    },
    {
      "type": "crest",
      "length": 201,
      "turn": -40,
      "dy": -4.1,
      "crest": 4.9,
      "crestPos": 0.53,
      "width": 7.37,
      "forest": 0.64,
      "rutDepth": 0.24,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 268,
      "dy": 0.4,
      "parts": [
        {
          "frac": 0.54,
          "turn": 54,
          "width": 7.95,
          "tightens": true,
          "camber": 0.5
        },
        {
          "frac": 0.52,
          "turn": -64,
          "width": 7.97,
          "tightens": true
        }
      ],
      "forest": 1.05,
      "rutDepth": 0.2
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "VIADUCTO PRIORAT",
      "style": "stone_arch",
      "accentColor": 10260088
    },
    {
      "type": "crest",
      "length": 233,
      "turn": -28.0,
      "dy": 4.7,
      "crest": 6.0,
      "crestPos": 0.43,
      "width": 7.41,
      "forest": 0.62,
      "rutDepth": 0.17,
      "gripVar": 0.95,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 312,
      "dy": 0.1,
      "parts": [
        {
          "frac": 0.49,
          "turn": 74,
          "width": 6.83,
          "tightens": true,
          "camber": -0.1
        },
        {
          "frac": 0.52,
          "turn": -70,
          "width": 8.15,
          "opens": true,
          "camber": -1.6
        }
      ],
      "forest": 0.93,
      "rutDepth": 0.18,
      "gripVar": 0.97,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 147,
      "turn": 0,
      "dy": -1.9,
      "wander": 0.5,
      "width": 8.04,
      "forest": 1.03,
      "rutDepth": 0.21,
      "gripVar": 0.96,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 171,
      "side": 1,
      "dy": -6.0,
      "width": 6.96,
      "apexPos": 0.49,
      "apexWiden": 1.37,
      "camber": -2.2,
      "forest": 1.07,
      "rutDepth": 0.2,
      "gripVar": 0.97,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 134,
      "turn": 0,
      "dy": -6.9,
      "width": 6.92,
      "wander": 0.9,
      "forest": 1.09,
      "rutDepth": 0.2,
      "gripVar": 0.99
    },
    {
      "type": "real_hairpin",
      "length": 151,
      "angle": 165,
      "side": -1,
      "dy": -8.0,
      "width": 7.1,
      "apexPos": 0.45,
      "apexWiden": 1.12,
      "camber": -1.3,
      "forest": 0.79,
      "rutDepth": 0.19,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 68,
      "dy": 8.9,
      "width": 7.03,
      "entry": 0.21,
      "exit": 0.29,
      "opens": true,
      "camber": 3.8,
      "forest": 1.03,
      "rutDepth": 0.16,
      "rockCut": -1
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": 0,
      "dy": -3.6,
      "name": "TÚNEL ROCA MONTSERRAT // 195M",
      "style": "raw_rock",
      "rockTone": "warm"
    },
    {
      "type": "curve",
      "length": 146,
      "turn": -78,
      "dy": -6.3,
      "width": 7.9,
      "entry": 0.19,
      "exit": 0.2,
      "forest": 0.91,
      "rutDepth": 0.15,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 151,
      "turn": 88,
      "dy": -2.4,
      "width": 7.14,
      "entry": 0.26,
      "exit": 0.19,
      "tightens": true,
      "camber": 4.0,
      "forest": 0.65,
      "rutDepth": 0.17,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 170,
      "turn": -88,
      "dy": -0.5,
      "width": 7.73,
      "entry": 0.24,
      "exit": 0.25,
      "camber": -0.9,
      "forest": 0.65,
      "rutDepth": 0.22,
      "gripVar": 0.94,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 128,
      "turn": 89,
      "dy": 1.9,
      "width": 7.28,
      "entry": 0.18,
      "exit": 0.18,
      "tightens": true,
      "camber": -2.1,
      "forest": 0.68,
      "rutDepth": 0.21
    },
    {
      "type": "compound",
      "length": 299,
      "dy": -1.4,
      "parts": [
        {
          "frac": 0.51,
          "turn": -78,
          "width": 7.33,
          "tightens": true,
          "camber": 3.5
        },
        {
          "frac": 0.5,
          "turn": 76,
          "width": 7.4,
          "camber": 3.2
        }
      ],
      "forest": 0.98,
      "rutDepth": 0.18,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 238,
      "turn": -34.9,
      "dy": 1.4,
      "width": 7.29,
      "wander": 0,
      "forest": 0.78,
      "rutDepth": 0.22,
      "gripVar": 0.97
    }
  ]
});
}
