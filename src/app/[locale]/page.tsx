"use client"

import { useMemo } from "react"
import { Plus, Trophy, Users, Calendar, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Link } from "@/i18n/navigation"
import UserMenu from "@/components/user-menu"
import { useSession, signIn } from "next-auth/react"
import { useLocale } from "next-intl"
import type { Tournament } from "@/lib/types"
import { trpc } from "@/trpc/client"
import { useTranslations } from "next-intl"
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardPage() {
  const t = useTranslations()
  const locale = useLocale()
  const { data: session, status } = useSession()
  const { data, isLoading } = trpc.tournament.list.useQuery()
  const tournaments: Tournament[] = Array.isArray(data) ? data : []

  const { activeTournaments, totalPlayers, matchesPlayed } = useMemo(() => {
    const active = tournaments.filter((t) => t.status === "in_progress").length
    const players = tournaments.reduce((acc, t) => acc + t.players.length, 0)
    const played = tournaments.reduce((acc, t) => acc + t.matches.filter((m) => m.winner).length, 0)
    return { activeTournaments: active, totalPlayers: players, matchesPlayed: played }
  }, [tournaments])

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Sign-in banner for guests; avoid flash during loading */}
        {status === 'unauthenticated' && (
          <div className="mb-6">
            <div className="w-full rounded-md border border-primary/20 bg-primary/5 px-4 py-3 flex items-center justify-between gap-4">
              <p className="text-sm">
                <span className="font-medium">{t("Home.signInBanner")}</span>
              </p>
              <Button onClick={() => signIn(undefined, { callbackUrl: `/${locale}/setup` })} className="cursor-pointer">
                {t("Auth.signIn")}
              </Button>
            </div>
          </div>
        )}
        {/* Free badge / tagline */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-2 text-sm">
            <span className="px-2 py-1 rounded bg-black text-white font-semibold">{t("Home.free")}</span>
            <span className="text-muted-foreground">{t("Home.freeTagline")}</span>
          </div>
        </div>
        {/* Quick Game Card */}
        <div className="mb-8">
          <Link href="/game" aria-label={t("Nav.game")}>
            <Card className="cursor-pointer group relative overflow-hidden">
              <CardContent className="p-0">
                <div className="relative h-44 md:h-60">
                  {/* Vertical split like in game */}
                  <div className="absolute inset-y-0 left-1/2 w-px bg-border pointer-events-none" />

                  {/* Score preview */}
                  <div className="grid grid-cols-2 h-full">
                    <div className="flex items-center justify-center">
                      <span className="font-bold leading-none text-foreground/90 text-7xl md:text-8xl">0</span>
                    </div>
                    <div className="flex items-center justify-center">
                      <span className="font-bold leading-none text-foreground/90 text-7xl md:text-8xl">0</span>
                    </div>
                  </div>

                  {/* Center play button */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-black/90 flex items-center justify-center shadow-md transition-all duration-200 ease-out group-hover:scale-110 group-hover:shadow-lg group-hover:bg-black">
                      <Play className="w-6 h-6 md:w-7 md:h-7 text-white transition-opacity duration-200 group-hover:opacity-95" />
                    </div>
                  </div>

                  {/* Labels */}
                  <div className="absolute left-3 bottom-3 md:left-4 md:bottom-4">
                    <div className="text-base md:text-xl font-bold text-foreground">
                      {t("MatchModal.startGame")}
                    </div>
                    <div className="text-xs md:text-sm text-muted-foreground max-w-[28rem]">
                      {t("Home.gameCardDescription")}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {[{
            label: t("Dashboard.active"),
            value: activeTournaments,
            icon: <Trophy className="w-6 h-6 text-primary" />, bg: "bg-primary/10", valueClass: "text-primary"
          },{
            label: t("Dashboard.totalPlayers"),
            value: totalPlayers,
            icon: <Users className="w-6 h-6 text-secondary" />, bg: "bg-secondary/10", valueClass: "text-foreground"
          },{
            label: t("Dashboard.matchesPlayed"),
            value: matchesPlayed,
            icon: <Calendar className="w-6 h-6 text-foreground" />, bg: "bg-accent", valueClass: ""
          }].map((card, idx) => (
            <Card key={idx}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
                    {isLoading ? (
                      <Skeleton className="mt-2 h-8 w-24" />
                    ) : (
                      <p className={"text-3xl font-bold " + card.valueClass}>{card.value}</p>
                    )}
                  </div>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${card.bg}`}>
                    {card.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Tournaments List */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-balance">{t("Dashboard.tournaments")}</h2>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="pt-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <Skeleton className="h-6 w-24" />
                      <Skeleton className="h-5 w-5 rounded-full" />
                    </div>
                    <Skeleton className="h-5 w-3/4" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-1/2" />
                      <Skeleton className="h-4 w-2/3" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : tournaments.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="text-center py-16">
                <div className="w-20 h-20 rounded-full bg-accent mx-auto mb-6 flex items-center justify-center">
                  <Trophy className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{t("Dashboard.noTournaments")}</h3>
                <p className="text-muted-foreground mb-6">{t("Dashboard.getStarted")}</p>
                <Link href={'/tournaments/new'}>
                  <Button className="bg-primary hover:bg-primary/90">
                    <Plus className="w-4 h-4 mr-2" />
                    {t("Dashboard.createFirst")}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tournaments.map((tournament) => (
                <Link key={tournament.id} href={`/tournaments/${tournament.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <Badge
                          variant={tournament.status === "upcoming" ? "secondary" : "default"}
                          className={tournament.status === "completed" ? "bg-black text-white" : undefined}
                        >
                          {t(`TournamentsPage.status_${tournament.status}` as any)}
                        </Badge>
                        <Trophy className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-lg text-balance">{tournament.name}</CardTitle>
                      <CardDescription>
                        {t(`Common.${tournament.type}`)} {t('Common.elimination')}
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
                          {tournament.players.length} {t("Dashboard.players")}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}

              {/* Create New Card */}
              {session && (
                <Link href={'/tournaments/new'}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full border-dashed border-2 flex items-center justify-center min-h-[240px]">
                    <CardContent className="text-center py-8">
                      <div className="w-16 h-16 rounded-full bg-accent mx-auto mb-4 flex items-center justify-center">
                        <Plus className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-semibold mb-2">{t("Dashboard.createCardTitle")}</h3>
                      <p className="text-sm text-muted-foreground">{t("Dashboard.createCardSubtitle")}</p>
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
