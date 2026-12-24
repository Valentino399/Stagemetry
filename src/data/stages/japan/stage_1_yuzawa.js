/* ==========================================================
   03_PAISES_Y_TRAMOS/07_japon_bosques/tramo_1_yuzawa.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "jp_ss1",
  "country": "japan",
  "code": "JP // SS1",
  "name": "YUZAWA",
  "subtitle": "5.1 km Japón • Bosque cerrado de cedros gigantes de Niigata, asfalto mojado bajo lluvia, túnel y horquillas",
  "defaultWeather": "rain",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "japan_cedar_forest",
  "baseHalfWidth": 4.95,
  "targetTimes": {
    "gold": 168,
    "silver": 194,
    "bronze": 225
  },
  "seed": 711,
  "segments": [
    {
      "type": "straight",
      "length": 210,
      "turn": 6,
      "dy": 2.8,
      "wander": 1.4,
      "width": 10.2,
      "forest": 2.7
    },
    {
      "type": "curve",
      "length": 295,
      "turn": 52,
      "dy": 3.6,
      "width": 9.6,
      "tightens": true,
      "camber": -3.0,
      "forest": 2.7,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 4.0,
      "forest": 2.7,
      "undulation": 0.44,
      "parts": [
        {
          "frac": 0.34,
          "turn": -46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 44,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": -38,
          "width": 9.8
        }
      ],
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 130,
      "side": 1,
      "dy": 4.2,
      "width": 9.0,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "forest": 2.7
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": -12,
      "dy": 1.6,
      "name": "GALERÍA NIEVE YUZAWA // 195M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -48,
      "dy": -3.0,
      "width": 9.6,
      "camber": 3.2,
      "forest": 2.7,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE VALLE KIYOTSU",
      "style": "hanging_steel",
      "accentColor": 13183522
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -3.4,
      "forest": 2.7,
      "undulation": 0.42,
      "parts": [
        {
          "frac": 0.35,
          "turn": 48,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -44,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.0,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 126,
      "side": -1,
      "dy": -3.2,
      "width": 9.0,
      "apexPos": 0.5,
      "apexWiden": 2.1,
      "forest": 2.7
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 46,
      "dy": 2.6,
      "width": 9.8,
      "forest": 2.7
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -2.8,
      "forest": 2.7,
      "undulation": 0.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44,
          "width": 9.6
        },
        {
          "frac": 0.32,
          "turn": 40,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 10.0,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 40,
      "dy": -2.2,
      "width": 9.8,
      "forest": 2.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 215,
      "angle": 122,
      "side": 1,
      "dy": -2.0,
      "width": 9.2,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 290,
      "turn": -34,
      "dy": -1.6,
      "width": 10.0,
      "opens": true,
      "forest": 2.6
    },
    {
      "type": "straight",
      "length": 250,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.0,
      "width": 10.4,
      "forest": 2.5
    }
  ]
});
}
