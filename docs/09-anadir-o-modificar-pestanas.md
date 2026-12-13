# 09 - Añadir o modificar pestañas

Recetas para las tareas de mantenimiento más habituales. Antes de empezar, conviene haber leído [arquitectura](02-arquitectura.md) (convenciones de IDs y mecanismo CSS de pestañas) y [generador aleatorio](04-generador-aleatorio.md).

## Probar los cambios

El proyecto **no tiene pruebas automáticas**. La forma de probar es manual:

1. Abrir `index.html` en el navegador, directamente o con un servidor estático (`python -m http.server`).
2. Cargar una partida real o usar `?id=<semilla>&dp=<días>` para tener resultados reproducibles.
3. Comparar con lo que ocurre en el juego. Lo ideal es usar una partida de prueba y guardar justo antes del suceso que se quiere verificar.
4. Revisar la consola del navegador: los errores dentro de `updateOutput` se muestran en pantalla como "Save Parse Error", con la traza.

Para cambios que no deberían alterar resultados (refactorizaciones, traducción), compara el HTML de `out-<id>` antes y después con las mismas semillas.

## Receta 1: añadir una pestaña nueva

Ejemplo: una pestaña `fishing` con calendario mensual.

### 1. HTML ([`index.html`](../index.html))

Dentro de `#tabset-div`, añade el radio y la etiqueta. La posición elegida determina el orden visual; el resto de pestañas está en orden alfabético por su nombre en inglés:

```html
<input type="radio" name="tabset" id="tab-fishing" >
<label for="tab-fishing">Fishing<br/>&nbsp;</label>
```

Dentro de `.tab-panels`, añade la sección **en la misma posición relativa** que el radio:

```html
<section id="sec-fishing" class="tab-panel">
<h3>Fishing</h3>
<p class="intro" id="fishing-intro">Descripción de la pestaña.</p>
<p class="note" id="fishing-note"></p>
<fieldset id="fishing-buttons"><div class="buttons">
<button id="fishing-prev-year" type="button" class="browse">&lt;&lt; Previous Year</button>
<button id="fishing-prev-month" type="button" class="browse">&lt; Previous Month</button>
<button id="fishing-reset" type="button" class="browse">Reset Calendar</button>
<button id="fishing-next-month" type="button" class="browse">Next Month &gt;</button>
<button id="fishing-next-year" type="button" class="browse">Next Year &gt;&gt;</button>
</div></fieldset>
<output id="out-fishing"> </output>
</section>
```

Reglas:

- El prefijo (`fishing`) **no puede contener guiones**, porque los manejadores hacen `id.split('-')[0]`.
- Los botones deben tener la clase `browse` (o `search` en el caso de la búsqueda) para que `initializeHandlers()` los conecte.

### 2. CSS ([`stardew-predictor.css`](../stardew-predictor.css))

Añade una regla más al bloque comentado con "This needs new entries every time we add a new tab". Con 23 pestañas, la nueva es:

```css
.tabset > input:nth-child(45):checked ~ .tab-panels > .tab-panel:nth-child(23)
```

La regla de la pestaña N es `input:nth-child(2N-1)` y `.tab-panel:nth-child(N)`. Recuerda poner una coma al final de la regla anterior.

### 3. JavaScript ([`stardew-predictor.js`](../stardew-predictor.js))

Escribe la función de predicción junto a las demás, antes de `updateTab`, siguiendo el patrón descrito en [pestañas](05-pestanas.md#patrón-común-de-las-funciones-predictx):

```js
function predictFishing(isSearch, offset) {
	// logic from StardewValley.<Clase>.<Método>()
	var output = '', rng, day, week, weekDay, month, year, tclass;
	if (typeof(offset) === 'undefined') {
		offset = 28 * Math.floor(save.daysPlayed / 28);
	}
	$('#fishing-prev-year').prop("disabled", offset < 112).val(offset - 112);
	$('#fishing-prev-month').prop("disabled", offset < 28).val(offset - 28);
	$('#fishing-reset').val('reset');
	$('#fishing-next-month').val(offset + 28);
	$('#fishing-next-year').val(offset + 112);
	month = Math.floor(offset / 28);
	year = 1 + Math.floor(offset / 112);
	// ... generar la tabla usando CSRandom y getRandomSeed ...
	return output;
}
```

Y añade la rama correspondiente en `updateTab()`:

```js
} else if (tabID === 'fishing') {
	output = predictFishing(isSearch, offset);
```

No hace falta registrar nada más: `updateOutput()` recorre automáticamente todos los radios `tabset` y llamará a la nueva pestaña.

### 4. Si la pestaña necesita datos nuevos de la partida

Hay que tocar varios puntos de `parseSummary()`:

1. **Valor por defecto**: `save.miDato = ...;` junto al resto (hacia la línea 3373).
2. **Lectura del XML**: en la rama de versión que corresponda. Ten en cuenta las diferencias de formato entre 1.2, 1.3-1.5 y 1.6 (ver [flujo de datos](03-flujo-de-datos.md)). Si el dato es por jugador, guárdalo como array y rellénalo también para los *farmhands*.
3. **Parámetro de URL**: `wasChanged.miDato = overrideSaveData("miDato", "miDato", "md", "int");`.
4. **URL para compartir**: añadir `&md=` a `share_URL`.
5. **Resumen**: añadir la línea al HTML del resumen, con el asterisco `wasChanged`.
6. **Documentación para el usuario**: añadir la fila a la tabla de "Advanced Usage" en `index.html`.

### 5. Publicar

- Sube la versión en el parámetro anti-caché `stardew-predictor.js?v=X.Y.Z` de `index.html`.
- Añade una entrada al historial de cambios tanto en [`README.md`](../README.md) como en `#changelog` de `index.html`.

## Receta 2: actualizar tras un parche del juego

1. **Obtener la referencia**: descompila `Stardew Valley.dll` (por ejemplo, con ILSpy) y desempaqueta los archivos de contenido (`Content/Data/*.xnb`, por ejemplo con StardewXnbHack). Los comentarios de cada `predictX` indican qué clase y método replican.
2. **Datos**: actualiza las tablas de `parseSummary()` (`save.objects`, `save.furniture`, `save.shirts`, `save.geodeContents`...) con los objetos nuevos o modificados. Respeta el formato de clave con guion bajo (`"_123"`).
3. **Precios**: si un parche cambia precios que afectan a la predicción, añade o modifica el bloque de ajustes por versión del final de `parseSummary` (ver [flujo de datos](03-flujo-de-datos.md#4-ajustes-de-precios-por-versión)).
4. **Lógica**: compara el método del juego con la función JavaScript, prestando especial atención a:
   - el **número y orden de tiradas** del generador (calentamientos y tiradas descartadas);
   - la forma de construir la **semilla** (`getRandomSeed`, cadenas para `getHashFromString` y conversiones a 32 bits);
   - las condiciones nuevas que dependan del estado de la partida.
5. **Compatibilidad**: no elimines la lógica antigua. Envuelve la nueva en `if (compareSemVer(save.version, "X.Y") >= 0)` para que las partidas antiguas sigan prediciéndose bien.
6. **Detección de versión**: si el parche cambia el formato del XML, actualiza la lectura en `parseSummary`.
7. **Pruebas**: verifica con una partida de la nueva versión y con otra antigua.

## Receta 3: modificar una pestaña existente

1. Localiza la función en la [tabla de pestañas](05-pestanas.md#resumen) y lee su comentario de referencia al código del juego.
2. Si cambias el número de columnas o el formato, revisa que la rama de **búsqueda** y la de **navegación** sigan siendo coherentes. En varias pestañas (Geodes, Mystery Boxes, Cart) la búsqueda duplica casi por completo el código de la navegación.
3. Si añades botones, sigue la convención de IDs y asígnales el offset con `.val()` en cada llamada.
4. Si añades un selector de jugador (`select.player`), recuerda que `selectHandler` obtiene el offset del botón `<id>-next` restándole 20. Si tu paginación es distinta, adapta el manejador. Vacía también el selector en `handleFileSelect` (ver [observaciones](10-observaciones.md)).
