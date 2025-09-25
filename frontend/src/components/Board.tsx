import React, { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

// Interface para definir uma peça
interface Piece {
  id: string;
  type: 'black' | 'white';
  row: number;
  col: number;
  isKing: boolean;
}

interface BoardProps {
  gameId?: string;
  playerId?: string;
  gameMode?: 'solo' | 'multiplayer';
}

const Board: React.FC<BoardProps> = ({ gameId, playerId, gameMode = 'solo' }) => {
  // WebSocket hook para multiplayer
  const { 
    isConnected, 
    gameState, 
    sendMove, 
    connect, 
    disconnect 
  } = useWebSocket(gameId, playerId);

  // Estado para controlar as peças no tabuleiro
  const [pieces, setPieces] = useState<Piece[]>(() => {
    const initialPieces: Piece[] = [];
    
    // Peças pretas (linhas 0, 1, 2)
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 1) {
          initialPieces.push({
            id: `black-${row}-${col}`,
            type: 'black',
            row,
            col,
            isKing: false
          });
        }
      }
    }
    
    // Peças brancas (linhas 5, 6, 7)
    for (let row = 5; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if ((row + col) % 2 === 1) {
          initialPieces.push({
            id: `white-${row}-${col}`,
            type: 'white',
            row,
            col,
            isKing: false
          });
        }
      }
    }
    
    return initialPieces;
  });

  // Estados para controlar o drag and drop
  const [selectedPiece, setSelectedPiece] = useState<Piece | null>(null);
  const [draggedPiece, setDraggedPiece] = useState<Piece | null>(null);
  const [validMoves, setValidMoves] = useState<{row: number, col: number}[]>([]);
  const [currentPlayer, setCurrentPlayer] = useState<string>('branca');
  const [myColor, setMyColor] = useState<string>('');

  // Sincronizar estado do jogo com WebSocket
  useEffect(() => {
    if (gameMode === 'multiplayer' && gameState) {
      // Converter peças do backend para formato do frontend
      const backendPieces: Piece[] = gameState.pieces?.map((p: any) => ({
        id: p.id,
        type: (p.color === 'preta' ? 'black' : 'white') as 'black' | 'white',
        row: p.row,
        col: p.col,
        isKing: p.isKing || false
      })) || [];
      
      setPieces(backendPieces);
      setCurrentPlayer(gameState.current_player || 'branca');
      setMyColor((gameState as any).your_color || '');
    }
  }, [gameState, gameMode]);

  // Conectar ao WebSocket quando necessário
  useEffect(() => {
    if (gameMode === 'multiplayer' && gameId && playerId && !isConnected) {
      connect(gameId, playerId);
    }
    
    return () => {
      if (gameMode === 'multiplayer') {
        disconnect();
      }
    };
  }, [gameMode, gameId, playerId, isConnected, connect, disconnect]);

  // Função para encontrar uma peça em uma posição específica
  const getPieceAt = (row: number, col: number): Piece | undefined => {
    return pieces.find(piece => piece.row === row && piece.col === col);
  };

  // Função para validar movimentos de dama
  const getValidMoves = (piece: Piece): {row: number, col: number}[] => {
    const moves: {row: number, col: number}[] = [];
    const { row, col, type } = piece;
    
    // Validação de turno para multiplayer
    if (gameMode === 'multiplayer') {
      // Verificar se é a vez do jogador
      const pieceColor = type === 'black' ? 'preta' : 'branca';
      if (pieceColor !== currentPlayer) {
        return []; // Não é a vez deste jogador
      }
      
      // Verificar se a peça pertence ao jogador
      if (pieceColor !== myColor) {
        return []; // Peça não pertence ao jogador
      }
    }
    
    // Direções de movimento baseadas no tipo da peça
    // Peças pretas só podem andar para baixo (aumentar linha)
    // Peças brancas só podem andar para cima (diminuir linha)
    const directions = type === 'black' 
      ? [
          { dr: 1, dc: -1 },  // Diagonal inferior esquerda (para baixo)
          { dr: 1, dc: 1 }    // Diagonal inferior direita (para baixo)
        ]
      : [
          { dr: -1, dc: -1 }, // Diagonal superior esquerda (para cima)
          { dr: -1, dc: 1 }   // Diagonal superior direita (para cima)
        ];

    directions.forEach(({ dr, dc }) => {
      // Movimento simples (1 casa)
      const newRow1 = row + dr;
      const newCol1 = col + dc;
      
      if (newRow1 >= 0 && newRow1 < 8 && newCol1 >= 0 && newCol1 < 8) {
        if (!getPieceAt(newRow1, newCol1) && (newRow1 + newCol1) % 2 === 1) {
          moves.push({ row: newRow1, col: newCol1 });
        }
      }

      // Movimento de captura (2 casas)
      const newRow2 = row + (dr * 2);
      const newCol2 = col + (dc * 2);
      
      if (newRow2 >= 0 && newRow2 < 8 && newCol2 >= 0 && newCol2 < 8) {
        const capturedRow = row + dr;
        const capturedCol = col + dc;
        const capturedPiece = getPieceAt(capturedRow, capturedCol);
        
        // Verificar se há uma peça para capturar e se a casa de destino está vazia
        if (capturedPiece && 
            capturedPiece.type !== type && 
            !getPieceAt(newRow2, newCol2) && 
            (newRow2 + newCol2) % 2 === 1) {
          moves.push({ row: newRow2, col: newCol2 });
        }
      }
    });

    return moves;
  };

  // Função para lidar com o início do drag
  const handleDragStart = (e: React.DragEvent, piece: Piece) => {
    setDraggedPiece(piece);
    setSelectedPiece(piece);
    setValidMoves(getValidMoves(piece));
    e.dataTransfer.effectAllowed = 'move';
  };

  // Função para lidar com o drag over
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  // Função para lidar com o drop
  const handleDrop = (e: React.DragEvent, targetRow: number, targetCol: number) => {
    e.preventDefault();
    
    if (!draggedPiece) return;

    // Verificar se o movimento é válido
    const isValidMove = validMoves.some(move => move.row === targetRow && move.col === targetCol);
    
    if (isValidMove) {
      if (gameMode === 'multiplayer' && isConnected) {
        // Enviar movimento via WebSocket
        const pieceData = {
          id: draggedPiece.id,
          type: draggedPiece.type === 'black' ? 'preta' : 'branca',
          color: draggedPiece.type === 'black' ? 'preta' : 'branca',
          row: draggedPiece.row,
          col: draggedPiece.col,
          isKing: draggedPiece.isKing
        };
        
        sendMove(pieceData, targetRow, targetCol);
      } else {
        // Modo solo - atualizar estado local
        const isCapture = Math.abs(targetRow - draggedPiece.row) === 2;
        
        setPieces(prevPieces => {
          let newPieces = [...prevPieces];
          
          // Atualizar posição da peça que moveu
          newPieces = newPieces.map(piece => 
            piece.id === draggedPiece.id 
              ? { ...piece, row: targetRow, col: targetCol }
              : piece
          );
          
          // Se for captura, remover a peça capturada
          if (isCapture) {
            const capturedRow = draggedPiece.row + (targetRow - draggedPiece.row) / 2;
            const capturedCol = draggedPiece.col + (targetCol - draggedPiece.col) / 2;
            
            newPieces = newPieces.filter(piece => 
              !(piece.row === capturedRow && piece.col === capturedCol)
            );
          }
          
          return newPieces;
        });
      }
    }

    // Limpar estados
    setDraggedPiece(null);
    setSelectedPiece(null);
    setValidMoves([]);
  };

  // Função para lidar com clique em peça
  const handlePieceClick = (piece: Piece) => {
    if (selectedPiece?.id === piece.id) {
      setSelectedPiece(null);
      setValidMoves([]);
    } else {
      setSelectedPiece(piece);
      setValidMoves(getValidMoves(piece));
    }
  };

  return (
    <div>
      {/* Indicador de turno */}
      {gameMode === 'multiplayer' && (
        <div style={{
          textAlign: 'center',
          marginBottom: '16px',
          padding: '8px 16px',
          backgroundColor: currentPlayer === 'branca' ? '#f3f4f6' : '#1f2937',
          color: currentPlayer === 'branca' ? '#1f2937' : '#f3f4f6',
          borderRadius: '8px',
          fontWeight: '600',
          border: `2px solid ${currentPlayer === 'branca' ? '#d1d5db' : '#374151'}`
        }}>
          Vez: {currentPlayer === 'branca' ? 'Brancas' : 'Pretas'}
          {myColor && (
            <span style={{ marginLeft: '16px', fontSize: '0.875rem' }}>
              (Você: {myColor === 'branca' ? 'Brancas' : 'Pretas'})
            </span>
          )}
        </div>
      )}
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(8, 1fr)', 
        gap: '0px', 
        border: '4px solid #374151', 
        width: '500px', 
        height: '500px', 
        margin: '0 auto' 
      }}>
      {Array.from({ length: 64 }, (_, index) => {
        const row = Math.floor(index / 8);
        const col = index % 8;
        const isDark = (row + col) % 2 === 1;
        const piece = getPieceAt(row, col);
        const isValidMove = validMoves.some(move => move.row === row && move.col === col);
        const isSelected = selectedPiece?.row === row && selectedPiece?.col === col;
        
        // Verificar se a peça pode ser movida (validação de turno)
        const canMovePiece = piece ? getValidMoves(piece).length > 0 : false;
        
        return (
          <div
            key={index}
            style={{
              width: '60.5px',
              height: '60.5px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid #4B5563',
              backgroundColor: isSelected 
                ? '#3B82F6' 
                : isValidMove 
                  ? '#10B981' 
                  : isDark 
                    ? '#1C1C1C' 
                    : '#F6F7F8',
              color: isDark ? 'white' : 'black',
              fontSize: '70px',
              fontWeight: 'bold',
              cursor: piece ? (canMovePiece ? 'grab' : 'not-allowed') : 'default',
              position: 'relative',
              transition: 'background-color 0.2s ease'
            }}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, row, col)}
          >
            {piece && (
              <div
                draggable={canMovePiece}
                onDragStart={(e) => canMovePiece ? handleDragStart(e, piece) : e.preventDefault()}
                onClick={() => handlePieceClick(piece)}
                style={{
                  cursor: canMovePiece ? 'grab' : 'not-allowed',
                  userSelect: 'none',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  position: 'relative',
                  opacity: canMovePiece ? 1 : 0.5
                }}
                onMouseDown={(e) => {
                  // Adicionar efeito visual ao clicar
                  e.currentTarget.style.transform = 'scale(0.95)';
                }}
                onMouseUp={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                {/* Peça de dama com visual melhorado */}
                <div
                  style={{
                    width: '45px',
                    height: '45px',
                    borderRadius: '50%',
                    backgroundColor: piece.type === 'black' ? '#2D3748' : '#F7FAFC',
                    border: `3px solid ${piece.type === 'black' ? '#1A202C' : '#E2E8F0'}`,
                    boxShadow: piece.type === 'black' 
                      ? '0 4px 8px rgba(0, 0, 0, 0.3), inset 0 2px 4px rgba(255, 255, 255, 0.1)'
                      : '0 4px 8px rgba(0, 0, 0, 0.2), inset 0 2px 4px rgba(117, 117, 117, 0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    transition: 'all 0.2s ease'
                  }}
                >
                </div>
              </div>
            )}
            {isValidMove && !piece && (
              <div
                style={{
                  width: '25px',
                  height: '25px',
                  borderRadius: '50%',
                  backgroundColor: '#10B981',
                  border: '2px solid #059669',
                  boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)',
                  opacity: 0.8,
                  animation: 'pulse 1.5s infinite',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <div
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#FFFFFF',
                    opacity: 0.9
                  }}
                />
              </div>
            )}
          </div>
        );
      })}
      </div>
      
      {/* CSS para animação de pulso */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 0.7; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.1); }
          100% { opacity: 0.7; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

export default Board;