export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
        <header>
          <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
          <p className="text-muted-foreground">Last updated: {new Date().toISOString().slice(0, 10)}</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">1. Acceptance of Terms</h2>
          <p className="text-sm leading-relaxed">
            By accessing or using this site, you agree to these Terms of Service. If you do not agree, do not use the
            service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">2. Use of the Service</h2>
          <ul className="list-disc pl-6 text-sm space-y-1">
            <li>You must comply with all applicable laws and these Terms.</li>
            <li>Do not misuse the service (e.g., attempt to disrupt or access data without permission).</li>
            <li>You are responsible for content you input (e.g., player names, tournaments).</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">3. Accounts</h2>
          <p className="text-sm leading-relaxed">
            You may need an account to create or manage tournaments. Keep your credentials secure and do not share your
            account. You are responsible for activity under your account.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">4. Content</h2>
          <p className="text-sm leading-relaxed">
            You retain rights to content you submit. By submitting content, you grant us a non-exclusive license to use
            it solely to provide and improve the service.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">5. Disclaimers</h2>
          <p className="text-sm leading-relaxed">
            The service is provided “as is” without warranties of any kind. We do not guarantee uninterrupted or
            error-free operation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">6. Limitation of Liability</h2>
          <p className="text-sm leading-relaxed">
            To the maximum extent permitted by law, we are not liable for indirect, incidental, special, consequential,
            or punitive damages, or any loss of data, profits, or revenues.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">7. Changes</h2>
          <p className="text-sm leading-relaxed">
            We may update these Terms from time to time. Continued use of the service after changes constitutes
            acceptance of the updated Terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">8. Contact</h2>
          <p className="text-sm leading-relaxed">Questions? Contact support via the project repository or site contact.</p>
        </section>
      </main>
    </div>
  )
}

