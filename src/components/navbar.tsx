"use client"

import Link from "next/link"
import { Trophy, Plus, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import UserMenu from "@/components/user-menu"
import { useSession } from "next-auth/react"
import { usePathname } from "next/navigation"

export default function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  const segments = (pathname || "/")
    .split("?")[0]
    .split("/")
    .filter(Boolean)

  const labelFor = (seg: string, index: number) => {
    const map: Record<string, string> = {
      tournament: "Tournaments",
      new: "New",
    }
    if (map[seg]) return map[seg]
    if (index > 0 && segments[index - 1] === "tournament") {
      // Treat dynamic tournament ids as "Details"
      return "Details"
    }
    // Generic formatting: Title Case and hyphens to spaces
    const pretty = seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    return pretty
  }

  return (
    <header className="border-b bg-card">
      {/* Top row: logo/title on left, actions on right */}
      <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex-shrink-0">
            <Link href="/" className="block">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
                <Trophy className="w-6 h-6" />
              </div>
            </Link>
          </div>
          <div className="min-w-0">
            <Link href="/" className="inline-block min-w-0">
              <span className="sr-only">PingPongTournament</span>
              <div className="hidden lg:block text-xl font-bold truncate">PingPongTournament</div>
              <div className="hidden lg:block text-xs text-muted-foreground">Table Tennis Tournament Manager</div>
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link href="/tournaments" className="hidden sm:inline-block">
            <Button variant="outline">Tournaments</Button>
          </Link>
          <Link href="/game" className="hidden sm:inline-block">
            <Button variant="outline">Game</Button>
          </Link>
          <Link href="/rules" className="hidden sm:inline-block">
            <Button variant="outline">Rules</Button>
          </Link>
          {session && (
            <Link href="/tournament/new" className="hidden sm:inline-block">
              <Button aria-label="New Tournament" className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">New Tournament</span>
              </Button>
            </Link>
          )}
          <UserMenu />
        </div>
      </div>

      {/* Second row: breadcrumbs under the action buttons */}
      {segments.length > 0 && (
        <div className="container mx-auto px-4 pb-4">
          <nav className="flex flex-wrap items-center gap-2 min-w-0 text-sm text-muted-foreground">
            {/* Always start breadcrumb with Home */}
            <div className="flex items-center gap-2 min-w-0">
              <Link href="/" className="hover:text-foreground truncate">
                Home
              </Link>
            </div>
            {segments.map((seg, i) => {
              const href = "/" + segments.slice(0, i + 1).join("/")
              const isLast = i === segments.length - 1
              const label = labelFor(seg, i)
              return (
                <div key={href} className="flex items-center gap-2 min-w-0">
                  <ChevronRight className="w-4 h-4" aria-hidden />
                  {isLast ? (
                    <span className="truncate text-foreground/80">{label}</span>
                  ) : (
                    <Link href={href} className="hover:text-foreground truncate">
                      {label}
                    </Link>
                  )}
                </div>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
