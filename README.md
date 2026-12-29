# One Way Trip

You are the missile. Ten routes, one tank at the end of each.

Play: https://willcoding11.github.io/one-way-trip/

| | Keyboard and mouse | Touch | Gamepad |
|---|---|---|---|
| Steer | mouse, WASD or arrows | left thumb | sticks |
| Thrust | Space or left click | Thrust | A or right trigger |
| Boost | Shift or right click | Boost | X or right bumper |
| Brake and stand up | Q, C or middle click | Brake | B or left trigger |
| Emote | E, or 1 to 7 | Emote (hold for the list) | Y |
| Restart | R | Restart | Back |
| Pause | Esc or P | Pause | Start |

Fly close to things for style and fuel. Progress is kept in the browser.

## Building

    npm install
    npm run levels   # rebuilds assets/levels from tools/levels.mjs
    npm run build    # bundles src/ into game.js
    npm test         # an autopilot flies all ten levels with the game's physics

Serve the folder with any static web server. Code is MIT, see `LICENSE`. Sounds,
fonts and libraries are listed in `CREDITS.md`.
