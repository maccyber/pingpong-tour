import type { Player, Match, Tournament } from "./types"

function getRoundName(totalRounds: number, roundIndex: number): string {
  const matchesInRound = Math.pow(2, totalRounds - roundIndex - 1)
  if (matchesInRound === 1) return "Final"
  if (matchesInRound === 2) return "Semi Finals"
  if (matchesInRound === 4) return "Quarter Finals"
  return `Round of ${matchesInRound * 2}`
}

export function generateSingleEliminationBracket(players: Player[]): Match[] {
  const matches: Match[] = []
  const playerCount = players.length

  // Ensure at least 1 round for small tournaments
  const rounds = Math.max(1, Math.ceil(Math.log2(Math.max(playerCount, 1))))

  // Shuffle players for random seeding (no explicit seeding yet)
  const shuffledPlayers = [...players].sort(() => Math.random() - 0.5)

  // Number of matches in the first round and total slots
  const firstRoundMatches = Math.pow(2, rounds - 1)
  const totalSlots = firstRoundMatches * 2

  // Generate first round
  let matchId = 1
  // Round names are computed dynamically based on bracket size

  // Number of byes is the number of empty slots to reach the next power of two.
  const byes = Math.max(0, totalSlots - playerCount)
  const playersWithByes = shuffledPlayers.slice(0, byes)
  const remainingPlayers = shuffledPlayers.slice(byes)

  for (let i = 0; i < firstRoundMatches; i++) {
    let p1Name: string | undefined
    let p2Name: string | undefined

    if (i < byes) {
      // Assign one player a bye in this pairing
      p1Name = playersWithByes[i]?.name
      p2Name = undefined // becomes BYE below
    } else {
      // Regular match between two remaining players
      const idx = (i - byes) * 2
      p1Name = remainingPlayers[idx]?.name
      p2Name = remainingPlayers[idx + 1]?.name
    }

    matches.push({
      id: `match-${matchId}`,
      player1: p1Name || "BYE",
      player2: p2Name || "BYE",
      round: getRoundName(rounds, 0),
      roundIndex: 0,
      matchIndex: i,
    })
    matchId++
  }

  // Generate placeholder matches for subsequent rounds
  let previousRoundMatches = firstRoundMatches
  for (let round = 1; round < rounds; round++) {
    const currentRoundMatches = previousRoundMatches / 2
    const roundName = getRoundName(rounds, round)

    for (let i = 0; i < currentRoundMatches; i++) {
      matches.push({
        id: `match-${matchId}`,
        player1: "TBD",
        player2: "TBD",
        round: roundName,
        roundIndex: round,
        matchIndex: i,
      })
      matchId++
    }
    previousRoundMatches = currentRoundMatches
  }

  // Auto-advance players who drew a BYE in the first round
  // and propagate them into the next round.
  for (const m of matches.filter((mm) => mm.roundIndex === 0)) {
    const p1IsBye = m.player1 === "BYE"
    const p2IsBye = m.player2 === "BYE"

    // If exactly one is BYE, the other advances
    if (p1IsBye !== p2IsBye) {
      m.winner = p1IsBye ? m.player2 : m.player1

      const nextRoundIndex = m.roundIndex + 1
      const nextMatchIndex = Math.floor(m.matchIndex / 2)
      const nextMatch = matches.find(
        (nm) => nm.roundIndex === nextRoundIndex && nm.matchIndex === nextMatchIndex,
      )
      if (nextMatch && m.winner) {
        if (m.matchIndex % 2 === 0) {
          nextMatch.player1 = m.winner
        } else {
          nextMatch.player2 = m.winner
        }
      }
    }
  }

  return matches
}

export function saveTournament(tournament: Tournament): void {
  const tournaments = getTournaments()
  const existingIndex = tournaments.findIndex((t) => t.id === tournament.id)

  if (existingIndex >= 0) {
    tournaments[existingIndex] = tournament
  } else {
    tournaments.push(tournament)
  }

  localStorage.setItem("tournaments", JSON.stringify(tournaments))
}

export function getTournaments(): Tournament[] {
  if (typeof window === "undefined") return []
  const data = localStorage.getItem("tournaments")
  return data ? JSON.parse(data) : []
}

export function getTournamentById(id: string): Tournament | null {
  const tournaments = getTournaments()
  return tournaments.find((t) => t.id === id) || null
}

export function updateMatch(tournamentId: string, matchId: string, score1: number, score2: number): void {
  const tournament = getTournamentById(tournamentId)
  if (!tournament) return

  const match = tournament.matches.find((m) => m.id === matchId)
  if (!match) return

  // Auto-resolve BYE matches if somehow triggered
  if (match.player1 === "BYE" && match.player2 !== "BYE") {
    match.winner = match.player2
    match.score1 = 0
    match.score2 = 0
  } else if (match.player2 === "BYE" && match.player1 !== "BYE") {
    match.winner = match.player1
    match.score1 = 0
    match.score2 = 0
  } else {
    match.score1 = score1
    match.score2 = score2
    match.winner = score1 > score2 ? match.player1 : match.player2
  }

  // Update next round match with winner
  const nextRoundIndex = match.roundIndex + 1
  const nextMatchIndex = Math.floor(match.matchIndex / 2)
  const nextMatch = tournament.matches.find((m) => m.roundIndex === nextRoundIndex && m.matchIndex === nextMatchIndex)

  if (nextMatch && match.winner) {
    if (match.matchIndex % 2 === 0) {
      nextMatch.player1 = match.winner
    } else {
      nextMatch.player2 = match.winner
    }
  }

  // Update tournament status
  const completedMatches = tournament.matches.filter((m) => m.winner).length
  const totalMatches = tournament.matches.length

  if (completedMatches === totalMatches) {
    tournament.status = "completed"
  } else if (completedMatches > 0) {
    tournament.status = "in-progress"
  }

  saveTournament(tournament)
}
