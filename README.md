# Swatch Hub 2

A console-style Home menu and game launcher for Windows, built on its own engine: [Swatch Hub 2 engine](https://github.com/Sxvyn/swatch-hub-2-engine), a fork of [Lichii](https://github.com/zortos293/Eglantine). Big game tiles, a dock of round buttons, controller support, and a Home button that pops up over your game.

![Home screen](docs/home.png)

## Features
- **Reads your Lichii library automatically.** Game folders come from Lichii's own settings, and games you add show up live with a NEW badge.
- **See-through Home overlay.** While you play, press Home and the menu floats over your paused game (dimmed in the background, like Steam, PS5 or Switch). Resume, close the game, or start something else.
- **Made for controllers.** Use the D-pad or stick, A/B, and Options, or a keyboard and mouse.
- **Box art and backgrounds.** Covers come from your game folders or you choose them per game; the selected game's art fills the background.
- **Extras:** All Software grid, recently played order, dark/light themes, menu sounds, background music, hide or rename games.

![Running game on Home](docs/running.png)

## How it fits together
- **Swatch Hub 2** (this repo) is the Home menu you see: tiles, dock, overlay, settings.
- **Swatch Hub 2 engine** runs the games. It is Lichii with a small bridge added, so the hub can pause, resume and close games cleanly and show each game's real title and icon. Stock Lichii still works too; the hub then falls back to freezing its process while Home is open.

## Install
1. Download `Swatch-Hub-2-<version>-win.zip` from [Releases](../../releases), unzip it anywhere and run `Swatch Hub 2.exe`. Get the engine zip from the [engine's releases](https://github.com/Sxvyn/swatch-hub-2-engine/releases) and unzip it too.
   Windows SmartScreen may warn because the app isn't signed: choose **More info → Run anyway**.
2. Open **Settings → Lichii → lichii.exe location** and pick the engine's `lichii.exe`.
3. That's it. The hub reads your game folders from `%APPDATA%\lichii\config\qt-config.ini`, the same list Lichii shows. You can add extra folders under **Settings → Game Library**.

![Settings](docs/settings.png)

## How games start
- **Through Lichii** (the default): the hub runs `lichii.exe -f -g "<game file>"` (-f = full screen). Change it under **Lichii launch arguments**. Tokens: `{path}` `{id}` `{name}` `{dir}`.
- **Directly**: the hub opens the game's .exe itself.

## Cover art
- Put `cover.png` or `cover.jpg` in a game's folder, and `background.jpg` if you want a full-screen backdrop.
- Or press **+ / X → Change cover art** on any tile.
- Portrait images around 2:3 (600×900, say) fit the tiles best.

## Home button (overlay)
While a game runs, the hub waits in the background. Bring up Home over the game with:
- the **Home** button on a Switch Pro (or similar) controller
- **hold Select + Start** on any controller (Xbox, PlayStation, etc.)
- the keyboard shortcut, **Ctrl+Shift+H** by default (change it in Settings → System)

The game pauses and stays visible, dimmed, behind Home, so your controller only moves the menu. Your game is the first tile, marked Running. **A** resumes it, and **+ / X → Close software** quits it. Starting a different game asks to close the current one first. Press Home again to jump straight back in.

If Home doesn't appear over the game, set Lichii's full screen mode to **Borderless** (Graphics settings). Pausing can be turned off in **Settings → System → Home button**. While you play, the hub waits in the system tray.

## Controls
| | Controller | Keyboard |
|---|---|---|
| Move | D-pad / left stick | Arrows / WASD |
| Start / OK | A (bottom button) | Enter |
| Back | B | Esc |
| Options | Start / Menu | X |
| Home over a game | Home, or hold Select + Start | Ctrl+Shift+H |
| Back to the game | Home, or A on the Running tile | Home key |
| Jump 4 tiles | LB / RB | |
| Full screen | View / Select | F11 |

Your settings are saved in `%APPDATA%\Lichii Hub\config.json`.

## Build from source
```
npm install
npm start          # run from source
npm run dist       # build dist/Swatch Hub 2-<version>-win.zip
```
The UI lives in `renderer/` (index.html, style.css, app.js). The Lichii connection logic is in `lichii.js`.

## License
MIT. Swatch Hub 2 is a fan-made launcher. It isn't affiliated with or endorsed by Nintendo, Swatch or the Lichii project. The engine is GPL-3.0-or-later, like Lichii. All icons and artwork in this repo are original.
