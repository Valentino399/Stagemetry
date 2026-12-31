/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_1_el_condor_copina.js
   PARTE 1 — TRAMO PILOTO RECONSTRUIDO (El Cóndor - Copina)
   - Perfil altimétrico de descenso serrano (Pampa de Achala -> Copina)
   - 3 puentes auténticos de Copina (2 colgantes con torres/cables + 1 de piedra)
   - 3 vados serranos encajados exactamente en depresiones reales del terreno
   - Horquillas asimétricas, contraperaltes, cortes de granito y ancho variable
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss1",
  "country": "argentina",
  "code": "AR // SS1",
  "name": "EL CÓNDOR - COPINA",
  "subtitle": "6.1 km Grava Sierras de Córdoba • Bajada técnica, cornisas de granito, 3 puentes de Copina y 3 vados",
  "defaultWeather": "day",
  "baseHalfWidth": 3.55,
  "fords": [
    {
      "u": 0.203,
      "len": 24,
      "name": "VADO ARROYO EL CÓNDOR"
    },
    {
      "u": 0.496,
      "len": 26,
      "name": "VADO RÍO COPINA"
    },
    {
      "u": 0.853,
      "len": 22,
      "name": "VADO SAN CLEMENTE"
    }
  ],
  "targetTimes": {
    "gold": 216,
    "silver": 248,
    "bronze": 288
  },
  "seed": 511,
  "segments": [
    {
      "type": "straight",
      "length": 178,
      "turn": 0,
      "dy": 1.6,
      "wander": 1.0,
      "width": 7.31,
      "forest": 0.86,
      "rutDepth": 0.38,
      "rockCut": 1,
      "valley": 1
    },
    {
      "type": "chicane",
      "length": 176,
      "side": 1,
      "turn": -2,
      "dy": 1.5,
      "width": 6.39,
      "forest": 0.77,
      "rutDepth": 0.42
    },
    {
      "type": "curve",
      "length": 134,
      "turn": 48,
      "dy": -4.6,
      "width": 6.82,
      "entry": 0.22,
      "exit": 0.24,
      "tightens": true,
      "camber": 1.6,
      "forest": 0.57,
      "rutDepth": 0.46,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 134,
      "turn": 0,
      "dy": -3.1,
      "wander": 0.8,
      "width": 7.63,
      "forest": 0.84,
      "rutDepth": 0.39,
      "gripVar": 0.95
    },
    {
      "type": "real_hairpin",
      "length": 162,
      "angle": 173,
      "side": -1,
      "dy": -6.3,
      "width": 6.41,
      "apexPos": 0.4,
      "apexWiden": 0.96,
      "camber": 3.1,
      "forest": 0.79,
      "rutDepth": 0.45,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 154,
      "turn": 0,
      "dy": -5.3,
      "width": 7.33,
      "wander": 1.0,
      "forest": 0.59,
      "rutDepth": 0.56,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 168,
      "angle": 145,
      "side": 1,
      "dy": -10.9,
      "width": 6.73,
      "apexPos": 0.55,
      "apexWiden": 1.43,
      "camber": 4.1,
      "forest": 0.87,
      "rutDepth": 0.39,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "jump",
      "length": 248,
      "turn": 11,
      "dy": 0.4,
      "crest": 5.2,
      "crestPos": 0.49,
      "width": 8.0,
      "forest": 0.44,
      "rutDepth": 0.53,
      "gripVar": 0.9
    },
    {
      "type": "real_hairpin",
      "length": 167,
      "angle": 163,
      "side": -1,
      "dy": -6.5,
      "width": 7.35,
      "apexPos": 0.54,
      "apexWiden": 1.21,
      "camber": 2.5,
      "forest": 0.87,
      "rutDepth": 0.55,
      "gripVar": 0.89,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 152,
      "turn": 0,
      "dy": -5.4,
      "width": 6.65,
      "wander": 1.0,
      "forest": 0.69,
      "rutDepth": 0.54,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 149,
      "angle": 167,
      "side": 1,
      "dy": -8.1,
      "width": 6.88,
      "apexPos": 0.4,
      "apexWiden": 1.14,
      "camber": -2.5,
      "forest": 0.41,
      "rutDepth": 0.41,
      "gripVar": 0.97,
      "rockCut": -1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "style": "hanging_stone",
      "name": "PUENTE COLGANTE COPINA I",
      "accentColor": 8550763
    },
    {
      "type": "s_bends",
      "length": 342,
      "amp": 37,
      "cycles": 3,
      "turn": -24,
      "dy": 0.7,
      "width": 7.35,
      "forest": 0.37,
      "rutDepth": 0.45,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 348,
      "dy": 0.5,
      "parts": [
        {
          "frac": 0.49,
          "turn": -55,
          "width": 7.21
        },
        {
          "frac": 0.49,
          "turn": 60,
          "width": 7.35,
          "tightens": true
        }
      ],
      "forest": 0.77,
      "rutDepth": 0.43,
      "gripVar": 0.98,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 151,
      "turn": 0,
      "dy": -0.2,
      "wander": 0.9,
      "width": 6.77,
      "forest": 0.43,
      "rutDepth": 0.51,
      "gripVar": 0.96
    },
    {
      "type": "real_hairpin",
      "length": 147,
      "angle": 158,
      "side": 1,
      "dy": -7.5,
      "width": 6.28,
      "apexPos": 0.55,
      "apexWiden": 1.19,
      "camber": -0.4,
      "forest": 0.41,
      "rutDepth": 0.51,
      "gripVar": 0.94,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 129,
      "turn": -10,
      "dy": -7.7,
      "width": 6.72,
      "wander": 0,
      "forest": 0.71,
      "rutDepth": 0.39
    },
    {
      "type": "real_hairpin",
      "length": 170,
      "angle": 158,
      "side": -1,
      "dy": -8.7,
      "width": 6.97,
      "apexPos": 0.47,
      "apexWiden": 1.4,
      "camber": 0.2,
      "forest": 0.72,
      "rutDepth": 0.47,
      "gripVar": 0.9,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "style": "stone_arch",
      "name": "PUENTE DE PIEDRA COPINA II",
      "accentColor": 8550763
    },
    {
      "type": "compound",
      "length": 414,
      "dy": 6.8,
      "parts": [
        {
          "frac": 0.3,
          "turn": -50,
          "width": 6.25,
          "tightens": true
        },
        {
          "frac": 0.33,
          "turn": 57,
          "width": 7.26,
          "tightens": true
        },
        {
          "frac": 0.36,
          "turn": -53,
          "width": 7.07,
          "tightens": true
        }
      ],
      "forest": 0.76,
      "rutDepth": 0.54,
      "gripVar": 0.98,
      "valley": -1
    },
    {
      "type": "s_bends",
      "length": 309,
      "amp": 32,
      "cycles": 2,
      "turn": 12,
      "dy": -5.2,
      "width": 7.7,
      "forest": 0.34,
      "rutDepth": 0.5,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "straight",
      "length": 149,
      "turn": 1,
      "dy": -1.9,
      "wander": 1.7,
      "width": 6.59,
      "forest": 0.67,
      "rutDepth": 0.51,
      "valley": 1
    },
    {
      "type": "s_bends",
      "length": 280,
      "amp": 39,
      "cycles": 2,
      "turn": 22,
      "dy": -7.4,
      "width": 7.68,
      "forest": 0.37,
      "rutDepth": 0.48,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "style": "hanging_steel",
      "name": "PUENTE COLGANTE COPINA III",
      "accentColor": 4542558
    },
    {
      "type": "straight",
      "length": 212,
      "turn": 0,
      "dy": -0.6,
      "wander": 0.8,
      "width": 6.44,
      "forest": 0.53,
      "rutDepth": 0.53,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 139,
      "turn": 53,
      "dy": 4.7,
      "width": 7.04,
      "entry": 0.18,
      "exit": 0.31,
      "tightens": true,
      "camber": -2.1,
      "forest": 0.55,
      "rutDepth": 0.38,
      "gripVar": 0.94,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 439,
      "dy": 4.9,
      "parts": [
        {
          "frac": 0.35,
          "turn": -70,
          "width": 7.66,
          "opens": true,
          "camber": -2.8
        },
        {
          "frac": 0.34,
          "turn": 69,
          "width": 7.2,
          "tightens": true
        },
        {
          "frac": 0.35,
          "turn": -61,
          "width": 7.58,
          "tightens": true
        }
      ],
      "forest": 0.85,
      "rutDepth": 0.5,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 127,
      "turn": 62,
      "dy": -4.9,
      "width": 6.93,
      "entry": 0.25,
      "exit": 0.19,
      "camber": -3.9,
      "forest": 0.61,
      "rutDepth": 0.51,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 212,
      "turn": -8,
      "dy": 0.4,
      "crest": 5.8,
      "crestPos": 0.5,
      "width": 7.92,
      "forest": 0.85,
      "rutDepth": 0.44,
      "gripVar": 0.9
    },
    {
      "type": "curve",
      "length": 215,
      "turn": -32.3,
      "dy": 0.1,
      "width": 7.31,
      "wander": 0,
      "forest": 0.38,
      "rutDepth": 0.41,
      "gripVar": 0.91,
      "valley": 1
    }
  ]
});
}
