/* ==========================================================
   03_PAISES_Y_TRAMOS/05_argentina_sierras/tramo_2_mina_clavero.js
   PARTE 3 — TRAMO RECONSTRUIDO CON GEOMETRÍA REALISTA DE RALLY
   (Clotoides asimétricas, ancho variable, peraltes, puentes
    a escala real y vados encajados en depresiones naturales)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "ar_ss2",
  "country": "argentina",
  "code": "AR // SS2",
  "name": "MINA CLAVERO - GIULIO CESARE",
  "subtitle": "5.2 km Grava Altas Cumbres al atardecer • Ascenso serrano, 2 puentes históricos y 2 vados",
  "defaultWeather": "sunset",
  "baseHalfWidth": 5.1,
  "fords": [
    {
      "u": 0.258,
      "len": 24,
      "name": "VADO GIULIO CESARE"
    },
    {
      "u": 0.78,
      "len": 26,
      "name": "VADO MINA CLAVERO"
    }
  ],
  "targetTimes": {
    "gold": 172,
    "silver": 198,
    "bronze": 230
  },
  "seed": 512,
  "segments": [
    {
      "type": "straight",
      "length": 185,
      "turn": -10,
      "dy": 3.8,
      "wander": 2.8,
      "width": 10.2,
      "undulation": 0.65,
      "rockCut": 1,
      "valley": -1,
      "forest": 0.55
    },
    {
      "type": "curve",
      "length": 245,
      "turn": -40,
      "dy": 5.8,
      "width": 9.6,
      "tightens": true,
      "camber": 2.6,
      "valley": -1,
      "rockCut": 1,
      "rutDepth": 0.48
    },
    {
      "type": "compound",
      "length": 445,
      "dy": 8.6,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.72,
      "parts": [
        {
          "frac": 0.28,
          "turn": 34,
          "width": 9.2,
          "opens": true
        },
        {
          "frac": 0.3,
          "turn": -28,
          "width": 8.8
        },
        {
          "frac": 0.42,
          "turn": 50,
          "width": 8.5,
          "tightens": true,
          "camber": -2.4
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 122,
      "side": 1,
      "dy": 6.4,
      "width": 8.6,
      "apexPos": 0.44,
      "apexWiden": 1.9,
      "camber": -4.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 265,
      "turn": 22,
      "dy": 3.2,
      "width": 9.2,
      "dip": 2.0,
      "dipPos": 0.5,
      "valley": 1,
      "rutDepth": 0.56
    },
    {
      "type": "crest",
      "length": 255,
      "turn": -18,
      "dy": 4.4,
      "width": 9.4,
      "crest": 4.4,
      "crestPos": 0.44,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 140,
      "turn": -6,
      "dy": 2.2,
      "wander": 2.0,
      "width": 8.8,
      "rockCut": -1,
      "valley": 1
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "style": "stone_arch",
      "name": "PUENTE DE PIEDRA ALTAS CUMBRES",
      "accentColor": 8550763
    },
    {
      "type": "compound",
      "length": 510,
      "dy": 6.8,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.78,
      "parts": [
        {
          "frac": 0.28,
          "turn": -36,
          "width": 9.6,
          "opens": true
        },
        {
          "frac": 0.22,
          "turn": 22,
          "width": 9.8
        },
        {
          "frac": 0.26,
          "turn": -44,
          "width": 9.0,
          "tightens": true,
          "camber": -2.5
        },
        {
          "frac": 0.24,
          "turn": 26,
          "width": 9.4
        }
      ]
    },
    {
      "type": "crest",
      "length": 270,
      "turn": 16,
      "dy": 2.2,
      "width": 10.0,
      "crest": 4.6,
      "crestPos": 0.48,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "kink",
      "length": 215,
      "turn": 28,
      "dy": -3.8,
      "width": 9.2,
      "crest": 2.4,
      "crestPos": 0.36,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 255,
      "angle": 126,
      "side": -1,
      "dy": -6.6,
      "width": 8.6,
      "apexPos": 0.54,
      "apexWiden": 2.0,
      "camber": 4.8,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "straight",
      "length": 145,
      "turn": 8,
      "dy": -2.6,
      "wander": 2.2,
      "width": 8.6,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "style": "cable_stayed",
      "name": "PUENTE COLGANTE GIULIO CESARE",
      "accentColor": 7042176
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -7.8,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.74,
      "parts": [
        {
          "frac": 0.34,
          "turn": 38,
          "width": 9.2,
          "opens": true
        },
        {
          "frac": 0.3,
          "turn": -30,
          "width": 8.9
        },
        {
          "frac": 0.36,
          "turn": 46,
          "width": 8.7,
          "tightens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 265,
      "turn": -24,
      "dy": -4.6,
      "width": 9.4,
      "dip": 2.1,
      "dipPos": 0.48,
      "rutDepth": 0.58,
      "valley": -1
    },
    {
      "type": "real_hairpin",
      "length": 245,
      "angle": 114,
      "side": 1,
      "dy": -4.8,
      "width": 9.0,
      "apexPos": 0.48,
      "apexWiden": 1.6,
      "camber": -3.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 285,
      "turn": -14,
      "dy": -3.4,
      "width": 9.8,
      "crest": 4.0,
      "crestPos": 0.52,
      "forest": 0.7
    },
    {
      "type": "curve",
      "length": 390,
      "turn": 22,
      "dy": -3.6,
      "width": 10.4,
      "opens": true,
      "forest": 0.8
    }
  ]
});
}
