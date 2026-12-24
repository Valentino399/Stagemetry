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
  "baseHalfWidth": 5.5,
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
    "gold": 144,
    "silver": 166,
    "bronze": 194
  },
  "seed": 212,
  "segments": [
    {
      "type": "curve",
      "length": 390,
      "turn": -40,
      "dy": 7.0,
      "width": 11.0,
      "tightens": true,
      "camber": 4.2,
      "gripVar": 0.96,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 485,
      "dy": 6.4,
      "valley": -1,
      "rockCut": 1,
      "undulation": 0.32,
      "parts": [
        {
          "frac": 0.36,
          "turn": -24,
          "width": 10.8,
          "opens": true
        },
        {
          "frac": 0.3,
          "turn": 34,
          "width": 10.6,
          "tightens": true,
          "camber": -3.8,
          "gripVar": 0.94
        },
        {
          "frac": 0.34,
          "turn": -28,
          "width": 11.0
        }
      ]
    },
    {
      "type": "straight",
      "length": 130,
      "turn": -4,
      "dy": 1.6,
      "wander": 1.4,
      "width": 10.4,
      "valley": -1,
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
      "type": "real_hairpin",
      "length": 250,
      "angle": 118,
      "side": 1,
      "dy": 5.0,
      "width": 10.2,
      "apexPos": 0.46,
      "apexWiden": 1.7,
      "camber": -4.4,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 270,
      "turn": 12,
      "dy": 3.4,
      "width": 10.8,
      "crest": 4.0,
      "crestPos": 0.45,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 255,
      "turn": 28,
      "dy": 2.4,
      "width": 10.8,
      "dip": 1.7,
      "dipPos": 0.48,
      "gripVar": 0.92,
      "valley": 1
    },
    {
      "type": "compound",
      "length": 470,
      "dy": 4.6,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.32,
      "parts": [
        {
          "frac": 0.34,
          "turn": 34,
          "width": 11.0,
          "camber": -4.2
        },
        {
          "frac": 0.32,
          "turn": -26,
          "width": 10.8,
          "camber": 3.8
        },
        {
          "frac": 0.34,
          "turn": 32,
          "width": 10.6,
          "tightens": true,
          "gripVar": 0.94
        }
      ]
    },
    {
      "type": "tunnel",
      "length": 195,
      "turn": 18,
      "dy": -1.6,
      "name": "TÚNEL ROCA DAURADA // 195M",
      "style": "raw_rock",
      "rockTone": "warm"
    },
    {
      "type": "crest",
      "length": 290,
      "turn": -18,
      "dy": -5.0,
      "width": 10.8,
      "crest": 4.6,
      "crestPos": 0.46,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "curve",
      "length": 390,
      "turn": 42,
      "dy": -6.0,
      "width": 11.0,
      "opens": true,
      "camber": -4.2,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 250,
      "angle": 116,
      "side": -1,
      "dy": -4.8,
      "width": 10.2,
      "apexPos": 0.52,
      "apexWiden": 1.7,
      "camber": 4.2,
      "rockCut": 1
    },
    {
      "type": "curve",
      "length": 255,
      "turn": -26,
      "dy": -3.8,
      "width": 10.8,
      "dip": 1.6,
      "dipPos": 0.5,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "compound",
      "length": 440,
      "dy": -4.4,
      "valley": -1,
      "rockCut": 1,
      "parts": [
        {
          "frac": 0.42,
          "turn": 26,
          "width": 11.0
        },
        {
          "frac": 0.58,
          "turn": -22,
          "width": 11.4,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 360,
      "turn": 16,
      "dy": -3.4,
      "width": 11.6,
      "opens": true
    }
  ]
});
}
