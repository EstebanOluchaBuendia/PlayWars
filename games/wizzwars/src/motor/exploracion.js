// Fichas de exploración: explorar, mirar, mostrar, reponer y abrir cierres.

import { registrar, emitir, fallo, efectoActivo, azarEntero } from './nucleo.js';
import { elegir } from './azar.js';
import { robarMagia } from './cartas.js';
import { manhattan, esExterior, esCastillo, esBosque, junto, distanciaPaso, describirPaso, aOscuras } from './mapa.js';
import { nombreSector } from './combate.js';

export const VALOR_TEXTO = ['vacía', 'una carta', 'dos cartas', 'tres cartas'];

export const defPunto = (c, id) => c.cat.mapa.puntoPorId[id];

export function describirPunto(c, id) {
  const d = defPunto(c, id);
  return `${d.tipo === 'cofre cerrado' ? 'cofre' : d.tipo} de ${nombreSector(c, d.sala)}`;
}

// Filtros de ámbito para miradas, muestras y reposiciones
export const AMBITOS = {
  cualquiera: () => true,
  bosque: p => esBosque(p.sala),
  exterior: p => esExterior(p.sala),
  castillo: p => esCastillo(p.sala),
  sala: n => p => p.sala === n,
  estanteria: p => p.tipo === 'estantería',
  lista: ids => p => ids.includes(p.id)
};

// Puntos que se pueden mirar: con ficha y aún no conocida
// (y, en la misión del castillo, los candidatos a fragmento que siguen ocultos).
export function candidatosMirar(c, filtro) {
  const { s, cat } = c;
  return cat.mapa.puntos
    .filter(p => {
      const e = s.puntos[p.id];
      if (e.conocida) return false;
      return e.ficha || (c.candidatoMision && c.candidatoMision(c, p.id));
    })
    .filter(filtro)
    .map(p => p.id);
}

export function mirarPuntos(c, j, ids, origen) {
  const { s } = c;
  for (const id of ids) {
    const e = s.puntos[id];
    e.conocida = true;
    const valor = e.ficha ? s.fichas[e.ficha] : null;
    registrar(c, `👁️ ${j.nombre} mira ${describirPunto(c, id)} (${origen}): ${valor === null ? 'sin ficha' : VALOR_TEXTO[valor]}`);
    emitir(c, { tipo: 'mirar', jugador: j.id, punto: id });
  }
}

// Mostrar (acontecimientos): no consume fichas ni lo hace ningún estudiante.
export function mostrarAlAzar(c, n, filtro, origen) {
  const { s } = c;
  const lista = candidatosMirar(c, filtro).filter(id => s.puntos[id].ficha);
  if (!lista.length) { registrar(c, `${origen}: no hay fichas que mostrar`); return 0; }
  for (const id of elegir(s.rng, lista, n)) {
    s.puntos[id].conocida = true;
    registrar(c, `🌟 ${origen}: ${describirPunto(c, id)} → ${VALOR_TEXTO[s.fichas[s.puntos[id].ficha]]}`);
    emitir(c, { tipo: 'mostrar', punto: id });
  }
  return Math.min(n, lista.length);
}

// Reposición: solo reutiliza fichas retiradas, en puntos agotados.
export function reponer(c, n, filtro, origen) {
  const { s, cat } = c;
  const vacios = cat.mapa.puntos.filter(p => !s.puntos[p.id].ficha && filtro(p));
  if (!vacios.length || !s.fichasRetiradas.length) {
    registrar(c, `${origen}: no hay nada que reponer`);
    return 0;
  }
  const elegidos = elegir(s.rng, vacios, Math.min(n, vacios.length, s.fichasRetiradas.length));
  for (const p of elegidos) {
    const ficha = s.fichasRetiradas.splice(azarEntero(c, s.fichasRetiradas.length), 1)[0];
    s.puntos[p.id].ficha = ficha;
    s.puntos[p.id].conocida = false;
    s.estadisticas.repuestas++;
    registrar(c, `♻️ ${origen}: se repone una ficha en ${describirPunto(c, p.id)}`);
    emitir(c, { tipo: 'reponer', punto: p.id });
  }
  return elegidos.length;
}

// A oscuras (de noche fuera del castillo, o en las mazmorras) solo se explora o rastrea con Lumos.
export function comprobarLuz(c, p) {
  const { s, cat } = c;
  if (aOscuras(s, cat, p.sala) && !(s.turno && s.turno.luz)) fallo('Está a oscuras: lanza Lumos para explorar o rastrear aquí');
}

// ¿Se puede explorar este punto? (sin modificar nada)
export function validarExploracion(c, id) {
  const { s } = c;
  const e = s.puntos[id];
  if (!e) fallo('Ese punto no existe');
  if (e.cerrado) fallo('El cofre está cerrado: ábrelo antes con una llave o un hechizo');
  if (!e.ficha && !(c.candidatoMision && c.candidatoMision(c, id))) fallo('Este punto ya está agotado');
}

export function resolverExploracion(c, j, id, via) {
  const { s } = c;
  const e = s.puntos[id];
  const d = defPunto(c, id);
  const retirada = !!e.ficha;
  let valor = 0;
  if (e.ficha) {
    valor = s.fichas[e.ficha];
    s.fichasRetiradas.push(e.ficha);
    e.ficha = null;
  }
  e.conocida = false;
  s.estadisticas.exploraciones++;
  registrar(c, `🔍 ${j.nombre} explora ${describirPunto(c, id)}${via === 'Accio' ? ' con Accio' : ''}: ${retirada ? VALOR_TEXTO[valor] : 'no queda ficha'}`, 'exploracion');
  emitir(c, { tipo: 'explorar', jugador: j.id, punto: id, sala: d.sala, mueble: d.tipo, retirada, valor, fase: s.fase });
  let extra = 0;
  const exploradores = efectoActivo(s, 'EVE24');
  if (exploradores && !exploradores.datos.usado) {
    exploradores.datos.usado = true;
    extra = 1;
    registrar(c, '🧭 Exploradores: un robo mágico adicional');
  }
  // Ficha vacía: polvo mágico (1 de magia o, con la magia llena, 1 corazón)
  if (retirada && valor === 0) {
    if (j.magia < j.magiaMax) { j.magia++; registrar(c, `✨ Polvo mágico: ${j.nombre} recupera 1 de magia`); }
    else if (j.vida < j.vidaMax) { j.vida++; registrar(c, `✨ Polvo mágico: ${j.nombre} recupera 1 corazón`); }
  }
  robarMagia(c, j, valor + extra, 'exploración');
  const tinta = efectoActivo(s, 'EVE25');
  if (tinta && !tinta.datos.usado) {
    tinta.datos.usado = true;
    s.cola.push({ t: 'tinta', j: j.id });
  }
}

// Cierres: cerraduras de paso y cofres cerrados. Devuelve la función que lo abre.
export function prepararApertura(c, j, objetivo, alcance) {
  const { s, cat } = c;
  if (objetivo && objetivo.punto) {
    const e = s.puntos[objetivo.punto];
    if (!e || !e.cerrado) fallo('Ese cofre no está cerrado');
    const p = defPunto(c, objetivo.punto);
    if (alcance <= 1 ? !junto(s, cat, j, p) : manhattan(j, p) > alcance) fallo('Tienes que estar al lado del cofre');
    return () => {
      e.cerrado = false;
      registrar(c, `🔓 ${j.nombre} abre el ${describirPunto(c, objetivo.punto)}`);
      emitir(c, { tipo: 'abrir', jugador: j.id, cofre: true, punto: objetivo.punto });
    };
  }
  const i = objetivo && Number.isInteger(objetivo.paso) ? objetivo.paso : -1;
  if (i < 0) fallo('Elige una cerradura');
  if (i >= cat.mapa.pasos.length || cat.mapa.pasos[i].tipo !== 'cerrada' || s.pasos[i].abierto) fallo('Ahí no hay ninguna cerradura cerrada');
  if (distanciaPaso(cat, j, i) > alcance) fallo('Tienes que estar al lado de la cerradura');
  return () => {
    s.pasos[i].abierto = true;
    registrar(c, `🔓 ${j.nombre} abre la cerradura ${describirPaso(cat, i)}`);
    emitir(c, { tipo: 'abrir', jugador: j.id, cofre: false, paso: i, x: cat.mapa.pasos[i].x, y: cat.mapa.pasos[i].y });
  };
}
