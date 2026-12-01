// Música de la web del constructor de mazos (celular). La copia publicar-web.js como publicar/musica-web.js.
(function () {
  'use strict';
  const CLAVE = 'lotr-musica-mazos';
  const leer = () => { try { return localStorage.getItem(CLAVE) !== 'no'; } catch (e) { return true; } };
  let activa = leer();
  const audio = new Audio('assets/audio/menu.mp3');
  audio.loop = true; audio.preload = 'none'; audio.volume = 0.5;

  const b = document.createElement('button');
  b.type = 'button'; b.id = 'musica'; b.className = 'b sec';
  const dibujar = () => {
    const suena = activa && !audio.paused;
    b.textContent = suena ? '🔊' : '🔇';
    b.setAttribute('aria-label', suena ? 'Quitar la música' : 'Poner música');
    b.setAttribute('aria-pressed', String(suena));
  };
  const sonar = () => { if (activa && audio.paused && !document.hidden) audio.play().catch(() => {}); };
  b.onclick = () => {
    activa = !(activa && !audio.paused);
    try { localStorage.setItem(CLAVE, activa ? 'si' : 'no'); } catch (e) { /* sin almacenamiento */ }
    if (activa) sonar(); else audio.pause();
    dibujar();
  };
  document.getElementById('cab').appendChild(b);
  audio.addEventListener('play', dibujar); audio.addEventListener('pause', dibujar);
  // el navegador solo deja sonar después de que se toca la página
  for (const t of ['click', 'touchend', 'keydown']) document.addEventListener(t, (e) => { if (e.target !== b) sonar(); }, true);
  // al salir del navegador o apagar la pantalla, se pausa
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else sonar(); });
  dibujar(); sonar();
})();
