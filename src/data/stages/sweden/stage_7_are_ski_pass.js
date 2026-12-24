/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_7_are_ski_pass.js
   STAGEMETRY v5.24 — TRAMO CMR 2005 (BLOQUES A + B + C)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss7",
  "country": "sweden",
  "code": "SE // SS7",
  "name": "ÅRE SKI PASS",
  "subtitle": "4.5 km Suecia • Estación de esquí con chalets y telesillas, puente cubierto de madera, mallas naranjas y hielo",
  "defaultWeather": "day",
  "surface": "snow",
  "deepForest": true,
  "biome": "deep_boreal_woods",
  "baseHalfWidth": 5.05,
  "icePatches": [
    {
      "u": 0.19,
      "len": 64
    },
    {
      "u": 0.48,
      "len": 68
    },
    {
      "u": 0.77,
      "len": 62
    }
  ],
  "targetTimes": {
    "gold": 156,
    "silver": 180,
    "bronze": 210
  },
  "seed": 217,
  "segments": [
    {
      "type": "straight",
      "length": 220,
      "turn": 6,
      "dy": 2.2,
      "wander": 1.8,
      "width": 10.4,
      "forest": 1.6
    },
    {
      "type": "curve",
      "length": 290,
      "turn": -48,
      "dy": 3.0,
      "width": 9.8,
      "tightens": true,
      "camber": 2.8,
      "forest": 1.8
    },
    {
      "type": "crest",
      "length": 310,
      "turn": 16,
      "dy": 2.6,
      "width": 10.2,
      "crest": 5.2,
      "crestPos": 0.48,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -2.8,
      "valley": 1,
      "forest": 1.4,
      "undulation": 0.52,
      "parts": [
        {
          "frac": 0.34,
          "turn": 42,
          "width": 9.8,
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
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "style": "covered_timber",
      "accentColor": 5517854,
      "name": "PUENTE CUBIERTO ÅRE"
    },
    {
      "type": "curve",
      "length": 200,
      "turn": -82,
      "dy": 2.0,
      "width": 9.6,
      "tightens": true,
      "junction": true,
      "forest": 1.6
    },
    {
      "type": "straight",
      "length": 230,
      "turn": 6,
      "dy": 2.4,
      "wander": 1.5,
      "width": 10.2,
      "valley": -1,
      "forest": 1.2
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": 1,
      "dy": 3.2,
      "width": 9.4,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "valley": -1,
      "forest": 1.1
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -12,
      "dy": -2.4,
      "width": 10.2,
      "crest": 5.6,
      "crestPos": 0.46,
      "forest": 2.0
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -3.0,
      "valley": -1,
      "forest": 1.8,
      "undulation": 0.5,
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
      "length": 300,
      "turn": 44,
      "dy": -2.0,
      "width": 10.0,
      "forest": 2.0
    },
    {
      "type": "curve",
      "length": 285,
      "turn": -34,
      "dy": -1.4,
      "width": 10.2,
      "opens": true,
      "forest": 1.6
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -0.8,
      "wander": 1.4,
      "width": 10.6,
      "forest": 1.5
    }
  ]
});
}
