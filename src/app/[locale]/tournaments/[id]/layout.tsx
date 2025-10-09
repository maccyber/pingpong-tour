import type { Metadata } from 'next'
import { db } from '@/server/db'
import { locales } from '@/i18n/config'

type Props = { children: React.ReactNode; params: Promise<{ locale: string; id: string }> }

export default async function TournamentLayout({ children }: Props) {
  return <>{children}</>
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; id: string }> }): Promise<Metadata> {
  const { locale, id } = await params
  const site = process.env.NEXT_PUBLIC_SITE_URL || 'https://pingpongtournament.app'

  // Fetch minimal data for metadata
  const t = await db.tournament.findUnique({
    where: { id },
    include: { players: true, matches: true },
  })

  const name = t?.name || 'Tournament'
  const players = t?.players?.length ?? 0
  const date = t?.date || ''
  const completed = (t?.matches || []).filter((m: any) => !!m.winner).length
  const total = (t?.matches || []).length
  const progress = total > 0 ? Math.round((completed / total) * 100) : 0

  const path = `/tournaments/${id}`
  const url = `${site}/${locale}${path}`

  const languageAlternates: Record<string, string> = Object.fromEntries(
    locales.map((l) => [l, `${site}/${l}${path}`])
  )

  const title = `${name} | PingPongTournament.app`
  const description = t
    ? `${name} — ${players} players • ${date}${total ? ` • ${progress}% completed` : ''}. Track bracket, standings, and results.`
    : 'Tournament details, bracket, standings, and results.'

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates,
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'PingPongTournament.app',
      type: 'website',
      locale,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

