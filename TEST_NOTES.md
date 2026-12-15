# Test notes

## Checks completed

- JavaScript syntax check: PASS.
- Algorithm test file syntax check: PASS.
- BFS solved all four selected 3 by 3 test boards.
- A* solved all four selected 3 by 3 test boards.
- A* found the same solution length as BFS on those boards.
- DFS solved three selected boards and reached its search limit on one. That is a valid DFS result.
- BFS reported `CUTOFF` when tested with a one-state limit.
- The JavaScript element IDs were checked against the HTML: PASS.
- ZIP archive integrity: checked after packaging.

## Not completed

A full click-through test in the user's Safari browser has not been completed. The project should not be described as fully browser-tested until it is opened and tested there.

## Code update

The JavaScript was rewritten with simpler function names, regular function declarations, loops, and if statements. The algorithm logic and search limits were kept. Comments explain the main steps.
