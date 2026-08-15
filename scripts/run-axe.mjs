#!/usr/bin/env node
/**
 * Runs axe-core against a local preview of the built app.
 * Starts `vite preview` if PREVIEW_URL is not provided.
 */
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'

const PORT = process.env.A11Y_PORT ?? '4173'
const BASE = process.env.PREVIEW_URL ?? `http://127.0.0.1:${PORT}/`
const REPORT_DIR = 'docs/a11y-reports'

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

  try {
    await waitForServer(BASE)
    const axeArgs = [
      'axe',
      BASE,
      '--exit',
      '--tags',
      'wcag2a,wcag2aa,wcag21a,wcag21aa',
      '--save',
      `${REPORT_DIR}/axe-report.json`,
    ]

    if (process.env.CHROMEDRIVER_TEST_PATH || process.env.CHROMEDRIVER_PATH) {
      axeArgs.push(
        '--chromedriver-path',
        process.env.CHROMEDRIVER_TEST_PATH || process.env.CHROMEDRIVER_PATH,
      )
    }
    if (process.env.CHROME_TEST_PATH || process.env.CHROME_PATH) {
      axeArgs.push(
        '--chrome-path',
        process.env.CHROME_TEST_PATH || process.env.CHROME_PATH,
      )
    }

    const axe = spawn('npx', axeArgs, {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })

    const code = await new Promise((resolve) => {
      axe.on('close', resolve)
    })

    if (code !== 0) {
      process.exit(code ?? 1)
    }

    console.log(`axe report saved to ${REPORT_DIR}/axe-report.json`)
  } finally {
    if (preview) {
      preview.kill('SIGTERM')
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
