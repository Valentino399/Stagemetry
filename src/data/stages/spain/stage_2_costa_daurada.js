/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_2_costa_daurada.js
   PARTE 5 — ESPAÑA & MONTE CARLO RECONSTRUIDOS
   (Asfalto peraltado, saltos de rasante, horquillas alpinas,
    hielo negro progresivo y atmósfera Col de Turini a full)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss2",
  "country": "spain",
  "code": "ES // SS2",
  "name": "COSTA DAURADA ENDURANCE",
  "subtitle": "4.7 km Asfalto en lluvia • Cornisas al Mediterráneo, 2 saltos, túnel en curva y horquillas",
  "defaultWeather": "rain",
  "baseHalfWidth": 3.85,
  "fords": [
    {
      "u": 0.39,
      "len": 22,
      "name": "ARROYO COSTA DAURADA"
    },
    {
      "u": 0.784,
      "len": 20,
      "name": "TORRENTE DEL VALLE"
    }
  ],
  "targetTimes": {
    "gold": 166,
    "silver": 191,
    "bronze": 223
  },
  "seed": 212,
  "segments": [
    {
      "type": "straight",
      "length": 145,
      "turn": 0,
      "dy": -1.3,
      "wander": 0.9,
      "width": 7.7,
      "forest": 0.55,
      "rutDepth": 0.2
    },
    {
      "type": "compound",
      "length": 283,
      "dy": -0.2,
      "parts": [
        {
          "frac": 0.49,
          "turn": -46,
          "width": 7.65,
          "camber": -0.5
        },
        {
          "frac": 0.51,
          "turn": 56,
          "width": 8.22,
          "tightens": true
        }
      ],
      "forest": 0.89,
      "rutDepth": 0.2
    },
    {
      "type": "curve",
      "length": 166,
      "turn": -56,
      "dy": -6.9,
      "width": 7.1,
      "entry": 0.16,
      "exit": 0.18,
      "forest": 1.19,
      "rutDepth": 0.22,
      "gripVar": 0.96,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 129,
      "turn": 92,
      "dy": -8.6,
      "width": 7.11,
      "entry": 0.27,
      "exit": 0.23,
      "tightens": true,
      "camber": -1.5,
      "forest": 0.73,
      "rutDepth": 0.16,
      "gripVar": 0.95,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 281,
      "dy": 1.9,
      "parts": [
        {
          "frac": 0.49,
          "turn": -75,
          "width": 7.0,
          "tightens": true,
          "camber": 1.3
        },
        {
          "frac": 0.51,
          "turn": 70,
          "width": 7.13,
          "tightens": true,
          "camber": -0.2
        }
      ],
      "forest": 1.17,
      "rutDepth": 0.24,
      "gripVar": 0.96,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE COSTA DAURADA",
      "style": "hanging_steel",
      "accentColor": 12070952
    },
    {
      "type": "straight",
      "length": 161,
      "turn": -11,
      "dy": 0.4,
      "wander": 1.2,
      "width": 7.38,
      "forest": 0.61,
      "rutDepth": 0.19,
      "gripVar": 0.97,
      "valley": -1
    },
    {
      "type": "jump",
      "length": 248,
      "turn": -6,
      "dy": 0.9,
      "crest": 5.6,
      "crestPos": 0.43,
      "width": 7.19,
      "forest": 0.82,
      "rutDepth": 0.15,
      "gripVar": 1.0,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 149,
      "turn": 12,
      "dy": -3.4,
      "wander": 1.8,
      "width": 7.23,
      "forest": 0.69,
      "rutDepth": 0.22
    },
    {
      "type": "compound",
      "length": 342,
      "dy": 1.3,
      "parts": [
        {
          "frac": 0.45,
          "turn": -67,
          "width": 8.11,
          "camber": 2.1
        },
        {
          "frac": 0.55,
          "turn": 64,
          "width": 7.79
        }
      ],
      "forest": 0.5,
      "rutDepth": 0.22
    },
    {
      "type": "curve",
      "length": 123,
      "turn": -72,
      "dy": 4.0,
      "width": 8.24,
      "entry": 0.24,
      "exit": 0.21,
      "forest": 0.9,
      "rutDepth": 0.19,
      "gripVar": 1.0
    },
    {
      "type": "crest",
      "length": 224,
      "turn": 41,
      "dy": -5.0,
      "crest": 4.1,
      "crestPos": 0.44,
      "width": 6.95,
      "forest": 1.14,
      "rutDepth": 0.22,
      "rockCut": 1
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": 0,
      "dy": -1.6,
      "name": "TÚNEL ROCA DAURADA // 195M",
      "style": "raw_rock",
      "rockTone": "warm"
    },
    {
      "type": "curve",
      "length": 162,
      "turn": -48,
      "dy": 0.4,
      "width": 7.26,
      "entry": 0.29,
      "exit": 0.19,
      "opens": true,
      "forest": 0.59,
      "rutDepth": 0.17
    },
    {
      "type": "straight",
      "length": 235,
      "turn": 8,
      "dy": 1.5,
      "wander": 1.6,
      "width": 8.09,
      "forest": 0.52,
      "rutDepth": 0.2,
      "rockCut": -1,
      "valley": -1
    },
    {
      "type": "curve",
      "length": 123,
      "turn": 82,
      "dy": -7.4,
      "width": 6.92,
      "entry": 0.17,
      "exit": 0.23,
      "forest": 0.76,
      "rutDepth": 0.18,
      "gripVar": 0.95
    },
    {
      "type": "s_bends",
      "length": 267,
      "amp": 35,
      "cycles": 2,
      "turn": -19,
      "dy": 3.4,
      "width": 8.24,
      "forest": 1.05,
      "rutDepth": 0.17
    },
    {
      "type": "straight",
      "length": 128,
      "turn": 0,
      "dy": 0.0,
      "wander": 0.7,
      "width": 7.88,
      "forest": 0.57,
      "rutDepth": 0.17,
      "gripVar": 0.94,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 165,
      "angle": 167,
      "side": -1,
      "dy": 8.1,
      "width": 6.44,
      "apexPos": 0.49,
      "apexWiden": 1.37,
      "camber": 3.4,
      "forest": 0.67,
      "rutDepth": 0.18
    },
    {
      "type": "straight",
      "length": 161,
      "turn": 0,
      "dy": 3.9,
      "width": 7.28,
      "wander": 1.0,
      "forest": 1.01,
      "rutDepth": 0.18,
      "gripVar": 0.94
    },
    {
      "type": "real_hairpin",
      "length": 150,
      "angle": 163,
      "side": 1,
      "dy": 8.3,
      "width": 6.98,
      "apexPos": 0.49,
      "apexWiden": 0.95,
      "camber": 3.9,
      "forest": 1.16,
      "rutDepth": 0.2,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 140,
      "turn": -67,
      "dy": 2.1,
      "width": 7.4,
      "entry": 0.23,
      "exit": 0.18,
      "tightens": true,
      "forest": 0.86,
      "rutDepth": 0.17,
      "gripVar": 0.97
    },
    {
      "type": "curve",
      "length": 117,
      "turn": 72,
      "dy": -0.8,
      "width": 7.46,
      "entry": 0.29,
      "exit": 0.31,
      "forest": 0.5,
      "rutDepth": 0.17,
      "gripVar": 0.96,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 161,
      "turn": -69,
      "dy": -5.1,
      "width": 8.34,
      "entry": 0.2,
      "exit": 0.21,
      "camber": -0.8,
      "forest": 0.73,
      "rutDepth": 0.16
    },
    {
      "type": "curve",
      "length": 175,
      "turn": 36.5,
      "dy": -0.8,
      "width": 7.31,
      "wander": 0,
      "forest": 0.97,
      "rutDepth": 0.16,
      "rockCut": -1
    }
  ]
});
}
