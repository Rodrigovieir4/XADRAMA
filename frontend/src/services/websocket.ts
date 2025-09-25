// frontend/src/services/websocket.ts

/**
 * Serviço WebSocket para comunicação em tempo real com o backend
 * Responsável por:
 * - Estabelecer conexão WebSocket
 * - Enviar e receber mensagens
 * - Gerenciar reconexão automática
 * - Sincronizar estado do jogo
 */

export interface WebSocketMessage {
  type: string;
  [key: string]: any;
}

export interface GameState {
  pieces: any[];
  current_player: string;
  game_id: string;
}

export interface MoveMessage {
  type: 'move';
  piece: any;
  newRow: number;
  newCol: number;
}

export interface ChatMessage {
  type: 'chat';
  message: string;
  timestamp?: number;
}

class WebSocketService {
  private ws: WebSocket | null = null;
  private gameId: string | null = null;
  private playerId: string | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000; // 1 segundo
  private messageHandlers: Map<string, (data: any) => void> = new Map();

  /**
   * Conectar ao WebSocket
   * @param gameId ID único do jogo
   * @param playerId ID único do jogador
   */
  connect(gameId: string, playerId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // URL do WebSocket (mesma porta do backend)
        const wsUrl = `ws://localhost:8000/ws/${gameId}/${playerId}`;
        console.log(`[WebSocketService] Conectando a: ${wsUrl}`);
        
        // Criar nova conexão WebSocket
        this.ws = new WebSocket(wsUrl);
        this.gameId = gameId;
        this.playerId = playerId;

        // Configurar event listeners
        this.ws.onopen = () => {
          console.log(`Conectado ao jogo ${gameId} como jogador ${playerId}`);
          this.reconnectAttempts = 0; // Reset contador de reconexão
          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            // Converter mensagem JSON para objeto
            const message: WebSocketMessage = JSON.parse(event.data);
            this.handleMessage(message);
          } catch (error) {
            console.error('Erro ao processar mensagem WebSocket:', error);
          }
        };

        this.ws.onclose = (event) => {
          console.log(`[WebSocketService] Conexão fechada - Código: ${event.code}, Razão: ${event.reason}`);
          this.handleDisconnect();
        };

        this.ws.onerror = (error) => {
          console.error(`[WebSocketService] Erro na conexão:`, error);
          reject(error);
        };

      } catch (error) {
        reject(error);
      }
    });
  }

  /**
   * Desconectar do WebSocket
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.gameId = null;
    this.playerId = null;
  }

  /**
   * Verificar se está conectado
   */
  isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Enviar mensagem para o servidor
   * @param message Mensagem para enviar
   */
  send(message: WebSocketMessage): void {
    if (!this.isConnected()) {
      console.error('WebSocket não está conectado');
      return;
    }

    try {
      this.ws!.send(JSON.stringify(message));
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
    }
  }

  /**
   * Enviar movimento de peça
   * @param piece Dados da peça
   * @param newRow Nova linha
   * @param newCol Nova coluna
   */
  sendMove(piece: any, newRow: number, newCol: number): void {
    this.send({
      type: 'move',
      piece: piece,
      newRow: newRow,
      newCol: newCol
    });
  }

  /**
   * Enviar mensagem de chat
   * @param message Texto da mensagem
   */
  sendChat(message: string): void {
    this.send({
      type: 'chat',
      message: message,
      timestamp: Date.now()
    });
  }

  /**
   * Solicitar estado atual do jogo
   */
  requestGameState(): void {
    this.send({
      type: 'get_state'
    });
  }

  /**
   * Registrar handler para tipo de mensagem específico
   * @param messageType Tipo da mensagem
   * @param handler Função para processar a mensagem
   */
  onMessage(messageType: string, handler: (data: any) => void): void {
    this.messageHandlers.set(messageType, handler);
  }

  /**
   * Remover handler de mensagem
   * @param messageType Tipo da mensagem
   */
  offMessage(messageType: string): void {
    this.messageHandlers.delete(messageType);
  }

  /**
   * Processar mensagem recebida do servidor
   * @param message Mensagem recebida
   */
  private handleMessage(message: WebSocketMessage): void {
    console.log('Mensagem recebida:', message);

    // Executar handler específico para o tipo de mensagem
    const handler = this.messageHandlers.get(message.type);
    if (handler) {
      handler(message);
    } else {
      console.log(`Nenhum handler registrado para mensagem tipo: ${message.type}`);
    }
  }

  /**
   * Lidar com desconexão e tentar reconectar
   */
  private handleDisconnect(): void {
    // Se não foi uma desconexão intencional, tentar reconectar
    if (this.reconnectAttempts < this.maxReconnectAttempts && this.gameId && this.playerId) {
      this.reconnectAttempts++;
      console.log(`Tentativa de reconexão ${this.reconnectAttempts}/${this.maxReconnectAttempts}`);
      
      setTimeout(() => {
        this.connect(this.gameId!, this.playerId!)
          .catch(error => {
            console.error('Erro na reconexão:', error);
          });
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      console.log('Máximo de tentativas de reconexão atingido');
    }
  }

  /**
   * Obter informações da conexão atual
   */
  getConnectionInfo(): { gameId: string | null; playerId: string | null; connected: boolean } {
    return {
      gameId: this.gameId,
      playerId: this.playerId,
      connected: this.isConnected()
    };
  }
}

// Exportar instância única do serviço (Singleton)
export const websocketService = new WebSocketService();
