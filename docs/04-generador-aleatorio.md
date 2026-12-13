# 04 - Generador aleatorio y semillas

Toda la precisión de la aplicación depende de dos cosas: replicar **exactamente** el generador de números pseudoaleatorios de .NET y construir **la misma semilla** que construye el juego en cada situación. Un desfase de un solo número en la secuencia da resultados completamente distintos.

## `CSRandom`: réplica de `System.Random`

[`cs-random.js`](../cs-random.js) traduce a JavaScript la implementación de referencia de `System.Random` de Microsoft (<http://referencesource.microsoft.com/#mscorlib/system/random.cs>), que se basa en el algoritmo sustractivo de Knuth.

```js
var rng = new CSRandom(semilla);
rng.Next();        // entero en [0, INT_MAX)
rng.Next(max);     // entero en [0, max)
rng.Next(min, max) // entero en [min, max)
rng.NextDouble();  // real en [0, 1)
```

Detalles de implementación:

- **Constructor**: fuerza la semilla a entero de 32 bits con signo mediante `Math.imul(1, parseInt(Seed))`, imitando la conversión `(int)` de C#. Si se pasa un número con decimales (por ejemplo `gameID / 2`), `parseInt` lo trunca. Después rellena `SeedArray[1..55]` con el mismo procedimiento que .NET, incluido el desbordamiento manual a 32 bits.
- **`InternalSample()`**: avanza los índices `inext` e `inextp` y devuelve la diferencia de dos posiciones del array, igual que en C#.
- **`Sample()`**: `InternalSample() / INT_MAX`.
- **`Next(min, max)`**: si el rango supera `INT_MAX`, usa `GetSampleForLargeRange()`, como hace .NET.
- No implementa `NextBytes`, porque Stardew Valley no lo usa.

El archivo evita deliberadamente la sintaxis de ES2015 (clases, constantes) por compatibilidad con navegadores antiguos como Pale Moon. Ver la versión 0.94 del historial de cambios.

[`bruteforce.pl`](../bruteforce.pl) contiene una implementación equivalente en Perl (paquete `myPRNG`).

## Cómo se construyen las semillas

Las funciones auxiliares están al principio de [`stardew-predictor.js`](../stardew-predictor.js) (líneas 129-171).

### Antes de 1.6: sumas simples

Hasta la versión 1.5, el juego creaba las semillas sumando valores directamente, por ejemplo:

```js
rng = new CSRandom(numCracked + save.gameID / 2);                  // geodas
rng = new CSRandom(save.gameID / 2 + day + save.dayAdjust);         // trenes
rng = new CSRandom(save.gameID + offset + days[i] + save.dayAdjust); // carrito
```

### Desde 1.6: `getRandomSeed()` y xxHash

En 1.6 el juego centralizó la creación de semillas en `Utility.CreateRandomSeed(a, b, c, d, e)`. La aplicación la replica así:

```js
function getRandomSeed(a, b = 0, c = 0, d = 0, e = 0) {
	if (save.useLegacyRandom) {
		return Math.floor((a % 2147483647 + b % 2147483647 + c % 2147483647 + d % 2147483647 + e % 2147483647) % 2147483647);
	} else {
		return getHashFromArray(a % 2147483647, b % 2147483647, c % 2147483647, d % 2147483647, e % 2147483647);
	}
}
```

- **Modo normal**: los cinco valores se convierten en un `Int32Array` y se calcula su **xxHash32** (`getHashFromArray`). Así funciona `Utility.GetDeterministicHashCode(int[])`. Al convertirlos a `Int32Array` se truncan los decimales.
- **Modo heredado** (`useLegacyRandom = true`): 1.6 incluye una opción de partida que restaura el sistema antiguo de sumas. La aplicación la lee del XML (`useLegacyRandom`) y también puede forzarse con el parámetro de URL `leg=1`.
- **Cadenas de texto**: muchos sucesos de 1.6 usan semillas "sincronizadas" que incluyen una cadena identificadora. `getHashFromString("cart_fez")` calcula el xxHash32 de la cadena en UTF-8, imitando `GetDeterministicHashCode(string)`, y el resultado se pasa como primer argumento de `getRandomSeed`.

El comentario del código explica que la aplicación no usa el envoltorio "DaySave" del juego porque las predicciones recorren muchos días. Por eso pasa siempre explícitamente `día` y `gameID / 2` como en el juego.

### Enteros grandes: `bigInt`

El `gameID` y sobre todo los `UniqueMultiplayerID` son enteros de 64 bits que JavaScript no puede representar con exactitud (por encima de 2^53). Para ellos se usa BigInteger.js:

- `bigIntToUnsigned32(big)` y `bigIntToSigned32(big)` truncan a 32 bits, igual que un *cast* `(int)` en C#. El comentario del código advierte que **solo deben usarse cuando el juego hace ese cast**, porque se pierde precisión.
- `getRandomSeedFromBigInts(a, b, c, d, e)` reduce cada `bigInt` módulo 2147483647 antes de llamar a `getRandomSeed`. Así se evita perder precisión al convertir a número de JavaScript. Se usa en encantamientos, cofres de la mina y Winter Star.

Varias correcciones del historial (5.0.2 y 5.0.7) tratan precisamente sobre pérdidas de precisión o desbordamientos en estas semillas.

## Semillas por predicción

Resumen de las semillas que usa cada pestaña. `día` es el número de día absoluto (1 = primavera 1 del año 1) y `G` es `save.gameID`. En casi todas se suma también `save.dayAdjust` al día; aquí se omite para simplificar.

| Pestaña | Antes de 1.6 | 1.6 |
|---------|--------------|-----|
| Mines (setas e infestaciones) | `día + nivel + G/2`, `día*nivel + 4*nivel + G/2`... | `getRandomSeed(día, G/2, nivel*100)` y variantes |
| Garbage Cans | `G/2 + día + 777 + cubo*77` | `getRandomSeed(día, G/2, 777 + hash(idCubo))` + semillas sincronizadas (`garbage_joja`, `garbage_museum_535`...) |
| Wallpaper | `día + G/2` (Pierre) y `día + G/2 + 1` (Joja) | `getRandomSeed(día, G/2)` |
| Traveling Cart | `G + día` | `getRandomSeed(día, G/2)` + semillas sincronizadas (`cart_rarecrow`, `cart_fez`, `travelerSkillBook`...) |
| Krobus | `G/2 + día` | `getRandomSeed(día, G/2)` + `krobus_bread` |
| Sandy | `G/2 + día` | `getRandomSeed(día, G/2)` |
| Geodes | `geodas + G/2` | `getRandomSeed(geodas, G/2, idJugador32/2)` |
| Mystery Boxes | - | `getRandomSeed(cajas, G/2, idJugador32/2)` |
| Trains | `G/2 + día` | `getRandomSeed(día, G/2)` |
| Night Events | `G/2 + día + 1` | `getRandomSeed(día + 1, G/2)` |
| Crane Game | `G + día - 1` | `getRandomSeed(G, día - 1)` |
| Enchants | `encantamientos + G - 1` | `getRandomSeedFromBigInts(encantamientos - 1, G, idJugador)` |
| Mine Chests | `int32(G*512 + piso)` | `getRandomSeedFromBigInts(G*512, piso)` |
| Gem Birds | `G` | `getRandomSeed(G)` |
| Winter Star | `G/2 - año` (1.2) o `int32(G/2) ^ año ^ int32(idJugador)` (1.3 a 1.5) | `getRandomSeedFromBigInts(G/2, año, idJugador)` |
| Desert Festival | - | `getRandomSeed(día, G/2[, año[, idJugador]])` |
| Weather | - | `getRandomSeed(año*777, G)` (día de lluvia verde) y `hash("location_weather")`... |
| Calico Jack | `partidas + día + G` | `getRandomSeed(partidas, día, G)` |
| Bookseller | - | `getRandomSeed(año*11, G, estación)` |
| Prize Tickets | - | `getRandomSeedFromBigInts(G, idJugador)`; el generador se recorre secuencialmente premio a premio |

Para conocer el detalle exacto hay que consultar cada función `predictX`. Las líneas están en la [ficha de cada pestaña](05-pestanas.md).

## Calentamiento del generador

En muchas mecánicas, el juego hace varias llamadas a `Next()` o `NextDouble()` antes de la que importa, a veces para cosas que el jugador no ve. La aplicación debe reproducir esas llamadas "en vacío" exactamente. Por ejemplo, en los eventos nocturnos de 1.6:

```js
rng = new CSRandom(getRandomSeed(day + 1 + save.dayAdjust, save.gameID / 2));
for (var i = 0; i < 10; i++) {
	rng.NextDouble();
}
```

En las geodas se crean incluso **dos generadores con la misma semilla** (`rng` y `rngTrove`). La tirada del *Artifact Trove* y del *Golden Coconut* ocurre en el mismo punto de la secuencia que otra comprobación, y hay que poder seguir ambas ramas.

Cuando se actualiza la lógica tras un parche del juego, este es el punto más delicado: hay que comparar con el código descompilado del juego cuántas tiradas se hacen y en qué orden.
