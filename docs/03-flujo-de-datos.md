# 03 - Flujo de datos

Este documento describe cómo llega la información a la aplicación (archivo de partida o URL), cómo se guarda en el objeto `save` y qué parámetros pueden sobrescribirla.

## 1. Carga del archivo: `handleFileSelect(evt)`

Definida hacia la línea 9164 de [`stardew-predictor.js`](../stardew-predictor.js).

1. Decide si el archivo está **comprimido** con una heurística: si ocupa menos de 512.000 bytes (unos 500 KB), se asume que es una partida comprimida de Nintendo Switch. Hay que decidirlo antes de leer, porque un archivo comprimido se lee como `ArrayBuffer` y uno normal como texto.
2. Oculta los resultados y el historial de cambios, muestra la barra de progreso y vacía el selector de jugador de la pestaña *Enchants*.
3. Lee el archivo con `FileReader`, actualizando la barra de progreso del 20 % al 80 %.
4. Al terminar:
   - si está comprimido: `pako.inflate(..., { to: 'string' })` y después `$.parseXML`;
   - si no: `$.parseXML(texto)`.
   Si falla, se muestra un error con la traza en `#parse-error`.
5. Llama a `updateOutput(xmlDoc)`.

`updateOutput(xmlDoc)` escribe el resultado de `parseSummary(xmlDoc)` en `#out-summary`, llama a `updateTab()` para **todas** las pestañas y muestra el panel de resultados. Cualquier excepción se captura y se muestra como "Save Parse Error".

Si la URL contiene `id` o `gameid`, al final de `window.onload` se llama directamente a `updateOutput()` sin argumento, y `parseSummary` trabaja solo con los valores por defecto y los parámetros de la URL.

## 2. Análisis: `parseSummary(xmlDoc)`

Esta función, de unas 3.800 líneas, hace cuatro cosas en orden:

1. Define las tablas de datos del juego (ver [arquitectura](02-arquitectura.md#tablas-de-datos-del-juego)).
2. Asigna los **valores por defecto** de `save` (línea 3373 en adelante).
3. Si hay XML, **lee la partida** y sobrescribe esos valores.
4. Aplica los **parámetros de URL**, calcula valores derivados, ajusta precios por versión y genera el HTML del resumen.

### Detección de versión

```js
save.version = $(xmlDoc).find('gameVersion').first().text();
```

Las partidas antiguas no tienen el elemento `gameVersion`. En ese caso se asume `"1.2"` y se sube a `"1.3"` o `"1.4"` si existen las marcas `hasApplied1_3_UpdateChanges` o `hasApplied1_4_UpdateChanges` con valor `true`. Todas las comparaciones de versión posteriores usan `compareSemVer(a, b)`, que devuelve `1`, `0` o `-1`.

Además, `save.ns_prefix` guarda el prefijo del espacio de nombres XML (`xsi` o `p3`), que varía según la plataforma. Se usa para leer atributos de tipo como `xsi:type="LibraryMuseum"`.

### Ubicación de las estadísticas según la versión

El formato de la partida ha cambiado varias veces, por eso la lectura tiene tres ramas:

| Versión | Dónde están las estadísticas | Granjeros adicionales (*farmhands*) |
|---------|------------------------------|--------------------------------------|
| 1.2 | `SaveGame > stats` | No hay multijugador |
| 1.3 a 1.5 | `player > stats` (y `stat_dictionary` desde 1.4 para `timesEnchanted` y `trashCansChecked`) | Elementos `farmhand` |
| 1.6 | `player > stats > Values > item` (diccionario clave/valor) | `farmhands > Farmer` |

### Multijugador

Muchas predicciones dependen del jugador (geodas, cajas misteriosas, encantamientos, boletos de premio y regalos de Winter Star), por eso varias propiedades son **arrays con un elemento por jugador**. El índice 0 es siempre el anfitrión:

- `save.names[]`, `save.gender[]`
- `save.mp_ids[]`: `UniqueMultiplayerID` de cada jugador, como `bigInt`, porque son enteros de 64 bits
- `save.geodesCracked[]`, `save.mysteryBoxesOpened[]`, `save.ticketPrizesClaimed[]`, `save.timesEnchanted[]`, `save.trashCansChecked[]`

Las pestañas con predicción por jugador muestran un selector (`<id>-player-select`) cuando hay más de un jugador.

### Referencia del objeto `save`

Valores de estado de la partida (no se incluyen las tablas de datos):

| Propiedad | Por defecto | Origen en la partida |
|-----------|-------------|----------------------|
| `version` | `"1.6"` | `gameVersion` o marcas `hasApplied1_x_UpdateChanges` |
| `gameID` | `null` | `uniqueIDForThisGame` |
| `farmName` | `"Unknown Farm"` | `player > farmName` + tipo de granja (`whichFarm`) |
| `names`, `gender`, `mp_ids` | `[]` | Datos del anfitrión y de cada *farmhand* |
| `daysPlayed` | `1` | Estadística `daysPlayed` |
| `year` | `1` | `SaveGame > year` |
| `niceDate` | `''` | `dayOfMonth`, `currentSeason` y `year`; por ejemplo "Day 5 of Spring, Year 2" |
| `geodesCracked` | `[0]` | Estadística `geodesCracked` |
| `mysteryBoxesOpened` | `[0]` | Estadística `MysteryBoxesOpened` (1.6) |
| `ticketPrizesClaimed` | `[0]` | Estadística `ticketPrizesClaimed` (1.6) |
| `timesEnchanted` | `[0]` | Estadística `timesEnchanted` (1.5 o superior) |
| `trashCansChecked` | `[0]` | Estadística `trashCansChecked` (1.4 o superior) |
| `deepestMineLevel` | `0` | `player > deepestMineLevel` |
| `timesFedRaccoons` | `0` | `SaveGame > timesFedRaccoons` (1.6) |
| `visitsUntilY1Guarantee` | `-1` | `SaveGame > visitsUntilY1Guarantee` (semillas de col lombarda garantizadas en el carrito el año 1) |
| `dailyLuck` | `-0.1` | No se lee; es una suposición conservadora que se puede cambiar por URL |
| `luckLevel` | `0` | No se lee; nivel de bufos de suerte |
| `useLegacyRandom` | `false` | `useLegacyRandom` (1.6) |
| `hardmodeMines` | `false` | `minesDifficulty > 0` (1.5 o superior) |
| `canHaveChildren` | `false` | Cónyuge y menos de 2 hijos (solo 1.2) |
| `quarryUnlocked` | `false` | Carta `ccCraftsRoom` |
| `greenhouseUnlocked` | `false` | Carta `ccPantry` |
| `desertUnlocked` | `false` | Carta `ccVault` |
| `theaterUnlocked` | `false` | Carta `ccMovieTheater` sin `ccMovieTheaterJoja` |
| `hasSpecialCharm` | `false` | Carta `HasSpecialCharm` (1.6) o elemento `hasSpecialCharm` (antes) |
| `gotMysteryBook` | `false` | Carta `GotMysteryBook` |
| `leoMoved` | `false` | Carta `leoMoved` |
| `hasFurnaceRecipe` | `false` | Receta `Furnace` del anfitrión |
| `hasGarbageBook` | `false` | Estadística `Book_Trash > 0` (libro *The Alleyway Buffet*) |
| `ccComplete` | `false` | Evento visto `191393` |
| `jojaComplete` | `false` | Evento visto `502261` |
| `qiCropsActive` | `false` | Pedido especial con la regla `DROP_QI_BEANS` (1.5 o superior) |
| `characters` | Lista fija de 34 PNJ | PNJ presentes en las ubicaciones, filtrando animales y monstruos; Krobus, Sandy y Leo solo si se cumplen sus condiciones |
| `donatedItems` | Objetos no donables | Se añaden las piezas del museo (`LibraryMuseum > museumPieces`) |
| `dayAdjust` | `0` | Solo por URL; corrige desfases de días en partidas multijugador antiguas |
| `ns_prefix` | - | Prefijo del espacio de nombres XML |

Valores derivados que se calculan después de aplicar la URL:

- `save.originalGuarantee`: número de visitas al carrito que se sorteó el día 1 para la col lombarda garantizada. Se reconstruye a partir de `visitsUntilY1Guarantee` y los días jugados. Con `vg=-99` se vuelve a sortear con `new CSRandom(12 * gameID).Next(2, 31)`.
- `save.dailyLuck` se limita al rango [-0,1, 0,1]. Si el jugador tiene el amuleto especial, se le suma 0,025 al generar el resumen.

## 3. Parámetros de URL

`overrideSaveData(prop, longName, shortName, type)` comprueba si la URL contiene el nombre largo o la abreviatura (sin distinguir mayúsculas; el largo tiene prioridad) y, si es así, sobrescribe `save[prop]`. Devuelve `true` si hubo cambio, y ese resultado se guarda en `wasChanged` para marcar con un asterisco (`*`) los valores sobrescritos en el resumen.

Tipos admitidos: `text`/`string`, `bigint` (valida que sea numérico), `num`/`int`, `array` (sobrescribe solo el índice 0, el anfitrión) y `bool` (cualquier valor distinto de `0` es verdadero).

| Nombre largo | Corto | Tipo | Propiedad | Efecto |
|--------------|-------|------|-----------|--------|
| `version` | `v` | texto | `version` | Versión del juego que se simula |
| `gameID` | `id` | bigint | `gameID` | Semilla de la partida |
| `dayAdjust` | `da` | int | `dayAdjust` | Desplaza los días jugados |
| `daysPlayed` | `dp` | int | `daysPlayed` | Días jugados; mueve el punto de partida de los calendarios |
| `geodesCracked` | `gc` | array | `geodesCracked[0]` | Geodas abiertas por el anfitrión |
| `mysteryBoxesOpened` | `mb` | array | `mysteryBoxesOpened[0]` | Cajas misteriosas abiertas |
| `ticketPrizesClaimed` | `pt` | array | `ticketPrizesClaimed[0]` | Premios de boletos reclamados |
| `timesEnchanted` | `te` | array | `timesEnchanted[0]` | Encantamientos realizados |
| `trashCansChecked` | `tc` | array | `trashCansChecked[0]` | Cubos de basura revisados |
| `deepestMineLevel` | `dml` | int | `deepestMineLevel` | Nivel más profundo de la mina (máximo 120) |
| `timesFedRaccoons` | `tfr` | int | `timesFedRaccoons` | Veces que se ha ayudado a los mapaches |
| `visitsUntilY1Guarantee` | `vg` | int | `visitsUntilY1Guarantee` | Cuenta atrás de la col lombarda; `-1` desactiva y `-99` vuelve a sortear |
| `dailyLuck` | `dl` | num | `dailyLuck` | Suerte diaria, limitada a [-0,1, 0,1] |
| `luckLevel` | `ll` | int | `luckLevel` | Nivel de bufos de suerte |
| `canHaveChildren` | `chc` | bool | `canHaveChildren` | Pregunta del bebé (eventos nocturnos de 1.2) |
| `quarryUnlocked` | `qu` | bool | `quarryUnlocked` | Cantera desbloqueada |
| `desertUnlocked` | `du` | bool | `desertUnlocked` | Desierto desbloqueado |
| `greenhouseUnlocked` | `gu` | bool | `greenhouseUnlocked` | Invernadero reparado |
| `hasFurnaceRecipe` | `hfr` | bool | `hasFurnaceRecipe` | Receta del horno |
| `hasSpecialCharm` | `hsc` | bool | `hasSpecialCharm` | Amuleto de la suerte especial |
| `leoMoved` | `leo` | bool | `leoMoved` | Leo vive en el valle |
| `hasGarbageBook` | `hgb` | bool | `hasGarbageBook` | Leído *The Alleyway Buffet* |
| `gotMysteryBook` | `gmb` | bool | `gotMysteryBook` | Obtenido el *Book of Mysteries* |
| `hardmodeMines` | `hm` | bool | `hardmodeMines` | Minas en modo difícil |
| `useLegacyRandom` | `leg` | bool | `useLegacyRandom` | Semillas al estilo antiguo (ver [generador aleatorio](04-generador-aleatorio.md)) |
| `theaterUnlocked` | `tu` | bool | `theaterUnlocked` | Cine desbloqueado (versión no Joja) |
| `ccComplete` | `cc` | bool | `ccComplete` | Centro comunitario restaurado |
| `jojaComplete` | `jc` | bool | `jojaComplete` | Desarrollo comunitario Joja completado |
| `qiCropsActive` | `qc` | bool | `qiCropsActive` | Pedido especial *Qi's Crop* activo |

Si se cambia `dayAdjust` (con un valor positivo) o `daysPlayed`, se recalcula `save.year` y se borra `niceDate`, de modo que el resumen muestra solo "N days played".

Además de este código, la tabla de parámetros aparece documentada para el usuario en la sección "Advanced Usage" de [`index.html`](../index.html). Si se añade un parámetro, hay que actualizar los tres sitios: la llamada a `overrideSaveData`, la URL para compartir y la tabla del HTML.

### URL para compartir

Tras aplicar los parámetros, `parseSummary` construye `share_URL` y la muestra en `#share_URL`. Incluye siempre `id`, `v`, `dp`, `dl`, `ll`, `dml`, `vg`, `gc`, `mb`, `te`, `tc`, `pt` y `tfr`, y añade `da` y los booleanos solo cuando no tienen su valor por defecto. Así, cualquiera puede reproducir las mismas predicciones sin el archivo de partida.

## 4. Ajustes de precios por versión

Al final del análisis se corrigen algunos precios de `save.objects` según la versión, porque cambiaron entre parches y afectan sobre todo a los precios del carrito:

| Versión | Ajustes |
|---------|---------|
| anterior a 1.1 | `_424` = 160, `_426` = 300, `_444` = 100 |
| anterior a 1.4 | `_424` = 200, `_426` = 375 |
| anterior a 1.5 | `_444` = 175 |
| anterior a 1.6 | `_251` = 500, `_459` = 200, `_773` = 500 |

Las ramas son excluyentes (`if / else if`): se aplica solo la primera que se cumple.

## 5. Resumen

El HTML que devuelve `parseSummary` es una tabla de dos columnas con el Game ID, la versión, el granjero y la granja, la fecha, los contadores por jugador y el estado de cada desbloqueo. Si `gameID` sigue siendo `null` (no hay partida ni `id` en la URL), se devuelve directamente un error fatal.
