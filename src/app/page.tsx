import {redirect} from 'next/navigation'
import {cookies, headers} from 'next/headers'
import {routing} from '@/i18n/routing'

function matchFromAcceptLanguage(accept: string | null): string | undefined {
  if (!accept) return undefined
  const requested = accept
    .split(',')
    .map((part) => part.split(';')[0]!.trim().toLowerCase())
    .filter(Boolean)

  for (const lang of requested) {
    // Exact match
    if (routing.locales.includes(lang as any)) return lang
    // Base match, e.g. pl-PL -> pl
    const base = lang.split('-')[0]
    if (routing.locales.includes(base as any)) return base
  }
  return undefined
}

export default async function RootPage() {
  // Let middleware handle this in production; in dev, ensure robust fallback.
  const cookieStore = await cookies()
  const headerStore = await headers()
  const cookieLocale = cookieStore.get('NEXT_LOCALE')?.value
  const accept = headerStore.get('accept-language')

  let locale: string | undefined
  if (cookieLocale && routing.locales.includes(cookieLocale as any)) {
    locale = cookieLocale
  } else {
    locale = matchFromAcceptLanguage(accept)
  }

  redirect(`/${locale ?? routing.defaultLocale}`)
}
