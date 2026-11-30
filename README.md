# Troop 380 Scout Jeopardy

A Jeopardy-style quiz game for Troop 380 (Boalsburg, PA, Juniata Valley Council). Patrols compete on Scout skills, Scouting history, and local trivia across two rounds and a Final Jeopardy.

**Play it:** https://sbb151.github.io/troop380-jeopardy/

## How to run it

Open the link above on a laptop connected to a projector or TV. The whole game is a single file, `index.html`, so it also works offline: download the file and open it in any browser.

## Editing the clues

All of the categories, clues, and answers are in the `GAME` block at the top of `index.html`. Each clue has a `q` (shown to the scouts) and an `a` (the correct response). Clues marked `edit: true` are placeholders to fill in; delete the marker once the real clue is written.

## Question bank

Every spot on the board holds three interchangeable clues, and there are three Final Jeopardy clues. Each new game draws one clue per spot at random and remembers it in the browser, so three games in a row on the same device have no repeated clues. After that the bank starts over. The setup screen shows how many fresh games are left and has a button to reset the history. To add variety, add more clues to any spot's list.
