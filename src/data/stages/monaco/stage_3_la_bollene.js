/* ==========================================================
   03_PAISES_Y_TRAMOS/04_monaco_hielo/tramo_3_la_bollene.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "mc_ss3",
  "country": "monaco",
  "code": "MC // SS3",
  "name": "LA BOLLÈNE - VÉSUBIE",
  "subtitle": "4.7 km Subida alpina estrecha • 2 túneles en roca, 4 horquillas con muros bajos y 5 placas de hielo",
  "defaultWeather": "day",
  "baseHalfWidth": 4.7,
  "icePatches": [
    {
      "u": 0.14,
      "len": 54
    },
    {
      "u": 0.35,
      "len": 58
    },
    {
      "u": 0.57,
      "len": 60
    },
    {
      "u": 0.74,
      "len": 54
    },
    {
      "u": 0.88,
      "len": 50
    }
  ],
  "targetTimes": {
    "gold": 162,
    "silver": 186,
    "bronze": 216
  },
  "seed": 413,
  "segments": [
    {
      "type": "straight",
      "length": 165,
      "turn": 6,
      "dy": 4.0,
      "wander": 1.2,
      "width": 9.5,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.4
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 44,
      "dy": 7.6,
      "width": 9.2,
      "tightens": true,
      "camber": -4.0,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.5
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 130,
      "side": -1,
      "dy": 7.8,
      "width": 8.4,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "camber": 4.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "tunnel",
      "length": 175,
      "turn": 10,
      "dy": 2.6,
      "name": "TÚNEL GORGES VÉSUBIE // 175M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "compound",
      "length": 420,
      "dy": 6.4,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.28,
      "forest": 1.4,
      "parts": [
        {
          "frac": 0.34,
          "turn": -36,
          "width": 9.0,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 26,
          "width": 9.2
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 8.8
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 128,
      "side": 1,
      "dy": 7.2,
      "width": 8.4,
      "apexPos": 0.52,
      "apexWiden": 2.2,
      "camber": -4.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE GORGES VÉSUBIE",
      "style": "steel_arch",
      "accentColor": 4542558
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -40,
      "dy": 5.8,
      "width": 9.0,
      "camber": 3.8,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.4
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 132,
      "side": -1,
      "dy": 7.4,
      "width": 8.4,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "camber": 4.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "tunnel",
      "length": 180,
      "turn": -12,
      "dy": 2.2,
      "name": "TÚNEL ROCA PEÏRA-CAVA // 180M",
      "style": "raw_rock",
      "rockTone": "dark",
      "icicles": true
    },
    {
      "type": "crest",
      "length": 270,
      "turn": 14,
      "dy": 3.2,
      "width": 9.2,
      "crest": 3.8,
      "crestPos": 0.48,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 440,
      "dy": -4.6,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.3,
      "forest": 1.4,
      "parts": [
        {
          "frac": 0.35,
          "turn": 34,
          "width": 9.0
        },
        {
          "frac": 0.33,
          "turn": -42,
          "width": 8.8,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 24,
          "width": 9.2,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 126,
      "side": 1,
      "dy": -5.0,
      "width": 8.4,
      "apexPos": 0.5,
      "apexWiden": 2.1,
      "camber": -4.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 300,
      "turn": -32,
      "dy": -3.8,
      "width": 9.2,
      "opens": true,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 210,
      "turn": 4,
      "dy": -2.0,
      "wander": 1.2,
      "width": 9.6,
      "forest": 1.3
    }
  ]
});
}
