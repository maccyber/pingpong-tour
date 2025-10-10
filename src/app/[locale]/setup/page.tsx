import { auth } from "@/server/auth"
import { db } from "@/server/db"
import { redirect } from "next/navigation"
import { getTranslations } from "next-intl/server"
import Image from "next/image"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Link } from "@/i18n/navigation"
import { setRequestLocale } from "next-intl/server"
import SetupAcceptForm from "./setup-form"

export default async function SetupPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'Setup' })
  const session = await auth()
  if (!session?.user) {
    redirect(`/${locale}`)
  }
  const id = (session.user as any).id as string
  const user = await (db as any).user.findUnique({ where: { id }, select: { name: true, email: true, image: true, acceptedTermsAt: true } })
  if ((user as any)?.acceptedTermsAt) {
    redirect(`/${locale}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-10 max-w-xl">
        <h1 className="text-2xl font-bold mb-2">{t('title')}</h1>
        <p className="text-muted-foreground mb-6">{t('subtitle')}</p>

        <div className="flex items-center gap-4 mb-6 p-4 border rounded-lg">
          <Avatar className="w-14 h-14">
            <AvatarImage
              src={(user as any)?.image || undefined}
              alt={(user as any)?.name || (user as any)?.email || 'avatar'}
              referrerPolicy="no-referrer"
              crossOrigin="anonymous"
            />
            <AvatarFallback>👤</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium">{(user as any)?.name || (user as any)?.email || 'User'}</div>
            {(user as any)?.email && <div className="text-sm text-muted-foreground">{(user as any).email}</div>}
          </div>
        </div>

        <SetupAcceptForm locale={locale} />

        <div className="mt-4 text-sm text-muted-foreground">
          <Link href="/tos" className="underline hover:no-underline">{t('viewTerms')}</Link>
        </div>
      </main>
    </div>
  )
}
