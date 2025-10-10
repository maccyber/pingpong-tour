"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { useTranslations, useLocale } from "next-intl"

export default function AuthButton() {
  const t = useTranslations('Auth')
  const { data: session, status } = useSession()
  const locale = useLocale()

  if (status === "loading") {
    return <Button variant="outline" size="sm" disabled>{t('loading')}</Button>
  }

  if (!session) {
    return (
      <Button variant="outline" size="sm" onClick={() => signIn(undefined, { callbackUrl: `/${locale}/setup` })}>{t('signIn')}</Button>
    )
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-muted-foreground hidden sm:inline">{session.user?.name || session.user?.email}</span>
      <Button variant="outline" size="sm" onClick={() => signOut()}>{t('signOut')}</Button>
    </div>
  )
}
