/* ==========================================================
   CMR 04 PRO v2 — Sistema Global de Biomas de Alta Densidad
   (`BIOME_PRESETS`) — 3.800 a 4.900 instancias por tramo!
   - 100% automático para TODOS los tramos (por país, clima,
     superficie o nombre).
   - Diseñado para relieve encajonado con taludes pegados al
     camino (desde roadHW + 3.0m hasta 190m):
       * `maxSlopeRock: 1.95`, `maxSlopeGround: 1.65`, `maxSlopeTree: 1.25`
       * Escalas variables de `0.6x` a `2.2x` + rotación aleatoria en Y.
       * Apilamiento de rocas (`stackCluster: true`) formando verdaderos
         paredones y morros rocosos sobre los taludes.
       * CERO bloques rectangulares en nieve/nocturno: solo montículos
         de nieve irregulares (`snowDrift`) y rocas nevadas facetadas
         (`snowRock`) + bosque cerrado de `bareTree` y `snowPine`.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var BIOME_PRESETS = {
    // --------------------------------------------------------
    // 1. BOSQUE DENSO (Finlandia / Gales) — ~4.550 instancias!
    // --------------------------------------------------------
    dense_forest: {
      id: "dense_forest",
      label: "Bosque Denso Realista (Finlandia)",
      nearBand: { min: 2.6,  max: 27.0  },
      farBand:  { min: 27.0, max: 190.0 },
      maxSlopeTree:   1.32,
      maxSlopeGround: 1.68,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x676b70 },
      palettes: {
        spruce:        [0x15361b, 0x1c4422, 0x235229, 0x112d16],
        birch:         [0x508731, 0x679d39, 0x80aa3f, 0x417228],
        grassPatch:    [0x295420, 0x386927, 0x48792e, 0x22471a],
        bush:          [0x22471c, 0x2f5a24, 0x3b692a, 0x1b3a16],
        fern:          [0x24521e, 0x366a26, 0x497d2e, 0x1c4216],
        smallStones:   [0x3f4349, 0x575859, 0x42474d],
        rockWallStack: [0x3b3f45, 0x515252, 0x40444b],
        rock:          [0x3e4248, 0x565656, 0x42474d],
        moss:          [0x2c5a22, 0x3b6c2b]
      },
      layers: [
        { type: "grassPatch",    band: "near", targetCount: 720, minN: 4, maxN: 7,  radius: 9.0,  scaleMin: 0.72, scaleMax: 1.72, collide: false },
        { type: "grassPatch",    band: "far",  targetCount: 560, minN: 5, maxN: 8,  radius: 26.0, scaleMin: 0.90, scaleMax: 2.00, collide: false },
        { type: "fern",          band: "near", targetCount: 580, minN: 4, maxN: 8,  radius: 8.2,  scaleMin: 0.72, scaleMax: 1.72, collide: false },
        { type: "bush",          band: "near", targetCount: 460, minN: 4, maxN: 7,  radius: 8.0,  scaleMin: 0.72, scaleMax: 1.78, collide: false },
        { type: "smallStones",   band: "near", targetCount: 240, minN: 3, maxN: 5,  radius: 7.0,  scaleMin: 0.65, scaleMax: 1.50, collide: true },
        { type: "spruce",        band: "near", targetCount: 1040,minN: 6, maxN: 10, radius: 10.5, scaleMin: 0.88, scaleMax: 1.72, collide: true  },
        { type: "spruce",        band: "far",  targetCount: 980, minN: 6, maxN: 11, radius: 27.0, scaleMin: 0.95, scaleMax: 1.78, collide: false },
        { type: "birch",         band: "near", targetCount: 400, minN: 4, maxN: 7,  radius: 10.0, scaleMin: 0.84, scaleMax: 1.58, collide: true  },
        { type: "birch",         band: "far",  targetCount: 340, minN: 4, maxN: 8,  radius: 25.0, scaleMin: 0.92, scaleMax: 1.65, collide: false },
        { type: "rockWallStack", band: "near", targetCount: 130, minN: 2, maxN: 4,  radius: 6.5,  scaleMin: 0.70, scaleMax: 1.65, collide: true, stackCluster: true },
        { type: "rock",          band: "near", targetCount: 155, minN: 2, maxN: 4,  radius: 6.5,  scaleMin: 0.65, scaleMax: 1.60, collide: true, withMoss: 0.82 },
        { type: "fallenLog",     band: "near", targetCount: 130, minN: 1, maxN: 3,  radius: 7.0,  scaleMin: 0.82, scaleMax: 1.58, collide: true }
      ]
    },

    // --------------------------------------------------------
    // 2. SIERRA ROCOSA / ALTA MONTAÑA (Argentina / Córdoba / El Cóndor)
    //    ~4.750 instancias! Paredones apilados de granito sobre taludes
    //    pegados al camino + mares de pajonal dorado + arbustos serranos!
    // --------------------------------------------------------
    rocky_sierra: {
      id: "rocky_sierra",
      label: "Sierra Rocosa Encajonada (Córdoba)",
      nearBand: { min: 3.2,  max: 30.0  },
      farBand:  { min: 30.0, max: 190.0 },
      maxSlopeTree:   0.95,
      maxSlopeGround: 1.75,
      maxSlopeRock:   2.10,
      roadsideRefs: { posts: true, milestones: true, pircas: true, pircaColor: 0x8f8575 },
      palettes: {
        sierraTree:    [0x475c2a, 0x596b34, 0x3c4d24, 0x66723b],
        rockWallStack: [0x695e51, 0x6d604d, 0x8c7e6e, 0x5a4e3e, 0x827466],
        rockOutcrop:   [0x6c6153, 0x6f614e, 0x8e806f, 0x5d5240, 0x857668],
        boulder:       [0x6e6356, 0x716451, 0x8f8273, 0x5e5342],
        smallStones:   [0x635a4e, 0x675b49, 0x867a6a],
        pajonal:       [0xcba952, 0xba9540, 0xd7bb67, 0xa48d40, 0xb8a24e],
        grassPatch:    [0xa59146, 0x8b833b, 0xb8a04d, 0x767436],
        bush:          [0x5c662e, 0x707238, 0x4b5426, 0x7e7a3e]
      },
      layers: [
        // Formaciones rocosas densas APILADAS formando paredones y morros sobre los taludes!
        { type: "rockWallStack", band: "near", targetCount: 440, minN: 3, maxN: 6, radius: 7.5,  scaleMin: 0.70, scaleMax: 1.85, collide: true,  stackCluster: true },
        { type: "rockWallStack", band: "far",  targetCount: 420, minN: 3, maxN: 6, radius: 20.0, scaleMin: 1.00, scaleMax: 2.20, collide: false, stackCluster: true },
        { type: "rockOutcrop",   band: "near", targetCount: 380, minN: 3, maxN: 6, radius: 8.0,  scaleMin: 0.65, scaleMax: 1.75, collide: true,  stackCluster: true },
        { type: "rockOutcrop",   band: "far",  targetCount: 340, minN: 3, maxN: 6, radius: 22.0, scaleMin: 0.95, scaleMax: 2.15, collide: false, stackCluster: true },
        { type: "boulder",       band: "near", targetCount: 320, minN: 3, maxN: 6, radius: 7.5,  scaleMin: 0.60, scaleMax: 1.65, collide: true,  stackCluster: true },
        { type: "smallStones",   band: "near", targetCount: 340, minN: 3, maxN: 6, radius: 7.0,  scaleMin: 0.65, scaleMax: 1.55, collide: true },
        // Vegetación serrana cubriendo cada espacio entre las piedras (pajonal dorado + arbustos)!
        { type: "pajonal",       band: "near", targetCount: 780, minN: 5, maxN: 9, radius: 9.5,  scaleMin: 0.70, scaleMax: 1.18, collide: false },
        { type: "pajonal",       band: "far",  targetCount: 740, minN: 5, maxN: 9, radius: 26.0, scaleMin: 0.82, scaleMax: 1.32, collide: false },
        { type: "grassPatch",    band: "near", targetCount: 340, minN: 3, maxN: 6, radius: 8.5,  scaleMin: 0.65, scaleMax: 1.60, collide: false },
        { type: "bush",          band: "near", targetCount: 360, minN: 3, maxN: 6, radius: 8.5,  scaleMin: 0.65, scaleMax: 1.65, collide: false },
        { type: "bush",          band: "far",  targetCount: 240, minN: 3, maxN: 6, radius: 24.0, scaleMin: 0.85, scaleMax: 1.85, collide: false },
        { type: "sierraTree",    band: "near", targetCount: 280, minN: 3, maxN: 6, radius: 9.5,  scaleMin: 0.86, scaleMax: 1.62, collide: true  },
        { type: "sierraTree",    band: "far",  targetCount: 320, minN: 4, maxN: 7, radius: 23.0, scaleMin: 0.92, scaleMax: 1.72, collide: false }
      ]
    },

    // --------------------------------------------------------
    // 3. INVIERNO / NIEVE (Suecia / Hagfors) — ~4.550 instancias!
    //    CERO cajas rectangulares! Montículos irregulares `snowDrift` +
    //    rocas nevadas facetadas `snowRock` + densísimo bosque mixto
    //    de `bareTree` (sin hojas) y `snowPine` pegados a los taludes!
    // --------------------------------------------------------
    winter_snow: {
      id: "winter_snow",
      label: "Bosque Invernal Cerrado & Nieve (Suecia)",
      nearBand: { min: 2.6,  max: 27.0  },
      farBand:  { min: 27.0, max: 190.0 },
      maxSlopeTree:   1.32,
      maxSlopeGround: 1.68,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x7b8998 },
      palettes: {
        snowPine:    [0x1c3527, 0x172d21, 0x243f30],
        bareTree:    [0x211b18, 0x2b231f, 0x191513, 0x352c26],
        snowDrift:   [0xddeaf5, 0xe8f2fb, 0xcfdff0, 0xd6e4f2],
        snowRock:    [0x414e5e, 0x5a6672, 0x465466],
        grassPatch:  [0xb8ccde, 0x9ab0c2, 0x67776f],
        bush:        [0xc9daea, 0xbad0e2, 0x6b7c74],
        smallStones: [0x515f71, 0x6e7b87, 0x546476]
      },
      layers: [
        { type: "snowPine",    band: "near", targetCount: 980, minN: 5, maxN: 9,  radius: 10.2, scaleMin: 0.88, scaleMax: 1.74, collide: true  },
        { type: "snowPine",    band: "far",  targetCount: 920, minN: 6, maxN: 10, radius: 27.0, scaleMin: 0.96, scaleMax: 1.78, collide: false },
        { type: "bareTree",    band: "near", targetCount: 720, minN: 4, maxN: 8,  radius: 10.0, scaleMin: 0.84, scaleMax: 1.60, collide: true  },
        { type: "bareTree",    band: "far",  targetCount: 680, minN: 5, maxN: 9,  radius: 26.0, scaleMin: 0.92, scaleMax: 1.66, collide: false },
        { type: "snowDrift",   band: "near", targetCount: 380, minN: 2, maxN: 5,  radius: 8.8,  scaleMin: 0.65, scaleMax: 1.70, collide: false },
        { type: "snowDrift",   band: "far",  targetCount: 340, minN: 3, maxN: 5,  radius: 24.0, scaleMin: 1.00, scaleMax: 2.20, collide: false },
        { type: "snowRock",    band: "near", targetCount: 320, minN: 2, maxN: 5,  radius: 7.5,  scaleMin: 0.65, scaleMax: 1.75, collide: true, stackCluster: true },
        { type: "bush",        band: "near", targetCount: 380, minN: 3, maxN: 6,  radius: 8.5,  scaleMin: 0.70, scaleMax: 1.60, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 320, minN: 3, maxN: 5,  radius: 8.5,  scaleMin: 0.68, scaleMax: 1.50, collide: false },
        { type: "smallStones", band: "near", targetCount: 180, minN: 2, maxN: 4,  radius: 7.0,  scaleMin: 0.65, scaleMax: 1.40, collide: true },
        { type: "fallenLog",   band: "near", targetCount: 110, minN: 1, maxN: 2,  radius: 7.0,  scaleMin: 0.80, scaleMax: 1.52, collide: true }
      ]
    },

    // --------------------------------------------------------
    // 4. MEDITERRÁNEO / ASFALTO COSTERO (España / Costa Daurada) — ~4.500 inst.
    // --------------------------------------------------------
    mediterranean: {
      id: "mediterranean",
      label: "Mediterráneo Encajonado / Asfalto Costero",
      nearBand: { min: 3.2,  max: 30.0  },
      farBand:  { min: 30.0, max: 190.0 },
      maxSlopeTree:   1.20,
      maxSlopeGround: 1.70,
      maxSlopeRock:   2.05,
      roadsideRefs: { posts: true, milestones: true, pircas: true, pircaColor: 0x8e8372 },
      palettes: {
        medPine:       [0x294d21, 0x345d28, 0x21421b],
        cypress:       [0x18361b, 0x214423, 0x142d17],
        olive:         [0x637a4e, 0x738a5b, 0x576d44, 0x809468],
        rockWallStack: [0x645b4d, 0x6a5d49, 0x867b6a],
        grassPatch:    [0x6e7834, 0x84823e, 0x56642b],
        bush:          [0x476428, 0x587430, 0x3c5622, 0x6b7936],
        smallStones:   [0x655c4d, 0x6a5e49, 0x867b6a],
        rock:          [0x655c4d, 0x6a5e49, 0x867b6a],
        vineyardRow:   [0x3c6b24, 0x4b7d2c, 0x6c8528, 0x325a1e],
        hayBale:       [0xd6b65c, 0xc8a44b, 0xdec26d]
      },
      layers: [
        // Viñedos rurales en ladera + campos abiertos + paredones calizos (Cataluña!)
        { type: "vineyardRow",   band: "near", targetCount: 150, minN: 2, maxN: 4, radius: 9.0,  scaleMin: 0.90, scaleMax: 1.25, collide: true  },
        { type: "hayBale",       band: "near", targetCount: 55,  minN: 1, maxN: 3, radius: 10.0, scaleMin: 0.90, scaleMax: 1.20, collide: true  },
        { type: "rockWallStack", band: "near", targetCount: 340, minN: 2, maxN: 5, radius: 7.5,  scaleMin: 0.70, scaleMax: 1.85, collide: true, stackCluster: true },
        { type: "rockWallStack", band: "far",  targetCount: 240, minN: 3, maxN: 5, radius: 22.0, scaleMin: 1.00, scaleMax: 2.20, collide: false, stackCluster: true },
        { type: "bush",          band: "near", targetCount: 540, minN: 4, maxN: 7, radius: 8.5,  scaleMin: 0.65, scaleMax: 1.70, collide: false },
        { type: "bush",          band: "far",  targetCount: 480, minN: 4, maxN: 8, radius: 26.0, scaleMin: 0.90, scaleMax: 2.00, collide: false },
        { type: "grassPatch",    band: "near", targetCount: 480, minN: 3, maxN: 6, radius: 8.5,  scaleMin: 0.65, scaleMax: 1.60, collide: false },
        { type: "grassPatch",    band: "far",  targetCount: 420, minN: 4, maxN: 7, radius: 26.0, scaleMin: 0.90, scaleMax: 1.95, collide: false },
        { type: "smallStones",   band: "near", targetCount: 240, minN: 2, maxN: 5, radius: 7.0,  scaleMin: 0.65, scaleMax: 1.50, collide: true },
        // Pinos mediterráneos, olivos y cipreses altos y tupidos junto a la calzada!
        { type: "medPine",       band: "near", targetCount: 760, minN: 4, maxN: 8, radius: 10.2, scaleMin: 0.86, scaleMax: 1.66, collide: true  },
        { type: "medPine",       band: "far",  targetCount: 740, minN: 5, maxN: 9, radius: 27.0, scaleMin: 0.94, scaleMax: 1.72, collide: false },
        { type: "olive",         band: "near", targetCount: 420, minN: 3, maxN: 7, radius: 9.8,  scaleMin: 0.82, scaleMax: 1.50, collide: true  },
        { type: "olive",         band: "far",  targetCount: 360, minN: 4, maxN: 7, radius: 24.0, scaleMin: 0.90, scaleMax: 1.58, collide: false },
        { type: "cypress",       band: "near", targetCount: 320, minN: 3, maxN: 6, radius: 8.2,  scaleMin: 0.88, scaleMax: 1.68, collide: true  }
      ]
    },

    // --------------------------------------------------------
    // 5. ALPINO / MONTAÑA NOCTURNA (Monte Carlo / Col de Turini)
    //    ~4.650 instancias! CERO cajas rectangulares (`pircas: false`,
    //    sin `stoneTerrace` ni `snowPatch` planos)! Solo `snowDrift`
    //    irregulares, `snowRock` facetadas apiladas y bosque denso de
    //    `bareTree` + `snowPine` abrazando las laderas empinadas!
    // --------------------------------------------------------
    alpine_night: {
      id: "alpine_night",
      label: "Alpino / Montaña Nocturna Encajonada (Riviera Alpina)",
      nearBand: { min: 3.2,  max: 30.0  },
      farBand:  { min: 30.0, max: 190.0 },
      maxSlopeTree:   1.32,
      maxSlopeGround: 1.75,
      maxSlopeRock:   2.15,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x6f757e },
      palettes: {
        snowPine:    [0x192b24, 0x20362c, 0x14241e],
        bareTree:    [0x242120, 0x302b29, 0x1c1a19, 0x3a322d],
        snowRock:    [0x3b4350, 0x535962, 0x3e4655],
        snowDrift:   [0xd6e4f2, 0xc7d8ea, 0xe4eff9],
        grassPatch:  [0x56645e, 0x6d7c78, 0x8ea2b2],
        smallStones: [0x424a57, 0x5d626a, 0x464e5c],
        bush:        [0x46544e, 0x5a6864, 0x8ea2b2]
      },
      layers: [
        // Bosque alpino denso y alto abrazando las laderas de los Alpes Marítimos!
        { type: "snowPine",    band: "near", targetCount: 960, minN: 5, maxN: 9,  radius: 10.0, scaleMin: 0.86, scaleMax: 1.72, collide: true  },
        { type: "snowPine",    band: "far",  targetCount: 880, minN: 6, maxN: 10, radius: 27.0, scaleMin: 0.95, scaleMax: 1.76, collide: false },
        { type: "bareTree",    band: "near", targetCount: 720, minN: 4, maxN: 8,  radius: 9.8,  scaleMin: 0.84, scaleMax: 1.60, collide: true  },
        { type: "bareTree",    band: "far",  targetCount: 640, minN: 5, maxN: 8,  radius: 25.0, scaleMin: 0.92, scaleMax: 1.66, collide: false },
        // Paredones de rocas facetadas nevadas apiladas + montículos de nieve irregulares (CERO cajas!)
        { type: "snowRock",    band: "near", targetCount: 520, minN: 3, maxN: 6,  radius: 7.5,  scaleMin: 0.65, scaleMax: 1.95, collide: true,  stackCluster: true },
        { type: "snowRock",    band: "far",  targetCount: 380, minN: 3, maxN: 6,  radius: 22.0, scaleMin: 1.00, scaleMax: 2.20, collide: false, stackCluster: true },
        { type: "snowDrift",   band: "near", targetCount: 400, minN: 2, maxN: 5,  radius: 8.5,  scaleMin: 0.65, scaleMax: 1.75, collide: false },
        { type: "snowDrift",   band: "far",  targetCount: 320, minN: 3, maxN: 5,  radius: 24.0, scaleMin: 1.00, scaleMax: 2.20, collide: false },
        { type: "bush",        band: "near", targetCount: 240, minN: 3, maxN: 5,  radius: 8.0,  scaleMin: 0.65, scaleMax: 1.50, collide: false },
        { type: "smallStones", band: "near", targetCount: 160, minN: 2, maxN: 4,  radius: 7.0,  scaleMin: 0.65, scaleMax: 1.45, collide: true }
      ]
    },

    // 6. PARQUE / ENTORNO URBANO (Tramos Callejeros de Ciudad)
    urban_park: {
      id: "urban_park",
      label: "Entorno Urbano & Parques de Ciudad",
      nearBand: { min: 26.0, max: 54.0 },
      farBand:  { min: 54.0, max: 190.0 },
      maxSlopeTree:   1.20,
      maxSlopeGround: 1.40,
      maxSlopeRock:   1.50,
      roadsideRefs: { posts: false, milestones: false, pircas: false, pircaColor: 0x6f757e },
      palettes: {
        medPine:    [0x2b5526, 0x35682e, 0x22461f],
        birch:      [0x4c8234, 0x619942, 0x3f702c],
        cypress:    [0x1e4022, 0x264e2b, 0x18341b],
        bush:       [0x355e2c, 0x447034, 0x2b4e24],
        grassPatch: [0x3d6830, 0x4b7738, 0x315626]
      },
      layers: [
        { type: "medPine",    band: "near", targetCount: 140, minN: 2, maxN: 4, radius: 14.0, scaleMin: 0.85, scaleMax: 1.35, collide: true  },
        { type: "medPine",    band: "far",  targetCount: 380, minN: 4, maxN: 7, radius: 28.0, scaleMin: 0.90, scaleMax: 1.48, collide: false },
        { type: "birch",      band: "near", targetCount: 120, minN: 2, maxN: 4, radius: 14.0, scaleMin: 0.80, scaleMax: 1.30, collide: true  },
        { type: "cypress",    band: "far",  targetCount: 180, minN: 2, maxN: 5, radius: 22.0, scaleMin: 0.85, scaleMax: 1.40, collide: false },
        { type: "bush",       band: "near", targetCount: 120, minN: 2, maxN: 4, radius: 12.0, scaleMin: 0.70, scaleMax: 1.45, collide: false },
        { type: "grassPatch", band: "far",  targetCount: 220, minN: 3, maxN: 6, radius: 26.0, scaleMin: 0.95, scaleMax: 1.85, collide: false }
      ]
    },

    // 7. TÚNEL DE BOSQUE CERRADO NÓRDICO (Myhinpää Deep Forest)
    deep_forest_tunnel: {
      id: "deep_forest_tunnel",
      label: "Túnel de Bosque Cerrado (Myhinpää)",
      nearBand: { min: 2.5,  max: 26.0  },
      farBand:  { min: 26.0, max: 190.0 },
      maxSlopeTree:   1.35,
      maxSlopeGround: 1.70,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x5c6460 },
      palettes: {
        spruce:        [0x123218, 0x194120, 0x1f4f26, 0x0e2813],
        birch:         [0x4b822d, 0x629936, 0x79a63c, 0x3b6c24],
        grassPatch:    [0x244d1e, 0x336324, 0x42742b, 0x1e4018],
        bush:          [0x1e4219, 0x2c5622, 0x376628, 0x173514],
        fern:          [0x204d1b, 0x326624, 0x44782c, 0x183d14],
        smallStones:   [0x3b4146, 0x535555, 0x3d4349],
        rock:          [0x393e44, 0x515353, 0x3c4148],
        moss:          [0x26541e, 0x366a28]
      },
      layers: [
        { type: "spruce",      band: "near", targetCount: 1120, minN: 6, maxN: 11, radius: 10.0, scaleMin: 0.92, scaleMax: 1.82, collide: true  },
        { type: "spruce",      band: "far",  targetCount: 1050, minN: 7, maxN: 12, radius: 26.0, scaleMin: 1.00, scaleMax: 1.85, collide: false },
        { type: "birch",       band: "near", targetCount: 440,  minN: 4, maxN: 7,  radius: 9.5,  scaleMin: 0.88, scaleMax: 1.65, collide: true  },
        { type: "birch",       band: "far",  targetCount: 380,  minN: 5, maxN: 8,  radius: 24.0, scaleMin: 0.95, scaleMax: 1.70, collide: false },
        { type: "fern",        band: "near", targetCount: 620,  minN: 5, maxN: 8,  radius: 8.0,  scaleMin: 0.75, scaleMax: 1.75, collide: false },
        { type: "bush",        band: "near", targetCount: 480,  minN: 4, maxN: 7,  radius: 8.0,  scaleMin: 0.75, scaleMax: 1.80, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 640,  minN: 4, maxN: 7,  radius: 9.0,  scaleMin: 0.75, scaleMax: 1.70, collide: false },
        { type: "rock",        band: "near", targetCount: 150,  minN: 2, maxN: 4,  radius: 6.5,  scaleMin: 0.65, scaleMax: 1.60, collide: true, withMoss: 0.88 },
        { type: "smallStones", band: "near", targetCount: 220,  minN: 3, maxN: 5,  radius: 6.5,  scaleMin: 0.65, scaleMax: 1.45, collide: true  },
        { type: "fallenLog",   band: "near", targetCount: 150,  minN: 1, maxN: 3,  radius: 7.0,  scaleMin: 0.85, scaleMax: 1.65, collide: true  }
      ]
    },

    // 8. BOSQUE BOREAL CERRADO NEVADO (Finnskogen Deep Woods)
    deep_boreal_woods: {
      id: "deep_boreal_woods",
      label: "Bosque Boreal Cerrado (Finnskogen)",
      nearBand: { min: 2.5,  max: 26.0  },
      farBand:  { min: 26.0, max: 190.0 },
      maxSlopeTree:   1.35,
      maxSlopeGround: 1.70,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x7b8998 },
      palettes: {
        snowPine:    [0x193124, 0x152a1e, 0x213c2c],
        bareTree:    [0x211b18, 0x2b231f, 0x191513, 0x352c26],
        snowDrift:   [0xddeaf5, 0xe8f2fb, 0xcfdff0, 0xd6e4f2],
        snowRock:    [0x414e5e, 0x5a6672, 0x465466],
        grassPatch:  [0xb8ccde, 0x9ab0c2, 0x67776f],
        bush:        [0xc9daea, 0xbad0e2, 0x6b7c74],
        smallStones: [0x515f71, 0x6e7b87, 0x546476]
      },
      layers: [
        { type: "snowPine",    band: "near", targetCount: 1080, minN: 6, maxN: 10, radius: 10.0, scaleMin: 0.90, scaleMax: 1.82, collide: true  },
        { type: "snowPine",    band: "far",  targetCount: 980,  minN: 6, maxN: 11, radius: 26.0, scaleMin: 1.00, scaleMax: 1.85, collide: false },
        { type: "bareTree",    band: "near", targetCount: 720,  minN: 4, maxN: 8,  radius: 9.5,  scaleMin: 0.85, scaleMax: 1.65, collide: true  },
        { type: "bareTree",    band: "far",  targetCount: 680,  minN: 5, maxN: 9,  radius: 26.0, scaleMin: 0.95, scaleMax: 1.70, collide: false },
        { type: "snowDrift",   band: "near", targetCount: 380,  minN: 2, maxN: 5,  radius: 8.5,  scaleMin: 0.65, scaleMax: 1.65, collide: false },
        { type: "snowRock",    band: "near", targetCount: 280,  minN: 2, maxN: 5,  radius: 7.0,  scaleMin: 0.65, scaleMax: 1.70, collide: true, stackCluster: true },
        { type: "bush",        band: "near", targetCount: 360,  minN: 3, maxN: 6,  radius: 8.5,  scaleMin: 0.70, scaleMax: 1.60, collide: false },
        { type: "smallStones", band: "near", targetCount: 180,  minN: 2, maxN: 4,  radius: 7.0,  scaleMin: 0.65, scaleMax: 1.40, collide: true  },
        { type: "fallenLog",   band: "near", targetCount: 120,  minN: 1, maxN: 2,  radius: 7.0,  scaleMin: 0.80, scaleMax: 1.55, collide: true  }
      ]
    },

    // 9. BOSQUE PIRENAICO / CATALÁN CERRADO (España CMR 04: Valle d'Aran & Villanova de Sau)
    pyrenees_forest: {
      id: "pyrenees_forest",
      label: "Bosque Pirenaico Cerrado (España)",
      nearBand: { min: 2.6,  max: 26.0  },
      farBand:  { min: 26.0, max: 190.0 },
      maxSlopeTree:   1.38,
      maxSlopeGround: 1.75,
      maxSlopeRock:   2.05,
      roadsideRefs: { posts: true, milestones: true, pircas: true, pircaColor: 0x857c6f },
      palettes: {
        medPine:       [0x1e441c, 0x285422, 0x163815],
        spruce:        [0x163a1a, 0x1f4a23, 0x112d14],
        cypress:       [0x16341a, 0x1e4222, 0x122b16],
        rockWallStack: [0x565049, 0x5a5244, 0x746d62],
        fern:          [0x2b5a22, 0x3b6f2a, 0x224a1b],
        bush:          [0x3a5b24, 0x4b6a2c, 0x2f4d1e],
        grassPatch:    [0x4f682b, 0x627734, 0x3f5823],
        smallStones:   [0x58534a, 0x5d5445, 0x766f64],
        vineyardRow:   [0x3c6b24, 0x4c7e2c, 0x698229]
      },
      layers: [
        { type: "vineyardRow",   band: "near", targetCount: 95,  minN: 2, maxN: 4, radius: 9.0,  scaleMin: 0.90, scaleMax: 1.20, collide: true  },
        { type: "spruce",        band: "near", targetCount: 860, minN: 5, maxN: 9,  radius: 10.0, scaleMin: 0.90, scaleMax: 1.78, collide: true  },
        { type: "spruce",        band: "far",  targetCount: 820, minN: 6, maxN: 10, radius: 26.0, scaleMin: 0.98, scaleMax: 1.82, collide: false },
        { type: "medPine",       band: "near", targetCount: 620, minN: 4, maxN: 8,  radius: 9.8,  scaleMin: 0.88, scaleMax: 1.70, collide: true  },
        { type: "medPine",       band: "far",  targetCount: 540, minN: 5, maxN: 9,  radius: 26.0, scaleMin: 0.95, scaleMax: 1.75, collide: false },
        { type: "cypress",       band: "near", targetCount: 280, minN: 2, maxN: 5,  radius: 8.5,  scaleMin: 0.88, scaleMax: 1.65, collide: true  },
        { type: "rockWallStack", band: "near", targetCount: 240, minN: 2, maxN: 5,  radius: 7.2,  scaleMin: 0.70, scaleMax: 1.75, collide: true, stackCluster: true },
        { type: "fern",          band: "near", targetCount: 540, minN: 4, maxN: 8,  radius: 8.0,  scaleMin: 0.72, scaleMax: 1.70, collide: false },
        { type: "bush",          band: "near", targetCount: 480, minN: 4, maxN: 7,  radius: 8.0,  scaleMin: 0.72, scaleMax: 1.75, collide: false },
        { type: "grassPatch",    band: "near", targetCount: 520, minN: 4, maxN: 7,  radius: 8.5,  scaleMin: 0.70, scaleMax: 1.65, collide: false },
        { type: "smallStones",   band: "near", targetCount: 200, minN: 2, maxN: 5,  radius: 7.0,  scaleMin: 0.65, scaleMax: 1.45, collide: true  },
        { type: "fallenLog",     band: "near", targetCount: 110, minN: 1, maxN: 2,  radius: 7.0,  scaleMin: 0.80, scaleMax: 1.55, collide: true  }
      ]
    },

    // 10. BOSQUE GALÉS HÚMEDO Y CERRADO (Reino Unido CMR 04: Tylwch & Dylife)
    uk_wales_forest: {
      id: "uk_wales_forest",
      label: "Bosque Húmedo de Gales & Campiña (Robles y Brezos)",
      nearBand: { min: 2.5,  max: 26.0  },
      farBand:  { min: 26.0, max: 190.0 },
      maxSlopeTree:   1.35,
      maxSlopeGround: 1.70,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: true, pircaColor: 0x5c6166 },
      palettes: {
        oak:         [0x244f20, 0x315f27, 0x3f6b2c, 0x1d4019],
        birch:       [0x487a2d, 0x5f8f35, 0x779936],
        spruce:      [0x123018, 0x193d20, 0x0e2613],
        heather:     [0x6b3f6e, 0x824c85, 0xc29c2b, 0x58365c],
        fern:        [0x26521e, 0x3a6926, 0x5e7029, 0x1d4117],
        bush:        [0x1e4319, 0x2d5622, 0x3d6628],
        grassPatch:  [0x264b1d, 0x355e24, 0x456b2a],
        rock:        [0x33383c, 0x484b4a, 0x343a40],
        smallStones: [0x363b40, 0x4c504f, 0x383e43],
        moss:        [0x20521c, 0x2e6624],
        hayBale:     [0xc9aa54, 0xb89946]
      },
      layers: [
        { type: "hayBale",     band: "near", targetCount: 54,   minN: 1, maxN: 3,  radius: 10.0, scaleMin: 0.90, scaleMax: 1.18, collide: true  },
        { type: "oak",         band: "near", targetCount: 460,  minN: 3, maxN: 6,  radius: 10.5, scaleMin: 0.85, scaleMax: 1.48, collide: true  },
        { type: "oak",         band: "far",  targetCount: 420,  minN: 4, maxN: 7,  radius: 26.0, scaleMin: 0.92, scaleMax: 1.56, collide: false },
        { type: "birch",       band: "near", targetCount: 340,  minN: 3, maxN: 6,  radius: 9.8,  scaleMin: 0.86, scaleMax: 1.55, collide: true  },
        { type: "spruce",      band: "near", targetCount: 380,  minN: 4, maxN: 7,  radius: 10.2, scaleMin: 0.90, scaleMax: 1.68, collide: true  },
        { type: "spruce",      band: "far",  targetCount: 480,  minN: 5, maxN: 9,  radius: 26.0, scaleMin: 0.98, scaleMax: 1.75, collide: false },
        { type: "heather",     band: "near", targetCount: 540,  minN: 4, maxN: 8,  radius: 8.2,  scaleMin: 0.78, scaleMax: 1.62, collide: false },
        { type: "fern",        band: "near", targetCount: 680,  minN: 5, maxN: 9,  radius: 8.0,  scaleMin: 0.78, scaleMax: 1.78, collide: false },
        { type: "bush",        band: "near", targetCount: 420,  minN: 4, maxN: 7,  radius: 8.0,  scaleMin: 0.74, scaleMax: 1.70, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 560,  minN: 4, maxN: 7,  radius: 8.5,  scaleMin: 0.72, scaleMax: 1.65, collide: false },
        { type: "rock",        band: "near", targetCount: 180,  minN: 2, maxN: 4,  radius: 6.5,  scaleMin: 0.65, scaleMax: 1.60, collide: true, withMoss: 0.92 },
        { type: "smallStones", band: "near", targetCount: 240,  minN: 3, maxN: 5,  radius: 6.5,  scaleMin: 0.65, scaleMax: 1.45, collide: true  },
        { type: "fallenLog",   band: "near", targetCount: 150,  minN: 1, maxN: 3,  radius: 7.0,  scaleMin: 0.85, scaleMax: 1.60, collide: true  }
      ]
    },

    // 11. BOSQUE GIGANTE DE CEDROS SUGI (Japón CMR 04: Yuzawa & Tokamachi)
    japan_cedar_forest: {
      id: "japan_cedar_forest",
      label: "Japón — Bambú Moso, Arces Momiji & Cedros Sugi",
      nearBand: { min: 2.4,  max: 25.0  },
      farBand:  { min: 25.0, max: 190.0 },
      maxSlopeTree:   1.48,
      maxSlopeGround: 1.78,
      maxSlopeRock:   2.10,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x565d62 },
      palettes: {
        bamboo:      [0x3c7d2d, 0x4f9438, 0x2f6b24, 0x5ea342],
        jpMaple:     [0xc93824, 0xd9581e, 0xe08222, 0xa8241d, 0x2e6628],
        cypress:     [0x12331b, 0x184223, 0x0e2915, 0x1f4d2a],
        fern:        [0x1f5924, 0x2d6e2e, 0x3b8036, 0x18481c],
        bush:        [0x1b4c20, 0x265e28, 0x326f30, 0x143c18],
        grassPatch:  [0x215224, 0x2e642c, 0x1a441c],
        rock:        [0x2f3439, 0x444746, 0x30363c],
        smallStones: [0x33393d, 0x494c4c, 0x353b41],
        moss:        [0x1f5c20, 0x2c7029]
      },
      layers: [
        // Bosque japonés 100% autóctono: cañaverales de bambú + arces momiji otoñales + cedros sugi!
        { type: "bamboo",      band: "near", targetCount: 440,  minN: 4, maxN: 8,  radius: 8.5,  scaleMin: 0.90, scaleMax: 1.48, collide: true  },
        { type: "jpMaple",     band: "near", targetCount: 380,  minN: 3, maxN: 6,  radius: 9.5,  scaleMin: 0.85, scaleMax: 1.45, collide: true  },
        { type: "jpMaple",     band: "far",  targetCount: 340,  minN: 4, maxN: 7,  radius: 25.0, scaleMin: 0.95, scaleMax: 1.55, collide: false },
        { type: "cypress",     band: "near", targetCount: 540,  minN: 4, maxN: 8,  radius: 9.4,  scaleMin: 1.02, scaleMax: 1.92, collide: true  },
        { type: "cypress",     band: "far",  targetCount: 780,  minN: 6, maxN: 10, radius: 26.0, scaleMin: 1.08, scaleMax: 2.02, collide: false },
        { type: "fern",        band: "near", targetCount: 740,  minN: 5, maxN: 9,  radius: 7.8,  scaleMin: 0.78, scaleMax: 1.82, collide: false },
        { type: "bush",        band: "near", targetCount: 520,  minN: 4, maxN: 8,  radius: 7.8,  scaleMin: 0.75, scaleMax: 1.78, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 540,  minN: 4, maxN: 7,  radius: 8.5,  scaleMin: 0.72, scaleMax: 1.65, collide: false },
        { type: "rock",        band: "near", targetCount: 190,  minN: 2, maxN: 5,  radius: 6.5,  scaleMin: 0.68, scaleMax: 1.72, collide: true, withMoss: 0.94 },
        { type: "smallStones", band: "near", targetCount: 220,  minN: 3, maxN: 5,  radius: 6.5,  scaleMin: 0.65, scaleMax: 1.42, collide: true  },
        { type: "fallenLog",   band: "near", targetCount: 120,  minN: 1, maxN: 3,  radius: 7.0,  scaleMin: 0.82, scaleMax: 1.58, collide: true  }
      ]
    },

    // 12. BOSQUE DE PINOS PONDEROSA (EE.UU. CMR 04: Pine Valley & Wood Cove)
    usa_pine_forest: {
      id: "usa_pine_forest",
      label: "Colorado EE.UU. — Álamos Dorados, Ponderosa & Salvia",
      nearBand: { min: 2.5,  max: 26.5  },
      farBand:  { min: 26.5, max: 190.0 },
      maxSlopeTree:   1.35,
      maxSlopeGround: 1.72,
      maxSlopeRock:   2.02,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x7c7266 },
      palettes: {
        aspen:       [0xd9a826, 0xe8bc38, 0xc78d24, 0x9ab032],
        medPine:     [0x22461e, 0x2c5626, 0x1a3818],
        sagebrush:   [0x76876d, 0x88997e, 0x64755d, 0x919c80],
        fern:        [0x3a6424, 0x4d762c, 0x2e521d],
        bush:        [0x466328, 0x5c7230, 0x385220],
        grassPatch:  [0x5c722e, 0x788438, 0x4b6126],
        boulder:     [0x584538, 0x5d4634, 0x785f4f],
        smallStones: [0x554438, 0x584432, 0x745f50],
        moss:        [0x2b5820, 0x3a6a28]
      },
      layers: [
        // Bosque de las Rocosas de Colorado: Álamos temblones dorados + Pinos Ponderosa + Salvia plateada!
        { type: "aspen",       band: "near", targetCount: 540,  minN: 4, maxN: 8,  radius: 9.8,  scaleMin: 0.88, scaleMax: 1.56, collide: true  },
        { type: "aspen",       band: "far",  targetCount: 520,  minN: 5, maxN: 9,  radius: 26.0, scaleMin: 0.96, scaleMax: 1.66, collide: false },
        { type: "medPine",     band: "near", targetCount: 640,  minN: 4, maxN: 8,  radius: 10.2, scaleMin: 0.92, scaleMax: 1.82, collide: true  },
        { type: "medPine",     band: "far",  targetCount: 680,  minN: 5, maxN: 9,  radius: 26.0, scaleMin: 0.98, scaleMax: 1.88, collide: false },
        { type: "sagebrush",   band: "near", targetCount: 580,  minN: 4, maxN: 8,  radius: 8.5,  scaleMin: 0.72, scaleMax: 1.58, collide: false },
        { type: "fern",        band: "near", targetCount: 440,  minN: 4, maxN: 7,  radius: 8.2,  scaleMin: 0.72, scaleMax: 1.65, collide: false },
        { type: "bush",        band: "near", targetCount: 380,  minN: 3, maxN: 6,  radius: 8.2,  scaleMin: 0.72, scaleMax: 1.65, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 520,  minN: 4, maxN: 7,  radius: 8.8,  scaleMin: 0.72, scaleMax: 1.65, collide: false },
        { type: "boulder",     band: "near", targetCount: 260,  minN: 2, maxN: 5,  radius: 7.2,  scaleMin: 0.68, scaleMax: 1.75, collide: true, stackCluster: true },
        { type: "smallStones", band: "near", targetCount: 220,  minN: 3, maxN: 5,  radius: 6.8,  scaleMin: 0.65, scaleMax: 1.48, collide: true  },
        { type: "fallenLog",   band: "near", targetCount: 160,  minN: 1, maxN: 3,  radius: 7.0,  scaleMin: 0.86, scaleMax: 1.68, collide: true  }
      ]
    },

    // 13. AUSTRALIA OUTBACK (Bosque seco, tierra rojiza, eucaliptos dispersos & matorral seco!)
    australia_outback: {
      id: "australia_outback",
      label: "Australia Outback — Eucaliptos & Matorral Seco",
      nearBand: { min: 2.8,  max: 29.0  },
      farBand:  { min: 29.0, max: 190.0 },
      maxSlopeTree:   1.25,
      maxSlopeGround: 1.65,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: false, pircaColor: 0x9c563a },
      palettes: {
        eucalyptus:  [0x4c6b48, 0x5d7a52, 0x3e5c3e, 0x6c855a],
        acacia:      [0x6b7c34, 0x828c38, 0x596b2c, 0xb59c2e],
        sagebrush:   [0x7f8564, 0x929472, 0x6e7458],
        bush:        [0x6b6c34, 0x7d7638, 0x575b2c, 0x8a753e],
        pajonal:     [0xc49c4b, 0xb5863a, 0xd1ad5e, 0x9e7738],
        grassPatch:  [0x9c7b3c, 0x8a6a34, 0xb08b46],
        boulder:     [0x784229, 0x7d4123, 0xa05e3e],
        smallStones: [0x713d26, 0x753d1f, 0x9b5839]
      },
      layers: [
        { type: "eucalyptus",  band: "near", targetCount: 300, minN: 2, maxN: 5, radius: 11.5, scaleMin: 0.90, scaleMax: 1.68, collide: true  },
        { type: "eucalyptus",  band: "far",  targetCount: 340, minN: 3, maxN: 6, radius: 26.0, scaleMin: 0.95, scaleMax: 1.75, collide: false },
        { type: "acacia",      band: "near", targetCount: 240, minN: 2, maxN: 4, radius: 10.5, scaleMin: 0.85, scaleMax: 1.48, collide: true  },
        { type: "acacia",      band: "far",  targetCount: 220, minN: 2, maxN: 5, radius: 25.0, scaleMin: 0.90, scaleMax: 1.55, collide: false },
        { type: "sagebrush",   band: "near", targetCount: 420, minN: 3, maxN: 6, radius: 9.0,  scaleMin: 0.68, scaleMax: 1.48, collide: false },
        { type: "bush",        band: "near", targetCount: 560, minN: 4, maxN: 8, radius: 8.8,  scaleMin: 0.68, scaleMax: 1.65, collide: false },
        { type: "bush",        band: "far",  targetCount: 420, minN: 4, maxN: 8, radius: 26.0, scaleMin: 0.85, scaleMax: 1.85, collide: false },
        { type: "pajonal",     band: "near", targetCount: 680, minN: 5, maxN: 9, radius: 9.0,  scaleMin: 0.70, scaleMax: 1.35, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 460, minN: 4, maxN: 7, radius: 9.0,  scaleMin: 0.68, scaleMax: 1.55, collide: false },
        { type: "boulder",     band: "near", targetCount: 160, minN: 2, maxN: 4, radius: 7.5,  scaleMin: 0.60, scaleMax: 1.45, collide: true  },
        { type: "smallStones", band: "near", targetCount: 240, minN: 3, maxN: 5, radius: 7.0,  scaleMin: 0.65, scaleMax: 1.45, collide: true  },
        { type: "fallenLog",   band: "near", targetCount: 110, minN: 1, maxN: 2, radius: 7.5,  scaleMin: 0.80, scaleMax: 1.55, collide: true  }
      ]
    },

    // 14. GRECIA ACRÓPOLIS (Montaña árida y rocosa, piedras, vegetación baja & barrancos!)
    greece_arid: {
      id: "greece_arid",
      label: "Grecia Ftiótide — Montaña Árida y Rocosa",
      nearBand: { min: 2.8,  max: 30.0  },
      farBand:  { min: 30.0, max: 190.0 },
      maxSlopeTree:   1.05,
      maxSlopeGround: 1.80,
      maxSlopeRock:   2.18,
      roadsideRefs: { posts: true, milestones: true, pircas: true, pircaColor: 0xb0a48e },
      palettes: {
        olive:         [0x5c6e44, 0x6b7c50, 0x4f613b],
        cypress:       [0x1d381d, 0x244224, 0x162e18],
        rockWallStack: [0x787061, 0x7e735d, 0x9e9483, 0x685d4a],
        rockOutcrop:   [0x766d5e, 0x7c705a, 0x9c9280],
        boulder:       [0x756d5e, 0x7a6e58, 0x9a907e],
        smallStones:   [0x726758, 0x776953, 0x988b78],
        bush:          [0x6e723a, 0x7f7d42, 0x5c6232],
        pajonal:       [0xc7ad5e, 0xb89b4c, 0xd4be70],
        grassPatch:    [0x9c8d4c, 0x8a7e42, 0xae9c58]
      },
      layers: [
        { type: "rockWallStack", band: "near", targetCount: 520, minN: 3, maxN: 6, radius: 7.5,  scaleMin: 0.72, scaleMax: 1.92, collide: true,  stackCluster: true },
        { type: "rockWallStack", band: "far",  targetCount: 440, minN: 3, maxN: 6, radius: 22.0, scaleMin: 1.00, scaleMax: 2.25, collide: false, stackCluster: true },
        { type: "rockOutcrop",   band: "near", targetCount: 420, minN: 3, maxN: 6, radius: 8.0,  scaleMin: 0.65, scaleMax: 1.80, collide: true,  stackCluster: true },
        { type: "boulder",       band: "near", targetCount: 380, minN: 3, maxN: 6, radius: 7.2,  scaleMin: 0.62, scaleMax: 1.68, collide: true,  stackCluster: true },
        { type: "smallStones",   band: "near", targetCount: 420, minN: 4, maxN: 7, radius: 6.8,  scaleMin: 0.65, scaleMax: 1.55, collide: true  },
        { type: "bush",          band: "near", targetCount: 460, minN: 4, maxN: 7, radius: 8.5,  scaleMin: 0.58, scaleMax: 1.38, collide: false },
        { type: "pajonal",       band: "near", targetCount: 640, minN: 5, maxN: 8, radius: 9.2,  scaleMin: 0.62, scaleMax: 1.15, collide: false },
        { type: "grassPatch",    band: "near", targetCount: 360, minN: 3, maxN: 6, radius: 8.8,  scaleMin: 0.65, scaleMax: 1.45, collide: false },
        { type: "olive",         band: "near", targetCount: 160, minN: 2, maxN: 4, radius: 10.5, scaleMin: 0.75, scaleMax: 1.38, collide: true  },
        { type: "cypress",       band: "near", targetCount: 95,  minN: 1, maxN: 3, radius: 9.0,  scaleMin: 0.85, scaleMax: 1.55, collide: true  }
      ]
    },

    // 15. ALEMANIA MOSELA (Viñedos en pendiente estilo Mosela, campos agrícolas & tramos de bosque!)
    germany_mosel: {
      id: "germany_mosel",
      label: "Alemania Mosela — Viñedos en Pendiente, Campo & Bosque",
      nearBand: { min: 2.6,  max: 28.0  },
      farBand:  { min: 28.0, max: 190.0 },
      maxSlopeTree:   1.32,
      maxSlopeGround: 1.72,
      maxSlopeRock:   1.95,
      roadsideRefs: { posts: true, milestones: true, pircas: true, pircaColor: 0x6f7276 },
      palettes: {
        vineyardRow: [0x3c7022, 0x4f842a, 0x76942a, 0x315e1c, 0x91992c],
        oak:         [0x285622, 0x366828, 0x48782e, 0x1f451a],
        spruce:      [0x15361b, 0x1d4523, 0x112b15],
        birch:       [0x4b822d, 0x619936, 0x3e7025],
        bush:        [0x2b5620, 0x3a6a28, 0x22461a],
        fern:        [0x2a5a22, 0x3c6f2a, 0x214a1b],
        grassPatch:  [0x3c6a28, 0x517e30, 0x2e5820],
        hayBale:     [0xd6b65c, 0xc9a54a, 0xdfc46e],
        smallStones: [0x42464b, 0x5a5b5b, 0x454950]
      },
      layers: [
        // Terrazas tupidas de viñedos del Mosela abrazando las pendientes a ambos lados!
        { type: "vineyardRow", band: "near", targetCount: 380, minN: 3, maxN: 6, radius: 8.5,  scaleMin: 0.92, scaleMax: 1.28, collide: true  },
        { type: "vineyardRow", band: "far",  targetCount: 280, minN: 4, maxN: 7, radius: 22.0, scaleMin: 1.05, scaleMax: 1.45, collide: false },
        { type: "hayBale",     band: "near", targetCount: 95,  minN: 1, maxN: 3, radius: 10.0, scaleMin: 0.90, scaleMax: 1.22, collide: true  },
        // Secciones de bosque europeo (robles y abetos) alternando con los viñedos del Mosela!
        { type: "oak",         band: "near", targetCount: 380, minN: 3, maxN: 6, radius: 10.5, scaleMin: 0.86, scaleMax: 1.48, collide: true  },
        { type: "oak",         band: "far",  targetCount: 340, minN: 4, maxN: 7, radius: 26.0, scaleMin: 0.92, scaleMax: 1.56, collide: false },
        { type: "spruce",      band: "near", targetCount: 320, minN: 4, maxN: 7, radius: 10.5, scaleMin: 0.88, scaleMax: 1.65, collide: true  },
        { type: "spruce",      band: "far",  targetCount: 360, minN: 5, maxN: 8, radius: 26.0, scaleMin: 0.95, scaleMax: 1.72, collide: false },
        { type: "birch",       band: "near", targetCount: 280, minN: 3, maxN: 6, radius: 10.0, scaleMin: 0.85, scaleMax: 1.55, collide: true  },
        { type: "bush",        band: "near", targetCount: 420, minN: 4, maxN: 7, radius: 8.5,  scaleMin: 0.70, scaleMax: 1.65, collide: false },
        { type: "fern",        band: "near", targetCount: 360, minN: 4, maxN: 7, radius: 8.5,  scaleMin: 0.70, scaleMax: 1.60, collide: false },
        { type: "grassPatch",  band: "near", targetCount: 540, minN: 4, maxN: 7, radius: 9.0,  scaleMin: 0.72, scaleMax: 1.68, collide: false },
        { type: "smallStones", band: "near", targetCount: 160, minN: 2, maxN: 4, radius: 7.0,  scaleMin: 0.65, scaleMax: 1.40, collide: true  }
      ]
    }
  };

  function resolveBiome(stageDef, country, weatherId) {
    var s = stageDef || {};
    var cId = (country && country.id) ? String(country.id).toLowerCase() : String(s.country || "").toLowerCase();
    var wId = String(weatherId || s.defaultWeather || "").toLowerCase();
    var surf = (country && country.surface) ? String(country.surface).toLowerCase() : "";
    var text = (String(s.id || "") + " " + String(s.name || "") + " " + String(s.subtitle || "")).toLowerCase();

    if (s.biome && BIOME_PRESETS[s.biome]) return BIOME_PRESETS[s.biome];

    if (cId === "argentina" || /argentin|cordob|córdob|condor|cóndor|copina|clavero|cesare|sierra|pampa/.test(text)) {
      return BIOME_PRESETS.rocky_sierra;
    }
    if (cId === "monaco" || /monaco|monte.?carlo|turini|braus|sospel|alpin/.test(text)) {
      return BIOME_PRESETS.alpine_night;
    }
    if (cId === "sweden" || /swed|suec|varmland|värmland|hagfors|snow|niev|winter|inviern/.test(text) || surf === "snow" || wId === "snowfall") {
      return BIOME_PRESETS.winter_snow;
    }
    if (cId === "spain" || /spain|españ|catalun|daurada|priorat|montserrat|mediterr|costa/.test(text)) {
      return BIOME_PRESETS.mediterranean;
    }
    if (cId === "uk" || /tylwch|dylife|clwyedog|gales|wales|uk_/.test(text)) {
      return BIOME_PRESETS.uk_wales_forest;
    }
    if (cId === "japan" || /yuzawa|tokamachi|japon|japón|jp_/.test(text)) {
      return BIOME_PRESETS.japan_cedar_forest;
    }
    if (cId === "usa" || /pine.?valley|wood.?cove|colorado|us_/.test(text)) {
      return BIOME_PRESETS.usa_pine_forest;
    }
    if (cId === "australia" || /ellendale|manjimup|outback|au_/.test(text)) {
      return BIOME_PRESETS.australia_outback;
    }
    if (cId === "greece" || cId === "italy" || /embesos|fourna|acropol|lerno|sardinia|cerde|gr_|it_/.test(text)) {
      return BIOME_PRESETS.greece_arid;
    }
    if (cId === "portugal" || /fafe|pedra|pt_/.test(text)) {
      return BIOME_PRESETS.australia_outback;
    }
    if (cId === "germany" || /mosel|baumholder|weinberg|de_/.test(text)) {
      return BIOME_PRESETS.germany_mosel;
    }
    if (cId === "finland" || /finland|ouninpohja|jyv|koikkala|myhinp|forest|bosque/.test(text)) {
      return BIOME_PRESETS.dense_forest;
    }

    if (surf === "tarmac") return (wId === "night") ? BIOME_PRESETS.alpine_night : BIOME_PRESETS.mediterranean;
    return BIOME_PRESETS.dense_forest;
  }

  window.CMR.BiomePresets = {
    BIOME_PRESETS: BIOME_PRESETS,
    resolveBiome: resolveBiome,
    getPreset: function (id) { return BIOME_PRESETS[id] || BIOME_PRESETS.dense_forest; }
  };
})();
