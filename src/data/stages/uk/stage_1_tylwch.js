/* ==========================================================
   03_PAISES_Y_TRAMOS/06_reino_unido_gales/tramo_1_tylwch.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss1",
  "country": "uk",
  "code": "UK // SS1",
  "name": "TYLWCH",
  "subtitle": "5.3 km Reino Unido • Bosque galés cerradísimo bajo lluvia, grava ligera y barro, 2 vados y puente de piedra • Cercas de piedra y pasos por granjas",
  "defaultWeather": "rain",
  "surface": "gravel",
  "deepForest": true,
  "biome": "uk_wales_forest",
  "baseHalfWidth": 4.75,
  "fords": [
    {
      "u": 0.31,
      "len": 24,
      "name": "VADO BOSQUE TYLWCH"
    },
    {
      "u": 0.72,
      "len": 26,
      "name": "VADO ARROYO SEVERN"
    }
  ],
  "targetTimes": {
    "gold": 176,
    "silver": 202,
    "bronze": 235
  },
  "seed": 611,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": 6,
      "dy": 2.4,
      "wander": 2.2,
      "width": 10.2,
      "rutDepth": 0.58,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -46,
      "dy": 3.4,
      "width": 9.6,
      "tightens": true,
      "camber": 3.0,
      "rutDepth": 0.62,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 16,
      "dy": 2.6,
      "width": 10.0,
      "crest": 4.8,
      "crestPos": 0.48,
      "forest": 2.6
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -3.0,
      "forest": 2.6,
      "undulation": 0.62,
      "parts": [
        {
          "frac": 0.34,
          "turn": 40,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -36,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": 30,
          "width": 10.0,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -32,
      "dy": -2.8,
      "width": 9.8,
      "dip": 2.4,
      "dipPos": 0.5,
      "rutDepth": 0.64,
      "forest": 0.55
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE DE PIEDRA TYLWCH",
      "style": "stone_arch",
      "accentColor": 7238520
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": 1,
      "dy": 3.4,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -48,
      "dy": 2.6,
      "width": 9.6,
      "tightens": true,
      "camber": 3.2,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 315,
      "turn": 14,
      "dy": -2.4,
      "width": 10.0,
      "crest": 5.2,
      "crestPos": 0.48,
      "forest": 2.6
    },
    {
      "type": "compound",
      "length": 500,
      "dy": -3.2,
      "forest": 2.6,
      "undulation": 0.64,
      "parts": [
        {
          "frac": 0.35,
          "turn": -42,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 38,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 305,
      "turn": 36,
      "dy": -2.6,
      "width": 9.8,
      "dip": 2.2,
      "dipPos": 0.52,
      "rutDepth": 0.62,
      "forest": 0.55
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 120,
      "side": -1,
      "dy": 2.2,
      "width": 9.4,
      "apexPos": 0.48,
      "apexWiden": 2.0,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -34,
      "dy": -2.0,
      "width": 10.0,
      "opens": true,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 310,
      "turn": 10,
      "dy": -1.8,
      "width": 10.2,
      "crest": 4.6,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -4,
      "dy": -1.0,
      "wander": 1.8,
      "width": 10.4,
      "forest": 2.4
    }
  ]
});
}
