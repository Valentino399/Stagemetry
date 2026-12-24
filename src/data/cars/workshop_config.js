/* ==========================================================
   02_GARAJE_Y_AUTOS / configuracion_taller.js
   Presets recomendados de suspensión, caja, frenos y neumáticos
   ========================================================== */
if (window.CMR && window.CMR.Registry) {
  window.CMR.Registry.registerWorkshopConfig({
    presetsPorSuperficie: {
      gravel: { altura: 0.65, rigidezSuspension: 0.42, relacionCaja: 0.48, repartoFreno: 0.54, neumatico: "Grava Media" },
      tarmac: { altura: 0.25, rigidezSuspension: 0.85, relacionCaja: 0.62, repartoFreno: 0.60, neumatico: "Slick Asfalto" },
      snow:   { altura: 0.72, rigidezSuspension: 0.36, relacionCaja: 0.44, repartoFreno: 0.50, neumatico: "Clavos Nieve" },
      ice:    { altura: 0.55, rigidezSuspension: 0.48, relacionCaja: 0.46, repartoFreno: 0.52, neumatico: "Mixto Hielo/Clavos" }
    }
  });
}
