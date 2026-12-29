# PLAY WARS

Plataforma web que reúne las herramientas y aplicaciones de apoyo de nuestros juegos de mesa de creación propia.
Está hecha con HTML5, CSS3 y JavaScript sin frameworks ni compilación, y funciona en GitHub Pages sin servidor ni base de datos.

## Secciones

| Pestaña | Ruta | Estado |
|---|---|---|
| Inicio | `#/inicio` | Portada, presentación y tarjetas de los juegos |
| Play Wars · Lifetap | `#/lifetap` | Disponible: control de vida de los ejércitos rojo, azul y verde |
| WizzWars | `#/wizzwars` | Disponible: aventura cooperativa de 1 a 6 estudiantes (tablero, motor de reglas, guardado y modo de prueba) |

## Estructura

```
/
├── index.html              Plataforma: barra de pestañas, inicio y marco de los juegos
├── .nojekyll               GitHub Pages sirve los archivos tal cual
├── assets/
│   ├── icons/              Favicon e icono de Inicio (SVG de píxeles)
│   ├── images/             Imágenes comunes (vacía por ahora)
│   └── fonts/              Tipografías comunes (vacía por ahora)
├── css/
│   ├── global.css          Estilos comunes: barra, pestañas, vistas y botones (prefijo pw-)
│   └── home.css            Estilos de la página de inicio
├── js/
│   ├── games.js            Registro de juegos: la única lista que hay que tocar para añadir uno
│   ├── main.js             Inicio: logotipo de píxeles y tarjetas
│   ├── navigation.js       Pestañas, rutas (#/id) y marcos de los juegos
│   └── marco-juego.js      Botón «volver» cuando un juego se abre fuera de la plataforma
├── games/
│   ├── playwars/           Play Wars · Lifetap
│   │   ├── index.html
│   │   ├── style.css
│   │   ├── script.js
│   │   └── assets/         tablero.jpg (ilustración) e icono.svg
│   └── wizzwars/           WizzWars (ver games/wizzwars/README.md)
│       ├── index.html      Portada, preparación y pantalla de juego
│       ├── style.css
│       ├── script.js       Punto de entrada (módulo ES)
│       ├── src/            Motor de reglas (src/motor), guardado e interfaz (src/ui)
│       ├── data/           Catálogos del juego en JSON
│       ├── tests/          Pruebas del motor (node --test)
│       └── assets/         portada.svg e icono.svg
└── docs/                   Material de diseño (no forma parte de la web)
    ├── playwars/           Tablero original a máxima resolución
    └── wizzwars/           Documento de diseño de WizzWars y su paquete de datos
```

## Cómo funciona

- **Cada juego vive en su carpeta** dentro de `games/` y es una página completa e independiente: se puede abrir sola (`games/playwars/index.html`) o desde la plataforma.
- **La plataforma carga cada juego en su propio `iframe`.** Así los estilos y scripts de un juego no pueden chocar con los de otro ni con los de la plataforma.
- **Cambiar de pestaña no pierde la partida.** El `iframe` de un juego se crea la primera vez que se visita y después solo se oculta, nunca se destruye: la partida sigue en memoria tal cual. Además, cada juego guarda solo en `localStorage`, así que también sobrevive a recargar o cerrar la página.
- **Rutas con almohadilla** (`#/lifetap`): funcionan en GitHub Pages, permiten el botón «atrás» del navegador y enlaces directos a un juego.
- **Rutas relativas** en todo el proyecto: funciona igual en la raíz de un dominio que en `usuario.github.io/PlayWars/`.

### Guardado

Todos los juegos comparten el mismo `localStorage` (mismo dominio), así que cada uno usa sus propias claves:

| Juego | Clave |
|---|---|
| Play Wars · Lifetap | `reinos.v1` (la original; no cambiarla o se perderían las partidas guardadas) |
| Juegos nuevos | prefijo `playwars.<id>.` (WizzWars: `playwars.wizzwars.auto`, `playwars.wizzwars.ranura.1`…) |

## Añadir un juego nuevo

1. Crea la carpeta `games/<carpeta>/` con su `index.html`, `style.css`, `script.js` y `assets/`. Usa rutas relativas a esa carpeta.
2. Al final del `index.html` del juego, después de su script, añade:
   ```html
   <script src="../../js/marco-juego.js" data-juego="<id>"></script>
   ```
3. Añade una entrada en `js/games.js` (los campos están explicados en el propio archivo):
   ```js
   {
     id: 'mijuego',
     titulo: 'Mi juego',
     corto: 'Mi juego',
     ruta: 'games/mijuego/index.html',
     descripcion: 'Una frase sobre lo que hace la herramienta.',
     estado: 'en-desarrollo',          // o 'disponible'
     portada: 'games/mijuego/assets/portada.svg',
     icono: 'games/mijuego/assets/icono.svg',
     acento: '#e49850',
     boton: 'Ver sección'
   }
   ```
4. Si guarda datos, usa claves con el prefijo `playwars.<id>.`.

No hace falta tocar `index.html`, `navigation.js`, `main.js` ni ningún otro juego: la pestaña, la tarjeta y la ruta se crean solas.

## Probar en local

Inicio y Lifetap funcionan abriendo `index.html` con doble clic. WizzWars usa módulos de JavaScript y carga sus datos con `fetch`, así que necesita servirse por http: sirve la carpeta con cualquier servidor estático (por ejemplo `python -m http.server` o `npx serve`) y abre `http://localhost:8000`. En GitHub Pages funciona sin hacer nada.

## Publicar en GitHub Pages

En GitHub: *Settings → Pages → Build and deployment → Deploy from a branch*, rama `main`, carpeta `/ (root)`. La web quedará en `https://<usuario>.github.io/PlayWars/`.

## Diseño

- Estética pixel art de fantasía medieval: logotipo de píxeles, marcos con esquinas doradas, botones grandes y la paleta del tablero de Play Wars.
- Cada juego tiene su propia ambientación (Lifetap: noche sobre el tablero; WizzWars: noche mágica en morado y oro) dentro de una identidad común: barra de pestañas, tarjetas y tipografía.
- Pensada primero para móvil y tableta: en pantallas estrechas las pestañas muestran el nombre corto y ocupan todo el ancho.
