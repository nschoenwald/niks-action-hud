/**
 * What a weapon attack will roll: the bonus and damage the Shadowdark system itself works out, with the
 * bonuses of talents, magic weapons and other active effects.
 */

import { reportOnce } from "../../../core/report.js";

const signed = (value) => (value >= 0 ? `+${value}` : `${value}`);

/** "1d8+2" from the system's "d8 + 2". */
function compactFormula(formula) {
	const text = String(formula ?? "").replace(/\s*([+-])\s*/g, "$1").trim();
	return /^d\d/i.test(text) ? `1${text}` : text;
}

/** Signed bonus text; the system gives a number, or a formula when an effect adds dice. */
function bonusText(value) {
	if (typeof value === "number") return signed(value);
	const text = compactFormula(value);
	return !text || /^[+-]/.test(text) ? text : `+${text}`;
}

/** Better of STR and DEX for finesse, DEX for ranged weapons, STR otherwise. */
function abilityModifier(weapon, actor) {
	const str = Number(actor.system.abilities?.str?.mod ?? 0);
	const dex = Number(actor.system.abilities?.dex?.mod ?? 0);
	if (weapon.system.type === "ranged") return dex;
	return weapon.system.isFinesse ? Math.max(str, dex) : str;
}

/**
 * The character's data model as the system's roll methods see it, but with throw-away copies of the
 * effects' changes: those methods write resolved values back into the changes they read.
 */
function readOnlyModel(actor) {
	const effects = actor.appliedEffects.map((effect) => ({
		uuid: effect.uuid,
		parent: effect.parent,
		isSituational: effect.isSituational,
		changes: effect.changes.map((change) => Object.assign(Object.create(change), { value: change.value })),
	}));
	const parent = { uuid: actor.uuid, appliedEffects: effects, getRollData: () => actor.getRollData() };
	return Object.create(actor.system, { parent: { value: parent } });
}

/** Bonus and damage from the system's own calculation (characters only; NPCs roll their attack items). */
function systemNumbers(weapon, actor) {
	const model = readOnlyModel(actor);
	const { type, isFinesse, handedness } = weapon.system;
	const config = { itemUuid: weapon.uuid, actorUuid: actor.uuid, attack: { type, handedness, range: weapon.system.range }, mainRoll: {} };

	const ability = model._getAttackAbilityModifier(type, isFinesse).modifier;
	const bonus = model._getActiveEffectKeys(`roll.${type}.bonus`, ability, weapon, config).value;

	const base = weapon.system.getDamageFormula(handedness);
	if (base) model._calcDamageConfig(weapon, config, type, base);
	return { bonus: bonusText(bonus), damage: base ? compactFormula(config.damageRoll.formula) : "" };
}

/**
 * @param {Item} weapon  An ordinary weapon (not an NPC attack item).
 * @param {Actor} actor  Its wielder.
 * @returns {{ bonus: string, damage: string }} e.g. `{ bonus: "+4", damage: "1d8+1" }`; damage is "" without a die.
 */
export function weaponNumbers(weapon, actor) {
	if (typeof actor.system._getActiveEffectKeys === "function" && typeof actor.system._calcDamageConfig === "function") {
		try {
			return systemNumbers(weapon, actor);
		} catch (err) {
			reportOnce("Could not use the system's attack calculation; showing weapons without effect bonuses", err);
		}
	}
	// Ability modifiers add to the attack roll only, never to weapon damage.
	return { bonus: signed(abilityModifier(weapon, actor)), damage: compactFormula(weapon.system.getDamageFormula()) };
}
