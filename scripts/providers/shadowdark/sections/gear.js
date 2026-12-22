/**
 * Inventory section: light sources, potions, equipped and carried items, treasure and coins.
 */

import { sd } from "../lib/text.js";
import { createRow, segment } from "../../shared/row-model.js";
import { lightRow, potionRow, equippedRow, carriedRow } from "./rows.js";
import { pane } from "../../shared/drawer-model.js";
import { safeRows } from "../../shared/safe-rows.js";

function coinsRow(coins) {
	const { gp = 0, sp = 0, cp = 0 } = coins;
	// Summed in copper: adding tenths of gold gives results like 1.7000000000000002.
	const gold = (Number(gp) * 100 + Number(sp) * 10 + Number(cp)) / 100;
	return createRow({
		id: "coins-summary",
		isInfo: true,
		pinnable: false,
		name: sd("Coins", "Coins ({gp} GP, {sp} SP, {cp} CP)", { gp, sp, cp }),
		icon: "icons/commodities/currency/coins-assorted-mix-copper-silver-gold.webp",
		segments: [segment.label(`${gold} GP`)],
		description: sd("PurseCurrency", "Purse Currency"),
	});
}

function treasureRow(item) {
	const value = item.system?.cost ? `${item.system.cost.gp || 0} GP` : (item.system?.isGem ? sd("Gem", "Gem") : sd("Treasure", "Treasure"));
	return createRow({
		id: item.id,
		name: item.name,
		icon: item.img || "icons/commodities/gems/gem-faceted-navette-red.webp",
		segments: [segment.label(value)],
		description: item.system?.isGem ? sd("Gemstone", "Gemstone") : sd("Valuable", "Valuable"),
	});
}

/** Drawer payload for the inventory section. */
export function buildGear(actor, menuData) {
	const physical = actor.system?.getPhysicalItems ? actor.system.getPhysicalItems() : actor.items.filter((i) => i.system?.isPhysical);
	const isTreasure = (item) => item.system?.treasure || item.system?.isGem;

	const treasures = physical.filter(isTreasure);
	const treasureRows = [...(actor.system?.coins ? [coinsRow(actor.system.coins)] : []), ...safeRows(treasures, treasureRow)];

	const panes = [
		pane("light", sd("LightSources", "Light Sources"), safeRows(physical.filter((i) => i.system?.light?.isSource), lightRow)),
		pane("potions", sd("Potions", "Potions"), safeRows(actor.items.filter((i) => i.type === "Potion"), potionRow)),
		pane("equipped", sd("Equipped", "Equipped"), safeRows(physical.filter((i) => i.system?.equipped), equippedRow)),
		pane("carried", sd("Carried", "Carried"), safeRows(physical.filter((i) => !i.system?.equipped && !isTreasure(i)), carriedRow)),
		pane("treasure", sd("Treasure", "Treasure"), treasureRows),
	].filter((candidate) => candidate.rows.length);

	return { title: menuData?.label || game.i18n?.localize?.("NAH.Categories.Inventory") || "Inventory", panes };
}
