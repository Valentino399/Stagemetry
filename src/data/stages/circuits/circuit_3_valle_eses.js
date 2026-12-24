/* ==========================================================
   03_PAISES_Y_TRAMOS/12_circuitos/circuito_3_valle_eses.js
   STAGEMETRY v5.119 — VALLE DE LAS ESES (CLOCKWISE)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
    "id": "cr_c3",
    "country": "circuit",
    "code": "CR // C3",
    "name": "VALLE DE LAS ESES",
    "subtitle": "Circuito técnico (~2.1 km por vuelta) • Sentido horario • Eses rápidas enlazadas, horquilla y desniveles",
    "defaultWeather": "sunset",
    "surface": "tarmac",
    "closed": true,
    "isCircuit": true,
    "laps": 3,
    "pitSide": 1,
    "runoffStyle": "gravel",
    "baseHalfWidth": 7.6,
    "seed": 9003,
    "targetTimes": {
      "gold": 185,
      "silver": 210,
      "bronze": 240
    },
    "controlPoints": [
      [
        0,
        0,
        0
      ],
      [
        0,
        1,
        240
      ],
      [
        -45,
        3,
        360
      ],
      [
        -140,
        5,
        390
      ],
      [
        -210,
        7,
        310
      ],
      [
        -290,
        9,
        350
      ],
      [
        -390,
        10,
        320
      ],
      [
        -450,
        8,
        200
      ],
      [
        -410,
        6,
        90
      ],
      [
        -470,
        4,
        -20
      ],
      [
        -430,
        2,
        -180
      ],
      [
        -320,
        1,
        -290
      ],
      [
        -190,
        0,
        -240
      ],
      [
        -110,
        -1,
        -310
      ],
      [
        -20,
        0,
        -220
      ],
      [
        0,
        0,
        -110
      ]
    ],
    "circuitDetails": {
      "timingTower": {
        "u": 0.04,
        "side": 1,
        "offset": 24
      },
      "grandstands": [
        {
          "u": 0.005,
          "side": -1,
          "offset": 15,
          "length": 88,
          "depth": 13,
          "tiers": 6,
          "height": 8.6,
          "covered": true,
          "label": "MAIN STAND"
        },
        {
          "u": 0.1,
          "side": -1,
          "offset": 15,
          "length": 58,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": true,
          "label": "RECTA DEL VALLE"
        },
        {
          "u": 0.2,
          "side": -1,
          "offset": 20,
          "length": 60,
          "depth": 12,
          "tiers": 5,
          "height": 7.0,
          "covered": false,
          "label": "CURVA 1"
        },
        {
          "u": 0.35,
          "side": -1,
          "offset": 20,
          "length": 60,
          "depth": 12,
          "tiers": 5,
          "height": 7.0,
          "covered": false,
          "label": "LAS ESES"
        },
        {
          "u": 0.615,
          "side": -1,
          "offset": 18,
          "length": 62,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": true,
          "label": "MIRADOR"
        },
        {
          "u": 0.715,
          "side": -1,
          "offset": 20,
          "length": 56,
          "depth": 12,
          "tiers": 5,
          "height": 7.2,
          "covered": false,
          "label": "HORQUILLA"
        },
        {
          "u": 0.835,
          "side": -1,
          "offset": 20,
          "length": 50,
          "depth": 11,
          "tiers": 5,
          "height": 6.8,
          "covered": false,
          "label": "CHICANE"
        }
      ],
      "bridges": [
        {
          "u": 0.41,
          "label": "VALLE DE LAS ESES",
          "accent": "#f59e0b"
        },
        {
          "u": 0.635,
          "label": "VELOX OIL",
          "accent": "#f4f6f8"
        },
        {
          "u": 0.945,
          "label": "STAGEMETRY",
          "accent": "#f59e0b"
        }
      ],
      "brakeMarkers": [
        {
          "u": 0.15,
          "side": -1
        },
        {
          "u": 0.305,
          "side": -1
        },
        {
          "u": 0.42,
          "side": -1
        },
        {
          "u": 0.685,
          "side": -1
        },
        {
          "u": 0.76,
          "side": 1
        },
        {
          "u": 0.81,
          "side": -1
        }
      ],
      "cornerSigns": [
        {
          "u": 0.18,
          "side": -1,
          "label": "CURVA 1"
        },
        {
          "u": 0.28,
          "side": 1,
          "label": "ESE 1"
        },
        {
          "u": 0.34,
          "side": -1,
          "label": "ESES RÁPIDAS"
        },
        {
          "u": 0.44,
          "side": -1,
          "label": "EL BALCÓN"
        },
        {
          "u": 0.495,
          "side": 1,
          "label": "CONTRACURVA"
        },
        {
          "u": 0.71,
          "side": -1,
          "label": "HORQUILLA"
        },
        {
          "u": 0.78,
          "side": 1,
          "label": "CHICANE"
        },
        {
          "u": 0.835,
          "side": -1,
          "label": "CURVA FINAL"
        }
      ],
      "gravelTraps": [
        {
          "uStart": 0.16,
          "uEnd": 0.245,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.265,
          "uEnd": 0.295,
          "side": 1,
          "inOffset": 3.0,
          "outOffset": 11.0
        },
        {
          "uStart": 0.315,
          "uEnd": 0.385,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.43,
          "uEnd": 0.46,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 12.0
        },
        {
          "uStart": 0.695,
          "uEnd": 0.735,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        },
        {
          "uStart": 0.765,
          "uEnd": 0.8,
          "side": 1,
          "inOffset": 3.0,
          "outOffset": 11.0
        },
        {
          "uStart": 0.815,
          "uEnd": 0.855,
          "side": -1,
          "inOffset": 3.0,
          "outOffset": 15.0
        }
      ],
      "serviceRoads": [
        {
          "points": [
            {
              "u": 0.03,
              "side": 1,
              "offset": 26
            },
            {
              "u": 0.08,
              "side": 1,
              "offset": 31
            },
            {
              "u": 0.125,
              "side": 1,
              "offset": 25
            }
          ]
        }
      ]
    },
    "roadHalfWidth": 7.6,
    "kerbColors": [
      "#f59e0b",
      "#f4f6f8"
    ],
    "tireColors": [
      "#f59e0b",
      "#1f2937"
    ],
    "split1U": 0.33,
    "split2U": 0.66,
    "roadProfile": [
      {
        "u": 0.0,
        "halfWidth": 8.0,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.1,
        "halfWidth": 8.0,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.155,
        "halfWidth": 7.6,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.245,
        "halfWidth": 7.4,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.28,
        "halfWidth": 7.2,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.35,
        "halfWidth": 7.4,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.44,
        "halfWidth": 7.5,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.5,
        "halfWidth": 7.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.56,
        "halfWidth": 7.5,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.64,
        "halfWidth": 7.8,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.71,
        "halfWidth": 7.5,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.78,
        "halfWidth": 7.3,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.835,
        "halfWidth": 7.8,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 0.9,
        "halfWidth": 8.0,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      },
      {
        "u": 1.0,
        "halfWidth": 8.0,
        "camber": 0,
        "rutDepth": 0,
        "gripVar": 1.04
      }
    ]
  });
}
