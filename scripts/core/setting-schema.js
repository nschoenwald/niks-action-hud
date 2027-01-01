/**
 * The one table describing every profile option the HUD exposes.
 *
 * Other modules derive what they need from it: app/settings.js registers the options that are Foundry
 * settings, core/options.js reads any option from where it is stored, settings-panel/option-schema.js
 * builds the draft field lists, settings-panel/settings-sync.js moves values between the panel and the
 * registered settings, and the panel's lock icons come from `lock`.
 *
 * An option is stored in one place only: in its own Foundry setting when `registered` is set, in the
 * world profile (core/profile.js) otherwise.
 *
 *   key       the registered setting key, or the flat profile key
 *   type      "boolean" | "number" | "string"
 *   group     "appearance" or "behavior" (which panel list the option belongs to)
 *   scope     "client" (kept in the browser), "user" (kept per user on the server) or "world" (GM-managed)
 *   registered  a Foundry setting of its own, named NAH.Settings.<label>
 *   label     i18n stem: NAH.Settings.<label>.Name / .Hint / .<choice leaf> (also used by the panel)
 *   lock      the settings-locks module may lock it
 *   refresh   repaint the HUD when it changes
 *   system    only offered for this game system
 *   choices   { value: i18nLeaf } for select options;  range: { min, max, step }
 */

import { getDefaultTheme } from "./themes.js";

/** Actor types the HUD never shows unless the GM changes the list. */
export const DEFAULT_HIDDEN_ACTOR_TYPES = "encounter,group,vehicle";

const option = (key, type, fallback, group, extra = {}) => ({ key, type, default: fallback, group, ...extra });

const client = (extra) => ({ registered: true, scope: "client", refresh: true, ...extra });
const perUser = (extra) => ({ registered: true, scope: "user", refresh: true, ...extra });
const world = (extra) => ({ registered: true, scope: "world", ...extra });

export const SETTING_SCHEMA = Object.freeze([
	// Look
	option("theme", "string", getDefaultTheme, "appearance", { scope: "world" }),
	option("fontFamily", "string", "", "appearance", { scope: "world", label: "FontFamily" }),
	option("portraitSource", "string", "token", "appearance", { scope: "world", label: "PortraitSource", choices: { portrait: "Portrait", token: "Token" } }),
	option("buttonShape", "string", "", "appearance", { scope: "world", label: "ButtonShape" }),
	option("hudOpacity", "number", 100, "appearance", client({ label: "HudOpacity", lock: true, range: { min: 30, max: 100, step: 5 } })),
	option("tooltipScale", "number", 100, "appearance", client({ label: "TooltipScale", lock: true, range: { min: 75, max: 150, step: 5 } })),

	// Behavior
	option("hudEnabled", "boolean", true, "behavior"),
	option("hideForGm", "boolean", false, "behavior"),
	option("hiddenActorTypes", "string", DEFAULT_HIDDEN_ACTOR_TYPES, "behavior"),
	option("closeDrawerOnUse", "boolean", false, "behavior", client({ label: "CloseDrawerOnUse", lock: true, refresh: false })),
	option("hideEmptyDrawers", "boolean", true, "behavior", client({ label: "HideEmptyDrawers", lock: true })),
	option("fadeWhenIdle", "boolean", true, "behavior", client({ label: "InterfaceFading", lock: true })),
	option("drawerSide", "string", "auto", "behavior", client({ label: "SubmenuSide", lock: true, choices: { auto: "Auto", left: "Left", right: "Right" } })),
	option("menuDensity", "string", "compact", "behavior", perUser({ label: "MenuDensity", lock: true, choices: { full: "Full", compact: "Compact", icons: "Icons" } })),
	option("favoritesLayout", "string", "rail", "behavior", client({ label: "FavoritesLayout", lock: true, choices: { rail: "Rail", top: "Top" } })),
	option("minimizeButton", "boolean", false, "behavior", client({ label: "MinimizeButton", lock: true })),
	option("scaleWithWindow", "boolean", true, "behavior", client({ label: "ScaleWithWindow", lock: true })),
	option("combatTurnAlert", "boolean", true, "behavior", client({ label: "CombatTurnAlert", lock: true, refresh: false })),
	option("combatTurnSound", "boolean", false, "behavior", client({ label: "CombatTurnSound", lock: true, refresh: false })),
	option("combatTurnNpc", "boolean", false, "behavior", client({ label: "CombatTurnNpc", lock: true, refresh: false, gmOnly: true })),
	option("autoFavoriteNpcActions", "boolean", true, "behavior", world({ label: "AutoFavoriteNpc" })),
	option("autoFavoriteNpcMax", "number", 6, "behavior", world({ label: "AutoFavoriteNpcMax", range: { min: 1, max: 20, step: 1 } })),
	option("autoFavoriteNpcAttacks", "boolean", true, "behavior", world({ label: "AutoFavoriteNpcAttacks" })),

	// D&D 5e
	option("dnd5eGroupByActivation", "boolean", true, "behavior", { scope: "world", label: "GroupByActivation" }),
	option("dnd5eShowToolChecks", "boolean", true, "behavior", client({ label: "ToolChecks", lock: true, system: "dnd5e" })),
	option("dnd5eAbilityOrder", "string", "savesSkillsChecks", "behavior", client({ label: "AbilityOrder", lock: true, system: "dnd5e", choices: { savesSkillsChecks: "SavesSkillsChecks", checksSavesSkills: "ChecksSavesSkills", skillsSavesChecks: "SkillsSavesChecks" } })),
	option("dnd5eShowUnpreparedRituals", "boolean", true, "behavior", client({ label: "WizardRituals", lock: true, system: "dnd5e" })),
	option("dnd5eDamageTypeDisplay", "string", "icons", "behavior", client({ label: "DamageTypeDisplay", lock: true, system: "dnd5e", choices: { icons: "Icons", both: "Both", text: "Text" } })),
]);

/** Options stored in a Foundry setting of their own. */
export const REGISTERED_OPTIONS = SETTING_SCHEMA.filter((spec) => spec.registered);

/** Option keys the settings-locks module may lock. */
export const LOCKABLE_KEYS = SETTING_SCHEMA.filter((spec) => spec.lock).map((spec) => spec.key);

/** Default of an option (some are computed when read). */
export const defaultOf = (spec) => (typeof spec.default === "function" ? spec.default() : spec.default);
