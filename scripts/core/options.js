/**
 * Reading the HUD's options (see setting-schema.js). Each option is stored in exactly one place: a
 * registered option in its own Foundry setting, any other in the world profile. `readOption` is the
 * only thing that needs to know which.
 */

import { MODULE_ID } from "./ids.js";
import { readProfile } from "./profile.js";
import { readSetting } from "./setting-read.js";
import { SETTING_SCHEMA, defaultOf } from "./setting-schema.js";
import { getDefaultTheme, isThemeAvailable } from "./themes.js";

const SPECS = new Map(SETTING_SCHEMA.map((spec) => [spec.key, spec]));

/** Whether the option has a Foundry setting in this world (system-specific ones exist only in their system). */
export const isOptionRegistered = (key) => Boolean(game.settings?.settings?.has(`${MODULE_ID}.${key}`));

/** The current value of an option, or its default when nothing is stored. Object values are shared: don't modify them. */
export function readOption(key) {
	const spec = SPECS.get(key);
	if (!spec) throw new Error(`Nik's Action HUD | Unknown option "${key}".`);
	const value = spec.registered
		? (isOptionRegistered(key) ? readSetting(key) : undefined)
		: readProfile()[key];
	return value ?? defaultOf(spec);
}

/** The theme to draw with: the chosen one, or the default while it is unavailable (its module is off). */
export function activeTheme() {
	const theme = readOption("theme");
	return isThemeAvailable(theme) ? theme : getDefaultTheme();
}
