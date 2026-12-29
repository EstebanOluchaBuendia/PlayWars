// Criaturas en el tablero, daño, derrotas, caídas, curación y viajes.

import { barajar } from './azar.js';
import { registrar, emitir, tirar, fallo, efectoActivo, limitar } from './nucleo.js';
import { robarMagia, tieneEquipo } from './cartas.js';
import { sueloLibreCercano, sectorDe, centroDe } from './mapa.js';
import { alCaer, alViajar } from './aliados.js';

export const defCriatura = (c, k) => c.cat.criaturas[k.tipo];

// ---------- Aparición ----------

export function ponerCriatura(c, tipo, pos, { carta = null, marca = null } = {}) {
  const { s, cat } = c;
  const def = cat.criaturas[tipo];
  const id = carta || 'R' + String(++s.contadorReserva).padStart(2, '0');
  const k = {
    id, tipo, x: pos.x, y: pos.y, vida: def.vida,
    orden: ++s.ordenAparicion, pierde: false,
    marca: marca || (tipo === 'CRI10' ? 'dragon' : null),
    reserva: !carta
  };
  s.criaturas.push(k);
  registrar(c, `👹 Aparece ${def.nombre} en ${nombreSector(c, sectorDe(cat, pos.x, pos.y))}`, 'criatura');
  emitir(c, { tipo: 'aparece', criatura: id, tipoCriatura: tipo, x: pos.x, y: pos.y, marca: k.marca });
  return k;
}

export const nombreSector = (c, sector) => (sector ? c.cat.lugarPorSector[sector].lugar : 'un pasillo');

// Coloca en el suelo libre más próximo al origen, preferiblemente dentro de su sector.
function lugarDeAparicion(c, origen) {
  const { s, cat } = c;
  const sector = origen.sector || sectorDe(cat, origen.x, origen.y);
  return (sector && sueloLibreCercano(s, cat, origen.x, origen.y, p => sectorDe(cat, p.x, p.y) === sector))
    || sueloLibreCercano(s, cat, origen.x, origen.y);
}

// Ficha de reserva (acontecimientos y misiones): no sale del mazo de criaturas.
export function aparecerReserva(c, tipo, sector, marca = null) {
  const centro = centroDe(c.cat, sector);
  const pos = lugarDeAparicion(c, { ...centro, sector });
  if (!pos) {
    c.s.aplazadas.push({ tipo, x: centro.x, y: centro.y, sector, marca, carta: null });
    registrar(c, 'No hay sitio para la criatura: su aparición se aplaza', 'aviso');
    return null;
  }
  return ponerCriatura(c, tipo, pos, { marca });
}

// Robo del mazo de criaturas (preparación, mazmorras, rastreo). El dragón puede salir aquí,
// salvo en las llegadas del anochecer (sinDragon): esas lo saltan y lo dejan en su sitio.
export function robarCriatura(c, origen, { sinDragon = false } = {}) {
  const { s } = c;
  if (sinDragon && s.mazoCriaturas.length && s.mazoCriaturas.every(k => s.tiposCriatura[k] === 'CRI10') && !s.descarteCriaturas.length) {
    registrar(c, 'No quedan criaturas comunes en el mazo: no aparece ninguna', 'aviso');
    return null;
  }
  if (!s.mazoCriaturas.length) {
    if (!s.descarteCriaturas.length) {
      registrar(c, 'No quedan criaturas en mazo ni descarte: no aparece ninguna', 'aviso');
      return null;
    }
    s.mazoCriaturas = barajar(s.rng, s.descarteCriaturas);
    s.descarteCriaturas = [];
    registrar(c, '🔀 Se baraja el descarte de criaturas');
  }
  let i = sinDragon ? s.mazoCriaturas.findIndex(k => s.tiposCriatura[k] !== 'CRI10') : 0;
  if (i < 0) {
    s.mazoCriaturas.push(...barajar(s.rng, s.descarteCriaturas));
    s.descarteCriaturas = [];
    i = s.mazoCriaturas.findIndex(k => s.tiposCriatura[k] !== 'CRI10');
    if (i < 0) return null;
  }
  const carta = s.mazoCriaturas.splice(i, 1)[0];
  s.estadisticas.robosCriatura++;
  const tipo = s.tiposCriatura[carta];
  emitir(c, { tipo: 'roboCriatura', carta, tipoCriatura: tipo });
  const pos = lugarDeAparicion(c, origen);
  if (!pos) {
    s.aplazadas.push({ tipo, x: origen.x, y: origen.y, sector: origen.sector || 0, marca: null, carta });
    registrar(c, 'No hay sitio para la criatura: su aparición se aplaza', 'aviso');
    return null;
  }
  return ponerCriatura(c, tipo, pos, { carta });
}

// Reintenta las apariciones aplazadas (al empezar cada ronda).
export function reintentarAplazadas(c) {
  const { s } = c;
  const pendientes = s.aplazadas;
  s.aplazadas = [];
  for (const a of pendientes) {
    const pos = lugarDeAparicion(c, a);
    if (pos) ponerCriatura(c, a.tipo, pos, { carta: a.carta, marca: a.marca });
    else s.aplazadas.push(a);
  }
}

// ---------- Daño a criaturas ----------

// Un impacto ofensivo de un estudiante. Devuelve { anulado } para devolver la magia si procede.
export function impactar(c, j, k, dano) {
  const { s } = c;
  const def = defCriatura(c, k);
  let d = dano;
  // Casa Roja (valor): el primer ataque de cada día hace 1 de daño más
  if (j.casa === 'roja' && j.usos && j.usos.valor !== s.dia) {
    j.usos.valor = s.dia;
    d += 1;
    registrar(c, `🔥 Valor de la Casa Roja: ${j.nombre} suma 1 daño`);
  }
  if (s.turno && s.turno.jugador === j.id && !s.turno.varita && tieneEquipo(s, j, 'MAG17')) {
    d += 1;
    s.turno.varita = true;
    registrar(c, '🪄 La varita de roble suma 1 daño');
  }
  if (k.tipo === 'CRI04') {
    const r = tirar(c, `Defensa de ${def.nombre}`);
    if (r >= 5) { d -= 1; registrar(c, `🛡️ ${def.nombre} reduce el daño en 1`); }
  }
  d = Math.max(0, d);
  if (d === 0) {
    registrar(c, `${def.nombre} anula el impacto`);
    emitir(c, { tipo: 'anulado', criatura: k.id });
    return { anulado: true, dano: 0 };
  }
  k.vida -= d;
  registrar(c, `⚔️ ${j.nombre} causa ${d} ${d === 1 ? 'daño' : 'daños'} a ${def.nombre} (${Math.max(0, k.vida)}/${def.vida})`, 'combate');
  emitir(c, { tipo: 'danoCriatura', jugador: j.id, criatura: k.id, dano: d });
  if (k.vida <= 0) derrotarCriatura(c, k, j);
  return { anulado: false, dano: d };
}

function retirarCriatura(c, k) {
  const { s } = c;
  s.criaturas = s.criaturas.filter(x => x.id !== k.id);
  if (!k.reserva && k.tipo !== 'CRI10') s.descarteCriaturas.push(k.id);
}

export function derrotarCriatura(c, k, j) {
  const { s } = c;
  const def = defCriatura(c, k);
  retirarCriatura(c, k);
  registrar(c, `💥 ${j.nombre} derrota a ${def.nombre}`, 'combate');
  const huida = efectoActivo(s, 'EVE29');
  if (huida && !huida.datos.usado && s.turno && s.turno.jugador === j.id) {
    huida.datos.usado = true;
    s.turno.movimiento += 3;
    registrar(c, '💨 Huida rápida: +3 pasos este turno');
  }
  // El botín se entrega antes de comprobar la victoria
  robarMagia(c, j, def['botín'], 'botín');
  emitir(c, { tipo: 'derrotar', jugador: j.id, criatura: k.id, tipoCriatura: k.tipo, marca: k.marca });
}

export function expulsarCriatura(c, k, j) {
  const def = defCriatura(c, k);
  retirarCriatura(c, k);
  registrar(c, `✨ ${j.nombre} expulsa a ${def.nombre} (sin botín)`, 'combate');
  emitir(c, { tipo: 'expulsar', jugador: j.id, criatura: k.id, tipoCriatura: k.tipo, marca: k.marca });
}

// ---------- Estudiantes ----------

export function danarEstudiante(c, j, dano, { protego = false, fuente = '' } = {}) {
  const { s } = c;
  let d = dano;
  if (tieneEquipo(s, j, 'MAG20') && j.escudoRonda !== s.ronda) {
    j.escudoRonda = s.ronda;
    d -= 1;
    registrar(c, `🛡️ El escudo de ${j.nombre} reduce el daño en 1`);
  }
  if (protego) d -= 2;
  d = Math.max(0, d);
  j.vida = Math.max(0, j.vida - d);
  registrar(c, `💔 ${j.nombre} recibe ${d} ${d === 1 ? 'daño' : 'daños'}${fuente ? ' de ' + fuente : ''} (${j.vida}/${j.vidaMax})`, 'combate');
  emitir(c, { tipo: 'heridaEstudiante', jugador: j.id, dano: d });
  if (j.vida <= 0) caer(c, j);
}

export function perderVida(c, j, n, motivo) {
  j.vida = Math.max(0, j.vida - n);
  registrar(c, `💔 ${j.nombre} pierde ${n} ${n === 1 ? 'corazón' : 'corazones'} (${motivo})`);
  if (j.vida <= 0) caer(c, j);
}

// A cero de vida: fuera del tablero hasta la ronda siguiente, conservando sus cartas.
export function caer(c, j) {
  const { s } = c;
  registrar(c, `☠️ ${j.nombre} cae y sale del tablero hasta la próxima ronda`, 'aviso');
  emitir(c, { tipo: 'cae', jugador: j.id, x: j.x, y: j.y });
  j.vida = 0;
  j.activo = false;
  alCaer(c, j);
  j.x = null;
  j.y = null;
  if (s.turno && s.turno.jugador === j.id) {
    s.turno = null;
    s.subfase = 'entreTurnos';
    s.cola.push({ t: 'siguiente' });
  }
}

export function curar(j, n) {
  const antes = j.vida;
  j.vida = limitar(j.vida + n, 0, j.vidaMax);
  return j.vida - antes;
}

export function recuperarMagia(j, n) {
  const antes = j.magia;
  j.magia = limitar(j.magia + n, 0, j.magiaMax);
  return j.magia - antes;
}

export function anotarEntrada(c, j, sector) {
  if (!sector) return;
  if (!j.visitados.includes(sector)) j.visitados.push(sector);
  emitir(c, { tipo: 'entrarSector', jugador: j.id, sector, fase: c.s.fase });
}

// Viaje al suelo libre más cercano al centro de un sector. Termina el movimiento disponible.
export function viajar(c, j, sector, { preparacion = false } = {}) {
  const { s, cat } = c;
  const centro = centroDe(cat, sector);
  const pos = sueloLibreCercano(s, cat, centro.x, centro.y);
  if (!pos) fallo('No hay sitio libre en el destino');
  const antes = sectorDe(cat, j.x, j.y);
  j.x = pos.x;
  j.y = pos.y;
  if (s.turno && s.turno.jugador === j.id) s.turno.movimiento = 0;
  registrar(c, `🧭 ${j.nombre} viaja a ${nombreSector(c, sector)}`);
  emitir(c, { tipo: 'viaje', jugador: j.id, x: pos.x, y: pos.y });
  const nuevo = sectorDe(cat, pos.x, pos.y);
  if (!preparacion && nuevo !== antes) anotarEntrada(c, j, nuevo);
  else if (!j.visitados.includes(nuevo)) j.visitados.push(nuevo);
  alViajar(c, j);
}
