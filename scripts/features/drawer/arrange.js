/**
 * How an open drawer is laid out: how wide and tall it is, whether its entries run in one or two columns, and
 * whether it needs its tabs. Works on the drawer's data and the free room only, so it can be tested without a page.
 */

import { isHeading } from "../../providers/shared/drawer-model.js";
import { DRAWER_WIDTH } from "../dock/constants.js";

/** Sizes in the dock's CSS pixels; `row` and `heading` match styles/drawer.css (full rows are an average). */
const SHAPES = Object.freeze({
	full: { wide: 664, maxHeight: 482, row: 57, heading: 36 },
	compact: { wide: 580, maxHeight: 820, row: 30, heading: 28 },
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

/** Height of a list. Sections are stacked; in two columns, each one's entries fill them line by line. */
const listHeight = (rows, shape, columns = 1) => groupRows(rows).reduce(
	(sum, group) => sum + (group.heading ? shape.heading : 0) + Math.ceil(group.rows.length / columns) * shape.row, 0);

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
		if (shape.wide <= room.width && listHeight(rows, shape, 2) <= listRoom) return result(2, true, shape.wide);
	}

	// Decided by the longest pane, so the drawer keeps its width while the player switches tabs.
	const tabbed = panes.length > 1;
	const longest = Math.max(0, ...panes.map((pane) => listHeight(pane.rows, shape)));
	const wide = shape.wide + (tabbed && nav === "side" ? SIDE_NAV_WIDTH : 0);
	const fitsOne = longest <= listRoom - (tabbed && nav === "top" ? TOP_NAV_HEIGHT : 0);
	return fitsOne || wide > room.width ? result(1, false) : result(2, false, wide);
}
