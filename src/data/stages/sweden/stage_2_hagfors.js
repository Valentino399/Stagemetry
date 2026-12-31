/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_2_hagfors.js
   PARTE 4 — SUECIA RECONSTRUIDO (Nieve variable, bancos
   irregulares destructibles, placas de hielo y bosques densos)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss2",
  "country": "sweden",
  "code": "SE // SS2",
  "name": "HAGFORS NIGHT MARATHON",
  "subtitle": "4.4 km Noche invernal en Hagfors • Caminos estrechos, placas de hielo, puente Norte y túnel",
  "defaultWeather": "night",
  "baseHalfWidth": 3.9,
  "fords": [
    {
      "u": 0.371,
      "len": 20,
      "name": "VADO HELADO HAGFORS"
    }
  ],
  "icePatches": [
    {
      "u": 0.112,
      "len": 50
    },
    {
      "u": 0.648,
      "len": 56
    },
    {
      "u": 0.836,
      "len": 48
    }
  ],
  "targetTimes": {
    "gold": 173,
    "silver": 201,
    "bronze": 233
  },
  "seed": 312,
  "segments": [
    {
      "type": "straight",
      "length": 148,
      "turn": 0,
      "dy": -1.4,
      "wander": 1.5,
      "width": 8.05,
      "forest": 1.77,
      "rutDepth": 0.48,
      "gripVar": 0.94
    },
    {
      "type": "compound",
      "length": 452,
      "dy": -1.1,
      "parts": [
        {
          "frac": 0.35,
          "turn": -46,
          "width": 8.46
        },
        {
          "frac": 0.34,
          "turn": 69,
          "width": 8.19,
          "tightens": true
        },
        {
          "frac": 0.31,
          "turn": -65,
          "width": 8.17,
          "camber": 0.1
        }
      ],
      "forest": 1.67,
      "rutDepth": 0.46
    },
    {
      "type": "chicane",
      "length": 170,
      "side": -1,
      "turn": 4,
      "dy": 1.4,
      "width": 7.23,
      "forest": 1.91,
      "rutDepth": 0.46
    },
    {
      "type": "bridge",
      "length": 94,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE HAGFORS NORTE",
      "style": "hanging_steel",
      "accentColor": 3886435
    },
    {
      "type": "curve",
      "length": 171,
      "turn": 79,
      "dy": 6.9,
      "width": 8.33,
      "entry": 0.18,
      "exit": 0.31,
      "opens": true,
      "camber": 0.0,
      "forest": 1.93,
      "rutDepth": 0.47
    },
    {
      "type": "compound",
      "length": 372,
      "dy": 4.8,
      "parts": [
        {
          "frac": 0.32,
          "turn": -65,
          "width": 7.06,
          "tightens": true
        },
        {
          "frac": 0.28,
          "turn": 59,
          "width": 7.23,
          "tightens": true,
          "camber": 2.1
        },
        {
          "frac": 0.36,
          "turn": -58,
          "width": 8.2,
          "camber": -0.4
        }
      ],
      "forest": 1.54,
      "rutDepth": 0.45,
      "gripVar": 0.9
    },
    {
      "type": "jump",
      "length": 233,
      "turn": 9,
      "dy": -4.0,
      "crest": 5.6,
      "crestPos": 0.49,
      "width": 7.83,
      "forest": 1.47,
      "rutDepth": 0.36
    },
    {
      "type": "compound",
      "length": 387,
      "dy": -6.4,
      "parts": [
        {
          "frac": 0.28,
          "turn": 60,
          "width": 7.1,
          "camber": 0.1
        },
        {
          "frac": 0.3,
          "turn": -68,
          "width": 7.09,
          "camber": 2.7
        },
        {
          "frac": 0.31,
          "turn": 64,
          "width": 8.12,
          "tightens": true
        }
      ],
      "forest": 1.43,
      "rutDepth": 0.47
    },
    {
      "type": "curve",
      "length": 123,
      "turn": -88,
      "dy": -6.2,
      "width": 7.83,
      "entry": 0.17,
      "exit": 0.27,
      "tightens": true,
      "forest": 1.76,
      "rutDepth": 0.39,
      "gripVar": 0.89
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": 0,
      "dy": 1.0,
      "name": "TÚNEL HAGFORS // 195M",
      "style": "stone_portal_amber"
    },
    {
      "type": "compound",
      "length": 410,
      "dy": -2.7,
      "parts": [
        {
          "frac": 0.31,
          "turn": 71,
          "width": 7.04
        },
        {
          "frac": 0.32,
          "turn": -55,
          "width": 7.66,
          "tightens": true
        },
        {
          "frac": 0.36,
          "turn": 72,
          "width": 7.18
        }
      ],
      "forest": 2.01,
      "rutDepth": 0.37,
      "gripVar": 0.95
    },
    {
      "type": "curve",
      "length": 153,
      "turn": -71,
      "dy": 3.5,
      "width": 7.87,
      "entry": 0.2,
      "exit": 0.18,
      "forest": 2.21,
      "rutDepth": 0.39
    },
    {
      "type": "straight",
      "length": 146,
      "turn": 0,
      "dy": 1.1,
      "wander": 0.9,
      "width": 7.35,
      "forest": 1.84,
      "rutDepth": 0.49,
      "gripVar": 0.91
    },
    {
      "type": "real_hairpin",
      "length": 172,
      "angle": 167,
      "side": 1,
      "dy": 6.7,
      "width": 7.13,
      "apexPos": 0.45,
      "apexWiden": 1.28,
      "camber": 1.6,
      "forest": 1.68,
      "rutDepth": 0.38,
      "gripVar": 0.94,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 124,
      "turn": -14,
      "dy": 3.2,
      "width": 7.06,
      "wander": 0,
      "forest": 1.94,
      "rutDepth": 0.34
    },
    {
      "type": "real_hairpin",
      "length": 153,
      "angle": 173,
      "side": -1,
      "dy": 6.4,
      "width": 7.65,
      "apexPos": 0.56,
      "apexWiden": 1.33,
      "camber": -1.9,
      "forest": 2.09,
      "rutDepth": 0.48,
      "gripVar": 0.91
    },
    {
      "type": "crest",
      "length": 260,
      "turn": 28,
      "dy": 2.5,
      "crest": 4.0,
      "crestPos": 0.44,
      "width": 7.27,
      "forest": 1.87,
      "rutDepth": 0.38
    },
    {
      "type": "s_bends",
      "length": 334,
      "amp": 36,
      "cycles": 2,
      "turn": 20,
      "dy": -0.7,
      "width": 7.42,
      "forest": 1.79,
      "rutDepth": 0.46,
      "gripVar": 0.92
    },
    {
      "type": "straight",
      "length": 163,
      "turn": 0,
      "dy": -0.7,
      "width": 7.43,
      "wander": 0.6,
      "forest": 2.14,
      "rutDepth": 0.4
    }
  ]
});
}
