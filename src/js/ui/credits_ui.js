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

  var OFFICIAL_SPONSORS = [
    {
      id: "kamikaze_drift_team",
      name: "KAMIKAZE DRIFT TEAM",
      tag: "KDT",
      role: "PATROCINADOR OFICIAL · DRIFT & MOTORSPORT",
      note: "Patrocinador oficial de Stagemetry. Seguí al equipo y sus proyectos en Instagram.",
      url: "https://www.instagram.com/kamikazedriftteam?lqvp=MTI2cHp1dDdrOXA3cQ==",
      linkLabel: "VER EN INSTAGRAM"
    }
  ];

  function renderSponsorsSection() {
    var rows = "";
    for (var i = 0; i < OFFICIAL_SPONSORS.length; i++) {
      var sp = OFFICIAL_SPONSORS[i];
      var actHtml = sp.url
        ? '<a class="crd-link crd-link-sponsor" href="' + esc(sp.url) + '" target="_blank" rel="noopener noreferrer">' + esc(sp.linkLabel || "VISITAR") + ' &#8599;</a>'
        : '';
      rows += [
        '<div class="crd-sponsor-card">',
        '  <div class="crd-sponsor-mark" aria-hidden="true">' + esc(sp.tag || "SP") + '</div>',
        '  <div class="crd-sponsor-meta">',
        '    <span>' + esc(sp.role) + '</span>',
        '    <strong>' + esc(sp.name) + '</strong>',
        '    <p>' + esc(sp.note) + '</p>',
        '  </div>',
        (actHtml ? '  <div class="crd-sponsor-act">' + actHtml + '</div>' : ''),
        '</div>'
      ].join("\n");
    }
    return [
      '<section class="crd-sponsors">',
      '  <div class="crd-section-rule"><span>OFFICIAL PARTNERS &amp; SPONSORS</span></div>',
      '  <div class="crd-sponsor-list">' + rows + '</div>',
      '</section>'
    ].join("\n");
  }

  var SPECIAL_THANKS = [
    {
      id: "santino_rossi",
      name: "SANTINO ROSSI",
      role: "PILOTO · AGRADECIMIENTO Y APOYO AL PROYECTO",
      note: "Agradecimiento especial por su apoyo a Stagemetry y la colaboración con su vehículo oficial (Lumière C3 Rally2).",
      accent: "purple"
    },
    {
      id: "stgarage",
      name: "STGARAGE",
      role: "COLABORADOR · AGRADECIMIENTO Y APOYO AL PROYECTO",
      note: "Agradecimiento especial por su apoyo a Stagemetry y la colaboración con su vehículo (Akira A70 Kurokaze Turbo | StGarage).",
      accent: "bronze"
    },
    {
      id: "larvadrift",
      name: "LARVADRIFT",
      role: "COLABORADOR · AGRADECIMIENTO Y APOYO AL PROYECTO",
      note: "Agradecimiento especial por su apoyo a Stagemetry y la colaboración con su vehículo oficial de drift (Bavaria E36 Drift | LarvaDrift).",
      accent: "lime"
    }
  ];

  function renderSpecialThanksSection() {
    var rows = "";
    for (var i = 0; i < SPECIAL_THANKS.length; i++) {
      var st = SPECIAL_THANKS[i];
      var cls = "crd-thanks-card" + (st.accent ? (" accent-" + esc(st.accent)) : "");
      var linkHtml = st.url
        ? '<div class="crd-thanks-act"><a class="crd-link" href="' + esc(st.url) + '" target="_blank" rel="noopener noreferrer">' + esc(st.linkLabel || "VISITAR") + ' &#8599;</a></div>'
        : '';
      rows += [
        '<div class="' + cls + '">',
        '  <div class="crd-thanks-meta">',
        '    <span>' + esc(st.role) + '</span>',
        '    <strong>' + esc(st.name) + '</strong>',
        '    <p>' + esc(st.note) + '</p>',
        '  </div>',
        linkHtml,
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

  var SOCIAL_LINKS = [
    {
      id: "instagram",
      name: "Instagram",
      handle: "@stagemetry",
      url: "https://www.instagram.com/stagemetry",
      svg: '<svg class="sm-soc-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/></svg>'
    },
    {
      id: "youtube",
      name: "YouTube",
      handle: "Stagemetry",
      url: "https://www.youtube.com/channel/UCt9pGzJF7-kA-BOB1zOo46g",
      svg: '<svg class="sm-soc-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.0 6.8a2.9 2.9 0 0 0-2.05-2.05C19.12 4.25 12 4.25 12 4.25s-7.12 0-8.95.5A2.9 2.9 0 0 0 1.0 6.8 30.2 30.2 0 0 0 .5 12a30.2 30.2 0 0 0 .5 5.2 2.9 2.9 0 0 0 2.05 2.05c1.83.5 8.95.5 8.95.5s7.12 0 8.95-.5A2.9 2.9 0 0 0 23.0 17.2a30.2 30.2 0 0 0 .5-5.2 30.2 30.2 0 0 0-.5-5.2zM9.75 15.3V8.7L15.6 12l-5.85 3.3z"/></svg>'
    },
    {
      id: "tiktok",
      name: "TikTok",
      handle: "@stagemetry",
      url: "https://www.tiktok.com/@stagemetry",
      svg: '<svg class="sm-soc-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V8.94a6.33 6.33 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15.2a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.33a8.16 8.16 0 0 0 4.77 1.52V6.4a4.85 4.85 0 0 1-1.01.29z"/></svg>'
    }
  ];

  function renderSocialIcons(extraClass, label) {
    var btns = "";
    for (var i = 0; i < SOCIAL_LINKS.length; i++) {
      var s = SOCIAL_LINKS[i];
      btns += '<a class="sm-soc-btn is-' + esc(s.id) + '" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Stagemetry en ' + esc(s.name) + '" title="' + esc(s.name) + ' · ' + esc(s.handle) + '">' + s.svg + '</a>';
    }
    var cls = "sm-soc-bar" + (extraClass ? (" " + esc(extraClass)) : "");
    var lbl = label ? ('<span class="sm-soc-lbl">' + esc(label) + '</span>') : '';
    return '<div class="' + cls + '">' + lbl + '<div class="sm-soc-btns">' + btns + '</div></div>';
  }

  function renderSocialSection() {
    var cards = "";
    for (var i = 0; i < SOCIAL_LINKS.length; i++) {
      var s = SOCIAL_LINKS[i];
      cards += [
        '<a class="crd-soc-card is-' + esc(s.id) + '" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" aria-label="Seguir a Stagemetry en ' + esc(s.name) + '">',
        '  <span class="crd-soc-icon">' + s.svg + '</span>',
        '  <span class="crd-soc-meta">',
        '    <strong>' + esc(s.name.toUpperCase()) + '</strong>',
        '    <small>' + esc(s.handle) + '</small>',
        '  </span>',
        '  <span class="crd-soc-arr" aria-hidden="true">&#8599;</span>',
        '</a>'
      ].join("\n");
    }
    return [
      '<section class="crd-socials">',
      '  <div class="crd-section-rule"><span>FOLLOW STAGEMETRY</span></div>',
      '  <div class="crd-soc-grid">' + cards + '</div>',
      '</section>'
    ].join("\n");
  }

  function renderCreditsScreen(isInline) {
    return [
      '<div class="crd-screen' + (isInline ? ' inline' : '') + '">',
      '  <div class="crd-grid-deco" aria-hidden="true"></div>',
      '  <div class="crd-inner">',
      '    <header class="crd-hero">',
      '      <div class="crd-badge">OFFICIAL CREDITS · v' + esc((window.CMR && window.CMR.version) || "6.2.26") + '</div>',
      '      <h1 class="crd-title"><img class="crd-title-logo" src="assets/logo-wordmark-v3.svg" alt="STAGEMETRY" width="916" height="276" draggable="false" onerror="this.style.display=\x27none\x27;if(this.nextElementSibling)this.nextElementSibling.style.display=\x27inline\x27;" /><span class="crd-title-fb" style="display:none">STAGE<span>METRY</span></span></h1>',
      '      <div class="crd-bar" aria-hidden="true"><i></i><b></b></div>',
      '    </header>',
      '    <div class="crd-roles">',
      '      <div class="crd-role crd-anim-1"><span>CREATED &amp; DEVELOPED BY</span><strong>VALENTINO LORENTI</strong></div>',
      '      <div class="crd-role crd-anim-2"><span>GAME DESIGN</span><strong>VALENTINO LORENTI</strong></div>',
      '      <div class="crd-role crd-anim-3"><span>PROGRAMMING &amp; DEVELOPMENT</span><strong>VALENTINO LORENTI</strong></div>',
      '      <div class="crd-role crd-anim-4"><span>VISUAL DIRECTION</span><strong>STAGEMETRY</strong></div>',
      '    </div>',
      '    ' + renderSponsorsSection(),
      '    ' + renderSpecialThanksSection(),
      '    ' + renderSocialSection(),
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
    renderSponsorsSection: renderSponsorsSection,
    renderSpecialThanksSection: renderSpecialThanksSection,
    renderSocialSection: renderSocialSection,
    renderSocialIcons: renderSocialIcons,
    renderMusicSection: renderMusicSection
  };
})();
