// PLAY WARS · registro de juegos.
// Para añadir un juego nuevo basta con crear su carpeta en games/ y añadir aquí una entrada.
// La pestaña, la tarjeta de inicio y la ruta (#/id) se generan solas a partir de esta lista.
//
// Campos:
//   id          identificador corto, sin espacios: se usa en la ruta (#/id). No cambiarlo una vez publicado.
//   titulo      nombre completo (pestaña en escritorio y tarjeta)
//   corto       nombre breve (pestaña en móvil)
//   ruta        página del juego, relativa a la raíz del sitio
//   descripcion texto de la tarjeta de inicio
//   estado      'disponible' o 'en-desarrollo'
//   portada     ilustración de la tarjeta
//   icono       icono pequeño (pestaña y tarjeta), preferiblemente SVG de píxeles
//   acento      color del marco de la tarjeta
//   boton       texto del botón de la tarjeta

window.PlayWars = window.PlayWars || {};

PlayWars.juegos = [
  {
    id: 'lifetap',
    titulo: 'Play Wars · Lifetap',
    corto: 'Lifetap',
    ruta: 'games/playwars/index.html',
    descripcion: 'Lleva la vida de guerreros, arqueros, magos y dragones de los ejércitos rojo, azul y verde durante la batalla.',
    estado: 'disponible',
    portada: 'games/playwars/assets/tablero.jpg',
    icono: 'games/playwars/assets/icono.svg',
    acento: '#e49850',
    boton: 'Jugar'
  },
  {
    id: 'wizzwars',
    titulo: 'WizzWars',
    corto: 'WizzWars',
    ruta: 'games/wizzwars/index.html',
    descripcion: 'Aventura cooperativa de 1 a 6 estudiantes en un castillo de magia: explora, aprende hechizos y resuelve la misión antes de que sea tarde.',
    estado: 'disponible',
    portada: 'games/wizzwars/assets/portada.svg',
    icono: 'games/wizzwars/assets/icono.svg',
    acento: '#9b6bff',
    boton: 'Jugar'
  }
];
