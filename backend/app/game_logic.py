class pieces: 
    def __init__(self, type: str, color: str, position: tuple):
        self.color = color
        self.type = type

class board:
    def __init__(self):
        self.board_state = [[None for _ in range(8)] for _ in range(8)]
        self.set_pieces()
        
    def set_pieces(self):
        for row in range (3):
            for column in range (8):
                if (row + column) % 2 != 0:
                    self.board_state[row][column] = pieces('dama', 'preta', (row, column))

        for row in range (5, 8):
            for column in range (8):
                if (row + column) % 2 != 0:
                    self.board_state[row][column] = pieces('dama', 'branca', (row, column))

    def print_board(self):
        for row in self.board_state:
            row_str = ""
            for piece in row:
                if piece is None:
                    row_str += "."
                else:
                    if piece.color == 'preta':
                        row_str += "P"
                    else:
                        row_str += "b"
            print(row_str)

def turno(board, piece, new_position):
    """
    Alterna o turno após um movimento válido
    
    Args:
        board: Objeto do tabuleiro
        piece: Peça que foi movida
        new_position: Nova posição da peça
    
    Returns:
        str: Próximo jogador ('preta' ou 'branca')
    """
    if piece.color == 'preta':
        return 'branca'
    else:
        return 'preta'

def validar_movimento_dama(board, piece, new_position):
    dama = board.board_state[piece.position[0]][piece.position[1]]
    if dama is None:
        return False
    if dama.color != piece.color:
        return False
    if dama.type != 'dama':
        return False
    if new_position[0] < 0 or new_position[0] > 7 or new_position[1] < 0 or new_position[1] > 7:
        return False

    origem_row, origem_col = piece.position[0], piece.position[1]
    destino_row, destino_col = new_position[0], new_position[1]

    diff_row = abs(destino_row - origem_row)
    diff_col = abs(destino_col - origem_col)

    if diff_row != diff_col:
        return False
    if abs(diff_row) == 1:  
        return True
        
    if abs(diff_row) == 2:
        captured_row = origem_row + (1 if diff_row > 0 else -1)
        captured_col = origem_col + (1 if destino_col > origem_col else -1)
        
        captured_piece = board.board_state[captured_row][captured_col]
        
        if captured_piece is not None and captured_piece.color != piece.color:
            return True 
    
    return False   
