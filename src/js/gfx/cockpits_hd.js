/* ==========================================================
   CMR 04 PRO v2 — Cabinas 3D Modulares + Ancla Escalable DriverEye
   - Genera automáticamente un nodo `DriverEye` y `DriverLookTarget`
     dentro de la jerarquía de cada vehículo relativo al volante y a
     la apertura real del parabrisas (beltY..roofY).
   - 11 cabinas únicas con detalles rally de alta inmersión:
     1) Volante con costuras/grip, 6 pernos 3D, emblema de marca,
        columna visible y paddle shifters animados al cambiar marcha.
     2) Consola técnica 3D: toggle switches metálicos, botón emisivo
        ENGINE START, perillas giratorias, fusibles y textura 64x64.
     3) Tira 3D de 8 LEDs Shift Light sobre la visera del tablero.
     4) Red de seguridad (Window Net) en ventanilla izquierda + libreta
        de pacenotes vibrante + retrovisor real 128x64 + PointLight nocturna.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var DEBUG_STORAGE_KEY = "cmr04_v2_cockpit_eye_overrides";

  function loadOverrides() {
    try {
      var raw = localStorage.getItem(DEBUG_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  function saveOverride(carId, data) {
    try {
      var all = loadOverrides();
      if (data) all[carId] = data;
      else delete all[carId];
      localStorage.setItem(DEBUG_STORAGE_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  var COCKPIT_CONFIGS = {
    focus_rs_wrc_04: {
      interiorKind: "rally", dashColor: 0x1b1f26, dashStyle: "wrc_curved",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0x1478d8, trimAccent: "#22b8cf",
      cageColor: 0xeaf0f6, cagePadColor: 0x0d4ea6, netColor: "#1478d8",
      clusterType: "wrc_lcd", lcdPrimary: "#22d3ee", lcdSecondary: "#3b82f6", lcdBg: "#07101c",
      lightHex: 0x38bdf8, wheelRimColor: 0x161920, wheelSpokeColor: 0x384150, wheelMarker: 0x22b8cf,
      emblemType: "calder_c", wheelBrand: "CALDER", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x1478d8, handbrakeColor: 0x0d4ea6, computerType: "tripmaster",
      sunstripLabel: "CALDER // KESTREL RS"
    },
    impreza_wrc_04: {
      interiorKind: "rally", dashColor: 0x161a22, dashStyle: "subaru_scoop",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0x1247b8, trimAccent: "#f7c91c",
      cageColor: 0xdca822, cagePadColor: 0x0f3b9c, netColor: "#0f47b5",
      clusterType: "subaru_tri", lcdPrimary: "#facc15", lcdSecondary: "#60a5fa", lcdBg: "#09101d",
      lightHex: 0xfacc15, wheelRimColor: 0x151820, wheelSpokeColor: 0x38404d, wheelMarker: 0xf7c91c,
      emblemType: "stars_gold", wheelBrand: "HOSHINO", hasPaddles: true, hasAPillarPod: true,
      shifterColor: 0xd8dfe8, handbrakeColor: 0xdca822, computerType: "tripmaster",
      sunstripLabel: "HOSHINO // KAZE R4"
    },
    lancer_evo8_wrc: {
      interiorKind: "rally", dashColor: 0x14161b, dashStyle: "evo_angular",
      wheelStyle: "flat_bottom", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0xdc2228, trimAccent: "#ff3b3b",
      cageColor: 0xeef2f6, cagePadColor: 0xc81c22, netColor: "#dc2228",
      clusterType: "evo_white", lcdPrimary: "#ff4444", lcdSecondary: "#f8fafc", lcdBg: "#12080a",
      lightHex: 0xff4d4d, wheelRimColor: 0x14161a, wheelSpokeColor: 0x2a303c, wheelMarker: 0xe62e2d,
      emblemType: "diamonds_red", wheelBrand: "DAITO", hasPaddles: true, hasAPillarPod: true,
      shifterColor: 0xdc2228, handbrakeColor: 0xe62e2d, computerType: "tripmaster",
      sunstripLabel: "DAITO // RONIN R4"
    },
    peugeot_206_wrc: {
      interiorKind: "rally", dashColor: 0x232730, dashStyle: "wrc_compact",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0xd42027, trimAccent: "#e63946",
      cageColor: 0xcfd6e0, cagePadColor: 0x181c24, netColor: "#d42027",
      clusterType: "wrc_lcd", lcdPrimary: "#4ade80", lcdSecondary: "#fbbf24", lcdBg: "#0a120d",
      lightHex: 0x4ade80, wheelRimColor: 0x181b22, wheelSpokeColor: 0x8b95a5, wheelMarker: 0xe62e2d,
      emblemType: "valois_v", wheelBrand: "VALOIS", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xd8dfe8, handbrakeColor: 0x262c36, computerType: "tripmaster",
      sunstripLabel: "VALOIS // V-26 PRO"
    },
    citroen_xsara_kit_car: {
      interiorKind: "classic_rally", dashColor: 0x181a20, dashStyle: "kitcar_raw",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "h_pattern",
      trimColor: 0xe5a91a, trimAccent: "#facc15",
      cageColor: 0xf4f6fa, cagePadColor: 0xb91c1c, netColor: "#e02424",
      clusterType: "kitcar_90s", lcdPrimary: "#bef264", lcdSecondary: "#facc15", lcdBg: "#0c1409",
      lightHex: 0xa3e635, wheelRimColor: 0x14161a, wheelSpokeColor: 0x94a3b8, wheelMarker: 0xfacc15,
      emblemType: "lumiere_d", wheelBrand: "LUMIÈRE", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xe5a91a, handbrakeColor: 0x1e222b, computerType: "tripmaster",
      sunstripLabel: "LUMIÈRE // X-200 F2"
    },
    skoda_fabia_wrc_05: {
      interiorKind: "rally", dashColor: 0x1d2226, dashStyle: "wrc_curved",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0x168f42, trimAccent: "#2ecc71",
      cageColor: 0xf0f4f8, cagePadColor: 0x147a38, netColor: "#168f42",
      clusterType: "wrc_lcd", lcdPrimary: "#2ecc71", lcdSecondary: "#ffffff", lcdBg: "#08140d",
      lightHex: 0x34d399, wheelRimColor: 0x171b20, wheelSpokeColor: 0x36404a, wheelMarker: 0x2ecc71,
      emblemType: "morava_m", wheelBrand: "MORAVA", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xdce2ea, handbrakeColor: 0x168f42, computerType: "tripmaster",
      sunstripLabel: "MORAVA // M-05 PRO"
    },
    citroen_xsara_wrc_05: {
      interiorKind: "rally", dashColor: 0x16181f, dashStyle: "evo_angular",
      wheelStyle: "flat_bottom", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0xd41c24, trimAccent: "#ffffff",
      cageColor: 0xf4f6fa, cagePadColor: 0xb81820, netColor: "#d41c24",
      clusterType: "wrc_lcd", lcdPrimary: "#ff5555", lcdSecondary: "#fde047", lcdBg: "#120a0b",
      lightHex: 0xff5a5a, wheelRimColor: 0x16181e, wheelSpokeColor: 0x3c4452, wheelMarker: 0xffffff,
      emblemType: "lumiere_d", wheelBrand: "LUMIÈRE", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xd41c24, handbrakeColor: 0xd8dfe8, computerType: "tripmaster",
      sunstripLabel: "LUMIÈRE // X-400 PRO"
    },
    vw_golf_r32_05: {
      interiorKind: "rally", dashColor: 0x1e222b, dashStyle: "twin_pod",
      wheelStyle: "flat_bottom", consoleStyle: "rally_switches", shifterStyle: "h_pattern",
      trimColor: 0x9aa6b8, trimAccent: "#3b82f6",
      cageColor: 0xd0d8e2, cagePadColor: 0x1642a8, netColor: "#1652c8",
      clusterType: "vw_blue_dials", lcdPrimary: "#3b82f6", lcdSecondary: "#ef4444", lcdBg: "#060b18",
      lightHex: 0x3b82f6, wheelRimColor: 0x161a22, wheelSpokeColor: 0xb8c2d0, wheelMarker: 0x2563eb,
      emblemType: "nordwerk_nw", wheelBrand: "NORDWERK", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xc8d2de, handbrakeColor: 0x1c222c, computerType: "tripmaster",
      sunstripLabel: "NORDWERK // N-32 SNOW"
    },
    audi_quattro_s1: {
      interiorKind: "classic_rally", dashColor: 0x24201c, dashStyle: "boxy_80s",
      wheelStyle: "classic_2spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xf4c41c, trimAccent: "#f4c41c",
      cageColor: 0xd8dde4, cagePadColor: 0x22262e, netColor: "#22262e",
      clusterType: "group_b_quattro", lcdPrimary: "#4ade80", lcdSecondary: "#facc15", lcdBg: "#0a100c",
      lightHex: 0x86efac, wheelRimColor: 0x1a1715, wheelSpokeColor: 0x323740, wheelMarker: 0xf4c41c,
      emblemType: "quattro_gold", wheelBrand: "VEKTOR", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x1c1e24, handbrakeColor: 0xd92228, computerType: "tripmaster",
      sunstripLabel: "VEKTOR // V1-B TURBO"
    },
    peugeot_205_t16: {
      interiorKind: "classic_rally", dashColor: 0x1b1d22, dashStyle: "boxy_80s",
      wheelStyle: "classic_2spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x1a56c4, trimAccent: "#22a8e0",
      cageColor: 0xf0f4f8, cagePadColor: 0x143d99, netColor: "#1a56c4",
      clusterType: "group_b_analog", lcdPrimary: "#ffffff", lcdSecondary: "#ef4444", lcdBg: "#0e1014",
      lightHex: 0x93c5fd, wheelRimColor: 0x181a1f, wheelSpokeColor: 0x454c58, wheelMarker: 0x22a8e0,
      emblemType: "valois_v", wheelBrand: "VALOIS", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xd4dae2, handbrakeColor: 0x181c24, computerType: "tripmaster",
      sunstripLabel: "VALOIS // V-25 TURBO B"
    },
    lancia_delta_evo: {
      interiorKind: "classic_rally", dashColor: 0xd8d2c2, dashStyle: "lancia_suede",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xc81e24, trimAccent: "#e02424",
      cageColor: 0xc8d0da, cagePadColor: 0x242830, netColor: "#c81e24",
      clusterType: "retro_abarth", lcdPrimary: "#ff2a2a", lcdSecondary: "#ff6666", lcdBg: "#0c090a",
      lightHex: 0xff3b3b, wheelRimColor: 0x201d1c, wheelSpokeColor: 0x2e333c, wheelMarker: 0xdc2228,
      emblemType: "lancia_abarth", wheelBrand: "VALENTI", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x1c1e24, handbrakeColor: 0x282c34, computerType: "tripmaster",
      sunstripLabel: "VALENTI // ALBA 4S"
    },
    opel_manta_400: {
      interiorKind: "classic_rally", dashColor: 0x22201e, dashStyle: "classic_coupe",
      wheelStyle: "classic_2spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xd99b26, trimAccent: "#f59e0b",
      cageColor: 0xd4d8e0, cagePadColor: 0x1c1e22, netColor: "#d99b26",
      clusterType: "classic_amber", lcdPrimary: "#fbbf24", lcdSecondary: "#fde68a", lcdBg: "#120d06",
      lightHex: 0xf59e0b, wheelRimColor: 0x1a1816, wheelSpokeColor: 0xb0b8c4, wheelMarker: 0xf59e0b,
      emblemType: "rhein_r", wheelBrand: "RHEIN", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x201e1c, handbrakeColor: 0x201e1c, computerType: "tripmaster",
      sunstripLabel: "RHEIN // R-400 RWD"
    },
    pajero_evo_mpr10: {
      interiorKind: "raid", dashColor: 0x1c2026, dashStyle: "raid_dakar",
      wheelStyle: "offroad_chunky", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0xdc2824, trimAccent: "#f59e0b",
      cageColor: 0xd82824, cagePadColor: 0x14171d, netColor: "#dc2824",
      clusterType: "dakar_raid", lcdPrimary: "#fbbf24", lcdSecondary: "#34d399", lcdBg: "#081014",
      lightHex: 0xfbbf24, wheelRimColor: 0x181b20, wheelSpokeColor: 0x4f5866, wheelMarker: 0xdc2824,
      emblemType: "diamonds_red", wheelBrand: "DAITO", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xc8d2dc, handbrakeColor: 0xdc2824, computerType: "dakar_roadbook",
      sunstripLabel: "DAITO // NOMAD RAID 10"
    },
    chrono_gt_proto: {
      interiorKind: "gt", dashColor: 0x11141a, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xe02828, trimAccent: "#e02828",
      cageColor: 0xe2e8f0, cagePadColor: 0x181c24, netColor: "#e02828",
      clusterType: "gt_motec", lcdPrimary: "#ffffff", lcdSecondary: "#e02828", lcdBg: "#07090d",
      lightHex: 0xef4444, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2b3240, wheelMarker: 0xe02828,
      emblemType: "chrono_c", wheelBrand: "STAGEMETRY", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x1c2028, handbrakeColor: 0x1c2028, computerType: "none",
      sunstripLabel: "STAGEMETRY // GT-01 PRO"
    },
    chrono_hyper_proto: {
      interiorKind: "hyper", dashColor: 0x0e1015, dashStyle: "hyper_spine",
      wheelStyle: "hyper_sculpt", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xff5a1f, trimAccent: "#ff5a1f",
      cageColor: 0x1a1e26, cagePadColor: 0x1a1e26, netColor: "#ff5a1f",
      clusterType: "hyper_blade", lcdPrimary: "#38bdf8", lcdSecondary: "#ff5a1f", lcdBg: "#05070b",
      lightHex: 0xff5a1f, wheelRimColor: 0x14171e, wheelSpokeColor: 0xcfd6e0, wheelMarker: 0xff5a1f,
      emblemType: "chrono_c", wheelBrand: "STAGEMETRY", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xcfd6e0, handbrakeColor: 0x14171e, computerType: "none",
      sunstripLabel: "STAGEMETRY // HYPER-X"
    },
    chrono_trail_4x4: {
      interiorKind: "offroad", dashColor: 0x262925, dashStyle: "offroad_4x4",
      wheelStyle: "offroad_chunky", consoleStyle: "offroad_screen", shifterStyle: "suv_4x4",
      trimColor: 0xf2c744, trimAccent: "#f2c744",
      cageColor: 0x2b302a, cagePadColor: 0x1d211c, netColor: "#f2c744",
      clusterType: "offroad_trail", lcdPrimary: "#4ade80", lcdSecondary: "#f2c744", lcdBg: "#0b100b",
      lightHex: 0xf2c744, wheelRimColor: 0x1a1c19, wheelSpokeColor: 0x9ca3af, wheelMarker: 0xf2c744,
      emblemType: "chrono_c", wheelBrand: "STAGEMETRY", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x1f221e, handbrakeColor: 0x1f221e, computerType: "none",
      sunstripLabel: "STAGEMETRY // TRAIL 4X4"
    },
    merton_s720_gt: {
      interiorKind: "gt", dashColor: 0x12151c, dashStyle: "hyper_spine",
      wheelStyle: "flat_bottom", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xf26419, trimAccent: "#f26419",
      cageColor: 0x181c24, cagePadColor: 0x181c24, netColor: "#f26419",
      clusterType: "gt_motec", lcdPrimary: "#f26419", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xf26419, wheelRimColor: 0x14171e, wheelSpokeColor: 0x3b4250, wheelMarker: 0xf26419,
      emblemType: "merton_m", wheelBrand: "MERTON", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x14171e, handbrakeColor: 0x14171e, computerType: "none",
      sunstripLabel: "MERTON // S720 GT"
    },
    merton_apex_p1r: {
      interiorKind: "hyper", dashColor: 0x0e1016, dashStyle: "hyper_spine",
      wheelStyle: "hyper_sculpt", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xff6b1a, trimAccent: "#ff6b1a",
      cageColor: 0x14171e, cagePadColor: 0x14171e, netColor: "#ff6b1a",
      clusterType: "hyper_blade", lcdPrimary: "#ff6b1a", lcdSecondary: "#38bdf8", lcdBg: "#05070b",
      lightHex: 0xff6b1a, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xff6b1a,
      emblemType: "merton_m", wheelBrand: "MERTON", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x2c3240, handbrakeColor: 0x12151b, computerType: "none",
      sunstripLabel: "MERTON // APEX P1-R"
    },
    merton_v12_monarch: {
      interiorKind: "hyper", dashColor: 0x181a20, dashStyle: "classic_coupe",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xd6dce4, trimAccent: "#e6ebf2",
      cageColor: 0x1c2028, cagePadColor: 0x1c2028, netColor: "#d6dce4",
      clusterType: "evo_white", lcdPrimary: "#e2e8f0", lcdSecondary: "#facc15", lcdBg: "#0a0c10",
      lightHex: 0xe2e8f0, wheelRimColor: 0x14161a, wheelSpokeColor: 0xcbd5e1, wheelMarker: 0xd6dce4,
      emblemType: "merton_m", wheelBrand: "MERTON", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xdce2ea, handbrakeColor: 0x1c2028, computerType: "none",
      sunstripLabel: "MERTON // V12 MONARCH"
    },
    bellini_valle_480: {
      interiorKind: "gt", dashColor: 0x161414, dashStyle: "gt_cockpit",
      wheelStyle: "flat_bottom", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xd41c24, trimAccent: "#f2b705",
      cageColor: 0x1c1818, cagePadColor: 0x1c1818, netColor: "#d41c24",
      clusterType: "subaru_tri", lcdPrimary: "#f2b705", lcdSecondary: "#ffffff", lcdBg: "#090808",
      lightHex: 0xf2b705, wheelRimColor: 0x141212, wheelSpokeColor: 0x2c2828, wheelMarker: 0xd41c24,
      emblemType: "bellini_b", wheelBrand: "BELLINI", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xd41c24, handbrakeColor: 0x141212, computerType: "none",
      sunstripLabel: "BELLINI // VALLE 480"
    },
    bellini_stella_v12: {
      interiorKind: "hyper", dashColor: 0x101116, dashStyle: "hyper_spine",
      wheelStyle: "hyper_sculpt", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xf2b705, trimAccent: "#f2b705",
      cageColor: 0x161820, cagePadColor: 0x161820, netColor: "#f2b705",
      clusterType: "hyper_blade", lcdPrimary: "#f2b705", lcdSecondary: "#ef4444", lcdBg: "#050608",
      lightHex: 0xf2b705, wheelRimColor: 0x12141a, wheelSpokeColor: 0x323846, wheelMarker: 0xf2b705,
      emblemType: "bellini_b", wheelBrand: "BELLINI", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xf2b705, handbrakeColor: 0x12141a, computerType: "none",
      sunstripLabel: "BELLINI // STELLA V12"
    },
    bellini_toscana_stradale: {
      interiorKind: "gt", dashColor: 0x111520, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0x103b7a, trimAccent: "#e6ebf2",
      cageColor: 0x181e2c, cagePadColor: 0x181e2c, netColor: "#e6ebf2",
      clusterType: "gt_motec", lcdPrimary: "#ffffff", lcdSecondary: "#60a5fa", lcdBg: "#060912",
      lightHex: 0x60a5fa, wheelRimColor: 0x121620, wheelSpokeColor: 0x94a3b8, wheelMarker: 0xe6ebf2,
      emblemType: "bellini_b", wheelBrand: "BELLINI", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xe6ebf2, handbrakeColor: 0x121620, computerType: "none",
      sunstripLabel: "BELLINI // TOSCANA"
    },
    daito_ronin_rs_street: {
      interiorKind: "offroad", dashColor: 0x16181e, dashStyle: "evo_angular",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xdc2626, trimAccent: "#dc2626",
      cageColor: 0x1c2028, cagePadColor: 0x1c2028, netColor: "#dc2626",
      clusterType: "evo_white", lcdPrimary: "#ef4444", lcdSecondary: "#f8fafc", lcdBg: "#0f090a",
      lightHex: 0xef4444, wheelRimColor: 0x16181e, wheelSpokeColor: 0x3b4250, wheelMarker: 0xdc2626,
      emblemType: "diamonds_red", wheelBrand: "DAITO", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xcbd5e1, handbrakeColor: 0x1c2028, computerType: "none",
      sunstripLabel: "DAITO // RONIN VI RS"
    },
    hoshino_kaze_specc: {
      interiorKind: "offroad", dashColor: 0x151922, dashStyle: "subaru_scoop",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x1245a8, trimAccent: "#dca822",
      cageColor: 0x1b202c, cagePadColor: 0x1b202c, netColor: "#dca822",
      clusterType: "subaru_tri", lcdPrimary: "#facc15", lcdSecondary: "#60a5fa", lcdBg: "#080f1c",
      lightHex: 0xfacc15, wheelRimColor: 0x151922, wheelSpokeColor: 0x384152, wheelMarker: 0xdca822,
      emblemType: "stars_gold", wheelBrand: "HOSHINO", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xdca822, handbrakeColor: 0x1b202c, computerType: "none",
      sunstripLabel: "HOSHINO // KAZE SPEC-C"
    },
    akira_r34_gtr: {
      interiorKind: "gt", dashColor: 0x14171e, dashStyle: "evo_angular",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x0b52c4, trimAccent: "#3b82f6",
      cageColor: 0x1a1e26, cagePadColor: 0x1a1e26, netColor: "#0b52c4",
      clusterType: "subaru_tri", lcdPrimary: "#60a5fa", lcdSecondary: "#ffffff", lcdBg: "#070b14",
      lightHex: 0x3b82f6, wheelRimColor: 0x14171e, wheelSpokeColor: 0x3b4250, wheelMarker: 0x0b52c4,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xd0d6e0, handbrakeColor: 0x1a1e26, computerType: "none",
      sunstripLabel: "AKIRA // R34 GT-R"
    },
    akira_a80_rz: {
      interiorKind: "gt", dashColor: 0x15171c, dashStyle: "classic_coupe",
      wheelStyle: "rally_3spoke", consoleStyle: "gt_angled", shifterStyle: "h_pattern",
      trimColor: 0xf4f6f9, trimAccent: "#f4f6f9",
      cageColor: 0x1c2028, cagePadColor: 0x1c2028, netColor: "#f4f6f9",
      clusterType: "classic_amber", lcdPrimary: "#fbbf24", lcdSecondary: "#ffffff", lcdBg: "#0e0b06",
      lightHex: 0xfbbf24, wheelRimColor: 0x14161a, wheelSpokeColor: 0x94a3b8, wheelMarker: 0xf4f6f9,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x14161a, handbrakeColor: 0x1c2028, computerType: "none",
      sunstripLabel: "AKIRA // A80 RZ"
    },
    akira_ns_r: {
      interiorKind: "hyper", dashColor: 0x121318, dashStyle: "classic_coupe",
      wheelStyle: "flat_bottom", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xc81d25, trimAccent: "#ef4444",
      cageColor: 0x181a20, cagePadColor: 0x181a20, netColor: "#c81d25",
      clusterType: "evo_white", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#0c0708",
      lightHex: 0xef4444, wheelRimColor: 0x14161a, wheelSpokeColor: 0x2c3240, wheelMarker: 0xc81d25,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xdce2ea, handbrakeColor: 0x181a20, computerType: "none",
      sunstripLabel: "AKIRA // NS-R"
    },
    sierra_canyon_4x4: {
      interiorKind: "offroad", dashColor: 0x242822, dashStyle: "offroad_4x4",
      wheelStyle: "offroad_chunky", consoleStyle: "offroad_screen", shifterStyle: "suv_4x4",
      trimColor: 0x3b4d36, trimAccent: "#4ade80",
      cageColor: 0x1d211c, cagePadColor: 0x1d211c, netColor: "#3b4d36",
      clusterType: "offroad_trail", lcdPrimary: "#4ade80", lcdSecondary: "#e5e7eb", lcdBg: "#0a100a",
      lightHex: 0x4ade80, wheelRimColor: 0x181b17, wheelSpokeColor: 0x6b7280, wheelMarker: 0x3b4d36,
      emblemType: "sierra_s", wheelBrand: "SIERRA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x1c201b, handbrakeColor: 0x1c201b, computerType: "none",
      sunstripLabel: "SIERRA // CANYON 4X4"
    },
    sierra_apex_v8: {
      interiorKind: "offroad", dashColor: 0x1c2026, dashStyle: "offroad_4x4",
      wheelStyle: "offroad_chunky", consoleStyle: "offroad_screen", shifterStyle: "suv_4x4",
      trimColor: 0xf26419, trimAccent: "#f26419",
      cageColor: 0x14171d, cagePadColor: 0x14171d, netColor: "#f26419",
      clusterType: "offroad_trail", lcdPrimary: "#f26419", lcdSecondary: "#4ade80", lcdBg: "#0b0d10",
      lightHex: 0xf26419, wheelRimColor: 0x14171d, wheelSpokeColor: 0x4b5563, wheelMarker: 0xf26419,
      emblemType: "sierra_s", wheelBrand: "SIERRA", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x14171d, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "SIERRA // APEX V8"
    },
    nordwerk_r32_street: {
      interiorKind: "offroad", dashColor: 0x1a1e26, dashStyle: "twin_pod",
      wheelStyle: "flat_bottom", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x0f3b8c, trimAccent: "#3b82f6",
      cageColor: 0x1c2028, cagePadColor: 0x1c2028, netColor: "#0f3b8c",
      clusterType: "vw_blue_dials", lcdPrimary: "#3b82f6", lcdSecondary: "#ffffff", lcdBg: "#060b18",
      lightHex: 0x3b82f6, wheelRimColor: 0x14171e, wheelSpokeColor: 0xb8c2d0, wheelMarker: 0x0f3b8c,
      emblemType: "nordwerk_nw", wheelBrand: "NORDWERK", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xc8d2de, handbrakeColor: 0x1c2028, computerType: "none",
      sunstripLabel: "NORDWERK // R32 STREET"
    },
    akira_gr90_rz: {
      interiorKind: "gt", dashColor: 0x15171c, dashStyle: "gt_cockpit",
      wheelStyle: "flat_bottom", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xf2c744, trimAccent: "#f2c744", cageColor: 0x181c24, cagePadColor: 0x181c24, netColor: "#f2c744",
      clusterType: "gt_motec", lcdPrimary: "#f2c744", lcdSecondary: "#ffffff", lcdBg: "#090a0e",
      lightHex: 0xf2c744, wheelRimColor: 0x14161a, wheelSpokeColor: 0x3b4250, wheelMarker: 0xf2c744,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x14161a, handbrakeColor: 0x14161a, computerType: "none", sunstripLabel: "AKIRA // GR-90 RZ"
    },
    kuroda_r34_vspec: {
      interiorKind: "gt", dashColor: 0x14171e, dashStyle: "evo_angular",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x0b52c4, trimAccent: "#3b82f6", cageColor: 0x1a1e26, cagePadColor: 0x1a1e26, netColor: "#0b52c4",
      clusterType: "subaru_tri", lcdPrimary: "#60a5fa", lcdSecondary: "#ffffff", lcdBg: "#070b14",
      lightHex: 0x3b82f6, wheelRimColor: 0x14171e, wheelSpokeColor: 0x3b4250, wheelMarker: 0x0b52c4,
      emblemType: "kuroda_k", wheelBrand: "KURODA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xd0d6e0, handbrakeColor: 0x1a1e26, computerType: "none", sunstripLabel: "KURODA // R34 V-SPEC"
    },
    sora_velo_r5: {
      interiorKind: "offroad", dashColor: 0x181416, dashStyle: "twin_pod",
      wheelStyle: "flat_bottom", consoleStyle: "gt_angled", shifterStyle: "h_pattern",
      trimColor: 0xd41c24, trimAccent: "#ef4444", cageColor: 0x1c181a, cagePadColor: 0x1c181a, netColor: "#d41c24",
      clusterType: "evo_white", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#0c0708",
      lightHex: 0xef4444, wheelRimColor: 0x141214, wheelSpokeColor: 0x94a3b8, wheelMarker: 0xd41c24,
      emblemType: "sora_s", wheelBrand: "SORA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xdce2ea, handbrakeColor: 0x1c181a, computerType: "none", sunstripLabel: "SORA // VELO R5"
    },
    bavaria_e46_cs: {
      interiorKind: "gt", dashColor: 0x161920, dashStyle: "twin_pod",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x3b6e9c, trimAccent: "#60a5fa", cageColor: 0x1a1e26, cagePadColor: 0x1a1e26, netColor: "#3b6e9c",
      clusterType: "classic_amber", lcdPrimary: "#fbbf24", lcdSecondary: "#ffffff", lcdBg: "#0e0b06",
      lightHex: 0xf59e0b, wheelRimColor: 0x14171e, wheelSpokeColor: 0x4b5563, wheelMarker: 0x3b6e9c,
      emblemType: "bavaria_b", wheelBrand: "BAVARIA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x14171e, handbrakeColor: 0x14171e, computerType: "none", sunstripLabel: "BAVARIA // E46 CS"
    },
    zuffen_718_rs: {
      interiorKind: "hyper", dashColor: 0x111318, dashStyle: "hyper_spine",
      wheelStyle: "flat_bottom", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xf2c744, trimAccent: "#f2c744", cageColor: 0x181c24, cagePadColor: 0x181c24, netColor: "#f2c744",
      clusterType: "subaru_tri", lcdPrimary: "#f2c744", lcdSecondary: "#ffffff", lcdBg: "#08090c",
      lightHex: 0xf2c744, wheelRimColor: 0x12141a, wheelSpokeColor: 0x2c3240, wheelMarker: 0xf2c744,
      emblemType: "zuffen_z", wheelBrand: "ZUFFEN", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x12141a, handbrakeColor: 0x12141a, computerType: "none", sunstripLabel: "ZUFFEN // 718 CLUB RS"
    },
    valiant_z08_v8: {
      interiorKind: "hyper", dashColor: 0x141214, dashStyle: "hyper_spine",
      wheelStyle: "hyper_sculpt", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xd92027, trimAccent: "#ef4444", cageColor: 0x181618, cagePadColor: 0x181618, netColor: "#d92027",
      clusterType: "hyper_blade", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#060507",
      lightHex: 0xef4444, wheelRimColor: 0x121012, wheelSpokeColor: 0x3b4250, wheelMarker: 0xd92027,
      emblemType: "valiant_v", wheelBrand: "VALIANT", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x121012, handbrakeColor: 0x121012, computerType: "none", sunstripLabel: "VALIANT // Z08 V8"
    },
    hiro_roadster_nd: {
      interiorKind: "gt", dashColor: 0x181414, dashStyle: "classic_coupe",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xa81620, trimAccent: "#ef4444", cageColor: 0x1c1818, cagePadColor: 0x1c1818, netColor: "#a81620",
      clusterType: "evo_white", lcdPrimary: "#e2e8f0", lcdSecondary: "#ef4444", lcdBg: "#0a0808",
      lightHex: 0xe2e8f0, wheelRimColor: 0x141212, wheelSpokeColor: 0x9ca3af, wheelMarker: 0xa81620,
      emblemType: "hiro_h", wheelBrand: "HIRO", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x141212, handbrakeColor: 0x141212, computerType: "none", sunstripLabel: "HIRO // ROADSTER ND"
    },
    daito_ronin_ix: {
      interiorKind: "offroad", dashColor: 0x16181e, dashStyle: "evo_angular",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xdc2626, trimAccent: "#dc2626", cageColor: 0x1c2028, cagePadColor: 0x1c2028, netColor: "#dc2626",
      clusterType: "evo_white", lcdPrimary: "#ef4444", lcdSecondary: "#f8fafc", lcdBg: "#0f090a",
      lightHex: 0xef4444, wheelRimColor: 0x16181e, wheelSpokeColor: 0x3b4250, wheelMarker: 0xdc2626,
      emblemType: "diamonds_red", wheelBrand: "DAITO", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xcbd5e1, handbrakeColor: 0x1c2028, computerType: "none", sunstripLabel: "DAITO // RONIN IX MR"
    },
    valenti_alba_hf: {
      interiorKind: "classic_rally", dashColor: 0x2a2622, dashStyle: "lancia_suede",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xb81d24, trimAccent: "#ef4444", cageColor: 0x24201c, cagePadColor: 0x24201c, netColor: "#b81d24",
      clusterType: "retro_abarth", lcdPrimary: "#ef4444", lcdSecondary: "#facc15", lcdBg: "#0e0a08",
      lightHex: 0xf59e0b, wheelRimColor: 0x1a1715, wheelSpokeColor: 0x4b5563, wheelMarker: 0xb81d24,
      emblemType: "lancia_abarth", wheelBrand: "VALENTI", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x1a1715, handbrakeColor: 0x1a1715, computerType: "none", sunstripLabel: "VALENTI // ALBA HF"
    },
    hoshino_kaze_22s: {
      interiorKind: "offroad", dashColor: 0x151922, dashStyle: "subaru_scoop",
      wheelStyle: "rally_3spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0x1040a6, trimAccent: "#dca822", cageColor: 0x1b202c, cagePadColor: 0x1b202c, netColor: "#dca822",
      clusterType: "subaru_tri", lcdPrimary: "#facc15", lcdSecondary: "#60a5fa", lcdBg: "#080f1c",
      lightHex: 0xfacc15, wheelRimColor: 0x151922, wheelSpokeColor: 0x384152, wheelMarker: 0xdca822,
      emblemType: "stars_gold", wheelBrand: "HOSHINO", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xdca822, handbrakeColor: 0x1b202c, computerType: "none", sunstripLabel: "HOSHINO // KAZE 22-S"
    },
    akira_apex_86: {
      interiorKind: "classic_rally", dashColor: 0x201e1c, dashStyle: "boxy_80s",
      wheelStyle: "classic_2spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xf4f6f9, trimAccent: "#fbbf24", cageColor: 0x1c1a18, cagePadColor: 0x1c1a18, netColor: "#fbbf24",
      clusterType: "classic_amber", lcdPrimary: "#fbbf24", lcdSecondary: "#fde68a", lcdBg: "#120d06",
      lightHex: 0xf59e0b, wheelRimColor: 0x181614, wheelSpokeColor: 0x9ca3af, wheelMarker: 0xfbbf24,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x181614, handbrakeColor: 0x181614, computerType: "none", sunstripLabel: "AKIRA // APEX 86"
    },
    hiro_rotor7_fd: {
      interiorKind: "gt", dashColor: 0x14151a, dashStyle: "classic_coupe",
      wheelStyle: "rally_3spoke", consoleStyle: "gt_angled", shifterStyle: "h_pattern",
      trimColor: 0xf2b705, trimAccent: "#f2b705", cageColor: 0x181a20, cagePadColor: 0x181a20, netColor: "#f2b705",
      clusterType: "subaru_tri", lcdPrimary: "#f2b705", lcdSecondary: "#ffffff", lcdBg: "#0a0906",
      lightHex: 0xf2b705, wheelRimColor: 0x14151a, wheelSpokeColor: 0x4b5563, wheelMarker: 0xf2b705,
      emblemType: "hiro_h", wheelBrand: "HIRO", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x14151a, handbrakeColor: 0x14151a, computerType: "none", sunstripLabel: "HIRO // ROTOR-7 FD"
    },
    zuffen_73_rs: {
      interiorKind: "classic_rally", dashColor: 0x1a1816, dashStyle: "classic_coupe",
      wheelStyle: "classic_2spoke", consoleStyle: "classic_gauges", shifterStyle: "h_pattern",
      trimColor: 0xd41c24, trimAccent: "#d41c24", cageColor: 0x1c1a18, cagePadColor: 0x1c1a18, netColor: "#d41c24",
      clusterType: "classic_amber", lcdPrimary: "#e5e7eb", lcdSecondary: "#d41c24", lcdBg: "#0c0a08",
      lightHex: 0xf59e0b, wheelRimColor: 0x141210, wheelSpokeColor: 0xd1d5db, wheelMarker: 0xd41c24,
      emblemType: "zuffen_z", wheelBrand: "ZUFFEN", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x141210, handbrakeColor: 0x141210, computerType: "none", sunstripLabel: "ZUFFEN // 73 RS"
    },
    stern_190_dtm: {
      interiorKind: "gt", dashColor: 0x121418, dashStyle: "boxy_80s",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "h_pattern",
      trimColor: 0xd6dce4, trimAccent: "#e2e8f0", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#e2e8f0",
      clusterType: "evo_white", lcdPrimary: "#ffffff", lcdSecondary: "#ef4444", lcdBg: "#08090c",
      lightHex: 0xe2e8f0, wheelRimColor: 0x121418, wheelSpokeColor: 0x94a3b8, wheelMarker: 0xfacc15,
      emblemType: "stern_s", wheelBrand: "STERN", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xd6dce4, handbrakeColor: 0x14171d, computerType: "none", sunstripLabel: "STERN // 190 EVO DTM"
    },
    zuffen_992_gt3: {
      interiorKind: "gt", dashColor: 0x111318, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0x16a34a, trimAccent: "#22c55e", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#22c55e",
      clusterType: "gt_motec", lcdPrimary: "#22c55e", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x16a34a, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x16a34a,
      emblemType: "zuffen_z", wheelBrand: "ZUFFEN", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x16a34a, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "ZUFFEN // 992 GT3 R"
    },
    bellini_296_gt3: {
      interiorKind: "gt", dashColor: 0x141214, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xd41c24, trimAccent: "#f2b705", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#f2b705",
      clusterType: "gt_motec", lcdPrimary: "#f2b705", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xd41c24, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xd41c24,
      emblemType: "bellini_b", wheelBrand: "BELLINI", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xd41c24, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "BELLINI // 296 GT3"
    },
    bavaria_m4_gt3: {
      interiorKind: "gt", dashColor: 0x12151c, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0x3b82f6, trimAccent: "#60a5fa", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#60a5fa",
      clusterType: "gt_motec", lcdPrimary: "#60a5fa", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x3b82f6, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x3b82f6,
      emblemType: "bavaria_b", wheelBrand: "BAVARIA", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x3b82f6, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "BAVARIA // M4 GT3 EVO"
    },
    stern_v8_gt3: {
      interiorKind: "gt", dashColor: 0x121418, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0x14b8a6, trimAccent: "#2dd4bf", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#2dd4bf",
      clusterType: "gt_motec", lcdPrimary: "#2dd4bf", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x14b8a6, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x14b8a6,
      emblemType: "stern_s", wheelBrand: "STERN", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x14b8a6, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "STERN // V8 GT3 EVO"
    },
    merton_720_gt3: {
      interiorKind: "gt", dashColor: 0x101319, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xf26419, trimAccent: "#f26419", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#f26419",
      clusterType: "gt_motec", lcdPrimary: "#f26419", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xf26419, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xf26419,
      emblemType: "merton_m", wheelBrand: "MERTON", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xf26419, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "MERTON // 720S GT3"
    },
    warwick_v8_gt3: {
      interiorKind: "gt", dashColor: 0x0e1410, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xa3e635, trimAccent: "#a3e635", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#a3e635",
      clusterType: "gt_motec", lcdPrimary: "#a3e635", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xa3e635, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xa3e635,
      emblemType: "warwick_w", wheelBrand: "WARWICK", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xa3e635, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "WARWICK // V8 GT3"
    },
    calder_stallion_gt3: {
      interiorKind: "gt", dashColor: 0x101520, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0x0b48a8, trimAccent: "#38bdf8", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#38bdf8",
      clusterType: "gt_motec", lcdPrimary: "#38bdf8", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x0b48a8, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x0b48a8,
      emblemType: "calder_c", wheelBrand: "CALDER", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x0b48a8, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "CALDER // STALLION GT3"
    },
    vektor_v10_gt3: {
      interiorKind: "gt", dashColor: 0x121418, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xdc2626, trimAccent: "#ef4444", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#ef4444",
      clusterType: "gt_motec", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xdc2626, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xdc2626,
      emblemType: "quattro_gold", wheelBrand: "VEKTOR", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xdc2626, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "VEKTOR // V10 GT3"
    },
    taurus_centauro_gt3: {
      interiorKind: "gt", dashColor: 0x11140d, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0x65a30d, trimAccent: "#84cc16", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#84cc16",
      clusterType: "gt_motec", lcdPrimary: "#84cc16", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x65a30d, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x65a30d,
      emblemType: "taurus_t", wheelBrand: "TAURUS", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x65a30d, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "TAURUS // CENTAURO GT3"
    },
    valiant_z08_gt3: {
      interiorKind: "gt", dashColor: 0x141214, dashStyle: "gt_cockpit",
      wheelStyle: "gt_butterfly", consoleStyle: "gt_angled", shifterStyle: "paddle_only",
      trimColor: 0xfacc15, trimAccent: "#facc15", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#facc15",
      clusterType: "gt_motec", lcdPrimary: "#facc15", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xfacc15, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xfacc15,
      emblemType: "valiant_v", wheelBrand: "VALIANT", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xfacc15, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "VALIANT // Z08 GT3.R"
    },
    bellini_499_lmh: {
      interiorKind: "hyper", dashColor: 0x0e0c0d, dashStyle: "hyper_spine",
      wheelStyle: "gt_butterfly", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xf2b705, trimAccent: "#f2b705", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#f2b705",
      clusterType: "hyper_blade", lcdPrimary: "#f2b705", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xf2b705, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xf2b705,
      emblemType: "bellini_b", wheelBrand: "BELLINI", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xf2b705, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "BELLINI // 499-P LMH"
    },
    zuffen_963_lmdh: {
      interiorKind: "hyper", dashColor: 0x0e1015, dashStyle: "hyper_spine",
      wheelStyle: "gt_butterfly", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xd41c24, trimAccent: "#ef4444", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#ef4444",
      clusterType: "hyper_blade", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xd41c24, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xd41c24,
      emblemType: "zuffen_z", wheelBrand: "ZUFFEN", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xd41c24, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "ZUFFEN // 963 LMDH"
    },
    akira_gr10_lmh: {
      interiorKind: "hyper", dashColor: 0x0c0e12, dashStyle: "hyper_spine",
      wheelStyle: "gt_butterfly", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0xd41c24, trimAccent: "#ef4444", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#ef4444",
      clusterType: "hyper_blade", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xd41c24, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xd41c24,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0xd41c24, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "AKIRA // GR010 HYBRID"
    },
    vanguard_vr_lmdh: {
      interiorKind: "hyper", dashColor: 0x0a101a, dashStyle: "hyper_spine",
      wheelStyle: "gt_butterfly", consoleStyle: "hyper_spine", shifterStyle: "paddle_only",
      trimColor: 0x0b48a8, trimAccent: "#facc15", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#facc15",
      clusterType: "hyper_blade", lcdPrimary: "#facc15", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x0b48a8, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x0b48a8,
      emblemType: "vanguard_v", wheelBrand: "VANGUARD", hasPaddles: true, hasAPillarPod: false,
      shifterColor: 0x0b48a8, handbrakeColor: 0x14171d, computerType: "none",
      sunstripLabel: "VANGUARD // V-SERIES.R"
    },
    akira_gr_rally1: {
      interiorKind: "rally", dashColor: 0x14171d, dashStyle: "wrc_curved",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0xd41c24, trimAccent: "#ef4444", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#ef4444",
      clusterType: "wrc_lcd", lcdPrimary: "#ef4444", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0xd41c24, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0xd41c24,
      emblemType: "akira_a", wheelBrand: "AKIRA", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0xd41c24, handbrakeColor: 0x14171d, computerType: "tripmaster",
      sunstripLabel: "AKIRA // GR-Y RALLY1"
    },
    haneul_n20_rally1: {
      interiorKind: "rally", dashColor: 0x0e1824, dashStyle: "wrc_curved",
      wheelStyle: "rally_3spoke", consoleStyle: "rally_switches", shifterStyle: "sequential_tall",
      trimColor: 0x38bdf8, trimAccent: "#f97316", cageColor: 0xd6dce4, cagePadColor: 0x14171d, netColor: "#f97316",
      clusterType: "wrc_lcd", lcdPrimary: "#f97316", lcdSecondary: "#ffffff", lcdBg: "#07090d",
      lightHex: 0x38bdf8, wheelRimColor: 0x12151b, wheelSpokeColor: 0x2c3240, wheelMarker: 0x38bdf8,
      emblemType: "haneul_h", wheelBrand: "HANEUL", hasPaddles: false, hasAPillarPod: false,
      shifterColor: 0x38bdf8, handbrakeColor: 0x14171d, computerType: "tripmaster",
      sunstripLabel: "HANEUL // N20 RALLY1"
    }
  };

  // ==========================================================
  // TEXTURAS PROCEDURALES LIGERAS (64x64 Carbono / Plástico / Grip / Net / Pacenotes)
  // ==========================================================
  var texCache = {};

  // Textura ligera 64x64 de plástico rugoso / alcántara para paneles del tablero (cero costo VRAM)
  function getDashGrainTexture(hexColor, isCarbon) {
    var key = (isCarbon ? "carb64_" : "grain64_") + hexColor;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    var r = (hexColor >> 16) & 255;
    var g = (hexColor >> 8) & 255;
    var b = hexColor & 255;
    ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
    ctx.fillRect(0, 0, 64, 64);

    if (isCarbon) {
      for (var y = 0; y < 64; y += 8) {
        for (var x = 0; x < 64; x += 8) {
          var odd = ((x + y) / 8) % 2 === 0;
          ctx.fillStyle = odd ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.18)";
          ctx.fillRect(x, y, 6, 4);
          ctx.fillStyle = odd ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.10)";
          ctx.fillRect(x + 2, y + 4, 6, 4);
        }
      }
    } else {
      var img = ctx.getImageData(0, 0, 64, 64);
      var d = img.data;
      for (var i = 0; i < d.length; i += 4) {
        var n = (((i * 2654435761) >>> 24) % 22) - 11;
        d[i]     = Math.max(0, Math.min(255, d[i] + n));
        d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
        d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
      }
      ctx.putImageData(img, 0, 0);
    }

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 5);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  // Textura de agarre + costuras para el aro del volante (64x64 tileable)
  function getWheelGripTexture(stitchHex) {
    var key = "grip_" + stitchHex;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 64; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#181b21";
    ctx.fillRect(0, 0, 64, 64);
    // Micro-perforado deportivo
    ctx.fillStyle = "#0e1014";
    for (var y = 4; y < 64; y += 8) {
      for (var x = 4; x < 64; x += 8) ctx.fillRect(x, y, 2, 2);
    }
    // Línea de costura interior del volante
    ctx.strokeStyle = stitchHex || "#e62e2d";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, 32); ctx.lineTo(64, 32); ctx.stroke();
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 2);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  // Red de seguridad FIA de competición (malla fina trenzada en rombos + borde reforzado oscuro)
  function getWindowNetTexture(netCol) {
    var key = "net_v3_" + netCol;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    var ctx = c.getContext("2d");
    ctx.clearRect(0, 0, 256, 256);

    // Borde perimetral de cinta de nylon oscura con filete sutil de color de equipo
    ctx.strokeStyle = "#121418";
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 244, 244);
    ctx.strokeStyle = netCol || "#c81e1e";
    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(12, 12, 232, 232);
    ctx.globalAlpha = 1.0;

    // Trama diagonal en rombos (estilo FIA 8863 WRC real, liviana y transparente!)
    ctx.save();
    ctx.beginPath();
    ctx.rect(12, 12, 232, 232);
    ctx.clip();
    ctx.strokeStyle = "rgba(18, 20, 26, 0.84)";
    ctx.lineWidth = 4.2;
    for (var d = -260; d < 520; d += 34) {
      ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + 256, 256); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(d + 256, 0); ctx.lineTo(d, 256); ctx.stroke();
    }
    // Micro-costura sutil en el centro de cada cinta diagonal
    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
    ctx.lineWidth = 1.0;
    for (var d2 = -260; d2 < 520; d2 += 34) {
      ctx.beginPath(); ctx.moveTo(d2, 0); ctx.lineTo(d2 + 256, 256); ctx.stroke();
    }
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    texCache[key] = tex;
    return tex;
  }

  // Libreta de notas del copiloto (Pacenotes) manuscritas
  function getPacenotesTexture() {
    if (texCache.pacenotes) return texCache.pacenotes;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 192;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#f2eedc";
    ctx.fillRect(0, 0, 128, 192);
    // Anillado espiral arriba
    ctx.fillStyle = "#22262e";
    ctx.fillRect(0, 0, 128, 16);
    for (var x = 10; x < 124; x += 14) {
      ctx.fillStyle = "#b0bac8"; ctx.fillRect(x, 2, 5, 18);
    }
    // Renglones celestes
    ctx.strokeStyle = "rgba(90,140,210,0.28)";
    ctx.lineWidth = 1;
    for (var y = 32; y < 184; y += 22) {
      ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(120, y); ctx.stroke();
    }
    // Notas de rally en marcador negro y rojo
    ctx.fillStyle = "#161920"; ctx.font = "900 18px Arial";
    ctx.fillText("80  IZQ 4+", 12, 48);
    ctx.fillText("50  DER 3 !", 12, 76);
    ctx.fillStyle = "#d92027";
    ctx.fillText("!! HORQ IZQ", 12, 108);
    ctx.fillStyle = "#161920";
    ctx.fillText("120 SALTO", 12, 138);
    ctx.fillText("60  DER 6", 12, 168);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.pacenotes = tex;
    return tex;
  }

  function getAirVentTexture(trimAccent) {
    var key = "vent_" + trimAccent;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#0e1116"; ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = "#343b47"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 124, 60);
    for (var y = 10; y < 56; y += 8) {
      ctx.fillStyle = "#242a34"; ctx.fillRect(8, y, 112, 3);
    }
    ctx.fillStyle = "#2b323e"; ctx.fillRect(61, 6, 6, 52);
    ctx.fillStyle = trimAccent || "#d0d8e2"; ctx.fillRect(28, 28, 10, 8); ctx.fillRect(90, 28, 10, 8);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getFuseBoxTexture() {
    if (texCache.fusebox) return texCache.fusebox;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#161a22"; ctx.fillRect(0, 0, 128, 64);
    ctx.strokeStyle = "#485264"; ctx.lineWidth = 3; ctx.strokeRect(2, 2, 124, 60);
    var fCols = ["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#ef4444", "#f97316"];
    for (var i = 0; i < 6; i++) {
      ctx.fillStyle = fCols[i];
      ctx.fillRect(10 + i * 18, 12, 12, 18);
      ctx.fillStyle = fCols[(i + 2) % 6];
      ctx.fillRect(10 + i * 18, 36, 12, 18);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.fusebox = tex;
    return tex;
  }

  function getTripmasterTexture(isDakar) {
    var key = isDakar ? "trip_dakar" : "trip_wrc";
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#12151c"; ctx.fillRect(0, 0, 256, 128);
    ctx.strokeStyle = "#3a4454"; ctx.lineWidth = 5; ctx.strokeRect(3, 3, 250, 122);
    if (isDakar) {
      ctx.fillStyle = "#e8e4d4"; ctx.fillRect(14, 14, 124, 100);
      ctx.fillStyle = "#14161a"; ctx.font = "900 18px Arial"; ctx.fillText("CAP 214°", 22, 38);
      ctx.strokeStyle = "#14161a"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(42, 102); ctx.lineTo(42, 62); ctx.lineTo(95, 50); ctx.stroke();
      ctx.fillStyle = "#e02424"; ctx.fillText("!!! DUNA", 22, 102);
      ctx.fillStyle = "#081410"; ctx.fillRect(148, 14, 94, 100);
      ctx.fillStyle = "#34d399"; ctx.font = "bold 20px Consolas"; ctx.fillText("GPS OK", 156, 44);
      ctx.fillStyle = "#fbbf24"; ctx.font = "900 24px Consolas"; ctx.fillText("014.8", 156, 84);
    } else {
      ctx.fillStyle = "#080b10"; ctx.fillRect(14, 14, 150, 44); ctx.fillRect(14, 68, 150, 44);
      ctx.fillStyle = "#ff3838"; ctx.font = "900 28px Consolas"; ctx.fillText("01.42", 24, 46);
      ctx.fillStyle = "#4ade80"; ctx.fillText("12:04", 24, 100);
      var bCols = ["#e62e2d", "#f4c41c", "#3b82f6", "#94a3b8"];
      for (var i = 0; i < 4; i++) {
        ctx.fillStyle = bCols[i];
        ctx.fillRect(178 + (i % 2) * 34, 22 + Math.floor(i / 2) * 44, 24, 28);
      }
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function getFallbackMirrorTexture() {
    if (texCache.mirror) return texCache.mirror;
    var c = document.createElement("canvas");
    c.width = 128; c.height = 64;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0.0, "#6c98c6"); g.addColorStop(0.48, "#b8d2ea");
    g.addColorStop(0.52, "#635a4c"); g.addColorStop(1.0, "#38322a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = "rgba(85,80,74,0.8)";
    ctx.beginPath(); ctx.moveTo(56, 32); ctx.lineTo(72, 32); ctx.lineTo(98, 64); ctx.lineTo(30, 64); ctx.closePath(); ctx.fill();
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache.mirror = tex;
    return tex;
  }

  function getWheelEmblemTexture(type, brandText) {
    var key = "emb2_" + type + "_" + brandText;
    if (texCache[key]) return texCache[key];
    var c = document.createElement("canvas");
    c.width = 128; c.height = 128;
    var ctx = c.getContext("2d");
    ctx.fillStyle = "#141820";
    ctx.beginPath(); ctx.arc(64, 64, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 6; ctx.stroke();
    ctx.textAlign = "center"; ctx.textBaseline = "middle";

    if (type === "lancia_abarth") {
      ctx.fillStyle = "#1e293b"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#b91c1c"; ctx.beginPath(); ctx.moveTo(30, 30); ctx.lineTo(98, 30); ctx.lineTo(64, 104); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#e5a91a"; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = "#f8fafc"; ctx.font = "italic 900 36px Arial"; ctx.fillText("V", 64, 58);
    } else if (type === "diamonds_red") {
      ctx.fillStyle = "#12151c"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e62228";
      ctx.beginPath(); ctx.moveTo(32, 74); ctx.lineTo(54, 28); ctx.lineTo(68, 28); ctx.lineTo(46, 74); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath(); ctx.moveTo(60, 74); ctx.lineTo(82, 28); ctx.lineTo(96, 28); ctx.lineTo(74, 74); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "900 15px Arial"; ctx.fillText(brandText || "DAITO", 64, 98);
    } else if (type === "stars_gold") {
      ctx.fillStyle = "#0e3fa8"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f7c91c"; ctx.font = "900 40px Arial"; ctx.fillText("★", 64, 52);
      ctx.font = "900 16px Arial"; ctx.fillText(brandText || "CORSA", 64, 92);
    } else if (type === "quattro_gold") {
      ctx.fillStyle = "#1a1c22"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f4c41c"; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(32, 34); ctx.lineTo(64, 68); ctx.lineTo(96, 34); ctx.stroke();
      ctx.fillStyle = "#f4c41c"; ctx.font = "900 15px Arial"; ctx.fillText(brandText || "VEKTOR", 64, 94);
    } else if (type === "lumiere_d") {
      ctx.fillStyle = "#12151c"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f8fafc"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(64, 24); ctx.lineTo(92, 60); ctx.lineTo(64, 96); ctx.lineTo(36, 60); ctx.closePath(); ctx.stroke();
      ctx.fillStyle = "#e02828"; ctx.beginPath(); ctx.moveTo(64, 40); ctx.lineTo(76, 60); ctx.lineTo(64, 80); ctx.lineTo(52, 60); ctx.closePath(); ctx.fill();
    } else if (type === "valois_v") {
      ctx.fillStyle = "#0f172a"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e2e8f0"; ctx.beginPath(); ctx.moveTo(30, 34); ctx.lineTo(64, 96); ctx.lineTo(98, 34); ctx.lineTo(82, 34); ctx.lineTo(64, 70); ctx.lineTo(46, 34); ctx.closePath(); ctx.fill();
    } else if (type === "calder_c") {
      ctx.fillStyle = "#0b2e6e"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#22d3ee"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(64, 64, 28, 0.7, Math.PI * 2 - 0.7); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(60, 59, 34, 10);
    } else if (type === "morava_m") {
      ctx.fillStyle = "#0b2416"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2ecc71"; ctx.lineWidth = 8; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(34, 86); ctx.lineTo(48, 40); ctx.lineTo(64, 68); ctx.lineTo(80, 40); ctx.lineTo(94, 86); ctx.stroke();
    } else if (type === "nordwerk_nw") {
      ctx.fillStyle = "#0c1b3a"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 4; ctx.strokeRect(32, 38, 64, 52);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 28px Arial"; ctx.fillText("NW", 64, 66);
    } else if (type === "rhein_r") {
      ctx.fillStyle = "#181614"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(64, 64, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#f59e0b"; ctx.fillRect(22, 54, 84, 7); ctx.fillRect(32, 68, 64, 5);
    } else if (type === "chrono_c") {
      ctx.fillStyle = "#0a0d12"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(64, 66, 28, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#e02828"; ctx.lineWidth = 6; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(64, 46); ctx.lineTo(64, 66); ctx.lineTo(79, 74); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.fillRect(54, 28, 20, 7);
    } else if (type === "merton_m") {
      ctx.fillStyle = "#101319"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f26419";
      ctx.beginPath(); ctx.moveTo(26, 78); ctx.quadraticCurveTo(50, 32, 102, 46); ctx.quadraticCurveTo(68, 54, 48, 84); ctx.closePath(); ctx.fill();
    } else if (type === "bellini_b") {
      ctx.fillStyle = "#f2b705"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#111318"; ctx.lineWidth = 6; ctx.strokeRect(44, 34, 40, 60);
      ctx.fillStyle = "#111318"; ctx.font = "900 42px Arial"; ctx.fillText("B", 64, 68);
    } else if (type === "akira_a") {
      ctx.fillStyle = "#0f141e"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "900 50px Arial"; ctx.fillText("A", 64, 68);
    } else if (type === "sierra_s") {
      ctx.fillStyle = "#1c201b"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f26419"; ctx.lineWidth = 6; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(28, 84); ctx.lineTo(50, 44); ctx.lineTo(64, 66); ctx.lineTo(78, 38); ctx.lineTo(100, 84); ctx.stroke();
    } else if (type === "kuroda_k") {
      ctx.fillStyle = "#0a101d"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#e2e8f0"; ctx.fillRect(22, 54, 84, 20);
      ctx.fillStyle = "#0a101d"; ctx.font = "900 18px Arial"; ctx.fillText("KURODA", 64, 66);
    } else if (type === "sora_s") {
      ctx.fillStyle = "#d41c24"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff"; ctx.font = "900 50px Arial"; ctx.fillText("S", 64, 68);
    } else if (type === "bavaria_b") {
      ctx.fillStyle = "#111318"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3b82f6"; ctx.beginPath(); ctx.moveTo(64,64); ctx.arc(64,64,36,-Math.PI/2,0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(64,64); ctx.arc(64,64,36,Math.PI/2,Math.PI); ctx.closePath(); ctx.fill();
    } else if (type === "zuffen_z") {
      ctx.fillStyle = "#f2c744"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#111318"; ctx.font = "900 46px Arial"; ctx.fillText("Z", 64, 68);
    } else if (type === "valiant_v") {
      ctx.fillStyle = "#141214"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d92027"; ctx.fillRect(28, 52, 72, 24);
      ctx.fillStyle = "#ffffff"; ctx.font = "900 26px Arial"; ctx.fillText("V", 64, 66);
    } else if (type === "hiro_h") {
      ctx.fillStyle = "#14161a"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(64, 64, 30, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#e2e8f0"; ctx.font = "900 34px Arial"; ctx.fillText("H", 64, 67);
    } else if (type === "stern_s") {
      ctx.fillStyle = "#101217"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d6dce4"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(64, 64, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#d6dce4"; ctx.beginPath(); ctx.moveTo(64,32); ctx.lineTo(70,62); ctx.lineTo(94,80); ctx.lineTo(64,68); ctx.lineTo(34,80); ctx.lineTo(58,62); ctx.closePath(); ctx.fill();
    } else if (type === "taurus_t") {
      ctx.fillStyle = "#11140d"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#84cc16"; ctx.font = "900 46px Arial"; ctx.fillText("T", 64, 68);
    } else if (type === "warwick_w") {
      ctx.fillStyle = "#0f5132"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#a3e635"; ctx.font = "900 38px Arial"; ctx.fillText("W", 64, 68);
    } else if (type === "vanguard_v") {
      ctx.fillStyle = "#0a101a"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15"; ctx.fillRect(30, 38, 68, 52);
      ctx.fillStyle = "#0a101a"; ctx.font = "900 36px Arial"; ctx.fillText("V", 64, 68);
    } else if (type === "haneul_h") {
      ctx.fillStyle = "#0c2440"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8"; ctx.font = "italic 900 46px Arial"; ctx.fillText("H", 64, 68);
    } else {
      ctx.fillStyle = "#1b2230"; ctx.beginPath(); ctx.arc(64, 64, 50, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15"; ctx.font = "italic 900 22px Arial"; ctx.fillText(brandText || "SPARX", 64, 64);
    }
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    texCache[key] = tex;
    return tex;
  }

  function createInnerSunstripTexture(label, accentHex) {
    var c = document.createElement("canvas");
    c.width = 1024; c.height = 112;
    var ctx = c.getContext("2d");

    // Banda superior estilo carbono / parasol translúcido de competición
    var bg = ctx.createLinearGradient(0, 0, 0, 112);
    bg.addColorStop(0.0, "rgba(10, 12, 16, 0.97)");
    bg.addColorStop(0.84, "rgba(16, 19, 24, 0.92)");
    bg.addColorStop(1.0, "rgba(16, 19, 24, 0.0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 112);

    // Trama diagonal discreta de fibra de carbono en la banda
    ctx.strokeStyle = "rgba(255,255,255,0.035)";
    ctx.lineWidth = 4;
    for (var cx = -120; cx < 1140; cx += 22) {
      ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx + 92, 92); ctx.stroke();
    }

    // Filete inferior fino de color de equipo + bloque central limpio detrás del retrovisor
    ctx.fillStyle = accentHex || "#c81e1e";
    ctx.fillRect(0, 92, 1024, 7);
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.fillRect(0, 90, 1024, 2);

    // Dividir el texto en IZQUIERDA (marca/equipo) y DERECHA (modelo) para que el retrovisor central NUNCA tape las letras!
    var raw = String(label || "STAGEMETRY // SIM");
    var parts = raw.split("//");
    var leftTxt  = (parts[0] || "STAGEMETRY").trim();
    var rightTxt = (parts[1] || "SM SPEC").trim();

    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(246, 244, 238, 0.94)";
    ctx.font = "900 34px 'Arial Narrow', Arial, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(leftTxt, 48, 48);

    ctx.textAlign = "right";
    ctx.fillStyle = accentHex || "#e02828";
    ctx.fillText(rightTxt, 976, 48);

    // Detalle cronométrico fino en ambos bordes exteriores
    ctx.fillStyle = accentHex || "#c81e1e";
    ctx.fillRect(24, 26, 10, 44);
    ctx.fillRect(990, 26, 10, 44);

    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return tex;
  }

  // ==========================================================
  // INSTRUMENTAL EN VIVO OPTIMIZADO (256x128 = 4x MÁS RÁPIDO EN GPU!)
  // ==========================================================
  function drawDial(ctx, cx, cy, R, valNorm, unit, bgCol, tickCol, needleCol, glowCol) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = bgCol; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = glowCol || "#475569"; ctx.stroke();

    var a0 = Math.PI * 0.78, sweep = Math.PI * 1.44;
    for (var i = 0; i <= 8; i++) {
      var f = i / 8, ang = a0 + f * sweep;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * (R - 8), cy + Math.sin(ang) * (R - 8));
      ctx.lineTo(cx + Math.cos(ang) * (R - 2), cy + Math.sin(ang) * (R - 2));
      ctx.lineWidth = (i % 2 === 0) ? 2 : 1;
      ctx.strokeStyle = (f > 0.82) ? "#ef4444" : tickCol;
      ctx.stroke();
    }
    ctx.fillStyle = tickCol; ctx.font = "bold 9px Consolas"; ctx.textAlign = "center";
    ctx.fillText(unit, cx, cy + R * 0.62);

    var na = a0 + Math.max(0, Math.min(1, valNorm)) * sweep;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(na) * 6, cy - Math.sin(na) * 6);
    ctx.lineTo(cx + Math.cos(na) * (R - 6), cy + Math.sin(na) * (R - 6));
    ctx.lineWidth = 2.5; ctx.strokeStyle = needleCol; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fillStyle = "#cbd5e1"; ctx.fill();
    ctx.restore();
  }

  function createLiveCluster(cfg) {
    var c = document.createElement("canvas");
    c.width = 256; c.height = 128;
    var ctx = c.getContext("2d");
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;

    function draw(phys) {
      var rpm = phys.rpm || 1150;
      var red = (phys.spec && phys.spec.redlineRpm) ? phys.spec.redlineRpm : 7800;
      var rpmNorm = Math.max(0, Math.min(1.05, rpm / red));
      var spd = Math.round(phys.speedKmh || 0);
      var gear = phys.gear === -1 ? "R" : String(phys.gear || 1);
      var boost = (phys.turboBar || 0);

      ctx.fillStyle = cfg.lcdBg || "#0a0e14";
      ctx.fillRect(0, 0, 256, 128);

      if (cfg.clusterType === "retro_abarth") {
        ctx.strokeStyle = "#c81e24"; ctx.lineWidth = 4; ctx.strokeRect(2, 2, 252, 124);
        ctx.beginPath(); ctx.arc(62, 46, 9, 0, Math.PI * 2);
        ctx.fillStyle = rpmNorm > 0.72 ? "#ff3030" : "#4a1414"; ctx.fill();
        ctx.beginPath(); ctx.arc(62, 82, 9, 0, Math.PI * 2);
        ctx.fillStyle = rpmNorm > 0.88 ? "#ff6820" : "#4a1e14"; ctx.fill();

        ctx.fillStyle = "#180a0c"; ctx.fillRect(92, 18, 68, 92);
        ctx.fillStyle = "#ff2e2e"; ctx.font = "900 72px Consolas, monospace";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(gear, 126, 66);
        drawDial(ctx, 208, 64, 41, rpmNorm, "RPM", "#111318", "#e2e8f0", "#ff3030", "#7f1d1d");
        ctx.fillStyle = "#f87171"; ctx.font = "bold 11px Consolas"; ctx.textAlign = "left";
        ctx.fillText(spd + " KM/H", 10, 114);
      } else if (cfg.clusterType === "vw_blue_dials") {
        drawDial(ctx, 60, 66, 48, rpmNorm, "RPM", "#091538", "#60a5fa", "#ef4444", "#2563eb");
        drawDial(ctx, 196, 66, 48, Math.min(1, spd / 240), "KM/H", "#091538", "#60a5fa", "#ef4444", "#2563eb");
        ctx.fillStyle = "#1a0608"; ctx.fillRect(108, 24, 40, 82);
        ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = 2; ctx.strokeRect(108, 24, 40, 82);
        ctx.fillStyle = "#ff3b3b"; ctx.font = "900 34px Consolas"; ctx.textAlign = "center";
        ctx.fillText(gear, 128, 64);
        ctx.font = "bold 12px Consolas"; ctx.fillText(String(spd), 128, 92);
      } else if (cfg.clusterType === "group_b_quattro") {
        ctx.strokeStyle = "#f4c41c"; ctx.lineWidth = 3; ctx.strokeRect(2, 2, 252, 124);
        for (var i = 0; i < 16; i++) {
          ctx.fillStyle = (rpmNorm >= i / 16) ? (i < 10 ? "#4ade80" : (i < 13 ? "#facc15" : "#ef4444")) : "#1a221c";
          ctx.fillRect(10 + i * 15, 12, 11, 18);
        }
        drawDial(ctx, 54, 82, 34, Math.min(1, boost / 1.9), "BAR", "#121418", "#facc15", "#ef4444", "#52525b");
        ctx.fillStyle = "#4ade80"; ctx.font = "900 34px Consolas"; ctx.textAlign = "center";
        ctx.fillText(String(spd), 138, 84);
        ctx.font = "bold 9px Consolas"; ctx.fillText("KM/H VEKTOR", 138, 106);
        ctx.fillStyle = "#ff3030"; ctx.font = "900 48px Consolas";
        ctx.fillText(gear, 218, 92);
      } else if (cfg.clusterType === "group_b_analog") {
        ctx.strokeStyle = "#22a8e0"; ctx.lineWidth = 3; ctx.strokeRect(2, 2, 252, 124);
        drawDial(ctx, 62, 66, 48, rpmNorm, "RPM", "#121418", "#f1f5f9", "#ff3b3b", "#64748b");
        drawDial(ctx, 194, 66, 48, Math.min(1, spd / 230), "KM/H", "#121418", "#f1f5f9", "#facc15", "#64748b");
        ctx.fillStyle = "#180a0c"; ctx.fillRect(112, 36, 32, 56);
        ctx.fillStyle = "#ff2e2e"; ctx.font = "900 38px Consolas"; ctx.textAlign = "center";
        ctx.fillText(gear, 128, 76);
      } else if (cfg.clusterType === "subaru_tri") {
        drawDial(ctx, 44, 72, 33, Math.min(1, spd / 240), "KM/H", "#0b1120", "#94a3b8", "#facc15", "#1e3a8a");
        drawDial(ctx, 128, 64, 52, rpmNorm, "RPM", "#090f1d", "#facc15", "#ff3030", "#ca8a04");
        drawDial(ctx, 212, 72, 33, Math.min(1, boost / 2.0), "BAR", "#0b1120", "#94a3b8", "#38bdf8", "#1e3a8a");
        ctx.fillStyle = "#111827"; ctx.fillRect(114, 92, 28, 28);
        ctx.fillStyle = "#facc15"; ctx.font = "900 22px Consolas"; ctx.textAlign = "center";
        ctx.fillText(gear, 128, 113);
      } else if (cfg.clusterType === "evo_white") {
        drawDial(ctx, 74, 64, 52, rpmNorm, "RPM", "#f1f5f9", "#0f172a", "#dc2626", "#cbd5e1");
        ctx.fillStyle = "#120709"; ctx.fillRect(140, 12, 104, 104);
        ctx.strokeStyle = "#ef4444"; ctx.lineWidth = 2; ctx.strokeRect(140, 12, 104, 104);
        ctx.fillStyle = "#ff3b3b"; ctx.font = "900 54px Consolas"; ctx.textAlign = "center";
        ctx.fillText(gear, 192, 64);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 22px Consolas";
        ctx.fillText(spd + " KM/H", 192, 96);
        ctx.fillStyle = "#ef4444"; ctx.fillRect(148, 104, Math.round(88 * Math.min(1, boost / 2.0)), 6);
      } else if (cfg.clusterType === "kitcar_90s") {
        ctx.fillStyle = "#1a2810"; ctx.fillRect(4, 4, 248, 120);
        ctx.strokeStyle = "#84cc16"; ctx.lineWidth = 3; ctx.strokeRect(4, 4, 248, 120);
        for (var k9 = 0; k9 < 20; k9++) {
          ctx.fillStyle = (rpmNorm >= k9 / 20) ? (k9 < 16 ? "#bef264" : "#facc15") : "#283b1a";
          ctx.fillRect(12 + k9 * 11.6, 14, 9, 10 + k9 * 0.9);
        }
        ctx.fillStyle = "#d9f99d"; ctx.font = "900 44px Consolas"; ctx.textAlign = "left";
        ctx.fillText(String(spd), 16, 94);
        ctx.font = "bold 11px Consolas"; ctx.fillText("KM/H  NA 16V", 18, 114);
        ctx.font = "900 58px Consolas"; ctx.textAlign = "right";
        ctx.fillText(gear, 236, 104);
      } else if (cfg.clusterType === "classic_amber") {
        drawDial(ctx, 64, 64, 48, rpmNorm, "RPM", "#161008", "#fbbf24", "#f97316", "#92400e");
        drawDial(ctx, 192, 64, 48, Math.min(1, spd / 220), "KM/H", "#161008", "#fbbf24", "#f97316", "#92400e");
        ctx.fillStyle = "#1c1409"; ctx.fillRect(114, 34, 28, 60);
        ctx.fillStyle = "#fbbf24"; ctx.font = "900 34px Consolas"; ctx.textAlign = "center";
        ctx.fillText(gear, 128, 76);
      } else if (cfg.clusterType === "gt_motec") {
        ctx.fillStyle = "#06080c"; ctx.fillRect(0, 0, 256, 128);
        ctx.strokeStyle = "#334155"; ctx.lineWidth = 2; ctx.strokeRect(2, 2, 252, 124);
        for (var gi = 0; gi < 24; gi++) {
          ctx.fillStyle = (rpmNorm >= gi / 24) ? (gi < 14 ? "#22c55e" : (gi < 19 ? "#facc15" : "#ef4444")) : "#181d26";
          var bh = 12 + (gi < 8 ? (8 - gi) * 1.4 : 0);
          ctx.fillRect(8 + gi * 10, 10, 8, bh);
        }
        ctx.fillStyle = "#e02828"; ctx.fillRect(96, 36, 64, 80);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 64px Consolas"; ctx.textAlign = "center";
        ctx.fillText(gear, 128, 98);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 28px Consolas"; ctx.textAlign = "left";
        ctx.fillText(String(spd), 12, 68);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 9px Consolas";
        ctx.fillText("KM/H", 14, 82); ctx.fillText("TC ON • ABS", 12, 108);
        ctx.textAlign = "right"; ctx.fillStyle = "#22c55e"; ctx.font = "bold 11px Consolas";
        ctx.fillText(Math.round(rpm) + "", 244, 56);
        ctx.fillStyle = "#cbd5e1"; ctx.font = "bold 9px Consolas";
        ctx.fillText("TYR 86°C", 244, 82); ctx.fillText(boost.toFixed(1) + " BAR", 244, 108);
      } else if (cfg.clusterType === "hyper_blade") {
        ctx.fillStyle = "#04060a"; ctx.fillRect(0, 0, 256, 128);
        var spdN = Math.min(1, spd / 400);
        ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(128, 70, 50, Math.PI * 0.78, Math.PI * 2.22); ctx.stroke();
        ctx.strokeStyle = rpmNorm > 0.88 ? "#ff5a1f" : "#38bdf8"; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.arc(128, 70, 50, Math.PI * 0.78, Math.PI * (0.78 + 1.44 * rpmNorm)); ctx.stroke();
        ctx.fillStyle = "#ffffff"; ctx.font = "900 36px Consolas"; ctx.textAlign = "center";
        ctx.fillText(String(spd), 128, 76);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 9px Consolas"; ctx.fillText("KM/H", 128, 92);
        ctx.fillStyle = "#ff5a1f"; ctx.font = "900 18px Consolas"; ctx.fillText("G" + gear, 128, 114);
        ctx.textAlign = "left"; ctx.fillStyle = "#38bdf8"; ctx.font = "bold 9px Consolas";
        ctx.fillText("BOOST", 10, 34); ctx.fillStyle = "#ffffff"; ctx.font = "900 14px Consolas";
        ctx.fillText(boost.toFixed(1) + "B", 10, 52);
        ctx.textAlign = "right"; ctx.fillStyle = "#ff5a1f"; ctx.font = "bold 9px Consolas";
        ctx.fillText(spd > 180 ? "AERO MAX" : "AERO AUTO", 246, 34);
        ctx.fillStyle = "#1e293b"; ctx.fillRect(194, 44, 52, 6);
        ctx.fillStyle = "#ff5a1f"; ctx.fillRect(194, 44, Math.round(52 * spdN), 6);
      } else if (cfg.clusterType === "offroad_trail") {
        drawDial(ctx, 48, 66, 40, rpmNorm, "RPM", "#0d120d", "#e5e7eb", "#f2c744", "#374151");
        drawDial(ctx, 208, 66, 40, Math.min(1, spd / 200), "KM/H", "#0d120d", "#e5e7eb", "#f2c744", "#374151");
        ctx.fillStyle = "#101810"; ctx.fillRect(94, 16, 68, 96);
        ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 1.5; ctx.strokeRect(94, 16, 68, 96);
        var rollDeg = Math.round(((phys.roll || 0) * 180 / Math.PI));
        var pitchDeg = Math.round(((phys.pitch || 0) * 180 / Math.PI));
        ctx.fillStyle = "#4ade80"; ctx.font = "bold 8px Consolas"; ctx.textAlign = "center";
        ctx.fillText("4WD HIGH", 128, 29);
        ctx.save(); ctx.translate(128, 58); ctx.rotate(-(phys.roll || 0));
        ctx.strokeStyle = "#f2c744"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.stroke();
        ctx.fillStyle = "#f2c744"; ctx.fillRect(-10, -8, 20, 8);
        ctx.restore();
        ctx.fillStyle = "#d1fae5"; ctx.font = "bold 9px Consolas";
        ctx.fillText("R:" + rollDeg + "° P:" + pitchDeg + "°", 128, 86);
        ctx.fillStyle = "#f2c744"; ctx.font = "900 18px Consolas"; ctx.fillText(gear, 128, 106);
      } else if (cfg.clusterType === "dakar_raid") {
        ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 3; ctx.strokeRect(2, 2, 252, 124);
        var hdgDeg = Math.round((((phys.heading || 0) * 180 / Math.PI) % 360 + 360) % 360);
        ctx.fillStyle = "#121c22"; ctx.fillRect(10, 14, 78, 52);
        ctx.fillStyle = "#34d399"; ctx.font = "bold 9px Consolas"; ctx.textAlign = "left";
        ctx.fillText("CAP COMPASS", 15, 28);
        ctx.font = "900 22px Consolas"; ctx.fillText(String(hdgDeg).padStart(3, "0") + "°", 15, 54);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 38px Consolas"; ctx.textAlign = "center";
        ctx.fillText(String(spd), 138, 56);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 10px Consolas"; ctx.fillText("KM/H RAID", 138, 76);
        ctx.fillStyle = "#fbbf24"; ctx.font = "900 56px Consolas"; ctx.textAlign = "right";
        ctx.fillText(gear, 244, 68);
        ctx.fillStyle = "#fbbf24"; ctx.font = "bold 10px Consolas"; ctx.textAlign = "left";
        ctx.fillText("OIL 98°C • H2O 89°C • " + boost.toFixed(1) + "B", 12, 112);
      } else {
        ctx.strokeStyle = cfg.lcdPrimary; ctx.lineWidth = 3; ctx.strokeRect(2, 2, 252, 124);
        ctx.fillStyle = "#161e2b"; ctx.fillRect(12, 14, 232, 14);
        ctx.fillStyle = cfg.lcdPrimary; ctx.fillRect(12, 14, Math.round(232 * Math.min(1, rpmNorm)), 14);
        ctx.fillStyle = "#ffffff"; ctx.font = "900 44px Consolas, monospace"; ctx.textAlign = "left";
        ctx.fillText(String(spd), 14, 78);
        ctx.fillStyle = cfg.lcdSecondary; ctx.font = "bold 11px Consolas"; ctx.fillText("KM/H", 16, 98);
        ctx.fillStyle = cfg.lcdPrimary; ctx.font = "bold 12px Consolas"; ctx.textAlign = "center";
        ctx.fillText(boost.toFixed(1) + " BAR", 132, 96);
        ctx.fillStyle = "#94a3b8"; ctx.font = "bold 10px Consolas"; ctx.fillText(Math.round(rpm) + " RPM", 132, 112);
        ctx.fillStyle = "#0e1522"; ctx.fillRect(178, 38, 66, 76);
        ctx.strokeStyle = cfg.lcdSecondary; ctx.lineWidth = 2; ctx.strokeRect(178, 38, 66, 76);
        ctx.fillStyle = cfg.lcdPrimary; ctx.font = "900 60px Consolas, monospace"; ctx.textAlign = "center";
        ctx.fillText(gear, 211, 96);
      }

      tex.needsUpdate = true;
    }

    return { tex: tex, draw: draw };
  }

  // ==========================================================
  // CONSTRUCTOR PRINCIPAL DE CABINA 3D ESCALABLE
  // ==========================================================
  function buildCockpit(spec, bodyGroup, sharedMats, dims) {
    // v5.122 — Interior propio por auto: la ficha puede traer `cockpit: { base: "<id de referencia>", ...cambios }`
    var ckSpec = (spec.cockpit && typeof spec.cockpit === "object") ? spec.cockpit : null;
    var cfg = Object.assign({}, COCKPIT_CONFIGS.focus_rs_wrc_04,
      (ckSpec && ckSpec.base && COCKPIT_CONFIGS[ckSpec.base]) ? COCKPIT_CONFIGS[ckSpec.base] : null,
      COCKPIT_CONFIGS[spec.id] || null, ckSpec || null);
    var isRaid = dims.isRaid;
    var widthScale = dims.widthScale;
    var lenScale = dims.lenScale;
    var roofY = dims.roofY;
    var roofZ = dims.roofZ;
    var winTopZ = dims.winTopZ !== undefined ? dims.winTopZ : (roofZ + 0.60);
    var beltY = (dims.beltY !== undefined) ? dims.beltY : (isRaid ? 1.01 : 0.76);
    var winH = Math.max(0.32, roofY - beltY);
    var dashZ = (dims.dashZ !== undefined) ? dims.dashZ : ((isRaid ? 0.62 : 0.52) * lenScale);

    var cockpitGroup = new THREE.Group();
    cockpitGroup.name = "UniqueCockpit_" + spec.id;
    bodyGroup.add(cockpitGroup);

    function ckCol(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }
    var dashMat = new THREE.MeshStandardMaterial({
      map: getDashGrainTexture(cfg.dashColor, false), roughness: 0.96, metalness: 0.02
    });
    var dashCarbMat = new THREE.MeshStandardMaterial({
      map: getDashGrainTexture(0x13161d, true), roughness: 0.44, metalness: 0.34
    });
    var trimMat = new THREE.MeshStandardMaterial({
      color: ckCol(cfg.trimColor), roughness: 0.34, metalness: 0.38
    });
    var cageMat = new THREE.MeshStandardMaterial({
      color: ckCol(cfg.cageColor), roughness: 0.28, metalness: 0.62
    });
    var padMat = new THREE.MeshStandardMaterial({ color: ckCol(cfg.cagePadColor), roughness: 0.95, metalness: 0.02 });
    var darkMat = new THREE.MeshStandardMaterial({ color: ckCol(0x12151b), roughness: 0.92, metalness: 0.04 });
    var alcantaraDarkMat = new THREE.MeshStandardMaterial({ color: ckCol(0x181b21), roughness: 0.98, metalness: 0.01 });
    var wheelGripMat = new THREE.MeshStandardMaterial({
      map: getWheelGripTexture(cfg.trimAccent), roughness: 0.90, metalness: 0.04
    });
    var wheelSpokeMat = new THREE.MeshStandardMaterial({
      color: ckCol(cfg.wheelSpokeColor), roughness: 0.26, metalness: 0.76
    });
    var chromeMat = sharedMats.chromeMat;

    // --------------------------------------------------------
    // 0. NODOS ESCALABLES DE CÁMARA: `DriverEye` y `DriverLookTarget`
    //    Calculados automáticamente desde beltY, roofY y la posición del volante!
    // --------------------------------------------------------
    var steerX = 0.34;
    var steerY = beltY + 0.072; // Ligeramente más alto: aro superior + marca 12h claramente visibles en 3P y 1P!
    var steerZ = dashZ - 0.25;

    var iKind = cfg.interiorKind || "rally";
    var isHyperCk = (iKind === "hyper");
    var isGtCk = (iKind === "gt");
    var isOffroadCk = (iKind === "offroad");
    var isClassicCk = (iKind === "classic_rally");
    var isStreetCk = !!(spec && (spec.isStreet || (spec.liveryStyle && spec.liveryStyle.indexOf("factory_") === 0)));
    var hasWindowNet = !isStreetCk && (iKind === "rally" || iKind === "raid" || iKind === "gt" || iKind === "classic_rally");
    var hasCage = !isStreetCk && (iKind === "rally" || iKind === "raid" || iKind === "gt" || iKind === "classic_rally");
    var hasPacenotes = !isStreetCk && (iKind === "rally" || iKind === "classic_rally" || iKind === "raid");
    var hasShiftBar = !isStreetCk && (iKind === "rally" || iKind === "raid" || iKind === "gt" || iKind === "hyper");
    if (isHyperCk) steerX = 0.30;
    else if (isGtCk) steerX = 0.33;

    var defaultEye = {
      x: steerX,
      y: beltY + Math.min(0.295, Math.max(0.20, winH * (isHyperCk ? 0.62 : 0.64))),
      z: steerZ - (isHyperCk ? 0.40 : 0.45),
      pitchDeg: isHyperCk ? -4.2 : -5.5,
      fov: isHyperCk ? 70 : 68
    };

    var savedAll = loadOverrides();
    var activeEyeCfg = Object.assign({}, defaultEye, savedAll[spec.id] || {});

    var driverEye = new THREE.Object3D();
    driverEye.name = "DriverEye";
    var driverLookTarget = new THREE.Object3D();
    driverLookTarget.name = "DriverLookTarget";
    cockpitGroup.add(driverEye, driverLookTarget);

    function applyEyeConfig(ec) {
      activeEyeCfg.x = ec.x;
      activeEyeCfg.y = ec.y;
      activeEyeCfg.z = ec.z;
      activeEyeCfg.pitchDeg = ec.pitchDeg;
      activeEyeCfg.fov = ec.fov;
      driverEye.position.set(ec.x, ec.y, ec.z);
      var pRad = (ec.pitchDeg || -5.2) * (Math.PI / 180);
      driverLookTarget.position.set(ec.x, ec.y + Math.sin(pRad) * 24, ec.z + Math.cos(pRad) * 24);
    }
    applyEyeConfig(activeEyeCfg);

    // --------------------------------------------------------
    // 1. MAMPARO INFERIOR + PUERTAS + RED DE SEGURIDAD (WINDOW NET)
    // --------------------------------------------------------
    var dashW = 1.34 * widthScale;
    var bulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.42 * widthScale, 0.65, 0.14), darkMat);
    bulkhead.position.set(0, beltY - 0.30, dashZ + 0.16);
    var footFloor = new THREE.Mesh(new THREE.BoxGeometry(1.42 * widthScale, 0.08, 1.35), darkMat);
    footFloor.position.set(0, beltY - 0.54, dashZ - 0.45);
    cockpitGroup.add(bulkhead, footFloor);
    var pedalX = (cfg.shifterStyle === "paddle_only") ? [steerX + 0.08, steerX - 0.06] : [steerX + 0.11, steerX + 0.01, steerX - 0.09];
    for (var pi = 0; pi < pedalX.length; pi++) {
      var ped = new THREE.Mesh(new THREE.BoxGeometry(pi === pedalX.length - 1 ? 0.040 : 0.052, 0.088, 0.012), chromeMat);
      ped.position.set(pedalX[pi], beltY - 0.42, dashZ + 0.02);
      ped.rotation.x = -0.35;
      cockpitGroup.add(ped);
    }

    // Paneles interiores de puertas de carbono + barra diagonal tubular FIA + tirador textil de puerta!
    var doorL = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.54, 1.18), dashCarbMat);
    doorL.position.set(0.685 * widthScale, beltY - 0.17, dashZ - 0.42);
    var doorR = doorL.clone(); doorR.position.x = -0.685 * widthScale;
    var doorCapL = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.038, 1.16), alcantaraDarkMat);
    doorCapL.position.set(0.662 * widthScale, beltY + 0.010, dashZ - 0.42);
    doorCapL.rotation.z = 0.14;
    var doorCapR = doorCapL.clone(); doorCapR.position.x = -0.662 * widthScale; doorCapR.rotation.z = -0.14;
    var doorStripL = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.012, 1.08), trimMat);
    doorStripL.position.set(0.662 * widthScale, beltY - 0.012, dashZ - 0.42);
    var doorStripR = doorStripL.clone(); doorStripR.position.x = -0.662 * widthScale;

    // Barra diagonal lateral de jaula FIA en ambas puertas (realismo de cabina WRC!)
    var sideBarGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.88, 8);
    sideBarGeo.rotateX(Math.PI / 2 - 0.24);
    var sideBarL = new THREE.Mesh(sideBarGeo, cageMat);
    sideBarL.position.set(0.635 * widthScale, beltY - 0.15, dashZ - 0.46);
    var sideBarR = sideBarL.clone(); sideBarR.position.x = -0.635 * widthScale;

    // Tirador textil de puerta estilo motorsport
    var pullStrap = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.028, 0.12), trimMat);
    pullStrap.position.set(0.648 * widthScale, beltY - 0.09, dashZ - 0.26);
    cockpitGroup.add(doorL, doorR, doorCapL, doorCapR, doorStripL, doorStripR);
    if (hasCage) {
      cockpitGroup.add(sideBarL, sideBarR, pullStrap);
    } else {
      var armL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.048, 0.56), alcantaraDarkMat);
      armL.position.set(0.64 * widthScale, beltY - 0.14, dashZ - 0.44);
      var armR = armL.clone(); armR.position.x = -0.64 * widthScale;
      cockpitGroup.add(armL, armR);
    }

    // RED DE SEGURIDAD FIA TRAPEZOIDAL siguiendo la pendiente real del pilar A y el marco de la puerta!
    var netBotX = (dims.aPillarBot ? dims.aPillarBot.x : (0.65 * widthScale)) + 0.015;
    var netTopX = (dims.aPillarTop ? dims.aPillarTop.x : (0.54 * widthScale)) + 0.010;
    var netBotY = beltY + 0.025;
    var netTopY = (dims.aPillarTop ? dims.aPillarTop.y : (roofY - 0.045)) - 0.015;
    var netRearZ = steerZ - 0.34;
    var netFrontBotZ = dashZ - 0.02;
    var netFrontTopZ = (dims.aPillarTop ? dims.aPillarTop.z : (winTopZ - 0.05)) - 0.02;

    var netGeo = new THREE.BufferGeometry();
    var netVerts = new Float32Array([
      netBotX, netBotY, netRearZ,
      netBotX, netBotY, netFrontBotZ,
      netTopX, netTopY, netFrontTopZ,
      netTopX, netTopY, netRearZ
    ]);
    var netUvs = new Float32Array([0, 0, 1, 0, 0.85, 1, 0, 1]);
    netGeo.setAttribute("position", new THREE.BufferAttribute(netVerts, 3));
    netGeo.setAttribute("uv", new THREE.BufferAttribute(netUvs, 2));
    netGeo.setIndex([0, 1, 2, 0, 2, 3]);
    netGeo.computeVertexNormals();

    var windowNet = new THREE.Mesh(
      netGeo,
      new THREE.MeshBasicMaterial({ map: getWindowNetTexture(cfg.netColor), transparent: true, side: THREE.DoubleSide })
    );
    // Varillas de anclaje en negro anodizado (sin palo blanco flotante!) + hebilla metálica de liberación rápida
    var topLen = Math.max(0.24, netFrontTopZ - netRearZ);
    var botLen = Math.max(0.32, netFrontBotZ - netRearZ);
    var topBarGeo = new THREE.CylinderGeometry(0.006, 0.006, topLen + 0.02, 6); topBarGeo.rotateX(Math.PI / 2);
    var botBarGeo = new THREE.CylinderGeometry(0.006, 0.006, botLen + 0.02, 6); botBarGeo.rotateX(Math.PI / 2);
    var netBarTop = new THREE.Mesh(topBarGeo, darkMat); netBarTop.position.set(netTopX, netTopY, (netRearZ + netFrontTopZ) * 0.5);
    var netBarBot = new THREE.Mesh(botBarGeo, darkMat); netBarBot.position.set(netBotX, netBotY, (netRearZ + netFrontBotZ) * 0.5);
    var netBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.024, 0.044), chromeMat);
    netBuckle.position.set(netTopX, netTopY - 0.012, netFrontTopZ - 0.03);
    if (hasWindowNet) cockpitGroup.add(windowNet, netBarTop, netBarBot, netBuckle);

    // --------------------------------------------------------
    // 2. TABLERO TÉCNICO DE PERFIL BAJO (NO TAPA EL PARABRISAS!)
    //    + Molduras biseladas + Rejillas + Tira 3D de 8 Shift LEDs
    // --------------------------------------------------------
    // Tablero flocado anti-reflejo (Alcantara oscura) + frente inferior de carbono + filete fino de acento!
    var dashSlope = isHyperCk ? 0.10 : (isGtCk ? 0.08 : 0.05);
    var dashTop = new THREE.Mesh(new THREE.BoxGeometry(dashW, 0.068, 0.52), dashMat);
    dashTop.position.set(0, beltY - 0.028, dashZ);
    dashTop.rotation.x = dashSlope;
    var dashLower = new THREE.Mesh(new THREE.BoxGeometry(dashW - 0.04, 0.16, 0.42), alcantaraDarkMat);
    dashLower.position.set(0, beltY - 0.142, dashZ + 0.02);
    dashLower.rotation.x = -0.06;
    var dashLip = new THREE.Mesh(new THREE.BoxGeometry(dashW + 0.006, 0.010, 0.028), trimMat);
    dashLip.position.set(0, beltY + 0.002, dashZ - 0.248);
    // Aletas laterales envolventes (wrap-around cockpit hacia las puertas)
    var wingGeoD = new THREE.BoxGeometry(0.14, 0.072, 0.22);
    var dashWingL = new THREE.Mesh(wingGeoD, dashMat);
    dashWingL.position.set(dashW * 0.46, beltY - 0.024, dashZ - 0.18);
    dashWingL.rotation.set(dashSlope, -0.36, 0.12);
    var dashWingR = dashWingL.clone();
    dashWingR.position.x = -dashW * 0.46;
    dashWingR.rotation.set(dashSlope, 0.36, -0.12);
    // Salidas desempañadoras del parabrisas
    var defogL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.008, 0.042), darkMat);
    defogL.position.set(0.30, beltY + 0.012, dashZ + 0.14);
    var defogR = defogL.clone(); defogR.position.x = -0.30;
    cockpitGroup.add(dashTop, dashLower, dashLip, dashWingL, dashWingR, defogL, defogR);

    // Visera esculpida única por generación de vehículo (WRC / Grupo B / Twin Pod / Dakar Raid!)
    var binnacleW = 0.42, binnacleH = 0.115;
    if (cfg.dashStyle === "lancia_suede") {
      // Lancia Delta Integrale: capilla ancha en gamuza gris-beige + visera superior envolvente y filete rojo Abarth
      var lHood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.098, 0.26), dashMat);
      lHood.position.set(steerX, beltY + 0.048, dashZ - 0.04);
      var lVisor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.016, 0.09), alcantaraDarkMat);
      lVisor.position.set(steerX, beltY + 0.096, dashZ - 0.14);
      var lRedTrim = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.009, 0.022), trimMat);
      lRedTrim.position.set(steerX, beltY + 0.099, dashZ - 0.184);
      cockpitGroup.add(lHood, lVisor, lRedTrim);
    } else if (cfg.dashStyle === "twin_pod") {
      // VW Golf R32: doble cúpula deportiva biselada
      var podL = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.094, 0.24, 16, 1, false, 0, Math.PI), dashCarbMat);
      podL.rotation.z = Math.PI / 2; podL.rotation.y = Math.PI / 2;
      podL.position.set(steerX + 0.096, beltY + 0.016, dashZ - 0.05);
      var podR = podL.clone(); podR.position.x = steerX - 0.096;
      var podBridge = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.075, 0.22), alcantaraDarkMat);
      podBridge.position.set(steerX, beltY + 0.044, dashZ - 0.05);
      cockpitGroup.add(podL, podR, podBridge);
    } else if (cfg.dashStyle === "raid_dakar") {
      // Pajero Evo Dakar: barra tubular protectora, agarradera copiloto y cúpula de carbono reforzada
      var barTube = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, dashW * 0.96, 10), chromeMat);
      barTube.rotation.z = Math.PI / 2; barTube.position.set(0, beltY + 0.018, dashZ - 0.232);
      var grabRail = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.011, 8, 16, Math.PI), padMat);
      grabRail.rotation.x = Math.PI * 0.5;
      grabRail.position.set(-0.34, beltY + 0.018, dashZ - 0.235);
      var rHood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.098, 0.26), dashCarbMat);
      rHood.position.set(steerX, beltY + 0.048, dashZ - 0.04);
      var rVisor = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.014, 0.08), darkMat);
      rVisor.position.set(steerX, beltY + 0.097, dashZ - 0.14);
      cockpitGroup.add(barTube, grabRail, rHood, rVisor);
    } else if (cfg.dashStyle === "boxy_80s") {
      var bHood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.104, 0.27), alcantaraDarkMat);
      bHood.position.set(steerX, beltY + 0.050, dashZ - 0.04);
      var bFrame = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.012, 0.04), trimMat);
      bFrame.position.set(steerX, beltY + 0.102, dashZ - 0.165);
      cockpitGroup.add(bHood, bFrame);
    } else if (cfg.dashStyle === "subaru_scoop" || cfg.dashStyle === "evo_angular") {
      var isEvoD = (cfg.dashStyle === "evo_angular");
      var sHood = new THREE.Mesh(new THREE.BoxGeometry(isEvoD ? 0.43 : 0.46, 0.098, 0.26), dashCarbMat);
      sHood.position.set(steerX, beltY + 0.048, dashZ - 0.04);
      var sLip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.010, 0.024), trimMat);
      sLip.position.set(steerX, beltY + 0.098, dashZ - 0.172);
      var auxPod = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.048, 0.09), alcantaraDarkMat);
      auxPod.position.set(-0.02, beltY + 0.032, dashZ - 0.06);
      if (isEvoD) auxPod.rotation.y = -0.18;
      for (var ag = -1; ag <= 1; ag++) {
        var gDial = new THREE.Mesh(new THREE.CircleGeometry(0.017, 10), new THREE.MeshBasicMaterial({ color: cfg.lcdPrimary }));
        gDial.rotation.y = Math.PI; gDial.position.set(ag * 0.054, 0, -0.047);
        auxPod.add(gDial);
      }
      cockpitGroup.add(sHood, sLip, auxPod);
    } else if (cfg.dashStyle === "kitcar_raw") {
      var kHood = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.092, 0.22), dashCarbMat);
      kHood.position.set(steerX, beltY + 0.044, dashZ - 0.06);
      var kBrL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.08, 0.04), chromeMat);
      kBrL.position.set(steerX + 0.18, beltY + 0.04, dashZ - 0.14);
      var kBrR = kBrL.clone(); kBrR.position.x = steerX - 0.18;
      cockpitGroup.add(kHood, kBrL, kBrR);
    } else if (cfg.dashStyle === "classic_coupe") {
      var cFascia = new THREE.Mesh(new THREE.BoxGeometry(dashW * 0.92, 0.058, 0.025), chromeMat);
      cFascia.position.set(0, beltY - 0.05, dashZ - 0.232);
      var cHood = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.092, 0.24), alcantaraDarkMat);
      cHood.position.set(steerX, beltY + 0.045, dashZ - 0.05);
      cockpitGroup.add(cFascia, cHood);
    } else if (cfg.dashStyle === "gt_cockpit") {
      var gtHood = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.088, 0.24), dashCarbMat);
      gtHood.position.set(steerX, beltY + 0.044, dashZ - 0.04);
      var gtWing = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.012, 0.08), trimMat);
      gtWing.position.set(steerX, beltY + 0.092, dashZ - 0.14);
      var gtShroud = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.34), dashCarbMat);
      gtShroud.position.set(0.06, beltY - 0.02, dashZ - 0.10); gtShroud.rotation.y = 0.22;
      cockpitGroup.add(gtHood, gtWing, gtShroud);
    } else if (cfg.dashStyle === "hyper_spine") {
      var hpBladeFrame = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.096, 0.022), darkMat);
      hpBladeFrame.position.set(steerX, beltY + 0.042, dashZ - 0.155);
      var hpTrim = new THREE.Mesh(new THREE.BoxGeometry(dashW * 0.96, 0.008, 0.014), new THREE.MeshBasicMaterial({ color: cfg.trimColor }));
      hpTrim.position.set(0, beltY + 0.009, dashZ - 0.246);
      cockpitGroup.add(hpBladeFrame, hpTrim);
    } else if (cfg.dashStyle === "offroad_4x4") {
      var oHood = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.096, 0.24), dashMat);
      oHood.position.set(steerX, beltY + 0.046, dashZ - 0.04);
      var oGrab = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.34, 8), padMat);
      oGrab.rotation.z = Math.PI / 2; oGrab.position.set(-0.34, beltY - 0.02, dashZ - 0.258);
      var oVentGeo = new THREE.TorusGeometry(0.026, 0.005, 8, 14);
      var oVentX = [0.56, 0.09, -0.15, -0.56];
      for (var ov = 0; ov < oVentX.length; ov++) {
        var ovRing = new THREE.Mesh(oVentGeo, chromeMat);
        ovRing.position.set(oVentX[ov], beltY - 0.04, dashZ - 0.238);
        cockpitGroup.add(ovRing);
      }
      cockpitGroup.add(oHood, oGrab);
    } else {
      // WRC '04/'05: visera esculpida de fibra de carbono con alero anti-sol fino
      var wHood = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.096, 0.25), dashCarbMat);
      wHood.position.set(steerX, beltY + 0.046, dashZ - 0.04);
      var wVisor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.075), alcantaraDarkMat);
      wVisor.position.set(steerX, beltY + 0.094, dashZ - 0.145);
      var wLip = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.009, 0.018), trimMat);
      wLip.position.set(steerX, beltY + 0.097, dashZ - 0.180);
      cockpitGroup.add(wHood, wVisor, wLip);
    }

    // TIRA 3D DE 8 LUCES LED DE CAMBIO DE MARCHA (SHIFT LIGHT BAR) SOBRE LA VISERA!
    var shiftBarHousing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.032), darkMat);
    shiftBarHousing.position.set(steerX, beltY + 0.108, dashZ - 0.155);
    shiftBarHousing.visible = hasShiftBar;
    cockpitGroup.add(shiftBarHousing);

    var shiftLedMats = [];
    var ledGeo = new THREE.BoxGeometry(0.020, 0.012, 0.010);
    for (var li = 0; li < 8; li++) {
      var baseHex = li < 3 ? 0x22c55e : (li < 6 ? 0xfacc15 : 0xff2424);
      var lMat = new THREE.MeshBasicMaterial({ color: 0x1a1e24 });
      lMat.userData = { onColor: baseHex };
      var lMesh = new THREE.Mesh(ledGeo, lMat);
      lMesh.position.set(steerX + 0.105 - li * 0.030, beltY + 0.108, dashZ - 0.173);
      lMesh.visible = hasShiftBar;
      cockpitGroup.add(lMesh);
      shiftLedMats.push(lMat);
    }

    // Pantalla de instrumental EN VIVO (256x128 optimizada!)
    var liveCluster = createLiveCluster(cfg);
    liveCluster.draw({ rpm: spec.idleRpm || 1150, speedKmh: 0, gear: 1, turboBar: 0, spec: spec });
    var clusterMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(binnacleW - 0.05, binnacleH - 0.015),
      new THREE.MeshBasicMaterial({ map: liveCluster.tex, side: THREE.DoubleSide })
    );
    clusterMesh.rotation.order = "YXZ";
    clusterMesh.rotation.y = Math.PI;
    clusterMesh.rotation.x = -0.10;
    clusterMesh.position.set(steerX, beltY + 0.038, dashZ - 0.168);
    cockpitGroup.add(clusterMesh);

    // Reloj de turbo en pilar A (Impreza & Evo VIII)
    if (cfg.hasAPillarPod) {
      var boostPod = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.030, 0.065, 10), dashCarbMat);
      boostPod.rotation.x = Math.PI / 2;
      boostPod.position.set(0.58 * widthScale, beltY + 0.12, dashZ - 0.06);
      var boostFace = new THREE.Mesh(new THREE.CircleGeometry(0.029, 10), new THREE.MeshBasicMaterial({ color: cfg.lcdPrimary }));
      boostFace.rotation.y = Math.PI;
      boostFace.position.set(0.58 * widthScale, beltY + 0.12, dashZ - 0.095);
      cockpitGroup.add(boostPod, boostFace);
    }

    // Rejillas de ventilación
    var ventMat = new THREE.MeshStandardMaterial({ map: getAirVentTexture(cfg.trimAccent), roughness: 0.65 });
    var ventC = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.062), ventMat);
    ventC.rotation.y = Math.PI; ventC.position.set(-0.03, beltY - 0.008, dashZ - 0.242);
    var ventBezel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.078, 0.022), darkMat);
    ventBezel.position.set(-0.03, beltY - 0.008, dashZ - 0.230);
    if (!isHyperCk && !isOffroadCk && cfg.dashStyle !== "subaru_scoop" && cfg.dashStyle !== "evo_angular") cockpitGroup.add(ventBezel, ventC);

    // --------------------------------------------------------
    // 3. MÓDULO TÉCNICO DE CONSOLA CENTRAL (TOGGLE SWITCHES 3D +
    //    BOTÓN EMISIVO "ENGINE START" + PERILLAS + FUSIBLES + TRIPMASTER)
    // --------------------------------------------------------
    var switchPanelGroup = new THREE.Group();
    switchPanelGroup.position.set(-0.03, beltY - 0.055, dashZ - 0.235);
    switchPanelGroup.rotation.x = -0.18;
    cockpitGroup.add(switchPanelGroup);

    // Placa de fibra de carbono con bisel de color
    var spPlate = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.04), dashCarbMat);
    var spBorder = new THREE.Mesh(new THREE.BoxGeometry(0.312, 0.232, 0.02), trimMat);
    spBorder.position.z = 0.01;
    switchPanelGroup.add(spPlate, spBorder);

    var cStyle = cfg.consoleStyle || "rally_switches";
    if (cStyle === "classic_gauges") {
      for (var cg = -1; cg <= 1; cg++) {
        var cRing = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.004, 8, 14), chromeMat);
        cRing.position.set(cg * 0.072, 0.048, -0.022);
        var cFace = new THREE.Mesh(new THREE.CircleGeometry(0.023, 12), new THREE.MeshBasicMaterial({ color: 0x0d1015 }));
        cFace.rotation.y = Math.PI; cFace.position.set(cg * 0.072, 0.048, -0.021);
        var cNeed = new THREE.Mesh(new THREE.BoxGeometry(0.003, 0.018, 0.002), new THREE.MeshBasicMaterial({ color: cfg.trimAccent || "#f59e0b" }));
        cNeed.position.set(cg * 0.072 + 0.004, 0.052, -0.023); cNeed.rotation.z = -0.6 + cg * 0.4;
        switchPanelGroup.add(cRing, cFace, cNeed);
      }
    } else if (cStyle === "hyper_spine") {
      spPlate.scale.set(0.32, 1.35, 1.0);
      spBorder.scale.set(0.36, 1.38, 1.0);
      for (var hd = 0; hd < 4; hd++) {
        var hDial = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.021, 0.018, 14), chromeMat);
        hDial.rotation.x = Math.PI / 2; hDial.position.set(0, 0.088 - hd * 0.056, -0.026);
        var hDot = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), new THREE.MeshBasicMaterial({ color: cfg.trimColor }));
        hDot.rotation.y = Math.PI; hDot.position.set(0, 0.088 - hd * 0.056, -0.036);
        switchPanelGroup.add(hDial, hDot);
      }
    } else if (cStyle === "offroad_screen") {
      var oScr = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.11), new THREE.MeshBasicMaterial({ color: 0x0f1f14 }));
      oScr.rotation.y = Math.PI; oScr.position.set(0, 0.038, -0.022);
      var oScrGrid = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.004), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
      oScrGrid.rotation.y = Math.PI; oScrGrid.position.set(0, 0.038, -0.023);
      var oKnobGeo = new THREE.CylinderGeometry(0.018, 0.020, 0.020, 12); oKnobGeo.rotateX(Math.PI / 2);
      var okL = new THREE.Mesh(oKnobGeo, chromeMat); okL.position.set(0.075, -0.058, -0.024);
      var okR = new THREE.Mesh(oKnobGeo, chromeMat); okR.position.set(-0.075, -0.058, -0.024);
      switchPanelGroup.add(oScr, oScrGrid, okL, okR);
    } else if (cStyle === "gt_angled") {
      switchPanelGroup.rotation.y = 0.24;
      var gtCols = [0xef4444, 0x22c55e, 0x3b82f6, 0xfacc15, 0xffffff, 0xf97316];
      for (var gr = 0; gr < 2; gr++) {
        for (var gc = 0; gc < 3; gc++) {
          var gb = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.024, 0.014), new THREE.MeshBasicMaterial({ color: gtCols[gr * 3 + gc] }));
          gb.position.set(0.075 - gc * 0.075, 0.045 - gr * 0.048, -0.024);
          switchPanelGroup.add(gb);
        }
      }
    }
    var showRallySwitches = (cStyle === "rally_switches");
    // 5 palancas metálicas 3D Toggle Switches + LEDs verdes arriba
    var swBaseGeo = new THREE.CylinderGeometry(0.008, 0.009, 0.012, 6); swBaseGeo.rotateX(Math.PI / 2);
    var swStickGeo = new THREE.CylinderGeometry(0.003, 0.004, 0.026, 6);
    var swLedGeo = new THREE.SphereGeometry(0.005, 6, 4);
    var ledGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    var ledAmberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

    for (var s = 0; s < 5; s++) {
      var sx = 0.10 - s * 0.048;
      var sy = 0.055;
      var sBase = new THREE.Mesh(swBaseGeo, chromeMat); sBase.position.set(sx, sy, -0.022);
      var sStick = new THREE.Mesh(swStickGeo, chromeMat);
      sStick.position.set(sx, sy + 0.004, -0.032);
      sStick.rotation.x = (s % 2 === 0) ? 0.45 : -0.45;
      var sLed = new THREE.Mesh(swLedGeo, s < 3 ? ledGreenMat : ledAmberMat);
      sLed.position.set(sx, sy + 0.024, -0.022);
      if (showRallySwitches) switchPanelGroup.add(sBase, sStick, sLed);
    }

    // Botón rojo emisivo "ENGINE START" con anillo cromado
    var startRing = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.026, 0.014, 14), chromeMat);
    startRing.rotation.x = Math.PI / 2; startRing.position.set(0.09, -0.028, -0.022);
    var startBtnMat = new THREE.MeshStandardMaterial({ color: 0xe61e24, emissive: 0xff2222, emissiveIntensity: 1.4, roughness: 0.25 });
    var startBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.018, 14), startBtnMat);
    startBtn.rotation.x = Math.PI / 2; startBtn.position.set(0.09, -0.028, -0.027);
    if (cStyle !== "hyper_spine" && cStyle !== "offroad_screen") switchPanelGroup.add(startRing, startBtn);

    // 2 Perillas giratorias 3D (Reparto de Frenos / Mapa Motor)
    var knobGeo = new THREE.CylinderGeometry(0.015, 0.017, 0.022, 10); knobGeo.rotateX(Math.PI / 2);
    var knob1 = new THREE.Mesh(knobGeo, trimMat); knob1.position.set(0.01, -0.028, -0.026);
    var knob2 = new THREE.Mesh(knobGeo, darkMat); knob2.position.set(-0.045, -0.028, -0.026);
    if (showRallySwitches || cStyle === "classic_gauges") switchPanelGroup.add(knob1, knob2);

    // Caja de fusibles de colores a la derecha del módulo
    var fuseMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.085, 0.046),
      new THREE.MeshBasicMaterial({ map: getFuseBoxTexture() })
    );
    fuseMesh.rotation.y = Math.PI;
    fuseMesh.position.set(-0.10, -0.028, -0.022);
    if (showRallySwitches) switchPanelGroup.add(fuseMesh);

    // Tripmaster / Roadbook compacto (altura moderada para no estorbar la vista derecha!)
    var isDakarComp = (cfg.computerType === "dakar_roadbook");
    var compW = isDakarComp ? 0.26 : 0.20;
    var compH = isDakarComp ? 0.11 : 0.082;
    var compBox = new THREE.Mesh(new THREE.BoxGeometry(compW, compH, 0.12), darkMat);
    compBox.position.set(isDakarComp ? -0.14 : -0.32, beltY + compH * 0.5, dashZ - 0.02);
    var compFace = new THREE.Mesh(
      new THREE.PlaneGeometry(compW - 0.018, compH - 0.014),
      new THREE.MeshBasicMaterial({ map: getTripmasterTexture(isDakarComp) })
    );
    compFace.rotation.y = Math.PI;
    compFace.position.set(isDakarComp ? -0.14 : -0.32, beltY + compH * 0.5, dashZ - 0.082);
    if (cfg.computerType !== "none") cockpitGroup.add(compBox, compFace);

    // LIBRETA DE NOTAS (PACENOTES) EN SOPORTE DEL COPILOTO (vibra con los baches!)
    var noteHolder = new THREE.Group();
    noteHolder.position.set(-0.32, beltY + 0.005, dashZ - 0.23);
    noteHolder.rotation.set(-0.28, 0.28, 0.04);
    var clipBoard = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.20, 0.012), darkMat);
    var notePage = new THREE.Mesh(
      new THREE.PlaneGeometry(0.135, 0.185),
      new THREE.MeshStandardMaterial({ map: getPacenotesTexture(), roughness: 0.85 })
    );
    notePage.rotation.y = Math.PI; notePage.position.z = -0.008;
    noteHolder.add(clipBoard, notePage);
    noteHolder.visible = hasPacenotes;
    cockpitGroup.add(noteHolder);

    // --------------------------------------------------------
    // 4. VOLANTE CON RELIEVE (COSTURAS, 6 PERNOS, EMBLEMA, COLUMNA & PADDLES ANIMADOS)
    // --------------------------------------------------------
    // Columna de dirección visible detrás del volante
    var colTube = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.048, 0.28, 10), darkMat);
    colTube.rotation.x = Math.PI / 2 + 0.20;
    colTube.position.set(steerX, steerY - 0.02, steerZ + 0.12);
    var colCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.05, 12), dashCarbMat);
    colCollar.rotation.x = Math.PI / 2 + 0.20;
    colCollar.position.set(steerX, steerY - 0.005, steerZ + 0.055);
    cockpitGroup.add(colTube, colCollar);

    var steerGroup = new THREE.Group();
    steerGroup.position.set(steerX, steerY, steerZ);
    steerGroup.rotation.x = 0.20;
    cockpitGroup.add(steerGroup);

    var rimR = 0.138;
    var rimT = 0.0175;
    var wStyle = cfg.wheelStyle || "rally_3spoke";
    if (wStyle === "offroad_chunky") { rimR = 0.148; rimT = 0.021; }
    else if (wStyle === "gt_butterfly") { rimR = 0.132; rimT = 0.0185; }
    else if (wStyle === "hyper_sculpt") { rimR = 0.134; rimT = 0.020; }
    else if (wStyle === "classic_2spoke") { rimR = 0.144; rimT = 0.015; }
    var wheelRim;
    if (wStyle === "gt_butterfly") {
      wheelRim = new THREE.Group();
      var arcL = new THREE.Mesh(new THREE.TorusGeometry(rimR, rimT, 12, 18, Math.PI * 0.72), wheelGripMat);
      arcL.rotation.z = -Math.PI * 0.36;
      var arcR = new THREE.Mesh(new THREE.TorusGeometry(rimR, rimT, 12, 18, Math.PI * 0.72), wheelGripMat);
      arcR.rotation.z = Math.PI - Math.PI * 0.36;
      var botBar = new THREE.Mesh(new THREE.BoxGeometry(rimR * 1.15, rimT * 1.5, rimT * 1.3), dashCarbMat);
      botBar.position.y = -rimR * 0.88;
      var plateC = new THREE.Mesh(new THREE.BoxGeometry(rimR * 1.35, 0.105, 0.016), dashCarbMat);
      plateC.position.z = 0.012;
      wheelRim.add(arcL, arcR, botBar, plateC);
      steerGroup.add(wheelRim);
    } else if (wStyle === "flat_bottom" || wStyle === "hyper_sculpt") {
      wheelRim = new THREE.Group();
      var dArc = new THREE.Mesh(new THREE.TorusGeometry(rimR, rimT, 14, 28, Math.PI * 1.55), wheelGripMat);
      dArc.rotation.z = -Math.PI * 0.275;
      var dFlat = new THREE.Mesh(new THREE.BoxGeometry(rimR * 1.24, rimT * 1.65, rimT * 1.65), wheelGripMat);
      dFlat.position.y = -rimR * 0.84;
      wheelRim.add(dArc, dFlat);
      if (wStyle === "hyper_sculpt") {
        var satL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 12), new THREE.MeshBasicMaterial({ color: cfg.trimColor }));
        satL.rotation.x = Math.PI / 2; satL.position.set(0.068, -0.056, 0.008);
        var satR = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.014, 12), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        satR.rotation.x = Math.PI / 2; satR.position.set(-0.068, -0.056, 0.008);
        wheelRim.add(satL, satR);
      }
      steerGroup.add(wheelRim);
    } else {
      wheelRim = new THREE.Mesh(new THREE.TorusGeometry(rimR, rimT, 14, 36), wheelGripMat);
      steerGroup.add(wheelRim);
    }

    // Segmentos ergonómicos suaves en 9 y 3 en punto (Alcántara antideslizante)
    var gripArcGeo = new THREE.TorusGeometry(rimR, rimT * 1.12, 12, 12, 0.68);
    var gripL = new THREE.Mesh(gripArcGeo, alcantaraDarkMat); gripL.rotation.z = -0.34;
    var gripR = new THREE.Mesh(gripArcGeo, alcantaraDarkMat); gripR.rotation.z = Math.PI - 0.34;
    steerGroup.add(gripL, gripR);

    // Banda anular 12-en-punto perfectamente envuelta alrededor del aro del volante!
    var topMark = new THREE.Mesh(
      new THREE.TorusGeometry(rimR, rimT * 1.07, 12, 8, 0.14),
      new THREE.MeshBasicMaterial({ color: cfg.wheelMarker })
    );
    topMark.rotation.z = Math.PI * 0.5 - 0.07;
    if (wStyle !== "gt_butterfly" && wStyle !== "classic_2spoke") steerGroup.add(topMark);

    // 3 Radios metálicos con relieve (deep-dish rally)
    var spLeft  = new THREE.Mesh(new THREE.BoxGeometry(rimR * 0.86, 0.028, 0.012), wheelSpokeMat);
    spLeft.position.set(rimR * 0.43, -0.008, 0.018); spLeft.rotation.y = -0.24;
    var spRight = new THREE.Mesh(new THREE.BoxGeometry(rimR * 0.86, 0.028, 0.012), wheelSpokeMat);
    spRight.position.set(-rimR * 0.43, -0.008, 0.018); spRight.rotation.y = 0.24;
    var spBot   = new THREE.Mesh(new THREE.BoxGeometry(0.032, rimR * 0.86, 0.012), wheelSpokeMat);
    spBot.position.set(0, -rimR * 0.43, 0.018); spBot.rotation.x = -0.24;
    steerGroup.add(spLeft, spRight);
    if (wStyle !== "classic_2spoke") steerGroup.add(spBot);

    // 6 Tornillos/remaches cromados alrededor del centro del volante!
    var boltGeo = new THREE.CylinderGeometry(0.0032, 0.0032, 0.008, 6);
    boltGeo.rotateX(Math.PI / 2);
    for (var bi = 0; bi < 6; bi++) {
      var ba = (bi / 6) * Math.PI * 2 + Math.PI / 6;
      var bolt = new THREE.Mesh(boltGeo, chromeMat);
      bolt.position.set(Math.cos(ba) * 0.034, Math.sin(ba) * 0.034, 0.003);
      steerGroup.add(bolt);
    }

    // Botones de radio / ALS en los radios
    var wBtnL = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.010, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    wBtnL.rotation.x = Math.PI / 2; wBtnL.position.set(0.072, -0.008, 0.009);
    var wBtnR = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.010, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
    wBtnR.rotation.x = Math.PI / 2; wBtnR.position.set(-0.072, -0.008, 0.009);
    steerGroup.add(wBtnL, wBtnR);

    // Levas de cambio detrás del volante (PADDLE SHIFTERS) que se mueven al subir/bajar marcha!
    var paddleUpPivot = new THREE.Group();
    var paddleDnPivot = new THREE.Group();
    paddleUpPivot.position.set(-0.052, 0.012, 0.036); // Derecha del piloto (-X) = SUBIR MARCHA (+)
    paddleDnPivot.position.set( 0.052, 0.012, 0.036); // Izquierda del piloto (+X) = BAJAR MARCHA (-)
    var padMatPaddle = cfg.hasPaddles ? dashCarbMat : chromeMat;
    var padGeo = new THREE.BoxGeometry(0.044, 0.078, 0.006);
    var padUpMesh = new THREE.Mesh(padGeo, padMatPaddle); padUpMesh.position.set(-0.026, 0, 0);
    var padDnMesh = new THREE.Mesh(padGeo, padMatPaddle); padDnMesh.position.set( 0.026, 0, 0);
    paddleUpPivot.add(padUpMesh);
    paddleDnPivot.add(padDnMesh);
    paddleUpPivot.visible = !!cfg.hasPaddles;
    paddleDnPivot.visible = !!cfg.hasPaddles;
    steerGroup.add(paddleUpPivot, paddleDnPivot);

    // Buje central + Emblema de marca / texto (MOMO, SPARCO, RALLIART, ABARTH, QUATTRO...)
    var hub = new THREE.Mesh(new THREE.CylinderGeometry(0.040, 0.044, 0.040, 14), darkMat);
    hub.rotation.x = Math.PI / 2; hub.position.z = 0.024;
    var emblem = new THREE.Mesh(
      new THREE.CircleGeometry(0.029, 16),
      new THREE.MeshBasicMaterial({ map: getWheelEmblemTexture(cfg.emblemType, cfg.wheelBrand) })
    );
    emblem.rotation.y = Math.PI;
    emblem.position.z = 0.002;
    steerGroup.add(hub, emblem);

    // --------------------------------------------------------
    // 4B. GUANTES FIA ESCULPIDOS ANATÓMICAMENTE Y ANTEBRAZOS EN 1RA PERSONA (CERO BLOQUES LEGO!)
    //     Dorso ergonómico, 4 dedos articulados envolviendo el aro, pulgar interior y manga Nomex cónica.
    // --------------------------------------------------------
    var gloveBaseMat = new THREE.MeshStandardMaterial({
      color: ckCol(0x1b1f28), roughness: 0.84, metalness: 0.06
    });
    var gloveAccentMat = new THREE.MeshStandardMaterial({
      color: ckCol(cfg.trimAccent || cfg.trimColor || 0xe02828), roughness: 0.68, metalness: 0.10
    });
    var gloveSuedeMat = new THREE.MeshStandardMaterial({ color: ckCol(0x11141a), roughness: 0.96 });
    var sleeveMat     = new THREE.MeshStandardMaterial({ color: ckCol(spec.colorPrimary || 0x1c222d), roughness: 0.86 });
    var cuffMat       = new THREE.MeshStandardMaterial({ color: ckCol(0x14171f), roughness: 0.90 });

    function buildGlovedHand(sideSign) {
      // sideSign: +1 = mano izquierda (+X del aro), -1 = mano derecha (-X del aro)
      var hg = new THREE.Group();

      // 1. Dorso anatómico suavizado (elipsoide orgánico abrazando el exterior del aro)
      var dorsum = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), gloveBaseMat);
      dorsum.scale.set(0.68, 1.12, 1.18);
      dorsum.position.set(sideSign * 0.010, -0.002, -0.004);
      hg.add(dorsum);

      // Almohadilla protectora de nudillos FIA con acento del equipo
      var knuckleBar = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), gloveAccentMat);
      knuckleBar.scale.set(0.55, 1.48, 0.62);
      knuckleBar.position.set(sideSign * 0.021, 0.001, 0.015);
      hg.add(knuckleBar);

      // Palma interna de alcántara apoyada en el aro
      var palm = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), gloveSuedeMat);
      palm.scale.set(0.52, 1.15, 0.92);
      palm.position.set(sideSign * 0.001, -0.004, 0.002);
      hg.add(palm);

      // 2. Cuatro dedos individuales curvados abrazando la cara frontal/exterior del aro del volante!
      var fOffsets = [0.024, 0.008, -0.008, -0.023];
      var fLens    = [0.034, 0.037,  0.035,  0.029];
      for (var fi = 0; fi < 4; fi++) {
        var fy = fOffsets[fi];
        var fLen = fLens[fi];
        var seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0082, fLen * 0.62, 8), gloveBaseMat);
        seg1.rotation.z = Math.PI * 0.5;
        seg1.rotation.y = sideSign * 0.32;
        seg1.position.set(-sideSign * 0.003, fy, 0.024);
        var knuck = new THREE.Mesh(new THREE.SphereGeometry(0.0076, 8, 6), gloveBaseMat);
        knuck.position.set(-sideSign * 0.016, fy, 0.026);
        var seg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0064, 0.0072, fLen * 0.56, 8), gloveSuedeMat);
        seg2.rotation.x = Math.PI * 0.5;
        seg2.rotation.z = -sideSign * 0.25;
        seg2.position.set(-sideSign * 0.019, fy, 0.014);
        hg.add(seg1, knuck, seg2);
      }

      // 3. Pulgar ergonómico de 2 falanges apoyado por dentro del aro
      var th1 = new THREE.Mesh(new THREE.CylinderGeometry(0.0088, 0.0102, 0.032, 8), gloveBaseMat);
      th1.position.set(-sideSign * 0.006, 0.032, -0.006);
      th1.rotation.set(0.35, 0, sideSign * 0.68);
      var th2 = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0085, 0.024, 8), gloveSuedeMat);
      th2.position.set(-sideSign * 0.020, 0.036, 0.006);
      th2.rotation.set(0.55, 0, sideSign * 1.05);
      var thTip = new THREE.Mesh(new THREE.SphereGeometry(0.0074, 8, 6), gloveAccentMat);
      thTip.position.set(-sideSign * 0.028, 0.036, 0.012);
      hg.add(th1, th2, thTip);

      // 4. Muñeca cónica suave + puño elástico con costura de equipo
      var wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.027, 0.056, 12), cuffMat);
      wrist.rotation.x = Math.PI * 0.5;
      wrist.scale.set(0.88, 1.0, 1.08);
      wrist.position.set(sideSign * 0.011, -0.010, -0.044);
      var trimBand = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0038, 8, 16), gloveAccentMat);
      trimBand.scale.set(0.88, 1.08, 1.0);
      trimBand.position.set(sideSign * 0.011, -0.010, -0.058);
      hg.add(wrist, trimBand);
      return hg;
    }

    var handAnchorL = new THREE.Object3D();
    handAnchorL.position.set( rimR * 0.99, 0.004, -0.006);
    var handAnchorR = new THREE.Object3D();
    handAnchorR.position.set(-rimR * 0.99, 0.004, -0.006);
    steerGroup.add(handAnchorL, handAnchorR);

    var handMeshL = buildGlovedHand( 1);
    var handMeshR = buildGlovedHand(-1);
    cockpitGroup.add(handMeshL, handMeshR);

    // Antebrazo anatómico esculpido (`LatheGeometry` cónico con curva de músculo -> 0 cilindros rígidos!)
    var fPts = [
      new THREE.Vector2(0.000, -0.50),
      new THREE.Vector2(0.040, -0.48),
      new THREE.Vector2(0.043, -0.26),
      new THREE.Vector2(0.038,  0.02),
      new THREE.Vector2(0.030,  0.28),
      new THREE.Vector2(0.025,  0.46),
      new THREE.Vector2(0.000,  0.50)
    ];
    var forearmGeo = new THREE.LatheGeometry(fPts, 14);
    forearmGeo.rotateX(Math.PI * 0.5); // Eje +Z = de codo hacia muñeca
    var forearmL = new THREE.Mesh(forearmGeo, sleeveMat);
    var forearmR = new THREE.Mesh(forearmGeo, sleeveMat);
    handMeshL.visible = false; handMeshR.visible = false;
    forearmL.visible = false; forearmR.visible = false;
    cockpitGroup.add(forearmL, forearmR);

    var _wPosL = new THREE.Vector3(), _wPosR = new THREE.Vector3();
    var _elbL  = new THREE.Vector3(), _elbR  = new THREE.Vector3();
    var _tgtR  = new THREE.Vector3(), _tmpMid = new THREE.Vector3();
    var _foreDir = new THREE.Vector3(), _zAxisUnit = new THREE.Vector3(0, 0, 1);
    var _ckInvMat = new THREE.Matrix4();
    var rightHandReach = 0; // 0 = volante, 1 = freno de mano / palanca

    function placeForearm(mesh, fromPt, toPt) {
      _foreDir.subVectors(toPt, fromPt);
      var dist = _foreDir.length();
      if (dist < 0.02 || dist > 0.65) { mesh.visible = false; return; }
      _foreDir.multiplyScalar(1 / dist);
      _tmpMid.copy(fromPt).add(toPt).multiplyScalar(0.5);
      mesh.position.copy(_tmpMid);
      mesh.scale.set(1, 1, dist);
      mesh.quaternion.setFromUnitVectors(_zAxisUnit, _foreDir);
      mesh.visible = true;
    }

    // --------------------------------------------------------
    // 5. PALANCA SECUENCIAL + FRENO DE MANO HIDRÁULICO (Con 7+ cm de holgura real detrás de la consola!)
    // --------------------------------------------------------
    // Túnel central continuo desde el tablero hasta el piso (evita que la consola y la palanca floten!)
    var tunnelH = 0.34;
    var centerTunnel = new THREE.Mesh(new THREE.BoxGeometry(0.22, tunnelH, 0.78), alcantaraDarkMat);
    centerTunnel.position.set(0.0, beltY - 0.36, dashZ - 0.56);
    var tunnelTrim = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.010, 0.76), trimMat);
    tunnelTrim.position.set(0.0, beltY - 0.19, dashZ - 0.56);
    cockpitGroup.add(centerTunnel, tunnelTrim);

    var leverPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.24), dashCarbMat);
    leverPedestal.position.set(0.02, beltY - 0.215, dashZ - 0.445);
    cockpitGroup.add(leverPedestal);

    var shiftPivot = new THREE.Group();
    shiftPivot.position.set(0.095, beltY - 0.145, dashZ - 0.425);
    var shiftBoot  = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.048, 12), darkMat); shiftBoot.position.y = 0.024;
    var shiftShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0095, 0.165, 10), chromeMat); shiftShaft.position.y = 0.108;
    var shiftKnob  = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.056, 14), new THREE.MeshStandardMaterial({ color: ckCol(cfg.shifterColor), roughness: 0.28, metalness: 0.62 }));
    shiftKnob.position.y = 0.205;
    shiftPivot.add(shiftBoot, shiftShaft, shiftKnob);
    var sStyle = cfg.shifterStyle || "sequential_tall";
    if (sStyle === "h_pattern") {
      shiftShaft.scale.y = 0.65; shiftShaft.position.y = 0.072;
      shiftKnob.geometry = new THREE.SphereGeometry(0.020, 14, 10); shiftKnob.position.y = 0.135;
    } else if (sStyle === "paddle_only") {
      shiftPivot.visible = false;
    } else if (sStyle === "suv_4x4") {
      shiftShaft.scale.y = 0.78; shiftShaft.position.y = 0.088;
      var tCase = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.010, 0.11, 8), darkMat);
      tCase.position.set(0.032, beltY - 0.10, dashZ - 0.36);
      var tKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), padMat);
      tKnob.position.set(0.032, beltY - 0.04, dashZ - 0.36);
      cockpitGroup.add(tCase, tKnob);
    }
    cockpitGroup.add(shiftPivot);

    var hbPivot = new THREE.Group();
    hbPivot.position.set(-0.015, beltY - 0.145, dashZ - 0.465);
    var hbBracket = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.048, 0.068), chromeMat); hbBracket.position.y = 0.024;
    var hbShaft   = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0095, 0.195, 10), chromeMat); hbShaft.position.y = 0.125;
    var hbGrip    = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.013, 0.086, 14), new THREE.MeshStandardMaterial({ color: ckCol(cfg.handbrakeColor), roughness: 0.78, metalness: 0.12 }));
    hbGrip.position.y = 0.242;
    hbPivot.add(hbBracket, hbShaft, hbGrip);
    if (sStyle === "paddle_only") {
      hbPivot.visible = false;
    } else if (isClassicCk || isOffroadCk) {
      hbShaft.scale.y = 0.52; hbShaft.position.y = 0.068;
      hbGrip.scale.y = 0.72; hbGrip.position.y = 0.138;
      hbPivot.rotation.x = 0.95;
    }
    cockpitGroup.add(hbPivot);

    // --------------------------------------------------------
    // 6. JAULA INTERIOR PUNTO-A-PUNTO DENTRO DEL PARABRISAS (CERO TUBOS ATRAVESANDO VIDRIO O TECHO!)
    // --------------------------------------------------------
    var aBot = dims.aPillarBot || { x: 0.64 * widthScale, y: beltY + 0.02, z: dashZ + 0.22 };
    var aTop = dims.aPillarTop || { x: 0.52 * widthScale, y: roofY - 0.04, z: winTopZ - 0.05 };
    var _ckUp = new THREE.Vector3(0, 1, 0);

    for (var cs = -1; hasCage && cs <= 1; cs += 2) {
      var pA = new THREE.Vector3(cs * aBot.x, aBot.y, aBot.z);
      var pB = new THREE.Vector3(cs * aTop.x, aTop.y, aTop.z);
      var dirC = new THREE.Vector3().subVectors(pB, pA);
      var lenC = dirC.length();
      var tube = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, lenC, 8), cageMat);
      tube.position.addVectors(pA, pB).multiplyScalar(0.5);
      tube.quaternion.setFromUnitVectors(_ckUp, dirC.normalize());
      cockpitGroup.add(tube);
    }

    // Barra superior de la jaula exactamente entre los topes izquierdos y derechos (`aTop.x`..`-aTop.x`)!
    var topSpan = Math.max(0.85, aTop.x * 2.0);
    var topCageBar = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, topSpan, 8), cageMat);
    topCageBar.rotation.z = Math.PI / 2;
    topCageBar.position.set(0, aTop.y, aTop.z);
    var topCagePad = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.38, 8), padMat);
    topCagePad.rotation.z = Math.PI / 2;
    topCagePad.position.set(Math.min(0.28, aTop.x - 0.22), aTop.y, aTop.z);
    if (hasCage) cockpitGroup.add(topCageBar, topCagePad);

    // Parasol de parabrisas alineado limpiamente bajo la barra superior (100% legible, nunca cortado!)
    var sunstrip = new THREE.Mesh(
      new THREE.PlaneGeometry(1.20 * widthScale, 0.048),
      new THREE.MeshBasicMaterial({ map: createInnerSunstripTexture(cfg.sunstripLabel, cfg.trimAccent), transparent: true })
    );
    sunstrip.rotation.order = "YXZ";
    sunstrip.rotation.y = Math.PI;
    sunstrip.rotation.x = 0.42;
    sunstrip.position.set(0, roofY - 0.048, winTopZ + 0.065);
    cockpitGroup.add(sunstrip);

    // --------------------------------------------------------
    // 7. ESPEJO RETROVISOR INTERIOR REAL (Cámara trasera detrás del alerón!)
    // --------------------------------------------------------
    var mirrorGroup = new THREE.Group();
    mirrorGroup.position.set(-0.04, roofY - 0.092, winTopZ - 0.01);
    var stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.065, 6), darkMat);
    stalk.position.set(0, 0.038, 0.01);
    var isMobMir = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var mirrorCase = new THREE.Mesh(new THREE.BoxGeometry(0.244, 0.068, 0.022), darkMat);

    var initMirQual = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
    var isEntryMirInit = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
    var useLiveMirInit = (initMirQual !== "LOW" && !isEntryMirInit);
    var mirrorRT = new THREE.WebGLRenderTarget(isMobMir ? 256 : 512, isMobMir ? 64 : 128, {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBFormat, depthBuffer: true, stencilBuffer: false
    });
    var fallbackMirrorTex = getFallbackMirrorTexture();
    var mirrorGlassMat = new THREE.MeshBasicMaterial({ map: useLiveMirInit ? mirrorRT.texture : fallbackMirrorTex, side: THREE.DoubleSide });
    var mirrorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.224, 0.056), mirrorGlassMat);
    mirrorGlass.rotation.y = Math.PI;
    mirrorGlass.scale.x = -1;
    mirrorGlass.position.z = -0.013;
    mirrorGroup.add(stalk, mirrorCase, mirrorGlass);
    cockpitGroup.add(mirrorGroup);

    var rearZ = (dims.rz !== undefined ? dims.rz : -2.1) - (isRaid ? 0.65 : 0.35);
    var rearFarInit = (initMirQual === "ULTRA") ? 130 : 110;
    var rearCam = new THREE.PerspectiveCamera(56, 4.0, 0.35, rearFarInit);
    rearCam.position.set(0, roofY + (isRaid ? 0.36 : 0.18), rearZ);
    rearCam.rotation.y = 0;
    bodyGroup.add(rearCam);

    // Espejos laterales izquierdo y derecho en vivo dentro de cabina (192x128 en PC HIGH/ULTRA, escalonados sin 3 FBO en 1 frame)
    var sideMirrorRT_L = isMobMir ? null : new THREE.WebGLRenderTarget(192, 128, {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBFormat, depthBuffer: true, stencilBuffer: false
    });
    var sideMirrorRT_R = isMobMir ? null : new THREE.WebGLRenderTarget(192, 128, {
      minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBFormat, depthBuffer: true, stencilBuffer: false
    });
    var useLiveSideInit = !isMobMir && (initMirQual === "HIGH" || initMirQual === "ULTRA") && sideMirrorRT_L && sideMirrorRT_R;
    var sideMirrorMatL = new THREE.MeshBasicMaterial({ map: useLiveSideInit ? sideMirrorRT_L.texture : fallbackMirrorTex, side: THREE.DoubleSide });
    var sideMirrorMatR = new THREE.MeshBasicMaterial({ map: useLiveSideInit ? sideMirrorRT_R.texture : fallbackMirrorTex, side: THREE.DoubleSide });
    var sideFarInit = (initMirQual === "ULTRA") ? 115 : 95;
    var sideCamL = new THREE.PerspectiveCamera(52, 1.5, 0.35, sideFarInit);
    var sideCamR = new THREE.PerspectiveCamera(52, 1.5, 0.35, sideFarInit);
    var smBaseX = aBot.x + 0.115;
    var smBaseY = beltY + 0.068;
    var smBaseZ = aBot.z - 0.10;
    sideCamL.position.set( (0.89 * widthScale + 0.18), smBaseY + 0.02, smBaseZ - 0.10);
    sideCamL.rotation.y = -0.14;
    sideCamR.position.set(-(0.89 * widthScale + 0.18), smBaseY + 0.02, smBaseZ - 0.10);
    sideCamR.rotation.y =  0.14;
    bodyGroup.add(sideCamL, sideCamR);
    for (var sms = -1; sms <= 1; sms += 2) {
      var smG = new THREE.Group();
      smG.position.set(sms * smBaseX, smBaseY, smBaseZ);
      smG.rotation.y = sms * -0.34;
      var smCase = new THREE.Mesh(new THREE.BoxGeometry(0.148, 0.094, 0.026), darkMat);
      var smPane = new THREE.Mesh(new THREE.PlaneGeometry(0.132, 0.080), sms > 0 ? sideMirrorMatL : sideMirrorMatR);
      smPane.rotation.y = Math.PI;
      smPane.scale.x = -1;
      smPane.position.z = -0.015;
      var smArm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.024), darkMat);
      smArm.position.set(-sms * 0.09, -0.025, 0.01);
      smG.add(smCase, smPane, smArm);
      cockpitGroup.add(smG);
    }

    // --------------------------------------------------------
    // 7B. EFECTO DE CLIMA EN EL PARABRISAS (Gotas de lluvia / Copos barridos por limpiaparabrisas!)
    // --------------------------------------------------------
    var isMobWs = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var wsCanvas = document.createElement("canvas");
    wsCanvas.width = isMobWs ? 256 : 512;
    wsCanvas.height = isMobWs ? 128 : 256;
    var wsCtx = wsCanvas.getContext("2d");
    if (isMobWs) wsCtx.scale(0.5, 0.5); // coordenadas virtuales siempre 512x256
    var wsTex = new THREE.CanvasTexture(wsCanvas);
    wsTex.encoding = THREE.sRGBEncoding;

    var wsEdgeGradKey = "";
    var wsEdgeGrad = null;
    function getWsEdgeGrad(isSnow, isNight) {
      var k = (isSnow ? "s" : "r") + (isNight ? "n" : "d");
      if (wsEdgeGradKey === k && wsEdgeGrad) return wsEdgeGrad;
      wsEdgeGradKey = k;
      wsEdgeGrad = wsCtx.createRadialGradient(256, 178, 125, 256, 148, 285);
      wsEdgeGrad.addColorStop(0.0, "rgba(255,255,255,0.0)");
      wsEdgeGrad.addColorStop(1.0, isSnow
        ? (isNight ? "rgba(160,185,215,0.10)" : "rgba(225,240,255,0.18)")
        : (isNight ? "rgba(95,120,148,0.07)" : "rgba(180,205,228,0.12)"));
      return wsEdgeGrad;
    }

    var WS_MAX_DROPS = 136;
    var wsDrops = [];
    for (var di = 0; di < WS_MAX_DROPS; di++) {
      wsDrops.push({
        x: Math.random() * 512,
        y: Math.random() * 256,
        r: 1.05 + Math.random() * 1.65,
        alpha: 0.0,
        maxAlpha: 0.30 + Math.random() * 0.34,
        vy: 18 + Math.random() * 34
      });
    }

    // Trapecio exacto alineado a los pilares A (entre jaula y vidrio exterior, sin flotar ni sobresalir!)
    var wsWBot = aBot.x + 0.025;
    var wsWTop = aTop.x + 0.015;
    var wsYBot = aBot.y - 0.01;
    var wsYTop = Math.min(aTop.y + 0.015, roofY - 0.055);
    var wsZBot = aBot.z + 0.055;
    var wsZTop = aTop.z + 0.035;
    var wsGeo = new THREE.BufferGeometry();
    wsGeo.setAttribute("position", new THREE.Float32BufferAttribute([
       wsWBot, wsYBot, wsZBot,
      -wsWBot, wsYBot, wsZBot,
      -wsWTop, wsYTop, wsZTop,
       wsWTop, wsYTop, wsZTop
    ], 3));
    wsGeo.setAttribute("uv", new THREE.Float32BufferAttribute([
      0, 0,
      1, 0,
      1, 1,
      0, 1
    ], 2));
    wsGeo.setIndex([0, 1, 2, 0, 2, 3]);
    wsGeo.computeVertexNormals();

    var wsMesh = new THREE.Mesh(
      wsGeo,
      new THREE.MeshBasicMaterial({ map: wsTex, transparent: true, opacity: 0.85, depthWrite: false, fog: false })
    );
    wsMesh.renderOrder = 2;
    wsMesh.visible = false;
    cockpitGroup.add(wsMesh);

    var wsTick = 0;
    var wsDtAcc = 0;
    var prevWiperSweep = 0;
    var wsPivots = [{ x: 122, y: 254, R: 205 }, { x: 358, y: 254, R: 205 }];

    function updateWindshieldWeather(dt, phys, weatherId, wiperSweep, inTunnel) {
      var wCk = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
      var isRain = wCk ? (wCk.precip === "rain") : (weatherId === "rain");
      var isSnow = wCk ? (wCk.precip === "snow") : (weatherId === "snowfall");
      if (!isRain && !isSnow) {
        wsMesh.visible = false;
        wsDtAcc = 0;
        return;
      }
      var rawDt = Math.min(0.06, Math.max(0.004, dt || 0.016));
      wsDtAcc += rawDt;
      wsTick++;
      var minStep = isMobWs ? 0.050 : 0.041;
      if (wsDtAcc < minStep) return;

      var stepDt = wsDtAcc;
      wsDtAcc = 0;
      var isHeavy = !!(wCk && wCk.intensity >= 2);
      var isNight = !!(wCk && wCk.time === "night");
      var spdKmh = phys.speedKmh || 0;
      var sweep = wiperSweep || 0;
      var sweepLo = Math.min(prevWiperSweep, sweep) - 0.07;
      var sweepHi = Math.max(prevWiperSweep, sweep) + 0.07;
      prevWiperSweep = sweep;

      var activeN = isHeavy ? WS_MAX_DROPS : 86;
      var lumScale = isNight ? 0.58 : 0.92;
      var spawnRate = isRain ? (isHeavy ? 1.55 : 0.95) : (isHeavy ? 0.95 : 0.55);
      var anyVisible = false;
      var fadeTun = inTunnel ? stepDt * 2.2 : 0;

      wsCtx.clearRect(0, 0, 512, 256);
      wsCtx.globalAlpha = 1.0;
      if (!inTunnel) {
        wsCtx.fillStyle = getWsEdgeGrad(isSnow, isNight);
        wsCtx.fillRect(0, 0, 512, 256);
        anyVisible = true;
      }
      wsCtx.lineCap = "round";
      var snowFill = "rgb(232, 242, 255)";
      var rainFill = "rgb(225, 240, 255)";
      var rainStroke = "rgb(195, 222, 248)";

      for (var i = 0; i < activeN; i++) {
        var d = wsDrops[i];
        var windPush = (spdKmh > 55) ? -(spdKmh - 55) * 1.15 : (isRain ? (isHeavy ? d.vy * 1.45 : d.vy) : d.vy * 0.40);
        d.y += windPush * stepDt;
        d.x += (Math.random() - 0.5) * 5.0 * stepDt;

        if (inTunnel) {
          d.alpha = Math.max(0, d.alpha - fadeTun);
        } else {
          d.alpha = Math.min(d.maxAlpha, d.alpha + stepDt * spawnRate);
        }

        if (d.y > 258 || d.y < -4 || d.x < -4 || d.x > 516) {
          d.x = Math.random() * 512;
          d.y = (spdKmh > 55) ? (180 + Math.random() * 76) : (Math.random() * 240);
          d.alpha = inTunnel ? 0.0 : (0.12 + Math.random() * 0.25);
        }

        for (var p = 0; p < 2; p++) {
          var pv = wsPivots[p];
          var rx = d.x - pv.x;
          var ry = pv.y - d.y;
          if (ry <= 4) continue;
          var dist2 = rx * rx + ry * ry;
          if (dist2 < pv.R * pv.R) {
            var ang = Math.atan2(ry, rx); // 0 = derecha, PI/2 = arriba
            var normAng = ang / 1.50;
            if (normAng >= sweepLo && normAng <= sweepHi) {
              d.alpha = 0.0;
              d.x = Math.random() * 512;
              d.y = Math.random() * 246;
              break;
            }
          }
        }

        if (d.alpha < 0.02) continue;
        anyVisible = true;
        var aNum = d.alpha * lumScale;

        if (isSnow) {
          wsCtx.globalAlpha = aNum;
          wsCtx.fillStyle = snowFill;
          wsCtx.beginPath();
          wsCtx.arc(d.x, d.y, d.r * 1.05, 0, Math.PI * 2);
          wsCtx.fill();
        } else {
          var streak = Math.min(18, 3.5 + spdKmh * 0.09);
          wsCtx.globalAlpha = aNum * 0.48;
          wsCtx.strokeStyle = rainStroke;
          wsCtx.lineWidth = Math.max(0.8, d.r * 0.58);
          wsCtx.beginPath();
          wsCtx.moveTo(d.x, d.y);
          wsCtx.lineTo(d.x, d.y + (spdKmh > 55 ? streak : -streak * 0.65));
          wsCtx.stroke();

          wsCtx.globalAlpha = aNum;
          wsCtx.fillStyle = rainFill;
          wsCtx.beginPath();
          wsCtx.arc(d.x, d.y, d.r * 0.72, 0, Math.PI * 2);
          wsCtx.fill();
        }
      }
      wsCtx.globalAlpha = 1.0;

      if (!anyVisible && inTunnel) {
        wsMesh.visible = false;
        wsTex.needsUpdate = true;
        return;
      }
      wsMesh.visible = true;
      wsTex.needsUpdate = true;
    }

    // --------------------------------------------------------
    // 8. ILUMINACIÓN INTERIOR (v6.2.39 — sin PointLight hija de cockpitGroup para 0 recompilación al alternar visibilidad en móvil/2P)
    // --------------------------------------------------------
    var isMobCk = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());
    var dashLight = null;

    // Inicializar display
    liveCluster.draw({ rpm: spec.idleRpm || 1150, speedKmh: 0, gear: 1, turboBar: 0, heading: 0, spec: spec });

    var dashTick = 0;
    var mirrorTick = 0;
    var lastGear = 1;
    var shiftKick = 0;
    var paddleUpKick = 0;
    var paddleDnKick = 0;
    var flashPhase = 0;

    return {
      group: cockpitGroup,
      driverEye: driverEye,
      driverLookTarget: driverLookTarget,
      getDefaultEye: function () { return Object.assign({}, defaultEye); },
      getEyeConfig: function () { return Object.assign({}, activeEyeCfg); },
      setEyeConfig: function (ec) { applyEyeConfig(ec); },
      saveEyeConfig: function () { saveOverride(spec.id, Object.assign({}, activeEyeCfg)); },
      resetEyeConfig: function () { saveOverride(spec.id, null); applyEyeConfig(defaultEye); },

      // v6.2.39 — Pre-calienta los FBOs de espejos con renderer.shadowMap.enabled = false (exactamente igual que renderRearMirror)
      warmupMirrors: function (renderer, scene) {
        if (!renderer || !scene) return;
        if (renderer.initTexture) {
          try {
            renderer.initTexture(fallbackMirrorTex);
            renderer.initTexture(wsTex);
          } catch (eInitT) {}
        }
        // Dibuja 1 frame mínimo en el canvas de parabrisas para subir buffer no vacío
        try {
          wsCtx.clearRect(0, 0, 512, 256);
          wsTex.needsUpdate = true;
          if (renderer.initTexture) renderer.initTexture(wsTex);
        } catch (eWsW) {}

        var qual = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
        var isEntryMir = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
        if (qual === "LOW" || isEntryMir) {
          if (mirrorGlassMat.map !== fallbackMirrorTex) { mirrorGlassMat.map = fallbackMirrorTex; mirrorGlassMat.needsUpdate = true; }
          if (sideMirrorMatL.map !== fallbackMirrorTex) { sideMirrorMatL.map = fallbackMirrorTex; sideMirrorMatL.needsUpdate = true; }
          if (sideMirrorMatR.map !== fallbackMirrorTex) { sideMirrorMatR.map = fallbackMirrorTex; sideMirrorMatR.needsUpdate = true; }
          return;
        }
        if (mirrorGlassMat.map !== mirrorRT.texture) { mirrorGlassMat.map = mirrorRT.texture; mirrorGlassMat.needsUpdate = true; }
        var doSideW = !isMobCk && (qual === "HIGH" || qual === "ULTRA") && sideMirrorRT_L && sideMirrorRT_R;
        if (doSideW) {
          if (sideMirrorMatL.map !== sideMirrorRT_L.texture) { sideMirrorMatL.map = sideMirrorRT_L.texture; sideMirrorMatL.needsUpdate = true; }
          if (sideMirrorMatR.map !== sideMirrorRT_R.texture) { sideMirrorMatR.map = sideMirrorRT_R.texture; sideMirrorMatR.needsUpdate = true; }
        } else {
          if (sideMirrorMatL.map !== fallbackMirrorTex) { sideMirrorMatL.map = fallbackMirrorTex; sideMirrorMatL.needsUpdate = true; }
          if (sideMirrorMatR.map !== fallbackMirrorTex) { sideMirrorMatR.map = fallbackMirrorTex; sideMirrorMatR.needsUpdate = true; }
        }

        rearCam.far = (qual === "ULTRA") ? 130 : 110;
        rearCam.updateProjectionMatrix();
        sideCamL.far = (qual === "ULTRA") ? 115 : 95;
        sideCamL.updateProjectionMatrix();
        sideCamR.far = sideCamL.far;
        sideCamR.updateProjectionMatrix();

        var prevTarget = renderer.getRenderTarget();
        var prevShadow = renderer.shadowMap.enabled;
        try {
          renderer.shadowMap.enabled = false;
          renderer.setRenderTarget(mirrorRT);
          renderer.clear();
          renderer.render(scene, rearCam);
          if (doSideW) {
            renderer.setRenderTarget(sideMirrorRT_L);
            renderer.clear();
            renderer.render(scene, sideCamL);
            renderer.setRenderTarget(sideMirrorRT_R);
            renderer.clear();
            renderer.render(scene, sideCamR);
          }
          mirrorTick = 1;
        } catch (eWm) {
          console.warn("[CMR Cockpit] Mirror warmup fallback:", eWm);
        } finally {
          renderer.setRenderTarget(prevTarget);
          renderer.shadowMap.enabled = prevShadow;
        }
      },

      // Renderiza el retrovisor central + laterales escalonados (nunca 3 FBOs en el mismo frame)
      renderRearMirror: function (renderer, scene, isCockpitView) {
        if (!isCockpitView || !renderer || !scene) return;
        if (mirrorGlassMat.userData && mirrorGlassMat.userData._mirrorDisabled) return;
        var qual = (window.CMR.VisualFX && window.CMR.VisualFX.getQuality) ? window.CMR.VisualFX.getQuality() : "HIGH";
        var isEntryMir = !!(window.CMR.Perf && window.CMR.Perf.isLowEndMobile && window.CMR.Perf.isLowEndMobile());
        if (qual === "LOW" || isEntryMir) {
          if (mirrorGlassMat.map !== fallbackMirrorTex) { mirrorGlassMat.map = fallbackMirrorTex; mirrorGlassMat.needsUpdate = true; }
          if (sideMirrorMatL.map !== fallbackMirrorTex) { sideMirrorMatL.map = fallbackMirrorTex; sideMirrorMatL.needsUpdate = true; }
          if (sideMirrorMatR.map !== fallbackMirrorTex) { sideMirrorMatR.map = fallbackMirrorTex; sideMirrorMatR.needsUpdate = true; }
          return;
        }
        var doSidePool = !isMobCk && (qual === "HIGH" || qual === "ULTRA") && sideMirrorRT_L && sideMirrorRT_R;
        if (mirrorGlassMat.map !== mirrorRT.texture) { mirrorGlassMat.map = mirrorRT.texture; mirrorGlassMat.needsUpdate = true; }
        if (doSidePool) {
          if (sideMirrorMatL.map !== sideMirrorRT_L.texture) { sideMirrorMatL.map = sideMirrorRT_L.texture; sideMirrorMatL.needsUpdate = true; }
          if (sideMirrorMatR.map !== sideMirrorRT_R.texture) { sideMirrorMatR.map = sideMirrorRT_R.texture; sideMirrorMatR.needsUpdate = true; }
        } else {
          if (sideMirrorMatL.map !== fallbackMirrorTex) { sideMirrorMatL.map = fallbackMirrorTex; sideMirrorMatL.needsUpdate = true; }
          if (sideMirrorMatR.map !== fallbackMirrorTex) { sideMirrorMatR.map = fallbackMirrorTex; sideMirrorMatR.needsUpdate = true; }
        }
        var wantRearFar = (qual === "ULTRA") ? 130 : 110;
        if (rearCam.far !== wantRearFar) { rearCam.far = wantRearFar; rearCam.updateProjectionMatrix(); }
        var wantSideFar = (qual === "ULTRA") ? 115 : 95;
        if (sideCamL.far !== wantSideFar) { sideCamL.far = wantSideFar; sideCamL.updateProjectionMatrix(); }
        if (sideCamR.far !== wantSideFar) { sideCamR.far = wantSideFar; sideCamR.updateProjectionMatrix(); }

        var tIdx = mirrorTick++;
        var doCenter = false;
        var doSideL = false;
        var doSideR = false;
        if (isMobCk) {
          doCenter = (tIdx % 3 === 0);
        } else if (qual === "ULTRA") {
          doCenter = true;
          if (doSidePool) {
            if ((tIdx & 1) === 0) doSideL = true;
            else doSideR = true;
          }
        } else if (qual === "HIGH") {
          if ((tIdx & 1) === 0) {
            doCenter = true;
          } else if (doSidePool) {
            if (((tIdx >> 1) & 1) === 0) doSideL = true;
            else doSideR = true;
          }
        } else {
          doCenter = ((tIdx & 1) === 0);
        }
        if (!doCenter && !doSideL && !doSideR) return;

        var prevTarget = renderer.getRenderTarget();
        var prevShadow = renderer.shadowMap.enabled;
        try {
          renderer.shadowMap.enabled = false;
          if (doCenter) {
            renderer.setRenderTarget(mirrorRT);
            renderer.clear();
            renderer.render(scene, rearCam);
          }
          if (doSideL) {
            renderer.setRenderTarget(sideMirrorRT_L);
            renderer.clear();
            renderer.render(scene, sideCamL);
          }
          if (doSideR) {
            renderer.setRenderTarget(sideMirrorRT_R);
            renderer.clear();
            renderer.render(scene, sideCamR);
          }
        } catch (eMir) {
          console.warn("[CMR Cockpit] Mirror render fallback:", eMir);
          if (mirrorGlassMat.userData) mirrorGlassMat.userData._mirrorDisabled = true;
          if (mirrorGlassMat.map !== fallbackMirrorTex) { mirrorGlassMat.map = fallbackMirrorTex; mirrorGlassMat.needsUpdate = true; }
        } finally {
          renderer.setRenderTarget(prevTarget);
          renderer.shadowMap.enabled = prevShadow;
        }
      },

      update: function (phys, input, isCockpitView, envInfo) {
        // 1. Volante girando suavemente (con protección contra NaN en Garaje / fotos!)
        steerGroup.rotation.z = -(phys.steerAngle || 0) * 2.55;

        // 2. Animación de palanca secuencial, freno de mano Y levas (paddle shifters)!
        var hbRest = (isClassicCk || isOffroadCk) ? 0.95 : 0.0;
        var hbTarget = (input && input.handbrake > 0.1) ? (hbRest - 0.34) : hbRest;
        hbPivot.rotation.x += (hbTarget - hbPivot.rotation.x) * 0.28;

        if (phys.gear !== lastGear) {
          if (phys.gear > lastGear) {
            shiftKick = -0.22;
            paddleUpKick = 0.34;
          } else {
            shiftKick = 0.18;
            paddleDnKick = 0.34;
          }
          lastGear = phys.gear;
        }
        shiftKick *= 0.84;
        paddleUpKick *= 0.80;
        paddleDnKick *= 0.80;
        shiftPivot.rotation.x = shiftKick;
        paddleUpPivot.rotation.y =  paddleUpKick;
        paddleDnPivot.rotation.y = -paddleDnKick;

        // 2B. Cinemática local de manos enguantadas y antebrazos (visibles SOLO en 1ra persona y 100% dentro de cabina!)
        handMeshL.visible = !!isCockpitView;
        handMeshR.visible = !!isCockpitView;
        if (isCockpitView) {
          // Calcular posición de muñecas en espacio LOCAL de `cockpitGroup` sin depender de coordenadas del mundo!
          steerGroup.updateMatrix();
          _wPosL.copy(handAnchorL.position).applyMatrix4(steerGroup.matrix);
          _wPosR.copy(handAnchorR.position).applyMatrix4(steerGroup.matrix);

          var wantHb = (input && input.handbrake > 0.12);
          var wantShift = (!cfg.hasPaddles && Math.abs(shiftKick) > 0.04);
          var reachGoal = (wantHb || wantShift) ? 1.0 : 0.0;
          rightHandReach += (reachGoal - rightHandReach) * 0.34;
          if (rightHandReach > 0.01) {
            if (wantHb) _tgtR.set(hbPivot.position.x, hbPivot.position.y + 0.23, hbPivot.position.z - 0.03);
            else        _tgtR.set(shiftPivot.position.x, shiftPivot.position.y + 0.19, shiftPivot.position.z - 0.02);
            _wPosR.lerp(_tgtR, rightHandReach);
          }

          handMeshL.position.copy(_wPosL);
          handMeshL.rotation.set(0.20, 0, steerGroup.rotation.z);
          handMeshR.position.copy(_wPosR);
          handMeshR.rotation.set(0.20, 0, steerGroup.rotation.z * (1.0 - rightHandReach));

          // Codos compactos bien adentro de las orejeras de la butaca (jamás tocan ni atraviesan la puerta!)
          _elbL.set(steerX + 0.155, beltY - 0.18, steerZ - 0.29);
          _elbR.set(steerX - 0.155, beltY - 0.18, steerZ - 0.29);
          placeForearm(forearmL, _elbL, _wPosL);
          placeForearm(forearmR, _elbR, _wPosR);
        } else {
          forearmL.visible = false;
          forearmR.visible = false;
        }

        var camIdCk = (envInfo && envInfo.camId) ? envInfo.camId : (isCockpitView ? "cockpit" : "chase");
        sunstrip.visible = isCockpitView && !isStreetCk;
        if (!isCockpitView) {
          if (dashLight) dashLight.intensity = 0.0;
          wsMesh.visible = false;
          return;
        }
        var curWId = (envInfo && envInfo.weatherId) ? envInfo.weatherId : (window.CMR.WeatherSystem ? window.CMR.WeatherSystem.getCurrentId() : "day");
        updateWindshieldWeather(envInfo && envInfo.dt ? envInfo.dt : 0.016, phys, curWId, envInfo ? envInfo.wiperSweep : 0, !!(envInfo && envInfo.inTunnel));

        // 3. Tira física 3D de 8 LEDs Shift Light (verde -> amarillo -> rojo parpadeante!)
        var red = (phys.spec && phys.spec.redlineRpm) ? phys.spec.redlineRpm : 7800;
        var rpmNorm = (phys.rpm || 1100) / red;
        flashPhase += 0.35;
        var redFlash = (rpmNorm > 0.94) ? (Math.sin(flashPhase) > 0) : true;
        for (var i = 0; i < shiftLedMats.length; i++) {
          var thresh = 0.56 + (i / 8) * 0.40;
          var lit = (rpmNorm >= thresh) && (i < 6 || redFlash);
          shiftLedMats[i].color.setHex(lit ? shiftLedMats[i].userData.onColor : 0x161a20);
        }

        // 4. Vibración realista de la libreta de Pacenotes con velocidad y baches
        var spdVib = Math.min(1.0, (phys.speedKmh || 0) / 110);
        var vibT = performance.now() * 0.025;
        noteHolder.rotation.x = -0.28 + Math.sin(vibT) * 0.022 * spdVib + (phys.gLon || 0) * 0.04;
        noteHolder.rotation.z =  0.06 + Math.cos(vibT * 1.3) * 0.025 * spdVib - (phys.gLat || 0) * 0.05;

        // 5. Realce sutil de pantallas digitales en noche, lluvia o túneles (sin PointLight hija de cockpitGroup!)
        var wCk2 = (window.CMR.WeatherSystem && window.CMR.WeatherSystem.getCurrent) ? window.CMR.WeatherSystem.getCurrent() : null;
        var isDarkEnv = !!(wCk2 && (wCk2.time === "night" || wCk2.time === "sunset" || wCk2.precip !== "none" || wCk2.cond === "fog"));
        if (!isDarkEnv && envInfo && envInfo.inTunnel) isDarkEnv = true;
        var scrLum = isDarkEnv ? 1.0 : 0.90;
        if (clusterMesh && clusterMesh.material && clusterMesh.material.color) {
          clusterMesh.material.color.setRGB(scrLum, scrLum, scrLum);
        }
        if (compFace && compFace.material && compFace.material.color) {
          compFace.material.color.setRGB(scrLum, scrLum, scrLum);
        }

        // 6. Actualizar pantalla digital 256x128 cada 4 frames (~15Hz = ultra rápido)
        dashTick++;
        if (dashTick % 4 === 0) liveCluster.draw(phys);
      },

      dispose: function () {
        if (mirrorRT) mirrorRT.dispose();
        if (sideMirrorRT_L) sideMirrorRT_L.dispose();
        if (sideMirrorRT_R) sideMirrorRT_R.dispose();
      }
    };
  }

  // ==========================================================
  // MODO "DEBUG DE CABINA" EN TIEMPO REAL [Tecla F4]
  // Permite mover DriverEye (X, Y, Z, Pitch, FOV) en vivo dentro de
  // cualquier auto, imprimir en consola el JSON listo para pegar y
  // guardarlo por vehículo en localStorage.
  // ==========================================================
  var debugOpen = false;
  var debugEl = null;
  var debugBtnEl = null;

  function injectDebugStyles() {
    if (document.getElementById("cmr-cockpit-debug-styles")) return;
    var s = document.createElement("style");
    s.id = "cmr-cockpit-debug-styles";
    s.textContent = [
      "#cmr-cockpit-debug-panel { position: fixed; left: 18px; top: 134px; width: 304px; background: rgba(13,15,19,0.96); border: 1px solid rgba(255,255,255,0.16); border-top: 3px solid #c81e1e; padding: 14px; z-index: 520; pointer-events: auto; font-family: var(--font-mono); color: #f4f2ec; box-shadow: 0 16px 40px rgba(0,0,0,0.72); }",
      ".dbg-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 11px; font-weight: 900; letter-spacing: 1px; color: #f4f2ec; }",
      ".dbg-row { display: flex; align-items: center; gap: 6px; margin-bottom: 7px; font-size: 10px; }",
      ".dbg-row label { width: 54px; color: #9aa2b0; font-weight: 700; }",
      ".dbg-row input[type=range] { flex: 1; accent-color: #c81e1e; cursor: pointer; }",
      ".dbg-row span { width: 52px; text-align: right; color: #fff; font-weight: 800; }",
      ".dbg-code { background: rgba(0,0,0,0.55); border: 1px solid rgba(255,255,255,0.14); padding: 6px 8px; font-size: 10px; color: #7ef2ad; border-radius: 2px; margin: 8px 0; user-select: all; word-break: break-all; }",
      ".dbg-keys { font-size: 9px; color: #94a3b8; line-height: 1.4; margin-bottom: 8px; }",
      ".dbg-actions { display: flex; gap: 6px; flex-wrap: wrap; }"
    ].join("\n");
    document.head.appendChild(s);
  }

  function getActiveCockpit() {
    var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
    if (!ctx || !ctx.carVisual || !ctx.carVisual.cockpitCtrl) return null;
    return { ctrl: ctx.carVisual.cockpitCtrl, spec: ctx.carVisual.spec, ctx: ctx };
  }

  function formatSnippet(carId, ec) {
    return '"' + carId + '": { x: ' + ec.x.toFixed(3) + ', y: ' + ec.y.toFixed(3) + ', z: ' + ec.z.toFixed(3) +
           ', pitchDeg: ' + ec.pitchDeg.toFixed(1) + ', fov: ' + Math.round(ec.fov) + ' }';
  }

  function renderDebugPanel() {
    if (!debugEl) return;
    var info = getActiveCockpit();
    if (!info) return;
    var ec = info.ctrl.getEyeConfig();
    var carId = info.spec ? info.spec.id : "car";

    debugEl.innerHTML = [
      '<div class="dbg-head"><span>DEBUG CABINA // ' + (info.spec ? info.spec.name : "") + '</span><button class="cmr-btn" id="dbg-close" style="padding:2px 6px;">✕</button></div>',
      '<div class="dbg-keys">Atajos en vivo: <b>Shift+W/S</b> (Z) • <b>Shift+A/D</b> (X) • <b>Shift+↑/↓</b> (Y) • <b>Shift+←/→</b> (Pitch)</div>',
      '<div class="dbg-row"><label>POS X</label><input id="dbg-x" type="range" min="-0.60" max="0.65" step="0.005" value="' + ec.x + '"><span id="dbg-vx">' + ec.x.toFixed(3) + '</span></div>',
      '<div class="dbg-row"><label>POS Y</label><input id="dbg-y" type="range" min="0.75" max="1.65" step="0.005" value="' + ec.y + '"><span id="dbg-vy">' + ec.y.toFixed(3) + '</span></div>',
      '<div class="dbg-row"><label>POS Z</label><input id="dbg-z" type="range" min="-0.65" max="0.45" step="0.005" value="' + ec.z + '"><span id="dbg-vz">' + ec.z.toFixed(3) + '</span></div>',
      '<div class="dbg-row"><label>PITCH°</label><input id="dbg-p" type="range" min="-18" max="10" step="0.2" value="' + ec.pitchDeg + '"><span id="dbg-vp">' + ec.pitchDeg.toFixed(1) + '°</span></div>',
      '<div class="dbg-row"><label>FOV°</label><input id="dbg-f" type="range" min="48" max="88" step="1" value="' + ec.fov + '"><span id="dbg-vf">' + Math.round(ec.fov) + '°</span></div>',
      '<div class="dbg-code" id="dbg-snippet">' + formatSnippet(carId, ec) + '</div>',
      '<div class="dbg-actions">',
      '  <button class="cmr-btn primary" id="dbg-copy">COPIAR + CONSOLA</button>',
      '  <button class="cmr-btn" id="dbg-save">GUARDAR</button>',
      '  <button class="cmr-btn" id="dbg-reset">RESET</button>',
      '</div>'
    ].join("\n");

    function bindRange(id, prop, valId, suffix) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function () {
        var cur = getActiveCockpit();
        if (!cur) return;
        var next = cur.ctrl.getEyeConfig();
        next[prop] = parseFloat(this.value);
        cur.ctrl.setEyeConfig(next);
        var vEl = document.getElementById(valId);
        if (vEl) vEl.textContent = (prop === "fov" ? Math.round(next[prop]) : next[prop].toFixed(prop === "pitchDeg" ? 1 : 3)) + (suffix || "");
        var sn = document.getElementById("dbg-snippet");
        if (sn) sn.textContent = formatSnippet(cur.spec.id, next);
      });
    }
    bindRange("dbg-x", "x", "dbg-vx", "");
    bindRange("dbg-y", "y", "dbg-vy", "");
    bindRange("dbg-z", "z", "dbg-vz", "");
    bindRange("dbg-p", "pitchDeg", "dbg-vp", "°");
    bindRange("dbg-f", "fov", "dbg-vf", "°");

    document.getElementById("dbg-close").addEventListener("click", toggleDebug);
    document.getElementById("dbg-copy").addEventListener("click", function () {
      var cur = getActiveCockpit();
      if (!cur) return;
      var ecNow = cur.ctrl.getEyeConfig();
      var txt = formatSnippet(cur.spec.id, ecNow);
      console.log("%c[CMR 04 DEBUG CABINA] " + cur.spec.name + " ->\n" + txt, "color:#facc15;font-weight:bold;font-size:12px;");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
      }
      if (cur.ctx && cur.ctx.showToast) cur.ctx.showToast("COORDENADAS COPIADAS E IMPRESAS EN CONSOLA (F12)");
    });
    document.getElementById("dbg-save").addEventListener("click", function () {
      var cur = getActiveCockpit();
      if (!cur) return;
      cur.ctrl.saveEyeConfig();
      if (cur.ctx && cur.ctx.showToast) cur.ctx.showToast("POSICIÓN DE CABINA GUARDADA PARA " + cur.spec.name);
    });
    document.getElementById("dbg-reset").addEventListener("click", function () {
      var cur = getActiveCockpit();
      if (!cur) return;
      cur.ctrl.resetEyeConfig();
      renderDebugPanel();
      if (cur.ctx && cur.ctx.showToast) cur.ctx.showToast("CABINA RESTAURADA POR DEFECTO");
    });
  }

  function toggleDebug() {
    debugOpen = !debugOpen;
    if (!debugEl) {
      debugEl = document.createElement("div");
      debugEl.id = "cmr-cockpit-debug-panel";
      document.body.appendChild(debugEl);
    }
    debugEl.classList.toggle("hidden", !debugOpen);
    if (debugOpen) {
      // Cambiar automáticamente a cámara CABINA (1P) si no estaba activa
      var ctx = window.CMR.Engine ? window.CMR.Engine.getContext() : null;
      if (ctx && ctx.camRig && ctx.camRig.getMode().id !== "cockpit") {
        if (ctx.camRig.setModeById) ctx.camRig.setModeById("cockpit");
      }
      renderDebugPanel();
    }
  }

  // Atajos en vivo del Debug de Cabina: F4 abre/cierra; Shift + WASD / Flechas mueve DriverEye!
  window.addEventListener("keydown", function (e) {
    if (e.code === "F4" && !e.repeat) {
      e.preventDefault();
      toggleDebug();
      return;
    }
    if (!debugOpen || !e.shiftKey) return;
    var cur = getActiveCockpit();
    if (!cur) return;
    var ec = cur.ctrl.getEyeConfig();
    var step = 0.015;
    var changed = false;

    if (e.code === "KeyW")      { ec.z += step; changed = true; }
    else if (e.code === "KeyS") { ec.z -= step; changed = true; }
    else if (e.code === "KeyA") { ec.x += step; changed = true; }
    else if (e.code === "KeyD") { ec.x -= step; changed = true; }
    else if (e.code === "ArrowUp")    { ec.y += step; changed = true; }
    else if (e.code === "ArrowDown")  { ec.y -= step; changed = true; }
    else if (e.code === "ArrowLeft")  { ec.pitchDeg += 0.5; changed = true; }
    else if (e.code === "ArrowRight") { ec.pitchDeg -= 0.5; changed = true; }

    if (changed) {
      e.preventDefault();
      cur.ctrl.setEyeConfig(ec);
      renderDebugPanel();
      console.log("[DriverEye " + cur.spec.id + "]", formatSnippet(cur.spec.id, ec));
    }
  });

  window.CMR.Events.on("engine:ready", function () {
    injectDebugStyles();
    /* Botón DEBUG CABINA removido del HUD (v4.2) — integrado en 07 CONFIG -> 02 CONDUCCIÓN y atajo [F4] */
  });

  window.CMR.Events.on("vehicle:changed", function () {
    if (debugOpen) renderDebugPanel();
  });

  window.CMR.CockpitsHD = {
    build: buildCockpit,
    toggleDebug: toggleDebug,
    isDebugOpen: function () { return debugOpen; },
    getActiveEyeInfo: function () {
      var info = getActiveCockpit();
      if (!info) return null;
      var ec = info.ctrl.getEyeConfig();
      var carId = info.spec ? info.spec.id : "car";
      return { carId: carId, carName: info.spec ? info.spec.name : carId, eye: ec, snippet: formatSnippet(carId, ec) };
    },
    setActiveEyeProp: function (prop, val) {
      var info = getActiveCockpit();
      if (!info) return null;
      var ec = info.ctrl.getEyeConfig();
      ec[prop] = val;
      info.ctrl.setEyeConfig(ec);
      if (debugOpen) renderDebugPanel();
      return { eye: ec, snippet: formatSnippet(info.spec ? info.spec.id : "car", ec) };
    },
    saveActiveEye: function () {
      var info = getActiveCockpit();
      if (!info) return false;
      info.ctrl.saveEyeConfig();
      if (info.ctx && info.ctx.showToast) info.ctx.showToast("POSICIÓN DE CABINA GUARDADA PARA " + info.spec.name);
      return true;
    },
    resetActiveEye: function () {
      var info = getActiveCockpit();
      if (!info) return false;
      info.ctrl.resetEyeConfig();
      if (debugOpen) renderDebugPanel();
      if (info.ctx && info.ctx.showToast) info.ctx.showToast("CABINA RESTAURADA POR DEFECTO");
      return true;
    },
    copyActiveEye: function () {
      var info = getActiveCockpit();
      if (!info) return "";
      var ec = info.ctrl.getEyeConfig();
      var txt = formatSnippet(info.spec ? info.spec.id : "car", ec);
      console.log("%c[STAGEMETRY CABINA] " + (info.spec ? info.spec.name : "") + " ->\n" + txt, "color:#c81e1e;font-weight:bold;font-size:12px;");
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
      }
      if (info.ctx && info.ctx.showToast) info.ctx.showToast("COORDENADAS DE CABINA COPIADAS");
      return txt;
    },
    getConfig: function (id) { return COCKPIT_CONFIGS[id] || COCKPIT_CONFIGS.focus_rs_wrc_04; }
  };
})();
