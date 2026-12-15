Figma board plan 

The Elf AI Workshop

## Frame 1 — Puzzle screen
- Header: THE ELF AI WORKSHOP; links for Puzzle, Algorithm Lab, How to Play; course label CSC 4370 · Project 03.
- Hero: “Welcome to the Elf AI Workshop.” Supporting text explains sliding tiles and comparing search algorithms.
- Main card: “The Puzzle Bench.”
- Controls: board size selector (3×3, 4×4, 6×6, 8×8, 10×10), Shuffle, Reset.
- Puzzle board: 4×4 numbered tiles with one empty square.
- Side stats: Moves, Time, Board size, Get a hint.
- Bottom action: “Capture board” and note that the snapshot is reused by all algorithms.

## Frame 2 — Algorithm lab
- Heading: “The Algorithm Lab.”
- Snapshot state showing the captured board dimensions.
- Expansion budget selector: 100(used for demo), 1,000, 10,000, 50,000.
- Primary action: “Run all three algorithms.”
- Three equal result cards: BFS, DFS, A*. Each card contains status, expanded states, elapsed time, and solution length if solved.
- Add a visible note: “CUTOFF means the expansion budget was reached; it is not a solution.”

## Frame 3 — Instructions and records
- Four numbered steps: Shuffle, Slide, Capture, Compare.
- Recent records list: board size, move count, elapsed time.
- Footer: THE ELF AI WORKSHOP · CSC 4370 · PROJECT 03 · WINTER 2026.

## Prototype connections
- Puzzle screen → Algorithm lab: click Capture board, then Run all three algorithms.
- Puzzle controls: Shuffle, Reset, Hint.
- Use component variants for tile states: numbered, empty, focused.
- Use results ard variants for SOLVED, CUTOFF, and EXHAUSTED.

## Layout rules
- Desktop: two-column main area, puzzle on left and algorithm lab on right; two supporting cards below.
- Mobile: stack all sections vertically puzzle controls wrap and stats sit below the board.
- Keep spacing consistent: 8 px base grid, 24 px panel padding, 16 px card gaps.
