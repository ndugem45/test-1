/**
 * Tetris Game Engine Core
 */

const COLS = 10;
const ROWS = 20;

// Tetromino shapes represented as 2D arrays (matrices)
const TETROMINOS = {
    'I': [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    'J': [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'L': [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'O': [
        [1, 1],
        [1, 1]
    ],
    'S': [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
    ],
    'T': [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'Z': [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
    ]
};

const COLORS = {
    'I': '#00FFFF',
    'J': '#0000FF',
    'L': '#FFA500',
    'O': '#FFFF00',
    'S': '#00FF00',
    'T': '#800080',
    'Z': '#FF0000'
};

class TetrisEngine {
    constructor() {
        this.board = this.createBoard();
        this.currentPiece = null;
        this.score = 0;
        this.gameOver = false;
    }

    createBoard() {
        return Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    }

    spawnPiece() {
        const keys = Object.keys(TETROMINOS);
        const type = keys[Math.floor(Math.random() * keys.length)];
        const shape = TETROMINOS[type];
        
        this.currentPiece = {
            type: type,
            shape: shape,
            pos: { x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 },
            color: COLORS[type]
        };

        if (this.checkCollision(this.currentPiece)) {
            this.gameOver = true;
        }
    }

    checkCollision(piece, offset = { x: 0, y: 0 }, newShape = null) {
        const shape = newShape || piece.shape;
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== 0) {
                    const newX = piece.pos.x + x + offset.x;
                    const newY = piece.pos.y + y + offset.y;

                    if (newX < 0 || newX >= COLS || newY >= ROWS) {
                        return true;
                    }
                    if (newY >= 0 && this.board[newY][newX] !== 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    move(dir) {
        if (this.gameOver) return;
        if (!this.checkCollision(this.currentPiece, { x: dir, y: 0 })) {
            this.currentPiece.pos.x += dir;
        }
    }

    moveDown() {
        if (this.gameOver) return;
        if (!this.checkCollision(this.currentPiece, { x: 0, y: 1 })) {
            this.currentPiece.pos.y += 1;
        } else {
            this.lockPiece();
        }
    }

    rotate() {
        if (this.gameOver) return;
        const newShape = this.rotateMatrix(this.currentPiece.shape);
        if (!this.checkCollision(this.currentPiece, { x: 0, y: 0 }, newShape)) {
            this.currentPiece.shape = newShape;
        }
    }

    rotateMatrix(matrix) {
        const rows = matrix.length;
        const cols = matrix[0].length;

        const newRows = cols;
        const newCols = rows;
        const result = Array.from({ length: newRows }, () => Array(newCols).fill(0));

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                result[c][rows - 1 - r] = matrix[r][c];
            }
        }
        return result;
    }

    lockPiece() {
        const shape = this.currentPiece.shape;
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < shape[y].length; x++) {
                if (shape[y][x] !== 0) {
                    const boardY = this.currentPiece.pos.y + y;
                    const boardX = this.currentPiece.pos.x + x;
                    if (boardY >= 0) {
                        this.board[boardY][boardX] = this.currentPiece.color;
                    }
                }
            }
        }
        this.clearLines();
        this.spawnPiece();
    }

    clearLines() {
        for (let y = ROWS - 1; y >= 0; y--) {
            if (this.board[y].every(cell => cell !== 0)) {
                this.board.splice(y, 1);
                this.board.unshift(Array(COLS).fill(0));
                this.score += 100;
                y++; // Check the same row index again after shift
            }
        }
    }
}

// Export for use in other files if needed (in browser environment we can just attach to window)
if (typeof module !== 'undefined') {
    module.exports = { TetrisEngine, COLS, ROWS };
}
