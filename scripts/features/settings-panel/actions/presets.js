/**
 * Backup and reset tab actions: export / import the whole configuration as one JSON file, and reset to defaults.
 */

import { clearDefaultLabels } from "../../../core/category-labels.js";
import { SETTING_SCHEMA } from "../../../core/setting-schema.js";
import { text } from "../../../core/text.js";
import { readImportedConfig } from "../import-config.js";
import { storeConfig } from "../option-storage.js";
import { pullForm, requireSettingsPermission } from "./shared.js";

const localize = (key, fallback) => game.i18n.localize(key) || fallback;

/** Download the configuration as shown in the panel (including edits that are not saved yet). */
function downloadConfig(app) {
	pullForm(app);
	foundry.utils.saveDataToFile(JSON.stringify(app.draft.toProfile(), null, 2), "application/json", `niks-action-hud-config-${Date.now()}.json`);
}

export const onExportConfig = (app) => downloadConfig(app);

/** Let the user choose one local file; resolves to the file, or nothing when the choice is cancelled. */
function pickFile(accept) {
	const picker = Object.assign(document.createElement("input"), { type: "file", accept });
	return new Promise((resolve) => {
		picker.addEventListener("change", () => resolve(picker.files?.[0]), { once: true });
		picker.addEventListener("cancel", () => resolve(undefined), { once: true });
		picker.click();
	});
}

/** What the panel calls the part of the configuration stored under `key`. */
function partName(key) {
	if (key === "layoutCategories") return text("NAH.Panel.Menu.Categories", "Categories");
	if (key === "dockPosition") return text("NAH.Config.DockPosition", "HUD position");
	const label = SETTING_SCHEMA.find((spec) => spec.key === key)?.label;
	return label ? text(`NAH.Settings.${label}.Name`, key) : key;
}

/** The checked contents of a configuration file (see import-config.js), or null when it is none. */
async function readConfigFile(file) {
	const provider = window.NikHUD?.provider;
	try {
		const imported = readImportedConfig(JSON.parse(await file.text()), (sectionId) => Boolean(provider?.sectionLabel?.(sectionId)));
		const categories = imported?.config.layoutCategories;
		if (categories) imported.config.layoutCategories = await clearDefaultLabels(categories, (sectionId) => provider?.sectionLabelKey?.(sectionId) ?? "");
		return imported;
	} catch (err) {
		console.error("Nik's Action HUD | Import error:", err);
		return null;
	}
}

/** Load a JSON file into the draft; nothing is applied until the panel is saved. */
export async function onImportConfig(app) {
	if (!requireSettingsPermission()) return;

	const file = await pickFile(".json");
	if (!file) return;
	const imported = await readConfigFile(file);
	if (!imported) {
		ui.notifications.error(text("NAH.Config.ImportInvalid", "This file is not an Action HUD configuration. Nothing was imported."));
		return;
	}
	app.draft.load(imported.config);
	if (imported.rejected.length) {
		const parts = imported.rejected.map(partName).join(", ");
		console.warn("Nik's Action HUD | Import: unusable values for", imported.rejected);
		ui.notifications.warn(text("NAH.Config.ImportPartial", "Configuration imported, but these parts had invalid values that were corrected or left out: {parts}. Check them, then save.", { parts }));
	} else {
		ui.notifications.info(localize("NAH.Config.ImportDone", "Configuration imported. Save to apply it."));
	}
	await app.render();
}

export async function onReset(app) {
	if (!requireSettingsPermission()) return;

	const choice = await foundry.applications.api.DialogV2.wait({
		window: { title: localize("NAH.Config.ResetConfirmTitle", "Reset Configuration") },
		content: `<p>${localize("NAH.Config.ResetConfirmAll", "Reset every setting to its default? This cannot be undone.")}</p>`,
		modal: true,
		rejectClose: false,
		buttons: [
			{ action: "export", label: localize("NAH.Config.ResetExportFirst", "Export, then reset"), icon: "fa-solid fa-download", default: true },
			{ action: "reset", label: localize("NAH.Config.ResetOnly", "Reset without export"), icon: "fa-solid fa-rotate-left" },
			{ action: "cancel", label: localize("Cancel", "Cancel"), icon: "fa-solid fa-xmark" },
		],
	});
	if (choice !== "export" && choice !== "reset") return;
	if (choice === "export") downloadConfig(app);

	app.draft.resetToDefaults();

	// The reset is persisted immediately.
	await storeConfig(app.draft.toProfile(), { world: true });

	ui.notifications.info(localize("NAH.Config.ResetSuccess", "Configuration restored to defaults."));
	window.NikHUD.shell.refresh();
	app.draft.clearBaseline();
	await app.render();
}
