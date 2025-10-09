"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Match } from "@/lib/types"
import { Link } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"
import { useLocale, useTranslations } from "next-intl"

interface BracketViewProps {
  matches: Match[]
  onMatchClick: (match: Match) => void
  bestOf?: number
  tournamentId?: string
}

export default function BracketView({ matches, onMatchClick, bestOf = 5, tournamentId }: BracketViewProps) {
  const t = useTranslations('Bracket')
  const locale = useLocale()

  const totalRounds = (matches.reduce((m, cur) => Math.max(m, cur.roundIndex), 0) || 0) + 1

  const rounds = matches.reduce((acc, match) => {
    const existing = acc.find((r) => r.roundIndex === match.roundIndex)
    if (existing) existing.matches.push(match)
    else acc.push({ roundIndex: match.roundIndex, matches: [match] })
    return acc
  }, [] as { roundIndex: number; matches: Match[] }[]).sort((a, b) => a.roundIndex - b.roundIndex)

  const roundTitle = (roundIndex: number) => {
    const matchesInRound = Math.pow(2, totalRounds - roundIndex - 1)
    if (matchesInRound === 1) return t('round.final')
    if (matchesInRound === 2) return t('round.semiFinals')
    if (matchesInRound === 4) return t('round.quarterFinals')
    return t('round.roundOf', { n: matchesInRound * 2 })
  }

  if (matches.length === 0) {
    return (
      <Card>
        <CardContent className="py-16">
          <div className="text-center">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <span className="text-3xl">🏓</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">{t('noMatchesTitle')}</h3>
            <p className="text-sm text-muted-foreground">{t('noMatchesSubtitle')}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="md:overflow-x-auto pb-4">
      <div className="flex flex-col md:inline-flex md:flex-row gap-6 md:gap-8 md:min-w-full">
        {rounds.map((round, roundIndex) => (
          <div
            key={roundIndex}
            className="flex flex-col gap-4 w-full md:min-w-[280px] md:w-auto"
          >
            <h3 className="text-lg font-bold text-center md:text-center mb-2">{roundTitle(round.roundIndex)}</h3>
            <div className="flex flex-col gap-4 md:justify-around md:min-h-[600px]">
              {round.matches.map((match) => (
                <Card
                  key={match.id}
                  className={`${
                    match.player1 !== "TBD" &&
                    match.player2 !== "TBD" &&
                    match.player1 !== "BYE" &&
                    match.player2 !== "BYE"
                      ? "cursor-pointer hover:shadow-lg"
                      : "opacity-60"
                  } transition-shadow`}
                  onClick={() => {
                    if (
                      match.player1 !== "TBD" &&
                      match.player2 !== "TBD" &&
                      match.player1 !== "BYE" &&
                      match.player2 !== "BYE"
                    ) {
                      onMatchClick(match)
                    }
                  }}
                >
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      {/* Player 1 */}
                      <div
                        className={`flex items-center justify-between p-2 rounded ${
                          match.winner === match.player1 ? "bg-primary/10 border border-primary" : "bg-accent"
                        }`}
                      >
                        <span className="font-medium text-sm">{match.player1}</span>
                        {match.score1 !== undefined && <span className="text-lg font-bold">{match.score1}</span>}
                      </div>

                      {/* VS Divider */}
                      <div className="text-center text-xs text-muted-foreground">{t('vs')}</div>

                      {/* Player 2 */}
                      <div
                        className={`flex items-center justify-between p-2 rounded ${
                          match.winner === match.player2 ? "bg-primary/10 border border-primary" : "bg-accent"
                        }`}
                      >
                        <span className="font-medium text-sm">{match.player2}</span>
                        {match.score2 !== undefined && <span className="text-lg font-bold">{match.score2}</span>}
                      </div>
                    </div>

                    {match.winner && (
                      <Badge className="mt-3 w-full justify-center bg-black text-white">{t('winner')}: {match.winner}</Badge>
                    )}

                    {!match.winner &&
                      match.player1 !== "TBD" &&
                      match.player2 !== "TBD" &&
                      match.player1 !== "BYE" &&
                      match.player2 !== "BYE" && (
                        <Badge variant="outline" className="mt-3 w-full justify-center">
                          {t('upcoming')}
                        </Badge>
                      )}

                    {/* Start Game link (only if not already played) */}
                    {!match.winner &&
                      match.player1 !== "TBD" &&
                      match.player2 !== "TBD" &&
                      match.player1 !== "BYE" &&
                      match.player2 !== "BYE" && (
                        <div className="mt-3 flex justify-center">
                          <Link
                            href={`/game?left=${encodeURIComponent(match.player1)}&right=${encodeURIComponent(match.player2)}&bestOf=${bestOf}${tournamentId ? `&tournamentId=${encodeURIComponent(tournamentId)}&matchId=${encodeURIComponent(match.id)}` : ""}`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Button size="sm" variant="outline">{t('startGame')}</Button>
                          </Link>
                        </div>
                      )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
