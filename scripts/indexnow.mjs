#!/usr/bin/env node
// Submit URLs to IndexNow via Bing endpoint.
// Usage:
//   pnpm run indexnow -- / /game /tournaments
//   pnpm run indexnow -- https://example.com/custom

const endpoint = 'https://www.bing.com/indexnow'

function log(msg) { process.stdout.write(msg + '\n') }
function err(msg) { process.stderr.write(msg + '\n') }

async function main() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const key = process.env.INDEXNOW_KEY
  if (!siteUrl) {
    err('Error: NEXT_PUBLIC_SITE_URL is not set')
    process.exit(1)
  }
  if (!key) {
    err('Error: INDEXNOW_KEY is not set')
    process.exit(1)
  }

  const site = new URL(siteUrl)
  const host = site.host
  const base = site.origin
  const keyLocation = `${base.replace(/\/$/, '')}/${key}.txt`

  // Collect URLs from CLI args; if none, use a small default set.
  const args = process.argv.slice(2)
  let urlList = args.length ? args : ['/', '/game', '/tournaments']
  urlList = urlList.map((p) => {
    try {
      // Absolute URL? return as-is
      const u = new URL(p)
      return u.toString()
    } catch {
      // Treat as path, join with base
      const path = p.startsWith('/') ? p : `/${p}`
      return `${base}${path}`
    }
  })

  const payload = { host, key, keyLocation, urlList }
  log(`Submitting ${urlList.length} URL(s) to IndexNow for host ${host}`)
  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const text = await res.text()
    log(`Response: ${res.status} ${res.statusText}`)
    if (text) log(text)
    if (!res.ok) process.exit(1)
  } catch (e) {
    err(`Failed to submit to IndexNow: ${e?.message || e}`)
    process.exit(1)
  }
}

main()

