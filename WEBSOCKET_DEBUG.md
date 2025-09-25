# 🔌 Debug WebSocket - Xadrama

## Problemas Identificados e Soluções

### 1. **Componente de Debug Adicionado**
- ✅ Criado `WebSocketTest.tsx` para debugar conexões
- ✅ Adicionado logs detalhados no frontend e backend
- ✅ Interface visual para testar conexão

### 2. **Como Testar a Conexão**

#### **Passo 1: Iniciar o Backend**
```bash
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### **Passo 2: Iniciar o Frontend**
```bash
cd frontend
npm run dev
```

#### **Passo 3: Testar Conexão**
1. Abra o navegador em `http://localhost:8000`
2. Use o painel de debug WebSocket (canto superior direito)
3. Clique em "Conectar" com os valores padrão:
   - Game ID: `game_1`
   - Player ID: `player_1`

### 3. **Logs para Verificar**

#### **Frontend (Console do Navegador)**
```
[WebSocketService] Conectando a: ws://localhost:8000/ws/game_1/player_1
[useWebSocket] Tentando conectar ao jogo game_1 como player_1
[useWebSocket] Conectado com sucesso!
```

#### **Backend (Terminal)**
```
[WebSocket] Nova conexão recebida - Jogo: game_1, Jogador: player_1
[GameManager] Conectando jogador player_1 ao jogo game_1
[GameManager] Conexão WebSocket aceita para player_1
```

### 4. **Possíveis Problemas e Soluções**

#### **❌ Erro: "WebSocket connection failed"**
- **Causa**: Backend não está rodando
- **Solução**: Verificar se o backend está na porta 8000

#### **❌ Erro: "CORS policy"**
- **Causa**: CORS não configurado
- **Solução**: Backend já tem CORS configurado para localhost:5173

#### **❌ Erro: "Connection refused"**
- **Causa**: Porta 8000 não está aberta
- **Solução**: Verificar se o backend está rodando

### 5. **Teste Manual com Script**

#### **Testar Backend HTTP**
```bash
python test-backend.py
```

#### **Testar WebSocket (Node.js)**
```bash
node test-websocket.js
```

### 6. **Validação de Turno Implementada**

#### **Frontend**
- ✅ Validação de turno no `Board.tsx`
- ✅ Peças desabilitadas quando não é a vez do jogador
- ✅ Indicador visual de turno atual
- ✅ Sincronização com estado do backend

#### **Backend**
- ✅ Validação de turno no `game_manager.py`
- ✅ Branco começa primeiro
- ✅ Alternância correta de turnos
- ✅ Validação de propriedade das peças

### 7. **Próximos Passos**

1. **Testar Conexão**: Use o painel de debug
2. **Verificar Logs**: Console do navegador e terminal do backend
3. **Testar Movimentos**: Use "Teste Move" no painel de debug
4. **Testar Chat**: Use o campo de chat no painel de debug

### 8. **Estrutura de Mensagens WebSocket**

#### **Enviar Movimento**
```json
{
  "type": "move",
  "piece": {
    "id": "branca-5-1",
    "type": "branca",
    "color": "branca",
    "row": 5,
    "col": 1,
    "isKing": false
  },
  "newRow": 4,
  "newCol": 2
}
```

#### **Receber Estado do Jogo**
```json
{
  "type": "game_state",
  "data": {
    "pieces": [...],
    "current_player": "branca",
    "game_id": "game_1",
    "your_color": "branca",
    "is_your_turn": true
  }
}
```

---

**🎯 Objetivo**: Garantir que a validação de turno funcione corretamente, com o backend controlando quem pode jogar e o frontend respeitando essas regras.

