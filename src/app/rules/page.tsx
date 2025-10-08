import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function RulesPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 md:py-8 max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-balance">Table Tennis Rules</h1>
          <p className="text-muted-foreground">Quick reference for standard ping pong rules</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>🏓 Basic Setup</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>A match is played best of 5 or 7 games.</li>
              <li>A game is played to 11 points.</li>
              <li>A player must win by 2 points (e.g., 12–10, 14–12, etc.).</li>
              <li>
                Players switch sides after each game and also halfway through the final game if there is one
                (when one player reaches 5 points).
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🎯 Serving Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>Each player serves two times in a row, then the opponent serves two, alternating until the game ends.</li>
              <li>At 10–10 (“deuce”), service alternates every point.</li>
              <li>
                The ball must be placed on an open palm, tossed at least 16 cm (6 inches) straight up, and hit so it first
                bounces on your side, then on the opponent’s side.
              </li>
              <li>
                If the serve touches the net but still lands correctly, it’s a “let” and is re-served (no penalty).
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>⚔️ Rallies and Scoring</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">A point is scored when your opponent:</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>Fails to make a correct return (doesn’t hit the ball back onto your side).</li>
              <li>Lets the ball bounce twice.</li>
              <li>Hits the ball off the table without touching your side.</li>
              <li>Touches the table with their free hand.</li>
              <li>Hits the ball before it bounces (volleying isn’t allowed).</li>
            </ul>
            <p className="text-sm">
              The ball must bounce once on your side before you return it, and then land on the opponent’s side.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>👟 Serving & Receiving Order (Doubles)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>The serve must go diagonally, from right half to right half.</li>
              <li>
                The order of play in doubles is fixed: Server → Receiver → Receiver’s partner → Server’s partner, then repeat
                this rotation until the rally ends.
              </li>
              <li>Players must alternate serves after each two points, and switch sides after each game.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🧭 Switching Ends</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>Players change ends after each game.</li>
              <li>In the final (deciding) game, they switch ends when one player reaches 5 points.</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>⚖️ Other Key Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>If a player touches the table with their free hand or moves it, they lose the point.</li>
              <li>A ball that hits the edge counts as in.</li>
              <li>A ball that hits the net but lands in is still live (except on serve if it doesn’t land correctly).</li>
              <li>
                Equipment must follow ITTF standards — racket surfaces must be red on one side, black on the other.
              </li>
            </ul>
          </CardContent>
        </Card>

        <div className="text-center text-xs text-muted-foreground">For quick access, bookmark this rules page.</div>
      </main>
    </div>
  )
}

