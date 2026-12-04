Water Quest — charity: water Game Prototype
A 30-second browser game built with plain HTML, CSS, and JavaScript. Collect yellow jerry cans for points and avoid dirty-water obstacles.
Files
- index.html — page structure and game elements
- styles.css — layout, colors, responsive design, and animations
- script.js — scoring, timer, random targets, obstacles, reset, and win celebration
How to play
1. Open index.html in a web browser.
2. Select Start Game.
3. Click yellow jerry cans to earn 10 points.
4. Avoid dirty-water drops. Clicking one deducts 5 points (the score cannot go below zero).
5. Reach 50 points before the 30-second timer ends to win.
6. Select Reset to start over at any time.
Customize the game
At the top of script.js, you can change:
- GAME_LENGTH — number of seconds in a round
- POINTS_PER_CAN — points earned for each can
- DIRTY_WATER_PENALTY — points lost for dirty water
- WINNING_SCORE — score needed to win
- SPAWN_SPEED — how often a new target appears, in milliseconds
- DIRTY_WATER_CHANCE — probability of a dirty-water obstacle (0.25 means 25%)
Publish with GitHub Pages
1. Create or open the GitHub repository for this project.
2. Upload index.html, styles.css, and script.js to the repository's root folder. You can also include this README.
3. Open the repository's Settings tab.
4. Select Pages from the left-side menu.
5. Under Build and deployment, choose Deploy from a branch.
6. Select the main branch and the / (root) folder, then save.
7. Wait for GitHub Pages to publish the site. The published address usually follows this format: https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/.
8. Open the published link in a private/incognito browser window to confirm that it works.
This is an educational student prototype inspired by charity: water. It is not an official charity: water product.