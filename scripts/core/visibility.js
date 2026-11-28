/**
 * The show/hide keybinding: hide the HUD while it is shown, otherwise bring it back. A HUD hidden this way
 * stays hidden until the keybinding is pressed again or a token is selected.
 */
export function toggleHudVisibility(hud, disabled) {
	if (disabled) return;
	if (hud.isHiddenByUser) hud.showByUser();
	else if (hud.currentActor) hud.hideByUser();
	else hud.refresh();
}
