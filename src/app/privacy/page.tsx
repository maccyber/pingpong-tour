export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toISOString().slice(0, 10)}</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">1. Overview</h2>
          <p className="text-sm leading-relaxed">
            This Privacy Policy describes what personal information we collect, how we use it, and your choices.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">2. Information We Collect</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>Account data (e.g., name, email) when you sign in via a provider.</li>
            <li>App data you create (e.g., tournaments, players, matches).</li>
            <li>Basic analytics (page views, usage) to improve the service.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">3. How We Use Information</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>To provide, maintain, and improve the service.</li>
            <li>To secure accounts and prevent abuse.</li>
            <li>To communicate important updates about the service.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">4. Sharing</h2>
          <p className="text-sm leading-relaxed">
            We do not sell your personal information. We may share data with service providers that help us operate the
            service, subject to confidentiality and data protection obligations, and when required by law.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">5. Data Retention</h2>
          <p className="text-sm leading-relaxed">We retain data for as long as needed to provide the service and comply with legal obligations.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">6. Your Choices</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>You may access or delete your data by managing your tournaments and account.</li>
            <li>You can request account deletion by contacting support.</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">7. Security</h2>
          <p className="text-sm leading-relaxed">We use reasonable safeguards to protect data. No method is 100% secure.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">8. Children</h2>
          <p className="text-sm leading-relaxed">This service is not intended for children under 13.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">9. Changes</h2>
          <p className="text-sm leading-relaxed">We may update this Policy. Continued use after changes means you accept the updated Policy.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">10. Contact</h2>
          <p className="text-sm leading-relaxed">Questions? Contact support via the project repository or site contact.</p>
        </section>
      </main>
    </div>
  )
}

