#!/usr/bin/env node
/**
 * Runs Lighthouse accessibility category against local preview.
 * Requires a prior production build (`npm run build`).
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import lighthouse from 'lighthouse'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const chromeLauncher = require('chrome-launcher')

const PORT = process.env.A11Y_PORT ?? '4173'
const BASE = process.env.PREVIEW_URL ?? `http://127.0.0.1:${PORT}/`
const REPORT_DIR = 'docs/a11y-reports'
const MIN_SCORE = Number(process.env.A11Y_MIN_SCORE ?? '0.9')

mkdirSync(REPORT_DIR, { recursive: true })

async function waitForServer(url, attempts = 40) {
  for (let i = 0; i < attempts; i += 1) {
    try {
      const res = await fetch(url)
      if (res.ok || res.status === 304) {
        return
      }
    } catch {
      // retry
    }
    await delay(500)
  }
  throw new Error(`Server not reachable at ${url}`)
}

async function main() {
  let preview
  const manageServer = !process.env.PREVIEW_URL

  if (manageServer) {
    preview = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', PORT], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
  }

  let chrome
  try {
    await waitForServer(BASE)
    chrome = await chromeLauncher.launch({
      chromeFlags: ['--headless', '--no-sandbox', '--disable-gpu'],
    })

    const result = await lighthouse(BASE, {
      port: chrome.port,
      output: ['json', 'html'],
      onlyCategories: ['accessibility'],
      formFactor: 'mobile',
      screenEmulation: { mobile: true, width: 375, height: 667, deviceScaleFactor: 2 },
    })

    if (!result) {
      throw new Error('Lighthouse returned no result')
    }

    const { lhr, report } = result
    const reports = Array.isArray(report) ? report : [report]
    writeFileSync(`${REPORT_DIR}/lighthouse-a11y.json`, reports[0] ?? '')
    if (reports[1]) {
      writeFileSync(`${REPORT_DIR}/lighthouse-a11y.html`, reports[1])
    }

    const score = lhr.categories.accessibility?.score ?? 0
    console.log(`Lighthouse accessibility score: ${score}`)

    if (score < MIN_SCORE) {
      console.error(`Accessibility score ${score} is below required minimum ${MIN_SCORE}`)
      process.exit(1)
    }
  } finally {
    if (chrome) {
      await chrome.kill()
    }
    if (preview) {
      preview.kill('SIGTERM')
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
