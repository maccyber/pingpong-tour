export interface Player {
  id: string
  name: string
}

export interface Match {
  id: string
  player1: string
  player2: string
  score1?: number
  score2?: number
  winner?: string
  round: string
  roundIndex: number
  matchIndex: number
}

export interface Tournament {
  id: string
  name: string
  date: string
  type: "single" | "double"
  status: "upcoming" | "in_progress" | "completed"
  bestOf?: number
  players: Player[]
  matches: Match[]
  createdAt: string
  canEdit?: boolean
}
