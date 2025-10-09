import {routing} from '@/i18n/routing'
import {redirect} from 'next/navigation'
import {getLocale} from 'next-intl/server'
import {hasLocale} from 'next-intl'

export default async function RootPage() {
  // Respect detected locale; fallback to configured default
  const detected = await getLocale()
  const locale = hasLocale(routing.locales, detected) ? detected : routing.defaultLocale
  redirect(`/${locale}`)
}
