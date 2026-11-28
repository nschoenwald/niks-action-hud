/** Pinned macros: hover card data and the token a run gets. */

import { text } from "./text.js";

export function buildMacroCard(macroId) {
	const macro = fromUuidSync(macroId, { strict: false }) || game.macros?.get(macroId);
	if (!macro) return null;
	return {
		title: macro.name,
		subtitle: text("NAH.Tooltips.Card.Macro", "Macro"),
		icon: macro.img,
		badges: [],
		specs: [],
		description: "",
		footer: text("NAH.Tooltips.Card.UseFooter", "Left-Click to Use"),
	};
}

/** The Token a macro run from the HUD gets: this actor's selected token, else one of its tokens on the scene. */
export function macroTokenFor(actor) {
	return canvas.tokens?.controlled?.find((token) => token.actor === actor) ?? actor.getActiveTokens?.()[0] ?? null;
}
