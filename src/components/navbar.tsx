"use client"

import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, usePathname as useIntlPathname, useRouter as useIntlRouter } from "@/i18n/navigation"
import { Plus, ChevronRight, X } from "lucide-react"
import MaterialTrophyIcon from "@/components/icons/material-trophy"
import { Button } from "@/components/ui/button"
import UserMenu from "@/components/user-menu"
import { useSession } from "next-auth/react"
import { useLocale, useTranslations } from "next-intl"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Navbar() {
  const t = useTranslations("Nav")
  const tb = useTranslations("Breadcrumb")
  const locale = useLocale()
  const { data: session } = useSession()
  const pathname = useIntlPathname()
  const i18nRouter = useIntlRouter()

  // Central language list to keep flags/menu in sync
  const LANGUAGES = useMemo(() => ([
    { code: "en", label: "English", flag: "🇬🇧" },
    { code: "es", label: "Español", flag: "🇪🇸" },
    { code: "fr", label: "Français", flag: "🇫🇷" },
    { code: "pt", label: "Português", flag: "🇵🇹" },
    { code: "de", label: "Deutsch", flag: "🇩🇪" },
    { code: "it", label: "Italiano", flag: "🇮🇹" },
    { code: "ja", label: "日本語", flag: "🇯🇵" },
    { code: "ko", label: "한국어", flag: "🇰🇷" },
    { code: "tr", label: "Türkçe", flag: "🇹🇷" },
    { code: "id", label: "Bahasa Indonesia", flag: "🇮🇩" },
    { code: "hi", label: "हिंदी", flag: "🇮🇳" },
    { code: "no", label: "Norsk", flag: "🇳🇴" },
    { code: "sv", label: "Svenska", flag: "🇸🇪" },
    { code: "zh", label: "中文", flag: "🇨🇳" },
    { code: "ar", label: "العربية", flag: "🇸🇦" },
    { code: "vi", label: "Tiếng Việt", flag: "🇻🇳" },
    { code: "th", label: "ไทย", flag: "🇹🇭" },
    { code: "pl", label: "Polski", flag: "🇵🇱" },
    { code: "nl", label: "Nederlands", flag: "🇳🇱" },
    { code: "bn", label: "বাংলা", flag: "🇧🇩" },
    // New locales
    { code: "cs", label: "Čeština", flag: "🇨🇿" },
    { code: "hu", label: "Magyar", flag: "🇭🇺" },
    { code: "ms", label: "Bahasa Melayu", flag: "🇲🇾" },
    { code: "el", label: "Ελληνικά", flag: "🇬🇷" },
    { code: "uk", label: "Українська", flag: "🇺🇦" },
    { code: "tl", label: "Filipino", flag: "🇵🇭" },
    { code: "fa", label: "فارسی", flag: "🇮🇷" },
    { code: "he", label: "עברית", flag: "🇮🇱" },
    { code: "fi", label: "Suomi", flag: "🇫🇮" },
    { code: "da", label: "Dansk", flag: "🇩🇰" },
  ]), [])

  const flagMap = useMemo(() => Object.fromEntries(LANGUAGES.map(l => [l.code, l.flag] as const)), [LANGUAGES])
  const [langQuery, setLangQuery] = useState("")
  const filteredLangs = useMemo(() => {
    const q = langQuery.trim().toLowerCase()
    if (!q) return LANGUAGES
    return LANGUAGES.filter(l => l.code.includes(q) || l.label.toLowerCase().includes(q))
  }, [LANGUAGES, langQuery])
  const [langSheetOpen, setLangSheetOpen] = useState(false)

  const segments = (pathname || "/").split("?")[0].split("/").filter(Boolean)

  const labelFor = (seg: string, index: number) => {
    const map: Record<string, string> = {
      tournament: tb('tournament'),
      new: tb('new'),
      rules: t('rules'),
      game: t('game'),
      tournaments: t('tournaments'),
    }
    if (map[seg]) return map[seg]
    if (index > 0 && (segments[index - 1] === "tournament" || segments[index - 1] === "tournaments")) {
      // Treat dynamic tournament ids as "Details"
      return tb('details')
    }
    // Generic formatting: Title Case and hyphens to spaces
    const pretty = seg.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    return pretty
  }

  const headerRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const setVar = () => {
      const h = el.offsetHeight || 80
      document.documentElement.style.setProperty('--app-header-h', `${h}px`)
    }
    setVar()
    window.addEventListener('resize', setVar)
    return () => window.removeEventListener('resize', setVar)
  }, [])

  return (
    <header
      className="border-b bg-card"
      ref={headerRef}
    >
      {/* Top row: logo/title on left, actions on right */}
      <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex-shrink-0">
            <Link href='/' className="block">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
                <MaterialTrophyIcon className="w-6 h-6 text-white" />
              </div>
            </Link>
          </div>
          <div className="min-w-0">
            <Link href='/' className="inline-block min-w-0">
              <span className="sr-only">PingPongTournament</span>
              <div className="hidden lg:block text-xl font-bold truncate">PingPongTournament</div>
              <div className="hidden lg:block text-xs text-muted-foreground">{t('subtitle')}</div>
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link href="/tournaments" className="hidden sm:inline-block">
            <Button variant="outline">{t("tournaments")}</Button>
          </Link>
          <Link href="/game" className="hidden sm:inline-block">
            <Button variant="outline">{t("game")}</Button>
          </Link>
          <Link href="/rules" className="hidden sm:inline-block">
            <Button variant="outline">{t("rules")}</Button>
          </Link>
          {session && (
            <Link href="/tournaments/new" className="hidden sm:inline-block">
              <Button aria-label={t('newTournament')} className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('newTournament')}</span>
              </Button>
            </Link>
          )}
          {/* Language picker: mobile full-screen sheet, desktop dropdown */}
          {/* Mobile trigger */}
          <button
            aria-label={t('language')}
            className="rounded-full w-9 h-9 border flex items-center justify-center bg-card cursor-pointer sm:hidden"
            onClick={() => setLangSheetOpen(true)}
          >
            <span className="text-lg">{flagMap[locale] || "🏳️"}</span>
          </button>
          {/* Desktop dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button aria-label={t('language')} className="rounded-full w-9 h-9 border flex items-center justify-center bg-card cursor-pointer hidden sm:flex">
                <span className="text-lg">{flagMap[locale] || "🏳️"}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-72 p-2">
              <div className="pb-2">
                <input
                  type="text"
                  placeholder={t('searchLanguage')}
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  className="w-full h-8 rounded-md border px-2 text-sm bg-background"
                />
              </div>
              <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {filteredLangs.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onSelect={() => {
                        document.cookie = `NEXT_LOCALE=${lang.code}; path=/; max-age=${60 * 60 * 24 * 365}`
                        i18nRouter.replace(pathname || '/', { locale: lang.code })
                      }}
                      className="flex items-center"
                    >
                      <span className="mr-2">{lang.flag}</span>
                      <span className="truncate">{lang.label}</span>
                    </DropdownMenuItem>
                  ))}
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
          {/* Full-screen mobile language sheet */}
          {langSheetOpen && (
            <div
              role="dialog"
              aria-modal="true"
              className="fixed inset-0 z-50 bg-background"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{flagMap[locale] || "🏳️"}</span>
                  <span className="font-semibold">{t('language')}</span>
                </div>
                <button
                  aria-label="Close"
                  className="rounded-md border p-1.5"
                  onClick={() => setLangSheetOpen(false)}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4">
                <input
                  type="text"
                  placeholder={t('searchLanguage')}
                  value={langQuery}
                  onChange={(e) => setLangQuery(e.target.value)}
                  className="w-full h-10 rounded-md border px-3 text-base"
                />
              </div>
              <div className="px-2 pb-6 overflow-y-auto" style={{ maxHeight: 'calc(100svh - 112px)' }}>
                <div className="grid grid-cols-1 gap-1">
                  {filteredLangs.map((lang) => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => {
                        document.cookie = `NEXT_LOCALE=${lang.code}; path=/; max-age=${60 * 60 * 24 * 365}`
                        setLangSheetOpen(false)
                        i18nRouter.replace(pathname || '/', { locale: lang.code })
                      }}
                      className="flex items-center gap-2 w-full text-left px-3 py-3 border-b hover:bg-accent"
                    >
                      <span>{lang.flag}</span>
                      <span className="truncate">{lang.label}</span>
                      <span className="ml-auto text-muted-foreground text-xs">{lang.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
          <UserMenu />
        </div>
      </div>

      {/* Second row: breadcrumbs under the action buttons */}
      {segments.length > 0 && (
            <div className="container mx-auto px-4 pb-4">
              <nav className="flex flex-wrap items-center gap-2 min-w-0 text-sm text-muted-foreground">
                {/* Always start breadcrumb with Home */}
                <div className="flex items-center gap-2 min-w-0">
                  <Link href={'/'} className="hover:text-foreground truncate">
                    {t('home')}
                  </Link>
                </div>
                {segments.map((seg, i) => {
              const segsUpToHere = segments.slice(0, i + 1)
              // Build href, but normalize singular 'tournament' root to plural '/tournaments'
              let href = "/" + segsUpToHere.join("/")
              if (i === 0 && seg === "tournament") {
                href = "/tournaments"
              }
              const isLast = i === segments.length - 1
              const label = labelFor(seg, i)
              return (
                <div key={href} className="flex items-center gap-2 min-w-0">
                  <ChevronRight className="w-4 h-4" aria-hidden />
                  {isLast ? (
                    <span className="truncate text-foreground/80">{label}</span>
                  ) : (
                    <Link href={href} className="hover:text-foreground truncate">
                      {label}
                    </Link>
                  )}
                </div>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
