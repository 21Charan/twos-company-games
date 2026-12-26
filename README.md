# Two's Company Games

Four small games for two players, in the browser. Nothing to install.

**Play: https://21charan.github.io/twos-company-games/**

- **Catch Yourself Game:** rope your rival before a past self gets you.
- **Near Miss Game:** a space duel where every miss becomes a planet that bends the next shot.
- **Full Stop Game:** two hens on roller skates, no brakes, and eggs everywhere.
- **What Goes Around Game:** two frogs on a round island. Dodge a crab and it runs round to your friend.

Each game can be played by two people on one screen, by two people on their own devices, or alone.

## Playing on two devices

One player picks a game and chooses **Two devices**. The other scans the QR code, opens the link, or presses **Join with a code** and types the four digits. [PeerJS](https://peerjs.com) introduces the two browsers, and after that they talk to each other directly.

## Files

| File | What it does |
|---|---|
| `index.html`, `style.css` | The page and its look |
| `play.js` | Front page, score, and matches between two players |
| `link.js`, `peerjs.min.js` | The link between two devices |
| `catch.js`, `miss.js`, `stop.js`, `around.js` | The two-player games |
| `kit.js` | Drawing and sound shared by the games |
| `qrcode.js` | Draws the QR code for the invite |
| `solo/` | The versions to play alone |

It is plain HTML, CSS and JavaScript with no build step. PeerJS (`peerjs-LICENSE.txt`) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (notice inside `qrcode.js`) are both under the MIT licence.
