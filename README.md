# Two's Company Games

Three small games for two players, in the browser. Nothing to install.

**Play: https://21charan.github.io/twos-company-games/**

- **Catch Yourself Game:** rope your rival before a past self gets you.
- **Near Miss Game:** a space duel where every miss becomes a planet that bends the next shot.
- **Full Stop Game:** two hens on roller skates, no brakes, and eggs everywhere.

Each game can be played by two people on one screen, by two people on their own devices, or alone.

## Playing on two devices

One player picks a game, chooses **Two devices** and shares the link or the four-letter code. The other opens the link, or presses **Enter a code**. [PeerJS](https://peerjs.com) introduces the two browsers, and after that they talk to each other directly.

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css` | The page and its look |
| `play.js` | Front page, score, and matches between two players |
| `link.js`, `peerjs.min.js` | The link between two devices |
| `catch.js`, `miss.js`, `stop.js` | The two-player games |
| `kit.js` | Drawing and sound shared by the games |
| `solo/` | The versions to play alone |

It is plain HTML, CSS and JavaScript with no build step. PeerJS is under the MIT licence, in `peerjs-LICENSE.txt`.
