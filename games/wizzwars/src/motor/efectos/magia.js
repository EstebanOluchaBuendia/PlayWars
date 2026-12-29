// Cartas mágicas: un manejador por identificador (MAG01…MAG27).
// lanzar(c, j, objetivo, def) valida y devuelve la función que aplica el efecto.
// usar(c, j, objetivo, carta) igual para objetos y ayudas.
// Ningún efecto se interpreta a partir del texto de la carta.

import { fallo, registrar, emitir, criaturaPorId, jugadorPorId, efectoActivo } from '../nucleo.js';
import { manhattan, hayVision, sectorDe, criaturaPuedeIr, hayPiezaEn, junto, distanciaPaso, vePaso } from '../mapa.js';
import { impactar, expulsarCriatura, curar, recuperarMagia, viajar, defCriatura, nombreSector } from '../combate.js';
import { prepararApertura, validarExploracion, resolverExploracion, candidatosMirar, defPunto, AMBITOS, comprobarLuz } from '../exploracion.js';
import { describirPaso } from '../mapa.js';
import { quitarCarta } from '../cartas.js';

const OFENSIVOS = new Set(['MAG01', 'MAG03', 'MAG07', 'MAG08', 'MAG09', 'MAG10']);

// Alcance con la niebla (resta uno a los alcances ofensivos, mínimo uno)
export function alcanceDe(c, def) {
  let a = Number(def.alcance) || 0;
  if (OFENSIVOS.has(def.id) && efectoActivo(c.s, 'EVE21')) a = Math.max(1, a - 1);
  return a;
}

function objetivoCriatura(c, j, objetivo, def) {
  const k = objetivo && criaturaPorId(c.s, objetivo.criatura);
  if (!k) fallo('Elige una criatura como objetivo');
  const alcance = alcanceDe(c, def);
  if (manhattan(j, k) > alcance) fallo(`Fuera de alcance: ${def.nombre} llega a ${alcance} pasos`);
  if (!hayVision(c.s, c.cat, j, k)) fallo('No tienes línea de visión');
  return k;
}

function objetivoCasilla(c, j, objetivo, def) {
  if (!objetivo || objetivo.x === undefined) fallo('Elige una casilla');
  const alcance = alcanceDe(c, def);
  if (manhattan(j, objetivo) > alcance) fallo(`Fuera de alcance: ${def.nombre} llega a ${alcance} pasos`);
  if (!hayVision(c.s, c.cat, j, objetivo)) fallo('No tienes línea de visión');
}

function objetivoPaso(c, j, objetivo, def, tipo, error) {
  const { s, cat } = c;
  const i = objetivo && Number.isInteger(objetivo.paso) ? objetivo.paso : -1;
  if (i < 0 || i >= cat.mapa.pasos.length || cat.mapa.pasos[i].tipo !== tipo) fallo(error);
  const alcance = alcanceDe(c, def);
  if (distanciaPaso(cat, j, i) > alcance) fallo(`Fuera de alcance: ${def.nombre} llega a ${alcance} pasos`);
  if (!vePaso(s, cat, j, i)) fallo('No tienes línea de visión');
  return i;
}

const ataque = dano => (c, j, objetivo, def) => {
  const k = objetivoCriatura(c, j, objetivo, def);
  return () => impactar(c, j, k, dano);
};

// ---------- Hechizos ----------

function alohomora(c, j, objetivo, def) {
  const abrir = prepararApertura(c, j, objetivo, alcanceDe(c, def));
  return () => { abrir(); return {}; };
}

function accio(c, j, objetivo, def) {
  if (!c.s.turno.interaccion) fallo('Ya has usado tu interacción este turno');
  if (!objetivo || !objetivo.punto) fallo('Elige un mueble para explorar a distancia');
  const p = defPunto(c, objetivo.punto);
  if (!p) fallo('Ese punto no existe');
  objetivoCasilla(c, j, p, def);
  validarExploracion(c, objetivo.punto);
  comprobarLuz(c, p);
  return () => {
    c.s.turno.interaccion = false;
    resolverExploracion(c, j, objetivo.punto, 'Accio');
    return {};
  };
}

function revelio(c, j, objetivo, def) {
  const { s, cat } = c;
  if (objetivo && objetivo.mirar) {
    const alcance = alcanceDe(c, def);
    const enVista = candidatosMirar(c, p => manhattan(j, p) <= alcance && hayVision(s, cat, j, p));
    if (!enVista.length) fallo('No hay fichas ocultas a tu alcance y a la vista');
    return () => {
      s.cola.push({ t: 'mirar', j: j.id, n: 2, puntos: enVista, origen: 'Revelio' });
      return {};
    };
  }
  const i = objetivoPaso(c, j, objetivo, def, 'secreta', 'Ahí no hay ningún paso secreto oculto');
  if (s.pasos[i].revelado) fallo('Ese paso secreto ya está a la vista');
  return () => {
    s.pasos[i].revelado = true;
    registrar(c, `🕯️ ${j.nombre} revela el paso secreto`);
    emitir(c, { tipo: 'revelarPaso', jugador: j.id, paso: i, x: cat.mapa.pasos[i].x, y: cat.mapa.pasos[i].y });
    return {};
  };
}

// Empuja dos pasos en línea ortogonal alejándolo, hasta el primer obstáculo.
function depulso(c, j, objetivo, def) {
  const { s, cat } = c;
  const k = objetivoCriatura(c, j, objetivo, def);
  const dx = k.x - j.x, dy = k.y - j.y;
  const dir = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
  return () => {
    let movido = 0;
    for (let i = 0; i < 2; i++) {
      const x = k.x + dir[0], y = k.y + dir[1];
      // Empujada, una criatura no abre ni cruza puertas cerradas
      if (!criaturaPuedeIr(s, cat, { tipo: 'empujada' }, k, dir[0], dir[1]) || hayPiezaEn(s, x, y)) break;
      k.x = x; k.y = y; movido++;
    }
    registrar(c, `💨 ${j.nombre} empuja a ${defCriatura(c, k).nombre} ${movido} ${movido === 1 ? 'paso' : 'pasos'}`);
    emitir(c, { tipo: 'empuje', criatura: k.id, x: k.x, y: k.y });
    return {};
  };
}

function bombarda(c, j, objetivo, def) {
  const { s, cat } = c;
  if (objetivo && objetivo.criatura) return ataque(4)(c, j, objetivo, def);
  const i = objetivoPaso(c, j, objetivo, def, 'agrietado', 'Bombarda solo abre el muro agrietado o daña criaturas');
  if (s.pasos[i].abierto) fallo('Ese muro ya está derribado');
  return () => {
    s.pasos[i].abierto = true;
    registrar(c, `💥 ${j.nombre} derriba el muro agrietado`);
    emitir(c, { tipo: 'abrirMuro', jugador: j.id, paso: i, x: cat.mapa.pasos[i].x, y: cat.mapa.pasos[i].y });
    return {};
  };
}

function desmaius(c, j, objetivo, def) {
  const k = objetivoCriatura(c, j, objetivo, def);
  return () => {
    const r = impactar(c, j, k, 2);
    if (!r.anulado && c.s.criaturas.includes(k) && !k.pierde) {
      k.pierde = true;
      registrar(c, `😵 ${defCriatura(c, k).nombre} pierde su próxima activación`);
    }
    return r;
  };
}

function patronum(c, j, objetivo, def) {
  const k = objetivoCriatura(c, j, objetivo, def);
  if (k.tipo !== 'CRI11') fallo('Expecto Patronum solo expulsa dementores');
  return () => { expulsarCriatura(c, k, j); return {}; };
}

// Lumos: luz hasta el final del turno para explorar y rastrear a oscuras
function lumos(c, j) {
  if (c.s.turno.luz) fallo('Ya tienes luz este turno');
  return () => {
    c.s.turno.luz = true;
    registrar(c, `💡 ${j.nombre} enciende Lumos: puede explorar y rastrear a oscuras este turno`);
    return {};
  };
}

// Reparo: arregla una puerta que el troll ha dejado en escombros
function reparo(c, j, objetivo, def) {
  const { s, cat } = c;
  const i = objetivo && Number.isInteger(objetivo.paso) ? objetivo.paso : -1;
  if (i < 0 || i >= cat.mapa.pasos.length || !s.pasos[i].roto) fallo('Reparo solo arregla puertas derrumbadas');
  const alcance = alcanceDe(c, def);
  if (distanciaPaso(cat, j, i) > alcance) fallo(`Fuera de alcance: ${def.nombre} llega a ${alcance} pasos`);
  if (!vePaso(s, cat, j, i)) fallo('No tienes línea de visión');
  return () => {
    s.pasos[i].roto = false;
    registrar(c, `🔧 ${j.nombre} arregla la puerta ${describirPaso(cat, i)}`);
    emitir(c, { tipo: 'reparar', jugador: j.id, paso: i, x: cat.mapa.pasos[i].x, y: cat.mapa.pasos[i].y });
    return {};
  };
}

// ---------- Objetos y ayudas ----------

function objetivoAliado(c, j, objetivo, alcance) {
  const a = objetivo && objetivo.jugador ? jugadorPorId(c.s, objetivo.jugador) : j;
  if (!a || !a.activo) fallo('Ese estudiante no está en el tablero');
  if (a !== j && (alcance <= 1 ? !junto(c.s, c.cat, j, a) : manhattan(j, a) > alcance)) fallo('Tiene que estar a tu lado');
  return a;
}

const pocion = recurso => (c, j, objetivo) => {
  const a = objetivoAliado(c, j, objetivo, 1);
  if (recurso === 'vida' && a.vida >= a.vidaMax) fallo(`${a.nombre} ya tiene toda la vida`);
  if (recurso === 'magia' && a.magia >= a.magiaMax) fallo(`${a.nombre} ya tiene toda la magia`);
  return () => {
    const n = recurso === 'vida' ? curar(a, 2) : recuperarMagia(a, 2);
    registrar(c, `🧪 ${a.nombre} recupera ${n} de ${recurso}`);
  };
};

function chocolate(c, j) {
  if (j.vida >= j.vidaMax && j.magia >= j.magiaMax) fallo('Ya tienes toda la vida y la magia');
  return () => { curar(j, 1); recuperarMagia(j, 1); registrar(c, `🍫 ${j.nombre} recupera 1 corazón y 1 magia`); };
}

function traslador(c, j, objetivo) {
  const sector = objetivo && Number(objetivo.sector);
  if (!sector || !j.visitados.includes(sector)) fallo('Elige un sector que ya hayas visitado');
  if (sectorDe(c.cat, j.x, j.y) === sector) fallo('Ya estás en ese sector');
  return () => viajar(c, j, sector);
}

function llave(c, j, objetivo) {
  return prepararApertura(c, j, objetivo, 1);
}

function llaveMaestra(c, j, objetivo) {
  if (c.s.turno.llaveMaestra) fallo('La llave maestra solo abre una cerradura por turno');
  const abrir = prepararApertura(c, j, objetivo, 1);
  return () => { c.s.turno.llaveMaestra = true; abrir(); };
}

function fantasma(c, j) {
  const lista = candidatosMirar(c, AMBITOS.cualquiera);
  if (!lista.length) fallo('No quedan fichas ocultas que mirar');
  return () => { c.s.cola.push({ t: 'mirar', j: j.id, n: 3, ambito: 'cualquiera', origen: 'Fantasma' }); };
}

// Envío de un objeto a un aliado (entregar, lechucería y lechuza)
export function prepararEnvio(c, j, carta, aliadoId, { adyacente, excluir = null }) {
  if (!carta || carta === excluir) fallo('Elige el objeto que quieres enviar');
  if (!j.objetos.includes(carta) && !j.ayudas.includes(carta)) fallo('No tienes ese objeto');
  const a = jugadorPorId(c.s, aliadoId);
  if (!a || a.id === j.id) fallo('Elige a otro estudiante');
  // Casa Amarilla (lealtad): también a 2 casillas o menos si os veis
  const lealtad = j.casa === 'amarilla' && a.activo && manhattan(j, a) <= 2 && hayVision(c.s, c.cat, j, a);
  if (adyacente && (!a.activo || !(junto(c.s, c.cat, j, a) || lealtad))) {
    fallo(j.casa === 'amarilla' ? 'Tiene que estar a 2 casillas o menos y a la vista' : 'Tiene que estar a tu lado (no en diagonal ni con un muro en medio)');
  }
  return () => {
    const zona = quitarCarta(j, carta);
    a[zona].push(carta);
    registrar(c, `🎁 ${j.nombre} da ${c.cat.magia[c.s.cartas[carta]].nombre} a ${a.nombre}`);
    emitir(c, { tipo: 'regalar', jugador: j.id, a: a.id, carta });
    c.s.cola.push({ t: 'capacidad', j: a.id });
  };
}

function lechuza(c, j, objetivo, carta) {
  return prepararEnvio(c, j, objetivo && objetivo.carta, objetivo && objetivo.jugador, { adyacente: false, excluir: carta });
}

function curandera(c, j) {
  if (j.vida >= j.vidaMax) fallo('Ya tienes toda la vida');
  return () => { curar(j, j.vidaMax); registrar(c, `💖 ${j.nombre} recupera toda su vida`); };
}

function guia(c, j) {
  return () => { c.s.turno.movimiento += 4; registrar(c, `🧭 ${j.nombre} suma 4 pasos`); };
}

function profesor(c, j) {
  if (j.magia >= j.magiaMax) fallo('Ya tienes toda la magia');
  return () => { recuperarMagia(j, j.magiaMax); registrar(c, `📘 ${j.nombre} recupera toda su magia`); };
}

export const CARTAS = {
  MAG01: { lanzar: ataque(1), objetivo: 'criatura' },
  MAG02: { lanzar: alohomora, objetivo: 'cierre' },
  MAG03: { lanzar: ataque(3), objetivo: 'criatura' },
  MAG04: { reaccion: true },
  MAG05: { lanzar: accio, objetivo: 'punto' },
  MAG06: { lanzar: revelio, objetivo: 'secreto' },
  MAG07: { lanzar: depulso, objetivo: 'criatura' },
  MAG08: { lanzar: bombarda, objetivo: 'criatura' },
  MAG09: { lanzar: desmaius, objetivo: 'criatura' },
  MAG10: { lanzar: patronum, objetivo: 'criatura' },
  MAG11: { usar: llave, consumir: true, objetivo: 'cierre' },
  MAG12: { usar: pocion('vida'), consumir: true, objetivo: 'aliado' },
  MAG13: { usar: pocion('magia'), consumir: true, objetivo: 'aliado' },
  MAG14: { usar: chocolate, consumir: true },
  MAG15: { usar: traslador, consumir: true, objetivo: 'sector' },
  MAG16: { pasivo: 'Suma 2 al movimiento al tirar' },
  MAG17: { pasivo: 'Primer impacto ofensivo del turno +1' },
  MAG18: { pasivo: 'Invisible para criaturas a más de dos pasos' },
  MAG19: { usar: llaveMaestra, consumir: false, objetivo: 'cierre' },
  MAG20: { pasivo: 'Reduce en 1 el primer daño de cada ronda' },
  MAG21: { usar: fantasma, consumir: true },
  MAG22: { usar: lechuza, consumir: true, objetivo: 'envio' },
  MAG23: { usar: curandera, consumir: true },
  MAG24: { usar: guia, consumir: true },
  MAG25: { usar: profesor, consumir: true },
  MAG26: { mejora: true },
  MAG27: { mejora: true },
  MAG28: { lanzar: lumos },
  MAG29: { lanzar: reparo, objetivo: 'escombros' }
};

export { nombreSector };
