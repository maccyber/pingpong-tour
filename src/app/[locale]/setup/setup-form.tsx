"use client"

import { useState } from "react"
import { useTranslations } from "next-intl"
import { trpc } from "@/trpc/client"
import { useRouter } from "@/i18n/navigation"
import { Button } from "@/components/ui/button"

export default function SetupAcceptForm({ locale }: { locale: string }) {
  const t = useTranslations('Setup')
  const [checked, setChecked] = useState(false)
  const router = useRouter()
  const accept = trpc.user.acceptTerms.useMutation({
    onSuccess: () => {
      router.replace('/')
    },
    onError: (e) => alert(e.message || 'Failed to save'),
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!checked || accept.isPending) return
        accept.mutate({ accept: true })
      }}
      className="space-y-4"
    >
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          className="mt-1 cursor-pointer"
          checked={checked}
          onChange={(e) => setChecked(e.target.checked)}
        />
        <span>{t('acceptLabel')}</span>
      </label>
      <Button type="submit" className="cursor-pointer" disabled={!checked || accept.isPending}>
        {accept.isPending ? t('saving') : t('acceptCta')}
      </Button>
    </form>
  )
}

