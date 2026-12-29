// Secundarias compartidas (SEC01…SEC30): un manejador por identificador.
// inicial(): progreso vacío · escuchar(p, hecho): true al completarse · posible(c): falso si es imposible.
// Solo cuentan los hechos posteriores a la publicación. El progreso es de todo el equipo.

import { registrar } from '../nucleo.js';
import { esExterior, esBosque } from '../mapa.js';
import { robarMagia } from '../cartas.js';
import { curar, recuperarMagia } from '../combate.js';
import { sumarCopa } from './copa.js';

const NOCHE = 2; // noche y medianoche
const MEDIANOCHE = 3;

const conFicha = (c, filtro) => c.cat.mapa.puntos.filter(p => c.s.puntos[p.id].ficha && filtro(p));
const hayFichasEn = sala => c => conFicha(c, p => p.sala === sala).length > 0;

// Un hecho concreto basta
const una = (cond, posible = () => true) => ({ inicial: () => ({}), escuchar: (p, h) => cond(h), posible });

// Varios valores distintos de un hecho
const distintos = (cond, clave, n, posible = () => true) => ({
  inicial: () => ({ vistos: [] }),
  escuchar: (p, h) => {
    if (!cond(h)) return false;
    const k = clave(h);
    if (!p.vistos.includes(k)) p.vistos.push(k);
    return p.vistos.length >= n;
  },
  posible,
  meta: n
});

// Dos hechos distintos (en cualquier orden)
const ambos = (condA, condB) => ({
  inicial: () => ({ a: false, b: false }),
  escuchar: (p, h) => { if (condA(h)) p.a = true; if (condB(h)) p.b = true; return p.a && p.b; },
  posible: () => true
});

const explorar = h => h.tipo === 'explorar';
const actividad = sector => h => h.tipo === 'actividad' && h.sector === sector;
const entrar = h => h.tipo === 'entrarSector';

export const SECUNDARIAS = {
  SEC01: distintos(h => explorar(h) && h.mueble === 'estantería', h => h.punto, 2,
    c => conFicha(c, p => p.tipo === 'estantería').length >= 2),
  SEC02: una(h => explorar(h) && esBosque(h.sala) && h.fase >= NOCHE, c => conFicha(c, p => esBosque(p.sala)).length > 0),
  SEC03: una(h => h.tipo === 'abrir' && h.cofre, c => c.cat.mapa.puntos.some(p => c.s.puntos[p.id].cerrado)),
  SEC04: ambos(actividad(9), actividad(12)),
  SEC05: una(h => explorar(h) && h.sala === 4, hayFichasEn(4)),
  SEC06: distintos(entrar, h => h.sector, 3),
  SEC07: { inicial: () => ({ n: 0 }), escuchar: (p, h) => (explorar(h) && h.retirada ? ++p.n : p.n) >= 3, posible: c => conFicha(c, () => true).length >= 3, meta: 3 },
  SEC08: una(h => explorar(h) && h.sala === 13, hayFichasEn(13)),
  SEC09: distintos(h => explorar(h) && esExterior(h.sala), h => h.sala, 2,
    c => new Set(conFicha(c, p => esExterior(p.sala)).map(p => p.sala)).size >= 2),
  SEC10: una(h => h.tipo === 'actividad' && esExterior(h.sector) && h.fase >= NOCHE),
  SEC11: una(h => h.tipo === 'mirar'),
  SEC12: una(h => h.tipo === 'regalar', c => c.s.jugadores.length >= 2),
  SEC13: una(h => h.tipo === 'rastrear'),
  SEC14: una(h => h.tipo === 'derrotar'),
  SEC15: una(h => h.tipo === 'descansar' && h.exterior),
  SEC16: distintos(h => h.tipo === 'cruzarPaso', h => h.paso, 2),
  SEC17: una(h => explorar(h) && h.mueble === 'armario', c => conFicha(c, p => p.tipo === 'armario').length > 0),
  SEC18: una(h => explorar(h) && h.retirada && h.fase === MEDIANOCHE, c => conFicha(c, () => true).length > 0),
  SEC19: una(actividad(15)),
  SEC20: {
    inicial: () => ({ bosque: false }),
    escuchar: (p, h) => {
      if (!entrar(h)) return false;
      if (esBosque(h.sector)) p.bosque = true;
      else if (h.sector === 3 && p.bosque) return true;
      return false;
    },
    posible: () => true
  },
  SEC21: ambos(h => entrar(h) && h.sector === 8, h => entrar(h) && h.sector === 15),
  SEC22: una(h => h.tipo === 'entrarCastillo'),
  SEC23: distintos(h => explorar(h) && h.mueble.startsWith('cofre'), h => h.punto, 2,
    c => conFicha(c, p => p.tipo.startsWith('cofre')).length >= 2),
  SEC24: una(actividad(5)),
  SEC25: una(h => h.tipo === 'pasos' && h.total >= 7),
  SEC26: una(actividad(3)),
  SEC27: una(h => explorar(h) && h.sala === 9, hayFichasEn(9)),
  SEC28: distintos(h => entrar(h) && h.fase >= NOCHE, h => h.sector, 2),
  SEC29: una(h => explorar(h) && h.sala === 7, hayFichasEn(7)),
  SEC30: una(h => h.tipo === 'aprender')
};

const PREMIOS = {
  Carta: (c, j) => robarMagia(c, j, 1, 'secundaria'),
  Doble: (c, j) => robarMagia(c, j, 2, 'secundaria'),
  Vida: (c, j) => { const n = curar(j, 2); registrar(c, `❤️ ${j.nombre} recupera ${n} corazones`); },
  Magia: (c, j) => { const n = recuperarMagia(j, 2); registrar(c, `🔵 ${j.nombre} recupera ${n} de magia`); },
  Vista: (c, j) => { c.s.cola.push({ t: 'mirar', j: j.id, n: 2, ambito: 'cualquiera', origen: 'secundaria' }); }
};

// Publica la siguiente secundaria posible, sin reemplazo. Si se agotan, el espacio se oculta.
export function publicarSecundaria(c) {
  const { s, cat } = c;
  while (s.mazoSecundarias.length) {
    const id = s.mazoSecundarias.shift();
    if (!SECUNDARIAS[id].posible(c)) {
      s.secundariasOmitidas.push(id);
      continue;
    }
    s.secundaria = { id, progreso: SECUNDARIAS[id].inicial() };
    registrar(c, `📋 Nueva secundaria: ${cat.secundarias[id].nombre} — ${cat.secundarias[id].objetivo} (premio: ${cat.secundarias[id].premio})`, 'secundaria');
    return;
  }
  s.secundaria = null;
  registrar(c, 'No quedan más secundarias');
}

// Escucha cada hecho una sola vez. Cobra quien hizo la última acción.
export function escucharSecundaria(c, hecho) {
  const { s, cat } = c;
  if (!s.secundaria || !hecho.jugador) return;
  const { id, progreso } = s.secundaria;
  if (!SECUNDARIAS[id].escuchar(progreso, hecho)) return;
  const j = s.jugadores.find(x => x.id === hecho.jugador);
  const def = cat.secundarias[id];
  s.secundariasHechas.push(id);
  s.secundaria = null;
  registrar(c, `✅ Secundaria completada: ${def.nombre}. Premio para ${j.nombre}: ${def.premio}`, 'secundaria');
  c.hechos.push({ tipo: 'secundariaCompletada', id, jugador: j.id });
  if (cat.config.copa) sumarCopa(c, j.id, cat.config.copa.secundaria);
  PREMIOS[def.premio](c, j);
  publicarSecundaria(c);
}

export { PREMIOS };
