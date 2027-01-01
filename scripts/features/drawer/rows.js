/**
 * Markup of the drawer's contents: rows, headings and slot pips. Used by the drawer and by its search.
 */

import { escapeHtml } from "../../core/escape.js";
import { iconMarkup } from "../../core/icon-source.js";
import { isHeading } from "../../providers/shared/drawer-model.js";
import { SEGMENT_KINDS } from "../../providers/shared/row-model.js";
import { groupRows, splitColumns } from "./arrange.js";
import { compactTagsMarkup, offActionMarkup, renderCompactSegments, renderSegments, renderUses } from "./segments.js";

const loc = (key, fallback = "") => game.i18n?.localize?.(`NAH.${key}`) || fallback;

// ── Slot pips ───────────────────────────────────────────

/** Above this many slots the pips give way to a "value/max" count. */
const MAX_PIPS = 8;

/**
 * Pips for a slot pool `{ value, max, title }` (spell slots); empty without one. Expended slots are
 * filled, unused ones empty, like ticking off boxes on a paper sheet.
 */
export function slotPipsMarkup(slots) {
	const max = Math.max(0, Math.trunc(Number(slots?.max) || 0));
	if (!max) return "";
	const value = Math.max(0, Math.trunc(Number(slots.value) || 0));
	const title = escapeHtml(slots.title || `${value}/${max}`);
	// Slots above the maximum (temporary ones) get empty pips of their own.
	const total = Math.max(value, max);
	const expended = Math.max(0, max - value);
	const inner = total > MAX_PIPS
		? `<span class="nah-slot-count">${value}/${max}</span>`
		: Array.from({ length: total }, (_, i) => `<span class="nah-slot-pip${i < expended ? " is-filled" : ""}"></span>`).join("");
	return `<span class="nah-slot-pips" role="img" title="${title}" aria-label="${title}">${inner}</span>`;
}

// ── Row rendering ───────────────────────────────────────

/** A muted placeholder row ("Empty", "No matching actions found."), shared with the search. */
export const emptyNoteMarkup = (text) =>
	`<div class="nah-row-entry nah-row-empty"><div class="nah-row-body">${escapeHtml(text)}</div></div>`;

function headingMarkup(item) {
	const icon = iconMarkup(item.icon, {
		iconStyle: "margin-right: 6px; font-size: 0.9em; opacity: 0.85;",
		imageStyle: "width: 16px; height: 16px; margin-right: 6px; object-fit: contain; vertical-align: middle;",
	});
	return `<div class="nah-group-heading">${icon}<span>${escapeHtml(item.heading)}</span>${slotPipsMarkup(item.slots)}</div>`;
}

/** Attributes that identify a row. A row that only informs (`isInfo`, e.g. the coin purse) cannot be used. */
const rowDataAttrs = (item) => (item.isInfo ? "" : `data-action="use-item" data-item-id="${escapeHtml(item.id)}"`);

function pinButtonMarkup(item, isPinned) {
	if (item.pinnable === false) return "";
	const title = isPinned ? loc("Tooltips.RemoveFavorite", "Remove favorite") : loc("Tooltips.AddFavorite", "Add favorite");
	return `
		<button type="button" class="nah-pin-toggle${isPinned ? " active" : ""}"
				data-action="toggle-favorite"
				data-item-id="${escapeHtml(item.id)}"
				title="${escapeHtml(title)}">
			<i class="${isPinned ? "fas" : "far"} fa-star"></i>
		</button>`;
}

/** Sub-line content of a row, drawn from its typed segments. */
const costMarkup = (item) => (item.segments?.length ? renderSegments(item.segments, { muted: item.subtleInfo }) : "");

const PROFICIENCY_ICONS = Object.freeze({
	0: "far fa-circle",
	0.5: "fas fa-circle-half-stroke",
	1: "fas fa-circle-check",
	2: "fas fa-check-double",
});
const PROFICIENCY_CLASSES = Object.freeze({ 0: "none", 0.5: "half-prof", 1: "proficient", 2: "expertise" });

/** Proficiency indicator for saves, skills and tools; empty when the row carries no proficiency data. */
function proficiencyMarkup(item) {
	const icon = PROFICIENCY_ICONS[item.proficiency];
	if (!icon) return "";
	const label = escapeHtml(item.proficiencyLabel || "");
	return `<span class="nah-roll-prof ${PROFICIENCY_CLASSES[item.proficiency]}" title="${label}" aria-label="${label}"><i class="${icon}" aria-hidden="true"></i></span>`;
}

/** "A" / "D" badge when the actor has advantage / disadvantage on this roll. */
function rollModeMarkup(item) {
	if (!item.rollMode) return "";
	const label = escapeHtml(item.rollModeLabel || "");
	const [cls, letter] = item.rollMode > 0 ? ["advantage", "A"] : ["disadvantage", "D"];
	return `<span class="nah-roll-mode ${cls}" title="${label}" aria-label="${label}">${letter}</span>`;
}

/** Status classes of an entry, whatever its layout. */
const statusClasses = (item, isPinned) => [
	item.isDepleted && "is-exhausted",
	item.isUnpreparedRitual && "is-ritual",
	item.isUnprepared && "is-unprepared",
	isPinned && "is-favorite",
	item.isInfo && "is-info",
].filter(Boolean).join(" ");

const isPinnedRow = (item, pinnedIds) => pinnedIds.has(item.id) && item.pinnable !== false;
const FALLBACK_ICON = "icons/svg/item-bag.svg";

/** One entry row. Three layouts: ability-style roll, passive feature, and the standard two-line card. */
function rowMarkup(item, pinnedIds) {
	const isPinned = isPinnedRow(item, pinnedIds);
	const pin = pinButtonMarkup(item, isPinned);
	const icon = iconMarkup(item.icon || FALLBACK_ICON, {
		imageClass: "nah-row-thumb nah-item-icon-img",
		iconClass: "nah-item-icon-fa",
	});
	const status = statusClasses(item, isPinned);
	const name = `<span class="nah-item-name nah-font-display">${escapeHtml(item.name)}</span>`;
	const uses = item.uses ? `<span class="nah-item-uses">${renderUses(item.uses)}</span>` : "";

	const oneLine = (extraClass, meta) => `
		<div class="nah-action-card nah-row-entry nah-one-line-item ${extraClass} ${status}" ${rowDataAttrs(item)}>
			<div class="nah-item-icon-box">${icon}</div>
			<div class="nah-row-body nah-one-line-content">
				${name}
				<div class="nah-one-line-meta">${meta}${pin}</div>
			</div>
		</div>`;

	const subLine = costMarkup(item);
	const modifier = item.modifier;
	if (item.isAbilityRoll) {
		return oneLine("", modifier ? `${rollModeMarkup(item)}${proficiencyMarkup(item)}<span class="nah-roll-mod font-bold">${escapeHtml(modifier)}</span>` : subLine);
	}
	if (item.isFeature && !subLine) return oneLine("nah-feature-item", uses);

	const cost = subLine ? `<div class="nah-item-cost-container">${subLine}</div>` : "";
	const mod = modifier ? `<span class="nah-roll-mod font-bold">${escapeHtml(modifier)}</span>` : "";
	return `
		<div class="nah-action-card nah-row-entry ${status}" ${rowDataAttrs(item)}>
			<div class="nah-item-icon-box">${icon}</div>
			<div class="nah-row-body">
				<div class="nah-item-name-row">${name}</div>
				<div class="nah-item-sub-line">
					${cost}
					<div class="nah-item-right-meta">${uses}${mod}${pin}</div>
				</div>
			</div>
		</div>`;
}

/** One entry on a single line: small icon, name, one key fact and the row's controls. */
function compactRowMarkup(item, pinnedIds) {
	const isPinned = isPinnedRow(item, pinnedIds);
	const icon = iconMarkup(item.icon || FALLBACK_ICON, { imageClass: "nah-row-thumb nah-item-icon-img", iconClass: "nah-item-icon-fa" });
	const meta = [
		item.isAbilityRoll ? `${rollModeMarkup(item)}${proficiencyMarkup(item)}` : "",
		item.tagsOnly ? compactTagsMarkup(item.segments) : renderCompactSegments(item.segments),
		item.uses ? `<span class="nah-item-uses">${renderUses(item.uses)}</span>` : "",
		item.modifier ? `<span class="nah-roll-mod font-bold">${escapeHtml(item.modifier)}</span>` : "",
	].join("");
	return `
		<div class="nah-action-card nah-row-entry nah-line-item ${statusClasses(item, isPinned)}" ${rowDataAttrs(item)}>
			<div class="nah-item-icon-box">${icon}</div>
			<div class="nah-row-body">
				<span class="nah-item-name nah-font-display">${escapeHtml(item.name)}</span>
				<div class="nah-one-line-meta">${meta}${pinButtonMarkup(item, isPinned)}</div>
			</div>
		</div>`;
}

/** One entry as an icon. Its name is in the hover card; the corner shows uses, a roll's modifier or the stack size. */
function tileMarkup(item, pinnedIds) {
	if (item.isInfo) return compactRowMarkup(item, pinnedIds);
	const icon = iconMarkup(item.icon || FALLBACK_ICON, { imageClass: "nah-tile-img", iconClass: "nah-tile-glyph" });
	const quantity = item.segments?.find((seg) => seg.kind === SEGMENT_KINDS.QUANTITY && Number(seg.value) !== 1);
	const corner = item.uses?.text ?? (item.isAbilityRoll ? item.modifier : "") ?? "";
	const count = corner || (quantity ? `x${quantity.value}` : "");
	return `
		<div class="nah-action-card nah-tile-entry ${statusClasses(item, isPinnedRow(item, pinnedIds))}" role="button" aria-label="${escapeHtml(item.name)}" ${rowDataAttrs(item)}>
			${icon}${offActionMarkup(item.segments)}${count ? `<span class="nah-tile-count">${escapeHtml(count)}</span>` : ""}
		</div>`;
}

const tileGroupMarkup = ({ heading, rows }, pinnedIds) => `
	<section class="nah-tile-group">
		${heading ? headingMarkup(heading) : ""}
		<div class="nah-tiles">${rows.map((item) => tileMarkup(item, pinnedIds)).join("")}</div>
	</section>`;

/**
 * Render rows for display.
 * @param {Array<object>} items
 * @param {Iterable<string>} favorites  Ids of the actor's pinned actions.
 * @param {{ density?: "full"|"compact"|"icons", columns?: number }} [layout]  See arrange.js.
 */
export function renderRows(items, favorites = [], { density = "full", columns = 1 } = {}) {
	const pinnedIds = new Set(favorites);
	if (!items.length) return emptyNoteMarkup(loc("UI.EmptyDrawer", "Empty"));
	if (density === "icons") return groupRows(items).map((group) => tileGroupMarkup(group, pinnedIds)).join("");

	const entry = density === "compact" ? compactRowMarkup : rowMarkup;
	const list = (rows) => rows.map((item) => (isHeading(item) ? headingMarkup(item) : entry(item, pinnedIds))).join("");
	if (columns < 2) return list(items);
	// Full rows usually scroll, so they read line by line; compact ones mostly fit and run down each column.
	if (density === "full") return `<div class="nah-row-grid">${list(items)}</div>`;
	return `<div class="nah-row-columns">${splitColumns(items).map((rows) => `<div class="nah-row-column">${list(rows)}</div>`).join("")}</div>`;
}
