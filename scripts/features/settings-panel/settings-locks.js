/**
 * Nik's Action HUD - Settings Locks Integration
 *
 * Integrates with the "niks-settings-locks" module if active.
 * Lets lock managers set the lock of client- and user-scoped Action HUD settings directly in the
 * Action HUD Configuration window, with the same lock types niks-settings-locks uses:
 *   soft    Suggested value: players get it once and can change it afterwards.
 *   player  Locked for players: players are kept on the value, managers keep their own.
 *   hard    Locked for everyone: everyone, managers included, is kept on the value.
 *
 * niks-settings-locks 14.7.0+ exposes `game.modules.get("niks-settings-locks").api`, which is used when present:
 * `canManageLocks()`, `getLock(key)`, `changeLockType(key, type)` and `LOCKS_CHANGED_HOOK`.
 * Older versions have no API: this then reads and writes their `lockMap` world setting, mirrors their
 * rules (who manages locks, how the map is saved, how a lock type change works) and broadcasts
 * "apply-locks" on their socket. Remove that fallback once 14.7.0 can be required.
 */

const NSL_MODULE_ID = "niks-settings-locks";
const NAH_MODULE_ID = "niks-action-hud";

/** Lock types in cycle order (same order as niks-settings-locks' lock picker). */
const LOCK_CYCLE = [null, "soft", "player", "hard"];

/** Lock type → the suffix of niks-settings-locks' `NSL.LockType.*` / `NSL.LockHint.*` keys. */
const TYPE_KEYS = { none: "None", soft: "Soft", player: "Player", hard: "Hard" };

/** English fallbacks for when niks-settings-locks' language files lack a key (e.g. an older version). */
const FALLBACK_TEXT = {
	"NSL.LockType.None": "Unlocked",
	"NSL.LockType.Soft": "Suggested value",
	"NSL.LockType.Player": "Locked for players",
	"NSL.LockType.Hard": "Locked for everyone",
	"NSL.LockHint.None": "Players can change this freely.",
	"NSL.LockHint.Soft": "Players get your value once and can change it afterwards.",
	"NSL.LockHint.Player": "Players are kept on the locked value. You keep your own.",
	"NSL.LockHint.Hard": "Everyone, including you, is kept on the locked value.",
	"NSL.Tooltip.ClickToChange": "Click to change the lock.",
	"NSL.Tooltip.LockedByGM": "The GM has locked this.",
	"NSL.Tooltip.SoftLockedByGM": "The GM suggested this value. You can change it.",
	"NSL.Notifications.NoActiveGM": "No GM is connected to save the lock.",
};

/** Hook niks-settings-locks calls on every client after locks changed and were applied (14.7.0+; older: receivers only). */
const LOCKS_CHANGED_HOOK = `${NSL_MODULE_ID}.locksChanged`;

/** Name of the query the active GM answers to save the lock map for other lock managers. */
const QUERY_SET_LOCK_MAP = `${NSL_MODULE_ID}.setLockMap`;

/** `game.i18n.localize` returns the key itself when it is missing, so check first. */
function nslText(key) {
	return game.i18n.has(key) ? game.i18n.localize(key) : (FALLBACK_TEXT[key] ?? key);
}

/** The API of niks-settings-locks 14.7.0+, or null for older versions. */
function nslApi() {
	return game.modules?.get(NSL_MODULE_ID)?.api ?? null;
}

/**
 * Check if the "niks-settings-locks" module is currently active.
 * @returns {boolean}
 */
function isSettingsLocksActive() {
	return !!game.modules?.get(NSL_MODULE_ID)?.active;
}

/** "hideEmptyDrawers" → "niks-action-hud.hideEmptyDrawers". */
const fullKeyOf = (settingKey) => (settingKey.includes(".") ? settingKey : `${NAH_MODULE_ID}.${settingKey}`);

/**
 * Check if the current user may manage setting locks, by the same rule as niks-settings-locks:
 * their role is at least its minimum role, or (unless the GM turned it off) they have Foundry's
 * "Modify Configuration Settings" permission. GM only if its settings can't be read.
 * @returns {boolean}
 */
export function canManageLocks() {
	if (!isSettingsLocksActive()) return false;
	const api = nslApi();
	if (typeof api?.canManageLocks === "function") return Boolean(api.canManageLocks());

	const user = game.user;
	if (!user) return false;
	let minRole = CONST.USER_ROLES.GAMEMASTER;
	let allowSettingsModify = false;
	try {
		minRole = game.settings.get(NSL_MODULE_ID, "minimumRole");
		allowSettingsModify = game.settings.get(NSL_MODULE_ID, "allowSettingsModify");
	} catch {
		// Older niks-settings-locks without the setting, or not registered yet: role check only
	}
	if (user.role >= minRole) return true;
	return Boolean(allowSettingsModify) && user.can("SETTINGS_MODIFY");
}

/** A copy of the whole lock map. */
function readLockMap() {
	try {
		return foundry.utils.deepClone(game.settings.get(NSL_MODULE_ID, "lockMap") ?? {});
	} catch {
		return {};
	}
}

/**
 * Get the lock definition for an Action HUD setting.
 * @param {string} settingKey - e.g. "hideEmptyDrawers"
 * @returns {{ type: "soft"|"player"|"hard", value: any, rev: number } | null}
 */
function getSettingLock(settingKey) {
	if (!isSettingsLocksActive()) return null;
	const fullKey = fullKeyOf(settingKey);
	const api = nslApi();
	if (typeof api?.getLock === "function") return api.getLock(fullKey) ?? null;
	return readLockMap()[fullKey] ?? null;
}

/**
 * Get the formatted lock state object for Handlebars rendering and for the icon after a change.
 * @param {string} settingKey
 * @param {object|null} [lock]  The lock, if already known (defaults to the stored one)
 * @returns {object}
 */
export function getLockState(settingKey, lock = undefined) {
	if (!isSettingsLocksActive()) {
		return {
			active: false,
			canManage: false,
			settingKey,
			isLocked: false,
			isHard: false,
			isSoft: false,
			isPlayer: false,
			type: "none",
			icon: "fa-solid fa-lock-open",
			disabled: false,
			blocked: false,
			tooltip: "",
		};
	}

	const canManage = canManageLocks();
	if (lock === undefined) lock = getSettingLock(settingKey);
	const type = TYPE_KEYS[lock?.type] ? lock.type : "none";
	const isHard = type === "hard";
	const isSoft = type === "soft";
	const isPlayer = type === "player";
	const isLocked = type !== "none";

	let tooltip = "";
	if (canManage) {
		const suffix = TYPE_KEYS[type];
		tooltip = `${nslText(`NSL.LockType.${suffix}`)}: ${nslText(`NSL.LockHint.${suffix}`)} ${nslText("NSL.Tooltip.ClickToChange")}`;
	} else if (isHard || isPlayer) {
		tooltip = nslText("NSL.Tooltip.LockedByGM");
	} else if (isSoft) {
		tooltip = nslText("NSL.Tooltip.SoftLockedByGM");
	}

	// Players can't change hard- or player-locked settings. A hard lock also binds managers,
	// so the row stays blocked for them too; they change the lock through the icon.
	const disabled = (isHard || isPlayer) && !canManage;
	return {
		active: true,
		canManage,
		settingKey,
		lock,
		type,
		icon: isLocked ? "fa-solid fa-lock" : "fa-solid fa-lock-open",
		isLocked,
		isHard,
		isSoft,
		isPlayer,
		disabled,
		blocked: disabled || isHard,
		tooltip,
	};
}

/**
 * Save the lock map like niks-settings-locks does: directly with "Modify Configuration Settings",
 * otherwise (e.g. a Trusted Player who manages locks) through the active GM.
 * @param {object} map
 */
async function saveLockMap(map) {
	if (game.user.can("SETTINGS_MODIFY")) {
		await game.settings.set(NSL_MODULE_ID, "lockMap", map);
		return;
	}
	const gm = game.users.activeGM;
	if (!gm) {
		ui.notifications.warn(nslText("NSL.Notifications.NoActiveGM"));
		throw new Error("No active GM to save the lock map");
	}
	await gm.query(QUERY_SET_LOCK_MAP, { map });
}

/**
 * The next revision of a lock (fallback for niks-settings-locks before 14.7.0, same rule as 14.7.0's `nextRev`).
 * Each player client remembers the last suggested value revision it applied per setting, and older
 * versions start a new lock at 1. A lock removed and added again would then reuse a revision players
 * already have, so they'd never get the new suggested value. A timestamp is above any earlier revision.
 */
const nextRev = (previousRev) => Math.max((previousRev ?? 0) + 1, Date.now());

/**
 * Cycle a setting lock forward or backward.
 * Forward:  Unlocked -> Suggested -> Locked for players -> Locked for everyone -> Unlocked
 * Backward: the reverse.
 * Locking an unlocked setting takes your current value; switching between lock types keeps the locked value.
 * "Locked for everyone" also binds you, so switching to it applies the locked value to your own client:
 * with the API niks-settings-locks does that itself, shortly after (watch it with `onLocksChanged`).
 *
 * @param {string} settingKey
 * @param {"forward"|"backward"} direction
 * @returns {Promise<{ lock: object|null, localValueChanged: boolean } | null>} null if the change failed.
 *          `localValueChanged` is only reported by the fallback; with the API the hook reports it.
 */
export async function cycleSettingLock(settingKey, direction = "forward") {
	if (!canManageLocks()) return null;

	const fullKey = fullKeyOf(settingKey);
	const [namespace, ...keyParts] = fullKey.split(".");
	const key = keyParts.join(".");

	try {
		const current = getSettingLock(settingKey);
		const index = Math.max(0, LOCK_CYCLE.indexOf(current?.type ?? null));
		const step = direction === "backward" ? -1 : 1;
		const nextType = LOCK_CYCLE[(index + step + LOCK_CYCLE.length) % LOCK_CYCLE.length];

		const api = nslApi();
		if (typeof api?.changeLockType === "function") {
			await api.changeLockType(fullKey, nextType);
			return { lock: getSettingLock(settingKey), localValueChanged: false };
		}

		const map = readLockMap();
		if (nextType) {
			const value = current ? current.value : game.settings.get(namespace, key);
			map[fullKey] = { type: nextType, value, rev: nextRev(current?.rev) };
		} else {
			delete map[fullKey];
		}

		await saveLockMap(map);

		// Versions before 14.7.0 re-apply locks on this broadcast. This client doesn't receive its own.
		game.socket?.emit(`module.${NSL_MODULE_ID}`, { action: "apply-locks" });

		// The Action HUD's lockable settings are all primitives (booleans, numbers, strings).
		let localValueChanged = false;
		if (nextType === "hard" && game.settings.get(namespace, key) !== map[fullKey].value) {
			await game.settings.set(namespace, key, map[fullKey].value);
			localValueChanged = true;
		}

		return { lock: map[fullKey] ?? null, localValueChanged };
	} catch (err) {
		console.error(`Nik's Action HUD | Failed to update lock for ${fullKey}:`, err);
		return null;
	}
}

/**
 * Call `handler` whenever niks-settings-locks changed Action HUD locks or applied them to this client.
 * @param {(changedKeys: string[], lockKeys: string[]) => void} handler
 *        Setting keys (e.g. "hideEmptyDrawers") whose value changed on this client, and whose lock changed.
 * @returns {() => void} Stops listening
 */
export function onLocksChanged(handler) {
	if (!isSettingsLocksActive()) return () => {};
	const prefix = `${NAH_MODULE_ID}.`;
	const ownKeys = (keys) => [...(keys ?? [])].filter((key) => key.startsWith(prefix)).map((key) => key.slice(prefix.length));
	const hook = nslApi()?.LOCKS_CHANGED_HOOK ?? LOCKS_CHANGED_HOOK;
	const id = Hooks.on(hook, (changedKeys, lockKeys) => {
		const changed = ownKeys(changedKeys);
		// Versions before 14.7.0 pass only the changed keys.
		const locks = lockKeys ? ownKeys(lockKeys) : changed;
		if (changed.length || locks.length) handler(changed, locks);
	});
	return () => Hooks.off(hook, id);
}
