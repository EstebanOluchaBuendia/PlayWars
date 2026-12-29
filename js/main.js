// PLAY WARS · página de inicio: logotipo de píxeles y tarjetas de los juegos.

(function () {
  'use strict';

  // Letras de 5×7 píxeles, las mismas del logotipo de Lifetap.
  // Cada carácter de la cadena es una fila en base 32; los bits marcan los píxeles encendidos.
  const letras = { P: 'UHHUGGG', L: 'GGGGGGV', A: 'EHHVHHH', Y: 'HHAA444', W: 'HHHLLLA', R: 'UHHUKIH', S: 'FGGE11U' };
  const ejercitos = ['#ff5850', '#569dff', '#42d37c'];

  // Dibuja «PLAY WARS» en un canvas de 53×9; la última S lleva los colores de los tres ejércitos.
  function dibujarLogo(canvas) {
    const texto = 'PLAY WARS';
    canvas.width = 53;
    canvas.height = 9;
    const c = canvas.getContext('2d');
    [...texto].forEach((letra, i) => [...(letras[letra] || '')].forEach((fila, y) => {
      for (let x = 0; x < 5; x++) {
        if (!(parseInt(fila, 32) & (16 >> x))) continue;
        c.fillStyle = '#100f19';
        c.fillRect(i * 6 + x, y + 1, 1, 2);
        c.fillStyle = i === texto.length - 1 ? ejercitos[Math.floor(y * 3 / 7)] : y < 4 ? '#fff9e6' : '#d6d5ca';
        c.fillRect(i * 6 + x, y, 1, 1);
      }
    }));
  }

  function crearTarjeta(juego) {
    const li = document.createElement('li');
    li.className = 'pw-tarjeta';
    li.style.setProperty('--acento', juego.acento);

    const enDesarrollo = juego.estado === 'en-desarrollo';
    const a = document.createElement('a');
    a.className = 'pw-tarjeta-enlace';
    a.href = '#/' + juego.id;

    const figura = document.createElement('div');
    figura.className = 'pw-tarjeta-imagen';
    const portada = document.createElement('img');
    portada.src = juego.portada;
    portada.alt = '';
    portada.loading = 'lazy';
    const sello = document.createElement('span');
    sello.className = 'pw-sello' + (enDesarrollo ? ' es-en-desarrollo' : '');
    sello.textContent = enDesarrollo ? 'En desarrollo' : 'Disponible';
    figura.append(portada, sello);

    const cuerpo = document.createElement('div');
    cuerpo.className = 'pw-tarjeta-cuerpo';
    const titulo = document.createElement('h3');
    const icono = document.createElement('img');
    icono.className = 'pw-pixel';
    icono.src = juego.icono;
    icono.alt = '';
    titulo.append(icono, juego.titulo);
    const texto = document.createElement('p');
    texto.textContent = juego.descripcion;
    const boton = document.createElement('span');
    boton.className = 'pw-boton';
    boton.setAttribute('aria-hidden', 'true');
    boton.textContent = juego.boton + ' ▸';
    cuerpo.append(titulo, texto, boton);

    a.append(figura, cuerpo);
    li.append(a);
    return li;
  }

  document.querySelectorAll('canvas[data-logo]').forEach(dibujarLogo);
  document.getElementById('tarjetas').append(...PlayWars.juegos.map(crearTarjeta));
})();
