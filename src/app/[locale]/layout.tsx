import { NextIntlClientProvider } from 'next-intl'
import { getTranslations } from 'next-intl/server'
import Navbar from '@/components/navbar'
import Footer from '@/components/footer'
import {hasLocale} from 'next-intl'
import {notFound} from 'next/navigation'
import {routing} from '@/i18n/routing'
import {setRequestLocale} from 'next-intl/server'
import { TRPCProvider } from "@/trpc/provider";

type Props = { children: React.ReactNode; params: Promise<{ locale: string }> }

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)
  const messages = (await import(`../../../messages/${locale}.json`)).default
  return (
    <TRPCProvider>
      <NextIntlClientProvider messages={messages} locale={locale} timeZone={Intl.DateTimeFormat().resolvedOptions().timeZone}>
        <Navbar />
        {children}
        <Footer />
      </NextIntlClientProvider>
    </TRPCProvider>
  )
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Metadata' })

  const titleDefault = t('titleDefault')
  const titleTemplate = t('titleTemplate')
  const description = t('description')

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://pingpongtournament.app'

  return {
    metadataBase: new URL(siteUrl),
    title: { default: titleDefault, template: titleTemplate },
    description,
    openGraph: {
      title: titleDefault,
      description,
      siteName: titleDefault,
      locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: titleDefault,
      description,
    },
  }
}
