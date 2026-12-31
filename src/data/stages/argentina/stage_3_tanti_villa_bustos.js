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
  "subtitle": "4.8 km Ripio rápido en Punilla • 3 vados serranos, saltos ciegos, puente de piedra y lomas veloces",
  "defaultWeather": "day",
  "baseHalfWidth": 3.55,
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
    "gold": 197,
    "silver": 227,
    "bronze": 264
  },
  "seed": 513,
  "segments": [
    {
      "type": "straight",
      "length": 159,
      "turn": 0,
      "dy": 0.3,
      "wander": 0.9,
      "width": 7.58,
      "forest": 0.41,
      "rutDepth": 0.51,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 348,
      "dy": 0.4,
      "parts": [
        {
          "frac": 0.55,
          "turn": -46,
          "width": 6.25,
          "tightens": true,
          "camber": -0.5
        },
        {
          "frac": 0.46,
          "turn": 74,
          "width": 6.57
        }
      ],
      "forest": 0.7,
      "rutDepth": 0.43,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "crest",
      "length": 242,
      "turn": -31,
      "dy": 1.6,
      "crest": 4.6,
      "crestPos": 0.53,
      "width": 6.98,
      "forest": 0.73,
      "rutDepth": 0.54,
      "rockCut": -1
    },
    {
      "type": "chicane",
      "length": 150,
      "side": 1,
      "turn": 5,
      "dy": -1.2,
      "width": 6.77,
      "forest": 0.63,
      "rutDepth": 0.39,
      "gripVar": 0.92,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 126,
      "turn": 0,
      "dy": 4.4,
      "wander": 0.9,
      "width": 7.1,
      "forest": 0.53,
      "rutDepth": 0.5,
      "gripVar": 0.98,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 166,
      "angle": 160,
      "side": -1,
      "dy": 7.9,
      "width": 6.92,
      "apexPos": 0.52,
      "apexWiden": 1.43,
      "camber": -3.2,
      "forest": 0.84,
      "rutDepth": 0.47,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 138,
      "turn": 13,
      "dy": 8.2,
      "width": 6.33,
      "wander": 0,
      "forest": 0.63,
      "rutDepth": 0.55
    },
    {
      "type": "real_hairpin",
      "length": 146,
      "angle": 156,
      "side": 1,
      "dy": 9.7,
      "width": 6.75,
      "apexPos": 0.46,
      "apexWiden": 1.24,
      "camber": -3.6,
      "forest": 0.38,
      "rutDepth": 0.39,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 157,
      "side": 1,
      "turn": -5,
      "dy": 0.8,
      "width": 6.74,
      "forest": 0.46,
      "rutDepth": 0.45,
      "gripVar": 0.9
    },
    {
      "type": "s_bends",
      "length": 286,
      "amp": 38,
      "cycles": 2,
      "turn": -12,
      "dy": -6.5,
      "width": 7.52,
      "forest": 0.82,
      "rutDepth": 0.5,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 184,
      "side": -1,
      "turn": 11,
      "dy": -2.1,
      "width": 7.06,
      "forest": 0.64,
      "rutDepth": 0.52,
      "gripVar": 0.97,
      "valley": -1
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
      "type": "straight",
      "length": 193,
      "turn": 0,
      "dy": -5.2,
      "wander": 1.4,
      "width": 6.61,
      "forest": 0.6,
      "rutDepth": 0.43,
      "gripVar": 0.98,
      "valley": 1
    },
    {
      "type": "crest",
      "length": 233,
      "turn": -36,
      "dy": -2.9,
      "crest": 4.9,
      "crestPos": 0.46,
      "width": 7.04,
      "forest": 0.56,
      "rutDepth": 0.47,
      "gripVar": 0.92,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "chicane",
      "length": 172,
      "side": -1,
      "turn": 10,
      "dy": -0.4,
      "width": 6.58,
      "forest": 0.44,
      "rutDepth": 0.55,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 124,
      "turn": 0,
      "dy": -1.8,
      "wander": 1.2,
      "width": 7.37,
      "forest": 0.85,
      "rutDepth": 0.53,
      "gripVar": 0.93
    },
    {
      "type": "real_hairpin",
      "length": 163,
      "angle": 174,
      "side": 1,
      "dy": 9.1,
      "width": 7.27,
      "apexPos": 0.46,
      "apexWiden": 0.9,
      "camber": 3.8,
      "forest": 0.75,
      "rutDepth": 0.53,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 127,
      "turn": 0,
      "dy": 6.5,
      "width": 6.45,
      "wander": 0.9,
      "forest": 0.4,
      "rutDepth": 0.4,
      "gripVar": 0.96
    },
    {
      "type": "real_hairpin",
      "length": 169,
      "angle": 174,
      "side": -1,
      "dy": 5.4,
      "width": 7.0,
      "apexPos": 0.48,
      "apexWiden": 1.24,
      "camber": 1.7,
      "forest": 0.44,
      "rutDepth": 0.44,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 347,
      "dy": -8.5,
      "parts": [
        {
          "frac": 0.49,
          "turn": 67,
          "width": 7.53
        },
        {
          "frac": 0.49,
          "turn": -78,
          "width": 6.68,
          "tightens": true
        }
      ],
      "forest": 0.73,
      "rutDepth": 0.45,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 161,
      "turn": 78,
      "dy": 4.8,
      "width": 6.68,
      "entry": 0.29,
      "exit": 0.31,
      "opens": true,
      "camber": -1.8,
      "forest": 0.31,
      "rutDepth": 0.42,
      "gripVar": 0.92,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 344,
      "amp": 41,
      "cycles": 3,
      "turn": -22,
      "dy": 0.8,
      "width": 7.2,
      "forest": 0.81,
      "rutDepth": 0.45,
      "gripVar": 0.89,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 133,
      "turn": -70,
      "dy": -4.8,
      "width": 6.35,
      "entry": 0.29,
      "exit": 0.31,
      "forest": 0.33,
      "rutDepth": 0.39,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 247,
      "turn": 39.1,
      "dy": 1.8,
      "width": 7.79,
      "wander": 0,
      "forest": 0.57,
      "rutDepth": 0.52,
      "valley": -1
    }
  ]
});
}
