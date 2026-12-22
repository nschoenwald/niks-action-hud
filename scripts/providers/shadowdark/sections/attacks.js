/**
 * Attacks section: weapons for player characters, attack entries for NPCs.
 */

import { singlePane } from "../../shared/drawer-model.js";
import { safeRows } from "../../shared/safe-rows.js";
import { npcAttackRow, weaponRow } from "./rows.js";
import { collatorFor } from "../../../core/text.js";

const byName = (a, b) => collatorFor().compare(a.name, b.name);

/** Drawer payload for the attacks section. */
export function buildAttacks(actor, menuData) {
	let items;
	if (actor.type === "NPC") {
		const attacks = actor.items
			.filter((item) => item.type === "NPC Attack" || item.type === "NPC Special Attack" || item.system?.isWeapon)
			.sort(byName);
		items = safeRows(attacks, (attack) => npcAttackRow(attack, actor));
	} else {
		// Equipped weapons first, then alphabetical.
		const weapons = actor.items
			.filter((item) => item.system?.isWeapon)
			.sort((a, b) => (b.system.equipped ? 1 : 0) - (a.system.equipped ? 1 : 0) || byName(a, b));
		items = safeRows(weapons, (weapon) => weaponRow(weapon, actor));
	}

	return singlePane(menuData?.label || game.i18n?.localize?.("NAH.Categories.Attacks") || "Attacks", items);
}
