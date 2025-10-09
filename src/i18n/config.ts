export const locales = ["en", "es", "hi", "no", "sv", "zh"] as const
export type AppLocale = typeof locales[number]
export const defaultLocale: AppLocale = "en"
