import { type NextRequest } from "next/server"
import { fetchRequestHandler } from "@trpc/server/adapters/fetch"
import { appRouter } from "@/server/api/root"
import { createContext } from "@/server/api/trpc"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext,
    onError({ error, path }) {
      console.error("tRPC error on", path, error)
    },
  })

export { handler as GET, handler as POST }
