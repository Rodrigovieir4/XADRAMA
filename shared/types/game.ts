type PieceType = 'dama' | 'peao' | 'cavalo' | 'bispo' | 'torre' | 'rei' | 'rainha'

interface Piece { 
    id: string
    type: PieceType;
    color: 'branco' | 'preto'
    position: Position
}

interface Player {
    id: string
    name: 'player1' | 'player2'
    color: 'branco' | 'preto'
}

interface Position { 
    row: number
    column: number
}

interface Move { 
    pieceId: string
    from: Position
    to: Position
}

interface Round {
    id: string
    roundBonus: boolean
    roundDestruction: boolean
}

interface GameState {
    id: string
    roundId: string
    playersId: string[]
    turn: 'player1' | 'player2'
    pieces: Piece[]
    moves: Move[]
    status: 'pending' | 'finished'
    winner: 'branco' | 'preto' | null
    createdAt: Date
    updatedAt: Date
}