import React, { useEffect, useRef } from 'react';
import './App.css';

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const TETROMINOS = {
  I: { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: '#00f0f0' },
  J: { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: '#0000f0' },
  L: { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: '#f0a000' },
  O: { shape: [[1, 1], [1, 1]], color: '#f0f000' },
  S: { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: '#00f000' },
  T: { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: '#a000f0' },
  Z: { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: '#f00000' },
};

const TETROMINO_KEYS = Object.keys(TETROMINOS);

const App = () => {
  const canvasRef = useRef(null);
  const previewCanvasRef = useRef(null);
  const gridRef = useRef(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
  const currentPieceRef = useRef(null);
  const nextPieceRef = useRef(null);

  useEffect(() => {
    // Initialize game state
    const keys = TETROMINO_KEYS;
    const getRandomPiece = () => {
      const type = keys[Math.floor(Math.random() * keys.length)];
      return {
        type,
        shape: TETROMINOS[type].shape,
        color: TETROMINOS[type].color,
        pos: { x: 3, y: 0 } // Initial position
      };
    };

    nextPieceRef.current = getRandomPiece();
    currentPieceRef.current = nextPieceRef.current;
    nextPieceRef.current = getRandomPiece();

    const drawGrid = (ctx) => {
      // Clear canvas
      ctx.clearRect(0, 0, COLS * BLOCK_SIZE, ROWS * BLOCK_SIZE);

      // Draw grid lines
      ctx.strokeStyle = '#333';
      for (let i = 0; i <= COLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * BLOCK_SIZE, 0);
        ctx.lineTo(i * BLOCK_SIZE, ROWS * BLOCK_SIZE);
        ctx.stroke();
      }
      for (let i = 0; i <= ROWS; i++) {
        ctx.beginPath();
        ctx.moveTo(0, i * BLOCK_SIZE);
        ctx.lineTo(COLS * BLOCK_SIZE, i * BLOCK_SIZE);
        ctx.stroke();
      }

      // Draw settled blocks (from grid)
      gridRef.current.forEach((row, y) => {
        row.forEach((color, x) => {
          if (color) {
            ctx.fillStyle = color;
            ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            ctx.strokeStyle = '#000';
            ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
          }
        });
      });

      // Draw current piece
      if (currentPieceRef.current) {
        const { shape, color, pos } = currentPieceRef.current;
        shape.forEach((row, y) => {
          row.forEach((value, x) => {
            if (value) {
              ctx.fillStyle = color;
              ctx.fillRect((pos.x + x) * BLOCK_SIZE, (pos.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
              ctx.strokeStyle = '#000';
              ctx.strokeRect((pos.x + x) * BLOCK_SIZE, (pos.y + y) * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
            }
          });
        });
      }
    };

    const drawPreview = (ctx) => {
      ctx.clearRect(0, 0, 150, 150); // Assuming preview canvas size
      if (nextPieceRef.current) {
        const { shape, color } = nextPieceRef.current;
        const offset = 10; // Padding
        shape.forEach((row, y) => {
          row.forEach((value, x) => {
            if (value) {
              ctx.fillStyle = color;
              ctx.fillRect(offset + x * 25, offset + y * 25, 25, 25);
              ctx.strokeStyle = '#000';
              ctx.strokeRect(offset + x * 25, offset + y * 25, 25, 25);
            }
          });
        });
      }
    };

    const render = () => {
      if (canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        drawGrid(ctx);
      }
      if (previewCanvasRef.current) {
        const ctx = previewCanvasRef.current.getContext('2d');
        drawPreview(ctx);
      }
    };

    const interval = setInterval(() => {
        // Simple movement for demo purposes
        // In a real game, this would handle collision and gravity
        render();
    }, 100);

    render();

    return () => {
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="game-container">
      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={COLS * BLOCK_SIZE}
          height={ROWS * BLOCK_SIZE}
          style={{ border: '2px solid #fff', backgroundColor: '#000' }}
        />
      </div>
      <div className="side-panel">
        <h3>Next Piece</h3>
        <canvas
          ref={previewCanvasRef}
          width={150}
          height={150}
          style={{ border: '2px solid #fff', backgroundColor: '#000' }}
        />
      </div>
    </div>
  );
};

export default App;
