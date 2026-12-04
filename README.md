Water Quest - Project 6
A responsive browser game inspired by charity: water. Built with HTML, CSS, and vanilla JavaScript.
Files
- index.html - page structure, difficulty controls, mission information, and charity: water links.
- styles.css - responsive layout, game styling, animations, and Lato font.
- script.js - gameplay, difficulty settings, scoring, DOM updates, milestones, sound effects, timer, and confetti.
Run locally
Keep all three files in the same folder and open index.html in a web browser. An internet connection is needed to load the Google Font; the page uses Arial as a fallback.
How to play
1. Choose Easy, Normal, or Hard.
2. Press Start Game.
3. Click yellow jerry cans to earn 10 points.
4. Avoid dirty-water drops. Penalties depend on difficulty.
5. Reach the score goal before the timer runs out.
6. Use Reset to start over. Sound can be turned on or off.
Difficulty settings
- Easy: 40 seconds, 40-point goal, slower targets, 15% dirty-water chance, 5-point penalty.
- Normal: 30 seconds, 50-point goal, standard pace, 25% dirty-water chance, 5-point penalty.
- Hard: 20 seconds, 70-point goal, faster targets, 40% dirty-water chance, 10-point penalty.
Project 6 enhancements
- Difficulty modes change the timer, goal, target speed, obstacle chance, and penalty.
- Targets are created and removed from the DOM as the player interacts with them.
- Footer links to charity: water and its donation page.
- Lato font provides a clean sans-serif look similar to the brand's modern style.
- Sound effects are generated with the Web Audio API; no external audio files are required.
- Milestone messages are stored in an array and triggered when score thresholds are reached.
- Existing reset, score, timer, obstacle, and confetti features are retained.