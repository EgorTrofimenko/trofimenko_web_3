const Render = {
    boardEl: null,
    tileLayer: null,
    tileElements: new Map(),
    cellPositions: [], 

    init() {
        this.boardEl = document.getElementById('board');
        this.createBackgroundCells();
        this.createTileLayer();
        this.updateCellPositions();
        window.addEventListener('resize', () => {
            this.updateCellPositions();
            this.fullRender(GameState.grid);
        });
    },

    updateCellPositions() {
        this.cellPositions = [];
        const cells = this.boardEl.querySelectorAll('.cell');
        const boardRect = this.boardEl.getBoundingClientRect();

        cells.forEach(cell => {
            const rect = cell.getBoundingClientRect();
            this.cellPositions.push({
                top: rect.top - boardRect.top,
                left: rect.left - boardRect.left,
                width: rect.width,
                height: rect.height
            });
        });
    },

    createBackgroundCells() {
        for (let i = 0; i < 16; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            this.boardEl.appendChild(cell);
        }
    },

    createTileLayer() {
        this.tileLayer = document.createElement('div');
        this.tileLayer.className = 'tile-layer';
        this.tileLayer.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
        `;
        this.boardEl.appendChild(this.tileLayer);
    },

    getTilePosition(r, c) {
        const index = r * 4 + c;
        return this.cellPositions[index] || { top: 0, left: 0, width: 100, height: 100 };
    },

    createTileElement(id, value, r, c, isNew = false) {
        const tile = document.createElement('div');
        tile.className = `tile tile--${value <= 2048 ? value : 'super'}`;
        if (isNew) tile.classList.add('tile--new');
        tile.dataset.id = id;
        tile.textContent = value;

        const pos = this.getTilePosition(r, c);
        tile.style.top = `${pos.top}px`;
        tile.style.left = `${pos.left}px`;
        tile.style.width = `${pos.width}px`;
        tile.style.height = `${pos.height}px`;

        this.tileLayer.appendChild(tile);
        this.tileElements.set(id, tile);
        return tile;
    },

    renderAfterMove(moveResult, newTile) {
        const { moves, merges } = moveResult;

        for (const m of moves) {
            const el = this.tileElements.get(m.id);
            if (!el) continue;
            const pos = this.getTilePosition(m.toR, m.toC);
            el.style.top = `${pos.top}px`;
            el.style.left = `${pos.left}px`;
        }

        for (const mg of merges) {
            for (let i = 0; i < mg.fromIds.length; i++) {
                const el = this.tileElements.get(mg.fromIds[i]);
                if (!el) continue;
                const pos = this.getTilePosition(mg.toR, mg.toC);
                el.style.top = `${pos.top}px`;
                el.style.left = `${pos.left}px`;
            }
        }

        setTimeout(() => {
            for (const mg of merges) {
                for (const id of mg.fromIds) {
                    const el = this.tileElements.get(id);
                    if (el) {
                        el.remove();
                        this.tileElements.delete(id);
                    }
                }
                this.createTileElement(mg.newId, mg.newValue, mg.toR, mg.toC, false);
                const newEl = this.tileElements.get(mg.newId);
                if (newEl) newEl.classList.add('tile--merged');
            }

            if (newTile) {
                this.createTileElement(newTile.id, newTile.value, newTile.r, newTile.c, true);
            }
        }, 150);
    },

    fullRender(grid) {
        this.updateCellPositions();
        for (const el of this.tileElements.values()) el.remove();
        this.tileElements.clear();

        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                const cell = grid[r][c];
                if (cell) {
                    this.createTileElement(cell.id, cell.value, r, c, false);
                }
            }
        }
    },

    updateScore(score) {
        document.getElementById('score').textContent = score;
    }
};