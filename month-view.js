(function () {
	var GROUPS = {
		star: [],
		calendar: ["crane", "trash", "mines", "night", "statue", "train", "greenrain"],
		daily: ["book", "krobus", "sandy", "cart", "wallpaper"],
		once: ["gembirds", "minechest"],
		activity: ["cj", "enchant", "geode", "mystery", "prize", "raccoon"],
		yearly: ["makeover", "winterstar"]
	};
	var DETAIL_ORDER = ["festival", "birthday", "bookseller", "weather", "night", "train", "crane", "mines", "statue", "dwarf", "trash"];
	var RAINY = { "Rain": true, "Storm": true, "Green Rain": true };
	var DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
	var LAYER_NAME = {
		weather: "Weather",
		festival: "Festivals",
		birthday: "Birthdays",
		bookseller: "Bookseller",
		crane: "Crane Game",
		trash: "Garbage Cans",
		mines: "Mines",
		night: "Night Events",
		statue: "Statue of Blessings",
		dwarf: "Statue of the Dwarf King",
		train: "Trains"
	};
	var STORE = "svp-month-layers";
	var offset = 0;
	var current = null;
	var selected = 0;

	function hiddenSet() {
		var boxes = document.querySelectorAll("#month-layers input[data-layer]");
		var hidden = {};
		var i;
		for (i = 0; i < boxes.length; i++) {
			if (!boxes[i].checked) {
				hidden[boxes[i].getAttribute("data-layer")] = true;
			}
		}
		return hidden;
	}

	function saveHidden() {
		var hidden = hiddenSet();
		var names = [];
		var key;
		for (key in hidden) {
			if (hidden.hasOwnProperty(key)) {
				names.push(key);
			}
		}
		try {
			localStorage.setItem(STORE, JSON.stringify(names));
		} catch (e) {}
	}

	function loadHidden() {
		var raw, names, i, box;
		try {
			raw = localStorage.getItem(STORE);
		} catch (e) {
			return;
		}
		if (!raw) {
			return;
		}
		try {
			names = JSON.parse(raw);
		} catch (e) {
			return;
		}
		if (!names || !names.length) {
			return;
		}
		for (i = 0; i < names.length; i++) {
			box = document.querySelector('#month-layers input[data-layer="' + names[i] + '"]');
			if (box) {
				box.checked = false;
			}
		}
	}

	function showGroup(id) {
		var tabset = document.getElementById("tabset-div");
		var kids = tabset.children;
		var tabs = GROUPS[id];
		var i, tab, checked, currentId, buttons;
		for (i = 0; i < kids.length; i++) {
			if (kids[i].tagName !== "LABEL") {
				continue;
			}
			tab = kids[i].htmlFor.replace("tab-", "");
			kids[i].classList.toggle("group-on", tabs.indexOf(tab) !== -1);
		}
		if (id === "star") {
			tabset.classList.add("group-star");
		} else {
			checked = null;
			for (i = 0; i < kids.length; i++) {
				if (kids[i].tagName === "INPUT" && kids[i].checked) {
					checked = kids[i];
				}
			}
			currentId = checked ? checked.id.replace("tab-", "") : "";
			if (tabs.indexOf(currentId) === -1) {
				document.getElementById("tab-" + tabs[0]).checked = true;
			}
			tabset.classList.remove("group-star");
		}
		buttons = document.querySelectorAll("#group-bar button");
		for (i = 0; i < buttons.length; i++) {
			buttons[i].classList.toggle("active", buttons[i].getAttribute("data-group") === id);
		}
	}

	function showView(id) {
		var tabset = document.getElementById("tabset-div");
		var buttons = document.querySelectorAll("#view-bar button");
		var i;
		tabset.classList.remove("view-month", "view-geodes");
		tabset.classList.add("view-" + id);
		for (i = 0; i < buttons.length; i++) {
			buttons[i].classList.toggle("active", buttons[i].getAttribute("data-view") === id);
		}
		if (id === "geodes" && window.SVP_onGeodeTable) {
			window.SVP_onGeodeTable();
		}
	}

	function eventsFor(day, hidden) {
		var list = [];
		var i, ev;
		if (!current) {
			return list;
		}
		for (i = 0; i < current.events.length; i++) {
			ev = current.events[i];
			if (ev.day === day && !hidden[ev.layer]) {
				list.push(ev);
			}
		}
		return list;
	}

	function escapeHtml(value) {
		return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
	}

	function sprite(row) {
		if (!row.icon) {
			return "";
		}
		return '<img src="blank.png" alt="" class="' + escapeHtml(row.iconClass || "icon") + '" id="' + escapeHtml(row.icon) + '">';
	}

	function byLayer(evs) {
		var map = {};
		var i;
		for (i = 0; i < evs.length; i++) {
			if (!map[evs[i].layer]) {
				map[evs[i].layer] = [];
			}
			map[evs[i].layer].push(evs[i]);
		}
		return map;
	}

	function rowsOf(list) {
		var rows = [];
		var i;
		if (!list) {
			return rows;
		}
		for (i = 0; i < list.length; i++) {
			rows = rows.concat(list[i].rows || []);
		}
		return rows;
	}

	function isRainy(day) {
		var i, ev;
		for (i = 0; i < current.events.length; i++) {
			ev = current.events[i];
			if (ev.day === day && ev.layer === "weather") {
				return RAINY.hasOwnProperty(ev.text);
			}
		}
		return false;
	}

	function rowText(row) {
		return '<span class="mv-text">' + (row.html ? row.html : escapeHtml(row.text)) + "</span>";
	}

	function dayCard(dom, absolute, played) {
		var hidden = hiddenSet();
		var layers = byLayer(eventsFor(dom, hidden));
		var klass = "mv-day " + (absolute < played ? "past" : (absolute === played ? "current" : "future"));
		var html, rows, i, big;
		if (dom === selected) {
			klass += " mv-pick";
		}
		if (layers.festival) {
			klass += " mv-festday";
		}
		html = '<div class="' + klass + '" data-day="' + dom + '">';
		html += '<div class="mv-head"><span class="mv-num">' + dom + "</span>";
		html += '<span class="mv-dayname">' + DAY_NAMES[(absolute - 1) % 7] + "</span>";
		rows = rowsOf(layers.weather);
		if (rows.length) {
			html += '<span class="mv-weather' + (rows[0].text === "Green Rain" ? " green" : "") + '">' + sprite(rows[0]) + '<span class="mv-text">' + escapeHtml(rows[0].text) + "</span></span>";
		}
		html += "</div>";
		rows = rowsOf(layers.festival);
		for (i = 0; i < rows.length; i++) {
			html += '<div class="mv-fest">' + escapeHtml(rows[i].text) + "</div>";
		}
		if (layers.birthday || layers.bookseller) {
			html += '<div class="mv-tags">';
			rows = rowsOf(layers.birthday);
			for (i = 0; i < rows.length; i++) {
				html += '<span class="mv-tag birthday">' + escapeHtml(rows[i].text) + "</span>";
			}
			if (layers.bookseller) {
				html += '<span class="mv-tag bookseller">Bookseller</span>';
			}
			html += "</div>";
		}
		big = rowsOf(layers.night).concat(rowsOf(layers.train), rowsOf(layers.crane));
		if (big.length) {
			html += '<div class="mv-big">';
			for (i = 0; i < big.length; i++) {
				html += '<div class="mv-bigitem">' + sprite(big[i]) + '<span class="mv-text">' + escapeHtml(big[i].text) + "</span></div>";
			}
			html += "</div>";
		}
		rows = rowsOf(layers.mines);
		if (rows.length) {
			html += '<div class="mv-sec mines">';
			for (i = 0; i < rows.length; i++) {
				html += '<div class="mv-row">' + sprite(rows[i]) + '<span class="mv-text">' + escapeHtml(rows[i].text) + "</span></div>";
			}
			html += "</div>";
		}
		var rainy = isRainy(dom);
		rows = rowsOf(layers.statue).filter(function (row) { return row.rain === rainy; });
		if (rows.length) {
			html += '<div class="mv-sec statue">';
			for (i = 0; i < rows.length; i++) {
				html += '<div class="mv-row">' + sprite(rows[i]) + '<span class="mv-text">' + escapeHtml(rows[i].text.replace(/\s*\.\.\.$/, "")) + "</span></div>";
			}
			html += "</div>";
		}
		rows = rowsOf(layers.dwarf);
		if (rows.length) {
			html += '<div class="mv-sec dwarf">';
			for (i = 0; i < rows.length; i++) {
				html += '<div class="mv-row">' + sprite(rows[i]) + '<span class="mv-text">' + escapeHtml(rows[i].text) + "</span></div>";
			}
			html += "</div>";
		}
		rows = rowsOf(layers.trash);
		if (rows.length) {
			html += '<div class="mv-sec trash">';
			for (i = 0; i < rows.length; i++) {
				html += '<div class="mv-row">' + rowText(rows[i]) + "</div>";
			}
			html += "</div>";
		}
		html += "</div>";
		return html;
	}

	function detailHtml(save) {
		var hidden = hiddenSet();
		var layers = byLayer(eventsFor(selected, hidden));
		var absolute = current.offset + selected;
		var body = '<p class="month-dayhead">' + save.dayNames[(absolute - 1) % 7] + " " + current.season + " " + selected + ", Year " + current.year + "</p>";
		var any = false;
		var k, layer, rows, i, row;
		body += '<div class="mv-detail-list">';
		for (k = 0; k < DETAIL_ORDER.length; k++) {
			layer = DETAIL_ORDER[k];
			if (!layers[layer]) {
				continue;
			}
			any = true;
			body += '<div class="mv-detail-item ' + layer + '"><div class="month-layer">' + LAYER_NAME[layer] + "</div>";
			if (layer !== "bookseller") {
				rows = rowsOf(layers[layer]);
				body += '<div class="mv-detail-rows">';
				for (i = 0; i < rows.length; i++) {
					row = rows[i];
					body += '<div class="mv-row' + (layer === "statue" && row.rain !== isRainy(selected) ? " mv-dim" : "") + '">' + sprite(row);
					if (layer === "mines" && row.full) {
						body += '<span class="mv-text">' + escapeHtml(row.full.replace(/,\s*/g, ", ")) + "</span>";
					} else if (row.full) {
						body += '<span class="mv-text">' + escapeHtml(row.text.replace(/\s*\.\.\.$/, "")) +
							'<span class="mv-note">' + escapeHtml(row.full.trim()).replace(/\n/g, "<br>") + "</span></span>";
					} else if (layer === "crane") {
						body += '<span class="mv-text">' + escapeHtml(layers.crane[0].text) + "</span>";
					} else if (layer === "train") {
						body += '<span class="mv-text">' + escapeHtml(layers.train[0].text) + "</span>";
					} else {
						body += rowText(row);
					}
					body += "</div>";
				}
				body += "</div>";
			}
			body += "</div>";
		}
		body += "</div>";
		if (!any) {
			body += "<p>Nothing notable this day.</p>";
		}
		return body;
	}

	function paint() {
		var grid = document.getElementById("month-grid");
		var detail = document.getElementById("month-detail");
		if (!grid || !current) {
			return;
		}
		var save = window.SVP_MONTH.save();
		var played = save.daysPlayed || 0;
		var seasonIndex = Math.floor(current.offset / 28) % 4;
		var html = '<div class="mv-title"><img src="blank.png" alt="" class="season" id="sea_' + seasonIndex + '"> <span>' + current.season + " Year " + current.year + "</span></div>";
		var i, dom;
		html += '<div class="mv-grid">';
		for (i = 0; i < 7; i++) {
			html += '<div class="mv-wd">' + DAY_NAMES[i] + "</div>";
		}
		for (dom = 1; dom <= 28; dom++) {
			html += dayCard(dom, current.offset + dom, played);
		}
		html += "</div>";
		grid.innerHTML = html;
		if (!detail) {
			return;
		}
		detail.innerHTML = selected ? detailHtml(save) : "";
	}

	function load(next, fromSave) {
		if (!window.SVP_MONTH) {
			return;
		}
		offset = next < 0 ? 0 : next;
		var grid = document.getElementById("month-grid");
		try {
			current = window.SVP_MONTH.collect(offset);
		} catch (err) {
			if (grid) {
				grid.textContent = String(err && err.message ? err.message : err);
			}
			return;
		}
		var save = window.SVP_MONTH.save();
		var played = save.daysPlayed || 0;
		if (fromSave) {
			if (played > current.offset && played <= current.offset + 28) {
				selected = played - current.offset;
			} else {
				selected = 0;
			}
		}
		document.getElementById("month-prev-month").disabled = offset < 28;
		document.getElementById("month-prev-year").disabled = offset < 112;
		paint();
	}

	function resetOffset() {
		var save = window.SVP_MONTH.save();
		return 28 * Math.floor((save.daysPlayed || 0) / 28);
	}

	function cellOf(node, grid) {
		while (node && node !== grid) {
			if (node.getAttribute && node.getAttribute("data-day")) {
				return node;
			}
			node = node.parentNode;
		}
		return null;
	}

	function bind() {
		var buttons = document.querySelectorAll("#group-bar button");
		var i;
		for (i = 0; i < buttons.length; i++) {
			buttons[i].addEventListener("click", function () {
				showGroup(this.getAttribute("data-group"));
			});
		}
		document.getElementById("month-layers").addEventListener("change", function () {
			saveHidden();
			paint();
		});
		var grid = document.getElementById("month-grid");
		grid.addEventListener("click", function (e) {
			var td = cellOf(e.target, grid);
			if (!td || !td.getAttribute("data-day")) {
				return;
			}
			selected = parseInt(td.getAttribute("data-day"), 10);
			paint();
		});
		document.getElementById("month-prev-month").addEventListener("click", function () { load(offset - 28, false); });
		document.getElementById("month-next-month").addEventListener("click", function () { load(offset + 28, false); });
		document.getElementById("month-prev-year").addEventListener("click", function () { load(offset - 112, false); });
		document.getElementById("month-next-year").addEventListener("click", function () { load(offset + 112, false); });
		document.getElementById("month-reset").addEventListener("click", function () { load(resetOffset(), true); });
		var views = document.querySelectorAll("#view-bar button");
		for (i = 0; i < views.length; i++) {
			views[i].addEventListener("click", function () {
				showView(this.getAttribute("data-view"));
			});
		}
		loadHidden();
		showGroup("star");
		showView("month");
	}

	window.SVP_onMonth = function () {
		load(resetOffset(), true);
	};

	if (document.readyState === "loading") {
		document.addEventListener("DOMContentLoaded", bind);
	} else {
		bind();
	}
})();
