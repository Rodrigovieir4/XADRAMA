from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import router
from websocket.game_manager import game_manager
import json

app = FastAPI(title="Xadrama API", version="1.0.0")

# Configurar CORS para permitir requisições do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir rotas da API
app.include_router(router, prefix="/api/v1")

@app.get("/")
async def root():
    return {"message": "Xadrama API está funcionando!"}

@app.websocket("/ws/{game_id}/{player_id}")
async def websocket_endpoint(websocket: WebSocket, game_id: str, player_id: str):
    """
    Endpoint WebSocket para comunicação em tempo real
    
    Args:
        websocket: Conexão WebSocket do cliente
        game_id: ID único do jogo (ex: "game_1", "room_abc123")
        player_id: ID único do jogador (ex: "player_1", "jogador_joao")
    """
    print(f"[WebSocket] Nova conexão recebida - Jogo: {game_id}, Jogador: {player_id}")
    
    # Conectar o jogador ao jogo
    await game_manager.connect(websocket, game_id, player_id)
    
    try:
        # Loop principal para receber mensagens
        while True:
            # Receber mensagem do cliente (texto JSON)
            data = await websocket.receive_text()
            
            # Converter JSON para dicionário Python
            message = json.loads(data)
            
            # Processar mensagem usando o gerenciador de jogos
            await game_manager.handle_message(websocket, message)
            
    except WebSocketDisconnect:
        # Jogador desconectou - limpar conexão
        game_manager.disconnect(websocket)
        print(f"Jogador {player_id} desconectou do jogo {game_id}")
    except Exception as e:
        # Erro inesperado - desconectar e limpar
        print(f"Erro no WebSocket: {e}")
        await game_manager.disconnect(websocket)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
