/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_1_cataluna.js
   PARTE 5 — ESPAÑA & MONTE CARLO RECONSTRUIDOS
   (Asfalto peraltado, saltos de rasante, horquillas alpinas,
    hielo negro progresivo y atmósfera Col de Turini a full)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss1",
  "country": "spain",
  "code": "ES // SS1",
  "name": "CATALUNYA GRAND PASS",
  "subtitle": "4.7 km Asfalto mediterráneo • Curvas peraltadas, 2 saltos, viaducto Priorat y 2 túneles",
  "defaultWeather": "day",
  "baseHalfWidth": 5.6,
  "fords": [
    {
      "u": 0.56,
      "len": 20,
      "name": "TORRENTE PRIORAT"
    },
    {
      "u": 0.875,
      "len": 22,
      "name": "VADO MONTSERRAT"
    }
  ],
  "targetTimes": {
    "gold": 148,
    "silver": 170,
    "bronze": 198
  },
  "seed": 211,
  "segments": [
    {
      "type": "straight",
      "length": 195,
      "turn": 10,
      "dy": 4.0,
      "wander": 1.8,
      "width": 11.4,
      "undulation": 0.3,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "compound",
      "length": 440,
      "dy": 7.6,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.32,
      "parts": [
        {
          "frac": 0.36,
          "turn": 36,
          "width": 11.2,
          "camber": -4.2,
          "opens": true
        },
        {
          "frac": 0.28,
          "turn": -24,
          "width": 11.0,
          "camber": 3.6
        },
        {
          "frac": 0.36,
          "turn": 32,
          "width": 10.6,
          "camber": -4.4,
          "tightens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 275,
      "turn": 8,
      "dy": 3.2,
      "width": 11.0,
      "crest": 4.4,
      "crestPos": 0.46,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "tunnel",
      "length": 185,
      "turn": 12,
      "dy": 2.6,
      "name": "GALERÍA COLL DE LILLA // 185M",
      "style": "avalanche_gallery",
      "openSide": 1
    },
    {
      "type": "curve",
      "length": 370,
      "turn": 46,
      "dy": 6.2,
      "width": 11.0,
      "tightens": true,
      "camber": -4.6,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 250,
      "angle": 118,
      "side": -1,
      "dy": 5.4,
      "width": 10.2,
      "apexPos": 0.45,
      "apexWiden": 1.8,
      "camber": 4.8,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "straight",
      "length": 140,
      "turn": 8,
      "dy": 2.0,
      "wander": 1.6,
      "width": 10.4,
      "rockCut": 1,
      "valley": -1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "VIADUCTO PRIORAT",
      "style": "stone_arch",
      "accentColor": 10260088
    },
    {
      "type": "compound",
      "length": 485,
      "dy": 4.8,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.34,
      "parts": [
        {
          "frac": 0.32,
          "turn": -36,
          "width": 11.0,
          "camber": 4.4
        },
        {
          "frac": 0.32,
          "turn": 28,
          "width": 11.2,
          "camber": -4.0,
          "opens": true
        },
        {
          "frac": 0.36,
          "turn": -32,
          "width": 10.8,
          "camber": 4.2,
          "tightens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 250,
      "turn": -24,
      "dy": 2.2,
      "width": 11.0,
      "dip": 1.7,
      "dipPos": 0.5,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "real_hairpin",
      "length": 255,
      "angle": 116,
      "side": 1,
      "dy": -3.4,
      "width": 10.2,
      "apexPos": 0.54,
      "apexWiden": 1.7,
      "camber": -4.5,
      "rockCut": 1
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 14,
      "dy": -5.2,
      "width": 11.2,
      "crest": 4.8,
      "crestPos": 0.44,
      "camber": -3.2,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": -14,
      "dy": -3.6,
      "name": "TÚNEL ROCA MONTSERRAT // 195M",
      "style": "raw_rock",
      "rockTone": "warm"
    },
    {
      "type": "compound",
      "length": 495,
      "dy": -7.6,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.32,
      "parts": [
        {
          "frac": 0.34,
          "turn": -38,
          "width": 11.0,
          "camber": 4.4,
          "tightens": true
        },
        {
          "frac": 0.3,
          "turn": 24,
          "width": 11.2,
          "camber": -3.8
        },
        {
          "frac": 0.36,
          "turn": -28,
          "width": 11.0,
          "camber": 4.0,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 255,
      "turn": 22,
      "dy": -4.4,
      "width": 11.0,
      "dip": 1.6,
      "dipPos": 0.48,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 370,
      "turn": -16,
      "dy": -5.2,
      "width": 11.6,
      "opens": true
    }
  ]
});
}
