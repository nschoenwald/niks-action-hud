# Changelog

All notable changes to **Nik's Action HUD (`niks-action-hud`)** are documented in this file.

## [14.25.4] - 2027-01-01
### Changed
- **Sections below each other**: In compact menus with two columns, the sections (such as spell levels) are now always listed from top to bottom, each with its entries side by side below its heading. Before, the list ran down the left column and continued in the right one. Menus can get a bit taller for this.

## [14.25.3] - 2027-01-01
### Changed
- **Stars on favorites**: Actions you have added to your favorites now always show their star in the menus, without a circle around it so the list stays calm. On all other actions, the star still only appears when you hover the row.

## [14.25.2] - 2027-01-01
### Changed
- **Compact spell rows (D&D 5e)**: In the Spells menu, compact rows now only show the C (concentration) and R (ritual) tags and any limited uses, so the list is easier to read. Damage, range and the other details are in the hover card and in full rows. Cantrips in the Attacks menu still show their damage and attack bonus.
- **Star for favorites**: The star now has a fixed place at the right edge of each row. Long names in compact rows may be cut off a little earlier.

### Fixed
- **Buttons no longer move away**: Hovering a row no longer shifts its buttons and details to the side. Before, a click on **Equip** could hit the star and favorite the item instead. The star also no longer stays visible after you clicked something in a row.

## [14.25.1] - 2027-01-01
### Added
- **Cantrips in the Attacks menu (D&D 5e)**: Cantrips that deal damage, such as *Fire Bolt* or *Toll the Dead*, are now listed in the Attacks menu below the weapons, with their damage and attack bonus. They are still in the Spells menu too.

### Fixed
- **Disable HUD**: When one user turns the HUD off in the settings, it no longer disappears for everyone else.

## [14.25.0] - 2027-01-01
### Added
- **See more at once**: Menus now show their entries as compact rows, in two columns when the list is long. Each row has the name and the most important detail, such as damage or range. When everything fits, the level or category tabs are left out, so a whole spell list can be in view without scrolling.
- **Three sizes**: The new buttons at the top of each menu switch between full rows with all details (as before), compact rows, and icons only. Your choice is saved with your user in each world, so it follows you to other browsers and computers. It is also in the HUD settings under Display (**Menu Entries**), where it can be locked with Nik's Settings Locks.

### Changed
- **Compact rows are the new default**: Pick full rows to get the previous look back. Long lists then use two columns too.
- **Menu position**: Menus now keep clear of the favorites and become narrower instead of leaving the screen when there is little room.

### Fixed
- **Equipped items (D&D 5e)**: The button on equipped items is highlighted again, so you can see at a glance what is equipped.

## [14.24.3] - 2026-12-22
### Fixed
- **Deleted items**: An item that is deleted now disappears from the open menu and the favorites right away, for everyone.
- **Broken items**: One item with faulty data no longer keeps the whole HUD from updating. It is listed with just its name, and everything else works as usual.
- **Theme**: The theme you picked no longer switches back to the system's default theme after saving and reloading (Shadowdark, or with Carolingian UI).
- **Font**: Going back to the theme's own font now works right away.
- **HUD position**: Until someone moves the HUD, it now really finds its own place next to Foundry's interface. If you never moved it, it may sit somewhere else than before.
- **Menu names**: Menu buttons that were never renamed now show in each player's own language, instead of the language of the GM who first opened the world.
- **Search**: Letters and spaces typed while the HUD updates are no longer lost, and the results keep their scroll position.
- **Keyboard**: The arrow keys, <kbd>Enter</kbd>, <kbd>Space</kbd> and <kbd>Esc</kbd> in the favorites picker and the ammunition list no longer also move tokens, pause the game or open Foundry's menu.
- **Portrait**: A portrait that can't be loaded is replaced by the default image again.
- **Unidentified items (D&D 5e)**: Hover cards no longer show players the true description, properties or charges of an item they haven't identified.
- **Weapons (Shadowdark)**: Attack bonus and damage now match what the system rolls, including bonuses from talents and magic weapons. Strength and Dexterity are no longer added to the damage shown.
- **Shadowdark**: Coins add up correctly (copper included), potions and items with a quantity of 0 show 0 instead of 1, and a favorite of a wand's spell disappears when the wand no longer holds that spell.
- **Hover card hints (Shadowdark)**: Entries that open an item's sheet now say so. Clicking armor or a shield puts it on or takes it off, as its card already said.
- **Icon picker**: Emoji now have English names. The previous search words still work.

### Changed
- **Importing settings**: Files are now checked before they are imported. A file that isn't an Action HUD configuration is refused, and values that can't be used are corrected or left out, with a message that names them.
- **Foundry 14**: The portrait's right-click menu no longer causes a deprecation warning.

## [14.24.2] - 2026-12-21
### Fixed
- **Hover cards (D&D 5e)**: The saving throw now names the ability the target saves with. Spells like *Toll the Dead* showed "DC 15 Intelligence" (the caster's spellcasting ability) instead of "DC 15 Wisdom".

### Changed
- **Requirements**: Now requires Foundry VTT 14.371 and D&D 5e 6.1.2 or newer.

## [14.24.1] - 2026-12-03
### Fixed
- **Hover cards**: When the details block ends with a single entry on its own row (for example Duration on *Moonbeam*), that entry now uses the full width of the card instead of only the left half, so it wraps less.

## [14.24.0] - 2026-12-03
### Added
- **Hover cards show triggers (D&D 5e)**: Reactions and timed bonus actions now show when you can use them under their activation, for example "When you are hit by an attack roll or targeted by the Magic Missile spell" for *Shield* or "Immediately after hitting a target with a Melee weapon or an Unarmed Strike" for the smite spells. The text is the trigger set on the item, the same one the item sheet and chat card show.

## [14.23.11] - 2026-11-30
### Changed
- **Foundry 14.371**: Verified with Foundry 14.371. Nothing else changes.

## [14.23.10] - 2026-11-28
### Fixed
- **Settings Locks**: The lock icons in the HUD's settings window work with the current Nik's Settings Locks again:
  - Their tooltips show readable text instead of raw text keys like "NSL.Tooltip.Hard".
  - Settings **Locked for players** show their lock and can no longer be changed by players. Clicking the icon goes through all three lock types (Suggested value, Locked for players, Locked for everyone) instead of removing a "Locked for players" lock.
  - Users with the "Modify Configuration Settings" permission count as lock managers when Nik's Settings Locks allows it, and Trusted Players who manage locks can now save them (a GM has to be connected).
  - Switching to **Locked for everyone** puts the locked value on your own client right away.
  - Switching between lock types keeps the locked value, like in Nik's Settings Locks.
  - A suggested value that was removed and set again now reaches players again.
  - With Nik's Settings Locks 14.7.0 or newer, the HUD's settings window uses its official interface for locks, and an open settings window follows lock changes right away, including ones made by someone else.

## [14.23.9] - 2026-11-28
### Added
- **Escape closes menus**: <kbd>Esc</kbd> now closes the open menu. In the search field it clears the search first, then closes the menu. Open windows and Foundry's own menus still close first, and selected tokens are no longer released when <kbd>Esc</kbd> only closed a menu.
- **Favorites picker**: The arrow keys move through the list of the **+** slot.

### Changed
- **Ammunition menu**: The ammunition picker now matches the HUD's size, like the other HUD popups.
- **Hover cards**: Skill, ability, saving throw and tool cards no longer show English filler text like "Roll a Stealth check." when there is no rules text. The scale badge shown while resizing now shows just the percentage, so it reads the same in every language.

### Fixed
- **Hiding the HUD**: A HUD hidden with <kbd>Shift</kbd>+<kbd>H</kbd> or **Hide HUD** in the portrait menu now stays hidden until you press the key again or select a token. Before, it came back at the next turn change.
- **Hover cards**: A hover card no longer closes while you read it just because the character changed (damage, an effect, another combatant's turn). It now only closes when its entry goes away or the HUD shows someone else.
- **Favorites on unlinked NPCs**: Deleting an item from one copy of an unlinked NPC no longer removes that favorite from every other copy. Pinning on a copy now saves once instead of updating every copy on the scene, and placing several copies at once no longer fills their favorites several times over.
- **Favorites picker**: The picker closes when the HUD switches to another character, so a pick can't land on the wrong one.
- **Macros**: A pinned macro now receives the HUD character's token (the selected one, or one on the scene) instead of none for linked characters.
- **Favorite dialog**: Right-clicking a favorite that points into a compendium actor no longer fails.
- **Fonts**: Firefox no longer fills the browser console with "Glyph bbox was incorrect" font warnings, for example with the Frostborn theme. The bundled fonts look exactly the same as before.

## [14.23.8] - 2026-11-22
### Changed
- **French translation**: Submenu Open Direction: the French description now matches the English one (thanks Kameleau).

## [14.23.7] - 2026-11-21
### Changed
- **Performance**: The HUD's configuration is now reliably cached in worlds where its settings were never changed, so repaints do less work.

## [14.23.6] - 2026-11-17
### Changed
- **Menus stay open when you click tokens**: Clicking a token on the canvas no longer closes the open menu, so you can target with a smart-target module and then roll without reopening it. Clicking empty canvas still closes the menu as before.

## [14.23.5] - 2026-11-17
### Fixed
- **Spells**: The spell level tabs on the left of the Spells menu no longer get cut off when a caster has many spell levels. They keep their full size, and the tab column scrolls if it still doesn't fit (for example with a large UI scale).

## [14.23.4] - 2026-11-16
### Fixed
- **Spells**: Spells left behind by an item that has since been removed from the actor no longer show up in the spell list, so they don't appear twice. For example, a monster whose Protective Magic feature was replaced listed Shield and Counterspell both under "Items" and under Protective Magic. The D&D 5e character sheet hides these leftovers too.

## [14.23.3] - 2026-11-12
### Changed
- **Shadowdark 4.1**: The HUD now officially supports Shadowdark 4.1, so Foundry no longer marks it as incompatible on that version. Shadowdark 4.0.6 and later 4.0 releases still work. Attacks, spells, scrolls, wands, potions, abilities, luck and light sources work as before. Shadowdark now blocks casting a spell meant for a different alignment, and that applies when casting from the HUD too.

### Fixed
- **Portrait menu**: Right-clicking the HUD portrait no longer writes a compatibility warning to the browser console on Foundry V14. The menu itself works exactly as before.

## [14.23.2] - 2026-11-12
### Changed
- **D&D 5e 6.1**: The HUD now officially supports D&D 5e 6.1, so Foundry no longer marks it as unverified on that version. D&D 5e 6.0.6 and later 6.0 releases still work.

## [14.23.1] - 2026-11-09
### Changed
- **Spell slot circles**: Used spell slots are now the filled circles and unused ones the empty circles, like ticking off boxes on a paper character sheet.

## [14.23.0] - 2026-11-09
### Changed
- **Spell slots at a glance**: The Spells menu now shows your remaining spell slots as filled and empty circles instead of numbers like "(2/3)". They appear below each spell level tab and next to each level heading in the "All" view, for regular spell slots and Pact Magic alike. Hover over them to see the exact count.

## [14.22.0] - 2026-11-09
### Changed
- **Empty menus and searches**: The "Empty" and "No matching actions found." notes now follow the HUD theme's text colors, so they stay readable in light and dark themes.
- **Under the hood**: General code cleanup and small performance improvements, mainly in the settings window, the icon picker and the HUD menus. Nothing changes in how the HUD works.

## [14.21.1] - 2026-11-09
### Changed
- **Submenu Open Direction**: The setting's description now explains the Automatic option more clearly.

## [14.21.0] - 2026-11-09
### Added
- **French translation**: The module is now available in French, reviewed by Kameleau. Thank you!

## [14.20.5] - 2026-11-08
### Changed
- **Legendary menu**: Within each group (legendary actions, mythic actions, lair actions, legendary resistances), entries are now sorted alphabetically.

## [14.20.4] - 2026-11-07
### Fixed
- **Out of the way while targeting**: Hiding the HUD during template placement now goes through libWrapper when it is installed, so it works alongside other modules that change template placement, and libWrapper no longer flags this module.

## [14.20.3] - 2026-11-06
### Changed
- **Out of the way while targeting**: The HUD also hides while you pick a teleport destination with the teleport UI of Nik's Foundry Tweaks, where that feature moved from Nik's DnD5e Tweaks 14.70.0 on. Older versions of Nik's DnD5e Tweaks keep working too.

## [14.20.2] - 2026-11-04
### Removed
- Removed the French, Spanish, Japanese, Polish and Czech translations. They were machine-translated and never checked by a native speaker. Players who use Foundry in one of these languages now see this module in English. Translations by native speakers are welcome as an issue or pull request.

## [14.20.1] - 2026-11-02
### Changed
- **Hover Card Tooltips**:
  - Tooltips of links inside a hover card (D&D 5e rules, items, spells…) now open in the same direction as the HUD: with the HUD on the left of the screen, they appear to the right of the hover card instead of on top of it or back over the HUD. They switch sides only when there is no room.

## [14.20.0] - 2026-11-02
### Added
- New translations: Japanese, Polish and Czech. The module is now available in nine languages.

## [14.19.12] - 2026-10-29
### Added
- **HUD Hides While Targeting**:
  - The HUD, its menus and hover cards now disappear while you place a template (e.g. Fireball) or pick a teleport destination with Automated Animations (also with the teleport UI of Nik's DnD5e Tweaks). They come back as soon as you place it or cancel.

## [14.19.11] - 2026-10-29
### Added
- **Scale with Window Size**:
  - New option in the HUD settings (**Display** section), on by default. With it on, the HUD grows on large windows and shrinks on small ones, as before. Turn it off to keep the HUD the same size in any window.

### Changed
- **HUD Size**:
  - The HUD now follows Foundry's own **Interface Scale** setting (Configure Settings → User Interface).
  - Hover cards now grow and shrink with the HUD. **Tooltip text size** still adjusts their text on top of that.
  - At 100%, the HUD is now about 5% smaller than before. Drag the corner to make it bigger again if you liked the old size.

### Fixed
- **HUD Off Screen**:
  - The HUD no longer ends up partly off screen after the window gets smaller (for example moving from a big monitor to a laptop) or after you make it bigger. It goes back to its saved spot once there is room again.
  - When the HUD is taller than the window, it shrinks just enough to fit, instead of running off the screen.

## [14.19.10] - 2026-10-29
### Fixed
- **Spells Menu: Pact Cantrips**:
  - Cantrips from Pact Magic (e.g. a warlock's Eldritch Blast) are now listed under **Cantrips** instead of **Pact**.

## [14.19.9] - 2026-10-29
### Changed
- **Spells Menu Order**:
  - Pact Magic now comes right after Cantrips, before the level 1–9 tabs. The order is now Cantrips, Pact, levels 1–9, Innate, Items.

## [14.19.8] - 2026-10-28
### Improved
- **Damage with several types**:
  - Damage parts of different types are now joined with a plus (e.g. `2d8+8 slashing + 3d6 poison`) instead of a comma, in the menus and the hover card.

## [14.19.7] - 2026-10-27
### Fixed
- **Thairesia Theme: Contrast**:
  - The favorites bar's **+N** and **+** buttons were nearly invisible over the map. They now have their own white tile with dark text, and the **+N** popover matches the theme instead of following Foundry's dark mode.
  - The **End Turn** and **Pass Legendary** buttons now use white text on the blue, instead of black.
  - Softer grey text (search hint, greyed-out uses, menu tab icons, the close button) is darker and easier to read.
  - The half-proficiency icon, the concentration chip, the "Prepared" badge and the weapon mastery pill are darker.
  - The search field, the drawer's tab buttons and the **Equip** / **Unequip** buttons have clearer edges.

## [14.19.6] - 2026-10-27
### Improved
- **Thairesia Theme: Favorite Star**:
  - The favorite star is now a white disc with a blue star that fills blue on hover, so it stands out on the light rows.

## [14.19.5] - 2026-10-27
### Added
- **Minimize Button**:
  - New option in the HUD settings (**Display** section), off by default. It adds a small arrow button to the HUD's name row.
  - Click it to shrink the HUD down to the token's name and portrait. Click it again to bring the full HUD back.
  - While minimized, the portrait, dragging the HUD and the **End Turn** / **Pass Legendary** buttons still work.
  - The HUD stays minimized when you select other tokens, until you expand it again. This is remembered for each player.

## [14.19.4] - 2026-10-27
### Added
- **New Theme: Thairesia**:
  - A white marble and Aegean blue theme inspired by Greek temples, and the HUD's first light theme. It has a Greek-key band under each menu heading.
  - Comes with a new **Thairesia (Stepped Stele)** button shape, which you can also use with any other theme.
  - Thairesia looks the same whatever Foundry's light/dark settings are. All text, including damage, quantities and spell components, stays dark and readable on white.

### Fixed
- **Attacks Menu: Legendary Actions**:
  - Fixed weapons used as legendary, mythic or lair actions also showing up in the **Attacks** menu. They are now listed only in the **Legendary** menu.

## [14.19.3] - 2026-10-25
### Added
- **Nik's DnD5e Tweaks: Pass Legendary Action**:
  - During a legendary action placeholder turn from Nik's DnD5e Tweaks, the HUD of a creature with legendary actions shows a **Pass Legendary** button. Click it to skip the legendary action and continue to the next turn.
  - Shown to the GM and to players who own the creature. Players' clicks are handled by the GM's client, so a GM needs to be connected.

### Changed
- **Tooltip Text Size: Larger Default**:
  - Hover card text is larger by default. The new 100% matches the old 120%. If you had raised the size before, you may want to lower it again.
- **Turn Buttons: Title Case**:
  - The HUD's turn buttons now read **End Turn** and **Pass Legendary** (English), matching the menu buttons and Foundry's combat tracker.

## [14.19.2] - 2026-10-25
### Changed
- **Legendary Menu: All Monster Actions in One Place**:
  - Legendary actions, mythic actions, lair actions and Legendary Resistance are now listed only in the **Legendary** menu. They no longer also appear in the **Features** menu, so its "Monster" tab is gone.
  - The Legendary menu lists legendary actions first, then mythic actions, then lair actions, with Legendary Resistance at the bottom.
- **Spells Menu: NPC Spellcasting**:
  - Spells a monster casts through its **Spellcasting** feature (the usual setup for 2024 stat blocks) are now listed as regular spells under their level, instead of under **Items**. They are listed at the level the stat block casts them (e.g. *Command* as a level 2 spell). Uses such as 1/day still show on the spell.

### Fixed
- **Features Menu: Tab Names**:
  - Fixed some tabs showing lowercase names (e.g. "action", "special"). All tabs now use the system's capitalized names ("Action", "Special").

## [14.19.1] - 2026-10-25
### Fixed
- **Legendary Menu: Duplicate Spell Actions**:
  - Fixed legendary actions that cast a spell (such as a dragon's *Fiery Rays* or *Commanding Presence*) being listed twice, once as the action and once as the spell. Only the action is listed now. The spell is still in the Spells menu.
- **NPC Auto-Pins: Duplicate Spell Actions**:
  - Actions that cast a single spell are now pinned as the action itself, instead of as a separate copy of the spell.

### Improved
- **Legendary & Features Menus: Spell Damage and Range**:
  - Actions that cast a single spell now show that spell's damage and range (e.g. *Fiery Rays*: 2d6 fire · 120 ft) instead of "Self".

## [14.19.0] - 2026-10-25

Testing version of Nik's Action HUD v2
