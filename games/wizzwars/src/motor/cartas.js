// Mazo mágico: robar, recibir cartas, capacidad del inventario y descartes.

import { barajar } from './azar.js';
import { registrar, emitir } from './nucleo.js';

export const tipoCarta = (s, carta) => s.cartas[carta];
export const defCarta = (c, carta) => c.cat.magia[c.s.cartas[carta]];
export const nombreCarta = (c, carta) => defCarta(c, carta).nombre;

export const tieneEquipo = (s, j, tipo) => j.objetos.some(k => s.cartas[k] === tipo);
export const conoceHechizo = (s, j, tipo) => j.hechizos.some(k => s.cartas[k] === tipo);

// Saca una carta de la parte de arriba del mazo; si se agota, baraja solo su descarte.
export function sacarCartaMagia(c) {
  const { s } = c;
  if (!s.mazoMagia.length) {
    if (!s.descarteMagia.length) return null;
    s.mazoMagia = barajar(s.rng, s.descarteMagia);
    s.descarteMagia = [];
    s.conocidas.magiaArriba = [];
    registrar(c, '🔀 Se baraja el descarte mágico para formar un mazo nuevo');
  }
  const carta = s.mazoMagia.shift();
  if (s.conocidas.magiaArriba.length) s.conocidas.magiaArriba.shift();
  return carta;
}

// Robos de uno en uno. Si mazo y descarte están vacíos se registra el robo omitido.
export function robarMagia(c, j, n, motivo = '') {
  const { s } = c;
  if (n <= 0) return;
  for (let i = 0; i < n; i++) {
    s.estadisticas.robosIntentados++;
    const carta = sacarCartaMagia(c);
    if (!carta) {
      s.estadisticas.robosOmitidos++;
      registrar(c, `Sin cartas mágicas en mazo ni descarte: robo omitido${motivo ? ' (' + motivo + ')' : ''}`, 'aviso');
      emitir(c, { tipo: 'roboOmitido', jugador: j.id });
      continue;
    }
    recibirCarta(c, j, carta);
  }
  s.cola.push({ t: 'capacidad', j: j.id });
}

export function recibirCarta(c, j, carta) {
  const { s } = c;
  const def = defCarta(c, carta);
  emitir(c, { tipo: 'roba', jugador: j.id, carta });
  switch (def.tipo) {
    case 'inicial':
    case 'hechizo':
    case 'especial':
      if (conoceHechizo(s, j, def.id)) {
        // La copia se aparta hasta el final de la partida y se roba otra carta en su lugar.
        s.perdidas.push(carta);
        registrar(c, `📜 ${j.nombre} ya conoce ${def.nombre}: aparta la copia y roba otra carta`);
        emitir(c, { tipo: 'hechizoRepetido', jugador: j.id, carta });
        const otra = sacarCartaMagia(c);
        if (otra) recibirCarta(c, j, otra);
        else registrar(c, 'Sin cartas mágicas en mazo ni descarte: no hay carta de repuesto', 'aviso');
      } else {
        j.hechizos.push(carta);
        registrar(c, `📜 ${j.nombre} aprende ${def.nombre}`);
        emitir(c, { tipo: 'aprender', jugador: j.id, carta });
      }
      break;
    case 'consumible':
    case 'equipo':
      j.objetos.push(carta);
      registrar(c, `🎒 ${j.nombre} consigue ${def.nombre}`);
      break;
    case 'ayuda':
      j.ayudas.push(carta);
      registrar(c, `🤝 ${j.nombre} consigue la ayuda ${def.nombre}`);
      break;
    case 'mejora':
      j.mejoras.push(carta);
      if (def.id === 'MAG26') { j.magiaMax++; j.magia++; }
      if (def.id === 'MAG27') { j.vidaMax++; if (j.activo) j.vida++; }
      registrar(c, `✨ ${j.nombre} recibe la mejora ${def.nombre}`);
      break;
    default:
      throw new Error('Tipo de carta desconocido: ' + def.tipo);
  }
}

export function quitarCarta(j, carta) {
  for (const zona of ['objetos', 'ayudas']) {
    const i = j[zona].indexOf(carta);
    if (i >= 0) { j[zona].splice(i, 1); return zona; }
  }
  return null;
}

// Tras recibir cartas: si se supera la capacidad, la persona elige qué conservar.
export function revisarCapacidad(c, j) {
  const { s, cat } = c;
  const sobranObjetos = j.objetos.length - cat.config.objetos;
  if (sobranObjetos > 0) {
    s.pendiente = { tipo: 'descartar', jugador: j.id, zona: 'objetos', exceso: sobranObjetos };
    return;
  }
  const sobranAyudas = j.ayudas.length - cat.config.ayudas;
  if (sobranAyudas > 0) {
    s.pendiente = { tipo: 'descartar', jugador: j.id, zona: 'ayudas', exceso: sobranAyudas };
  }
}
