"use client"

import { useMemo } from "react"
import { Plus, Trophy, Users, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import UserMenu from "@/components/user-menu"
import { useSession } from "next-auth/react"
import type { Tournament } from "@/lib/types"
import { trpc } from "@/trpc/client"

export default function DashboardPage() {
  const { data: session } = useSession()
  const { data } = trpc.tournament.list.useQuery()
  const tournaments: Tournament[] = Array.isArray(data) ? data : []

  const { activeTournaments, totalPlayers, matchesPlayed } = useMemo(() => {
    const active = tournaments.filter((t) => t.status === "in_progress").length
    const players = tournaments.reduce((acc, t) => acc + t.players.length, 0)
    const played = tournaments.reduce((acc, t) => acc + t.matches.filter((m) => m.winner).length, 0)
    return { activeTournaments: active, totalPlayers: players, matchesPlayed: played }
  }, [tournaments])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-balance">PingPongTournament.app</h1>
              <p className="text-xs text-muted-foreground">Table Tennis Tournament Manager</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {session && (
              <Link href="/tournament/new">
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  New Tournament
                </Button>
              </Link>
            )}
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Tournaments</p>
                  <p className="text-3xl font-bold text-primary">{activeTournaments}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Players</p>
                  <p className="text-3xl font-bold text-secondary">{totalPlayers}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Matches Played</p>
                  <p className="text-3xl font-bold">{matchesPlayed}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-accent flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tournaments List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-balance">Your Tournaments</h2>
          </div>

          {tournaments.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="text-center py-16">
                <div className="w-20 h-20 rounded-full bg-accent mx-auto mb-6 flex items-center justify-center">
                  <Trophy className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No tournaments yet</h3>
                <p className="text-muted-foreground mb-6">Get started by creating your first table tennis tournament</p>
                <Link href="/tournament/new">
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Your First Tournament
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tournaments.map((tournament) => (
                <Link key={tournament.id} href={`/tournament/${tournament.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <Badge
                          variant={
                            tournament.status === "in_progress"
                              ? "default"
                              : tournament.status === "upcoming"
                                ? "secondary"
                                : "outline"
                          }
                          className={
                            tournament.status === "in_progress"
                              ? "bg-primary"
                              : tournament.status === "upcoming"
                                ? "bg-secondary"
                                : ""
                          }
                        >
                          {tournament.status.replace(/[-_]/g, " ")}
                        </Badge>
                        <Trophy className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-lg text-balance">{tournament.name}</CardTitle>
                      <CardDescription>
                        {tournament.type === "single" ? "Single" : "Double"} Elimination
                      </CardDescription>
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
              ))}

              {/* Create New Card */}
              {session && (
                <Link href="/tournament/new">
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-dashed border-2 flex items-center justify-center min-h-[240px]">
                    <CardContent className="text-center py-8">
                      <div className="w-16 h-16 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                        <Plus className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-semibold mb-2">Create Tournament</h3>
                      <p className="text-sm text-muted-foreground">Start a new competition</p>
                    </CardContent>
                  </Card>
                </Link>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
