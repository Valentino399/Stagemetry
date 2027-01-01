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

  // v6.2.34 — Donaciones y apoyo voluntario (solo dentro del juego).
  // Para activar Ualá en pesos, completá `ualaAlias` (ej. "stagemetry.dev").
  var SUPPORT_CONFIG = {
    paypalUrl: "https://www.paypal.com/ncp/payment/AWHKQPKLF7MMY",
    ualaAlias: "Stagemetry.game",
    ualaHolder: "Valentino Lorenti"
  };

  var HEART_SVG = '<svg class="sm-sup-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
  var PAYPAL_SVG = '<svg class="crd-sup-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.08 20.5H4.4a.65.65 0 0 1-.64-.76l2.43-15.4A1 1 0 0 1 7.18 3.5h5.84c2.88 0 4.65 1.38 4.24 4.02-.45 2.91-2.42 4.48-5.48 4.48H9.52l-1.15 7.36a.65.65 0 0 1-.64.56h-.65zm4.1-11.2h1.68c1.58 0 2.54-.72 2.77-2.2.2-1.26-.52-1.88-1.95-1.88H9.88l-.64 4.08h1.94zm5.92 1.38c1.72.44 2.58 1.62 2.24 3.78-.42 2.66-2.24 4.04-5.02 4.04h-1.84l-.72 4.55a.55.55 0 0 1-.54.45H9.1a.45.45 0 0 1-.44-.52l.82-5.18h2.52c2.82 0 4.78-1.48 5.26-4.46.12-.74.08-1.44-.16-2.66z"/></svg>';
  var BANK_SVG = '<svg class="crd-sup-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10l9-6 9 6"/><path d="M4 10h16"/><path d="M6 10v8"/><path d="M10 10v8"/><path d="M14 10v8"/><path d="M18 10v8"/><path d="M3 20h18"/></svg>';

  function renderSupportButton(extraClass, labelText, idAttr) {
    if (!SUPPORT_CONFIG.paypalUrl && !SUPPORT_CONFIG.ualaAlias) return "";
    var cls = "sm-sup-btn" + (extraClass ? (" " + esc(extraClass)) : "");
    var idPart = idAttr ? (' id="' + esc(idAttr) + '"') : '';
    var lbl = labelText ? esc(labelText) : "DONACIONES";
    return '<button type="button" class="' + cls + '"' + idPart + ' data-go-sec="support" aria-label="Donaciones y apoyo a Stagemetry">' + HEART_SVG + '<span>' + lbl + '</span></button>';
  }

  function renderAliasChip(extraClass) {
    if (!SUPPORT_CONFIG.ualaAlias) return "";
    var cls = "sm-alias-chip" + (extraClass ? (" " + esc(extraClass)) : "");
    var alias = esc(SUPPORT_CONFIG.ualaAlias);
    return '<button type="button" class="' + cls + '" data-copy-alias="' + alias + '" title="Copiar alias Ual\u00e1: ' + alias + '" aria-label="Copiar alias Ual\u00e1 ' + alias + '"><span class="sm-alias-k">UAL\u00c1</span><code class="sm-alias-v">' + alias + '</code><span class="sm-alias-act" data-copy-label="1">COPIAR</span></button>';
  }

  function renderSupportSection(hideRule) {
    var cards = [];
    if (SUPPORT_CONFIG.paypalUrl) {
      cards.push([
        '<div class="crd-sup-card is-paypal">',
        '  <div class="crd-sup-head">',
        '    <span class="crd-sup-icon">' + PAYPAL_SVG + '</span>',
        '    <div class="crd-sup-meta">',
        '      <span>INTERNACIONAL · USD</span>',
        '      <strong>PAYPAL</strong>',
        '    </div>',
        '  </div>',
        '  <p class="crd-sup-desc">Aporte con monto libre y seguro a través de PayPal. Se abre en una pestaña nueva.</p>',
        '  <div class="crd-sup-act">',
        '    <a class="crd-sup-cta is-paypal" href="' + esc(SUPPORT_CONFIG.paypalUrl) + '" target="_blank" rel="noopener noreferrer">DONAR CON PAYPAL &#8599;</a>',
        '  </div>',
        '</div>'
      ].join("\n"));
    }
    if (SUPPORT_CONFIG.ualaAlias) {
      cards.push([
        '<div class="crd-sup-card is-uala">',
        '  <div class="crd-sup-head">',
        '    <span class="crd-sup-icon">' + BANK_SVG + '</span>',
        '    <div class="crd-sup-meta">',
        '      <span>ARGENTINA · TRANSFERENCIA ARS</span>',
        '      <strong>UALÁ</strong>',
        '    </div>',
        '  </div>',
        '  <p class="crd-sup-desc">Transferencia directa en pesos desde cualquier banco o billetera.' + (SUPPORT_CONFIG.ualaHolder ? (' Titular: <b>' + esc(SUPPORT_CONFIG.ualaHolder) + '</b>.') : '') + '</p>',
        '  <div class="crd-alias-box">',
        '    <div class="crd-alias-meta"><small>ALIAS CVU</small><code>' + esc(SUPPORT_CONFIG.ualaAlias) + '</code></div>',
        '    <button type="button" class="crd-copy-btn" data-copy-alias="' + esc(SUPPORT_CONFIG.ualaAlias) + '">COPIAR</button>',
        '  </div>',
        '</div>'
      ].join("\n"));
    }
    if (!cards.length) return "";
    var gridCls = "crd-sup-grid" + (cards.length === 1 ? " is-single" : "");
    return [
      '<section class="crd-support">',
      (!hideRule ? '  <div class="crd-section-rule"><span>APOYAR EL PROYECTO · DONACIONES</span></div>' : ''),
      '  <p class="crd-sup-lead">Stagemetry es un proyecto indie 100 % gratuito y sin descargas. Si te gusta jugarlo, podés dar una mano de forma voluntaria para bancar el dominio, las mejoras y las próximas actualizaciones.</p>',
      '  <div class="' + gridCls + '">' + cards.join("\n") + '</div>',
      '  <p class="crd-sup-note">El apoyo es totalmente opcional. Todo el contenido del juego sigue siendo gratuito.</p>',
      '</section>'
    ].join("\n");
  }

  function renderSupportScreen(isInline) {
    return [
      '<div class="crd-screen crd-support-screen' + (isInline ? ' inline' : '') + '">',
      '  <div class="crd-grid-deco" aria-hidden="true"></div>',
      '  <div class="crd-inner">',
      '    <header class="crd-hero crd-hero-compact">',
      '      <div class="crd-badge">APOYO VOLUNTARIO · STAGEMETRY</div>',
      '      <h1 class="crd-sup-title">DONACIONES</h1>',
      '      <div class="crd-bar" aria-hidden="true"><i></i><b></b></div>',
      '    </header>',
      '    ' + renderSupportSection(true),
      '    <footer class="crd-foot crd-foot-wrap">',
      '      <span>GRACIAS POR BANCAR EL PROYECTO</span>',
      '      <div class="crd-foot-acts">',
      (!isInline ? '        <button type="button" class="cr6-btn" data-go-sec="credits">VER CRÉDITOS</button>' : ''),
      (!isInline ? '        <button type="button" class="cr6-btn" data-go-sec="home">&#8592; VOLVER AL HUB</button>' : ''),
      '      </div>',
      '    </footer>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderCreditsScreen(isInline) {
    return [
      '<div class="crd-screen' + (isInline ? ' inline' : '') + '">',
      '  <div class="crd-grid-deco" aria-hidden="true"></div>',
      '  <div class="crd-inner">',
      '    <header class="crd-hero">',
      '      <div class="crd-badge">OFFICIAL CREDITS · v' + esc((window.CMR && window.CMR.version) || "6.2.40") + '</div>',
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
      '    ' + renderSupportSection(false),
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
    SUPPORT_CONFIG: SUPPORT_CONFIG,
    render: renderCreditsScreen,
    renderSupportSection: renderSupportSection,
    renderSupportScreen: renderSupportScreen,
    renderSupportButton: renderSupportButton,
    renderAliasChip: renderAliasChip,
    renderSponsorsSection: renderSponsorsSection,
    renderSpecialThanksSection: renderSpecialThanksSection,
    renderSocialSection: renderSocialSection,
    renderSocialIcons: renderSocialIcons,
    renderMusicSection: renderMusicSection
  };
})();
