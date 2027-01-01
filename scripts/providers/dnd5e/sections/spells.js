/**
 * Spells section: spellbook groups (cantrips, pact, 1 to 9, innate) plus spells granted by items.
 */

import { dd } from "../lib/text.js";
import { createRow, segment, usesBadge } from "../../shared/row-model.js";
import { safeRow } from "../../shared/safe-rows.js";
import { emptyDrawer, heading, withOverview } from "../../shared/drawer-model.js";
import { _describeActivation } from "../lib/activation.js";
import { _hasItemUses, _activityHasUses, _getDamagingActivity } from "../lib/activities.js";
import { _getItemDamage } from "../lib/damage.js";
import { _formatDuration, _getDurationLabel } from "../lib/duration.js";
import { _isLegendaryItem } from "../lib/legendary.js";
import { _describeReach, _shouldShowReach } from "../lib/range.js";
import { _resolveFeatureUses } from "../lib/uses.js";
import { drawerToggle, isDrawerToggleOn } from "../../../core/drawer-toggles.js";
import { readOption } from "../../../core/options.js";
import { collatorFor } from "../../../core/text.js";

const t = (key, fallback) => game.i18n?.localize?.(key) || fallback;

// ── Tiers ───────────────────────────────────────────────

/** `{ value, max, title }` of a slot pool for the pip indicator, or null without slots. */
const slotPips = (slots) => {
	const max = Number(slots?.max) || 0;
	if (max <= 0) return null;
	const value = Math.max(0, Number(slots?.value) || 0);
	// The system's own "Spell Slots" label, so no module key needs translating.
	return { value, max, title: `${t("DND5E.CONSUMPTION.Type.SpellSlots.Label", "Spell Slots")}: ${value}/${max}` };
};

/**
 * The spell groups of an actor in display order, each `{ id, label, heading, slots, rows: [] }`:
 * cantrips, pact (only with pact slots), levels 1–9 (with remaining/max slots), innate, item-granted.
 * `{slots}` in the labels stays empty: the slots are drawn as pips instead of a "(value/max)" text.
 */
function spellGroups(actor) {
	const groups = [{ id: "0", label: dd("Cantrips", "Cantrips"), rows: [] }];
	const pact = slotPips(actor.system.spells?.pact);
	if (pact) groups.push({ id: "pact", label: dd("PactTab", "Pact{slots}", { slots: "" }), heading: dd("PactHeader", "Pact Magic{slots}", { slots: "" }), slots: pact, rows: [] });
	for (let level = 1; level <= 9; level++) {
		const slots = slotPips(actor.system.spells?.[`spell${level}`]);
		groups.push({ id: String(level), label: dd("LvlTab", "LVL {level}{slots}", { level, slots: "" }), heading: dd("LevelHeader", "Level {level}{slots}", { level, slots: "" }), slots, rows: [] });
	}
	groups.push({ id: "innate", label: dd("Innate", "Innate"), heading: dd("InnateHeader", "Innate Spells"), rows: [] });
	groups.push({ id: "item", label: t("NAH.Tabs.Items", "Items"), rows: [] });
	return groups;
}

/** Id of the group a spell belongs to. */
function groupIdFor(spell, level, { linkedActivity, cachedFor, sourceItem }, hasPact) {
	if (cachedFor || linkedActivity) return isSpellcastingFeature(sourceItem) ? String(level) : "item";
	const method = spell.system.method || "spell";
	// Pact cantrips stay with the other cantrips; the Pact tab is for spells that use pact slots.
	if (method === "pact" && hasPact && Number(level) > 0) return "pact";
	if (method === "innate" || method === "atwill") return "innate";
	return String(level);
}

// ── Preparation filter and wizard rituals ───────────────

/** Drawer toggle that lists unprepared spells too (off by default, per player). */
const UNPREPARED_TOGGLE = "dnd5e.unpreparedSpells";

/** A leveled spell of the actor's own spellbook that uses preparation and is not prepared. */
function isUnpreparedSpell(spell) {
	if (spell.system.level <= 0 || !spell.system.canPrepare) return false;
	if (spell.getFlag("dnd5e", "cachedFor") || spell.system.linkedActivity) return false;
	return !(spell.system.prepared > 0);
}

const showsUnpreparedRituals = () => readOption("dnd5eShowUnpreparedRituals");

/** Wizards (classes are keyed by identifier) and Ritual Adepts can cast rituals from their spellbook without preparing them. */
function isWizardActor(actor) {
	if (!actor) return false;
	if (actor.classes?.wizard) return true;
	return Boolean(actor.itemTypes?.feat?.some((feat) => feat.identifier === "ritual-adept" || feat.name.toLowerCase() === "ritual adept"));
}

/** A ritual spell that belongs to the actor's wizard spellbook. */
function isWizardRitual(spell, actor) {
	if (!spell.system.properties.has("ritual")) return false;
	const classId = spell.system.classIdentifier;
	if (classId) return classId === "wizard";
	// `sourceItem` names the granting item ("class:wizard") even when that item is not on the actor
	if (spell.system.sourceItem?.toLowerCase().includes("wizard")) return true;
	if (spell.system.spellLists.has("class:wizard")) return true;
	// No explicit class: with a single spellcasting class the spell is part of that spellbook.
	return Object.keys(actor?.spellcastingClasses || {}).length <= 1;
}

/**
 * Preparation status of a spell: `hidden` when it should not be listed (leveled, unprepared, not an
 * allowed wizard ritual, unprepared spells toggled off), `unpreparedRitual` when it is listed as a
 * castable ritual, `unprepared` when it is listed only because the unprepared-spells toggle is on.
 */
function preparationStatus(spell, actor, level, isGranted, { showUnprepared, wizardRituals }) {
	// `canPrepare` is the system's own "this casting method uses preparation" flag (false for innate, at-will, ritual-only).
	const canPrepare = spell.system.canPrepare;
	const listed = { hidden: false, unpreparedRitual: false, unprepared: false };
	if (isGranted || level <= 0 || !canPrepare) return listed;
	if (spell.system.prepared > 0) return listed;
	if (wizardRituals && isWizardRitual(spell, actor)) return { ...listed, unpreparedRitual: true };
	return showUnprepared ? { ...listed, unprepared: true } : { ...listed, hidden: true };
}

// ── Item-granted spells ─────────────────────────────────

/** Resolve the activity (and its item) that granted a spell, from its link or its `cachedFor` uuid. */
function resolveGrant(spell, actor) {
	const cachedFor = spell.getFlag("dnd5e", "cachedFor");
	let linkedActivity = spell.system?.linkedActivity ?? null;
	let sourceItem = linkedActivity?.item ?? null;
	if (sourceItem || !cachedFor) return { cachedFor, linkedActivity, sourceItem };

	try {
		const activity = fromUuidSync(cachedFor, { relative: actor, strict: false });
		if (activity?.item) sourceItem = activity.item;
		if (!linkedActivity && activity) linkedActivity = activity;
	} catch (_e) {
		sourceItem = null;
	}
	if (!sourceItem) {
		try {
			const [itemId, , activityId] = (foundry.utils.parseUuid(cachedFor, { relative: actor })?.embedded ?? []).slice(-3);
			sourceItem = actor.items?.get(itemId) ?? null;
			if (!linkedActivity && sourceItem) linkedActivity = sourceItem.system?.activities?.get(activityId) ?? null;
		} catch (_e) {
			sourceItem = null;
		}
	}
	return { cachedFor, linkedActivity, sourceItem };
}

/**
 * A monster's Spellcasting feature (2024 stat blocks cast all their spells through its Cast activities):
 * identifier "spellcasting", or any item whose name contains "Spellcasting". Its spells are listed as
 * regular spells by level instead of under the item.
 */
function isSpellcastingFeature(item) {
	if (!item) return false;
	if (item.identifier === "spellcasting") return true;
	return /spellcasting/i.test(item.name ?? "");
}

function grantSourceOf(spell, sourceItem) {
	const name = sourceItem?.name || spell.system.source?.custom || t("NAH.Tabs.Items", "") || "Items";
	return { name, img: sourceItem?.img || "icons/svg/item-bag.svg", id: sourceItem?.id || name };
}

// ── Rows ────────────────────────────────────────────────

function usesBadgeOf(spell, linkedActivity, sourceItem, actor) {
	if (linkedActivity && _activityHasUses(linkedActivity)) {
		const { value, max } = linkedActivity.uses ?? {};
		return usesBadge(`[${value ?? 0}${max ? `/${max}` : ""}]`);
	}
	const usesHolder = sourceItem && _hasItemUses(sourceItem) ? sourceItem : (_hasItemUses(spell) ? spell : null);
	const resolved = usesHolder ? _resolveFeatureUses(usesHolder, actor) : null;
	return resolved?.hasUses ? resolved.badge : null;
}

function componentSegments(props, isUnpreparedRitual, isUnprepared) {
	const has = (key) => props.has(key);
	const segments = [];
	const isRitual = has("ritual");

	if (isUnprepared) segments.push(segment.tag("unprepared", t("NAH.Spells.UnpreparedTag", "Unprepared"), t("NAH.Spells.UnpreparedTitle", "Not prepared"), { unprepared: true }));

	if (has("concentration")) segments.push(segment.tag("conc", "C", dd("Concentration", "Concentration")));
	if (isRitual) {
		segments.push(isUnpreparedRitual
			? segment.tag("ritual", t("NAH.Spells.RitualTag", "Ritual"), t("NAH.Spells.UnpreparedRitualTitle", "Ritual Only (Unprepared)"), { unprepared: true })
			: segment.tag("ritual", "R", dd("Ritual", "Ritual")));
	}

	const letters = [has("vocal") && "V", has("somatic") && "S", has("material") && "M"].filter(Boolean);
	if (letters.length) segments.push(segment.components(letters.join(", ")));
	return { segments, isUnpreparedRitual };
}

function infoSegments(spell, actor, linkedActivity, damageActivity) {
	const segments = [];
	const { damageParts, damageDisplay } = _getItemDamage(spell, actor, damageActivity);
	const reach = _describeReach(spell);

	for (const part of damageParts) segments.push(segment.damage(part.formula, part.types, damageDisplay));
	if (reach && (!damageParts.length || _shouldShowReach(spell, reach))) segments.push(segment.range(reach));

	const duration = _formatDuration(spell, linkedActivity);
	if (duration) segments.push(segment.duration(duration, _getDurationLabel(spell, linkedActivity)));
	return segments;
}

/**
 * One spell, or null when it should not be listed.
 * @param {Activity} [attack]  In the Attacks menu: the activity whose damage and attack bonus the row shows.
 */
function spellRow(spell, actor, hasPact, listing, attack = null) {
	const grant = resolveGrant(spell, actor);
	const { cachedFor, linkedActivity, sourceItem } = grant;
	// A spell cast through a Cast activity is cast at the activity's level ("level 2 version" of Command).
	const level = linkedActivity?.type === "cast" && linkedActivity.spell?.level != null
		? Math.max(spell.system.level, Number(linkedActivity.spell.level) || 0)
		: spell.system.level;
	if (cachedFor || linkedActivity) {
		// A cached copy whose granting item or activity is gone is a leftover; the dnd5e sheet hides it too.
		if (!linkedActivity || linkedActivity.displayInSpellbook === false) return null;
	}

	const { hidden, unpreparedRitual, unprepared } = preparationStatus(spell, actor, level, Boolean(cachedFor || linkedActivity), listing);
	if (hidden) return null;

	const activation = _describeActivation(spell.system.activation?.type || linkedActivity?.activation?.type || "action");
	const flags = componentSegments(spell.system.properties, unpreparedRitual, unprepared);
	const source = grantSourceOf(spell, sourceItem);

	const row = createRow({
		id: spell.id,
		name: spell.name,
		icon: spell.img,
		uses: usesBadgeOf(spell, linkedActivity, sourceItem, actor),
		segments: [
			...(activation ? [segment.activation(activation.classType, activation.label, activation.title)] : []),
			...flags.segments,
			...infoSegments(spell, actor, linkedActivity, attack),
		],
		...(attack?.labels?.toHit ? { modifier: attack.labels.toHit } : {}),
		level,
		sourceName: source.name,
		sourceImg: source.img,
		sourceId: source.id,
		subtleInfo: true,
		...(attack ? {} : { tagsOnly: true }),
		isUnpreparedRitual: flags.isUnpreparedRitual,
		isUnprepared: unprepared,
		description: spell.system.description?.value ?? "",
	});
	return { row, groupId: groupIdFor(spell, level, grant, hasPact) };
}

/** Item-granted spells grouped under a header per source item. */
function groupBySource(rows, compare) {
	const sorted = [...rows].sort((a, b) =>
		compare(String(a.sourceName || ""), String(b.sourceName || ""))
		|| (Number(a.level) || 0) - (Number(b.level) || 0)
		|| compare(a.name, b.name));

	const grouped = [];
	let lastSource = null;
	for (const row of sorted) {
		const source = row.sourceName || "Items";
		if (source !== lastSource) {
			lastSource = source;
			grouped.push(heading(source, row.sourceImg || "icons/svg/item-bag.svg"));
		}
		grouped.push(row);
	}
	return grouped;
}

// ── Section ─────────────────────────────────────────────

/**
 * Cantrips that deal damage, by attack roll or saving throw, for the Attacks menu. The same ones the Spells menu
 * lists, except those a legendary action casts: these are in the Legendary menu.
 */
export function damagingCantripRows(actor) {
	const rows = [];
	for (const spell of actor.items.filter((item) => item.type === "spell" && item.system.level === 0)) {
		const row = safeRow(spell, () => {
			const attack = _getDamagingActivity(spell);
			if (!attack || _isLegendaryItem(resolveGrant(spell, actor).sourceItem)) return null;
			return spellRow(spell, actor, false, {}, attack)?.row ?? null;
		});
		if (row) rows.push(row);
	}
	const { compare } = collatorFor();
	return rows.sort((a, b) => compare(a.name, b.name));
}

/** Drawer payload for the spells section. */
export function buildSpells(actor) {
	if (!actor?.items) return emptyDrawer("Spells");

	const groups = spellGroups(actor);
	const hasPact = groups.some((group) => group.id === "pact");
	const spells = actor.items.filter((item) => item.type === "spell");
	const showUnprepared = isDrawerToggleOn(UNPREPARED_TOGGLE);
	// Per actor, not per spell: whether unprepared wizard rituals are listed at all.
	const listing = { showUnprepared, wizardRituals: showsUnpreparedRituals() && isWizardActor(actor) };
	const groupsById = new Map(groups.map((group) => [group.id, group]));
	for (const spell of spells) {
		const built = safeRow(spell, () => spellRow(spell, actor, hasPact, listing), (row) => ({ row, groupId: String(spell.system?.level ?? 0) }));
		if (!built) continue;
		let group = groupsById.get(built.groupId);
		if (!group) {
			groups.push(group = { id: built.groupId, label: built.groupId, rows: [] });
			groupsById.set(group.id, group);
		}
		group.rows.push(built.row);
	}
	const { compare } = collatorFor();
	for (const group of groups) group.rows.sort((a, b) => compare(a.name, b.name));
	const granted = groupsById.get("item");
	granted.rows = groupBySource(granted.rows, compare);

	const overviewLabel = t("NAH.UI.AllSpells", "") || t("NAH.UI.All", "") || "All";
	// The toggle is offered only when the actor has unprepared spells to show.
	const toggles = spells.some(isUnpreparedSpell)
		? [drawerToggle(UNPREPARED_TOGGLE, {
			icon: showUnprepared ? "fas fa-eye" : "fas fa-eye-slash",
			onTitle: t("NAH.Spells.HideUnprepared", "Hide unprepared spells"),
			offTitle: t("NAH.Spells.ShowUnprepared", "Show unprepared spells"),
		})]
		: [];
	return { title: "Spells", panes: withOverview(groups, overviewLabel), toggles };
}
