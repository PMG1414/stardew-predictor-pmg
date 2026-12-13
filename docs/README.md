# Documentación de Stardew Predictor (español)

Esta carpeta contiene la documentación técnica en español del proyecto **Stardew Predictor**, una aplicación web que simula el generador de números aleatorios de [Stardew Valley](https://stardewvalley.net/) para "predecir" eventos del juego (niveles especiales de las minas, contenido de geodas, inventario del carrito ambulante, trenes, etc.).

La documentación está pensada sobre todo para desarrolladores que quieran entender, mantener o ampliar el código. Incluye además una guía de uso breve y un análisis preparatorio para la futura traducción de la aplicación (inglés y español).

El [`README.md`](../README.md) original del proyecto, en inglés, se mantiene sin cambios.

## Índice

| Documento | Contenido |
|-----------|-----------|
| [01 - Visión general](01-vision-general.md) | Qué es la aplicación, tecnologías, dependencias, licencia y versiones soportadas |
| [02 - Arquitectura](02-arquitectura.md) | Mapa de archivos, orden de carga, estructura del JavaScript y convenciones del DOM |
| [03 - Flujo de datos](03-flujo-de-datos.md) | Lectura de la partida, objeto `save`, multijugador y parámetros de URL |
| [04 - Generador aleatorio](04-generador-aleatorio.md) | Implementación de `System.Random` de C# y cálculo de semillas |
| [05 - Pestañas](05-pestanas.md) | Patrón común de las predicciones y ficha de cada una de las 22 pestañas |
| [06 - Guía de uso](06-guia-de-uso.md) | Cómo usar la aplicación como jugador |
| [07 - Herramientas auxiliares](07-herramientas-auxiliares.md) | Scripts Perl, hojas de sprites y CSS generados |
| [08 - Internacionalización](08-internacionalizacion.md) | Dónde vive el texto visible y propuesta para soportar varios idiomas |
| [09 - Añadir o modificar pestañas](09-anadir-o-modificar-pestanas.md) | Recetas paso a paso para extender la aplicación |
| [10 - Observaciones](10-observaciones.md) | Deuda técnica, rarezas y posibles errores detectados |

## Orden de lectura recomendado

1. Para una primera toma de contacto, lee la [visión general](01-vision-general.md) y la [guía de uso](06-guia-de-uso.md).
2. Antes de tocar código, lee la [arquitectura](02-arquitectura.md), el [flujo de datos](03-flujo-de-datos.md) y el [generador aleatorio](04-generador-aleatorio.md).
3. Para trabajar en una predicción concreta, consulta su ficha en [pestañas](05-pestanas.md) y las recetas de [añadir o modificar pestañas](09-anadir-o-modificar-pestanas.md).
4. Para el proyecto de traducción, lee [internacionalización](08-internacionalizacion.md) y las [observaciones](10-observaciones.md).

## Convenciones de esta documentación

- Los identificadores de código (funciones, variables, IDs del DOM) se escriben en inglés tal y como aparecen en el código.
- Los nombres de pestañas y los términos del juego se mantienen en inglés porque así aparecen en la interfaz actual. Cuando ayuda, se añade la traducción oficial española entre paréntesis, por ejemplo *Traveling Cart* (carrito ambulante).
- Las referencias a líneas de código corresponden a la versión 5.0.8 de la aplicación (commit `b9e7c71`). Si el código cambia, los números de línea pueden quedar desfasados.
