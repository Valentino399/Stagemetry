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
  "baseHalfWidth": 5.1,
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
    "gold": 186,
    "silver": 214,
    "bronze": 248
  },
  "seed": 511,
  "segments": [
    {
      "type": "straight",
      "length": 165,
      "turn": 6,
      "dy": 2.2,
      "wander": 3.4,
      "width": 10.6,
      "undulation": 0.72,
      "rockCut": -1,
      "forest": 0.45
    },
    {
      "type": "curve",
      "length": 215,
      "turn": 38,
      "dy": 2.6,
      "width": 10.2,
      "tightens": true,
      "crest": 2.8,
      "crestPos": 0.34,
      "valley": 1,
      "rockCut": -1,
      "rutDepth": 0.46
    },
    {
      "type": "compound",
      "length": 395,
      "dy": -3.2,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.78,
      "parts": [
        {
          "frac": 0.3,
          "turn": -28,
          "width": 9.8,
          "opens": true
        },
        {
          "frac": 0.24,
          "turn": 16,
          "width": 9.4
        },
        {
          "frac": 0.46,
          "turn": 52,
          "width": 8.9,
          "tightens": true,
          "camber": -2.8
        }
      ]
    },
    {
      "type": "crest",
      "length": 240,
      "turn": -14,
      "dy": -3.8,
      "width": 9.4,
      "crest": 4.2,
      "crestPos": 0.4,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 245,
      "turn": -30,
      "dy": -4.6,
      "width": 9.0,
      "dip": 2.1,
      "dipPos": 0.5,
      "valley": 1,
      "rutDepth": 0.56
    },
    {
      "type": "straight",
      "length": 135,
      "turn": -6,
      "dy": -2.6,
      "wander": 2.4,
      "width": 8.6,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 124,
      "side": -1,
      "dy": -5.6,
      "width": 8.6,
      "apexPos": 0.43,
      "apexWiden": 1.9,
      "camber": 4.2,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 160,
      "turn": -18,
      "dy": -3.0,
      "width": 8.5,
      "opens": true,
      "rockCut": 1,
      "valley": -1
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
      "type": "compound",
      "length": 460,
      "dy": -7.4,
      "valley": -1,
      "rockCut": 1,
      "forest": 0.72,
      "undulation": 0.82,
      "parts": [
        {
          "frac": 0.24,
          "turn": 34,
          "width": 8.6,
          "opens": true
        },
        {
          "frac": 0.26,
          "turn": -46,
          "width": 8.2,
          "tightens": true,
          "camber": 2.4
        },
        {
          "frac": 0.18,
          "turn": 14,
          "width": 8.8
        },
        {
          "frac": 0.32,
          "turn": 54,
          "width": 8.4,
          "tightens": true
        }
      ]
    },
    {
      "type": "kink",
      "length": 185,
      "turn": -22,
      "dy": -3.2,
      "width": 8.5,
      "crest": 2.4,
      "crestPos": 0.56,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 255,
      "angle": 114,
      "side": 1,
      "dy": -5.4,
      "width": 8.8,
      "apexPos": 0.58,
      "apexWiden": 1.6,
      "camber": -3.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 270,
      "turn": 28,
      "dy": -4.8,
      "width": 9.2,
      "dip": 2.2,
      "dipPos": 0.48,
      "valley": -1,
      "rutDepth": 0.6
    },
    {
      "type": "straight",
      "length": 165,
      "turn": 8,
      "dy": -2.4,
      "wander": 2.2,
      "width": 8.8,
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
      "length": 485,
      "dy": -5.4,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.78,
      "parts": [
        {
          "frac": 0.28,
          "turn": -36,
          "width": 9.2,
          "opens": true
        },
        {
          "frac": 0.22,
          "turn": 20,
          "width": 9.0
        },
        {
          "frac": 0.26,
          "turn": -50,
          "width": 8.4,
          "tightens": true,
          "camber": -2.5
        },
        {
          "frac": 0.24,
          "turn": 30,
          "width": 9.0
        }
      ]
    },
    {
      "type": "crest",
      "length": 265,
      "turn": -16,
      "dy": 2.6,
      "width": 9.2,
      "crest": 4.8,
      "crestPos": 0.46,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 132,
      "side": -1,
      "dy": -5.8,
      "width": 8.6,
      "apexPos": 0.44,
      "apexWiden": 2.1,
      "camber": 4.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 145,
      "turn": 6,
      "dy": -2.4,
      "wander": 2.0,
      "width": 8.6,
      "rockCut": -1,
      "valley": 1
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
      "type": "compound",
      "length": 410,
      "dy": -5.2,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.68,
      "parts": [
        {
          "frac": 0.34,
          "turn": 34,
          "width": 9.4,
          "opens": true
        },
        {
          "frac": 0.32,
          "turn": -28,
          "width": 9.2
        },
        {
          "frac": 0.34,
          "turn": 44,
          "width": 8.8,
          "tightens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 260,
      "turn": -26,
      "dy": -4.2,
      "width": 9.6,
      "dip": 2.0,
      "dipPos": 0.5,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.56
    },
    {
      "type": "compound",
      "length": 360,
      "dy": -3.4,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.62,
      "parts": [
        {
          "frac": 0.45,
          "turn": 32,
          "width": 9.8,
          "opens": true
        },
        {
          "frac": 0.55,
          "turn": -24,
          "width": 10.2
        }
      ]
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 18,
      "dy": -2.4,
      "width": 10.4,
      "opens": true,
      "crest": 2.2,
      "crestPos": 0.58,
      "forest": 0.85
    }
  ]
});
}
