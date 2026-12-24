/* ==========================================================
   03_PAISES_Y_TRAMOS/08_usa_bosques/tramo_1_pine_valley.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "us_ss1",
  "country": "usa",
  "code": "US // SS1",
  "name": "PINE VALLEY",
  "subtitle": "4.9 km EE.UU. • Bosque profundo de pinos ponderosa en las Rocosas, grava veloz, saltos, puente y vado • Desfiladeros rocosos tipo Colorado (Rocosas) y puentes de madera",
  "defaultWeather": "day",
  "surface": "gravel",
  "deepForest": true,
  "biome": "usa_pine_forest",
  "baseHalfWidth": 5.2,
  "fords": [
    {
      "u": 0.46,
      "len": 24,
      "name": "VADO PINE VALLEY CREEK"
    }
  ],
  "targetTimes": {
    "gold": 158,
    "silver": 182,
    "bronze": 212
  },
  "seed": 811,
  "segments": [
    {
      "type": "straight",
      "length": 230,
      "turn": 8,
      "dy": 3.0,
      "wander": 2.2,
      "width": 10.8,
      "crest": 3.8,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 320,
      "turn": 44,
      "dy": 3.4,
      "width": 10.2,
      "tightens": true,
      "camber": -3.0,
      "forest": 2.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -14,
      "dy": 2.6,
      "width": 10.4,
      "crest": 5.8,
      "crestPos": 0.46,
      "forest": 2.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -3.0,
      "forest": 2.6,
      "undulation": 0.64,
      "parts": [
        {
          "frac": 0.34,
          "turn": -38,
          "width": 10.2
        },
        {
          "frac": 0.32,
          "turn": 36,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 10.4,
          "opens": true
        }
      ],
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 30,
      "dy": -2.6,
      "width": 10.2,
      "dip": 2.4,
      "dipPos": 0.5,
      "rutDepth": 0.54,
      "forest": 2.5
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE TRONCOS PINE VALLEY",
      "style": "covered_timber",
      "accentColor": 6175778
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": -1,
      "dy": 3.2,
      "width": 9.8,
      "apexPos": 0.5,
      "apexWiden": 2.1,
      "forest": 2.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 330,
      "turn": 16,
      "dy": 2.8,
      "width": 10.4,
      "crest": 6.0,
      "crestPos": 0.48,
      "forest": 2.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -46,
      "dy": -2.8,
      "width": 10.0,
      "camber": 3.2,
      "forest": 2.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 500,
      "dy": -3.2,
      "forest": 2.6,
      "undulation": 0.66,
      "parts": [
        {
          "frac": 0.35,
          "turn": 40,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -36,
          "width": 10.2
        },
        {
          "frac": 0.34,
          "turn": 28,
          "width": 10.6,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -12,
      "dy": -2.4,
      "width": 10.4,
      "crest": 5.4,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 34,
      "dy": -1.8,
      "width": 10.4,
      "opens": true,
      "forest": 2.5
    },
    {
      "type": "straight",
      "length": 260,
      "turn": -4,
      "dy": -1.0,
      "wander": 1.8,
      "width": 10.8,
      "forest": 2.4
    }
  ]
});
}
