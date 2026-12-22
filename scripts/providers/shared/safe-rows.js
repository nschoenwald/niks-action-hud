/**
 * Building rows so that one broken item cannot take the whole HUD with it: an item whose data makes the
 * row builder throw is listed with just its name and icon, and the error is logged once.
 */

import { reportOnce } from "../../core/report.js";
import { createRow } from "./row-model.js";

/** What is left of an item's row when building it failed. */
const plainRow = (item) => createRow({ id: item.id, name: item.name || "?", icon: item.img || "icons/svg/item-bag.svg" });

/**
 * @param {Item} item
 * @param {(item: Item) => T} build
 * @param {(row: object) => T} [wrap]  Turns the plain row into what `build` returns, when that is more than a row.
 * @returns {T}
 * @template T
 */
export function safeRow(item, build, wrap = (row) => row) {
	try {
		return build(item);
	} catch (err) {
		reportOnce(`Could not read "${item?.name}" (${item?.uuid ?? item?.id})`, err);
		return wrap(plainRow(item));
	}
}

/** `items` as rows, each built on its own (see `safeRow`). */
export const safeRows = (items, build) => items.map((item) => safeRow(item, build));
