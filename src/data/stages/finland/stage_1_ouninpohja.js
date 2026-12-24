/* ==========================================================
   03_PAISES_Y_TRAMOS/01_finlandia_grava/tramo_1_ouninpohja.js
   PARTE 3 — TRAMO RECONSTRUIDO CON GEOMETRÍA REALISTA DE RALLY
   (Clotoides asimétricas, ancho variable, peraltes, puentes
    a escala real y vados encajados en depresiones naturales)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "fi_ss1",
  "country": "finland",
  "code": "FI // SS1",
  "name": "OUNINPOHJA MARATHON",
  "subtitle": "6.0 km Grava nórdica • Rasantes ciegas naturales, bosques boreales, 2 puentes de madera y 2 vados",
  "defaultWeather": "day",
  "baseHalfWidth": 5.9,
  "fords": [
    {
      "u": 0.215,
      "len": 24,
      "name": "VADO ARROYO OUNINPOHJA"
    },
    {
      "u": 0.748,
      "len": 26,
      "name": "VADO LAGO KAKARISTO"
    }
  ],
  "targetTimes": {
    "gold": 176,
    "silver": 202,
    "bronze": 234
  },
  "seed": 111,
  "segments": [
    {
      "type": "straight",
      "length": 250,
      "turn": 6,
      "dy": 2.4,
      "wander": 2.5,
      "width": 12.2,
      "crest": 4.2,
      "crestPos": 0.58,
      "forest": 1.7
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 30,
      "dy": 2.2,
      "width": 11.8,
      "opens": true,
      "crest": 3.8,
      "crestPos": 0.34,
      "camber": -2.8,
      "valley": 1,
      "forest": 1.6
    },
    {
      "type": "compound",
      "length": 510,
      "dy": 1.4,
      "valley": 1,
      "forest": 1.7,
      "undulation": 0.62,
      "parts": [
        {
          "frac": 0.36,
          "turn": -24,
          "width": 11.8,
          "opens": true
        },
        {
          "frac": 0.28,
          "turn": 14,
          "width": 12.0
        },
        {
          "frac": 0.36,
          "turn": 36,
          "width": 11.2,
          "tightens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 265,
      "turn": -18,
      "dy": -2.2,
      "width": 11.4,
      "dip": 1.9,
      "dipPos": 0.48,
      "forest": 1.7,
      "rutDepth": 0.46
    },
    {
      "type": "crest",
      "length": 345,
      "turn": -10,
      "dy": 3.0,
      "width": 11.8,
      "crest": 5.6,
      "crestPos": 0.46,
      "forest": 1.9
    },
    {
      "type": "straight",
      "length": 155,
      "turn": 4,
      "dy": -1.2,
      "wander": 1.8,
      "width": 11.0,
      "forest": 1.8
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE JÄMSÄ // MADERA",
      "style": "timber_truss",
      "accentColor": 6045222
    },
    {
      "type": "curve",
      "length": 430,
      "turn": 44,
      "dy": 3.8,
      "width": 11.6,
      "tightens": true,
      "camber": -3.6,
      "forest": 2.0
    },
    {
      "type": "kink",
      "length": 270,
      "turn": -24,
      "dy": -2.6,
      "width": 11.2,
      "crest": 3.4,
      "crestPos": 0.5,
      "forest": 1.7
    },
    {
      "type": "crest",
      "length": 365,
      "turn": 12,
      "dy": 2.4,
      "width": 11.8,
      "crest": 6.2,
      "crestPos": 0.44,
      "forest": 1.8
    },
    {
      "type": "real_hairpin",
      "length": 255,
      "angle": 102,
      "side": -1,
      "dy": -3.4,
      "width": 10.6,
      "apexPos": 0.48,
      "apexWiden": 1.8,
      "camber": 3.6,
      "forest": 1.5
    },
    {
      "type": "compound",
      "length": 580,
      "dy": 2.4,
      "valley": -1,
      "forest": 1.6,
      "undulation": 0.68,
      "parts": [
        {
          "frac": 0.3,
          "turn": -22,
          "width": 11.8
        },
        {
          "frac": 0.22,
          "turn": 12,
          "width": 12.2
        },
        {
          "frac": 0.26,
          "turn": -38,
          "width": 11.2,
          "tightens": true
        },
        {
          "frac": 0.22,
          "turn": 24,
          "width": 11.6,
          "opens": true
        }
      ]
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KAKARISTO",
      "style": "steel_arch",
      "accentColor": 3363960
    },
    {
      "type": "crest",
      "length": 345,
      "turn": 14,
      "dy": -2.2,
      "width": 11.8,
      "crest": 5.4,
      "crestPos": 0.46,
      "forest": 1.9
    },
    {
      "type": "curve",
      "length": 275,
      "turn": 24,
      "dy": -2.8,
      "width": 11.4,
      "dip": 2.0,
      "dipPos": 0.5,
      "valley": -1,
      "forest": 1.5,
      "rutDepth": 0.48
    },
    {
      "type": "compound",
      "length": 510,
      "dy": -2.0,
      "forest": 1.7,
      "undulation": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": -30,
          "width": 11.6
        },
        {
          "frac": 0.32,
          "turn": 36,
          "width": 11.0,
          "tightens": true,
          "camber": -3.0
        },
        {
          "frac": 0.34,
          "turn": -18,
          "width": 12.0,
          "opens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 340,
      "turn": 10,
      "dy": -1.6,
      "width": 12.0,
      "crest": 4.8,
      "crestPos": 0.5,
      "forest": 1.6
    },
    {
      "type": "curve",
      "length": 440,
      "turn": -26,
      "dy": -2.8,
      "width": 12.2,
      "opens": true,
      "forest": 1.6
    }
  ]
});
}
