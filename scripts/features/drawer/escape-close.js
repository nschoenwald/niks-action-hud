/**
 * Escape closes an open drawer. It runs before core's own Escape handling ("dismiss"), so it steps aside
 * whenever core has something of its own to close first (main menu, context menu, an open window); with
 * nothing else open it closes the drawer instead of releasing the controlled tokens.
 */

import { hudStore } from "../../core/store.js";

/** Whether a window core's Escape would close is open (same rules as ClientKeybindings#closeApplications). */
function windowOpen() {
	if (Object.keys(ui.windows ?? {}).length) return true;
	const CameraPopout = foundry.applications.apps?.av?.CameraPopout;
	for (const app of foundry.applications.instances.values()) {
		if (!app.rendered || !app.hasFrame) continue;
		if (CameraPopout && app instanceof CameraPopout) continue;
		if (app.window?.windowId === app.id) continue;
		if (app.element?.ownerDocument?.defaultView !== window) continue;
		return true;
	}
	return false;
}

/** Keybinding handler: close the drawer when that is the only thing Escape should dismiss. */
export function closeDrawerOnEscape(hud) {
	if (!hudStore.get().drawer) return false;
	if (ui.menu?.rendered || ui.context?.element || windowOpen()) return false;
	hud.closeDrawer();
	return true;
}
