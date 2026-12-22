/**
 * Formats a range key into localized short ("C") or full ("Close") text.
 * @param {string} rangeKey
 * @param {{ short?: boolean }} [options] - `short: false` for the full name (hover cards); rows use the short form.
 * @returns {string}
 */
export function formatRange(rangeKey, { short = true } = {}) {
	if (!rangeKey) return "";
	const tables = short ? ["RANGES_SHORT", "SPELL_RANGES", "RANGES"] : ["RANGES", "SPELL_RANGES", "RANGES_SHORT"];
	for (const table of tables) {
		const key = CONFIG.SHADOWDARK?.[table]?.[rangeKey];
		if (key) return game.i18n?.localize?.(key) || rangeKey;
	}
	return String(rangeKey);
}

/**
 * Formats a spell duration (`{ type, value }`) into a readable label.
 * @param {{ type: string, value: string }} duration
 * @returns {string}
 */
export function formatDuration(duration) {
	const type = duration?.type;
	if (!type) return "";
	const typeLabel = CONFIG.SHADOWDARK.SPELL_DURATIONS[type];
	const localizedType = typeLabel ? (game.i18n?.localize?.(typeLabel) || type) : type;

	if (["instant", "focus", "permanent"].includes(type)) {
		return localizedType;
	}

	const val = duration.value;
	return val ? `${val} ${localizedType}` : localizedType;
}
