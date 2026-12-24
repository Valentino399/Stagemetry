/* ==========================================================
   03_PAISES_Y_TRAMOS/03_espana_asfalto/tramo_4_riudecanyes.js
   STAGEMETRY v5.7 — TRAMO INDEPENDIENTE (RUTA ÚNICA)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "es_ss4",
  "country": "spain",
  "code": "ES // SS4",
  "name": "RIUDECANYES PASS",
  "subtitle": "4.6 km Asfalto técnico de montaña • 4 horquillas con piano, 2 puentes de piedra y descenso al atardecer",
  "defaultWeather": "sunset",
  "baseHalfWidth": 5.35,
  "targetTimes": {
    "gold": 144,
    "silver": 166,
    "bronze": 192
  },
  "seed": 314,
  "segments": [
    {
      "type": "straight",
      "length": 175,
      "turn": -6,
      "dy": 3.0,
      "wander": 1.2,
      "width": 10.8,
      "rockCut": 1,
      "forest": 1.3
    },
    {
      "type": "curve",
      "length": 310,
      "turn": 48,
      "dy": 5.2,
      "width": 10.6,
      "tightens": true,
      "camber": -4.2,
      "valley": -1,
      "rockCut": 1,
      "forest": 1.3
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 128,
      "side": 1,
      "dy": 5.8,
      "width": 9.8,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "camber": -4.6,
      "valley": -1,
      "rockCut": 1
    },
    {
      "type": "bridge",
      "length": 96,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE RIUDECANYES",
      "style": "stone_arch",
      "accentColor": 9996916
    },
    {
      "type": "compound",
      "length": 440,
      "dy": 4.4,
      "valley": 1,
      "rockCut": -1,
      "undulation": 0.3,
      "forest": 1.2,
      "parts": [
        {
          "frac": 0.34,
          "turn": -42,
          "width": 10.4,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 34,
          "width": 10.6
        },
        {
          "frac": 0.34,
          "turn": -30,
          "width": 10.4
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 124,
      "side": -1,
      "dy": 5.0,
      "width": 9.8,
      "apexPos": 0.52,
      "apexWiden": 2.1,
      "camber": 4.5,
      "valley": 1,
      "rockCut": -1
    },
    {
      "type": "crest",
      "length": 265,
      "turn": 16,
      "dy": -2.4,
      "width": 10.8,
      "crest": 3.6,
      "crestPos": 0.46,
      "forest": 1.2
    },
    {
      "type": "curve",
      "length": 320,
      "turn": 50,
      "dy": -4.8,
      "width": 10.4,
      "tightens": true,
      "camber": -4.2,
      "valley": -1,
      "forest": 1.2
    },
    {
      "type": "real_hairpin",
      "length": 230,
      "angle": 126,
      "side": 1,
      "dy": -4.6,
      "width": 9.8,
      "apexPos": 0.48,
      "apexWiden": 2.2,
      "camber": -4.6,
      "valley": -1
    },
    {
      "type": "straight",
      "length": 180,
      "turn": -8,
      "dy": -2.0,
      "wander": 1.2,
      "width": 10.8,
      "forest": 1.2
    },
    {
      "type": "bridge",
      "length": 98,
      "turn": 0,
      "dy": 0.0,
      "name": "VIADUCTO D'ESCORNALBOU",
      "style": "steel_arch",
      "accentColor": 3103612
    },
    {
      "type": "compound",
      "length": 460,
      "dy": -5.2,
      "valley": 1,
      "undulation": 0.28,
      "forest": 1.2,
      "parts": [
        {
          "frac": 0.35,
          "turn": 38,
          "width": 10.6
        },
        {
          "frac": 0.33,
          "turn": -46,
          "width": 10.2,
          "tightens": true
        },
        {
          "frac": 0.32,
          "turn": 28,
          "width": 10.8,
          "opens": true
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 225,
      "angle": 122,
      "side": -1,
      "dy": -4.2,
      "width": 9.8,
      "apexPos": 0.5,
      "apexWiden": 2.1,
      "camber": 4.4,
      "valley": 1
    },
    {
      "type": "curve",
      "length": 295,
      "turn": 34,
      "dy": -2.8,
      "width": 10.8,
      "opens": true,
      "forest": 1.2
    },
    {
      "type": "straight",
      "length": 225,
      "turn": -4,
      "dy": -1.4,
      "wander": 1.0,
      "width": 11.2,
      "forest": 1.1
    }
  ]
});
}
