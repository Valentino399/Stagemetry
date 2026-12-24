/* ==========================================================
   03_PAISES_Y_TRAMOS/12_circuitos/circuito_2_velocidad.js
   STAGEMETRY v5.73 — TEMPLO DE LA VELOCIDAD (MONZA 5.793 KM)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerStage({
  "id": "cr_c2",
  "country": "circuit",
  "code": "IT // MNZ",
  "name": "TEMPLO DE LA VELOCIDAD",
  "subtitle": "Monza real (5.793 km × 3 vueltas) • 14 m de desnivel • Rectas de 350+ km/h, chicanes, bosque de parque y óvalo peraltado",
  "defaultWeather": "day",
  "surface": "tarmac",
  "closed": true,
  "isCircuit": true,
  "laps": 3,
  "pitSide": 1,
  "runoffStyle": "tarmac",
  "hasCatchFence": true,
  "baseHalfWidth": 7.6,
  "kerbColors": [
    "#16a34a",
    "#f4f6f8"
  ],
  "tireColors": [
    "#d41c24",
    "#f4f6f8"
  ],
  "split1U": 0.336,
  "split2U": 0.664,
  "seed": 9002,
  "targetTimes": {
    "gold": 325,
    "silver": 360,
    "bronze": 405
  },
  "roadProfile": [
    {
      "u": 0.0,
      "halfWidth": 8.4,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 0.12,
      "halfWidth": 7.2,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.19,
      "halfWidth": 7.8,
      "camber": 0.01,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 0.31,
      "halfWidth": 7.0,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.38,
      "halfWidth": 6.8,
      "camber": 0.01,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.6,
      "halfWidth": 7.2,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.04
    },
    {
      "u": 0.8,
      "halfWidth": 8.0,
      "camber": 0.02,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 0.92,
      "halfWidth": 8.4,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    },
    {
      "u": 1.0,
      "halfWidth": 8.4,
      "camber": 0,
      "rutDepth": 0,
      "gripVar": 1.05
    }
  ],
  "circuitDetails": {
    "forestStyle": "park",
    "bankedOval": {
      "u": 0.93,
      "side": -1,
      "offset": 46,
      "radius": 150,
      "width": 11.5
    },
    "timingTower": {
      "u": 0.025,
      "side": 1,
      "offset": 24
    },
    "grandstands": [
      {
        "u": 0.005,
        "side": -1,
        "offset": 14,
        "length": 110,
        "depth": 15,
        "tiers": 8,
        "height": 10.8,
        "covered": true,
        "label": "TRIBUNA CENTRALE"
      },
      {
        "u": 0.118,
        "side": -1,
        "offset": 18,
        "length": 78,
        "depth": 14,
        "tiers": 7,
        "height": 9.2,
        "covered": true,
        "label": "PRIMA VARIANTE"
      },
      {
        "u": 0.188,
        "side": -1,
        "offset": 20,
        "length": 62,
        "depth": 12,
        "tiers": 5,
        "height": 7.0,
        "covered": false,
        "label": "CURVA GRANDE"
      },
      {
        "u": 0.305,
        "side": 1,
        "offset": 18,
        "length": 64,
        "depth": 12,
        "tiers": 6,
        "height": 7.8,
        "covered": false,
        "label": "DELLA ROGGIA"
      },
      {
        "u": 0.375,
        "side": -1,
        "offset": 18,
        "length": 66,
        "depth": 12,
        "tiers": 5,
        "height": 7.0,
        "covered": false,
        "label": "LESMO"
      },
      {
        "u": 0.595,
        "side": -1,
        "offset": 18,
        "length": 82,
        "depth": 14,
        "tiers": 7,
        "height": 9.0,
        "covered": true,
        "label": "VARIANTE ASCARI"
      },
      {
        "u": 0.8,
        "side": -1,
        "offset": 18,
        "length": 94,
        "depth": 15,
        "tiers": 8,
        "height": 10.2,
        "covered": true,
        "label": "ALBORETO · PARABOLICA"
      }
    ],
    "bridges": [
      {
        "u": 0.075,
        "label": "MONZA // TEMPIO",
        "accent": "#16a34a"
      },
      {
        "u": 0.255,
        "label": "NORDGRIP",
        "accent": "#f4f6f8"
      },
      {
        "u": 0.505,
        "label": "BRENNO BRAKES",
        "accent": "#d41c24"
      },
      {
        "u": 0.715,
        "label": "STAGEMETRY",
        "accent": "#16a34a"
      }
    ],
    "brakeMarkers": [
      {
        "u": 0.112,
        "side": -1
      },
      {
        "u": 0.3,
        "side": 1
      },
      {
        "u": 0.346,
        "side": -1
      },
      {
        "u": 0.578,
        "side": -1
      },
      {
        "u": 0.77,
        "side": -1
      }
    ],
    "cornerSigns": [
      {
        "u": 0.116,
        "side": -1,
        "label": "PRIMA VARIANTE"
      },
      {
        "u": 0.185,
        "side": -1,
        "label": "CURVA GRANDE"
      },
      {
        "u": 0.304,
        "side": 1,
        "label": "DELLA ROGGIA"
      },
      {
        "u": 0.351,
        "side": -1,
        "label": "LESMO 1"
      },
      {
        "u": 0.396,
        "side": -1,
        "label": "LESMO 2"
      },
      {
        "u": 0.465,
        "side": -1,
        "label": "SERRAGLIO"
      },
      {
        "u": 0.584,
        "side": -1,
        "label": "VARIANTE ASCARI"
      },
      {
        "u": 0.795,
        "side": -1,
        "label": "PARABOLICA"
      }
    ],
    "gravelTraps": [
      {
        "uStart": 0.11,
        "uEnd": 0.132,
        "side": -1,
        "inOffset": 3.0,
        "outOffset": 15.0
      },
      {
        "uStart": 0.298,
        "uEnd": 0.32,
        "side": 1,
        "inOffset": 2.5,
        "outOffset": 14.0
      },
      {
        "uStart": 0.344,
        "uEnd": 0.368,
        "side": -1,
        "inOffset": 2.5,
        "outOffset": 14.0
      },
      {
        "uStart": 0.388,
        "uEnd": 0.412,
        "side": -1,
        "inOffset": 2.5,
        "outOffset": 14.0
      },
      {
        "uStart": 0.576,
        "uEnd": 0.618,
        "side": -1,
        "inOffset": 2.5,
        "outOffset": 15.0
      },
      {
        "uStart": 0.768,
        "uEnd": 0.835,
        "side": -1,
        "inOffset": 3.0,
        "outOffset": 16.0
      }
    ],
    "serviceRoads": [
      {
        "points": [
          {
            "u": 0.04,
            "side": 1,
            "offset": 24
          },
          {
            "u": 0.1,
            "side": 1,
            "offset": 30
          },
          {
            "u": 0.15,
            "side": 1,
            "offset": 24
          }
        ]
      },
      {
        "points": [
          {
            "u": 0.74,
            "side": -1,
            "offset": 22
          },
          {
            "u": 0.8,
            "side": -1,
            "offset": 34
          },
          {
            "u": 0.86,
            "side": -1,
            "offset": 24
          }
        ]
      }
    ]
  },
  "controlPoints": [
    [
      0.0,
      0,
      0.0
    ],
    [
      0.0,
      0,
      299.4
    ],
    [
      0.0,
      1,
      598.7
    ],
    [
      -20.6,
      1,
      687.6
    ],
    [
      -44.9,
      1,
      734.4
    ],
    [
      -39.3,
      2,
      860.7
    ],
    [
      -88.9,
      3,
      1066.5
    ],
    [
      -196.5,
      5,
      1253.6
    ],
    [
      -336.8,
      7,
      1384.6
    ],
    [
      -505.2,
      9,
      1487.5
    ],
    [
      -575.4,
      10,
      1543.6
    ],
    [
      -631.5,
      10,
      1520.3
    ],
    [
      -729.7,
      12,
      1553.0
    ],
    [
      -832.6,
      13,
      1524.9
    ],
    [
      -870.1,
      13,
      1412.7
    ],
    [
      -888.8,
      12,
      1272.3
    ],
    [
      -837.3,
      10,
      1141.4
    ],
    [
      -785.9,
      7,
      898.1
    ],
    [
      -771.8,
      4,
      598.7
    ],
    [
      -781.2,
      3,
      318.1
    ],
    [
      -837.3,
      3,
      215.2
    ],
    [
      -790.5,
      2,
      112.3
    ],
    [
      -813.9,
      2,
      9.4
    ],
    [
      -781.2,
      1,
      -205.8
    ],
    [
      -743.8,
      0,
      -458.4
    ],
    [
      -711.0,
      -1,
      -673.6
    ],
    [
      -636.2,
      -1,
      -804.6
    ],
    [
      -486.5,
      -1,
      -874.7
    ],
    [
      -290.0,
      -1,
      -856.0
    ],
    [
      -121.6,
      0,
      -753.1
    ],
    [
      -23.4,
      0,
      -570.7
    ],
    [
      0.0,
      0,
      -318.1
    ]
  ]
});
}
