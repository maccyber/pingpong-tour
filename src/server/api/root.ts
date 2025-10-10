import { router } from "@/server/api/trpc"
import { tournamentRouter } from "@/server/api/routers/tournament"
import { userRouter } from "@/server/api/routers/user"

export const appRouter = router({
  tournament: tournamentRouter,
  user: userRouter,
})

export type AppRouter = typeof appRouter
