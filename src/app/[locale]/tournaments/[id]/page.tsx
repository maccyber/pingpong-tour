"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, Trophy, Users, Trash, Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Link, useRouter } from "@/i18n/navigation"
import BracketView from "@/components/bracket-view"
import StandingsTable from "@/components/standings-table"
import MatchModal from "@/components/match-modal"
import type { Tournament, Match } from "@/lib/types"
import { useParams } from "next/navigation"
import { trpc } from "@/trpc/client"
import UserMenu from "@/components/user-menu"
import { useTranslations } from "next-intl"
import { useLocale } from "next-intl"

export default function TournamentPage() {
  const t = useTranslations('TournamentPage')
  const tc = useTranslations('Common')
  const tt = useTranslations('TournamentsPage')
  const params = useParams()
  const router = useRouter()
  const locale = useLocale()
  const tournamentId = params.id as string

  const utils = trpc.useUtils()
  const { data: tournament, refetch, isLoading } = trpc.tournament.byId.useQuery({ id: tournamentId }, { enabled: tournamentId !== "new" })
  const deleteTournament = trpc.tournament.delete.useMutation({
    onSuccess: async () => {
      await utils.tournament.list.invalidate()
      router.push("/")
    },
    onError: (err) => alert(err.message || useTranslations('Errors')('failedDelete') as unknown as string),
  })
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (tournamentId === "new") {
      router.replace("/tournaments/new")
      return
    }
  }, [tournamentId, router])

  const handleMatchUpdate = async () => {
    await refetch()
    setSelectedMatch(null)
  }

  if (tournamentId === "new") {
    return null
  }

  if (isLoading) {
    return null
  }

  if (tournament === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">{t('notFoundTitle')}</h2>
          <p className="text-muted-foreground mb-4">{t('notFoundSubtitle')}</p>
          <Link href="/">
            <Button>{t('back')}</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (typeof tournament === "undefined") {
    return null
  }

  const matchesCompleted = tournament.matches.filter((m: Match) => m.winner).length
  const matchesTotal = tournament.matches.length
  const currentRound = tournament.matches.find((m: Match) => !m.winner)?.round || t('completedRound')

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 md:py-8">
        <Link href={'/'} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('back')}
        </Link>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-2 md:mt-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold text-balance">{tournament.name}</h1>
              <Badge
                className={
                  tournament.status === "in_progress"
                    ? "bg-primary"
                    : tournament.status === "upcoming"
                      ? "bg-secondary"
                      : "bg-black text-white"
                }
              >
                {tt(`status_${tournament.status}` as any)}
              </Badge>
            </div>
              <p className="text-sm text-muted-foreground">
                {tc(tournament.type)} {tc('elimination')} • {tc('bestOf', {n: (tournament.bestOf ?? 5) as number})} • {tournament.date}
              </p>
          </div>

          <div className="flex gap-1.5 sm:gap-2 items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(window.location.href)
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                } catch (e) {
                  alert(t('copyFailed'))
                }
              }}
            >
              <Copy className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">{copied ? t('copied') : t('copyLink')}</span>
            </Button>

            {tournament.canEdit && (
              <Button variant="destructive" size="sm" onClick={() => {
                if (confirm(t('confirmDelete'))) {
                  deleteTournament.mutate({ id: tournamentId })
                }
              }}>
                <Trash className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('delete')}</span>
              </Button>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        <div className="border-b bg-card mt-4">
          <div className="container mx-auto px-4 py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{t('players')}</p>
                  <p className="text-lg font-bold">{tournament.players.length}</p>
                </div>
              </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-secondary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t('matches')}</p>
                <p className="text-lg font-bold">
                  {matchesCompleted}/{matchesTotal}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-accent flex items-center justify-center">
                <span className="text-lg font-bold">🏓</span>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t('progress')}</p>
                <p className="text-lg font-bold">
                  {matchesTotal > 0 ? Math.round((matchesCompleted / matchesTotal) * 100) : 0}%
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t('round')}</p>
                <p className="text-lg font-bold">{currentRound}</p>
              </div>
            </div>
          </div>
          </div>
        </div>

        <Tabs defaultValue="bracket" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="bracket">{t('tabs.bracket')}</TabsTrigger>
            <TabsTrigger value="standings">{t('tabs.standings')}</TabsTrigger>
          </TabsList>

          <TabsContent value="bracket">
            <BracketView
              matches={tournament.matches}
              onMatchClick={tournament.canEdit ? setSelectedMatch : () => {}}
              bestOf={(tournament as any).bestOf ?? 5}
              tournamentId={tournamentId}
            />
          </TabsContent>

          <TabsContent value="standings">
            <StandingsTable players={tournament.players} matches={tournament.matches} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Match Modal */}
      {selectedMatch && (
        <MatchModal
          match={selectedMatch}
          tournamentId={tournamentId}
          tournamentBestOf={(tournament as any).bestOf}
          onClose={() => setSelectedMatch(null)}
          onUpdate={handleMatchUpdate}
        />
      )}
    </div>
  )
}
