// PLAY WARS · ayuda común para las páginas de los juegos.
// Inclúyelo al final de la página del juego, después de su propio script:
//   <script src="../../js/marco-juego.js" data-juego="ID"></script>
//
// Dentro de la plataforma (iframe) no hace nada. Si alguien abre la página del juego
// directamente, añade un botón pequeño para volver al inicio de PLAY WARS.
// No usa variables globales ni clases que puedan chocar con las del juego.

(function () {
  'use strict';
  if (window.top !== window) return;

  const script = document.currentScript;
  const raiz = new URL('../', script.src);
  const enlace = document.createElement('a');
  enlace.href = new URL('index.html#/inicio', raiz).href;
  enlace.textContent = '⌂ PLAY WARS';
  enlace.setAttribute('aria-label', 'Volver al inicio de PLAY WARS');
  Object.assign(enlace.style, {
    position: 'fixed',
    top: 'max(8px, env(safe-area-inset-top))',
    left: 'max(8px, env(safe-area-inset-left))',
    zIndex: '1000',
    padding: '8px 12px',
    font: "bold 13px 'Courier New', monospace",
    color: '#ffe1a0',
    background: '#231921e6',
    border: '1px solid #cc8952',
    borderRadius: '5px',
    textDecoration: 'none'
  });
  document.body.append(enlace);
})();
