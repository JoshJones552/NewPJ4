/*
  The Elf AI Workshop - Fifteen Puzzle
  Main JavaScript file for the puzzle and algorithm lab.
*/

// Find one page element by its id.
function getElement(id) {
  return document.getElementById(id);
}

// Find all elements that match a class or other selector.
function getAll(selector) {
  return document.querySelectorAll(selector);
}

var boardElement = getElement("board");
var sizeSelect = getElement("sizeSelect");
var moveDisplay = getElement("movesStat");
var timeDisplay = getElement("timeStat");
var gameStatus = getElement("gameStatus");
var liveMessage = getElement("liveMessage");
var captureStatus = getElement("snapshotStatus");
var budgetSelect = getElement("budgetSelect");

var resultBFS = getElement("result-bfs");
var resultDFS = getElement("result-dfs");
var resultAStar = getElement("result-astar");

var boardSize = Number(sizeSelect.value);
var board = [];
var moveCount = 0;
var seconds = 0;
var timer = null;
var gameStarted = false;
var capturedBoard = null;
var hints = 3;
var gifts = 0;
var soundOn = false;
var currentTheme = "winter";
var busy = false;

var recordsKey = "elf-ai-workshop-records-v2";
var themeKey = "elf-ai-workshop-theme";

// -------------------- Puzzle setup --------------------

function makeSolvedBoard(size) {
  var newBoard = [];
  var total = size * size;
  var i;

  for (i = 1; i < total; i++) {
    newBoard.push(i);
  }
  newBoard.push(0);
  return newBoard;
}

function checkSolved(testBoard) {
  var i;
  var last = testBoard.length - 1;

  for (i = 0; i < testBoard.length; i++) {
    if (i === last) {
      if (testBoard[i] !== 0) return false;
    } else if (testBoard[i] !== i + 1) {
      return false;
    }
  }
  return true;
}

function getNeighbors(index, size) {
  var row = Math.floor(index / size);
  var col = index % size;
  var choices = [];

  if (row > 0) choices.push(index - size);
  if (row < size - 1) choices.push(index + size);
  if (col > 0) choices.push(index - 1);
  if (col < size - 1) choices.push(index + 1);

  return choices;
}

function formatTime(totalSeconds) {
  var minutes = Math.floor(totalSeconds / 60);
  var secondsLeft = totalSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(secondsLeft).padStart(2, "0");
}

function showMessage(text) {
  if (liveMessage) liveMessage.textContent = text;
}

function updateStats() {
  moveDisplay.textContent = moveCount;
  timeDisplay.textContent = formatTime(seconds);
}

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function startTimer() {
  if (timer === null) {
    timer = setInterval(function () {
      seconds++;
      updateStats();
    }, 1000);
  }
}

function drawBoard() {
  var i;
  boardElement.innerHTML = "";
  boardElement.style.gridTemplateColumns = "repeat(" + boardSize + ", minmax(0, 1fr))";
  boardElement.dataset.size = boardSize;

  for (i = 0; i < board.length; i++) {
    var tile = document.createElement("button");
    var value = board[i];

    tile.type = "button";
    tile.className = value === 0 ? "puzzle-tile empty" : "puzzle-tile";
    tile.textContent = value === 0 ? "" : value;
    tile.dataset.index = i;
    tile.setAttribute("role", "gridcell");
    tile.setAttribute("aria-label", value === 0 ? "Empty space" : "Tile " + value);
    tile.disabled = busy || value === 0;

    // Each tile calls moveTile when it is clicked.
    tile.addEventListener("click", function () {
      var tileIndex = Number(this.dataset.index);
      moveTile(tileIndex);
    });

    boardElement.appendChild(tile);
  }
}

function resetGame() {
  stopTimer();
  boardSize = Number(sizeSelect.value);
  board = makeSolvedBoard(boardSize);
  moveCount = 0;
  seconds = 0;
  gameStarted = false;
  capturedBoard = null;
  busy = false;

  gameStatus.textContent = "New puzzle ready";
  updateStats();
  drawBoard();
  clearAlgorithmResults();

  if (captureStatus) captureStatus.textContent = "No board captured yet.";
  showMessage("Reset complete. Shuffle to begin.");
}

// Shuffle by making legal moves from the solved board.
// This keeps every shuffled puzzle solvable.
function shuffleBoard() {
  stopTimer();
  boardSize = Number(sizeSelect.value);
  board = makeSolvedBoard(boardSize);

  var difficulty = getElement("difficultySelect").value;
  var steps = 55;
  if (difficulty === "gentle") steps = 24;
  if (difficulty === "spirited") steps = 100;

  var previousEmpty = -1;
  var step;

  for (step = 0; step < steps; step++) {
    var emptyIndex = board.indexOf(0);
    var choices = getNeighbors(emptyIndex, boardSize);
    var possibleMoves = [];
    var i;

    for (i = 0; i < choices.length; i++) {
      if (choices[i] !== previousEmpty) {
        possibleMoves.push(choices[i]);
      }
    }

    var randomIndex = Math.floor(Math.random() * possibleMoves.length);
    var tileIndex = possibleMoves[randomIndex];
    var oldEmpty = emptyIndex;

    board[emptyIndex] = board[tileIndex];
    board[tileIndex] = 0;
    previousEmpty = oldEmpty;
  }

  moveCount = 0;
  seconds = 0;
  gameStarted = false;
  capturedBoard = null;
  updateStats();
  drawBoard();
  clearAlgorithmResults();

  gameStatus.textContent = "Puzzle shuffled";
  showMessage("Shuffled with " + steps + " legal moves. The timer starts with your first slide.");
  captureStatus.textContent = "Capture this board before comparing algorithms.";
}

function moveTile(tileIndex) {
  if (busy || board[tileIndex] === 0) return;

  var emptyIndex = board.indexOf(0);
  var choices = getNeighbors(emptyIndex, boardSize);

  if (choices.indexOf(tileIndex) === -1) return;

  board[emptyIndex] = board[tileIndex];
  board[tileIndex] = 0;

  moveCount++;
  if (!gameStarted) {
    gameStarted = true;
    startTimer();
  }

  playMoveSound();
  updateStats();
  drawBoard();
  showMessage("Moved tile. " + moveCount + " moves so far.");

  if (checkSolved(board)) finishGame();
}

function finishGame() {
  stopTimer();
  gameStatus.textContent = "Puzzle solved!";
  getElement("winSummary").textContent = "You solved the " + boardSize + " x " + boardSize +
    " puzzle in " + moveCount + " moves and " + formatTime(seconds) + ".";

  var dialog = getElement("winDialog");
  if (dialog && dialog.showModal) {
    dialog.showModal();
  } else {
    saveRecord("Player");
  }

  getElement("giftLabel").textContent = "Puzzle completed. Save your score to add it to the records.";
  getElement("giftCount").textContent = gifts;
  showMessage("Puzzle solved. Well done!");
}

// -------------------- Records --------------------

function loadRecords() {
  try {
    var savedRecords = localStorage.getItem(recordsKey);
    if (!savedRecords) return [];
    var records = JSON.parse(savedRecords);
    if (Array.isArray(records)) return records;
  } catch (error) {
    // A bad saved record should not stop the game.
  }
  return [];
}

function saveRecord(playerName) {
  var records = loadRecords();
  var newRecord = {
    name: playerName || "Player",
    size: boardSize,
    moves: moveCount,
    seconds: seconds,
    date: new Date().toISOString()
  };

  records.unshift(newRecord);
  try {
    localStorage.setItem(recordsKey, JSON.stringify(records.slice(0, 30)));
  } catch (error) {
    // The game can still be played if browser storage is unavailable.
  }
  showRecords();
}

function showRecords() {
  var list = getElement("scoreList");
  if (!list) return;

  var records = loadRecords();
  list.innerHTML = "";

  if (records.length === 0) {
    var emptyRow = document.createElement("li");
    emptyRow.className = "empty-row";
    emptyRow.textContent = "No completed puzzle records yet. Complete a puzzle to add one.";
    list.appendChild(emptyRow);
    return;
  }

  var i;
  for (i = 0; i < records.length && i < 10; i++) {
    var row = document.createElement("li");
    var record = records[i];
    row.textContent = (record.name || "Player") + " · " + record.size + " x " + record.size +
      " · " + record.moves + " moves · " + formatTime(record.seconds);
    list.appendChild(row);
  }
}

// -------------------- Algorithm lab --------------------

function boardKey(testBoard) {
  return testBoard.join(",");
}

function copyNextBoards(testBoard, size) {
  var emptyIndex = testBoard.indexOf(0);
  var choices = getNeighbors(emptyIndex, size);
  var boards = [];
  var i;

  for (i = 0; i < choices.length; i++) {
    var newBoard = testBoard.slice();
    var tileIndex = choices[i];
    newBoard[emptyIndex] = newBoard[tileIndex];
    newBoard[tileIndex] = 0;
    boards.push(newBoard);
  }
  return boards;
}

function makePath(node) {
  var path = [];
  while (node !== null) {
    path.push(node.board);
    node = node.parent;
  }
  path.reverse();
  return path;
}

// Breadth-first search uses a queue and checks the oldest board first.
function runBFS(startBoard, size, limit) {
  var startTime = performance.now();
  var queue = [{ board: startBoard, parent: null }];
  var visited = new Set();
  visited.add(boardKey(startBoard));

  var front = 0;
  var expanded = 0;
  var goal = null;

  while (front < queue.length && expanded < limit) {
    var current = queue[front];
    front++;

    if (checkSolved(current.board)) {
      goal = current;
      break;
    }

    expanded++;
    var nextBoards = copyNextBoards(current.board, size);
    var i;

    for (i = 0; i < nextBoards.length; i++) {
      var nextKey = boardKey(nextBoards[i]);
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        queue.push({ board: nextBoards[i], parent: current });
      }
    }
  }

  // A goal may be next in line when the expansion limit is reached.
  if (goal === null && front < queue.length && checkSolved(queue[front].board)) {
    goal = queue[front];
  }

  var status = "EXHAUSTED";
  if (goal !== null) status = "SOLVED";
  else if (front < queue.length) status = "CUTOFF";

  return {
    name: "BFS",
    expanded: expanded,
    ms: performance.now() - startTime,
    path: goal ? makePath(goal) : null,
    status: status
  };
}

// Depth-first search uses a stack and explores the newest board first.
function runDFS(startBoard, size, limit) {
  var startTime = performance.now();
  var stack = [{ board: startBoard, parent: null }];
  var visited = new Set();
  visited.add(boardKey(startBoard));

  var expanded = 0;
  var goal = null;

  while (stack.length > 0 && expanded < limit) {
    var current = stack.pop();

    if (checkSolved(current.board)) {
      goal = current;
      break;
    }

    expanded++;
    var nextBoards = copyNextBoards(current.board, size);
    var i;

    for (i = 0; i < nextBoards.length; i++) {
      var nextKey = boardKey(nextBoards[i]);
      if (!visited.has(nextKey)) {
        visited.add(nextKey);
        stack.push({ board: nextBoards[i], parent: current });
      }
    }
  }

  var status = "EXHAUSTED";
  if (goal !== null) status = "SOLVED";
  else if (stack.length > 0) status = "CUTOFF";

  return {
    name: "DFS",
    expanded: expanded,
    ms: performance.now() - startTime,
    path: goal ? makePath(goal) : null,
    status: status
  };
}

// Manhattan distance counts how far each tile is from its correct place.
function getHeuristic(testBoard, size) {
  var distance = 0;
  var i;

  for (i = 0; i < testBoard.length; i++) {
    var value = testBoard[i];
    if (value !== 0) {
      var goalIndex = value - 1;
      var currentRow = Math.floor(i / size);
      var currentCol = i % size;
      var goalRow = Math.floor(goalIndex / size);
      var goalCol = goalIndex % size;
      distance += Math.abs(currentRow - goalRow) + Math.abs(currentCol - goalCol);
    }
  }
  return distance;
}

// These two functions keep the A* list sorted by its f score.
function addToOpenList(openList, newNode) {
  var i = openList.length;
  openList.push(newNode);

  while (i > 0) {
    var parentIndex = Math.floor((i - 1) / 2);
    if (openList[parentIndex].f <= newNode.f) break;
    openList[i] = openList[parentIndex];
    i = parentIndex;
  }
  openList[i] = newNode;
}

function takeFromOpenList(openList) {
  var firstNode = openList[0];
  var lastNode = openList.pop();

  if (openList.length > 0) {
    var index = 0;
    var finished = false;

    while (!finished) {
      var childIndex = index * 2 + 1;
      if (childIndex >= openList.length) break;

      if (childIndex + 1 < openList.length &&
          openList[childIndex + 1].f < openList[childIndex].f) {
        childIndex++;
      }

      if (openList[childIndex].f >= lastNode.f) break;
      openList[index] = openList[childIndex];
      index = childIndex;
    }
    openList[index] = lastNode;
  }

  return firstNode;
}

// A* uses moves so far (g) plus the estimated distance left (h).
function runAStar(startBoard, size, limit) {
  var startTime = performance.now();
  var openList = [];
  var bestMoves = new Map();
  var startKey = boardKey(startBoard);
  var startNode = {
    board: startBoard,
    parent: null,
    g: 0,
    f: getHeuristic(startBoard, size)
  };

  bestMoves.set(startKey, 0);
  addToOpenList(openList, startNode);

  var expanded = 0;
  var goal = null;

  while (openList.length > 0 && expanded < limit) {
    var current = takeFromOpenList(openList);
    var currentKey = boardKey(current.board);

    // Ignore an older copy if a shorter path was found later.
    if (current.g !== bestMoves.get(currentKey)) continue;

    if (checkSolved(current.board)) {
      goal = current;
      break;
    }

    expanded++;
    var nextBoards = copyNextBoards(current.board, size);
    var i;

    for (i = 0; i < nextBoards.length; i++) {
      var nextBoard = nextBoards[i];
      var nextKey = boardKey(nextBoard);
      var newMoves = current.g + 1;
      var oldMoves = bestMoves.has(nextKey) ? bestMoves.get(nextKey) : Infinity;

      if (newMoves < oldMoves) {
        bestMoves.set(nextKey, newMoves);
        var nextNode = {
          board: nextBoard,
          parent: current,
          g: newMoves,
          f: newMoves + getHeuristic(nextBoard, size)
        };
        addToOpenList(openList, nextNode);
      }
    }
  }

  var status = "EXHAUSTED";
  if (goal !== null) status = "SOLVED";
  else if (openList.length > 0) status = "CUTOFF";

  return {
    name: "A*",
    expanded: expanded,
    ms: performance.now() - startTime,
    path: goal ? makePath(goal) : null,
    status: status
  };
}

function clearAlgorithmResults() {
  resultBFS.textContent = "Waiting for a captured board.";
  resultDFS.textContent = "Waiting for a captured board.";
  resultAStar.textContent = "Waiting for a captured board.";
}

function showAlgorithmResult(target, result) {
  target.innerHTML = "";

  var statusText = document.createElement("strong");
  statusText.className = "result-status " + result.status.toLowerCase();
  statusText.textContent = result.status;

  var details = document.createElement("p");
  var solutionText = "No solution found within this search run.";
  if (result.path !== null) {
    solutionText = "Solution length: " + (result.path.length - 1);
  }

  details.textContent = "Expanded states: " + result.expanded.toLocaleString() +
    " · Time: " + result.ms.toFixed(2) + " ms · " + solutionText;

  target.appendChild(statusText);
  target.appendChild(details);
}

function captureCurrentBoard() {
  capturedBoard = {
    size: boardSize,
    board: board.slice()
  };
  captureStatus.textContent = "Captured " + boardSize + " x " + boardSize +
    " board. All algorithms will use this same board.";
  showMessage("Board captured for the algorithm lab.");
}

function runOneAlgorithm(algorithm) {
  if (capturedBoard === null) captureCurrentBoard();

  if (capturedBoard.size > 4) {
    captureStatus.textContent = "Search supports only 3 x 3 and 4 x 4 boards. Select a smaller board and capture it.";
    return;
  }

  var limit = Number(budgetSelect.value);
  var result;

  if (algorithm === "bfs") {
    result = runBFS(capturedBoard.board.slice(), capturedBoard.size, limit);
    showAlgorithmResult(resultBFS, result);
  } else if (algorithm === "dfs") {
    result = runDFS(capturedBoard.board.slice(), capturedBoard.size, limit);
    showAlgorithmResult(resultDFS, result);
  } else {
    result = runAStar(capturedBoard.board.slice(), capturedBoard.size, limit);
    showAlgorithmResult(resultAStar, result);
  }

  captureStatus.textContent = result.name + ": " + result.status +
    " · " + result.expanded + " expanded states.";
}

async function runAllAlgorithms() {
  if (busy) return;
  if (capturedBoard === null) captureCurrentBoard();

  if (capturedBoard.size > 4) {
    captureStatus.textContent = "Search supports only 3 x 3 and 4 x 4 boards.";
    return;
  }

  busy = true;
  drawBoard();
  captureStatus.textContent = "Running BFS, DFS, and A* on the captured board...";

  // Give the page a moment to show the running message.
  await new Promise(function (resolve) {
    setTimeout(resolve, 15);
  });

  var limit = Number(budgetSelect.value);
  var startBoard = capturedBoard.board.slice();
  var size = capturedBoard.size;

  var bfsResult = runBFS(startBoard.slice(), size, limit);
  var dfsResult = runDFS(startBoard.slice(), size, limit);
  var aStarResult = runAStar(startBoard.slice(), size, limit);

  showAlgorithmResult(resultBFS, bfsResult);
  showAlgorithmResult(resultDFS, dfsResult);
  showAlgorithmResult(resultAStar, aStarResult);

  busy = false;
  drawBoard();
  captureStatus.textContent = "Comparison complete. CUTOFF means the search reached its limit.";
}

// -------------------- Hints, themes, and extra buttons --------------------

function giveHint() {
  if (hints <= 0) {
    showMessage("No hints remaining. Earn another hint with a workshop gift.");
    return;
  }

  hints--;
  getElement("hintCount").textContent = hints;
  getElement("hintBalance").textContent = hints + " available";

  var suggestedIndex = null;
  if (boardSize <= 4) {
    var result = runAStar(board.slice(), boardSize, 12000);
    if (result.path !== null && result.path.length > 1) {
      var nextBoard = result.path[1];
      var i;
      for (i = 0; i < board.length; i++) {
        if (nextBoard[i] !== board[i]) {
          suggestedIndex = i;
          break;
        }
      }
    }
  }

  if (suggestedIndex === null) {
    var emptyIndex = board.indexOf(0);
    var choices = getNeighbors(emptyIndex, boardSize);
    suggestedIndex = choices[0];
  }

  var tileValue = board[suggestedIndex];
  showMessage("Hint: slide tile " + tileValue + " into the empty space.");
  var tileButton = boardElement.querySelector('[data-index="' + suggestedIndex + '"]');
  if (tileButton) tileButton.classList.add("hinted");
  gameStatus.textContent = "Hint: move tile " + tileValue;
}

function changeTheme(theme) {
  currentTheme = theme;
  document.documentElement.dataset.theme = theme;

  var themeButtons = getAll("[data-theme]");
  var i;
  for (i = 0; i < themeButtons.length; i++) {
    themeButtons[i].classList.toggle("active", themeButtons[i].dataset.theme === theme);
  }

  try {
    localStorage.setItem(themeKey, theme);
  } catch (error) {
    // Theme still changes for this visit if storage is blocked.
  }
}

function updateRewards() {
  getElement("giftCount").textContent = gifts;
  getElement("progressText").textContent = gifts + " gifts delivered";
  getElement("progressBar").style.width = Math.min(100, gifts * 20) + "%";
  getElement("hintBalance").textContent = hints + " available";
  getElement("hintCount").textContent = hints;
}

function playMoveSound() {
  if (!soundOn) return;

  try {
    var AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    var audio = new AudioContextClass();
    var oscillator = audio.createOscillator();
    var volume = audio.createGain();

    oscillator.frequency.value = 520;
    volume.gain.setValueAtTime(0.035, audio.currentTime);
    volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.07);
    oscillator.connect(volume);
    volume.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.07);
    oscillator.onended = function () {
      audio.close();
    };
  } catch (error) {
    // Sound is optional, so an audio problem should not stop the puzzle.
  }
}

// -------------------- Button events --------------------

getElement("shuffleBtn").addEventListener("click", shuffleBoard);
getElement("resetBtn").addEventListener("click", resetGame);
getElement("hintBtn").addEventListener("click", giveHint);
getElement("captureBtn").addEventListener("click", captureCurrentBoard);
sizeSelect.addEventListener("change", resetGame);

var solveButtons = getAll(".solve-btn");
var buttonIndex;
for (buttonIndex = 0; buttonIndex < solveButtons.length; buttonIndex++) {
  solveButtons[buttonIndex].addEventListener("click", function () {
    runOneAlgorithm(this.dataset.algorithm);
  });
}

// Add one button to compare all three algorithms at once.
var runAllButton = document.createElement("button");
runAllButton.type = "button";
runAllButton.id = "runAllAlgorithms";
runAllButton.className = "primary-button";
runAllButton.textContent = "Run all three algorithms";
runAllButton.addEventListener("click", runAllAlgorithms);
getAll(".analysis-actions")[0].appendChild(runAllButton);

getElement("themeToggle").addEventListener("click", function () {
  if (currentTheme === "dark") changeTheme("winter");
  else changeTheme("dark");
});

var themeButtons = getAll("[data-theme]");
for (buttonIndex = 0; buttonIndex < themeButtons.length; buttonIndex++) {
  themeButtons[buttonIndex].addEventListener("click", function () {
    changeTheme(this.dataset.theme);
  });
}

getElement("soundToggle").addEventListener("click", function () {
  soundOn = !soundOn;
  this.textContent = soundOn ? "♫ Sound: on" : "♫ Sound: off";
  showMessage(soundOn ? "Sound enabled." : "Sound turned off.");
});

getElement("storyChoiceA").addEventListener("click", function () {
  getElement("storyText").textContent = "You follow the lantern through the snowy trees and discover a trail of glowing numbers.";
  getElement("storyStatus").textContent = "Chapter 2 · You chose the lantern path.";
});

getElement("storyChoiceB").addEventListener("click", function () {
  getElement("storyText").textContent = "The owl shares a map and explains that careful searching reveals the hidden path.";
  getElement("storyStatus").textContent = "Chapter 2 · You asked the owl for guidance.";
});

getElement("previewBtn").addEventListener("click", function () {
  if (gifts < 1) {
    getElement("rewardStatus").textContent = "Complete a puzzle to earn a gift first.";
    return;
  }

  gifts--;
  updateRewards();

  var goalBoard = makeSolvedBoard(boardSize);
  var goalText = "";
  var i;
  for (i = 0; i < goalBoard.length; i++) {
    if (goalBoard[i] === 0) goalText += "□";
    else goalText += goalBoard[i];
    if (i < goalBoard.length - 1) goalText += " · ";
  }

  showMessage("Goal preview: " + goalText);
  getElement("rewardStatus").textContent = "Goal preview shown in the game message.";
});

getElement("extraHintBtn").addEventListener("click", function () {
  if (gifts < 1) {
    getElement("rewardStatus").textContent = "Complete a puzzle to earn a gift first.";
    return;
  }

  gifts--;
  hints++;
  updateRewards();
  getElement("rewardStatus").textContent = "One hint earned.";
});

getElement("refreshScores").addEventListener("click", function () {
  showRecords();
  getElement("apiNotice").textContent = "Showing records saved in this browser. No server database is connected.";
});

getElement("saveScore").addEventListener("click", function () {
  var name = getElement("playerName").value.trim();
  if (name === "") name = "Player";
  saveRecord(name);
  getElement("saveMessage").textContent = "Score saved in this browser.";
  getElement("winDialog").close();
  gifts++;
  updateRewards();
});

getElement("closeDialog").addEventListener("click", function () {
  getElement("winDialog").close();
});

getElement("playerName").addEventListener("keydown", function (event) {
  if (event.key === "Enter") getElement("saveScore").click();
});

// -------------------- Start the game --------------------

try {
  var savedTheme = localStorage.getItem(themeKey);
  if (savedTheme) currentTheme = savedTheme;
} catch (error) {
  // Use the default theme if browser storage is unavailable.
}

changeTheme(currentTheme);
getElement("apiNotice").textContent = "Browser records are stored on this device. No server database is connected.";
resetGame();
showRecords();
updateRewards();
