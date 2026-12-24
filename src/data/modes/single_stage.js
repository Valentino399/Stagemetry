/* ==========================================================
   01_MODOS_DE_JUEGO / etapa_individual.js
   Configuración de selección rápida de tramo y clima libre
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerGameMode("quickStage", {
    nombre: "Etapa Individual",
    permitirCualquierClima: true,
    permitirCualquierAuto: true,
    reparacionAutomaticaAlReiniciar: true,
    climasDisponibles: ["day", "sunset", "overcast", "rain", "snowfall", "night"]
  });
}
