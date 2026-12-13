# 05 - Pestañas de predicción

La aplicación tiene **22 pestañas activas**, más una desactivada (*Resort Visitors*). Cada una corresponde a una función `predictX` de [`stardew-predictor.js`](../stardew-predictor.js) que devuelve una cadena HTML.

## Patrón común de las funciones `predictX`

```js
function predictAlgo(isSearch, offset) {
	var output = '';
	if (isSearch && typeof(offset) !== 'undefined' && offset !== '') {
		// Modo búsqueda: offset es el texto buscado
		// Se desactivan los botones de navegación y el de reset pasa a
		// "Clear Search Results & Reset Browsing"
	} else {
		// Modo navegación: offset es un número (días, geodas...)
		if (typeof(offset) === 'undefined') {
			offset = /* valor por defecto según save */;
		}
		// Se habilitan o deshabilitan los botones "anterior"
		// Se guardan en los botones los offsets de destino
		// Se generan la tabla o el calendario
	}
	return output;
}
```

Características compartidas:

- **Sin efectos fuera de su pestaña**: cada función solo lee `save` y escribe en los elementos de su propio prefijo (`<id>-note`, botones, selector de jugador). El HTML resultante lo coloca `updateTab()` en `out-<id>`.
- **Búsqueda**: el texto se convierte en `new RegExp(texto, "i")`. Por eso se aceptan comodines de expresiones regulares y no se distinguen mayúsculas. El rango de búsqueda sale del `<select id="<id>-search-range">`, y la casilla `<id>-search-all` permite empezar desde el principio de la partida.
- **Clases de estado** en las filas y celdas: `past`, `current` y `future` sirven para resaltar en qué punto está el jugador.
- **Enlaces a la wiki**: los nombres de objetos se pasan por `wikify(nombre)`, que genera un enlace a `stardewvalleywiki.com`.
- **Iconos**: `<img src="blank.png" class="..." id="...">`, donde el dibujo lo pone el CSS a partir del `id`.

### Unidades del offset y paginación

| Tipo de vista | Unidad del offset | Valor por defecto | Botones |
|---------------|-------------------|-------------------|---------|
| Calendario mensual | Días (múltiplo de 28) | `28 * floor(daysPlayed / 28)` | ±mes (28) y ±año (112) |
| Lista semanal | Días (múltiplo de 7) | `7 * floor((daysPlayed - 1) / 7)` | ±semana (7) y ±año (112) |
| Lista por contador | Número de geodas, cajas, etc. | Página de 20 (o 10) que contiene el contador actual | ±20 y ±100 |
| Por año | Año - 1 | `save.year - 1` | ±año |

Un año de Stardew tiene 4 estaciones de 28 días, es decir, 112 días. El día absoluto 1 es el 1 de primavera del año 1.

## Fichas por pestaña

Las pestañas se listan en el orden en que aparecen en la interfaz (alfabético en inglés). "Líneas" indica dónde empieza la función. La columna "Código del juego" recoge la referencia que el propio autor dejó en los comentarios.

### Bookseller (librero) - `book`

- **Función**: `predictBookseller`, línea 8303.
- **Qué predice**: los dos días de cada estación en que aparece el librero (1.6) y los libros aleatorios a la venta esos días: libros de habilidad y una lista de libros raros.
- **Código del juego**: `Utility.getDaysOfBooksellerThisSeason()` y `Data/Shops`.
- **Vista**: calendario mensual. **Búsqueda**: sí, por años.
- **Notas**: los libros siempre presentes o con un desencadenante no aleatorio (por ejemplo, el *Queen of Sauce Cookbook*) no aparecen.

### Calico Jack - `cj`

- **Función**: `predictCalicoJack(isSearch, offset, gameOffset)`, línea 8113.
- **Qué predice**: el resultado de cada partida del juego de cartas del casino y qué jugadas hacer para ganar.
- **Código del juego**: `Minigames.CalicoJack` (constructor, `tick()` y `receiveLeftClick()`).
- **Semilla**: depende del número de partidas jugadas en la sesión actual, no guardado en la partida, y del día.
- **Vista**: dos barras de navegación: `cj-d-*` cambia el día y `cj-g-*` cambia el número de partidas jugadas (de 20 en 20 o de 100 en 100). Es la única pestaña que usa el parámetro `extra` de `updateTab`.

### Crane Game (máquina de gancho) - `crane`

- **Función**: `predictCrane`, línea 7169.
- **Qué predice**: si el "hombre de la camisa verde" estará ocupando la máquina de gancho del cine antes de la película.
- **Código del juego**: `Locations.MovieTheater.addRandomNPCs()`.
- **Vista**: calendario mensual.

### Desert Festival (festival del desierto) - `makeover`

- **Función**: `predictMakeover`, línea 7835.
- **Qué predice**: para cada año, los vendedores del festival, el orden de las carreras, el "Free Cactis" (que se dibuja con [`cactis.css`](../cactis.css)) y los conjuntos del cambio de imagen (*makeover*) de Emily y Sandy para cada jugador.
- **Código del juego**: `Locations.DesertFestival.ReceiveMakeOver()` y `SetupFestivalDay()`, más `Data/Shops`.
- **Vista**: por año.
- **Notas**: depende de `save.gender` y `save.mp_ids`. Sin ellos muestra resultados genéricos y un aviso en `#makeover-note`. La lista de personajes es volátil (cambia, por ejemplo, con las bodas), así que la predicción de vendedores puede fallar.

### Enchants (encantamientos) - `enchant`

- **Función**: `predictEnchantments`, línea 7436.
- **Qué predice**: el encantamiento que saldrá en la forja del volcán para cada tipo de herramienta o arma (Weapon, Pickaxe, Axe, Hoe, Watering Can, Fishing Rod y Pan), según el contador `timesEnchanted`.
- **Código del juego**: `BaseEnchantment.GetEnchantmentFromItem()`.
- **Vista**: lista por contador (±20 y ±100). Tiene selector de jugador. **Búsqueda**: no.
- **Notas**: desde 1.5.2 se excluyen los dos encantamientos anteriores del objeto, por eso puede haber hasta 3 resultados posibles.

### Garbage Cans (cubos de basura) - `trash`

- **Función**: `predictTrash`, línea 4269.
- **Qué predice**: botín destacado de los 8 cubos de basura del pueblo cada día: el *Garbage Hat*, el *Trash Catalogue*, objetos especiales por cubo, etc.
- **Código del juego**: `Locations.Town.checkAction()` (antes de 1.6) y `GameLocation.TryGetGarbageItem()` con `Data/GarbageCans` (1.6).
- **Dependencias de `save`**: `dailyLuck`, `hasSpecialCharm`, `hasGarbageBook`, `trashCansChecked`, `desertUnlocked`, `deepestMineLevel`, `hasFurnaceRecipe` y `qiCropsActive`.
- **Vista**: calendario mensual.
- **Notas**: por defecto se asume la peor suerte diaria posible (-0,1), así que lo que aparece es fiable aunque se tenga mala suerte.

### Gem Birds (pájaros gema) - `gembirds`

- **Función**: `predictGemBirds`, línea 7641.
- **Qué predice**: qué color de pájaro gema aparece en cada zona de la isla Jengibre, la solución del santuario de gemas.
- **Código del juego**: `IslandGemBird.GetBirdTypeForLocation()` y `Utility.Shuffle()`.
- **Vista**: tabla fija, sin navegación, porque depende solo del Game ID.

### Geodes (geodas) - `geode`

- **Función**: `predictGeodes`, línea 5813 (búsqueda hacia la 5865 y navegación hacia la 6110).
- **Qué predice**: el contenido de la siguiente geoda abierta para cada tipo: Geode, Frozen Geode, Magma Geode, Omni Geode, Artifact Trove (1.4 o superior) y Golden Coconut (1.5 o superior).
- **Código del juego**: `Utility.getTreasureFromGeode()`.
- **Dependencias de `save`**: `geodesCracked[]`, `mp_ids[]`, `donatedItems` (marca lo que falta donar al museo) y `qiCropsActive` (alubias de Qi).
- **Vista**: lista por contador (±20 y ±100). Tiene selector de jugador. **Búsqueda**: sí (100 a 1.000 geodas).
- **Notas**: usa dos generadores paralelos (ver [generador aleatorio](04-generador-aleatorio.md#calentamiento-del-generador)). En 1.5 la trituradora de geodas tiene el contador desfasado en uno.

### Krobus - `krobus`

- **Función**: `predictKrobus`, línea 5493.
- **Qué predice**: el pez aleatorio de los miércoles y el plato cocinado de los sábados en la tienda de Krobus en las alcantarillas.
- **Código del juego**: `Locations.Sewer.getShadowShopStock()`.
- **Vista**: lista semanal. **Búsqueda**: sí, por años.

### Mines (minas) - `mines`

- **Función**: `predictMines`, línea 3993.
- **Qué predice**: para cada día del mes, los niveles especiales de las minas y la Caverna Calavera: setas (*mushroom*), infestación de monstruos o de slimes, niveles de cantera (1.4 o superior, solo con la cantera desbloqueada) y niveles de dinosaurios (Caverna Calavera, hasta el nivel 500).
- **Código del juego**: `Locations.MineShaft.chooseLevelType()` y `loadLevel()`.
- **Dependencias de `save`**: `hardmodeMines`, `quarryUnlocked` y `deepestMineLevel`.
- **Vista**: calendario mensual.

### Mine Chests (cofres de la mina) - `minechest`

- **Función**: `predictMineChests`, línea 7601.
- **Qué predice**: el contenido de los cofres de recompensa de cada 10 pisos cuando la partida usa la opción avanzada de botín aleatorio (1.5 o superior).
- **Código del juego**: `Locations.MineShaft.GetReplacementChestItem()`.
- **Vista**: tabla fija de 12 filas (pisos 10 a 120).

### Mystery Boxes (cajas misteriosas) - `mystery`

- **Función**: `predictMysteryBoxes`, línea 6368.
- **Qué predice**: el contenido de cada caja misteriosa según el contador `mysteryBoxesOpened` (1.6), con columnas para la caja normal y la dorada (con y sin la maestría de agricultura).
- **Código del juego**: `Utility.getTreasureFromGeode()`.
- **Dependencias de `save`**: `mysteryBoxesOpened[]`, `mp_ids[]` y `gotMysteryBook`.
- **Vista**: lista por contador. Tiene selector de jugador. **Búsqueda**: sí.

### Night Events (eventos nocturnos) - `night`

- **Función**: `predictNight`, línea 7030.
- **Qué predice**: eventos nocturnos en la granja: hada, bruja, meteorito, búho de piedra, cápsula extraña, la pregunta del bebé (1.2), el terremoto del día 30 y la posible tormenta de viento de 1.6.
- **Código del juego**: `Utility.pickFarmEvent()`.
- **Dependencias de `save`**: `greenhouseUnlocked` (tirada extra de la tormenta en 1.6) y `canHaveChildren` (1.2).
- **Vista**: calendario mensual. El día mostrado es el de la noche anterior a la tirada (`día + 1`).

### Prize Tickets (máquina de premios) - `prize`

- **Función**: `predictPrizeTicket`, línea 8632.
- **Qué predice**: el premio de la máquina de boletos de la casa del alcalde según `ticketPrizesClaimed`.
- **Código del juego**: `Menus.PrizeTicketMenu.getPrizeItem()`.
- **Vista**: lista por contador. Tiene selector de jugador. **Búsqueda**: el código existe, pero los controles están comentados en el HTML.

### Raccoon Bundles (lotes de los mapaches) - `raccoon`

- **Función**: `predictRaccoon`, línea 8839.
- **Qué predice**: qué pedirán los mapaches en cada entrega y la recompensa. Si el pedido depende de la estación, se listan las 4 opciones.
- **Código del juego**: `Characters.Raccoon._activateMrRaccoon()`, `addNextIngredient()` y `getBundleReward()`.
- **Dependencias de `save`**: `timesFedRaccoons`.
- **Vista**: lista por contador, de 10 en 10 y de 50 en 50. **Búsqueda**: el código existe, pero los controles están comentados en el HTML.

### Sandy - `sandy`

- **Función**: `predictSandy`, línea 5652.
- **Qué predice**: la camisa aleatoria diaria de la tienda del Oasis (1.4 o superior), marcando las que no se pueden conseguir mediante sastrería.
- **Código del juego**: `GameLocation.sandyShopStock()`.
- **Vista**: lista semanal con imágenes de [`shirt.css`](../shirt.css). **Búsqueda**: sí.

### Statue Blessings (estatuas de maestría) - `statue`

- **Función**: `predictStatues`, línea 8535.
- **Qué predice**: la bendición de la *Statue of Blessings* (con y sin lluvia, e incluida la zona de la mariposa prismática) y las dos opciones de la *Statue of the Dwarf King* para cada jugador.
- **Código del juego**: `Menus.ChooseFromIconsMenu`, `Object.CheckForActionOnBlessedStatue()`, `GameLocation.tryAddPrismaticButterfly()` y `BellsAndWhistles.Butterfly.update()`.
- **Vista**: calendario mensual.

### Trains (trenes) - `train`

- **Función**: `predictTrains`, línea 6933.
- **Qué predice**: si pasa un tren por la estación de ferrocarril cada día y a qué hora.
- **Código del juego**: `Locations.Railroad.DayUpdate()`.
- **Vista**: calendario mensual.

### Traveling Cart (carrito ambulante) - `cart`

- **Funciones**: `predictCart`, línea 4664, para versiones anteriores a 1.6, y `predictCart_1_6`, línea 5033. `predictCart` delega en la segunda si la versión es 1.6 o superior. Usa los helpers `getCartItem`, `getRandomItems` y `getRandomWallFloor`.
- **Qué predice**: el inventario completo del carrito los viernes y domingos, el mercado nocturno (1.3 o superior) y las apariciones en festivales. En 1.6 se añaden los objetos "sincronizados": espantapájaros raro, granos de café, fez, catálogos, juego de té y libro de habilidad.
- **Código del juego**: `Utility.getTravelingMerchantStock()` (antes de 1.6), y `Internal.ShopBuilder.GetShopStock()`, `ItemQueryResolver.TryResolve()` y `Data/Shops` (1.6).
- **Dependencias de `save`**: `visitsUntilY1Guarantee` y `originalGuarantee` (col lombarda del año 1), `save.objects`, `save.furniture` y los precios por versión.
- **Vista**: lista semanal (cada festival cuenta como una semana aparte). **Búsqueda**: sí.
- **Notas**: el propio HTML avisa de que en 1.6 los precios de muebles y el libro de habilidad aleatorio no siempre se predicen bien, y de que los mods que añaden objetos invalidan la predicción.

### Wallpaper (papel pintado) - `wallpaper`

- **Función**: `predictWallpaper`, línea 4518.
- **Qué predice**: el papel pintado y el suelo que venden Pierre y JojaMart cada día, con imágenes de [`wallpaper.css`](../wallpaper.css).
- **Código del juego**: `Utility.getShopStock()` y `Utility.getJojaStock()`.
- **Dependencias de `save`**: `ccComplete`, que decide si se muestra Joja y si Pierre abre los miércoles.
- **Vista**: lista semanal.

### Weather (tiempo) - `greenrain`

- **Función**: `predictGreenRain`, línea 8002.
- **Qué predice**: el día de lluvia verde de cada verano y el tiempo parcialmente predecible de Pelican Town (1.6), con los festivales marcados.
- **Código del juego**: `Utility.getDayOfGreenRainThisSummer()`, `Data/LocationContexts` y `GameData.getWeatherModificationsForDate()`.
- **Vista**: calendario mensual.

### Winter Star (Fiesta de la Estrella Invernal) - `winterstar`

- **Función**: `predictWinterStar`, línea 7680.
- **Qué predice**: a quién regala y de quién recibe regalo cada jugador en el amigo invisible del festival, y la lista de posibles regalos de ese PNJ.
- **Código del juego**: `Event.setUpPlayerControlSequence()` y `Utility.getRandomTownNPC()`; en 1.6, `Utility.GetRandomWinterStarParticipant()`.
- **Dependencias de `save`**: `mp_ids[]`, `names[]`, `leoMoved` y `characters`.
- **Vista**: por año.

### Resort Visitors (visitantes del resort) - `resort` (desactivada)

- **Función**: `predictResortVisitors`, línea 7243.
- **Estado**: el radio, la sección HTML y la rama de `updateTab` están **comentados**. Según el comentario del autor, "la lista de PNJ es demasiado volátil para predecirla".
- **Qué intentaba predecir**: qué PNJ visitan el resort de la isla Jengibre cada día.
- **Código del juego**: `Locations.IslandSouth.SetupIslandSchedules()`.

## Resumen

| Pestaña | ID | Función | Vista | Búsqueda | Por jugador | Versión mínima útil |
|---------|----|---------|-------|----------|-------------|---------------------|
| Bookseller | `book` | `predictBookseller` | Mes | Sí | No | 1.6 |
| Calico Jack | `cj` | `predictCalicoJack` | Día y partidas | No | No | 1.2 |
| Crane Game | `crane` | `predictCrane` | Mes | No | No | 1.4 |
| Desert Festival | `makeover` | `predictMakeover` | Año | No | Sí (en la tabla) | 1.6 |
| Enchants | `enchant` | `predictEnchantments` | Contador | No | Selector | 1.5 |
| Garbage Cans | `trash` | `predictTrash` | Mes | No | No | 1.2 |
| Gem Birds | `gembirds` | `predictGemBirds` | Fija | No | No | 1.5 |
| Geodes | `geode` | `predictGeodes` | Contador | Sí | Selector | 1.2 |
| Krobus | `krobus` | `predictKrobus` | Semana | Sí | No | 1.2 |
| Mines | `mines` | `predictMines` | Mes | No | No | 1.2 |
| Mine Chests | `minechest` | `predictMineChests` | Fija | No | No | 1.5 |
| Mystery Boxes | `mystery` | `predictMysteryBoxes` | Contador | Sí | Selector | 1.6 |
| Night Events | `night` | `predictNight` | Mes | No | No | 1.2 |
| Prize Tickets | `prize` | `predictPrizeTicket` | Contador | Desactivada | Selector | 1.6 |
| Raccoon Bundles | `raccoon` | `predictRaccoon` | Contador | Desactivada | No | 1.6 |
| Sandy | `sandy` | `predictSandy` | Semana | Sí | No | 1.4 |
| Statue Blessings | `statue` | `predictStatues` | Mes | No | Sí (en la tabla) | 1.6 |
| Trains | `train` | `predictTrains` | Mes | No | No | 1.2 |
| Traveling Cart | `cart` | `predictCart` / `predictCart_1_6` | Semana | Sí | No | 1.2 |
| Wallpaper | `wallpaper` | `predictWallpaper` | Semana | No | No | 1.2 |
| Weather | `greenrain` | `predictGreenRain` | Mes | No | No | 1.6 |
| Winter Star | `winterstar` | `predictWinterStar` | Año | No | Sí (en la tabla) | 1.2 |

La columna "Versión mínima útil" indica desde qué versión del juego existe la mecánica. Es orientativa y se basa en los textos de la interfaz y en las ramas de versión del código.
