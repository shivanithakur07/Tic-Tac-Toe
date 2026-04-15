import { useState, useEffect } from 'react';
import './index.css';

// SVGs are imported/defined inline for Neon vibes
const SvgX = () => (
  <svg viewBox="0 0 100 100" className="neon-x">
    <path d="M 25 20 L 50 45 L 75 20 L 80 25 L 55 50 L 80 75 L 75 80 L 50 55 L 25 80 L 20 75 L 45 50 L 20 25 Z" 
          fill="transparent" 
          stroke="#ff5e00" strokeWidth="3" />
  </svg>
);

const SvgO = () => (
  <svg viewBox="0 0 100 100" className="neon-o">
    <circle cx="50" cy="50" r="32" fill="transparent" stroke="#00f3ff" strokeWidth="4" />
    <circle cx="50" cy="50" r="18" fill="transparent" stroke="#00f3ff" strokeWidth="2" />
  </svg>
);

const winningConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];

function App() {
  const [board, setBoard] = useState(Array(9).fill(''));
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [gameActive, setGameActive] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0 });
  const [gameMode, setGameMode] = useState('player'); // 'player' or 'computer'
  const [winnerMessage, setWinnerMessage] = useState(null);
  
  // Particles Generation
  const [particles, setParticles] = useState([]);
  useEffect(() => {
    const generatedParticles = Array.from({ length: 30 }).map((_, i) => {
      const size = Math.random() * 4 + 1;
      const isOrange = Math.random() > 0.7;
      return {
        id: i,
        width: `${size}px`,
        height: `${size}px`,
        left: `${Math.random() * 100}vw`,
        animationDuration: `${Math.random() * 10 + 10}s`,
        animationDelay: `-${Math.random() * 20}s`,
        boxShadow: isOrange 
          ? `0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px #ff5e00`
          : `0 0 10px rgba(255, 255, 255, 0.8), 0 0 20px #00f3ff`
      };
    });
    setParticles(generatedParticles);
  }, []);

  // Update Backend when a win happens
  const updateBackendScore = async (winner) => {
    try {
      await fetch('http://localhost:5000/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ winner })
      });
    } catch(err) {
      console.error("Failed to update backend", err);
    }
  };

  const checkWin = (currentBoard) => {
    for (let condition of winningConditions) {
      const [a, b, c] = condition;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return currentBoard[a];
      }
    }
    if (currentBoard.every(c => c !== '')) return 'draw';
    return null;
  };

  const makeMove = (idx, player) => {
    const newBoard = [...board];
    newBoard[idx] = player;
    setBoard(newBoard);

    const result = checkWin(newBoard);
    if (result) {
      setGameActive(false);
      if (result === 'draw') {
        setWinnerMessage("IT'S A DRAW!");
        updateBackendScore('draw');
      } else {
        setScores(prev => ({ ...prev, [result]: prev[result] + 1 }));
        const name = result === 'X' ? 'PLAYER 1' : (gameMode === 'computer' ? 'COMPUTER' : 'PLAYER 2');
        setWinnerMessage(`${name} WINS!`);
        updateBackendScore(result);
      }
    } else {
      setCurrentPlayer(player === 'X' ? 'O' : 'X');
    }
  };

  const handleCellClick = (idx) => {
    if (board[idx] !== '' || !gameActive) return;
    if (gameMode === 'computer' && currentPlayer === 'O') return; // wait for computer
    
    makeMove(idx, currentPlayer);
  };

  // Computer Move Effect
  useEffect(() => {
    if (gameMode === 'computer' && currentPlayer === 'O' && gameActive) {
      const timer = setTimeout(() => {
        let bestMove = -1;
        // try to win
        for(let i=0; i<9; i++) {
            if(board[i]==='') {
                board[i] = 'O';
                if(checkWin(board) === 'O') { bestMove = i; break; }
                board[i] = '';
            }
        }
        // block
        if (bestMove === -1) {
          for(let i=0; i<9; i++) {
              if(board[i]==='') {
                  board[i] = 'X';
                  if(checkWin(board) === 'X') { bestMove = i; break; }
                  board[i] = '';
              }
          }
        }
        // center
        if (bestMove === -1 && board[4] === '') bestMove = 4;
        
        // random
        if (bestMove === -1) {
          const empty = board.map((v, i) => v === '' ? i : -1).filter(i => i !== -1);
          if (empty.length > 0) bestMove = empty[Math.floor(Math.random() * empty.length)];
        }
        
        if (bestMove !== -1) {
          makeMove(bestMove, 'O');
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [currentPlayer, gameMode, gameActive, board]);

  const resetGame = () => {
    setBoard(Array(9).fill(''));
    setCurrentPlayer('X');
    setGameActive(true);
    setWinnerMessage(null);
  };

  const toggleMode = () => {
    setGameMode(prev => prev === 'player' ? 'computer' : 'player');
    setScores({ X: 0, O: 0 });
    resetGame();
  };

  return (
    <div className="relative z-10 flex flex-col items-center w-full max-w-[500px] mt-12 mx-auto">
      {/* Particles Setup */}
      <div className="particles">
        {particles.map(p => (
          <div key={p.id} className="particle" style={{...p, bottom: '-10px'}} />
        ))}
      </div>

      {/* Scoreboard */}
      <div 
        className="w-[90%] md:w-full flex items-center justify-between px-6 py-4 mb-8 -mt-8"
        style={{
          background: 'rgba(25, 33, 58, 0.5)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          borderLeft: '1px solid rgba(255, 255, 255, 0.1)',
          borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '0 0 20px 20px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.5), inset 0 0 20px rgba(0,243,255,0.05)'
        }}
      >
        <div className="flex items-center gap-[15px]">
          <div className="w-[45px] h-[45px] rounded-full flex items-center justify-center bg-[rgba(0,0,0,0.3)] relative"
               style={{ border: '2px solid #00f3ff', boxShadow: '0 0 15px rgba(0, 243, 255, 0.5), inset 0 0 10px rgba(0, 243, 255, 0.5)'}}>
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white opacity-80"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
          </div>
          <div className="text-[1.4rem] tracking-[1px] text-[rgba(255,255,255,0.7)] font-normal">
            WINS: <span className="text-white font-semibold ml-1">{scores.O}</span>
          </div>
        </div>
        
        <div className="text-[1.2rem] tracking-[3px] text-[rgba(255,255,255,0.5)] mt-1">SCOREBOARD</div>
        
        <div className="flex items-center gap-[15px]">
          <div className="text-[1.4rem] tracking-[1px] text-[rgba(255,255,255,0.7)] font-normal">
            WINS: <span className="text-white font-semibold ml-1">{scores.X}</span>
          </div>
          <div className="w-[45px] h-[45px] rounded-full flex items-center justify-center bg-[rgba(0,0,0,0.3)] relative"
               style={{ border: '2px solid #ff5e00', boxShadow: '0 0 15px rgba(255, 94, 0, 0.5), inset 0 0 10px rgba(255, 94, 0, 0.5)'}}>
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-white opacity-80"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
          </div>
        </div>
      </div>

      {/* Turn Indicator */}
      <div 
        className={`flex items-center gap-[15px] rounded-xl px-6 py-2 text-[1.6rem] mb-8 uppercase tracking-[2px] transition-all duration-300`}
        style={{
          background: 'rgba(25, 33, 58, 0.6)', 
          border: '1px solid rgba(255, 255, 255, 0.1)',
          boxShadow: currentPlayer === 'X' ? '0 0 15px rgba(255, 94, 0, 0.2)' : '0 0 15px rgba(0, 243, 255, 0.2)',
          borderColor: currentPlayer === 'X' ? 'rgba(255, 94, 0, 0.3)' : 'rgba(0, 243, 255, 0.3)'
        }}
      >
        <div className="flex items-center gap-[10px] text-white">
          CURRENT TURN: <span style={{
            color: currentPlayer === 'X' ? '#ff5e00' : '#00f3ff',
            textShadow: currentPlayer === 'X' ? '0 0 5px rgba(255,94,0,0.5)' : '0 0 5px rgba(0,243,255,0.5)'
          }}>
            {currentPlayer === 'X' ? 'PLAYER 1 (X)' : (gameMode === 'computer' ? 'COMPUTER (O)' : 'PLAYER 2 (O)')}
          </span>
        </div>
        <div className="flex items-center justify-center w-6 h-6">
           {currentPlayer === 'X' 
             ? <svg viewBox="0 0 100 100" style={{filter: 'drop-shadow(0 0 4px #ff5e00)'}}><path d="M 25 20 L 50 45 L 75 20 L 80 25 L 55 50 L 80 75 L 75 80 L 50 55 L 25 80 L 20 75 L 45 50 L 20 25 Z" fill="transparent" stroke="#ff5e00" strokeWidth="6" /></svg>
             : <svg viewBox="0 0 100 100" style={{filter: 'drop-shadow(0 0 4px #00f3ff)'}}><circle cx="50" cy="50" r="35" fill="transparent" stroke="#00f3ff" strokeWidth="8" /></svg>
           }
        </div>
      </div>

      {/* Game Board */}
      <div 
        className="relative p-[10px] rounded-[15px]"
        style={{
          background: 'rgba(11, 16, 30, 0.5)',
          boxShadow: '0 0 25px rgba(0, 243, 255, 0.2), inset 0 0 20px rgba(0, 243, 255, 0.1)',
          border: '2px solid rgba(0, 243, 255, 0.6)'
        }}
      >
        {/* Glow */}
        <div className="absolute -inset-1 rounded-[17px] border-[3px] border-[#00f3ff] blur-[8px] -z-10 opacity-70"></div>
        
        <div className="relative w-[320px] h-[320px] grid grid-cols-3 grid-rows-3">
          {/* Inner Grid Lines */}
          <div className="absolute top-[33.33%] left-0 right-0 h-[2px] bg-[#00f3ff] opacity-60 pointer-events-none" style={{boxShadow: '0 0 10px #00f3ff'}}></div>
          <div className="absolute top-[66.66%] left-0 right-0 h-[2px] bg-[#00f3ff] opacity-60 pointer-events-none" style={{boxShadow: '0 0 10px #00f3ff'}}></div>
          <div className="absolute left-[33.33%] top-0 bottom-0 w-[2px] bg-[#00f3ff] opacity-60 pointer-events-none" style={{boxShadow: '0 0 10px #00f3ff'}}></div>
          <div className="absolute left-[66.66%] top-0 bottom-0 w-[2px] bg-[#00f3ff] opacity-60 pointer-events-none" style={{boxShadow: '0 0 10px #00f3ff'}}></div>
          
          {board.map((cell, idx) => (
            <div 
              key={idx}
              className="flex justify-center items-center cursor-pointer transition-colors duration-300 hover:bg-[rgba(0,243,255,0.1)] z-10"
              onClick={() => handleCellClick(idx)}
            >
              {cell === 'X' && <SvgX />}
              {cell === 'O' && <SvgO />}
            </div>
          ))}
        </div>
      </div>
      
      {/* Controls */}
      <div className="mt-10 flex gap-5 justify-center w-full max-w-[400px]">
        <button 
          onClick={resetGame}
          className="w-full py-2 px-5 rounded-lg text-[1.4rem] uppercase tracking-[1px] cursor-pointer transition-all duration-300 hover:-translate-y-1"
          style={{
            background: 'rgba(25, 33, 58, 0.6)', border: '1px solid #00f3ff', color: '#00f3ff',
            boxShadow: '0 0 10px rgba(0, 243, 255, 0.2)'
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 243, 255, 0.5)'; e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)'; }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 10px rgba(0, 243, 255, 0.2)'; e.currentTarget.style.background = 'rgba(25, 33, 58, 0.6)'; }}
        >
          Reset Game
        </button>
        <button 
          onClick={toggleMode}
          className="w-full py-2 px-5 rounded-lg text-[1.4rem] uppercase tracking-[1px] cursor-pointer transition-all duration-300 hover:-translate-y-1"
          style={{
            background: 'rgba(25, 33, 58, 0.6)', 
            border: `1px solid ${gameMode === 'player' ? '#ff5e00' : '#00f3ff'}`, 
            color: gameMode === 'player' ? '#ff5e00' : '#00f3ff',
            boxShadow: gameMode === 'player' ? '0 0 10px rgba(255, 94, 0, 0.2)' : '0 0 10px rgba(0, 243, 255, 0.2)'
          }}
          onMouseEnter={e => { 
            e.currentTarget.style.boxShadow = gameMode === 'player' ? '0 0 20px rgba(255, 94, 0, 0.5)' : '0 0 20px rgba(0, 243, 255, 0.5)'; 
            e.currentTarget.style.background = gameMode === 'player' ? 'rgba(255, 94, 0, 0.2)' : 'rgba(0, 243, 255, 0.2)'; 
          }}
          onMouseLeave={e => { 
            e.currentTarget.style.boxShadow = gameMode === 'player' ? '0 0 10px rgba(255, 94, 0, 0.2)' : '0 0 10px rgba(0, 243, 255, 0.2)'; 
            e.currentTarget.style.background = 'rgba(25, 33, 58, 0.6)'; 
          }}
        >
          Play vs {gameMode === 'player' ? 'Computer' : 'Player'}
        </button>
      </div>

      {/* Winner Modal */}
      {winnerMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-md" style={{background: 'rgba(8, 11, 20, 0.85)'}}>
          <div className="p-8 rounded-[15px] text-center min-w-[300px]"
               style={{
                 background: 'rgba(25, 33, 58, 0.9)', border: '2px solid #00f3ff', boxShadow: '0 0 30px rgba(0,243,255,0.4)',
               }}>
            <h2 className="text-[3rem] tracking-[2px] mb-5 uppercase" 
                style={{
                  color: winnerMessage.includes('PLAYER 1') ? '#ff5e00' : (winnerMessage.includes('DRAW') ? 'white' : '#00f3ff'),
                  textShadow: winnerMessage.includes('PLAYER 1') ? '0 0 15px #ff5e00' : (winnerMessage.includes('DRAW') ? '0 0 10px white' : '0 0 15px #00f3ff')
                }}>
              {winnerMessage}
            </h2>
            <button 
              onClick={resetGame}
              className="w-full max-w-[200px] py-2 px-5 rounded-lg text-[1.4rem] uppercase tracking-[1px] cursor-pointer transition-all duration-300 hover:-translate-y-1"
              style={{
                background: 'rgba(25, 33, 58, 0.6)', border: '1px solid #00f3ff', color: '#00f3ff',
                boxShadow: '0 0 10px rgba(0, 243, 255, 0.2)'
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 243, 255, 0.5)'; e.currentTarget.style.background = 'rgba(0, 243, 255, 0.2)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 10px rgba(0, 243, 255, 0.2)'; e.currentTarget.style.background = 'rgba(25, 33, 58, 0.6)'; }}
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
