// Qué se ve y qué se puede hacer al tocar una casilla. Cada acción se valida con el motor
// (sin aplicarla) para mostrar solo lo posible o el motivo por el que no lo es.

export const ICONO_TIPO = { inicial: '⚡', hechizo: '⚡', especial: '🌟', consumible: '🧪', equipo: '🛡️', ayuda: '🤝', mejora: '✨' };
export const ICONO_FASE = ['🌅', '☀️', '🌙', '🌑'];
const OFENSIVOS = ['MAG01', 'MAG03', 'MAG07', 'MAG08', 'MAG09', 'MAG10'];
const CAMBIOS_SELF = ['MAG14', 'MAG21', 'MAG23', 'MAG24', 'MAG25', 'MAG28'];
export const NOMBRE_ALIADO = { perdido: 'Nico, el compañero perdido', hipogrifo: 'Hipogrifo amigo', unicornio: 'Unicornio amigo' };

// Etiqueta de coste de un hechizo, con el reparto si se paga en pareja (el compañero pone la mitad, redondeando hacia abajo)
function etiquetaCoste(cat, s, j, tipo, pareja) {
  const total = coste(cat, s, j, tipo);
  const parte = pareja ? Math.floor(total / 2) : 0;
  return parte ? `${total - parte}✨ + ${parte}✨ 👫` : `${total}✨`;
}

export const jugadorTurno = s => (s.turno ? s.jugadores.find(j => j.id === s.turno.jugador) : null);

export function nombreLugar(cat, sector) {
  return sector ? cat.lugarPorSector[sector].lugar : 'Pasillo';
}

export function textoCarta(cat, tipo) {
  const d = cat.magia[tipo];
  const partes = [];
  if (d.coste) partes.push(`${d.coste}✨`);
  if (d.alcance !== 0 && d.alcance !== '0') partes.push(d.alcance === 'global' ? 'alcance global' : `alcance ${d.alcance}`);
  return { nombre: d.nombre, tipo: d.tipo, icono: ICONO_TIPO[d.tipo] || '•', detalle: partes.join(' · '), efecto: d.efecto };
}

export function describirPunto(cat, id) {
  const p = cat.mapa.puntoPorId[id];
  const exterior = p.sala <= 8;
  const nombre = { 'estantería': exterior ? 'tronco' : 'estantería', armario: exterior ? 'roca' : 'armario', cofre: exterior ? 'escondite' : 'cofre', 'cofre cerrado': exterior ? 'escondite cerrado' : 'cofre cerrado' }[p.tipo];
  return `${nombre} de ${nombreLugar(cat, p.sala)}`;
}

// Primera copia de cada tipo de carta en una lista
function porTipo(s, lista) {
  const vistos = new Map();
  for (const k of lista) if (!vistos.has(s.cartas[k])) vistos.set(s.cartas[k], k);
  return [...vistos.entries()].map(([tipo, carta]) => ({ tipo, carta }));
}

function coste(cat, s, j, tipo) {
  const base = cat.magia[tipo].coste;
  const eco = s.efectos.find(e => e.id === 'EVE27');
  return eco && !eco.datos.usados.includes(j.id) ? Math.max(1, base - 1) : base;
}

export function infoCelda(ui, s, x, y) {
  const { cat, motor } = ui;
  const q = motor.consultas;
  const j = jugadorTurno(s);
  const enTurno = !!j && !s.pendiente && !s.resultado;
  const t = cat.mapa.filas[y][x];
  const sector = q.sectorDe(x, y);
  const lineas = [];
  const acciones = [];
  let titulo = nombreLugar(cat, sector);
  let plan = null;
  let ruta = null;

  const anadir = (etiqueta, accion, extra = {}) => acciones.push({ etiqueta, accion, ...extra });

  const estudiante = s.jugadores.find(a => a.activo && a.x === x && a.y === y);
  const aliado = (s.aliados || []).find(a => a.x === x && a.y === y);
  const criatura = s.criaturas.find(k => k.x === x && k.y === y);
  const punto = cat.mapa.puntoPorCelda.get(cat.mapa.clave(x, y));
  const iCentro = cat.mapa.centros.findIndex(([cx, cy]) => cx === x && cy === y);

  // ---------- Qué hay ----------
  if (estudiante) {
    titulo = `${estudiante.nombre}${estudiante.id === (j && j.id) ? ' (su turno)' : ''}`;
    lineas.push(`❤️ ${estudiante.vida}/${estudiante.vidaMax} · ✨ ${estudiante.magia}/${estudiante.magiaMax} · 🎒 ${estudiante.objetos.length}/${cat.config.objetos} · 🤝 ${estudiante.ayudas.length}/${cat.config.ayudas}`);
  }
  if (aliado) {
    titulo = NOMBRE_ALIADO[aliado.tipo] || 'Acompañante';
    const guia = aliado.guia && s.jugadores.find(a => a.id === aliado.guia);
    if (aliado.tipo === 'perdido') {
      lineas.push(guia ? `🤝 Va de la mano de ${guia.nombre}` : '🧒 Está solo: ponte a su lado y llévalo de la mano');
      lineas.push('🏰 Hay que llevarlo hasta el castillo. No viaja con magia.');
    } else {
      lineas.push(`🤝 Acompaña a ${guia ? guia.nombre : 'nadie'} hasta el amanecer`);
      lineas.push(aliado.tipo === 'hipogrifo' ? `⚔️ Antes de las criaturas ataca a la más cercana que vea (${cat.config.aliados.hipogrifo.dano} daños, alcance ${cat.config.aliados.hipogrifo.alcance})` : `💖 Antes de las criaturas cura ${cat.config.aliados.unicornio.cura} corazón a quien acompaña`);
    }
  }
  if (criatura) {
    const d = cat.criaturas[criatura.tipo];
    titulo = d.nombre + (criatura.marca === 'invasion' ? ' de la invasión' : criatura.marca === 'oleada' ? ' de la oleada' : '');
    lineas.push(`❤️ ${criatura.vida}/${d.vida} · ⚔️ ${d.ataque} daño · 🎯 alcance ${q.alcanceAtaque(s, criatura.id)} · 👣 ${d.pasos} pasos · 🃏 botín ${d['botín']}`);
    lineas.push(d.conducta === 'perseguir' ? '🐾 Persigue: detecta a todo el mundo' : `👁️ Vista: detecta a ${d.radio} pasos si te ve`);
    if (d.rasgo !== 'Ninguno') lineas.push('⭐ ' + d.rasgo);
    if (criatura.marca === 'invasion') lineas.push('🏰 Marcha hacia la entrada más cercana del castillo (3 pasos)');
    if (criatura.pierde) lineas.push('😴 Perderá su próxima activación');
    const p = q.planCriatura(s, criatura.id);
    if (p && !p.espera) {
      plan = [{ x, y }, ...p.ruta];
      const obj = p.objetivo && s.jugadores.find(a => a.id === p.objetivo);
      lineas.push(p.marcha ? `➡️ Avanzará ${p.ruta.length} pasos hacia el castillo` : p.deambula ? `👣 No ve a nadie: deambulará ${p.ruta.length} pasos hacia ${obj.nombre}` : `➡️ Irá a por ${obj.nombre}${p.ataca ? ' y atacará' : ''}`);
    } else if (p) lineas.push(`💤 ${p.motivo}: esperará`);
  }
  if (punto) {
    const e = s.puntos[punto];
    titulo = describirPunto(cat, punto);
    if (e.cerrado) lineas.push('🔒 Cerrado: ábrelo con una llave, la llave maestra o Alohomora');
    if (!e.ficha) lineas.push(s.rastreosHoy.includes(punto) ? '✖️ Agotado · ya rastreado hoy' : '✖️ Agotado · se puede rastrear (atrae una criatura)');
    else if (e.conocida) lineas.push(`👁️ Ficha conocida: ${['vacía', 'una carta', 'dos cartas', 'tres cartas'][s.fichas[e.ficha]]}`);
    else lineas.push('✨ Ficha oculta: explórala desde una casilla que comparta lado');
    if (q.aOscuras(s, cat.mapa.puntoPorId[punto].sala)) lineas.push('🌑 A oscuras: para explorar o rastrear aquí necesitas Lumos');
    if (q.candidatoMision(s, punto)) lineas.push(s.mision.id === 'AVE05' ? '🧒 Nico podría estar escondido aquí' : '🌙 Aquí podría estar un fragmento del espejo');
  }
  if (iCentro >= 0) {
    const lugar = cat.lugarPorSector[iCentro + 1];
    titulo = lugar.lugar;
    lineas.push('🏛️ ' + lugar.actividad);
    if (j && (s.actividadesHoy[j.id] || []).includes(iCentro + 1)) lineas.push(`Ya la ha usado ${j.nombre} hoy`);
  }
  if (!estudiante && !criatura && !aliado && !punto && iCentro < 0) {
    const castillo = cat.mapa.castilloPorCelda[cat.mapa.clave(x, y)];
    if (t === '#') { titulo = castillo ? 'Piedra' : 'Árboles'; lineas.push('No se puede pasar'); }
    if (t === ',') { titulo = 'Fuera del mapa'; }
    if (t === '~') lineas.push('🌊 Agua: no se puede pisar, pero se ve a través');
    if (t === 'm') lineas.push(sector === cat.config.enfermeria ? '🛏️ Una cama: no se puede pisar' : '🪑 Una mesa: no se puede pisar, pero se ve por encima');
  }

  if (!enTurno) return { titulo, lineas, acciones, plan };

  // ---------- Qué puede hacer quien tiene el turno ----------
  const hechizos = porTipo(s, j.hechizos);
  const objetos = porTipo(s, [...j.objetos, ...j.ayudas]);
  const lanzarSi = (tipos, objetivo) => {
    for (const h of hechizos) if (tipos.includes(h.tipo)) {
      anadir(`${ICONO_TIPO[cat.magia[h.tipo].tipo]} ${cat.magia[h.tipo].nombre} · ${etiquetaCoste(cat, s, j, h.tipo, ui.pareja)}`, conPareja(ui, { tipo: 'lanzar', carta: h.carta, objetivo }));
    }
  };
  const usarSi = (tipos, objetivo) => {
    for (const o of objetos) if (tipos.includes(o.tipo)) anadir(`🎒 ${cat.magia[o.tipo].nombre}`, { tipo: 'usar', carta: o.carta, objetivo });
  };

  if (aliado && aliado.tipo === 'perdido' && aliado.guia !== j.id) anadir('🤝 Llevar a Nico de la mano', { tipo: 'guiar', aliado: aliado.id }, { principal: true });

  // Mover
  const libre = !estudiante && !criatura && !aliado && t === '.';
  if (libre) {
    const r = q.ruta(s, x, y);
    if (r.ruta) ruta = [{ x: j.x, y: j.y }, ...r.ruta];
    anadir(r.coste !== undefined ? `👣 Mover aquí · ${r.coste} ${r.coste === 1 ? 'paso' : 'pasos'}` : '👣 Mover aquí', { tipo: 'mover', x, y }, { principal: true, coste: r.coste });
  }
  if (criatura) lanzarSi(OFENSIVOS, { criatura: criatura.id });
  if (punto) {
    anadir('🔍 Explorar', { tipo: 'explorar', punto }, { principal: true });
    if (s.puntos[punto].cerrado) {
      usarSi(['MAG11', 'MAG19'], { punto });
      lanzarSi(['MAG02'], { punto });
    }
    lanzarSi(['MAG05'], { punto });
    if (!s.puntos[punto].ficha) anadir('🐾 Rastrear', { tipo: 'rastrear', punto });
  }
  const sectorActividad = q.sectorDeActividad(s, j.x, j.y);
  if (iCentro >= 0 || estudiante === j) {
    const objetivoSector = iCentro >= 0 ? iCentro + 1 : sectorActividad;
    if (objetivoSector && objetivoSector === sectorActividad) {
      const lugar = cat.lugarPorSector[objetivoSector];
      if (lugar.id === 'LUG08') acciones.push({ etiqueta: `🏛️ ${lugar.lugar}: enviar un objeto`, elegir: 'envio', base: { tipo: 'actividad' }, principal: true });
      else anadir(`🏛️ ${lugar.lugar}`, { tipo: 'actividad' }, { principal: true });
      if (s.mision.id === 'AVE04' && objetivoSector === cat.config.torre) anadir('🪞 Restaurar el espejo', { tipo: 'restaurar' }, { principal: true });
    }
  }
  if (estudiante === j) {
    anadir('😌 Descansar: +2 ❤️', { tipo: 'descansar', recurso: 'vida' });
    anadir('😌 Descansar: +2 ✨', { tipo: 'descansar', recurso: 'magia' });
    usarSi(CAMBIOS_SELF, undefined);
    usarSi(['MAG12', 'MAG13'], { jugador: j.id });
    lanzarSi(['MAG06'], { mirar: true });
    lanzarSi(['MAG28'], undefined);
    for (const o of objetos) {
      if (o.tipo === 'MAG15') acciones.push({ etiqueta: '🎒 Traslador', elegir: 'sector', base: { tipo: 'usar', carta: o.carta } });
      if (o.tipo === 'MAG22') acciones.push({ etiqueta: '🎒 Lechuza', elegir: 'envio', base: { tipo: 'usar', carta: o.carta }, enObjetivo: true });
    }
  } else if (estudiante) {
    usarSi(['MAG12', 'MAG13'], { jugador: estudiante.id });
    if (j.objetos.length + j.ayudas.length) acciones.push({ etiqueta: `🎁 Dar un objeto a ${estudiante.nombre}`, elegir: 'objeto', base: { tipo: 'entregar', a: estudiante.id } });
  }

  validar(motor, s, acciones);
  return { titulo, lineas, acciones, plan, ruta };
}

// Si se ha elegido pagar en pareja, los hechizos lo llevan (si el compañero ya no puede, el motor lo dirá)
export function conPareja(ui, accion) {
  return ui.pareja && accion.tipo === 'lanzar' ? { ...accion, pareja: ui.pareja } : accion;
}

// Valida cada acción con el motor (sin aplicarla)
function validar(motor, s, acciones) {
  for (const a of acciones) {
    if (a.accion) {
      const r = motor.probar(s, a.accion);
      a.valida = r.valida;
      a.motivo = r.motivo;
    } else {
      a.valida = true;
    }
  }
}

export const TITULO_PASO = { camino: 'Camino', abierta: 'Puerta', cerrada: 'Cerradura', secreta: 'Paso secreto', agrietado: 'Muro agrietado', nocturna: 'Puerta nocturna' };

// Qué se ve y qué se puede hacer al tocar un paso (las puertas van entre casillas)
export function infoPaso(ui, s, i) {
  const { cat, motor } = ui;
  const q = motor.consultas;
  const j = jugadorTurno(s);
  const p = cat.mapa.pasos[i];
  const e = s.pasos[i];
  const abierto = q.pasoAbierto(s, i);
  const oculto = p.tipo === 'secreta' && !e.revelado;
  const titulo = oculto ? 'Muro' : TITULO_PASO[p.tipo];
  const lineas = [];
  const acciones = [];
  if (!oculto) lineas.push(`Entre ${nombreLugar(cat, p.une[0])} y ${nombreLugar(cat, p.une[1])}`);
  if (p.tipo === 'cerrada') lineas.push(abierto ? '🔓 Abierta para siempre' : '🔒 Cerrada: llave, llave maestra o Alohomora');
  if (p.tipo === 'agrietado') lineas.push(abierto ? '💥 Derribado' : '🧱 Solo Bombarda lo abre (hay un rodeo)');
  if (p.tipo === 'nocturna') lineas.push(abierto ? '🌙 Abierta (noche y medianoche)' : '🌙 Solo se abre en noche y medianoche');
  if (p.tipo === 'secreta' && e.revelado) lineas.push('🕯️ Revelado');
  if (e.maldito) lineas.push('🕯️ Borrado por la maldición hasta el amanecer');
  if (e.roto) lineas.push('🧱 Derrumbada por el troll: hay escombros. Reparo la arregla');
  if (p.entrada && !oculto) lineas.push('🏰 Entrada al castillo');
  if (!j || s.pendiente || s.resultado) return { titulo, lineas, acciones, paso: i };

  const anadir = (etiqueta, accion) => acciones.push({ etiqueta, accion });
  const objetivo = { paso: i };
  for (const h of porTipo(s, j.hechizos)) {
    const lanzar = h.tipo === 'MAG02' && p.tipo === 'cerrada' || h.tipo === 'MAG06' && p.tipo === 'secreta' || h.tipo === 'MAG08' && p.tipo === 'agrietado' || h.tipo === 'MAG29' && e.roto;
    if (lanzar) anadir(`${ICONO_TIPO[cat.magia[h.tipo].tipo]} ${cat.magia[h.tipo].nombre} · ${etiquetaCoste(cat, s, j, h.tipo, ui.pareja)}`, conPareja(ui, { tipo: 'lanzar', carta: h.carta, objetivo }));
  }
  if (p.tipo === 'cerrada') {
    for (const o of porTipo(s, [...j.objetos, ...j.ayudas])) if (['MAG11', 'MAG19'].includes(o.tipo)) anadir(`🎒 ${cat.magia[o.tipo].nombre}`, { tipo: 'usar', carta: o.carta, objetivo });
  }
  if (oculto) anadir('🕯️ Buscar el paso secreto (interacción)', { tipo: 'revelarPaso', paso: i });
  validar(motor, s, acciones);
  return { titulo, lineas, acciones, paso: i };
}

// Objetivos posibles para una carta elegida desde la mochila (modo «apuntar»)
export function objetivosCarta(ui, s, carta) {
  const { cat, motor } = ui;
  const tipo = s.cartas[carta];
  const j = jugadorTurno(s);
  const esHechizo = j.hechizos.includes(carta);
  const base = conPareja(ui, { tipo: esHechizo ? 'lanzar' : 'usar', carta });
  const candidatos = [];
  const anadir = (x, y, objetivo) => candidatos.push({ x, y, accion: { ...base, objetivo } });
  const anadirPaso = (i, objetivo) => candidatos.push({ paso: i, accion: { ...base, objetivo } });
  if (OFENSIVOS.includes(tipo)) for (const k of s.criaturas) anadir(k.x, k.y, { criatura: k.id });
  if (tipo === 'MAG08') cat.mapa.pasos.forEach((p, i) => { if (p.tipo === 'agrietado') anadirPaso(i, { paso: i }); });
  if (['MAG02', 'MAG11', 'MAG19'].includes(tipo)) {
    cat.mapa.pasos.forEach((p, i) => { if (p.tipo === 'cerrada') anadirPaso(i, { paso: i }); });
    for (const p of cat.mapa.puntos) if (s.puntos[p.id].cerrado) anadir(p.x, p.y, { punto: p.id });
  }
  if (tipo === 'MAG05') for (const p of cat.mapa.puntos) anadir(p.x, p.y, { punto: p.id });
  if (tipo === 'MAG06') cat.mapa.pasos.forEach((p, i) => { if (p.tipo === 'secreta') anadirPaso(i, { paso: i }); });
  if (tipo === 'MAG29') s.pasos.forEach((e, i) => { if (e.roto) anadirPaso(i, { paso: i }); });
  if (['MAG12', 'MAG13'].includes(tipo)) for (const a of s.jugadores) if (a.activo) anadir(a.x, a.y, { jugador: a.id });
  const validos = candidatos.filter(c => motor.probar(s, c.accion).valida);
  const motivo = !validos.length && candidatos.length ? motor.probar(s, candidatos[0].accion).motivo : null;
  return { validos, motivo };
}

// Cómo se usa una carta desde la mochila
export function modoCarta(s, carta) {
  const tipo = s.cartas[carta];
  if (['MAG01', 'MAG03', 'MAG07', 'MAG09', 'MAG10', 'MAG02', 'MAG11', 'MAG19', 'MAG05', 'MAG12', 'MAG13'].includes(tipo)) return 'apuntar';
  if (tipo === 'MAG08' || tipo === 'MAG29') return 'apuntar';
  if (tipo === 'MAG06') return 'revelio';
  if (tipo === 'MAG15') return 'sector';
  if (tipo === 'MAG22') return 'envio';
  if (CAMBIOS_SELF.includes(tipo)) return 'directo';
  if (tipo === 'MAG04') return 'reaccion';
  return 'pasivo';
}
