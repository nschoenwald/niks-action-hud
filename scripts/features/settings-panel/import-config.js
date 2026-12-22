/**
 * Checks a configuration file before it reaches the panel's draft. A file that is no Action HUD
 * configuration is refused; in one that is, every value the HUD cannot use is left at its default and
 * reported, and anything it does not know is ignored.
 */

import { sectionCategoryId } from "../../core/category-id.js";
import { isDrawerNav } from "../../core/drawer-nav.js";
import { normalizeIconClass } from "../../core/icon-source.js";
import { isOldDefaultDock } from "../../core/profile.js";
import { SETTING_SCHEMA } from "../../core/setting-schema.js";
import { BUTTON_SHAPES, isThemeAvailable } from "../../core/themes.js";
import { normalizeDockPosition } from "./option-schema.js";

const MAX_LABEL_LENGTH = 80;

const isPlainObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const textOf = (value) => (typeof value === "string" ? value.trim() : "");

/** String options without fixed `choices`: what counts as a usable value. */
const STRING_CHECKS = {
	theme: (value) => isThemeAvailable(value),
	buttonShape: (value) => value === "" || Object.hasOwn(BUTTON_SHAPES, value),
	// Becomes part of a CSS value: letters, digits, spaces and hyphens only.
	fontFamily: (value) => /^[\p{L}\p{N} _-]{0,80}$/u.test(value),
	hiddenActorTypes: (value) => /^[\w.\- ,]*$/.test(value),
};

/** The usable form of an option's value, or undefined. */
function readOptionValue(spec, value) {
	if (typeof value !== spec.type) return undefined;
	if (spec.type === "number") {
		if (!Number.isFinite(value)) return undefined;
		return spec.range ? Math.min(spec.range.max, Math.max(spec.range.min, value)) : value;
	}
	if (spec.choices) return Object.hasOwn(spec.choices, value) ? value : undefined;
	return (STRING_CHECKS[spec.key]?.(value) ?? true) ? value : undefined;
}

/** The usable categories of an imported layout, each reduced to the fields the HUD knows. */
function readCategories(entries, isKnownSection) {
	const ids = new Set();
	const categories = [];
	for (const entry of entries) {
		if (!isPlainObject(entry) || typeof entry.sectionId !== "string" || !isKnownSection(entry.sectionId)) continue;
		const id = /^[\w-]+$/.test(textOf(entry.id)) ? textOf(entry.id) : sectionCategoryId(entry.sectionId);
		if (ids.has(id)) continue;
		ids.add(id);
		categories.push({
			id,
			sectionId: entry.sectionId,
			label: textOf(entry.label).slice(0, MAX_LABEL_LENGTH),
			icon: normalizeIconClass(textOf(entry.icon)),
			...(textOf(entry.img) ? { img: textOf(entry.img) } : {}),
			...(isDrawerNav(entry.nav) ? { nav: entry.nav } : {}),
		});
	}
	return categories;
}

/**
 * @param {unknown} raw  The parsed file.
 * @param {(sectionId: string) => boolean} isKnownSection  Whether the current game system has the section.
 * @returns {{ config: object, rejected: string[] } | null} The usable values and the keys of the ones that
 *          were wrong or had to be corrected; null when this is not an Action HUD configuration.
 */
export function readImportedConfig(raw, isKnownSection) {
	if (!isPlainObject(raw)) return null;
	const config = {};
	const rejected = [];

	for (const spec of SETTING_SCHEMA) {
		if (!Object.hasOwn(raw, spec.key)) continue;
		const value = readOptionValue(spec, raw[spec.key]);
		if (value !== undefined) config[spec.key] = value;
		if (value !== raw[spec.key]) rejected.push(spec.key);
	}

	if (Object.hasOwn(raw, "layoutCategories")) {
		const entries = Array.isArray(raw.layoutCategories) ? raw.layoutCategories : [];
		config.layoutCategories = readCategories(entries, isKnownSection);
		if (!Array.isArray(raw.layoutCategories) || config.layoutCategories.length < entries.length) rejected.push("layoutCategories");
	}

	if (Object.hasOwn(raw, "dockPosition") && raw.dockPosition !== null) {
		config.dockPosition = normalizeDockPosition(raw.dockPosition);
		if (!config.dockPosition && !isOldDefaultDock(raw.dockPosition)) rejected.push("dockPosition");
	}

	return Object.keys(config).length || rejected.length ? { config, rejected } : null;
}
