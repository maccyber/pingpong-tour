import type { MetadataRoute } from 'next'
import { locales, defaultLocale } from '@/i18n/config'

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://pingpongtournament.app'

function languageAlternates(pathname: string): Record<string, string> {
  const map: Record<string, string> = {}
  for (const locale of locales) {
    map[locale] = `${BASE_URL}/${locale}${pathname}`
  }
  return map
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  // Key localized routes in the app
  const routes = [
    '',
    '/tournaments',
    '/tournament/new',
    '/game',
    '/rules',
    '/tos',
    '/privacy',
  ] as const

  return routes.map((route) => {
    const isHome = route === ''
    const url = isHome ? BASE_URL : `${BASE_URL}/${defaultLocale}${route}`
    return {
      url,
      lastModified: now,
      alternates: {
        languages: languageAlternates(route),
      },
    }
  })
}

