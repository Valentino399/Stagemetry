/* ==========================================================
   STAGEMETRY v6.0 — Official Game Credits & Music Attribution
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\x22/g, "&quot;");
  }

  function renderMusicSection() {
    var mc = window.CMR.MusicCredits;
    var tracks = (mc && mc.getAll) ? mc.getAll() : [];
    var notice = (mc && mc.licenseNotice) ? mc.licenseNotice : "";
    var rows = "";
    for (var i = 0; i < tracks.length; i++) {
      var t = tracks[i];
      var linkHtml = t.sourceUrl
        ? '<a class="crd-link" href="' + esc(t.sourceUrl) + '" target="_blank" rel="noopener noreferrer">ESCUCHAR EN ' + esc(t.sourceLabel || "FUENTE").toUpperCase() + ' &#8599;</a>'
        : '<span class="crd-link disabled">ENLACE NO DISPONIBLE</span>';
      rows += [
        '<div class="crd-track">',
        '  <div class="crd-track-num">TRACK ' + esc(t.number || (i + 1 < 10 ? "0" : "") + (i + 1)) + '</div>',
        '  <div class="crd-track-info">',
        '    <strong>' + esc(t.title) + '</strong>',
        '    <span class="crd-track-artist">' + esc(t.artist) + '</span>',
        '    <small class="crd-track-attr">' + esc(t.attribution || "") + '</small>',
        '  </div>',
        '  <div class="crd-track-act">' + linkHtml + '</div>',
        '</div>'
      ].join("\n");
    }
    return [
      '<section class="crd-music">',
      '  <div class="crd-section-rule"><span>MUSIC CREDITS</span></div>',
      '  <div class="crd-track-list">' + rows + '</div>',
      (notice ? '  <p class="crd-license-note">' + esc(notice) + '</p>' : ''),
      '</section>'
    ].join("\n");
  }

  var SPECIAL_THANKS = [
    {
      id: "santino_rossi",
      name: "SANTINO ROSSI",
      role: "PILOTO · AGRADECIMIENTO Y APOYO AL PROYECTO",
      note: "Agradecimiento especial por su apoyo a Stagemetry y la colaboración con su vehículo oficial (Lumière C3 Rally2)."
    }
  ];

  function renderSpecialThanksSection() {
    var rows = "";
    for (var i = 0; i < SPECIAL_THANKS.length; i++) {
      var st = SPECIAL_THANKS[i];
      rows += [
        '<div class="crd-thanks-card">',
        '  <div class="crd-thanks-meta">',
        '    <span>' + esc(st.role) + '</span>',
        '    <strong>' + esc(st.name) + '</strong>',
        '    <p>' + esc(st.note) + '</p>',
        '  </div>',
        '</div>'
      ].join("\n");
    }
    return [
      '<section class="crd-thanks">',
      '  <div class="crd-section-rule"><span>SPECIAL THANKS &amp; SUPPORT</span></div>',
      '  <div class="crd-thanks-list">' + rows + '</div>',
      '</section>'
    ].join("\n");
  }

  function renderCreditsScreen(isInline) {
    return [
      '<div class="crd-screen' + (isInline ? ' inline' : '') + '">',
      '  <div class="crd-grid-deco" aria-hidden="true"></div>',
      '  <div class="crd-inner">',
      '    <header class="crd-hero">',
      '      <div class="crd-badge">OFFICIAL CREDITS · v' + esc((window.CMR && window.CMR.version) || "6.2.13") + '</div>',
      '      <h1 class="crd-title"><img class="crd-title-logo" src="assets/logo-wordmark-v3.svg" alt="STAGEMETRY" width="916" height="276" draggable="false" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27inline\x27;" /><span class="crd-title-fb" style="display:none">STAGE<span>METRY</span></span></h1>',
      '      <div class="crd-bar" aria-hidden="true"><i></i><b></b></div>',
      '    </header>',
      '    <div class="crd-roles">',
      '      <div class="crd-role crd-anim-1"><span>CREATED &amp; DEVELOPED BY</span><strong>VALENTINO LORENTI</strong></div>',
      '      <div class="crd-role crd-anim-2"><span>GAME DESIGN</span><strong>VALENTINO LORENTI</strong></div>',
      '      <div class="crd-role crd-anim-3"><span>PROGRAMMING &amp; DEVELOPMENT</span><strong>VALENTINO LORENTI</strong></div>',
      '      <div class="crd-role crd-anim-4"><span>VISUAL DIRECTION</span><strong>STAGEMETRY</strong></div>',
      '    </div>',
      '    ' + renderSpecialThanksSection(),
      '    ' + renderMusicSection(),
      '    <footer class="crd-foot">',
      '      <span>STAGEMETRY // CAREER EDITION</span>',
      (!isInline ? '      <button type="button" class="cr6-btn" data-go-sec="home">&#8592; VOLVER AL HUB</button>' : ''),
      '    </footer>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  window.CMR.CreditsUI = {
    render: renderCreditsScreen,
    renderSpecialThanksSection: renderSpecialThanksSection,
    renderMusicSection: renderMusicSection
  };
})();
