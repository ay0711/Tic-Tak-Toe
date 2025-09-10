// ...existing code...
// Ensure restart button works after win/draw
// Attach event listener after DOM elements are initialized
const board = document.getElementById('board');
const status = document.getElementById('status');
const restartBtn = document.getElementById('restartBtn');
const modeBtn = document.getElementById('modeBtn');
const scoreDiv = document.getElementById('score');
const difficultySelect = document.getElementById('difficulty');
const playerXInput = document.getElementById('playerX');
const playerOInput = document.getElementById('playerO');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const historyDiv = document.getElementById('history');
const themeBtn = document.getElementById('themeBtn');
const themeIcon = document.getElementById('themeIcon');

let cells = [];
let currentPlayer = 'X';
let gameActive = true;
let modeAI = false;
let score = { X: 0, O: 0, Draw: 0 };
let difficulty = 'easy';
let moveHistory = [];
let redoHistory = [];
let playerNames = { X: 'X', O: 'O' };
let theme = 'light';

function renderBoard() {
  board.innerHTML = '';
  cells = Array(9).fill('');
  moveHistory = [];
  redoHistory = [];
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i;
    cell.addEventListener('click', onCellClick);
    board.appendChild(cell);
  }
  status.textContent = `Player ${playerNames[currentPlayer]}'s turn`;
}

function onCellClick(e) {
  const idx = e.target.dataset.index;
  if (!gameActive || cells[idx]) return;
  cells[idx] = currentPlayer;
  e.target.textContent = currentPlayer;
  e.target.classList.remove('winner');
  moveHistory.push({ idx, player: currentPlayer });
  redoHistory = [];
  playSound('move');
  if (checkWinner()) {
    status.textContent = `Player ${playerNames[currentPlayer]} wins!`;
    score[currentPlayer]++;
    highlightWinner();
    gameActive = false;
    playSound('win');
  } else if (cells.every(cell => cell)) {
    status.textContent = "It's a draw!";
    score.Draw++;
    gameActive = false;
    playSound('draw');
  } else {
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    status.textContent = `Player ${playerNames[currentPlayer]}'s turn`;
    if (modeAI && currentPlayer === 'O' && gameActive) {
      setTimeout(aiMove, 500);
    }
  }
  updateScore();
  updateHistory();
}

function checkWinner() {
  const winPatterns = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  return winPatterns.some(pattern => {
    const [a,b,c] = pattern;
    return cells[a] && cells[a] === cells[b] && cells[a] === cells[c];
  });
}

function getWinnerPattern() {
  const winPatterns = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  for (let pattern of winPatterns) {
    const [a,b,c] = pattern;
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return pattern;
    }
  }
  return null;
}

function highlightWinner() {
  const pattern = getWinnerPattern();
  if (pattern) {
    pattern.forEach(idx => {
      board.children[idx].classList.add('winner');
      board.children[idx].animate([
        { background: '#d1e7dd' },
        { background: '#fff' },
        { background: '#d1e7dd' }
      ], { duration: 600, iterations: 2 });
    });
  }
}

function restartGame() {
  currentPlayer = 'X';
  gameActive = true;
  renderBoard();
  updateScore();
}

function updateScore() {
  scoreDiv.textContent = `${playerNames.X}: ${score.X} | ${playerNames.O}: ${score.O} | Draws: ${score.Draw}`;
}

function aiMove() {
  let idx;
  if (difficulty === 'easy') {
    let empty = cells.map((v,i) => v ? null : i).filter(v => v !== null);
    if (empty.length === 0) return;
    idx = empty[Math.floor(Math.random() * empty.length)];
  } else if (difficulty === 'medium') {
    idx = findWinningMove('O') ?? findWinningMove('X');
    if (idx === undefined) {
      let empty = cells.map((v,i) => v ? null : i).filter(v => v !== null);
      if (empty.length === 0) return;
      idx = empty[Math.floor(Math.random() * empty.length)];
    }
  } else {
    idx = minimaxMove();
  }
  cells[idx] = 'O';
  let cellDiv = board.children[idx];
  cellDiv.textContent = 'O';
  cellDiv.classList.remove('winner');
  moveHistory.push({ idx, player: 'O' });
  playSound('move');
  if (checkWinner()) {
    status.textContent = `Player ${playerNames['O']} wins!`;
    score['O']++;
    highlightWinner();
    gameActive = false;
    playSound('win');
  } else if (cells.every(cell => cell)) {
    status.textContent = "It's a draw!";
    score.Draw++;
    gameActive = false;
    playSound('draw');
  } else {
    currentPlayer = 'X';
    status.textContent = `Player ${playerNames['X']}'s turn`;
  }
  updateScore();
  updateHistory();

  function findWinningMove(player) {
    const winPatterns = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let pattern of winPatterns) {
      const [a,b,c] = pattern;
      const vals = [cells[a], cells[b], cells[c]];
      if (vals.filter(v => v === player).length === 2 && vals.includes('')) {
        return pattern[vals.indexOf('')];
      }
    }
    return undefined;
  }

  function minimaxMove() {
    let bestScore = -Infinity;
    let move;
    for (let i = 0; i < 9; i++) {
      if (!cells[i]) {
        cells[i] = 'O';
        let score = minimax(cells, 0, false);
        cells[i] = '';
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  }

  function minimax(board, depth, isMaximizing) {
    const winner = getWinner(board);
    if (winner === 'O') return 10 - depth;
    if (winner === 'X') return depth - 10;
    if (board.every(cell => cell)) return 0;
    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'O';
          let score = minimax(board, depth + 1, false);
          board[i] = '';
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'X';
          let score = minimax(board, depth + 1, true);
          board[i] = '';
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  }

  function getWinner(board) {
    const winPatterns = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let pattern of winPatterns) {
      const [a,b,c] = pattern;
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  }
}

undoBtn.addEventListener('click', () => {
  if (!moveHistory.length) return;
  const last = moveHistory.pop();
  cells[last.idx] = '';
  board.children[last.idx].textContent = '';
  currentPlayer = last.player;
  redoHistory.push(last);
  gameActive = true;
  status.textContent = `Player ${playerNames[currentPlayer]}'s turn`;
});

redoBtn.addEventListener('click', () => {
  if (!redoHistory.length) return;
  const next = redoHistory.pop();
  cells[next.idx] = next.player;
  board.children[next.idx].textContent = next.player;
  moveHistory.push(next);
  currentPlayer = next.player === 'X' ? 'O' : 'X';
  gameActive = true;
  status.textContent = `Player ${playerNames[currentPlayer]}'s turn`;
});

playerXInput.addEventListener('input', (e) => {
  playerNames.X = e.target.value || 'X';
  updateScore();
});
playerOInput.addEventListener('input', (e) => {
  playerNames.O = e.target.value || 'O';
  updateScore();
});

difficultySelect.addEventListener('change', (e) => {
  difficulty = e.target.value;
  restartGame();
});

modeBtn.addEventListener('click', () => {
  modeAI = !modeAI;
  modeBtn.textContent = modeAI ? 'Switch to 2 Player' : 'Switch to AI';
  restartGame();
});

themeBtn.addEventListener('click', () => {
  theme = theme === 'light' ? 'dark' : 'light';
  document.body.className = theme === 'dark' ? 'bg-dark text-light' : '';
  themeIcon.className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon';

// Ensure restart button works after win/draw
restartBtn.addEventListener('click', () => {
  currentPlayer = 'X';
  gameActive = true;
  renderBoard();
  updateScore();
});
});
// Set initial icon
themeIcon.className = theme === 'dark' ? 'bi bi-sun' : 'bi bi-moon';

function updateHistory() {
  // Removed player history display
}

function playSound(type) {
  let ctx = new (window.AudioContext || window.webkitAudioContext)();
  let o = ctx.createOscillator();
  let g = ctx.createGain();
  o.connect(g); g.connect(ctx.destination);
  if (type === 'move') o.frequency.value = 440;
  if (type === 'win') o.frequency.value = 880;
  if (type === 'draw') o.frequency.value = 220;
  g.gain.value = 0.1;
  o.type = 'sine';
  o.start();
  o.stop(ctx.currentTime + 0.15);
}

// Initial render
renderBoard();
updateScore();
