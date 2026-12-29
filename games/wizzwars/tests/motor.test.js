// Pruebas generales del motor: cobertura de catálogos, visión, determinismo e importación.
import test from 'node:test';
import assert from 'node:assert/strict';
import { motor, cat, partida, hacer, con, jugadores } from './ayuda.js';
import { hayVision } from '../src/motor/mapa.js';

test('Cada identificador de los catálogos tiene su manejador', () => {
  assert.deepEqual(motor.cobertura(), []);
});

test('Economía de exploración: 64 fichas que suman 64 robos', () => {
  assert.equal(cat.config.fichas.length, 64);
  assert.equal(cat.config.fichas.reduce((a, b) => a + b, 0), 64);
  assert.equal(cat.mapa.puntos.length, 64);
});

test('Visión: muebles y muros tapan; una esquina con un solo flanco sólido no', () => {
  const s = partida();
  // Mismo sector, sin obstáculos
  assert.equal(hayVision(s, cat, { x: 1, y: 1 }, { x: 5, y: 1 }), true);
  // El mueble de (2,2) tapa la diagonal exacta de (1,1) a (3,3)? Pasa por la casilla (2,2)
  assert.equal(hayVision(s, cat, { x: 1, y: 1 }, { x: 3, y: 3 }), false);
  // Se puede apuntar al propio mueble
  assert.equal(hayVision(s, cat, { x: 1, y: 2 }, { x: 2, y: 2 }), true);
  // El muro entre sectores tapa
  assert.equal(hayVision(s, cat, { x: 7, y: 2 }, { x: 9, y: 2 }), false);
});

test('La misma semilla prepara la misma partida', () => {
  const a = motor.nuevaPartida({ jugadores: jugadores(3), semilla: 'igual' }).estado;
  const b = motor.nuevaPartida({ jugadores: jugadores(3), semilla: 'igual' }).estado;
  assert.deepEqual(a, b);
  const otra = motor.nuevaPartida({ jugadores: jugadores(3), semilla: 'distinta' }).estado;
  assert.notDeepEqual(a.mazoMagia, otra.mazoMagia);
});

test('Una acción no válida devuelve el estado intacto', () => {
  const s = partida();
  const copia = JSON.stringify(s);
  const r = motor.aplicar(s, { tipo: 'mover', x: 0, y: 0 });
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
  const fuera = con(s, x => { x.jugadores[0].x = 0; x.jugadores[0].y = 0; });
  assert.ok(motor.validar(fuera).length > 0);
  assert.ok(motor.validar(con(s, x => { x.version = 99; })).length > 0);
  assert.ok(motor.validar({}).length > 0);
});

test('Movimiento: atraviesa compañeros pero no puede terminar sobre ellos ni cruzar criaturas', () => {
  let s = con(partida({ n: 2 }), s => {
    s.criaturas = [];
    s.jugadores[0].x = 1; s.jugadores[0].y = 17;
    s.jugadores[1].x = 2; s.jugadores[1].y = 17;
    s.turno.movimiento = 6;
  });
  assert.ok(motor.aplicar(s, { tipo: 'mover', x: 2, y: 17 }).error);
  s = hacer(s, { tipo: 'mover', x: 3, y: 17 });
  assert.equal(s.turno.movimiento, 4);
  const conCriatura = con(s, x => {
    x.criaturas.push({ id: 'T1', tipo: 'CRI07', x: 4, y: 17, vida: 6, orden: 99, pierde: false, marca: null, reserva: true });
  });
  assert.match(motor.aplicar(conCriatura, { tipo: 'mover', x: 4, y: 17 }).error, /criatura/);
});

test('El paso secreto se revela con una interacción adyacente y se puede cruzar', () => {
  let s = con(partida(), s => {
    s.criaturas = [];
    s.jugadores[0].x = 15; s.jugadores[0].y = 4;
    s.turno.movimiento = 5;
  });
  assert.ok(motor.aplicar(s, { tipo: 'mover', x: 17, y: 4 }).error);
  s = hacer(s, { tipo: 'revelarPaso', x: 16, y: 4 });
  s = hacer(s, { tipo: 'mover', x: 17, y: 4 });
  assert.equal(s.jugadores[0].x, 17);
});

test('Las actividades: una vez por estudiante, sector y día', () => {
  let s = con(partida(), s => {
    s.criaturas = [];
    s.jugadores[0].x = 20; s.jugadores[0].y = 20; // enfermería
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
