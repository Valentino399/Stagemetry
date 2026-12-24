/* ==========================================================
   03_PAISES_Y_TRAMOS/07_japon_bosques/tramo_2_tokamachi.js
   STAGEMETRY v5.17 — TRAMO DE BOSQUE CMR 04 REALISTA
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "jp_ss2",
  "country": "japan",
  "code": "JP // SS2",
  "name": "TOKAMACHI",
  "subtitle": "5.3 km Japón • Bosque montañoso denso de cedros japoneses, asfalto mojado y húmedo, puente y enlazadas ciegas",
  "defaultWeather": "overcast",
  "surface": "tarmac",
  "deepForest": true,
  "biome": "japan_cedar_forest",
  "baseHalfWidth": 4.9,
  "targetTimes": {
    "gold": 172,
    "silver": 198,
    "bronze": 230
  },
  "seed": 712,
  "segments": [
    {
      "type": "straight",
      "length": 220,
      "turn": -6,
      "dy": 2.6,
      "wander": 1.2,
      "width": 10.2,
      "forest": 2.7
    },
    {
      "type": "curve",
      "length": 305,
      "turn": -50,
      "dy": 3.4,
      "width": 9.6,
      "tightens": true,
      "camber": 3.0,
      "forest": 2.7,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 500,
      "dy": 3.8,
      "forest": 2.7,
      "undulation": 0.44,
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
          "width": 9.8
        }
      ],
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RÍO SHINANO TOKAMACHI",
      "style": "cable_stayed",
      "accentColor": 15133680
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 48,
      "dy": 3.0,
      "width": 9.6,
      "camber": -3.2,
      "forest": 2.7
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 128,
      "side": -1,
      "dy": 3.6,
      "width": 9.0,
      "apexPos": 0.5,
      "apexWiden": 2.1,
      "forest": 2.7,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 315,
      "turn": -14,
      "dy": -2.4,
      "width": 9.8,
      "crest": 4.4,
      "crestPos": 0.48,
      "forest": 2.7
    },
    {
      "type": "compound",
      "length": 510,
      "dy": -3.4,
      "forest": 2.7,
      "undulation": 0.42,
      "parts": [
        {
          "frac": 0.35,
          "turn": -46,
          "width": 9.6,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": 42,
          "width": 9.6
        },
        {
          "frac": 0.34,
          "turn": -34,
          "width": 10.0,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 10,
      "dy": -1.4,
      "name": "TÚNEL BOSQUE TOKAMACHI // 185M",
      "style": "stone_portal_amber"
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -46,
      "dy": -2.6,
      "width": 9.6,
      "forest": 2.7
    },
    {
      "type": "real_hairpin",
      "length": 220,
      "angle": 124,
      "side": 1,
      "dy": -2.8,
      "width": 9.0,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "forest": 2.7,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -2.6,
      "forest": 2.7,
      "undulation": 0.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": 42,
          "width": 9.6
        },
        {
          "frac": 0.32,
          "turn": -40,
          "width": 9.8
        },
        {
          "frac": 0.34,
          "turn": 30,
          "width": 10.0,
          "opens": true
        }
      ],
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -38,
      "dy": -2.0,
      "width": 10.0,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 32,
      "dy": -1.6,
      "width": 10.0,
      "opens": true,
      "forest": 2.6
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 0,
      "dy": -1.0,
      "wander": 1.0,
      "width": 10.4,
      "forest": 2.5
    }
  ]
});
}
