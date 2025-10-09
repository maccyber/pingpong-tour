"use client"

import { useSession, signIn, signOut } from "next-auth/react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Plus } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { useLocale } from "next-intl"
import { useTranslations } from "next-intl"

export default function UserMenu() {
  const t = useTranslations('UserMenu')
  const { data: session, status } = useSession()
  const router = useRouter()
  const locale = useLocale()

  if (status === "loading") {
    return <div className="h-8 w-8 rounded-full bg-muted animate-pulse" />
  }

  if (!session) {
    return (
      <Button variant="outline" size="sm" onClick={() => signIn()}>{t('signIn')}</Button>
    )
  }

  const name = session.user?.name || session.user?.email || "User"
  const image = (session.user as any)?.image as string | undefined
  const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="Open user menu"
          title={name}
          className="group inline-flex items-center gap-2 rounded-md px-2 py-1.5 cursor-pointer hover:bg-accent focus:outline-none transition-colors"
        >
          <Avatar className="ring-1 ring-transparent group-hover:ring-muted-foreground/20 transition">
            <AvatarImage src={image} alt={name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          {/* Hide the user name on small/medium screens to avoid overflow */}
          <span className="hidden md:inline text-sm font-medium group-hover:opacity-90 max-w-[160px] truncate">
            {name}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel className="max-w-[220px] truncate">{name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {/* Language switcher moved to navbar flag dropdown */}
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault()
            router.push(`/${locale}/tournaments`)
          }}
        >
          {t('tournaments')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault()
            router.push(`/${locale}/game`)
          }}
        >
          {t('game')}
        </DropdownMenuItem>
        <DropdownMenuSeparator className="sm:hidden" />
        {/* Small screens: expose Create action inside the menu */}
        {session && (
          <DropdownMenuItem
            className="sm:hidden"
            onSelect={(e) => {
              e.preventDefault()
              router.push("/tournament/new")
            }}
          >
            {t('newTournament')}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator className="sm:hidden" />
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault()
            router.push(`/${locale}/rules`)
          }}
        >
          {t('rules')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault()
            router.push(`/${locale}/tos`)
          }}
        >
          {t('terms')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault()
            router.push(`/${locale}/privacy`)
          }}
        >
          {t('privacy')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => signOut()}>{t('signOut')}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
