/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_6_myhinpaa_bosque.js
   STAGEMETRY v5.16 — TRAMO REAL (CIUDAD / BOSQUE PROFUNDO)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss6",
  "country": "finland",
  "code": "FI // SS6",
  "name": "MYHINPÄÄ DEEP FOREST",
  "subtitle": "4.7 km Túnel de bosque cerrado • Abetos y abedules gigantes al borde de la pista, rasantes, lagos nórdicos junto al camino, 2 vados y puente",
  "defaultWeather": "day",
  "surface": "gravel",
  "deepForest": true,
  "biome": "deep_forest_tunnel",
  "baseHalfWidth": 5.05,
  "fords": [
    {
      "u": 0.34,
      "len": 24,
      "name": "VADO BOSQUE MYHINPÄÄ"
    },
    {
      "u": 0.76,
      "len": 22,
      "name": "VADO ARROYO KONNEVESI"
    }
  ],
  "targetTimes": {
    "gold": 156,
    "silver": 180,
    "bronze": 208
  },
  "seed": 116,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": -8,
      "dy": 2.6,
      "wander": 2.2,
      "width": 10.4,
      "crest": 3.8,
      "crestPos": 0.52,
      "forest": 2.4
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 16,
      "dy": 3.0,
      "width": 10.2,
      "crest": 5.8,
      "crestPos": 0.46,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -44,
      "dy": -3.2,
      "width": 9.8,
      "tightens": true,
      "camber": 3.2,
      "forest": 2.6,
      "valley": -1
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 3.4,
      "forest": 2.6,
      "undulation": 0.68,
      "parts": [
        {
          "frac": 0.34,
          "turn": 36,
          "width": 10.0
        },
        {
          "frac": 0.32,
          "turn": -32,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": 28,
          "width": 10.2,
          "opens": true
        }
      ],
      "valley": -1
    },
    {
      "type": "curve",
      "length": 280,
      "turn": 26,
      "dy": -2.8,
      "width": 10.0,
      "dip": 2.3,
      "dipPos": 0.5,
      "rutDepth": 0.56,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 320,
      "turn": -14,
      "dy": 2.4,
      "width": 10.4,
      "crest": 6.2,
      "crestPos": 0.48,
      "forest": 2.5
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE MADERA MYHINPÄÄ",
      "style": "covered_timber",
      "accentColor": 5190944
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": 1,
      "dy": 3.6,
      "width": 9.4,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": -3.4,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -48,
      "dy": -3.0,
      "width": 9.8,
      "tightens": true,
      "camber": 3.4,
      "forest": 2.6,
      "valley": 1
    },
    {
      "type": "crest",
      "length": 330,
      "turn": 12,
      "dy": 2.6,
      "width": 10.4,
      "crest": 6.4,
      "crestPos": 0.5,
      "forest": 2.5,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 500,
      "dy": -3.4,
      "forest": 2.6,
      "undulation": 0.7,
      "parts": [
        {
          "frac": 0.35,
          "turn": -38,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 34,
          "width": 10.0
        },
        {
          "frac": 0.34,
          "turn": -24,
          "width": 10.4,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 295,
      "turn": 32,
      "dy": -2.4,
      "width": 10.2,
      "dip": 2.2,
      "dipPos": 0.52,
      "rutDepth": 0.54,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -10,
      "dy": 2.0,
      "width": 10.4,
      "crest": 5.6,
      "crestPos": 0.46,
      "forest": 2.4
    },
    {
      "type": "curve",
      "length": 290,
      "turn": 28,
      "dy": -1.8,
      "width": 10.2,
      "opens": true,
      "forest": 2.4
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -4,
      "dy": -1.0,
      "wander": 1.8,
      "width": 10.6,
      "forest": 2.3
    }
  ]
});
}
