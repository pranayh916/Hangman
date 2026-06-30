const wordDisplay = document.getElementById("word-display");
const wrongCountEl = document.getElementById("wrong-count");
const messageEl = document.getElementById("message");
const keyboardEl = document.getElementById("keyboard");
const newGameBtn = document.getElementById("new-game-btn");

const BODY_PARTS = [
  "part-head",
  "part-body",
  "part-arm-left",
  "part-arm-right",
  "part-leg-left",
  "part-leg-right",
];

const ALPHABET = "abcdefghijklmnopqrstuvwxyz".split("");

let gameOver = false;

function buildKeyboard() {
  keyboardEl.innerHTML = "";
  ALPHABET.forEach((letter) => {
    const btn = document.createElement("button");
    btn.classList.add("key-btn");
    btn.textContent = letter;
    btn.dataset.letter = letter;
    btn.addEventListener("click", () => handleGuess(letter, btn));
    keyboardEl.appendChild(btn);
  });
}

function updateHangmanDrawing(wrongCount) {
  BODY_PARTS.forEach((id, index) => {
    const el = document.getElementById(id);
    if (index < wrongCount) {
      el.classList.remove("hidden");
    } else {
      el.classList.add("hidden");
    }
  });
}

function resetKeyboard() {
  document.querySelectorAll(".key-btn").forEach((btn) => {
    btn.disabled = false;
    btn.classList.remove("correct", "wrong");
  });
}

async function handleGuess(letter, btn) {
  if (gameOver) return;

  btn.disabled = true;

  try {
    const response = await fetch("/guess", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ letter }),
    });
    const data = await response.json();

    wordDisplay.textContent = data.display_word;
    wrongCountEl.textContent = data.wrong_guesses;
    messageEl.textContent = data.message;
    updateHangmanDrawing(data.wrong_guesses);

    if (data.guessed_letters.includes(letter)) {
      btn.classList.add(data.correct ? "correct" : "wrong");
    }

    if (data.status === "won") {
      wordDisplay.classList.add("won");
      gameOver = true;
      disableAllKeys();
    } else if (data.status === "lost") {
      wordDisplay.classList.add("lost");
      gameOver = true;
      disableAllKeys();
    }
  } catch (err) {
    messageEl.textContent = "Connection error. Please try again.";
    btn.disabled = false;
  }
}

function disableAllKeys() {
  document.querySelectorAll(".key-btn").forEach((btn) => (btn.disabled = true));
}

async function startNewGame() {
  gameOver = false;
  wordDisplay.classList.remove("won", "lost");
  messageEl.textContent = "Guess a letter to begin!";

  try {
    const response = await fetch("/new-game", { method: "POST" });
    const data = await response.json();

    wordDisplay.textContent = data.display_word;
    wrongCountEl.textContent = data.wrong_guesses;
    updateHangmanDrawing(0);
    resetKeyboard();
  } catch (err) {
    messageEl.textContent = "Connection error starting new game.";
  }
}

newGameBtn.addEventListener("click", startNewGame);

// Initialize on page load
buildKeyboard();
startNewGame();

// Allow physical keyboard input too
document.addEventListener("keydown", (e) => {
  const letter = e.key.toLowerCase();
  if (ALPHABET.includes(letter)) {
    const btn = document.querySelector(`.key-btn[data-letter="${letter}"]`);
    if (btn && !btn.disabled) {
      handleGuess(letter, btn);
    }
  }
});
