/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_5_koikkala.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss5",
  "country": "finland",
  "code": "FI // SS5",
  "name": "KOIKKALA",
  "subtitle": "4.8 km Finlandia • Bosque cerrado de abetos y abedules, grandes saltos, lagos nórdicos junto a la pista, puente de madera y vado",
  "defaultWeather": "day",
  "surface": "gravel",
  "deepForest": true,
  "biome": "deep_forest_tunnel",
  "baseHalfWidth": 5.15,
  "fords": [
    {
      "u": 0.62,
      "len": 22,
      "name": "VADO ARROYO KOIKKALA"
    }
  ],
  "targetTimes": {
    "gold": 158,
    "silver": 182,
    "bronze": 212
  },
  "seed": 115,
  "segments": [
    {
      "type": "straight",
      "length": 220,
      "turn": 8,
      "dy": 2.8,
      "wander": 2.2,
      "width": 10.6,
      "crest": 4.2,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -18,
      "dy": 3.2,
      "width": 10.2,
      "crest": 6.4,
      "crestPos": 0.46,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 320,
      "turn": 46,
      "dy": -3.0,
      "width": 9.8,
      "tightens": true,
      "camber": -3.2,
      "forest": 2.6,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 490,
      "dy": 3.4,
      "forest": 2.6,
      "undulation": 0.72,
      "parts": [
        {
          "frac": 0.34,
          "turn": -36,
          "width": 10.0
        },
        {
          "frac": 0.32,
          "turn": 34,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 10.4,
          "opens": true
        }
      ],
      "valley": -1
    },
    {
      "type": "crest",
      "length": 330,
      "turn": 14,
      "dy": 2.6,
      "width": 10.4,
      "crest": 6.8,
      "crestPos": 0.48,
      "forest": 2.5
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE MADERA KOIKKALA",
      "style": "timber_truss",
      "accentColor": 5519394
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -44,
      "dy": -2.8,
      "width": 9.8,
      "camber": 3.4,
      "forest": 2.6
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 118,
      "side": -1,
      "dy": 3.0,
      "width": 9.6,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 16,
      "dy": 2.4,
      "width": 10.4,
      "crest": 6.2,
      "crestPos": 0.5,
      "forest": 2.6,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -34,
      "dy": -2.6,
      "width": 10.0,
      "dip": 2.4,
      "dipPos": 0.5,
      "rutDepth": 0.56,
      "forest": 2.5,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 2.8,
      "forest": 2.6,
      "undulation": 0.68,
      "parts": [
        {
          "frac": 0.35,
          "turn": 40,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -36,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": 26,
          "width": 10.4,
          "opens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -12,
      "dy": -2.2,
      "width": 10.4,
      "crest": 5.8,
      "crestPos": 0.48,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 290,
      "turn": 30,
      "dy": -1.8,
      "width": 10.2,
      "opens": true,
      "forest": 2.4
    },
    {
      "type": "straight",
      "length": 260,
      "turn": -6,
      "dy": -1.0,
      "wander": 1.8,
      "width": 10.8,
      "forest": 2.4
    }
  ]
});
}
