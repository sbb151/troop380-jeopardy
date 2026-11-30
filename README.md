# Troop 380 Scout Jeopardy

A Jeopardy-style quiz game for Troop 380 (Boalsburg, PA, Juniata Valley Council). Patrols compete on Scout skills, Scouting history, and local trivia across two rounds and a Final Jeopardy.

**Play it:** https://sbb151.github.io/troop380-jeopardy/

## How to run it

Open the link above on a laptop connected to a projector or TV. The whole game is a single file, `index.html`, so it also works offline: download the file and open it in any browser.

## Editing the clues

All of the categories, clues, and answers are in the `GAME` block at the top of `index.html`. Each clue has a `q` (shown to the scouts) and an `a` (the correct response). Clues marked `edit: true` are placeholders to fill in; delete the marker once the real clue is written.

## Phone buzzers

Patrols can buzz in from a phone. Tick **Phone buzzers** on the setup screen; the game shows a QR code and a four-letter room code. One phone per patrol scans the code (or opens `buzz.html` and types the room code), picks its patrol, and gets a full-screen buzzer.

During a clue, read it aloud, then press **B** to open the buzzers. The first patrol to buzz lights up on the board and everyone else is locked out. Score it as usual (number keys or the buttons); a miss reopens the buzzers for the other patrols. A press before the buzzers open locks that phone out for half a second. Keyboard scoring always works, so the game carries on if a phone drops off.

Buzzers need an internet connection on the laptop and on each phone. They run through a free Firebase Realtime Database:

- `firebase-config.js` holds the project's web config. While it is `null`, the buzzer option is switched off and the rest of the game is unchanged.
- `firebase-rules.json` is the database rule set to paste into the Firebase console. It allows reading and writing only inside a room named by a four-letter code.
- `buzzer-net.js` is the small network layer shared by the game and the phone page.

To try the buzzers on one computer without Firebase, serve the folder on `localhost` and open `buzz.html?r=CODE&slot=a` and `buzz.html?r=CODE&slot=b` in two more tabs.

## Question bank

Every spot on the board holds three interchangeable clues, and there are three Final Jeopardy clues. Each new game draws one clue per spot at random and remembers it in the browser, so three games in a row on the same device have no repeated clues. After that the bank starts over. The setup screen shows how many fresh games are left and has a button to reset the history. To add variety, add more clues to any spot's list.
