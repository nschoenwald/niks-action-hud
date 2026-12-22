/**
 * Footer actions: save the draft.
 */

import { storeConfig } from "../option-storage.js";
import { pullForm } from "./shared.js";

export async function onSave(app) {
	const canConfigure = Boolean(game.user.can("SETTINGS_MODIFY") || game.user.isGM);
	app.isSaving = true;
	try {
		pullForm(app);
		// Everyone may save their own settings; world-level ones only users who may configure.
		await storeConfig(app.draft.toProfile(), { world: canConfigure });

		const savedKey = canConfigure ? "NAH.Config.Saved" : "NAH.Config.SavedClientOnly";
		ui.notifications.info(game.i18n.localize(savedKey));
		window.NikHUD.shell.refresh();
		await app.close();
	} catch (err) {
		console.error("Nik's Action HUD | Error saving configuration:", err);
		ui.notifications.error("Failed to save configuration.");
	} finally {
		app.isSaving = false;
	}
}
