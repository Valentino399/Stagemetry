/* ==========================================================
   STAGEMETRY v6.2.26 — HAFREN — SWEET LAMB (GALES/UK, 13.9 KM)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "uk_ss4",
  "country": "uk",
  "code": "UK // SS4",
  "name": "HAFREN — SWEET LAMB",
  "subtitle": "13.9 km Endurance • Bosque denso de Gales, grava húmeda y barro, saltos moderados, 3 puentes y 2 vados",
  "defaultWeather": "overcast",
  "surface": "gravel",
  "biome": "uk_wales_forest",
  "baseHalfWidth": 4.65,
  "marathon": true,
  "deepForest": true,
  "fords": [
    {
      "u": 0.27,
      "len": 24,
      "name": "VADO SWEET LAMB"
    },
    {
      "u": 0.72,
      "len": 26,
      "name": "VADO BOSQUE HAFREN"
    }
  ],
  "targetTimes": {
    "gold": 400,
    "silver": 430,
    "bronze": 465
  },
  "seed": 1401,
  "segments": [
    {
      "type": "straight",
      "length": 255,
      "turn": 0,
      "dy": 3,
      "wander": 1.5,
      "width": 9.6,
      "forest": 2.6,
      "rutDepth": 0.44,
      "gripVar": 0.9
    },
    {
      "type": "curve",
      "length": 285,
      "turn": 34,
      "dy": -4,
      "width": 9.2,
      "forest": 2.8,
      "rutDepth": 0.48,
      "gripVar": 0.88
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -24,
      "dy": 5,
      "crest": 4.6,
      "width": 9.0,
      "forest": 2.7,
      "gripVar": 0.9
    },
    {
      "type": "s_bends",
      "length": 480,
      "amp": 34,
      "cycles": 2,
      "turn": 16,
      "dy": -6,
      "width": 9.0,
      "forest": 2.8,
      "rutDepth": 0.54,
      "gripVar": 0.85
    },
    {
      "type": "compound",
      "length": 470,
      "dy": 4,
      "forest": 2.9,
      "rutDepth": 0.56,
      "gripVar": 0.84,
      "parts": [
        {
          "frac": 0.34,
          "turn": -42,
          "tightens": true,
          "width": 8.8
        },
        {
          "frac": 0.33,
          "turn": 38,
          "width": 8.8
        },
        {
          "frac": 0.33,
          "turn": -26,
          "width": 9.2
        }
      ]
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 124,
      "side": 1,
      "dy": 5,
      "width": 8.4,
      "apexPos": 0.44,
      "apexWiden": 1.8,
      "forest": 2.6,
      "rutDepth": 0.6,
      "gripVar": 0.86
    },
    {
      "type": "straight",
      "length": 240,
      "turn": -10,
      "dy": 3,
      "wander": 1.8,
      "width": 9.2,
      "forest": 2.7,
      "rutDepth": 0.5,
      "gripVar": 0.88
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 122,
      "side": -1,
      "dy": 4,
      "width": 8.4,
      "apexPos": 0.46,
      "apexWiden": 1.8,
      "forest": 2.6,
      "rutDepth": 0.6,
      "gripVar": 0.86
    },
    {
      "type": "bridge",
      "length": 150,
      "turn": 0,
      "dy": 0,
      "width": 7.8
    },
    {
      "type": "curve",
      "length": 295,
      "turn": 48,
      "dy": -5,
      "width": 9.0,
      "tightens": true,
      "camber": -2.8,
      "forest": 2.8,
      "gripVar": 0.86
    },
    {
      "type": "jump",
      "length": 255,
      "turn": -4,
      "dy": -4,
      "crest": 4.8,
      "width": 9.6,
      "forest": 2.4
    },
    {
      "type": "chicane",
      "length": 195,
      "side": 1,
      "dy": 0,
      "width": 8.8,
      "forest": 2.6,
      "rutDepth": 0.56
    },
    {
      "type": "compound",
      "length": 490,
      "dy": -7,
      "forest": 2.9,
      "rutDepth": 0.58,
      "gripVar": 0.84,
      "parts": [
        {
          "frac": 0.35,
          "turn": -46,
          "width": 8.8
        },
        {
          "frac": 0.35,
          "turn": 44,
          "tightens": true,
          "width": 8.6
        },
        {
          "frac": 0.3,
          "turn": -30,
          "width": 9.0
        }
      ]
    },
    {
      "type": "crest",
      "length": 315,
      "turn": 18,
      "dy": 6,
      "crest": 4.5,
      "width": 9.2,
      "forest": 2.8
    },
    {
      "type": "straight",
      "length": 275,
      "turn": -8,
      "dy": -3,
      "wander": 1.4,
      "width": 9.6,
      "forest": 2.5,
      "rutDepth": 0.48,
      "gripVar": 0.88
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 126,
      "side": -1,
      "dy": -6,
      "width": 8.4,
      "apexPos": 0.43,
      "apexWiden": 1.8,
      "forest": 2.7,
      "gripVar": 0.86
    },
    {
      "type": "straight",
      "length": 240,
      "turn": 12,
      "dy": -4,
      "wander": 1.6,
      "width": 9.2,
      "forest": 2.6
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 124,
      "side": 1,
      "dy": -5,
      "width": 8.4,
      "apexPos": 0.47,
      "apexWiden": 1.8,
      "forest": 2.7,
      "gripVar": 0.86
    },
    {
      "type": "s_bends",
      "length": 480,
      "amp": 36,
      "cycles": 2,
      "turn": -14,
      "dy": 5,
      "width": 9.0,
      "forest": 2.9,
      "rutDepth": 0.58,
      "gripVar": 0.83
    },
    {
      "type": "curve",
      "length": 285,
      "turn": -40,
      "dy": 4,
      "width": 9.0,
      "opens": true,
      "forest": 2.8,
      "gripVar": 0.88
    },
    {
      "type": "jump",
      "length": 255,
      "turn": 6,
      "dy": -3,
      "crest": 5.0,
      "width": 9.8,
      "forest": 2.2
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 6,
      "forest": 2.8,
      "rutDepth": 0.55,
      "gripVar": 0.85,
      "parts": [
        {
          "frac": 0.5,
          "turn": 42,
          "tightens": true,
          "width": 8.8
        },
        {
          "frac": 0.5,
          "turn": -38,
          "width": 9.0
        }
      ]
    },
    {
      "type": "crest",
      "length": 310,
      "turn": -16,
      "dy": -4,
      "crest": 4.4,
      "width": 9.2,
      "forest": 2.7
    },
    {
      "type": "kink",
      "length": 205,
      "turn": 24,
      "dy": 2,
      "width": 9.4,
      "forest": 2.6,
      "gripVar": 0.88
    },
    {
      "type": "bridge",
      "length": 150,
      "turn": 0,
      "dy": 0,
      "width": 7.8
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 128,
      "side": 1,
      "dy": 7,
      "width": 8.4,
      "apexPos": 0.44,
      "apexWiden": 1.8,
      "forest": 2.6
    },
    {
      "type": "straight",
      "length": 240,
      "turn": -10,
      "dy": 4,
      "wander": 1.6,
      "width": 9.2,
      "forest": 2.7
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 124,
      "side": -1,
      "dy": 5,
      "width": 8.4,
      "apexPos": 0.45,
      "apexWiden": 1.8,
      "forest": 2.6
    },
    {
      "type": "curve",
      "length": 285,
      "turn": 36,
      "dy": -5,
      "width": 9.0,
      "tightens": true,
      "forest": 2.8,
      "rutDepth": 0.54,
      "gripVar": 0.85
    },
    {
      "type": "chicane",
      "length": 195,
      "side": -1,
      "dy": 0,
      "width": 8.8,
      "forest": 2.5
    },
    {
      "type": "s_bends",
      "length": 470,
      "amp": 32,
      "cycles": 2,
      "turn": 12,
      "dy": -4,
      "width": 9.2,
      "forest": 2.8,
      "gripVar": 0.86
    },
    {
      "type": "compound",
      "length": 480,
      "dy": 3,
      "forest": 2.9,
      "rutDepth": 0.56,
      "gripVar": 0.84,
      "parts": [
        {
          "frac": 0.34,
          "turn": -44,
          "width": 8.8
        },
        {
          "frac": 0.33,
          "turn": 46,
          "tightens": true,
          "width": 8.6
        },
        {
          "frac": 0.33,
          "turn": -28,
          "width": 9.2
        }
      ]
    },
    {
      "type": "crest",
      "length": 310,
      "turn": 14,
      "dy": -6,
      "crest": 4.7,
      "width": 9.2,
      "forest": 2.7
    },
    {
      "type": "jump",
      "length": 255,
      "turn": 0,
      "dy": -4,
      "crest": 5.2,
      "width": 9.8,
      "forest": 2.3
    },
    {
      "type": "curve",
      "length": 275,
      "turn": -42,
      "dy": 4,
      "width": 9.0,
      "tightens": true,
      "camber": 2.6,
      "forest": 2.8,
      "gripVar": 0.86
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 122,
      "side": -1,
      "dy": -5,
      "width": 8.5,
      "apexPos": 0.43,
      "apexWiden": 1.8,
      "forest": 2.6
    },
    {
      "type": "straight",
      "length": 240,
      "turn": 10,
      "dy": -3,
      "wander": 1.5,
      "width": 9.2,
      "forest": 2.6
    },
    {
      "type": "real_hairpin",
      "length": 235,
      "angle": 124,
      "side": 1,
      "dy": -4,
      "width": 8.5,
      "apexPos": 0.46,
      "apexWiden": 1.8,
      "forest": 2.6
    },
    {
      "type": "s_bends",
      "length": 460,
      "amp": 30,
      "cycles": 2,
      "turn": -10,
      "dy": 3,
      "width": 9.2,
      "forest": 2.8,
      "rutDepth": 0.52,
      "gripVar": 0.87
    },
    {
      "type": "curve",
      "length": 285,
      "turn": 30,
      "dy": -3,
      "width": 9.2,
      "opens": true,
      "forest": 2.7
    },
    {
      "type": "compound",
      "length": 470,
      "dy": -4,
      "forest": 2.8,
      "rutDepth": 0.54,
      "gripVar": 0.85,
      "parts": [
        {
          "frac": 0.5,
          "turn": -38,
          "width": 9.0
        },
        {
          "frac": 0.5,
          "turn": 36,
          "width": 9.2
        }
      ]
    },
    {
      "type": "crest",
      "length": 295,
      "turn": -12,
      "dy": 4,
      "crest": 4.2,
      "width": 9.4,
      "forest": 2.6
    },
    {
      "type": "bridge",
      "length": 150,
      "turn": 0,
      "dy": 0,
      "width": 7.8
    },
    {
      "type": "curve",
      "length": 280,
      "turn": 26,
      "dy": -2,
      "width": 9.4,
      "forest": 2.5
    },
    {
      "type": "compound",
      "length": 460,
      "dy": 2,
      "forest": 2.4,
      "gripVar": 0.88,
      "parts": [
        {
          "frac": 0.5,
          "turn": -28,
          "width": 9.4
        },
        {
          "frac": 0.5,
          "turn": 22,
          "width": 9.6
        }
      ]
    },
    {
      "type": "straight",
      "length": 310,
      "turn": 0,
      "dy": -2,
      "wander": 1.0,
      "width": 9.8,
      "forest": 2.2
    }
  ]
});
}
