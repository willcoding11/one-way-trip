# One Way Trip

You are the missile. Two campaigns of routes, one tank at the end of each.

Play: https://willcoding11.github.io/one-way-trip/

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
only looks around a little and is never needed. Progress is kept in the browser.

## Style

Flips pay by kind, and every further turn in one go pays more than the last: back 60,
182, 348, front 70, 212, 406, side 80, 243, 464. Corkscrews, reversals, flying backwards
or sideways, long glides, late saves and close passes count too. Different tricks
within three seconds of each other multiply, up to x3; a crash ends the combo. The
same trick pays less each time in one run. `node tools/tricks.mjs` flies each once.

## Racing friends

Menu, Race friends, Create a room, then send the link or the six-character code. Up
to eight fly the same route at the same time and can knock each other off course.
R, or a crash, puts you back at the last checkpoint while the clock runs.

The browsers connect to each other directly (WebRTC), so players in a room could
find out each other's IP address. There is no relay server: some school, guest and
mobile networks block direct connections, and the game says so when that happens.

## Building

    npm install
    npm run levels   # rebuilds assets/levels from tools/levels*.mjs
    npm run build    # bundles src/ into game.js
    npm test         # an autopilot flies every level with the game's physics

The numbers of the flight model are all in `T` at the top of `src/sim.js`.

Serve the folder with any static web server. Code is MIT, see `LICENSE`. Sounds,
fonts and libraries are listed in `CREDITS.md`.
