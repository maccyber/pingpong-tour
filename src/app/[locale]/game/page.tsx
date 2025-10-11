"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useSession } from "next-auth/react"
import { Undo2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useSearchParams } from "next/navigation"
import { useRouter } from "@/i18n/navigation"
import { trpc } from "@/trpc/client"
import { useTranslations } from "next-intl"

type Side = "L" | "R"
type Snapshot = {
  leftScore: number
  rightScore: number
  leftSets: number
  rightSets: number
  startingServer: Side
  matchWinner: Side | null
}

export default function GamePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <GamePageInner />
    </Suspense>
  )
}

function GamePageInner() {
  const { status } = useSession()
  const params = useSearchParams()
  const router = useRouter()
  const t = useTranslations('Game')
  const leftName = (params.get("left") || t('left')).toString()
  const rightName = (params.get("right") || t('right')).toString()
  const paramBestOfRaw = useMemo(() => Number(params.get("bestOf") || 0), [params])
  const paramBestOfValid = [3, 5, 7].includes(paramBestOfRaw) ? (paramBestOfRaw as 3 | 5 | 7) : null
  const tournamentId = params.get("tournamentId") || undefined
  const matchId = params.get("matchId") || undefined
  const [leftScore, setLeftScore] = useState(0)
  const [rightScore, setRightScore] = useState(0)
  const [leftSets, setLeftSets] = useState(0)
  const [rightSets, setRightSets] = useState(0)
  const [startingServer, setStartingServer] = useState<Side>("L") // alternates each set
  const [serveChosen, setServeChosen] = useState(false)
  const [history, setHistory] = useState<Snapshot[]>([])
  const [bestOf, setBestOf] = useState<3 | 5 | 7>(paramBestOfValid ?? 5)
  const [matchWinner, setMatchWinner] = useState<Side | null>(null)
  const [overlayBestOf, setOverlayBestOf] = useState<3 | 5 | 7 | null>(null)
  const isGuest = status !== 'authenticated'

  // If we have a tournament but no bestOf in params, fetch tournament to get its bestOf
  const { data: tournamentData } = trpc.tournament.byId.useQuery(
    { id: tournamentId! },
    { enabled: !!tournamentId && !paramBestOfValid }
  )

  const presetBestOfFromTournament: 3 | 5 | 7 | null = useMemo(() => {
    const n = tournamentData?.bestOf
    return n && [3, 5, 7].includes(n) ? (n as 3 | 5 | 7) : null
  }, [tournamentData])

  // When tournament bestOf arrives (and param was not provided), adopt it
  useEffect(() => {
    if (!paramBestOfValid && presetBestOfFromTournament) {
      setBestOf(presetBestOfFromTournament)
    }
  }, [paramBestOfValid, presetBestOfFromTournament])

  // Require choosing bestOf only when neither URL nor tournament provides it
  const requireBestOfSelection = !paramBestOfValid && !presetBestOfFromTournament
  const updateMatch = trpc.tournament.updateMatch.useMutation({
    onSuccess: () => {
      // navigate back to tournament page if possible
      if (tournamentId) router.push(`/tournaments/${tournamentId}`)
      else router.back()
    },
    onError: (err) => alert(err.message || useTranslations('Errors')('failedUpdateMatch') as unknown as string),
  })

  // Compute current server based on points in the current set
  const totalPoints = leftScore + rightScore
  const atDeuceOrBeyond = leftScore >= 10 && rightScore >= 10
  const switches = atDeuceOrBeyond ? totalPoints - 20 + 10 : Math.floor(totalPoints / 2)
  const server: Side = switches % 2 === 0 ? startingServer : startingServer === "L" ? "R" : "L"

  const pushSnapshot = () => {
    setHistory((h) => [
      ...h,
      { leftScore, rightScore, leftSets, rightSets, startingServer, matchWinner },
    ])
  }

  const checkSetWin = (l: number, r: number) => {
    const reached = l >= 11 || r >= 11
    const margin = Math.abs(l - r) >= 2
    return reached && margin
  }

  const setsToWin = Math.ceil(bestOf / 2)

  const addPoint = (side: Side) => {
    if (!serveChosen) return
    if (matchWinner) return
    // save before mutation for undo
    pushSnapshot()

    let newL = leftScore
    let newR = rightScore
    if (side === "L") newL += 1
    else newR += 1

    // Check set end
    if (checkSetWin(newL, newR)) {
      let nextLeftSets = leftSets
      let nextRightSets = rightSets
      if (newL > newR) nextLeftSets = leftSets + 1
      else nextRightSets = rightSets + 1

      setLeftSets(nextLeftSets)
      setRightSets(nextRightSets)

      if (nextLeftSets >= setsToWin || nextRightSets >= setsToWin) {
        const winnerSide: Side = nextLeftSets > nextRightSets ? "L" : "R"
        setMatchWinner(winnerSide)
        // auto-update tournament match if ids present
        if (tournamentId && matchId && !updateMatch.isPending) {
          updateMatch.mutate({
            tournamentId,
            matchId,
            score1: nextLeftSets,
            score2: nextRightSets,
          })
        }
      }
      // New set: reset points and alternate starting server
      setLeftScore(0)
      setRightScore(0)
      setStartingServer((s) => (s === "L" ? "R" : "L"))
      return
    }

    // Otherwise just apply the point
    setLeftScore(newL)
    setRightScore(newR)
  }

  const undo = () => {
    if (history.length === 0) return
    const prev = history[history.length - 1]
    setHistory((h) => h.slice(0, -1))
    setLeftScore(prev.leftScore)
    setRightScore(prev.rightScore)
    setLeftSets(prev.leftSets)
    setRightSets(prev.rightSets)
    setStartingServer(prev.startingServer)
    setMatchWinner(prev.matchWinner)
  }

  return (
    <div className="bg-background">
      <main
        className="relative w-full"
        style={{ minHeight: 'calc(100svh - var(--app-header-h, 80px))' }}
      >
        {/* Initial serve selection overlay */}
        {!serveChosen && !matchWinner && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-background/80 backdrop-blur">
            <div className="rounded-xl border bg-card/95 p-6 shadow-lg text-center w-[min(92vw,28rem)]">
              <div className="text-xl md:text-2xl font-bold mb-2">{t('whoWonServe')}</div>
              <div className="text-sm text-muted-foreground mb-4">{t('chooseInitial')}</div>
              {requireBestOfSelection && (
                <div className="mb-4">
                  <div className="flex items-center justify-center gap-2">
                    {[3,5,7].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => {
                          setOverlayBestOf(n as 3|5|7)
                          setBestOf(n as 3|5|7)
                        }}
                        className={`px-3 py-1.5 rounded-md border-2 text-sm transition-all cursor-pointer ${
                          overlayBestOf === n ? "border-black bg-black text-white" : "border-border hover:border-primary/50"
                        }`}
                      >
                        {t('bestOf', { n })}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  className={"w-full"}
                  disabled={requireBestOfSelection && overlayBestOf === null}
                  onClick={() => {
                    setStartingServer("L")
                    setServeChosen(true)
                  }}
                >
                  {leftName}
                </Button>
                <Button
                  variant="secondary"
                  className={"w-full"}
                  disabled={requireBestOfSelection && overlayBestOf === null}
                  onClick={() => {
                    setStartingServer("R")
                    setServeChosen(true)
                  }}
                >
                  {rightName}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Match winner overlay */}
        {matchWinner && (
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center">
            <div className="pointer-events-auto rounded-xl border bg-card/90 backdrop-blur p-6 shadow-lg text-center">
              <div className="text-2xl md:text-3xl font-bold mb-2">{t('winner')}</div>
              <div className="text-xl md:text-2xl">
                {matchWinner === "L" ? leftName : rightName}
              </div>
              <div className="mt-4 text-sm text-muted-foreground">{t('undoHint')}</div>
            </div>
          </div>
        )}
        {/* Top bar: set scores and names with Best of below */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-20">
          <div className="rounded-md border bg-card/80 backdrop-blur px-3 py-1.5 text-sm shadow-sm flex flex-col items-center gap-1">
            <div className="flex items-center gap-3">
              <span className="font-semibold flex items-center gap-2">
                {leftName}
                {leftSets === Math.ceil(bestOf / 2) - 1 && (
                  <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">{t('matchPoint')}</span>
                )}
              </span>
              <span className="font-mono text-base">{leftSets}</span>
              <span className="opacity-60">–</span>
              <span className="font-mono text-base">{rightSets}</span>
              <span className="font-semibold flex items-center gap-2">
                {rightName}
                {rightSets === Math.ceil(bestOf / 2) - 1 && (
                  <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs">{t('matchPoint')}</span>
                )}
              </span>
            </div>
            <div className="text-[11px] leading-none text-muted-foreground">
              {t('bestOf', { n: bestOf })}
            </div>
          </div>
        </div>
        {/* Bottom controls: serve indicator (mobile) + undo */}
        <div className="pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-6 z-20">
          <div className="pointer-events-auto flex items-center gap-3 bg-card/70 backdrop-blur rounded-md border p-2 shadow-sm">
            {/* Mobile serve indicator (bottom, mobile only) */}
            {serveChosen && (
              <div className="flex items-center gap-2 md:hidden">
                <span className="inline-flex items-center rounded-full bg-black text-white px-3 py-1.5 text-sm font-medium">
                  {t('serveColon')} {server === "L" ? leftName : rightName}
                </span>
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              className="shadow-md"
              onClick={undo}
              disabled={history.length === 0}
            >
              <Undo2 className="w-4 h-4 mr-2" />
              {t('undo')}
            </Button>
          </div>
        </div>

        {/* Divider */}
        <div className="absolute inset-y-0 left-1/2 w-px bg-border z-10 pointer-events-none" />

        {/* Play field */}
        <div
          className="flex w-full"
          style={{ minHeight: 'calc(100svh - var(--app-header-h, 80px))' }}
        >
          {/* Left half */}
          <button
            type="button"
            aria-label={t('addLeft')}
            className="group relative flex-1 bg-accent hover:bg-accent/90 active:scale-[0.999] transition-colors select-none"
            onClick={() => addPoint("L")}
          >
            {/* Serve indicator (left) */}
            {/* Desktop/tablet top-left serve indicator */}
            {serveChosen && server === "L" && (
              <div className="pointer-events-none absolute top-4 left-4 z-10">
                <div className="hidden md:flex items-center gap-2">
                  <div className="size-5 md:size-6 rounded-full bg-black shadow ring-1 ring-border" />
                  <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px] md:text-xs uppercase tracking-wide">{t('serve')}</span>
                </div>
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-bold leading-none text-foreground/90 text-[22vw] md:text-[12rem]">
                {leftScore}
              </span>
            </div>
            {/* Left name (overlay bottom) */}
            <div className="absolute bottom-16 md:bottom-3 left-1/2 -translate-x-1/2 text-foreground/80 text-lg md:text-xl font-semibold">
              {leftName}
            </div>
          </button>

          {/* Right half */}
          <button
            type="button"
            aria-label={t('addRight')}
            className="group relative flex-1 bg-accent/70 hover:bg-accent/60 active:scale-[0.999] transition-colors select-none"
            onClick={() => addPoint("R")}
          >
            {/* Serve indicator (right) */}
            {/* Desktop/tablet top-right serve indicator */}
            {serveChosen && server === "R" && (
              <div className="pointer-events-none absolute top-4 right-4 z-10">
                <div className="hidden md:flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-black text-white text-[10px] md:text-xs uppercase tracking-wide">{t('serve')}</span>
                  <div className="size-5 md:size-6 rounded-full bg-black shadow ring-1 ring-border" />
                </div>
              </div>
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="font-bold leading-none text-foreground/90 text-[22vw] md:text-[12rem]">
                {rightScore}
              </span>
            </div>
            {/* Right name (overlay bottom) */}
            <div className="absolute bottom-16 md:bottom-3 left-1/2 -translate-x-1/2 text-foreground/80 text-lg md:text-xl font-semibold">
              {rightName}
            </div>
          </button>
        </div>
      </main>
    </div>
  )
}
