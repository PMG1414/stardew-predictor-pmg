# 01 - Visión general

## Qué hace la aplicación

Stardew Valley usa un generador de números pseudoaleatorios **determinista**: con la misma semilla produce siempre la misma secuencia. Cada partida tiene un identificador único (`uniqueIDForThisGame`, conocido como *Game ID* o semilla de la partida), y casi todos los sucesos "aleatorios" del juego se calculan a partir de ese ID combinado con datos como los días jugados, el número de geodas abiertas o el nivel de la mina.

Stardew Predictor replica en JavaScript tanto el generador de C# como la lógica concreta del juego que lo usa, de modo que puede calcular de antemano qué va a ocurrir. Por ejemplo:

- qué niveles de la mina serán de setas (*mushroom floor*) o estarán infestados de monstruos;
- qué saldrá de cada geoda, caja misteriosa (*Mystery Box*) o encantamiento;
- qué venderán el carrito ambulante (*Traveling Cart*), Krobus, Sandy o el librero (*Bookseller*);
- cuándo pasarán los trenes, qué eventos nocturnos habrá o qué tiempo hará.

La aplicación funciona de dos formas:

1. **Leyendo una partida guardada**: el usuario selecciona el archivo de guardado y la aplicación extrae el Game ID, la fecha, las estadísticas y los desbloqueos relevantes.
2. **Sin partida**, a partir de parámetros en la URL (`?id=12345&dp=250...`). Es útil para explorar semillas o compartir predicciones.

## Tecnologías y dependencias

La aplicación es **100 % estática**: HTML, CSS y JavaScript que se ejecutan en el navegador. No hay servidor, proceso de compilación, `package.json` ni gestor de dependencias. Las librerías de terceros vienen como archivos minificados en la raíz del repositorio.

| Librería | Archivo | Uso |
|----------|---------|-----|
| [jQuery 3.2.1](https://jquery.com/) | [`jquery-3.2.1.min.js`](../jquery-3.2.1.min.js) (respaldo; se carga primero desde el CDN de Google) | Manipulación del DOM y lectura del XML de la partida |
| [BigInteger.js](https://github.com/peterolson/BigInteger.js) | [`BigInteger.min.js`](../BigInteger.min.js) | Enteros de 64 bits: IDs multijugador y algunas semillas |
| [JS xxHash](https://github.com/pierrec/js-xxhash) | [`xxhash.min.js`](../xxhash.min.js) | Hash xxHash32, usado por el juego desde la versión 1.6 para crear semillas |
| [pako](https://github.com/nodeca/pako) | [`pako.min.js`](../pako.min.js) | Descompresión de partidas comprimidas (Nintendo Switch) |
| [semver-compare](https://github.com/substack/semver-compare) | Copiada dentro de `compareSemVer()` | Comparación de versiones del juego |

Código propio:

- [`cs-random.js`](../cs-random.js): implementación de `System.Random` de .NET.
- [`stardew-predictor.js`](../stardew-predictor.js): toda la lógica de la aplicación, unas 9.200 líneas.
- [`index.html`](../index.html) y [`stardew-predictor.css`](../stardew-predictor.css): interfaz y estilos.
- Scripts Perl auxiliares; ver [herramientas auxiliares](07-herramientas-auxiliares.md).

## Versiones de Stardew Valley soportadas

La aplicación detecta la versión del juego a partir de la partida y ajusta la lógica en consecuencia. Soporta partidas de las versiones **1.2, 1.3, 1.4, 1.5 y 1.6** (hasta el parche 1.6.4). Muchas funciones contienen ramas del tipo:

```js
if (compareSemVer(save.version, "1.6") >= 0) {
	// lógica de 1.6
} else {
	// lógica anterior
}
```

Algunas pestañas solo tienen sentido a partir de cierta versión (por ejemplo, *Gem Birds* a partir de 1.5 y *Bookseller* a partir de 1.6). Aun así, todas las pestañas se muestran siempre: como mucho aparece una nota de aviso. Cuando no se carga ninguna partida, se asume la versión `1.6`.

## Autoría, licencia y origen

- Autor original: **MouseyPounds**, con contribuciones de la comunidad mediante pull requests (por ejemplo, la pestaña Krobus o correcciones de BlaDe).
- Repositorio original: <https://github.com/MouseyPounds/stardew-predictor>
- Versión publicada: <https://mouseypounds.github.io/stardew-predictor/>
- Licencia: **MIT** (ver [`LICENSE`](../LICENSE)). Permite modificar y redistribuir el código siempre que se conserve el aviso de copyright y de licencia.
- Las imágenes recortadas del juego son propiedad de ConcernedApe, tal y como indica el pie de página de la aplicación.

## Versión documentada

Esta documentación corresponde a la **v5.0.8** (20 de abril de 2024), la última del historial de cambios del [`README.md`](../README.md). El número de versión aparece en tres sitios que hay que mantener sincronizados: el historial del `README.md`, el historial dentro de [`index.html`](../index.html) (sección `#changelog`) y el parámetro anti-caché `stardew-predictor.js?v=5.0.8` de la etiqueta `<script>`.

## Herramienta complementaria

El propio proyecto recomienda [BlaDe's Map Predictor](https://www.nexusmods.com/stardewvalley/mods/6614), que cubre predicciones que esta aplicación no hace: excavación de artefactos, cultivos gigantes y escaleras de la mina.
