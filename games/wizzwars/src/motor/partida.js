// Preparación de la mesa y validación de partidas guardadas o importadas.

import { sembrar, barajar, entero } from './azar.js';
import { sueloLibreCercano, centroDe, suelo } from './mapa.js';
import { ponerCriatura } from './combate.js';
import { AVENTURAS } from './efectos/aventuras.js';
import { publicarSecundaria } from './efectos/secundarias.js';
import { registrar } from './nucleo.js';

export const VERSION = 1;

const id2 = (letra, n, ancho = 2) => letra + String(n).padStart(ancho, '0');

// Estado inicial sin ningún efecto aplicado todavía (la preparación la completa prepararMesa).
export function estadoVacio(cat, opciones) {
  const { config } = cat;
  const lista = opciones.jugadores || [];
  if (lista.length < config.jugadores[0] || lista.length > config.jugadores[1]) {
    throw new Error(`Hacen falta entre ${config.jugadores[0]} y ${config.jugadores[1]} estudiantes`);
  }
  const semilla = String(opciones.semilla ?? 'wizzwars');
  const duracion = config.duraciones[opciones.duracion] ? opciones.duracion : 'normal';
  const dificultad = config.dificultades[opciones.dificultad] ? opciones.dificultad : 'normal';
  const s = {
    version: VERSION,
    mapa: cat.mapa.huella,
    reglas: { duracion, dificultad, mapa: cat.mapa.id },
    semilla,
    rng: sembrar(semilla),
    dia: 1, fase: 0, ronda: 0,
    subfase: 'preparacion', asiento: 0, turno: null,
    jugadores: [], criaturas: [], ordenAparicion: 0, contadorReserva: 0, aplazadas: [],
    pasos: cat.mapa.pasos.map(() => ({ abierto: false, revelado: false, maldito: false, roto: false })),
    aliados: [], contadorAliados: 0,
    copa: Object.fromEntries(config.casas.map(k => [k.id, 0])),
    puntos: {}, fichas: {}, fichasRetiradas: [],
    cartas: {}, mazoMagia: [], descarteMagia: [], perdidas: [],
    tiposCriatura: {}, mazoCriaturas: [], descarteCriaturas: [],
    mazoEventos: [], descarteEventos: [], eventosConocidos: 0,
    mision: null,
    secundaria: null, mazoSecundarias: [], secundariasHechas: [], secundariasDescartadas: [], secundariasOmitidas: [],
    efectos: [], actividadesHoy: {}, rastreosHoy: [],
    conocidas: { magiaArriba: [] },
    pendiente: null, cola: [], registro: [], resultado: null,
    estadisticas: { tiradas: 0, robosIntentados: 0, robosOmitidos: 0, robosCriatura: 0, exploraciones: 0, repuestas: 0 },
    prueba: opciones.prueba ? { activo: true, dados: [] } : null
  };

  // Estudiantes: cinco corazones, cuatro de magia y Expelliarmus. Sin robos iniciales.
  lista.forEach((datos, i) => {
    const expelliarmus = 'X' + (i + 1);
    s.cartas[expelliarmus] = 'MAG01';
    const nombre = String(datos.nombre || '').trim().slice(0, 20) || `Estudiante ${i + 1}`;
    s.jugadores.push({
      id: 'J' + (i + 1), nombre, casa: datos.casa || config.casas[0].id,
      habilidadCasa: datos.casa || config.casas[0].id,
      usos: {}, // día en que se usó cada habilidad de casa (valor, impulso)
      activo: true, x: 0, y: 0,
      vida: config.vida, vidaMax: config.vida, magia: config.magia, magiaMax: config.magia,
      hechizos: [expelliarmus], objetos: [], ayudas: [], mejoras: [], visitados: [], escudoRonda: -1
    });
  });

  // Aventura: fija (modo de prueba) o al azar con probabilidad uniforme
  const aventuras = cat.listaAventuras.map(a => a.id);
  s.mision = { id: opciones.aventura && aventuras.includes(opciones.aventura) ? opciones.aventura : aventuras[entero(s.rng, aventuras.length)] };

  // Fichas: la lista de robos se mezcla antes de asignarse a los puntos
  const valores = barajar(s.rng, config.fichas.slice());
  cat.mapa.puntos.forEach((p, i) => {
    const ficha = id2('F', i + 1);
    s.fichas[ficha] = valores[i];
    s.puntos[p.id] = { ficha, conocida: false, cerrado: p.tipo === 'cofre cerrado' };
  });

  // Mazo mágico (Expelliarmus y las especiales quedan fuera)
  let n = 0;
  for (const def of cat.listaMagia) {
    if (def.tipo === 'inicial' || def.tipo === 'especial') continue;
    for (let k = 0; k < def.copias; k++) {
      const carta = id2('M', ++n, 3);
      s.cartas[carta] = def.id;
      s.mazoMagia.push(carta);
    }
  }
  barajar(s.rng, s.mazoMagia);

  // Mazo de criaturas generales
  n = 0;
  for (const def of cat.listaCriaturas) {
    for (let k = 0; k < def.copias; k++) {
      const carta = id2('K', ++n);
      s.tiposCriatura[carta] = def.id;
      s.mazoCriaturas.push(carta);
    }
  }
  barajar(s.rng, s.mazoCriaturas);

  s.mazoEventos = barajar(s.rng, cat.listaEventos.map(e => e.id));
  s.mazoSecundarias = barajar(s.rng, cat.listaSecundarias.map(e => e.id));
  return s;
}

// Coloca estudiantes y criaturas iniciales, prepara la aventura y publica la secundaria.
export function prepararMesa(c, opciones) {
  const { s, cat } = c;
  const salida = centroDe(cat, cat.config.salidaSinCasas);
  for (const j of s.jugadores) {
    const pos = sueloLibreCercano(s, cat, salida.x, salida.y);
    j.x = pos.x;
    j.y = pos.y;
    j.visitados.push(cat.config.salidaSinCasas);
  }
  // ⌈N/2⌉ criaturas generales antes de las cartas especiales, una por sector en orden 1, 13, 3
  const iniciales = Math.ceil(s.jugadores.length / 2);
  for (let i = 0; i < iniciales && s.mazoCriaturas.length; i++) {
    const sector = cat.config.criaturasIniciales[i % cat.config.criaturasIniciales.length];
    const centro = centroDe(cat, sector);
    const carta = s.mazoCriaturas.shift();
    const pos = sueloLibreCercano(s, cat, centro.x, centro.y);
    ponerCriatura(c, s.tiposCriatura[carta], pos, { carta });
  }
  const aventura = AVENTURAS[s.mision.id];
  aventura.preparar(c, opciones);
  const def = cat.aventuras[s.mision.id];
  registrar(c, `📖 Aventura: ${def.nombre}. Victoria: ${def.victoria}. Derrota: ${def.derrota}.`, 'mision');
  publicarSecundaria(c);
  s.cola.push({ t: 'ronda' });
}

// Partidas guardadas antes de las ampliaciones: rellena lo que falte con sus valores por defecto.
export function completarEstado(cat, s) {
  if (!s || typeof s !== 'object') return s;
  if (!s.reglas) s.reglas = { duracion: 'normal', dificultad: 'normal', mapa: cat.mapa.id };
  if (!Array.isArray(s.aliados)) s.aliados = [];
  if (!Number.isInteger(s.contadorAliados)) s.contadorAliados = 0;
  if (!s.copa) s.copa = Object.fromEntries(cat.config.casas.map(k => [k.id, 0]));
  for (const j of s.jugadores || []) {
    if (!j.usos) j.usos = {};
    if (!j.habilidadCasa) j.habilidadCasa = j.casa;
  }
  return s;
}

// ---------- Validación de partidas importadas ----------
// Devuelve una lista de errores (vacía si la partida es válida).
export function validarEstado(cat, s) {
  const errores = [];
  const err = m => { errores.push(m); };
  if (!s || typeof s !== 'object') return ['No es una partida'];
  if (s.version !== VERSION) err(`Versión ${s.version} no compatible (se esperaba ${VERSION})`);
  if (s.mapa !== cat.mapa.huella) err('La partida es de otro mapa del castillo');
  const claves = ['semilla', 'rng', 'dia', 'fase', 'ronda', 'subfase', 'jugadores', 'criaturas', 'pasos', 'puntos', 'fichas', 'cartas',
    'mazoMagia', 'descarteMagia', 'perdidas', 'mazoCriaturas', 'descarteCriaturas', 'mazoEventos', 'descarteEventos',
    'mision', 'efectos', 'cola', 'registro', 'estadisticas', 'tiposCriatura', 'fichasRetiradas', 'conocidas', 'aplazadas'];
  for (const k of claves) if (!(k in s)) err('Falta ' + k);
  if (errores.length) return errores;
  if (!Array.isArray(s.rng) || s.rng.length !== 4 || s.rng.some(v => !Number.isInteger(v) || v < 0 || v > 0xffffffff)) err('Estado del azar no válido');
  if (!Number.isInteger(s.dia) || s.dia < 1 || s.dia > 999) err('Día no válido');
  if (!Number.isInteger(s.fase) || s.fase < 0 || s.fase > 3) err('Fase no válida');
  const { config } = cat;
  if (!Array.isArray(s.jugadores) || s.jugadores.length < config.jugadores[0] || s.jugadores.length > config.jugadores[1]) err('Número de estudiantes no válido');
  if (!cat.aventuras[s.mision && s.mision.id]) err('Aventura desconocida');
  if (s.pasos.length !== cat.mapa.pasos.length) err('Pasos no coinciden con el plano');
  if (Object.keys(s.puntos).length !== cat.mapa.puntos.length || cat.mapa.puntos.some(p => !s.puntos[p.id])) err('Puntos no coinciden con el plano');
  for (const [carta, tipo] of Object.entries(s.cartas)) if (!cat.magia[tipo]) err(`Carta ${carta} de tipo desconocido`);
  for (const [carta, tipo] of Object.entries(s.tiposCriatura)) if (!cat.criaturas[tipo]) err(`Criatura ${carta} de tipo desconocido`);

  // Cada instancia de carta en un solo sitio
  const vistas = new Map();
  const anotar = (lista, donde) => {
    if (!Array.isArray(lista)) { err(donde + ' no es una lista'); return; }
    for (const k of lista) {
      if (!(k in s.cartas)) err(`Carta ${k} desconocida en ${donde}`);
      if (vistas.has(k)) err(`Carta ${k} duplicada (${vistas.get(k)} y ${donde})`);
      vistas.set(k, donde);
    }
  };
  anotar(s.mazoMagia, 'mazo');
  anotar(s.descarteMagia, 'descarte');
  anotar(s.perdidas, 'perdidas');

  const ocupadas = new Set();
  const dentro = (x, y) => Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < cat.mapa.ancho && y < cat.mapa.alto;
  for (const j of s.jugadores) {
    if (!/^J[1-6]$/.test(j.id)) err('Identificador de estudiante no válido');
    for (const k of ['vida', 'vidaMax', 'magia', 'magiaMax']) if (!Number.isInteger(j[k]) || j[k] < 0 || j[k] > 99) err(`${j.nombre}: ${k} no válido`);
    if (j.vida > j.vidaMax || j.magia > j.magiaMax) err(`${j.nombre}: recursos por encima de su capacidad`);
    anotar(j.hechizos, j.nombre + ' (hechizos)');
    anotar(j.objetos, j.nombre + ' (objetos)');
    anotar(j.ayudas, j.nombre + ' (ayudas)');
    anotar(j.mejoras, j.nombre + ' (mejoras)');
    const pendienteSuya = s.pendiente && s.pendiente.tipo === 'descartar' && s.pendiente.jugador === j.id;
    if (!pendienteSuya && (j.objetos.length > config.objetos + 3 || j.ayudas.length > config.ayudas + 3)) err(`${j.nombre}: demasiadas cartas`);
    if (j.activo) {
      if (!dentro(j.x, j.y) || !suelo(s, cat, j.x, j.y)) err(`${j.nombre}: posición fuera del suelo`);
      const k = j.x + ',' + j.y;
      if (ocupadas.has(k)) err(`Dos piezas en ${k}`);
      ocupadas.add(k);
    }
  }
  for (const a of s.aliados || []) {
    if (!dentro(a.x, a.y) || !suelo(s, cat, a.x, a.y)) err(`Acompañante ${a.id} fuera del suelo`);
    const clave = a.x + ',' + a.y;
    if (ocupadas.has(clave)) err(`Dos piezas en ${clave}`);
    ocupadas.add(clave);
  }
  const idsCriatura = new Set();
  for (const k of s.criaturas) {
    if (!cat.criaturas[k.tipo]) err('Criatura de tipo desconocido');
    if (idsCriatura.has(k.id)) err(`Criatura ${k.id} duplicada`);
    idsCriatura.add(k.id);
    if (!dentro(k.x, k.y) || !suelo(s, cat, k.x, k.y)) err(`Criatura ${k.id} fuera del suelo`);
    const clave = k.x + ',' + k.y;
    if (ocupadas.has(clave)) err(`Dos piezas en ${clave}`);
    ocupadas.add(clave);
  }
  for (const id of [...s.mazoCriaturas, ...s.descarteCriaturas]) {
    if (!(id in s.tiposCriatura)) err(`Criatura ${id} desconocida en el mazo`);
    if (idsCriatura.has(id)) err(`Criatura ${id} en el tablero y en el mazo`);
  }
  for (const id of [...s.mazoEventos, ...s.descarteEventos]) if (!cat.eventos[id]) err(`Acontecimiento ${id} desconocido`);
  const fichasEnPuntos = Object.values(s.puntos).map(p => p.ficha).filter(Boolean);
  for (const f of [...fichasEnPuntos, ...s.fichasRetiradas]) if (!(f in s.fichas)) err(`Ficha ${f} desconocida`);
  if (new Set([...fichasEnPuntos, ...s.fichasRetiradas]).size !== fichasEnPuntos.length + s.fichasRetiradas.length) err('Fichas duplicadas');
  if (s.secundaria && !cat.secundarias[s.secundaria.id]) err('Secundaria desconocida');
  return errores;
}

export { suelo };
