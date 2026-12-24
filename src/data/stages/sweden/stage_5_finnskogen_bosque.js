/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_5_finnskogen_bosque.js
   STAGEMETRY v5.16 — TRAMO REAL (CIUDAD / BOSQUE PROFUNDO)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss5",
  "country": "sweden",
  "code": "SE // SS5",
  "name": "FINNSKOGEN DEEP WOODS",
  "subtitle": "4.1 km Bosque boreal cerrado • Pinos gigantes al ras del camino, bancos de nieve, puente y placas de hielo",
  "defaultWeather": "overcast",
  "surface": "snow",
  "deepForest": true,
  "biome": "deep_boreal_woods",
  "baseHalfWidth": 4.95,
  "icePatches": [
    {
      "u": 0.21,
      "len": 58
    },
    {
      "u": 0.51,
      "len": 62
    },
    {
      "u": 0.79,
      "len": 60
    }
  ],
  "targetTimes": {
    "gold": 152,
    "silver": 175,
    "bronze": 204
  },
  "seed": 215,
  "segments": [
    {
      "type": "straight",
      "length": 195,
      "turn": 8,
      "dy": 2.2,
      "wander": 2.0,
      "width": 10.2,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -46,
      "dy": 3.4,
      "width": 9.6,
      "tightens": true,
      "camber": 3.2,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 14,
      "dy": 2.6,
      "width": 10.0,
      "crest": 5.4,
      "crestPos": 0.48,
      "forest": 2.5
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -2.8,
      "forest": 2.6,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": 38,
          "width": 9.8,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -34,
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
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": -1,
      "dy": 3.6,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": 3.6,
      "forest": 2.5
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE FORESTAL FINNSKOGEN",
      "style": "covered_timber",
      "accentColor": 4666148
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 48,
      "dy": -3.2,
      "width": 9.6,
      "camber": -3.4,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 320,
      "turn": -12,
      "dy": 2.8,
      "width": 10.0,
      "crest": 6.0,
      "crestPos": 0.46,
      "forest": 2.5
    },
    {
      "type": "tunnel",
      "length": 165,
      "turn": 8,
      "dy": 1.0,
      "name": "TÚNEL ROCA BOREAL // 165M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -3.2,
      "forest": 2.6,
      "undulation": 0.56,
      "parts": [
        {
          "frac": 0.35,
          "turn": -42,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 36,
          "width": 9.8
        },
        {
          "frac": 0.33,
          "turn": -28,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 120,
      "side": 1,
      "dy": -2.6,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": -3.6,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -36,
      "dy": 2.2,
      "width": 9.8,
      "opens": true,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 10,
      "dy": -1.8,
      "width": 10.2,
      "crest": 5.0,
      "crestPos": 0.5,
      "forest": 2.4
    },
    {
      "type": "straight",
      "length": 240,
      "turn": -4,
      "dy": -1.0,
      "wander": 1.6,
      "width": 10.4,
      "forest": 2.3
    }
  ]
});
}
