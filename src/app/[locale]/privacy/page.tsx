import { getTranslations } from "next-intl/server"

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'Privacy' })
  const date = new Date().toISOString().slice(0, 10)
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold mb-2">{t('title')}</h1>
          <p className="text-muted-foreground">{t('updated', {date})}</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('o_title')}</h2>
          <p className="text-sm leading-relaxed">{t('o_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('i_title')}</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>{t('i_1')}</li>
            <li>{t('i_2')}</li>
            <li>{t('i_3')}</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('h_title')}</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>{t('h_1')}</li>
            <li>{t('h_2')}</li>
            <li>{t('h_3')}</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('s_title')}</h2>
          <p className="text-sm leading-relaxed">{t('s_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('r_title')}</h2>
          <p className="text-sm leading-relaxed">{t('r_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('y_title')}</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>{t('y_1')}</li>
            <li>{t('y_2')}</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('sec_title')}</h2>
          <p className="text-sm leading-relaxed">{t('sec_text')}</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">{t('c_title')}</h2>
          <p className="text-sm leading-relaxed">{t('c_text')}</p>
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
