// frontend/src/hooks/useWebSocket.ts

import { useState, useEffect, useCallback, useRef } from 'react';
import { websocketService } from '../services/websocket';
import type { WebSocketMessage, GameState } from '../services/websocket';

/**
 * Hook personalizado para gerenciar WebSocket
 * Facilita o uso do WebSocket em componentes React
 */
export const useWebSocket = (gameId?: string, playerId?: string) => {
  // Estados do hook
  const [isConnected, setIsConnected] = useState(false);
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  
  // Ref para evitar re-renderizações desnecessárias
  const handlersRef = useRef<Map<string, (data: any) => void>>(new Map());

  /**
   * Conectar ao WebSocket
   */
  const connect = useCallback(async (gameIdParam: string, playerIdParam: string) => {
    try {
      console.log(`[useWebSocket] Tentando conectar ao jogo ${gameIdParam} como ${playerIdParam}`);
      setError(null);
      await websocketService.connect(gameIdParam, playerIdParam);
      console.log(`[useWebSocket] Conectado com sucesso!`);
      setIsConnected(true);
    } catch (err) {
      console.error(`[useWebSocket] Erro ao conectar:`, err);
      setError(`Erro ao conectar: ${err}`);
      setIsConnected(false);
    }
  }, []);

  /**
   * Desconectar do WebSocket
   */
  const disconnect = useCallback(() => {
    websocketService.disconnect();
    setIsConnected(false);
    setGameState(null);
  }, []);

  /**
   * Enviar movimento de peça
   */
  const sendMove = useCallback((piece: any, newRow: number, newCol: number) => {
    if (isConnected) {
      websocketService.sendMove(piece, newRow, newCol);
    } else {
      setError('WebSocket não está conectado');
    }
  }, [isConnected]);

  /**
   * Enviar mensagem de chat
   */
  const sendChat = useCallback((message: string) => {
    if (isConnected) {
      websocketService.sendChat(message);
    } else {
      setError('WebSocket não está conectado');
    }
  }, [isConnected]);

  /**
   * Solicitar estado atual do jogo
   */
  const requestGameState = useCallback(() => {
    if (isConnected) {
      websocketService.requestGameState();
    } else {
      setError('WebSocket não está conectado');
    }
  }, [isConnected]);

  /**
   * Registrar handler para tipo de mensagem
   */
  const onMessage = useCallback((messageType: string, handler: (data: any) => void) => {
    // Remover handler anterior se existir
    const existingHandler = handlersRef.current.get(messageType);
    if (existingHandler) {
      websocketService.offMessage(messageType);
    }

    // Adicionar novo handler
    handlersRef.current.set(messageType, handler);
    websocketService.onMessage(messageType, handler);
  }, []);

  /**
   * Remover handler de mensagem
   */
  const offMessage = useCallback((messageType: string) => {
    handlersRef.current.delete(messageType);
    websocketService.offMessage(messageType);
  }, []);

  // Configurar handlers padrão quando o hook é montado
  useEffect(() => {
    // Handler para estado do jogo
    onMessage('game_state', (message) => {
      setGameState(message.data);
      setLastMessage(message);
    });

    // Handler para movimento realizado
    onMessage('move_made', (message) => {
      setGameState(prevState => ({
        ...prevState!,
        pieces: message.pieces,
        current_player: message.current_player
      }));
      setLastMessage(message);
    });

    // Handler para jogador conectado
    onMessage('player_connected', (message) => {
      console.log(`Jogador conectado: ${message.player_id}`);
      setLastMessage(message);
    });

    // Handler para jogador desconectado
    onMessage('player_disconnected', (message) => {
      console.log(`Jogador desconectado: ${message.player_id}`);
      setLastMessage(message);
    });

    // Handler para mensagem de chat
    onMessage('chat_message', (message) => {
      console.log(`Chat: ${message.player_id}: ${message.message}`);
      setLastMessage(message);
    });

    // Handler para movimento inválido
    onMessage('move_invalid', (message) => {
      setError(message.message);
      setLastMessage(message);
    });

    // Handler para erros
    onMessage('error', (message) => {
      setError(message.message);
      setLastMessage(message);
    });

    // Cleanup: remover todos os handlers quando o componente desmonta
    return () => {
      handlersRef.current.forEach((_, messageType) => {
        websocketService.offMessage(messageType);
      });
      handlersRef.current.clear();
    };
  }, [onMessage]);

  // Conectar automaticamente se gameId e playerId foram fornecidos
  useEffect(() => {
    if (gameId && playerId && !isConnected) {
      connect(gameId, playerId);
    }
  }, [gameId, playerId, connect, isConnected]);

  // Verificar status da conexão periodicamente
  useEffect(() => {
    const interval = setInterval(() => {
      const connected = websocketService.isConnected();
      if (connected !== isConnected) {
        setIsConnected(connected);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isConnected]);

  return {
    // Estados
    isConnected,
    gameState,
    error,
    lastMessage,
    
    // Métodos
    connect,
    disconnect,
    sendMove,
    sendChat,
    requestGameState,
    onMessage,
    offMessage,
    
    // Informações da conexão
    connectionInfo: websocketService.getConnectionInfo()
  };
};
