
// Water Quest - Project 6 Final Version
// Includes difficulty modes, DOM updates, milestones, and sound effects.

// Difficulty settings
const DIFFICULTIES = {
  easy: {
    time: 40,
    goal: 40,
    spawnSpeed: 1100,
    dirtyChance: 0.15,
    penalty: 5
  },
  normal: {
    time: 30,
    goal: 50,
    spawnSpeed: 900,
    dirtyChance: 0.25,
    penalty: 5
  },
  hard: {
    time: 20,
    goal: 70,
    spawnSpeed: 650,
    dirtyChance: 0.40,
    penalty: 10
  }
};

const POINTS_PER_CAN = 10;

// Milestone messages
const MILESTONES = [
  { score: 10, message: "First can collected! You're making progress!" },
  { score: 20, message: "20 points! Keep the momentum going!" },
  { score: 30, message: "Halfway there! You're doing great!" },
  { score: 40, message: "40 points! Clean-water champion in the making!" },
  { score: 50, message: "50 points! Amazing work!" },
  { score: 60, message: "60 points! Almost unstoppable!" }
];

// Connect JavaScript to HTML elements
const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("timer");
const cansFoundElement = document.getElementById("cans-found");
const feedbackElement = document.getElementById("feedback");

const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");
const difficultySelect = document.getElementById("difficulty");
const soundButton = document.getElementById("sound-button");

const goalPill = document.getElementById("goal-pill");
const gameInstruction = document.getElementById("game-instruction");
const gameNote = document.getElementById("game-note");

const gameSpots = Array.from(
  document.querySelectorAll(".game-spot")
);

const confettiLayer = document.getElementById("confetti-layer");

// Game variables
let score = 0;
let cansFound = 0;
let timeLeft = DIFFICULTIES.normal.time;

let gameRunning = false;
let timerInterval = null;
let spawnTimeout = null;

let activeSpot = null;
let activeTargetType = null;

let soundEnabled = true;
let reachedMilestones = [];
let audioContext = null;

// Get the selected difficulty settings
function currentSettings() {
  return DIFFICULTIES[difficultySelect.value] ||
    DIFFICULTIES.normal;
}

// Update the score, timer, and cans found
function updateDisplay() {
  scoreElement.textContent = score;

  timerElement.innerHTML =
    `${timeLeft}<span class="stat-unit">s</span>`;

  cansFoundElement.textContent = cansFound;
}

// Display messages to the player
function showFeedback(message, type = "") {
  feedbackElement.textContent = message;
  feedbackElement.className = `feedback ${type}`;
}

// Generate sound effects using the Web Audio API
function playSound(kind) {
  if (!soundEnabled) return;

  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    const sounds = {
      collect: {
        frequency: 660,
        end: 990,
        duration: 0.13
      },

      penalty: {
        frequency: 220,
        end: 150,
        duration: 0.2
      },

      click: {
        frequency: 420,
        end: 520,
        duration: 0.07
      },

      win: {
        frequency: 523,
        end: 1046,
        duration: 0.35
      }
    };

    const settings = sounds[kind] || sounds.click;

    oscillator.type = "sine";

    oscillator.frequency.setValueAtTime(
      settings.frequency,
      audioContext.currentTime
    );

    oscillator.frequency.linearRampToValueAtTime(
      settings.end,
      audioContext.currentTime + settings.duration
    );

    gain.gain.setValueAtTime(
      0.0001,
      audioContext.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.12,
      audioContext.currentTime + 0.015
    );

    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      audioContext.currentTime + settings.duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();

    oscillator.stop(
      audioContext.currentTime + settings.duration + 0.02
    );

  } catch (error) {
    // The game still works if audio is unavailable.
  }
}

// Remove the current target from the game board
function clearActiveTarget() {
  if (activeSpot) {
    activeSpot.classList.remove(
      "can-target",
      "dirty-target"
    );

    activeSpot.replaceChildren();

    activeSpot.disabled = true;

    activeSpot.setAttribute(
      "aria-label",
      "Empty game space"
    );
  }

  activeSpot = null;
  activeTargetType = null;
}

// Clear every space on the game board
function clearBoard() {
  gameSpots.forEach((spot) => {
    spot.classList.remove(
      "can-target",
      "dirty-target"
    );

    spot.replaceChildren();
    spot.disabled = true;

    spot.setAttribute(
      "aria-label",
      "Empty game space"
    );
  });

  activeSpot = null;
  activeTargetType = null;
}

// Create a random water can or dirty water obstacle
function showRandomTarget() {
  if (!gameRunning) return;

  clearActiveTarget();

  const randomIndex = Math.floor(
    Math.random() * gameSpots.length
  );

  const spot = gameSpots[randomIndex];

  const isDirty =
    Math.random() < currentSettings().dirtyChance;

  activeSpot = spot;

  activeTargetType = isDirty ? "dirty" : "can";

  spot.disabled = false;

  // Create the target dynamically
  const target = document.createElement("span");

  target.setAttribute("aria-hidden", "true");

  if (isDirty) {
    spot.classList.add("dirty-target");

    target.className = "dirty-drop";
    target.textContent = "💧";

    spot.setAttribute(
      "aria-label",
      `Dirty water obstacle. Click to lose ${currentSettings().penalty} points.`
    );

  } else {
    spot.classList.add("can-target");

    target.className = "jerry-can";

    spot.setAttribute(
      "aria-label",
      `Yellow water can. Click to earn ${POINTS_PER_CAN} points.`
    );
  }

  spot.appendChild(target);
}

// Schedule the next target
function scheduleNextTarget() {
  window.clearTimeout(spawnTimeout);

  if (!gameRunning) return;

  spawnTimeout = window.setTimeout(() => {
    showRandomTarget();
    scheduleNextTarget();
  }, currentSettings().spawnSpeed);
}

// Check whether the player has reached a milestone
function checkMilestones() {
  const milestone = MILESTONES.find((item) =>
    score >= item.score &&
    !reachedMilestones.includes(item.score)
  );

  if (milestone) {
    reachedMilestones.push(milestone.score);

    showFeedback(
      milestone.message,
      "good"
    );
  }
}

// Handle player clicks on the game board
function handleSpotClick(event) {
  const clickedSpot = event.currentTarget;

  if (
    !gameRunning ||
    clickedSpot !== activeSpot ||
    !activeTargetType
  ) {
    return;
  }

  if (activeTargetType === "can") {

    score += POINTS_PER_CAN;
    cansFound += 1;

    playSound("collect");

    showFeedback(
      `Nice catch! +${POINTS_PER_CAN} points.`,
      "good"
    );

    checkMilestones();

  } else {

    score = Math.max(
      0,
      score - currentSettings().penalty
    );

    playSound("penalty");

    showFeedback(
      `Dirty water! -${currentSettings().penalty} points.`,
      "bad"
    );
  }

  updateDisplay();

  // Remove the clicked target from the DOM
  clearActiveTarget();

  // Check if the player has won
  if (score >= currentSettings().goal) {
    endGame(true);

  } else {

    window.clearTimeout(spawnTimeout);

    spawnTimeout = window.setTimeout(() => {
      showRandomTarget();
      scheduleNextTarget();
    }, 250);
  }
}

// Display confetti when the player wins
function celebrateWin() {
  const colors = [
    "#ffc907",
    "#2e9df7",
    "#16324a",
    "#73c7e8",
    "#f28c28"
  ];

  confettiLayer.replaceChildren();

  for (let i = 0; i < 90; i += 1) {
    const piece = document.createElement("span");

    piece.className = "confetti-piece";

    piece.style.left = `${Math.random() * 100}%`;

    piece.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    piece.style.animationDelay =
      `${Math.random() * 0.6}s`;

    piece.style.setProperty(
      "--drift",
      `${Math.random() * 180 - 90}px`
    );

    confettiLayer.appendChild(piece);
  }

  window.setTimeout(() => {
    confettiLayer.replaceChildren();
  }, 3500);
}

// End the game
function endGame(didWin) {
  gameRunning = false;

  window.clearInterval(timerInterval);
  window.clearTimeout(spawnTimeout);

  timerInterval = null;
  spawnTimeout = null;

  clearBoard();

  startButton.disabled = false;
  startButton.textContent = "Play Again";

  if (didWin) {

    playSound("win");

    showFeedback(
      `You did it! You reached ${currentSettings().goal} points. Great work!`,
      "win"
    );

    celebrateWin();

  } else {

    showFeedback(
      `Time's up! You finished with ${score} points. Try another round!`
    );
  }
}

// Update game information when difficulty changes
function updateDifficultyInfo() {
  const settings = currentSettings();

  timeLeft = settings.time;

  goalPill.textContent =
    `GOAL: ${settings.goal} POINTS`;

  gameNote.textContent =
    `Reach ${settings.goal} points in ${settings.time} seconds to win.`;

  gameInstruction.textContent =
    `Tap a yellow can (+${POINTS_PER_CAN}). Avoid dirty water (-${settings.penalty}).`;

  updateDisplay();
}

// Start a new game
function startGame() {
  if (gameRunning) return;

  resetGame(false);

  gameRunning = true;

  startButton.disabled = true;
  startButton.textContent = "Game Running...";

  gameSpots.forEach((spot) => {
    spot.disabled = true;
  });

  showFeedback(
    "Go! Collect the yellow cans and avoid dirty water!"
  );

  playSound("click");

  showRandomTarget();

  scheduleNextTarget();

  // Countdown timer
  timerInterval = window.setInterval(() => {

    timeLeft -= 1;

    updateDisplay();

    if (timeLeft <= 0) {

      timeLeft = 0;

      updateDisplay();

      endGame(false);
    }

  }, 1000);
}

// Reset the game
function resetGame(updateMessage = true) {
  window.clearInterval(timerInterval);
  window.clearTimeout(spawnTimeout);

  timerInterval = null;
  spawnTimeout = null;

  score = 0;
  cansFound = 0;

  timeLeft = currentSettings().time;

  gameRunning = false;

  reachedMilestones = [];

  clearBoard();

  confettiLayer.replaceChildren();

  updateDifficultyInfo();

  startButton.disabled = false;
  startButton.textContent = "Start Game";

  if (updateMessage) {
    showFeedback(
      "Choose a difficulty and press Start Game when you're ready!"
    );
  }
}

// Button event listeners
startButton.addEventListener("click", startGame);

resetButton.addEventListener("click", () => {
  playSound("click");
  resetGame();
});

// Difficulty selection
difficultySelect.addEventListener("change", () => {

  if (gameRunning) {
    endGame(false);
  }

  resetGame();

  showFeedback(
    `Difficulty changed to ${difficultySelect.options[difficultySelect.selectedIndex].text}. Ready when you are!`
  );
});

// Sound toggle
soundButton.addEventListener("click", () => {

  soundEnabled = !soundEnabled;

  soundButton.textContent =
    soundEnabled ? "🔊 Sound on" : "🔇 Sound off";

  soundButton.setAttribute(
    "aria-pressed",
    String(soundEnabled)
  );

  if (soundEnabled) {
    playSound("click");
  }
});

// Make all game spaces clickable
gameSpots.forEach((spot) => {
  spot.addEventListener("click", handleSpotClick);
});

// Initialize the game
resetGame();
