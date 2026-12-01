const App = {
    init() {
        Render.init();
        GameState.init();
        Render.fullRender(GameState.grid);
        Render.updateScore(GameState.score);
        this.bindKeyboard();
        console.log('2048: игра запущена');
    },

    handleMove(direction) {
        if (GameState.isGameOver) return;

        const result = Board.move(direction);
        if (!result.moved) return;

        const newTile = GameState.addRandomTile();
        Render.renderAfterMove(result, newTile);
        Render.updateScore(GameState.score);

        setTimeout(() => {
            if (GameState.checkGameOver()) {
                console.log('Игра окончена! Счёт:', GameState.score);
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
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());