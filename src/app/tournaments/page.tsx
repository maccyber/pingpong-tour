"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { trpc } from "@/trpc/client"
import type { Tournament } from "@/lib/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Calendar, Trophy, Users } from "lucide-react"

type StatusFilter = "all" | Tournament["status"]
type TypeFilter = "all" | Tournament["type"]

export default function TournamentsPage() {
  const { data } = trpc.tournament.list.useQuery()
  const tournaments: Tournament[] = Array.isArray(data) ? data : []

  const [query, setQuery] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [ttype, setTtype] = useState<TypeFilter>("all")

  const filtered = useMemo(() => {
    return tournaments.filter((t) => {
      const matchesQuery = query
        ? t.name.toLowerCase().includes(query.toLowerCase()) || t.date.toLowerCase().includes(query.toLowerCase())
        : true
      const matchesStatus = status === "all" ? true : t.status === status
      const matchesType = ttype === "all" ? true : t.type === ttype
      return matchesQuery && matchesStatus && matchesType
    })
  }, [tournaments, query, status, ttype])

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 md:py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2 text-balance">All Tournaments</h1>
          <p className="text-muted-foreground">Search and filter across every tournament</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 mb-6">
          <div className="flex-1 min-w-0">
            <Input
              placeholder="Search by name or date"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1">
              {(["all", "upcoming", "in_progress", "completed"] as const).map((s) => (
                <Button
                  key={s}
                  variant={status === s ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatus(s)}
                >
                  {s.replace(/[-_]/g, " ")}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              {(["all", "single", "double"] as const).map((tt) => (
                <Button
                  key={tt}
                  variant={ttype === tt ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTtype(tt)}
                >
                  {tt === "single" ? "Single" : tt === "double" ? "Double" : "All"}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-accent mx-auto mb-6 flex items-center justify-center">
                <Trophy className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No tournaments found</h3>
              <p className="text-muted-foreground">Try adjusting filters or search terms</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tournament) => {
              const completed = tournament.matches.filter((m) => m.winner).length
              const total = tournament.matches.length
              const pct = total > 0 ? Math.round((completed / total) * 100) : 0
              return (
                <Link key={tournament.id} href={`/tournament/${tournament.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <Badge
                          className={
                            tournament.status === "in_progress"
                              ? "bg-primary"
                              : tournament.status === "upcoming"
                                ? "bg-secondary"
                                : "bg-black text-white"
                          }
                        >
                          {tournament.status.replace(/[-_]/g, " ")}
                        </Badge>
                        <Trophy className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-lg text-balance">{tournament.name}</CardTitle>
                      <div className="text-sm text-muted-foreground">
                        {tournament.type === "single" ? "Single" : "Double"} Elimination • {pct}%
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="w-4 h-4 mr-2" />
                          {tournament.date}
                        </div>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Users className="w-4 h-4 mr-2" />
                          {tournament.players.length} Players
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}

