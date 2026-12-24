/* ==========================================================
   STAGEMETRY v6.0 — Registro Central de Metadatos y Créditos Musicales
   Para sumar nuevas canciones en el futuro, agregá un objeto al array
   `TRACKS` y la pantalla de Créditos y MusicPlayer se actualizan solos.
   ========================================================== */
(function () {
  "use strict";
  window.CMR = window.CMR || {};

  var TRACKS = [
    {
      id: "track_01",
      number: "01",
      src: "assets/audio/music/458_italia.mp3",
      title: "458 ITALIA",
      artist: "DXCD77",
      year: "2025",
      sourceUrl: "https://music.youtube.com/watch?v=mp4Mrsy4yHk",
      sourceLabel: "YouTube Music",
      attribution: "℗ 2025 DXCD77 · Provided to YouTube by DXCD77"
    },
    {
      id: "track_02",
      number: "02",
      src: "assets/audio/music/back_to_house.mp3",
      title: "BACK TO HOUSE",
      artist: "SLXMY, DXCD77",
      year: "2024",
      sourceUrl: "https://music.youtube.com/watch?v=QYkx4CxWiKU",
      sourceLabel: "YouTube Music",
      attribution: "℗ 2024 DXCD77 · Provided to YouTube by DXCD77"
    },
    {
      id: "track_03",
      number: "03",
      src: "assets/audio/music/space_attack.mp3",
      title: "SPACE ATTACK",
      artist: "Trickert",
      year: "2026",
      sourceUrl: "https://music.youtube.com/playlist?list=OLAK5uy_mxA3mcN7uFzPsrT6M5IKvpUiSWBCVep28&si=IiWHoMSgCKYE38wT&drli=1",
      sourceLabel: "YouTube Music",
      attribution: "℗ 2026 Trickert"
    },
    {
      id: "track_04",
      number: "04",
      src: "assets/audio/music/underground.mp3",
      title: "UNDERGROUND",
      artist: "Trickert",
      year: "2026",
      sourceUrl: "https://music.youtube.com/watch?v=zpI1oEDO1hU&si=oST7IXGRKgneo9w9&drli=1",
      sourceLabel: "YouTube Music",
      attribution: "℗ 2026 Trickert"
    }
  ];

  function getAll() {
    return TRACKS.slice();
  }

  function getBySrc(src) {
    if (!src) return null;
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].src === src) return TRACKS[i];
    }
    return null;
  }

  function getById(id) {
    if (!id) return null;
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].id === id) return TRACKS[i];
    }
    return null;
  }

  window.CMR.MusicCredits = {
    tracks: TRACKS,
    licenseNotice: "La atribución y los enlaces en esta sección reconocen a los artistas originales y no constituyen una licencia de distribución. Todos los derechos pertenecen a sus respectivos autores y titulares. Antes de distribuir públicamente cualquier versión, verificá contar con los permisos o licencias correspondientes.",
    getAll: getAll,
    getBySrc: getBySrc,
    getById: getById
  };
})();
