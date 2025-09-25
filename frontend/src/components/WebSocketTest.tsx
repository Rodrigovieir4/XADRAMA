import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

const WebSocketTest: React.FC = () => {
  const [gameId, setGameId] = useState('game_1');
  const [playerId, setPlayerId] = useState('player_1');
  const [message, setMessage] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  const {
    isConnected,
    gameState,
    error,
    lastMessage,
    connect,
    disconnect,
    sendMove,
    sendChat,
    requestGameState
  } = useWebSocket(gameId, playerId);

  const addLog = (log: string) => {
    setLogs(prev => [...prev, `${new Date().toLocaleTimeString()}: ${log}`]);
  };

  useEffect(() => {
    if (isConnected) {
      addLog('✅ Conectado ao WebSocket');
    } else {
      addLog('❌ Desconectado do WebSocket');
    }
  }, [isConnected]);

  useEffect(() => {
    if (error) {
      addLog(`❌ Erro: ${error}`);
    }
  }, [error]);

  useEffect(() => {
    if (lastMessage) {
      addLog(`📨 Mensagem recebida: ${JSON.stringify(lastMessage, null, 2)}`);
    }
  }, [lastMessage]);

  const handleConnect = () => {
    addLog(`🔄 Tentando conectar ao jogo ${gameId} como ${playerId}`);
    connect(gameId, playerId);
  };

  const handleDisconnect = () => {
    addLog('🔌 Desconectando...');
    disconnect();
  };

  const handleSendTestMove = () => {
    if (isConnected) {
      const testPiece = {
        id: 'test-piece',
        type: 'preta',
        color: 'preta',
        row: 0,
        col: 1,
        isKing: false
      };
      addLog('🎯 Enviando movimento de teste...');
      sendMove(testPiece, 1, 2);
    } else {
      addLog('❌ Não conectado - não é possível enviar movimento');
    }
  };

  const handleSendChat = () => {
    if (isConnected && message.trim()) {
      addLog(`💬 Enviando chat: ${message}`);
      sendChat(message);
      setMessage('');
    } else {
      addLog('❌ Não conectado ou mensagem vazia');
    }
  };

  const handleRequestState = () => {
    if (isConnected) {
      addLog('📊 Solicitando estado do jogo...');
      requestGameState();
    } else {
      addLog('❌ Não conectado - não é possível solicitar estado');
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      right: '10px',
      width: '400px',
      maxHeight: '500px',
      backgroundColor: 'white',
      border: '2px solid #3b82f6',
      borderRadius: '8px',
      padding: '16px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      zIndex: 1000,
      overflow: 'auto'
    }}>
      <h3 style={{ margin: '0 0 16px 0', color: '#1f2937' }}>
        🔌 WebSocket Debug
      </h3>
      
      {/* Status da conexão */}
      <div style={{
        padding: '8px',
        borderRadius: '4px',
        backgroundColor: isConnected ? '#d1fae5' : '#fee2e2',
        color: isConnected ? '#065f46' : '#991b1b',
        marginBottom: '16px',
        fontWeight: 'bold'
      }}>
        Status: {isConnected ? '🟢 Conectado' : '🔴 Desconectado'}
      </div>

      {/* Configuração */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ marginBottom: '8px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold' }}>
            Game ID:
          </label>
          <input
            type="text"
            value={gameId}
            onChange={(e) => setGameId(e.target.value)}
            style={{
              width: '100%',
              padding: '4px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '12px'
            }}
          />
        </div>
        
        <div style={{ marginBottom: '8px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 'bold' }}>
            Player ID:
          </label>
          <input
            type="text"
            value={playerId}
            onChange={(e) => setPlayerId(e.target.value)}
            style={{
              width: '100%',
              padding: '4px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '12px'
            }}
          />
        </div>
      </div>

      {/* Botões de controle */}
      <div style={{ marginBottom: '16px' }}>
        <button
          onClick={handleConnect}
          disabled={isConnected}
          style={{
            backgroundColor: isConnected ? '#6b7280' : '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '8px 12px',
            marginRight: '8px',
            fontSize: '12px',
            cursor: isConnected ? 'not-allowed' : 'pointer'
          }}
        >
          Conectar
        </button>
        
        <button
          onClick={handleDisconnect}
          disabled={!isConnected}
          style={{
            backgroundColor: !isConnected ? '#6b7280' : '#ef4444',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '8px 12px',
            fontSize: '12px',
            cursor: !isConnected ? 'not-allowed' : 'pointer'
          }}
        >
          Desconectar
        </button>
      </div>

      {/* Ações de teste */}
      <div style={{ marginBottom: '16px' }}>
        <button
          onClick={handleRequestState}
          disabled={!isConnected}
          style={{
            backgroundColor: !isConnected ? '#6b7280' : '#10b981',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '6px 10px',
            marginRight: '8px',
            marginBottom: '8px',
            fontSize: '12px',
            cursor: !isConnected ? 'not-allowed' : 'pointer'
          }}
        >
          Estado
        </button>
        
        <button
          onClick={handleSendTestMove}
          disabled={!isConnected}
          style={{
            backgroundColor: !isConnected ? '#6b7280' : '#f59e0b',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            padding: '6px 10px',
            marginRight: '8px',
            marginBottom: '8px',
            fontSize: '12px',
            cursor: !isConnected ? 'not-allowed' : 'pointer'
          }}
        >
          Teste Move
        </button>
      </div>

      {/* Chat */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Mensagem de chat..."
            style={{
              flex: 1,
              padding: '4px',
              border: '1px solid #d1d5db',
              borderRadius: '4px',
              fontSize: '12px'
            }}
            onKeyPress={(e) => e.key === 'Enter' && handleSendChat()}
          />
          <button
            onClick={handleSendChat}
            disabled={!isConnected || !message.trim()}
            style={{
              backgroundColor: !isConnected || !message.trim() ? '#6b7280' : '#8b5cf6',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              padding: '4px 8px',
              fontSize: '12px',
              cursor: !isConnected || !message.trim() ? 'not-allowed' : 'pointer'
            }}
          >
            Chat
          </button>
        </div>
      </div>

      {/* Estado do jogo */}
      {gameState && (
        <div style={{
          backgroundColor: '#f3f4f6',
          padding: '8px',
          borderRadius: '4px',
          marginBottom: '16px',
          fontSize: '11px'
        }}>
          <strong>Estado do Jogo:</strong>
          <pre style={{ margin: '4px 0 0 0', fontSize: '10px', overflow: 'auto' }}>
            {JSON.stringify(gameState, null, 2)}
          </pre>
        </div>
      )}

      {/* Logs */}
      <div>
        <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>
          📋 Logs:
        </div>
        <div style={{
          backgroundColor: '#1f2937',
          color: '#f9fafb',
          padding: '8px',
          borderRadius: '4px',
          maxHeight: '200px',
          overflow: 'auto',
          fontSize: '10px',
          fontFamily: 'monospace'
        }}>
          {logs.length === 0 ? (
            <div style={{ color: '#6b7280' }}>Nenhum log ainda...</div>
          ) : (
            logs.map((log, index) => (
              <div key={index} style={{ marginBottom: '2px' }}>
                {log}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WebSocketTest;
