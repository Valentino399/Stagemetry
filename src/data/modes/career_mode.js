/* ==========================================================
   01_MODOS_DE_JUEGO / modo_carrera.js
   STAGEMETRY v6.0 — Definición de las 7 etapas del World Tour
   (Conectado directamente con `js/game/career.js`)
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerGameMode("career", {
    nombre: "Stagemetry World Tour",
    version: "6.0",
    niveles: [
      { id: "tour_1", titulo: "Etapa 1 — Rally School", req: null, premioSC: 8500 },
      { id: "tour_2", titulo: "Etapa 2 — Club Championship", req: "Licencia C", premioSC: 16000 },
      { id: "tour_3", titulo: "Etapa 3 — National Championship", req: "Licencia B", premioSC: 28000 },
      { id: "tour_4", titulo: "Etapa 4 — Continental Series", req: "Licencia A", premioSC: 42000 },
      { id: "tour_5", titulo: "Etapa 5 — World Rally Championship", req: "Continental Series", premioSC: 62000, premioAutoId: "valois_t16_evo2" },
      { id: "tour_6", titulo: "Etapa 6 — Stagemetry Masters", req: "Licencia S + WRC", premioSC: 85000, premioAutoId: "nordwerk_s1_e2" },
      { id: "tour_7", titulo: "Etapa 7 — Circuit Championship", req: "Licencia A", premioSC: 95000, premioAutoId: "akira_gr10_lmh" }
    ]
  });
}
