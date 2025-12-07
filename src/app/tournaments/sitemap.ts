import type { MetadataRoute } from 'next'
import { db } from '@/server/db'
import { locales } from '@/i18n/config'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pingpongtournament.app'

export async function generateSitemaps() {
  const count = await db.tournament.count()
  const sitemaps = Math.max(1, Math.ceil(count / 50000))
  return Array.from({ length: sitemaps }).map((_, i) => ({ id: i }))
}

export default async function sitemap({
  params,
}: {
  params: { id: string }
}): Promise<MetadataRoute.Sitemap> {
  const page = Number.parseInt(params.id, 10)
  const start = Number.isFinite(page) ? page * 50000 : 0
  const tournaments = await db.tournament.findMany({
    select: { id: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
    skip: start,
    take: 50000,
  })

  return tournaments.map((t) => ({
    url: `${BASE_URL}/${locales[0]}/tournaments/${t.id}`,
    lastModified: t.createdAt,
    alternates: {
      languages: Object.fromEntries(
        locales.map((l) => [l, `${BASE_URL}/${l}/tournaments/${t.id}`])
      ),
    },
  }))
}
