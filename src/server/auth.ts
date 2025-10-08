import NextAuth from "next-auth"
import Discord from "next-auth/providers/discord"
import Google from "next-auth/providers/google"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { db } from "@/server/db"

const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || (process.env.NODE_ENV !== "production" ? "dev-secret" : undefined)
if (!secret) {
  console.warn("[auth] NEXTAUTH_SECRET/AUTH_SECRET missing.")
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "database" },
  secret,
  providers: [
    Discord({
      clientId: process.env.DISCORD_ID || "",
      clientSecret: process.env.DISCORD_SECRET || "",
      allowDangerousEmailAccountLinking: true,
    }),
    Google({
      clientId: process.env.GOOGLE_AUTH_ID || "",
      clientSecret: process.env.GOOGLE_AUTH_SECRET || "",
      allowDangerousEmailAccountLinking: true,
    }),
  ],
  callbacks: {
    async session({ session, user, token }) {
      if (session?.user) {
        ;(session.user as any).id = user?.id || token?.sub
      }
      return session
    },
  },
  debug: process.env.NODE_ENV !== "production",
})
