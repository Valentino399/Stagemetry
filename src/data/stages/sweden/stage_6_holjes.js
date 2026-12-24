/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_6_holjes.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss6",
  "country": "sweden",
  "code": "SE // SS6",
  "name": "HÖLJES",
  "subtitle": "4.6 km Suecia • Bosque boreal nevado cerradísimo, bancos de nieve, puente, túnel y placas de hielo",
  "defaultWeather": "snowfall",
  "surface": "snow",
  "deepForest": true,
  "biome": "deep_boreal_woods",
  "baseHalfWidth": 5.0,
  "icePatches": [
    {
      "u": 0.24,
      "len": 60
    },
    {
      "u": 0.56,
      "len": 64
    },
    {
      "u": 0.82,
      "len": 56
    }
  ],
  "targetTimes": {
    "gold": 164,
    "silver": 189,
    "bronze": 220
  },
  "seed": 216,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": -6,
      "dy": 2.0,
      "wander": 2.0,
      "width": 10.4,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 320,
      "turn": 48,
      "dy": 3.2,
      "width": 9.8,
      "tightens": true,
      "camber": -3.0,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -16,
      "dy": 2.6,
      "width": 10.2,
      "crest": 5.6,
      "crestPos": 0.48,
      "forest": 2.6
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -2.8,
      "forest": 2.6,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": -36,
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
          "turn": -28,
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
      "name": "PUENTE KLARÄLVEN HÖLJES",
      "style": "hanging_steel",
      "accentColor": 10038052
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -46,
      "dy": 3.0,
      "width": 9.6,
      "camber": 3.4,
      "forest": 2.6
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 122,
      "side": 1,
      "dy": 3.4,
      "width": 9.4,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "forest": 2.5
    },
    {
      "type": "crest",
      "length": 320,
      "turn": 14,
      "dy": -2.6,
      "width": 10.2,
      "crest": 5.8,
      "crestPos": 0.46,
      "forest": 2.6
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -3.0,
      "forest": 2.6,
      "undulation": 0.56,
      "parts": [
        {
          "frac": 0.35,
          "turn": 42,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -36,
          "width": 9.8
        },
        {
          "frac": 0.33,
          "turn": 30,
          "width": 10.2,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -42,
      "dy": 2.4,
      "width": 9.8,
      "forest": 2.6
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 10,
      "dy": -2.0,
      "width": 10.2,
      "crest": 5.2,
      "crestPos": 0.5,
      "forest": 2.5
    },
    {
      "type": "curve",
      "length": 295,
      "turn": 34,
      "dy": -1.6,
      "width": 10.0,
      "opens": true,
      "forest": 2.5
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -4,
      "dy": -1.0,
      "wander": 1.6,
      "width": 10.4,
      "forest": 2.4
    }
  ]
});
}
