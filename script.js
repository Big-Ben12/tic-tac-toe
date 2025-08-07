// Score tracking
let scores = {
  player1: 0,
  player2: 0,
  draws: 0,
};

// DOM Elements
const form = document.getElementById("player-form");
const gameSection = document.querySelector(".game");
const restartBtn = document.getElementById("restart");
const homeBtn = document.getElementById("home");

// Player factory
const Player = (name, marker) => {
  return { name, marker };
};

// Game Board Module
const GameBoard = (() => {
  let board = ["", "", "", "", "", "", "", "", ""];
  const getBoard = () => board;

  const setCell = (index, marker) => {
    if (board[index] === "") {
      board[index] = marker;
      return true;
    }
    return false;
  };

  const reset = () => {
    board = ["", "", "", "", "", "", "", "", ""];
  };

  return { getBoard, setCell, reset };
})();

// Display Controller Module
const DisplayController = (() => {
  const boardElement = document.getElementById("board");
  const messageElement = document.getElementById("message");

  const render = () => {
    boardElement.innerHTML = "";
    GameBoard.getBoard().forEach((cell, index) => {
      const cellDiv = document.createElement("div");
      cellDiv.classList.add("cell");
      cellDiv.textContent = cell;
      cellDiv.addEventListener("click", () => {
        GameController.playRound(index);
        render();
      });
      boardElement.appendChild(cellDiv);
    });
  };

  const setMessage = (msg) => {
    messageElement.textContent = msg;
  };

  return { render, setMessage };
})();

// Game Controller Module
const GameController = (() => {
  let player1, player2, currentPlayer;
  let isOver = false;

  const initPlayers = (name1, marker1, name2, marker2) => {
    player1 = Player(name1, marker1);
    player2 = Player(name2, marker2);
    currentPlayer = player1;
  };

const playRound = (index) => {
  if (isOver) return;

  if (GameBoard.setCell(index, currentPlayer.marker)) {
    if (checkWin(currentPlayer.marker)) {
      DisplayController.setMessage(`${currentPlayer.name} wins!`);
      if (currentPlayer === player1) scores.player1++;
      else scores.player2++;
      updateScoreboard();
      isOver = true;

      // Auto-restart after short delay
      setTimeout(() => {
        restart();
      }, 2000); // 2 seconds
    } else if (isDraw()) {
      DisplayController.setMessage("It's a draw!");
      scores.draws++;
      updateScoreboard();
      isOver = true;

      // Auto-restart after short delay
      setTimeout(() => {
        restart();
      }, 2000);
    } else {
      switchPlayer();
      DisplayController.setMessage(`${currentPlayer.name}'s turn`);
    }
  }
};

  const switchPlayer = () => {
    currentPlayer = currentPlayer === player1 ? player2 : player1;
  };

  const checkWin = (marker) => {
    const winCombos = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
      [0, 4, 8], [2, 4, 6],            // Diagonals
    ];

    return winCombos.some(combo =>
      combo.every(index => GameBoard.getBoard()[index] === marker)
    );
  };

  const isDraw = () => {
    return GameBoard.getBoard().every(cell => cell !== "");
  };

  const restart = () => {
  GameBoard.reset();
  isOver = false;

  // Swap starting player
  currentPlayer = currentPlayer === player1 ? player2 : player1;

  DisplayController.render();
  DisplayController.setMessage(`${currentPlayer.name}'s turn`);
};


  return { initPlayers, playRound, restart };
})();

// Update Scoreboard UI
function updateScoreboard() {
  document.getElementById("score-p1").textContent = scores.player1;
  document.getElementById("score-p2").textContent = scores.player2;
  document.getElementById("score-draw").textContent = scores.draws;
}

// Handle form submission
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name1 = document.getElementById("player1-name").value.trim();
  const name2 = document.getElementById("player2-name").value.trim();

  const marker1 = document.querySelector('input[name="player1-marker"]:checked')?.value;
  const marker2 = document.querySelector('input[name="player2-marker"]:checked')?.value;

  if (!marker1 || !marker2) {
    alert("Please select a marker for both players.");
    return;
  }

  if (marker1 === marker2) {
    alert("Players must choose different markers.");
    return;
  }

  GameController.initPlayers(name1, marker1, name2, marker2);
  GameController.restart();

  document.getElementById("score-p1-name").textContent = name1;
  document.getElementById("score-p2-name").textContent = name2;
  updateScoreboard();

  // Show game, hide form
  gameSection.style.display = "flex";
  form.style.display = "none";
});


// Home: reload the page
homeBtn.addEventListener("click", () => {
  location.reload();
});
