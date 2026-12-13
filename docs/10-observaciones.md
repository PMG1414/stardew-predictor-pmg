# 10 - Observaciones: deuda técnica y posibles errores

Lista de rarezas, deuda técnica y posibles errores detectados al documentar la versión 5.0.8. **No se ha modificado nada**; sirve como punto de partida para futuras mejoras. Los números de línea se refieren a [`stardew-predictor.js`](../stardew-predictor.js) salvo que se indique otro archivo.

## Posibles errores

| Prioridad | Dónde | Descripción |
|-----------|-------|-------------|
| Media | `handleFileSelect`, línea 9179 | Al cargar una segunda partida solo se vacía el selector de jugador de *Enchants*. Los de *Geodes*, *Mystery Boxes* y *Prize Tickets* (`<id>-player-select`) solo se rellenan si están vacíos, así que conservan los jugadores de la partida anterior. El comentario dice "There is one player-based select menu", pero ahora hay cuatro. |
| Media | Heurística de compresión, línea 9172 | Se considera comprimido cualquier archivo de menos de 512.000 bytes. Una partida de PC muy pequeña se intentaría descomprimir y fallaría, y una de Switch muy grande se leería como texto. Sería más robusto comprobar los *bytes mágicos* de zlib o gzip (`0x78` o `0x1F 0x8B`). |
| Baja | URL para compartir, línea 3809 | `canHaveChildren` se añade como `&chc=`, sin valor. Al leerlo, `'' != 0` es falso, así que el valor se pierde al compartir. Debería ser `&chc=1`. Solo afecta a partidas 1.2. |
| Baja | `predictBookseller`, línea 8313 | En modo búsqueda se desactiva dos veces `#book-prev-year` y nunca `#book-next-year`. |
| Baja | `predictMineChests`, línea 7634 | La fila termina en `</tr></tr>` en lugar de `</td></tr>`. El navegador lo corrige, pero el HTML es inválido. |
| Baja | `handleFileSelect` | Si falla el `parseXML`, se muestra el error pero se sigue llamando a `updateOutput(undefined)`, que vuelve a analizar sin partida. El mensaje original acaba oculto (al ocultarse el panel de progreso) o sobrescrito por un error posterior. |
| Baja | `predictPrizeTicket` y `predictRaccoon`, búsqueda | El código de búsqueda (sin interfaz, ver más abajo) usa `save.mysteryBoxesOpened[0]` como punto de partida en lugar de `ticketPrizesClaimed` o `timesFedRaccoons`. Parece copiado de *Mystery Boxes*. |
| Baja | [`cs-random.js`](../cs-random.js), línea 22 | Sin semilla se llama a `Date.getTime()`, que no existe (sería `Date.now()`). Nunca ocurre porque siempre se pasa semilla. |
| Muy baja | Textos | Errata "determing" en el aviso de *Desert Festival* (línea 7935); el ID `staute-note` en `index.html` debería ser `statue-note`; "Stardw Valley" en la introducción de *Night Events*. |

## Código muerto o desactivado

- **Pestaña *Resort Visitors***: `predictResortVisitors` (línea 7243) existe, pero el radio, la sección HTML y la rama de `updateTab` están comentados.
- **Búsqueda de *Prize Tickets* y *Raccoon Bundles***: los controles están comentados en `index.html`, pero las funciones mantienen la rama de búsqueda.
- **Ramas de búsqueda sin interfaz** en *Trains*, *Night Events* y *Crane Game*: hacen referencia a botones (`#train-prev`, `#night-next`...) que no existen.
- **`var test = {};`** suelto en la línea 7071, dentro de `predictNight`, sin indentar y sin uso. Parece un resto de depuración.
- **Menú `#TOC`**: el panel de navegación lateral existe en el HTML y en el CSS, pero `#TOC-details` está vacío, ningún código lo rellena y está oculto con `display: none`.
- **Listas de 1.4 o anteriores**: `save.cartItems` y `save.cartItems_1_4` ocupan unas 1.100 líneas y solo se usan con partidas antiguas. Se mantienen por compatibilidad.

## Deuda técnica

- **Archivo monolítico**: [`stardew-predictor.js`](../stardew-predictor.js) tiene unas 9.200 líneas y mezcla datos del juego (más de 3.000 líneas de tablas), análisis de la partida, lógica de predicción y generación de HTML. Separar los datos en archivos propios (por ejemplo `data/objects.js`) facilitaría tanto el mantenimiento como la traducción.
- **Todo dentro de `window.onload`**: las funciones no se pueden reutilizar ni probar de forma aislada.
- **Estado global mutable**: `save` se reconstruye en cada análisis y todas las funciones lo leen. Algunas lo modifican; por ejemplo, el resumen suma 0,025 a `dailyLuck` si hay amuleto.
- **HTML por concatenación de cadenas**: 375 líneas de `output +=`. Dificulta la lectura, la traducción y favorece errores de etiquetas como el de *Mine Chests*.
- **Duplicación búsqueda/navegación**: en varias pestañas la rama de búsqueda es casi una copia de la de navegación. Cualquier corrección debe aplicarse en los dos sitios.
- **Despachador con `if/else`**: `updateTab` es una cadena de 22 comparaciones. Un objeto `{ mines: predictMines, ... }` sería más sencillo de mantener.
- **Pestañas por posición en CSS**: cada pestaña nueva requiere una regla `nth-child` y el orden HTML debe coincidir exactamente. Se podría sustituir por un pequeño script o por selectores basados en ID.
- **Sin pruebas automáticas ni linter configurado**: solo hay comentarios `/*jshint ... */`. Una batería de pruebas de regresión (semillas conocidas y su HTML esperado) sería muy valiosa antes de refactorizar o traducir.
- **Precisión del Game ID**: `save.gameID = Number(...)`. El ID es un entero de 64 bits sin signo, y un valor por encima de 2^53 perdería precisión. El propio código lo reconoce en un comentario. En la práctica los IDs del juego son menores.

## Interfaz

- **Varios radios con `checked`**: en `index.html` las pestañas *Bookseller*, *Calico Jack* y *Crane Game* tienen el atributo `checked`. En un grupo de radios solo puede haber uno marcado y el navegador se queda con el último, así que al cargar se muestra *Crane Game*. Probablemente la intención era marcar solo la primera.
- **Orden de carga de scripts**: `BigInteger.min.js`, `xxhash.min.js` y `pako.min.js` se cargan después de `stardew-predictor.js`. Funciona porque el código espera a `window.onload`, pero es frágil si alguien mueve código fuera de esa función.
- **jQuery 3.2.1 desde un CDN externo**: la versión es de 2017. El riesgo es bajo en una aplicación sin servidor ni datos de terceros, pero conviene actualizarla. Además, la carga desde Google implica una petición externa; la copia local solo se usa si falla.
- **Accesibilidad**: los iconos son imágenes con `alt` en inglés y las pestañas dependen de radios ocultos fuera de pantalla.

## Repositorio

- **Archivo `# Laesmeralda_394850957.lnk`**: es un acceso directo de Windows, sin seguimiento en git, que no forma parte del proyecto original. Por el nombre, probablemente apunta a una partida local. Conviene no subirlo, por ejemplo añadiendo `*.lnk` a [`.gitignore`](../.gitignore).
- **Versión duplicada**: el número de versión y el historial están en `README.md`, en `index.html` (`#changelog`) y en el parámetro `?v=` del script. Hay que actualizar los tres a la vez.
- **`bruteforce.pl` desactualizado**: implementa la lógica de 1.4 y no sirve para partidas de 1.6 (ver [herramientas auxiliares](07-herramientas-auxiliares.md)).
