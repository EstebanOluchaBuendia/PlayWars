// Ampliaciones: modos y duraciones, casas, pareja, oscuridad, Reparo, amigos, llegadas, copa, rescate y mapa clásico.
// Pruebas ligeras: preparan la situación con el estado y comprueban el resultado con la API del motor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { motor, cat, datos, partida, hacer, con, junto, libre, sector } from './ayuda.js';
import { crearCatalogo } from '../src/motor/catalogo.js';
import { crearMotor } from '../src/motor/motor.js';
import { esCastillo, pasoAbierto } from '../src/motor/mapa.js';
import { crearAliado, actuarAliados, despedirAmigos } from '../src/motor/aliados.js';
import { AVENTURAS } from '../src/motor/efectos/aventuras.js';

const { contexto, procesar } = motor._interno;

// Sin criaturas, acontecimientos ni secundarias que interfieran
const aislada = (opciones = {}) => con(partida(opciones), s => {
  s.criaturas = []; s.mazoEventos = []; s.descarteEventos = []; s.efectos = []; s.secundaria = null; s.mazoSecundarias = [];
});

function dar(s, j, tipo, zona = 'hechizos') {
  const i = s.mazoMagia.findIndex(k => s.cartas[k] === tipo);
  const carta = s.mazoMagia.splice(i, 1)[0];
  j[zona].push(carta);
  return carta;
}

const ponerCriatura = (s, tipo, x, y) => {
  const k = { id: 'T' + (s.criaturas.length + 1), tipo, x, y, vida: cat.criaturas[tipo].vida, orden: ++s.ordenAparicion, pierde: false, marca: null, reserva: true };
  s.criaturas.push(k);
  return k;
};

// Casilla libre al lado de otra (dentro del mismo sector)
const vecina = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
  .find(p => libre(p.x, p.y) && sector(p.x, p.y) === sector(x, y));

test('Modos y duraciones: la versión corta acorta los plazos; el modo fácil trae al dragón la tarde del penúltimo día', () => {
  const r = motor.consultas.reglas(partida({ duracion: 'corta' }));
  assert.deepEqual([r.dias, r.diaLimiteDragon, r.diaLimiteDementores, r.diaLimiteCastillo, r.diaLimiteRescate], [3, 3, 4, 4, 3]);

  const normal = partida({ aventura: 'AVE01' });
  assert.ok(normal.mazoCriaturas.includes('KD'), 'en modo normal el dragón está en el mazo');

  for (const duracion of ['normal', 'corta']) {
    const s = partida({ aventura: 'AVE01', dificultad: 'facil', duracion });
    assert.ok(!s.mazoCriaturas.includes('KD'), 'en modo fácil no está en el mazo');
    const { diaLimiteDragon } = motor.consultas.reglas(s);
    const c = contexto(s);
    s.dia = diaLimiteDragon - 1; s.fase = cat.config.faseDragonFijo;
    s.cola = [{ t: 'hitos' }];
    procesar(c);
    const dragon = s.criaturas.find(k => k.tipo === 'CRI10');
    assert.ok(dragon, `el dragón aparece la tarde del día ${s.dia}`);
    assert.equal(sector(dragon.x, dragon.y), cat.config.terrenos);
  }
});

test('Hechizo en pareja: el compañero de al lado paga la mitad (hacia abajo); un hechizo de 1 no se reparte', () => {
  let s = con(aislada({ n: 2 }), s => {
    const [a, b] = s.jugadores;
    const v = vecina(a.x, a.y);
    b.x = v.x; b.y = v.y;
    a.magia = 3; b.magia = 3;
    dar(s, a, 'MAG28');
  });
  const [a, b] = s.jugadores;
  const lumos = a.hechizos[1];
  assert.match(motor.aplicar(s, { tipo: 'lanzar', carta: lumos, pareja: b.id }).error, /cuesta 1/);
  // Una criatura en otra casilla libre junto a quien lanza
  const hueco = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: a.x + dx, y: a.y + dy }))
    .find(p => libre(p.x, p.y) && sector(p.x, p.y) === sector(a.x, a.y) && !(p.x === b.x && p.y === b.y));
  const incendio = con(s, x => { dar(x, x.jugadores[0], 'MAG03'); ponerCriatura(x, 'CRI05', hueco.x, hueco.y).vida = 10; });
  const k = incendio.jugadores[0].hechizos[2];
  s = hacer(incendio, { tipo: 'lanzar', carta: k, objetivo: { criatura: 'T1' }, pareja: b.id });
  assert.equal(s.jugadores[0].magia, 1, 'Incendio cuesta 3: pone 2');
  assert.equal(s.jugadores[1].magia, 2, 'el compañero pone 1');
});

test('Casas: Valor suma 1 al primer ataque del día; Astucia da 2 pasos una vez al día', () => {
  let s = con(aislada({ jugadores: [{ nombre: 'R', casa: 'roja' }] }), s => {
    const j = s.jugadores[0];
    const v = vecina(j.x, j.y);
    ponerCriatura(s, 'CRI05', v.x, v.y);
    s.criaturas[0].vida = 10;
  });
  const ex = s.jugadores[0].hechizos[0];
  s = hacer(s, { tipo: 'lanzar', carta: ex, objetivo: { criatura: 'T1' } });
  const tras1 = s.criaturas[0].vida;
  s = hacer(s, { tipo: 'lanzar', carta: ex, objetivo: { criatura: 'T1' } });
  assert.equal(10 - tras1, (tras1 - s.criaturas[0].vida) + 1, 'el primero hace 1 más que el segundo');

  let v = aislada();
  const pasos = v.turno.movimiento;
  v = hacer(v, { tipo: 'impulso' });
  assert.equal(v.turno.movimiento, pasos + 2);
  assert.ok(motor.aplicar(v, { tipo: 'impulso' }).error, 'solo una vez al día');
});

test('Oscuridad: de noche no se explora en el bosque sin Lumos; con Lumos sí, y la casa suma un punto de copa', () => {
  const punto = cat.mapa.puntos.find(p => cat.config.oscuridad.sectoresNoche.includes(p.sala) && p.tipo === 'cofre');
  const lado = junto(punto.id);
  let s = con(aislada(), s => {
    const j = s.jugadores[0];
    j.x = lado.x; j.y = lado.y;
    s.fase = 2;
    s.puntos[punto.id].ficha = Object.keys(s.fichas).find(f => s.fichas[f] === 1);
    dar(s, j, 'MAG28');
  });
  assert.ok(motor.consultas.aOscuras(s, punto.sala));
  assert.match(motor.aplicar(s, { tipo: 'explorar', punto: punto.id }).error, /oscuras/);
  s = hacer(s, { tipo: 'lanzar', carta: s.jugadores[0].hechizos[1] });
  s = hacer(s, { tipo: 'explorar', punto: punto.id });
  assert.equal(s.copa.verde, 1);
});

test('Puertas derrumbadas: no se cruzan y Reparo las arregla', () => {
  const i = cat.mapa.pasos.findIndex(p => p.tipo === 'abierta' && libre(p.x, p.y));
  const p = cat.mapa.pasos[i];
  let s = con(aislada(), s => {
    const j = s.jugadores[0];
    j.x = p.x; j.y = p.y;
    s.pasos[i].roto = true;
    dar(s, j, 'MAG29');
  });
  assert.equal(pasoAbierto(s, cat, i), false);
  assert.ok(motor.aplicar(s, { tipo: 'mover', x: p.x2, y: p.y2 }).error, 'no se cruza');
  s = hacer(s, { tipo: 'lanzar', carta: s.jugadores[0].hechizos[1], objetivo: { paso: i } });
  assert.equal(pasoAbierto(s, cat, i), true);
  s = hacer(s, { tipo: 'mover', x: p.x2, y: p.y2 });
});

test('Criaturas amigas: el hipogrifo ataca a la criatura cercana, el unicornio cura y los dos se van al amanecer', () => {
  const s = con(aislada(), s => { s.jugadores[0].vida = 3; });
  const c = contexto(s);
  const j = s.jugadores[0];
  const v = vecina(j.x, j.y);
  const k = ponerCriatura(s, 'CRI05', v.x, v.y);
  k.vida = 5;
  crearAliado(c, 'hipogrifo', j);
  crearAliado(c, 'unicornio', j);
  assert.equal(s.aliados.length, 2);
  actuarAliados(c);
  assert.equal(k.vida, 5 - cat.config.aliados.hipogrifo.dano);
  assert.equal(j.vida, 3 + cat.config.aliados.unicornio.cura);
  despedirAmigos(c);
  assert.equal(s.aliados.length, 0);
});

test('Llegadas al anochecer: ⌈N/2⌉ criaturas en sectores vacíos, nunca el dragón; se pausan con la invasión', () => {
  const s = con(partida({ n: 3, aventura: 'AVE01', posicionDragon: 1 }), s => { s.criaturas = []; s.dia = 2; s.fase = 2; });
  assert.equal(s.mazoCriaturas[0], 'KD');
  s.cola = [{ t: 'llegadas' }];
  procesar(contexto(s));
  assert.equal(s.criaturas.length, 2);
  assert.ok(s.criaturas.every(k => k.tipo !== 'CRI10'));
  const ocupados = new Set(s.jugadores.map(j => sector(j.x, j.y)));
  assert.ok(s.criaturas.every(k => !ocupados.has(sector(k.x, k.y)) && sector(k.x, k.y) !== cat.config.enfermeria));

  const a = con(partida({ n: 2, aventura: 'AVE03' }), s => {
    s.dia = 3; s.fase = 2; s.criaturas = []; s.mision.desplegada = true;
    ponerCriatura(s, 'CRI03', ...Object.values(cat.mapa.centros[0])).marca = 'invasion';
  });
  a.cola = [{ t: 'llegadas' }];
  procesar(contexto(a));
  assert.equal(a.criaturas.length, 1, 'sin llegadas durante la invasión');
});

test('El compañero perdido: al explorar su escondite aparece Nico de la mano y salen lobos; llevarlo al castillo gana', () => {
  const s0 = aislada({ aventura: 'AVE05' });
  const escondite = cat.mapa.puntoPorId[s0.mision.escondite];
  const lado = junto(escondite.id);
  let s = con(s0, s => { s.jugadores[0].x = lado.x; s.jugadores[0].y = lado.y; });
  s = hacer(s, { tipo: 'explorar', punto: escondite.id });
  const nico = s.aliados.find(a => a.tipo === 'perdido');
  assert.ok(nico && s.mision.encontrado);
  assert.equal(nico.guia, s.jugadores[0].id);
  assert.ok(s.criaturas.some(k => k.tipo === 'CRI05'), 'salen lobos');

  const dentro = cat.mapa.pasos.find(p => p.entrada).dentro;
  assert.ok(esCastillo(sector(dentro.x, dentro.y)));
  const c = contexto(s);
  // terminar() corta la cola lanzando FinPartida
  assert.throws(() => AVENTURAS.AVE05.escuchar(c, { tipo: 'mueveAliado', tipoAliado: 'perdido', x: dentro.x, y: dentro.y }), e => e.constructor.name === 'FinPartida');
  assert.equal(s.resultado.victoria, true);
});

test('Tablero clásico: se valida y admite una partida de cuatro que avanza un día entero', () => {
  const catC = crearCatalogo(datos, 'mapa-clasico');
  const m = crearMotor(catC);
  assert.equal(catC.mapa.id, 'clasico');
  assert.equal(catC.mapa.puntos.length, 64);
  let { estado: s } = m.nuevaPartida({ jugadores: ['roja', 'azul', 'verde', 'amarilla'].map(casa => ({ nombre: '', casa })), semilla: 'clasico' });
  assert.deepEqual(m.validar(s), []);
  for (let i = 0; i < 40 && s.dia === 1 && !s.resultado; i++) {
    if (s.pendiente) break;
    s = m.aplicar(s, { tipo: 'finTurno' }).estado;
  }
  assert.ok(s.dia >= 2 || s.pendiente || s.resultado);
  assert.deepEqual(m.validar(s), []);
});

test('Partidas guardadas antes de las ampliaciones se completan y siguen siendo válidas', () => {
  const vieja = con(partida({ n: 2 }), s => {
    delete s.reglas; delete s.aliados; delete s.contadorAliados; delete s.copa;
    for (const j of s.jugadores) { delete j.usos; delete j.habilidadCasa; }
    for (const p of s.pasos) delete p.roto;
  });
  const s = motor.completar(structuredClone(vieja));
  assert.deepEqual([s.reglas.duracion, s.reglas.dificultad], ['normal', 'normal']);
  assert.deepEqual(s.aliados, []);
  assert.deepEqual(motor.validar(s), []);
  assert.ok(!motor.aplicar(vieja, { tipo: 'finTurno' }).error);
});
