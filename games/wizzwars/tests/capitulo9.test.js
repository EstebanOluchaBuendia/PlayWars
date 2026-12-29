// Casos del capítulo 9 («Pruebas que debe superar la aplicación»), uno por prueba.
import test from 'node:test';
import assert from 'node:assert/strict';
import { motor, cat, partida, hacer, con, centro, junto, aDistancia, enLinea, entradaCastillo, sector, mueble, distancias } from './ayuda.js';
import { esCastillo } from '../src/motor/mapa.js';
import { sectorDe } from '../src/motor/mapa.js';
import { robarMagia } from '../src/motor/cartas.js';
import { robarCriatura } from '../src/motor/combate.js';
import { resolverExploracion } from '../src/motor/exploracion.js';

const { contexto, procesar } = motor._interno;

// Muebles de las pruebas: un cofre cerrado con sitio alrededor para caminar 3 y 4 pasos, y un cofre normal
const P36 = mueble('cofre cerrado', p => {
  const d = [...distancias(junto(p.id)).values()];
  return d.includes(3) && d.includes(4) && [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dx, dy]) => cat.mapa.filas[p.y + dy]?.[p.x + dx] === '.');
});
const P33 = mueble('cofre');

// Situación aislada: sin criaturas, acontecimientos ni secundarias que interfieran
function aislada(opciones = {}) {
  return con(partida(opciones), s => {
    s.criaturas = [];
    s.mazoEventos = [];
    s.descarteEventos = [];
    s.efectos = [];
    s.secundaria = null;
    s.mazoSecundarias = [];
  });
}

// Da al estudiante la primera copia libre de una carta del mazo
function dar(s, j, tipo, zona) {
  const i = s.mazoMagia.findIndex(k => s.cartas[k] === tipo);
  const carta = s.mazoMagia.splice(i, 1)[0];
  j[zona].push(carta);
  return carta;
}

const ponerCriatura = (s, tipo, x, y, extra = {}) => {
  const k = { id: 'T' + (s.criaturas.length + 1), tipo, x, y, vida: cat.criaturas[tipo].vida, orden: ++s.ordenAparicion, pierde: false, marca: null, reserva: true, ...extra };
  s.criaturas.push(k);
  return k;
};

const avanzar = s => motor._interno.ejecutar(s, () => {}).estado;

test('1 · Seis participantes sin nombre y misma casa: seis posiciones libres junto al Gran Comedor y la habilidad de su casa', () => {
  const s = partida({ n: 6 });
  const posiciones = new Set(s.jugadores.map(j => j.x + ',' + j.y));
  assert.equal(posiciones.size, 6);
  for (const [i, j] of s.jugadores.entries()) {
    assert.equal(sectorDe(cat, j.x, j.y), cat.config.salidaSinCasas);
    assert.equal(j.nombre, `Estudiante ${i + 1}`);
    assert.equal(j.casa, 'verde');
    assert.equal(j.habilidadCasa, 'verde');
    assert.equal(j.vidaMax, 5);
    assert.equal(j.magiaMax, 4);
    assert.equal(j.hechizos.length, 1);
    assert.equal(cat.magia[s.cartas[j.hechizos[0]]].nombre, 'Expelliarmus');
    assert.equal(j.objetos.length + j.ayudas.length + j.mejoras.length, 0);
  }
});

test('2 · Dado 3, caminar 3, abrir con magia, explorar y caminar 4: cero pasos, cero interacciones, dos de magia gastados', () => {
  // Un cofre cerrado: se llega a su lado en 3 pasos y después se caminan 4 más
  const lado = junto(P36);
  const inicio = aDistancia(lado, 3);
  const final = aDistancia(lado, 4, [inicio]);
  let s = con(aislada(), s => {
    const j = s.jugadores[0];
    j.x = inicio.x; j.y = inicio.y;
    dar(s, j, 'MAG02', 'hechizos');
    s.puntos[P36].ficha = Object.keys(s.fichas).find(f => s.fichas[f] === 0);
    s.prueba.dados = [3];
  });
  // El primer turno ya empezó al crear la partida: se pasa al siguiente con el dado forzado
  s = hacer(s, { tipo: 'finTurno' });
  s = con(s, s => { s.criaturas = []; s.jugadores[0].x = inicio.x; s.jugadores[0].y = inicio.y; });
  assert.equal(s.turno.movimiento, 7);
  assert.equal(s.jugadores[0].magia, 4);
  s = hacer(s, { tipo: 'mover', ...lado });
  s = hacer(s, { tipo: 'lanzar', carta: s.jugadores[0].hechizos[1], objetivo: { punto: P36 } });
  s = hacer(s, { tipo: 'explorar', punto: P36 });
  s = hacer(s, { tipo: 'mover', ...final });
  assert.equal(s.turno.movimiento, 0);
  assert.equal(s.turno.interaccion, false);
  // Dos de magia gastados y uno recuperado por el polvo mágico de la ficha vacía
  assert.equal(s.jugadores[0].magia, 3);
});

test('3 · Explorar en diagonal: rechazo sin consumo', () => {
  const m = cat.mapa.puntoPorId[P36];
  const diagonal = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([dx, dy]) => ({ x: m.x + dx, y: m.y + dy })).find(c => cat.mapa.filas[c.y][c.x] === '.');
  const s = con(aislada(), s => { Object.assign(s.jugadores[0], diagonal); s.puntos[P36].cerrado = false; });
  const r = motor.aplicar(s, { tipo: 'explorar', punto: P36 });
  assert.ok(r.error);
  assert.equal(r.estado, s);
  assert.equal(s.turno.interaccion, true);
});

test('4 · Segunda interacción o descanso tras explorar: rechazo sin consumo', () => {
  let s = con(aislada(), s => { Object.assign(s.jugadores[0], junto(P33)); s.jugadores[0].vida = 3; });
  s = hacer(s, { tipo: 'explorar', punto: P33 });
  const antes = JSON.stringify(s);
  const descanso = motor.aplicar(s, { tipo: 'descansar', recurso: 'vida' });
  assert.match(descanso.error, /interacción/);
  const otra = motor.aplicar(s, { tipo: 'rastrear', punto: P33 });
  assert.ok(otra.error);
  assert.equal(JSON.stringify(s), antes);
});

test('5 · Entregar una poción a un aliado adyacente con cuatro objetos: decide qué conservar, sin duplicados', () => {
  let s = con(aislada({ n: 2 }), s => {
    const [a, b] = s.jugadores;
    const [ca, cb] = enLinea(2);
    Object.assign(a, ca); Object.assign(b, cb);
    for (const t of ['MAG11', 'MAG11', 'MAG14', 'MAG16']) dar(s, b, t, 'objetos');
    dar(s, a, 'MAG12', 'objetos');
  });
  const pocion = s.jugadores[0].objetos[0];
  s = hacer(s, { tipo: 'entregar', carta: pocion, a: 'J2' });
  assert.deepEqual(s.pendiente, { tipo: 'descartar', jugador: 'J2', zona: 'objetos', exceso: 1 });
  assert.ok(motor.aplicar(s, { tipo: 'finTurno' }).error, 'la decisión bloquea el turno');
  s = hacer(s, { tipo: 'descartar', cartas: [s.jugadores[1].objetos[0]] });
  assert.equal(s.pendiente, null);
  assert.equal(s.jugadores[1].objetos.length, 4);
  assert.ok(s.jugadores[1].objetos.includes(pocion));
  assert.deepEqual(motor.validar(s), []);
});

test('6 · Segundo Alohomora: la copia se aparta y se roba otra carta en su lugar', () => {
  let s = aislada();
  s = hacer(s, { tipo: 'prueba', op: 'carta', jugador: 'J1', tipoCarta: 'MAG02' });
  // La carta de repuesto será una poción curativa
  let pocion;
  s = con(s, s => {
    pocion = s.mazoMagia.find(k => s.cartas[k] === 'MAG12');
    s.mazoMagia = [pocion, ...s.mazoMagia.filter(k => k !== pocion)];
  });
  s = hacer(s, { tipo: 'prueba', op: 'carta', jugador: 'J1', tipoCarta: 'MAG02' });
  const j = s.jugadores[0];
  assert.equal(j.hechizos.filter(k => s.cartas[k] === 'MAG02').length, 1);
  assert.equal(s.perdidas.length, 1);
  assert.equal(s.cartas[s.perdidas[0]], 'MAG02');
  assert.ok(j.objetos.includes(pocion), 'roba otra carta en lugar de la copia');
  assert.deepEqual(motor.validar(s), []);
});

test('7 · Cuatro magias en cuatro impactos básicos: cuatro daños sin dado contra un blanco sin defensa', () => {
  let s = con(aislada(), s => {
    const linea = enLinea(3);
    Object.assign(s.jugadores[0], linea[0]);
    ponerCriatura(s, 'CRI07', linea[2].x, linea[2].y);
  });
  const tiradas = s.estadisticas.tiradas;
  const expelliarmus = s.jugadores[0].hechizos[0];
  for (let i = 0; i < 4; i++) s = hacer(s, { tipo: 'lanzar', carta: expelliarmus, objetivo: { criatura: 'T1' } });
  assert.equal(s.criaturas[0].vida, 2);
  assert.equal(s.jugadores[0].magia, 0);
  assert.equal(s.estadisticas.tiradas, tiradas);
  assert.ok(motor.aplicar(s, { tipo: 'lanzar', carta: expelliarmus, objetivo: { criatura: 'T1' } }).error, 'sin magia no hay quinto');
});

test('8 · La armadura reduce a cero: no baja su vida y se devuelve la magia', () => {
  let s = con(aislada(), s => {
    const linea = enLinea(3);
    Object.assign(s.jugadores[0], linea[0]);
    ponerCriatura(s, 'CRI04', linea[2].x, linea[2].y);
    s.prueba.dados = [5];
  });
  s = hacer(s, { tipo: 'lanzar', carta: s.jugadores[0].hechizos[0], objetivo: { criatura: 'T1' } });
  assert.equal(s.criaturas[0].vida, 4);
  assert.equal(s.jugadores[0].magia, 4);
});

// Situación de reacción: J2 conoce Protego y una rata a su lado ataca en la fase de criaturas
function situacionReaccion() {
  let s = con(aislada({ n: 2 }), s => {
    const [a, b] = s.jugadores;
    const [cb, rata] = enLinea(2, 5);
    Object.assign(a, centro(16)); Object.assign(b, cb);
    dar(s, b, 'MAG04', 'hechizos');
    ponerCriatura(s, 'CRI01', rata.x, rata.y);
  });
  s = hacer(s, { tipo: 'finTurno' });
  s = hacer(s, { tipo: 'finTurno' });
  return s;
}

test('9 · Alumno fuera de turno con Protego: puede responder antes de recibir daño', () => {
  let s = situacionReaccion();
  assert.equal(s.pendiente.tipo, 'reaccion');
  assert.equal(s.pendiente.jugador, 'J2');
  assert.equal(s.jugadores[1].vida, 5, 'aún no ha recibido daño');
  s = hacer(s, { tipo: 'reaccionar', usar: true });
  assert.equal(s.jugadores[1].vida, 5, 'Protego evita el daño');
  assert.ok(s.jugadores[1].magia < 4);
});

test('10 · Caída durante la tarde: vuelve en la ronda siguiente, en la enfermería y con media vida', () => {
  let s = hacer(aislada(), { tipo: 'finTurno' }); // mañana → tarde
  assert.equal(s.fase, 1);
  s = con(s, s => {
    const j = s.jugadores[0];
    const [cj, rata] = enLinea(2, 5);
    j.vida = 1; Object.assign(j, cj);
    ponerCriatura(s, 'CRI01', rata.x, rata.y);
  });
  s = hacer(s, { tipo: 'finTurno' });
  const j = s.jugadores[0];
  assert.ok(s.registro.some(r => r.texto.includes('cae y sale del tablero')));
  assert.equal(s.dia, 1);
  assert.equal(s.fase, 2);
  assert.equal(j.activo, true);
  assert.equal(j.vida, Math.ceil(j.vidaMax / 2));
  assert.equal(sectorDe(cat, j.x, j.y), cat.config.enfermeria);
  assert.equal(s.turno.jugador, j.id, 'juega su turno de noche');
});

test('11 · Todos caen: las criaturas siguen actuando y el reloj no se bloquea', () => {
  let s = con(aislada({ n: 2 }), s => {
    for (const j of s.jugadores) Object.assign(j, { activo: false, vida: 0, x: null, y: null });
    ponerCriatura(s, 'CRI07', centro(3).x, centro(3).y, { pierde: true });
    s.turno = null;
    s.subfase = 'entreTurnos';
    s.cola = [{ t: 'criaturas' }, { t: 'finRonda' }];
  });
  s = avanzar(s);
  assert.equal(s.dia, 1);
  assert.equal(s.fase, 1);
  assert.equal(s.criaturas[0].pierde, false, 'la criatura se activó');
  assert.equal(s.registro.filter(r => r.texto.includes('Actúan las criaturas')).length >= 1, true);
  assert.ok(s.jugadores.every(j => j.activo));
  assert.equal(s.turno.jugador, 'J1');
});

test('12 · 64 búsquedas sin recompensas, eventos ni reciclado: 64 intentos de robo y ningún punto repuesto', () => {
  const s = aislada();
  const c = contexto(structuredClone(s));
  const j = c.s.jugadores[0];
  const intentos = c.s.estadisticas.robosIntentados;
  for (const p of cat.mapa.puntos) {
    c.s.puntos[p.id].cerrado = false;
    resolverExploracion(c, j, p.id, 'prueba');
  }
  assert.equal(c.s.estadisticas.robosIntentados - intentos, 64);
  // Los repuestos de hechizos repetidos pueden agotar el mazo: no se cuentan como robos ordinarios
  assert.equal(c.s.estadisticas.repuestas, 0);
  assert.ok(cat.mapa.puntos.every(p => c.s.puntos[p.id].ficha === null));
});

test('13 · Mazo y descarte vacíos: se registra el robo omitido sin bloquear', () => {
  const s = con(aislada(), s => { s.mazoMagia = []; s.descarteMagia = []; });
  const c = contexto(s);
  robarMagia(c, s.jugadores[0], 2);
  procesar(c);
  assert.equal(s.estadisticas.robosOmitidos, 2);
  assert.equal(s.pendiente, null);
  assert.ok(s.registro.some(r => r.texto.includes('robo omitido')));
});

test('14 · Misma semilla y acciones tras guardar: misma tirada, carta y estado', () => {
  const s = partida({ n: 2 });
  const guardado = JSON.parse(JSON.stringify(s));
  let a = s, b = guardado;
  for (let i = 0; i < 12; i++) {
    for (const lado of [0, 1]) {
      let x = lado ? b : a;
      while (x.pendiente) {
        const p = x.pendiente;
        const acc = p.tipo === 'reaccion' ? { tipo: 'reaccionar', usar: false }
          : p.tipo === 'secundaria' ? { tipo: 'cambiarSecundaria', cambiar: false }
          : p.tipo === 'mirar' ? { tipo: 'elegirFichas', puntos: p.candidatos.slice(0, p.n) }
          : p.tipo === 'carta' ? { tipo: 'elegirCarta', carta: p.opciones[0] }
          : { tipo: 'descartar', cartas: x.jugadores.find(j => j.id === p.jugador)[p.zona].slice(0, p.exceso) };
        x = hacer(x, acc);
      }
      if (!x.resultado) x = hacer(x, { tipo: 'finTurno' });
      if (lado) b = x; else a = x;
    }
  }
  assert.deepEqual(a, b);
  assert.equal(a.mazoMagia[0], b.mazoMagia[0]);
  assert.deepEqual(a.rng, b.rng);
});

test('15 · Dragón en posición 8: siete robos ordinarios y aparición en el octavo', () => {
  const s = partida({ aventura: 'AVE01', posicionDragon: 8 });
  const c = contexto(structuredClone(s));
  for (let i = 1; i <= 7; i++) {
    const k = robarCriatura(c, { ...centro(1), sector: 1 });
    assert.notEqual(k && k.tipo, 'CRI10', `robo ${i}`);
  }
  const dragon = robarCriatura(c, { ...centro(1), sector: 1 });
  assert.equal(dragon.tipo, 'CRI10');
  assert.equal(c.s.mision.aparecido, true);
});

test('16 · Dragón vivo tras la última activación del día 5: derrota', () => {
  let s = con(partida({ aventura: 'AVE01' }), s => { s.dia = 5; s.fase = 3; });
  s = hacer(s, { tipo: 'finTurno' });
  assert.equal(s.resultado.victoria, false);
  assert.match(s.resultado.motivo, /dragón/);
});

test('16b · Dementores y castillo maldito sin resolver al acabar el día 7: derrota; el día 6, no', () => {
  for (const [aventura, motivo] of [['AVE02', /dementores/], ['AVE04', /espejo/]]) {
    let s = con(partida({ aventura }), s => { s.dia = 6; s.fase = 3; });
    s = hacer(s, { tipo: 'finTurno' });
    assert.equal(s.resultado, null, aventura + ' sigue el día 7');
    s = con(partida({ aventura }), s => { s.dia = 7; s.fase = 3; });
    s = hacer(s, { tipo: 'finTurno' });
    assert.equal(s.resultado.victoria, false);
    assert.match(s.resultado.motivo, motivo);
  }
});

test('17 · Dementores antes de su despliegue: no hay victoria anticipada', () => {
  let s = aislada({ aventura: 'AVE02' });
  while (!(s.dia === 5 && s.fase === 2)) {
    assert.equal(s.resultado, null);
    while (s.pendiente) s = hacer(s, s.pendiente.tipo === 'secundaria' ? { tipo: 'cambiarSecundaria', cambiar: false } : { tipo: 'reaccionar', usar: false });
    s = hacer(con(s, x => { x.criaturas = x.criaturas.filter(k => k.marca); }), { tipo: 'finTurno' });
  }
  assert.equal(s.resultado, null);
  assert.equal(s.mision.desplegada, true);
  assert.equal(s.criaturas.filter(k => k.marca === 'oleada').length, 2);
});

test('18 · Último dementor derrotado sin Patronum: victoria igual que con expulsión', () => {
  let s = con(aislada({ aventura: 'AVE02' }), s => {
    s.mision.desplegada = true;
    const linea = enLinea(3, cat.config.lago);
    Object.assign(s.jugadores[0], linea[0]);
    ponerCriatura(s, 'CRI11', linea[2].x, linea[2].y, { marca: 'oleada', vida: 1 });
  });
  s = hacer(s, { tipo: 'lanzar', carta: s.jugadores[0].hechizos[0], objetivo: { criatura: 'T1' } });
  assert.equal(s.resultado.victoria, true);
});

test('19 · Una araña común atraviesa la entrada: la partida continúa', () => {
  let s = con(aislada({ aventura: 'AVE03' }), s => {
    const e = entradaCastillo(4);
    Object.assign(s.jugadores[0], e.dentro[3]);
    ponerCriatura(s, 'CRI02', e.fuera.x, e.fuera.y);
  });
  s = hacer(s, { tipo: 'finTurno' });
  assert.equal(s.resultado, null);
  assert.ok(esCastillo(sector(s.criaturas[0].x, s.criaturas[0].y)), 'la araña está dentro del castillo');
});

test('20 · Una araña marcada entra en el castillo: derrota inmediata aunque no haya estudiantes activos', () => {
  let s = con(aislada({ aventura: 'AVE03' }), s => {
    s.mision.desplegada = true;
    for (const j of s.jugadores) Object.assign(j, { activo: false, vida: 0, x: null, y: null });
    const e = entradaCastillo(1);
    ponerCriatura(s, 'CRI02', e.fuera.x, e.fuera.y, { marca: 'invasion' });
    s.turno = null;
    s.subfase = 'entreTurnos';
    s.cola = [{ t: 'criaturas' }, { t: 'finRonda' }];
  });
  s = avanzar(s);
  assert.equal(s.resultado.victoria, false);
  assert.match(s.resultado.motivo, /castillo/);
  assert.equal(s.dia, 1);
});

test('21 · Tres fragmentos y activación en la torre: victoria sin depender de ninguna carta', () => {
  let s = con(aislada({ aventura: 'AVE04' }), s => {
    s.mision.fragmentos = 3;
    Object.assign(s.jugadores[0], centro(cat.config.torre));
  });
  s = hacer(s, { tipo: 'restaurar' });
  assert.equal(s.resultado.victoria, true);
});

test('22 · Cambiar una secundaria al amanecer: no reaparece y no permite un segundo cambio', () => {
  let s = con(partida(), s => { s.dia = 1; s.fase = 3; s.criaturas = []; });
  s = hacer(s, { tipo: 'finTurno' });
  assert.equal(s.pendiente.tipo, 'secundaria');
  const vieja = s.secundaria.id;
  s = hacer(s, { tipo: 'cambiarSecundaria', cambiar: true });
  assert.notEqual(s.secundaria.id, vieja);
  assert.ok(s.secundariasDescartadas.includes(vieja));
  assert.ok(!s.mazoSecundarias.includes(vieja));
  assert.ok(motor.aplicar(s, { tipo: 'cambiarSecundaria', cambiar: true }).error);
});

test('23 · Misma secuencia de acontecimientos con distintas aventuras: mismas reglas', () => {
  const base = partida({ n: 3, aventura: 'AVE01' });
  const otraMision = partida({ n: 3, aventura: 'AVE04' }).mision;
  const sinMision = s => {
    const x = structuredClone(s);
    delete x.mision;
    x.registro = x.registro.filter(r => r.tipo !== 'mision');
    for (const p of Object.values(x.puntos)) delete p.conocida;
    return x;
  };
  for (const e of cat.listaEventos) {
    const a = hacer(base, { tipo: 'prueba', op: 'evento', evento: e.id });
    const b = hacer(con(base, s => { s.mision = structuredClone(otraMision); }), { tipo: 'prueba', op: 'evento', evento: e.id });
    assert.deepEqual(sinMision(a), sinMision(b), e.id);
  }
});

test('24 · Cierre nocturno sobre la única ruta: se rechaza y se conserva el acceso', () => {
  const s = con(aislada({ aventura: 'AVE04' }), s => {
    s.fase = 2;
    // Todos los pasos abiertos del castillo malditos salvo el que une los sectores 15 y 16
    cat.mapa.pasos.forEach((p, i) => {
      if (p.tipo === 'abierta' && esCastillo(p.une[0]) && !(p.une[0] === 15 && p.une[1] === 16)) s.pasos[i].maldito = true;
    });
  });
  const c = contexto(s);
  c.mision.hito(c);
  const unica = cat.mapa.pasos.findIndex(p => p.une[0] === 15 && p.une[1] === 16);
  assert.equal(cat.mapa.pasos[unica].tipo, 'abierta');
  assert.equal(s.pasos[unica].maldito, false);
  assert.ok(s.registro.some(r => r.texto.includes('no encuentra')));
});

test('25 · Restaurar durante una reacción: no se repite el ataque ni se ofrecen dos cobros', () => {
  const s = situacionReaccion();
  const restaurada = JSON.parse(JSON.stringify(s));
  assert.deepEqual(motor.validar(restaurada), []);
  const ataquesAntes = restaurada.registro.filter(r => r.texto.includes('ataca a')).length;
  const r = hacer(restaurada, { tipo: 'reaccionar', usar: false });
  assert.equal(r.jugadores[1].vida, 4, 'un solo daño de la rata');
  assert.equal(r.registro.filter(x => x.texto.includes('ataca a')).length, ataquesAntes);
  assert.notEqual(r.pendiente && r.pendiente.tipo, 'reaccion');
  assert.ok(motor.aplicar(r, { tipo: 'reaccionar', usar: true }).error);
});
