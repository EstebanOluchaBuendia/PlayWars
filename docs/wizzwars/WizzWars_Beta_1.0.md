# WizzWars

Documento de diseño para el prototipo web familiar · Beta 1.0

## 1. Una partida en WizzWars

**Beta 1.0 · Cooperativo local · 1 a 6 personas · A partir de 8 años**  
Una misión principal aleatoria entre cinco. Se gana al resolverla. El plazo pertenece a la aventura y se ajusta con la duración elegida. Antes de empezar se elige modo (normal o fácil), duración (5 o 3 días) y tablero (§10). Sin campaña, monedas ni progreso entre partidas. La carta que nunca llegó queda fuera de esta versión.

### Cómo leer el documento

Las reglas de este capítulo recogen las decisiones del diseñador. Los apartados marcados **Prueba** y las cifras de los catálogos son propuestas ejecutables que se pueden ajustar. Los nombres, distribución del mapa, estadísticas, efectos, plazos y desempates son provisionales. En caso de conflicto prevalece este capítulo. El objetivo del prototipo es aprender jugando, con indicaciones cortas al tocar una pieza. 

### Preparar la mesa

1. Introducir nombres opcionales y elegir casa libremente. Se permiten repeticiones. Sin mascotas ni cuestionario obligatorio. Cada casa tiene una habilidad pequeña (§10).
2. Elegir modo, duración y tablero. Después, elegir al azar una aventura. Mostrar objetivo, forma de perder si existe y preparación especial. Un único objetivo principal activo. Mostrar una secundaria compartida y genérica, sin fecha límite.
3. Preparar el tablero común, las fichas ocultas y los dos mazos físicos. Las cartas especiales se incorporan según la aventura. Acontecimientos y misiones se gestionan digitalmente.
4. Cada estudiante comienza en su sala común si el plano incluye las casas, o en el Gran Comedor en otro caso. Cinco corazones, cuatro puntos de magia y Expelliarmus. Ningún robo inicial. La capacidad de vida y magia puede crecer sin tope global. Curar o recuperar solo rellena la capacidad adquirida.
5. Cada estudiante dispone de cuatro espacios de objeto y dos de ayudante. Hechizos permanentes sin límite y mejoras fuera del inventario. Se pueden conservar objetos repetidos. Al superar la capacidad, elegir qué conservar. Descartar lo demás sin dejarlo en el suelo.

### Calendario y turno

Un día consta de mañana, tarde, noche y medianoche. En cada ronda actúan todos los estudiantes disponibles una vez y luego las criaturas. Al amanecer se endereza toda la magia. La vida no se recupera sola.

- Al empezar tu turno endereza una carta de magia gastada y tira 1D6 + 4. Puedes gastar hasta ese número de pasos y repartirlos antes y después de otras acciones. Solo se avanza horizontal o verticalmente. Puedes atravesar compañeros, nunca enemigos. Termina en una casilla libre.
- Dispones de una interacción. Puedes explorar desde una casilla que comparte lado con el elemento, utilizar una actividad o descansar para recuperar dos corazones o dos puntos de magia. Una esquina no cuenta como lado compartido.
- Lanza tantos hechizos como puedas pagar girando cartas de magia. Utiliza objetos según su texto, incluso recién robados. Entrega o intercambia objetos con un aliado que comparta lado contigo. Los hechizos aprendidos no se transfieren ni se mejoran. Si ya conoces uno, aparta la copia y roba otra carta en su lugar.
- Puedes huir con tus pasos restantes y finalizar voluntariamente. Las defensas con indicación de reacción se pueden usar fuera de turno.
- A cero de vida sales del tablero. Conservas tus cartas. Al empezar la ronda siguiente vuelves en la enfermería con la mitad de tu vida máxima, redondeando hacia arriba. Si caes por la tarde, vuelves por la noche. La partida sigue incluso si todos están fuera.

### Prueba · Orden preciso

Orden fijo de asientos. Al empezar cada ronda, reaparecer en la enfermería a quien cayó en una ronda anterior, con media vida redondeando hacia arriba y la magia que tuviera. Al amanecer, recuperar magia y, desde el segundo día, ofrecer un cambio de secundaria. Ejecutar después los hitos de aventura y un acontecimiento genérico al amanecer y otro al anochecer, incluido el primer amanecer. Los hitos forman parte de la misión y nunca cambian el catálogo ni las probabilidades de los acontecimientos. Después de las criaturas comprobar los plazos, retirar efectos vencidos y avanzar el reloj. Resolver victoria o derrota inmediata después de cada efecto indivisible. Detener la partida al cumplirse una condición terminal.

El intercambio y abrir con llave o hechizo no gastan interacción. Cada llave abre un solo cierre. Un cofre cerrado debe abrirse antes de explorarlo. Abrirlo no revela su ficha. Descartar un objeto propio es libre en tu turno. Los ayudantes son de un uso. Toda activación que diga «por turno» se refiere al turno de su dueño. No se puede detener el movimiento sobre un compañero para actuar. Si no queda salida libre, no se puede iniciar ese paso.

## 2. Plano de prueba y exploración

**Prueba.** 80 × 80 cm, 32 × 32 casillas de 2,5 cm. Origen (0,0) arriba a la izquierda. X hacia la derecha, Y hacia abajo. Plano esquemático para comprobar recorridos antes de ilustrar. Las dos primeras filas de sectores son exteriores. Las dos últimas forman el castillo. El bosque ocupa los dos primeros sectores del norte. Sin salas comunes ni oscuridad en esta versión.

| Oeste | Centro oeste | Centro este | Este |
|---|---|---|---|
| 1 · Bosque Prohibido | 2 · Claro del bosque | 3 · Lago Negro | 4 · Embarcadero |
| 5 · Invernaderos | 6 · Terrenos | 7 · Patio exterior | 8 · Lechucería |
| 9 · Biblioteca | 10 · Gran Comedor | 11 · Enfermería | 12 · Encantamientos |
| 13 · Mazmorras | 14 · Sala de los Menesteres | 15 · Torre de Astronomía | 16 · Galería de retratos |

Cada sector ocupa 8 × 8. Su centro es (4 + 8 × columna, 4 + 8 × fila), contando desde cero. Borde exterior y líneas x o y iguales a 8, 16 o 24 son muros salvo los pasos centrales entre sectores. En exteriores representan setos o accidentes naturales. Los cuatro puntos a ±2 en ambos ejes respecto al centro son muebles sólidos. En exteriores dibujar troncos, piedras o escondites equivalentes. En orden NO, NE, SO, SE hay estantería, armario y dos cofres. El último está cerrado en los sectores 3, 6, 9, 12, 13 y 16. Cada punto lleva una ficha boca abajo. Identificar con halo los puntos pendientes, con candado los cerrados y con una marca distinta los agotados.

**Pasos especiales**. Cerraduras en (8,20) y (24,4). Paso secreto en (16,4), revelable mediante una interacción adyacente o Revelio. Muro agrietado en (8,4). Puerta nocturna en (20,24), abierta en noche y medianoche. Los demás pasos son libres. Si un cierre temporal atraparía una pieza, aplazarlo hasta que quede vacío. Los cierres abiertos permanentemente se mantienen. El archivo de mapa usa # para muro, punto para suelo, F para mueble y D para paso con tipo definido en pasos.

**Entradas al castillo**. Los cuatro pasos de y=16. Entrar ocurre al pisar y=17 desde uno de ellos. El centro de cada sector es transitable y muestra su actividad con icono y texto al pulsar. Activar desde el centro o compartiendo lado, una vez por estudiante, sector y día, gastando la interacción. Para viajes y apariciones usar el suelo libre más cercano al centro del sector, desempate por y y luego x. Si está lleno, ampliar al suelo accesible más próximo. Los viajes terminan el movimiento disponible. En el lago el centro es un muelle.

| id | lugar | actividad |
|---|---|---|
| LUG01 | Bosque Prohibido | Mira dos fichas del bosque |
| LUG02 | Claro del bosque | Recupera 1 de magia y mira una ficha local |
| LUG03 | Lago Negro | Con 4+ mira dos fichas cualesquiera, en otro caso mira una |
| LUG04 | Embarcadero | Viaja al centro del lago transitable |
| LUG05 | Invernaderos | Recupera 1 corazón y 1 magia |
| LUG06 | Terrenos | Mira una ficha de cualquier zona exterior |
| LUG07 | Patio exterior | Viaja al embarcadero |
| LUG08 | Lechucería | Envía un objeto a cualquier aliado |
| LUG09 | Biblioteca | Mira dos fichas cualesquiera |
| LUG10 | Gran Comedor | Recupera 1 corazón y 1 magia cada estudiante presente |
| LUG11 | Enfermería | Recupera toda tu vida |
| LUG12 | Encantamientos | Mira las tres primeras cartas mágicas y pon una arriba y las demás al fondo |
| LUG13 | Mazmorras | Roba una criatura y colócala en esta sala |
| LUG14 | Sala de los Menesteres | Recupera un consumible del descarte si existe |
| LUG15 | Torre de Astronomía | Mira los dos próximos acontecimientos sin reordenar |
| LUG16 | Galería de retratos | Viaja a la biblioteca |

### Buscar

Mezclar las fichas una vez, sin reposición ordinaria. Al explorar, retirar y resolver una ficha. Mirar deja la ficha boca abajo para el tablero y guarda la información consultable por el equipo. Si faltan objetivos para una mirada se usan los disponibles. Los efectos de reposición reutilizan exclusivamente fichas retiradas en puntos vacíos. Ninguna búsqueda ordinaria roba una criatura. Las criaturas aparecen por preparación, actividad, rastreo o acontecimiento.

**Rastrear** es una interacción genérica disponible sobre cualquier punto agotado adyacente, una vez por punto y día. Robar una criatura y colocarla en el suelo libre más próximo al mueble de su sector. No devuelve la ficha. Permite buscar al dragón con el mismo mecanismo en todas las aventuras. No situar criaturas en casillas ocupadas. Si no hay destino legal, aplazar la aparición.

## 3. Mazo mágico de prueba

64 cartas generales. Entregar Expelliarmus fuera del mazo. La carta especial solo entra en su aventura. La frecuencia se expresa en copias. Sin niveles ni canje de hechizos repetidos: la copia repetida se aparta y se roba otra carta en su lugar. Los instantáneos defensivos esperan al anuncio del daño. Las ayudas ocupan sus dos espacios y se descartan al usarlas. Las mejoras se aplican de inmediato y quedan aparte. Consumibles y equipos comparten cuatro espacios. Los efectos de dos equipos iguales no se suman. Una ventaja ya usada no se reinicia al transferir la carta. El alcance se mide en pasos ortogonales, incluido el destino. Cero indica uso propio.

| id | nombre | tipo | copias | coste | alcance | efecto |
|---|---|---|---|---|---|---|
| MAG01 | Expelliarmus | inicial | 0 | 1 | 4 | 1 daño |
| MAG02 | Alohomora | hechizo | 4 | 2 | 1 | Abre una cerradura |
| MAG03 | Incendio | hechizo | 3 | 3 | 4 | 3 daños |
| MAG04 | Protego | hechizo | 3 | 1 | 0 | Reacción. Evita 2 daños propios |
| MAG05 | Accio | hechizo | 2 | 2 | 4 | Explora a distancia gastando la interacción |
| MAG06 | Revelio | hechizo | 3 | 1 | 4 | Mira dos fichas o abre un paso secreto |
| MAG07 | Depulso | hechizo | 2 | 1 | 3 | Empuja dos pasos en línea ortogonal alejando al enemigo, hasta el primer obstáculo |
| MAG08 | Bombarda | hechizo | 1 | 4 | 4 | 4 daños o abre un muro agrietado |
| MAG09 | Desmaius | hechizo | 2 | 3 | 3 | 2 daños y pierde su próxima activación, sin acumular |
| MAG10 | Expecto Patronum | especial | 0 | 2 | 5 | Expulsa un dementor sin botín |
| MAG11 | Llave | consumible | 7 | 0 | 1 | Abre una cerradura |
| MAG12 | Poción curativa | consumible | 4 | 0 | 1 | Recupera 2 corazones propios o de un aliado |
| MAG13 | Poción azul | consumible | 4 | 0 | 1 | Recupera 2 de magia propia o de un aliado |
| MAG14 | Chocolate | consumible | 3 | 0 | 0 | Recupera 1 corazón y 1 magia |
| MAG15 | Traslador | consumible | 2 | 0 | 0 | Viaja a un sector ya visitado por ti |
| MAG16 | Escoba | equipo | 2 | 0 | 0 | Suma 2 al movimiento al tirar |
| MAG17 | Varita de roble | equipo | 2 | 0 | 0 | Primer impacto ofensivo propio del turno suma 1 daño |
| MAG18 | Capa | equipo | 2 | 0 | 0 | Evita ser elegido por criaturas con detección a más de dos pasos |
| MAG19 | Llave maestra | equipo | 1 | 0 | 1 | Abre una cerradura por turno |
| MAG20 | Escudo | equipo | 2 | 0 | 0 | Reduce en 1 el primer daño recibido por ronda |
| MAG21 | Fantasma | ayuda | 3 | 0 | global | Mira tres fichas cualesquiera |
| MAG22 | Lechuza | ayuda | 2 | 0 | global | Envía un objeto a cualquier aliado |
| MAG23 | Curandera | ayuda | 2 | 0 | 0 | Recupera toda tu vida |
| MAG24 | Guía | ayuda | 2 | 0 | 0 | Suma 4 pasos al movimiento restante |
| MAG25 | Profesor | ayuda | 2 | 0 | 0 | Recupera toda tu magia |
| MAG26 | Reserva mágica | mejora | 2 | 0 | 0 | Aumenta en 1 la capacidad de magia y rellena ese punto |
| MAG27 | Corazón extra | mejora | 2 | 0 | 0 | Aumenta en 1 la capacidad de vida y rellena ese punto |

Resolver robos de uno en uno. Si se agota el mazo, barajar solo su descarte. Si ambos están vacíos, conceder los robos disponibles y registrar los omitidos. Nunca duplicar cartas en juego. Separar las copias perdidas de hechizos repetidos hasta finalizar la partida. Lumos y Reparo quedan reservados para una versión con oscuridad o deterioro.

## 4. Combate y criaturas

El daño indicado se aplica sin tirada salvo excepción en la carta. Requiere objetivo válido, alcance y visión. Sin fuego amigo. Cada enemigo conserva su vida restante y su carta indica movimiento, detección, ataque, defensa y recompensa. Las criaturas pueden desplazarse y atacar en la misma activación. No hay un límite artificial de miniaturas.

**Prueba.** Trazar una línea entre centros. Muros, puertas bloqueadas y muebles intermedios impiden la visión. No disparar entre esquinas si los dos flancos son sólidos. Las figuras no tapan la vista. Se puede apuntar al propio mueble o muro como destino. Sin visión no hay lanzamiento ni coste. Validar, reservar magia, aplicar defensa de la carta y abrir una ventana de reacción por impacto. Un fallo o anulación total devuelve la magia reservada. Una reducción parcial consume el coste normal. Una defensa ya utilizada paga su propio coste. Limitar a una reacción voluntaria por impacto. El efecto de la armadura puede reducir a cero. No hay ataques de oportunidad. La derrota por daño otorga el botín al atacante antes de comprobar la victoria.

| id | nombre | copias | vida | ataque | alcance | pasos | radio | conducta | botín | rasgo |
|---|---|---|---|---|---|---|---|---|---|---|
| CRI01 | Rata | 3 | 1 | 1 | 1 | 3 | 4 | vista | 1 | Ninguno |
| CRI02 | Araña | 3 | 3 | 2 | 1 | 3 | 5 | vista | 1 | Ninguno |
| CRI03 | Duendecillo | 2 | 2 | 1 | 2 | 4 | 6 | vista | 1 | Solo acierta con 3+ en D6 |
| CRI04 | Armadura | 2 | 4 | 2 | 1 | 2 | 5 | vista | 2 | Con 5+ reduce en 1 el daño de cada impacto |
| CRI05 | Lobo | 2 | 3 | 2 | 1 | 5 | 7 | vista | 1 | Ninguno |
| CRI06 | Planta | 1 | 2 | 1 | 2 | 0 | 2 | vista | 1 | Inmóvil |
| CRI07 | Troll | 1 | 6 | 3 | 1 | 2 | todos | perseguir | 2 | Actúa sin ver |
| CRI08 | Mago oscuro | 1 | 4 | 2 | 3 | 3 | 7 | vista | 2 | Puede abrir cerraduras convencionales al pasar |
| CRI09 | Espectro | 1 | 3 | 1 | 2 | 3 | 6 | vista | 1 | Cruza puertas cerradas sin abrirlas |
| CRI10 | Dragón | 0 | 8 | 3 | 3 | 3 | todos | perseguir | 3 | Solo aparece en su misión |
| CRI11 | Dementor | 0 | 4 | 2 | 1 | 2 | todos | perseguir | 1 | Vulnerable a Expecto Patronum |

### Preparación y activación propuestas

Con N estudiantes, sacar ⌈N/2⌉ criaturas generales antes de introducir cartas especiales. Una por sector en el orden 1, 13, 3. En cada final de ronda activar una vez por orden de aparición las criaturas presentes al empezar esa fase. Las nuevas esperan a la siguiente. Las cartas físicas activas quedan fuera del mazo. Al morir, una criatura común va al descarte de criaturas, que se baraja al agotarse el mazo. Si no queda ninguna, se omite el robo. Las apariciones directas por evento o misión usan fichas de reserva sin retirar cartas del mazo y se retiran al caer.

**Vista** exige línea de visión y distancia Manhattan dentro del radio al comenzar la activación. **Perseguir** detecta globalmente. Seleccionar al estudiante detectable con camino más corto a una casilla de ataque, desempatar por asiento. Si ya está en alcance y visión, atacar una vez. Si no, avanzar hasta poder atacar o agotar pasos y atacar si procede. Buscar por anchura en orden norte, este, sur, oeste. Las figuras bloquean el paso de criaturas. Solo se cruza una puerta cerrada con el rasgo adecuado. El espectro puede detenerse en el umbral que atraviesa. Si no hay objetivo alcanzable, esperar. El troll avanza aunque no vea a los alumnos si hay alguien activo alcanzable. La marcha de las arañas de invasión tiene prioridad sobre esta conducta.

**Iconos con texto**. Ojo para vista, huella para persecución, puerta para paso especial, dado para tirada, espada para daño y carta para botín. Al pulsar una criatura mostrar también la ruta prevista y las excepciones de su ficha.

## 5. Las cinco aventuras

Solo una por partida, con probabilidad uniforme. N es el número inicial de estudiantes. No modificar las estadísticas de los objetos según N. Las particularidades de cada aventura se ejecutan mediante su preparación y sus condiciones internas. Nunca filtrar los acontecimientos por la historia. Las cifras siguientes son de prueba y corresponden al modo normal con duración normal. La versión corta y el modo fácil cambian los días y el tamaño de las oleadas (§10).

| id | nombre | preparación | victoria | derrota |
|---|---|---|---|---|
| AVE01 | El despertar del dragón | Barajar el dragón entre las primeras 8 criaturas tras preparar el tablero. En fácil, no se baraja: aterriza en los terrenos la tarde del penúltimo día | Derrotar al dragón | Fin del día 5 sin derrotarlo |
| AVE02 | La llegada de los dementores | Mezclar 3 Patronum en el mazo mágico y preparar N+1 dementores | Eliminar o expulsar toda la oleada | Fin del día 7 sin acabar con la oleada |
| AVE03 | La invasión de las arañas | Preparar 2N+2 arañas de invasión en reserva | Derrotar la última araña de invasión | Una araña de invasión entra en el castillo |
| AVE04 | El castillo maldito | Ocultar tres fragmentos en el mapa | Unir los tres fragmentos en la torre | Fin del día 7 sin restaurar el espejo |
| AVE05 | El compañero perdido | Esconder a Nico en un mueble sin candado del Bosque o del Claro | Llevar a Nico hasta el castillo | Fin del día 5 sin llevarlo al castillo |

### Dragón · En busca del rugido

«Hay huellas quemadas en los jardines. Rastreemos el castillo antes de que acabe la quinta noche». La posición exacta se sortea entre 1 y 8 para acotar la mala suerte del solitario. Mantener el resto del mazo mezclado. Mostrar las criaturas reveladas, nunca la posición de la carta. Cualquier robo de criatura puede sacarlo, incluida la actividad de mazmorras. Aparece donde ocurrió el robo. Una vez en juego persigue al equipo. No puede ser retirado por un acontecimiento. Quedan veinte turnos potenciales por persona. Contar la medianoche del quinto día completa.

### Dementores · La guardia del lago

«Al caer la quinta noche llegará el frío. Buscad magia mientras haya luz». Al comenzar la noche del día 5, antes de los turnos, colocar la oleada en el lago y marcarla como desplegada. Solo entonces comprobar la victoria. Cada dementor admite daño ordinario o expulsión inmediata mediante Expecto Patronum. Nunca exigir que aparezca la carta para ganar. Si todos caen se mantiene la oleada y continúa el reloj. El equipo puede seguir intentándolo hasta la medianoche del día 7. Si al terminarla queda algún dementor, se pierde.

### Arañas · Ni una dentro

«Salid al bosque. Si una sola araña de la invasión cruza el umbral, perderemos». Preparación de dos días. En la primera mañana del día 3 reunir automáticamente a todos los estudiantes fuera, en los terrenos, antes de desplegar la oleada. Permitir elegir casillas exteriores de las filas 9 a 15 para quienes ya estuvieran fuera. Colocar las arañas marcadas alternando los dos sectores del bosque. Sin nidos físicos. Las arañas ordinarias no cuentan.

Cada araña marcada avanza tres pasos hacia la entrada más próxima por distancia de camino. En empate elige la entrada más occidental. Priorizar un camino sin bloqueo. Si un alumno adyacente puede ser atacado antes de avanzar, atacar y detenerse. Si alcanza uno durante el avance, atacar una vez y detenerse. Si todas las rutas están ocupadas, calcular la ruta ignorando figuras, detenerse ante la primera y atacar si es un estudiante. Nunca apilar piezas. Sin estudiantes activos siguen avanzando. Al entrar en y=17 se pierde al instante. La aplicación muestra el recorrido y destaca el umbral. La oleada debe estar desplegada antes de conceder victoria.

### Castillo · Tres piezas de luna

**Diseño delegado para probar.** «Cada noche se borra un camino del castillo. Tres trozos del espejo de la torre pueden devolverlo». Elegir un mueble sin candado al azar en cada grupo de sectores 1–4, 5–8 y 9–14. Mostrar los tres grupos. Colocar un indicador oculto independiente de la ficha. Cada exploración del grupo sin hallazgo elimina automáticamente de la búsqueda otro candidato al azar que no tenga fragmento. Al quedar uno, señalarlo. Mirar mediante magia o ayudante revela también el indicador, pero hay que explorar para recogerlo. Queda en un contador común aun si el estudiante cae. No se repone.

Al anochecer bloquear hasta el amanecer un paso convencional interior libre elegido al azar. Rechazar cualquier cierre que separe zonas o deje un fragmento o la torre inaccesibles. Si no hay candidato, la maldición no bloquea nada esa noche. Con los tres fragmentos, gastar una interacción en el centro de la torre o adyacente para restaurar el espejo. Sin otra exigencia. Si al terminar la medianoche del día 7 el espejo sigue roto, se pierde.

### Una secundaria compartida y sin reloj

**Prueba.** Barajar sin reemplazo. Solo cuentan acciones posteriores a la publicación. El progreso se suma entre todos los estudiantes. Al completarla cobra quien hizo la última acción, salvo recompensa explícitamente grupal. Publicar otra inmediatamente sin reutilizar el hecho que acaba de puntuar. Al amanecer puede descartarse una. Omitir los objetivos materialmente imposibles, como regalar en solitario o explorar sin puntos elegibles. Si se agotan las treinta, ocultar este espacio y continuar. Así se respeta la prioridad de no repetir. Ampliar el catálogo permitirá encadenar más.

Carta y Doble otorgan una o dos cartas mágicas. Vida y Magia recuperan dos del recurso correspondiente. Vista permite mirar dos fichas. Para adjudicar una acción usar siempre al estudiante activo salvo que otro sea el causante. Visitar equivale a entrar en el sector. El movimiento de preparación no puntúa.

| id | nombre | objetivo | premio |
|---|---|---|---|
| SEC01 | Dos lecturas | Explorar dos estanterías distintas | Carta |
| SEC02 | En el bosque | Explorar en el bosque de noche | Doble |
| SEC03 | A buen recaudo | Abrir un cofre cerrado | Carta |
| SEC04 | Ronda de aulas | Activar biblioteca y encantamientos | Magia |
| SEC05 | En el muelle | Explorar en el embarcadero | Vista |
| SEC06 | Excursión | Entrar en tres sectores distintos | Carta |
| SEC07 | Exploradores | Retirar tres fichas | Doble |
| SEC08 | Un paso adelante | Explorar en las mazmorras | Vida |
| SEC09 | A cielo abierto | Explorar en dos sectores exteriores distintos | Carta |
| SEC10 | Al caer el sol | Activar una actividad exterior de noche | Carta |
| SEC11 | Curiosidad | Mirar una ficha sin retirarla | Vida |
| SEC12 | En pareja | Regalar un objeto a un aliado | Carta |
| SEC13 | Rastros | Rastrear una criatura | Magia |
| SEC14 | Duelo | Derrotar una criatura | Carta |
| SEC15 | Con cuidado | Descansar en el exterior | Vista |
| SEC16 | Puertas abiertas | Cruzar dos pasos diferentes | Vida |
| SEC17 | Equipaje | Explorar un armario | Carta |
| SEC18 | A medianoche | Retirar una ficha en medianoche | Doble |
| SEC19 | Ojo avizor | Activar la torre | Vista |
| SEC20 | Tras las huellas | Entrar en el bosque y después en el lago | Carta |
| SEC21 | En las alturas | Visitar lechucería y torre | Magia |
| SEC22 | Camino de vuelta | Cruzar del exterior al castillo | Vida |
| SEC23 | Tesoros | Explorar dos cofres distintos | Doble |
| SEC24 | Botánica | Activar los invernaderos | Vista |
| SEC25 | Pasos rápidos | Gastar siete pasos en un solo turno | Carta |
| SEC26 | Al agua | Activar el lago | Magia |
| SEC27 | Entre estantes | Explorar en la biblioteca | Carta |
| SEC28 | Recorrido nocturno | Entrar en dos sectores distintos de noche | Doble |
| SEC29 | El patio | Explorar en el patio exterior | Vida |
| SEC30 | Descubrimiento | Aprender un hechizo nuevo | Magia |

## 6. Acontecimientos comunes

**Prueba.** Una baraja digital idéntica en las cuatro aventuras. Barajar el descarte al acabar. Los cambios de recursos, miradas, apariciones, desbloqueos y reposiciones son inmediatos. Los demás efectos duran hasta el final de la segunda ronda contando la actual, salvo duración indicada. Mantener una lista de efectos simultáneos con su vencimiento. Sumar modificadores numéricos antes de aplicar mínimos. Un efecto sin objetivos válidos se omite. Mostrar no consume fichas. Portales bidireccionales de centro a centro sin atravesar ocupantes ni alterar la visión. Solo estudiantes. Las criaturas comunes excluyen las marcadas por la misión.

| id | nombre | efecto |
|---|---|---|
| EVE01 | Escaleras caprichosas | Conecta dos centros aleatorios como paso de un movimiento |
| EVE02 | Retratos despiertos | Conecta galería y biblioteca por un paso |
| EVE03 | Viento favorable | Cada estudiante suma dos pasos al tirar |
| EVE04 | Suelo pegajoso | Cada estudiante resta un paso al tirar |
| EVE05 | Limpieza general | Reponer hasta tres fichas agotadas al azar |
| EVE06 | Hallazgo en el bosque | Reponer hasta dos fichas agotadas del bosque |
| EVE07 | Libros ordenados | Reponer hasta dos fichas agotadas de estantería |
| EVE08 | Rastro de polvo | Mostrar una ficha aleatoria de mazmorras |
| EVE09 | Brillo fugaz | Mostrar dos fichas aleatorias del exterior |
| EVE10 | Chispa azul | Cada estudiante activo recupera una magia |
| EVE11 | Banquete | Cada estudiante activo del castillo recupera dos corazones |
| EVE12 | Aire fresco | Cada estudiante activo del exterior recupera un corazón |
| EVE13 | Cerraduras flojas | Desbloquear un cierre ordinario al azar |
| EVE14 | Campanadas | Actividades de sala disponibles de nuevo hoy para todos |
| EVE15 | Trampilla | Un estudiante activo al azar viaja al embarcadero |
| EVE16 | Armaduras inquietas | Aparece una armadura en la galería |
| EVE17 | Arañas sueltas | Aparecen dos arañas comunes en el bosque |
| EVE18 | Visita incómoda | Aparece un troll en mazmorras |
| EVE19 | Ratas de biblioteca | Aparecen dos ratas en biblioteca |
| EVE20 | Sueño profundo | Las criaturas comunes pierden su próxima activación |
| EVE21 | Niebla | Restar uno a alcances ofensivos, mínimo uno |
| EVE22 | Noche estrellada | Mostrar una ficha de la torre |
| EVE23 | Pasillo libre | Conecta enfermería y patio exterior por un paso |
| EVE24 | Exploradores | La primera exploración del equipo concede un robo mágico adicional |
| EVE25 | Trampa de tinta | El siguiente jugador que explore pierde un corazón tras resolver su ficha |
| EVE26 | Luz de luna | Mostrar una ficha aleatoria de cada sector del bosque |
| EVE27 | Eco mágico | El primer hechizo de cada estudiante cuesta uno menos, mínimo uno |
| EVE28 | Sed de magia | Cada estudiante activo gira un punto disponible |
| EVE29 | Huida rápida | El primer estudiante que derrote una criatura gana tres pasos ese turno |
| EVE30 | Nueva pista | Mostrar una ficha al azar del castillo |

## 7. Economía de exploración

**Prueba.** La cuadrícula determina 64 lugares físicos. Para igualar lugares y robos, cada ficha doble requiere una vacía y cada triple requiere dos vacías. Si a, b y c son las cantidades de simples, dobles y triples, las vacías son b + 2c. Elegimos 36 simples, 8 dobles y 4 triples. Se obtienen 16 vacías, 64 fichas y 36 + 16 + 12 = 64 robos. Esto deja un 25 % de vacío. Sin reposición inicial ni cartas de salida, salvo Expelliarmus. Las tres especiales de dementores amplían el mazo a 67 sin cambiar el mapa.

| Estudiantes | Turnos potenciales en cinco días | Máximo de búsquedas sin reposición | Media de robos por esas búsquedas aleatorias |
|---|---|---|---|
| 1 | 20 | 20 | 20 |
| 2 | 40 | 40 | 40 |
| 3 | 60 | 60 | 60 |
| 4 | 80 | 64 | 64 |
| 5 | 100 | 64 | 64 |
| 6 | 120 | 64 | 64 |

Son techos si se dedicase cada interacción a explorar y no hubiese bajas, sin incluir botín. El movimiento, las miradas, el rastreo y el descanso cambian el resultado real. Cada ficha tiene una esperanza inicial de una carta. La igualdad inicial no reserva cartas para cada localización. Botín, reposiciones y premios adelantan el reciclado. Registrar los robos frustrados y si las vacías desaniman a los niños.

**Tres pruebas prioritarias**

1. El dragón tarda de uno a ocho robos de criatura y una media de 4,5. En solitario, ocho rastreos dejan como mucho doce turnos para las demás necesidades. Registrar si se pasa demasiado tiempo buscando en lugar de equipándose.
2. Con tres Patronum en 67 cartas, la probabilidad antes de reciclar y sin reordenar se calcula como 1 − C(64,k)/C(67,k). Para 16 robos es del 56,5 %. Debe poder ganarse sin robarlo.
3. En las arañas, medir la primera entrada en el castillo, cuántos turnos reales de defensa tuvo cada estudiante y los bloqueos en los accesos. Si bloquear domina la partida, probar que las arañas avancen después de derribar a su objetivo.

Comparar solitario, tres y seis jugadores con las mismas semillas. Medir victorias, tiempo de espera al caer, eventos sin objetivo, copias perdidas y número de usos por carta. Ninguna cifra constituye una prueba de equilibrio.

## 8. Contrato de implementación

**Prueba.** HTML, CSS y JavaScript en módulos. Un dispositivo compartido, sin cuentas, APIs externas ni conexión durante la partida. Incluir los datos en el paquete local. Si se usa fetch, explicar cómo servir desde localhost. Interfaz táctil, sin depender de pasar el ratón. Visualización cenital provisional con zoom, desplazamiento y botón de centrar. Mostrar objetivo y reloj arriba, tablero central y bajo él movimiento restante, interacción, vida y cartas de magia que giran al gastarlas. Panel plegable para secundaria, efectos y registro. Al tocar un destino mostrar ruta, coste y motivo si está bloqueado. Confirmar fin de turno si queda interacción. Evitar ventanas largas durante el turno de criaturas.

### Motor

- Separar interfaz, estado serializable, reglas puras, búsqueda de caminos, barajas y persistencia. Los catálogos JSON usan identificadores estables y texto de reglas en español. Programar los efectos mediante funciones indexadas por id, sin evaluar texto. Reservar claves distintas para cada instancia de carta o ficha.
- Estado mínimo con version, seed, rngState, ronda, dia, fase, asiento, subfase, movimiento, interaccion, jugadores, criaturas, sectores, pasos, fichas, barajas ordenadas y descartes, misión, progreso, secundaria, historial de secundarias, efectos, reacciones pendientes, registro y resultado. Guardar también cartas conocidas, activaciones por día, orden de aparición y efectos de un solo uso.
- Acciones del motor mediante pares de tipo y parámetros. Validar actor, fase, alcance, objetivo, pago y ocupación antes de modificar nada. Función aplicar(estado, acción) con salida de nuevo estado y hechos públicos. Una acción inválida devuelve el estado intacto. Procesar hechos una sola vez. Las decisiones de descarte y reacción suspenden la cola hasta que la persona elija.
- Flujo de preparación, apertura de ronda, inicio de turno, movimiento y acciones alternables, cierre de turno, criaturas, cierre de ronda, cambio de día y resultado. Avanzar rondas vacías automáticamente sin omitir enemigos ni plazos. Pantalla de relevo para el siguiente estudiante. En la primera partida enseñar movimiento, exploración, gasto de magia y reacción justo cuando se necesiten.
- Guardado local tras cada acción confirmada y manual en ranuras. Exportar e importar JSON con control de versión, referencias, coordenadas y límites. No sustituir un guardado válido si la importación falla. Reanudar una reacción o elección sin repetir robos, tiradas o acontecimientos. Usar PRNG con semilla y Fisher–Yates. Registrar tiradas y cambios.
- Modo de prueba separado. Fijar aventura y semilla, revelar puntos, alterar recursos, colocar piezas, forzar eventos, cartas y fase, exportar registro y volver al estado anterior. En modo normal una misión aleatoria, sin mostrar los secretos de las barajas.
- Dependencias. Cierres aceptan llave, llave maestra o Alohomora. El paso secreto admite interacción o Revelio. El muro exige Bombarda, pero existe rodeo. La curación admite descanso, cartas o enfermería. Rastrear funciona aunque no queden fichas. Ninguna secundaria ni acontecimiento consulta la identidad de la aventura. La misión escucha los hechos generales y solo aplica reglas propias a sus marcadores y protagonistas.

## 9. Pruebas que debe superar la aplicación

| Caso | Resultado exigido |
|---|---|
| 6 participantes sin nombre y misma casa | Seis posiciones libres junto al Gran Comedor y la habilidad de su casa |
| Dado 3, caminar 3, abrir con magia, explorar y caminar 4 | Cero pasos y cero interacciones, dos puntos de magia gastados |
| Intentar explorar en diagonal | Rechazo sin consumo |
| Segunda interacción o descanso tras registrar | Rechazo sin consumo |
| Entregar poción a aliado adyacente con cuatro objetos | Decide qué conservar, sin duplicados de instancia |
| Segundo Alohomora | La copia se aparta y se roba otra carta en su lugar |
| Gastar cuatro magias en cuatro impactos básicos | Cuatro daños sin dado contra blanco sin defensa |
| Armadura reduce a cero | No baja su vida y se devuelve la magia |
| Alumno fuera de turno con Protego | Puede responder antes de recibir daño |
| Caída durante la tarde | Vuelve por la noche en la enfermería, con media vida |
| Todos caen | Las criaturas siguen actuando, no se bloquea el reloj y vuelven en la ronda siguiente |
| 64 búsquedas sin recompensas, eventos ni reciclado | 64 intentos de robo y ningún punto repuesto; los repuestos de hechizos repetidos no cuentan |
| Mazo y descarte vacíos | Registrar robo omitido sin bloquear |
| Misma semilla y acciones tras guardar | Misma próxima tirada, carta y estado |
| Dragón en posición 8 | Siete robos ordinarios y aparición en el octavo |
| Dragón vivo tras última activación del día 5 | Derrota |
| Dementores o espejo sin resolver tras la última activación del día 7 | Derrota; el día 6, la partida sigue |
| Dementores antes de su despliegue | No hay victoria anticipada |
| Último dementor derrotado sin Patronum | Victoria igual que con expulsión |
| Araña común atraviesa la entrada | Continúa la partida |
| Araña marcada pisa y=17 | Derrota inmediata incluso sin estudiantes activos |
| Tres fragmentos y activación en torre | Victoria sin depender de carta concreta |
| Cambiar una secundaria al amanecer | No reaparece y no permite un segundo cambio |
| Misma secuencia de acontecimientos con distintas aventuras | Todos se interpretan con las mismas reglas |
| Cierre nocturno sobre única ruta | Rechazar el cierre y conservar el acceso |
| Restaurar durante una reacción | No repetir el ataque ni ofrecer dos cobros |
| Versión corta y modo fácil | Plazos de 3, 4 y 3 días; en fácil el dragón no está en el mazo y aterriza en los terrenos la tarde del penúltimo día |
| Lumos (1) en pareja; Incendio (3) en pareja | El de 1 se rechaza; el de 3 se paga 2 + 1 |
| Casa Roja ataca dos veces el mismo día; Casa Verde usa Astucia dos veces | El primer ataque hace 1 más; la segunda Astucia se rechaza |
| Explorar el bosque de noche | Rechazo sin Lumos; con Lumos se explora y la casa suma un punto de copa |
| Puerta derrumbada | No se cruza; Reparo la arregla y vuelve a cruzarse |
| Hipogrifo y unicornio | Daño 2 a la criatura cercana visible, cura 1 al compañero y se van al amanecer |
| Anochecer con el dragón encima del mazo | Llegan ⌈N/2⌉ criaturas en lugares sin estudiantes, ninguna es el dragón; con la invasión en marcha no llega ninguna |
| Explorar el escondite de Nico | Nico aparece de la mano y salen lobos; al entrar en el castillo, victoria |
| Tablero clásico con 4 estudiantes | Se valida y avanza un día entero |
| Partida guardada antes de las ampliaciones | Se completa y sigue siendo válida |
  
Antes de fabricar, probar las cinco aventuras con 1, 3 y 6 jugadores. Registrar también cuándo un niño necesita ayuda para comprender una decisión. Estas pruebas son criterios de aceptación pendientes de ejecutar sobre la aplicación.

## 10. Ampliaciones (29 de diciembre de 2026)

Se aplican en el motor, la interfaz y las pruebas. Las cifras viven en `data/configuracion.json` y `data/magia.json`, así que se ajustan sin tocar el código.

### Modo, duración y tablero

Se eligen en la pantalla de preparación, a la vista, fuera del modo de prueba.

| Regla | Modo normal | Modo fácil |
|---|---|---|
| Dragón | Barajado entre las primeras 8 criaturas; sale al rastrear o en las mazmorras | Fuera del mazo. Aterriza en los terrenos al empezar la tarde del penúltimo día: 7 rondas para vencerlo |
| Dementores | N+1 | N |
| Arañas de invasión | 2N+2 | 2N |
| Castillo maldito | Todos los candidatos | Se descarta al empezar la mitad de los candidatos sin fragmento de cada grupo |
| Compañero perdido | Plazo normal | Un día más |
| Llegadas al anochecer | Desde el día 1 | Desde el día 2 |

| Día | Normal | Corta |
|---|---|---|
| Días de la partida | 5 | 3 |
| Plazo del dragón | Fin del día 5 | Fin del día 3 |
| Llegada de los dementores / plazo | Noche del día 5 / fin del día 7 | Noche del día 3 / fin del día 4 |
| Invasión de las arañas | Mañana del día 3 | Mañana del día 2 |
| Plazo del castillo maldito | Fin del día 7 | Fin del día 4 |
| Plazo del compañero perdido | Fin del día 5 | Fin del día 3 |

**Tableros.** *El castillo* es el mapa de siempre. *Tablero clásico* tiene 16 salas de 8 × 8 en 4 filas de 4 (las 8 de arriba, fuera; las 8 de abajo, el castillo), con pasos en el centro de cada pared, 4 muebles por sala alrededor del centro y los mismos tipos de paso: dos cerraduras, un paso secreto, un muro agrietado y una puerta nocturna. Las partidas guardadas recuerdan su tablero.

**Contador de días.** La aplicación muestra un calendario con 4 casillas por día, la ronda actual, el día límite y el hito de la aventura (por ejemplo, la llegada del dragón en fácil). En la mesa, una pista de rondas con una ficha.

### Más enemigos

- **Llegadas.** Al empezar la noche, después del acontecimiento, llegan ⌈N/2⌉ criaturas del mazo a lugares elegidos al azar sin estudiantes ni amigos, nunca la enfermería. El dragón se salta: nunca llega así. Mientras haya arañas de la invasión en el tablero no llega ninguna.
- **Deambular.** Una criatura que no detecta a nadie avanza hasta 2 pasos (o menos, si su velocidad es menor) hacia el estudiante más cercano, sin atacar. Ignora a quien lleva la capa.
- **Oleadas.** Dementores N+1 y arañas 2N+2 en modo normal.
- **Mazo mágico.** Para compensar: 4 llaves, 5 Incendio y 3 Desmaius.

### Casas

| Casa | Habilidad | Efecto |
|---|---|---|
| Roja | Valor | El primer ataque de cada día hace 1 de daño más |
| Azul | Ingenio | Al mirar fichas, mira una más |
| Verde | Astucia | Una vez al día, 2 pasos más (acción gratis) |
| Amarilla | Lealtad | Puede dar objetos a un compañero a 2 casillas o menos que vea |

### Exploración y magia

- **Polvo mágico.** Una ficha vacía retirada da 1 de magia o, con la magia llena, 1 corazón.
- **Hechizo en pareja.** Un compañero activo que comparte lado contigo, sin pared entre los dos, paga ⌊coste/2⌋. Los hechizos de coste 1 no se reparten. Si el hechizo se anula, la magia vuelve a los dos.
- **Oscuridad.** En noche y medianoche están a oscuras los sectores 1 a 8; las mazmorras, siempre. A oscuras no se explora, ni se rastrea, ni se usa Accio, salvo con Lumos.
- **MAG28 Lumos.** Hechizo, 4 copias, coste 1, sobre ti: luz hasta el final de tu turno.
- **MAG29 Reparo.** Hechizo, 2 copias, coste 1, alcance 2 con visión: arregla una puerta derrumbada.
- **Troll.** Al cruzar una puerta abierta la derrumba, salvo que eso deje alguna zona sin acceso desde la enfermería. Una puerta derrumbada no la cruza nadie salvo el espectro, que atraviesa las puertas cerradas.

El mazo mágico pasa de 64 a 70 cartas.

### Criaturas amigas

- **EVE31 Hipogrifo amigo** y **EVE32 Unicornio amigo** acompañan hasta el amanecer al estudiante activo con menos corazones. Siguen a su compañero al moverse y al viajar, y se van si cae.
- Actúan al empezar el turno de las criaturas. El hipogrifo hace 2 de daño a la criatura más cercana que vea a 3 casillas o menos; si la derrota, el botín es para su compañero. El unicornio cura 1 corazón a su compañero.
- Ocupan casilla: nadie termina encima de ellos.

### Copa de las casas

Cada casa suma 1 punto por ficha retirada al explorar, el botín de cada criatura que derrota y 2 puntos por secundaria completada. Se muestra con dos o más casas en juego. No decide la victoria.

### AVE05 · El compañero perdido

«Nico se adentró en el bosque y no ha vuelto». Esconder a Nico en un mueble sin candado de los sectores 1 y 2. Cada exploración fallida de un candidato descarta otro al azar; mirar un candidato también descarta o señala. Al quedar uno, señalarlo. Al explorar el escondite, Nico aparece junto al mueble de la mano de quien lo encuentra y salen ⌈N/2⌉ lobos en el Bosque y el Claro. Nico sigue a su guía paso a paso. Si el guía cae o viaja, Nico se queda donde está y hay que volver a cogerlo de la mano (acción gratis, al lado). Victoria en cuanto Nico entra en un sector del castillo. Derrota si al terminar el día del plazo sigue fuera.

### Partidas guardadas

Las partidas anteriores a las ampliaciones se completan al cargarlas: modo y duración normales, tablero del castillo, sin amigos ni copa.

