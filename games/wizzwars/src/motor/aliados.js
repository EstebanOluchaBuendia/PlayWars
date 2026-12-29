// Acompañantes: Nico, el compañero perdido de la aventura del rescate, y las criaturas amigas
// (hipogrifo y unicornio) de los acontecimientos. Son figuras: las criaturas no los atacan ni los
// atraviesan; los estudiantes pueden atravesarlos, pero no quedarse en su casilla.
// Siguen a su guía: tras cada movimiento se colocan en una casilla libre a su lado.

import { registrar, emitir, jugadorPorId } from './nucleo.js';
import { DIRECCIONES, suelo, hayPiezaEn, cruzable, manhattan, hayVision, sueloLibreCercano } from './mapa.js';
import { curar, derrotarCriatura } from './combate.js';

const NOMBRES = { perdido: 'Nico', hipogrifo: 'El hipogrifo', unicornio: 'El unicornio' };
export const nombreAliado = a => NOMBRES[a.tipo] || 'Un acompañante';
export const esAmigo = a => a.tipo !== 'perdido';

// Casilla libre al lado del guía (sin muro en medio), mejor la preferida si está libre
function libreJunto(c, j, preferida) {
  const { s, cat } = c;
  const vale = p => p && manhattan(p, j) === 1 && suelo(s, cat, p.x, p.y) && !hayPiezaEn(s, p.x, p.y)
    && cruzable(s, cat, j.x, j.y, p.x - j.x, p.y - j.y);
  if (vale(preferida)) return { x: preferida.x, y: preferida.y };
  for (const [dx, dy] of DIRECCIONES) {
    const p = { x: j.x + dx, y: j.y + dy };
    if (vale(p)) return p;
  }
  return null;
}

export function crearAliado(c, tipo, j, cerca = j) {
  const { s, cat } = c;
  const pos = (j && libreJunto(c, j)) || sueloLibreCercano(s, cat, cerca.x, cerca.y);
  if (!pos) return null;
  const a = { id: 'A' + (++s.contadorAliados), tipo, x: pos.x, y: pos.y, guia: j ? j.id : null };
  s.aliados.push(a);
  emitir(c, { tipo: 'aliado', aliado: a.id, tipoAliado: tipo, x: a.x, y: a.y });
  return a;
}

function colocar(c, a, j, preferida) {
  const antes = { x: a.x, y: a.y };
  a.x = -1; a.y = -1; // su propia casilla no cuenta como ocupada
  const pos = libreJunto(c, j, preferida);
  Object.assign(a, pos || antes);
  if (pos && (pos.x !== antes.x || pos.y !== antes.y)) {
    emitir(c, { tipo: 'mueveAliado', aliado: a.id, tipoAliado: a.tipo, guia: j.id, x: a.x, y: a.y });
  }
  return !!pos;
}

// El guía ha caminado: sus acompañantes van detrás (a la casilla que acaba de dejar si está libre).
export function seguir(c, j, desde, ruta) {
  const anterior = ruta.length >= 2 ? ruta[ruta.length - 2] : desde;
  for (const a of c.s.aliados.filter(x => x.guia === j.id)) {
    if (colocar(c, a, j, anterior)) continue;
    if (!esAmigo(a) && manhattan(a, j) > 1) {
      a.guia = null;
      registrar(c, `🧒 Nico no encuentra sitio junto a ${j.nombre} y se queda atrás: id a buscarlo`, 'mision');
    }
  }
}

// El guía viaja con magia: las criaturas amigas vuelan con él; Nico no se atreve y se queda.
export function alViajar(c, j) {
  for (const a of c.s.aliados.filter(x => x.guia === j.id)) {
    if (esAmigo(a)) colocar(c, a, j, null);
    else {
      a.guia = null;
      registrar(c, `🧒 Nico no se atreve a viajar con magia: se queda esperando`, 'mision');
    }
  }
}

// El guía cae: Nico se queda quieto donde está; las criaturas amigas se marchan.
export function alCaer(c, j) {
  const { s } = c;
  for (const a of s.aliados.filter(x => x.guia === j.id)) {
    if (esAmigo(a)) {
      s.aliados = s.aliados.filter(x => x !== a);
      registrar(c, `${nombreAliado(a)} se marcha al caer ${j.nombre}`);
    } else {
      a.guia = null;
      registrar(c, `🧒 Nico se queda solo: otro estudiante tiene que ir a buscarlo`, 'mision');
    }
  }
}

// Al amanecer se van las criaturas amigas (solo ayudan un día).
export function despedirAmigos(c) {
  const { s } = c;
  const idos = s.aliados.filter(esAmigo);
  if (!idos.length) return;
  s.aliados = s.aliados.filter(a => !esAmigo(a));
  for (const a of idos) registrar(c, `🌅 ${nombreAliado(a)} se despide al amanecer`);
}

// Antes de las criaturas: el hipogrifo ataca a la criatura más cercana que vea; el unicornio cura a su guía.
export function actuarAliados(c) {
  const { s, cat } = c;
  const cfg = cat.config.aliados;
  for (const a of s.aliados.slice()) {
    const j = a.guia && jugadorPorId(s, a.guia);
    if (!j || !j.activo) continue;
    if (a.tipo === 'hipogrifo') {
      const presa = s.criaturas
        .filter(k => manhattan(a, k) <= cfg.hipogrifo.alcance && hayVision(s, cat, a, k))
        .sort((x, y) => manhattan(a, x) - manhattan(a, y) || x.orden - y.orden)[0];
      if (!presa) continue;
      const def = cat.criaturas[presa.tipo];
      presa.vida -= cfg.hipogrifo.dano;
      registrar(c, `🦅 El hipogrifo ataca a ${def.nombre}: ${cfg.hipogrifo.dano} daños (${Math.max(0, presa.vida)}/${def.vida})`, 'combate');
      emitir(c, { tipo: 'danoCriatura', criatura: presa.id, dano: cfg.hipogrifo.dano });
      if (presa.vida <= 0) derrotarCriatura(c, presa, j);
    }
    if (a.tipo === 'unicornio' && j.vida < j.vidaMax) {
      const n = curar(j, cfg.unicornio.cura);
      registrar(c, `🦄 El unicornio cura ${n} ${n === 1 ? 'corazón' : 'corazones'} a ${j.nombre}`);
    }
  }
}
