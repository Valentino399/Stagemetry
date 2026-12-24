/* ==========================================================
   01_MODOS_DE_JUEGO / campeonato_mundial.js
   Calendario internacional y sistema de puntuación WRC
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerGameMode("championship", {
    nombre: "Campeonato Mundial de Rally",
    puntosPorPosicion: [10, 8, 6, 5, 4, 3, 2, 1],
    calendario: [
      { ronda: 1, pais: "monaco",    nombre: "Rally de Riviera Alpina",     tramos: ["mc_ss1", "mc_ss2"] },
      { ronda: 2, pais: "sweden",    nombre: "Rally de Suecia",        tramos: ["se_ss1", "se_ss2"] },
      { ronda: 3, pais: "argentina", nombre: "Rally de Argentina",     tramos: ["ar_ss1", "ar_ss2"] },
      { ronda: 4, pais: "finland",   nombre: "Rally de Finlandia",     tramos: ["fi_ss1", "fi_ss2"] },
      { ronda: 5, pais: "spain",     nombre: "Rally de Cataluña",    tramos: ["es_ss1", "es_ss2"] }
    ]
  });
}
