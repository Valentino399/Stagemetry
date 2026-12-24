/* ==========================================================
   STAGEMETRY v6.2 — Lobby 2P Pantalla Dividida (UI Editorial)
   - Sin <select> nativos: filtros de categoría, listas scrolleables,
     miniaturas 3D reales, barras de rendimiento y tarjeta de tramo.
   - Selectores independientes de HORA (Día/Atardecer/Noche) y CLIMA
     (Despejado/Nublado/Neblina/Lluvia/Tormenta/Nevado/Nevando).
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var CAT_TABS = [
    ["all", "TODOS"],
    ["rally", "RALLY"],
    ["circuit", "CIRC"],
    ["drift", "DRIFT"],
    ["street", "STREET"],
    ["offroad", "OFF"]
  ];

  var RES_ORDER = ["hd", "auto", "perf"];
  var RES_LABELS = { hd: "HD", auto: "AUTO", perf: "REND" };

  var filterCat1 = "all";
  var filterCat2 = "all";
  var filterCountry = "all";
  var savedScroll = { c1: 0, c2: 0, st: 0 };

  function esc(v) {
    return String(v === undefined || v === null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\x22/g, "&quot;");
  }

  function two(n) { return n < 10 ? ("0" + n) : String(n); }

  function formatGold(sec) {
    if (!sec || !isFinite(sec)) return "--:--";
    var m = Math.floor(sec / 60);
    var s = Math.floor(sec % 60);
    return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
  }

  function filterCars(cars, cat) {
    if (!cat || cat === "all") return cars;
    var GS = window.CMR.GarageStats;
    return cars.filter(function (c) {
      var cc = (GS && GS.classOf) ? GS.classOf(c) : (c.category || "rally");
      return cc === cat;
    });
  }

  function renderPlayerCard(num, cars, selectedId, activeCat) {
    var GS = window.CMR.GarageStats;
    var isP1 = (num === 1);
    var cls = isP1 ? "p1" : "p2";
    var list = filterCars(cars, activeCat);
    var selCar = cars.filter(function (c) { return c.id === selectedId; })[0] || list[0] || cars[0] || {};
    var idxAll = 0;
    for (var i = 0; i < cars.length; i++) if (cars[i].id === selCar.id) { idxAll = i; break; }

    var hp = (GS && GS.powerHp) ? GS.powerHp(selCar) : (selCar.powerHp || 300);
    var drv = (GS && GS.driveOf) ? GS.driveOf(selCar) : (selCar.driveType || "AWD");
    var brand = (GS && GS.brandOf) ? GS.brandOf(selCar) : (selCar.brand || "STAGEMETRY");
    var catLbl = (GS && GS.classLabel && GS.classOf) ? GS.classLabel(GS.classOf(selCar)) : (selCar.categoryLabel || selCar.category || "RALLY");
    var spd = selCar.topSpeedKmh || 200;
    var acc = (selCar.ratings && selCar.ratings.accel) || Math.min(99, Math.round(55 + hp / 18));
    var hnd = (selCar.ratings && selCar.ratings.handling) || 84;
    var spdPct = Math.min(100, Math.max(30, Math.round((spd / 340) * 100)));
    var thumb = (window.CMR.GarageSetup && window.CMR.GarageSetup.getThumbHtml && selCar.id) ? window.CMR.GarageSetup.getThumbHtml(selCar) : "";

    var catHtml = "";
    for (var t = 0; t < CAT_TABS.length; t++) {
      var ct = CAT_TABS[t];
      catHtml += '<button type="button" class="ss-chip' + (activeCat === ct[0] ? ' active' : '') + '" data-ss-cat="' + num + ':' + ct[0] + '">' + ct[1] + '</button>';
    }

    var rowsHtml = "";
    for (var j = 0; j < list.length; j++) {
      var c = list[j];
      var isSel = (c.id === selCar.id);
      var cHp = (GS && GS.powerHp) ? GS.powerHp(c) : (c.powerHp || 300);
      var cDrv = (GS && GS.driveOf) ? GS.driveOf(c) : (c.driveType || "AWD");
      rowsHtml += '<button type="button" class="ss-item' + (isSel ? ' active' : '') + '" data-ss-pickcar="' + num + ':' + esc(c.id) + '">' +
        '<span class="ss-it-name">' + esc(c.name) + '</span>' +
        '<span class="ss-it-meta">' + esc(cDrv) + ' · <b>' + cHp + '</b></span>' +
      '</button>';
    }

    var keysHtml = isP1
      ? '<div><kbd>WASD</kbd><span>Manejar</span></div><div><kbd>ESP</kbd><span>F. mano</span></div><div><kbd>C</kbd><kbd>R</kbd><span>Cám/Res</span></div><div><kbd>PAD 1</kbd><span>Mando</span></div>'
      : '<div><kbd>↑↓←→</kbd><span>Manejar</span></div><div><kbd>R-SH</kbd><span>F. mano</span></div><div><kbd>.</kbd><kbd>BACK</kbd><span>Cám/Res</span></div><div><kbd>PAD 2</kbd><span>Mando</span></div>';

    return [
      '<section class="ss-card ' + cls + '">',
      '  <header class="ss-ch">',
      '    <div class="ss-ch-l"><span class="ss-badge ' + cls + '">P' + num + '</span><div><strong>JUGADOR ' + num + '</strong><small>' + (isP1 ? 'PANTALLA SUPERIOR' : 'PANTALLA INFERIOR') + '</small></div></div>',
      '    <span class="ss-count"><b>' + two(idxAll + 1) + '</b>/' + two(cars.length) + '</span>',
      '  </header>',
      '  <div class="ss-hero-car">',
      '    <button type="button" class="ss-arr" data-ss-carstep="' + num + ':-1" aria-label="Auto anterior">&#8249;</button>',
      '    <div class="ss-car-stage">',
      '      <span class="ss-corner-tag">' + esc(brand) + ' · ' + esc(catLbl) + '</span>',
      '      <div class="ss-thumb-slot" data-thumb="' + esc(selCar.id || '') + '">' + thumb + '</div>',
      '    </div>',
      '    <button type="button" class="ss-arr" data-ss-carstep="' + num + ':1" aria-label="Auto siguiente">&#8250;</button>',
      '  </div>',
      '  <div class="ss-car-title-row">',
      '    <h3>' + esc(selCar.name || '—') + '</h3>',
      '  </div>',
      '  <div class="ss-kpis">',
      '    <div><span>POTENCIA</span><strong class="acc">' + hp + ' HP</strong></div>',
      '    <div><span>TRACCIÓN</span><strong>' + esc(drv) + '</strong></div>',
      '    <div><span>VEL. MÁX</span><strong>' + spd + ' KM/H</strong></div>',
      '  </div>',
      '  <div class="ss-bars">',
      '    <div class="ss-sbar"><span>ACELER.</span><div><i style="width:' + acc + '%"></i></div><b>' + acc + '</b></div>',
      '    <div class="ss-sbar"><span>MANEJO</span><div><i style="width:' + hnd + '%"></i></div><b>' + hnd + '</b></div>',
      '    <div class="ss-sbar"><span>VELOCIDAD</span><div><i style="width:' + spdPct + '%"></i></div><b>' + spd + '</b></div>',
      '  </div>',
      '  <div class="ss-chips">' + catHtml + '</div>',
      '  <div class="ss-list" id="ss-list-c' + num + '">' + rowsHtml + '</div>',
      '  <div class="ss-keys">' + keysHtml + '</div>',
      '</section>'
    ].join("\n");
  }

  function renderStageCard(stages, cfg) {
    var SD = window.CMR.StageData;
    var SC = window.CMR.StageCarousel;
    var countryTabs = (SC && SC.COUNTRY_TABS) || [["all", "TODOS"]];
    var filtered = (SC && SC.filterStages) ? SC.filterStages(stages, filterCountry) : stages;
    if (!filtered.length) filtered = stages;
    var selSt = stages.filter(function (s) { return s.id === cfg.stageId; })[0] || filtered[0] || stages[0];
    var isCirc = !!(selSt && (selSt.isCircuit || selSt.closed));
    var ctry = (SD && selSt && SD.getCountry) ? SD.getCountry(selSt.country) : null;
    var pw = (SD && SD.parseWeather) ? SD.parseWeather(cfg.weatherId || "day") : { time: "day", cond: "clear" };
    var wObj = (SD && SD.getWeather) ? SD.getWeather(cfg.weatherId || "day", selSt ? selSt.country : null) : null;

    var baseSurf = (selSt && selSt.surface) ? selSt.surface : (ctry ? ctry.surface : "gravel");
    var effSurf = (wObj && wObj.surfaceMode === "snow") ? "NIEVE" : ((wObj && wObj.surfaceMode === "rain" && baseSurf !== "tarmac") ? "BARRO" : (SC ? SC.surfaceLabel(baseSurf) : baseSurf.toUpperCase()));
    var ribbon = (SC && selSt) ? SC.ribbonFor(selSt) : (isCirc ? "CIRCUITO" : "RALLY");
    var ribCls = (SC && SC.ribbonClassFor && selSt) ? SC.ribbonClassFor(selSt) : "";
    var poster = (SC && selSt && SC.posterSvg) ? SC.posterSvg(selSt) : "";
    var goldSec = (selSt && selSt.targetTimes) ? selSt.targetTimes.gold : null;

    var cTabsHtml = "";
    for (var t = 0; t < countryTabs.length; t++) {
      var ct = countryTabs[t];
      cTabsHtml += '<button type="button" class="ss-chip' + (filterCountry === ct[0] ? ' active' : '') + '" data-ss-country="' + ct[0] + '">' + ct[1] + '</button>';
    }

    var stRows = "";
    for (var j = 0; j < filtered.length; j++) {
      var s = filtered[j];
      var isSel = (selSt && s.id === selSt.id);
      stRows += '<button type="button" class="ss-item' + (isSel ? ' active' : '') + '" data-ss-pickstage="' + esc(s.id) + '">' +
        '<span class="ss-it-name"><em class="ss-st-code">' + esc(s.code || 'SS') + '</em> ' + esc(s.name) + '</span>' +
        '<span class="ss-it-meta">' + (s.approxLengthKm ? (s.approxLengthKm + ' KM') : '') + '</span>' +
      '</button>';
    }

    var tOrd = (SD && SD.TIME_ORDER) || ["day", "sunset", "night"];
    var cOrd = (SD && SD.COND_ORDER) || ["clear", "overcast", "fog", "rain", "storm", "snowy", "snow"];
    var tLbl = (SD && SD.TIME_LABELS) || { day: "DÍA", sunset: "ATARDECER", night: "NOCHE" };
    var cLbl = (SD && SD.COND_LABELS) || { clear: "DESPEJADO", overcast: "NUBLADO", fog: "NEBLINA", rain: "LLUVIA", storm: "TORMENTA", snowy: "NEVADO", snow: "NEVANDO" };

    var tHtml = tOrd.map(function (k) {
      return '<button type="button" class="ss-wchip' + (pw.time === k ? ' active' : '') + '" data-ss-time="' + k + '">' + tLbl[k] + '</button>';
    }).join("");
    var cHtml = cOrd.map(function (k) {
      return '<button type="button" class="ss-wchip' + (pw.cond === k ? ' active' : '') + '" data-ss-cond="' + k + '">' + cLbl[k] + '</button>';
    }).join("");

    var lapsHtml = "";
    if (isCirc) {
      lapsHtml = '<div class="ss-opt-block"><span class="ss-lbl">VUELTAS</span><div class="ss-wchips">' +
        [1, 2, 3, 5].map(function (n) {
          return '<button type="button" class="ss-wchip' + (cfg.laps === n ? ' active' : '') + '" data-ss-laps="' + n + '">' + n + (n === 1 ? ' VTA' : ' VTAS') + '</button>';
        }).join("") +
      '</div></div>';
    }

    var resKey = cfg.resolution || "hd";
    var ctaSub = (selSt ? selSt.name : "") + " · " + (wObj ? wObj.name : "DÍA · DESPEJADO") + (isCirc ? (" · " + (cfg.laps || 3) + " VTAS") : "");

    return [
      '<section class="ss-card track" data-country="' + esc(selSt ? selSt.country : 'test') + '">',
      '  <header class="ss-ch">',
      '    <div class="ss-ch-l"><span class="ss-badge">PISTA</span><div><strong>ESCENARIO Y REGLAS</strong><small>SIN RIVALES IA PARA CUIDAR LOS FPS</small></div></div>',
      '    <span class="ss-count"><b>' + two(filtered.length) + '</b>/' + two(stages.length) + '</span>',
      '  </header>',
      '  <div class="ss-stage-hero">',
      '    <button type="button" class="ss-arr" data-ss-stagestep="-1" aria-label="Tramo anterior">&#8249;</button>',
      '    <div class="ss-stage-body">',
      '      <div class="ss-poster-box">' + poster + '</div>',
      '      <div class="ss-stage-meta">',
      '        <div class="ss-st-top"><span class="ss-st-ctry">' + esc(ctry ? ctry.name : 'PISTA') + ' · ' + esc(selSt ? selSt.code : '') + '</span><i class="cr-sc-ribbon ss-rib' + (ribCls ? ' ' + ribCls : '') + '">' + esc(ribbon) + '</i></div>',
      '        <h3>' + esc(selSt ? selSt.name : '—') + '</h3>',
      '        <div class="ss-st-stats"><span>' + (selSt && selSt.approxLengthKm ? (selSt.approxLengthKm + ' KM') : '—') + '</span><span>' + esc(effSurf) + '</span><span>ORO ' + formatGold(goldSec) + '</span></div>',
      '      </div>',
      '    </div>',
      '    <button type="button" class="ss-arr" data-ss-stagestep="1" aria-label="Tramo siguiente">&#8250;</button>',
      '  </div>',
      '  <div class="ss-chips ss-ctabs">' + cTabsHtml + '</div>',
      '  <div class="ss-list ss-stage-list" id="ss-list-st">' + stRows + '</div>',
      '  <div class="ss-weather-wrap">',
      '    <div class="ss-opt-block"><span class="ss-lbl">HORA</span><div class="ss-wchips t3">' + tHtml + '</div></div>',
      '    <div class="ss-opt-block"><span class="ss-lbl">CLIMA</span><div class="ss-wchips">' + cHtml + '</div></div>',
      lapsHtml,
      '  </div>',
      '  <div class="ss-rules-row">',
      '    <button type="button" class="ss-rule-btn on" id="ss-cycle-res" title="Cambiar resolución 2P"><span>RESOLUCIÓN</span><strong>' + (RES_LABELS[resKey] || 'HD') + '</strong></button>',
      '    <button type="button" class="ss-rule-btn' + (cfg.collisions ? ' on' : '') + '" id="ss-toggle-col" title="Choques entre P1 y P2"><span>COLISIÓN</span><strong>' + (cfg.collisions ? 'ON' : 'OFF') + '</strong></button>',
      '    <button type="button" class="ss-rule-btn' + (cfg.shadows ? ' on' : '') + '" id="ss-toggle-sh" title="Sombras dinámicas 2P"><span>SOMBRAS</span><strong>' + (cfg.shadows ? 'ON' : 'OFF') + '</strong></button>',
      '  </div>',
      '  <button type="button" class="cr6-play-cta ss-go" id="ss-btn-launch"><span class="cr6-play-txt"><strong>INICIAR CARRERA 2P</strong><small>' + esc(ctaSub) + '</small></span><span class="cr6-play-arr">&#9654;</span></button>',
      '</section>'
    ].join("\n");
  }

  function render() {
    var SS = window.CMR.SplitScreen;
    var cfg = SS ? SS.getConfig() : { car1Id: "", car2Id: "", stageId: "", weatherId: "day", laps: 3, collisions: true, shadows: false, resolution: "hd" };
    var cars = (window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : [];
    var stages = (window.CMR.StageData && window.CMR.StageData.STAGES) ? window.CMR.StageData.STAGES : [];
    var isMob = !!(window.CMR.Perf && window.CMR.Perf.isMobile && window.CMR.Perf.isMobile());

    return [
      '<div class="cr6-screen ss-screen">',
      '  <div class="cr6-head ss-head"><div><div class="cr6-kicker">MULTIJUGADOR LOCAL · ARRIBA / ABAJO · SIN AFECTAR EL MODO CARRERA</div><h2>PANTALLA DIVIDIDA (2P)</h2></div></div>',
      (isMob ? '  <div class="cr6-warn">Este modo está pensado para <b>PC</b> con teclado o dos gamepads. En celular puede resultar incómodo y bajar los FPS.</div>' : ''),
      '  <div class="ss-grid">',
      renderPlayerCard(1, cars, cfg.car1Id, filterCat1),
      renderPlayerCard(2, cars, cfg.car2Id, filterCat2),
      renderStageCard(stages, cfg),
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function saveListScrolls(rootEl) {
    if (!rootEl) return;
    var l1 = rootEl.querySelector("#ss-list-c1"); if (l1) savedScroll.c1 = l1.scrollTop;
    var l2 = rootEl.querySelector("#ss-list-c2"); if (l2) savedScroll.c2 = l2.scrollTop;
    var ls = rootEl.querySelector("#ss-list-st"); if (ls) savedScroll.st = ls.scrollTop;
  }

  function restoreListScrolls(rootEl) {
    if (!rootEl) return;
    var l1 = rootEl.querySelector("#ss-list-c1"); if (l1 && savedScroll.c1) l1.scrollTop = savedScroll.c1;
    var l2 = rootEl.querySelector("#ss-list-c2"); if (l2 && savedScroll.c2) l2.scrollTop = savedScroll.c2;
    var ls = rootEl.querySelector("#ss-list-st"); if (ls && savedScroll.st) ls.scrollTop = savedScroll.st;
  }

  function bindEvents(rootEl, refreshFn) {
    if (!rootEl || !window.CMR.SplitScreen) return;
    var SS = window.CMR.SplitScreen;
    var SD = window.CMR.StageData;
    var SC = window.CMR.StageCarousel;
    var cars = (window.CMR.CarSpecs && window.CMR.CarSpecs.getAll) ? window.CMR.CarSpecs.getAll() : [];
    var stages = (SD && SD.STAGES) ? SD.STAGES : [];

    restoreListScrolls(rootEl);

    function redraw() {
      saveListScrolls(rootEl);
      if (refreshFn) refreshFn();
    }

    function all(sel, fn) {
      var els = rootEl.querySelectorAll(sel);
      for (var i = 0; i < els.length; i++) els[i].onclick = fn;
    }

    all("[data-ss-cat]", function () {
      var p = this.getAttribute("data-ss-cat").split(":");
      if (p[0] === "2") { filterCat2 = p[1]; savedScroll.c2 = 0; }
      else { filterCat1 = p[1]; savedScroll.c1 = 0; }
      redraw();
    });

    all("[data-ss-pickcar]", function () {
      var p = this.getAttribute("data-ss-pickcar").split(":");
      var obj = {}; obj[p[0] === "2" ? "car2Id" : "car1Id"] = p[1];
      SS.setConfig(obj);
      redraw();
    });

    all("[data-ss-carstep]", function () {
      var p = this.getAttribute("data-ss-carstep").split(":");
      var who = p[0], dir = parseInt(p[1], 10) || 1;
      var list = filterCars(cars, who === "2" ? filterCat2 : filterCat1);
      if (!list.length) list = cars;
      if (!list.length) return;
      var key = who === "2" ? "car2Id" : "car1Id";
      var curId = SS.getConfig()[key];
      var idx = 0;
      for (var i = 0; i < list.length; i++) if (list[i].id === curId) { idx = i; break; }
      var obj = {}; obj[key] = list[(idx + dir + list.length) % list.length].id;
      SS.setConfig(obj);
      redraw();
    });

    all("[data-ss-country]", function () {
      filterCountry = this.getAttribute("data-ss-country") || "all";
      savedScroll.st = 0;
      redraw();
    });

    function selectStageById(sid) {
      var st = (SD && SD.getStageById) ? SD.getStageById(sid) : null;
      SS.setConfig({ stageId: sid, weatherId: (st && st.defaultWeather) ? st.defaultWeather : SS.getConfig().weatherId });
      redraw();
    }

    all("[data-ss-pickstage]", function () {
      selectStageById(this.getAttribute("data-ss-pickstage"));
    });

    all("[data-ss-stagestep]", function () {
      var dir = parseInt(this.getAttribute("data-ss-stagestep"), 10) || 1;
      var list = (SC && SC.filterStages) ? SC.filterStages(stages, filterCountry) : stages;
      if (!list.length) list = stages;
      if (!list.length) return;
      var curId = SS.getConfig().stageId;
      var idx = 0;
      for (var i = 0; i < list.length; i++) if (list[i].id === curId) { idx = i; break; }
      selectStageById(list[(idx + dir + list.length) % list.length].id);
    });

    all("[data-ss-time]", function () {
      var pw = (SD && SD.parseWeather) ? SD.parseWeather(SS.getConfig().weatherId) : { time: "day", cond: "clear" };
      var nextW = (SD && SD.composeWeather) ? SD.composeWeather(this.getAttribute("data-ss-time"), pw.cond) : this.getAttribute("data-ss-time");
      SS.setConfig({ weatherId: nextW });
      redraw();
    });

    all("[data-ss-cond]", function () {
      var pw = (SD && SD.parseWeather) ? SD.parseWeather(SS.getConfig().weatherId) : { time: "day", cond: "clear" };
      var nextW = (SD && SD.composeWeather) ? SD.composeWeather(pw.time, this.getAttribute("data-ss-cond")) : this.getAttribute("data-ss-cond");
      SS.setConfig({ weatherId: nextW });
      redraw();
    });

    all("[data-ss-laps]", function () {
      SS.setConfig({ laps: parseInt(this.getAttribute("data-ss-laps"), 10) || 3 });
      redraw();
    });

    var resBtn = rootEl.querySelector("#ss-cycle-res");
    if (resBtn) resBtn.onclick = function () {
      var cur = SS.getConfig().resolution || "hd";
      var next = RES_ORDER[(RES_ORDER.indexOf(cur) + 1) % RES_ORDER.length];
      SS.setConfig({ resolution: next });
      redraw();
    };
    var colBtn = rootEl.querySelector("#ss-toggle-col");
    if (colBtn) colBtn.onclick = function () {
      SS.setConfig({ collisions: !SS.getConfig().collisions });
      redraw();
    };
    var shBtn = rootEl.querySelector("#ss-toggle-sh");
    if (shBtn) shBtn.onclick = function () {
      SS.setConfig({ shadows: !SS.getConfig().shadows });
      redraw();
    };

    var goBtn = rootEl.querySelector("#ss-btn-launch");
    if (goBtn) goBtn.onclick = function () {
      var r = SS.start();
      if (r && !r.ok && window.CMR.CareerUI && window.CMR.CareerUI.notify) {
        window.CMR.CareerUI.notify("NO SE PUDO INICIAR", r.error, "err");
      }
    };

    if (window.CMR.GarageSetup && window.CMR.GarageSetup.requestThumbs) {
      window.CMR.GarageSetup.requestThumbs(rootEl);
    }
  }

  window.CMR.SplitScreenUI = {
    render: render,
    bindEvents: bindEvents
  };
})();
