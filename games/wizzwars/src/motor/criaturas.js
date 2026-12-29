// Activación de criaturas: detección (vista o persecución), camino, movimiento y ataque.
// Búsqueda por anchura en orden norte, este, sur, oeste. Las figuras bloquean el paso.

import { registrar, emitir, tirar, efectoActivo } from './nucleo.js';
import { manhattan, hayVision, explorarCriatura, reconstruir, hayPiezaEn, pasoEntre, jugadorEn, junto, alcanzables, centroDe, describirPaso, DIRECCIONES } from './mapa.js';
import { tieneEquipo, conoceHechizo } from './cartas.js';
import { danarEstudiante } from './combate.js';

export function alcanceAtaque(c, def) {
  return efectoActivo(c.s, 'EVE21') ? Math.max(1, def.alcance - 1) : def.alcance;
}

// Estudiantes que esta criatura puede elegir ahora mismo
export function detectables(c, k) {
  const { s, cat } = c;
  const def = cat.criaturas[k.tipo];
  return s.jugadores.filter(j => {
    if (!j.activo) return false;
    const d = manhattan(k, j);
    if (tieneEquipo(s, j, 'MAG18') && d > 2) return false; // capa
    if (def.conducta === 'perseguir') return true;
    return d <= def.radio && hayVision(s, cat, k, j);
  });
}

const puedeAtacarDesde = (c, pos, j, alcance) => manhattan(pos, j) <= alcance && hayVision(c.s, c.cat, pos, j);

// Plan de la criatura (sin modificar nada): objetivo, ruta completa y casilla de ataque.
export function planCriatura(c, k) {
  const { s, cat } = c;
  const def = cat.criaturas[k.tipo];
  if (k.marca === 'invasion') return planMarcha(c, k);
  const candidatos = detectables(c, k);
  if (!candidatos.length) return planDeambular(c, k, def);
  const alcance = alcanceAtaque(c, def);
  const { dist, prev } = explorarCriatura(s, cat, k);
  const celdas = [...dist.keys()].map(key => ({ x: key % cat.mapa.ancho, y: Math.floor(key / cat.mapa.ancho), d: dist.get(key) }));
  let mejor = null;
  for (const j of candidatos) {
    const celda = celdas.find(p => puedeAtacarDesde(c, p, j, alcance));
    if (!celda) continue;
    const asiento = s.jugadores.indexOf(j);
    if (!mejor || celda.d < mejor.celda.d || (celda.d === mejor.celda.d && asiento < mejor.asiento)) mejor = { j, celda, asiento };
  }
  if (!mejor) return { espera: true, motivo: 'No tiene camino hasta nadie' };
  const ruta = reconstruir(cat, prev, k, mejor.celda) || [];
  return { objetivo: mejor.j.id, ruta: ruta.slice(0, def.pasos), rutaCompleta: ruta, ataca: ruta.length <= def.pasos };
}

// Sin nadie a la vista, la criatura deambula unos pasos hacia el estudiante más cercano (sin atacar).
// La capa la oculta del todo. Las inmóviles esperan.
function planDeambular(c, k, def) {
  const { s, cat } = c;
  const pasos = Math.min(cat.config.deambular || 0, def.pasos);
  if (!pasos) return { espera: true, motivo: 'No detecta a nadie' };
  const { dist, prev } = explorarCriatura(s, cat, k);
  let mejor = null;
  for (const j of s.jugadores) {
    if (!j.activo || tieneEquipo(s, j, 'MAG18')) continue;
    for (const [dx, dy] of DIRECCIONES) {
      const p = { x: j.x + dx, y: j.y + dy };
      const d = dist.get(cat.mapa.clave(p.x, p.y));
      if (d === undefined) continue;
      if (!mejor || d < mejor.d) mejor = { j, p, d };
    }
  }
  if (!mejor || mejor.d === 0) return { espera: true, motivo: 'No detecta a nadie' };
  const ruta = reconstruir(cat, prev, k, mejor.p) || [];
  return { deambula: true, objetivo: mejor.j.id, ruta: ruta.slice(0, pasos), rutaCompleta: ruta };
}

// El troll derrumba las puertas por las que pasa (quedan escombros hasta que alguien lance Reparo),
// salvo que el derrumbe dejara alguna zona aislada.
function derrumbar(c, i) {
  const { s, cat } = c;
  const ref = centroDe(cat, cat.config.enfermeria);
  const antes = alcanzables(s, cat, ref);
  s.pasos[i].roto = true;
  const despues = alcanzables(s, cat, ref);
  if ([...antes].some(x => !despues.has(x))) { s.pasos[i].roto = false; return; }
  registrar(c, `🧱 El troll derriba la puerta ${describirPaso(cat, i)}: quedan escombros (Reparo la arregla)`, 'criatura');
  emitir(c, { tipo: 'derrumbe', paso: i, x: cat.mapa.pasos[i].x, y: cat.mapa.pasos[i].y });
}

function planMarcha(c, k) {
  const { s, cat } = c;
  const entradas = cat.mapa.pasos.filter(p => p.entrada).map(p => ({ ...p.dentro }));
  const elegirEntrada = ({ dist }) => entradas
    .map(e => ({ ...e, d: dist.get(cat.mapa.clave(e.x, e.y)) }))
    .filter(e => e.d !== undefined)
    .sort((a, b) => a.d - b.d || a.x - b.x)[0];
  let busqueda = explorarCriatura(s, cat, k);
  let entrada = elegirEntrada(busqueda);
  let bloqueada = false;
  if (!entrada) {
    busqueda = explorarCriatura(s, cat, k, { ignorarFiguras: true });
    entrada = elegirEntrada(busqueda);
    bloqueada = true;
  }
  if (!entrada) return { espera: true, motivo: 'No hay camino al castillo' };
  const ruta = reconstruir(cat, busqueda.prev, k, entrada) || [];
  return { marcha: true, entrada, ruta: ruta.slice(0, 3), rutaCompleta: ruta, bloqueada };
}

function adyacenteAtacable(c, k) {
  const { s } = c;
  const lista = s.jugadores.filter(j => j.activo && junto(s, c.cat, k, j));
  return lista[0] || null;
}

// Mueve una casilla (el mago oscuro abre las cerraduras que cruza)
function paso(c, k, p) {
  const { s, cat } = c;
  const i = pasoEntre(cat, k, p);
  if (i >= 0 && k.tipo === 'CRI08') {
    if (cat.mapa.pasos[i].tipo === 'cerrada' && !s.pasos[i].abierto) {
      s.pasos[i].abierto = true;
      registrar(c, '🔓 El mago oscuro abre una cerradura al pasar');
    }
  }
  k.x = p.x;
  k.y = p.y;
  emitir(c, { tipo: 'mueveCriatura', criatura: k.id, x: p.x, y: p.y, marca: k.marca });
  if (i >= 0 && k.tipo === 'CRI07' && cat.mapa.pasos[i].tipo === 'abierta' && !s.pasos[i].roto) derrumbar(c, i);
}

export function atacar(c, k, j) {
  const { s, cat } = c;
  const def = cat.criaturas[k.tipo];
  if (k.tipo === 'CRI03') {
    const r = tirar(c, `Ataque de ${def.nombre} (acierta con 3+)`);
    if (r < 3) {
      registrar(c, `${def.nombre} falla su ataque contra ${j.nombre}`);
      emitir(c, { tipo: 'fallo', criatura: k.id, jugador: j.id });
      return;
    }
  }
  registrar(c, `⚔️ ${def.nombre} ataca a ${j.nombre}: ${def.ataque} ${def.ataque === 1 ? 'daño' : 'daños'}`, 'combate');
  emitir(c, { tipo: 'ataque', criatura: k.id, jugadorAtacado: j.id, dano: def.ataque });
  if (conoceHechizo(s, j, 'MAG04') && j.magia >= 1) {
    s.pendiente = { tipo: 'reaccion', jugador: j.id, criatura: k.id, dano: def.ataque, fuente: def.nombre };
    return 'pausa';
  }
  danarEstudiante(c, j, def.ataque, { fuente: def.nombre });
}

export function activarCriatura(c, k) {
  const { s, cat } = c;
  if (!s.criaturas.includes(k)) return;
  const def = cat.criaturas[k.tipo];
  if (k.pierde) {
    k.pierde = false;
    registrar(c, `😴 ${def.nombre} pierde esta activación`);
    return;
  }
  if (k.marca === 'invasion') return marchar(c, k);
  const plan = planCriatura(c, k);
  if (plan.espera) return;
  if (plan.deambula) {
    for (const p of plan.ruta) {
      if (hayPiezaEn(s, p.x, p.y)) break;
      paso(c, k, p);
    }
    return;
  }
  const j = s.jugadores.find(x => x.id === plan.objetivo);
  const alcance = alcanceAtaque(c, def);
  if (!puedeAtacarDesde(c, k, j, alcance)) {
    for (const p of plan.ruta) {
      paso(c, k, p);
      if (puedeAtacarDesde(c, k, j, alcance)) break;
    }
  }
  if (puedeAtacarDesde(c, k, j, alcance)) return atacar(c, k, j);
}

// Araña de la invasión: avanza tres pasos hacia la entrada más próxima del castillo.
function marchar(c, k) {
  const { s } = c;
  const antes = adyacenteAtacable(c, k);
  if (antes) return atacar(c, k, antes);
  const plan = planMarcha(c, k);
  if (plan.espera) return;
  for (const p of plan.ruta) {
    if (hayPiezaEn(s, p.x, p.y)) {
      // Ruta ocupada: se detiene ante la primera figura y ataca si es un estudiante
      const delante = jugadorEn(s, p.x, p.y);
      if (delante) return atacar(c, k, delante);
      return;
    }
    paso(c, k, p);
    const ady = adyacenteAtacable(c, k);
    if (ady) return atacar(c, k, ady);
  }
}
