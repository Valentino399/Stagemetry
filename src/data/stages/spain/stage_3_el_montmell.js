/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_3_el_montmell.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss3",
  "country": "spain",
  "code": "ES // SS3",
  "name": "EL MONTMELL FAST",
  "subtitle": "5.2 km Asfalto ancho de enlazadas rápidas • Curvas peraltadas de 5ta, túnel del Penedès y viaducto",
  "defaultWeather": "day",
  "baseHalfWidth": 6.1,
  "targetTimes": {
    "gold": 146,
    "silver": 168,
    "bronze": 195
  },
  "seed": 313,
  "segments": [
    {
      "type": "straight",
      "length": 240,
      "turn": 6,
      "dy": 2.8,
      "wander": 1.4,
      "width": 12.4,
      "forest": 1.1
    },
    {
      "type": "curve",
      "length": 360,
      "turn": 32,
      "dy": 4.2,
      "width": 12.2,
      "camber": -4.0,
      "valley": 1,
      "rockCut": -1,
      "forest": 1.2
    },
    {
      "type": "compound",
      "length": 540,
      "dy": 5.0,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.34,
      "forest": 1.1,
      "parts": [
        {
          "frac": 0.34,
          "turn": -28,
          "width": 12.2,
          "opens": true
        },
        {
          "frac": 0.32,
          "turn": 24,
          "width": 12.4
        },
        {
          "frac": 0.34,
          "turn": -36,
          "width": 11.8,
          "tightens": true
        }
      ]
    },
    {
      "type": "crest",
      "length": 300,
      "turn": 14,
      "dy": 2.4,
      "width": 12.2,
      "crest": 3.4,
      "crestPos": 0.48,
      "forest": 1.2
    },
    {
      "type": "curve",
      "length": 340,
      "turn": 44,
      "dy": -3.6,
      "width": 11.8,
      "camber": -4.2,
      "valley": -1,
      "forest": 1.2
    },
    {
      "type": "tunnel",
      "length": 190,
      "turn": -8,
      "dy": 1.2,
      "name": "TÚNEL ROCA EL MONTMELL // 190M",
      "style": "raw_rock",
      "rockTone": "dark"
    },
    {
      "type": "straight",
      "length": 250,
      "turn": -4,
      "dy": -2.8,
      "wander": 1.2,
      "width": 12.4,
      "valley": -1,
      "forest": 1.0
    },
    {
      "type": "compound",
      "length": 520,
      "dy": -4.6,
      "valley": -1,
      "undulation": 0.3,
      "forest": 1.1,
      "parts": [
        {
          "frac": 0.32,
          "turn": -34,
          "width": 12.0,
          "tightens": true
        },
        {
          "frac": 0.36,
          "turn": 38,
          "width": 12.0
        },
        {
          "frac": 0.32,
          "turn": -22,
          "width": 12.4,
          "opens": true
        }
      ]
    },
    {
      "type": "bridge",
      "length": 112,
      "turn": 0,
      "dy": 0.0,
      "name": "VIADUCTO DEL PENEDÈS",
      "style": "cable_stayed",
      "accentColor": 14410474
    },
    {
      "type": "curve",
      "length": 350,
      "turn": 38,
      "dy": 3.2,
      "width": 12.0,
      "camber": -3.8,
      "rockCut": -1,
      "forest": 1.2
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 116,
      "side": -1,
      "dy": 4.0,
      "width": 11.0,
      "apexPos": 0.5,
      "apexWiden": 2.2,
      "camber": 4.4,
      "valley": 1,
      "forest": 1.1
    },
    {
      "type": "straight",
      "length": 230,
      "turn": 8,
      "dy": -2.2,
      "wander": 1.2,
      "width": 12.4,
      "forest": 1.0
    },
    {
      "type": "compound",
      "length": 510,
      "dy": -3.2,
      "valley": 1,
      "undulation": 0.32,
      "forest": 1.1,
      "parts": [
        {
          "frac": 0.36,
          "turn": 28,
          "width": 12.2
        },
        {
          "frac": 0.32,
          "turn": -32,
          "width": 12.0
        },
        {
          "frac": 0.32,
          "turn": 20,
          "width": 12.4,
          "opens": true
        }
      ]
    },
    {
      "type": "curve",
      "length": 320,
      "turn": -26,
      "dy": -2.0,
      "width": 12.2,
      "camber": 3.6,
      "forest": 1.1
    },
    {
      "type": "straight",
      "length": 260,
      "turn": 4,
      "dy": -1.0,
      "wander": 1.0,
      "width": 12.4,
      "forest": 1.0
    }
  ]
});
}
