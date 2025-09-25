from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import sys
import os

# Adicionar o diretório pai ao path para importar os módulos
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.game_logic import board, pieces, validar_movimento_dama, turno

router = APIRouter()

class PieceRequest(BaseModel):
    id: str
    type: str
    color: str
    row: int
    col: int
    isKing: bool = False

class MoveRequest(BaseModel):
    piece: PieceRequest
    newRow: int
    newCol: int

class GameState(BaseModel):
    pieces: List[PieceRequest]
    currentPlayer: str
    gameId: str

# Estado global do jogo (em produção, use banco de dados)
game_states = {}

@router.post("/game/create")
async def create_game():
    """Criar um novo jogo"""
    game_id = f"game_{len(game_states) + 1}"
    
    # Inicializar tabuleiro
    game_board = board()
    
    # Converter para formato da API
    pieces_list = []
    for row in range(8):
        for col in range(8):
            piece = game_board.board_state[row][col]
            if piece:
                pieces_list.append(PieceRequest(
                    id=f"{piece.color}-{row}-{col}",
                    type=piece.type,
                    color=piece.color,
                    row=row,
                    col=col,
                    isKing=False
                ))
    
    game_states[game_id] = {
        "board": game_board,
        "pieces": pieces_list,
        "currentPlayer": "preta"
    }
    
    return {"gameId": game_id, "pieces": pieces_list, "currentPlayer": "preta"}

@router.post("/game/{game_id}/move")
async def make_move(game_id: str, move: MoveRequest):
    """Fazer um movimento no jogo"""
    if game_id not in game_states:
        raise HTTPException(status_code=404, detail="Jogo não encontrado")
    
    game_state = game_states[game_id]
    board_obj = game_state["board"]
    
    # Criar objeto peça para validação
    piece_obj = pieces(
        type=move.piece.type,
        color=move.piece.color,
        position=(move.piece.row, move.piece.col)
    )
    
    # Validar movimento
    is_valid = validar_movimento_dama(
        board_obj, 
        piece_obj, 
        (move.newRow, move.newCol)
    )
    
    if not is_valid:
        raise HTTPException(status_code=400, detail="Movimento inválido")
    
    # Atualizar posição da peça no backend
    board_obj.board_state[move.piece.row][move.piece.col] = None
    board_obj.board_state[move.newRow][move.newCol] = piece_obj
    piece_obj.position = (move.newRow, move.newCol)
    
    # Atualizar lista de peças
    for p in game_state["pieces"]:
        if p.id == move.piece.id:
            p.row = move.newRow
            p.col = move.newCol
            break
    
    # Alternar turno
    game_state["currentPlayer"] = turno(board_obj, piece_obj, (move.newRow, move.newCol))
    
    return {
        "success": True,
        "pieces": game_state["pieces"],
        "currentPlayer": game_state["currentPlayer"]
    }

@router.get("/game/{game_id}/state")
async def get_game_state(game_id: str):
    """Obter estado atual do jogo"""
    if game_id not in game_states:
        raise HTTPException(status_code=404, detail="Jogo não encontrado")
    
    return game_states[game_id]
