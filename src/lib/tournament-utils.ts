import type { Player, Match } from "./types"

function getRoundName(totalRounds: number, roundIndex: number): string {
  const matchesInRound = Math.pow(2, totalRounds - roundIndex - 1)
  if (matchesInRound === 1) return "Final"
  if (matchesInRound === 2) return "Semi Finals"
  if (matchesInRound === 4) return "Quarter Finals"
  return `Round of ${matchesInRound * 2}`
}

type SeedingMode = "random" | "lowest-vs-lowest"

export function generateSingleEliminationBracket(
  players: Player[],
  opts?: { seeding?: SeedingMode; rankings?: Record<string, number> },
): Match[] {
  const matches: Match[] = []
  const playerCount = players.length

  // Ensure at least 1 round for small tournaments
  const rounds = Math.max(1, Math.ceil(Math.log2(Math.max(playerCount, 1))))

  // Prepare player ordering based on seeding mode
  const seeding: SeedingMode = opts?.seeding ?? "random"
  const rankings = opts?.rankings ?? {}

  let orderedPlayers = [...players]
  if (seeding === "random") {
    // Random shuffle
    orderedPlayers.sort(() => Math.random() - 0.5)
  } else {
    // "lowest-vs-lowest": use rankings where 1 is best seed.
    // Players without rank are treated as worst (Infinity).
    orderedPlayers.sort((a, b) => {
      const ra = rankings[a.name] ?? Number.POSITIVE_INFINITY
      const rb = rankings[b.name] ?? Number.POSITIVE_INFINITY
      if (ra !== rb) return ra - rb // ascending: best (1) first
      return a.name.localeCompare(b.name)
    })
  }

  // Number of matches in the first round and total slots
  const firstRoundMatches = Math.pow(2, rounds - 1)
  const totalSlots = firstRoundMatches * 2

  // Generate first round
  let matchId = 1
  // Round names are computed dynamically based on bracket size

  // Number of byes is the number of empty slots to reach the next power of two.
  const byes = Math.max(0, totalSlots - playerCount)

  // Assign BYEs: for ranked mode, give BYEs to highest seeds (best players).
  // For random mode, just use the start of the shuffled list (equivalent behavior).
  const playersWithByes = orderedPlayers.slice(0, byes)
  const remainingPlayers = orderedPlayers.slice(byes)

  for (let i = 0; i < firstRoundMatches; i++) {
    let p1Name: string | undefined
    let p2Name: string | undefined

    if (i < byes) {
      // Assign one player a bye in this pairing (top seeds get byes in ranked mode)
      p1Name = playersWithByes[i]?.name
      p2Name = undefined // becomes BYE below
    } else {
      // Regular match between two remaining players
      if (seeding === "lowest-vs-lowest") {
        // Pair from the bottom: lowest seeds face each other
        const j = i - byes
        const idxFromEnd = remainingPlayers.length - 1 - j * 2
        p1Name = remainingPlayers[idxFromEnd]?.name
        p2Name = remainingPlayers[idxFromEnd - 1]?.name
      } else {
        // Random or default: pair in natural order
        const idx = (i - byes) * 2
        p1Name = remainingPlayers[idx]?.name
        p2Name = remainingPlayers[idx + 1]?.name
      }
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
// LocalStorage-based helpers removed. Persistence now handled by tRPC/Prisma.
