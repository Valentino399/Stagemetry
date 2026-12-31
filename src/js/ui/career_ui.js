/* ==========================================================
   STAGEMETRY v6.0 — CAREER EDITION
   Interfaz del Hub Principal, World Tour, Concesionario,
   Circuitos, Centro de Licencias y Perfil del Piloto
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var dealerCat = "all";
  var dealerSearch = "";
  var dealerSort = "price_asc";
  var activeLicenseTab = "C";
  var selectedTourId = "tour_1";
  var toastEl = null;
  var toastTimer = null;

  function C() { return window.CMR.Career; }
  function GS() { return window.CMR.GarageStats; }
  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function fmtTime(sec) {
    if (typeof sec !== "number" || !isFinite(sec)) return "--:--.--";
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60), cs = Math.floor((sec - Math.floor(sec)) * 100);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s + "." + (cs < 10 ? "0" : "") + cs;
  }

  function notify(title, sub, tone) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.id = "cr6-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.className = "cr6-toast " + (tone || "ok") + " show";
    toastEl.innerHTML = '<strong>' + esc(title) + '</strong>' + (sub ? '<span>' + esc(sub) + '</span>' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (toastEl) toastEl.classList.remove("show");
    }, 3400);
  }

  function showPurchaseBanner(spec, price) {
    var old = document.getElementById("cr6-buy-modal");
    if (old) old.remove();
    var el = document.createElement("div");
    el.id = "cr6-buy-modal";
    el.className = "cr6-buy-modal";
    el.innerHTML = [
      '<div class="cr6-buy-card">',
      '  <div class="cr6-buy-kicker">ADQUISICIÓN CONFIRMADA</div>',
      '  <h2>' + esc(spec ? spec.name : "NUEVO VEHÍCULO") + '</h2>',
      '  <p>Incorporado a tu garaje personal por <strong>' + C().formatSC(price) + '</strong>.</p>',
      '  <div class="cr6-buy-actions">',
      '    <button class="cr6-btn accent" id="cr6-buy-equip">EQUIPAR AHORA</button>',
      '    <button class="cr6-btn" id="cr6-buy-ok">SEGUIR EXPLORANDO</button>',
      '  </div>',
      '</div>'
    ].join("\n");
    document.body.appendChild(el);
    document.getElementById("cr6-buy-ok").onclick = function () { el.remove(); };
    document.getElementById("cr6-buy-equip").onclick = function () {
      if (spec && spec.id && window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) {
        window.CMR.GarageSetup.selectCar(spec.id);
      }
      el.remove();
      if (window.CMR.Menus && window.CMR.Menus.refreshMain) window.CMR.Menus.refreshMain();
      if (window.CMR.GarageSetup && window.CMR.GarageSetup.isOpen && window.CMR.GarageSetup.isOpen()) {
        window.CMR.GarageSetup.open("showroom", (spec && spec.id) ? spec.id : null, { preserveReturn: true });
      }
    };
  }

  // Bloque compacto de estado integrado dentro de la única barra superior (SC · LIC · LVL + SAVED)
  function renderCompactStatus() {
    var cr = C();
    if (!cr) return "";
    var p = cr.getProfile();
    var lvl = cr.getLevelInfo();
    var pct = Math.max(0, Math.min(100, Math.round((lvl.currentXP / Math.max(1, lvl.nextXP)) * 100)));
    var licShort = p.license === "ROOKIE" ? "INI" : ("LIC " + p.license);
    var smSt = (window.CMR.SaveManager && window.CMR.SaveManager.getStatus) ? window.CMR.SaveManager.getStatus().status : "SAVED";
    return [
      '<div class="cr6-top-status">',
      '  <button type="button" class="cr6-stat-pill" data-go-sec="profile" title="Abrir Perfil · ' + esc(p.driverName) + '">',
      '    <span class="cr6-sp-sc">' + cr.formatSC(p.credits) + '</span>',
      '    <i class="cr6-sp-sep"></i>',
      '    <span class="cr6-sp-lic lic-' + esc(p.license) + '">' + esc(licShort) + '</span>',
      '    <i class="cr6-sp-sep"></i>',
      '    <span class="cr6-sp-lvl">LVL ' + lvl.level + '</span>',
      '    <span class="cr6-sp-xp" aria-hidden="true"><b style="width:' + pct + '%"></b></span>',
      '  </button>',
      '  <button type="button" class="cr6-save-chip ' + smSt.toLowerCase() + '" data-cr6-save-badge id="cr6-hud-save" title="Guardar / Cargar partida [F10]">' + smSt + '</button>',
      '</div>'
    ].join("\n");
  }

  // Alias retrocompatible (vacío porque la segunda barra se fusionó en la cabecera única)
  function renderTopHudBar() { return ""; }

  // Sub-barra contextual según la sección activa (nunca se muestra en Inicio)
  function renderSubBar(sec) {
    var cr = C();
    if (!cr || sec === "home") return "";
    var raceSecs = ["world_tour", "quick", "world_circuits", "championship", "events", "licenses", "timetrial", "split_screen"];
    var profSecs = ["profile", "records", "savedata"];
    var items = null;
    var showModeSwitch = false;

    if (raceSecs.indexOf(sec) >= 0) {
      items = [
        ["world_tour",     "World Tour"],
        ["quick",          "Rally"],
        ["world_circuits", "Circuitos"],
        ["championship",   "Copas"],
        ["events",         "Eventos"],
        ["licenses",       "Licencias"],
        ["timetrial",      "Contrarreloj"],
        ["split_screen",   "2P Local"]
      ];
      showModeSwitch = (sec !== "split_screen");
    } else if (sec === "dealership") {
      items = [
        ["vehicles",   "Mis Autos"],
        ["dealership", "Concesionario"],
        ["workshop",   "Taller"]
      ];
    } else if (profSecs.indexOf(sec) >= 0) {
      items = [
        ["profile",  "Resumen"],
        ["records",  "Récords"],
        ["licenses", "Licencias"],
        ["savedata", "Save Data"]
      ];
    } else {
      return "";
    }

    var tabsHtml = "";
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      tabsHtml += '<button type="button" class="cr6-subtab' + (sec === it[0] ? ' active' : '') + '" data-go-sec="' + it[0] + '">' + it[1] + '</button>';
    }
    var rightHtml = "";
    if (showModeSwitch) {
      var isCar = cr.isCareerMode();
      rightHtml = '<div class="cr6-subbar-r">' +
        '<div class="cr6-mode-switch" role="group" aria-label="Modo de juego">' +
          '<button type="button" class="' + (isCar ? 'active' : '') + '" data-cr6-mode="career">CARRERA</button>' +
          '<button type="button" class="' + (!isCar ? 'active' : '') + '" data-cr6-mode="free" title="Todos los autos y pistas abiertos sin recompensas">PRÁCTICA LIBRE</button>' +
        '</div>' +
      '</div>';
    }
    return '<div class="cr6-subbar"><div class="cr6-subtabs">' + tabsHtml + '</div>' + rightHtml + '</div>';
  }

  function findNextRecommendedTour(cr) {
    var tours = cr.WORLD_TOUR || [];
    for (var i = 0; i < tours.length; i++) {
      var t = tours[i];
      if (!cr.hasTourCompleted(t.id) && cr.meetsRequirement(t.req).ok) return t;
    }
    for (var j = 0; j < tours.length; j++) {
      if (!cr.hasTourCompleted(tours[j].id)) return tours[j];
    }
    return tours[0] || null;
  }

  function findNextLicenseInfo(cr) {
    var order = ["C", "B", "A", "S"];
    for (var i = 0; i < order.length; i++) {
      var lc = order[i];
      var pr = cr.getLicenseCategoryProgress(lc);
      if (!pr.earned) return { code: lc, passed: pr.passed, total: pr.total, unlocked: pr.unlocked };
    }
    return null;
  }

  function countAffordableNewCars(cr) {
    var p = cr.getProfile();
    var all = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var cnt = 0;
    for (var i = 0; i < all.length; i++) {
      var st = cr.getCarStatus(all[i].id);
      if (st.status === "AVAILABLE" && p.credits >= (st.meta.price || 0)) cnt++;
    }
    return cnt;
  }

  // 1. HUB PRINCIPAL LIMPIO (1 CTA principal + 3 accesos rápidos + auto 3D libre)
  function renderHubHome() {
    var cr = C();
    var p = cr.getProfile();
    var hCar = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelected() : { name: "—", categoryLabel: "RALLY" };
    var hHp = (GS() && GS().powerHp) ? GS().powerHp(hCar) : (hCar.powerHp || 300);
    var isCar = cr.isCareerMode();
    var ownedCnt = p.ownedCars.length;
    var totalCars = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll().length : 30;
    var activeTour = p.tourProgress ? cr.getTourById(p.tourProgress.tourId) : null;
    var savedChamp = window.CMR.Storage ? window.CMR.Storage.loadChampionship() : null;
    var nextTour = findNextRecommendedTour(cr);
    var nextLic = findNextLicenseInfo(cr);
    var affordable = isCar ? countAffordableNewCars(cr) : 0;

    var ctaTitle = "JUGAR";
    var ctaSub = "Elegí tu próxima carrera";
    var ctaAction = "open_tour";
    var ctaArg = "";

    if (isCar && activeTour) {
      ctaTitle = "CONTINUAR";
      ctaSub = "World Tour · " + activeTour.name + " (" + ((p.tourProgress.eventIndex || 0) + 1) + "/" + activeTour.events.length + ")";
      ctaAction = "resume_tour";
      ctaArg = activeTour.id;
    } else if (savedChamp && savedChamp.active) {
      ctaTitle = "CONTINUAR COPA";
      ctaSub = "Etapa " + (savedChamp.stageIndex + 1) + "/" + savedChamp.totalStages + " · " + String(savedChamp.difficulty || "").toUpperCase();
      ctaAction = "resume_champ";
    } else if (isCar && nextTour && cr.meetsRequirement(nextTour.req).ok) {
      ctaTitle = "JUGAR · " + nextTour.name;
      ctaSub = "Etapa " + nextTour.stageNum + " del World Tour · " + nextTour.events.length + " fechas";
      ctaAction = "start_tour";
      ctaArg = nextTour.id;
    } else if (!isCar) {
      ctaTitle = "SALIR A PISTA";
      ctaSub = "Práctica libre · 56 pistas y 30 autos abiertos";
      ctaAction = "open_quick";
    } else {
      ctaTitle = "CORRER";
      ctaSub = "World Tour, Rally, Circuitos y Eventos";
      ctaAction = "open_tour";
    }

    var licSub = nextLic
      ? ("Licencia " + nextLic.code + " · " + nextLic.passed + "/" + nextLic.total + " pruebas")
      : "Todas las licencias obtenidas ✓";
    var dealerSub = affordable > 0
      ? (affordable + (affordable === 1 ? " auto nuevo" : " autos nuevos") + " a tu alcance")
      : (ownedCnt + "/" + totalCars + " en tu garaje");

    return [
      '<div class="cr6-hub clean" id="cr9-home-stage">',
      '  <div class="cr6-hub-left">',
      '    <div class="cr6-hub-kicker' + (isCar ? '' : ' free') + '">' + (isCar ? 'MODO CARRERA · ' + esc(p.driverName) : 'PRÁCTICA LIBRE · SIN RECOMPENSAS') + '</div>',
      '    <h1 class="cr6-hub-car">' + esc(hCar.name) + '</h1>',
      '    <div class="cr6-hub-meta">' + esc(hCar.categoryLabel || 'RALLY') + ' · <b>' + hHp + ' HP</b> · ' + esc(hCar.driveType || 'AWD') + '</div>',
      '    <button type="button" class="cr6-play-cta" id="cr6-home-play" data-cta-action="' + ctaAction + '" data-cta-arg="' + esc(ctaArg) + '">',
      '      <span class="cr6-play-txt"><strong>' + esc(ctaTitle) + '</strong><small>' + esc(ctaSub) + '</small></span>',
      '      <span class="cr6-play-arr" aria-hidden="true">&#9654;</span>',
      '    </button>',
      '    <div class="cr6-quick-list">',
      '      <button type="button" class="cr6-quick-btn" data-go-sec="world_tour"><strong>MODOS DE CARRERA</strong><span>Rally · Circuitos · Copas · Eventos</span></button>',
      '      <button type="button" class="cr6-quick-btn" data-go-sec="licenses"><strong>LICENCIAS</strong><span>' + esc(licSub) + '</span></button>',
      '      <button type="button" class="cr6-quick-btn' + (affordable > 0 ? ' gold' : '') + '" data-go-sec="dealership"><strong>CONCESIONARIO</strong><span>' + esc(dealerSub) + '</span></button>',
      '    </div>',
      '    <div class="cr6-hub-foot">' + ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderSocialIcons) ? window.CMR.CreditsUI.renderSocialIcons("in-hub", "SEGUINOS") : '') + ((window.CMR.CreditsUI && window.CMR.CreditsUI.renderSupportButton) ? window.CMR.CreditsUI.renderSupportButton("in-hub", "DONACIONES") : '') + '</div>',
      '  </div>',
      '  <div class="cr6-hub-right">',
      '    <div class="cr9-orbit-hint">ARRASTRÁ PARA GIRAR 360°</div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  // 2. WORLD TOUR (7 ETAPAS)
  function renderWorldTour() {
    var cr = C();
    var p = cr.getProfile();
    var curCarId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : p.selectedCarId;
    var tours = cr.WORLD_TOUR;
    var activeT = cr.getTourById(selectedTourId) || tours[0];

    var listHtml = "";
    for (var i = 0; i < tours.length; i++) {
      var t = tours[i];
      var req = cr.meetsRequirement(t.req);
      var done = cr.hasTourCompleted(t.id);
      var inProg = !!(p.tourProgress && p.tourProgress.tourId === t.id);
      var cls = "cr6-wt-item" + (t.id === activeT.id ? " active" : "") + (done ? " done" : "") + (!req.ok ? " locked" : "");
      listHtml += '<button type="button" class="' + cls + '" data-cr6-tour="' + t.id + '">' +
        '<div class="cr6-wt-top"><span>ETAPA ' + t.stageNum + '</span><b>' + (done ? 'COMPLETADO' : (inProg ? 'EN CURSO' : (req.ok ? 'DISPONIBLE' : 'BLOQUEADO'))) + '</b></div>' +
        '<strong>' + esc(t.name) + '</strong>' +
        '<small>' + esc(t.subtitle) + '</small>' +
        '</button>';
    }

    var reqSel = cr.meetsRequirement(activeT.req);
    var elig = cr.checkCarEligibleForTour(activeT, curCarId);
    var inProgSel = !!(p.tourProgress && p.tourProgress.tourId === activeT.id);
    var evRows = "";
    for (var e = 0; e < activeT.events.length; e++) {
      var sid = activeT.events[e];
      var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(sid) : null;
      var res = (inProgSel && p.tourProgress.results) ? p.tourProgress.results[e] : null;
      var isNext = inProgSel && (p.tourProgress.eventIndex === e);
      evRows += '<div class="cr6-wt-ev' + (isNext ? ' next' : '') + (res ? ' done' : '') + '">' +
        '<span class="idx">0' + (e + 1) + '</span>' +
        '<strong>' + esc(st ? (st.code + ' · ' + st.name) : sid) + '</strong>' +
        '<span class="meta">' + (activeT.laps ? activeT.laps + ' vueltas' : (st && st.approxLengthKm ? st.approxLengthKm + ' km' : 'Especial')) + '</span>' +
        '<span class="st">' + (res ? (fmtTime(res.time) + ' · ' + res.points + ' PTS') : (isNext ? 'SIGUIENTE' : 'PENDIENTE')) + '</span>' +
        '</div>';
    }

    var prizeCarSpec = (activeT.prizeCar && window.CMR.CarSpecs) ? window.CMR.CarSpecs.getById(activeT.prizeCar) : null;
    var catTxt = activeT.categories ? activeT.categories.map(function (c) { return c.toUpperCase(); }).join(" / ") : "CUALQUIERA";
    var hpTxt = activeT.maxHp ? ("Máx. " + activeT.maxHp + " HP") : "Sin límite de potencia";

    var btnHtml = "";
    if (!cr.isCareerMode()) {
      btnHtml = '<div class="cr6-warn">Cambiá a <b>MODO CARRERA</b> arriba a la derecha para competir en el World Tour.</div>';
    } else if (!reqSel.ok) {
      btnHtml = '<div class="cr6-warn">BLOQUEADO: ' + esc(reqSel.reason) + '</div>';
    } else if (!elig.ok) {
      btnHtml = '<div class="cr6-warn">AUTO NO APTO: ' + esc(elig.reason) + ' <button type="button" class="cr6-btn sm" data-go-sec="dealership">IR AL CONCESIONARIO</button> <button type="button" class="cr6-btn sm" data-go-sec="vehicles">GARAJE</button></div>';
    } else {
      btnHtml = '<div class="cr6-wt-actions">' +
        '<button type="button" class="cr6-btn accent" id="cr6-wt-start" data-tour-id="' + activeT.id + '">' + (inProgSel ? 'CONTINUAR TOUR (' + ((p.tourProgress.eventIndex || 0) + 1) + '/' + activeT.events.length + ')' : 'EMPEZAR ETAPA ' + activeT.stageNum) + '</button>' +
        (inProgSel ? '<button type="button" class="cr6-btn" id="cr6-wt-abandon">ABANDONAR</button>' : '') +
        '</div>';
    }

    return [
      '<div class="cr6-screen">',
      '  <div class="cr6-head"><div><div class="cr6-kicker">MODO CARRERA PRINCIPAL</div><h2>STAGEMETRY WORLD TOUR</h2></div></div>',
      '  <div class="cr6-wt-layout">',
      '    <div class="cr6-wt-list">' + listHtml + '</div>',
      '    <div class="cr6-wt-detail">',
      '      <div class="cr6-wt-dkick">ETAPA ' + activeT.stageNum + ' / 7 · ' + esc(activeT.reqLabel) + '</div>',
      '      <h3>' + esc(activeT.name) + '</h3>',
      '      <p>' + esc(activeT.desc) + '</p>',
      '      <div class="cr6-wt-specs">',
      '        <div><span>CATEGORÍAS</span><strong>' + catTxt + '</strong></div>',
      '        <div><span>POTENCIA</span><strong>' + hpTxt + '</strong></div>',
      '        <div><span>PREMIO</span><strong class="sc">' + cr.formatSC(activeT.rewardSC) + '</strong></div>',
      '        <div><span>EXPERIENCIA</span><strong>+' + activeT.rewardXP + ' XP</strong></div>',
      (inProgSel ? '        <div><span>PUNTOS</span><strong>' + (p.tourProgress.points || 0) + ' PTS</strong></div>' : ''),
      '      </div>',
      (prizeCarSpec ? '<div class="cr6-prize-box"><small>AUTO DE PREMIO EXCLUSIVO</small><strong>' + esc(prizeCarSpec.name) + '</strong></div>' : ''),
      '      <div class="cr6-wt-evs">' + evRows + '</div>',
      '      ' + btnHtml,
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  // 3. CONCESIONARIO (DEALERSHIP)
  function renderDealership() {
    var cr = C(), gs = GS();
    var p = cr.getProfile();
    var all = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll() : [];
    var selId = window.CMR.CarSpecs ? window.CMR.CarSpecs.getSelectedId() : "";
    var q = String(dealerSearch || "").trim().toLowerCase();

    var filtered = all.filter(function (c) {
      var cls = gs ? gs.classOf(c) : (c.category || "rally");
      if (dealerCat !== "all" && cls !== dealerCat) return false;
      if (q) {
        var hay = (c.name + " " + (c.brand || "")).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).slice();

    filtered.sort(function (a, b) {
      var ma = cr.getCarMeta(a.id), mb = cr.getCarMeta(b.id);
      if (dealerSort === "price_asc") return (ma.prizeOnly ? 9999999 : ma.price) - (mb.prizeOnly ? 9999999 : mb.price);
      if (dealerSort === "price_desc") return (mb.prizeOnly ? 9999999 : mb.price) - (ma.prizeOnly ? 9999999 : ma.price);
      if (dealerSort === "hp_desc") return (b.powerHp || 0) - (a.powerHp || 0);
      return a.name.localeCompare(b.name);
    });

    var cats = [["all", "TODAS"], ["rally", "RALLY"], ["circuit", "CIRCUITO"], ["drift", "DRIFT"], ["street", "STREET"], ["offroad", "OFF-ROAD"]];
    var catBtns = "";
    for (var i = 0; i < cats.length; i++) {
      catBtns += '<button type="button" class="cr6-pill' + (dealerCat === cats[i][0] ? ' active' : '') + '" data-cr6-dcat="' + cats[i][0] + '">' + cats[i][1] + '</button>';
    }

    var cards = "";
    for (var j = 0; j < filtered.length; j++) {
      var c = filtered[j];
      var st = cr.getCarStatus(c.id);
      var m = st.meta;
      var cls = gs ? gs.classOf(c) : (c.category || "rally");
      var hp = gs ? gs.powerHp(c) : (c.powerHp || 300);
      var isEq = c.id === selId;
      var thumb = (window.CMR.GarageSetup && window.CMR.GarageSetup.getThumbHtml) ? window.CMR.GarageSetup.getThumbHtml(c) : (gs && gs.silhouetteSvg ? gs.silhouetteSvg(c) : '');
      var priceTxt = st.status === "OWNED" ? "COMPRADO" : (m.prizeOnly ? "PREMIO" : cr.formatSC(m.price));
      var badgeCls = st.status === "OWNED" ? "owned" : (st.status === "AVAILABLE" ? "avail" : "locked");
      var badgeTxt = st.status === "OWNED" ? (isEq ? "EQUIPADO" : "OWNED") : (st.status === "AVAILABLE" ? "AVAILABLE" : "LOCKED");

      var actBtn = "";
      if (st.status === "OWNED") {
        actBtn = '<button type="button" class="cr6-btn sm' + (isEq ? ' active' : ' accent') + '" data-cr6-equip="' + c.id + '">' + (isEq ? 'EQUIPADO' : 'EQUIPAR') + '</button>';
      } else if (st.status === "AVAILABLE") {
        var canAfford = p.credits >= (m.price || 0);
        actBtn = '<button type="button" class="cr6-btn sm' + (canAfford ? ' accent' : ' dim') + '" data-cr6-buy="' + c.id + '">COMPRAR · ' + cr.formatSC(m.price) + '</button>';
      } else {
        actBtn = '<button type="button" class="cr6-btn sm dim" data-cr6-req="' + esc(st.reason) + '">REQUISITOS</button>';
      }

      cards += '<div class="cr6-dl-card ' + badgeCls + '">' +
        '<div class="cr6-dl-thumb" data-cr6-view="' + c.id + '"><span class="cr6-dl-thumb-img" data-thumb="' + c.id + '">' + thumb + '</span>' +
          '<span class="cr6-dl-badge ' + badgeCls + '">' + badgeTxt + '</span>' +
        '</div>' +
        '<div class="cr6-dl-body">' +
          '<div class="cr6-dl-top"><span>' + esc(c.brand || "STAGEMETRY") + ' · ' + esc(cls.toUpperCase()) + '</span><strong class="price">' + priceTxt + '</strong></div>' +
          '<h4>' + esc(c.name) + '</h4>' +
          '<div class="cr6-dl-kpis"><span>' + hp + ' HP</span><span>' + esc(c.driveType || 'AWD') + '</span><span>' + (c.topSpeedKmh || 200) + ' KM/H</span></div>' +
          (st.status === "LOCKED" ? '<div class="cr6-dl-req">' + esc(st.reason) + '</div>' : '') +
          '<div class="cr6-dl-acts">' + actBtn + '<button type="button" class="cr6-btn sm" data-cr6-view="' + c.id + '">VER 3D</button></div>' +
        '</div>' +
      '</div>';
    }

    return [
      '<div class="cr6-screen">',
      '  <div class="cr6-head"><div><div class="cr6-kicker">CONCESIONARIO OFICIAL · ' + p.ownedCars.length + '/' + all.length + ' ADQUIRIDOS</div><h2>CONCESIONARIO</h2></div></div>',
      '  <div class="cr6-dl-bar">',
      '    <input type="search" id="cr6-dl-search" class="cr6-input" placeholder="Buscar auto o marca..." value="' + esc(dealerSearch) + '" />',
      '    <div class="cr6-dl-cats">' + catBtns + '</div>',
      '    <select id="cr6-dl-sort" class="cr6-select">',
      '      <option value="price_asc"' + (dealerSort === "price_asc" ? ' selected' : '') + '>Precio ↑</option>',
      '      <option value="price_desc"' + (dealerSort === "price_desc" ? ' selected' : '') + '>Precio ↓</option>',
      '      <option value="hp_desc"' + (dealerSort === "hp_desc" ? ' selected' : '') + '>Potencia ↓</option>',
      '      <option value="name"' + (dealerSort === "name" ? ' selected' : '') + '>Nombre</option>',
      '    </select>',
      '  </div>',
      '  <div class="cr6-dl-grid">' + (cards || '<div class="cr6-empty">No se encontraron vehículos con ese filtro.</div>') + '</div>',
      '</div>'
    ].join("\n");
  }

  // 4. WORLD CIRCUITS
  function renderWorldCircuits() {
    var cr = C();
    var all = (window.CMR.StageData && window.CMR.StageData.STAGES) ? window.CMR.StageData.STAGES : [];
    var circuits = all.filter(function (s) { return s && (s.isCircuit || s.closed || s.country === "circuit"); });
    var cards = "";
    for (var i = 0; i < circuits.length; i++) {
      var st = circuits[i];
      var unl = cr.isStageUnlocked(st.id);
      var reason = cr.getStageUnlockReason(st.id);
      var rec = window.CMR.Storage ? window.CMR.Storage.getBestTime(st.id) : null;
      var svg = (window.CMR.StageCarousel && window.CMR.StageCarousel.posterSvg) ? window.CMR.StageCarousel.posterSvg(st) : '';
      cards += '<div class="cr6-circ-card' + (unl ? '' : ' locked') + '">' +
        '<div class="cr6-circ-svg">' + svg + '</div>' +
        '<div class="cr6-circ-info">' +
          '<div class="cr6-dl-top"><span>' + esc(st.code) + ' · ASFALTO</span><strong>' + (st.approxLengthKm || 5.0) + ' KM</strong></div>' +
          '<h4>' + esc(st.name) + '</h4>' +
          '<p>' + esc(st.subtitle || '') + '</p>' +
          '<div class="cr6-circ-foot">' +
            '<span>' + (unl ? (rec ? 'RÉCORD: ' + fmtTime(rec) : 'DISPONIBLE') : esc(reason)) + '</span>' +
            (unl ? '<button type="button" class="cr6-btn sm accent" data-cr6-race-stage="' + st.id + '">CORRER</button>' : '<span class="cr6-lock-tag">BLOQUEADO</span>') +
          '</div>' +
        '</div>' +
      '</div>';
    }
    return [
      '<div class="cr6-screen">',
      '  <div class="cr6-head"><div><div class="cr6-kicker">ASFALTO Y RESISTENCIA · 10 RIVALES IA</div><h2>CIRCUITOS</h2></div></div>',
      '  <div class="cr6-circ-grid">' + cards + '</div>',
      '</div>'
    ].join("\n");
  }

  // 5. LICENSE CENTER (C, B, A, S)
  function renderLicenseCenter() {
    var cr = C();
    var p = cr.getProfile();
    var tabs = ["C", "B", "A", "S"];
    var tabHtml = "";
    for (var i = 0; i < tabs.length; i++) {
      var lc = tabs[i];
      var pr = cr.getLicenseCategoryProgress(lc);
      tabHtml += '<button type="button" class="cr6-lic-tab' + (activeLicenseTab === lc ? ' active' : '') + (pr.earned ? ' earned' : '') + (!pr.unlocked ? ' locked' : '') + '" data-cr6-lic="' + lc + '">' +
        '<strong>LICENCIA ' + lc + '</strong><span>' + (pr.earned ? 'OBTENIDA ✓' : (pr.unlocked ? (pr.passed + '/' + pr.total) : 'BLOQUEADA')) + '</span></button>';
    }

    var tests = cr.LICENSE_TESTS.filter(function (t) { return t.license === activeLicenseTab; });
    var catUnlocked = cr.isLicenseCategoryUnlocked(activeLicenseTab);
    var cards = "";
    for (var j = 0; j < tests.length; j++) {
      var t = tests[j];
      var r = p.licenseResults[t.id] || null;
      var tg = cr.getLicenseTargets(t);
      var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(t.stageId) : null;
      var car = (window.CMR.CarSpecs && window.CMR.CarSpecs.getById) ? window.CMR.CarSpecs.getById(t.carId) : null;
      var med = r && r.medal ? r.medal : "none";
      cards += '<div class="cr6-lt-card med-' + med + (catUnlocked ? '' : ' locked') + '">' +
        '<div class="cr6-dl-top"><span>' + esc(t.code) + ' · ' + esc(t.skill) + '</span><strong class="med-lbl">' + (med === "none" ? "PENDIENTE" : med.toUpperCase()) + '</strong></div>' +
        '<h4>' + esc(t.name) + '</h4>' +
        '<div class="cr6-lt-meta">' + esc(st ? st.name : t.stageId) + ' · Auto prestado: <b>' + esc(car ? car.name : t.carId) + '</b></div>' +
        '<div class="cr6-lt-targets">' +
          '<span class="g">ORO ' + fmtTime(tg.gold) + '</span>' +
          '<span class="s">PLATA ' + fmtTime(tg.silver) + '</span>' +
          '<span class="b">BRONCE ' + fmtTime(tg.bronze) + '</span>' +
        '</div>' +
        '<div class="cr6-circ-foot">' +
          '<span>' + (r && r.bestTime ? 'MEJOR: ' + fmtTime(r.bestTime) : 'Sin intentos') + '</span>' +
          (catUnlocked ? '<button type="button" class="cr6-btn sm accent" data-cr6-start-lic="' + t.id + '">INICIAR PRUEBA</button>' : '<span class="cr6-lock-tag">BLOQUEADA</span>') +
        '</div>' +
      '</div>';
    }

    return [
      '<div class="cr6-screen">',
      '  <div class="cr6-head"><div><div class="cr6-kicker">ESCUELA DE CONDUCCIÓN · SUPERÁ BRONCE EN LAS 3 PRUEBAS PARA OBTENER LA LICENCIA</div><h2>LICENCIAS</h2></div></div>',
      '  <div class="cr6-lic-tabs">' + tabHtml + '</div>',
      (!catUnlocked ? '<div class="cr6-warn" style="margin-bottom:10px;">Debés obtener la licencia anterior para desbloquear estas pruebas.</div>' : ''),
      '  <div class="cr6-lt-grid">' + cards + '</div>',
      '</div>'
    ].join("\n");
  }

  // 6. DRIVER PROFILE
  function renderDriverProfile() {
    var cr = C();
    var p = cr.getProfile();
    var lvl = cr.getLevelInfo();
    var pct = Math.max(0, Math.min(100, Math.round((lvl.currentXP / Math.max(1, lvl.nextXP)) * 100)));
    var med = cr.countMedals();
    var totalCars = window.CMR.CarSpecs ? window.CMR.CarSpecs.getAll().length : 30;
    var totalStages = window.CMR.StageData ? window.CMR.StageData.STAGES.length : 56;
    var hist = (p.purchaseHistory || []).slice(0, 12).map(function (h) {
      return '<div class="cr6-ph-row"><span>' + esc(h.date || '') + '</span><strong>' + esc(h.name) + '</strong><b>' + (h.type === 'prize' ? 'PREMIO' : (h.type === 'starter' ? 'INICIAL' : cr.formatSC(h.price))) + '</b></div>';
    }).join("") || '<div class="cr6-empty">Sin compras registradas todavía.</div>';

    var dsHtml = (window.CMR.DriveStats && window.CMR.DriveStats.renderCareerHtml) ? window.CMR.DriveStats.renderCareerHtml() : '';

    return [
      '<div class="cr6-screen">',
      '  <div class="cr6-head"><div><div class="cr6-kicker">PERFIL PERSISTENTE · ESQUEMA v6</div><h2>PERFIL DEL PILOTO</h2></div></div>',
      '  <div class="cr6-prof-grid">',
      '    <div class="cr6-prof-card">',
      '      <h3>IDENTIDAD DEL PILOTO</h3>',
      '      <div class="cr6-form-row"><label>NOMBRE</label><input id="cr6-prof-name" class="cr6-input" maxlength="16" value="' + esc(p.driverName) + '" /></div>',
      '      <div class="cr6-form-row"><label>NACIONALIDAD</label><input id="cr6-prof-nat" class="cr6-input" maxlength="24" value="' + esc(p.nationality) + '" /></div>',
      '      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">',
      '        <button type="button" class="cr6-btn accent" id="cr6-prof-save">GUARDAR PERFIL</button>',
      '        <button type="button" class="cr6-btn" id="cr6-prof-export">SAVE DATA MANAGEMENT [F10]</button>',
      '        <button type="button" class="cr6-btn dim" id="cr6-prof-reset">REINICIAR CARRERA</button>',
      '      </div>',
      '      <div class="cr6-xp-box">',
      '        <div class="cr6-dl-top"><span>NIVEL ' + lvl.level + '</span><strong>' + lvl.currentXP + ' / ' + lvl.nextXP + ' XP</strong></div>',
      '        <div class="cr6-xp-bar"><i style="width:' + pct + '%"></i></div>',
      '      </div>',
      '      <div class="cr6-kpis-4">',
      '        <div><span>LICENCIA</span><strong>' + esc(cr.LICENSE_LABELS[p.license] || p.license) + '</strong></div>',
      '        <div><span>CRÉDITOS</span><strong class="sc">' + cr.formatSC(p.credits) + '</strong></div>',
      '        <div><span>AUTOS</span><strong>' + p.ownedCars.length + '/' + totalCars + '</strong></div>',
      '        <div><span>PISTAS</span><strong>' + p.unlockedStages.length + '/' + totalStages + '</strong></div>',
      '        <div><span>ORO</span><strong class="g">' + med.gold + '</strong></div>',
      '        <div><span>PLATA</span><strong class="s">' + med.silver + '</strong></div>',
      '        <div><span>BRONCE</span><strong class="b">' + med.bronze + '</strong></div>',
      '        <div><span>TÍTULOS</span><strong>' + (p.stats.championshipsWon || 0) + '</strong></div>',
      '      </div>',
      '    </div>',
      '    <div class="cr6-prof-card">',
      '      <h3>HISTORIAL DE ADQUISICIONES</h3>',
      '      <div class="cr6-ph-list">' + hist + '</div>',
      '      ' + dsHtml,
      '    </div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderSection(sec) {
    if (sec === "home") return renderHubHome();
    if (sec === "world_tour") return renderWorldTour();
    if (sec === "dealership") return renderDealership();
    if (sec === "world_circuits") return renderWorldCircuits();
    if (sec === "licenses") return renderLicenseCenter();
    if (sec === "profile") return renderDriverProfile();
    if (sec === "savedata") return '<div class="cr6-screen"><div id="cr6-profile-savedata" class="cr6-inline-scroll"></div></div>';
    if (sec === "split_screen" && window.CMR.SplitScreenUI && window.CMR.SplitScreenUI.render) return window.CMR.SplitScreenUI.render();
    return null;
  }

  function bindEvents(rootEl, refreshFn) {
    if (!rootEl) return;
    var cr = C();
    if (!cr) return;

    function all(sel, fn) {
      var list = rootEl.querySelectorAll(sel);
      for (var i = 0; i < list.length; i++) list[i].addEventListener("click", fn);
    }

    // Save chip opens Save Data Management
    var hudSaveBtn = rootEl.querySelector("#cr6-hud-save");
    if (hudSaveBtn) hudSaveBtn.addEventListener("click", function () {
      if (window.CMR.SaveManager && window.CMR.SaveManager.openPanel) window.CMR.SaveManager.openPanel();
    });

    // Mode toggle
    all("[data-cr6-mode]", function () {
      var m = this.getAttribute("data-cr6-mode");
      cr.setGameMode(m);
      notify(m === "career" ? "MODO CARRERA ACTIVO" : "MODO LIBRE ACTIVO",
             m === "career" ? "Progresión, créditos SC y desbloqueos activados." : "Todos los autos y pistas disponibles para practicar sin recompensas.");
      if (refreshFn) refreshFn();
    });

    // Home primary CTA
    var btnPlay = rootEl.querySelector("#cr6-home-play");
    if (btnPlay) btnPlay.addEventListener("click", function () {
      var act = this.getAttribute("data-cta-action");
      var arg = this.getAttribute("data-cta-arg");
      if (act === "resume_tour" || act === "start_tour") {
        var r = cr.startTour(arg);
        if (!r.ok) {
          selectedTourId = arg || selectedTourId;
          notify("REVISÁ LOS REQUISITOS", r.error, "err");
          if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("world_tour");
        }
      } else if (act === "resume_champ") {
        if (window.CMR.Menus && window.CMR.Menus.closeMain) window.CMR.Menus.closeMain();
        if (window.CMR.Championship && window.CMR.Championship.resumeSaved) window.CMR.Championship.resumeSaved();
      } else if (act === "open_quick") {
        if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("quick");
      } else {
        if (window.CMR.Menus && window.CMR.Menus.openMain) window.CMR.Menus.openMain("world_tour");
      }
    });

    // World Tour selection & start
    all("[data-cr6-tour]", function () {
      selectedTourId = this.getAttribute("data-cr6-tour");
      if (refreshFn) refreshFn();
    });
    var btnWtStart = rootEl.querySelector("#cr6-wt-start");
    if (btnWtStart) btnWtStart.addEventListener("click", function () {
      var r = cr.startTour(this.getAttribute("data-tour-id"));
      if (!r.ok) notify("REQUISITO PENDIENTE", r.error, "err");
    });
    var btnWtAb = rootEl.querySelector("#cr6-wt-abandon");
    if (btnWtAb) btnWtAb.addEventListener("click", function () {
      cr.abandonTour();
      notify("TOUR ABANDONADO", "Podés retomarlo desde la fecha 1 cuando quieras.");
      if (refreshFn) refreshFn();
    });

    // Dealership filters & actions
    if (rootEl.querySelector(".cr6-dl-card") && window.CMR.GarageSetup && window.CMR.GarageSetup.requestThumbs) {
      window.CMR.GarageSetup.requestThumbs(rootEl);
    }
    var inpS = rootEl.querySelector("#cr6-dl-search");
    if (inpS) inpS.addEventListener("input", function () {
      dealerSearch = this.value;
      if (refreshFn) refreshFn();
      var nf = document.getElementById("cr6-dl-search");
      if (nf) { nf.focus(); nf.selectionStart = nf.selectionEnd = nf.value.length; }
    });
    var selSort = rootEl.querySelector("#cr6-dl-sort");
    if (selSort) selSort.addEventListener("change", function () {
      dealerSort = this.value;
      if (refreshFn) refreshFn();
    });
    all("[data-cr6-dcat]", function () {
      dealerCat = this.getAttribute("data-cr6-dcat");
      if (refreshFn) refreshFn();
    });
    all("[data-cr6-buy]", function () {
      var cid = this.getAttribute("data-cr6-buy");
      var r = cr.buyCar(cid);
      if (!r.ok) { notify("NO SE PUDO COMPRAR", r.error, "err"); return; }
      showPurchaseBanner(r.spec, r.price);
      if (refreshFn) refreshFn();
    });
    all("[data-cr6-equip]", function () {
      var cid = this.getAttribute("data-cr6-equip");
      var ok = (window.CMR.GarageSetup && window.CMR.GarageSetup.selectCar) ? window.CMR.GarageSetup.selectCar(cid) : false;
      if (ok) notify("VEHÍCULO EQUIPADO", window.CMR.CarSpecs ? window.CMR.CarSpecs.getById(cid).name : cid);
      if (refreshFn) refreshFn();
    });
    all("[data-cr6-view]", function () {
      var cid = this.getAttribute("data-cr6-view");
      if (window.CMR.GarageSetup && window.CMR.GarageSetup.openForCar) {
        window.CMR.GarageSetup.openForCar(cid, { returnTo: "dealership", returnOnConfirm: "home" });
      } else if (window.CMR.GarageSetup) {
        window.CMR.GarageSetup.open("manufacturers", null, { returnTo: "dealership", returnOnConfirm: "home" });
      }
    });
    all("[data-cr6-req]", function () {
      notify("VEHÍCULO BLOQUEADO", this.getAttribute("data-cr6-req"), "err");
    });

    // World Circuits launch
    all("[data-cr6-race-stage]", function () {
      var sid = this.getAttribute("data-cr6-race-stage");
      if (!cr.isStageUnlocked(sid)) { notify("CIRCUITO BLOQUEADO", cr.getStageUnlockReason(sid), "err"); return; }
      var st = (window.CMR.StageData && window.CMR.StageData.getStageById) ? window.CMR.StageData.getStageById(sid) : null;
      if (!st) return;
      cr.setContext({ type: "circuit", stageId: sid });
      if (window.CMR.Championship && window.CMR.Championship.abandon) window.CMR.Championship.abandon();
      if (window.CMR.Menus && window.CMR.Menus.launchStageWithLoader) {
        window.CMR.Menus.launchStageWithLoader(st.code + " — " + st.name, function () {
          if (window.CMR.Menus.closeMain) window.CMR.Menus.closeMain(true);
          if (cr.syncSelectedCarWithEngine) cr.syncSelectedCarWithEngine();
          if (window.CMR.GhostSystem) window.CMR.GhostSystem.setEnabled(false);
          if (window.CMR.StageManager) window.CMR.StageManager.loadStage(sid, st.defaultWeather || "day", true);
          if (window.CMR.DamageSystem) { window.CMR.DamageSystem.setEnabled(true); window.CMR.DamageSystem.repairAll(true); }
        });
      }
    });

    // License Center
    all("[data-cr6-lic]", function () {
      activeLicenseTab = this.getAttribute("data-cr6-lic");
      if (refreshFn) refreshFn();
    });
    all("[data-cr6-start-lic]", function () {
      var r = cr.startLicenseTest(this.getAttribute("data-cr6-start-lic"));
      if (!r.ok) notify("PRUEBA BLOQUEADA", r.error, "err");
    });

    // Driver Profile
    var btnPS = rootEl.querySelector("#cr6-prof-save");
    if (btnPS) btnPS.addEventListener("click", function () {
      var nEl = document.getElementById("cr6-prof-name");
      var natEl = document.getElementById("cr6-prof-nat");
      cr.updateDriverInfo(nEl ? nEl.value : undefined, natEl ? natEl.value : undefined);
      notify("PERFIL GUARDADO", "Cambios guardados automáticamente.");
      if (refreshFn) refreshFn();
    });
    var btnPE = rootEl.querySelector("#cr6-prof-export");
    if (btnPE) btnPE.addEventListener("click", function () {
      if (window.CMR.SaveManager && window.CMR.SaveManager.togglePanel) window.CMR.SaveManager.togglePanel();
    });
    if (window.CMR.SplitScreenUI && window.CMR.SplitScreenUI.bindEvents && rootEl.querySelector("#ss-btn-launch")) {
      window.CMR.SplitScreenUI.bindEvents(rootEl, refreshFn);
    }
    var btnPR = rootEl.querySelector("#cr6-prof-reset");
    if (btnPR) btnPR.addEventListener("click", function () {
      if (window.CMR.Menus && window.CMR.Menus.openConfirm) {
        window.CMR.Menus.openConfirm({
          tone: "exit",
          title: "¿REINICIAR CARRERA?",
          sub: "Volverás al Nivel 1 con 12.000 SC, el auto inicial y se borrarán tus récords locales.",
          onAccept: function () {
            cr.resetCareer();
            notify("CARRERA REINICIADA", "Empezás con 12.000 SC y tu vehículo inicial.");
            if (refreshFn) refreshFn();
          }
        });
      }
    });
  }

  window.CMR.CareerUI = {
    renderCompactStatus: renderCompactStatus,
    renderTopHudBar: renderTopHudBar,
    renderSubBar: renderSubBar,
    renderSection: renderSection,
    bindEvents: bindEvents,
    notify: notify,
    showPurchaseBanner: showPurchaseBanner
  };
})();
