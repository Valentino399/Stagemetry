/* ==========================================================
   03_PAISES_Y_TRAMOS/08_usa_bosques/tramo_2_wood_cove.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "us_ss2",
  "country": "usa",
  "code": "US // SS2",
  "name": "WOOD COVE",
  "subtitle": "4.7 km EE.UU. • Bosque cerrado de pinos y abetos al atardecer, rocas con musgo, puente y vado de montaña • Desfiladeros rocosos tipo Colorado (Rocosas) y puentes de madera",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "deepForest": true,
  "biome": "usa_pine_forest",
  "baseHalfWidth": 5.15,
  "fords": [
    {
      "u": 0.68,
      "len": 22,
      "name": "VADO ARROYO WOOD COVE"
    }
  ],
  "targetTimes": {
    "gold": 154,
    "silver": 178,
    "bronze": 207
  },
  "seed": 812,
  "segments": [
    {
      "type": "straight",
      "length": 215,
      "turn": -6,
      "dy": 2.4,
      "wander": 2.0,
      "width": 10.6,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -48,
      "dy": 3.2,
      "width": 10.0,
      "tightens": true,
      "camber": 3.0,
      "forest": 2.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 14,
      "dy": 2.6,
      "width": 10.2,
      "crest": 5.4,
      "crestPos": 0.48,
      "forest": 2.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -2.8,
      "forest": 2.6,
      "undulation": 0.62,
      "parts": [
        {
          "frac": 0.34,
          "turn": 42,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -36,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": 30,
          "width": 10.4,
          "opens": true
        }
      ],
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": 1,
      "dy": 3.4,
      "width": 9.6,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "forest": 2.6
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE MADERA WOOD COVE",
      "style": "hanging_steel",
      "accentColor": 8141602
    },
    {
      "type": "curve",
      "length": 315,
      "turn": -44,
      "dy": -2.6,
      "width": 10.0,
      "camber": 3.2,
      "forest": 2.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 16,
      "dy": 2.4,
      "width": 10.4,
      "crest": 5.8,
      "crestPos": 0.46,
      "forest": 2.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -3.0,
      "forest": 2.6,
      "undulation": 0.64,
      "parts": [
        {
          "frac": 0.35,
          "turn": -40,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 36,
          "width": 10.2
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 10.4,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 36,
      "dy": -2.4,
      "width": 10.2,
      "dip": 2.3,
      "dipPos": 0.5,
      "rutDepth": 0.56,
      "forest": 2.5,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 305,
      "turn": -10,
      "dy": -2.0,
      "width": 10.4,
      "crest": 5.2,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 290,
      "turn": 30,
      "dy": -1.6,
      "width": 10.4,
      "opens": true,
      "forest": 2.5
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.8,
      "width": 10.6,
      "forest": 2.4
    }
  ]
});
}
