// Acciones: pares { tipo, ...parámetros }. Cada una valida actor, fase, alcance, objetivo,
// pago y ocupación antes de cambiar nada (y el motor deshace todo si algo falla).

import { fallo, registrar, emitir, jugadorPorId, criaturaPorId, efectoActivo } from './nucleo.js';
import {
  sectorDe, esExterior, esCastillo, rutaEstudiante, puntoEn, sectorDeActividad, suelo, hayPiezaEn, junto, pasoEntre, distanciaPaso
} from './mapa.js';
import { defCarta, quitarCarta, conoceHechizo, recibirCarta } from './cartas.js';
import { curar, recuperarMagia, robarCriatura, anotarEntrada, danarEstudiante, ponerCriatura } from './combate.js';
import { validarExploracion, resolverExploracion, defPunto, mirarPuntos, comprobarLuz } from './exploracion.js';
import { seguir } from './aliados.js';
import { CARTAS, prepararEnvio } from './efectos/magia.js';
import { LUGARES } from './efectos/lugares.js';
import { publicarSecundaria } from './efectos/secundarias.js';
import { ejecutarEvento } from './efectos/eventos.js';

// ---------- Validaciones comunes ----------

function actorDelTurno(c, a) {
  const { s } = c;
  if (s.resultado) fallo('La partida ha terminado');
  if (s.pendiente) fallo('Primero hay que resolver la decisión pendiente');
  if (s.subfase !== 'turno' || !s.turno) fallo('No es el turno de ningún estudiante');
  const j = jugadorPorId(s, s.turno.jugador);
  if (a.jugador && a.jugador !== j.id) fallo(`Es el turno de ${j.nombre}`);
  return j;
}

function usarInteraccion(c) {
  if (!c.s.turno.interaccion) fallo('Ya has usado tu interacción este turno');
  c.s.turno.interaccion = false;
}

function actorPendiente(c, a, tipo) {
  const { s } = c;
  if (s.resultado) fallo('La partida ha terminado');
  if (!s.pendiente || s.pendiente.tipo !== tipo) fallo('No hay ninguna decisión de ese tipo pendiente');
  if (a.jugador && s.pendiente.jugador && a.jugador !== s.pendiente.jugador) fallo('Esta decisión corresponde a otro estudiante');
  return s.pendiente.jugador ? jugadorPorId(s, s.pendiente.jugador) : null;
}

const cartaPropia = (j, carta) => j.objetos.includes(carta) || j.ayudas.includes(carta);

// ---------- Movimiento ----------

function mover(c, a) {
  const { s, cat } = c;
  const j = actorDelTurno(c, a);
  const r = rutaEstudiante(s, cat, j, a.x, a.y, s.turno.movimiento);
  if (r.motivo) fallo(r.motivo);
  const origen = { x: j.x, y: j.y };
  let previo = { x: j.x, y: j.y };
  let sectorActual = sectorDe(cat, j.x, j.y);
  s.turno.movimiento -= r.coste;
  s.turno.pasosGastados += r.coste;
  for (const p of r.ruta) {
    j.x = p.x;
    j.y = p.y;
    const i = pasoEntre(cat, previo, p);
    if (i >= 0) {
      const paso = cat.mapa.pasos[i];
      emitir(c, { tipo: 'cruzarPaso', jugador: j.id, paso: i, x: paso.x, y: paso.y });
      if (paso.entrada && esCastillo(sectorDe(cat, p.x, p.y))) emitir(c, { tipo: 'entrarCastillo', jugador: j.id });
    }
    const sector = sectorDe(cat, p.x, p.y);
    if (sector && sector !== sectorActual) { anotarEntrada(c, j, sector); sectorActual = sector; }
    previo = p;
  }
  emitir(c, { tipo: 'mueve', jugadorMueve: j.id, ruta: r.ruta });
  emitir(c, { tipo: 'pasos', jugador: j.id, total: s.turno.pasosGastados });
  seguir(c, j, origen, r.ruta);
}

// ---------- Interacciones ----------

function explorar(c, a) {
  const j = actorDelTurno(c, a);
  const p = defPunto(c, a.punto);
  if (!p) fallo('Ese punto no existe');
  if (!junto(c.s, c.cat, j, p)) fallo('Debes estar en una casilla que comparta lado con el mueble (no en diagonal ni con un muro en medio)');
  validarExploracion(c, a.punto);
  comprobarLuz(c, p);
  usarInteraccion(c);
  resolverExploracion(c, j, a.punto, 'explorar');
}

function actividad(c, a) {
  const { s, cat } = c;
  const j = actorDelTurno(c, a);
  const sector = sectorDeActividad(s, cat, j.x, j.y);
  if (!sector) fallo('Ponte en el centro de un sector o a su lado para usar su actividad');
  const usados = s.actividadesHoy[j.id] || [];
  if (usados.includes(sector)) fallo('Ya has usado esta actividad hoy');
  if (!s.turno.interaccion) fallo('Ya has usado tu interacción este turno');
  const lugar = cat.lugarPorSector[sector];
  const aplicar = LUGARES[lugar.id](c, j, a);
  usarInteraccion(c);
  s.actividadesHoy[j.id] = [...usados, sector];
  registrar(c, `🏛️ ${j.nombre} usa ${lugar.lugar}: ${lugar.actividad}`);
  emitir(c, { tipo: 'actividad', jugador: j.id, sector, fase: s.fase });
  aplicar();
}

function descansar(c, a) {
  const { s, cat } = c;
  const j = actorDelTurno(c, a);
  if (a.recurso !== 'vida' && a.recurso !== 'magia') fallo('Elige recuperar vida o magia');
  if (a.recurso === 'vida' && j.vida >= j.vidaMax) fallo('Ya tienes toda la vida');
  if (a.recurso === 'magia' && j.magia >= j.magiaMax) fallo('Ya tienes toda la magia');
  usarInteraccion(c);
  const n = a.recurso === 'vida' ? curar(j, 2) : recuperarMagia(j, 2);
  registrar(c, `😌 ${j.nombre} descansa y recupera ${n} de ${a.recurso}`);
  emitir(c, { tipo: 'descansar', jugador: j.id, exterior: esExterior(sectorDe(cat, j.x, j.y)) });
}

function rastrear(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  const p = defPunto(c, a.punto);
  if (!p) fallo('Ese punto no existe');
  if (!junto(s, c.cat, j, p)) fallo('Debes estar al lado del mueble (no en diagonal ni con un muro en medio)');
  if (s.puntos[a.punto].ficha) fallo('Solo se rastrean puntos agotados');
  if (s.rastreosHoy.includes(a.punto)) fallo('Este punto ya se ha rastreado hoy');
  comprobarLuz(c, p);
  usarInteraccion(c);
  s.rastreosHoy.push(a.punto);
  registrar(c, `🐾 ${j.nombre} rastrea junto al mueble`);
  emitir(c, { tipo: 'rastrear', jugador: j.id, punto: a.punto });
  robarCriatura(c, { x: p.x, y: p.y, sector: p.sala });
}

function revelarPaso(c, a) {
  const { s, cat } = c;
  const j = actorDelTurno(c, a);
  const i = Number.isInteger(a.paso) ? a.paso : -1;
  if (i < 0 || i >= cat.mapa.pasos.length || cat.mapa.pasos[i].tipo !== 'secreta' || s.pasos[i].revelado) fallo('Ahí no hay ningún paso secreto oculto');
  if (distanciaPaso(cat, j, i) !== 1) fallo('Tienes que estar al lado del muro');
  usarInteraccion(c);
  s.pasos[i].revelado = true;
  registrar(c, `🕯️ ${j.nombre} encuentra el paso secreto`);
  emitir(c, { tipo: 'revelarPaso', jugador: j.id, paso: i, x: cat.mapa.pasos[i].x, y: cat.mapa.pasos[i].y });
}

function restaurar(c, a) {
  const { s, cat } = c;
  const j = actorDelTurno(c, a);
  if (s.mision.id !== 'AVE04') fallo('Esta aventura no tiene espejo que restaurar');
  if (s.mision.fragmentos < 3) fallo('Faltan fragmentos del espejo');
  if (sectorDeActividad(s, cat, j.x, j.y) !== cat.config.torre) fallo('Ve al centro de la Torre de Astronomía o a su lado');
  usarInteraccion(c);
  c.mision.restaurar(c, j);
}

// ---------- Magia y objetos (no gastan interacción salvo que la carta lo diga) ----------

function lanzar(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  if (!j.hechizos.includes(a.carta)) fallo('No conoces ese hechizo');
  const def = defCarta(c, a.carta);
  const manejador = CARTAS[def.id];
  if (manejador.reaccion) fallo(`${def.nombre} solo se usa como reacción cuando una criatura te ataca`);
  if (!manejador.lanzar) fallo('Esa carta no se lanza');
  let coste = def.coste;
  const eco = efectoActivo(s, 'EVE27');
  const conEco = eco && !eco.datos.usados.includes(j.id);
  if (conEco) coste = Math.max(1, coste - 1);
  // Hechizo en pareja: un compañero a tu lado paga la mitad del coste (redondeando hacia abajo)
  let parte = 0, companero = null;
  if (a.pareja) {
    companero = jugadorPorId(s, a.pareja);
    if (!companero || companero.id === j.id || !companero.activo) fallo('Elige a un compañero que esté en el tablero');
    if (!junto(s, c.cat, j, companero)) fallo('Para pagar en pareja, el compañero tiene que estar a tu lado');
    parte = Math.floor(coste / 2);
    if (parte < 1) fallo('Este hechizo cuesta 1: no se puede pagar entre dos');
    if (companero.magia < parte) fallo(`${companero.nombre} tendría que poner ${parte} de magia y tiene ${companero.magia}`);
  }
  if (j.magia < coste - parte) fallo(`Necesitas ${coste - parte} de magia y tienes ${j.magia}`);
  const aplicar = manejador.lanzar(c, j, a.objetivo, def);
  // Reservar la magia, aplicar y devolverla si el impacto se anula por completo
  j.magia -= coste - parte;
  if (companero) companero.magia -= parte;
  if (conEco) eco.datos.usados.push(j.id);
  s.turno.hechizos++;
  registrar(c, companero
    ? `✨ ${j.nombre} lanza ${def.nombre} en pareja con ${companero.nombre} (${coste - parte} + ${parte} de magia)`
    : `✨ ${j.nombre} lanza ${def.nombre} (${coste} de magia)`, 'magia');
  const r = aplicar() || {};
  if (r.anulado) {
    j.magia += coste - parte;
    if (companero) companero.magia += parte;
    registrar(c, `↩️ Se devuelve la magia de ${def.nombre}`);
  }
  emitir(c, { tipo: 'lanzar', jugadorLanza: j.id, carta: a.carta, anulado: !!r.anulado });
}

function usar(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  if (!cartaPropia(j, a.carta)) fallo('No tienes esa carta');
  const def = defCarta(c, a.carta);
  const manejador = CARTAS[def.id];
  if (!manejador.usar) fallo(`${def.nombre} funciona sola mientras la lleves`);
  const aplicar = manejador.usar(c, j, a.objetivo, a.carta);
  if (manejador.consumir) {
    quitarCarta(j, a.carta);
    s.descarteMagia.push(a.carta);
  }
  registrar(c, `🎒 ${j.nombre} usa ${def.nombre}`);
  aplicar();
  emitir(c, { tipo: 'usar', jugadorUsa: j.id, carta: a.carta });
}

function entregar(c, a) {
  const j = actorDelTurno(c, a);
  prepararEnvio(c, j, a.carta, a.a, { adyacente: true })();
}

function descartarPropio(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  if (!cartaPropia(j, a.carta)) fallo('No tienes esa carta');
  quitarCarta(j, a.carta);
  s.descarteMagia.push(a.carta);
  registrar(c, `🗑️ ${j.nombre} descarta ${defCarta(c, a.carta).nombre}`);
}

// Casa Verde (astucia): una vez al día, 2 pasos más
function impulso(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  if (j.casa !== 'verde') fallo('Solo la Casa Verde tiene esta habilidad');
  if (j.usos.impulso === s.dia) fallo('Ya has usado hoy la astucia de tu casa');
  j.usos.impulso = s.dia;
  s.turno.movimiento += 2;
  registrar(c, `🍃 Astucia de la Casa Verde: ${j.nombre} suma 2 pasos`);
}

// Aventura del rescate: llevar a Nico de la mano (gratis, estando a su lado)
function guiar(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  const nico = (s.aliados || []).find(x => x.tipo === 'perdido' && (!a.aliado || x.id === a.aliado));
  if (!nico) fallo('Aquí no hay nadie a quien guiar');
  if (nico.guia === j.id) fallo('Ya lo llevas contigo');
  if (!junto(s, c.cat, j, nico)) fallo('Ponte a su lado para llevarlo contigo');
  nico.guia = j.id;
  registrar(c, `🤝 ${j.nombre} lleva a Nico de la mano`, 'mision');
  emitir(c, { tipo: 'guiar', jugador: j.id, aliado: nico.id });
}

function finTurno(c, a) {
  const { s } = c;
  const j = actorDelTurno(c, a);
  registrar(c, `⏹️ ${j.nombre} termina su turno`);
  emitir(c, { tipo: 'finTurno', jugadorFin: j.id });
  s.turno = null;
  s.subfase = 'entreTurnos';
  s.cola.push({ t: 'siguiente' });
}

// ---------- Decisiones ----------

function descartar(c, a) {
  const { s } = c;
  const j = actorPendiente(c, a, 'descartar');
  const { zona, exceso } = s.pendiente;
  const cartas = Array.isArray(a.cartas) ? a.cartas : [];
  if (new Set(cartas).size !== cartas.length) fallo('No repitas cartas');
  if (cartas.length !== exceso) fallo(`Elige exactamente ${exceso} ${exceso === 1 ? 'carta' : 'cartas'} para descartar`);
  if (cartas.some(k => !j[zona].includes(k))) fallo('Solo puedes descartar cartas de ese espacio');
  for (const k of cartas) {
    quitarCarta(j, k);
    s.descarteMagia.push(k);
    registrar(c, `🗑️ ${j.nombre} descarta ${defCarta(c, k).nombre}`);
  }
  s.pendiente = null;
  s.cola.unshift({ t: 'capacidad', j: j.id });
}

function reaccionar(c, a) {
  const { s } = c;
  const j = actorPendiente(c, a, 'reaccion');
  const { dano, fuente } = s.pendiente;
  if (a.usar) {
    if (!conoceHechizo(s, j, 'MAG04')) fallo('No conoces Protego');
    if (j.magia < 1) fallo('No te queda magia');
    j.magia -= 1;
    registrar(c, `🛡️ ${j.nombre} reacciona con Protego`, 'magia');
  }
  s.pendiente = null;
  danarEstudiante(c, j, dano, { protego: !!a.usar, fuente });
}

function elegirFichas(c, a) {
  const { s } = c;
  const j = actorPendiente(c, a, 'mirar');
  const { n, candidatos, origen } = s.pendiente;
  const puntos = Array.isArray(a.puntos) ? a.puntos : [];
  if (new Set(puntos).size !== puntos.length) fallo('No repitas fichas');
  if (puntos.length !== Math.min(n, candidatos.length)) fallo(`Elige ${n} ${n === 1 ? 'ficha' : 'fichas'}`);
  if (puntos.some(p => !candidatos.includes(p))) fallo('Esa ficha no se puede mirar ahora');
  s.pendiente = null;
  mirarPuntos(c, j, puntos, origen);
}

function elegirCarta(c, a) {
  const { s } = c;
  const j = actorPendiente(c, a, 'carta');
  const { motivo, opciones } = s.pendiente;
  if (!opciones.includes(a.carta)) fallo('Elige una de las cartas ofrecidas');
  s.pendiente = null;
  if (motivo === 'encantamientos') {
    // La elegida arriba; las demás al fondo
    s.mazoMagia = s.mazoMagia.filter(k => !opciones.includes(k));
    s.mazoMagia.unshift(a.carta);
    s.mazoMagia.push(...opciones.filter(k => k !== a.carta));
    s.conocidas.magiaArriba = [a.carta];
    registrar(c, `🔮 ${j.nombre} deja una carta arriba del mazo y las demás al fondo`);
  } else if (motivo === 'menesteres') {
    s.descarteMagia = s.descarteMagia.filter(k => k !== a.carta);
    recibirCarta(c, j, a.carta);
    s.cola.unshift({ t: 'capacidad', j: j.id });
  }
}

function cambiarSecundaria(c, a) {
  const { s, cat } = c;
  actorPendiente(c, a, 'secundaria');
  s.pendiente = null;
  if (a.cambiar && s.secundaria) {
    s.secundariasDescartadas.push(s.secundaria.id);
    registrar(c, `🔁 Se descarta la secundaria ${cat.secundarias[s.secundaria.id].nombre}`, 'secundaria');
    publicarSecundaria(c);
  }
}

// ---------- Modo de prueba ----------

function prueba(c, a) {
  const { s, cat } = c;
  if (!s.prueba) fallo('Solo en modo de prueba');
  const j = a.jugador ? jugadorPorId(s, a.jugador) : null;
  switch (a.op) {
    case 'recursos':
      if (!j) fallo('Elige un estudiante');
      for (const k of ['vidaMax', 'magiaMax', 'vida', 'magia']) if (Number.isInteger(a[k])) j[k] = Math.max(0, a[k]);
      j.vida = Math.min(j.vida, j.vidaMax);
      j.magia = Math.min(j.magia, j.magiaMax);
      break;
    case 'carta': {
      if (!j) fallo('Elige un estudiante');
      const busca = lista => lista.findIndex(k => s.cartas[k] === a.tipoCarta);
      let i = busca(s.mazoMagia);
      let carta;
      if (i >= 0) carta = s.mazoMagia.splice(i, 1)[0];
      else if ((i = busca(s.descarteMagia)) >= 0) carta = s.descarteMagia.splice(i, 1)[0];
      else fallo('No queda ninguna copia libre de esa carta');
      recibirCarta(c, j, carta);
      s.cola.unshift({ t: 'capacidad', j: j.id });
      break;
    }
    case 'evento':
      if (!cat.eventos[a.evento]) fallo('Acontecimiento desconocido');
      ejecutarEvento(c, a.evento);
      break;
    case 'dados':
      s.prueba.dados = (a.valores || []).map(Number).filter(v => v >= 1 && v <= 6);
      break;
    case 'movimiento':
      if (!s.turno) fallo('No hay turno en curso');
      s.turno.movimiento = Math.max(0, Number(a.valor) || 0);
      s.turno.interaccion = a.interaccion === undefined ? s.turno.interaccion : !!a.interaccion;
      break;
    case 'colocar':
      if (!j || !j.activo) fallo('Elige un estudiante en el tablero');
      if (!suelo(s, cat, a.x, a.y) || hayPiezaEn(s, a.x, a.y)) fallo('Casilla no disponible');
      j.x = a.x; j.y = a.y;
      break;
    case 'criatura':
      if (!cat.criaturas[a.tipoCriatura]) fallo('Criatura desconocida');
      if (!suelo(s, cat, a.x, a.y) || hayPiezaEn(s, a.x, a.y)) fallo('Casilla no disponible');
      ponerCriatura(c, a.tipoCriatura, { x: a.x, y: a.y }, { marca: a.marca || null });
      break;
    case 'quitarCriatura': {
      const k = criaturaPorId(s, a.criatura);
      if (!k) fallo('Esa criatura no existe');
      s.criaturas = s.criaturas.filter(x => x !== k);
      break;
    }
    case 'pasarRonda':
      s.turno = null;
      s.subfase = 'entreTurnos';
      s.cola = [{ t: 'finRonda' }];
      break;
    default:
      fallo('Operación de prueba desconocida');
  }
  registrar(c, `🧪 Prueba: ${a.op}`, 'prueba');
}

export const ACCIONES = {
  mover, explorar, actividad, descansar, rastrear, revelarPaso, restaurar,
  lanzar, usar, entregar, descartarPropio, finTurno, impulso, guiar,
  descartar, reaccionar, elegirFichas, elegirCarta, cambiarSecundaria,
  prueba
};

export { puntoEn };
