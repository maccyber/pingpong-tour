import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getTranslations } from "next-intl/server"

export default async function RulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'RulesPage' })
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-6 md:py-8 max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2 text-balance">{t('title')}</h1>
          <p className="text-muted-foreground">{t('subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('basic')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>{t('basic_1')}</li>
              <li>{t('basic_2')}</li>
              <li>{t('basic_3')}</li>
              <li>{t('basic_4')}</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('serve')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>{t('serve_1')}</li>
              <li>{t('serve_2')}</li>
              <li>{t('serve_3')}</li>
              <li>{t('serve_4')}</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('rallies')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm">{t('rallies_intro')}</p>
            <ul className="list-disc pl-6 space-y-1">
              <li>{t('rallies_1')}</li>
              <li>{t('rallies_2')}</li>
              <li>{t('rallies_3')}</li>
              <li>{t('rallies_4')}</li>
              <li>{t('rallies_5')}</li>
            </ul>
            <p className="text-sm">{t('rallies_outro')}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('doubles')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>{t('doubles_1')}</li>
              <li>{t('doubles_2')}</li>
              <li>{t('doubles_3')}</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('switch')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>{t('switch_1')}</li>
              <li>{t('switch_2')}</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('other')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <ul className="list-disc pl-6 space-y-1">
              <li>{t('other_1')}</li>
              <li>{t('other_2')}</li>
              <li>{t('other_3')}</li>
              <li>{t('other_4')}</li>
            </ul>
          </CardContent>
        </Card>

        <div className="text-center text-xs text-muted-foreground">{t('bookmark')}</div>
      </main>
    </div>
  )
}
