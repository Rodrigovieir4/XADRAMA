import React from 'react';
import type { HomePageProps } from '../types/navigation';

const HomePage: React.FC<HomePageProps> = ({ onStartSoloGame, onStartMultiplayerGame }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      backgroundColor: '#f3f4f6',
      padding: '20px'
    }}>
      {/* Container principal */}
      <div style={{
        backgroundColor: 'white',
        padding: '48px',
        borderRadius: '16px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        textAlign: 'center',
        maxWidth: '500px',
        width: '100%'
      }}>
        {/* Título */}
        <h1 style={{
          fontSize: '3rem',
          fontWeight: 'bold',
          marginBottom: '8px',
          color: '#1f2937',
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          XADRAMA
        </h1>
        
        <p style={{
          fontSize: '1.125rem',
          color: '#6b7280',
          marginBottom: '48px',
          fontWeight: '500'
        }}>
          O clássico jogo de damas brasileiro
        </p>

        {/* Botões de opção */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          width: '100%'
        }}>
          {/* Jogar Solo */}
          <button
            onClick={onStartSoloGame}
            style={{
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '16px 32px',
              fontSize: '1.125rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#2563eb';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(59, 130, 246, 0.5)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#3b82f6';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(59, 130, 246, 0.4)';
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>🎮</span>
            Jogar Solo (vs IA)
          </button>

          {/* Jogar Multiplayer */}
          <button
            onClick={onStartMultiplayerGame}
            style={{
              backgroundColor: '#10b981',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '16px 32px',
              fontSize: '1.125rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 14px 0 rgba(16, 185, 129, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.backgroundColor = '#059669';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px 0 rgba(16, 185, 129, 0.5)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.backgroundColor = '#10b981';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 14px 0 rgba(16, 185, 129, 0.4)';
            }}
          >
            <span style={{ fontSize: '1.5rem' }}>👥</span>
            Jogar com Amigo
          </button>
        </div>

        {/* Informações adicionais */}
        <div style={{
          marginTop: '32px',
          padding: '16px',
          backgroundColor: '#f9fafb',
          borderRadius: '8px',
          border: '1px solid #e5e7eb'
        }}>
          <p style={{
            fontSize: '0.875rem',
            color: '#6b7280',
            margin: '0',
            lineHeight: '1.5'
          }}>
            💡 <strong>Dica:</strong> As peças pretas começam no topo e as brancas embaixo. 
            Só é possível andar para frente na diagonal!
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
