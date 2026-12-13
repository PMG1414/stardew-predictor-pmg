/* Capa de español sobre la interfaz en inglés.
 * No toca la lógica ni los nombres que el código usa como claves:
 * el HTML se genera siempre en inglés y después se sustituye el texto visible.
 */
(function () {
	"use strict";

	var LANG_KEY = "svp-lang";
	var names = window.SVP_NOMBRES_ES || {};
	var lang = "en";
	var busy = false;
	var textOriginal = new WeakMap();
	var htmlOriginal = new WeakMap();

	var seasons = {
		Spring: "Primavera",
		Summer: "Verano",
		Fall: "Otoño",
		Winter: "Invierno"
	};

	var phrases = {
		"Select a save file to check:": "Elige un archivo de partida:",
		"Windows:": "Windows:",
		"Mac OSX & Linux:": "Mac OSX y Linux:",
		"Proton Steam (Ubuntu):": "Steam con Proton (Ubuntu):",
		"Important information taken from the save file which is needed for predictions. Anything that was overridden by ": "Datos de la partida que hacen falta para predecir. Lo que se haya cambiado con ",
		"a URL parameter": "un parámetro de la URL",
		" is marked with an asterisk (*).": " se marca con un asterisco (*).",
		"About": "Acerca de",
		"Save File": "Archivo de partida",
		"Advanced Usage": "Uso avanzado",
		"Working...": "Trabajando...",
		"Results": "Resultados",
		"Navigation": "Navegación",
		"Changelog": "Historial de cambios",
		"Older changes": "Cambios anteriores",
		"Show": "Mostrar",
		"Hide": "Ocultar",
		"Geode plan": "Plan de geodas",
		"Item importance": "Importancia de cada objeto",
		"Each item starts rated at its base sell price. Change any rating you care about; zero means it does not matter. Enter how many of each geode you are holding. The number beside each type is the sum of the ratings of the items that type can drop. On a tie, the plan spends the lower number and saves the higher one for a later opening that is worth more.": "Cada objeto empieza valorado a su precio de venta base. Cambia las valoraciones que te importen; cero significa que no te importa. Indica cuántas geodas de cada tipo tienes. El número junto a cada tipo es la suma de las valoraciones de los objetos que ese tipo puede dar. Si empatan, el plan gasta el número más bajo y reserva el más alto para una apertura posterior que valga más.",
		"Full plan": "Plan completo",
		"Tracking next:": "Siguiente marcada:",
		"From save": "Según la partida",
		"Next": "Siguiente",
		"Opened one more": "He abierto una más",
		"Opened one less": "He abierto una menos",
		"can give": "puede dar",
		"Next 100 >": "100 siguientes >",
		"Next opening:": "Próxima apertura:",
		"Clint's mystery boxes advance this same counter, so opening one skips a row. Each card also shows what the next mystery boxes would give if you spend that slot on a box instead. Golden Mystery Boxes use Farming Mastery when the save has unlocked it. This plan only chooses among the geodes, artifact troves and golden coconuts you enter here.": "Las cajas misteriosas de Clint avanzan este mismo contador, así que abrir una se salta una fila. Cada tarjeta también muestra qué darían las siguientes cajas misteriosas si gastas ese hueco en una caja. Las cajas misteriosas doradas usan la maestría de granja cuando la partida la tiene desbloqueada. Este plan solo elige entre las geodas, los cofres de artefactos y los cocos dorados que indiques aquí.",
		"Next mystery box:": "Próxima caja misteriosa:",
		"Golden uses": "La dorada usa",
		"Farming Mastery": "Maestría de granja",
		"no Farming Mastery": "sin maestría de granja",
		"Mystery Box": "Caja misteriosa",
		"Golden Mystery Box": "Caja misteriosa dorada",
		"The CSV file uses English item names. Import only reads the item name and its importance.": "El archivo CSV usa los nombres de los objetos en inglés. La importación solo lee el nombre y la importancia.",
		"Calculate": "Calcular",
		"Export plan": "Exportar plan",
		"Export ratings": "Exportar valoraciones",
		"Import ratings": "Importar valoraciones",
		"Filter": "Filtrar",
		"Next, open a": "Ahora abre una",
		"Opening": "Apertura",
		"Open this": "Abrir esta",
		"Your value": "Tu valor",
		"Held back": "Reservada",
		"reserved for": "reservada para",
		"no more of these left": "no quedan más",
		"Total value": "Valor total",
		"openings": "aperturas",
		"Load a save file first.": "Carga primero un archivo de partida.",
		"Enter how many geodes you have.": "Indica cuántas geodas tienes.",
		"Calculate a plan first.": "Calcula primero un plan.",
		"The plan stops at 1000 openings.": "El plan se detiene en 1000 aperturas.",
		"Best on this row.": "Es la mejor de esta fila.",
		"Search": "Buscar",
		"Reset": "Reiniciar",
		"Reset Calendar": "Reiniciar calendario",
		"Reset Browsing": "Reiniciar navegación",
		"Reset Day": "Reiniciar día",
		"Reset Games": "Reiniciar partidas",
		"Clear Search Results & Reset Browsing": "Borrar la búsqueda y reiniciar",
		"<< Previous Year": "<< Año anterior",
		"< Previous Year": "< Año anterior",
		"<< Previous Month": "<< Mes anterior",
		"< Previous Month": "< Mes anterior",
		"<< Previous Week": "<< Semana anterior",
		"< Previous Week": "< Semana anterior",
		"< Previous Day": "< Día anterior",
		"<< Previous 100": "<< 100 anteriores",
		"< Previous 100": "< 100 anteriores",
		"< Previous 20": "< 20 anteriores",
		"<< Previous 50": "<< 50 anteriores",
		"< Previous 10": "< 10 anteriores",
		"Next Month >": "Mes siguiente >",
		"Next Year >>": "Año siguiente >>",
		"Next Year >": "Año siguiente >",
		"Next Week >": "Semana siguiente >",
		"Next Week >>": "Semana siguiente >>",
		"Next Day >": "Día siguiente >",
		"Next 20 >": "20 siguientes >",
		"Next 100 >>": "100 siguientes >>",
		"Next 10 >": "10 siguientes >",
		"Next 50 >>": "50 siguientes >>",
		"Search Range:": "Rango de búsqueda:",
		"Select Player:": "Jugador:",
		"Start search from Spring 1, Year 1 instead of current day": "Buscar desde el día 1 de primavera del año 1, en lugar del día actual",
		"Start search from first geode instead of current geode": "Buscar desde la primera geoda, en lugar de la geoda actual",
		"Start search from first box instead of current box": "Buscar desde la primera caja, en lugar de la caja actual",
		"Long Name": "Nombre largo",
		"Abbreviation": "Abreviatura",
		"Type": "Tipo",
		"Description": "Descripción",
		"Integer": "Entero",
		"Float": "Decimal",
		"Semver identifier": "Identificador de versión",
		"1 for true, 0 for false": "1 para sí, 0 para no",
		"(N/A)": "(N/D)",
		"Save State Summary": "Resumen de la partida",
		"Save Parse Error": "Error al leer la partida",
		"Item": "Objeto",
		"Day": "Día",
		"Qty": "Cant.",
		"Price": "Precio",
		"Floor": "Piso",
		"Item in Chest": "Objeto del cofre",
		"Player": "Jugador",
		"Direction (Location)": "Dirección (lugar)",
		"Bird Type": "Tipo de pájaro",
		"Sun": "Sol",
		"Rain": "Lluvia",
		"Green Rain": "Lluvia verde",
		"Storm": "Tormenta",
		"Wind": "Viento",
		"Snow": "Nieve",
		"(No event)": "(Sin evento)",
		"(No chest)": "(Sin cofre)",
		"(No Hat)": "(Sin sombrero)",
		"Earthquake": "Terremoto",
		"Fairy": "Hada",
		"Witch": "Bruja",
		"Meteor": "Meteorito",
		"\"Want a Baby?\"": "\"¿Quieres un bebé?\"",
		"Oasis exclusive": "Exclusiva del oasis",
		"Bookseller": "Librero",
		"Calendar": "Calendario",
		"Daily list": "Lista del día",
		"Once per save": "Una vez por partida",
		"When you do it": "Cuando vayas a hacerlo",
		"Once a year": "Una vez al año",
		"Festivals": "Festivales",
		"Birthdays": "Cumpleaños",
		"Weather": "Tiempo",
		"Mines": "Minas",
		"Trains": "Trenes",
		"Statue Blessings": "Bendiciones de las estatuas",
		"Nothing notable this day.": "Nada destacable este día.",
		"Possible windstorm": "Posible vendaval",
		"In use": "Ocupada",
		"Upcoming openings": "Próximas aperturas",
		"< Previous 28": "< 28 anteriores",
		"Next 28 >": "28 siguientes >",
		"Your rating": "Tu valoración",
		"Plan pick": "Elegida por el plan",
		"Needs donating to the museum": "Falta donarlo al museo",
		"Could be Qi Beans": "Pueden ser judías Qi",
		"Could be the Golden Helmet": "Puede ser el yelmo dorado",
		"The geode plan is in the \u2734 menu, under Geodes.": "El plan de geodas está en el menú \u2734, en Geodas.",
		"Statue of Blessings": "Estatua de las bendiciones",
		"Statue of the Dwarf King": "Estatua del rey enano",
		"Butterfly Spawns:": "Dónde aparece la mariposa:",
		"(No players found)": "(No se han encontrado jugadores)",
		"(Game In Use)": "La grúa está ocupada",
		"Game Can Be Played": "Se puede jugar",
		"Strange Capsule": "Cápsula extraña",
		"Stone Owl": "Búho de piedra",
		"Egg Festival": "Festival del huevo",
		"Flower Dance": "Danza de las flores",
		"Luau": "Luau",
		"Trout Derby": "Derbi de truchas",
		"Moonlight Jellies": "Medusas de luz de luna",
		"Stardew Valley Fair": "Feria de Stardew Valley",
		"Sprit's Eve": "Víspera de los espíritus",
		"Festival of Ice": "Festival del hielo",
		"Squid Fest": "Festival del calamar",
		"Night Market": "Mercado nocturno",
		"Winter Star": "Estrella de Invierno",
		"Wizard": "Mago",
		"Dwarf": "Enano",
		"Crane Game": "Máquina de gancho",
		"Desert Festival": "Festival del desierto",
		"Enchantments": "Encantamientos",
		"Garbage Cans": "Cubos de basura",
		"Gem Bird Types": "Pájaros gema",
		"Geode Processing": "Apertura de geodas",
		"Krobus' Sewer Shop Stock": "Tienda de Krobus en las alcantarillas",
		"Special Mine Floors": "Pisos especiales de la mina",
		"Mine Chests": "Cofres de la mina",
		"Mystery Boxes": "Cajas misteriosas",
		"Night Events": "Eventos nocturnos",
		"Prize Ticket Machine": "Máquina de boletos de premio",
		"Raccoon Bundles": "Lotes de los mapaches",
		"Sandy's Oasis Shop Stock": "Tienda de Sandy en el oasis",
		"Mastery Statue Blessings": "Bendiciones de las estatuas de maestría",
		"Train Schedule": "Horario de trenes",
		"Traveling Merchant Cart/Boat": "Carrito y barco de la vendedora ambulante",
		"Traveling Merchant Cart and Night Market Boat": "Carrito de la vendedora ambulante y barco del mercado nocturno",
		"Traveling Merchant Cart": "Carrito de la vendedora ambulante",
		"Wallpaper from Pierre and Joja": "Papel pintado de Pierre y Joja",
		"Feast of the Winter Star Gift Assignments": "Regalos de la Fiesta de la Estrella de Invierno",
		"Player gives gift to": "El jugador regala a",
		"Player receives gift from": "El jugador recibe un regalo de",
		"Possible gifts received": "Regalos posibles",
		"Prize Received": "Premio",
		"Num Open": "N.º",
		"Main Farmer": "Granjero principal",
		"Farmhand": "Ayudante",
		"CalicoJack": "Calico Jack",
		"Monday": "Lunes",
		"Tuesday": "Martes",
		"Wednesday": "Miércoles",
		"Thursday": "Jueves",
		"Friday": "Viernes",
		"Saturday": "Sábado",
		"Sunday": "Domingo",
		"Date": "Fecha",
		"Image": "Imagen",
		"Name": "Nombre",
		"Items": "Objetos",
		"Game": "Partida",
		"Count": "N.º",
		"Forest Cart": "Carrito del bosque",
		"Cart": "Carrito",
		"Boat": "Barco",
		"Pierre's General Store": "Tienda de Pierre",
		"Joja Mart": "MercaJoja",
		"(Closed)": "(Cerrado)",
		"None": "Ninguno",
		"Skill Book": "Libro de habilidades",
		"Num Ench.": "N.º enc.",
		"Times Fed": "Veces alimentados",
		"First Requested Item": "Primer objeto pedido",
		"Second Requested Item": "Segundo objeto pedido",
		"Reward Received": "Recompensa",
		"Starting Hand": "Mano inicial",
		"Best Strategy": "Mejor estrategia",
		"Without Farming Mastery Perk": "Sin la maestría de granja",
		"With Farming Mastery Perk": "Con la maestría de granja",
		"Seasonal Seeds": "Semillas de temporada",
		"Raccoon Seeds": "Semillas de mapache",
		"Next unshipped item": "Siguiente objeto no enviado",
		"OR": "o",
		"and": "y",
		"Museum": "Museo",
		"Tailoring": "Sastrería",
		"Qi Beans": "Judías Qi",
		"Golden Helmet": "Yelmo dorado",
		"Fishing Rod": "Caña de pescar",
		"Pan": "Batea",
		"Weapon": "Arma",
		"Note:": "Nota:",
		"denotes items which need to be donated to the": "marca los objetos que hay que donar al",
		"denotes items which will be replaced by": "marca los objetos que se sustituyen por",
		"denotes items which will be replaced by the": "marca los objetos que se sustituyen por el",
		"if applicable.": "cuando corresponda.",
		"denotes items which cannot be made via": "marca los objetos que no se pueden hacer con la",
		"denotes items which will only roll if fishing skill is >= 6. If fishing skill is less, this result will instead be": "marca los objetos que solo salen si la habilidad de pesca es 6 o más. Si es menor, el resultado será",
		"Indicates a day which could be the windstorm that knocks down the big tree in Cindersap Forest (only shows on 1.6 saves)": "Indica un día en el que podría caer el vendaval que tira el árbol grande del Bosque Tizón (solo se muestra en partidas 1.6)",
		"Rainy weather. \"Rain\" could become Storm.": "Tiempo lluvioso. «Lluvia» podría convertirse en tormenta.",
		"Clear weather. \"Sun\" could become Wind or Snow.": "Tiempo despejado. «Sol» podría convertirse en viento o nieve.",
		"Regular Mine:": "Mina normal:",
		"Mushroom Level |": "Piso de setas |",
		"Monster Infestation |": "Infestación de monstruos |",
		"Slime Infestation |": "Infestación de slimes |",
		"Quarry Level (* = Infested; 1.4 only)": "Piso de cantera (* = infestado; solo 1.4)",
		"Skull Cavern:": "Caverna Calavera:",
		"Potential Dinosaur Level (not guaranteed)": "Posible piso de dinosaurios (no garantizado)",
		"Statue of Blessings:": "Estatua de las bendiciones:",
		"Blessing When Raining |": "Bendición si llueve |",
		"Blessing When Not Raining": "Bendición si no llueve",
		"Statue of the Dwarf King:": "Estatua del rey enano:",
		"Choice 1 |": "Opción 1 |",
		"Choice 2": "Opción 2",
		"Speed": "Velocidad",
		"Luck": "Suerte",
		"Energy": "Energía",
		"Waters": "Aguas",
		"Friendship": "Amistad",
		"Fangs": "Garras",
		"Butterfly": "Mariposa",
		"+1 Ore": "+1 mineral",
		"Ladders": "Escaleras",
		"Bomb Immunity": "Inmunidad a bombas",
		"Geodes": "Geodas",
		"North (Dig Site / Volcano)": "Norte (yacimiento / volcán)",
		"South (Docks / Resort)": "Sur (muelles / complejo)",
		"East (Jungle)": "Este (jungla)",
		"West (Farm)": "Oeste (granja)",
		"Green": "Verde",
		"Blue": "Azul",
		"Red": "Rojo",
		"Purple": "Morado",
		"Brown": "Marrón",
		"LOSS (Unavoidable)": "DERROTA (inevitable)",
		"Guaranteed super bust with 3x winnings": "Bancarrota segura del crupier, con el triple de ganancia",
		"Probable super bust with 3x winnings": "Bancarrota probable del crupier, con el triple de ganancia",
		"Free \"Cactis\" for": "«Cactus» gratis para",
		"Free \"Cactis\"": "«Cactus» gratis",
		"Makeover Outfit for": "Conjunto del festival para",
		"Cannot predict; no players found": "No se puede predecir; no hay jugadores",
		"Warning: Predictor could not determing player gender. All players will be assumed to be female. To get better makeover predictions, use a game saved under current version.": "Aviso: Predictor no ha podido determinar el género del jugador. Se supondrá que todos son mujeres. Para afinar el cambio de imagen, usa una partida guardada con la versión actual.",
		"Note: No players found; vendor predictions will probably not be reliable, cactis predictions cannot be made, and makeover predictions can only show generic results": "Nota: no se han encontrado jugadores; las predicciones de vendedores seguramente no serán fiables, no se puede predecir el cactus y el cambio de imagen solo puede mostrar resultados genéricos."
	};

	var patterns = [
		[/^(Spring|Summer|Fall|Winter) Year (\d+)$/, function (s) {
			var m = s.match(/^(Spring|Summer|Fall|Winter) Year (\d+)$/);
			return seasons[m[1]] + ", año " + m[2];
		}],
		[/^Train at (.+)$/, "Tren a las $1"],
		[/^Box #(\d+)$/, "Caja #$1"],
		[/^Golden #(\d+)$/, "Dorada #$1"],
		[/^\*?Game ID: (.+)$/, "ID de partida: $1"],
		[/^\*?Stardew version: (.+)$/, "Versión de Stardew: $1"],
		[/^Farmer (.+) of (.+)$/, "Granjero $1 de $2"],
		[/^Farmhands: (.+)$/, "Ayudantes: $1"],
		[/^Day (\d+) of (Spring|Summer|Fall|Winter), Year (\d+) \((\d+) days played\)$/, function (s) {
			var m = s.match(/^Day (\d+) of (Spring|Summer|Fall|Winter), Year (\d+) \((\d+) days played\)$/);
			return "Día " + m[1] + " de " + seasons[m[2]].toLowerCase() + ", año " + m[3] + " (" + m[4] + " días jugados)";
		}],
		[/^\*?(\d+) days played$/, "$1 días jugados"],
		[/^\*?Geodes cracked: (.*)$/, "Geodas abiertas: $1"],
		[/^\*?Mystery Boxes opened: (.*)$/, "Cajas misteriosas abiertas: $1"],
		[/^\*?Prize Tickets claimed: (.*)$/, "Premios de boletos reclamados: $1"],
		[/^\*?Times enchanted: (.*)$/, "Veces que se ha encantado: $1"],
		[/^\*?Trash cans checked: (.*)$/, "Cubos revisados: $1"],
		[/^\*?Deepest mine level: (.+)$/, "Nivel más profundo de la mina: $1"],
		[/^\*?Times fed raccoons: (.+)$/, "Veces que se ha ayudado a los mapaches: $1"],
		[/^\*?Cart Y1 Guarantee: (\d+) visits left$/, "Garantía del carrito en el año 1: quedan $1 visitas"],
		[/^\*?Cart Y1 Guarantee: (\d+) visits originally rolled$/, "Garantía del carrito en el año 1: se sortearon $1 visitas"],
		[/^\*?Cart Y1 Guarantee:\s+not active or already past$/, "Garantía del carrito en el año 1: inactiva o ya pasada"],
		[/^\*?Daily Luck is assumed to be (.+) \((.+) with charm\)$/, "Se supone una suerte diaria de $1 ($2 con el amuleto)"],
		[/^\*?Daily Luck is assumed to be (.+)$/, "Se supone una suerte diaria de $1"],
		[/^\*?Luck buffs are assumed to be (.+)$/, "Se supone un nivel de suerte de $1"],
		[/^\*?Legacy RNG Seeding is on$/, "La semilla aleatoria antigua está activada"],
		[/^\*?Legacy RNG Seeding is off$/, "La semilla aleatoria antigua está desactivada"],
		[/^\*?Quarry is\s+unlocked$/, "La cantera está desbloqueada"],
		[/^\*?Quarry is not unlocked$/, "La cantera no está desbloqueada"],
		[/^\*?Desert is\s+unlocked$/, "El desierto está desbloqueado"],
		[/^\*?Desert is not unlocked$/, "El desierto no está desbloqueado"],
		[/^\*?Greenhouse is\s+unlocked$/, "El invernadero está desbloqueado"],
		[/^\*?Greenhouse is not unlocked$/, "El invernadero no está desbloqueado"],
		[/^\*?Community Center is\s+complete$/, "El centro comunitario está completo"],
		[/^\*?Community Center is not complete$/, "El centro comunitario no está completo"],
		[/^\*?Joja Community Development is\s+complete$/, "El desarrollo comunitario Joja está completo"],
		[/^\*?Joja Community Development is not complete$/, "El desarrollo comunitario Joja no está completo"],
		[/^\*?Theater is\s+unlocked$/, "El cine está desbloqueado"],
		[/^\*?Theater is not unlocked$/, "El cine no está desbloqueado"],
		[/^\*?Farmer can have more children$/, "El granjero puede tener más hijos"],
		[/^\*?Farmer cannot have more children$/, "El granjero no puede tener más hijos"],
		[/^\*?Farmer has furnace recipe$/, "El granjero tiene la receta del horno"],
		[/^\*?Farmer does not have furnace recipe$/, "El granjero no tiene la receta del horno"],
		[/^\*?Farmer has special luck charm$/, "El granjero tiene el amuleto especial de la suerte"],
		[/^\*?Farmer does not have special luck charm$/, "El granjero no tiene el amuleto especial de la suerte"],
		[/^Farmer has read $/, "El granjero ha leído "],
		[/^Farmer has not read $/, "El granjero no ha leído "],
		[/^Farmer has gotten $/, "El granjero ha conseguido "],
		[/^Farmer has not gotten $/, "El granjero no ha conseguido "],
		[/^ from Mystery Boxes$/, " de las cajas misteriosas"],
		[/^\*?Leo has moved to the Valley$/, "Leo se ha mudado al valle"],
		[/^\*?Leo has not moved to the Valley$/, "Leo no se ha mudado al valle"],
		[/^\*?Mines are currently hard difficulty$/, "Las minas están en dificultad difícil"],
		[/^\*?Mines are not currently hard difficulty$/, "Las minas no están en dificultad difícil"],
		[/^\*?Qi Crops special order is\s+active$/, "El pedido especial de cultivos de Qi está activo"],
		[/^\*?Qi Crops special order is not active$/, "El pedido especial de cultivos de Qi no está activo"],
		[/^(Spring|Summer|Fall|Winter) Year (\d+)$/, function (s) {
			var m = s.match(/^(Spring|Summer|Fall|Winter) Year (\d+)$/);
			return seasons[m[1]] + ", año " + m[2];
		}],
		[/^Year (\d+)$/, "Año $1"],
		[/^Search results for "([\s\S]*)" over the (first|next) (\d+) (.+)$/, function (s) {
			var m = s.match(/^Search results for "([\s\S]*)" over the (first|next) (\d+) (.+)$/);
			var when = m[2] === "first" ? "los primeros" : "los próximos";
			var units = {
				"year(s)": "años",
				"geodes": "geodas",
				"mystery boxes": "cajas misteriosas",
				"prize claims": "premios",
				"raccoon requests": "peticiones de los mapaches"
			};
			var unit = units[m[4]] || m[4];
			return "Resultados de \"" + m[1] + "\" en " + when + " " + m[3] + " " + unit;
		}],
		[/^(\d+) year$/, "$1 año"],
		[/^(\d+) years$/, "$1 años"],
		[/^(\d+) geodes$/, "$1 geodas"],
		[/^(\d+) boxes$/, "$1 cajas"],
		[/^Main Farmer (.+)$/, "Granjero principal $1"],
		[/^Farmhand (.+)$/, "Ayudante $1"],
		[/^Ignoring invalid URL parameter for gameID: (.+)\. Only numeric values are accepted\.$/, "Se ignora el parámetro de ID de partida no válido: $1. Solo se aceptan números."],
		[/^Note: No players found; predictions will not be reliable for game version >= 1\.6$/, "Nota: no se han encontrado jugadores; las predicciones no serán fiables en la versión 1.6 o posterior."],
		[/^Note: No players found; predictions will not be reliable for game version > 1\.2$/, "Nota: no se han encontrado jugadores; las predicciones no serán fiables después de la versión 1.2."],
		[/^Note: No players found; predictions will not be reliable$/, "Nota: no se han encontrado jugadores; las predicciones no serán fiables."],
		[/^This is meaningless in pre-1\.5 games since the Island and birds don't exist\.$/, "No tiene sentido en partidas anteriores a la 1.5, porque la isla y los pájaros no existen."],
		[/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) (Spring|Summer|Fall|Winter) (\d+), Year (\d+)$/, function (s) {
			var days = { Monday: "Lunes", Tuesday: "Martes", Wednesday: "Miércoles", Thursday: "Jueves", Friday: "Viernes", Saturday: "Sábado", Sunday: "Domingo" };
			var m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) (Spring|Summer|Fall|Winter) (\d+), Year (\d+)$/);
			return days[m[1]] + " " + m[3] + " de " + seasons[m[2]].toLowerCase() + ", año " + m[4];
		}],
		[/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) (Spring|Summer|Fall|Winter) (\d+)$/, function (s) {
			var days = { Monday: "Lunes", Tuesday: "Martes", Wednesday: "Miércoles", Thursday: "Jueves", Friday: "Viernes", Saturday: "Sábado", Sunday: "Domingo" };
			var m = s.match(/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) (Spring|Summer|Fall|Winter) (\d+)$/);
			return days[m[1]] + " " + m[3] + " de " + seasons[m[2]].toLowerCase();
		}],
		[/^(Spring|Summer|Fall|Winter) (\d+), Year (\d+)$/, function (s) {
			var m = s.match(/^(Spring|Summer|Fall|Winter) (\d+), Year (\d+)$/);
			return m[2] + " de " + seasons[m[1]].toLowerCase() + ", año " + m[3];
		}],
		[/^Wallpaper #(\d+)$/, "Papel pintado n.º $1"],
		[/^Floor # (\d+)$/, "Suelo n.º $1"],
		[/^Skill Book (\d+)$/, "Libro de habilidades $1"],
		[/^(\d+) and (\d+)$/, "$1 y $2"],
		[/^\((Male|Female)\)$/, function (s) {
			return s === "(Male)" ? "(Hombre)" : "(Mujer)";
		}],
		[/^WIN: Hit (\d+) times to reach 21$/, "VICTORIA: pide $1 veces hasta llegar a 21"],
		[/^WIN: Hit 1 time to reach 21$/, "VICTORIA: pide 1 vez hasta llegar a 21"],
		[/^WIN: Stand at initial (\d+)$/, "VICTORIA: plántate con el $1 inicial"],
		[/^WIN: Hit (\d+) times and stand at (\d+)$/, "VICTORIA: pide $1 veces y plántate en $2"],
		[/^WIN: Hit 1 time and stand at (\d+)$/, "VICTORIA: pide 1 vez y plántate en $1"],
		[/^TIE: Hit (\d+) times and stand at (\d+)$/, "EMPATE: pide $1 veces y plántate en $2"],
		[/^TIE: Hit 1 time and stand at (\d+)$/, "EMPATE: pide 1 vez y plántate en $1"],
		[/^TIE: Hit 0 times and stand at (\d+)$/, "EMPATE: plántate con el $1 inicial"]
	];

	var blocks = {
		"#about-p1": "Esta aplicación simula el generador de números aleatorios de <a href=\"https://stardewvalley.net/\">Stardew Valley</a> y hace «predicciones» del juego a partir del archivo de partida. Predice, entre otras cosas, los pisos especiales de la mina (por ejemplo, el de setas y las infestaciones), los objetos aleatorios de algunos vendedores, el contenido de las geodas y el horario de los trenes. Una herramienta complementaria es <a href=\"https://www.nexusmods.com/stardewvalley/mods/6614\">BlaDe's Map Predictor</a>, que cubre la excavación de artefactos, los cultivos gigantes y las escaleras de la mina.",
		"#about-p2": "Está soportada la mayor parte del contenido cambiado o añadido en la versión 1.6. <span class=\"strong note\">Aunque la aplicación intenta detectar la versión de la partida y usar la lógica correspondiente, destripa algunas novedades de todos modos. Quedas avisado.</span>",
		"#about-p3": "Está escrita en JavaScript y usa <a href=\"https://jquery.com/\">jQuery</a>, <a href=\"https://github.com/peterolson/BigInteger.js\">BigInteger.js</a>, <a href=\"https://github.com/pierrec/js-xxhash\">JS xxHash</a>, <a href=\"https://github.com/substack/semver-compare\">semver-compare</a> y <a href=\"https://github.com/nodeca/pako\">pako</a>. La versión original se publica en <a href=\"https://mouseypounds.github.io/stardew-predictor/\">GitHub Pages</a> y el código está en <a href=\"https://github.com/MouseyPounds/stardew-predictor\">GitHub</a>. Los fallos y sugerencias del proyecto original se pueden enviar al <a href=\"https://forums.stardewvalley.net/threads/web-apps-stardew-checkup-predictor-and-fair-helper.28393/\">hilo de los foros oficiales</a> o a <span class=\"code\">@mouseypounds</span> en Discord.",
		"#save-file-hint": "Usa el archivo completo de la partida, el que lleva el nombre del granjero (o de la granja) y un número (por ejemplo, <span class=\"path\">Fred_148093307</span>). No uses el archivo <span class=\"path\">SaveGameInfo</span>, porque no contiene toda la información necesaria.",
		"#save-locations": "Ubicaciones habituales de las partidas:",
		"#advanced-intro": "Casi todo el mundo solo tiene que cargar la partida y nada más. Si quieres probar una semilla concreta o cambiar algún dato de la partida, puedes añadir parámetros a la dirección, como se explica abajo.",
		"#footer": "Aplicaciones de Stardew de MouseyPounds: <a href=\"https://mouseypounds.github.io/stardew-checkup/\">Stardew Checkup</a> || <a href=\"https://mouseypounds.github.io/stardew-predictor/\">Stardew Predictor</a> || <a href=\"https://mouseypounds.github.io/stardew-fair-helper/\">Stardew Fair Helper</a><br>Otros recursos de Stardew Valley: <a href=\"https://stardewvalley.net/\">Web</a> || <a href=\"https://store.steampowered.com/app/413150/Stardew_Valley/\">Steam</a> || <a href=\"https://www.gog.com/game/stardew_valley\">GOG</a> || <a href=\"https://www.stardewvalleywiki.com/\">Wiki</a> || <a href=\"https://forums.stardewvalley.net/index.php\">Foros</a> || <a href=\"https://www.reddit.com/r/StardewValley\">Subreddit</a> || <a href=\"https://discordapp.com/invite/StardewValley\">Discord</a><br>Stardew Valley lo desarrolla <a href=\"https://twitter.com/concernedape\">ConcernedApe</a> y lo publica él mismo en la mayoría de plataformas.<br>Algunas imágenes están recortadas de capturas del juego y sus derechos pertenecen a ConcernedApe.",
		"#book-intro": "Esta pestaña predice dos cosas: los dos días de cada mes en que aparece el librero, y algunos de los objetos que vende esos días. Los resultados solo muestran los libros que se eligen al azar. El resto de la tienda o está siempre (por ejemplo, el <span class=\"book\">Catálogo de precios</span>) o aparece por un motivo que no es aleatorio (por ejemplo, el <span class=\"book\">Libro de cocina de la reina de la salsa</span>, que sale después de encontrar 100 nueces de oro) y no se incluye.",
		"#month-intro": "Este mes reúne las predicciones de calendario: la máquina de gancho, los cubos de basura, las minas, los eventos nocturnos, las bendiciones de las estatuas, los trenes y el tiempo, además de los festivales, los cumpleaños y los días en que visita el librero. Desmarca una fuente para ocultarla. Pulsa un día para leerlo debajo. Las pestañas originales conservan sus tablas completas. Kent no cumple años en el año 1. Leo solo aparece cuando la partida dice que ya se ha mudado al valle.",
		"#cj-intro": "Resultados previstos al jugar a <a href=\"https://stardewvalleywiki.com/CalicoJack\">Calico Jack</a>, el juego de cartas parecido al blackjack, en el <a href=\"https://stardewvalleywiki.com/Casino\">casino del oasis</a>. Los resultados indican qué hacer para ganar la partida cuando es posible. El juego no guarda un recuento acumulado de partidas, sino que empieza de cero en cada sesión. Por eso esta pestaña tiene dos grupos de botones: el de arriba cambia el día de la predicción y el de abajo, el número de partidas de la sesión actual.",
		"#sec-cj > p:nth-of-type(2)": "Como se puede apostar «el doble o nada» tras una victoria, las monedas se acumulan deprisa en una racha, pero hay que evitar que el contador se desborde y pase a negativo. Empezando desde cero, el desbordamiento ocurre en la victoria consecutiva número 22.",
		"#sec-cj > p:nth-of-type(3)": "En Stardew 1.6 el crupier tiene una posibilidad muy rara de sacar una carta que vale 999, y el jugador gana el triple de la apuesta. Predictor debería avisar cuando eso es probable (la tirada depende de la suerte diaria y de los bonos de suerte), pero de momento no busca ese resultado.",
		"#crane-intro": "Este calendario muestra cuándo está el peor villano de Stardew Valley, el hombre de la camisa verde que acapara la máquina de gancho del <a href=\"https://stardewvalleywiki.com/Movie_Theater\">cine</a>. Siempre está en la primera visita al cine y también después de cada película. Su presencia antes de las películas, en visitas posteriores, es predecible y se muestra abajo.",
		"#makeover-intro": "Aquí están varios datos predecibles del Festival del desierto.",
		"#sec-makeover li:nth-child(1)": "Para los vendedores, la aplicación supone que Kent solo está disponible a partir del año 2 y decide si Leo está según su estado en la partida guardada. Además, el orden del grupo de personajes es inestable y casi siempre cambia al casarse, porque hay aldeanos que se mudan a la granja o se van de ella. Predictor hace lo que puede, pero en este apartado las predicciones a veces fallan.",
		"#sec-makeover li:nth-child(2)": "La imagen gratuita del «cactus» debería mostrar las piezas que han salido, pero no será idéntica al sprite del juego.",
		"#sec-makeover li:nth-child(3)": "Los conjuntos de cambio de imagen de Emily y Sandy tienen un 75 % de probabilidad de ser únicos para cada jugador y un 25 % de ser una variante genérica de hombre o mujer. La aplicación muestra el resultado concreto de todos los jugadores cuando puede. El juego evita darte un conjunto con la misma camisa o el mismo sombrero que ya llevas; la aplicación no tiene en cuenta ese caso, así que a veces identifica mal el conjunto si ya llevas piezas del festival.",
		"#enchant-intro": "Resultados previstos al encantar herramientas y armas en la forja del volcán. El número de encantamientos es un recuento acumulado de todos los objetos; forjar un arma con un alma galáctica también suma. En multijugador, el contador de cada jugador va por separado; en esas partidas hay un menú para elegir de quién se predicen. Eso solo cambia el resaltado en partidas anteriores a la 1.6, y cambia las predicciones de verdad a partir de la 1.6. La búsqueda no está disponible.",
		"#sec-enchant > p:nth-of-type(2)": "Desde la versión 1.5.2, los dos encantamientos anteriores de un objeto quedan fuera de los posibles. Por eso los resultados pueden listar hasta 3 desenlaces. El primero está garantizado si el arma nunca se ha encantado, y al pasar el cursor por «...» aparece un detalle. Además, se supone que las azadas y las regaderas son de iridio, para que el encantamiento Expansivo esté disponible.",
		"#sec-enchant > p:nth-of-type(3)": "Los encantamientos de la batea se añadieron en Stardew 1.6, pero se muestran en todas las versiones.",
		"#trash-intro": "Este calendario predice parte del botín de los <a href=\"https://stardewvalleywiki.com/Garbage_Can\">cubos de basura</a>. La suerte influye mucho en lo que aparece, pero hay bastante que se puede prever. En particular, el <a href=\"https://stardewvalleywiki.com/Garbage_Hat\">sombrero de basura</a> y el <a href=\"https://stardewvalleywiki.com/Trash_Catalogue\">catálogo basura</a> están casi garantizados: si salen en esta lista, deberían salir en el juego. Algunos resultados son muy fiables porque la tirada basta incluso con la peor suerte. Abajo van las advertencias:",
		"#sec-trash li:nth-child(1)": "Algunos objetos (por ejemplo, el sombrero y el catálogo) solo aparecen si has revisado un mínimo de cubos. La aplicación usa el recuento del anfitrión, y ese valor se puede cambiar con un parámetro de la URL. Otros dependen del progreso, como el acceso al desierto o el piso más profundo de la mina; también se leen de la partida del anfitrión (y también se pueden cambiar).",
		"#sec-trash li:nth-child(2)": "La suerte diaria influye tanto en si cae algo como en qué cae. Por defecto se supone la peor suerte diaria, pero el valor se puede cambiar con un parámetro de la URL.",
		"#sec-trash li:nth-child(3)": "El pedido especial de cultivos de Qi añade una tirada extra al principio. La aplicación intenta detectar esa misión y ajustarse, pero esa tirada también se puede forzar con un parámetro de la URL. Si la misión está activa, aparece en todas las predicciones, incluidos los meses pasados y futuros.",
		"#gembirds-intro": "Muestra qué tipo de pájaro gema aparece en cada zona de la isla. Sirve para completar el santuario de gemas de la jungla antes de haber visto a todos los pájaros en el juego.",
		"#geode-intro": "Resultados previstos al abrir todo tipo de <a href=\"https://stardewvalleywiki.com/Minerals#Geodes\">geodas</a> en la <a href=\"https://stardewvalleywiki.com/Blacksmith\">herrería</a> de Clint. El número de geodas abiertas es un recuento acumulado de todos los tipos. Se pueden ver de cien en cien o buscar por un texto sin distinguir mayúsculas (se permiten comodines de expresión regular). En multijugador, el contador de cada jugador va por separado; al empezar, los resultados se sitúan y se resaltan según el contador del anfitrión. Las cajas misteriosas tienen su propio contador y su propia lista (y se predicen en otra sección), pero si Clint abre una caja misteriosa de cualquier tipo, el contador de geodas también avanza.",
		"#sec-geode > p:nth-of-type(2)": "Los cofres de artefactos y los cocos dorados son, en la práctica, tipos de geoda, pero tienen sus propias listas. Al abrir un coco dorado hay una pequeña probabilidad de que el objeto elegido se sustituya por el yelmo dorado; al navegar se muestra esa sustitución, pero el jugador solo recibe el yelmo si no lo había conseguido antes. Del mismo modo, durante el desafío de cultivos de Qi, todas las geodas pueden soltar 1 o 5 judías Qi en lugar de lo normal; eso también se ve al navegar.",
		"#sec-geode > p:nth-of-type(3)": "Los artefactos y minerales que hay que donar al museo se marcan en los resultados. El cráneo fosilizado (que puede salir de los cocos dorados y se dona a la oficina de campaña de la Isla Jengibre) no comprueba si ya está donado.",
		"#sec-geode > p:nth-of-type(4)": "Stardew 1.5 añadió la prensa de geodas, que abre los 4 tipos básicos. Usa el mismo generador, pero en la versión 1.5 su contador va desplazado en 1. Por ejemplo, si ya has prensado 12 geodas, la siguiente que abra Clint usa la fila 13, y la siguiente de la prensa usa la fila 12. Esa diferencia se corrigió en la versión 1.6.",
		"#Krobus-intro": "Lista parcial de la tienda de <a href=\"https://stardewvalleywiki.com/Krobus\">Krobus</a> en las <a href=\"https://stardewvalleywiki.com/Sewers\">alcantarillas</a>. Casi todos los días el género es fijo, pero los miércoles vende un pescado al azar y los sábados un plato cocinado al azar; esos objetos se pueden predecir y se listan abajo. Se puede navegar por semanas o buscar por un texto sin distinguir mayúsculas (se permiten comodines de expresión regular).",
		"#mines-intro": "Este calendario predice varios pisos especiales de <a href=\"https://stardewvalleywiki.com/The_Mines\">las minas</a> y de la <a href=\"https://stardewvalleywiki.com/Skull_Cavern\">Caverna Calavera</a>.",
		"#sec-mines li:nth-child(1)": "Los pisos de setas reaparecen en la versión 1.3 y anteriores; desde la 1.4, las setas solo salen en la primera visita. La probabilidad es distinta en las minas difíciles, y Predictor usa el estado actual de las minas para todas las predicciones.",
		"#sec-mines li:nth-child(2)": "Las infestaciones de monstruos y de slimes se mantienen en todas las versiones y se pueden volver a visitar varias veces al día.",
		"#sec-mines li:nth-child(3)": "Los pisos de cantera se añadieron en la 1.4: el piso usa el terreno gris de la cantera y aparecen slimes grises y marrones, además de <a href=\"https://stardewvalleywiki.com/Haunted_Skull\">calaveras embrujadas</a>. Solo ocurren si la cantera está desbloqueada y sustituyen a otros tipos de infestación, así que Predictor solo los calcula si la partida tiene acceso a la cantera.",
		"#sec-mines li:nth-child(4)": "Los pisos de dinosaurios también se añadieron en la 1.4: tienen terreno de hierba y los habita sobre todo <a href=\"https://stardewvalleywiki.com/Pepper_Rex\">Pimienta Rex</a>. Solo salen en la Caverna Calavera, y Predictor los busca hasta el piso 500. Esta predicción no es exacta al cien por cien, porque el juego elige el mapa de cada piso de la caverna con otro generador impredecible, y algunos mapas no pueden ser de dinosaurios.",
		"#minechest-intro": "Desde la versión 1.5, una opción avanzada al empezar la partida aleatoriza el botín de los cofres de recompensa de la mina. Ese botín se puede predecir y se lista abajo. Aunque la opción esté activa, algunos cofres siguen teniendo una sola recompensa posible.",
		"#mystery-intro": "Resultados previstos al abrir todo tipo de cajas misteriosas en la <a href=\"https://stardewvalleywiki.com/Blacksmith\">herrería</a> de Clint. El número de cajas abiertas es un recuento acumulado de todos los tipos. Se pueden ver de veinte en veinte o buscar por un texto sin distinguir mayúsculas (se permiten comodines de expresión regular). En multijugador, el contador de cada jugador va por separado; al empezar, los resultados se sitúan y se resaltan según el contador del anfitrión.",
		"#sec-mystery > p:nth-of-type(2)": "El <span class=\"book\">Libro de los misterios</span> es cada vez más probable a medida que se abren cajas, hasta que consigues uno. La aplicación se basa en si la partida indica que el anfitrión ya lo tiene, y eso se puede cambiar con un parámetro de la URL. Por eso, una búsqueda a largo plazo si el libro aún no ha salido acaba llena solo de ese libro.",
		"#sec-mystery > p:nth-of-type(3)": "Las cajas misteriosas de oro tienen una lista un poco distinta si el jugador ha desbloqueado la maestría de granja. Por el orden de las tiradas, el objeto elegido suele ser otro. Aquí se muestra la diferencia con dos listas separadas de cajas misteriosas de oro.",
		"#sec-mystery > p:nth-of-type(4)": "Si el resultado es «Semillas de temporada», el tipo de semilla es una tirada impredecible según la estación (en invierno pueden salir todas). Las posibilidades son coliflor, judía verde, chirivía, patata, pimiento, rábano, trigo, maíz, berenjena, alcachofa y calabaza.",
		"#sec-mystery > p:nth-of-type(5)": "Si el resultado es «Semillas de mapache», el tipo de semilla es el mismo que saldría ese día en los puntos de excavación. Las posibilidades son zanahoria, calabaza amarilla, brócoli y melón de polvo.",
		"#night-intro": "Este calendario muestra los posibles <a href=\"https://stardewvalleywiki.com/Random_Events\">eventos nocturnos</a> de la granja. No ocurren si al día siguiente hay una boda, y también los sustituye el evento de restauración al completar una <a href=\"https://stardewvalleywiki.com/Bundles\">sala entera del centro cívico</a> o una compra del <a href=\"https://stardewvalleywiki.com/Joja_Community_Development_Form\">desarrollo comunitario de Joja</a>. Casi todos tienen otras condiciones para activarse (por ejemplo, encontrar un sitio adecuado), así que <span class=\"strong\">no están garantizados al cien por cien</span>. En particular, la <a href=\"https://stardewvalleywiki.com/Strange_Capsule\">cápsula extraña</a> y el búho de piedra eran <a href=\"https://www.reddit.com/r/StardewValley/comments/5aj878/the_last_mystery_and_a_technical_explanation/\">extremadamente raros</a> en versiones antiguas, y a partir de Stardew Valley 1.5.3 la cápsula extraña solo ocurre una vez por partida.",
		"#sec-night > p:nth-of-type(2)": "En la versión 1.6 hay un vendaval nuevo, algún tiempo después de reparar el invernadero. La posibilidad de ese evento cambia las predicciones posteriores, porque añade una tirada extra incluso después de haber ocurrido. Los días en los que podría haber vendaval se marcan con un tocón en el calendario. Además, la aplicación intenta detectar en la partida si el invernadero ya está restaurado (también se puede indicar con un parámetro de la URL) y usa ese dato para el resto de eventos. Ten cuidado al mirar eventos futuros si las reparaciones aún no se han hecho.",
		"#sec-night > p.note": "Notas: la aplicación puede identificar mal el tipo de evento en la versión 1.2 si el granjero todavía puede tener más hijos.",
		"#prize-intro": "Esta pestaña muestra las recompensas previstas de la máquina de boletos de premio, en la casa del alcalde.",
		"#sec-prize > p:nth-of-type(2)": "Si el resultado es «Semillas de mapache», el tipo de semilla es el mismo que saldría ese día en los puntos de excavación. Las posibilidades son zanahoria, calabaza amarilla, brócoli y melón de polvo.",
		"#raccoon-intro": "Esta pestaña predice tanto lo que piden los mapaches como la recompensa al completarlo. Las peticiones a menudo cambian según la estación, y en ese caso se listan las 4 opciones.",
		"#sec-raccoon > p:nth-of-type(2)": "Algunas recompensas incluyen «el siguiente objeto no enviado». Si se han recogido al menos 100 nueces de oro y no se ha conseguido el envío completo, la recompensa es el primer objeto no enviado de la pestaña de envíos; si no, son cuatro cajas misteriosas.",
		"#sandy-intro": "Lista parcial de la tienda de <a href=\"https://stardewvalleywiki.com/Sandy\">Sandy</a> en el <a href=\"https://stardewvalleywiki.com/Oasis\">oasis</a>. Casi todo el género es fijo, pero desde la versión 1.4 hay una camisa al azar cada día; esa camisa se puede predecir y se lista abajo. Siempre cuesta 1000 o. Se puede navegar por semanas o buscar por un texto sin distinguir mayúsculas (se permiten comodines de expresión regular).",
		"#sec-sandy > p:nth-of-type(2)": "La aplicación marca las camisas que no se pueden conseguir con la <a href=\"https://stardewvalleywiki.com/Tailoring\">sastrería</a>. Las que se pueden elegir al crear el personaje llevan su número de opción, y las que no se pueden elegir al crear se marcan como <span class=\"note\">exclusiva del oasis</span>. Ambos tipos pueden aparecer como botín aleatorio en Stardew 1.6.",
		"#statue-intro": "Este calendario predice las dos estatuas de maestría. En la estatua de las bendiciones puede haber dos posibilidades, según llueva o no. Los días de festival tradicional también usan la opción de lluvia. Si sale la bendición de la mariposa (solo es posible si no llueve), al pasar el cursor por «...» se ve qué mapa mirar para cada jugador. En la estatua del rey enano siempre hay dos opciones para cada jugador, y esas opciones se listan aquí.",
		"#train-intro": "Este calendario predice los trenes en el mapa de las <a href=\"https://stardewvalleywiki.com/Railroad\">vías del tren</a>. Se puede predecir la hora del tren, pero no el tipo de vagones ni la cantidad de objetos que suelta.",
		"#sec-train > p.note": "Un tren no aparece el primer día después de cargar o recargar la partida.",
		"#cart-intro": "Lista de la <a href=\"https://stardewvalleywiki.com/Traveling_Cart\">vendedora ambulante</a>. Lleva el carrito al <a href=\"https://stardewvalleywiki.com/Cindersap_Forest\">Bosque Tizón</a> todos los viernes y domingos (de 6:00 a 20:00) y también aparece en varios festivales. Se puede navegar por semanas (cada festival cuenta como una semana aparte) o buscar por un texto sin distinguir mayúsculas (se permiten comodines de expresión regular).",
		"#sec-cart > p:nth-of-type(2)": "Stardew 1.6 cambió por completo cómo se eligen los objetos. Predictor acierta bastante en una partida sin mods, pero sigue fallando en cosas como el precio de los muebles y, a menudo, el libro de habilidades aleatorio cuando toca. Si juegas con mods que añaden objetos o muebles, la mayoría de las predicciones del carrito serán aún menos fiables.",
		"#wallpaper-intro": "Este calendario predice qué <a href=\"https://stardewvalleywiki.com/Wallpaper\">papel pintado</a> y qué <a href=\"https://stardewvalleywiki.com/Flooring\">suelo</a> hay en la tienda de Pierre y en MercaJoja. Servía sobre todo a quien usaba un fallo que hacía que el papel pintado se interpretara como otro objeto (esa es la «equivalencia» de los resultados). Desde la versión 1.4, casi todos esos trucos están corregidos y la equivalencia ya no significa nada, pero la pestaña sigue sirviendo si quieres un suelo o una pared concretos sin comprar el <a href=\"https://stardewvalleywiki.com/Catalogue\">catálogo</a>.",
		"#sec-wallpaper > p:nth-of-type(2)": "La aplicación usa el estado del centro cívico leído de la partida (o de un parámetro de la URL) para decidir si muestra cada tienda.",
		"#sec-wallpaper > p:nth-of-type(3)": "Por los cambios de tienda de la 1.6, Pierre y Joja venden siempre el mismo papel pintado y, a menudo (aunque no siempre), el mismo suelo.",
		"#greenrain-intro": "Desde Stardew 1.6, el tiempo de Pueblo Pelícano se puede predecir en parte. Si la aplicación muestra «Lluvia», también podría convertirse (de forma impredecible) en tormenta, y si muestra «Sol», podría convertirse (de forma impredecible) en viento o nieve según la estación. El tiempo de la Isla Jengibre no se puede predecir.",
		"#winterstar-intro": "Muestra los regalos secretos asignados en la <a href=\"https://stardewvalleywiki.com/Feast_of_the_Winter_Star\">Fiesta de la Estrella de Invierno</a>. El regalo concreto que recibirá cada jugador no se puede predecir con fiabilidad, pero se lista todo lo posible. Desde la versión 1.5, la presencia de <a href=\"https://stardewvalleywiki.com/Leo\">Leo</a> puede cambiar el resultado; la aplicación predice según el estado actual de Leo."
	};

	var labels = {
		"tab-book": "Librero<br>&nbsp;",
		"tab-cj": "Calico<br>Jack",
		"tab-crane": "Máquina<br>de gancho",
		"tab-makeover": "Festival<br>del desierto",
		"tab-enchant": "Encantamientos<br>&nbsp;",
		"tab-trash": "Cubos de<br>basura",
		"tab-gembirds": "Pájaros<br>gema",
		"tab-geode": "Geodas<br>&nbsp;",
		"tab-krobus": "Krobus<br>&nbsp;",
		"tab-mines": "Minas<br>&nbsp;",
		"tab-minechest": "Cofres de<br>la mina",
		"tab-mystery": "Cajas<br>misteriosas",
		"tab-night": "Eventos<br>nocturnos",
		"tab-prize": "Boletos<br>de premio",
		"tab-raccoon": "Lotes de<br>mapaches",
		"tab-sandy": "Sandy<br>&nbsp;",
		"tab-statue": "Bendiciones<br>de estatuas",
		"tab-train": "Trenes<br>&nbsp;",
		"tab-cart": "Carrito<br>ambulante",
		"tab-wallpaper": "Papel<br>pintado",
		"tab-greenrain": "Tiempo<br>&nbsp;",
		"tab-winterstar": "Estrella<br>de invierno"
	};

	var weekdays = { M: "L", T: "M", W: "X", Th: "J", F: "V", Sa: "S", Su: "D" };

	function initialLang() {
		var query = window.location.search.replace(/^\?/, "").split("&");
		var i;
		for (i = 0; i < query.length; i++) {
			var pair = query[i].split("=");
			if (pair[0] && pair[0].toLowerCase() === "lang") {
				return pair[1] === "es" ? "es" : "en";
			}
		}
		try {
			return localStorage.getItem(LANG_KEY) === "es" ? "es" : "en";
		} catch (e) {
			return "en";
		}
	}

	function translateCore(text) {
		if (phrases.hasOwnProperty(text)) {
			return phrases[text];
		}
		var i, pattern, replacement, match;
		for (i = 0; i < patterns.length; i++) {
			pattern = patterns[i][0];
			replacement = patterns[i][1];
			if (pattern.test(text)) {
				return typeof replacement === "function" ? replacement(text) : text.replace(pattern, replacement);
			}
		}
		match = text.match(/^(.*?)( \(\d+\))$/);
		if (match && names.hasOwnProperty(match[1]) && match[1] !== "Sun") {
			return names[match[1]] + match[2];
		}
		if (names.hasOwnProperty(text) && text !== "Sun") {
			return names[text];
		}
		return text;
	}

	function translateText(raw) {
		var parts = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
		if (!parts || parts[2] === "") {
			return raw;
		}
		var core = parts[2];
		var star = "";
		if (core.charAt(0) === "*") {
			star = "*";
			core = core.slice(1);
		}
		var translated = translateCore(core);
		if (translated === core) {
			return raw;
		}
		return parts[1] + star + translated + parts[3];
	}

	function skipElement(el) {
		if (!el) {
			return true;
		}
		if (el.closest("#changelog li, #lang-toggle, script, style, #share_URL, #advanced_example")) {
			return true;
		}
		if (el.closest(".code, .path")) {
			return true;
		}
		if (el.dataset && el.dataset.i18nLock === "1") {
			return true;
		}
		return false;
	}

	function isDayLetter(text) {
		return weekdays.hasOwnProperty(text) || "LMXJVSD".indexOf(text) !== -1;
	}

	function translateNode(node) {
		var parent = node.parentElement;
		if (!parent || parent.tagName === "OPTION" || skipElement(parent)) {
			return;
		}
		var raw = node.nodeValue;
		if (!raw || !raw.trim()) {
			return;
		}
		if (parent.tagName === "TH" && parent.closest("table.calendar") && raw.trim() === raw && isDayLetter(raw.trim())) {
			if (!textOriginal.has(node) && weekdays.hasOwnProperty(raw)) {
				textOriginal.set(node, raw);
			}
			var storedDay = textOriginal.get(node);
			var weekday = storedDay && weekdays.hasOwnProperty(storedDay) ? (lang === "es" ? weekdays[storedDay] : storedDay) : raw;
			if (node.nodeValue !== weekday) {
				node.nodeValue = weekday;
			}
			return;
		}
		if (!textOriginal.has(node)) {
			textOriginal.set(node, raw);
		}
		var source = textOriginal.get(node);
		var next = lang === "es" ? translateText(source) : source;
		if (node.nodeValue !== next) {
			node.nodeValue = next;
		}
	}

	function walk(root) {
		var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
		var nodes = [];
		var current;
		while ((current = walker.nextNode())) {
			nodes.push(current);
		}
		var i;
		for (i = 0; i < nodes.length; i++) {
			translateNode(nodes[i]);
		}
	}

	function applyBlocks() {
		var selector, el, desired, nodes, i, label, key;
		for (selector in blocks) {
			if (!blocks.hasOwnProperty(selector)) {
				continue;
			}
			nodes = document.querySelectorAll(selector);
			for (i = 0; i < nodes.length; i++) {
				el = nodes[i];
				if (!htmlOriginal.has(el)) {
					htmlOriginal.set(el, el.innerHTML);
				}
				if (el.dataset.i18nLang === lang) {
					continue;
				}
				desired = lang === "es" ? blocks[selector] : htmlOriginal.get(el);
				el.dataset.i18nLock = "1";
				el.innerHTML = desired;
				el.dataset.i18nLang = lang;
			}
		}
		nodes = document.querySelectorAll("label[for^='tab-']");
		for (i = 0; i < nodes.length; i++) {
			label = nodes[i];
			key = label.getAttribute("for");
			if (!labels.hasOwnProperty(key)) {
				continue;
			}
			if (!htmlOriginal.has(label)) {
				htmlOriginal.set(label, label.innerHTML);
			}
			if (label.dataset.i18nLang === lang) {
				continue;
			}
			desired = lang === "es" ? labels[key] : htmlOriginal.get(label);
			label.dataset.i18nLock = "1";
			label.innerHTML = desired;
			label.dataset.i18nLang = lang;
		}
	}

	function applyOptions() {
		var options = document.querySelectorAll("select option");
		var i, option, source, next;
		for (i = 0; i < options.length; i++) {
			option = options[i];
			if (!option.__svpEn) {
				option.__svpEn = option.text;
			}
			source = option.__svpEn;
			next = lang === "es" ? translateText(source) : source;
			if (option.text !== next) {
				option.text = next;
			}
		}
	}

	var observer = null;
	var scheduled = false;

	function apply() {
		if (busy) {
			return;
		}
		busy = true;
		if (observer) {
			observer.disconnect();
		}
		try {
			applyBlocks();
			applyOptions();
			if (document.body) {
				walk(document.body);
			}
			document.documentElement.lang = lang === "es" ? "es" : "en";
			var toggle = document.getElementById("lang-toggle");
			var toggleText = lang === "es" ? "English" : "Español";
			if (toggle && toggle.textContent !== toggleText) {
				toggle.textContent = toggleText;
			}
		} finally {
			busy = false;
			scheduled = false;
			if (observer && document.body) {
				observer.observe(document.body, { childList: true, characterData: true, subtree: true });
			}
		}
	}

	function setLang(next) {
		lang = next === "es" ? "es" : "en";
		try {
			localStorage.setItem(LANG_KEY, lang);
		} catch (e) {}
		apply();
	}

	function escapeRegExp(text) {
		return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	}

	function queryToEnglish(query) {
		if (lang !== "es" || !query || query.trim().length < 3) {
			return query;
		}
		var needle = query.trim().toLowerCase();
		var exact = [];
		var partial = [];
		var english, spanish;
		for (english in names) {
			if (!names.hasOwnProperty(english) || english === "Sun") {
				continue;
			}
			spanish = String(names[english]).toLowerCase();
			if (spanish === needle) {
				exact.push(english);
			} else if (spanish.indexOf(needle) !== -1) {
				partial.push(english);
			}
		}
		var hits = exact.length ? exact : partial;
		if (!hits.length || hits.length > 12) {
			return query;
		}
		var escaped = [];
		var i;
		for (i = 0; i < hits.length; i++) {
			escaped.push(escapeRegExp(hits[i]));
		}
		return escaped.join("|");
	}

	function rewriteSearch(input) {
		if (!input || lang !== "es" || input.__svpSearching) {
			return;
		}
		var shown = input.value;
		var english = queryToEnglish(shown);
		if (english === shown) {
			return;
		}
		input.__svpSearching = true;
		input.value = english;
		window.setTimeout(function () {
			input.value = shown;
			input.__svpSearching = false;
		}, 0);
	}

	document.addEventListener("click", function (event) {
		var target = event.target;
		if (!target || !target.classList || !target.classList.contains("search")) {
			return;
		}
		var field = target.id ? target.id.split("-")[0] : "";
		rewriteSearch(document.getElementById(field + "-search-text"));
	}, true);

	document.addEventListener("keyup", function (event) {
		var target = event.target;
		if (!target || !target.classList || !target.classList.contains("search") || event.keyCode !== 13) {
			return;
		}
		rewriteSearch(target);
	}, true);

	document.getElementById("lang-toggle").addEventListener("click", function () {
		setLang(lang === "es" ? "en" : "es");
	});

	observer = new MutationObserver(function () {
		if (lang !== "es" || scheduled || busy) {
			return;
		}
		scheduled = true;
		// Microtask before paint; observer is disconnected inside apply() so translations
		// do not re-enter an infinite schedule/apply loop.
		queueMicrotask(function () {
			if (!busy && lang === "es") {
				apply();
			} else {
				scheduled = false;
			}
		});
	});
	observer.observe(document.body, { childList: true, characterData: true, subtree: true });

	lang = initialLang();
	apply();
}());
