"use client"

import type React from "react"

import { useState } from "react"
import { ArrowLeft, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Link, useRouter } from "@/i18n/navigation"
import { useLocale } from "next-intl"
import { trpc } from "@/trpc/client"
import { useSession } from "next-auth/react"
import { useTranslations } from "next-intl"

export default function NewTournamentPage() {
  const t = useTranslations('NewTournament')
  const tc = useTranslations('Common')
  const { data: session, status } = useSession()
  const locale = useLocale()
  const router = useRouter()
  const utils = trpc.useUtils()
  const createTournament = trpc.tournament.create.useMutation({
    onSuccess: async (res) => {
      await utils.tournament.list.invalidate()
      router.push(`/tournaments/${res.id}`)
    },
    onError: (err) => {
      console.error("Create tournament failed:", err)
      alert(err.message || useTranslations('NewTournament')("createFailed") as unknown as string)
    },
  })
  const [tournamentName, setTournamentName] = useState("")
  const [tournamentDate, setTournamentDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [tournamentType, setTournamentType] = useState<"single" | "double">("single")
  const [bestOf, setBestOf] = useState<3 | 5 | 7>(5)
  const [players, setPlayers] = useState<string[]>([])
  const [useRanking, setUseRanking] = useState(false)
  const [ranks, setRanks] = useState<Record<string, string>>({})
  const [newPlayerName, setNewPlayerName] = useState("")

  const addPlayer = () => {
    if (newPlayerName.trim() && !players.includes(newPlayerName.trim())) {
      setPlayers([...players, newPlayerName.trim()])
      setNewPlayerName("")
    }
  }

  const removePlayer = (playerToRemove: string) => {
    setPlayers(players.filter((player) => player !== playerToRemove))
    setRanks((prev) => {
      const next = { ...prev }
      delete next[playerToRemove]
      return next
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const payloadPlayers = players.map((name) => {
      const rankStr = ranks[name]
      const rankNum = rankStr ? Number(rankStr) : undefined
      return rankNum && useRanking ? { name, rank: rankNum } : { name }
    })

    const selectedType: "single" | "double" = tournamentType === "double" ? "single" : tournamentType

    createTournament.mutate({
      name: tournamentName,
      date: tournamentDate,
      type: selectedType,
      bestOf,
      players: payloadPlayers,
    })
  }

  if (status !== "loading" && !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">{t('signInRequired')}</h2>
          <p className="text-muted-foreground mb-4">{t('signInPrompt')}</p>
          <Link href="/">
            <Button>{t('back')}</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 md:py-8 max-w-4xl">
        <Link href={'/'} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" />
          {t('back')}
        </Link>
        
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-balance">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tournament Details */}
          <Card>
            <CardHeader>
              <CardTitle>{t('details')}</CardTitle>
              <CardDescription>{t('detailsDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">{t('name')}</Label>
                <Input
                  id="name"
                  placeholder={t('namePlaceholder')}
                  value={tournamentName}
                  onChange={(e) => setTournamentName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">{t('date')}</Label>
                <Input
                  id="date"
                  type="date"
                  value={tournamentDate}
                  onChange={(e) => setTournamentDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>{t('type')}</Label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setTournamentType("single")}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                      tournamentType === "single"
                        ? "border-black bg-black text-white"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="font-semibold mb-1">{t('singleTitle')}</div>
                    <div className={`text-sm ${tournamentType === "single" ? "text-white/80" : "text-foreground/80"}`}>
                      {t('singleDesc')}
                    </div>
                  </button>
                  <button
                    type="button"
                    disabled
                    aria-disabled
                    className={`flex-1 p-4 rounded-lg border-2 transition-all cursor-not-allowed opacity-60 ${
                      tournamentType === "double"
                        ? "border-black bg-black text-white"
                        : "border-border"
                    }`}
                  >
                    <div className="font-semibold mb-1">{t('doubleTitle')}</div>
                    <div className={`text-sm ${tournamentType === "double" ? "text-white/80" : "text-foreground/80"}`}>Two losses to be eliminated</div>
                    <div className="mt-2 inline-block rounded-full px-2 py-0.5 text-xs bg-muted text-muted-foreground">{t('comingSoon')}</div>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t('format')}</Label>
                <div className="flex gap-2">
                  {[3, 5, 7].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setBestOf(n as 3 | 5 | 7)}
                      className={`px-4 py-2 rounded-lg border-2 transition-all ${
                        bestOf === n ? "border-black bg-black text-white" : "border-border hover:border-primary/50"
                      }`}
                    >
                      {t('bestOf', {n})}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Players */}
          <Card>
            <CardHeader>
              <CardTitle>{t('players')}</CardTitle>
              <CardDescription>{t('playersDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder={t('enterName')}
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addPlayer())}
                />
                <Button type="button" onClick={addPlayer} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  {t('add')}
                </Button>
              </div>

              {players.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium">
                      {t('playersAdded', {count: players.length})}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {players.map((player) => (
                      <Badge key={player} variant="secondary" className="text-sm py-1.5 px-3">
                        {player}
                        <button
                          type="button"
                          onClick={() => removePlayer(player)}
                          className="ml-2 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>

                  {/* Optional ranking */}
                  <div className="mt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <input
                        id="useRanking"
                        type="checkbox"
                        checked={useRanking}
                        onChange={(e) => setUseRanking(e.target.checked)}
                      />
                      <Label htmlFor="useRanking">{t('useRanking')}</Label>
                    </div>
                    {useRanking && (
                      <div className="space-y-3">
                        {players.map((p) => (
                          <div key={p} className="space-y-1">
                            <div className="font-medium truncate" title={p}>{p}</div>
                            <div className="w-40">
                              <Label htmlFor={`rank-${p}`} className="text-xs">{t('seedNumber')}</Label>
                              <Input
                                id={`rank-${p}`}
                                type="number"
                                min={1}
                                placeholder={t('seedPlaceholder')}
                                value={ranks[p] ?? ""}
                                onChange={(e) =>
                                  setRanks((prev) => ({ ...prev, [p]: e.target.value }))
                                }
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {players.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">{t('none')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="submit"
              className="flex-1 bg-primary hover:bg-primary/90"
              disabled={!tournamentName || !tournamentDate || players.length < 2 || createTournament.isPending}
            >
              {createTournament.isPending ? tc('creating') : t('create')}
            </Button>
            <Link href="/" className="flex-1">
              <Button type="button" variant="outline" className="w-full bg-transparent">
                {t('cancel')}
              </Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  )
}
