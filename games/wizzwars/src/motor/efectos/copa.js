// Copa de las casas: cada casa suma puntos al explorar, al vencer criaturas y al completar secundarias.
// Es un pequeño reto entre casas: la victoria o la derrota siguen siendo de todo el equipo.

export function sumarCopa(c, jugadorId, puntos) {
  const { s } = c;
  const j = s.jugadores.find(x => x.id === jugadorId);
  if (!j || !puntos || !s.copa) return;
  s.copa[j.casa] = (s.copa[j.casa] || 0) + puntos;
}

export function escucharCopa(c, h) {
  const cfg = c.cat.config.copa;
  if (!cfg || !h.jugador) return;
  if (h.tipo === 'explorar' && h.retirada) sumarCopa(c, h.jugador, cfg.explorar);
  if (h.tipo === 'derrotar') sumarCopa(c, h.jugador, c.cat.criaturas[h.tipoCriatura]['botín']);
}

// Clasificación para mostrarla: solo las casas que juegan, de más a menos puntos
export function clasificacionCopa(s, cat) {
  const enJuego = new Set(s.jugadores.map(j => j.casa));
  return cat.config.casas.filter(k => enJuego.has(k.id)).map(k => ({ ...k, puntos: (s.copa || {})[k.id] || 0 }))
    .sort((a, b) => b.puntos - a.puntos);
}
