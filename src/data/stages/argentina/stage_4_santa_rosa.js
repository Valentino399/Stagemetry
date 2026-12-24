/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_4_santa_rosa.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss4",
  "country": "argentina",
  "code": "AR // SS4",
  "name": "SANTA ROSA - SAN AGUSTÍN",
  "subtitle": "4.9 km Serrano técnico en Calamuchita • 3 horquillas, 2 puentes, badenes rotos y 2 vados bajo lluvia",
  "defaultWeather": "rain",
  "baseHalfWidth": 5.3,
  "fords": [
    {
      "u": 0.32,
      "len": 25,
      "name": "VADO RÍO SANTA ROSA"
    },
    {
      "u": 0.755,
      "len": 24,
      "name": "VADO SAN AGUSTÍN"
    }
  ],
  "targetTimes": {
    "gold": 164,
    "silver": 189,
    "bronze": 220
  },
  "seed": 514,
  "segments": [
    {
      "type": "straight",
      "length": 180,
      "turn": 8,
      "dy": 2.6,
      "wander": 2.0,
      "width": 10.8,
      "forest": 1.2
    },
    {
      "type": "curve",
      "length": 310,
      "turn": -46,
      "dy": 4.4,
      "width": 10.4,
      "tightens": true,
      "camber": 3.4,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.2
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 126,
      "side": -1,
      "dy": 5.0,
      "width": 9.6,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "camber": 4.0,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 450,
      "dy": -3.2,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.64,
      "forest": 1.2,
      "parts": [
        {
          "frac": 0.34,
          "turn": 40,
          "width": 10.4,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": -32,
          "width": 10.6
        },
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.2
        }
      ]
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE CALAMUCHITA",
      "style": "hanging_stone",
      "accentColor": 8550763
    },
    {
      "type": "curve",
      "length": 295,
      "turn": -34,
      "dy": -2.8,
      "width": 10.6,
      "dip": 2.5,
      "dipPos": 0.5,
      "rutDepth": 0.58,
      "forest": 1.2
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 124,
      "side": 1,
      "dy": 4.6,
      "width": 9.6,
      "apexPos": 0.52,
      "apexWiden": 2.1,
      "camber": -4.0,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 280,
      "turn": 16,
      "dy": 2.8,
      "width": 10.8,
      "crest": 4.8,
      "crestPos": 0.48,
      "forest": 1.1
    },
    {
      "type": "straight",
      "length": 195,
      "turn": -6,
      "dy": -1.8,
      "wander": 1.8,
      "width": 10.8,
      "forest": 1.1
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -3.6,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.62,
      "forest": 1.2,
      "parts": [
        {
          "frac": 0.35,
          "turn": -42,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.33,
          "turn": 36,
          "width": 10.4
        },
        {
          "frac": 0.32,
          "turn": -28,
          "width": 10.6,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 122,
      "side": -1,
      "dy": -4.0,
      "width": 9.6,
      "apexPos": 0.5,
      "apexWiden": 2.0,
      "camber": 3.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE SAN AGUSTÍN",
      "style": "steel_arch",
      "accentColor": 4871524
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 36,
      "dy": -2.4,
      "width": 10.6,
      "dip": 2.2,
      "dipPos": 0.54,
      "rutDepth": 0.55,
      "forest": 1.1
    },
    {
      "type": "curve",
      "length": 285,
      "turn": -26,
      "dy": 1.8,
      "width": 10.8,
      "opens": true,
      "forest": 1.1
    },
    {
      "type": "straight",
      "length": 220,
      "turn": 4,
      "dy": -1.2,
      "wander": 1.6,
      "width": 11.0,
      "forest": 1.0
    }
  ]
});
}
