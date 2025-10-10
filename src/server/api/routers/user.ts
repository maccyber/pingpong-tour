import { router, protectedProcedure } from "@/server/api/trpc"
import { z } from "zod"

export const userRouter = router({
  me: protectedProcedure.query(async ({ ctx }) => {
    const id = (ctx.session!.user as any).id as string
    const u = await (ctx.db as any).user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, image: true, acceptedTermsAt: true },
    })
    return u
  }),

  acceptTerms: protectedProcedure
    .input(z.object({ accept: z.boolean() }))
    .mutation(async ({ ctx, input }) => {
      if (!input.accept) return { ok: false }
      const id = (ctx.session!.user as any).id as string
      await (ctx.db as any).user.update({
        where: { id },
        data: { acceptedTermsAt: new Date() },
      })
      return { ok: true }
    }),
})
