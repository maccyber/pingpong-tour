"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { Match } from "@/lib/types"
import { trpc } from "@/trpc/client"
import { useRouter } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

interface MatchModalProps {
  match: Match
  tournamentId: string
  tournamentBestOf?: number
  onClose: () => void
  onUpdate: () => void
}

export default function MatchModal({ match, tournamentId, tournamentBestOf, onClose, onUpdate }: MatchModalProps) {
  const t = useTranslations('MatchModal')
  const [score1, setScore1] = useState(match.score1?.toString() || "")
  const [score2, setScore2] = useState(match.score2?.toString() || "")
  const updateMatch = trpc.tournament.updateMatch.useMutation({
    onSuccess: () => onUpdate(),
    onError: (err) => alert(err.message || t('errorNotAllowed')),
  })
  const router = useRouter()

  const handleSave = () => {
    const s1 = Number.parseInt(score1) || 0
    const s2 = Number.parseInt(score2) || 0
    updateMatch.mutate({ tournamentId, matchId: match.id, score1: s1, score2: s2 })
  }

  const determineWinner = () => {
    const s1 = Number.parseInt(score1) || 0
    const s2 = Number.parseInt(score2) || 0
    if (s1 > s2) return match.player1
    if (s2 > s1) return match.player2
    return null
  }

  const winner = determineWinner()

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{t('title')}</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">{match.round}</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Player 1 */}
          <div className="space-y-2">
            <Label htmlFor="player1-score">{match.player1}</Label>
            <div className="flex items-center gap-4">
              <Input
                id="player1-score"
                type="number"
                min="0"
                max="99"
                value={score1}
                onChange={(e) => setScore1(e.target.value)}
                className="text-2xl font-bold text-center"
                placeholder="0"
              />
              {winner === match.player1 && <span className="text-2xl">🏆</span>}
            </div>
          </div>

          {/* VS Divider */}
          <div className="text-center text-lg font-bold text-muted-foreground">{t('vs')}</div>

          {/* Player 2 */}
          <div className="space-y-2">
            <Label htmlFor="player2-score">{match.player2}</Label>
            <div className="flex items-center gap-4">
              <Input
                id="player2-score"
                type="number"
                min="0"
                max="99"
                value={score2}
                onChange={(e) => setScore2(e.target.value)}
                className="text-2xl font-bold text-center"
                placeholder="0"
              />
              {winner === match.player2 && <span className="text-2xl">🏆</span>}
            </div>
          </div>

          {/* Winner Display */}
          {winner && (
            <div className="p-4 bg-success/10 border border-success rounded-lg text-center">
              <p className="text-sm text-muted-foreground mb-1">{t('winner')}</p>
              <p className="text-lg font-bold">{winner}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-3">
            {!match.winner && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const params = new URLSearchParams()
                  params.set("left", match.player1)
                  params.set("right", match.player2)
                  if (tournamentBestOf) params.set("bestOf", String(tournamentBestOf))
                  params.set("tournamentId", tournamentId)
                  params.set("matchId", match.id)
                  router.push(`/game?${params.toString()}`)
                }}
              >
                {t('startGame')}
              </Button>
            )}
            <Button onClick={handleSave} className="flex-1 bg-primary hover:bg-primary/90" disabled={updateMatch.isPending}>
              {updateMatch.isPending ? t('saving') : t('saveScore')}
            </Button>
            <Button onClick={onClose} variant="outline" className="flex-1 bg-transparent">
              {t('cancel')}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
