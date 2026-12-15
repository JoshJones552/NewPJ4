// Small tests for the three search methods used in app.js.
// Run this file with: node algorithm_test.cjs

const { performance } = require("perf_hooks");

function boardKey(board) {
  return board.join(",");
}

function checkSolved(board) {
  for (let i = 0; i < board.length; i++) {
    if (i === board.length - 1) {
      if (board[i] !== 0) return false;
    } else if (board[i] !== i + 1) {
      return false;
    }
  }
  return true;
}

function getNeighbors(index, size) {
  const row = Math.floor(index / size);
  const col = index % size;
  const choices = [];
  if (row > 0) choices.push(index - size);
  if (row < size - 1) choices.push(index + size);
  if (col > 0) choices.push(index - 1);
  if (col < size - 1) choices.push(index + 1);
  return choices;
}

function copyNextBoards(board, size) {
  const emptyIndex = board.indexOf(0);
  const choices = getNeighbors(emptyIndex, size);
  const results = [];

  for (let i = 0; i < choices.length; i++) {
    const next = board.slice();
    const tileIndex = choices[i];
    next[emptyIndex] = next[tileIndex];
    next[tileIndex] = 0;
    results.push(next);
  }
  return results;
}

function makePath(node) {
  const path = [];
  while (node !== null) {
    path.push(node.board);
    node = node.parent;
  }
  path.reverse();
  return path;
}

function bfs(start, size, limit) {
  const startTime = performance.now();
  const queue = [{ board: start, parent: null }];
  const visited = new Set([boardKey(start)]);
  let front = 0;
  let expanded = 0;
  let goal = null;

  while (front < queue.length && expanded < limit) {
    const current = queue[front];
    front++;
    if (checkSolved(current.board)) {
      goal = current;
      break;
    }

    expanded++;
    const nextBoards = copyNextBoards(current.board, size);
    for (let i = 0; i < nextBoards.length; i++) {
      const key = boardKey(nextBoards[i]);
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ board: nextBoards[i], parent: current });
      }
    }
  }

  if (goal === null && front < queue.length && checkSolved(queue[front].board)) {
    goal = queue[front];
  }

  let status = "EXHAUSTED";
  if (goal !== null) status = "SOLVED";
  else if (front < queue.length) status = "CUTOFF";

  return {
    status,
    expanded,
    path: goal ? makePath(goal) : null,
    ms: performance.now() - startTime
  };
}

function dfs(start, size, limit) {
  const startTime = performance.now();
  const stack = [{ board: start, parent: null }];
  const visited = new Set([boardKey(start)]);
  let expanded = 0;
  let goal = null;

  while (stack.length > 0 && expanded < limit) {
    const current = stack.pop();
    if (checkSolved(current.board)) {
      goal = current;
      break;
    }

    expanded++;
    const nextBoards = copyNextBoards(current.board, size);
    for (let i = 0; i < nextBoards.length; i++) {
      const key = boardKey(nextBoards[i]);
      if (!visited.has(key)) {
        visited.add(key);
        stack.push({ board: nextBoards[i], parent: current });
      }
    }
  }

  let status = "EXHAUSTED";
  if (goal !== null) status = "SOLVED";
  else if (stack.length > 0) status = "CUTOFF";

  return {
    status,
    expanded,
    path: goal ? makePath(goal) : null,
    ms: performance.now() - startTime
  };
}

function heuristic(board, size) {
  let distance = 0;
  for (let i = 0; i < board.length; i++) {
    const value = board[i];
    if (value !== 0) {
      const goal = value - 1;
      distance += Math.abs(Math.floor(i / size) - Math.floor(goal / size));
      distance += Math.abs((i % size) - (goal % size));
    }
  }
  return distance;
}

function addToOpenList(openList, node) {
  let i = openList.length;
  openList.push(node);
  while (i > 0) {
    const parent = Math.floor((i - 1) / 2);
    if (openList[parent].f <= node.f) break;
    openList[i] = openList[parent];
    i = parent;
  }
  openList[i] = node;
}

function takeFromOpenList(openList) {
  const first = openList[0];
  const last = openList.pop();
  if (openList.length > 0) {
    let i = 0;
    while (true) {
      let child = i * 2 + 1;
      if (child >= openList.length) break;
      if (child + 1 < openList.length && openList[child + 1].f < openList[child].f) {
        child++;
      }
      if (openList[child].f >= last.f) break;
      openList[i] = openList[child];
      i = child;
    }
    openList[i] = last;
  }
  return first;
}

function astar(start, size, limit) {
  const startTime = performance.now();
  const openList = [];
  const bestMoves = new Map();
  const startNode = {
    board: start,
    parent: null,
    g: 0,
    f: heuristic(start, size)
  };
  bestMoves.set(boardKey(start), 0);
  addToOpenList(openList, startNode);

  let expanded = 0;
  let goal = null;

  while (openList.length > 0 && expanded < limit) {
    const current = takeFromOpenList(openList);
    const currentKey = boardKey(current.board);
    if (current.g !== bestMoves.get(currentKey)) continue;
    if (checkSolved(current.board)) {
      goal = current;
      break;
    }

    expanded++;
    const nextBoards = copyNextBoards(current.board, size);
    for (let i = 0; i < nextBoards.length; i++) {
      const next = nextBoards[i];
      const key = boardKey(next);
      const moves = current.g + 1;
      const oldMoves = bestMoves.has(key) ? bestMoves.get(key) : Infinity;

      if (moves < oldMoves) {
        bestMoves.set(key, moves);
        addToOpenList(openList, {
          board: next,
          parent: current,
          g: moves,
          f: moves + heuristic(next, size)
        });
      }
    }
  }

  let status = "EXHAUSTED";
  if (goal !== null) status = "SOLVED";
  else if (openList.length > 0) status = "CUTOFF";

  return {
    status,
    expanded,
    path: goal ? makePath(goal) : null,
    ms: performance.now() - startTime
  };
}

const testBoards = [
  [1, 2, 3, 4, 5, 6, 7, 0, 8],
  [1, 2, 3, 4, 5, 6, 0, 7, 8],
  [1, 2, 3, 4, 0, 6, 7, 5, 8],
  [1, 2, 3, 5, 0, 6, 4, 7, 8]
];

for (let i = 0; i < testBoards.length; i++) {
  const board = testBoards[i];
  const bfsResult = bfs(board, 3, 50000);
  const dfsResult = dfs(board, 3, 50000);
  const aStarResult = astar(board, 3, 50000);

  if (bfsResult.status !== "SOLVED") throw new Error("BFS did not solve a test board.");
  if (aStarResult.status !== "SOLVED") throw new Error("A* did not solve a test board.");
  if (bfsResult.path.length !== aStarResult.path.length) {
    throw new Error("A* did not find the same shortest path length as BFS.");
  }

  console.log("Board " + (i + 1) + ": BFS " + bfsResult.status +
    ", DFS " + dfsResult.status + ", A* " + aStarResult.status);
}

const cutoffResult = bfs([1, 2, 3, 4, 5, 6, 0, 7, 8], 3, 1);
if (cutoffResult.status !== "CUTOFF") {
  throw new Error("BFS did not report the search limit correctly.");
}

console.log("PASS: BFS and A* solved the test boards, path lengths matched, and cutoff was checked.");
