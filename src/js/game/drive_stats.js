/* ==========================================================
   Stagemetry v5.4 — Estadísticas de manejo y comparación por sector
   - Por pasada: velocidad máxima y promedio, golpes, saltos, tiempo en
     el aire y los tres sectores comparados con tu mejor pasada.
   - De carrera: kilómetros, tramos sin golpes, salto más largo.
   Guarda en una clave nueva; no toca las claves existentes.
   ========================================================== */
(function () {
  window.CMR = window.CMR || {};

  var KEY_CAREER = "cmr04_v2_drive_stats";
  var run = emptyRun();
  var lastRun = null;

  function emptyRun() {
    return { distance: 0, driveTime: 0, topSpeed: 0, impacts: 0, jumps: 0, airTime: 0, longestAir: 0 };
  }

  function emptyCareer() {
    return { km: 0, stages: 0, cleanStages: 0, topSpeed: 0, impacts: 0, jumps: 0, longestAir: 0 };
  }

  function loadCareer() {
    try {
      var raw = localStorage.getItem(KEY_CAREER);
      var parsed = raw ? JSON.parse(raw) : null;
      return Object.assign(emptyCareer(), parsed && typeof parsed === "object" ? parsed : {});
    } catch (e) { return emptyCareer(); }
  }

  function saveCareer(c) {
    try { localStorage.setItem(KEY_CAREER, JSON.stringify(c)); } catch (e) {}
  }

  function isNum(v) { return typeof v === "number" && isFinite(v); }

  // Los tres sectores de una pasada, cada uno comparado con el mismo sector de la mejor pasada anterior.
  // Sin parcial o sin marca anterior, la diferencia queda vacía (null).
  function compareSectors(time, splits, prev) {
    var s1 = splits && isNum(splits.s1) ? splits.s1 : null;
    var s2 = splits && isNum(splits.s2) ? splits.s2 : null;
    var cur = [
      s1,
      (s1 !== null && s2 !== null) ? s2 - s1 : null,
      (s2 !== null && isNum(time)) ? time - s2 : null
    ];
    var p1 = prev && prev.splits && isNum(prev.splits.s1) ? prev.splits.s1 : null;
    var p2 = prev && prev.splits && isNum(prev.splits.s2) ? prev.splits.s2 : null;
    var pt = prev && isNum(prev.time) ? prev.time : null;
    var old = [
      p1,
      (p1 !== null && p2 !== null) ? p2 - p1 : null,
      (p2 !== null && pt !== null) ? pt - p2 : null
    ];
    var out = [];
    for (var i = 0; i < 3; i++) {
      out.push({
        label: "SECTOR " + (i + 1),
        time: cur[i],
        diff: (cur[i] !== null && old[i] !== null) ? cur[i] - old[i] : null
      });
    }
    return out;
  }

  // Resumen de una pasada: promedio en km/h a partir de distancia y tiempo.
  function summarize(r, stageTime) {
    var t = isNum(stageTime) && stageTime > 0 ? stageTime : r.driveTime;
    return {
      topSpeed: Math.round(r.topSpeed),
      avgSpeed: t > 0 ? Math.round((r.distance / t) * 3.6) : 0,
      km: Math.round(r.distance / 10) / 100,
      impacts: r.impacts,
      jumps: r.jumps,
      airTime: Math.round(r.airTime * 10) / 10,
      longestAir: Math.round(r.longestAir * 100) / 100,
      clean: r.impacts === 0
    };
  }

  function addToCareer(career, summary) {
    var c = Object.assign(emptyCareer(), career);
    c.km = Math.round((c.km + summary.km) * 100) / 100;
    c.stages += 1;
    if (summary.clean) c.cleanStages += 1;
    c.topSpeed = Math.max(c.topSpeed, summary.topSpeed);
    c.impacts += summary.impacts;
    c.jumps += summary.jumps;
    c.longestAir = Math.max(c.longestAir, summary.longestAir);
    return c;
  }

  function fmtSec(v) {
    if (!isNum(v)) return "--";
    var m = Math.floor(v / 60), s = v - m * 60;
    return (m > 0 ? m + ":" + (s < 10 ? "0" : "") : "") + s.toFixed(2);
  }

  function fmtDiff(d) {
    if (!isNum(d)) return '<em class="cr-ds-none">sin marca anterior</em>';
    return '<em class="' + (d <= 0 ? "cr-ds-fast" : "cr-ds-slow") + '">' + (d <= 0 ? "-" : "+") + Math.abs(d).toFixed(2) + ' s</em>';
  }

  function renderRunHtml() {
    if (!lastRun) return "";
    var s = lastRun.summary, sec = lastRun.sectors, rows = "";
    for (var i = 0; i < sec.length; i++) {
      rows += '<div class="cr-ds-sector"><span>' + sec[i].label + '</span><strong>' + fmtSec(sec[i].time) + '</strong>' + fmtDiff(sec[i].diff) + '</div>';
    }
    return [
      '<div class="cr-drive-stats">',
      '  <div class="cr-ds-title">Sectores contra tu mejor pasada</div>',
      '  <div class="cr-ds-sectors">' + rows + '</div>',
      '  <div class="cr-ds-title">Cómo manejaste</div>',
      '  <div class="cr-ds-grid">',
      '    <div><span>Velocidad máxima</span><strong>' + s.topSpeed + ' km/h</strong></div>',
      '    <div><span>Velocidad promedio</span><strong>' + s.avgSpeed + ' km/h</strong></div>',
      '    <div><span>Golpes</span><strong>' + (s.clean ? "ninguno" : s.impacts) + '</strong></div>',
      '    <div><span>Saltos</span><strong>' + s.jumps + (s.jumps ? ' (' + s.longestAir.toFixed(2) + ' s el más largo)' : '') + '</strong></div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  function renderCareerHtml() {
    var c = loadCareer();
    return [
      '<div class="cr-drive-stats cr-ds-career">',
      '  <div class="cr-ds-title">Tu manejo hasta hoy</div>',
      '  <div class="cr-ds-grid">',
      '    <div><span>Kilómetros corridos</span><strong>' + c.km.toFixed(1) + ' km</strong></div>',
      '    <div><span>Tramos terminados</span><strong>' + c.stages + '</strong></div>',
      '    <div><span>Tramos sin golpes</span><strong>' + c.cleanStages + '</strong></div>',
      '    <div><span>Velocidad máxima</span><strong>' + c.topSpeed + ' km/h</strong></div>',
      '    <div><span>Golpes</span><strong>' + c.impacts + '</strong></div>',
      '    <div><span>Salto más largo</span><strong>' + c.longestAir.toFixed(2) + ' s</strong></div>',
      '  </div>',
      '</div>'
    ].join("\n");
  }

  window.CMR.DriveStats = {
    compareSectors: compareSectors,
    summarize: summarize,
    addToCareer: addToCareer,
    getRun: function () { return Object.assign({}, run); },
    getLastRun: function () { return lastRun; },
    getCareer: loadCareer,
    renderRunHtml: renderRunHtml,
    renderCareerHtml: renderCareerHtml
  };

  if (!window.CMR.Events) return;

  window.CMR.Events.on("stage:loaded", function (data) { if (data && data.preserved) return; run = emptyRun(); lastRun = null; });

  window.CMR.Events.on("engine:frame", function (p) {
    if (!p || !p.physics) return;
    var sm = window.CMR.StageManager;
    if (!sm || !sm.getStageTime || sm.getStageTime() <= 0 || (sm.isStageFinished && sm.isStageFinished())) return;
    var phys = p.physics, dt = p.dt || 0;
    run.driveTime += dt;
    run.distance += Math.abs(phys.speedMs || 0) * dt;
    if (phys.speedKmh > run.topSpeed) run.topSpeed = phys.speedKmh;
    if (phys.grounded === false) run.airTime += dt;
  });

  window.CMR.Events.on("physics:impact", function (d) {
    if (d && !d.soft && d.speed >= 4.2) run.impacts += 1;
  });

  window.CMR.Events.on("physics:landing", function (d) {
    if (!d || !isNum(d.airTime) || d.airTime < 0.35) return;
    run.jumps += 1;
    if (d.airTime > run.longestAir) run.longestAir = d.airTime;
  });

  // Se registra antes que los módulos que guardan el récord: todavía ve la marca anterior.
  window.CMR.Events.on("stage:finish", function (data) {
    if (!data) return;
    var prev = (window.CMR.Storage && data.stageId) ? window.CMR.Storage.getRecord(data.stageId) : null;
    var summary = summarize(run, data.time);
    lastRun = { stageId: data.stageId, time: data.time, summary: summary, sectors: compareSectors(data.time, data.splits, prev) };
    saveCareer(addToCareer(loadCareer(), summary));
    window.CMR.Events.emit("drivestats:run", lastRun);
  });
})();
