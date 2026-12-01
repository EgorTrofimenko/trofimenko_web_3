const App = {
    modalGameover: null,
    modalLeaderboard: null,
    leaderboardBody: null,
    gameoverTitle: null,
    gameoverText: null,
    gameoverForm: null,
    playerNameInput: null,

    init() {
        this.cacheDOMElements();
        Render.init();

        const loaded = Storage.loadGame();
        if (!loaded) {
            GameState.init();
        }

        Render.fullRender(GameState.grid);
        Render.updateScore(GameState.score);

        this.bindKeyboard();
        this.bindButtons();
        this.bindMobileControls();

        if (GameState.checkGameOver()) {
            this.showGameOverModal();
        }

        console.log('2048: игра запущена');
    },

    cacheDOMElements() {
        this.modalGameover = document.getElementById('modal-gameover');
        this.modalLeaderboard = document.getElementById('modal-leaderboard');
        this.leaderboardBody = document.getElementById('leaderboard-body');
        this.gameoverTitle = document.getElementById('gameover-title');
        this.gameoverText = document.getElementById('gameover-text');
        this.gameoverForm = document.getElementById('gameover-form');
        this.playerNameInput = document.getElementById('player-name');
    },

    handleMove(direction) {
        if (GameState.isGameOver) return;

        const result = Board.move(direction);
        if (!result.moved) return;

        const newTile = GameState.addRandomTile();
        Render.renderAfterMove(result, newTile);
        Render.updateScore(GameState.score);

        Storage.saveGame();

        setTimeout(() => {
            if (GameState.checkGameOver()) {
                this.showGameOverModal();
            }
        }, 300);
    },

    bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            const keyMap = {
                'ArrowLeft': 'left',
                'ArrowRight': 'right',
                'ArrowUp': 'up',
                'ArrowDown': 'down'
            };
            const direction = keyMap[e.key];
            if (direction) {
                e.preventDefault();
                this.handleMove(direction);
            }
        });
    },

    bindButtons() {
        document.getElementById('btn-new-game').addEventListener('click', () => {
            GameState.init();
            Render.fullRender(GameState.grid);
            Render.updateScore(GameState.score);
            Storage.saveGame();
        });

        document.getElementById('btn-undo').addEventListener('click', () => {
            if (GameState.isGameOver) return;
            const success = GameState.undo();
            if (success) {
                Render.fullRender(GameState.grid);
                Render.updateScore(GameState.score);
                Storage.saveGame();
            }
        });

        document.getElementById('btn-leaderboard').addEventListener('click', () => {
            this.showLeaderboardModal();
        });

        document.getElementById('btn-close-leaderboard').addEventListener('click', () => {
            this.hideLeaderboardModal();
        });

        this.gameoverForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = this.playerNameInput.value.trim();
            if (!name) return;

            Storage.addRecord(name, GameState.score);

            this.gameoverForm.style.display = 'none';
            this.playerNameInput.style.display = 'none';
            this.gameoverText.textContent = 'Ваш рекорд сохранён!';
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            this.hideGameOverModal();
            GameState.init();
            Render.fullRender(GameState.grid);
            Render.updateScore(GameState.score);
            Storage.saveGame();
        });
    },

    bindMobileControls() {
        document.querySelectorAll('.mobile-controls__btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const direction = btn.dataset.direction;
                this.handleMove(direction);
            });
        });
    },

    showGameOverModal() {
        this.gameoverTitle.textContent = 'Игра окончена!';
        this.gameoverText.textContent = 'Введите ваше имя, чтобы сохранить результат';
        this.gameoverForm.style.display = 'flex';
        this.playerNameInput.style.display = 'block';
        this.playerNameInput.value = '';
        this.modalGameover.hidden = false;
        document.body.classList.add('modal-open');
    },

    hideGameOverModal() {
        this.modalGameover.hidden = true;
        document.body.classList.remove('modal-open');
    },

    showLeaderboardModal() {
        const records = Storage.loadLeaderboard();
        this.renderLeaderboard(records);
        this.modalLeaderboard.hidden = false;
        document.body.classList.add('modal-open');
    },

    hideLeaderboardModal() {
        this.modalLeaderboard.hidden = true;
        document.body.classList.remove('modal-open');
    },

    renderLeaderboard(records) {
        this.leaderboardBody.innerHTML = '';

        if (records.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 4;
            cell.textContent = 'Пока нет рекордов';
            cell.style.textAlign = 'center';
            cell.style.padding = '20px';
            row.appendChild(cell);
            this.leaderboardBody.appendChild(row);
            return;
        }

        records.forEach((record, index) => {
            const row = document.createElement('tr');

            const numCell = document.createElement('td');
            numCell.textContent = index + 1;
            row.appendChild(numCell);

            const nameCell = document.createElement('td');
            nameCell.textContent = record.name;
            row.appendChild(nameCell);

            const scoreCell = document.createElement('td');
            scoreCell.textContent = record.score;
            row.appendChild(scoreCell);

            const dateCell = document.createElement('td');
            dateCell.textContent = record.date;
            row.appendChild(dateCell);

            this.leaderboardBody.appendChild(row);
        });
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());