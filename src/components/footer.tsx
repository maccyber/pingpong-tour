"use client"

import { Link } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

export default function Footer() {
  const t = useTranslations("UserMenu")
  const year = new Date().getFullYear()

  return (
    <footer className="border-t bg-card">
      <div className="container mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-sm text-muted-foreground">
          © {year} PingPongTournament.app
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/tos" className="hover:underline">
            {t("terms")}
          </Link>
          <span className="text-muted-foreground">•</span>
          <Link href="/privacy" className="hover:underline">
            {t("privacy")}
          </Link>
        </nav>
      </div>
    </footer>
  )
}

