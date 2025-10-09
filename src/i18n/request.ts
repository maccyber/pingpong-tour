import {getRequestConfig} from 'next-intl/server'
import {defaultLocale} from '@/i18n/config'

// Use the locale resolved from the URL routing.
// This ensures `/no` loads Norwegian even if a cookie/header prefers English.
export default getRequestConfig(async ({locale}) => {
  const activeLocale = locale ?? defaultLocale
  return {
    locale: activeLocale,
    messages: (await import(`../../messages/${activeLocale}.json`)).default,
  }
})
