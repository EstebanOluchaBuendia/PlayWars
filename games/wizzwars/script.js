// WizzWars · punto de entrada. Necesita servirse por http (GitHub Pages o un servidor local)
// porque usa módulos ES y carga los catálogos con fetch.
import { iniciar } from './src/ui/app.js';

if (window.top === window) document.documentElement.classList.add('suelto');

// Mantener la pantalla encendida durante la partida, si el navegador lo permite
let bloqueo = null;
async function pedirBloqueo() {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !bloqueo) {
      bloqueo = await navigator.wakeLock.request('screen');
      bloqueo.addEventListener('release', () => { bloqueo = null; });
    }
  } catch { /* sin permiso o sin soporte */ }
}
document.addEventListener('visibilitychange', pedirBloqueo);
document.addEventListener('pointerdown', pedirBloqueo, { once: true });

iniciar().catch(e => {
  console.error(e);
  const aviso = document.getElementById('aviso-carga');
  if (aviso) aviso.textContent = 'Error al iniciar WizzWars: ' + e.message;
});
