# Nik's Action HUD

[![Foundry VTT](https://img.shields.io/badge/Foundry%20VTT-14.371%2B-orange.svg)](https://foundryvtt.com)
[![DnD5e System](https://img.shields.io/badge/DnD5e-6.1.2%E2%80%936.1.x-blue.svg)](https://github.com/foundryvtt/dnd5e)
[![Shadowdark System](https://img.shields.io/badge/Shadowdark-4.0.6%E2%80%934.1.x-purple.svg)](https://github.com/Muttley/foundryvtt-shadowdark)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Latest Release](https://img.shields.io/github/v/release/nschoenwald/niks-action-hud?color=purple)](https://github.com/nschoenwald/niks-action-hud/releases/latest)
[![Latest Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-action-hud/latest/module.zip?label=latest%20downloads)](https://github.com/nschoenwald/niks-action-hud/releases/latest)
[![Total Downloads](https://img.shields.io/github/downloads/nschoenwald/niks-action-hud/module.zip?label=total%20downloads)](https://github.com/nschoenwald/niks-action-hud/releases)

An on-screen action bar for **D&D 5e** and **Shadowdark** in **Foundry VTT v14**. Your attacks, spells, features, items and rolls are one click away, with no character sheet needed.

<img width="1106" height="498" alt="image" src="https://github.com/user-attachments/assets/b4dc233b-0e22-4fea-b1f2-d0c907b91490" />

<img width="697" height="365" alt="image" src="https://github.com/user-attachments/assets/5ffd1d35-3803-4f53-94b9-a1f8ceb67dfb" />

<img width="2212" height="1186" alt="SCR-20261025-tujr" src="https://github.com/user-attachments/assets/0d616d2e-e3d8-4c0e-96d1-4043bee92948" />

---

## ✨ Features

- **Everything in one place**: Attacks, spells, features, inventory, ability checks, saves, skills and rests, sorted into tabs.
- **Follows your selection**: Shows the selected token's actions. With nothing selected, it shows your own character.
- **See more at once**: Buttons at the top of each menu switch between three sizes: **compact rows** (the default: name and most important detail; D&D 5e spells only show their concentration and ritual tags), **full rows** with all details, and **icons only**. Long lists use two columns when there is room, with the sections below each other, and tabs are left out when all entries fit. Your choice is saved with your user in each world, so it follows you to other browsers and computers. Stars for favorites and buttons for equipping or ammunition are in the two row views.
- **Search**: Type in any menu to search all of a character's actions at once.
- **Favorites**: Hover any entry and click its star to pin it next to the HUD for one-click use (favorites always show their star), or use the **+** slot to pick from a searchable list (arrow keys and <kbd>Enter</kbd> work there too). NPCs can get their attacks and spells pinned automatically. Copies of the same unlinked NPC share one favorites list; a copy that no longer has an item just doesn't show its pin.
- **Menus stay open while you target**: Clicking a token on the canvas (for example to target it with a smart-target module) keeps the open menu open. Clicking empty canvas or elsewhere closes it.
- **Out of the way while targeting**: The HUD and its menus hide while you place a spell template or pick a teleport destination (Automated Animations' teleport, also with the teleport UI of Nik's Foundry Tweaks or older versions of Nik's DnD5e Tweaks), and come back when you're done or cancel.
- **Hover cards**: Hover an entry to see its details. In D&D 5e, reactions and timed bonus actions (such as *Shield* or the smite spells) show their trigger under the activation. A card stays open while the character changes (damage, effects, someone else's turn) and only closes when its entry goes away or the HUD shows someone else. Cards open on the side the HUD unfolds towards (away from the dock), and tooltips of links inside a card (for example D&D 5e rule or item links) open further in the same direction, past the card's edge.
- **Move and resize**: Drag the HUD anywhere and resize it from the corner (double-click the corner to reset). Each player's layout is remembered per browser.
- **Fits any screen**: The HUD follows Foundry's **Interface Scale** and, with **Scale with Window Size** (HUD settings, Display, on by default), grows on large windows and shrinks on small ones. It always stays inside the window and shrinks to fit when it would be taller than the screen. Hover cards are sized along with the HUD.
- **Quick shortcuts**:
  - Right-click an entry to open its sheet.
  - <kbd>Ctrl</kbd>/<kbd>Cmd</kbd> + right-click to use it right away.
  - Click the portrait to open the character sheet; double-click it to jump to the token.
  - <kbd>Esc</kbd> closes the open menu (in the search field it first clears the search). Open windows and Foundry's own menus still close first.
- **End your turn**: On your turn in combat, an **End Turn** button appears on the HUD.
  - With [Nik's DnD5e Tweaks](https://github.com/nschoenwald/niks-dnd5e-tweaks) legendary action placeholders, creatures with legendary actions get a **Pass Legendary** button during a placeholder turn.
- **Show or hide**: Press <kbd>Shift</kbd>+<kbd>H</kbd> (you can change this in Configure Controls) or use **Hide HUD** in the portrait's right-click menu. The HUD stays hidden, also through turn changes, until you press the key again or select a token.
- **Minimize**: Turn on **Minimize Button** in the HUD settings (Display) to get a button on the name row that shrinks the HUD down to the name and portrait. The End Turn button stays usable while minimized.
- **Make it yours**:
  - 13 themes (12 dark and the light, Greek-inspired Thairesia) and different button shapes.
  - Rename, reorder and re-icon the menu buttons.
  - Hide menus a character doesn't use.
  - Export your configuration to a file and import it in another world. Files are checked on import: values the HUD can't use are corrected or left out and named in a message.
  - If you use [Carolingian UI](https://foundryvtt.com/packages/crlngn-ui), a matching theme is available.

---

## 🎲 Game Systems

- **D&D 5e (6.1.2 to 6.1.x)**:
  - Features are sorted by when you use them (Action, Bonus Action, Reaction…).
  - Monsters get a Legendary menu with their legendary, mythic and lair actions, followed by their legendary resistances, each group sorted alphabetically. These are not repeated in the Features or Attacks menus. Actions that cast a spell are listed once, under the action's name, with the spell's damage and range.
  - The Attacks menu lists equipped weapons, followed by cantrips that deal damage (by attack roll or saving throw).
  - Spells are grouped by level: cantrips first (including Pact Magic cantrips), then Pact Magic, then levels 1 to 9, with spells from items last. Each level shows its spell slots as circles below its tab and next to its heading: filled for used slots, empty for unused ones (hover for the exact count). If the level tabs don't all fit, the tab column scrolls. An eye button in the Spells menu also shows spells you haven't prepared (off by default, remembered per player). Spells a monster casts through its Spellcasting feature are listed by level like regular spells.
  - Items are split into Weapons, Armor, Gear, Tools, Consumables and Other.
  - Ammunition shows a warning when it runs low.
- **Shadowdark (4.0.6 – 4.1.x)**:
  - Attacks, spells, wands, scrolls, light sources and luck are all supported.
  - Hold a key while clicking a roll to skip the roll prompt: **Shift** for advantage, **Alt/Option** for normal, **Ctrl/Cmd** for disadvantage.
- **Other systems**: Not supported. The module does nothing there.

---

## ⚙️ For GMs

- **Who can change what**: Players can always change their own settings. Only users allowed to change world settings in Foundry can change the shared ones, such as the menu layout and backups.
- **Settings Locks**: With [Nik's Settings Locks](https://github.com/nschoenwald/niks-settings-locks) installed, lock managers can lock any player setting right from the HUD's settings window. Click the lock icon next to a setting to go through **Suggested value**, **Locked for players** and **Locked for everyone**; right-click goes the other way. Locking uses your current value, and switching between lock types keeps the locked value. Everyone Nik's Settings Locks counts as a lock manager can do this, including Trusted Players while a GM is connected. An open settings window shows lock changes right away, also those made by someone else (needs Nik's Settings Locks 14.7.0 or newer).

---

## 🌐 Languages

🇬🇧 English · 🇩🇪 Deutsch · 🇫🇷 Français (thanks Kameleau) · 🇮🇹 Italiano (thanks [@GregoryWarn](https://github.com/GregoryWarn)) · 🇧🇷 Português (Brasil) (thanks [@RichardFontoura](https://github.com/RichardFontoura))

Translations into other languages by native speakers are welcome as an issue or pull request.

---

## 📦 Installation

This module isn't in Foundry's package browser. To install it, open **Add-on Modules** on Foundry's setup screen, click **Install Module**, paste this URL into **Manifest URL** and click **Install**:

```
https://github.com/nschoenwald/niks-action-hud/releases/latest/download/module.json
```

Requires **Foundry VTT 14.371** or later (V14) with **D&D 5e 6.1.2** or later, up to 6.1.x, or **Shadowdark 4.0.6** or later, up to 4.1.x.

---

## Modules by Nik

All modules by Nik, with what they do: **[nschoenwald.github.io](https://nschoenwald.github.io/)**

---

## 📜 License

MIT License. See [LICENSE.md](LICENSE.md).

Includes the **RPG Awesome** icon font, **IBM Plex** and other free web fonts, each under its own open license (see [licenses/](licenses/)). Not affiliated with Foundry Gaming LLC, the D&D 5e system or Shadowdark RPG.
