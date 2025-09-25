import React, { useState } from 'react';
import Board from '../components/Board';
import type { GamePageProps } from '../types/navigation';

const GamePage: React.FC<GamePageProps> = ({ gameMode, onBackToHome }) => {
  const [gameStatus, setGameStatus] = useState<'playing' | 'finished'>('playing');
  const [winner, setWinner] = useState<'black' | 'white' | null>(null);


  const handleBackToHome = () => {
    setGameStatus('playing');
    setWinner(null);
    onBackToHome();
  };

  return (
    <div style={{
      backgroundColor: '#f3f4f6',
      minHeight: '100vh',
      padding: '20px'
    }}>
      {/* Header do jogo */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        maxWidth: '600px',
        margin: '0 auto 24px auto'
      }}>
        {/* Botão voltar */}
        <button
          onClick={handleBackToHome}
          style={{
            backgroundColor: '#6b7280',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '0.875rem',
            fontWeight: '500',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = '#4b5563';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = '#6b7280';
          }}
        >
          ← Voltar ao Menu
        </button>

        {/* Informações do jogo */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '8px 16px',
            borderRadius: '8px',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
          }}>
            <span style={{
              fontSize: '0.875rem',
              color: '#6b7280',
              fontWeight: '500'
            }}>
              Modo: {gameMode === 'solo' ? 'Solo vs IA' : 'Multiplayer'}
            </span>
          </div>
          
          {/* Turno controlado pelo backend: exiba usando dados do WebSocket se desejar */}
        </div>
      </div>

      {/* Container do tabuleiro */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '32px',
          borderRadius: '8px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
        }}>
          <h1 style={{
            fontSize: '2.25rem',
            fontWeight: 'bold',
            textAlign: 'center',
            marginBottom: '24px',
            color: '#1f2937'
          }}>
            XADRAMA
          </h1>
          <Board 
            gameMode={gameMode}
            gameId={gameMode === 'multiplayer' ? 'game_1' : undefined}
            playerId={gameMode === 'multiplayer' ? 'player_1' : undefined}
          />
        </div>
      </div>

      {/* Modal de fim de jogo */}
      {gameStatus === 'finished' && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '48px',
            borderRadius: '16px',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            textAlign: 'center',
            maxWidth: '400px',
            width: '90%'
          }}>
            <div style={{
              fontSize: '4rem',
              marginBottom: '16px'
            }}>
              {winner === 'black' ? '🏆' : '🎉'}
            </div>
            
            <h2 style={{
              fontSize: '1.875rem',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#1f2937'
            }}>
              {winner === 'black' ? 'Pretas Vencem!' : 'Brancas Vencem!'}
            </h2>
            
            <p style={{
              fontSize: '1rem',
              color: '#6b7280',
              marginBottom: '32px'
            }}>
              Parabéns! O jogo terminou.
            </p>
            
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button
                onClick={handleBackToHome}
                style={{
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 24px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#2563eb';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#3b82f6';
                }}
              >
                Novo Jogo
              </button>
              
              <button
                onClick={handleBackToHome}
                style={{
                  backgroundColor: '#6b7280',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '12px 24px',
                  fontSize: '1rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#4b5563';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#6b7280';
                }}
              >
                Menu Principal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GamePage;
