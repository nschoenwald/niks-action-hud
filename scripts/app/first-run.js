/**
 * What the active GM's client does to the world profile once the world is ready: the first-run theme
 * and the upgrade of profiles saved by earlier versions.
 */

import { clearDefaultLabels } from "../core/category-labels.js";
import { getProfile, isProfileOutdated, saveConfig } from "../core/profile.js";
import { getDefaultTheme, isThemeAvailable } from "../core/themes.js";

/**
 * Theme changes a profile needs, as profile fields (none when the theme is fine). A new world gets its
 * system's theme, and a world still on the old default moves to it once; the markers record that, so a
 * theme the GM picks later is never replaced while it is available.
 */
function themeUpdates(profile, { firstLoad }) {
	const { theme } = profile;
	// Before 14.24.3 saving the settings window lost the markers: a stored theme means the world is set up.
	if (firstLoad && theme) {
		return { ...(isThemeAvailable(theme) ? {} : { theme: getDefaultTheme() }), _sdThemeApplied: game.system.id === "shadowdark", _carolThemeApplied: isThemeAvailable("carolingian") };
	}
	const isPlain = !theme || theme === "arcanum" || !isThemeAvailable(theme);
	const hasCarolingian = isThemeAvailable("carolingian");

	if (game.system.id === "shadowdark") {
		if (firstLoad || (!profile._sdThemeApplied && isPlain)) return { theme: "shadowdark", _sdThemeApplied: true };
	} else if (firstLoad) {
		return { theme: getDefaultTheme(), _carolThemeApplied: hasCarolingian };
	} else if (hasCarolingian && !profile._carolThemeApplied && isPlain) {
		return { theme: "carolingian", _carolThemeApplied: true };
	}
	return theme && !isThemeAvailable(theme) ? { theme: getDefaultTheme() } : {};
}

/** Bring the stored profile up to date. Only the active GM writes, so two connected GMs never do it twice. */
export async function prepareWorldProfile(provider) {
	if (!game.user.isActiveGM) return;

	const profile = getProfile();
	const firstLoad = !profile._seeded;
	const updates = themeUpdates(profile, { firstLoad });
	if (firstLoad) updates._seeded = true;
	const outdated = isProfileOutdated();
	if (outdated && profile.layoutCategories?.length) {
		updates.layoutCategories = await clearDefaultLabels(profile.layoutCategories, (id) => provider?.sectionLabelKey?.(id) ?? "");
	}
	if (outdated || Object.keys(updates).length) await saveConfig(updates);
}
