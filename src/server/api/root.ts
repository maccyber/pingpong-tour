import { router } from "@/server/api/trpc"
import { tournamentRouter } from "@/server/api/routers/tournament"

export const appRouter = router({
  tournament: tournamentRouter,
})

export type AppRouter = typeof appRouter

