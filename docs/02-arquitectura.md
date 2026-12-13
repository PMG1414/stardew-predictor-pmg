# 02 - Arquitectura

## Mapa de archivos

Todos los archivos están en la raíz del repositorio; no hay subcarpetas de código.

| Archivo | Tipo | Descripción |
|---------|------|-------------|
| [`index.html`](../index.html) | Interfaz | Página única con todos los paneles, las 22 pestañas, el historial de cambios y el pie |
| [`stardew-predictor.js`](../stardew-predictor.js) | Lógica | Toda la aplicación: datos del juego, lectura de la partida y predicciones |
| [`cs-random.js`](../cs-random.js) | Lógica | Clase `CSRandom`, réplica de `System.Random` de C# |
| [`stardew-predictor.css`](../stardew-predictor.css) | Estilos | Estilos generales, pestañas, tablas, calendarios e iconos |
| [`wallpaper.css`](../wallpaper.css), [`shirt.css`](../shirt.css), [`cactis.css`](../cactis.css) | Estilos generados | Posiciones de sprites generadas por los scripts Perl |
| `all_icons.png`, `walls_and_floors.png`, `shirt_sprites.png`, `FreeCactuses.png` | Imágenes | Hojas de sprites (*spritesheets*) |
| `blank.png` | Imagen | Imagen transparente de 1 px que se usa como `src` de los iconos; el dibujo real lo pone el CSS con `background-image` |
| `favicon_p.png`, `og-embed-image.png` | Imágenes | Favicon e imagen para previsualizaciones en redes sociales |
| `*.min.js` | Librerías | jQuery, BigInteger.js, xxHash y pako (ver [visión general](01-vision-general.md)) |
| [`bruteforce.pl`](../bruteforce.pl), `*_css_gen.pl` | Herramientas | Scripts Perl auxiliares (ver [herramientas auxiliares](07-herramientas-auxiliares.md)) |
| [`LICENSE`](../LICENSE), [`README.md`](../README.md), [`.gitignore`](../.gitignore) | Proyecto | Licencia MIT, descripción e historial, archivos ignorados |

## Orden de carga

En el `<head>` de [`index.html`](../index.html) los scripts se cargan en este orden:

1. jQuery desde el CDN de Google y, si falla, la copia local `jquery-3.2.1.min.js`.
2. `cs-random.js`.
3. `stardew-predictor.js?v=5.0.8`. El parámetro `v` solo sirve para invalidar la caché del navegador.
4. `BigInteger.min.js`, `xxhash.min.js` y `pako.min.js`.

Las librerías del punto 4 se cargan **después** del código principal. Funciona porque `stardew-predictor.js` solo define dos cosas al cargarse:

- un pequeño plugin de jQuery, `$.QueryString`, que se ejecuta inmediatamente y necesita que jQuery ya exista;
- una función asignada a `window.onload`, que no se ejecuta hasta que la página y todos los scripts han terminado de cargarse.

## Estructura de `stardew-predictor.js`

El archivo es un único bloque monolítico. Casi todo el código vive dentro de la función anónima asignada a `window.onload`, así que **las funciones no son accesibles desde fuera** (por ejemplo, desde la consola del navegador) y comparten un único estado: la variable `save`.

| Líneas aprox. | Bloque | Contenido |
|---------------|--------|-----------|
| 7-21 | `$.QueryString` | Convierte la query string de la URL en un objeto con claves en minúsculas |
| 23-39 | Inicio de `window.onload` | Comprueba la File API, declara `var save = {}` y muestra el panel de carga |
| 42-123 | Utilidades | `addCommas`, `capitalize`, `compareSemVer`, `wikify`, `overrideSaveData` |
| 129-171 | Helpers de semilla | `bigIntToUnsigned32`, `bigIntToSigned32`, `getRandomSeed`, `getRandomSeedFromBigInts`, `getHashFromString`, `getHashFromArray` |
| 173-3945 | `parseSummary(xmlDoc)` | Datos estáticos del juego, valores por defecto, lectura del XML, parámetros URL y resumen HTML |
| 3947-3991 | Manejadores de eventos | `buttonHandler`, `selectHandler`, `searchHandler` |
| 3993-9082 | Predicciones | Una función `predictX(isSearch, offset)` por pestaña, más helpers |
| 9084-9136 | `updateTab` | Despachador: llama a la `predictX` adecuada y escribe el HTML en `out-<id>` |
| 9138-9216 | Arranque | `initializeHandlers`, `updateOutput`, `handleFileSelect` |
| 9218-9244 | Final de `onload` | Botones plegables, URL de ejemplo y ejecución automática si hay `?id=` |

### Tablas de datos del juego

Al principio de `parseSummary()` se rellenan en el objeto `save` grandes tablas copiadas o derivadas de los archivos de datos del juego. Se inicializan en cada análisis porque algunas cambian según la versión. Por ejemplo, en 1.6 se añade un libro al contenido del *Artifact Trove*.

| Propiedad | Línea | Contenido |
|-----------|-------|-----------|
| `save.cartItems` | 194 | Lista del carrito ambulante para versiones anteriores a 1.4 (obsoleta, se mantiene por compatibilidad) |
| `save.cartItems_1_4` | 984 | Lista del carrito para 1.4 y 1.5 |
| `save.cartFurniture` | 1321 | Muebles que puede vender el carrito |
| `save.geodeContents` | 1468 | Contenido posible de cada tipo de geoda, indexado por ID de objeto |
| `save.wallpaperEquiv` | 1476 | Equivalencias de papeles pintados |
| `save.weapons`, `save.boots` | 1518, 1585 | Armas y botas |
| `save.objects` | 1610 | Todos los objetos: `id`, `name`, `type`, `category`, `price` y `offlimits` |
| `save.furniture` | 2419 | Muebles |
| `save.shirts` | 3066 | Camisas |

En `save.objects` las claves llevan un guion bajo delante (`"_424"`) para que el orden de iteración en JavaScript respete el orden del juego: las claves puramente numéricas se ordenarían numéricamente.

## Flujo general

```mermaid
flowchart LR
  fileInput["Partida .xml / comprimida"] --> handleFileSelect
  urlParams["Parametros URL ?id=..."] --> updateOutput
  handleFileSelect --> updateOutput
  updateOutput --> parseSummary
  parseSummary --> saveObj["objeto save global"]
  updateOutput --> updateTab
  updateTab --> predictX["predictX(isSearch, offset)"]
  predictX --> CSRandom
  predictX --> outTab["out-id innerHTML"]
  saveObj --> predictX
  userButtons["Botones y busquedas"] --> handlers["buttonHandler / searchHandler / selectHandler"]
  handlers --> updateTab
```

1. **Entrada**: el usuario elige un archivo (`handleFileSelect`) o la URL trae `id`/`gameid`, en cuyo caso se llama a `updateOutput()` sin XML al final de `onload`.
2. **Análisis**: `updateOutput(xmlDoc)` llama a `parseSummary(xmlDoc)`, que rellena `save` y devuelve el HTML del resumen, que se escribe en `#out-summary`.
3. **Predicciones**: `updateOutput` recorre todos los `input[name='tabset']` y llama a `updateTab(id, false)` para cada pestaña. Es decir, **todas las pestañas se calculan al cargar**, no solo la visible.
4. **Interacción**: los botones de navegación y búsqueda vuelven a llamar a `updateTab` con otros parámetros y solo se recalcula esa pestaña.

Los detalles de los pasos 1 y 2 están en [flujo de datos](03-flujo-de-datos.md).

## Convenciones de IDs del DOM

Todo el cableado entre HTML y JavaScript se basa en el **prefijo del ID** de cada pestaña (`mines`, `cart`, `geode`, etc.):

| Elemento | Patrón de ID | Ejemplo |
|----------|--------------|---------|
| Radio de la pestaña | `tab-<id>` | `tab-mines` |
| Sección del panel | `sec-<id>` | `sec-mines` |
| Párrafo introductorio | `<id>-intro` | `mines-intro` |
| Nota dinámica | `<id>-note` | `geode-note` |
| Contenedor de resultados | `out-<id>` | `out-mines` |
| Botones de navegación | `<id>-prev-year`, `<id>-prev-month`, `<id>-reset`, `<id>-next-month`, `<id>-next-year`, `<id>-prev`, `<id>-next`, `<id>-prev-100`... | `mines-next-month` |
| Búsqueda | `<id>-search-text`, `<id>-search-button`, `<id>-search-range`, `<id>-search-all` | `cart-search-text` |
| Selector de jugador | `<id>-player` (fieldset) y `<id>-player-select` | `geode-player-select` |

Los manejadores extraen el prefijo con `element.id.split('-')[0]`. Por eso **el ID de la pestaña no puede contener guiones**.

Hay una excepción: `parseSummary()` cambia el título del carrito mediante `#cart-title` según la versión del juego.

## Cómo funcionan las pestañas

Las pestañas son **solo CSS**: cada pestaña es un `<input type="radio" name="tabset">` oculto seguido de su `<label>`, y en [`stardew-predictor.css`](../stardew-predictor.css) (líneas 164-189) hay una regla por posición:

```css
.tabset > input:nth-child(3):checked ~ .tab-panels > .tab-panel:nth-child(2),
```

En consecuencia:

- El orden de los radios y el de las `<section>` dentro de `.tab-panels` deben coincidir.
- Cada pestaña nueva necesita añadir una regla más al CSS. El propio CSS lo advierte con un comentario.
- La pestaña *Resort Visitors* está comentada en el HTML (radio y sección) para no romper la correspondencia de posiciones.

## Navegación: el offset viaja en el botón

Las funciones `predictX` reciben un `offset` (normalmente un número de días desde el día 1 del año 1, o un número de geodas o cajas). Al generar la salida, cada función **guarda en el atributo `value` de sus botones** el offset al que debe llevar cada uno:

```js
$('#mines-next-month').val(offset + 28);
$('#mines-next-year').val(offset + 112);
$('#mines-reset').val('reset');
```

Al pulsar un botón con clase `browse`, `buttonHandler()` lee `button.value` y llama a `updateTab(tab, false, Number(button.value))`. Si el valor es `'reset'` o no existe, llama a `updateTab(tab, false)` y la función calcula el offset por defecto a partir de `save.daysPlayed`. Los botones "anterior" se desactivan cuando el offset resultante sería negativo.

Casos especiales:

- **Calico Jack** (`cj`) tiene dos barras de botones: `cj-d-*` para el día y `cj-g-*` para el número de partidas jugadas. `buttonHandler` lo trata aparte y pasa un cuarto parámetro `extra`.
- **Selectores de jugador** (`select.player`): `selectHandler()` recupera el offset actual a partir del valor del botón `<id>-next` (restándole 20) y repinta la pestaña.
- **Búsqueda**: `searchHandler()` llama a `updateTab(tab, true, texto)`; en ese caso el "offset" es el texto buscado. La tecla Intro en el campo de búsqueda equivale a pulsar el botón.

`initializeHandlers()` registra estos eventos por clase CSS (`button.browse`, `button.search`, `input.search`, `select.player`). Para que un botón funcione basta con que tenga la clase y el ID adecuados.

## Interfaz: paneles

[`index.html`](../index.html) se divide en paneles (`div.panel`):

| ID | Contenido | Visibilidad |
|----|-----------|-------------|
| `#TOC` | Menú de navegación lateral | Oculto y vacío (ver [observaciones](10-observaciones.md)) |
| `#header` | Título y sección "About" | Siempre visible |
| `#input-container` | Selector de archivo y "Advanced Usage" con la tabla de parámetros URL | Se muestra al arrancar |
| `#progress-container` | Barra de progreso y errores de análisis (`#parse-error`) | Mientras se procesa |
| `#output-container` | Resumen (`#out-summary`) y pestañas | Tras procesar |
| `#changelog` | Historial de cambios | Se oculta al cargar una partida |
| `#footer` | Enlaces | Siempre visible |

Los bloques con clase `collapsible` tienen un botón que alterna la visibilidad de su siguiente elemento hermano (`toggleVisible`).
