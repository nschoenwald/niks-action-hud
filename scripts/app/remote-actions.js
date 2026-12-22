/**
 * Combat turn changes a player asks the GM's client to make (see core/socket.js).
 */

import { combatantMatches, userOwnsCombatant } from "../core/combat-ownership.js";
import { isLegendaryPlaceholderTurn, legendaryCombatantOf } from "../core/legendary-placeholders.js";
import { socket } from "../core/socket.js";

/** The requested combat, or an error when it is not running or the turn moved since the request. */
function requestedCombat(data) {
	const combat = (data?.combatId ? game.combats.get(data.combatId) : null) || game.combat || game.combats?.active;
	if (!combat?.started) return { error: "Combat not active" };
	const active = combat.combatant;
	if (!active) return { error: "No active combatant in combat" };

	const stale = [
		[data?.combatantId && active.id !== data.combatantId, "Combat turn has already advanced"],
		[Number.isInteger(data?.round) && data.round !== combat.round, "Combat round has already changed"],
		[Number.isInteger(data?.turn) && data.turn !== combat.turn, "Combat turn has already changed"],
	].find(([isStale]) => isStale);
	return stale ? { error: stale[1] } : { combat, active };
}

/** The user who sent a socket request; `callerUserId` is the server-verified sender. */
const requestingUser = (callerUserId) => (callerUserId ? game.users.get(callerUserId) : null);

/** Validate a player's request to end the active turn, then advance the combat as GM. */
async function endTurnForPlayer(data, callerUserId) {
	if (!game.user.isGM) return { success: false, error: "Only a GM can end a turn for a player" };

	const { combat, active, error } = requestedCombat(data);
	if (error) return { success: false, error };

	const requester = requestingUser(callerUserId);
	if (!requester) return { success: false, error: "Unknown requesting user" };
	if (!userOwnsCombatant(requester, active)) return { success: false, error: "User does not own the active combatant" };
	if (!combatantMatches(active, data?.actorId, data?.tokenId)) {
		return { success: false, error: "Active combatant does not match the request" };
	}

	await combat.nextTurn();
	return { success: true };
}

/**
 * Validate a player's request to pass a legendary action placeholder turn (Nik's DnD5e Tweaks): the
 * combat must be on a placeholder and the player must own a creature in it with legendary actions.
 */
async function passLegendaryTurnForPlayer(data, callerUserId) {
	if (!game.user.isGM) return { success: false, error: "Only a GM can pass a turn for a player" };

	const { combat, error } = requestedCombat(data);
	if (error) return { success: false, error };
	if (!isLegendaryPlaceholderTurn(combat)) return { success: false, error: "Not a legendary action placeholder turn" };

	const requester = requestingUser(callerUserId);
	if (!requester) return { success: false, error: "Unknown requesting user" };
	const legendary = legendaryCombatantOf(combat, data?.actorId, data?.tokenId);
	if (!legendary || !userOwnsCombatant(requester, legendary)) {
		return { success: false, error: "User does not own a creature with legendary actions in this combat" };
	}

	await combat.nextTurn();
	return { success: true };
}

export function registerRemoteActions() {
	socket.register("endCombatTurn", endTurnForPlayer);
	socket.register("passLegendaryTurn", passLegendaryTurnForPlayer);
}
