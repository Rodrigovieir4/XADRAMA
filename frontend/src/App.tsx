import { useState } from 'react';
import HomePage from './pages/HomePage';
import GamePage from './pages/GamePage';
import WebSocketTest from './components/WebSocketTest';
import type { GameMode, Page } from './types/navigation';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [gameMode, setGameMode] = useState<GameMode | null>(null);

  const handleStartSoloGame = () => {
    setGameMode('solo');
    setCurrentPage('game');
  };

  const handleStartMultiplayerGame = () => {
    setGameMode('multiplayer');
    setCurrentPage('game');
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
    setGameMode(null);
  };

  return (
    <div>      
      {/* Componente de debug WebSocket - sempre visível */}
      <WebSocketTest />
      
      {/* Renderizar página baseada no estado atual */}
      {currentPage === 'home' && (
        <HomePage 
          onStartSoloGame={handleStartSoloGame}
          onStartMultiplayerGame={handleStartMultiplayerGame}
        />
      )}
      
      {currentPage === 'game' && gameMode && (
        <GamePage 
          gameMode={gameMode}
          onBackToHome={handleBackToHome}
        />
      )}
    </div>
  );
}

export default App;
