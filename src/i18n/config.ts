export const locales = [
  "en", "es", "hi", "no", "sv", "zh", "ar", "pt", "fr",
  "de", "ja", "ko", "it", "tr", "id",
  // Newly added locales
  "vi", "th", "pl", "nl", "bn",
  // Added per request
  "cs", "hu", "ms", "el", "uk", "tl", "fa", "he", "fi", "da"
] as const
export type AppLocale = typeof locales[number]
export const defaultLocale: AppLocale = "en"
