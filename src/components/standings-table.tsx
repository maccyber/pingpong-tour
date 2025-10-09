"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Player, Match } from "@/lib/types"
import { useTranslations } from "next-intl"

interface StandingsTableProps {
  players: Player[]
  matches: Match[]
}

export default function StandingsTable({ players, matches }: StandingsTableProps) {
  const t = useTranslations('Standings')
  const standings = players
    .map((player) => {
      const playerMatches = matches.filter((m) => (m.player1 === player.name || m.player2 === player.name) && m.winner)

      const wins = playerMatches.filter((m) => m.winner === player.name).length
      const losses = playerMatches.filter((m) => m.winner !== player.name).length
      const points = wins * 3

      const setsWon = playerMatches.reduce((acc, m) => {
        if (m.player1 === player.name) return acc + (m.score1 || 0)
        if (m.player2 === player.name) return acc + (m.score2 || 0)
        return acc
      }, 0)

      const setsLost = playerMatches.reduce((acc, m) => {
        if (m.player1 === player.name) return acc + (m.score2 || 0)
        if (m.player2 === player.name) return acc + (m.score1 || 0)
        return acc
      }, 0)

      return {
        player: player.name,
        wins,
        losses,
        points,
        setsWon,
        setsLost,
      }
    })
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points
      return b.setsWon - b.setsLost - (a.setsWon - a.setsLost)
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
      </CardHeader>
      <CardContent>
        {standings.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <span className="text-3xl">📊</span>
            </div>
            <h3 className="text-lg font-semibold mb-2">{t('emptyTitle')}</h3>
            <p className="text-sm text-muted-foreground">{t('emptySubtitle')}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold text-sm">{t('rank')}</th>
                  <th className="text-left py-3 px-4 font-semibold text-sm">{t('player')}</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">{t('w')}</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">{t('l')}</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">{t('points')}</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">{t('sets')}</th>
                  <th className="text-center py-3 px-4 font-semibold text-sm">{t('status')}</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((standing, index) => {
                  const rank = index + 1
                  return (
                    <tr key={standing.player} className="border-b hover:bg-accent transition-colors">
                      <td className="py-3 px-4">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                            rank === 1
                              ? "bg-primary text-primary-foreground"
                              : rank <= 3
                                ? "bg-secondary text-secondary-foreground"
                                : "bg-muted"
                          }`}
                        >
                          {rank}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">{standing.player}</td>
                      <td className="py-3 px-4 text-center font-semibold text-success">{standing.wins}</td>
                      <td className="py-3 px-4 text-center font-semibold text-destructive">{standing.losses}</td>
                      <td className="py-3 px-4 text-center font-bold text-lg">{standing.points}</td>
                      <td className="py-3 px-4 text-center text-sm text-muted-foreground">
                        {standing.setsWon}/{standing.setsLost}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {rank <= 4 ? (
                          <Badge className="bg-success">{t('qualified')}</Badge>
                        ) : (
                          <Badge variant="outline">{t('active')}</Badge>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
