/**
 * Pins feature: the actor's ordered favorites list (stored as an actor flag).
 */

import { FLAGS, MODULE_ID } from "../../core/ids.js";
import { getActorFlag } from "../../core/actor-flags.js";
import { mayEdit } from "../../core/permissions.js";
import { parseRef, documentIdOf } from "../../core/action-ref.js";
import { placePin } from "./ordering.js";

/**
 * Whether a stored favorite id still means something for this actor: a system action the current
 * provider handles (and whose source still exists, when its handler can tell), an owned item, or a document uuid. Anything else (ids written by older
 * versions, items that no longer exist) is dropped on read and disappears at the next write.
 */
function isLiveFavorite(actor, id) {
	if (typeof id !== "string" || !id) return false;
	const { kind, args } = parseRef(id);
	if (kind !== "item") {
		const handler = window.NikHUD?.provider?.def?.handlers?.[kind];
		return Boolean(handler) && (handler.exists?.({ actor, args }) ?? true);
	}
	return Boolean(actor.items?.get(documentIdOf(id) ?? "")) || id.includes(".");
}

/** The world actor behind an unlinked token's actor, or null. */
function worldActorOf(actor) {
	if (!actor?.isToken) return null;
	const base = game.actors?.get(actor.id) || actor.baseActor;
	return base && !base.pack ? base : null;
}

/**
 * The actor whose flag holds `actor`'s favorites. The copies of an unlinked token share their world actor's
 * list (pin once, every copy has it) when the user may edit it; otherwise the token keeps its own.
 */
export function favoritesHolder(actor) {
	const base = worldActorOf(actor);
	return base && mayEdit(base) ? base : actor;
}

/** The stored list, minus ids that no longer resolve for the holder or for this actor (the list to edit and save). */
function storedFavorites(actor) {
	const holder = favoritesHolder(actor);
	const stored = getActorFlag(holder, FLAGS.FAVORITES);
	if (!Array.isArray(stored)) return [];
	return stored.filter((id) => isLiveFavorite(actor, id) || (holder !== actor && isLiveFavorite(holder, id)));
}

/**
 * The favorites `actor` shows: its stored list minus ids that don't resolve for this actor. A copy of an
 * unlinked token that lost an item stops showing its pin while the other copies keep it.
 */
export function liveFavorites(actor) {
	return storedFavorites(actor).filter((id) => isLiveFavorite(actor, id));
}

/** Save `ids` as `actor`'s favorites (on its holder, see favoritesHolder). */
export function writeFavorites(actor, ids) {
	return favoritesHolder(actor).setFlag(MODULE_ID, FLAGS.FAVORITES, ids);
}

/**
 * Retrieves the list of favorited action/item identifiers for the current actor.
 * @param {object} shell
 * @returns {string[]}
 */
export function listFavorites(shell) {
	const activeActor = shell?.currentActor;
	return activeActor ? liveFavorites(activeActor) : [];
}

/**
 * Toggles an item ID in the actor's favorites list.
 * @param {object} shell
 * @param {string} itemId
 */
export async function toggleFavorite(shell, itemId) {
	const activeActor = shell?.currentActor;
	if (!activeActor || !itemId) return;

	const current = storedFavorites(activeActor);
	const next = current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId];

	await writeFavorites(activeActor, next);
	shell.requestRefresh();
}

/**
 * Adds an item ID to the end of the favorites.
 * @param {object} shell
 * @param {string} itemId
 * @returns {Promise<boolean>}
 */
export async function addFavorite(shell, itemId) {
	const activeActor = shell?.currentActor;
	if (!activeActor || !itemId) return false;

	const current = storedFavorites(activeActor);
	if (current.includes(itemId)) return false;

	await writeFavorites(activeActor, [...current, itemId]);
	shell.requestRefresh();
	return true;
}

/**
 * Removes an item ID from favorites.
 * @param {object} shell
 * @param {string} itemId
 * @param {Actor} [actor=null]
 */
export async function removeFavorite(shell, itemId, actor = null) {
	const targetActor = actor || shell?.currentActor;
	if (!targetActor || !itemId) return;
	if (!mayEdit(favoritesHolder(targetActor))) return;

	const existing = storedFavorites(targetActor);
	if (!existing.includes(itemId)) return;

	await writeFavorites(targetActor, existing.filter((id) => id !== itemId));
	if (shell?.currentActor?.id === targetActor.id) shell.requestRefresh();
}

/**
 * Drop the stored favorites of deleted documents: pins of the document itself and of anything it provided
 * (its activities, the spells of a wand). Works on the raw list, since a pin whose item is gone already no
 * longer counts as a favorite.
 * @param {Actor} actor
 * @param {string[]} documentIds  Ids (or uuids) of the deleted documents.
 */
export async function forgetFavorites(actor, documentIds) {
	if (!mayEdit(actor)) return;
	const stored = getActorFlag(actor, FLAGS.FAVORITES);
	if (!Array.isArray(stored)) return;
	const kept = stored.filter((id) => ![documentIdOf(id), parseRef(id).args[0]].some((source) => documentIds.includes(source)));
	if (kept.length !== stored.length) await actor.setFlag(MODULE_ID, FLAGS.FAVORITES, kept);
}

/**
 * Move a favorite next to another one (before it, or after it when `after`).
 * @returns {Promise<boolean>} true when the order changed and was saved.
 */
export async function movePin(shell, pinId, anchorId, after = false, actor = null) {
	const owner = actor || shell?.currentActor;
	if (!owner || !pinId || !anchorId) return false;

	const current = storedFavorites(owner);
	const next = placePin(current, pinId, anchorId, after);
	if (next === current) return false;

	await writeFavorites(owner, next);
	if (shell?.currentActor?.id === owner.id) shell.requestRefresh();
	return true;
}
