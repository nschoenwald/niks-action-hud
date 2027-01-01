/**
 * Moves the panel's options between its draft and where they are stored: registered options in their
 * Foundry settings, all others (with the category layout) in the world profile.
 */

import { MODULE_ID } from "../../core/ids.js";
import { isOptionRegistered } from "../../core/options.js";
import { saveConfig } from "../../core/profile.js";
import { REGISTERED_OPTIONS } from "../../core/setting-schema.js";

const registered = () => REGISTERED_OPTIONS.filter(({ key }) => isOptionRegistered(key));

/** Stored values of the registered options, as `{ draftField: value }`. */
export function readRegisteredOptions() {
	return Object.fromEntries(registered().map(({ key }) => [key, game.settings.get(MODULE_ID, key)]));
}

/**
 * Store everything the panel edits.
 * @param {object} config  Profile-shaped config (`draft.toProfile()`).
 * @param {{ world: boolean }} options  `world: false` for users who may only change their own (client and user) settings.
 */
export async function storeConfig(config, { world }) {
	if (world) await saveConfig(config);
	for (const { key, scope } of registered()) {
		if ((world || scope !== "world") && config[key] !== undefined) await game.settings.set(MODULE_ID, key, config[key]);
	}
}
