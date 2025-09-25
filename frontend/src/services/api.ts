const API_BASE_URL = 'http://localhost:8000/api/v1';

export interface Piece {
  id: string;
  type: string;
  color: string;
  row: number;
  col: number;
  isKing: boolean;
}

export interface GameState {
  pieces: Piece[];
  currentPlayer: string;
  gameId: string;
}

export interface MoveRequest {
  piece: Piece;
  newRow: number;
  newCol: number;
}

class GameAPI {
  private gameId: string | null = null;

  async createGame(): Promise<GameState> {
    const response = await fetch(`${API_BASE_URL}/game/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Erro ao criar jogo');
    }

    const data = await response.json();
    this.gameId = data.gameId;
    return data;
  }

  async makeMove(move: MoveRequest): Promise<GameState> {
    if (!this.gameId) {
      throw new Error('Nenhum jogo ativo');
    }

    const response = await fetch(`${API_BASE_URL}/game/${this.gameId}/move`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(move),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erro ao fazer movimento');
    }

    return await response.json();
  }

  async getGameState(): Promise<GameState> {
    if (!this.gameId) {
      throw new Error('Nenhum jogo ativo');
    }

    const response = await fetch(`${API_BASE_URL}/game/${this.gameId}/state`);
    
    if (!response.ok) {
      throw new Error('Erro ao obter estado do jogo');
    }

    return await response.json();
  }

  getCurrentGameId(): string | null {
    return this.gameId;
  }
}

export const gameAPI = new GameAPI();
