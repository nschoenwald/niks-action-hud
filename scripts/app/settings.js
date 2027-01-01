/**
 * Registers the module's Foundry settings, its settings window and its keybindings.
 */

import { emptyProfile, invalidateProfileCache } from "../core/profile.js";
import { MODULE_ID } from "../core/ids.js";
import { REGISTERED_OPTIONS, defaultOf } from "../core/setting-schema.js";
import { registerResetMarker } from "../core/settings-reset.js";
import { toggleHudVisibility } from "../core/visibility.js";
import { closeDrawerOnEscape } from "../features/drawer/escape-close.js";
import { NikHudConfigApp } from "../features/settings-panel/app.js";
import { hud } from "./runtime.js";

// ── Declarative setting tables ──────────────────────────

/** Client-only storage objects: [key, label]. */
const CLIENT_STORES = [
	["hudPlacement", "Client Position Overrides"],
	["portraitChoice", "Client Portrait Choice"],
	["drawerToggles", "Client Drawer Toggles"],
];

/** Name and hint keys of a setting or keybinding under `NAH.<group>.<label>`. */
const i18nPair = (label, group = "Settings") => ({ name: `NAH.${group}.${label}.Name`, hint: `NAH.${group}.${label}.Hint` });

/** An `onChange` for a user-scoped setting: Foundry reports a user's change to every connected client. */
const onOwnChange = (handler) => (value, _options, userId) => {
	if (userId === game.userId) handler(value);
};

const SETTING_TYPES = { boolean: Boolean, number: Number, string: String };

function registerOption(spec) {
	const refresh = () => {
		if (spec.refresh) hud.requestRefresh();
	};
	const choices = spec.choices
		? Object.fromEntries(Object.keys(spec.choices).map((k) => [k, `NAH.Settings.${spec.label}.${spec.choices[k]}`]))
		: undefined;

	game.settings.register(MODULE_ID, spec.key, {
		...i18nPair(spec.label),
		scope: spec.scope,
		config: false,
		type: SETTING_TYPES[spec.type],
		default: defaultOf(spec),
		...(choices && { choices }),
		...(spec.range && { range: spec.range }),
		onChange: spec.scope === "user" ? onOwnChange(refresh) : refresh,
	});
}

/** A hidden Object setting used as storage. */
const registerStore = (key, name, scope, defaultValue, onChange) =>
	game.settings.register(MODULE_ID, key, { name, scope, config: false, type: Object, default: defaultValue, onChange });

function registerStorage() {
	registerResetMarker();
	registerStore("hudProfile", "Global Action HUD Config", "world", emptyProfile(), () => {
		invalidateProfileCache();
		hud.requestRefresh();
	});

	// Writes that already applied themselves on screen (dock moved by hand) pass `skipRefresh`.
	const repaintUnlessDragging = (_value, options) => {
		if (options?.skipRefresh || document.getElementById(hud.DOCK_ID)?._justDragged) return;
		hud.requestRefresh();
	};
	for (const [key, name] of CLIENT_STORES) {
		registerStore(key, name, "client", {}, repaintUnlessDragging);
	}
}

const CONFIG_MENU_KEY = "settingsMenu";
const DEFAULT_PRECEDENCE = () => CONST.KEYBINDING_PRECEDENCE.NORMAL;

function registerUserFacing() {
	game.settings.register(MODULE_ID, "disableHUD", {
		...i18nPair("DisableHud"),
		scope: "user",
		config: true,
		type: Boolean,
		default: false,
		onChange: onOwnChange((disabled) => (disabled ? hud.hideHud() : hud.refresh())),
	});

	game.settings.registerMenu(MODULE_ID, CONFIG_MENU_KEY, {
		...i18nPair("ConfigMenu"),
		label: "NAH.Settings.ConfigMenu.Label",
		icon: "fas fa-cogs",
		type: NikHudConfigApp,
		restricted: false,
	});

	for (const spec of REGISTERED_OPTIONS) {
		if (!spec.system || game.system.id === spec.system) registerOption(spec);
	}
}

function registerKeybindings() {
	game.keybindings.register(MODULE_ID, "toggleHudVisibility", {
		...i18nPair("ToggleVisibility", "Keybindings"),
		editable: [{ key: "KeyH", modifiers: ["Shift"] }],
		onDown: () => toggleHudVisibility(hud, game.settings.get(MODULE_ID, "disableHUD")),
		restricted: false,
		precedence: DEFAULT_PRECEDENCE(),
	});
	// Escape closes an open drawer; it runs before core's "dismiss" and passes on when that has more to close.
	game.keybindings.register(MODULE_ID, "closeDrawer", {
		name: "NAH.UI.CloseDrawer",
		uneditable: [{ key: "Escape" }],
		onDown: () => closeDrawerOnEscape(hud),
		restricted: false,
		precedence: DEFAULT_PRECEDENCE(),
	});
}

/** Register every setting, the settings window and the keybindings (init hook). */
export function registerSettings() {
	registerStorage();
	registerUserFacing();
	registerKeybindings();
}
