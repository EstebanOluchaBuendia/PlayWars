// Pruebas generales del motor: cobertura de catálogos, visión, determinismo e importación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { motor, cat, partida, hacer, con, jugadores, libre, sector, casillas, junto, enLinea, ladosPaso, centro, muro } from './ayuda.js';
import { hayVision } from '../src/motor/mapa.js';

test('Cada identificador de los catálogos tiene su manejador', () => {
  assert.deepEqual(motor.cobertura(), []);
});

test('Economía de exploración: 64 fichas que suman 64 robos', () => {
  assert.equal(cat.config.fichas.length, 64);
  assert.equal(cat.config.fichas.reduce((a, b) => a + b, 0), 64);
  assert.equal(cat.mapa.puntos.length, 64);
});

test('Visión: muebles, muros y puertas cerradas tapan; las abiertas no', () => {
  const s = partida();
  // Mismo sector, sin obstáculos
  const linea = enLinea(5);
  assert.equal(hayVision(s, cat, linea[0], linea[4]), true);
  // Un mueble tapa la diagonal exacta que pasa por su casilla
  const m = cat.mapa.puntos.find(q => libre(q.x - 1, q.y - 1) && libre(q.x + 1, q.y + 1));
  assert.equal(hayVision(s, cat, { x: m.x - 1, y: m.y - 1 }, { x: m.x + 1, y: m.y + 1 }), false);
  // Se puede apuntar al propio mueble
  assert.equal(hayVision(s, cat, junto(m.id), m), true);
  // Un muro entre dos casillas contiguas tapa
  const pared = casillas((x, y) => libre(x + 1, y) && muro(x, y, 1, 0))[0];
  assert.equal(hayVision(s, cat, pared, { x: pared.x + 1, y: pared.y }), false);
  // Una puerta cerrada tapa hasta que se abre
  const i = cat.mapa.pasos.findIndex(p => p.tipo === 'cerrada');
  const [a, b] = ladosPaso(cat.mapa.pasos[i]);
  assert.equal(hayVision(s, cat, a, b), false);
  assert.equal(hayVision(con(s, x => { x.pasos[i].abierto = true; }), cat, a, b), true);
});

test('La misma semilla prepara la misma partida', () => {
  const a = motor.nuevaPartida({ jugadores: jugadores(3), semilla: 'igual' }).estado;
  const b = motor.nuevaPartida({ jugadores: jugadores(3), semilla: 'igual' }).estado;
  assert.deepEqual(a, b);
  const otra = motor.nuevaPartida({ jugadores: jugadores(3), semilla: 'distinta' }).estado;
  assert.notDeepEqual(a.mazoMagia, otra.mazoMagia);
});

// Una casilla que no se pisa
const macizo = (() => { for (let y = 0; ; y++) for (let x = 0; x < cat.mapa.ancho; x++) if (cat.mapa.filas[y][x] === '#') return { x, y }; })();

test('Una acción no válida devuelve el estado intacto', () => {
  const s = partida();
  const copia = JSON.stringify(s);
  const r = motor.aplicar(s, { tipo: 'mover', ...macizo });
  assert.ok(r.error);
  assert.equal(r.estado, s);
  assert.equal(JSON.stringify(s), copia);
  assert.ok(motor.aplicar(s, { tipo: 'inventada' }).error);
});

test('La importación rechaza partidas corruptas', () => {
  const s = partida({ n: 2 });
  assert.deepEqual(motor.validar(s), []);
  const duplicada = con(s, x => { x.jugadores[1].objetos.push(x.jugadores[0].hechizos[0]); });
  assert.ok(motor.validar(duplicada).some(e => e.includes('duplicada')));
  const fuera = con(s, x => { Object.assign(x.jugadores[0], macizo); });
  assert.ok(motor.validar(fuera).length > 0);
  assert.ok(motor.validar(con(s, x => { x.version = 99; })).length > 0);
  assert.ok(motor.validar({}).length > 0);
});

test('Movimiento: atraviesa compañeros pero no puede terminar sobre ellos ni cruzar criaturas', () => {
  const fila = enLinea(4);
  let s = con(partida({ n: 2 }), s => {
    s.criaturas = [];
    Object.assign(s.jugadores[0], fila[0]);
    Object.assign(s.jugadores[1], fila[1]);
    s.turno.movimiento = 6;
  });
  assert.ok(motor.aplicar(s, { tipo: 'mover', ...fila[1] }).error);
  s = hacer(s, { tipo: 'mover', ...fila[2] });
  assert.equal(s.turno.movimiento, 4);
  const conCriatura = con(s, x => {
    x.criaturas.push({ id: 'T1', tipo: 'CRI07', ...fila[3], vida: 6, orden: 99, pierde: false, marca: null, reserva: true });
  });
  assert.match(motor.aplicar(conCriatura, { tipo: 'mover', ...fila[3] }).error, /criatura/);
});

test('El paso secreto se revela con una interacción adyacente y se puede cruzar', () => {
  const secreto = cat.mapa.pasos.find(p => p.tipo === 'secreta');
  const [a, b] = ladosPaso(secreto);
  let s = con(partida(), s => {
    s.criaturas = [];
    Object.assign(s.jugadores[0], a);
    s.turno.movimiento = 5;
  });
  assert.ok(motor.aplicar(s, { tipo: 'mover', ...b }).error);
  s = hacer(s, { tipo: 'revelarPaso', paso: cat.mapa.pasos.indexOf(secreto) });
  s = hacer(s, { tipo: 'mover', ...b });
  assert.deepEqual([s.jugadores[0].x, s.jugadores[0].y], [b.x, b.y]);
});

test('Las actividades: una vez por estudiante, sector y día', () => {
  let s = con(partida(), s => {
    s.criaturas = [];
    Object.assign(s.jugadores[0], centro(cat.config.enfermeria));
    s.jugadores[0].vida = 2;
  });
  s = hacer(s, { tipo: 'actividad' });
  assert.equal(s.jugadores[0].vida, 5);
  s = con(s, x => { x.turno.interaccion = true; });
  assert.match(motor.aplicar(s, { tipo: 'actividad' }).error, /hoy/);
});

test('Partidas de 1, 3 y 6 estudiantes en las cuatro aventuras avanzan sin bloquearse', () => {
  for (const aventura of ['AVE01', 'AVE02', 'AVE03', 'AVE04']) {
    for (const n of [1, 3, 6]) {
      let s = motor.nuevaPartida({ jugadores: jugadores(n), semilla: aventura + n, aventura }).estado;
      for (let i = 0; i < 400 && !s.resultado && s.dia <= 6; i++) {
        const p = s.pendiente;
        const accion = !p ? { tipo: 'finTurno' }
          : p.tipo === 'reaccion' ? { tipo: 'reaccionar', usar: true }
          : p.tipo === 'secundaria' ? { tipo: 'cambiarSecundaria', cambiar: true }
          : p.tipo === 'mirar' ? { tipo: 'elegirFichas', puntos: p.candidatos.slice(0, p.n) }
          : p.tipo === 'carta' ? { tipo: 'elegirCarta', carta: p.opciones[0] }
          : { tipo: 'descartar', cartas: s.jugadores.find(j => j.id === p.jugador)[p.zona].slice(0, p.exceso) };
        s = hacer(s, accion);
      }
      assert.ok(s.resultado || s.dia > 6, `${aventura} con ${n}`);
      assert.deepEqual(motor.validar(s), [], `${aventura} con ${n}`);
    }
  }
});

test('El mapa: cada sector tiene su centro, sus fichas y salida al resto; hay entradas al castillo', () => {
  const salidas = new Set(cat.mapa.pasos.flatMap(p => p.une));
  for (const [x, y] of casillas().map(c => [c.x, c.y])) {
    if (libre(x + 1, y) && !muro(x, y, 1, 0) && sector(x, y) !== sector(x + 1, y)) { salidas.add(sector(x, y)); salidas.add(sector(x + 1, y)); }
    if (libre(x, y + 1) && !muro(x, y, 0, 1) && sector(x, y) !== sector(x, y + 1)) { salidas.add(sector(x, y)); salidas.add(sector(x, y + 1)); }
  }
  for (let n = 1; n <= 16; n++) {
    const { x, y } = centro(n);
    assert.equal(sector(x, y), n, `centro del sector ${n}`);
    assert.ok(cat.mapa.puntos.some(p => p.sala === n), `fichas en el sector ${n}`);
    assert.ok(salidas.has(n), `salida desde el sector ${n}`);
  }
  assert.ok(cat.mapa.pasos.filter(p => p.entrada).every(p => !(sector(p.x, p.y) <= 8 && sector(p.x2, p.y2) <= 8)), 'las entradas tocan el castillo');
  assert.ok(cat.mapa.pasos.some(p => p.entrada), 'al menos una entrada al castillo');
});

test('Paredes entre casillas: no se cruzan ni se explora a través; las puertas se abren desde un lado', async () => {
  const { infoPaso } = await import('../src/ui/acciones-ui.js');
  const ui = { cat, motor };
  const dar = (s, j, tipo, zona) => { const i = s.mazoMagia.findIndex(k => s.cartas[k] === tipo); j[zona].push(s.mazoMagia.splice(i, 1)[0]); };
  const base = con(partida(), s => { s.criaturas = []; s.turno.movimiento = 1; });
  // Dos casillas de suelo con un muro en medio: un paso no basta
  const a = casillas((x, y) => libre(x + 1, y) && muro(x, y, 1, 0))[0];
  const conMuro = con(base, s => Object.assign(s.jugadores[0], a));
  assert.ok(motor.aplicar(conMuro, { tipo: 'mover', x: a.x + 1, y: a.y }).error);
  // Un mueble al otro lado de un muro no se explora
  const tras = cat.mapa.puntos.find(p => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => libre(p.x + dx, p.y + dy) && muro(p.x, p.y, dx, dy)));
  if (tras) {
    const [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => libre(tras.x + dx, tras.y + dy) && muro(tras.x, tras.y, dx, dy));
    const s = con(base, s => Object.assign(s.jugadores[0], { x: tras.x + dx, y: tras.y + dy }));
    assert.match(motor.aplicar(s, { tipo: 'explorar', punto: tras.id }).error, /muro/);
  }
  // La cerradura: cerrada no se cruza; con la llave, desde un lado, sí
  const i = cat.mapa.pasos.findIndex(p => p.tipo === 'cerrada');
  const [l1, l2] = ladosPaso(cat.mapa.pasos[i]);
  let s = con(base, s => { Object.assign(s.jugadores[0], l1); dar(s, s.jugadores[0], 'MAG11', 'objetos'); });
  assert.ok(motor.aplicar(s, { tipo: 'mover', ...l2 }).error);
  const usar = infoPaso(ui, s, i).acciones.find(x => x.accion.tipo === 'usar');
  assert.ok(usar && usar.valida, 'la llave aparece al tocar la puerta');
  s = hacer(s, usar.accion);
  assert.equal(s.pasos[i].abierto, true);
  s = hacer(s, { tipo: 'mover', ...l2 });
  // El muro agrietado cae con Bombarda desde el alcance
  const k = cat.mapa.pasos.findIndex(p => p.tipo === 'agrietado');
  const [m1] = ladosPaso(cat.mapa.pasos[k]);
  s = con(base, s => { Object.assign(s.jugadores[0], m1); dar(s, s.jugadores[0], 'MAG08', 'hechizos'); });
  const bombarda = infoPaso(ui, s, k).acciones.find(x => x.accion.tipo === 'lanzar');
  assert.ok(bombarda && bombarda.valida);
  assert.equal(hacer(s, bombarda.accion).pasos[k].abierto, true);
  // La puerta nocturna solo se abre de noche
  const n = cat.mapa.pasos.findIndex(p => p.tipo === 'nocturna');
  const [n1, n2] = ladosPaso(cat.mapa.pasos[n]);
  s = con(base, s => { Object.assign(s.jugadores[0], n1); s.fase = 0; });
  assert.ok(motor.aplicar(s, { tipo: 'mover', ...n2 }).error);
  assert.ok(!motor.aplicar(con(s, x => { x.fase = 2; }), { tipo: 'mover', ...n2 }).error);
});
