// PLAY WARS · navegación común.
// Rutas con almohadilla (#/inicio, #/lifetap, #/wizzwars…): funcionan en GitHub Pages
// sin servidor y permiten usar el botón «atrás» y guardar enlaces directos.
//
// Cada juego se abre en su propio iframe la primera vez que se visita y ese iframe
// no se destruye al cambiar de pestaña: solo se oculta. Así la partida sigue tal cual
// en memoria, y los estilos y scripts de un juego no pueden chocar con los de otro.

(function () {
  'use strict';

  const juegos = PlayWars.juegos;
  const vistas = document.getElementById('vistas');
  const pestanas = document.getElementById('pestanas');
  const tituloBase = 'PLAY WARS';
  const marcos = {};

  const inicio = { id: 'inicio', titulo: 'Inicio', corto: 'Inicio', icono: 'assets/icons/inicio.svg' };

  function rutaActual() {
    const m = location.hash.match(/^#\/([\w-]+)/);
    const id = m ? m[1] : 'inicio';
    return juegos.some(j => j.id === id) ? id : 'inicio';
  }

  function crearPestana(destino) {
    const a = document.createElement('a');
    a.className = 'pw-pestana';
    a.href = '#/' + destino.id;
    a.dataset.ruta = destino.id;
    const icono = document.createElement('img');
    icono.className = 'pw-pixel';
    icono.src = destino.icono;
    icono.alt = '';
    const largo = document.createElement('span');
    largo.className = 'pw-pestana-largo';
    largo.textContent = destino.titulo;
    const corto = document.createElement('span');
    corto.className = 'pw-pestana-corto';
    corto.textContent = destino.corto;
    corto.setAttribute('aria-hidden', 'true');
    a.append(icono, largo, corto);
    return a;
  }

  function marcoDe(juego) {
    if (!marcos[juego.id]) {
      const marco = document.createElement('iframe');
      marco.className = 'pw-vista pw-marco';
      marco.dataset.ruta = juego.id;
      marco.title = juego.titulo;
      marco.src = juego.ruta;
      vistas.append(marco);
      marcos[juego.id] = marco;
    }
    return marcos[juego.id];
  }

  function mostrar() {
    const ruta = rutaActual();
    const juego = juegos.find(j => j.id === ruta);
    if (juego) marcoDe(juego);

    vistas.querySelectorAll('.pw-vista').forEach(vista => {
      const activa = vista.dataset.ruta === ruta;
      vista.classList.toggle('es-activa', activa);
      vista.inert = !activa;
      vista.setAttribute('aria-hidden', String(!activa));
    });

    pestanas.querySelectorAll('.pw-pestana').forEach(p => {
      if (p.dataset.ruta === ruta) p.setAttribute('aria-current', 'page');
      else p.removeAttribute('aria-current');
    });

    document.title = juego ? juego.titulo + ' · ' + tituloBase : tituloBase;
  }

  pestanas.append(crearPestana(inicio), ...juegos.map(crearPestana));
  addEventListener('hashchange', mostrar);
  mostrar();

  PlayWars.navegacion = { mostrar, rutaActual };
})();
