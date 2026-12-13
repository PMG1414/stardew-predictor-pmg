/* Geode planner. Rates items, then spends a limited stock across future openings.
 * A scarce geode is held back when a later opening of that same geode is worth more.
 */
(function (root) {
	"use strict";

	var PRIORITY_KEY = "svp-geode-priority-v2";
	var STOCK_KEY = "svp-geode-stock";
	var TRACK_KEY = "svp-geode-track";
	var MAX_OPENINGS = 1000;
	var TYPES = [
		{ id: "geode", name: "Geode", col: 0 },
		{ id: "frozen", name: "Frozen Geode", col: 1 },
		{ id: "magma", name: "Magma Geode", col: 2 },
		{ id: "omni", name: "Omni Geode", col: 3 },
		{ id: "trove", name: "Artifact Trove", col: 4, since: "1.4" },
		{ id: "coconut", name: "Golden Coconut", col: 5, since: "1.5" }
	];
	var EXTRA_IDS = ["_390", "_330", "_86", "_84", "_82", "_378", "_380", "_382", "_384", "_386", "_74", "_Book_Artifact"];
	var DROP_POOLS = {
		geode: { id: 535, extras: ["_390", "_330", "_86", "_378", "_380", "_382"] },
		frozen: { id: 536, extras: ["_390", "_330", "_84", "_378", "_380", "_382", "_384"] },
		magma: { id: 537, extras: ["_390", "_330", "_82", "_378", "_380", "_382", "_384", "_386"] },
		omni: { id: 749, extras: ["_74", "_390", "_330", "_86", "_84", "_82", "_378", "_380", "_382", "_384", "_386"] },
		trove: { id: 275, extras: [] },
		coconut: { id: 791, extras: [] }
	};
	var COL_ICONS = ["geode_r", "geode_f", "geode_m", "geode_o", "geode_t", "geode_c"];
	var UPCOMING_PAGE = 28;
	var lastPlan = null;
	var listBuilt = false;
	var upcomingStart = null;

	function planGeodeChoices(values, counts, potential) {
		var types = counts.length;
		var openings = values.length;
		var source = 0;
		var sink = 1 + types + openings;
		var nodes = sink + 1;
		var graph = [];
		var i, t, p;

		function typeNode(index) { return 1 + index; }
		function posNode(index) { return 1 + types + index; }

		for (i = 0; i < nodes; i++) {
			graph.push([]);
		}
		function addEdge(from, to, cap, cost) {
			graph[from].push({ to: to, rev: graph[to].length, cap: cap, cost: cost });
			graph[to].push({ to: from, rev: graph[from].length - 1, cap: 0, cost: -cost });
		}
		for (t = 0; t < types; t++) {
			if (counts[t] > 0) {
				addEdge(source, typeNode(t), counts[t], 0);
			}
		}
		for (t = 0; t < types; t++) {
			if (counts[t] <= 0) {
				continue;
			}
			var keep = potential && potential[t] ? potential[t] : 0;
			for (p = 0; p < openings; p++) {
				// Item value wins. On a tie, spend the type that can give less rated loot and keep the richer type for later.
				addEdge(typeNode(t), posNode(p), 1, -values[p][t] * 100000000 + keep * (openings - p) + t);
			}
		}
		for (p = 0; p < openings; p++) {
			addEdge(posNode(p), sink, 1, 0);
		}

		var potential = [];
		for (i = 0; i < nodes; i++) {
			potential.push(0);
		}
		var inf = 1e18;
		function relaxAll(dist) {
			var updated = false;
			var u, e, edges, next;
			for (u = 0; u < nodes; u++) {
				if (dist[u] >= inf) {
					continue;
				}
				edges = graph[u];
				for (e = 0; e < edges.length; e++) {
					if (edges[e].cap <= 0) {
						continue;
					}
					next = dist[u] + edges[e].cost;
					if (next < dist[edges[e].to]) {
						dist[edges[e].to] = next;
						updated = true;
					}
				}
			}
			return updated;
		}
		var seed = [];
		for (i = 0; i < nodes; i++) {
			seed.push(inf);
		}
		seed[source] = 0;
		for (i = 0; i < nodes - 1; i++) {
			if (!relaxAll(seed)) {
				break;
			}
		}
		for (i = 0; i < nodes; i++) {
			potential[i] = seed[i] >= inf ? 0 : seed[i];
		}

		function shortest() {
			var dist = [];
			var prev = [];
			var prevEdge = [];
			var seen = [];
			var heap = [];
			for (i = 0; i < nodes; i++) {
				dist.push(inf);
				prev.push(-1);
				prevEdge.push(-1);
				seen.push(false);
			}
			dist[source] = 0;
			heap.push([0, source]);
			while (heap.length) {
				var cur = heap[0];
				var last = heap.pop();
				if (heap.length) {
					heap[0] = last;
					var hole = 0;
					while (true) {
						var left = hole * 2 + 1;
						var right = left + 1;
						var small = hole;
						if (left < heap.length && heap[left][0] < heap[small][0]) {
							small = left;
						}
						if (right < heap.length && heap[right][0] < heap[small][0]) {
							small = right;
						}
						if (small === hole) {
							break;
						}
						var swap = heap[small];
						heap[small] = heap[hole];
						heap[hole] = swap;
						hole = small;
					}
				}
				if (cur[0] !== dist[cur[1]] || seen[cur[1]]) {
					continue;
				}
				seen[cur[1]] = true;
				var edges = graph[cur[1]];
				for (var e = 0; e < edges.length; e++) {
					if (edges[e].cap <= 0) {
						continue;
					}
					var nd = dist[cur[1]] + edges[e].cost + potential[cur[1]] - potential[edges[e].to];
					if (nd < dist[edges[e].to]) {
						dist[edges[e].to] = nd;
						prev[edges[e].to] = cur[1];
						prevEdge[edges[e].to] = e;
						heap.push([nd, edges[e].to]);
						var up = heap.length - 1;
						while (up > 0) {
							var parent = (up - 1) >> 1;
							if (heap[parent][0] <= heap[up][0]) {
								break;
							}
							var tmp = heap[parent];
							heap[parent] = heap[up];
							heap[up] = tmp;
							up = parent;
						}
					}
				}
			}
			return { dist: dist, prev: prev, prevEdge: prevEdge };
		}

		var sent = 0;
		while (sent < openings) {
			var path = shortest();
			if (path.dist[sink] >= inf / 2) {
				break;
			}
			for (i = 0; i < nodes; i++) {
				if (path.dist[i] < inf / 2) {
					potential[i] += path.dist[i];
				}
			}
			var at = sink;
			while (at !== source) {
				var from = path.prev[at];
				var edge = graph[from][path.prevEdge[at]];
				edge.cap -= 1;
				graph[at][edge.rev].cap += 1;
				at = from;
			}
			sent += 1;
		}

		var choice = [];
		for (p = 0; p < openings; p++) {
			choice.push(-1);
		}
		for (t = 0; t < types; t++) {
			if (counts[t] <= 0) {
				continue;
			}
			var edges = graph[typeNode(t)];
			for (var e = 0; e < edges.length; e++) {
				var edge = edges[e];
				if (edge.to >= posNode(0) && edge.to < sink && edge.cap === 0) {
					choice[edge.to - posNode(0)] = t;
				}
			}
		}
		return choice;
	}

	var demo = planGeodeChoices([[20, 40], [20, 90]], [1, 1]);
	if (demo[0] !== 0 || demo[1] !== 1) {
		throw new Error("geode plan self-check failed: " + demo.join(","));
	}
	root.SVP_planGeodeChoices = planGeodeChoices;
	root.SVP_planSelfCheck = demo.join(",");

	if (!root.document) {
		return;
	}

	function loadJSON(key) {
		try {
			return JSON.parse(root.localStorage.getItem(key)) || {};
		} catch (e) {
			return {};
		}
	}

	function saveJSON(key, value) {
		try {
			root.localStorage.setItem(key, JSON.stringify(value));
		} catch (e) {}
	}

	function escapeHtml(text) {
		return String(text).replace(/[&<>"']/g, function (ch) {
			return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
		});
	}

	function csvCell(value) {
		var text = String(value);
		if (/[",\r\n]/.test(text)) {
			return '"' + text.replace(/"/g, '""') + '"';
		}
		return text;
	}

	function download(filename, text) {
		var blob = new Blob(["\uFEFF" + text], { type: "text/csv;charset=utf-8" });
		var link = root.document.createElement("a");
		link.href = root.URL.createObjectURL(blob);
		link.download = filename;
		root.document.body.appendChild(link);
		link.click();
		root.document.body.removeChild(link);
		root.URL.revokeObjectURL(link.href);
	}

	function activeTypes() {
		var api = root.SVP_GEODE;
		var save = api.save();
		var version = save && save.version ? String(save.version) : "";
		return TYPES.filter(function (type) {
			if (!type.since || !version) {
				return !type.since;
			}
			return api.compare(version, type.since) >= 0;
		});
	}

	function playerIndex() {
		var box = root.document.getElementById("geode-player");
		var sel = root.document.getElementById("geode-player-select");
		if (box && sel && sel.options.length) {
			var n = Number(sel.value);
			return isNaN(n) ? 0 : n;
		}
		return 0;
	}

	function saveOpening() {
		var save = root.SVP_GEODE.save();
		if (!save || !save.geodesCracked || !save.geodesCracked.length) {
			return null;
		}
		var n = Number(save.geodesCracked[playerIndex()]);
		return isNaN(n) ? null : n + 1;
	}

	function trackKey() {
		var save = root.SVP_GEODE.save();
		var id = save && save.gameID != null ? String(save.gameID) : "";
		return id + ":" + playerIndex();
	}

	function readTrack() {
		var all = loadJSON(TRACK_KEY);
		var key = trackKey();
		var n = all[key];
		return typeof n === "number" && !isNaN(n) ? Math.round(n) : null;
	}

	function writeTrack(n) {
		var all = loadJSON(TRACK_KEY);
		var key = trackKey();
		if (n == null) {
			delete all[key];
		} else {
			all[key] = n;
		}
		saveJSON(TRACK_KEY, all);
	}

	function nextOpening() {
		var fromSave = saveOpening();
		if (fromSave == null) {
			return null;
		}
		var tracked = readTrack();
		if (tracked == null) {
			return fromSave;
		}
		if (tracked < fromSave) {
			writeTrack(null);
			return fromSave;
		}
		return tracked;
	}

	function setTrackedOpening(n) {
		var fromSave = saveOpening();
		if (fromSave == null) {
			return null;
		}
		n = Math.max(fromSave, Math.round(Number(n) || fromSave));
		if (n === fromSave) {
			writeTrack(null);
		} else {
			writeTrack(n);
		}
		return n;
	}

	function showTracked() {
		var el = root.document.getElementById("gv-track-num");
		var top = root.document.getElementById("geode-next-num");
		var n = nextOpening();
		var fromSave = saveOpening();
		var text = n == null ? "—" : String(n);
		if (el) {
			el.textContent = text;
		}
		if (top) {
			top.textContent = text;
			top.classList.toggle("gv-ahead", n != null && fromSave != null && n > fromSave);
		}
		var minus = root.document.getElementById("gv-track-minus");
		if (minus) {
			minus.disabled = n == null || fromSave == null || n <= fromSave;
		}
	}

	function refreshTrackedMark() {
		showTracked();
		var box = root.document.getElementById("gv-upcoming");
		if (!box) {
			return;
		}
		var tracked = nextOpening();
		var cards = box.querySelectorAll(".gv-card");
		var chip = box.querySelector(".gv-now-label");
		var i, card, n, head, num, target = null;
		for (i = 0; i < cards.length; i++) {
			card = cards[i];
			n = Number(card.getAttribute("data-opening"));
			if (tracked != null && n === tracked) {
				card.classList.add("current");
				target = card;
			} else {
				card.classList.remove("current");
			}
		}
		if (!target) {
			if (chip && chip.parentNode) {
				chip.parentNode.removeChild(chip);
			}
			return;
		}
		head = target.querySelector(".gv-card-head");
		if (!head) {
			return;
		}
		if (!chip) {
			chip = root.document.createElement("span");
			chip.className = "gv-now-label";
			chip.textContent = "Next";
		}
		num = head.querySelector(".gv-num");
		if (chip.parentNode !== head || (num && chip.previousSibling !== num)) {
			if (num && num.nextSibling) {
				head.insertBefore(chip, num.nextSibling);
			} else if (num) {
				head.appendChild(chip);
			} else {
				head.insertBefore(chip, head.firstChild);
			}
		}
	}

	function collectNames() {
		var save = root.SVP_GEODE.save();
		var found = {};
		var pools = [535, 536, 537, 749, 275, 791];
		var i, id, list, oid;
		if (!save.objects || !save.geodeContents) {
			return [];
		}
		for (i = 0; i < pools.length; i++) {
			list = save.geodeContents[pools[i]] || [];
			for (id = 0; id < list.length; id++) {
				oid = list[id];
				if (save.objects[oid]) {
					found[save.objects[oid].name] = true;
				}
			}
		}
		for (i = 0; i < EXTRA_IDS.length; i++) {
			if (save.objects[EXTRA_IDS[i]]) {
				found[save.objects[EXTRA_IDS[i]].name] = true;
			}
		}
		return Object.keys(found).sort(function (a, b) {
			return a < b ? -1 : a > b ? 1 : 0;
		});
	}

	function sellPrice(name) {
		var obj = objectForName(name);
		var price = obj && obj.price != null ? Number(obj.price) : 0;
		return isNaN(price) || price < 0 ? 0 : Math.round(price);
	}

	function ensureList() {
		if (listBuilt) {
			return;
		}
		var names = collectNames();
		if (!names.length) {
			return;
		}
		var stored = loadJSON(PRIORITY_KEY);
		var html = '<div class="geode-priorities">';
		var i, name, value;
		for (i = 0; i < names.length; i++) {
			name = names[i];
			value = stored.hasOwnProperty(name) ? stored[name] : sellPrice(name);
			html += '<label class="geode-priority-row" data-name="' + escapeHtml(name) + '"><span class="item">' +
				escapeHtml(name) + '</span><input type="number" class="geode-priority" min="0" max="99999" step="1" data-item="' +
				escapeHtml(name) + '" value="' + value + '"></label>';
		}
		html += "</div>";
		root.document.getElementById("geode-priority-list").innerHTML = html;
		listBuilt = true;
	}

	function readPriorities() {
		var map = {};
		var inputs = root.document.querySelectorAll("#geode-priority-list input.geode-priority");
		var i, n;
		for (i = 0; i < inputs.length; i++) {
			n = Number(inputs[i].value);
			if (isNaN(n) || n <= 0) {
				continue;
			}
			map[inputs[i].getAttribute("data-item")] = Math.max(0, Math.min(99999, Math.round(n)));
		}
		return map;
	}

	function storePriorities() {
		saveJSON(PRIORITY_KEY, readPriorities());
	}

	function readStock(types) {
		return types.map(function (type) {
			var el = root.document.getElementById("stock-" + type.id);
			var n = el ? Number(el.value) : 0;
			if (isNaN(n) || n < 0) {
				n = 0;
			}
			return Math.min(1000, Math.round(n));
		});
	}

	function storeStock() {
		var stock = {};
		var i;
		for (i = 0; i < TYPES.length; i++) {
			var el = root.document.getElementById("stock-" + TYPES[i].id);
			stock[TYPES[i].id] = el ? Number(el.value) || 0 : 0;
		}
		saveJSON(STOCK_KEY, stock);
	}

	function restoreStock() {
		var stock = loadJSON(STOCK_KEY);
		var i, el;
		for (i = 0; i < TYPES.length; i++) {
			el = root.document.getElementById("stock-" + TYPES[i].id);
			if (el && stock.hasOwnProperty(TYPES[i].id)) {
				el.value = stock[TYPES[i].id];
			}
		}
	}

	function status(text) {
		root.document.getElementById("geode-plan-result").textContent = text;
	}

	function updateTypeVisibility() {
		var save = root.SVP_GEODE.save();
		var version = save && save.version ? String(save.version) : "";
		var i, label;
		for (i = 0; i < TYPES.length; i++) {
			label = root.document.getElementById("stock-" + TYPES[i].id);
			if (!label) {
				continue;
			}
			label = label.parentNode;
			if (!TYPES[i].since || !version) {
				label.style.display = TYPES[i].since ? "none" : "";
				continue;
			}
			label.style.display = root.SVP_GEODE.compare(version, TYPES[i].since) >= 0 ? "" : "none";
		}
	}

	function highlight() {
		if (!lastPlan) {
			return;
		}
		var byNumber = {};
		var i, row, cells, n, pick, itemCell, qtyCell;
		for (i = 0; i < lastPlan.rows.length; i++) {
			byNumber[lastPlan.rows[i].n] = lastPlan.rows[i];
		}
		var rows = root.document.querySelectorAll("#out-geode tbody tr");
		for (i = 0; i < rows.length; i++) {
			cells = rows[i].cells;
			if (!cells || cells.length < 3) {
				continue;
			}
			n = Number(String(cells[0].textContent).replace(/,/g, ""));
			row = byNumber[n];
			if (!row || row.choice < 0) {
				continue;
			}
			itemCell = cells[1 + row.choice * 2];
			qtyCell = cells[2 + row.choice * 2];
			if (itemCell) {
				itemCell.classList.add("geode-pick");
			}
			if (qtyCell) {
				qtyCell.classList.add("geode-pick");
			}
		}
	}

	function laterUse(choice, scores, type, from) {
		var best = null;
		var q;
		for (q = from + 1; q < choice.length; q++) {
			if (choice[q] !== type) {
				continue;
			}
			if (!best || scores[q][type] > best.score) {
				best = { q: q, score: scores[q][type] };
			}
		}
		return best;
	}

	function icon(col, klass) {
		return '<img src="blank.png" alt="" class="' + (klass || "icon") + '" id="' + COL_ICONS[col] + '">';
	}

	function renderPlan(plan) {
		var first = plan.rows[0];
		var html = '<div class="gv-hero">' + icon(first.choice, "icon2x") +
			'<div><div><span>Next, open a</span> <strong>' + escapeHtml(first.typeName) + "</strong></div>" +
			'<div class="gv-hero-item"><span class="gv-item">' + escapeHtml(first.item) + "</span>" +
			(first.qty > 1 ? " ×" + first.qty : "") + (first.score > 0 ? ' <span class="gv-badge">' + first.score + "</span>" : "") + "</div></div>" +
			'<div class="gv-hero-total"><span>Total value</span> <strong>' + plan.total + "</strong><br>" + plan.rows.length + " <span>openings</span></div></div>";
		if (plan.capped) {
			html += '<p class="note">The plan stops at 1000 openings.</p>';
		}
		html += '<details class="fold" id="geode-plan-list"><summary><span>Full plan</span> (' + plan.rows.length + ')</summary>';
		html += '<table class="gv-plan-table"><thead><tr><th>#</th><th></th><th>Open this</th><th>Item</th><th>Your value</th><th>Held back</th></tr></thead><tbody>';
		var i, row;
		for (i = 0; i < plan.rows.length; i++) {
			row = plan.rows[i];
			html += '<tr class="' + (row.score > 0 ? "gv-scored" : "") + '"><td>' + row.n + "</td><td>" + icon(row.choice) +
				"</td><td>" + escapeHtml(row.typeName) + '</td><td class="item">' + escapeHtml(row.item) +
				(row.qty > 1 ? " ×" + row.qty : "") + "</td><td>" + row.score + "</td><td>" + row.heldHtml + "</td></tr>";
		}
		html += "</tbody></table></details>";
		root.document.getElementById("geode-plan-result").innerHTML = html;
	}

	function planPicks() {
		var picks = {};
		var i;
		if (!lastPlan) {
			return picks;
		}
		for (i = 0; i < lastPlan.rows.length; i++) {
			picks[lastPlan.rows[i].n] = lastPlan.rows[i].choice;
		}
		return picks;
	}

	function renderUpcoming() {
		var box = root.document.getElementById("gv-upcoming");
		var prev = root.document.getElementById("gv-prev");
		var fromSave = saveOpening();
		var tracked = nextOpening();
		if (!box) {
			return;
		}
		var save = root.SVP_GEODE && root.SVP_GEODE.save();
		if (fromSave == null || !save || !save.objects || !save.geodeContents) {
			box.innerHTML = '<p class="note">Load a save file first.</p>';
			if (prev) {
				prev.disabled = true;
			}
			return;
		}
		if (upcomingStart == null || upcomingStart < fromSave) {
			upcomingStart = fromSave;
		}
		try {
			ensureList();
			var types = activeTypes();
			var priorities = readPriorities();
			var picks = planPicks();
			var player = playerIndex();
			var donated = save.donatedItems || {};
			var showMystery = root.SVP_GEODE.rollMystery && root.SVP_GEODE.compare(String(save.version || ""), "1.6") >= 0;
			var mbBase = showMystery ? ((save.mysteryBoxesOpened && save.mysteryBoxesOpened[player]) || 0) + 1 : 0;
			var hasFarmMastery = !!(save.farmingMastery && save.farmingMastery[player]);
			var goldenCol = hasFarmMastery ? 2 : 1;
			var status = root.document.getElementById("gv-mystery-status");
			if (status) {
				if (showMystery) {
					status.innerHTML = '<img src="blank.png" alt="" class="icon" id="mbox_b"> <span>Next mystery box:</span> <strong>#' + mbBase +
						"</strong> · <img src=\"blank.png\" alt=\"\" class=\"icon\" id=\"mbox_g\"> <span>Golden uses</span> <strong>" +
						(hasFarmMastery ? "Farming Mastery" : "no Farming Mastery") + "</strong>";
				} else {
					status.textContent = "";
				}
			}
			var html = "";
			var i, t, n, rolled, col, item, score, best, marks, isPick, mbNum, mystery, gItem, mScore;
			for (i = 0; i < UPCOMING_PAGE; i++) {
				n = upcomingStart + i;
				rolled = root.SVP_GEODE.roll(n, player);
				best = 0;
				for (t = 0; t < types.length; t++) {
					if (rolled.item[types[t].col] == null) {
						continue;
					}
					best = Math.max(best, priorities[rolled.item[types[t].col]] || 0);
				}
				html += '<div class="gv-card' + (n === tracked ? " current" : "") + (picks.hasOwnProperty(n) ? " gv-planned" : "") +
					'" data-opening="' + n + '">';
				html += '<div class="gv-card-head"><span class="gv-num">#' + n + "</span>" +
					(n === tracked ? ' <span class="gv-now-label">Next</span>' : "") +
					(picks.hasOwnProperty(n) ? icon(picks[n]) + ' <span class="gv-pick-label">Plan</span>' : "") + "</div>";
				for (t = 0; t < types.length; t++) {
					col = types[t].col;
					item = rolled.item[col];
					if (item == null) {
						continue;
					}
					score = priorities[item] || 0;
					isPick = picks[n] === col;
					marks = "";
					if (col !== 5 && !donated.hasOwnProperty(item)) {
						marks += '<img src="blank.png" alt="" class="icon" id="gunther">';
					}
					if (save.qiCropsActive && ((col >= 4 && rolled.couldBeBeansTrove) || (col < 4 && rolled.couldBeBeans))) {
						marks += '<img src="blank.png" alt="" class="icon" id="icon_b">';
					}
					if (col === 5 && rolled.couldBeHat) {
						marks += '<img src="blank.png" alt="" class="icon" id="icon_h">';
					}
					html += '<div class="gv-line' + (isPick ? " gv-pick" : "") + (score > 0 && score === best ? " gv-top" : "") + '">' +
						icon(col) + '<span class="gv-item">' + escapeHtml(item) + "</span>" +
						(rolled.itemQty[col] > 1 ? '<span class="gv-qty">×' + rolled.itemQty[col] + "</span>" : "") +
						marks + (score > 0 ? '<span class="gv-badge">' + score + "</span>" : "") + "</div>";
				}
				if (showMystery) {
					mbNum = mbBase + (n - fromSave);
					mystery = root.SVP_GEODE.rollMystery(mbNum, player);
					html += '<div class="gv-mbox">';
					item = mystery.item[0];
					mScore = priorities[item] || 0;
					html += '<div class="gv-line gv-mbox-line"><img src="blank.png" alt="" class="icon" id="mbox_b"><span class="gv-mbox-tag">Box #' + mbNum +
						'</span><span class="gv-item">' + escapeHtml(item) + "</span>" +
						(mystery.itemQty[0] > 1 ? '<span class="gv-qty">×' + mystery.itemQty[0] + "</span>" : "") +
						(mScore > 0 ? '<span class="gv-badge">' + mScore + "</span>" : "") + "</div>";
					gItem = mystery.item[goldenCol];
					mScore = priorities[gItem] || 0;
					html += '<div class="gv-line gv-mbox-line"><img src="blank.png" alt="" class="icon" id="mbox_g"><span class="gv-mbox-tag">Golden #' + mbNum +
						'</span><span class="gv-item">' + escapeHtml(gItem) + "</span>" +
						(mystery.itemQty[goldenCol] > 1 ? '<span class="gv-qty">×' + mystery.itemQty[goldenCol] + "</span>" : "") +
						(mScore > 0 ? '<span class="gv-badge">' + mScore + "</span>" : "") + "</div>";
					html += "</div>";
				}
				html += "</div>";
			}
			box.innerHTML = html;
			showTracked();
		} catch (err) {
			box.innerHTML = '<p class="note">' + escapeHtml(String(err && err.message ? err.message : err)) + "</p>";
		}
		if (prev) {
			prev.disabled = upcomingStart <= fromSave;
		}
	}

	function poolValue(typeId, priorities) {
		var save = root.SVP_GEODE.save();
		var spec = DROP_POOLS[typeId];
		if (!save || !save.objects || !spec) {
			return 0;
		}
		var seen = {};
		var sum = 0;
		function add(oid) {
			var obj = save.objects[oid];
			if (!obj || seen[obj.name]) {
				return;
			}
			seen[obj.name] = true;
			sum += priorities[obj.name] || 0;
		}
		var list = (save.geodeContents && save.geodeContents[spec.id]) || [];
		var i;
		for (i = 0; i < list.length; i++) {
			add(list[i]);
		}
		for (i = 0; i < spec.extras.length; i++) {
			add(spec.extras[i]);
		}
		return sum;
	}

	function typePotentials(types, priorities) {
		return types.map(function (type) {
			return poolValue(type.id, priorities);
		});
	}

	function showTypeValues(priorities) {
		var i, el;
		if (!priorities) {
			priorities = readPriorities();
		}
		for (i = 0; i < TYPES.length; i++) {
			el = root.document.getElementById("type-value-" + TYPES[i].id);
			if (el) {
				el.textContent = String(poolValue(TYPES[i].id, priorities));
			}
		}
	}

	function calculate() {
		ensureList();
		var save = root.SVP_GEODE.save();
		if (!save || save.gameID == null) {
			status("Load a save file first.");
			return;
		}
		var types = activeTypes();
		var counts = readStock(types);
		var total = 0;
		var i;
		for (i = 0; i < counts.length; i++) {
			total += counts[i];
		}
		if (total <= 0) {
			status("Enter how many geodes you have.");
			return;
		}
		var capped = false;
		if (total > MAX_OPENINGS) {
			capped = true;
			var extra = total - MAX_OPENINGS;
			while (extra > 0) {
				var big = 0;
				for (i = 1; i < counts.length; i++) {
					if (counts[i] > counts[big]) {
						big = i;
					}
				}
				var cut = Math.min(counts[big], extra);
				counts[big] -= cut;
				extra -= cut;
			}
			total = MAX_OPENINGS;
		}
		var start = nextOpening();
		if (start == null) {
			status("Load a save file first.");
			return;
		}
		var priorities = readPriorities();
		var player = playerIndex();
		var values = [];
		var rolls = [];
		for (i = 0; i < total; i++) {
			var rolled = root.SVP_GEODE.roll(start + i, player);
			var scores = [];
			var t;
			for (t = 0; t < types.length; t++) {
				scores.push(priorities[rolled.item[types[t].col]] || 0);
			}
			values.push(scores);
			rolls.push(rolled);
		}
		var choice = planGeodeChoices(values, counts, typePotentials(types, priorities));
		showTypeValues(priorities);
		var rows = [];
		var sum = 0;
		for (i = 0; i < total; i++) {
			var picked = choice[i];
			if (picked < 0) {
				status("The plan could not assign every opening.");
				return;
			}
			var best = picked;
			var t;
			for (t = 0; t < types.length; t++) {
				if (counts[t] > 0 && values[i][t] > values[i][best]) {
					best = t;
				}
			}
			var heldHtml = "<span>Best on this row.</span>";
			if (best !== picked) {
				var future = laterUse(choice, values, best, i);
				if (future && future.score > values[i][best]) {
					var futureItem = rolls[future.q].item[types[best].col];
					heldHtml = "<span>" + escapeHtml(types[best].name) + "</span> <span>reserved for</span> " +
						(start + future.q) + " <span>" + escapeHtml(futureItem) + "</span> " + future.score;
				} else {
					heldHtml = "<span>" + escapeHtml(types[best].name) + "</span> <span>no more of these left</span>";
				}
			}
			var score = values[i][picked];
			sum += score;
			rows.push({
				n: start + i,
				choice: types[picked].col,
				typeName: types[picked].name,
				item: rolls[i].item[types[picked].col],
				qty: rolls[i].itemQty[types[picked].col],
				score: score,
				heldHtml: heldHtml,
				bestName: types[best].name,
				bestScore: values[i][best]
			});
		}
		lastPlan = { rows: rows, total: sum, capped: capped };
		renderPlan(lastPlan);
		highlight();
		renderUpcoming();
	}

	function exportPlan() {
		if (!lastPlan) {
			status("Calculate a plan first.");
			return;
		}
		var lines = ["opening,open,item,qty,value"];
		var i, row;
		for (i = 0; i < lastPlan.rows.length; i++) {
			row = lastPlan.rows[i];
			lines.push([row.n, csvCell(row.typeName), csvCell(row.item), row.qty, row.score].join(","));
		}
		download("geode-plan.csv", lines.join("\r\n"));
	}

	function objectForName(name) {
		var save = root.SVP_GEODE && root.SVP_GEODE.save();
		if (!save || !save.objects) {
			return null;
		}
		var best = null;
		var id, obj, bestPrice, price;
		for (id in save.objects) {
			if (!save.objects.hasOwnProperty(id)) {
				continue;
			}
			obj = save.objects[id];
			if (!obj || obj.name !== name) {
				continue;
			}
			price = Number(obj.price) || 0;
			bestPrice = best ? (Number(best.price) || 0) : -1;
			if (!best || price > bestPrice) {
				best = obj;
			}
		}
		return best;
	}

	function csvRows(text) {
		var rows = [];
		var row = [];
		var cell = "";
		var quoted = false;
		var source = String(text || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
		var i, ch;
		for (i = 0; i < source.length; i++) {
			ch = source.charAt(i);
			if (quoted) {
				if (ch === '"') {
					if (source.charAt(i + 1) === '"') {
						cell += '"';
						i++;
					} else {
						quoted = false;
					}
				} else {
					cell += ch;
				}
			} else if (ch === '"') {
				quoted = true;
			} else if (ch === ",") {
				row.push(cell);
				cell = "";
			} else if (ch === "\n") {
				row.push(cell);
				if (row.length > 1 || row[0] !== "") {
					rows.push(row);
				}
				row = [];
				cell = "";
			} else {
				cell += ch;
			}
		}
		if (cell.length || row.length) {
			row.push(cell);
			if (row.length > 1 || row[0] !== "") {
				rows.push(row);
			}
		}
		return rows;
	}

	function exportRatings() {
		ensureList();
		var names = root.SVP_NOMBRES_ES || {};
		var inputs = root.document.querySelectorAll("#geode-priority-list input.geode-priority");
		var lines = ["item,importance,spanish,id,type,category,price,offlimits"];
		var i, item, importance, spanish, obj;
		for (i = 0; i < inputs.length; i++) {
			item = inputs[i].getAttribute("data-item");
			importance = Number(inputs[i].value) || 0;
			spanish = names[item] || "";
			obj = objectForName(item);
			lines.push([
				csvCell(item),
				importance,
				csvCell(spanish),
				csvCell(obj ? obj.id : ""),
				csvCell(obj ? obj.type : ""),
				obj && obj.category != null ? obj.category : "",
				obj && obj.price != null ? obj.price : "",
				obj ? (obj.offlimits ? "1" : "0") : ""
			].join(","));
		}
		download("geode-ratings.csv", lines.join("\r\n"));
	}

	function englishName(text, known) {
		if (known.hasOwnProperty(text)) {
			return text;
		}
		var names = root.SVP_NOMBRES_ES || {};
		var hit = null;
		var en;
		for (en in names) {
			if (!names.hasOwnProperty(en)) {
				continue;
			}
			if (String(names[en]).toLowerCase() === text.toLowerCase()) {
				if (hit) {
					return null;
				}
				hit = en;
			}
		}
		return hit;
	}

	function importRatings(text) {
		ensureList();
		var known = {};
		var inputs = root.document.querySelectorAll("#geode-priority-list input.geode-priority");
		var i;
		for (i = 0; i < inputs.length; i++) {
			known[inputs[i].getAttribute("data-item")] = inputs[i];
		}
		var table = csvRows(text);
		var applied = 0;
		var nameCol = 0;
		var valueCol = 1;
		var start = 0;
		if (table.length) {
			var header = table[0].map(function (cell) {
				return cell.trim().toLowerCase();
			});
			var foundName = header.indexOf("item");
			if (foundName < 0) {
				foundName = header.indexOf("name");
			}
			if (foundName < 0) {
				foundName = header.indexOf("nombre");
			}
			var foundValue = header.indexOf("importance");
			if (foundValue < 0) {
				foundValue = header.indexOf("valor");
			}
			if (foundValue < 0) {
				foundValue = header.indexOf("value");
			}
			if (foundName >= 0 && foundValue >= 0) {
				nameCol = foundName;
				valueCol = foundValue;
				start = 1;
			}
		}
		for (i = start; i < table.length; i++) {
			var item = (table[i][nameCol] || "").trim();
			var importance = Number(table[i][valueCol]);
			if (!item || isNaN(importance)) {
				continue;
			}
			var key = known.hasOwnProperty(item) ? item : englishName(item, known);
			if (!key || !known[key]) {
				continue;
			}
			known[key].value = Math.max(0, Math.min(99999, Math.round(importance)));
			applied += 1;
		}
		storePriorities();
		return applied;
	}

	function onTable() {
		updateTypeVisibility();
		ensureList();
		showTypeValues();
		highlight();
		upcomingStart = null;
		showTracked();
		renderUpcoming();
	}

	function init() {
		restoreStock();
		var stock = root.document.getElementById("geode-stock");
		if (stock) {
			stock.addEventListener("change", storeStock);
		}
		var list = root.document.getElementById("geode-priority-list");
		if (list) {
			list.addEventListener("change", function (event) {
				if (event.target.classList && event.target.classList.contains("geode-priority")) {
					var n = Number(event.target.value);
					if (isNaN(n) || n < 0) {
						n = 0;
					}
					if (n > 99999) {
						n = 99999;
					}
					event.target.value = Math.round(n);
					storePriorities();
					showTypeValues(readPriorities());
					renderUpcoming();
				}
			});
		}
		root.document.getElementById("gv-prev").addEventListener("click", function () {
			upcomingStart = Math.max(saveOpening() || 0, (upcomingStart || 0) - UPCOMING_PAGE);
			renderUpcoming();
		});
		root.document.getElementById("gv-next").addEventListener("click", function () {
			upcomingStart = (upcomingStart || saveOpening() || 0) + UPCOMING_PAGE;
			renderUpcoming();
		});
		root.document.getElementById("gv-reset").addEventListener("click", function () {
			upcomingStart = null;
			renderUpcoming();
		});
		root.document.getElementById("gv-track-plus").addEventListener("click", function () {
			var n = nextOpening();
			if (n == null) {
				return;
			}
			setTrackedOpening(n + 1);
			refreshTrackedMark();
		});
		root.document.getElementById("gv-track-minus").addEventListener("click", function () {
			var n = nextOpening();
			if (n == null) {
				return;
			}
			setTrackedOpening(n - 1);
			refreshTrackedMark();
		});
		root.document.getElementById("gv-track-reset").addEventListener("click", function () {
			writeTrack(null);
			refreshTrackedMark();
		});
		var filter = root.document.getElementById("geode-priority-filter");
		if (filter) {
			filter.addEventListener("input", function () {
				var q = filter.value.trim().toLowerCase();
				var rows = root.document.querySelectorAll("#geode-priority-list .geode-priority-row");
				var i, english, shown;
				for (i = 0; i < rows.length; i++) {
					english = (rows[i].getAttribute("data-name") || "").toLowerCase();
					shown = rows[i].textContent.toLowerCase();
					rows[i].style.display = !q || english.indexOf(q) !== -1 || shown.indexOf(q) !== -1 ? "" : "none";
				}
			});
		}
		root.document.getElementById("geode-plan-go").addEventListener("click", calculate);
		root.document.getElementById("geode-plan-csv").addEventListener("click", exportPlan);
		root.document.getElementById("geode-priority-csv").addEventListener("click", exportRatings);
		root.document.getElementById("geode-priority-import").addEventListener("click", function () {
			root.document.getElementById("geode-priority-file").click();
		});
		root.document.getElementById("geode-priority-file").addEventListener("change", function (event) {
			var file = event.target.files && event.target.files[0];
			if (!file) {
				return;
			}
			var reader = new FileReader();
			reader.onload = function () {
				importRatings(String(reader.result || ""));
				showTypeValues();
				renderUpcoming();
			};
			reader.readAsText(file);
			event.target.value = "";
		});
		root.SVP_onGeodeTable = onTable;
		onTable();
	}

	root.document.addEventListener("svp-ready", init);
}(typeof window !== "undefined" ? window : globalThis));
