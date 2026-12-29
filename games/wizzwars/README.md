# WizzWars

Aventura cooperativa en un castillo de magia, para 1 a 6 estudiantes en un mismo dispositivo que se van pasando el turno.
Al empezar se elige una aventura al azar. Las reglas están en `docs/wizzwars/` (sobre todo los capítulos 1 a 9 de `WizzWars_Claude_Beta_1.0/`).

## Arrancar

El juego usa módulos de JavaScript y carga sus catálogos con `fetch`, así que **hay que servirlo por http**:

- **En GitHub Pages** funciona sin hacer nada.
- **En local**, sirve la raíz del repositorio con cualquier servidor estático (`python -m http.server`, `npx serve`…) y abre `http://localhost:8000/#/wizzwars`, o directamente `http://localhost:8000/games/wizzwars/`.

Si abres el archivo con doble clic, la portada avisa de que no puede cargar los datos.

## Estructura

```
games/wizzwars/
├── index.html, style.css, script.js   Página, estilos y punto de entrada
├── data/                Catálogos (magia, criaturas, eventos, lugares, aventuras, secundarias, mapa, configuración)
├── src/
│   ├── motor/           Reglas. No tocan el DOM: se prueban en Node
│   │   ├── motor.js         crearMotor(cat): nuevaPartida, aplicar, probar, consultas, validar
│   │   ├── partida.js       Estado inicial, preparación de la mesa y validación de partidas importadas
│   │   ├── flujo.js         Cola de tareas: rondas, turnos, criaturas, amanecer, acontecimientos
│   │   ├── acciones.js      Acciones de los estudiantes y respuestas a decisiones
│   │   ├── mapa.js          Casillas, pasos, visión y caminos
│   │   ├── combate.js, criaturas.js, cartas.js, exploracion.js
│   │   ├── nucleo.js, azar.js, catalogo.js
│   │   └── efectos/         Un manejador por carta, acontecimiento, lugar, secundaria y aventura
│   ├── persistencia.js  Guardado en localStorage, ranuras, exportar e importar
│   └── ui/              Interfaz: app.js (pantallas y flujo), tablero.js (canvas), sprites.js,
│                        acciones-ui.js (qué se puede hacer en cada casilla), dialogos.js,
│                        cartas-ui.js (cartas 5:7, mazo y animaciones de robar y repartir)
└── tests/               Pruebas del motor
```

**Cómo encajan.** La interfaz nunca decide una regla. Envía acciones con `motor.aplicar(estado, acción)`, que devuelve un estado nuevo o un error sin tocar el original. Para saber qué botones mostrar, la interfaz llama a `motor.probar`, que ensaya la acción sin aplicarla. Así cada casilla ofrece solo las acciones posibles o explica por qué no se puede.

**Partida reproducible.** El azar sale de una semilla guardada en el estado, así que la misma semilla con las mismas acciones da la misma partida.

## Pantalla de juego

- **Izquierda:** el mazo mágico boca abajo, con el número de cartas que quedan y el descarte. Debajo están los objetos, las ayudas y las mejoras de quien está jugando, como cartas. Los huecos vacíos muestran cuántos objetos y ayudas caben todavía.
- **Centro:** el tablero.
- **Derecha:** los hechizos, también como cartas.

Todas las cartas tienen formato 5:7.

- **Usar una carta.** Al tocarla se amplía y aparecen sus botones: Lanzar o Usar, Dar y Tirar.
- **Brillo.** Las cartas que se pueden usar en ese momento brillan en dorado. Los hechizos para los que no llega la magia salen apagados.
- **Robar.** Al robar, cada carta vuela desde el mazo hasta su sitio y se da la vuelta.
- **Cambio de jugador.** Las cartas del anterior se retiran y se reparten las del siguiente, después de la ventana de relevo.

Cómo se reparte el espacio:

- **Móvil en vertical:** tablero arriba. Debajo, el turno, una fila de objetos con el mazo y una fila de hechizos, las dos deslizables.
- **Desde 700 px:** las manos van a los lados del tablero.
- **Desde 1200 px:** todo cabe en una pantalla, con la información de la partida bajo los hechizos.

## Cambiar el mapa

El castillo se dibuja en `data/mapa.json` y el código no hay que tocarlo.

- **`filas`:** el dibujo, una línea de texto por fila. `#` es muro o seto, `.` suelo, `F` mueble y `D` paso entre salas.
- **Salas:** cada grupo de suelo y muebles unidos por los lados es una sala, y cada sala es un sector.
- **`centros`:** una casilla de suelo libre (`.`) por sector, en orden del 1 al 16. Ese centro dice qué sector es cada sala y es donde se usa su actividad. Los sectores 1 a 8 son el exterior (1 y 2, el bosque) y los 9 a 16, el castillo.
- **`fichas`:** una por cada `F`, con su `id`, `x`, `y`, el sector en `sala` y el `tipo` (estantería, armario, cofre o cofre cerrado).
- **`pasos`:** uno por cada `D`, con `x`, `y` y `tipo` (camino, abierta, cerrada, secreta, agrietado o nocturna). Cada paso tiene que unir exactamente dos salas.

Las entradas al castillo son los pasos que unen un sector exterior con uno del castillo. Las criaturas en marcha y las arañas de la invasión van hacia ellas.

Al cargar se comprueba todo lo anterior. Si algo no cuadra, el juego avisa con un mensaje que dice qué casilla falla, por ejemplo «La ficha P12 no está sobre un mueble». Después de cambiar el mapa, ejecuta `npm test`: las pruebas buscan sus casillas en el propio mapa, así que siguen valiendo.

Las partidas guardadas llevan una huella del mapa. Si el mapa cambia, las partidas anteriores ya no se cargan, porque sus piezas estarían en otro sitio.

## Guardado

- **Guardado automático.** La partida se guarda tras cada acción en `localStorage` con la clave `playwars.wizzwars.auto`. Cerrar la página o cambiar de pestaña en PLAY WARS no la pierde, y la portada ofrece «Continuar partida».
- **Ranuras.** Hay tres ranuras (`playwars.wizzwars.ranura.1` a `.3`) para guardar copias desde el menú.
- **Exportar e importar.** Se exporta un archivo `.json`. Al importar se valida entero, y si está dañado no se toca nada.
- **Registro.** El registro de la partida se puede exportar como `.txt`.

## Modo de prueba

Se activa en **Nueva partida → 🧪 Modo de prueba**. Permite fijar la semilla, la aventura y la posición del dragón.

Durante la partida, el botón 🧪 da acceso a estas herramientas:

- revelar las fichas y los secretos de la misión
- deshacer (hasta 60 acciones)
- forzar dados, dar cartas y forzar acontecimientos
- ajustar vida, magia, pasos e interacción
- colocar estudiantes, poner criaturas y pasar de ronda

## Pruebas

```
cd games/wizzwars
npm test        # o: node --test
```

Necesita Node 20 o superior, y el juego no tiene ninguna dependencia. Hay 36 pruebas:

- Los 25 casos del capítulo 9 (`tests/capitulo9.test.js`).
- 11 pruebas generales (`tests/motor.test.js`): cobertura de catálogos, forma del mapa, economía de fichas, visión, semillas, acciones rechazadas, importación de partidas dañadas, movimiento y partidas completas de 1, 3 y 6 estudiantes en las cuatro aventuras.

Los 25 casos del capítulo 9 están comprobados en el motor. La interfaz no tiene pruebas automáticas: se ha revisado en Node que cada acción que ofrece al tocar una casilla o una carta es válida para el motor, pero falta probarla a mano en móvil y escritorio.

## Decisiones tomadas donde el diseño no concreta

Son interpretaciones del diseño, no reglas nuevas. Si alguna no es la que queríais, se cambia en el motor.

1. **Robos múltiples.** Cuando se roban varias cartas a la vez, se roban todas y después se elige qué conservar si no caben.
2. **Despliegue de arañas.** Quien ya está fuera, en un sector exterior que linda con el castillo (las filas 9 a 15 del diseño original), se queda donde está en lugar de elegir casilla.
3. **Arañas sueltas.** Las que no caben en su sector de salida se reparten entre los sectores 1 y 2.
4. **Niebla.** El acontecimiento que resta alcance se aplica también al ataque de las criaturas.
5. **Reacciones.** Protego solo se puede usar ante el ataque de una criatura, que es el único daño que llega fuera del turno.
6. **Castillo maldito, puntos candidatos.** Mirar un punto candidato sin fragmento lo descarta como candidato.
7. **Castillo maldito, puntos agotados.** Se puede explorar un candidato agotado, para que la búsqueda no se bloquee.
8. **Casas.** Los nombres son genéricos (Casa roja, azul, verde y amarilla).

## Contenido con marca de terceros

Los nombres de hechizos, lugares y criaturas del diseño (Expelliarmus, dementores, Sala de los Menesteres…) vienen del universo de Harry Potter. Solo están en `data/*.json`: el código trabaja con identificadores (`MAG01`, `CRI05`, `LUG08`…). Si la web va a ser pública, basta con cambiar los textos de esos archivos.
