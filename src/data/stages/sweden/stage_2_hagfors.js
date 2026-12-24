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
  "baseHalfWidth": 5.3,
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
    "gold": 152,
    "silver": 176,
    "bronze": 204
  },
  "seed": 312,
  "segments": [
    {
      "type": "straight",
      "length": 185,
      "turn": -8,
      "dy": 1.8,
      "wander": 2.2,
      "width": 10.6,
      "rutDepth": 0.58,
      "forest": 1.9
    },
    {
      "type": "compound",
      "length": 455,
      "dy": 3.0,
      "forest": 1.9,
      "rutDepth": 0.6,
      "parts": [
        {
          "frac": 0.36,
          "turn": -36,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 24,
          "width": 10.6
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 10.0,
          "tightens": true
        }
      ]
    },
    {
      "type": "straight",
      "length": 120,
      "turn": -4,
      "dy": -0.6,
      "wander": 1.5,
      "width": 9.8,
      "forest": 1.8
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
      "type": "real_hairpin",
      "length": 255,
      "angle": 118,
      "side": 1,
      "dy": 3.8,
      "width": 9.6,
      "apexPos": 0.46,
      "apexWiden": 1.7,
      "camber": -3.6,
      "valley": -1,
      "forest": 1.7
    },
    {
      "type": "crest",
      "length": 315,
      "turn": 14,
      "dy": 2.6,
      "width": 10.6,
      "crest": 4.6,
      "crestPos": 0.44,
      "forest": 1.9
    },
    {
      "type": "curve",
      "length": 265,
      "turn": 24,
      "dy": -1.8,
      "width": 10.4,
      "dip": 1.7,
      "dipPos": 0.48,
      "valley": -1,
      "rutDepth": 0.62,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -1.6,
      "valley": -1,
      "forest": 1.9,
      "rutDepth": 0.58,
      "parts": [
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.4,
          "opens": true
        },
        {
          "frac": 0.34,
          "turn": -32,
          "width": 10.0,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 24,
          "width": 10.4
        }
      ]
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": 14,
      "dy": 1.0,
      "name": "TÚNEL HAGFORS // 195M",
      "style": "stone_portal_amber"
    },
    {
      "type": "kink",
      "length": 255,
      "turn": -22,
      "dy": -2.6,
      "width": 10.2,
      "forest": 1.9,
      "rutDepth": 0.62
    },
    {
      "type": "curve",
      "length": 420,
      "turn": -46,
      "dy": 2.2,
      "width": 10.6,
      "tightens": true,
      "camber": 3.4,
      "valley": 1,
      "forest": 1.7
    },
    {
      "type": "crest",
      "length": 310,
      "turn": 10,
      "dy": -2.6,
      "width": 10.8,
      "crest": 5.0,
      "crestPos": 0.46,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 510,
      "dy": -2.2,
      "valley": 1,
      "forest": 1.7,
      "parts": [
        {
          "frac": 0.35,
          "turn": 30,
          "width": 10.6
        },
        {
          "frac": 0.35,
          "turn": -28,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 24,
          "width": 10.8,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 410,
      "turn": -16,
      "dy": -3.0,
      "width": 11.2,
      "opens": true,
      "forest": 1.6
    }
  ]
});
}
