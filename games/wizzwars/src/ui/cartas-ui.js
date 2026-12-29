// Cartas en formato 5:7: cara, dorso, huecos vacíos y animaciones (robar y repartir).
// Solo construye DOM; qué se puede hacer con cada carta lo decide app.js con el motor.

import { el } from './dialogos.js';

// Ilustración de cada carta (por identificador de catálogo, no por nombre)
export const ARTE = {
  MAG01: '⚡', MAG02: '🔓', MAG03: '🔥', MAG04: '🔰', MAG05: '🧲', MAG06: '👁️', MAG07: '💨', MAG08: '💣',
  MAG09: '💫', MAG10: '🦌', MAG11: '🗝️', MAG12: '❤️', MAG13: '💧', MAG14: '🍫', MAG15: '👢', MAG16: '🧹',
  MAG17: '🪄', MAG18: '🧥', MAG19: '🔑', MAG20: '🛡️', MAG21: '👻', MAG22: '🦉', MAG23: '🩺', MAG24: '🧭',
  MAG25: '🎓', MAG26: '🔮', MAG27: '💖'
};

export const NOMBRE_TIPO = {
  inicial: 'Hechizo', hechizo: 'Hechizo', especial: 'Hechizo especial', consumible: 'Consumible',
  equipo: 'Equipo', ayuda: 'Ayuda', mejora: 'Mejora'
};

const sinMovimiento = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Cara de una carta. `id` es el identificador de la copia (para animarla y abrirla).
export function cartaEl(cat, tipoId, { id = null, clase = '', etiqueta = 'div', alClick = null } = {}) {
  const d = cat.magia[tipoId];
  const alcance = d.alcance === 'global' ? 'global' : Number(d.alcance) || 0;
  return el(etiqueta, {
    clase: `carta carta-${d.tipo} ${clase}`.trim(),
    'data-carta': id,
    type: etiqueta === 'button' ? 'button' : null,
    'aria-label': `${d.nombre}: ${d.efecto}`,
    title: d.nombre,
    alClick
  },
  el('span', { clase: 'carta-marco' },
    el('span', { clase: 'carta-nombre', texto: d.nombre }),
    el('span', { clase: 'carta-arte', 'aria-hidden': 'true' }, el('span', { texto: ARTE[tipoId] || '✨' })),
    el('span', { clase: 'carta-tipo', texto: NOMBRE_TIPO[d.tipo] || d.tipo }),
    el('span', { clase: 'carta-efecto', texto: d.efecto })),
  d.coste ? el('span', { clase: 'carta-coste', texto: d.coste, title: `Cuesta ${d.coste} de magia` }) : null,
  alcance ? el('span', { clase: 'carta-alcance', texto: alcance === 'global' ? '∞' : '🎯' + alcance, title: alcance === 'global' ? 'Alcance global' : `Alcance ${alcance}` }) : null);
}

export const dorsoEl = (clase = '') => el('span', { clase: ('carta carta-dorso ' + clase).trim(), 'aria-hidden': 'true' }, el('span', { clase: 'carta-marco' }));

export const huecoEl = texto => el('span', { clase: 'carta carta-hueco', 'aria-hidden': 'true' }, el('span', { texto }));

// Un dorso vuela del mazo a su sitio en la mano y allí se voltea.
export function animarRobo(origen, destino, retraso = 0) {
  if (!origen || !destino || typeof destino.animate !== 'function' || sinMovimiento()) return;
  const a = origen.getBoundingClientRect();
  const b = destino.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const volador = dorsoEl('carta-volando');
  Object.assign(volador.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(volador);
  destino.style.visibility = 'hidden';
  const dx = b.left - a.left, dy = b.top - a.top, s = b.width / a.width;
  const vuelo = volador.animate([
    { transform: 'translate(0, 0) scale(1) rotate(0deg)' },
    { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 30}px) scale(${((1 + s) / 2) * 1.2}) rotate(-10deg)`, offset: 0.5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotate(0deg)` }
  ], { duration: 560, delay: retraso, easing: 'cubic-bezier(.3,.7,.35,1)', fill: 'both' });
  const terminar = () => {
    volador.remove();
    destino.style.visibility = '';
    destino.animate([
      { transform: 'perspective(500px) rotateY(90deg)' },
      { transform: 'perspective(500px) rotateY(0deg)' }
    ], { duration: 260, easing: 'ease-out' });
    destino.classList.add('recien');
    setTimeout(() => destino.classList.remove('recien'), 1600);
  };
  vuelo.onfinish = terminar;
  vuelo.oncancel = terminar;
}

// Las cartas de la mano anterior se desvanecen hacia un lado.
export function retirar(contenedor, haciaX) {
  if (!contenedor || !contenedor.children.length || typeof contenedor.animate !== 'function' || sinMovimiento()) return;
  const padre = contenedor.parentElement;
  const fantasma = contenedor.cloneNode(true);
  fantasma.removeAttribute('id');
  fantasma.classList.add('mano-fantasma');
  Object.assign(fantasma.style, {
    left: contenedor.offsetLeft + 'px', top: contenedor.offsetTop + 'px',
    width: contenedor.offsetWidth + 'px', height: contenedor.offsetHeight + 'px'
  });
  fantasma.scrollTop = contenedor.scrollTop;
  padre.append(fantasma);
  fantasma.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${haciaX}px)` }], { duration: 260, easing: 'ease-in', fill: 'forwards' })
    .onfinish = () => fantasma.remove();
}

// Las cartas de la mano nueva llegan una tras otra.
export function repartir(contenedores) {
  if (sinMovimiento()) return;
  let i = 0;
  for (const c of contenedores) {
    for (const k of c.querySelectorAll('.carta:not(.carta-hueco)')) {
      if (typeof k.animate !== 'function') continue;
      k.animate([
        { opacity: 0, transform: 'translateY(-24px) rotate(-8deg) scale(.8)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 320, delay: 120 + 70 * i++, easing: 'cubic-bezier(.3,.7,.35,1.2)', fill: 'backwards' });
    }
  }
}
