/* ==========================================================
   03_PAISES_Y_TRAMOS/09_australia_outback/tramo_2_manjimup.js
   STAGEMETRY v5.18 — ENTORNO REAL CMR 04/2005
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "au_ss2",
  "country": "australia",
  "code": "AU // SS2",
  "name": "MANJIMUP",
  "subtitle": "4.1 km Australia • Bosque seco de eucaliptos karri al atardecer, gravilla roja suelta, cercas rurales y vado",
  "defaultWeather": "sunset",
  "surface": "gravel",
  "biome": "australia_outback",
  "baseHalfWidth": 3.95,
  "fords": [
    {
      "u": 0.36,
      "len": 24,
      "name": "VADO WARREN MANJIMUP"
    }
  ],
  "targetTimes": {
    "gold": 172,
    "silver": 199,
    "bronze": 231
  },
  "seed": 912,
  "segments": [
    {
      "type": "straight",
      "length": 162,
      "turn": 0,
      "dy": 0.9,
      "wander": 1.3,
      "width": 7.77,
      "forest": 1.24,
      "rutDepth": 0.43,
      "gripVar": 0.86
    },
    {
      "type": "jump",
      "length": 246,
      "turn": 1,
      "dy": -5.6,
      "crest": 6.2,
      "crestPos": 0.5,
      "width": 8.2,
      "forest": 1.09,
      "rutDepth": 0.41,
      "gripVar": 0.88
    },
    {
      "type": "chicane",
      "length": 170,
      "side": -1,
      "turn": 9,
      "dy": -2.4,
      "width": 7.65,
      "forest": 1.07,
      "rutDepth": 0.52,
      "rockCut": 1
    },
    {
      "type": "s_bends",
      "length": 374,
      "amp": 40,
      "cycles": 3,
      "turn": -11,
      "dy": 4.3,
      "width": 8.29,
      "forest": 1.28,
      "rutDepth": 0.43,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 161,
      "turn": 47,
      "dy": 2.2,
      "width": 7.01,
      "entry": 0.24,
      "exit": 0.23,
      "camber": -0.9,
      "forest": 1.22,
      "rutDepth": 0.43,
      "gripVar": 0.91,
      "rockCut": -1
    },
    {
      "type": "s_bends",
      "length": 299,
      "amp": 34,
      "cycles": 2,
      "turn": -14,
      "dy": 2.6,
      "width": 7.08,
      "forest": 1.22,
      "rutDepth": 0.38,
      "gripVar": 0.89
    },
    {
      "type": "curve",
      "length": 139,
      "turn": -78,
      "dy": -0.3,
      "width": 7.5,
      "entry": 0.28,
      "exit": 0.26,
      "forest": 1.28,
      "rutDepth": 0.42,
      "gripVar": 0.89
    },
    {
      "type": "compound",
      "length": 300,
      "dy": -6.3,
      "parts": [
        {
          "frac": 0.49,
          "turn": 55,
          "width": 7.11,
          "tightens": true
        },
        {
          "frac": 0.45,
          "turn": -51,
          "width": 7.83,
          "tightens": true
        }
      ],
      "forest": 0.95,
      "rutDepth": 0.48,
      "gripVar": 0.86
    },
    {
      "type": "bridge",
      "length": 90,
      "turn": 0,
      "dy": 0.0,
      "name": "PUENTE KARRI MANJIMUP",
      "style": "steel_arch",
      "accentColor": 8209712
    },
    {
      "type": "jump",
      "length": 245,
      "turn": 6,
      "dy": -2.5,
      "crest": 5.4,
      "crestPos": 0.46,
      "width": 8.43,
      "forest": 0.92,
      "rutDepth": 0.4,
      "gripVar": 0.92
    },
    {
      "type": "s_bends",
      "length": 264,
      "amp": 44,
      "cycles": 2,
      "turn": 22,
      "dy": -4.3,
      "width": 8.46,
      "forest": 1.16,
      "rutDepth": 0.39,
      "gripVar": 0.91
    },
    {
      "type": "straight",
      "length": 149,
      "turn": 0,
      "dy": -1.7,
      "wander": 1.0,
      "width": 7.47,
      "forest": 1.19,
      "rutDepth": 0.41,
      "rockCut": -1
    },
    {
      "type": "real_hairpin",
      "length": 147,
      "angle": 151,
      "side": -1,
      "dy": 5.2,
      "width": 7.6,
      "apexPos": 0.46,
      "apexWiden": 0.94,
      "camber": -1.5,
      "forest": 1.44,
      "rutDepth": 0.53,
      "gripVar": 0.86
    },
    {
      "type": "curve",
      "length": 163,
      "turn": 16,
      "dy": 5.1,
      "width": 7.35,
      "wander": 0,
      "forest": 1.41,
      "rutDepth": 0.51,
      "gripVar": 0.92
    },
    {
      "type": "real_hairpin",
      "length": 157,
      "angle": 152,
      "side": 1,
      "dy": 6.1,
      "width": 7.88,
      "apexPos": 0.41,
      "apexWiden": 0.99,
      "camber": 1.4,
      "forest": 1.07,
      "rutDepth": 0.39,
      "gripVar": 0.89
    },
    {
      "type": "curve",
      "length": 158,
      "turn": -49,
      "dy": 6.9,
      "width": 7.6,
      "entry": 0.18,
      "exit": 0.18,
      "forest": 1.07,
      "rutDepth": 0.49,
      "gripVar": 0.93
    },
    {
      "type": "compound",
      "length": 292,
      "dy": 6.3,
      "parts": [
        {
          "frac": 0.46,
          "turn": 69,
          "width": 7.03,
          "tightens": true
        },
        {
          "frac": 0.5,
          "turn": -65,
          "width": 7.61,
          "tightens": true
        }
      ],
      "forest": 1.25,
      "rutDepth": 0.5,
      "rockCut": -1
    },
    {
      "type": "jump",
      "length": 246,
      "turn": 4,
      "dy": 0.7,
      "crest": 4.8,
      "crestPos": 0.45,
      "width": 8.16,
      "forest": 1.03,
      "rutDepth": 0.46,
      "gripVar": 0.91
    },
    {
      "type": "curve",
      "length": 177,
      "turn": 32.3,
      "dy": 1.0,
      "width": 7.39,
      "wander": 0,
      "forest": 0.79,
      "rutDepth": 0.52,
      "valley": 1
    }
  ]
});
}
