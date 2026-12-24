/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_2_jyvaskyla.js
   PARTE 3 — TRAMO RECONSTRUIDO CON GEOMETRÍA REALISTA DE RALLY
   (Clotoides asimétricas, ancho variable, peraltes, puentes
    a escala real y vados encajados en depresiones naturales)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss2",
  "country": "finland",
  "code": "FI // SS2",
  "name": "JYVÄSKYLÄ DEEP FOREST",
  "subtitle": "4.9 km Bosque boreal al atardecer • Puente Päijänne, túnel rocoso Kallio, rasantes y 2 vados",
  "defaultWeather": "sunset",
  "baseHalfWidth": 5.6,
  "fords": [
    {
      "u": 0.418,
      "len": 24,
      "name": "VADO BOSQUE JYVÄSKYLÄ"
    },
    {
      "u": 0.771,
      "len": 22,
      "name": "VADO RÍO KALLIO"
    }
  ],
  "targetTimes": {
    "gold": 154,
    "silver": 178,
    "bronze": 206
  },
  "seed": 112,
  "segments": [
    {
      "type": "straight",
      "length": 200,
      "turn": -8,
      "dy": 2.2,
      "wander": 2.6,
      "width": 11.4,
      "forest": 1.9
    },
    {
      "type": "compound",
      "length": 465,
      "dy": 3.4,
      "forest": 2.0,
      "undulation": 0.62,
      "parts": [
        {
          "frac": 0.36,
          "turn": -34,
          "width": 11.0,
          "tightens": true
        },
        {
          "frac": 0.28,
          "turn": 22,
          "width": 11.4
        },
        {
          "frac": 0.36,
          "turn": -28,
          "width": 10.8,
          "opens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 12,
      "dy": 1.8,
      "width": 11.4,
      "crest": 4.8,
      "crestPos": 0.45,
      "valley": -1,
      "forest": 1.8
    },
    {
      "type": "straight",
      "length": 130,
      "turn": 4,
      "dy": -0.8,
      "wander": 1.6,
      "width": 10.8,
      "valley": -1,
      "forest": 1.7
    },
    {
      "type": "bridge",
      "length": 98,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE PÄIJÄNNE",
      "style": "hanging_steel",
      "accentColor": 2902638
    },
    {
      "type": "curve",
      "length": 395,
      "turn": 50,
      "dy": 4.0,
      "width": 11.0,
      "tightens": true,
      "camber": -3.4,
      "rockCut": -1,
      "forest": 2.0
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 10,
      "dy": 1.0,
      "name": "TÚNEL ROCA KALLIO // 185M",
      "style": "raw_rock",
      "rockTone": "granite"
    },
    {
      "type": "curve",
      "length": 295,
      "turn": -24,
      "dy": -2.4,
      "width": 11.2,
      "dip": 1.9,
      "dipPos": 0.54,
      "valley": 1,
      "forest": 1.8,
      "rutDepth": 0.48
    },
    {
      "type": "crest",
      "length": 335,
      "turn": -16,
      "dy": 2.8,
      "width": 11.4,
      "crest": 5.5,
      "crestPos": 0.48,
      "forest": 1.9
    },
    {
      "type": "compound",
      "length": 555,
      "dy": -3.6,
      "forest": 1.9,
      "undulation": 0.65,
      "parts": [
        {
          "frac": 0.32,
          "turn": 38,
          "width": 10.8,
          "tightens": true
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 11.2
        },
        {
          "frac": 0.34,
          "turn": 26,
          "width": 11.0,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 255,
      "angle": 110,
      "side": 1,
      "dy": -3.0,
      "width": 10.4,
      "apexPos": 0.5,
      "apexWiden": 1.7,
      "camber": -3.5,
      "forest": 1.8
    },
    {
      "type": "crest",
      "length": 300,
      "turn": -14,
      "dy": -2.2,
      "width": 11.2,
      "crest": 4.8,
      "crestPos": 0.44,
      "forest": 1.7
    },
    {
      "type": "curve",
      "length": 265,
      "turn": -26,
      "dy": -2.0,
      "width": 11.0,
      "dip": 1.8,
      "dipPos": 0.5,
      "valley": 1,
      "forest": 1.6,
      "rutDepth": 0.48
    },
    {
      "type": "compound",
      "length": 480,
      "dy": -1.8,
      "valley": 1,
      "forest": 1.6,
      "parts": [
        {
          "frac": 0.44,
          "turn": -32,
          "width": 11.4,
          "opens": true
        },
        {
          "frac": 0.26,
          "turn": 16,
          "width": 11.6
        },
        {
          "frac": 0.3,
          "turn": -20,
          "width": 11.2
        }
      ]
    },
    {
      "type": "curve",
      "length": 410,
      "turn": 18,
      "dy": -2.2,
      "width": 11.6,
      "opens": true,
      "forest": 1.6
    }
  ]
});
}
