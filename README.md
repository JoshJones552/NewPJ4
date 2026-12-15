# The Elf AI Workshop

## Project files

- `index.html` has the page and its buttons.
- `styles.css` controls the colors and layout.
- `app.js` runs the puzzle, timer, hints, records, and search algorithms.
- `algorithm_test.cjs` checks the search algorithms with a few test boards.
- `FIGMA_BOARD_PLAN.md` is the plan for the Figma screens. It is not an exported Figma file.
- `PRESENTATION_SCRIPT.md` has notes for the project video.
- `TEST_NOTES.md` lists what was checked.

## How to run it

Keep the HTML, CSS, and JavaScript files in the same folder. Open `index.html` in Safari or another modern browser. The front-end demo does not need PHP or a database.

## Main features

- The shuffle starts with a solved board and makes legal moves, so the puzzle stays solvable.
- The timer starts after the first valid move.
- The move counter only counts valid moves.
- Capture a board before running the algorithms. Each algorithm uses the saved copy.
- BFS, DFS, and A* are available for 3 by 3 and 4 by 4 boards.
- The results show the number of expanded states, time, solution length when found, and search status.
- `SOLVED` means a path was found. `CUTOFF` means the search limit was reached. `EXHAUSTED` means there are no more boards to check.
- Records are saved in the current browser. There is no server database connected.

## Code style

The JavaScript uses straightforward functions, loops, if statements, and clear variable names. Comments explain the main parts without adding extra layers or complicated patterns. The search algorithms still use a queue, a stack, and a priority list because those are part of how the algorithms work.
