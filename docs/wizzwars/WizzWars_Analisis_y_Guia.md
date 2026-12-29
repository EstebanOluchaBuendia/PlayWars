# WizzWars: análisis del juego y guía de juego completa

29 dic 2026 · @Esteban Olucha

## Resumen y veredicto

WizzWars funciona como juego familiar cooperativo con la aplicación al lado, pero como juego de mesa puro para 8 años es hoy demasiado largo y tiene demasiados subsistemas. La base es buena: objetivos claros, nadie queda eliminado y explorar da sorpresas. Los problemas son de duración, de recorridos y de carga de reglas, y casi todos se corrigen ajustando cifras.

El análisis parte de la Beta 1.0 del diseño, los catálogos de `data/` y el mapa nuevo con paredes entre casillas. Las cifras de duración son estimaciones: no hay partidas cronometradas con niños.

**Lo que funciona**

- Cooperativo de 1 a 6: se gana o se pierde en equipo y nadie se queda fuera de la partida.
- Cuatro aventuras muy distintas: cazar, defender, resistir y buscar.
- Explorar es una pequeña lotería con premio medio de una carta por mueble.
- La misión secundaria da metas cortas que un niño entiende en una frase.
- Los acontecimientos son mayoritariamente buenos (21 de 30), así que sorprenden sin castigar.
- Caer no elimina: vuelves al amanecer con toda la vida y conservas tus cartas.

**Lo que frena a un jugador de 8 años**

- **Duración.** Una aventura con plazo dura 20 rondas. Con 4 jugadores son 80 turnos de estudiante, más 20 turnos de criaturas.
- **Recorridos.** Entre dos centros de sector hay 23 pasos de media, unos 3,5 turnos. El sector más lejano queda a 50 pasos, casi 8 turnos.
- **Subsistemas.** Magia en cartas que se giran, cuatro huecos de objeto y dos de ayuda, una interacción, acciones gratis, reacciones fuera de turno, efectos con duración y misión secundaria.
- **Criaturas.** Deciden por el camino más corto con desempates fijos. La aplicación lo hace bien; en una mesa sin aplicación provocaría discusiones.
- **Esperas.** Quien cae por la tarde no juega hasta el día siguiente: dos rondas enteras mirando.
- **Dos aventuras no se pueden perder** (dementores y castillo maldito), así que les falta tensión.
- **Nombres con marca de terceros.** Hechizos, lugares y criaturas vienen de una saga conocida. Para publicar un juego físico habría que cambiarlos.

## El juego en cifras

Una partida mueve 64 cartas mágicas, 64 fichas, 17 criaturas generales y un mapa de 681 casillas de suelo. La tabla resume cada componente tal como está en el prototipo.

| Componente | Cantidad | Detalle |
| --- | --- | --- |
| Mazo mágico | 64 cartas, 26 tipos | 20 hechizos (8 tipos), 20 consumibles (5), 9 equipos (5), 11 ayudas (5), 4 mejoras (2) |
| Cartas fuera del mazo | 1 + 3 | Expelliarmus para cada estudiante; 3 Expecto Patronum solo con los dementores |
| Criaturas | 17 cartas, 9 tipos | Más el dragón y los dementores, que solo salen en su aventura |
| Fichas de exploración | 64 | 16 vacías, 36 de una carta, 8 de dos, 4 de tres: 64 robos en total |
| Acontecimientos | 30 | Uno al amanecer y otro al anochecer |
| Lugares | 16 | Una actividad por sector, una vez al día por estudiante |
| Aventuras | 4 | Una al azar por partida |
| Misiones secundarias | 30 | Una activa, compartida por el equipo |
| Mapa | 32 × 32 casillas | 681 de suelo, 16 sectores, 64 muebles con ficha, 20 pasos y 5 límites abiertos |
| Estudiante al empezar | 5 vidas, 4 magias | 4 huecos de objeto, 2 de ayuda, 1 interacción por turno, 1D6 + 3 pasos |

**Ritmo de un día.** Cuatro rondas: mañana, tarde, noche y medianoche. En cada una juega cada estudiante y después las criaturas. Al amanecer se recupera toda la magia y en cada turno se endereza una carta. Un estudiante puede gastar unas 7 magias al día: las 4 del amanecer y una más en cada uno de los 3 turnos siguientes.

**Exploración.** Las 64 fichas dan 64 cartas: una de media por ficha. Una de cada cuatro está vacía. Sin reponer, con 4 o más jugadores las fichas se agotan antes del quinto día si el equipo explora sin parar.

## Hechizos y objetos

El mazo tiene buenas herramientas de apoyo, pero sus hechizos de daño no premian gastar más magia y sobran aperturas. Incendio y Bombarda hacen lo mismo que Expelliarmus repetido, y hay 12 cartas para abrir solo 8 cierres.

### Hechizos

Un hechizo se aprende al robarlo y se queda para siempre; lanzarlo cuesta magia. Si ya lo conoces, la copia se pierde sin compensación.

| Hechizo | Copias | Coste | Alcance | Efecto | Valoración |
| --- | --- | --- | --- | --- | --- |
| Expelliarmus | Inicial | 1 | 4 | 1 daño | La base: 1 daño por magia. Fácil de entender. |
| Incendio | 3 | 3 | 4 | 3 daños | Mismo rendimiento que tres Expelliarmus. Solo gana contra la armadura y con la varita. Un niño no ve la mejora. |
| Bombarda | 1 | 4 | 4 | 4 daños o abre el muro agrietado | Igual rendimiento que Expelliarmus. Su valor real es abrir el muro, que tiene rodeo. |
| Desmaius | 2 | 3 | 3 | 2 daños y la criatura pierde su próxima activación | Buen control: salva a un compañero. Bien pagado. |
| Depulso | 2 | 1 | 3 | Empuja 2 pasos | Baratísimo y muy fuerte contra las arañas de la invasión, que avanzan 3. Texto difícil («línea ortogonal»). |
| Protego | 3 | 1 | Propio | Reacción: evita 2 daños | Enseña a guardar magia. Exige atención fuera del turno. |
| Alohomora | 4 | 2 | 1 | Abre una cerradura | Compite con 7 llaves. Una vez aprendido sirve siempre, pero hay pocos cierres. |
| Accio | 2 | 2 | 4 | Explora a distancia con la interacción | Útil para muebles en sitios incómodos. Poco vistoso. |
| Revelio | 3 | 1 | 4 | Mira 2 fichas o revela el paso secreto | Muy bueno para mirar. Solo hay un paso secreto. |
| Expecto Patronum | 3 (solo dementores) | 2 | 5 | Expulsa un dementor sin botín | Claro y emocionante. No hace falta para ganar. |

### Objetos, ayudas y mejoras

Los objetos ocupan los 4 huecos; las ayudas, los 2 suyos y se gastan al usarlas; las mejoras se aplican al momento.

| Carta | Tipo | Copias | Efecto | Valoración |
| --- | --- | --- | --- | --- |
| Llave | Consumible | 7 | Abre una cerradura | Demasiadas: 7 llaves para 8 cierres, y hay otras 5 formas de abrir. Muchas acaban siendo robos muertos. |
| Poción curativa | Consumible | 4 | 2 vidas a ti o a quien esté a tu lado | Clara y cooperativa. |
| Poción azul | Consumible | 4 | 2 magias a ti o a quien esté a tu lado | Clara y cooperativa. |
| Chocolate | Consumible | 3 | 1 vida y 1 magia | Sencilla. |
| Traslador | Consumible | 2 | Viaja a un sector que ya visitaste | Muy valioso con el mapa nuevo, que es grande. |
| Escoba | Equipo | 2 | +2 al movimiento | La mejor carta para un mapa de 23 pasos de media entre centros. |
| Varita de roble | Equipo | 2 | +1 al primer daño del turno | Hace que Expelliarmus valga 2. Buena, fácil de olvidar. |
| Capa | Equipo | 2 | No te eligen las criaturas a más de 2 pasos | La más difícil de explicar a un niño. |
| Llave maestra | Equipo | 1 | Abre una cerradura por turno | Redundante con las llaves. |
| Escudo | Equipo | 2 | −1 al primer daño de cada ronda | Buena y automática. |
| Fantasma | Ayuda | 3 | Mira 3 fichas cualesquiera | Muy buena para planificar. |
| Lechuza | Ayuda | 2 | Envía un objeto a cualquier aliado | Cooperativa; repite la actividad de la lechucería. |
| Curandera | Ayuda | 2 | Recupera toda tu vida | Fuerte y clara. |
| Guía | Ayuda | 2 | +4 pasos | Muy valiosa con el mapa grande. |
| Profesor | Ayuda | 2 | Recupera toda tu magia | Fuerte y clara. |
| Reserva mágica | Mejora | 2 | +1 magia máxima | Progreso visible: gusta a los niños. |
| Corazón extra | Mejora | 2 | +1 vida máxima | Progreso visible: gusta a los niños. |

### Lo que dice el conjunto

- **Abrir sobra.** Hay 12 cartas de apertura (7 llaves, 4 Alohomora y la llave maestra) más el mago oscuro y un acontecimiento. Solo existen 2 puertas cerradas y 6 cofres cerrados.
- **Curar sobra.** Hay 11 cartas de curación más descanso, enfermería, invernaderos, Gran Comedor y 3 acontecimientos. Está bien para niños, pero quita peso a la gestión de la vida.
- **Atacar escasea.** Solo 6 cartas hacen más daño que Expelliarmus, y ninguna es más eficiente. Contra el dragón (8 vidas) todo se reduce a gastar magia.
- **Moverse vale mucho.** Escoba, Guía y Traslador son las cartas que más cambian una partida con el mapa actual.
- **Las copias perdidas frustran.** Robar un hechizo repetido y perderlo es la experiencia más injusta para un niño.

## Mapa y sitios explorables

El mapa tiene 64 sitios explorables bien repartidos, pero es grande para el movimiento: cruzarlo de punta a punta cuesta dos días de turnos. Con 1D6 + 3 se avanzan 6,5 pasos de media por turno.

### Sectores

Distancias medidas desde el centro del Gran Comedor, donde se empieza, con las puertas como al principio de la partida. Entre paréntesis, la distancia con la cerradura de la biblioteca abierta.

| Sector | Suelo (casillas) | Muebles con ficha | Pasos desde el Gran Comedor | Turnos aprox. |
| --- | --- | --- | --- | --- |
| 1 · Bosque Prohibido | 59 | 5: 2 troncos, 1 roca, 2 arbustos | 28 | 4,3 |
| 2 · Claro del bosque | 59 | 3: 1 tronco, 2 escondites (uno en la cabaña) | 21 | 3,2 |
| 3 · Lago Negro | 31 | 3: 1 roca, 1 escondite, 1 escondite cerrado | 17 | 2,6 |
| 4 · Embarcadero | 37 | 3: 1 roca, 2 escondites | 28 | 4,3 |
| 5 · Invernaderos | 36 | 4: 1 tronco, 1 roca, 2 escondites | 20 | 3,1 |
| 6 · Terrenos | 74 | 4: 1 roca, 2 escondites, 1 escondite cerrado | 11 | 1,7 |
| 7 · Patio exterior | 60 | 3: 1 tronco, 2 escondites | 12 | 1,8 |
| 8 · Lechucería | 35 | 3: 1 roca, 2 escondites | 20 | 3,1 |
| 9 · Biblioteca | 38 | 10: 7 estanterías, 3 armarios | 31 (9) | 4,8 (1,4) |
| 10 · Gran Comedor | 63 | 2: 1 cofre, 1 cofre cerrado | 0 | 0 |
| 11 · Enfermería | 35 | 4: 1 estantería, 2 armarios, 1 cofre | 17 | 2,6 |
| 12 · Encantamientos | 35 | 5: 2 estanterías, 1 armario, 2 cofres | 10 | 1,5 |
| 13 · Mazmorras | 24 | 4: 1 armario, 2 cofres, 1 cofre cerrado | 31 (17) | 4,8 (2,6) |
| 14 · Sala de los Menesteres | 19 | 5: 1 armario, 3 cofres, 1 cofre cerrado | 24 (16) | 3,7 (2,5) |
| 15 · Torre de Astronomía | 33 | 3: 1 estantería, 1 armario, 1 cofre | 22 | 3,4 |
| 16 · Galería de retratos | 43 | 3: 1 armario, 1 cofre, 1 cofre cerrado | 16 | 2,5 |

Fuera hay 28 muebles y dentro del castillo 36. En el exterior, las estanterías se dibujan como troncos, los armarios como rocas y los cofres como escondites.

### Puertas y caminos

- **20 pasos:** 11 puertas abiertas, 4 caminos, 2 puertas cerradas, 1 paso secreto, 1 muro agrietado y 1 puerta nocturna.
- **5 límites sin puerta:** bosque–claro, claro–lago, lago–embarcadero, lago–patio y terrenos–patio.
- **4 entradas al castillo:** invernaderos–biblioteca, terrenos–Gran Comedor, patio–encantamientos y lechucería–enfermería.
- **Ningún cierre deja nada inaccesible:** todo tiene rodeo, aunque largo. La biblioteca está a 31 pasos con la cerradura cerrada y a 9 con ella abierta.

### Valoración

- **Reparto lógico y legible.** La biblioteca concentra libros, el comedor dos cofres, la enfermería armarios y la sala de los menesteres cofres escondidos. Un niño puede adivinar qué hay en cada sitio.
- **Distancias largas.** La media entre centros es de 23 pasos (3,5 turnos) y la máxima, de 50 pasos (casi 8 turnos). En la aventura del dragón, con 20 turnos por estudiante, viajar se come gran parte del tiempo.
- **El agua y las mesas** dan personalidad y crean rodeos sin tapar la vista. Son fáciles de entender.
- **Las fichas ocultas no se distinguen por tipo de mueble.** Explorar una estantería o un cofre da el mismo premio medio, así que el tipo solo importa para algunas misiones secundarias y para los cofres cerrados.
- **Las fichas vacías (25 %)** pueden desanimar si salen dos seguidas. El diseño ya pide medirlo.

## Criaturas y combate

Las criaturas están bien escalonadas, de la rata al troll, y el combate es sencillo: el daño se aplica sin dados. Lo complicado es cómo deciden a quién persiguen y por dónde.

| Criatura | Copias | Vida | Daño | Alcance | Pasos | Detecta | Botín | Golpes para tumbar a un estudiante (5 vidas) | Rasgo |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Rata | 3 | 1 | 1 | 1 | 3 | Vista a 4 | 1 | 5 | — |
| Araña | 3 | 3 | 2 | 1 | 3 | Vista a 5 | 1 | 3 | — |
| Duendecillo | 2 | 2 | 1 | 2 | 4 | Vista a 6 | 1 | 5 | Solo acierta con 3+ en el dado |
| Armadura | 2 | 4 | 2 | 1 | 2 | Vista a 5 | 2 | 3 | Con 5+ reduce 1 cada impacto |
| Lobo | 2 | 3 | 2 | 1 | 5 | Vista a 7 | 1 | 3 | — |
| Planta | 1 | 2 | 1 | 2 | 0 | Vista a 2 | 1 | 5 | Inmóvil |
| Troll | 1 | 6 | 3 | 1 | 2 | Persigue | 2 | 2 | Actúa sin ver |
| Mago oscuro | 1 | 4 | 2 | 3 | 3 | Vista a 7 | 2 | 3 | Abre cerraduras al pasar |
| Espectro | 1 | 3 | 1 | 2 | 3 | Vista a 6 | 1 | 5 | Cruza puertas cerradas |
| Dragón | Solo su aventura | 8 | 3 | 3 | 3 | Persigue | 3 | 2 | Aparece donde se roba |
| Dementor | Solo su aventura | 4 | 2 | 1 | 2 | Persigue | 1 | 3 | Vulnerable a Expecto Patronum |

### Cómo funciona

- **Ataque de los estudiantes:** pagar magia, tener alcance y ver al objetivo. Sin dados ni fallos, salvo la armadura.
- **Activación:** al final de cada ronda, cada criatura elige al estudiante al que llega antes, se mueve y ataca si llega.
- **Botín:** quien derrota a la criatura roba tantas cartas como indica.
- **Aparición:** al empezar salen ⌈N/2⌉ criaturas; después, por rastrear, por la actividad de las mazmorras y por acontecimientos. Explorar nunca hace salir criaturas.

### Valoración

- **Progresión clara.** Rata, araña y lobo enseñan lo básico; troll y dragón son jefes que se ven venir.
- **El troll y el dragón tumban a un estudiante en 2 golpes.** Con el escudo o Protego aguantan uno más. Está bien como amenaza de jefe.
- **Pocas criaturas en juego.** Solo salen por acciones del equipo o por acontecimientos. Un grupo prudente puede pasar días sin combatir, salvo en las aventuras.
- **Excepciones de dado.** Duendecillo y armadura son las únicas que tiran dado. Son divertidas, pero rompen la regla de «el daño no se tira».
- **IA de las criaturas.** Camino más corto con desempate por asiento y orden norte, este, sur, oeste. En la aplicación es transparente porque se ve la ruta prevista. Sin aplicación, un adulto tendría que arbitrar cada movimiento.
- **Rastrear** y la actividad de las mazmorras son las únicas formas de hacer salir criaturas a propósito, y en la aventura del dragón son obligatorias. Pedir a un niño que busque problemas a propósito es poco intuitivo si no se le cuenta por qué.

## Acontecimientos, actividades y misiones secundarias

Los tres sistemas añaden variedad y metas cortas, y casi siempre ayudan al equipo. Su coste es la cantidad de texto que hay que leer y recordar.

### Acontecimientos

Hay dos al día, al amanecer y al anochecer: unos 10 en una partida de 5 días.

| Grupo | Cartas | Efecto para el equipo |
| --- | --- | --- |
| Fichas: reponer o mostrar | Limpieza general, Hallazgo en el bosque, Libros ordenados, Rastro de polvo, Brillo fugaz, Noche estrellada, Luz de luna, Nueva pista | Bueno (8) |
| Recursos | Chispa azul, Banquete, Aire fresco | Bueno (3) |
| Recursos | Sed de magia | Malo (1) |
| Reglas por un tiempo | Cerraduras flojas, Campanadas, Exploradores, Eco mágico, Huida rápida, Sueño profundo, Viento favorable | Bueno (7) |
| Reglas por un tiempo | Niebla, Suelo pegajoso, Trampa de tinta | Malo (3) |
| Atajos | Escaleras caprichosas, Retratos despiertos, Pasillo libre | Bueno (3) |
| Aparecen criaturas | Armaduras inquietas, Arañas sueltas, Visita incómoda, Ratas de biblioteca | Malo (4) |
| Viaje forzoso | Trampilla | Depende (1) |

Son 21 buenos, 8 malos y 1 que depende. Es un reparto amable, adecuado para niños. Los efectos que duran «hasta el final de la segunda ronda contando la actual» son difíciles de recordar sin la aplicación.

### Actividades de los lugares

Cada sector tiene una actividad; cada estudiante puede usar cada una una vez al día, gastando su interacción.

- **Mirar fichas (6):** bosque, claro, lago, terrenos, biblioteca y torre (esta mira acontecimientos). Encantamientos ordena el mazo mágico.
- **Curar (4):** claro, invernaderos, Gran Comedor y enfermería.
- **Viajar (3):** embarcadero al lago, patio al embarcadero y galería a la biblioteca.
- **Especiales (3):** lechucería envía un objeto, mazmorras hace salir una criatura y la sala de los menesteres recupera un consumible.

Las actividades de viaje son valiosas con el mapa grande. La de las mazmorras es una trampa para quien no sepa que sirve para buscar al dragón. Las de mirar fichas abundan, mientras que las que dan cartas no existen: mirar solo prepara la exploración.

### Misiones secundarias

Hay una activa para todo el equipo. Al cumplirla cobra quien hizo la última acción y sale otra.

- **Premios:** 11 dan una carta, 5 dos cartas, 5 dos magias, 5 dos vidas y 4 dejan mirar dos fichas.
- **Objetivos:** explorar en un sitio (11), moverse o entrar en sectores (7), usar actividades (5) y otros (7): abrir, mirar, regalar, rastrear, derrotar, descansar y aprender.
- **Para niños** son de lo mejor del juego: una frase, una meta y un premio inmediato. Algunas piden la noche o la medianoche, lo que obliga a planificar.

## Las cuatro aventuras

La invasión de las arañas es la mejor aventura para niños: tiene un peligro visible, un plazo y una forma clara de perder. Dementores y castillo maldito no se pueden perder, y el dragón depende mucho de la suerte al buscarlo.

| Aventura | Objetivo | Cómo se pierde | Cuándo se decide | Tensión |
| --- | --- | --- | --- | --- |
| El despertar del dragón | Derrotar al dragón (8 vidas, 3 de daño) | Sigue vivo al acabar el día 5 | 20 rondas como máximo | Alta al final; baja mientras se busca |
| La llegada de los dementores | Derrotar o expulsar N + 1 dementores | No se pierde | Llegan la noche del día 5 | Baja hasta el día 5 |
| La invasión de las arañas | Derrotar 2N + 2 arañas marcadas | Una araña marcada entra en el castillo | Salen la mañana del día 3 | Muy alta y visible |
| El castillo maldito | Juntar 3 fragmentos y restaurar el espejo en la torre | No se pierde | Sin plazo | Media: deducción y rodeos |

### El despertar del dragón

- El dragón está entre las 8 primeras cartas de criatura: de media sale en el 4,5.º robo. Hay que provocarlo rastreando o usando las mazmorras.
- Bien: un jefe claro y un plazo que se ve en el reloj.
- Riesgo: si sale tarde, el final es una carrera. Sale donde se robó y persigue, así que lo normal es que llegue él.
- Para niños conviene decirles al principio que rastrear y las mazmorras sirven para encontrarlo.

### La llegada de los dementores

- Cuatro días y medio de preparación libre y después una oleada en el lago.
- Expecto Patronum ayuda, pero no hace falta: con 16 robos hay un 56,5 % de sacar al menos uno.
- Riesgo: sin forma de perder y con mucho tiempo sin amenaza, los niños pueden dispersarse. Es buena como aventura de aprendizaje.

### La invasión de las arañas

- La mañana del día 3 todos salen a los terrenos y aparecen las arañas, alternando bosque y claro.
- Cada araña marcada avanza 3 pasos por ronda hacia la entrada más cercana. Desde el claro llega al Gran Comedor en unas 6 rondas; desde el bosque, a la biblioteca por los invernaderos en unas 8.
- Bien: se ve el peligro, se entiende la derrota y premia colocarse bien. Depulso, que las empuja 2 pasos por 1 magia, brilla aquí.
- Riesgo: con muchos jugadores son muchas arañas (14 con 6 jugadores), lo que alarga la fase de criaturas.

### El castillo maldito

- Hay un fragmento en cada grupo de sectores: norte (1 a 4), jardines (5 a 8) y castillo (9 a 14). Cada exploración fallida en el grupo descarta otro candidato.
- Cada noche se borra una puerta del castillo hasta el amanecer, sin dejar nada aislado.
- Bien: deducción sencilla y un final en la torre con sabor a misión.
- Riesgo: no se puede perder. Las puertas borradas solo alargan los rodeos, que ya son largos.

## Dinámicas, ritmo y equilibrio

El núcleo funciona: moverse, abrir, explorar y robar es un bucle sencillo y con sorpresa. El problema principal es el ritmo. El mapa pide muchos pasos y la partida dura demasiado para un grupo de niños.

### El turno

- Cada turno tiene cuatro partes fáciles de enseñar: enderezar una magia, tirar el dado, moverse y hacer una interacción.
- Repartir los pasos antes y después de actuar da libertad sin complicar. Es una buena decisión de diseño.
- Abrir con llave o hechizo e intercambiar objetos no gastan la interacción. Para un niño es generoso y evita frustraciones.
- Una sola interacción por turno obliga a elegir entre explorar, usar una actividad o descansar. Es la decisión más interesante del turno.

### El día y la magia

- Un día son 4 rondas: mañana, tarde, noche y medianoche. Al amanecer se recupera toda la magia.
- Con 4 magias y una más al empezar cada turno, se pueden gastar hasta 7 magias al día. Da para varios hechizos baratos o uno grande.
- La vida no se recupera sola. Descansar o las pociones son la única curación, y eso hace que el combate tenga consecuencias.
- Hay 2 acontecimientos al día, al amanecer y al anochecer. Bastan para dar variedad sin interrumpir demasiado.

### Movimiento y distancias

- La tirada media es 6,5 pasos. La distancia media entre centros de sector es 23 pasos, así que cruzar el mapa cuesta unos 4 turnos.
- Desde el Gran Comedor hay de 10 a 31 pasos a cualquier sector. La biblioteca y las mazmorras, cerradas al principio, son las más lejanas.
- Para un adulto es un mapa de recorrido. Para un niño, pasar tres turnos andando sin hacer nada es lo que más aburre.

### Caer y volver

- Quien cae se pierde el resto del día. Si cae por la mañana espera 3 rondas mirando.
- Vuelve en la enfermería, lejos de casi todo. Entre esperar y regresar puede pasar dos días sin aportar.
- A los 8 años quedarse fuera es la experiencia más frustrante de un juego. Conviene acortarla.

### Cooperación

- Es cooperativo puro, sin fuego amigo. Se gana o se pierde en grupo, ideal para jugar en familia.
- Pasar objetos sin gastar la interacción anima a ayudarse.
- Riesgo clásico: el jugador con más experiencia decide por todos. Las secundarias y la información oculta de las fichas ayudan poco a evitarlo.
- Nada exige separarse ni juntarse, salvo las arañas. Una regla o una carta que premie actuar en pareja reforzaría la cooperación.

### Número de jugadores

| Jugadores | Criaturas iniciales | Turnos de estudiante en 5 días | Qué pasa |
| --- | --- | --- | --- |
| 1 | 1 | 20 | Muy duro: una sola interacción por ronda para todo el mapa |
| 2 | 1 | 40 | Equilibrado; buena cantidad para aprender |
| 3 o 4 | 2 | 60 a 80 | El punto dulce de la cooperación |
| 5 o 6 | 3 | 100 a 120 | Las 64 fichas se agotan; mucha espera entre turnos |

- Las fichas no escalan con los jugadores. Con 4 o más pueden agotarse antes del final.
- Con 6 jugadores cada uno espera 5 turnos ajenos y la fase de criaturas. Es mucho para un niño.

### Duración

- Estimación, no medida: con 4 jugadores, 20 rondas suman 80 turnos de estudiante. Con un minuto por turno y las criaturas, la partida pasa de 90 minutos.
- Las aventuras sin plazo pueden alargarse más.
- Para niños de 8 años la duración razonable está entre 30 y 60 minutos.

## Adecuación a 8 años

El tema, la cooperación y la exploración encajan muy bien con esta edad. Lo que no encaja todavía es la cantidad de reglas finas, la duración y la gestión de criaturas en una mesa física. Con un adulto que lleve la aplicación, un niño de 8 años puede jugar. Sin él, hoy no.

| Aspecto | Valoración | Por qué |
| --- | --- | --- |
| Tema y fantasía | Muy bueno | Castillo, criaturas y hechizos con nombre conocido enganchan desde el primer minuto |
| Cooperación | Muy bueno | Nadie pierde solo; se celebra en grupo |
| Turno básico | Bueno | Cuatro pasos fáciles: magia, dado, mover, actuar |
| Cálculo | Bueno | Sumas pequeñas: 1D6 + 3, restar vida y magia |
| Lectura | Mejorable | Palabras como «ortogonal», «activación», «reacción» o «interacción» |
| Visión y alcance | Difícil | Las esquinas, los muebles y las puertas cambian lo que se ve |
| Duración | Difícil | Más de 90 minutos con 4 jugadores, según la estimación anterior |
| Criaturas en la mesa | Difícil | Su conducta exige contar rutas y desempatar por asiento |
| Efectos con duración | Mejorable | Recordar qué dura hasta el amanecer o un turno cuesta sin la aplicación |

### Lectura y vocabulario

- Las cartas deben leerse en voz alta sin ayuda. Frases cortas y un verbo al principio: «Haz 3 de daño», «Abre una puerta».
- Cambiar términos técnicos por palabras de casa: «en línea recta» en vez de «ortogonal», «su turno» en vez de «activación», «fuera de tu turno» en vez de «reacción».
- Los iconos del diseño (ojo, huella, puerta, dado, espada, carta) son un gran acierto. Conviene ponerlos en todas las cartas.

### Reglas que más cuestan

- **Visión.** «No se dispara entre esquinas si los dos lados son sólidos» es difícil de comprobar. En la mesa sirve una regla de hilo o regla tensa.
- **Conducta de las criaturas.** Buscar el camino más corto y desempatar en orden norte, este, sur y oeste es trabajo de adulto. La aplicación lo resuelve; en la caja haría falta una versión simple.
- **Copias perdidas.** Robar un hechizo que ya tienes y perderlo sin nada a cambio se siente injusto a esta edad.
- **Rastrear y las mazmorras.** Son la forma de buscar al dragón, pero nada lo indica al jugar.

### Componentes físicos

- Un tablero de 32 × 32 casillas con casillas de 2,5 cm mide 80 cm. No cabe en una mesa de cocina normal. Con 2 cm baja a 64 cm.
- Las paredes finas entre casillas se ven bien en pantalla. En cartón deben ser gruesas y de color claro.
- 64 fichas, 64 cartas de magia y 16 de criatura son manejables. Las fichas necesitan un reverso idéntico.
- Acontecimientos y secundarias viven en la aplicación. Es cómodo, pero la caja no se puede jugar sin móvil o tableta.

### Tiempo de atención

- A los 8 años la atención sostenida en un juego de mesa ronda los 30–45 minutos.
- Las esperas largas (turnos ajenos, fase de criaturas, caer por la mañana) son el mayor riesgo de abandono.
- Un modo corto de 3 días y un movimiento algo mayor resolverían gran parte del problema.

### Nombres y marca

- Expelliarmus, Alohomora, Patronum o la cabaña de Hagrid son de una marca registrada.
- Para uso familiar no hay problema. Para publicar o vender la caja habría que renombrarlos.

## Recomendaciones priorizadas

Son propuestas para decidir. No se ha cambiado ninguna regla del juego. Están ordenadas por impacto en la experiencia de un niño de 8 años y por lo poco que cuesta aplicarlas.

| Prioridad | Propuesta | Problema que resuelve | Coste |
| --- | --- | --- | --- |
| 1 | **Aplicada:** acortar la partida con 1D6 + 4 pasos (se mantienen los 5 días) | Más de 90 minutos y turnos enteros andando | Bajo: dos números |
| 2 | **Aplicada:** volver antes tras caer, en la ronda siguiente y con media vida | Esperar hasta 3 rondas sin jugar | Bajo |
| 3 | **Aplicada:** derrota suave en dementores y castillo maldito, con plazo hasta el final del día 7 | Dos aventuras sin tensión ni forma de perder | Bajo |
| 4 | **Aplicada:** compensar los hechizos repetidos robando otra carta | La copia perdida se siente injusta | Bajo |
| 5 | Hacer más rentables Incendio y Bombarda: coste 2, o 4 y 5 de daño | Expelliarmus repetido es casi tan bueno y mucho más barato | Bajo |
| 6 | Bajar las llaves de 7 a 4, o añadir más cierres | Sobran aperturas y las llaves pierden valor | Bajo |
| 7 | Reescribir las cartas con lenguaje de casa e iconos | Palabras técnicas que un niño no lee solo | Medio |
| 8 | Conducta simple de criaturas para la caja: «va hacia el estudiante más cercano que vea» | La versión física exige calcular rutas | Medio |
| 9 | Pistas sobre rastrear y las mazmorras en la aventura del dragón | Nadie sabe cómo encontrarlo | Bajo |
| 10 | Modo aprendiz: sin acontecimientos malos ni secundarias | Primera partida con demasiadas cosas a la vez | Bajo |
| 11 | Algo que premie actuar en pareja | El grupo se dispersa y uno decide por todos | Medio |
| 12 | Renombrar los términos de marca registrada | Solo si se publica la caja | Medio |

### Por dónde empezar

- Las propuestas 1 a 4 se prueban en una tarde y cambian más la experiencia que todo lo demás junto.
- La 5 y la 6 son ajustes de cifras del mazo. Conviene probarlas después, cuando la duración ya esté bien.
- La 7 y la 8 solo hacen falta para la caja física. La aplicación ya resuelve las criaturas.

### Cómo comprobarlo

- Jugar tres partidas con niños de 8 a 10 años y apuntar la duración y los momentos de aburrimiento.
- Medir cuántos turnos pasa cada jugador solo andando.
- Preguntar al final qué carta les gustó más y cuál no entendieron.

## Cambios aplicados y nuevas propuestas

Las secciones anteriores analizan la versión previa al 29 de diciembre de 2026. Sus cifras de movimiento, espera, derrota y número de criaturas describen esa versión. Esta sección recoge lo que ya ha cambiado, los puntos flacos que quedan y las propuestas, con las que ya están aplicadas marcadas.

### Cambios aplicados (29 de diciembre de 2026)

| Cambio | Antes | Ahora | Efecto esperado |
| --- | --- | --- | --- |
| Movimiento | 1D6 + 3 (6,5 de media) | 1D6 + 4 (7,5 de media) | Cruzar entre lugares cuesta unos 3 turnos en vez de 4 |
| Caer y volver | Fuera hasta el amanecer y vuelta con toda la vida | Vuelta al empezar la ronda siguiente, con media vida | Nadie pasa más de una ronda sin jugar |
| Dementores y castillo maldito | Sin forma de perder | Se pierde al acabar el día 7 sin resolver | Las dos aventuras tienen tensión al final |
| Hechizo repetido | La copia se perdía sin nada a cambio | La copia se aparta y se roba otra carta | Robar ya no castiga la mala suerte |

Están en el motor, en la interfaz, en las reglas (`WizzWars_Beta_1.0.md`) y en la guía de abajo. Las pruebas automáticas pasan, incluida una nueva para el plazo del día 7.

### Ampliaciones aplicadas (29 de diciembre de 2026)

| Ampliación | Qué hace | Por qué |
| --- | --- | --- |
| Modo normal y modo fácil | En fácil, el dragón no está en el mazo: aterriza en los Terrenos la tarde del penúltimo día y quedan 7 rondas para vencerlo. Las demás aventuras se suavizan un poco | Sin rastrear, el dragón casi nunca salía; el modo fácil garantiza el combate final |
| Versión corta | 3 días con todos los plazos ajustados | Partidas de media hora |
| Tablero clásico | 16 salas iguales de 8 × 8 | Aprender sin pelearse con el mapa |
| Más enemigos | Al anochecer llegan criaturas (una por cada dos estudiantes, nunca el dragón); las criaturas que no ven a nadie deambulan 2 pasos hacia el estudiante más cercano; más dementores y arañas en modo normal | Salían pocos enemigos y muchos se quedaban quietos toda la partida |
| Habilidades de casa | Roja, Valor; Azul, Ingenio; Verde, Astucia; Amarilla, Lealtad | Elegir casa ya importa |
| Ficha vacía con premio | 1 de magia, o 1 corazón con la magia llena | Las fichas vacías ya no desaniman |
| Hechizo en pareja | Un compañero a tu lado paga la mitad, redondeando hacia abajo | Premia moverse juntos |
| Oscuridad y Lumos | De noche, fuera está a oscuras; las Mazmorras, siempre. Sin Lumos no se explora ni se rastrea | La noche cambia la forma de jugar |
| Reparo y troll | El troll derriba puertas abiertas; Reparo las arregla | Da al troll un papel distinto |
| Criaturas amigas | Hipogrifo (ataca) y unicornio (cura), por acontecimiento, hasta el amanecer | Momentos de alivio |
| Copa de las casas | Puntos por explorar, vencer y completar secundarias | Pique amistoso sin romper la cooperación |
| Quinta aventura | El compañero perdido: encontrar a Nico y llevarlo al castillo | La aventura más cooperativa |
| Contador de días | Calendario en la aplicación, con el día límite y los hitos marcados; en la mesa, una pista con una ficha | Saber cuánto queda |

El mazo mágico pasa de 64 a 70 cartas: 4 Lumos y 2 Reparo nuevos, y se ajustan las copias de Llave (4), Incendio (5) y Desmaius (3). Hay dos acontecimientos nuevos, uno por cada amigo. Las pruebas automáticas pasan (48), y se han jugado más de 16.000 acciones al azar en todas las combinaciones de modo, duración, tablero, aventura y casa sin ningún error.

### Qué vigilar con las ampliaciones

1. **Dificultad del modo normal.** Con llegadas, deambular y más dementores y arañas, la presión es bastante mayor. Si un grupo de niños pierde siempre, el modo fácil es la respuesta. Si aun así es duro, la llegada del anochecer podría empezar el día 2 también en normal.
2. **Invasión en la versión corta.** Las arañas salen el día 2 y pueden alcanzar el castillo ese mismo día. Hay que ver si da tiempo a reaccionar.
3. **Lumos.** Hay 4 copias en 70 cartas. Si se juega mucho de noche fuera y no sale, la noche se queda en blanco. Se puede subir a 5.
4. **Nico y los viajes.** Si su guía usa un viaje (Embarcadero, Patio, traslador), Nico se queda atrás. Es intencionado, pero conviene explicarlo.

### Puntos flacos que quedan o aparecen

1. **Posible bucle de caídas en la Enfermería.** Se vuelve con 3 corazones y el troll y el dragón hacen 3 de daño. Un perseguidor junto a la Enfermería podría tumbar al mismo estudiante varias veces. Lo suaviza que vuelves antes del turno de las criaturas y que la Enfermería cura del todo una vez al día. La segunda caída del mismo día queda sin esa ayuda. Hay que vigilarlo en partidas reales.
2. **Caer cuesta poco.** Con la vuelta rápida y la curación de la Enfermería, a algunos niños puede dejar de importarles el combate. Si pasa, la Enfermería podría curar 3 corazones en vez de todos.
3. **La secundaria «Pasos rápidos» es casi automática.** Pide gastar 7 pasos en un turno, y con 1D6 + 4 se consigue con 3 o más en el dado: 4 de cada 6 tiradas. Conviene subirla a 8 o 9 pasos.
4. **La escoba y «Viento favorable» pesan más.** Con ellas, la media sube a 9,5 pasos. No es grave, pero conviene medirlo.
5. **El documento de reglas describe el mapa antiguo.** La sección 2 habla de sectores de 8 × 8, coordenadas de cerraduras como (8,20) y la entrada al castillo en y = 17. El mapa actual es otro. También están desfasadas la prueba «Araña marcada pisa y=17» y la regla de las filas 9 a 15 de las arañas.
6. **Protego solo te protege a ti.** En un juego cooperativo es raro no poder cubrir a un compañero.
7. **«Retratos despiertos» repite lo que ya hace la Galería.** Las dos unen la Galería y la Biblioteca.
8. **Los plazos nuevos pueden quedar largos.** En dementores hay 10 rondas entre la llegada y el final del día 7. En el castillo maldito, 28 rondas en total. Con más movimiento quizá baste con 6 días.
9. ~~**La casa no hace nada.**~~ Resuelto: cada casa tiene ya su habilidad.

### Propuestas de mejora

| Propuesta | Qué resuelve | Coste |
| --- | --- | --- |
| Al volver, las criaturas no te eligen hasta acabar tu siguiente turno | El bucle de caídas | Bajo |
| «Pasos rápidos» pide 8 pasos | Secundaria demasiado fácil | Muy bajo |
| Protego puede usarse sobre un compañero a 3 casillas o menos | Más jugadas de equipo | Bajo |
| Cambiar «Retratos despiertos» por otro atajo, por ejemplo Claro y Patio | Acontecimiento repetido | Muy bajo |
| Ficha vacía con premio menor: 1 de magia o mirar otra ficha | Las fichas vacías desaniman a los niños | **Aplicada** (1 de magia o 1 corazón) |
| Hechizo en pareja: dos estudiantes juntos pagan entre los dos un hechizo | Premia moverse en pareja | **Aplicada** |
| Contador físico de días y rondas en el tablero | Saber cuánto queda sin mirar el móvil | **Aplicada** (y calendario en la aplicación) |
| Fichas de reloj para efectos que duran | Recordar qué termina y cuándo | Bajo |
| Carta de ayuda con el turno resumido para cada jugador | Menos preguntas durante la partida | Bajo |
| Variante corta de 3 días con plazos ajustados | Partidas de 30 minutos | **Aplicada** |

### Propuestas de ampliación

- **Habilidades de casa** (**aplicada**). Una por casa, pequeña y fácil de recordar:
  - Roja: el primer ataque del día hace 1 de daño más.
  - Azul: al mirar fichas, mira una más.
  - Verde: una vez al día, 2 pasos más.
  - Amarilla: puede pasar objetos a 2 casillas.
- **Quinta aventura: el rescate** (**aplicada**, «El compañero perdido»). Un compañero perdido en el bosque que hay que escoltar hasta el castillo. Se mueve con quien está a su lado y no puede quedarse solo. Es la aventura más cooperativa posible.
- **Oscuridad y Lumos** (**aplicada**). El diseño ya los reserva. De noche, algunos sectores quedan a oscuras: no se puede explorar ni rastrear sin luz.
- **Reparo y deterioro** (**aplicada**). El troll rompe puertas y Reparo las arregla. Le da al troll un papel distinto.
- **Criaturas amigas** (**aplicada**: hipogrifo y unicornio, hasta el amanecer). Aparecen por un acontecimiento y ayudan.
- **Copa de las casas** (**aplicada**). Cada casa suma puntos al explorar o vencer criaturas, pero la victoria sigue siendo de todos. Da un pequeño reto sin romper la cooperación.
- **Salas comunes.** Ya previstas en el diseño como punto de partida de cada casa.
- **Mapas alternativos** (**aplicada** con el tablero clásico). Con el formato actual del plano se pueden crear otros escenarios, como un tren, una aldea o un barco.

Algunas ideas chocan con decisiones del diseño actual. La Beta 1.0 excluye mascotas, campaña y progreso entre partidas, así que no se proponen aquí. Las marcadas como aplicadas están en el juego desde el 29 de diciembre de 2026; las demás siguen pendientes.


## GUÍA DE JUEGO COMPLETA

Esta guía es para jugar. Explica las reglas vigentes a 29 de diciembre de 2026: los cuatro cambios y todas las ampliaciones de ese día. Está pensada para familias y jugadores desde 8 años. Un adulto puede leerla en voz alta antes de la primera partida.

### De qué va WizzWars

Sois estudiantes de magia en un castillo lleno de secretos. Cada partida tiene una aventura distinta: un dragón, unos dementores, una invasión de arañas, una maldición o un compañero perdido en el bosque. Jugáis todos juntos. Si cumplís la aventura, ganáis todos. Si fracasáis, perdéis todos.

- Jugadores: de 1 a 6.
- Edad: desde 8 años.
- Duración: 5 días de juego de 4 rondas cada uno, o 3 días en la versión corta.

### Qué hay en la caja y qué hace la aplicación

- **Tablero:** el castillo y sus terrenos, divididos en 16 lugares. Hay un segundo tablero, el clásico, más fácil de leer.
- **Contador de días:** una fila con una casilla por ronda (4 por día) y una ficha que avanza. El último día lleva una marca roja.
- **Fichas de búsqueda:** 64 fichas boca abajo, una en cada mueble.
- **Mazo mágico:** 70 cartas de hechizos, objetos, ayudas y mejoras.
- **Mazo de criaturas:** 16 cartas.
- **Un dado de seis caras.**
- **La aplicación:** elige la aventura, lleva el reloj y el calendario, cuenta los acontecimientos y propone misiones secundarias. También mueve a las criaturas y a los amigos, y suma la copa de las casas.

### Preparar la partida

1. Cada jugador escribe su nombre y elige una casa. Podéis repetir casa. Cada casa tiene una habilidad (mira «Las casas»).
2. Elegid cómo jugar:
   - **Modo:** *Normal* o *Fácil* (mira «Modo normal y modo fácil»).
   - **Duración:** *Normal* (5 días) o *Corta* (3 días, para partidas de media hora).
   - **Tablero:** *El castillo* o *Tablero clásico*.
3. La aplicación elige una aventura al azar. Leed juntos el objetivo, cómo se pierde y el plazo.
4. Barajad las fichas y poned una boca abajo en cada mueble.
5. Barajad el mazo mágico y el de criaturas.
6. Cada estudiante empieza en el Gran Comedor con 5 corazones, 4 puntos de magia y el hechizo Expelliarmus.
7. Colocad las primeras criaturas: una por cada dos jugadores, redondeando hacia arriba. La primera va al Bosque, la segunda a las Mazmorras y la tercera al Lago.
8. Poned la ficha del contador en la mañana del día 1.

### Modo normal y modo fácil

| | Modo normal | Modo fácil |
| --- | --- | --- |
| El dragón | Hay que buscarlo: está escondido en el mazo de criaturas y sale al rastrear o en las Mazmorras | No está en el mazo. Aterriza solo en los Terrenos **la tarde del penúltimo día** (día 4, o día 2 en la versión corta). Quedan 7 rondas para vencerlo |
| Dementores | Uno por estudiante, más uno | Uno por estudiante |
| Arañas de la invasión | Dos por estudiante, más dos | Dos por estudiante |
| Castillo maldito | Todos los lugares pueden esconder el espejo | La mitad de los lugares sin trozo se descartan desde el principio |
| Compañero perdido | Plazo normal | Un día más de plazo |
| Criaturas que llegan al anochecer | Desde el día 1 | Desde el día 2 |

Para aprender, jugad en fácil, versión corta y tablero clásico.

### Las casas

Cada casa tiene una habilidad pequeña, siempre activa:

| Casa | Habilidad | Qué hace |
| --- | --- | --- |
| Roja | Valor | Tu primer ataque de cada día hace 1 de daño más |
| Azul | Ingenio | Cuando miras fichas, miras una más |
| Verde | Astucia | Una vez al día, ganas 2 pasos más (botón en tu turno) |
| Amarilla | Lealtad | Puedes dar objetos a un compañero a 2 casillas o menos, si lo ves |

### Tu estudiante

| Qué tienes | Al empezar | Cómo cambia |
| --- | --- | --- |
| Corazones (vida) | 5 | Bajan con el daño. Suben con pociones, descanso, actividades, fichas vacías o el unicornio |
| Magia | 4 | Se gasta al lanzar hechizos. Al amanecer vuelve entera |
| Huecos de objeto | 4 | Para pociones, llaves y equipo |
| Huecos de ayuda | 2 | Para fantasmas, lechuzas y otros ayudantes |
| Hechizos | Expelliarmus | Aprendes uno nuevo cada vez que robas uno |

Si un objeto no te cabe, eliges cuál te quedas y descartas el resto.

### Cómo es un día

Un día tiene 4 rondas: **mañana, tarde, noche y medianoche**. En cada ronda juega cada estudiante su turno. Después juegan los amigos y las criaturas. Al terminar la medianoche llega un día nuevo. Avanzad la ficha del contador en cada ronda.

Al amanecer:

- Recuperáis toda la magia.
- Los amigos se despiden.
- Podéis cambiar la misión secundaria por otra.
- Ocurre un acontecimiento.

Al anochecer (empieza la noche):

- Ocurre otro acontecimiento.
- **Llegan criaturas:** una por cada dos estudiantes, redondeando hacia arriba. Aparecen en lugares donde no hay nadie, nunca en la Enfermería. Nunca es el dragón. Durante la invasión de las arañas no llega ninguna.
- **Se hace de noche fuera:** los 8 lugares de fuera quedan a oscuras durante la noche y la medianoche. Las Mazmorras están siempre a oscuras.

La vida no se recupera sola al amanecer. Hay que cuidarla.

### Tu turno, paso a paso

1. **Endereza una carta de magia gastada.** Recuperas 1 punto de magia.
2. **Tira el dado y suma 4.** Ese número son tus pasos de este turno.
3. **Muévete.** Puedes repartir los pasos antes y después de actuar.
4. **Haz una interacción**, si quieres. Explorar un mueble, usar la actividad del lugar, descansar o rastrear.
5. **Haz acciones gratis** todas las veces que puedas: lanzar hechizos, usar objetos, abrir con llave, pasar objetos a un compañero que esté a tu lado o llevar a Nico de la mano.
6. Cuando acabes, dilo. Le toca al siguiente.

### Moverse

- Te mueves en línea recta: arriba, abajo, izquierda o derecha. Nunca en diagonal.
- Puedes pasar por encima de un compañero, pero no terminar en su casilla ni en la de un amigo.
- No puedes atravesar criaturas.
- No puedes cruzar paredes, agua, mesas, camas ni muebles.
- Si te sobran pasos, no pasa nada.

### Puertas y pasos

Las líneas gruesas del tablero son paredes. Los huecos en las paredes son puertas y caminos.

| Tipo | Cómo se ve | Cómo se cruza |
| --- | --- | --- |
| Puerta abierta o camino | Hueco en la pared | Pasa sin más |
| Puerta de una sala | Hueco dentro de un edificio | Siempre está abierta |
| Puerta con cerradura | Puerta con candado | Ábrela con una llave, la llave maestra o Alohomora. Queda abierta para siempre |
| Paso secreto | No se ve al principio | Encuéntralo con una interacción a su lado o con Revelio |
| Muro agrietado | Pared con grietas | Derríbalo con Bombarda |
| Puerta nocturna | Puerta con luna | Solo se abre de noche y a medianoche |
| Puerta derrumbada | Escombros | La derriba el troll al pasar. No se cruza hasta que alguien lance Reparo (el espectro sí la atraviesa) |

Abrir una cerradura no gasta tu interacción. Cada llave abre una sola cerradura y luego se descarta.

### Explorar

Cada mueble (estantería, armario o cofre) tiene una ficha boca abajo.

- **Explorar** es tu interacción. Ponte en una casilla que toque el mueble por un lado. Las esquinas no valen.
- Da la vuelta a la ficha. Puede tener 0, 1, 2 o 3 cartas. Roba del mazo mágico esas cartas.
- **Ficha vacía:** dentro hay polvo mágico. Recuperas 1 de magia o, si ya la tienes llena, 1 corazón.
- La ficha se retira. El mueble queda vacío para el resto de la partida.
- Los **cofres con candado** hay que abrirlos antes, con una llave o Alohomora.
- **A oscuras** no puedes explorar ni rastrear. Lanza Lumos antes.

**Mirar** es distinto. Algunas cartas y lugares te dejan mirar fichas sin cogerlas. La ficha se queda boca abajo, pero todo el equipo sabe qué hay. Sirve para no perder el tiempo en muebles vacíos.

**Rastrear** se hace junto a un mueble ya vacío. Gasta tu interacción y saca una criatura, que aparece cerca. Solo se puede rastrear cada mueble una vez al día. En modo normal, sirve para buscar al dragón.

### Las cartas

**Hechizos.** Cuando robas un hechizo, lo aprendes para siempre. Para lanzarlo, gira tantas cartas de magia como diga su coste. Si robas un hechizo que ya sabes, apártalo y roba otra carta en su lugar.

| Hechizo | Magia | Alcance | Qué hace |
| --- | --- | --- | --- |
| Expelliarmus | 1 | 4 | 1 de daño |
| Alohomora | 2 | 1 | Abre una cerradura |
| Incendio | 3 | 4 | 3 de daño |
| Protego | 1 | Tú | Fuera de tu turno, evita 2 de daño |
| Accio | 2 | 4 | Explora un mueble lejano. Gasta tu interacción. A oscuras necesita Lumos |
| Revelio | 1 | 4 | Mira 2 fichas o descubre un paso secreto |
| Depulso | 1 | 3 | Empuja a una criatura 2 casillas |
| Bombarda | 4 | 4 | 4 de daño o derriba un muro agrietado |
| Desmaius | 3 | 3 | 2 de daño y la criatura pierde su próximo turno |
| Expecto Patronum | 2 | 5 | Expulsa a un dementor. Solo en su aventura |
| Lumos | 1 | Tú | Luz hasta el final de tu turno: puedes explorar y rastrear a oscuras |
| Reparo | 1 | 2 | Arregla una puerta derrumbada |

El alcance se cuenta en casillas, sin diagonales. Además tienes que **ver** a la criatura o la puerta: las paredes, las puertas cerradas y los muebles tapan la vista. Los compañeros y las criaturas no tapan.

**Hechizo en pareja.** Si un compañero está en la casilla de al lado, puede pagar la mitad del hechizo, redondeando hacia abajo. Por ejemplo, Incendio (3) lo pagáis 2 + 1 y Bombarda (4), 2 + 2. Los hechizos de 1 no se reparten. Si el hechizo no hace nada, la magia vuelve a los dos.

**Objetos de un uso.** Llave, poción curativa (2 corazones), poción azul (2 de magia), chocolate (1 corazón y 1 magia) y traslador (te lleva a un lugar donde ya estuviste). Puedes usar las pociones contigo o con un compañero que esté a tu lado.

**Equipo.** Se queda contigo y funciona siempre. Escoba (+2 pasos), varita de roble (+1 al primer daño del turno), capa (las criaturas lejanas no te eligen), llave maestra (abre una cerradura cada turno) y escudo (quita 1 al primer daño de cada ronda).

**Ayudas.** Se usan una vez y se descartan. Fantasma (mira 3 fichas), lechuza (envía un objeto a cualquier compañero), curandera (toda la vida), guía (+4 pasos) y profesor (toda la magia).

**Mejoras.** Se ponen aparte y duran toda la partida. Reserva mágica (+1 de magia máxima) y corazón extra (+1 de vida máxima).

### Criaturas y combate

Cuando todos los estudiantes han jugado, actúan los amigos y después las criaturas, una detrás de otra.

- La mayoría solo te persigue si **te ve** y estás lo bastante cerca.
- El troll, el dragón y los dementores **siempre saben dónde estás**.
- Una criatura se mueve hacia ti y, si llega, te ataca. Su daño se aplica sin tirar dados.
- **Si no ve a nadie, deambula:** avanza 2 pasos hacia el estudiante más cercano, sin atacar. A quien lleva la capa no lo busca.
- **El troll derriba las puertas abiertas** por las que pasa. Quedan escombros hasta que alguien lance Reparo. Nunca deja un lugar sin salida.
- Tú atacas con hechizos. Cuando una criatura llega a cero, cae y robas tantas cartas como su botín.

| Criatura | Vida | Daño | Lo especial |
| --- | --- | --- | --- |
| Rata | 1 | 1 | Fácil |
| Araña | 3 | 2 | — |
| Duendecillo | 2 | 1 | Ataca desde 2 casillas; solo acierta con 3 o más en el dado |
| Armadura | 4 | 2 | Con 5 o más en el dado, quita 1 al daño que recibe |
| Lobo | 3 | 2 | Muy rápido: 5 pasos |
| Planta | 2 | 1 | No se mueve |
| Troll | 6 | 3 | Siempre te encuentra y derriba puertas |
| Mago oscuro | 4 | 2 | Ataca desde 3 casillas y abre cerraduras |
| Espectro | 3 | 1 | Atraviesa puertas cerradas |

### Criaturas amigas

Dos acontecimientos traen un amigo. Acompaña hasta el amanecer al estudiante que tenga menos corazones y le sigue a todas partes.

- **Hipogrifo:** en cada ronda ataca a la criatura más cercana que vea a 3 casillas o menos. Hace 2 de daño. Si la derrota, el botín es para su compañero.
- **Unicornio:** en cada ronda cura 1 corazón a su compañero.

Si su compañero cae, el amigo se va.

### Caer y volver

- Si te quedas sin corazones, sales del tablero. Conservas tus cartas.
- Vuelves al empezar la ronda siguiente, en la Enfermería, con la mitad de tus corazones (redondeando hacia arriba). Juegas tu turno antes que las criaturas.
- Truco: la actividad de la Enfermería te cura del todo, si no la has usado hoy.
- Mientras tanto, la partida sigue. ¡Anima a tu equipo!

### Los 16 lugares

Cada lugar tiene una actividad. Para usarla, ponte en su centro o al lado. Gasta tu interacción. Cada estudiante puede usar cada lugar una vez al día.

| Lugar | Actividad |
| --- | --- |
| Bosque Prohibido | Mira 2 fichas del bosque |
| Claro del bosque | Recupera 1 de magia y mira 1 ficha de aquí |
| Lago Negro | Tira el dado: con 4 o más mira 2 fichas; si no, 1 |
| Embarcadero | Viaja al lago |
| Invernaderos | Recupera 1 corazón y 1 de magia |
| Terrenos | Mira 1 ficha de cualquier lugar de fuera |
| Patio | Viaja al embarcadero |
| Lechucería | Envía un objeto a cualquier compañero |
| Biblioteca | Mira 2 fichas cualesquiera |
| Gran Comedor | Todos los que estén aquí recuperan 1 corazón y 1 de magia |
| Enfermería | Recupera toda tu vida |
| Encantamientos | Mira las 3 primeras cartas del mazo; deja una arriba |
| Mazmorras | Saca una criatura aquí. ¡Cuidado! Siempre está a oscuras |
| Sala de los Menesteres | Recupera un objeto de un uso descartado |
| Torre de Astronomía | Mira los 2 próximos acontecimientos |
| Galería de retratos | Viaja a la biblioteca |

### Descansar

Si no quieres explorar ni usar el lugar, puedes descansar. Recuperas 2 corazones o 2 de magia. Gasta tu interacción.

### Acontecimientos y misión secundaria

- Cada amanecer y cada anochecer la aplicación muestra un acontecimiento. La mayoría ayudan; algunos traen problemas y dos traen amigos.
- Siempre hay una misión secundaria para todo el equipo. Cuando la cumplís, quien hizo la última acción gana el premio: cartas, magia, vida o mirar fichas.

### La copa de las casas

Mientras jugáis, cada casa suma puntos:

- 1 punto por cada mueble que explora y vacía.
- Tantos puntos como el botín de cada criatura que derrota.
- 2 puntos por cada misión secundaria que completa.

La aplicación muestra la clasificación en la misión y al final. Es solo un pique amistoso: la victoria o la derrota siguen siendo de todo el equipo. Con una sola casa en juego no se muestra.

### Las cinco aventuras

| Aventura | Para ganar | Se pierde si… |
| --- | --- | --- |
| El despertar del dragón | Derrotar al dragón. En modo normal aparece al sacar criaturas: rastrea o usa las Mazmorras. En fácil aterriza en los Terrenos la tarde del penúltimo día | Acaba el último día y sigue vivo |
| La llegada de los dementores | Derrotar o expulsar a todos. Llegan al lago la noche del último día | Acaba el plazo y queda algún dementor |
| La invasión de las arañas | Derrotar a todas las arañas marcadas. Salen del bosque por la mañana | Una araña marcada entra en el castillo |
| El castillo maldito | Encontrar 3 trozos del espejo y llevarlos a la Torre de Astronomía | Acaba el plazo y el espejo sigue roto |
| El compañero perdido | Encontrar a Nico, escondido en un mueble del Bosque o del Claro, y llevarlo hasta el castillo | Acaba el plazo y Nico sigue fuera |

Los días de cada aventura según la duración:

| Aventura | Normal (5 días) | Corta (3 días) |
| --- | --- | --- |
| Dragón: plazo | Fin del día 5 | Fin del día 3 |
| Dragón en fácil: llega | Tarde del día 4 | Tarde del día 2 |
| Dementores: llegan / plazo | Noche del día 5 / fin del día 7 | Noche del día 3 / fin del día 4 |
| Arañas: salen | Mañana del día 3 | Mañana del día 2 |
| Castillo maldito: plazo | Fin del día 7 | Fin del día 4 |
| Compañero perdido: plazo | Fin del día 5 (6 en fácil) | Fin del día 3 (4 en fácil) |

En el castillo maldito, cada noche se cierra una puerta del castillo hasta el amanecer.

**Cómo se rescata a Nico.**

- Explorad muebles del Bosque y del Claro. Cada vez que falláis, la aplicación descarta otro escondite. Mirar fichas también ayuda.
- Cuando encontráis a Nico, aparece de la mano de quien lo ha encontrado. Con él salen lobos: uno por cada dos estudiantes.
- Nico sigue a su guía paso a paso. Si su guía cae o viaja de golpe, Nico se queda solo donde está.
- Para llevarlo otra vez, poneos a su lado y pulsad «Llevar a Nico de la mano». Es gratis.
- Ganáis en cuanto Nico entra en el castillo.

### El tablero clásico

Es el mismo juego en 16 salas cuadradas de 8 × 8, en 4 filas de 4. Las 8 de arriba son el exterior y las 8 de abajo, el castillo. Cada sala tiene 4 muebles cerca del centro. Las salas se comunican por el centro de cada pared. Tiene dos puertas con cerradura, un paso secreto, un muro agrietado y una puerta nocturna, como el castillo. Es más fácil calcular distancias en él, así que es el mejor para aprender.

### Consejos para jugar con niños

- En la primera partida, que un adulto lleve la aplicación y lea las cartas.
- Empezad en modo fácil, versión corta y tablero clásico.
- Empezad con la invasión de las arañas, los dementores o el compañero perdido: se entienden muy bien.
- Antes de explorar, mirad. Ahorra viajes a muebles vacíos.
- Guardad una carta de Lumos para la noche y algo de magia para defenderos.
- Moveos en parejas cuando haya criaturas fuertes: además podéis pagar los hechizos entre los dos.
- Cada jugador decide su turno. Los demás pueden aconsejar, no mandar.
- Si alguien cae, dadle un papel: que lea los acontecimientos o mueva la ficha del contador.

### Resumen de un vistazo

- **Antes de empezar:** modo (normal o fácil), duración (5 o 3 días) y tablero.
- **Tu turno:** endereza 1 magia → tira 1D6 + 4 → muévete → 1 interacción → acciones gratis.
- **Interacción:** explorar, actividad del lugar, descansar o rastrear.
- **Gratis:** hechizos (solo o en pareja), objetos, abrir cerraduras, pasar objetos, llevar a Nico.
- **Día:** mañana, tarde, noche, medianoche. Al amanecer, magia llena. Al anochecer, llegan criaturas y fuera se hace de noche.
- **Ronda:** todos los estudiantes, después los amigos y después las criaturas.
- **A oscuras:** sin Lumos no se explora ni se rastrea.
- **Ficha vacía:** 1 de magia, o 1 corazón si la magia está llena.
- **Caer:** fuera hasta la ronda siguiente; vuelves en la Enfermería con media vida.
- **Ganar:** cumplir la aventura todos juntos. La copa de las casas es solo un pique.
