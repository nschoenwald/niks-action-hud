import { MODULE_ID } from "./ids.js";

/**
 * Reads a module-scoped flag from an actor.
 * @param {Actor} actor
 * @param {string} flagKey
 * @returns {any}
 */
export function getActorFlag(actor, flagKey) {
	if (!actor?.getFlag) return undefined;
	return actor.getFlag(MODULE_ID, flagKey);
}
