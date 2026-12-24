/* ==========================================================
   03_PAISES_Y_TRAMOS/08_usa_bosques/tramo_3_pikes_peak_canyon.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "us_ss3",
  "country": "usa",
  "code": "US // SS3",
  "name": "RED MESA CANYON",
  "subtitle": "4.7 km EE.UU. • Cañones de Colorado con precipicio real, puente cubierto de madera, mallas naranjas y 4x4",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "deepForest": true,
  "biome": "usa_pine_forest",
  "baseHalfWidth": 5.1,
  "fords": [
    {
      "u": 0.54,
      "len": 24,
      "name": "VADO CANYON CREEK"
    }
  ],
  "targetTimes": {
    "gold": 156,
    "silver": 180,
    "bronze": 210
  },
  "seed": 813,
  "segments": [
    {
      "type": "straight",
      "length": 220,
      "turn": 6,
      "dy": 3.6,
      "wander": 2.0,
      "width": 10.6,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.9
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 48,
      "dy": 4.0,
      "width": 10.0,
      "tightens": true,
      "valley": -1,
      "rockCut": 1,
      "forest": 2.0
    },
    {
      "type": "crest",
      "length": 300,
      "turn": -14,
      "dy": 3.2,
      "width": 10.2,
      "crest": 5.4,
      "crestPos": 0.48,
      "valley": -1,
      "forest": 2.0
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 126,
      "side": 1,
      "dy": 4.2,
      "width": 9.6,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 470,
      "dy": 3.2,
      "valley": 1,
      "rockCut": -1,
      "forest": 2.0,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": -42,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 38,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": -30,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "style": "covered_timber",
      "accentColor": 6175778,
      "name": "PUENTE CUBIERTO RED MESA"
    },
    {
      "type": "curve",
      "length": 200,
      "turn": -84,
      "dy": 2.4,
      "width": 9.8,
      "tightens": true,
      "junction": true,
      "rockCut": 1,
      "forest": 2.0
    },
    {
      "type": "crest",
      "length": 310,
      "turn": 16,
      "dy": -2.8,
      "width": 10.2,
      "crest": 5.6,
      "crestPos": 0.46,
      "valley": 1,
      "forest": 2.0
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": -1,
      "dy": -3.4,
      "width": 9.6,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -3.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 2.0,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.35,
          "turn": 44,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -38,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": 28,
          "width": 10.4,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 295,
      "turn": -38,
      "dy": -2.2,
      "width": 10.2,
      "valley": -1,
      "opens": true,
      "forest": 1.9
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.6,
      "width": 10.6,
      "forest": 1.8
    }
  ]
});
}
