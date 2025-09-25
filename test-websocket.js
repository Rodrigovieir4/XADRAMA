// Script simples para testar conexão WebSocket
const WebSocket = require('ws');

console.log('🔌 Testando conexão WebSocket...');

const ws = new WebSocket('ws://localhost:8000/ws/game_1/player_1');

ws.on('open', function open() {
  console.log('✅ Conectado ao WebSocket!');
  
  // Enviar mensagem de teste
  ws.send(JSON.stringify({
    type: 'get_state'
  }));
});

ws.on('message', function message(data) {
  console.log('📨 Mensagem recebida:', data.toString());
});

ws.on('error', function error(err) {
  console.error('❌ Erro:', err.message);
});

ws.on('close', function close(code, reason) {
  console.log(`🔌 Conexão fechada - Código: ${code}, Razão: ${reason}`);
});

// Fechar após 5 segundos
setTimeout(() => {
  console.log('⏰ Fechando conexão...');
  ws.close();
}, 5000);
