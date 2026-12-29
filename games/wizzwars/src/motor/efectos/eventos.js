// Acontecimientos comunes (EVE01…EVE30): un manejador por identificador.
// Ninguno consulta la aventura en juego: se interpretan igual en las cuatro.

import { registrar, anadirEfecto, azarEntero } from '../nucleo.js';
import { elegir } from '../azar.js';
import { sectorDe, esCastillo, esExterior, describirPaso } from '../mapa.js';
import { curar, recuperarMagia, viajar, aparecerReserva } from '../combate.js';
import { reponer, mostrarAlAzar, AMBITOS } from '../exploracion.js';
import { crearAliado } from '../aliados.js';

const activos = s => s.jugadores.filter(j => j.activo);

const duradero = (descripcion, datos = () => ({})) => c => {
  anadirEfecto(c, c.evento, datos(c));
  registrar(c, `⏳ ${descripcion} (hasta el final de la próxima ronda)`);
};

const portal = (a, b) => c => {
  anadirEfecto(c, c.evento, { portal: [a, b] });
  registrar(c, `🌀 Se conectan ${c.cat.lugarPorSector[a].lugar} y ${c.cat.lugarPorSector[b].lugar} por un paso`);
};

const cadaEstudiante = (filtro, aplicar, texto) => c => {
  const lista = activos(c.s).filter(j => filtro(c, j));
  if (!lista.length) { registrar(c, 'Nadie se ve afectado'); return; }
  for (const j of lista) aplicar(j);
  registrar(c, `${texto}: ${lista.map(j => j.nombre).join(', ')}`);
};

// Criatura amiga: acompaña hasta el amanecer al estudiante activo con menos corazones (desempate por asiento)
const amigo = (tipo, nombre) => c => {
  const lista = activos(c.s);
  if (!lista.length) { registrar(c, `${nombre}: no hay nadie en el tablero a quien acompañar`); return; }
  const j = lista.slice().sort((a, b) => a.vida - b.vida)[0];
  const a = crearAliado(c, tipo, j);
  if (a) registrar(c, `${tipo === 'hipogrifo' ? '🦅' : '🦄'} ${nombre} acompaña a ${j.nombre} hasta el amanecer`, 'evento');
  else registrar(c, `${nombre}: no encuentra sitio en el tablero`);
};

const enCastillo = (c, j) => esCastillo(sectorDe(c.cat, j.x, j.y));
const enExterior = (c, j) => esExterior(sectorDe(c.cat, j.x, j.y));

export const EVENTOS = {
  EVE01: c => {
    const [a, b] = elegir(c.s.rng, Array.from({ length: 16 }, (_, i) => i + 1), 2);
    portal(a, b)(c);
  },
  EVE02: portal(16, 9),
  EVE03: duradero('Viento favorable: cada estudiante suma dos pasos al tirar'),
  EVE04: duradero('Suelo pegajoso: cada estudiante resta un paso al tirar'),
  EVE05: c => reponer(c, 3, AMBITOS.cualquiera, 'Limpieza general'),
  EVE06: c => reponer(c, 2, AMBITOS.bosque, 'Hallazgo en el bosque'),
  EVE07: c => reponer(c, 2, AMBITOS.estanteria, 'Libros ordenados'),
  EVE08: c => mostrarAlAzar(c, 1, AMBITOS.sala(13), 'Rastro de polvo'),
  EVE09: c => mostrarAlAzar(c, 2, AMBITOS.exterior, 'Brillo fugaz'),
  EVE10: cadaEstudiante(() => true, j => recuperarMagia(j, 1), '🔵 Recuperan una magia'),
  EVE11: cadaEstudiante(enCastillo, j => curar(j, 2), '🍗 Recuperan dos corazones'),
  EVE12: cadaEstudiante(enExterior, j => curar(j, 1), '🍃 Recuperan un corazón'),
  EVE13: c => {
    const { s, cat } = c;
    const cierres = [
      ...cat.mapa.pasos.map((p, i) => ({ p, i })).filter(({ p, i }) => p.tipo === 'cerrada' && !s.pasos[i].abierto).map(({ i }) => ({ paso: i })),
      ...cat.mapa.puntos.filter(p => s.puntos[p.id].cerrado).map(p => ({ punto: p.id }))
    ];
    if (!cierres.length) { registrar(c, 'Cerraduras flojas: no queda ningún cierre'); return; }
    const elegido = cierres[azarEntero(c, cierres.length)];
    if (elegido.paso !== undefined) {
      s.pasos[elegido.paso].abierto = true;
      registrar(c, `🔓 Cerraduras flojas: se abre la cerradura ${describirPaso(cat, elegido.paso)}`);
    } else {
      s.puntos[elegido.punto].cerrado = false;
      registrar(c, `🔓 Cerraduras flojas: se abre un cofre de ${cat.lugarPorSector[cat.mapa.puntoPorId[elegido.punto].sala].lugar}`);
    }
  },
  EVE14: c => { c.s.actividadesHoy = {}; registrar(c, '🔔 Campanadas: las actividades vuelven a estar disponibles hoy'); },
  EVE15: c => {
    const lista = activos(c.s);
    if (!lista.length) { registrar(c, 'Trampilla: no hay nadie en el tablero'); return; }
    const j = lista[azarEntero(c, lista.length)];
    viajar(c, j, c.cat.config.embarcadero);
  },
  EVE16: c => { aparecerReserva(c, 'CRI04', c.cat.config.galeria); },
  EVE17: c => { aparecerReserva(c, 'CRI02', 1); aparecerReserva(c, 'CRI02', 2); },
  EVE18: c => { aparecerReserva(c, 'CRI07', c.cat.config.mazmorras); },
  EVE19: c => { aparecerReserva(c, 'CRI01', c.cat.config.biblioteca); aparecerReserva(c, 'CRI01', c.cat.config.biblioteca); },
  EVE20: c => {
    const comunes = c.s.criaturas.filter(k => !k.marca);
    for (const k of comunes) k.pierde = true;
    registrar(c, comunes.length ? `😴 ${comunes.length} criaturas pierden su próxima activación` : 'Sueño profundo: no hay criaturas comunes');
  },
  EVE21: duradero('Niebla: los alcances ofensivos se reducen en uno (mínimo uno)'),
  EVE22: c => mostrarAlAzar(c, 1, AMBITOS.sala(c.cat.config.torre), 'Noche estrellada'),
  EVE23: portal(11, 7),
  EVE24: duradero('Exploradores: la primera exploración del equipo concede un robo adicional', () => ({ usado: false })),
  EVE25: duradero('Trampa de tinta: quien explore primero perderá un corazón', () => ({ usado: false })),
  EVE26: c => { mostrarAlAzar(c, 1, AMBITOS.sala(1), 'Luz de luna'); mostrarAlAzar(c, 1, AMBITOS.sala(2), 'Luz de luna'); },
  EVE27: duradero('Eco mágico: el primer hechizo de cada estudiante cuesta uno menos', () => ({ usados: [] })),
  EVE28: cadaEstudiante(() => true, j => { j.magia = Math.max(0, j.magia - 1); }, '🌑 Gastan un punto de magia'),
  EVE29: duradero('Huida rápida: quien derrote primero una criatura gana tres pasos', () => ({ usado: false })),
  EVE30: c => mostrarAlAzar(c, 1, AMBITOS.castillo, 'Nueva pista'),
  EVE31: amigo('hipogrifo', 'Un hipogrifo'),
  EVE32: amigo('unicornio', 'Un unicornio')
};

// Ejecuta un acontecimiento por su identificador (c.evento queda disponible para los duraderos).
export function ejecutarEvento(c, id) {
  const manejador = EVENTOS[id];
  if (!manejador) throw new Error('Acontecimiento sin manejador: ' + id);
  c.evento = id;
  registrar(c, `📯 Acontecimiento: ${c.cat.eventos[id].nombre} — ${c.cat.eventos[id].efecto}`, 'evento');
  manejador(c);
  c.evento = null;
}

