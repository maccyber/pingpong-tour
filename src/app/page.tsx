import {routing} from '@/i18n/routing'
import {redirect} from 'next/navigation'
import {getLocale} from 'next-intl/server'

export default async function RootPage() {
  // Respect detected locale; fallback to configured default
  const detected = await getLocale()
  const base = routing.locales.find((l) => detected?.toLowerCase().startsWith(l))
  const locale = base ?? routing.defaultLocale
  redirect(`/${locale}`)
}
