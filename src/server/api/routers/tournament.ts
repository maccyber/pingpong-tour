import { z } from "zod"
import { router, publicProcedure, protectedProcedure } from "@/server/api/trpc"
import { TRPCError } from "@trpc/server"
import type { Player } from "@/lib/types"
import { generateSingleEliminationBracket } from "@/lib/tournament-utils"

const TournamentTypeEnum = z.enum(["single", "double"]) // Prisma enum

export const tournamentRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    const tournaments = await ctx.db.tournament.findMany({
      include: { players: true, matches: true },
      orderBy: { createdAt: "desc" },
    })

    // Map DB to client shape
    return tournaments.map((t) => {
      const matches = t.matches
        .sort((a, b) => (a.roundIndex - b.roundIndex) || (a.matchIndex - b.matchIndex))
        .map((m) => {
          const p1IsBye = m.player1 === "BYE"
          const p2IsBye = m.player2 === "BYE"
          const derivedWinner = !m.winner && p1IsBye !== p2IsBye ? (p1IsBye ? m.player2 : m.player1) : m.winner || undefined
          return {
            id: m.id,
            player1: m.player1,
            player2: m.player2,
            score1: m.score1 ?? undefined,
            score2: m.score2 ?? undefined,
            winner: derivedWinner,
            round: m.round,
            roundIndex: m.roundIndex,
            matchIndex: m.matchIndex,
          }
        })

      const completed = matches.filter((m) => !!m.winner).length
      const total = matches.length
      const derivedStatus: "upcoming" | "in_progress" | "completed" =
        completed === 0 ? "upcoming" : completed === total ? "completed" : "in_progress"

      return {
        id: t.id,
        name: t.name,
        date: t.date,
        type: t.type,
        status: derivedStatus,
        bestOf: (t as any).bestOf ?? 5,
        players: t.players.map((p) => ({ id: p.id, name: p.name })),
        matches,
        createdAt: t.createdAt.toISOString(),
      }
    })
  }),

  byId: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const t = await (ctx.db as any).tournament.findUnique({
        where: { id: input.id },
        include: { players: true, matches: true },
      })
      if (!t) return null

      const anyT = t as any

      const matches = (anyT.matches || [])
        .sort((a: any, b: any) => (a.roundIndex - b.roundIndex) || (a.matchIndex - b.matchIndex))
        .map((m: any) => {
          const p1IsBye = m.player1 === "BYE"
          const p2IsBye = m.player2 === "BYE"
          const derivedWinner = !m.winner && p1IsBye !== p2IsBye ? (p1IsBye ? m.player2 : m.player1) : m.winner || undefined
          return {
            id: m.id,
            player1: m.player1,
            player2: m.player2,
            score1: m.score1 ?? undefined,
            score2: m.score2 ?? undefined,
            winner: derivedWinner,
            round: m.round,
            roundIndex: m.roundIndex,
            matchIndex: m.matchIndex,
          }
        })

      const completed = matches.filter((m: any) => !!m.winner).length
      const total = matches.length
      const derivedStatus: "upcoming" | "in_progress" | "completed" =
        completed === 0 ? "upcoming" : completed === total ? "completed" : "in_progress"

      return {
        id: anyT.id,
        name: anyT.name,
        date: anyT.date,
        type: anyT.type,
        status: derivedStatus,
        bestOf: anyT.bestOf ?? 5,
        canEdit: ctx.session?.user?.id ? anyT.ownerId === (ctx.session!.user as any).id : false,
        players: (anyT.players || []).map((p: any) => ({ id: p.id, name: p.name })),
        matches,
        createdAt: anyT.createdAt.toISOString(),
      }
    }),

  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        date: z.string().min(1),
        type: TournamentTypeEnum,
        bestOf: z
          .number()
          .int()
          .refine((n) => [3, 5, 7].includes(n), { message: "bestOf must be 3, 5, or 7" }),
        // Optional ranking per player: if any player has a rank, we seed lowest-vs-lowest
        players: z
          .array(
            z.object({
              name: z.string().min(1),
              rank: z.number().int().min(1).optional(), // 1 is best seed
            }),
          )
          .min(2),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // Generate bracket using names; seed based on optional rankings
      const tempPlayers: Player[] = input.players.map((p, index) => ({ id: `player-${index}`, name: p.name }))
      const rankings: Record<string, number> = Object.fromEntries(
        input.players
          .filter((p) => typeof p.rank === "number")
          .map((p) => [p.name, p.rank as number]),
      )
      const anyRanked = Object.keys(rankings).length > 0
      const matches = generateSingleEliminationBracket(tempPlayers, {
        seeding: anyRanked ? "lowest-vs-lowest" : "random",
        rankings,
      })

      // Create tournament with players, then map names -> actual DB ids
      const created = await (ctx.db as any).tournament.create({
        data: {
          name: input.name,
          date: input.date,
          type: input.type,
          status: "upcoming",
          bestOf: input.bestOf,
          ownerId: (ctx.session!.user as any).id as string,
          players: { create: input.players.map((p) => ({ name: p.name })) },
        },
        include: { players: true },
      })

      const nameToId = new Map((created as any).players.map((p: any) => [p.name, p.id] as const))

      // Create matches with optional foreign keys set when names correspond to players
      await ctx.db.$transaction(
        matches.map((m) => {
          // Persist BYE auto-advancement as completed matches
          const p1IsBye = m.player1 === "BYE"
          const p2IsBye = m.player2 === "BYE"
          const hasExactlyOneBye = (p1IsBye && !p2IsBye) || (!p1IsBye && p2IsBye)
          const winnerName = hasExactlyOneBye ? (p1IsBye ? m.player2 : m.player1) : undefined
          const winnerId = winnerName ? nameToId.get(winnerName) : undefined

          return (ctx.db as any).match.create({
            data: {
              player1: m.player1,
              player2: m.player2,
              player1Id: nameToId.get(m.player1),
              player2Id: nameToId.get(m.player2),
              winner: winnerName,
              winnerId,
              round: m.round,
              roundIndex: m.roundIndex,
              matchIndex: m.matchIndex,
              tournamentId: (created as any).id,
            },
          })
        }),
      )

      return { id: (created as any).id }
    }),

  updateMatch: protectedProcedure
    .input(
      z.object({
        tournamentId: z.string(),
        matchId: z.string(),
        score1: z.number().int().min(0),
        score2: z.number().int().min(0),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const t = await (ctx.db as any).tournament.findUnique({
        where: { id: input.tournamentId },
        include: { matches: true, players: true },
      })
      if (!t) return null

      // Only owner can edit
      if ((t as any).ownerId !== (ctx.session!.user as any).id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not allowed to modify this tournament" })
      }

      const match = (t as any).matches.find((m: any) => m.id === input.matchId)
      if (!match) return null

      // Determine winner, respecting BYEs
      let winner: string | null = null
      if (match.player1 === "BYE" && match.player2 !== "BYE") winner = match.player2
      else if (match.player2 === "BYE" && match.player1 !== "BYE") winner = match.player1
      else if (input.score1 !== input.score2) winner = input.score1 > input.score2 ? match.player1 : match.player2

      const winnerId = winner ? (t as any).players.find((p: any) => p.name === winner)?.id : undefined

      await ctx.db.match.update({
        where: { id: match.id },
        data: {
          score1: input.score1,
          score2: input.score2,
          winner: winner ?? undefined,
          winnerId,
        },
      })

      // Propagate winner to next round
      if (winner) {
        const nextRoundIndex = match.roundIndex + 1
        const nextMatchIndex = Math.floor(match.matchIndex / 2)
        const next = (t as any).matches.find((m: any) => m.roundIndex === nextRoundIndex && m.matchIndex === nextMatchIndex)
        if (next) {
          const isFirst = match.matchIndex % 2 === 0
          const nextData = isFirst
            ? { player1: winner, player1Id: winnerId }
            : { player2: winner, player2Id: winnerId }
          await (ctx.db as any).match.update({ where: { id: next.id }, data: nextData })
        }
      }

      // Update tournament status
      const updatedMatches = await (ctx.db as any).match.findMany({ where: { tournamentId: input.tournamentId } })
      const completed = updatedMatches.filter((m: any) => m.winner !== null && m.winner !== undefined).length
      const total = updatedMatches.length
      const newStatus = completed === 0 ? "upcoming" : completed === total ? "completed" : "in_progress"
      await (ctx.db as any).tournament.update({ where: { id: input.tournamentId }, data: { status: newStatus } })

      return { ok: true }
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const t = await (ctx.db as any).tournament.findUnique({ where: { id: input.id } })
      if (!t) throw new TRPCError({ code: "NOT_FOUND" })
      if ((t as any).ownerId !== (ctx.session!.user as any).id) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not allowed to delete this tournament" })
      }
      await (ctx.db as any).tournament.delete({ where: { id: input.id } })
      return { ok: true }
    }),
})
