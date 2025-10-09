import { ImageResponse } from 'next/og'
import { db } from '@/server/db'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { id } = await params
  const t = await db.tournament.findUnique({ where: { id }, include: { players: true } })

  const title = t?.name || 'Tournament'
  const subtitle = t ? `${t.players.length} players • ${t.date}` : 'PingPongTournament.app'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          padding: 64,
          background: 'linear-gradient(135deg, #111 0%, #1a1a1a 100%)',
          color: 'white',
          fontFamily: 'system-ui, Segoe UI, Helvetica Neue, Arial',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: '#16a34a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 36,
          }}>🏓</div>
          <div style={{ fontSize: 28, opacity: 0.9 }}>PingPongTournament.app</div>
        </div>
        <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.1 }}>{title}</div>
        <div style={{ fontSize: 28, opacity: 0.85, marginTop: 16 }}>{subtitle}</div>
      </div>
    ),
    { width: size.width, height: size.height }
  )
}

