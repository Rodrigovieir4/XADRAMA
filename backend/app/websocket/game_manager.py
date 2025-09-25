# backend/app/websocket/game_manager.py
import asyncio
import json
from typing import Dict, List, Optional
from fastapi import WebSocket
import sys
import os

# Adicionar o diretório pai ao path para importar os módulos do jogo
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app.game_logic import board, pieces, validar_movimento_dama, turno

class GameManager:
    """
    Gerenciador de WebSockets para o jogo Xadrama
    Responsável por:
    - Gerenciar conexões dos jogadores
    - Sincronizar estado do jogo entre jogadores
    - Processar movimentos e validações
    """
    
    def __init__(self):
        # Dicionário para armazenar conexões ativas por jogo
        # Estrutura: {game_id: [websocket1, websocket2, ...]}
        self.active_connections: Dict[str, List[WebSocket]] = {}
        
        # Dicionário para armazenar estados dos jogos
        # Estrutura: {game_id: {board: board_obj, players: [...], current_player: "preta", player_colors: {...}}}
        self.game_states: Dict[str, dict] = {}
        
        # Dicionário para mapear websockets para jogadores
        # Estrutura: {websocket: {"game_id": str, "player_id": str, "color": "preta"|"branca"}}
        self.websocket_players: Dict[WebSocket, dict] = {}
    
    async def connect(self, websocket: WebSocket, game_id: str, player_id: str):
        """
        Conectar um jogador a um jogo via WebSocket
        
        Args:
            websocket: Conexão WebSocket do jogador
            game_id: ID único do jogo
            player_id: ID único do jogador
        """
        print(f"[GameManager] Conectando jogador {player_id} ao jogo {game_id}")
        
        # Aceitar a conexão WebSocket
        await websocket.accept()
        print(f"[GameManager] Conexão WebSocket aceita para {player_id}")
        
        # Inicializar lista de conexões para o jogo se não existir
        if game_id not in self.active_connections:
            self.active_connections[game_id] = []
        
        # Adicionar nova conexão à lista do jogo
        self.active_connections[game_id].append(websocket)
        
        # Determinar cor do jogador baseado na ordem de conexão
        # Primeiro jogador = peças brancas (começa), segundo jogador = peças pretas
        player_count = len(self.active_connections[game_id])
        player_color = "branca" if player_count == 1 else "preta"
        
        # Mapear websocket para jogador
        self.websocket_players[websocket] = {
            "game_id": game_id,
            "player_id": player_id,
            "color": player_color
        }
        
        # Inicializar estado do jogo se for o primeiro jogador
        if game_id not in self.game_states:
            await self.initialize_game(game_id)
        
        # Atualizar mapeamento de cores no estado do jogo
        if game_id in self.game_states:
            self.game_states[game_id]["player_colors"][player_id] = player_color
        
        # Notificar todos os jogadores sobre a nova conexão
        await self.broadcast_to_game(game_id, {
            "type": "player_connected",
            "player_id": player_id,
            "player_color": player_color,
            "message": f"Jogador {player_id} conectou ao jogo como {player_color}",
            "total_players": len(self.active_connections[game_id])
        })
        
        # Enviar estado atual do jogo para o novo jogador
        await self.send_game_state(websocket, game_id)
    
    async def disconnect(self, websocket: WebSocket):
        """
        Desconectar um jogador do jogo
        
        Args:
            websocket: Conexão WebSocket do jogador
        """
        # Obter informações do jogador
        player_info = self.websocket_players.get(websocket)
        if not player_info:
            return
        
        game_id = player_info["game_id"]
        player_id = player_info["player_id"]
        
        # Remover conexão da lista do jogo
        if game_id in self.active_connections:
            self.active_connections[game_id].remove(websocket)
        
        # Remover mapeamento do websocket
        del self.websocket_players[websocket]
        
        # Notificar outros jogadores sobre a desconexão
        await self.broadcast_to_game(game_id, {
            "type": "player_disconnected",
            "player_id": player_id,
            "message": f"Jogador {player_id} desconectou do jogo",
            "total_players": len(self.active_connections[game_id])
        })
    
    async def initialize_game(self, game_id: str):
        """
        Inicializar um novo jogo
        
        Args:
            game_id: ID único do jogo
        """
        # Criar novo tabuleiro
        game_board = board()
        
        # Converter peças para formato da API
        pieces_list = []
        for row in range(8):
            for col in range(8):
                piece = game_board.board_state[row][col]
                if piece:
                    pieces_list.append({
                        "id": f"{piece.color}-{row}-{col}",
                        "type": piece.type,
                        "color": piece.color,
                        "row": row,
                        "col": col,
                        "isKing": False
                    })
        
        # Salvar estado do jogo
        self.game_states[game_id] = {
            "board": game_board,
            "pieces": pieces_list,
            "current_player": "branca",  # Peças brancas começam primeiro
            "game_id": game_id,
            "player_colors": {}  # Será preenchido quando jogadores se conectarem
        }
    
    async def broadcast_to_game(self, game_id: str, message: dict):
        """
        Enviar mensagem para todos os jogadores de um jogo
        
        Args:
            game_id: ID do jogo
            message: Mensagem para enviar
        """
        if game_id not in self.active_connections:
            return
        
        # Enviar mensagem para todas as conexões ativas do jogo
        for connection in self.active_connections[game_id]:
            try:
                await connection.send_text(json.dumps(message))
            except Exception as e:
                # Remover conexões que falharam
                print(f"Erro ao enviar mensagem: {e}")
                self.active_connections[game_id].remove(connection)
                if connection in self.websocket_players:
                    del self.websocket_players[connection]
    
    async def send_game_state(self, websocket: WebSocket, game_id: str):
        """
        Enviar estado atual do jogo para um jogador específico
        
        Args:
            websocket: Conexão WebSocket do jogador
            game_id: ID do jogo
        """
        if game_id not in self.game_states:
            return
        
        game_state = self.game_states[game_id]
        player_info = self.websocket_players.get(websocket, {})
        
        try:
            await websocket.send_text(json.dumps({
                "type": "game_state",
                "data": {
                    "pieces": game_state["pieces"],
                    "current_player": game_state["current_player"],
                    "game_id": game_id,
                    "player_colors": game_state.get("player_colors", {}),
                    "your_color": player_info.get("color", ""),
                    "is_your_turn": player_info.get("color") == game_state["current_player"]
                }
            }))
        except Exception as e:
            print(f"Erro ao enviar estado do jogo: {e}")
    
    async def handle_message(self, websocket: WebSocket, message: dict):
        """
        Processar mensagem recebida de um jogador
        
        Args:
            websocket: Conexão WebSocket do jogador
            message: Mensagem recebida
        """
        # Obter informações do jogador
        player_info = self.websocket_players.get(websocket)
        if not player_info:
            return
        
        game_id = player_info["game_id"]
        message_type = message.get("type")
        
        # Processar diferentes tipos de mensagem
        if message_type == "move":
            await self.handle_move(websocket, game_id, message)
        elif message_type == "chat":
            await self.handle_chat(websocket, game_id, message)
        elif message_type == "get_state":
            await self.send_game_state(websocket, game_id)
    
    async def handle_move(self, websocket: WebSocket, game_id: str, message: dict):
        """
        Processar movimento de peça com validação de turno
        
        Args:
            websocket: Conexão WebSocket do jogador
            game_id: ID do jogo
            message: Mensagem com dados do movimento
        """
        if game_id not in self.game_states:
            return
        
        game_state = self.game_states[game_id]
        board_obj = game_state["board"]
        
        # Obter informações do jogador que está tentando jogar
        player_info = self.websocket_players.get(websocket)
        if not player_info:
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": "Jogador não encontrado"
            }))
            return
        
        player_color = player_info["color"]
        current_player = game_state["current_player"]
        
        # VALIDAÇÃO DE TURNO: Verificar se é a vez do jogador
        if player_color != current_player:
            await websocket.send_text(json.dumps({
                "type": "move_invalid",
                "message": f"Não é sua vez! É a vez das peças {current_player}"
            }))
            return
        
        # Extrair dados do movimento
        piece_data = message.get("piece", {})
        new_row = message.get("newRow")
        new_col = message.get("newCol")
        
        if not piece_data or new_row is None or new_col is None:
            await websocket.send_text(json.dumps({
                "type": "error",
                "message": "Dados de movimento inválidos"
            }))
            return
        
        # VALIDAÇÃO DE COR: Verificar se a peça pertence ao jogador
        piece_color = piece_data.get("color", "")
        if piece_color != player_color:
            await websocket.send_text(json.dumps({
                "type": "move_invalid",
                "message": f"Você só pode mover peças {player_color}!"
            }))
            return
        
        # Criar objeto peça para validação
        piece_obj = pieces(
            type=piece_data.get("type", "dama"),
            color=piece_color,
            position=(piece_data.get("row", 0), piece_data.get("col", 0))
        )
        
        # Validar movimento usando função do backend
        is_valid = validar_movimento_dama(
            board_obj, 
            piece_obj, 
            (new_row, new_col)
        )
        
        if not is_valid:
            await websocket.send_text(json.dumps({
                "type": "move_invalid",
                "message": "Movimento inválido"
            }))
            return
        
        # Atualizar posição da peça no backend
        old_row, old_col = piece_obj.position
        board_obj.board_state[old_row][old_col] = None
        board_obj.board_state[new_row][new_col] = piece_obj
        piece_obj.position = (new_row, new_col)
        
        # Atualizar lista de peças
        for p in game_state["pieces"]:
            if p["id"] == piece_data.get("id"):
                p["row"] = new_row
                p["col"] = new_col
                break
        
        # Alternar turno
        game_state["current_player"] = turno(board_obj, piece_obj, (new_row, new_col))
        
        # Notificar todos os jogadores sobre o movimento
        await self.broadcast_to_game(game_id, {
            "type": "move_made",
            "piece": piece_data,
            "newRow": new_row,
            "newCol": new_col,
            "current_player": game_state["current_player"],
            "pieces": game_state["pieces"],
            "player_id": player_info["player_id"]
        })
    
    async def handle_chat(self, websocket: WebSocket, game_id: str, message: dict):
        """
        Processar mensagem de chat
        
        Args:
            websocket: Conexão WebSocket do jogador
            game_id: ID do jogo
            message: Mensagem de chat
        """
        player_info = self.websocket_players.get(websocket)
        if not player_info:
            return
        
        player_id = player_info["player_id"]
        
        # Enviar mensagem de chat para todos os jogadores do jogo
        await self.broadcast_to_game(game_id, {
            "type": "chat_message",
            "player_id": player_id,
            "message": message.get("message", ""),
            "timestamp": message.get("timestamp")
        })

# Instância global do gerenciador de jogos
game_manager = GameManager()