// Interfaz de WizzWars: pantallas, tablero, paneles, decisiones y guardado.
// Toda regla vive en el motor; aquí solo se muestran estados y se envían acciones.

import { crearCatalogo, cargarDatos } from '../motor/catalogo.js';
import { crearMotor } from '../motor/motor.js';
import * as guardado from '../persistencia.js';
import { SECUNDARIAS } from '../motor/efectos/secundarias.js';
import { crearTablero } from './tablero.js';
import { el, preguntar, confirmar, elegirVarios, elegirUno, avisar } from './dialogos.js';
import { infoCelda, infoPaso, objetivosCarta, modoCarta, jugadorTurno, describirPunto, nombreLugar, ICONO_FASE, conPareja } from './acciones-ui.js';
import { clasificacionCopa } from '../motor/efectos/copa.js';
import { cartaEl, huecoEl, animarRobo, retirar, repartir } from './cartas-ui.js';

const $ = id => document.getElementById(id);

export async function iniciar() {
  let datos;
  try {
    datos = await cargarDatos('data/');
  } catch (e) {
    $('aviso-carga').textContent = 'No se pudieron cargar los datos del juego. Ábrelo desde GitHub Pages o desde un servidor local (por ejemplo: python -m http.server).';
    return;
  }
  // Un catálogo y un motor por mapa; la partida en curso decide cuál se usa
  const juegos = Object.fromEntries((datos.configuracion.mapas || [{ id: 'castillo', archivo: 'mapa' }]).map(m => {
    const c = crearCatalogo(datos, m.archivo);
    return [m.id, { cat: c, motor: crearMotor(c) }];
  }));
  let { cat, motor } = juegos.castillo || Object.values(juegos)[0];
  const ui = { cat, motor, pareja: null };
  const juegoDe = s => Object.values(juegos).find(g => s && g.cat.mapa.huella === s.mapa) || null;
  // Valida partidas guardadas de cualquier mapa
  const validador = { validar: s => { const g = juegoDe(s); return g ? g.motor.validar(s) : ['La partida es de un mapa que no existe']; } };
  function usarJuego(g) {
    cat = g.cat;
    motor = g.motor;
    ui.cat = cat;
    ui.motor = motor;
    ui.pareja = null;
    if (tablero) tablero.cambiarMapa({ cat, consultas: motor.consultas });
  }
  const casas = Object.fromEntries(cat.config.casas.map(c => [c.id, c]));
  const colorCasa = id => (casas[id] || cat.config.casas[0]).color;

  // ---------- Estado de la interfaz ----------
  let estado = null;
  let historial = [];          // para deshacer en modo de prueba
  let seleccion = null;        // { x, y, info } o { paso, info }
  let apuntando = null;        // { titulo, validos: [{x, y, accion} o {paso, accion}] }
  let modoPrueba = null;       // { op, ... } a la espera de un toque en el tablero
  let revelar = false;
  let pestana = 'mision';
  let manoDe = null;           // estudiante cuyas cartas se ven
  let turnoMostrado = null;
  let decidiendo = false;
  let tablero = null;

  // ---------- Pantallas ----------
  function mostrarPantalla(nombre) {
    for (const p of document.querySelectorAll('.pantalla')) p.hidden = p.id !== 'pantalla-' + nombre;
  }

  function irPortada() {
    mostrarPantalla('portada');
    const auto = guardado.leerAuto(validador);
    const continuar = $('btn-continuar');
    continuar.hidden = !auto || !!auto.estado.resultado;
    continuar.onclick = () => cargarEstado(auto.estado);
  }

  $('btn-nueva').onclick = () => irPreparacion();
  $('btn-cargar').onclick = () => dialogoCargar();
  $('btn-reglas').onclick = () => dialogoReglas();

  // ---------- Preparación ----------
  const prep = { jugadores: [{ nombre: '', casa: 'roja' }, { nombre: '', casa: 'azul' }], dificultad: 'normal', duracion: 'normal', mapa: 'castillo' };

  // Selector de opciones de la partida (dificultad, duración y mapa)
  function opcionesPrep(id, lista, clave) {
    const sel = $(id);
    sel.replaceChildren(...lista.map(([valor, texto]) => el('option', { value: valor, texto })));
    sel.value = prep[clave];
    sel.onchange = () => { prep[clave] = sel.value; explicarModos(); };
  }

  function explicarModos() {
    const config = cat.config;
    const textos = {
      facil: 'Fácil: el dragón llega solo la tarde del penúltimo día, hay menos dementores y arañas, el espejo da más pistas, Nico tiene un día más y las criaturas del anochecer empiezan el día 2.',
      normal: 'Normal: al dragón hay que buscarlo rastreando muebles vacíos y en las mazmorras hasta que salga.'
    };
    const mapa = (config.mapas || []).find(m => m.id === prep.mapa);
    $('explica-modos').textContent = `${textos[prep.dificultad] || ''} ${mapa ? mapa.nombre + ': ' + mapa.descripcion + '.' : ''}`;
  }

  function irPreparacion() {
    mostrarPantalla('preparacion');
    opcionesPrep('dificultad', Object.entries(cat.config.dificultades).map(([k, v]) => [k, v.nombre]), 'dificultad');
    opcionesPrep('duracion', Object.entries(cat.config.duraciones).map(([k, v]) => [k, v.nombre]), 'duracion');
    opcionesPrep('mapa', (cat.config.mapas || []).map(m => [m.id, m.nombre]), 'mapa');
    explicarModos();
    $('semilla').value = Math.random().toString(36).slice(2, 8);
    const sel = $('aventura');
    sel.replaceChildren(el('option', { value: '', texto: 'Al azar' }), ...cat.listaAventuras.map(a => el('option', { value: a.id, texto: a.nombre })));
    const dragon = $('posicion-dragon');
    dragon.replaceChildren(el('option', { value: '', texto: 'Al azar' }), ...Array.from({ length: cat.config.posicionesDragon }, (_, i) => el('option', { value: i + 1, texto: String(i + 1) })));
    pintarJugadoresPrep();
  }

  function pintarJugadoresPrep() {
    $('num-jugadores').textContent = prep.jugadores.length;
    $('menos-jugadores').disabled = prep.jugadores.length <= cat.config.jugadores[0];
    $('mas-jugadores').disabled = prep.jugadores.length >= cat.config.jugadores[1];
    $('lista-jugadores').replaceChildren(...prep.jugadores.map((j, i) => {
      const nombre = el('input', { type: 'text', maxlength: 20, placeholder: `Estudiante ${i + 1}`, value: j.nombre, 'aria-label': `Nombre del estudiante ${i + 1}` });
      nombre.addEventListener('input', () => { j.nombre = nombre.value; });
      const botones = cat.config.casas.map(c => {
        const b = el('button', { type: 'button', clase: 'casa' + (j.casa === c.id ? ' elegida' : ''), 'aria-pressed': String(j.casa === c.id), 'aria-label': c.nombre, title: c.nombre, estilo: { '--c': c.color } });
        b.addEventListener('click', () => { j.casa = c.id; pintarJugadoresPrep(); });
        return b;
      });
      return el('li', { clase: 'fila-jugador' }, el('span', { clase: 'numero', texto: i + 1 }), nombre, el('div', { clase: 'casas', role: 'group', 'aria-label': 'Casa' }, botones));
    }));
  }

  $('menos-jugadores').onclick = () => { if (prep.jugadores.length > 1) prep.jugadores.pop(); pintarJugadoresPrep(); };
  $('mas-jugadores').onclick = () => {
    if (prep.jugadores.length < cat.config.jugadores[1]) prep.jugadores.push({ nombre: '', casa: cat.config.casas[prep.jugadores.length % cat.config.casas.length].id });
    pintarJugadoresPrep();
  };
  $('btn-volver').onclick = () => irPortada();
  $('btn-empezar').onclick = async () => {
    const prueba = $('modo-prueba').open;
    const opciones = {
      jugadores: prep.jugadores.map(j => ({ nombre: j.nombre.trim(), casa: j.casa })),
      dificultad: prep.dificultad,
      duracion: prep.duracion,
      semilla: prueba ? ($('semilla').value.trim() || 'wizzwars') : Math.random().toString(36).slice(2, 10),
      prueba
    };
    if (prueba && $('aventura').value) opciones.aventura = $('aventura').value;
    if (prueba && $('posicion-dragon').value) opciones.posicionDragon = Number($('posicion-dragon').value);
    const actual = guardado.leerAuto(validador);
    if (actual && !actual.estado.resultado && !(await confirmar('Nueva partida', 'Hay una partida a medias guardada en este dispositivo. Si empiezas otra, se sustituirá (las ranuras de guardado no se tocan).', 'Empezar'))) return;
    usarJuego(juegos[prep.mapa] || juegos.castillo);
    const { estado: nuevo } = motor.nuevaPartida(opciones);
    historial = [];
    turnoMostrado = null;
    estado = nuevo;
    guardado.guardarAuto(estado);
    entrarJuego();
    await introMision();
    despues();
  };

  function introMision() {
    const a = cat.aventuras[estado.mision.id];
    const sec = estado.secundaria && cat.secundarias[estado.secundaria.id];
    return preguntar({
      titulo: a.nombre,
      clase: 'dialogo-mision',
      cuerpo: [
        el('p', { clase: 'lema', texto: a.lema }),
        el('blockquote', { texto: `«${a.historia}»` }),
        el('p', {}, el('b', { texto: '🏆 Victoria: ' }), a.victoria),
        el('p', {}, el('b', { texto: '💀 Derrota: ' }), a.derrota),
        el('ul', { clase: 'info-mision' }, motor.consultas.infoMision(estado).map(t => el('li', { texto: t }))),
        el('p', { clase: 'nota', texto: `⚙️ ${modos()}` }),
        sec ? el('p', {}, el('b', { texto: '📜 Secundaria: ' }), `${sec.nombre} — ${sec.objetivo} (premio: ${sec.premio})`) : null
      ],
      botones: [{ texto: '¡A jugar!', valor: true, clase: 'principal' }]
    });
  }

  // ---------- Juego ----------
  // Dificultad, duración y mapa de la partida en curso
  function modos() {
    const r = motor.consultas.reglas(estado);
    return `${r.nombreDificultad} · ${r.nombreDuracion} · ${cat.mapa.nombre}`;
  }

  function entrarJuego() {
    mostrarPantalla('juego');
    if (!tablero) {
      tablero = crearTablero($('lienzo'), { cat, consultas: motor.consultas, colorCasa, alTocar: tocar });
    } else tablero.cambiarMapa({ cat, consultas: motor.consultas });
    seleccion = null;
    manoDe = null;
    apuntando = null;
    render();
    requestAnimationFrame(() => centrarEnTurno());
  }

  function centrarEnTurno() {
    const j = jugadorTurno(estado) || estado.jugadores.find(x => x.activo);
    if (j && tablero) tablero.centrarEn(j.x, j.y, 30);
  }

  function cargarEstado(s) {
    const g = juegoDe(s);
    if (g) usarJuego(g);
    estado = motor.completar(s);
    historial = [];
    turnoMostrado = s.turno ? s.ronda + '-' + s.turno.jugador : null;
    guardado.guardarAuto(estado);
    entrarJuego();
    despues();
  }

  // Envía una acción al motor. Devuelve true si se aplicó.
  function aplicar(accion) {
    const r = motor.aplicar(estado, accion);
    if (r.error) {
      avisar(r.error, 'error');
      return false;
    }
    if (estado.prueba) {
      historial.push(estado);
      if (historial.length > 60) historial.shift();
    }
    const anterior = estado;
    const jAntes = jugadorMostrado(anterior);
    estado = r.estado;
    seleccion = null;
    apuntando = null;
    if (!guardado.guardarAuto(estado)) avisar('No se pudo guardar en este navegador: la partida solo dura mientras la página esté abierta', 'error');
    mostrarNovedades(anterior);
    tablero.animarCriaturas(anterior, r.hechos);
    render();
    animarRobos(anterior, jAntes);
    despues();
    return true;
  }

  const TIPOS_AVISO = new Set(['combate', 'criatura', 'evento', 'secundaria', 'mision', 'aviso', 'exploracion', 'magia', 'fase', 'victoria', 'derrota']);
  function mostrarNovedades(anterior) {
    const nuevas = estado.registro.slice(anterior.registro.length).filter(r => TIPOS_AVISO.has(r.tipo) || /^(📜|🎒|🤝|✨ .* recibe|👁️|🌟)/u.test(r.texto));
    const mostrar = nuevas.slice(-5);
    if (nuevas.length > 5) avisar(`… y ${nuevas.length - 5} novedades más en el registro`, 'info', 3000);
    for (const r of mostrar) avisar(r.texto, r.tipo === 'combate' || r.tipo === 'derrota' ? 'alerta' : r.tipo === 'victoria' ? 'exito' : 'info');
  }

  // Lo que ocurre tras cada cambio: fin, decisiones, relevo y consejos
  async function despues() {
    if (!estado) return;
    if (estado.resultado) return finPartida();
    if (estado.pendiente) return decidir();
    const j = jugadorTurno(estado);
    if (j) {
      const clave = estado.ronda + '-' + j.id;
      if (clave !== turnoMostrado) {
        turnoMostrado = clave;
        await relevo(j);
      }
      consejos(j);
    }
  }

  async function relevo(j) {
    ui.pareja = null;
    const t = estado.turno;
    const extra = t.inicial - t.dado - cat.config.pasosBase;
    const tirada = `🎲 ${t.dado} + ${cat.config.pasosBase}${extra ? (extra > 0 ? ' + ' + extra : ' − ' + -extra) : ''} = ${t.inicial} pasos`;
    if (estado.jugadores.length > 1) {
      await preguntar({
        titulo: `Turno de ${j.nombre}`,
        clase: 'dialogo-relevo',
        obligatorio: true,
        cuerpo: [
          el('div', { clase: 'relevo-ficha', estilo: { '--c': colorCasa(j.casa) } }, el('span', { clase: 'relevo-chip' }), casas[j.casa] ? casas[j.casa].nombre : ''),
          el('p', { clase: 'relevo-reloj', texto: `Día ${estado.dia} · ${ICONO_FASE[estado.fase]} ${cat.config.fases[estado.fase]}` }),
          el('p', { clase: 'relevo-tirada', texto: tirada }),
          el('p', { texto: `❤️ ${j.vida}/${j.vidaMax} · ✨ ${j.magia}/${j.magiaMax}` })
        ],
        botones: [{ texto: '¡Vamos!', valor: true, clase: 'principal' }]
      });
    } else {
      avisar(`${ICONO_FASE[estado.fase]} ${cat.config.fases[estado.fase]} · ${tirada}`, 'info', 3000);
    }
    if (rieles()[0].classList.contains('mano-oculta')) mostrarManos();
    centrarEnTurno();
  }

  async function decidir() {
    if (decidiendo) return;
    decidiendo = true;
    render();
    const p = estado.pendiente;
    const j = p.jugador ? estado.jugadores.find(x => x.id === p.jugador) : null;
    let accion = null;
    try {
      if (p.tipo === 'descartar') {
        const capacidad = cat.config[p.zona];
        const cartas = await elegirVarios({
          titulo: `${j.nombre}: no cabe todo`,
          explicacion: `Solo caben ${capacidad} ${p.zona === 'objetos' ? 'objetos' : 'ayudas'}. Elige ${p.exceso === 1 ? 'la carta' : p.exceso + ' cartas'} que vas a descartar.`,
          opciones: j[p.zona].map(k => ({ valor: k, titulo: cat.magia[estado.cartas[k]].nombre, detalle: cat.magia[estado.cartas[k]].efecto })),
          n: p.exceso,
          textoBoton: 'Descartar'
        });
        accion = { tipo: 'descartar', cartas };
      } else if (p.tipo === 'reaccion') {
        const nuevo = !guardado.consejosVistos().has('reaccion');
        if (nuevo) guardado.marcarConsejo('reaccion');
        const usar = await preguntar({
          titulo: `¡${p.fuente} ataca a ${j.nombre}!`,
          clase: 'dialogo-reaccion',
          obligatorio: true,
          cuerpo: [
            el('p', { texto: `Va a recibir ${p.dano} ${p.dano === 1 ? 'daño' : 'daños'} (tiene ${j.vida} ❤️).` }),
            el('p', { texto: `Protego cuesta 1 de magia (tiene ${j.magia} ✨) y evita 2 daños.` }),
            nuevo ? el('p', { clase: 'consejo-texto', texto: '💡 Las reacciones se usan fuera de tu turno, justo antes de recibir el daño.' }) : null
          ],
          botones: [{ texto: 'Recibir el golpe', valor: false }, { texto: '🛡️ Protego', valor: true, clase: 'principal' }]
        });
        accion = { tipo: 'reaccionar', usar };
      } else if (p.tipo === 'mirar') {
        const puntos = await elegirVarios({
          titulo: `${j.nombre} mira ${p.n} ${p.n === 1 ? 'ficha' : 'fichas'}`,
          explicacion: `${p.origen}: elige qué ${p.n === 1 ? 'mueble' : 'muebles'} mirar. La ficha se queda en su sitio y todo el equipo conoce su valor.`,
          opciones: p.candidatos.map(id => ({ valor: id, titulo: describirPunto(cat, id) })),
          n: Math.min(p.n, p.candidatos.length),
          textoBoton: 'Mirar'
        });
        accion = { tipo: 'elegirFichas', puntos };
      } else if (p.tipo === 'carta') {
        const encantamientos = p.motivo === 'encantamientos';
        const carta = await elegirUno({
          titulo: encantamientos ? 'Encantamientos' : 'Sala de los Menesteres',
          explicacion: encantamientos ? 'Estas son las tres próximas cartas mágicas. Elige la que quedará arriba; las demás irán al fondo.' : 'Elige el consumible que recuperas del descarte.',
          opciones: p.opciones.map(k => ({ valor: k, titulo: `${cat.magia[estado.cartas[k]].nombre} — ${cat.magia[estado.cartas[k]].efecto}` })),
          cancelable: false
        });
        accion = { tipo: 'elegirCarta', carta };
      } else if (p.tipo === 'secundaria') {
        const sec = cat.secundarias[estado.secundaria.id];
        const cambiar = await preguntar({
          titulo: '🌅 Amanece',
          obligatorio: true,
          cuerpo: [
            el('p', { texto: 'Al amanecer podéis cambiar la secundaria por otra (la descartada no vuelve).' }),
            el('p', {}, el('b', { texto: sec.nombre + ': ' }), `${sec.objetivo} (premio: ${sec.premio})`)
          ],
          botones: [{ texto: 'Mantenerla', valor: false, clase: 'principal' }, { texto: '🔁 Cambiarla', valor: true }]
        });
        accion = { tipo: 'cambiarSecundaria', cambiar };
      }
    } finally {
      decidiendo = false;
    }
    if (accion && !aplicar(accion)) despues();
  }

  async function finPartida() {
    const r = estado.resultado;
    const derrotadas = estado.registro.filter(x => x.texto.startsWith('💥') || x.texto.includes('expulsa a')).length;
    const valor = await preguntar({
      titulo: r.victoria ? '🏆 ¡Victoria!' : '💀 Derrota',
      clase: r.victoria ? 'dialogo-victoria' : 'dialogo-derrota',
      cuerpo: [
        el('p', { clase: 'motivo', texto: r.motivo }),
        el('ul', { clase: 'estadisticas' },
          el('li', { texto: `📅 Día ${r.dia} · ${cat.config.fases[r.fase]}` }),
          el('li', { texto: `🔍 ${estado.estadisticas.exploraciones} exploraciones` }),
          el('li', { texto: `🃏 ${estado.estadisticas.robosIntentados} robos mágicos (${estado.estadisticas.robosOmitidos} omitidos)` }),
          el('li', { texto: `💥 ${derrotadas} criaturas derrotadas o expulsadas` }),
          el('li', { texto: `📜 ${estado.secundariasHechas.length} secundarias completadas` })),
        ...copaNodos()
      ],
      botones: [{ texto: 'Ver el tablero', valor: 'tablero' }, { texto: 'Exportar registro', valor: 'registro' }, { texto: 'Nueva partida', valor: 'nueva', clase: 'principal' }]
    });
    if (valor === 'registro') exportarRegistro();
    if (valor === 'nueva') irPreparacion();
  }

  // ---------- Consejos de la primera partida ----------
  function consejo(id, texto) {
    if (guardado.consejosVistos().has(id) || !$('consejo').hidden) return;
    const caja = $('consejo');
    caja.replaceChildren(el('p', { texto: '💡 ' + texto }), el('button', { type: 'button', clase: 'boton pequeno', texto: 'Entendido', alClick: () => { guardado.marcarConsejo(id); caja.hidden = true; } }));
    caja.hidden = false;
  }

  function consejos(j) {
    consejo('mover', 'Toca una casilla iluminada para ver la ruta y su coste; vuelve a tocarla (o pulsa «Mover aquí») para ir. Puedes repartir tus pasos antes y después de otras acciones.');
    const junto = cat.mapa.puntos.some(p => estado.puntos[p.id].ficha && Math.abs(p.x - j.x) + Math.abs(p.y - j.y) === 1);
    if (junto) consejo('explorar', 'Estás al lado de un mueble con ficha (brillo dorado). Tócalo y pulsa «Explorar»: gastas tu interacción y robas tantas cartas mágicas como diga la ficha.');
  }

  // ---------- Toques en el tablero ----------
  // Toque en la casilla (x, y); «paso» es la puerta tocada (≥ 0) si el toque cae junto a una
  function tocar(x, y, paso = -1) {
    if (!estado || decidiendo) return;
    if (modoPrueba) {
      const op = modoPrueba;
      modoPrueba = null;
      $('apuntando').hidden = true;
      if (op.op === 'colocar') aplicar({ tipo: 'prueba', op: 'colocar', jugador: op.jugador, x, y });
      if (op.op === 'criatura') aplicar({ tipo: 'prueba', op: 'criatura', tipoCriatura: op.tipoCriatura, x, y });
      return;
    }
    if (apuntando) {
      const c = (paso >= 0 && apuntando.validos.find(v => v.paso === paso))
        || apuntando.validos.find(v => v.paso === undefined && v.x === x && v.y === y);
      if (c) aplicar(c.accion);
      else cancelarApuntado();
      return;
    }
    if (paso >= 0) {
      seleccion = { paso, info: infoPaso(ui, estado, paso) };
      render();
      return;
    }
    // Segundo toque en la misma casilla: moverse directamente
    if (seleccion && seleccion.paso === undefined && seleccion.x === x && seleccion.y === y) {
      const mover = seleccion.info.acciones.find(a => a.accion && a.accion.tipo === 'mover' && a.valida);
      if (mover) { aplicar(mover.accion); return; }
    }
    const info = infoCelda(ui, estado, x, y);
    seleccion = { x, y, info };
    if (estado.criaturas.some(k => k.x === x && k.y === y) && jugadorTurno(estado)) {
      consejo('magia', 'Para atacar, elige un hechizo: cuesta magia. Tus cartas de magia se giran al gastarlas; se endereza una al empezar tu turno y todas al amanecer. Necesitas alcance y línea de visión.');
    }
    render();
  }

  function cancelarApuntado() {
    apuntando = null;
    modoPrueba = null;
    $('apuntando').hidden = true;
    render();
  }
  $('cancelar-apuntado').onclick = cancelarApuntado;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && (apuntando || modoPrueba)) cancelarApuntado(); });

  function apuntar(titulo, validos) {
    apuntando = { titulo, validos };
    seleccion = null;
    $('apuntando-texto').textContent = titulo;
    $('apuntando').hidden = false;
    render();
  }

  // ---------- Elecciones auxiliares ----------
  async function elegirObjeto(j, excluir = null) {
    const cartas = [...j.objetos, ...j.ayudas].filter(k => k !== excluir);
    if (!cartas.length) { avisar('No tienes objetos que dar', 'error'); return null; }
    return elegirUno({ titulo: '¿Qué objeto?', opciones: cartas.map(k => ({ valor: k, titulo: cat.magia[estado.cartas[k]].nombre })) });
  }

  async function elegirAliado(j) {
    const otros = estado.jugadores.filter(a => a.id !== j.id);
    if (!otros.length) { avisar('No hay más estudiantes', 'error'); return null; }
    return elegirUno({ titulo: '¿Para quién?', opciones: otros.map(a => ({ valor: a.id, titulo: `${a.nombre}${a.activo ? '' : ' (fuera hasta la próxima ronda)'}` })) });
  }

  async function resolverEleccion(a) {
    const j = jugadorTurno(estado);
    if (a.elegir === 'envio') {
      const excluir = a.base.tipo === 'usar' ? a.base.carta : null;
      const carta = await elegirObjeto(j, excluir);
      if (!carta) return;
      const aliado = await elegirAliado(j);
      if (!aliado) return;
      if (a.base.tipo === 'actividad') aplicar({ tipo: 'actividad', carta, a: aliado });
      else aplicar({ ...a.base, objetivo: { carta, jugador: aliado } });
    } else if (a.elegir === 'objeto') {
      const carta = await elegirObjeto(j);
      if (carta) aplicar({ ...a.base, carta });
    } else if (a.elegir === 'sector') {
      const actual = motor.consultas.sectorDe(j.x, j.y);
      const sectores = j.visitados.filter(n => n !== actual);
      if (!sectores.length) { avisar('Todavía no has visitado otro sector', 'error'); return; }
      const sector = await elegirUno({ titulo: 'Traslador: ¿a dónde?', opciones: sectores.map(n => ({ valor: n, titulo: nombreLugar(cat, n) })) });
      if (sector) aplicar({ ...a.base, objetivo: { sector } });
    }
  }

  // Usar o lanzar una carta de la mano
  async function usarCarta(carta) {
    const modo = modoCarta(estado, carta);
    const def = cat.magia[estado.cartas[carta]];
    const j = jugadorTurno(estado);
    const base = j.hechizos.includes(carta) ? 'lanzar' : 'usar';
    if (modo === 'apuntar') {
      const { validos, motivo } = objetivosCarta(ui, estado, carta);
      if (!validos.length) { avisar(motivo || `No hay ningún objetivo válido para ${def.nombre}`, 'error'); return; }
      apuntar(`${def.nombre}: toca un objetivo resaltado`, validos);
    } else if (modo === 'revelio') {
      const que = await elegirUno({ titulo: 'Revelio', opciones: [{ valor: 'mirar', titulo: '👁️ Mirar dos fichas a la vista (alcance 4)' }, { valor: 'secreto', titulo: '🕯️ Revelar un paso secreto' }] });
      if (que === 'mirar') aplicar({ tipo: 'lanzar', carta, objetivo: { mirar: true } });
      if (que === 'secreto') {
        const { validos, motivo } = objetivosCarta(ui, estado, carta);
        if (!validos.length) avisar(motivo || 'No hay ningún paso secreto a la vista', 'error');
        else apuntar('Revelio: toca el muro resaltado', validos);
      }
    } else if (modo === 'sector') {
      resolverEleccion({ elegir: 'sector', base: { tipo: 'usar', carta } });
    } else if (modo === 'envio') {
      resolverEleccion({ elegir: 'envio', base: { tipo: 'usar', carta } });
    } else if (modo === 'directo') {
      aplicar(conPareja(ui, { tipo: base, carta }));
    } else if (modo === 'reaccion') {
      avisar('Protego se usa cuando una criatura te ataca: te lo preguntaremos en ese momento', 'info');
    } else {
      avisar(`${def.nombre} funciona sola mientras la lleves`, 'info');
    }
  }

  // ---------- Dibujo de la interfaz ----------
  function render() {
    if (!estado) return;
    const a = cat.aventuras[estado.mision.id];
    $('mision-nombre').textContent = a.nombre;
    $('mision-objetivo').textContent = a.victoria;
    pintarReloj();
    revisarPareja();
    $('btn-prueba').hidden = !estado.prueba;
    if (tablero) {
      tablero.actualizar(estado);
      tablero.capas(capas());
    }
    pintarSeleccion();
    pintarTurno();
    pintarManos();
    pintarCajon();
  }

  // ---------- Calendario: los días de la partida con sus cuatro rondas ----------
  // Marca el día límite de la aventura y la ronda en que llega su amenaza.
  function diasPartida() {
    const r = motor.consultas.reglas(estado);
    const m = estado.mision;
    const limite = { AVE01: r.diaLimiteDragon, AVE02: r.diaLimiteDementores, AVE04: r.diaLimiteCastillo, AVE05: r.diaLimiteRescate + r.rescateDiasExtra }[m.id] || r.dias;
    const hito = m.id === 'AVE02' ? [r.diaDementores, 2] : m.id === 'AVE03' ? [r.diaInvasion, 0] : m.id === 'AVE01' && m.fijo ? [r.diaLimiteDragon - 1, cat.config.faseDragonFijo] : null;
    return { limite, total: Math.max(limite, r.dias, estado.dia), hito };
  }

  function pintarReloj() {
    const reloj = $('reloj');
    const { limite, total, hito } = diasPartida();
    reloj.classList.toggle('noche', estado.fase >= 2);
    reloj.title = `Día ${estado.dia} de ${limite}`;
    reloj.replaceChildren(
      el('span', { clase: 'reloj-texto', texto: `Día ${estado.dia}/${limite} · ${ICONO_FASE[estado.fase]} ${cat.config.fases[estado.fase]}` }),
      el('span', { clase: 'calendario', 'aria-hidden': 'true' }, Array.from({ length: total }, (_, i) => {
        const dia = i + 1;
        return el('span', { clase: 'cal-dia' + (dia === limite ? ' limite' : '') + (dia === estado.dia ? ' hoy' : '') },
          Array.from({ length: 4 }, (_, f) => {
            const pasada = dia < estado.dia || (dia === estado.dia && f < estado.fase);
            const ahora = dia === estado.dia && f === estado.fase;
            const marca = hito && hito[0] === dia && hito[1] === f;
            return el('span', { clase: 'cal-fase' + (pasada ? ' pasada' : '') + (ahora ? ' ahora' : '') + (marca ? ' hito' : '') + (f >= 2 ? ' nocturna' : '') });
          }));
      })));
  }

  // El pago en pareja solo vale mientras el compañero siga al lado y con magia
  function revisarPareja() {
    if (!ui.pareja) return;
    const j = jugadorTurno(estado);
    const a = estado.jugadores.find(x => x.id === ui.pareja);
    if (!j || !a || !a.activo || a.magia < 1 || !motor.consultas.junto(estado, j, a)) ui.pareja = null;
  }

  function copaNodos() {
    const lista = clasificacionCopa(estado, cat);
    if (lista.length < 2) return [];
    return [el('h4', { texto: '🏆 Copa de las casas' }),
      el('ol', { clase: 'copa' }, lista.map(k => el('li', { estilo: { '--c': k.color } }, el('span', { clase: 'chip-casa' }), `${k.nombre}: ${k.puntos} puntos`))),
      el('p', { clase: 'nota', texto: 'Explorar suma 1, vencer criaturas suma su botín y cada secundaria, 2. La victoria sigue siendo de todo el equipo.' })];
  }

  function capas() {
    const clave = (x, y) => cat.mapa.clave(x, y);
    const c = { revelar };
    if (apuntando) {
      c.objetivos = new Set(apuntando.validos.filter(v => v.paso === undefined).map(v => clave(v.x, v.y)));
      c.objetivosPaso = new Set(apuntando.validos.filter(v => v.paso !== undefined).map(v => v.paso));
      return c;
    }
    if (estado.pendiente && estado.pendiente.tipo === 'mirar') {
      c.objetivos = new Set(estado.pendiente.candidatos.map(id => { const p = cat.mapa.puntoPorId[id]; return clave(p.x, p.y); }));
      return c;
    }
    if (jugadorTurno(estado) && !estado.pendiente && !estado.resultado) c.alcanzables = motor.consultas.alcanzables(estado);
    if (seleccion && seleccion.paso !== undefined) c.seleccionPaso = seleccion.paso;
    else if (seleccion) {
      c.seleccion = { x: seleccion.x, y: seleccion.y };
      if (seleccion.info.ruta) {
        c.ruta = seleccion.info.ruta;
        const mover = seleccion.info.acciones.find(x => x.accion && x.accion.tipo === 'mover');
        c.rutaValida = !!(mover && mover.valida);
        c.coste = mover && mover.coste;
      }
      if (seleccion.info.plan) c.planCriatura = seleccion.info.plan;
    }
    return c;
  }

  function pintarSeleccion() {
    const caja = $('seleccion');
    if (!seleccion) { caja.hidden = true; return; }
    const { info } = seleccion;
    caja.hidden = false;
    const validas = info.acciones.filter(x => x.valida);
    const invalidas = info.acciones.filter(x => !x.valida);
    const motivo = invalidas.find(x => x.principal) || (validas.length ? null : invalidas[0]);
    caja.replaceChildren(
      el('div', { clase: 'seleccion-cabecera' },
        el('h3', { texto: info.titulo }),
        el('button', { type: 'button', clase: 'cerrar', 'aria-label': 'Cerrar', texto: '✕', alClick: () => { seleccion = null; render(); } })),
      ...info.lineas.map(l => el('p', { clase: 'linea', texto: l })),
      validas.length ? el('div', { clase: 'acciones' }, validas.map(x => el('button', {
        type: 'button', clase: 'boton accion' + (x.principal ? ' principal' : ''), texto: x.etiqueta,
        alClick: () => (x.accion ? aplicar(x.accion) : resolverEleccion(x))
      }))) : null,
      motivo ? el('p', { clase: 'motivo', texto: `${motivo.etiqueta.replace(/ ·.*/, '')}: ${motivo.motivo}` }) : null
    );
  }

  function corazones(j) {
    return el('div', { clase: 'corazones', 'aria-label': `Vida ${j.vida} de ${j.vidaMax}` },
      Array.from({ length: j.vidaMax }, (_, i) => el('span', { clase: 'corazon' + (i < j.vida ? '' : ' vacio') })));
  }

  function cartasMagia(j) {
    return el('div', { clase: 'cartas-magia', 'aria-label': `Magia ${j.magia} de ${j.magiaMax}` },
      Array.from({ length: j.magiaMax }, (_, i) => el('span', { clase: 'carta-magia' + (i < j.magia ? '' : ' gastada') })));
  }

  function pintarTurno() {
    const caja = $('panel-turno');
    const j = jugadorTurno(estado);
    if (estado.resultado) {
      caja.replaceChildren(el('p', { clase: 'panel-estado', texto: estado.resultado.victoria ? '🏆 Partida ganada' : '💀 Partida perdida' }),
        el('button', { type: 'button', clase: 'boton principal', texto: 'Nueva partida', alClick: () => irPreparacion() }));
      return;
    }
    if (!j) {
      caja.replaceChildren(el('p', { clase: 'panel-estado', texto: estado.pendiente ? '⏳ Hay una decisión pendiente' : '👹 Actúan las criaturas…' }));
      return;
    }
    const t = estado.turno;
    const casa = casas[j.casa];
    const extras = [];
    if (j.casa === 'verde') {
      const usada = (j.usos || {}).impulso === estado.dia;
      extras.push(el('button', { type: 'button', clase: 'boton pequeno', disabled: usada || !!decidiendo, title: casa.habilidad, texto: usada ? '🍃 Astucia usada hoy' : '🍃 Astucia: +2 pasos', alClick: () => aplicar({ tipo: 'impulso' }) }));
    }
    for (const a of estado.jugadores) {
      if (a.id === j.id || !a.activo || a.magia < 1 || !motor.consultas.junto(estado, j, a)) continue;
      const activo = ui.pareja === a.id;
      extras.push(el('button', {
        type: 'button', clase: 'boton pequeno' + (activo ? ' activo' : ''), 'aria-pressed': String(activo),
        title: 'Tu compañero pone la mitad de la magia de tus hechizos (redondeando hacia abajo)',
        texto: activo ? `👫 En pareja con ${a.nombre} ✓` : `👫 Pagar en pareja con ${a.nombre}`,
        alClick: () => { ui.pareja = activo ? null : a.id; seleccion = null; render(); }
      }));
    }
    caja.replaceChildren(
      el('div', { clase: 'quien', estilo: { '--c': colorCasa(j.casa) } },
        el('span', { clase: 'chip-casa' }),
        el('b', { texto: j.nombre }),
        el('small', { texto: casa ? `${casa.nombre} · ${casa.nombreHabilidad}` : '', title: casa ? casa.habilidad : '' })),
      el('div', { clase: 'recursos' }, corazones(j), cartasMagia(j)),
      el('div', { clase: 'estado-turno' },
        el('span', { clase: 'pasos', texto: `👣 ${t.movimiento} ${t.movimiento === 1 ? 'paso' : 'pasos'}` }),
        el('span', { clase: 'interaccion' + (t.interaccion ? '' : ' usada'), texto: t.interaccion ? '✋ Interacción disponible' : '✋ Interacción usada' }),
        t.luz ? el('span', { clase: 'luz', texto: '💡 Con luz' }) : null),
      extras.length ? el('div', { clase: 'botones-casa' }, extras) : null,
      el('div', { clase: 'botones-turno' },
        el('button', { type: 'button', clase: 'boton', texto: '◎ Centrar', alClick: centrarEnTurno }),
        el('button', { type: 'button', clase: 'boton principal', texto: '⏹ Terminar turno', alClick: terminarTurno }))
    );
  }

  async function terminarTurno() {
    if (!estado.turno) return;
    if (estado.turno.interaccion && !(await confirmar('¿Terminar el turno?', 'Aún no has usado tu interacción (explorar, actividad, descansar o rastrear).', 'Terminar'))) return;
    aplicar({ tipo: 'finTurno' });
  }

  // ---------- Cajón (pestañas) ----------
  for (const b of document.querySelectorAll('.pestana-cajon')) {
    b.addEventListener('click', () => { pestana = b.dataset.pestana; pintarCajon(); });
  }

  function pintarCajon() {
    for (const b of document.querySelectorAll('.pestana-cajon')) b.setAttribute('aria-selected', String(b.dataset.pestana === pestana));
    const caja = $('cajon');
    const contenido = { secundaria: cajonSecundaria, mision: cajonMision, equipo: cajonEquipo, registro: cajonRegistro }[pestana]();
    caja.replaceChildren(...contenido);
  }

  // ---------- Manos de cartas: objetos a la izquierda, hechizos a la derecha ----------
  // Se muestran las cartas de quien tiene que actuar: quien decide algo o, si no, quien tiene el turno.
  function jugadorMostrado(s = estado) {
    const p = s.pendiente;
    if (p && p.jugador) return s.jugadores.find(x => x.id === p.jugador);
    return jugadorTurno(s) || s.jugadores.find(x => x.id === manoDe) || s.jugadores[0];
  }

  // Hay un relevo a punto de mostrarse: las cartas nuevas se reparten al cerrarlo
  const esperandoRelevo = () => !!estado.turno && !estado.pendiente && !estado.resultado && estado.ronda + '-' + estado.turno.jugador !== turnoMostrado;

  function puedeActuar(j) {
    const t = jugadorTurno(estado);
    return !!t && t.id === j.id && !estado.pendiente && !estado.resultado && !decidiendo;
  }

  function claseUso(j, k) {
    if (!puedeActuar(j)) return '';
    if (j.mejoras.includes(k)) return 'pasiva';
    const modo = modoCarta(estado, k);
    if (modo === 'pasivo' || modo === 'reaccion') return 'pasiva';
    if (j.hechizos.includes(k) && j.magia < cat.magia[estado.cartas[k]].coste) return 'sin-magia';
    return 'usable';
  }

  const rieles = () => [$('riel-objetos'), $('riel-hechizos')];
  const manos = () => [$('mano-objetos'), $('mano-hechizos')];

  function pintarManos() {
    const j = jugadorMostrado();
    const cambio = manoDe !== j.id;
    if (cambio && manoDe !== null) { retirar(manos()[0], -40); retirar(manos()[1], 40); }
    manoDe = j.id;
    for (const r of rieles()) r.style.setProperty('--c', colorCasa(j.casa));

    const n = estado.mazoMagia.length;
    const mazo = $('mazo');
    $('mazo-cuenta').textContent = n;
    mazo.dataset.grosor = n > 30 ? 3 : n > 12 ? 2 : n > 0 ? 1 : 0;
    mazo.classList.toggle('vacio', n === 0);
    mazo.classList.toggle('conocida', estado.conocidas.magiaArriba.length > 0);
    $('dueno-mano').textContent = j.nombre;
    $('descarte-cuenta').textContent = `Descarte: ${estado.descarteMagia.length}`;

    const carta = k => cartaEl(cat, estado.cartas[k], { id: k, etiqueta: 'button', clase: claseUso(j, k), alClick: () => verCarta(j.id, k) });
    const grupo = (titulo, cartas, capacidad, hueco) => el('div', { clase: 'grupo-cartas' },
      el('h4', { clase: 'grupo-titulo', texto: capacidad ? `${titulo} ${cartas.length}/${capacidad}` : titulo }),
      el('div', { clase: 'cartas' }, cartas.map(carta), Array.from({ length: Math.max(0, capacidad - cartas.length) }, () => huecoEl(hueco))));
    manos()[0].replaceChildren(
      grupo('Objetos', j.objetos, cat.config.objetos, 'Objeto'),
      grupo('Ayudas', j.ayudas, cat.config.ayudas, 'Ayuda'),
      j.mejoras.length ? grupo('Mejoras', j.mejoras, 0) : null);
    manos()[1].replaceChildren(el('div', { clase: 'cartas' }, j.hechizos.map(carta)));
    $('cuenta-hechizos').textContent = j.hechizos.length;

    const oculta = rieles()[0].classList.contains('mano-oculta');
    if ((cambio || oculta) && esperandoRelevo()) rieles().forEach(r => r.classList.add('mano-oculta'));
    else if (cambio || oculta) mostrarManos();
  }

  function mostrarManos() {
    rieles().forEach(r => r.classList.remove('mano-oculta'));
    repartir(manos());
  }

  // Cartas que acaban de llegar a la mano mostrada: las del mazo vuelan desde él
  function animarRobos(anterior, jAntes) {
    const j = jugadorMostrado();
    if (!jAntes || jAntes.id !== j.id || rieles()[0].classList.contains('mano-oculta')) return;
    const antes = new Set([...jAntes.hechizos, ...jAntes.objetos, ...jAntes.ayudas, ...jAntes.mejoras]);
    const delMazo = new Set([...anterior.mazoMagia, ...anterior.descarteMagia]);
    const nuevas = [...j.hechizos, ...j.objetos, ...j.ayudas, ...j.mejoras].filter(k => !antes.has(k));
    let i = 0;
    for (const k of nuevas) {
      const destino = document.querySelector(`.mano [data-carta="${k}"]`);
      if (!destino) continue;
      if (delMazo.has(k)) animarRobo($('mazo'), destino, 220 * i++);
      else {
        destino.classList.add('recien');
        setTimeout(() => destino.classList.remove('recien'), 1600);
      }
    }
  }

  $('mazo').onclick = () => {
    if (!estado) return;
    const arriba = estado.conocidas.magiaArriba[0];
    avisar(`🂠 Mazo mágico: ${estado.mazoMagia.length} cartas · descarte: ${estado.descarteMagia.length}` +
      (arriba ? ` · arriba: ${cat.magia[estado.cartas[arriba]].nombre}` : ''), 'info', 3500);
  };

  // Carta ampliada con lo que se puede hacer con ella
  async function verCarta(jid, k) {
    const j = estado.jugadores.find(x => x.id === jid);
    if (!j || ![...j.hechizos, ...j.objetos, ...j.ayudas, ...j.mejoras].includes(k)) return;
    const tipo = estado.cartas[k];
    const d = cat.magia[tipo];
    const activo = puedeActuar(j);
    const esHechizo = j.hechizos.includes(k);
    const esMejora = j.mejoras.includes(k);
    const modo = esMejora ? 'mejora' : modoCarta(estado, k);
    const notas = {
      pasivo: 'Funciona sola mientras la lleves.',
      reaccion: 'Se usa cuando una criatura te ataca: te lo preguntaremos en ese momento.',
      mejora: 'Mejora permanente: ya está aplicada.'
    };
    const adyacentes = esHechizo || esMejora ? [] : estado.jugadores.filter(a => a.id !== j.id && a.activo && Math.abs(a.x - j.x) + Math.abs(a.y - j.y) === 1);
    const botones = [{ texto: 'Cerrar', valor: null }];
    if (activo && !esHechizo && !esMejora) {
      botones.push({ texto: '🗑️ Tirar', valor: 'tirar' });
      if (adyacentes.length) botones.push({ texto: '🎁 Dar', valor: 'dar' });
    }
    if (activo && !notas[modo]) botones.push({ texto: esHechizo ? `✨ Lanzar · ${d.coste} de magia` : '✋ Usar', valor: 'usar', clase: 'principal' });
    let nota = notas[modo] || null;
    if (!nota && !activo) nota = estado.resultado ? null : `Se usa durante el turno de ${j.nombre}.`;
    if (!nota && esHechizo && j.magia < d.coste) nota = `Te falta magia: tienes ${j.magia}.`;
    const v = await preguntar({
      clase: 'dialogo-carta',
      cuerpo: [cartaEl(cat, tipo, { clase: 'carta-grande' }), nota ? el('p', { clase: 'nota-carta', texto: nota }) : null],
      botones
    });
    if (!v || !puedeActuar(j)) return;
    if (v === 'usar') usarCarta(k);
    if (v === 'dar') {
      const a = adyacentes.length === 1 ? adyacentes[0].id : await elegirUno({ titulo: '¿A quién se lo das?', opciones: adyacentes.map(x => ({ valor: x.id, titulo: x.nombre })) });
      if (a) aplicar({ tipo: 'entregar', carta: k, a });
    }
    if (v === 'tirar' && await confirmar('Descartar', `¿Tirar ${d.nombre}? Va al descarte.`, 'Tirar')) aplicar({ tipo: 'descartarPropio', carta: k });
  }

  function progresoSecundaria() {
    const p = estado.secundaria.progreso;
    const meta = SECUNDARIAS[estado.secundaria.id].meta;
    if (p.vistos) return `Progreso: ${p.vistos.length}${meta ? ' de ' + meta : ''}`;
    if (p.n !== undefined) return `Progreso: ${p.n}${meta ? ' de ' + meta : ''}`;
    if (p.a !== undefined) return `Progreso: ${[p.a, p.b].filter(Boolean).length} de 2`;
    if (p.bosque !== undefined) return p.bosque ? 'Ya habéis entrado en el bosque: ahora al lago' : 'Primero el bosque';
    return '';
  }

  function cajonSecundaria() {
    if (!estado.secundaria) return [el('p', { clase: 'vacio', texto: 'No quedan más secundarias.' })];
    const s = cat.secundarias[estado.secundaria.id];
    return [
      el('h4', { texto: '📜 ' + s.nombre }),
      el('p', { texto: s.objetivo }),
      el('p', {}, el('b', { texto: 'Premio: ' }), { Carta: '1 carta mágica', Doble: '2 cartas mágicas', Vida: '2 corazones', Magia: '2 de magia', Vista: 'mirar 2 fichas' }[s.premio]),
      el('p', { clase: 'progreso', texto: progresoSecundaria() }),
      el('p', { clase: 'nota', texto: `Es de todo el equipo y cobra quien hace la última acción. Al amanecer podéis cambiarla. Completadas: ${estado.secundariasHechas.length}.` })
    ];
  }

  function cajonMision() {
    const a = cat.aventuras[estado.mision.id];
    const nodos = [
      el('h4', { texto: a.nombre }),
      el('p', { clase: 'lema', texto: `«${a.historia}»` }),
      el('p', {}, el('b', { texto: '🏆 ' }), a.victoria),
      el('p', {}, el('b', { texto: '💀 ' }), a.derrota),
      el('ul', { clase: 'info-mision' }, motor.consultas.infoMision(estado).map(t => el('li', { texto: t }))),
      el('p', { clase: 'nota', texto: `⚙️ ${modos()}` }),
      ...copaNodos()
    ];
    nodos.push(el('h4', { texto: '⏳ Efectos activos' }));
    if (estado.efectos.length) {
      nodos.push(el('ul', {}, estado.efectos.map(e => {
        const ev = cat.eventos[e.id];
        const quedan = e.vence - estado.ronda + 1;
        return el('li', {}, el('b', { texto: ev.nombre + ': ' }), `${ev.efecto} (${quedan === 1 ? 'termina esta ronda' : 'quedan ' + quedan + ' rondas'})`);
      })));
    } else nodos.push(el('p', { clase: 'vacio', texto: 'Ninguno' }));
    if (estado.eventosConocidos > 0) {
      nodos.push(el('h4', { texto: '🔭 Próximos acontecimientos' }),
        el('ol', {}, estado.mazoEventos.slice(0, estado.eventosConocidos).map(id => el('li', { texto: cat.eventos[id].nombre + ' — ' + cat.eventos[id].efecto }))));
    }
    if (estado.conocidas.magiaArriba.length) {
      nodos.push(el('p', {}, el('b', { texto: '🔮 Carta de arriba: ' }), cat.magia[estado.cartas[estado.conocidas.magiaArriba[0]]].nombre));
    }
    nodos.push(el('p', { clase: 'nota', texto: `Mazo mágico: ${estado.mazoMagia.length} · descarte: ${estado.descarteMagia.length} · criaturas en el mazo: ${estado.mazoCriaturas.length}` }));
    if (estado.prueba && revelar) {
      const m = estado.mision;
      const secretos = [];
      if (m.id === 'AVE01') secretos.push(m.fijo ? 'Dragón fijo: llega solo la tarde del penúltimo día' : `Dragón en la posición ${m.posicion} del mazo de criaturas (${estado.mazoCriaturas.indexOf('KD') + 1 || 'fuera'})`);
      if (m.id === 'AVE05' && !m.encontrado) secretos.push(`Nico está en: ${describirPunto(cat, m.escondite)}`);
      if (m.id === 'AVE04') m.grupos.forEach(g => secretos.push(`Fragmento: ${describirPunto(cat, g.fragmento)}${g.encontrado ? ' (encontrado)' : ''}`));
      secretos.push('Próximos acontecimientos: ' + estado.mazoEventos.slice(0, 3).map(id => cat.eventos[id].nombre).join(', '));
      secretos.push('Próximas cartas: ' + estado.mazoMagia.slice(0, 3).map(k => cat.magia[estado.cartas[k]].nombre).join(', '));
      nodos.push(el('h4', { texto: '🧪 Secretos (modo de prueba)' }), el('ul', {}, secretos.map(t => el('li', { texto: t }))));
    }
    return nodos;
  }

  function cajonEquipo() {
    return estado.jugadores.map(j => el('button', {
      type: 'button', clase: 'fila-estudiante' + (j.activo ? '' : ' fuera'), estilo: { '--c': colorCasa(j.casa) },
      alClick: () => { if (j.activo) tablero.centrarEn(j.x, j.y); }
    },
    el('span', { clase: 'chip-casa' }),
    el('span', { clase: 'fila-estudiante-texto' },
      el('b', { texto: j.nombre + (estado.turno && estado.turno.jugador === j.id ? ' · su turno' : '') }),
      el('small', { texto: j.activo ? `${nombreLugar(cat, motor.consultas.sectorDe(j.x, j.y))} · ❤️ ${j.vida}/${j.vidaMax} · ✨ ${j.magia}/${j.magiaMax}` : '☠️ Fuera hasta la próxima ronda' }),
      el('small', { texto: `⚡ ${j.hechizos.length} hechizos · 🎒 ${j.objetos.length} · 🤝 ${j.ayudas.length} · ✨ ${j.mejoras.length} mejoras` }))));
  }

  function cajonRegistro() {
    const ultimas = estado.registro.slice(-150).reverse();
    return [
      el('div', { clase: 'registro-botones' }, el('button', { type: 'button', clase: 'boton pequeno', texto: '⬇️ Exportar registro', alClick: exportarRegistro })),
      el('ol', { clase: 'registro', reversed: true }, ultimas.map(r => el('li', { clase: 'reg-' + r.tipo }, el('small', { texto: `D${r.dia} ${ICONO_FASE[r.fase]} ` }), r.texto)))
    ];
  }

  function exportarRegistro() {
    const lineas = estado.registro.map(r => `Día ${r.dia} · ${cat.config.fases[r.fase]} · ${r.texto}`);
    guardado.exportarTexto(lineas.join('\n'), `wizzwars-registro-${estado.semilla}.txt`);
  }

  // ---------- Menú ----------
  $('btn-menu').onclick = async () => {
    const valor = await elegirUno({
      titulo: 'Menú',
      opciones: [
        { valor: 'guardar', titulo: '💾 Guardar en una ranura' },
        { valor: 'cargar', titulo: '📂 Cargar partida' },
        { valor: 'exportar', titulo: '⬇️ Exportar partida (archivo)' },
        { valor: 'importar', titulo: '⬆️ Importar partida (archivo)' },
        { valor: 'registro', titulo: '📜 Exportar registro' },
        { valor: 'reglas', titulo: '📖 Cómo se juega' },
        { valor: 'salir', titulo: '🏠 Volver a la portada' }
      ]
    });
    if (valor === 'guardar') dialogoGuardar();
    if (valor === 'cargar') dialogoCargar();
    if (valor === 'exportar') guardado.exportar(estado);
    if (valor === 'importar') $('archivo').click();
    if (valor === 'registro') exportarRegistro();
    if (valor === 'reglas') dialogoReglas();
    if (valor === 'salir') irPortada();
  };
  $('btn-mision').onclick = () => { pestana = 'mision'; pintarCajon(); $('cajon').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
  $('zoom-mas').onclick = () => tablero && tablero.zoom(1.25);
  $('zoom-menos').onclick = () => tablero && tablero.zoom(0.8);
  $('ver-todo').onclick = () => tablero && tablero.verTodo();
  $('centrar').onclick = () => centrarEnTurno();

  function resumen(s) {
    return `${cat.aventuras[s.mision.id].nombre} · Día ${s.dia} ${cat.config.fases[s.fase]} · ${s.jugadores.map(j => j.nombre).join(', ')}`;
  }

  async function dialogoGuardar() {
    const ranuras = guardado.leerRanuras(validador);
    const n = await elegirUno({
      titulo: '💾 Guardar en una ranura',
      explicacion: 'La partida ya se guarda sola tras cada acción. Las ranuras sirven para conservar copias.',
      opciones: ranuras.map(r => ({ valor: r.n, titulo: `Ranura ${r.n}: ${r.guardado ? r.guardado.resumen + ' (se sustituirá)' : 'vacía'}` }))
    });
    if (!n) return;
    if (guardado.guardarRanura(n, estado, resumen(estado))) avisar(`Guardada en la ranura ${n}`, 'exito');
    else avisar('No se pudo guardar (almacenamiento lleno o bloqueado)', 'error');
  }

  async function dialogoCargar() {
    const auto = guardado.leerAuto(validador);
    const ranuras = guardado.leerRanuras(validador);
    const opciones = [
      ...(auto ? [{ valor: 'auto', titulo: `⏱️ Última partida: ${resumen(auto.estado)}` }] : []),
      ...ranuras.map(r => ({ valor: r.n, titulo: `Ranura ${r.n}: ${r.guardado ? r.guardado.resumen : 'vacía'}`, desactivado: !r.guardado })),
      { valor: 'archivo', titulo: '⬆️ Desde un archivo…' }
    ];
    const v = await elegirUno({ titulo: '📂 Cargar partida', opciones });
    if (!v) return;
    if (v === 'archivo') { $('archivo').click(); return; }
    const s = v === 'auto' ? auto.estado : ranuras[v - 1].guardado.estado;
    if (estado && !estado.resultado && v !== 'auto' && !(await confirmar('Cargar partida', 'La partida actual se sustituirá por la guardada en la ranura.', 'Cargar'))) return;
    cargarEstado(s);
  }

  $('archivo').addEventListener('change', async e => {
    const archivo = e.target.files[0];
    e.target.value = '';
    if (!archivo) return;
    const r = await guardado.importar(archivo, validador);
    if (r.errores) {
      await preguntar({ titulo: 'No se pudo importar', cuerpo: [el('p', { texto: 'No se ha cambiado nada. Problemas encontrados:' }), el('ul', {}, r.errores.slice(0, 6).map(t => el('li', { texto: t })))] });
      return;
    }
    if (estado && !estado.resultado && !(await confirmar('Importar partida', 'La partida actual se sustituirá por la del archivo.', 'Importar'))) return;
    cargarEstado(r.estado);
    avisar('Partida importada', 'exito');
  });

  function dialogoReglas() {
    const seccion = (titulo, puntos) => [el('h3', { texto: titulo }), el('ul', {}, puntos.map(t => el('li', { texto: t })))];
    preguntar({
      titulo: '📖 Cómo se juega',
      clase: 'dialogo-reglas',
      cuerpo: [
        el('p', { texto: 'Cooperativo de 1 a 6 estudiantes. Una aventura al azar entre cinco: se gana al resolverla. Antes de empezar se elige la dificultad (fácil o normal), la duración (5 o 3 días) y el mapa.' }),
        ...seccion('El día', ['Cuatro rondas: mañana, tarde, noche y medianoche.', 'En cada ronda actúa cada estudiante una vez y después las criaturas.', 'Hay un acontecimiento al amanecer y otro al anochecer.', 'Al amanecer se recupera toda la magia; la vida no se recupera sola.']),
        ...seccion('Tu turno', [
          'Se endereza una carta de magia y tiras 1D6 + 4 pasos. Muévete en horizontal o vertical, antes y después de otras acciones.',
          'Puedes atravesar compañeros, nunca criaturas, y debes terminar en una casilla libre.',
          'Una interacción: explorar un mueble que comparta lado contigo, usar la actividad de un sector (desde su centro o a su lado, una vez al día), descansar (+2 vida o +2 magia) o rastrear un punto agotado.',
          'Gratis: lanzar hechizos pagando magia, usar objetos, abrir cerraduras, dar objetos a quien esté a tu lado y tirar cartas.',
          '👫 En pareja: si un compañero está a tu lado, puede poner la mitad de la magia de tu hechizo (redondeando hacia abajo).',
          '✨ Ficha vacía: polvo mágico. Recuperas 1 de magia o, si la tienes llena, 1 corazón.'
        ]),
        ...seccion('Casas', cat.config.casas.map(k => `${k.nombre} (${k.nombreHabilidad}): ${k.habilidad}.`).concat('🏆 Copa de las casas: explorar suma 1 punto, vencer criaturas suma su botín y cada secundaria, 2. Es un reto extra: la victoria es de todo el equipo.')),
        ...seccion('Noche y oscuridad', ['🌑 De noche y a medianoche los lugares de fuera están a oscuras; las Mazmorras, siempre.', 'A oscuras no se puede explorar ni rastrear sin Lumos (1 de magia: luz hasta el final de tu turno).', '🌙 Al anochecer llegan criaturas a lugares donde no hay nadie: una por cada dos estudiantes. Nunca traen al dragón.']),
        ...seccion('Combate', ['Los hechizos necesitan alcance (se cuentan las casillas en horizontal y en vertical, sin diagonales) y línea de visión.', 'Muros, muebles y puertas cerradas tapan la vista; las figuras, el agua y las mesas no.', 'Protego es una reacción: se usa cuando una criatura te ataca, fuera de tu turno.', 'A cero de vida sales del tablero. Vuelves al empezar la ronda siguiente, en la enfermería y con media vida. Conservas tus cartas.']),
        ...seccion('Criaturas', ['👁️ Vista: te detectan si te ven y estás dentro de su radio.', '🐾 Persecución: detectan a todo el mundo.', 'Van a por quien tenga el camino más corto y atacan si llegan.', '👣 Si no ven a nadie, deambulan 2 pasos hacia el estudiante más cercano (sin atacar). La capa te esconde.', '🧱 El troll derrumba las puertas por las que pasa; Reparo las arregla.', '🦅🦄 Criaturas amigas: el hipogrifo ataca y el unicornio cura. Acompañan hasta el amanecer a quien tenga menos vida.']),
        ...seccion('Tablero', ['Las paredes van entre casillas: no se cruzan, no se explora ni se golpea a través de ellas.', 'Las puertas están en las paredes: tócalas para ver qué son y abrirlas. Las líneas de puntos separan sectores que se cruzan sin puerta.', 'El agua no se pisa.', '✨ Brillo dorado: ficha por explorar.', '🔢 Número: ficha conocida (cartas que da).', '✖️ Agotado.', '🔒 Cerrado con candado.', 'El emoji del centro de cada sector indica su actividad.'])
      ],
      botones: [{ texto: 'Cerrar', valor: true, clase: 'principal' }]
    });
  }

  // ---------- Herramientas de prueba ----------
  $('btn-prueba').onclick = async () => {
    if (!estado.prueba) return;
    const j = jugadorTurno(estado);
    const v = await elegirUno({
      titulo: '🧪 Modo de prueba',
      explicacion: `Semilla: ${estado.semilla}`,
      opciones: [
        { valor: 'revelar', titulo: revelar ? '🙈 Ocultar secretos' : '👁️ Revelar fichas y secretos' },
        { valor: 'deshacer', titulo: `↩️ Deshacer última acción (${historial.length})`, desactivado: !historial.length },
        { valor: 'dados', titulo: '🎲 Forzar próximos dados' },
        { valor: 'carta', titulo: '🃏 Dar una carta al estudiante en turno', desactivado: !j },
        { valor: 'evento', titulo: '📯 Forzar un acontecimiento ahora' },
        { valor: 'recursos', titulo: '❤️ Ajustar vida y magia', desactivado: !j },
        { valor: 'pasos', titulo: '👣 Ajustar pasos e interacción', desactivado: !j },
        { valor: 'colocar', titulo: '📍 Colocar al estudiante en turno', desactivado: !j },
        { valor: 'criatura', titulo: '👹 Poner una criatura' },
        { valor: 'ronda', titulo: '⏭️ Pasar a la siguiente ronda (sin criaturas)' },
        { valor: 'registro', titulo: '📜 Exportar registro' }
      ]
    });
    if (v === 'revelar') { revelar = !revelar; render(); }
    if (v === 'deshacer') {
      estado = historial.pop();
      seleccion = null;
      apuntando = null;
      turnoMostrado = estado.turno ? estado.ronda + '-' + estado.turno.jugador : null;
      guardado.guardarAuto(estado);
      render();
      despues();
    }
    if (v === 'dados') {
      const entrada = el('input', { type: 'text', placeholder: 'Ej.: 4, 6, 1', inputmode: 'numeric' });
      const ok = await preguntar({ titulo: '🎲 Próximos dados', cuerpo: [el('p', { texto: 'Valores del 1 al 6 separados por comas. Se usan en orden en las próximas tiradas.' }), entrada], botones: [{ texto: 'Cancelar', valor: false }, { texto: 'Forzar', valor: true, clase: 'principal' }] });
      if (ok) aplicar({ tipo: 'prueba', op: 'dados', valores: entrada.value.split(/[,\s]+/).filter(Boolean).map(Number) });
    }
    if (v === 'carta') {
      const tipo = await elegirUno({ titulo: 'Dar carta', opciones: cat.listaMagia.filter(d => d.tipo !== 'inicial').map(d => ({ valor: d.id, titulo: `${d.nombre} (${d.tipo})` })) });
      if (tipo) aplicar({ tipo: 'prueba', op: 'carta', jugador: j.id, tipoCarta: tipo });
    }
    if (v === 'evento') {
      const ev = await elegirUno({ titulo: 'Forzar acontecimiento', opciones: cat.listaEventos.map(e => ({ valor: e.id, titulo: e.nombre })) });
      if (ev) aplicar({ tipo: 'prueba', op: 'evento', evento: ev });
    }
    if (v === 'recursos') {
      const campo = (etiqueta, valor) => { const i = el('input', { type: 'number', min: 0, max: 20, value: valor }); return [i, el('label', { clase: 'campo' }, etiqueta, i)]; };
      const [vida, lv] = campo('Vida', j.vida), [vmax, lvm] = campo('Vida máxima', j.vidaMax), [magia, lm] = campo('Magia', j.magia), [mmax, lmm] = campo('Magia máxima', j.magiaMax);
      const ok = await preguntar({ titulo: `❤️ ${j.nombre}`, cuerpo: [lvm, lv, lmm, lm], botones: [{ texto: 'Cancelar', valor: false }, { texto: 'Aplicar', valor: true, clase: 'principal' }] });
      if (ok) aplicar({ tipo: 'prueba', op: 'recursos', jugador: j.id, vidaMax: +vmax.value, vida: +vida.value, magiaMax: +mmax.value, magia: +magia.value });
    }
    if (v === 'pasos') {
      const pasos = el('input', { type: 'number', min: 0, max: 30, value: estado.turno.movimiento });
      const inter = el('input', { type: 'checkbox', checked: estado.turno.interaccion });
      const ok = await preguntar({ titulo: '👣 Pasos e interacción', cuerpo: [el('label', { clase: 'campo' }, 'Pasos', pasos), el('label', { clase: 'campo' }, 'Interacción disponible', inter)], botones: [{ texto: 'Cancelar', valor: false }, { texto: 'Aplicar', valor: true, clase: 'principal' }] });
      if (ok) aplicar({ tipo: 'prueba', op: 'movimiento', valor: +pasos.value, interaccion: inter.checked });
    }
    if (v === 'colocar') {
      modoPrueba = { op: 'colocar', jugador: j.id };
      $('apuntando-texto').textContent = `Toca la casilla donde poner a ${j.nombre}`;
      $('apuntando').hidden = false;
    }
    if (v === 'criatura') {
      const tipo = await elegirUno({ titulo: 'Poner criatura', opciones: cat.listaCriaturas.map(d => ({ valor: d.id, titulo: d.nombre })) });
      if (tipo) {
        modoPrueba = { op: 'criatura', tipoCriatura: tipo };
        $('apuntando-texto').textContent = 'Toca la casilla donde ponerla';
        $('apuntando').hidden = false;
      }
    }
    if (v === 'ronda') aplicar({ tipo: 'prueba', op: 'pasarRonda' });
    if (v === 'registro') exportarRegistro();
  };

  // ---------- Arranque ----------
  irPortada();
}
