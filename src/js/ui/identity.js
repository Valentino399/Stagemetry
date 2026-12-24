/* ==========================================================
   STAGEMETRY v5.0 — Identidad visual en ejecución
   - Marca el país del tramo cargado en <html data-country="...">
     (lo usa styles/identity.css para la banda de tres franjas).
   - Convierte el rótulo del HUD "AR // SS1 // NOMBRE" en placa SS + nombre.
   - Calcula --hud-s para que el HUD escale con la ventana.
   Módulo opcional: si falla, el juego sigue con el HUD original.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var BASE_W = 1600, BASE_H = 900, MIN_S = 0.62, MAX_S = 1.2;

  function computeHudScale(w, h) {
    var s = Math.min(w / BASE_W, h / BASE_H);
    if (!isFinite(s) || s <= 0) s = 1;
    return Math.max(MIN_S, Math.min(MAX_S, Math.round(s * 100) / 100));
  }

  function fitHud() {
    var s = computeHudScale(window.innerWidth, window.innerHeight);
    document.documentElement.style.setProperty("--hud-s", String(s));
    return s;
  }

  function escapeHtml(t) {
    return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  // "AR // SS1" -> { flag: "AR", ss: "SS1" }
  function parseStageCode(code) {
    var parts = String(code || "").split("//");
    var ss = (parts[1] || parts[0] || "").replace(/\s+/g, "");
    return { flag: (parts.length > 1 ? parts[0] : "").replace(/\s+/g, ""), ss: ss };
  }

  function applyStage(payload) {
    var def = payload && payload.stageDef;
    var root = document.documentElement;
    if (!def) { root.removeAttribute("data-country"); return; }
    if (def.country) root.setAttribute("data-country", def.country);
    var lbl = document.getElementById("hud-stage-label");
    if (lbl && def.code && def.name) {
      var c = parseStageCode(def.code);
      lbl.innerHTML = '<span class="cr-ss-plate">' + escapeHtml(c.ss) + '</span><span>' + escapeHtml(def.name) + '</span>';
    }
  }

  window.CMR.IdentityV5 = {
    computeHudScale: computeHudScale,
    parseStageCode: parseStageCode,
    fitHud: fitHud
  };

  if (window.CMR.Events) {
    window.CMR.Events.on("engine:ready", function () {
      fitHud();
      window.addEventListener("resize", fitHud);
    });
    window.CMR.Events.on("stage:loaded", applyStage);
  }
})();
