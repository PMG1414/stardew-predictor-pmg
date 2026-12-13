# 08 - Internacionalización (análisis previo)

Este documento prepara el futuro soporte de **varios idiomas**, empezando por inglés (el actual) y español. Analiza dónde está hoy el texto visible, qué obstáculos hay y qué estrategia se propone. **No describe nada implementado**: es una propuesta de trabajo.

## Situación actual

La aplicación no tiene ninguna infraestructura de traducción: todo el texto está escrito directamente en inglés, repartido entre el HTML y el JavaScript.

### Inventario de textos visibles

| Origen | Dónde | Volumen aproximado | Dificultad |
|--------|-------|--------------------|------------|
| Textos estáticos de la página | [`index.html`](../index.html): títulos, "About", instrucciones, tabla de parámetros, etiquetas de pestañas, introducciones (`<id>-intro`), listas de avisos, botones, opciones de búsqueda y pie | Unas 720 líneas, muchas con párrafos largos que incluyen enlaces y `<span>` | Media: mucho volumen, pero es texto estático |
| Historial de cambios | `#changelog` en `index.html` y [`README.md`](../README.md) | Unas 50 entradas | Baja; se puede dejar en inglés |
| HTML generado en las predicciones | Las 22 funciones `predictX` en [`stardew-predictor.js`](../stardew-predictor.js): cabeceras de tablas, textos de celdas, leyendas | **375** líneas `output +=` | Alta: frases construidas por concatenación |
| Resumen de la partida | `parseSummary()`, líneas 3846-3943: "Game ID", "Farmer X of Y", "Quarry is not unlocked"... | Unas 40 frases | Media: frases con negación concatenada (`'Quarry is ' + (x ? "" : "not") + ' unlocked'`) |
| Mensajes dinámicos | `$('#<id>-note').html(...)`, textos de botones ("Reset Browsing", "Clear Search Results & Reset Browsing"), "Show"/"Hide", errores ("Save Parse Error", "Fatal Error...") | Unos 40 | Baja |
| Nombres de estaciones y días | `save.seasonNames`, `save.dayNames` (línea 192) y cabeceras de calendario escritas a mano (`M T W Th F Sa Su`) | 39 usos de `seasonNames`/`dayNames` | Baja |
| Fechas | `save.niceDate = 'Day N of Season, Year Y'`, cabeceras tipo `monthName + ' Year ' + year` | Decenas | Media: el orden de las palabras cambia entre idiomas |
| Nombres de objetos del juego | `save.objects[*].name`, `save.furniture`, `save.shirts`, `save.weapons`, `save.boots`, listas locales en cada `predictX` (libros, regalos, encantamientos, bendiciones, mapas...) | **Miles** de nombres | Muy alta (ver abajo) |
| Nombres de PNJ | `save.characters` y listas en Winter Star, Desert Festival... | Unas 40 | Baja: en la versión española del juego los nombres propios apenas cambian |
| Nombres de granja | `farmTypes` en `parseSummary` | 8 | Baja |
| Textos del navegador | `<title>`, metaetiquetas `og:*`, `alt` de las imágenes, `data-tooltip` | Decenas | Baja |

### El problema principal: los nombres de objetos son también identificadores

Los nombres en inglés no solo se **muestran**: el código también los usa como **claves** en varios sitios, así que no basta con traducirlos donde están:

1. **Enlaces a la wiki**: `wikify(nombre)` genera la URL a partir del nombre en inglés (`https://stardewvalleywiki.com/Prismatic_Shard`). Se llama 145 veces.
2. **Estado de donaciones**: `save.donatedItems` está indexado por nombre en inglés (`'Coal'`, `'Golden Pumpkin'`...) y se rellena con `save.objects[id].name`.
3. **Comparaciones en la lógica**: por ejemplo, `save.objects[...].name === 'Rare Seed'` en el carrito, `key == "Cork Bobber"` en cajas misteriosas o `weatherTown == 'Rain'` en el tiempo. Si se traduce el valor, la comparación falla y **cambia la predicción**, no solo el texto.
4. **Búsqueda**: el texto del usuario se compara con los nombres generados. Si se muestran en español, el buscador debe buscar en español, o en ambos idiomas.
5. **Tablas que mezclan datos y presentación**: por ejemplo, `makeoverChoices` contiene directamente HTML con nombres de prendas y `<br/>`, y las tablas de regalos incluyen cantidades en el texto (`'Gold Bar (5)'`).

Por tanto, el principio básico de la traducción será: **separar el identificador interno (que sigue en inglés) del texto mostrado (que se traduce)**.

## Estrategia propuesta

### 1. Infraestructura mínima

Mantener la filosofía del proyecto, sin compilación ni dependencias nuevas:

- Archivos de idioma como scripts que definan un objeto global, por ejemplo `i18n/en.js` e `i18n/es.js`:

  ```js
  window.I18N = window.I18N || {};
  window.I18N.es = {
  	"summary.gameId": "ID de partida: {id}",
  	"season.0": "Primavera",
  	"button.resetBrowsing": "Reiniciar navegación",
  	// ...
  };
  ```

- Una función `t(clave, parámetros)` que busque en el idioma activo, recurra al inglés si falta la clave y sustituya marcadores `{nombre}`.
- Detección del idioma, por orden de prioridad: parámetro de URL `lang` (coherente con el sistema actual de parámetros), preferencia guardada en `localStorage`, `navigator.language` y, por último, inglés.
- Un selector de idioma visible en la cabecera.
- Incluir `lang` en la URL para compartir.

### 2. Textos estáticos del HTML

- Marcar los elementos con atributos `data-i18n="clave"` (texto plano) o `data-i18n-html="clave"` (párrafos con enlaces) y una función que los recorra al cargar.
- Dejar el texto inglés dentro del HTML como valor por defecto, para que la página siga siendo legible aunque falle el JavaScript.
- Añadir el atributo `lang` a la etiqueta `<html>` (ahora no lo tiene), actualizarlo según el idioma y traducir también `<title>`.

### 3. Textos generados en JavaScript

- Sustituir los literales por llamadas a `t()`, función a función.
- Convertir las frases concatenadas en **plantillas completas**. En vez de `'Quarry is ' + (x ? "" : "not") + ' unlocked'`, usar dos claves (`summary.quarry.unlocked` y `summary.quarry.locked`). El orden de las palabras y la concordancia del español no permiten traducir fragmentos sueltos.
- Fechas: una plantilla por formato (`"date.long": "Día {day} de {season}, año {year}"`) y abreviaturas de días de la semana traducibles.
- Números: `addCommas()` usa la coma como separador de miles. En español lo correcto es el punto (o un espacio). Se puede sustituir por `Number.prototype.toLocaleString(idioma)`.

### 4. Nombres de objetos

- Mantener `name` (inglés) como identificador interno en todas las tablas y añadir un nombre mostrado por idioma, ya sea dentro de cada entrada o en un diccionario aparte indexado por ID (`"_74": "Fragmento prismático"`).
- Crear una función única para pintar un objeto, por ejemplo `itemLabel(id o nombre)`, que devuelva el texto traducido y el enlace a la wiki. `wikify()` seguiría recibiendo el nombre inglés para construir la URL.
- **Fuente de las traducciones**: el juego incluye traducciones oficiales al español en sus archivos de contenido (`Content/Strings/*.es-ES` y `Content/Data/*.es-ES`). Es preferible extraerlas con un script en lugar de traducir a mano, para que coincidan con lo que ve el jugador.
- **Wiki en español**: existe <https://es.stardewvalleywiki.com/>, pero los títulos de las páginas están en español. Habría que mapear las URL o, como solución inicial, enlazar siempre a la wiki inglesa.
- **Buscador**: buscar sobre el nombre mostrado y también sobre el inglés, para que funcione con cualquiera de los dos.

### 5. Cambio de idioma en caliente

Ahora mismo el XML de la partida no se conserva tras el análisis. Para cambiar de idioma sin volver a cargar el archivo hay dos opciones:

- **Sencilla**: recargar la página con `?lang=es` y pedir de nuevo el archivo (o conservar los parámetros de la URL para compartir).
- **Mejor experiencia**: guardar `xmlDoc` en una variable y volver a llamar a `updateOutput(xmlDoc)` tras cambiar de idioma. Hay que tener en cuenta que `parseSummary` reinicializa `save` en cada llamada.

## Riesgos

- **Romper predicciones al traducir**: es el riesgo más grave. Cualquier cadena usada en una comparación o como clave (ver la lista anterior) debe seguir en inglés internamente. Antes de empezar conviene preparar una **prueba de regresión**: guardar el HTML de todas las pestañas en inglés para varias semillas (`?id=...`) y comprobar que sigue siendo idéntico después de cada refactor.
- **Volumen**: 375 líneas de `output +=` y miles de nombres. Hay que trabajar pestaña a pestaña, en cambios pequeños.
- **Archivo monolítico**: con más de 9.000 líneas en un solo archivo, los conflictos con el repositorio original serán frecuentes si se quieren seguir incorporando sus cambios.
- **HTML en las traducciones**: los textos con enlaces se insertan con `innerHTML`. Las traducciones deben considerarse código de confianza y nunca construirse con datos del usuario. Los nombres de granja y granjero ya se leen con `.html()` precisamente por eso.
- **Textos largos**: el español suele ocupar un 20-30 % más que el inglés, lo que puede afectar a las etiquetas de las pestañas (que usan `<br/>`) y a las tablas.

## Orden de trabajo sugerido

1. Crear la prueba de regresión del HTML generado.
2. Añadir la infraestructura (`t()`, archivos de idioma, detección de idioma, selector y parámetro `lang`) sin cambiar ningún texto.
3. Traducir los textos estáticos de `index.html`, que no tienen riesgo para la lógica.
4. Traducir el resumen, los mensajes, los botones, las estaciones, los días y las fechas.
5. Introducir la separación entre identificador y nombre mostrado para objetos, y generar el diccionario español a partir de los datos del juego.
6. Recorrer las pestañas una a una sustituyendo los textos de `predictX`, empezando por las más sencillas (Mine Chests, Gem Birds y Trains) y terminando por las más complejas (Traveling Cart, Geodes y Mystery Boxes).
7. Adaptar el buscador y los enlaces a la wiki.
8. Decidir qué hacer con el historial de cambios: dejarlo en inglés o mantener dos versiones.
