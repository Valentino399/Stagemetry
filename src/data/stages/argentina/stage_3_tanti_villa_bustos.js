/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_3_tanti_villa_bustos.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss3",
  "country": "argentina",
  "code": "AR // SS3",
  "name": "TANTI - VILLA BUSTOS",
  "subtitle": "5.5 km Ripio rápido en Punilla • 3 vados serranos, saltos ciegos, puente de piedra y lomas veloces",
  "defaultWeather": "day",
  "baseHalfWidth": 5.8,
  "fords": [
    {
      "u": 0.225,
      "len": 24,
      "name": "VADO ARROYO TANTI"
    },
    {
      "u": 0.545,
      "len": 26,
      "name": "VADO LOS CHORRILLOS"
    },
    {
      "u": 0.815,
      "len": 22,
      "name": "VADO VILLA BUSTOS"
    }
  ],
  "targetTimes": {
    "gold": 170,
    "silver": 196,
    "bronze": 228
  },
  "seed": 513,
  "segments": [
    {
      "type": "straight",
      "length": 230,
      "turn": -6,
      "dy": 2.8,
      "wander": 2.4,
      "width": 11.8,
      "crest": 3.6,
      "crestPos": 0.54,
      "forest": 1.1
    },
    {
      "type": "curve",
      "length": 330,
      "turn": 36,
      "dy": 3.6,
      "width": 11.4,
      "camber": -3.0,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.1
    },
    {
      "type": "crest",
      "length": 320,
      "turn": -14,
      "dy": 2.4,
      "width": 11.6,
      "crest": 5.4,
      "crestPos": 0.46,
      "forest": 1.0
    },
    {
      "type": "curve",
      "length": 290,
      "turn": -30,
      "dy": -3.2,
      "width": 11.2,
      "dip": 2.4,
      "dipPos": 0.5,
      "rutDepth": 0.54,
      "forest": 1.1
    },
    {
      "type": "compound",
      "length": 510,
      "dy": 3.8,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.68,
      "forest": 1.1,
      "parts": [
        {
          "frac": 0.34,
          "turn": 32,
          "width": 11.4
        },
        {
          "frac": 0.32,
          "turn": -24,
          "width": 11.6
        },
        {
          "frac": 0.34,
          "turn": 38,
          "width": 11.0,
          "tightens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 122,
      "side": 1,
      "dy": 4.4,
      "width": 10.0,
      "apexPos": 0.48,
      "apexWiden": 2.1,
      "camber": -3.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 240,
      "turn": 8,
      "dy": -2.2,
      "wander": 2.2,
      "width": 11.6,
      "crest": 4.2,
      "crestPos": 0.5,
      "forest": 1.0
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE ARROYO TANTI",
      "style": "hanging_steel",
      "accentColor": 8140846
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -42,
      "dy": -3.6,
      "width": 11.2,
      "dip": 2.2,
      "dipPos": 0.54,
      "rutDepth": 0.52,
      "valley": 1,
      "forest": 1.1
    },
    {
      "type": "crest",
      "length": 340,
      "turn": 12,
      "dy": 2.8,
      "width": 11.6,
      "crest": 5.8,
      "crestPos": 0.48,
      "forest": 1.0
    },
    {
      "type": "compound",
      "length": 520,
      "dy": -3.4,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.66,
      "forest": 1.1,
      "parts": [
        {
          "frac": 0.36,
          "turn": -34,
          "width": 11.2,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 28,
          "width": 11.4
        },
        {
          "frac": 0.34,
          "turn": -22,
          "width": 11.6,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 34,
      "dy": -2.8,
      "width": 11.2,
      "dip": 2.0,
      "dipPos": 0.52,
      "rutDepth": 0.5,
      "forest": 1.1
    },
    {
      "type": "crest",
      "length": 320,
      "turn": -10,
      "dy": 2.2,
      "width": 11.6,
      "crest": 5.0,
      "crestPos": 0.46,
      "forest": 1.0
    },
    {
      "type": "curve",
      "length": 300,
      "turn": 26,
      "dy": -2.0,
      "width": 11.6,
      "opens": true,
      "forest": 1.0
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -4,
      "dy": -1.2,
      "wander": 2.0,
      "width": 11.8,
      "forest": 1.0
    }
  ]
});
}
