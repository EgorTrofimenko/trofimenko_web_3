const Storage = {
    saveGame() {
        const state = {
            grid: GameState.grid,
            score: GameState.score,
            history: GameState.history,
            nextId: GameState.nextId
        };
        localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(state));
    },

    loadGame() {
        const data = localStorage.getItem(CONFIG.STORAGE_KEY);
        if (!data) return false;

        try {
            const state = JSON.parse(data);
            GameState.grid = state.grid;
            GameState.score = state.score;
            GameState.history = state.history || [];
            GameState.nextId = state.nextId || 1;
            GameState.isGameOver = false;
            return true;
        } catch (e) {
            console.error('Ошибка загрузки состояния:', e);
            return false;
        }
    },

    clearGame() {
        localStorage.removeItem(CONFIG.STORAGE_KEY);
    },

    saveLeaderboard(records) {
        localStorage.setItem(CONFIG.LEADERBOARD_KEY, JSON.stringify(records));
    },

    loadLeaderboard() {
        const data = localStorage.getItem(CONFIG.LEADERBOARD_KEY);
        if (!data) return [];

        try {
            return JSON.parse(data);
        } catch (e) {
            console.error('Ошибка загрузки лидерборда:', e);
            return [];
        }
    },

    addRecord(name, score) {
        const records = this.loadLeaderboard();
        records.push({
            name,
            score,
            date: new Date().toLocaleDateString('ru-RU')
        });

        records.sort((a, b) => b.score - a.score);
        const top10 = records.slice(0, 10);

        this.saveLeaderboard(top10);
        return top10;
    }
};