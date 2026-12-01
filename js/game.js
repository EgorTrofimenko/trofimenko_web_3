const GameState = {
    grid: [],          
    score: 0,
    history: [],       
    nextId: 1,
    isGameOver: false,

    init() {
        this.grid = Array.from({ length: 4 }, () => Array(4).fill(null));
        this.score = 0;
        this.history = [];
        this.nextId = 1;
        this.isGameOver = false;

        this.addRandomTile();
        this.addRandomTile();
    },

    saveHistory() {
        const snapshot = {
            grid: this.grid.map(row => row.map(cell => cell ? { ...cell } : null)),
            score: this.score
        };
        this.history.push(snapshot);
        if (this.history.length > 50) this.history.shift();
    },

    undo() {
        if (this.history.length === 0) return false;
        const snapshot = this.history.pop();
        this.grid = snapshot.grid;
        this.score = snapshot.score;
        this.isGameOver = false;
        return true;
    },

    addRandomTile() {
        const emptyCells = [];
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (this.grid[r][c] === null) emptyCells.push({ r, c });
            }
        }
        if (emptyCells.length === 0) return null;

        const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        const value = Math.random() < 0.9 ? 2 : 4;
        const id = this.nextId++;
        this.grid[cell.r][cell.c] = { id, value };
        return { id, value, r: cell.r, c: cell.c };
    },

    checkGameOver() {
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                if (this.grid[r][c] === null) return false;
                const val = this.grid[r][c].value;
                if (c < 3 && this.grid[r][c + 1] && this.grid[r][c + 1].value === val) return false;
                if (r < 3 && this.grid[r + 1][c] && this.grid[r + 1][c].value === val) return false;
            }
        }
        this.isGameOver = true;
        return true;
    }
};


const Board = {
    mergeLineLeft(line) {
        const result = [null, null, null, null];
        const moves = [];
        const merges = [];
        let score = 0;

        const nonNull = [];
        for (let c = 0; c < 4; c++) {
            if (line[c] !== null) nonNull.push({ tile: line[c], fromCol: c });
        }

        const merged = [];
        let i = 0;
        while (i < nonNull.length) {
            if (i + 1 < nonNull.length && nonNull[i].tile.value === nonNull[i + 1].tile.value) {
                const newValue = nonNull[i].tile.value * 2;
                merged.push({
                    type: 'merge',
                    newValue,
                    fromIds: [nonNull[i].tile.id, nonNull[i + 1].tile.id],
                    fromCols: [nonNull[i].fromCol, nonNull[i + 1].fromCol]
                });
                score += newValue;
                i += 2;
            } else {
                merged.push({
                    type: 'move',
                    tile: nonNull[i].tile,
                    fromCol: nonNull[i].fromCol
                });
                i++;
            }
        }

        for (let j = 0; j < merged.length; j++) {
            const item = merged[j];
            if (item.type === 'move') {
                result[j] = { id: item.tile.id, value: item.tile.value };
                if (item.fromCol !== j) {
                    moves.push({ id: item.tile.id, fromCol: item.fromCol, toCol: j });
                }
            } else {
                const newId = GameState.nextId++;
                result[j] = { id: newId, value: item.newValue };
                merges.push({
                    newId,
                    newValue: item.newValue,
                    toCol: j,
                    fromIds: item.fromIds,
                    fromCols: item.fromCols
                });
            }
        }

        return { result, score, moves, merges };
    },

    move(direction) {
        GameState.saveHistory();

        let totalScore = 0;
        const allMoves = [];
        const allMerges = [];
        let moved = false;

        for (let i = 0; i < 4; i++) {
            let line;
            let coords; 

            if (direction === 'left') {
                line = GameState.grid[i].slice();
                coords = (idx) => ({ r: i, c: idx });
            } else if (direction === 'right') {
                line = GameState.grid[i].slice().reverse();
                coords = (idx) => ({ r: i, c: 3 - idx });
            } else if (direction === 'up') {
                line = [0, 1, 2, 3].map(r => GameState.grid[r][i]);
                coords = (idx) => ({ r: idx, c: i });
            } else if (direction === 'down') {
                line = [0, 1, 2, 3].map(r => GameState.grid[r][i]).reverse();
                coords = (idx) => ({ r: 3 - idx, c: i });
            }

            const { result, score, moves, merges } = this.mergeLineLeft(line);
            totalScore += score;

            for (let j = 0; j < 4; j++) {
                const { r, c } = coords(j);
                const oldCell = GameState.grid[r][c];
                const newCell = result[j];

                if (oldCell === null && newCell === null) continue;
                if (oldCell !== null && newCell !== null && oldCell.id === newCell.id) continue;
                moved = true;
                GameState.grid[r][c] = newCell;
            }

            for (const m of moves) {
                const from = coords(m.fromCol);
                const to = coords(m.toCol);
                allMoves.push({ id: m.id, fromR: from.r, fromC: from.c, toR: to.r, toC: to.c });
            }
            for (const m of merges) {
                const to = coords(m.toCol);
                const froms = m.fromCols.map(fc => coords(fc));
                allMerges.push({
                    newId: m.newId,
                    newValue: m.newValue,
                    toR: to.r,
                    toC: to.c,
                    fromIds: m.fromIds,
                    fromPositions: froms
                });
            }
        }

        if (!moved) {
            GameState.history.pop();
            return { moved: false };
        }

        GameState.score += totalScore;

        return {
            moved: true,
            scoreGained: totalScore,
            moves: allMoves,
            merges: allMerges
        };
    }
};