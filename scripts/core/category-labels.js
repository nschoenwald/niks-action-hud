/**
 * Ribbon category labels. A saved category stores a label only when the GM renamed it; an empty one
 * means "the section's own name", which the provider gives in each player's language.
 */

import { MODULE_ID } from "./ids.js";

const LABEL_GROUP = "NAH.Categories";

const normalized = (label) => String(label ?? "").trim().toLowerCase();

/** The parsed language files this module ships; a file that cannot be loaded is left out. */
async function shippedLanguages() {
	const languages = [...(game.modules.get(MODULE_ID)?.languages ?? [])];
	const files = await Promise.all(languages.map(async ({ path }) => {
		try {
			const response = await fetch(path);
			return response.ok ? await response.json() : null;
		} catch (_err) {
			return null;
		}
	}));
	return files.filter(Boolean);
}

/**
 * Empty the labels that only repeat a default name. Versions before 14.24.3 saved the default names in
 * the language of the GM who first opened the world, so a label counts as a default when it is one of
 * the names this module ships, in any of its languages. Renamed categories keep their label.
 * @param {Array<object>} categories            Saved layout entries.
 * @param {(sectionId: string) => string} labelKeyOf  Translation key of a section's own name.
 * @returns {Promise<Array<object>>} Copies of the entries.
 */
export async function clearDefaultLabels(categories, labelKeyOf) {
	const languages = await shippedLanguages();
	const shared = new Set(languages.flatMap((lang) => Object.values(foundry.utils.getProperty(lang, LABEL_GROUP) ?? {})).map(normalized));

	const isDefault = ({ sectionId, label }) => {
		const text = normalized(label);
		const key = labelKeyOf(sectionId);
		return shared.has(text) || text === normalized(sectionId) || text === normalized(key)
			|| (Boolean(key) && [game.i18n.localize(key), ...languages.map((lang) => foundry.utils.getProperty(lang, key))].some((name) => normalized(name) === text));
	};
	return categories.map((entry) => (isDefault(entry) ? { ...entry, label: "" } : { ...entry }));
}
