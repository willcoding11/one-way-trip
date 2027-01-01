# One Way Trip

You are the missile. Two campaigns of routes, one tank at the end of each.

A fan-made free game inspired by [Dumbfire](https://store.steampowered.com/app/4944600) by TitanGameDev; not affiliated with it.

Play: https://willcoding11.github.io/one-way-trip/

Android app: [OneWayTrip.apk](https://github.com/willcoding11/one-way-trip/releases/latest/download/OneWayTrip.apk)

| | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Nose left, right | arrow keys, or A and D | left thumb | left stick |
| Nose up, down | arrow down, up, or S and W | left thumb, down is up | left stick |
| Burn | Space | Go | A or right trigger |
| Emote | E: the last one, hold for the ring and pick with WASD | Emote: the same, slide to pick | Y |
| Restart | R | Restart | Back |
| Pause | Esc or P | Pause | Start |

There is one motor, and it pushes where the nose points. Nothing else slows you
down, holds you up or turns you: tap the burn, and burn against your own drift to
turn or stop. "Invert up and down" in the settings turns the stick round. The mouse
only looks around a little and is never needed. With "Auto restart" in the settings a
route starts again from its beginning after every crash, not from the last checkpoint.
Progress is kept in the browser.

## Style

Flips pay by kind, and every further turn in one go pays more than the last: back 60,
182, 348, front 70, 212, 406, side 80, 243, 464. Corkscrews, reversals, flying backwards
or sideways, long glides, late saves and close passes count too. Different tricks
within three seconds of each other multiply, up to x3; a crash ends the combo. The
same trick pays less each time in one run. `node tools/tricks.mjs` flies each once.

## Freestyle

Open maps without a route or a finish. Combos run on for four seconds after each trick,
multiply up to x6 and count once they end well: on a landing, on a tank or by themselves.
A crash loses them. Tanks are marked green, yellow and red by difficulty and stand there
again after eight seconds. R flies the same start again, M (or Map) shows the map: pick
any place on it to start there. The best combo, trick and shot are kept for each map.

### How to add a map

1. `tools/arenas/<id>.mjs`: `arena(id, options, build)` from `tools/arenakit.mjs` builds the
   scenery with the level kit and places starts, tanks and hoops. Sky, colours, bounds,
   the height below which it is over (`kill`), moving parts: all of it is in that file.
   There does not have to be ground below or a sky above.
2. `src/data.js`: one line in `ARENAS` (id, name, via). From then on it is offered, alone and in rooms.
3. Only if it needs something of its own to see (clouds, glow): `src/looks/<id>.js`, and one line in `src/looks/index.js`.
4. `npm run levels <id>`, then `node tools/checkarena.mjs <id>`: are all starts, tanks and
   hoops where they should be, and within reach? Then `npm run build`.
5. Pictures: `python tools/maps.py <folder> <id>` makes `assets/maps/<id>.jpg`, `<id>-s.jpg` and
   the map from above, `<id>-top.jpg`.

New material numbers go into `src/gfx.js`; the seven files `free`, `arena`, `main`, `race`, `net`,
`tricks` and `sim` need no change for a map.

## Racing friends

Menu, Race friends, Create a room, then send the link or the six-character code. Up
to eight fly the same route at the same time and can knock each other off course.
R, or a crash, puts you back at the last checkpoint while the clock runs.

The browsers connect to each other directly (WebRTC), so players in a room could
find out each other's IP address. There is no relay server: some school, guest and
mobile networks block direct connections, and the game says so when that happens.

Voice (`src/voice.js`): the mic button or V. Every two browsers have a sound connection of
their own, set up over the room; nothing is recorded or passes a server. Tap a name in the
lobby, or use the list in the pause menu, to mute somebody for yourself.

Save recording (on the result screen, and in the pause menu of freestyle): the last flight is
kept as data (`src/replay.js`), flown again by the game and cut in `src/clip.js`.
`src/export.js` draws it picture by picture into an MP4 (`src/mp4.js`) on the device itself.
Voices are never in it, and nothing is uploaded.

## Building

    npm install
    npm run levels   # rebuilds assets/levels from tools/levels*.mjs
    npm run build    # bundles src/ into game.js
    npm test         # an autopilot flies every level with the game's physics

The numbers of the flight model are all in `T` at the top of `src/sim.js`.

### The Android app

`android/` is a small app around a web view with the game inside, so it also
starts offline. It looks at `version.json` on the website, fetches the files that
changed, checks their hashes and switches over on the menu. `npm run build` writes
that file, and a workflow does it if it was forgotten: a push to main is all it
takes to bring a new version to the app. The line of news on its update screen is
the last commit message about the game, or `NEWS="Two new routes" npm run build`.

The app itself only changes when something in `android/` does:

1. Raise `code` and `name` and write the `note` in `android/release.json`.
2. `npm run build`, then `node android/build.mjs OneWayTrip.apk --release`, then `npm run build` again.
3. `gh release create app-v<code> OneWayTrip.apk --latest`, then commit and push.

It needs JDK 17, the Android SDK and always the same signing key, which is not in
this repo (`KEY`, see `android/build.mjs`). `node tools/art.mjs` draws the icon.

Serve the folder with any static web server. Code is MIT, see `LICENSE`. Sounds,
fonts and libraries are listed in `CREDITS.md`.
