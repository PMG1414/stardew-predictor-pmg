# 07 - Herramientas auxiliares

Además de la aplicación web, el repositorio incluye varios scripts Perl y recursos gráficos. Ninguno es necesario para ejecutar la aplicación; sirven para regenerar archivos o para análisis fuera del navegador.

## Requisitos

Para ejecutar los scripts hace falta un intérprete de **Perl 5**. En Windows se puede usar [Strawberry Perl](https://strawberryperl.com/) o el Perl incluido con Git Bash. Solo se usan módulos estándar (`List::Util` y `Scalar::Util`).

## Generadores de CSS de sprites

Los iconos de la aplicación se dibujan con la técnica de **sprites CSS**: cada `<img>` tiene como `src` la imagen transparente `blank.png` y el CSS le asigna como fondo una hoja de sprites con un `background-position` concreto, según el `id` del elemento. Tres de estos CSS se generan con scripts porque contienen cientos de reglas repetitivas.

Todos imprimen el resultado por la salida estándar, que hay que redirigir al archivo CSS:

```bash
perl wallpaper_css_gen.pl > wallpaper.css
perl shirt_css_gen.pl > shirt.css
perl cactis_css_gen.pl > cactis.css
```

| Script | Genera | Hoja de sprites | Selectores |
|--------|--------|-----------------|------------|
| [`wallpaper_css_gen.pl`](../wallpaper_css_gen.pl) | [`wallpaper.css`](../wallpaper.css) | `walls_and_floors.png` (256 px de ancho) | `img#wp_1` a `img#wp_112` (papeles de 16×48 px) e `img#fl_1` a `img#fl_56` (suelos de 32×32 px, a partir de y = -336) |
| [`shirt_css_gen.pl`](../shirt_css_gen.pl) | [`shirt.css`](../shirt.css) | `shirt_sprites.png` (512 px de ancho) | `img#shirt_1` a `img#shirt_128` (32×32 px) |
| [`cactis_css_gen.pl`](../cactis_css_gen.pl) | [`cactis.css`](../cactis.css) | `FreeCactuses.png` | `img#c_top_N`, `img#c_mid_N` (0-23) e `img#c_bot_N` (0-15): partes del "Free Cactis" a escala ×3 |

Si se añaden elementos a una hoja de sprites (por ejemplo, camisas nuevas de un parche), hay que ampliar el bucle del script correspondiente (`$i < 128`, etc.), regenerar el CSS y asegurarse de que el código JavaScript usa el `id` correcto.

### Iconos generales

`all_icons.png` contiene los iconos de geodas, eventos nocturnos, estaciones, tipos de nivel de mina, etc. Sus reglas **no se generan**: están escritas a mano en [`stardew-predictor.css`](../stardew-predictor.css) y se referencian desde el JavaScript con IDs como `icon_m` (setas), `event_f` (hada), `geode_r` (geoda) o `sea_0` (primavera).

## `bruteforce.pl`: búsqueda de semillas

[`bruteforce.pl`](../bruteforce.pl) (versión 3.0) busca por fuerza bruta **Game IDs "buenos"** para empezar una partida. Recorre un rango de IDs y, para cada uno:

1. Simula el carrito ambulante durante las primeras `$cart_weeks` semanas y exige que aparezca la col lombarda (o sus semillas) y todos los objetos del hash `%need`. Los objetos de `%check` solo se informan.
2. Simula las geodas 16 a `$max_geodes` buscando un fragmento prismático (*Prismatic Shard*). Si `$shard_required` es distinto de cero, es obligatorio encontrarlo.
3. Imprime los IDs que cumplen las condiciones y en qué fecha aparece cada objeto.

La configuración se edita directamente en la función `doSearch`, al final del archivo:

```perl
my $ID_Start = 100000000;
my $ID_End = 110000000;
my $max_geodes = 99;
my $shard_required = 1;
my $cart_weeks = 10;
my %need = ( q(Nautilus Shell) => -1, q(Apple) => -3, ... );
```

Ejecución:

```bash
perl bruteforce.pl
```

**Importante**: el script implementa la lógica de la versión **1.4** del juego (semillas por suma, listas de objetos de 1.4). No es válido para partidas de 1.6 que no usen `useLegacyRandom`, porque no implementa xxHash ni la nueva lógica del carrito.

## Otros recursos gráficos

| Archivo | Uso |
|---------|-----|
| `blank.png` | Imagen transparente sobre la que se dibujan todos los sprites |
| `favicon_p.png` | Icono de la pestaña del navegador |
| `og-embed-image.png` | Imagen de previsualización para redes sociales (metaetiquetas `og:image` y `twitter:image`) |

Las imágenes recortadas del juego son propiedad de ConcernedApe.
