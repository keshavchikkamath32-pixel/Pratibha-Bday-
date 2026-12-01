# Pratibha's Birthday Scrapbook

A colourful, mobile-friendly birthday mini-site with five playable chess puzzles, five earned keys, and five separate chapter pages.

## Run locally
Open `index.html` in a modern browser while connected to the internet. The chess rules engine is loaded from the chess.js CDN; Google Fonts are optional decoration.

## How it works
- Five published tactical positions: mate in 2, mate in 3, mate in 4, mate in 3, and mate in 6, with ratings rising from 690 to 2466.
- Puzzle positions and solution lines are credited to MentoChess's sacrifice puzzle collection, sourced there from the CC0 Lichess puzzle database.
- Select a piece on the player side of the board, then select a legal destination. Some positions ask the player to play Black.
- Opponent replies are played automatically from the published solution line; a key is awarded only after the complete legal line reaches checkmate.
- Each key unlocks a separate page under `chapters/`.
- Keys persist in localStorage on the same browser/device.
- Locked chapter pages show a return-to-puzzle message if opened directly.
- Responsive scrapbook styling with paper textures, tape, doodles, stickers and colourful accents.

## Important notes
- This is a static GitHub Pages website. Browser storage and client-side page checks discourage casual access, but are not server-side security; someone can inspect or alter local browser data.
- Progress is local to the browser/device. It does not sync between devices.
- The later sample challenges include forced two-move mates. The puzzle validator checks each legal move, the forced black reply, and the final checkmate before the board is enabled.
- Chapter wording is starter copy. Personal photos, memories, voice notes and final birthday messages can be added after they are supplied and approved.
- Chess rules are handled by chess.js 1.4.0 via CDN, so an internet connection is required for puzzle interaction.

## Deploy
GitHub Actions deploys the repository root to GitHub Pages when commits are pushed to `main`. Check **Settings → Pages** and the **Actions** tab if the site is not yet live.
