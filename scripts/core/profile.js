import { MODULE_ID } from "./ids.js";
import { REGISTERED_OPTIONS } from "./setting-schema.js";

/**
 * Grouped persistence for the HUD profile.
 *
 * Persisted shape:
 *   { schemaVersion, look:{}, behavior:{}, providers:{}, layout:{}, meta:{}, extra:{} }
 * Runtime code works with a flat view ("flat profile") produced by flatten()
 * and converted back with nest() when saving.
 *
 * Options that are Foundry settings of their own (`registered` in setting-schema.js) are not part of the
 * profile. Version 3 still held copies of them, which are ignored on read and dropped at the next save.
 * Version 4 also stores a category label only when it was renamed (see category-labels.js).
 */
const PROFILE_VERSION = 4;

/** [flat key, persisted path] */
const FIELD_PATHS = Object.freeze([
	["theme", "look.theme"],
	["fontFamily", "look.fontFamily"],
	["portraitSource", "look.portraitSource"],
	["buttonShape", "look.buttonShape"],
	["hudEnabled", "behavior.enabled"],
	["hideForGm", "behavior.hideForGm"],
	["hiddenActorTypes", "behavior.hiddenActorTypes"],
	["dnd5eGroupByActivation", "providers.dnd5e.groupByActivation"],
	["dockPosition", "layout.dock"],
	["layoutCategories", "layout.categories"],
	["_seeded", "meta.seeded"],
	["_sdThemeApplied", "meta.sdThemeApplied"],
	["_carolThemeApplied", "meta.carolThemeApplied"],
]);

const readPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

const writePath = (obj, path, value) => {
	const keys = path.split(".");
	let node = obj;
	for (const key of keys.slice(0, -1)) {
		if (typeof node[key] !== "object" || node[key] === null) node[key] = {};
		node = node[key];
	}
	node[keys.at(-1)] = value;
};

/** Flat keys that never go to `extra`: the fields above, and options stored elsewhere. */
const KNOWN_FLAT = new Set([...FIELD_PATHS.map(([key]) => key), ...REGISTERED_OPTIONS.map((spec) => spec.key)]);

/**
 * The dock position versions before 14.24.3 saved for every world without anyone choosing it. It counts as
 * "not set", so the HUD places itself between the player list and the hotbar.
 */
export const isOldDefaultDock = (position) => position?.corner === "bottom-left" && position.x === 240 && position.y === 20;

/** Convert a flat profile into the grouped persisted shape. */
function nest(flat) {
	const normalized = flat ?? {};
	const out = { schemaVersion: PROFILE_VERSION };
	const extra = {};
	for (const [key, value] of Object.entries(normalized)) {
		if (value === undefined || key === "schemaVersion") continue;
		if (KNOWN_FLAT.has(key)) continue;
		extra[key] = value;
	}
	for (const [key, path] of FIELD_PATHS) {
		if (normalized[key] !== undefined && normalized[key] !== null) writePath(out, path, foundry.utils.deepClone(normalized[key]));
	}
	if (Object.keys(extra).length) out.extra = foundry.utils.deepClone(extra);
	return out;
}

/** Convert the grouped persisted shape into the flat runtime view. */
function flatten(persisted) {
	const flat = {};
	for (const [key, path] of FIELD_PATHS) {
		const value = readPath(persisted, path);
		if (value !== undefined) flat[key] = foundry.utils.deepClone(value);
	}
	if (persisted?.extra && typeof persisted.extra === "object") {
		Object.assign(flat, foundry.utils.deepClone(persisted.extra));
	}
	if (isOldDefaultDock(flat.dockPosition)) delete flat.dockPosition;
	return flat;
}

let cached = null;

/** Cache key of a profile that has never been saved in this world. */
const NEVER_SAVED = Symbol("never saved");

/** Drop the cached flat profile (called when the stored profile changes). */
export function invalidateProfileCache() {
	cached = null;
}

/**
 * The current profile for reading. The object is shared and cached until the stored profile
 * changes, so it must not be modified; use getProfile() when you need to edit.
 */
export function readProfile() {
	// A profile that was never saved has no Setting document: core then builds a new default object on every
	// read, which could never match the cache. The stored document tells the two cases apart.
	const world = game.settings.storage?.get?.("world");
	let source;
	if (world) {
		const doc = world.getSetting(`${MODULE_ID}.hudProfile`);
		source = doc ? doc.value : NEVER_SAVED;
	} else source = game.settings.get(MODULE_ID, "hudProfile");
	if (cached?.source === source) return cached.flat;
	const stored = source === NEVER_SAVED ? game.settings.get(MODULE_ID, "hudProfile") : source;
	cached = { source, flat: flatten(stored && typeof stored === "object" ? stored : {}) };
	return cached.flat;
}

/** Read the current profile as a flat runtime object (always a fresh copy, safe to edit). */
export function getProfile() {
	const stored = game.settings.get(MODULE_ID, "hudProfile");
	return flatten(stored && typeof stored === "object" ? stored : {});
}

/** Persist a flat runtime profile in the current grouped shape. */
export async function saveProfile(flat) {
	invalidateProfileCache();
	return game.settings.set(MODULE_ID, "hudProfile", nest(flat));
}

/**
 * Save what the settings panel edits. Everything it does not know about (first-run markers, values of
 * other versions) is kept from the stored profile.
 */
export function saveConfig(config) {
	return saveProfile({ ...getProfile(), ...config });
}

/** What a world without a saved profile starts with: every option falls back to its default. */
export const emptyProfile = () => ({ schemaVersion: PROFILE_VERSION });

/** Whether the stored profile was written by a version that stored it differently. */
export const isProfileOutdated = () => Number(game.settings.get(MODULE_ID, "hudProfile")?.schemaVersion ?? PROFILE_VERSION) < PROFILE_VERSION;
