"use client"

import type React from "react"

import { useState } from "react"
import { ArrowLeft, Plus, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { trpc } from "@/trpc/client"
import { useSession } from "next-auth/react"

export default function NewTournamentPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const utils = trpc.useUtils()
  const createTournament = trpc.tournament.create.useMutation({
    onSuccess: async (res) => {
      await utils.tournament.list.invalidate()
      router.push(`/tournament/${res.id}`)
    },
    onError: (err) => {
      console.error("Create tournament failed:", err)
      alert(err.message || "Failed to create tournament")
    },
  })
  const [tournamentName, setTournamentName] = useState("")
  const [tournamentDate, setTournamentDate] = useState("")
  const [tournamentType, setTournamentType] = useState<"single" | "double">("single")
  const [players, setPlayers] = useState<string[]>([])
  const [newPlayerName, setNewPlayerName] = useState("")

  const addPlayer = () => {
    if (newPlayerName.trim() && !players.includes(newPlayerName.trim())) {
      setPlayers([...players, newPlayerName.trim()])
      setNewPlayerName("")
    }
  }

  const removePlayer = (playerToRemove: string) => {
    setPlayers(players.filter((player) => player !== playerToRemove))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    createTournament.mutate({
      name: tournamentName,
      date: tournamentDate,
      type: tournamentType,
      players,
    })
  }

  if (status !== "loading" && !session) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Sign in required</h2>
          <p className="text-muted-foreground mb-4">Please sign in to create a tournament.</p>
          <Link href="/">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 text-balance">Create New Tournament</h1>
          <p className="text-muted-foreground">Set up your table tennis competition</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Tournament Details */}
          <Card>
            <CardHeader>
              <CardTitle>Tournament Details</CardTitle>
              <CardDescription>Basic information about your tournament</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Tournament Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Spring Championship 2025"
                  value={tournamentName}
                  onChange={(e) => setTournamentName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={tournamentDate}
                  onChange={(e) => setTournamentDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Tournament Type</Label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => setTournamentType("single")}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                      tournamentType === "single"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="font-semibold mb-1">Single Elimination</div>
                    <div className="text-sm text-muted-foreground">One loss and you're out</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTournamentType("double")}
                    className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                      tournamentType === "double"
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="font-semibold mb-1">Double Elimination</div>
                    <div className="text-sm text-muted-foreground">Two losses to be eliminated</div>
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Players */}
          <Card>
            <CardHeader>
              <CardTitle>Players</CardTitle>
              <CardDescription>Add participants to your tournament</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter player name"
                  value={newPlayerName}
                  onChange={(e) => setNewPlayerName(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (e.preventDefault(), addPlayer())}
                />
                <Button type="button" onClick={addPlayer} className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Add
                </Button>
              </div>

              {players.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-medium">
                      {players.length} {players.length === 1 ? "Player" : "Players"} Added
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
                </div>
              )}

              {players.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No players added yet</p>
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
              {createTournament.isPending ? "Creating..." : "Create Tournament"}
            </Button>
            <Link href="/" className="flex-1">
              <Button type="button" variant="outline" className="w-full bg-transparent">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </main>
    </div>
  )
}
