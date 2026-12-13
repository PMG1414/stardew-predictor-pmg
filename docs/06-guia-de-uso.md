# 06 - Guía de uso

Guía breve para usar Stardew Predictor como jugador. Para el detalle de cada pestaña, consulta [pestañas](05-pestanas.md).

> **Aviso de spoilers**: la aplicación intenta adaptar las predicciones a la versión de tu partida, pero algunas pestañas muestran contenido de versiones nuevas aunque tu partida sea antigua.

## Abrir la aplicación

- **Versión publicada**: <https://mouseypounds.github.io/stardew-predictor/>
- **En local**: basta con abrir [`index.html`](../index.html) en un navegador moderno; no hace falta instalar nada. Si quieres que los enlaces de la URL para compartir apunten a tu copia, sírvela con un servidor estático sencillo, por ejemplo `python -m http.server` desde la carpeta del proyecto, y abre `http://localhost:8000/`.

## Opción 1: cargar una partida

1. Pulsa el selector de archivo de la sección **Save File**.
2. Elige el archivo **completo** de la partida, el que se llama como el granjero seguido de un número (por ejemplo `Fred_148093307`). **No** uses `SaveGameInfo`, porque no contiene toda la información necesaria.
3. Espera a que termine la barra de progreso. Aparecerán el resumen y las pestañas.

Ubicaciones habituales de las partidas:

| Sistema | Carpeta |
|---------|---------|
| Windows | `%AppData%\StardewValley\Saves\` |
| macOS y Linux | `~/.config/StardewValley/Saves/` |
| Steam con Proton (Ubuntu) | `~/.steam/debian-installation/steamapps/compatdata/413150/pfx/drive_c/users/steamuser/AppData/Roaming/StardewValley/Saves/` |

Cada partida es una carpeta, y dentro está el archivo con el mismo nombre que la carpeta. Las partidas comprimidas de Nintendo Switch también se aceptan.

## Opción 2: usar la URL sin partida

Puedes obtener predicciones sin archivo añadiendo parámetros a la URL. El único obligatorio es el Game ID:

```
index.html?id=42069&dp=250&du=1
```

En este ejemplo: semilla 42069, 250 días jugados y desierto desbloqueado. La lista completa de parámetros está en la sección **Advanced Usage** de la propia aplicación (pulsa "Show") y en [flujo de datos](03-flujo-de-datos.md#3-parámetros-de-url).

También puedes **combinar** ambas opciones: los parámetros de la URL se aplican después de leer la partida y la sobrescriben. Es útil, por ejemplo, para suponer una suerte diaria distinta (`dl=0.1`) o simular que ya has desbloqueado algo.

## Leer el resumen

Tras cargar, el bloque **Save State Summary** muestra los datos que se usan para predecir:

- Game ID, versión del juego, granjero, granja y fecha.
- Contadores por jugador: geodas abiertas, cajas misteriosas, premios de boletos, encantamientos y cubos de basura.
- Estado de desbloqueos: cantera, desierto, invernadero, centro comunitario, cine, amuleto especial, etc.

Los valores marcados con **asterisco (`*`)** se han sobrescrito con un parámetro de URL.

En **Advanced Usage** aparece además la **URL para compartir** (*share URL*), que reproduce exactamente tus predicciones sin necesidad del archivo.

## Navegar por las pestañas

- Cada pestaña tiene botones de navegación: mes o semana anterior y siguiente, año anterior y siguiente, y **Reset** para volver al punto actual de la partida.
- En las pestañas con calendario, los días pasados, el actual y los futuros se distinguen por color.
- En las pestañas por contador (Geodes, Mystery Boxes, Enchants, Prize Tickets), la fila resaltada es la siguiente que obtendrás.
- En partidas multijugador, algunas pestañas muestran un desplegable **Select Player** para elegir de qué jugador calcular.

## Buscar

Las pestañas Bookseller, Geodes, Krobus, Mystery Boxes, Sandy y Traveling Cart tienen un buscador:

1. Escribe parte del nombre del objeto (no distingue mayúsculas y admite expresiones regulares, por ejemplo `prismatic|iridium`).
2. Elige el rango (años o número de geodas o cajas).
3. Marca la casilla si quieres buscar desde el inicio de la partida en lugar de desde hoy.
4. Pulsa **Search** o Intro. Para volver a la navegación normal, pulsa el botón de reset, que pasa a llamarse "Clear Search Results & Reset Browsing".

## Limitaciones a tener en cuenta

- Las predicciones solo son válidas para partidas **sin mods** que alteren objetos o tiendas.
- Algunas mecánicas dependen de factores impredecibles (suerte diaria real, posición de PNJ, decisiones del jugador). La aplicación lo indica en el texto de cada pestaña.
- La suerte diaria se supone mínima (-0,1) por defecto. Lo que aparece en *Garbage Cans* debería ocurrir incluso con la peor suerte.
