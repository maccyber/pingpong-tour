import { getTranslations } from "next-intl/server"

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'TOS' })
  const date = new Date().toISOString().slice(0, 10)
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground">{t('updated', {date})}</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('a_title')}</h2>
          <p className="text-sm leading-relaxed">{t('a_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('u_title')}</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>{t('u_1')}</li>
            <li>{t('u_2')}</li>
            <li>{t('u_3')}</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('acc_title')}</h2>
          <p className="text-sm leading-relaxed">{t('acc_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('c_title')}</h2>
          <p className="text-sm leading-relaxed">{t('c_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('d_title')}</h2>
          <p className="text-sm leading-relaxed">{t('d_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('l_title')}</h2>
          <p className="text-sm leading-relaxed">{t('l_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('ch_title')}</h2>
          <p className="text-sm leading-relaxed">{t('ch_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('ct_title')}</h2>
          <p className="text-sm leading-relaxed">{t('ct_text')}</p>
        </section>
      </main>
    </div>
  )
}
