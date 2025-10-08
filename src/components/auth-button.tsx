"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"

export default function AuthButton() {
  const { data: session, status } = useSession()

  if (status === "loading") {
    return <Button variant="outline" size="sm" disabled>Loading…</Button>
  }

  if (!session) {
    return (
      <Button variant="outline" size="sm" onClick={() => signIn()}>Sign in</Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground hidden sm:inline">{session.user?.name || session.user?.email}</span>
      <Button variant="outline" size="sm" onClick={() => signOut()}>Sign out</Button>
    </div>
  )
}
