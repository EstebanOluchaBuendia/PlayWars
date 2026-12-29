# WizzWars

Aventura cooperativa en un castillo de magia, para 1 a 6 estudiantes en un mismo dispositivo que se van pasando el turno.
Al empezar se elige una de las cinco aventuras al azar. Antes se escoge:

- **Modo.** *Normal*: al dragón hay que buscarlo rastreando hasta que salga. *Fácil*: el dragón llega solo la tarde del penúltimo día, y las demás aventuras se suavizan.
- **Duración.** *Normal* (5 días) o *Corta* (3 días, con todos los plazos más cortos).
- **Tablero.** *El castillo* o *Tablero clásico* (16 salas iguales de 8 × 8, para aprender).

Las reglas están en `docs/wizzwars/` (sobre todo los capítulos 1 a 9 de `WizzWars_Claude_Beta_1.0/`).

## Arrancar

El juego usa módulos de JavaScript y carga sus catálogos con `fetch`, así que **hay que servirlo por http**:

- **En GitHub Pages** funciona sin hacer nada.
- **En local**, sirve la raíz del repositorio con cualquier servidor estático (`python -m http.server`, `npx serve`…) y abre `http://localhost:8000/#/wizzwars`, o directamente `http://localhost:8000/games/wizzwars/`.

Si abres el archivo con doble clic, la portada avisa de que no puede cargar los datos.

## Estructura

```
games/wizzwars/
├── index.html, style.css, script.js   Página, estilos y punto de entrada
├── data/                Catálogos (magia, criaturas, eventos, lugares, aventuras, secundarias, configuración)
│                        y los dos tableros: mapa.json (el castillo) y mapa-clasico.json
├── src/
│   ├── motor/           Reglas. No tocan el DOM: se prueban en Node
│   │   ├── motor.js         crearMotor(cat): nuevaPartida, aplicar, probar, consultas, validar
│   │   ├── partida.js       Estado inicial, preparación de la mesa y validación de partidas importadas
│   │   ├── flujo.js         Cola de tareas: rondas, turnos, criaturas, amanecer, acontecimientos
│   │   ├── acciones.js      Acciones de los estudiantes y respuestas a decisiones
│   │   ├── mapa.js          Casillas, paredes, pasos, visión y caminos
│   │   ├── combate.js, criaturas.js, cartas.js, exploracion.js
│   │   ├── aliados.js       Criaturas amigas (hipogrifo, unicornio) y Nico, el compañero perdido
│   │   ├── nucleo.js, azar.js, catalogo.js
│   │   └── efectos/         Un manejador por carta, acontecimiento, lugar, secundaria y aventura;
│   │                        copa.js lleva la Copa de las casas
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

Hay dos tableros: el castillo, en `data/mapa.json`, y el clásico, en `data/mapa-clasico.json`. La lista `mapas` de `data/configuracion.json` dice cuáles se ofrecen al preparar la partida. Para añadir otro tablero, crea su archivo, añádelo a `ARCHIVOS` en `src/motor/catalogo.js` y a esa lista.

Cada tablero se dibuja en su lista `plano`, y el código no hay que tocarlo. Las paredes van **entre** casillas y no ocupan sitio.

El plano va a doble resolución: una línea de texto por cada fila de casillas y otra por cada fila de bordes. La casilla (x, y) está en la línea 2y+1, carácter 2x+1. Su borde este queda justo a la derecha y su borde sur, justo debajo. Los caracteres de las esquinas son solo adorno.

**Casillas**

- `.` suelo.
- `~` agua: no se pisa, pero deja ver.
- `#` macizo: árboles fuera, piedra en el castillo.
- `,` fuera del mapa.
- `m` mesa o cama: no se pisa, pero deja ver.
- Muebles con ficha: `e` estantería, `a` armario, `c` cofre y `k` cofre cerrado. Las fichas se numeran P01, P02… en orden de lectura.
- Letras `A` a `P`: el centro del sector 1 a 16. Es suelo y es donde se usa la actividad del sector.

**Bordes**

- Espacio: libre.
- `|` o `-`: muro.
- `:`: límite entre dos sectores que se cruza sin puerta (por ejemplo, del bosque al claro).
- Pasos: `o` puerta abierta, `x` puerta cerrada, `?` paso secreto, `%` muro agrietado, `n` puerta nocturna y `=` camino.
- `d`: puerta dentro de un mismo sector, siempre abierta (la de la cabaña del claro).

Cada sector es todo lo que se alcanza desde su letra sin cruzar muros, límites ni pasos. Los sectores 1 a 8 son el exterior (1 y 2, el bosque) y los 9 a 16, el castillo. El castillo y el exterior solo se unen por pasos: esas son las entradas al castillo, hacia las que van las criaturas en marcha y las arañas de la invasión.

Al cargar se comprueba que:

- están las 16 letras y cada una en su propio sector;
- cada paso une dos sectores distintos y tiene suelo a los dos lados;
- cada mueble tiene una casilla libre al lado;
- todo el suelo se comunica;
- el número de muebles con ficha coincide con el de fichas.

Si algo no cuadra, el juego avisa con un mensaje que dice qué casilla falla, por ejemplo «La casilla 7,7 queda aislada del resto del mapa». Después de cambiar el mapa, ejecuta `npm test`: las pruebas buscan sus casillas en el propio mapa, así que siguen valiendo.

Las partidas guardadas llevan una huella del plano. Si el plano cambia, las partidas anteriores ya no se cargan, porque sus piezas estarían en otro sitio.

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

Necesita Node 20 o superior, y el juego no tiene ninguna dependencia. Hay 48 pruebas:

- Los 25 casos del capítulo 9, más uno sobre los plazos (`tests/capitulo9.test.js`).
- 10 pruebas de las ampliaciones (`tests/ampliaciones.test.js`): modos y duraciones, hechizo en pareja, habilidades de las casas, oscuridad y Lumos con la copa, puertas derrumbadas y Reparo, criaturas amigas, llegadas al anochecer, el compañero perdido, el tablero clásico y partidas guardadas antes de las ampliaciones.
- 12 pruebas generales (`tests/motor.test.js`): cobertura de catálogos, forma del mapa, economía de fichas, visión, semillas, acciones rechazadas, importación de partidas dañadas, movimiento, paredes y puertas, y partidas completas de 1, 3 y 6 estudiantes en las cuatro aventuras.

Los 25 casos del capítulo 9 están comprobados en el motor. La interfaz no tiene pruebas automáticas: se ha revisado en Node que cada acción que ofrece al tocar una casilla, una puerta o una carta es válida para el motor, pero falta probarla a mano en móvil y escritorio.

## Decisiones tomadas donde el diseño no concreta

Son interpretaciones del diseño, no reglas nuevas. Si alguna no es la que queríais, se cambia en el motor.

1. **Robos múltiples.** Cuando se roban varias cartas a la vez, se roban todas y después se elige qué conservar si no caben.
2. **Despliegue de arañas.** Quien ya está fuera, en un sector exterior con entrada al castillo, se queda donde está en lugar de elegir casilla.
3. **Arañas sueltas.** Las que no caben en su sector de salida se reparten entre los sectores 1 y 2.
4. **Niebla.** El acontecimiento que resta alcance se aplica también al ataque de las criaturas.
5. **Reacciones.** Protego solo se puede usar ante el ataque de una criatura, que es el único daño que llega fuera del turno.
6. **Castillo maldito, puntos candidatos.** Mirar un punto candidato sin fragmento lo descarta como candidato.
7. **Castillo maldito, puntos agotados.** Se puede explorar un candidato agotado, para que la búsqueda no se bloquee.
8. **Casas.** Los nombres son genéricos (Casa roja, azul, verde y amarilla).
9. **Puertas entre casillas.** Como las puertas van en las paredes, una puerta está «a tu lado» si estás en una de sus dos casillas. Para el alcance de un hechizo, la puerta cuenta como una casilla más allá de la casilla de al lado.
10. **Puerta nocturna.** Nadie puede quedarse encima de una puerta, así que se abre en noche y medianoche y se cierra al amanecer, sin aplazamientos.
11. **Paredes.** No se explora, no se golpea ni se entrega nada a través de una pared, aunque las dos casillas compartan lado.
12. **Hechizo en pareja.** El compañero pone la mitad del coste, redondeando hacia abajo. Los hechizos de 1 no se reparten.
13. **Fichas vacías.** Al retirarlas dan 1 de magia, o 1 corazón si la magia está llena.
14. **Oscuridad.** De noche y a medianoche, todo el exterior está a oscuras; las Mazmorras, siempre. A oscuras no se explora ni se rastrea, ni se usa Accio sin Lumos.
15. **Troll.** Al cruzar una puerta abierta la derrumba, salvo que eso deje parte del mapa sin acceso.
16. **Criaturas amigas.** Acompañan al estudiante con menos vida y se van al amanecer o si cae.
17. **Llegadas.** Al anochecer llega una criatura por cada dos estudiantes, en lugares vacíos y nunca la Enfermería. Nunca es el dragón.
18. **Modo fácil en las demás aventuras.** Sin dementores ni arañas extra, el espejo descarta la mitad de los lugares sin fragmento, Nico tiene un día más y las llegadas empiezan el día 2.

## Contenido con marca de terceros

Los nombres de hechizos, lugares y criaturas del diseño (Expelliarmus, dementores, Sala de los Menesteres…) vienen del universo de Harry Potter. Solo están en `data/*.json`: el código trabaja con identificadores (`MAG01`, `CRI05`, `LUG08`…). Si la web va a ser pública, basta con cambiar los textos de esos archivos.
