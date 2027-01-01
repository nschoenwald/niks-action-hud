/**
 * How an open drawer is laid out: how wide and tall it is, whether its entries run in one or two columns, and
 * whether it needs its tabs. Works on the drawer's data and the free room only, so it can be tested without a page.
 */

import { isHeading } from "../../providers/shared/drawer-model.js";
import { DRAWER_WIDTH } from "../dock/constants.js";

/** Sizes in the dock's CSS pixels; `row` and `heading` match styles/drawer.css (full rows are an average). */
const SHAPES = Object.freeze({
	full: { wide: 664, maxHeight: 482, row: 57, heading: 36 },
	compact: { wide: 580, maxHeight: 760, row: 30, heading: 28 },
	icons: { maxHeight: 760 },
});
const SIDE_NAV_WIDTH = 96;
const TOP_NAV_HEIGHT = 50;
/** Header, search field, padding and borders. */
const CHROME_HEIGHT = 106;
const MIN_HEIGHT = 240;
const MIN_WIDTH = 320;

/** Rows as `{ heading, rows }` groups; rows before the first heading form a group without one. */
export function groupRows(rows) {
	const groups = [];
	for (const row of rows) {
		if (isHeading(row)) groups.push({ heading: row, rows: [] });
		else if (groups.length) groups.at(-1).rows.push(row);
		else groups.push({ heading: null, rows: [row] });
	}
	return groups;
}

const listHeight = (rows, shape) => rows.reduce((sum, row) => sum + (isHeading(row) ? shape.heading : shape.row), 0);

/** How much shorter (in pixels) the drawer must get before a group is cut to even out the columns. */
const CUT_GROUP_FROM = 90;

/**
 * Split compact rows into two columns of about the same height, in order. Groups stay whole unless that leaves
 * one column much longer (18 skills); then the group runs on in the second column.
 */
export function splitColumns(rows) {
	const taller = (cut) => Math.max(listHeight(rows.slice(0, cut), SHAPES.compact), listHeight(rows.slice(cut), SHAPES.compact));
	// On a tie the later cut wins, so the first column is the longer one.
	const best = (cuts) => cuts.reduce((chosen, cut) => (taller(cut) <= taller(chosen) ? cut : chosen), rows.length);
	const indexes = rows.map((_row, index) => index).slice(1);
	const betweenGroups = best(indexes.filter((index) => isHeading(rows[index])));
	// Never right after a heading, which would be left alone at the end of the first column.
	const anywhere = best(indexes.filter((index) => !isHeading(rows[index - 1])));
	const cut = taller(betweenGroups) - taller(anywhere) >= CUT_GROUP_FROM ? anywhere : betweenGroups;
	return [rows.slice(0, cut), rows.slice(cut)];
}

/**
 * @param {object} options
 * @param {"full"|"compact"|"icons"} options.density
 * @param {Array<{ id: string, rows: object[] }>} options.panes
 * @param {"side"|"top"} options.nav  Where the tabs go if the drawer has any.
 * @param {{ width: number, height: number }} options.room  Free room beside the dock.
 * @returns {{ width: number, maxHeight: number, columns: number, overviewOnly: boolean }}
 *   `overviewOnly`: everything is in view on the overview pane, so the tabs are left out.
 */
export function arrangeDrawer({ density, panes, nav, room }) {
	const shape = SHAPES[density];
	const maxHeight = Math.round(Math.max(MIN_HEIGHT, Math.min(shape.maxHeight, room.height)));
	const narrow = Math.round(Math.max(MIN_WIDTH, Math.min(DRAWER_WIDTH, room.width)));
	const hasOverview = panes.length > 1 && panes[0].id === "overview";
	// Icons are labelled by group and take little room, so the tabs would only repeat the labels.
	if (density === "icons") return { width: narrow, maxHeight, columns: 1, overviewOnly: hasOverview };

	const listRoom = maxHeight - CHROME_HEIGHT;
	const result = (columns, overviewOnly, width = narrow) => ({ width, maxHeight, columns, overviewOnly });
	if (density === "compact" && hasOverview) {
		const rows = panes[0].rows;
		if (listHeight(rows, shape) <= listRoom) return result(1, true);
		if (shape.wide <= room.width && splitColumns(rows).every((column) => listHeight(column, shape) <= listRoom)) return result(2, true, shape.wide);
	}

	// Decided by the longest pane, so the drawer keeps its width while the player switches tabs.
	const tabbed = panes.length > 1;
	const longest = Math.max(0, ...panes.map((pane) => listHeight(pane.rows, shape)));
	const wide = shape.wide + (tabbed && nav === "side" ? SIDE_NAV_WIDTH : 0);
	const fitsOne = longest <= listRoom - (tabbed && nav === "top" ? TOP_NAV_HEIGHT : 0);
	return fitsOne || wide > room.width ? result(1, false) : result(2, false, wide);
}
