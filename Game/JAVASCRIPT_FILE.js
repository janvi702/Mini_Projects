    <script>
        /**
         * Tic Tac Toe Game Logic & UI Controller
         */
        document.addEventListener('DOMContentLoaded', () => {
            // DOM Elements
            const boardEl = document.getElementById('board');
            const cells = Array.from(document.querySelectorAll('.cell'));
            const statusText = document.getElementById('status-text');
            const turnDot = document.getElementById('turn-dot');
            const winLine = document.getElementById('win-line');
            const newGameBtn = document.getElementById('new-game-btn');
            const resetScoresBtn = document.getElementById('reset-scores-btn');

            // Scoreboard Elements
            const scoreXEl = document.getElementById('score-x');
            const scoreOEl = document.getElementById('score-o');
            const scoreDrawEl = document.getElementById('score-draw');
            const cardX = document.getElementById('card-x');
            const cardO = document.getElementById('card-o');

            // Game State
            let boardState = Array(9).fill(null);
            let currentPlayer = 'X';
            let startingPlayer = 'X';
            let isGameActive = true;
            let scores = { X: 0, O: 0, draw: 0 };

            // Winning Combinations & Line Geometry (percentages relative to board container)
            const WINNING_CONDITIONS = [
                { combo: [0, 1, 2], line: { top: '16.66%', left: '5%', width: '90%', rotate: '0deg' } },    // Top row
                { combo: [3, 4, 5], line: { top: '50%', left: '5%', width: '90%', rotate: '0deg' } },       // Middle row
                { combo: [6, 7, 8], line: { top: '83.33%', left: '5%', width: '90%', rotate: '0deg' } },    // Bottom row
                { combo: [0, 3, 6], line: { top: '5%', left: '16.66%', width: '90%', rotate: '90deg' } },   // Left col
                { combo: [1, 4, 7], line: { top: '5%', left: '50%', width: '90%', rotate: '90deg' } },      // Middle col
                { combo: [2, 5, 8], line: { top: '5%', left: '83.33%', width: '90%', rotate: '90deg' } },   // Right col
                { combo: [0, 4, 8], line: { top: '8%', left: '8%', width: '118%', rotate: '45deg' } },      // Main diagonal
                { combo: [2, 4, 6], line: { top: '92%', left: '8%', width: '118%', rotate: '-45deg' } }     // Anti-diagonal
            ];

            // SVG Templates for Crisp Animated Marks
            const SVG_MARKS = {
                X: `
                    <svg class="mark-svg" viewBox="0 0 100 100" aria-hidden="true">
                        <line class="x-line" x1="20" y1="20" x2="80" y2="80" />
                        <line class="x-line x-line-2" x1="80" y1="20" x2="20" y2="80" />
                    </svg>
                `,
                O: `
                    <svg class="mark-svg" viewBox="0 0 100 100" aria-hidden="true">
                        <circle class="o-circle" cx="50" cy="50" r="34" />
                    </svg>
                `
            };

            /**
             * Handles a player clicking or tapping a cell
             */
            function handleCellClick(event) {
                const cell = event.currentTarget;
                const index = parseInt(cell.getAttribute('data-index'), 10);

                // Ignore if cell is already taken or game has ended
                if (boardState[index] !== null || !isGameActive) {
                    return;
                }

                // Update state & render mark
                boardState[index] = currentPlayer;
                cell.innerHTML = SVG_MARKS[currentPlayer];
                cell.classList.add('taken');
                cell.setAttribute('aria-label', `Row ${Math.floor(index / 3) + 1} Column ${(index % 3) + 1}, occupied by ${currentPlayer}`);

                // Evaluate board outcome
                checkResult();
            }

            /**
             * Checks for a win, draw, or continues to next turn
             */
            function checkResult() {
                let winningMatch = null;

                for (const condition of WINNING_CONDITIONS) {
                    const [a, b, c] = condition.combo;
                    if (
                        boardState[a] &&
                        boardState[a] === boardState[b] &&
                        boardState[a] === boardState[c]
                    ) {
                        winningMatch = condition;
                        break;
                    }
                }

                if (winningMatch) {
                    handleWin(winningMatch);
                    return;
                }

                // Check for draw (no null cells remaining)
                if (!boardState.includes(null)) {
                    handleDraw();
                    return;
                }

                // Switch active player
                currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
                updateTurnUI();
            }

            /**
             * Handles winning state, highlights cells, draws line, and increments score
             */
            function handleWin(winningMatch) {
                isGameActive = false;
                cells.forEach(c => c.classList.add('game-over'));

                // Highlight winning cells
                winningMatch.combo.forEach(index => {
                    cells[index].classList.add('win');
                });

                // Render animated strike-through line
                drawWinLine(winningMatch.line);

                // Update score
                scores[currentPlayer]++;
                updateScoreboard();

                // Update status banner
                const colorClass = currentPlayer === 'X' ? 'text-sky-400' : 'text-rose-400';
                turnDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400';
                statusText.innerHTML = `Player <span class="${colorClass} font-bold">${currentPlayer}</span> Wins!`;
            }

            /**
             * Positions and animates the winning line across the 3x3 grid
             */
            function drawWinLine(coords) {
                winLine.style.top = coords.top;
                winLine.style.left = coords.left;
                winLine.style.height = '6px';
                winLine.style.width = '0px';
                winLine.style.transform = `translateY(-50%) rotate(${coords.rotate})`;
                winLine.classList.remove('hidden');

                // Trigger reflow to animate width expansion smoothly
                requestAnimationFrame(() => {
                    winLine.style.width = coords.width;
                });
            }

            /**
             * Handles draw state
             */
            function handleDraw() {
                isGameActive = false;
                cells.forEach(c => c.classList.add('game-over'));

                scores.draw++;
                updateScoreboard();

                turnDot.className = 'w-2.5 h-2.5 rounded-full bg-amber-400';
                statusText.innerHTML = `<span class="text-amber-300 font-bold">It's a Draw!</span>`;
                cardX.classList.remove('active-x');
                cardO.classList.remove('active-o');
            }

            /**
             * Updates the turn banner and active player glow on the scoreboard
             */
            function updateTurnUI() {
                if (currentPlayer === 'X') {
                    turnDot.className = 'w-2.5 h-2.5 rounded-full bg-sky-400 animate-pulse';
                    statusText.innerHTML = `Player <span class="text-sky-400 font-bold">X</span>'s Turn`;
                    cardX.classList.add('active-x');
                    cardO.classList.remove('active-o');
                } else {
                    turnDot.className = 'w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse';
                    statusText.innerHTML = `Player <span class="text-rose-400 font-bold">O</span>'s Turn`;
                    cardO.classList.add('active-o');
                    cardX.classList.remove('active-x');
                }
            }

            /**
             * Updates numeric scores in the DOM
             */
            function updateScoreboard() {
                scoreXEl.textContent = scores.X;
                scoreOEl.textContent = scores.O;
                scoreDrawEl.textContent = scores.draw;
            }

            /**
             * Resets the board for a new round while alternating who goes first
             */
            function startNewRound(alternateStarter = true) {
                boardState.fill(null);
                isGameActive = true;

                if (alternateStarter) {
                    startingPlayer = startingPlayer === 'X' ? 'O' : 'X';
                }
                currentPlayer = startingPlayer;

                // Clear cells
                cells.forEach((cell, idx) => {
                    cell.innerHTML = '';
                    cell.classList.remove('taken', 'win', 'game-over');
                    cell.setAttribute('aria-label', `Row ${Math.floor(idx / 3) + 1} Column ${(idx % 3) + 1}`);
                });

                // Hide winning line
                winLine.classList.add('hidden');
                winLine.style.width = '0px';

                updateTurnUI();
            }

            /**
             * Resets both scores and the current board
             */
            function resetAllScores() {
                scores = { X: 0, O: 0, draw: 0 };
                startingPlayer = 'X';
                updateScoreboard();
                startNewRound(false);
            }

            // Event Listeners
            cells.forEach(cell => cell.addEventListener('click', handleCellClick));
            newGameBtn.addEventListener('click', () => startNewRound(true));
            resetScoresBtn.addEventListener('click', resetAllScores);

            // Initialize UI
            updateTurnUI();
        });
    </script>
