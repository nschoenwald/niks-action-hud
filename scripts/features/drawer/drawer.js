/**
 * Drawer feature: the flyout panel that lists a category's entries (panes, navigation, search, rows).
 * It renders from `store.drawer` and handles every interaction that happens inside the panel.
 */

import { drawerNavFor } from "../../core/drawer-nav.js";
import { ref, parseRef } from "../../core/action-ref.js";
import { readProfile } from "../../core/profile.js";
import { MODULE_ID, DOM_IDS } from "../../core/ids.js";
import { scrollMemory } from "./scroll-memory.js";
import { setThemeClass } from "../../core/theme-class.js";
import { hudStore } from "../../core/store.js";
import { activeTheme, readOption } from "../../core/options.js";
import { ensureDockRoot } from "../dock/dock.js";
import { drawerRoom, resolveDrawerSide } from "../dock/layout.js";
import { getLockState } from "../settings-panel/settings-locks.js";
import { arrangeDrawer } from "./arrange.js";
import { applyDrawerFilter, recordQuery } from "./search.js";
import { renderRows, slotPipsMarkup } from "./rows.js";
import { setDrawerToggle } from "../../core/drawer-toggles.js";
import { dismissDetachedHoverCard } from "../hovercard/hovercard.js";

const { renderTemplate } = foundry.applications.handlebars;

const SEARCH_DEBOUNCE_MS = 150;
const EDGE_CLEARANCE = 20;

let hud = null;
let paintSeq = 0;

// ── Pane selection ──────────────────────────────────────

/** The pane to show: the remembered one while it still exists, else the first. */
function shownPane(drawer, rememberedId) {
	const panes = Array.isArray(drawer.panes) ? drawer.panes : [];
	return panes.find((candidate) => candidate.id === rememberedId) ?? panes[0] ?? null;
}

/** Navigation entries for the template; none when there is only one pane. */
const paneLinks = (drawer, current) => (drawer.panes?.length > 1
	? drawer.panes.map((candidate) => ({
		id: candidate.id,
		label: candidate.label,
		title: candidate.slots?.title ? `${candidate.label} · ${candidate.slots.title}` : candidate.label,
		slotsHtml: slotPipsMarkup(candidate.slots),
		isActive: candidate === current,
	}))
	: []);

// ── Density ─────────────────────────────────────────────

const DENSITY_SETTING = "menuDensity";
const DENSITY_ICONS = { full: "fas fa-list", compact: "fas fa-bars", icons: "fas fa-table-cells" };

/** The header's density buttons. They change the player's own setting, unless the GM locked it. */
function densityButtons(density) {
	const disabled = Boolean(getLockState(DENSITY_SETTING)?.disabled);
	return Object.entries(DENSITY_ICONS).map(([id, icon]) => ({
		id,
		icon,
		disabled,
		active: id === density,
		title: game.i18n.localize(`NAH.Settings.MenuDensity.${id[0].toUpperCase()}${id.slice(1)}`),
	}));
}

// ── Placement and painting ──────────────────────────────

function fitToViewport(panel, dockEl) {
	if (!panel || !dockEl) return;
	panel.dataset.openX = "left";
	panel.dataset.openY = "down";

	const dockRect = dockEl.getBoundingClientRect();
	const panelRect = panel.getBoundingClientRect();
	const side = resolveDrawerSide(dockEl);

	// The ribbon and portrait can stick out past the dock's own box; keep the drawer clear of them.
	// Measured in the dock's own CSS pixels, so it only changes when the dock's contents were rewritten.
	if (!dockEl._paintGeneration || dockEl._overhangGeneration !== dockEl._paintGeneration) {
		const zoom = parseFloat(getComputedStyle(dockEl).zoom) || 1;
		let minLeft = dockRect.left;
		let maxRight = dockRect.right;
		for (const el of dockEl.querySelectorAll(`#${DOM_IDS.MENU} *`)) {
			if (el.closest(".nah-favorites-rail")) continue;
			const r = el.getBoundingClientRect();
			if (!r.width || !r.height) continue;
			minLeft = Math.min(minLeft, r.left);
			maxRight = Math.max(maxRight, r.right);
		}
		dockEl.style.setProperty("--nah-overhang-left", `${(dockRect.left - minLeft) / zoom}px`);
		dockEl.style.setProperty("--nah-overhang-right", `${(maxRight - dockRect.right) / zoom}px`);
		dockEl._overhangGeneration = dockEl._paintGeneration;
	}
	panel.dataset.openX = side === "right" ? "right" : "left";
	const overflows = dockRect.top + (panelRect.height || 400) > window.innerHeight - EDGE_CLEARANCE;
	panel.dataset.openY = overflows && dockRect.bottom > window.innerHeight - dockRect.top ? "up" : "down";
}

function ensureDrawerContainer() {
	const dockEl = ensureDockRoot();
	return { dockEl, container: dockEl.querySelector(`#${DOM_IDS.DRAWER_SLOT}`) };
}

function hideDrawer(container, dockEl) {
	scrollMemory.forget(container.dataset);
	delete container._paintedHtml;
	delete container.dataset.searchHeight;
	delete container._shownTerm;
	container.classList.remove("active");
	delete container.dataset.activeCat;
	dockEl?.classList.remove("has-open-drawer");
}


/** Render the drawer for `categoryId` from the store's drawer state. */
export async function paintDrawer(categoryId) {
	const seq = ++paintSeq;
	const { dockEl, container } = ensureDrawerContainer();
	const state = hudStore.get().drawer;

	// Read the scroll offset while the drawer is still displayed: a hidden element reports 0.
	const scrollArea = container.querySelector(".nah-scroller");
	const previousScroll = scrollMemory.begin(container.dataset, scrollArea?.scrollTop);

	const drawer = await hud.loadDrawer(hud.currentActor, categoryId);
	if (seq !== paintSeq) return;
	if (!drawer) {
		scrollMemory.settle(container.dataset);
		hideDrawer(container, dockEl);
		return;
	}

	setThemeClass(container, activeTheme());

	const nav = drawerNavFor(categoryId, readProfile().layoutCategories, hud.provider?.getStarterLayout?.());
	const density = readOption(DENSITY_SETTING);
	const layout = arrangeDrawer({ density, panes: drawer.panes ?? [], nav, room: drawerRoom(dockEl) });
	const current = shownPane(drawer, layout.overviewOnly ? null : state?.pane);
	const links = layout.overviewOnly ? [] : paneLinks(drawer, current);
	// A tab picked earlier is kept while the tabs are left out, for when they come back.
	const pane = (layout.overviewOnly ? state?.pane : null) ?? current?.id ?? null;
	hudStore.patch({ drawer: { ...state, categoryId, pane } }, { silent: true });

	// The offset only carries over a repaint of the same pane; a different category or pane starts at the top.
	const sameCategory = container.dataset.activeCat === String(categoryId);
	const keepScroll = scrollMemory.enter(container.dataset, `${categoryId}|${current?.id ?? ""}`);

	const query = state?.query || "";
	// A held search height only applies while that search runs (switching category clears the query).
	if (!query) delete container.dataset.searchHeight;

	const html = await renderTemplate(`modules/${MODULE_ID}/templates/hud/drawer.hbs`, {
		categoryId,
		categoryTitle: drawer.title || "Category",
		searchQuery: query,
		sideNav: links.length > 0 && nav === "side",
		density,
		columns: layout.columns,
		densities: densityButtons(density),
		links,
		toggles: Array.isArray(drawer.toggles) ? drawer.toggles : [],
		itemsHtml: query ? "" : renderRows(current?.rows ?? [], hud.listFavorites(), { density, columns: layout.columns }),
	});
	if (seq !== paintSeq) return;

	container.style.setProperty("--nah-drawer-width", `${layout.width}px`);
	container.style.setProperty("--nah-drawer-height", `${layout.maxHeight}px`);

	// A refresh that leaves this drawer as it was (most do) keeps its DOM: scroll position, focus
	// and hover state stay as they are and nothing is re-measured. Search results are redone below.
	const unchanged = container._paintedHtml === html && container.classList.contains("active") && sameCategory;
	if (unchanged) {
		scrollMemory.settle(container.dataset);
		fitToViewport(container, dockEl);
		if (query) await applyDrawerFilter(hud, query);
		return;
	}
	// Read as late as possible: the user may have typed on while the markup was being prepared.
	const previousInput = container.querySelector(".nah-finder-field");
	const hadFocus = Boolean(previousInput && document.activeElement === previousInput);
	const caret = hadFocus ? previousInput.selectionStart : null;
	const typed = sameCategory ? previousInput?.value : undefined;

	container.innerHTML = html;
	container._paintedHtml = html;
	dismissDetachedHoverCard();

	scrollMemory.settle(container.dataset);
	container.classList.add("active");
	container.dataset.activeCat = String(categoryId);
	dockEl.classList.add("has-open-drawer");
	fitToViewport(container, dockEl);

	const input = container.querySelector(".nah-finder-field");
	if (input && typed !== undefined && typed !== input.value) input.value = typed;
	if (input && hadFocus) {
		input.focus();
		if (caret !== null) input.setSelectionRange(caret, caret);
	}

	if (query) {
		await applyDrawerFilter(hud, query, { scrollTop: keepScroll ? previousScroll : 0 });
		return;
	}
	const area = container.querySelector(".nah-scroller");
	if (area && keepScroll && previousScroll > 0) area.scrollTop = previousScroll;
}

/** Bring the panel in line with the store: open/repaint when a category is selected, hide otherwise. */
async function syncDrawer() {
	const { drawer, actor } = hudStore.get();
	const { dockEl, container } = ensureDrawerContainerIfDockExists();
	if (!container) return;
	if (!drawer || !actor) {
		hideDrawer(container, dockEl);
		hud.dismissHoverCard(true);
		return;
	}
	await paintDrawer(drawer.categoryId);
}

/** Re-place the open drawer after the dock changed size. It is only repainted if it needs another layout now. */
export async function refitDrawer() {
	const { container } = ensureDrawerContainerIfDockExists();
	const { drawer } = hudStore.get();
	if (drawer && container?.classList.contains("active")) await paintDrawer(drawer.categoryId);
}

function ensureDrawerContainerIfDockExists() {
	const dockEl = document.getElementById(DOM_IDS.DOCK);
	return { dockEl, container: dockEl?.querySelector(`#${DOM_IDS.DRAWER_SLOT}`) ?? null };
}

// ── Delegated input ─────────────────────────────────────

let searchTimer = null;

const submitSearch = (value) => {
	// Remembered right away, so a repaint before the search runs neither loses nor replaces what was typed.
	recordQuery(value);
	clearTimeout(searchTimer);
	searchTimer = setTimeout(() => void applyDrawerFilter(hud, value), SEARCH_DEBOUNCE_MS);
};

/** Client preference: dismiss the drawer once an entry has been used. */
const closesAfterUse = () => readOption("closeDrawerOnUse");

/** Inline row commands (`item-command` refs) that count as using an action. */
const CLOSING_COMMANDS = new Set(["potion"]);

const CLICK_ACTIONS = {
	"use-item": (el, event) => {
		if (!el.dataset.itemId) return;
		hud.useItem(el.dataset.itemId, event);
		if (closesAfterUse()) hud.closeDrawer();
	},
	"toggle-favorite": (el, event) => {
		event.stopPropagation();
		if (el.dataset.itemId) hud.toggleFavorite(el.dataset.itemId);
	},
	"ammo-action": (el, event) => {
		event.stopPropagation();
		if (el.dataset.weaponId && el.dataset.command) hud.useItem(ref.ammo(el.dataset.weaponId, el.dataset.command), event);
	},
	"equip-item": (el, event) => {
		event.stopPropagation();
		if (el.dataset.itemId) hud.useItem(ref.equip(el.dataset.itemId), event);
	},
	"item-command": (el, event) => {
		event.stopPropagation();
		if (!el.dataset.command) return;
		hud.useItem(el.dataset.command, event);
		// Drinking is using an action; equip / light / restore toggles keep the drawer open.
		if (CLOSING_COMMANDS.has(parseRef(el.dataset.command).kind) && closesAfterUse()) hud.closeDrawer();
	},
	"show-pane": (el) => el.dataset.category && el.dataset.paneId && hud.showPane(el.dataset.category, el.dataset.paneId),
	"close-drawer": () => hud.closeDrawer(),
	"drawer-toggle": (el) => el.dataset.toggleId && setDrawerToggle(el.dataset.toggleId, el.getAttribute("aria-pressed") !== "true"),
	"set-density": (el) => DENSITY_ICONS[el.dataset.density] && game.settings.set(MODULE_ID, DENSITY_SETTING, el.dataset.density),
	"clear-search": async (el) => {
		clearTimeout(searchTimer);
		const container = el.closest(`#${DOM_IDS.DRAWER_SLOT}`);
		const input = container.querySelector(".nah-finder-field");
		if (input) input.value = "";
		await applyDrawerFilter(hud, "");
		container.querySelector(".nah-finder-field")?.focus();
	},
};

function openRowMenu(card, event) {
	event.preventDefault();
	event.stopPropagation();
	const itemId = card.dataset.itemId;

	if (event.ctrlKey || event.metaKey) {
		hud.useItem(itemId, event);
		if (closesAfterUse()) hud.closeDrawer();
		return;
	}
	hud.openItem(itemId);
}

function bindDrawerInput(container) {
	container.addEventListener("click", async (event) => {
		const el = event.target.closest("[data-action]");
		if (el) await CLICK_ACTIONS[el.dataset.action]?.(el, event);
	});

	container.addEventListener("input", (event) => {
		const input = event.target.closest('[data-action="filter-drawer"]');
		if (input) submitSearch(input.value);
	});
	// Escape in the search field clears it; in an empty field it closes the drawer (keybindings don't run while typing).
	container.addEventListener("keydown", (event) => {
		const input = event.target.closest('[data-action="filter-drawer"]');
		if (!input || event.key !== "Escape") return;
		event.preventDefault();
		if (!input.value) {
			// Core's Escape must not run as well once the field has lost focus (it would release the tokens).
			event.stopPropagation();
			input.blur();
			hud.closeDrawer();
			return;
		}
		clearTimeout(searchTimer);
		input.value = "";
		void applyDrawerFilter(hud, "");
	});

	// Row card events: right-click opens the item (Ctrl/Cmd uses it), hover shows the hover card.
	const CARD_EVENTS = {
		contextmenu: (card, event) => openRowMenu(card, event),
		pointerover: (card) => card.dataset.itemId && hud.revealHoverCard(card.dataset.itemId, card),
		pointerout: (card, event) => !card.contains(event.relatedTarget) && hud.dismissHoverCard(),
	};
	for (const [type, handler] of Object.entries(CARD_EVENTS)) {
		container.addEventListener(type, (event) => {
			const card = event.target.closest(".nah-action-card");
			if (card) handler(card, event);
		});
	}
	container.addEventListener("scroll", () => {
		hud.dismissHoverCard(true);
	}, { capture: true, passive: true });
}

/** Wire the drawer to the store. Input is bound the first time the container exists. */
export function mountDrawer(runtime) {
	hud = runtime;
	hudStore.watch(["drawer", "actor", "revision"], () => {
		const { container } = ensureDrawerContainerIfDockExists();
		if (container && !container.dataset.inputBound) {
			container.dataset.inputBound = "true";
			bindDrawerInput(container);
		}
		return syncDrawer();
	});
}
