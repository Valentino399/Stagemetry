/* ==========================================================
   03_PAISES_Y_TRAMOS/10_grecia_acropolis/tramo_2_fourna.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "gr_ss2",
  "country": "greece",
  "code": "GR // SS2",
  "name": "FOURNA",
  "subtitle": "4.5 km Grecia • Colinas secas al atardecer, tierra rota pedregosa, barrancos pronunciados y aldeas de piedra",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "biome": "greece_arid",
  "baseHalfWidth": 5.0,
  "targetTimes": {
    "gold": 158,
    "silver": 182,
    "bronze": 212
  },
  "seed": 1012,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": -6,
      "dy": 3.0,
      "wander": 2.0,
      "width": 10.2,
      "rutDepth": 0.58,
      "forest": 0.3
    },
    {
      "type": "curve",
      "length": 305,
      "turn": -52,
      "dy": 3.8,
      "width": 9.6,
      "tightens": true,
      "valley": 1,
      "rockCut": -1,
      "forest": 0.3
    },
    {
      "type": "compound",
      "length": 465,
      "dy": 4.0,
      "valley": 1,
      "rockCut": -1,
      "forest": 0.28,
      "undulation": 0.56,
      "parts": [
        {
          "frac": 0.34,
          "turn": 44,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -42,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": 36,
          "width": 10.0
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 128,
      "side": -1,
      "dy": 4.2,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "valley": 1,
      "rockCut": -1,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 305,
      "turn": 48,
      "dy": -3.0,
      "width": 9.8,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.6,
      "forest": 0.3
    },
    {
      "type": "compound",
      "length": 475,
      "dy": -3.4,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.3,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.35,
          "turn": -46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 40,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": -32,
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
      "name": "PUENTE BARRANCO FOURNA",
      "style": "hanging_stone",
      "accentColor": 11049860
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": 1,
      "dy": -3.2,
      "width": 9.2,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.25
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -44,
      "dy": -2.6,
      "width": 10.0,
      "valley": 1,
      "rutDepth": 0.56,
      "forest": 0.32
    },
    {
      "type": "compound",
      "length": 460,
      "dy": -2.8,
      "valley": 1,
      "forest": 0.35,
      "undulation": 0.54,
      "parts": [
        {
          "frac": 0.34,
          "turn": 40,
          "width": 9.8
        },
        {
          "frac": 0.32,
          "turn": -38,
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
      "type": "curve",
      "length": 295,
      "turn": -36,
      "dy": -1.8,
      "width": 10.2,
      "opens": true,
      "forest": 0.35
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.6,
      "width": 10.4,
      "forest": 0.35
    }
  ]
});
}
