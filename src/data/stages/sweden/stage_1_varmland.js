/* ==========================================================
   03_PAISES_Y_TRAMOS/02_suecia_nieve/tramo_1_varmland.js
   PARTE 4 — SUECIA RECONSTRUIDO (Nieve variable, bancos
   irregulares destructibles, placas de hielo y bosques densos)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "se_ss1",
  "country": "sweden",
  "code": "SE // SS1",
  "name": "VÄRMLAND SNOWWAY PRO",
  "subtitle": "4.8 km Nieve & Hielo en bosque boreal • Bancos destructibles, 2 puentes helados y Gran Rasante",
  "defaultWeather": "snowfall",
  "baseHalfWidth": 5.5,
  "fords": [
    {
      "u": 0.301,
      "len": 20,
      "name": "ARROYO DESHIELO VÄRMLAND"
    }
  ],
  "icePatches": [
    {
      "u": 0.196,
      "len": 54
    },
    {
      "u": 0.463,
      "len": 58
    },
    {
      "u": 0.748,
      "len": 52
    }
  ],
  "targetTimes": {
    "gold": 164,
    "silver": 190,
    "bronze": 220
  },
  "seed": 311,
  "segments": [
    {
      "type": "straight",
      "length": 205,
      "turn": 8,
      "dy": 2.4,
      "wander": 2.4,
      "width": 11.2,
      "rutDepth": 0.56,
      "forest": 1.8
    },
    {
      "type": "compound",
      "length": 465,
      "dy": 3.6,
      "forest": 1.9,
      "rutDepth": 0.58,
      "undulation": 0.52,
      "parts": [
        {
          "frac": 0.34,
          "turn": 34,
          "width": 10.6,
          "tightens": true,
          "camber": -2.6
        },
        {
          "frac": 0.28,
          "turn": -24,
          "width": 11.0
        },
        {
          "frac": 0.38,
          "turn": 32,
          "width": 10.2,
          "tightens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 295,
      "turn": -12,
      "dy": 1.8,
      "width": 10.8,
      "crest": 4.4,
      "crestPos": 0.45,
      "valley": 1,
      "forest": 1.7
    },
    {
      "type": "straight",
      "length": 135,
      "turn": -4,
      "dy": -0.8,
      "wander": 1.6,
      "width": 10.2,
      "valley": 1,
      "forest": 1.7
    },
    {
      "type": "bridge",
      "length": 92,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KLARÄLVEN // HIELO",
      "style": "steel_arch",
      "accentColor": 9381928
    },
    {
      "type": "curve",
      "length": 360,
      "turn": 46,
      "dy": 2.4,
      "width": 10.6,
      "tightens": true,
      "dip": 1.8,
      "dipPos": 0.46,
      "rutDepth": 0.62,
      "forest": 2.0
    },
    {
      "type": "straight",
      "length": 145,
      "turn": 6,
      "dy": 1.4,
      "wander": 1.8,
      "width": 10.4,
      "rockCut": -1,
      "forest": 1.9
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": -12,
      "dy": 1.0,
      "name": "GALERÍA ANTI-ALUDES VÄRMLAND // 185M",
      "style": "avalanche_gallery",
      "openSide": -1
    },
    {
      "type": "compound",
      "length": 540,
      "dy": -3.4,
      "valley": -1,
      "forest": 1.9,
      "rutDepth": 0.6,
      "parts": [
        {
          "frac": 0.3,
          "turn": -38,
          "width": 10.4,
          "tightens": true,
          "camber": 2.8
        },
        {
          "frac": 0.36,
          "turn": 30,
          "width": 10.8,
          "opens": true
        },
        {
          "frac": 0.34,
          "turn": -30,
          "width": 10.2,
          "tightens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 255,
      "angle": 116,
      "side": -1,
      "dy": 2.6,
      "width": 9.8,
      "apexPos": 0.45,
      "apexWiden": 1.8,
      "camber": 3.8,
      "forest": 1.8
    },
    {
      "type": "crest",
      "length": 325,
      "turn": 14,
      "dy": 2.4,
      "width": 10.8,
      "crest": 5.0,
      "crestPos": 0.48,
      "forest": 1.7
    },
    {
      "type": "kink",
      "length": 245,
      "turn": 22,
      "dy": -3.2,
      "width": 10.4,
      "valley": -1,
      "rutDepth": 0.58
    },
    {
      "type": "compound",
      "length": 520,
      "dy": -3.6,
      "forest": 1.9,
      "rutDepth": 0.56,
      "parts": [
        {
          "frac": 0.36,
          "turn": -28,
          "width": 10.6
        },
        {
          "frac": 0.28,
          "turn": 24,
          "width": 11.0,
          "opens": true
        },
        {
          "frac": 0.36,
          "turn": -24,
          "width": 10.2,
          "tightens": true
        }
      ]
    },
    {
      "type": "bridge",
      "length": 88,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE GRAN RASANTE",
      "style": "covered_timber",
      "accentColor": 4994856
    },
    {
      "type": "crest",
      "length": 350,
      "turn": 8,
      "dy": -1.8,
      "width": 11.4,
      "crest": 6.2,
      "crestPos": 0.44,
      "forest": 1.8
    },
    {
      "type": "curve",
      "length": 440,
      "turn": -24,
      "dy": -2.4,
      "width": 11.6,
      "opens": true,
      "forest": 1.6
    }
  ]
});
}
