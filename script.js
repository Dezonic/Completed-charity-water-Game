
// Water Quest Game
// Main game settings
const GAME_LENGTH = 30;
const POINTS_PER_CAN = 10;
const DIRTY_WATER_PENALTY = 5;
const WINNING_SCORE = 50;
const SPAWN_SPEED = 900;
const DIRTY_WATER_CHANCE = 0.25;

// Connect JavaScript to HTML elements
const scoreElement = document.getElementById("score");
const timerElement = document.getElementById("timer");
const cansFoundElement = document.getElementById("cans-found");
const feedbackElement = document.getElementById("feedback");

const startButton = document.getElementById("start-button");
const resetButton = document.getElementById("reset-button");

const gameSpots = Array.from(
    document.querySelectorAll(".game-spot")
);

const confettiLayer = document.getElementById("confetti-layer");

// Game variables
let score = 0;
let cansFound = 0;
let timeLeft = GAME_LENGTH;

let gameRunning = false;
let timerInterval = null;
let spawnInterval = null;

let activeSpot = null;
let activeTargetType = null;

let roundHasBeenWon = false;
let nextMilestone = 20;


// Update score, timer, and cans found on screen
function updateDisplay() {
    scoreElement.textContent = score;

    timerElement.innerHTML =
        `${timeLeft}<span class="stat-unit">s</span>`;

    cansFoundElement.textContent = cansFound;
}


// Clear all targets from the game board
function clearTargets() {

    gameSpots.forEach((spot) => {

        spot.classList.remove(
            "can-target",
            "dirty-target"
        );

        spot.innerHTML = "";
        spot.disabled = !gameRunning;

        spot.setAttribute(
            "aria-label",
            "Empty game space"
        );

    });

    activeSpot = null;
    activeTargetType = null;
}


// Select a random space for a new target
function showRandomTarget() {

    if (!gameRunning) return;

    clearTargets();

    // Choose a random game space
    const randomIndex = Math.floor(
        Math.random() * gameSpots.length
    );

    const spot = gameSpots[randomIndex];

    // Decide whether the target is clean or dirty water
    const isDirtyWater =
        Math.random() < DIRTY_WATER_CHANCE;

    activeSpot = spot;

    activeTargetType = isDirtyWater
        ? "dirty"
        : "can";

    spot.disabled = false;

    // Display dirty water
    if (isDirtyWater) {

        spot.classList.add("dirty-target");

        spot.innerHTML =
            '<span class="dirty-drop" aria-hidden="true">💧</span>';

        spot.setAttribute(
            "aria-label",
            "Dirty water obstacle. Click to lose 5 points."
        );

    }

    // Display a yellow water can
    else {

        spot.classList.add("can-target");

        spot.innerHTML =
            '<span class="jerry-can" aria-hidden="true"></span>';

        spot.setAttribute(
            "aria-label",
            "Yellow water can. Click to earn 10 points."
        );

    }

}


// Display feedback messages
function showFeedback(message, type = "") {

    feedbackElement.textContent = message;

    feedbackElement.className =
        `feedback ${type}`;

}


// Check whether the player reaches a milestone
function checkMilestone() {

    if (score >= nextMilestone) {

        showFeedback(
            `Great job! You reached ${nextMilestone} points! Keep going!`,
            "good"
        );

        nextMilestone += 10;

    }

}


// Handle clicks on the game board
function handleSpotClick(event) {

    const clickedSpot = event.currentTarget;

    // Ignore empty spaces and clicks after the game ends
    if (
        !gameRunning ||
        clickedSpot !== activeSpot ||
        !activeTargetType
    ) {
        return;
    }

    // Reward the player for collecting a yellow can
    if (activeTargetType === "can") {

        score += POINTS_PER_CAN;
        cansFound += 1;

        showFeedback(
            `Nice catch! +${POINTS_PER_CAN} points.`,
            "good"
        );

        checkMilestone();

    }

    // Penalize the player for clicking dirty water
    else {

        score = Math.max(
            0,
            score - DIRTY_WATER_PENALTY
        );

        showFeedback(
            `Oops! Dirty water. -${DIRTY_WATER_PENALTY} points.`,
            "bad"
        );

    }

    updateDisplay();

    clearTargets();

    // Check whether the player has won
    if (score >= WINNING_SCORE) {

        endGame(true);

    }

}


// Create confetti when the player wins
function celebrateWin() {

    const confettiColors = [
        "#ffc907",
        "#2e9df7",
        "#16324a",
        "#73c7e8",
        "#f28c28"
    ];

    confettiLayer.innerHTML = "";

    // Generate 90 pieces of confetti
    for (let i = 0; i < 90; i++) {

        const piece = document.createElement("span");

        piece.className = "confetti-piece";

        piece.style.left =
            `${Math.random() * 100}%`;

        piece.style.backgroundColor =
            confettiColors[
                Math.floor(
                    Math.random() * confettiColors.length
                )
            ];

        piece.style.animationDelay =
            `${Math.random() * 0.6}s`;

        piece.style.setProperty(
            "--drift",
            `${Math.random() * 180 - 90}px`
        );

        confettiLayer.appendChild(piece);

    }

    // Remove confetti after the animation
    window.setTimeout(() => {

        confettiLayer.innerHTML = "";

    }, 3500);

}


// End the game
function endGame(didWin) {

    gameRunning = false;

    // Stop both timers
    window.clearInterval(timerInterval);
    window.clearInterval(spawnInterval);

    timerInterval = null;
    spawnInterval = null;

    clearTargets();

    startButton.disabled = false;
    startButton.textContent = "Play Again";

    // Display a winning message
    if (didWin) {

        roundHasBeenWon = true;

        showFeedback(
            "You did it! You reached 50 points. Great work!",
            "win"
        );

        celebrateWin();

    }

    // Display a game-over message
    else {

        showFeedback(
            `Time's up! You finished with ${score} points. Press Play Again to try again.`,
            ""
        );

    }

}


// Start the game
function startGame() {

    if (gameRunning) return;

    // Start a fresh round if the previous game ended
    if (
        roundHasBeenWon ||
        timeLeft === 0 ||
        score > 0 ||
        cansFound > 0
    ) {

        resetGame();

    }

    gameRunning = true;
    roundHasBeenWon = false;

    startButton.disabled = true;
    startButton.textContent = "Game Running...";

    gameSpots.forEach((spot) => {

        spot.disabled = false;

    });

    showFeedback(
        "Go! Collect the yellow cans and avoid dirty water!"
    );

    // Show the first target
    showRandomTarget();

    // Countdown timer
    timerInterval = window.setInterval(() => {

        timeLeft--;

        updateDisplay();

        if (timeLeft <= 0) {

            timeLeft = 0;

            updateDisplay();

            endGame(false);

        }

    }, 1000);


    // Spawn a new target every 900 milliseconds
    spawnInterval = window.setInterval(
        showRandomTarget,
        SPAWN_SPEED
    );

}


// Reset the game
function resetGame() {

    // Stop existing timers
    window.clearInterval(timerInterval);
    window.clearInterval(spawnInterval);

    timerInterval = null;
    spawnInterval = null;

    // Reset all game values
    score = 0;
    cansFound = 0;
    timeLeft = GAME_LENGTH;

    gameRunning = false;
    roundHasBeenWon = false;

    nextMilestone = 20;

    // Reset the display and game board
    clearTargets();

    updateDisplay();

    showFeedback(
        "Press Start Game when you are ready!"
    );

    startButton.disabled = false;
    startButton.textContent = "Start Game";

    // Remove any remaining confetti
    confettiLayer.innerHTML = "";

}


// Connect buttons to their functions
startButton.addEventListener(
    "click",
    startGame
);

resetButton.addEventListener(
    "click",
    resetGame
);


// Allow the player to click each game space
gameSpots.forEach((spot) => {

    spot.addEventListener(
        "click",
        handleSpotClick
    );

});


// Initialize the game when the page loads
resetGame();
