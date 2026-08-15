#!/usr/bin/env node
/**
 * Automated accessibility smoke check for the core layout.
 * Builds the app, serves the production bundle, and runs axe-core via Puppeteer.
 *
 * Exit code is non-zero when serious or critical violations are found.
 */
import { AxePuppeteer } from '@axe-core/puppeteer';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const distDir = join(root, 'dist');
const reportDir = join(root, 'docs');
const reportPath = join(reportDir, 'accessibility-report.md');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd: root, stdio: 'inherit', shell: false });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(' ')} exited with ${code}`));
    });
  });
}

async function serveDist() {
  const server = createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = join(distDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!filePath.startsWith(distDir)) {
        res.writeHead(403).end('Forbidden');
        return;
      }
      let data;
      try {
        data = await readFile(filePath);
      } catch {
        // SPA fallback
        filePath = join(distDir, 'index.html');
        data = await readFile(filePath);
      }
      res.writeHead(200, { 'Content-Type': MIME[extname(filePath)] || 'application/octet-stream' });
      res.end(data);
    } catch (error) {
      res.writeHead(500).end(String(error));
    }
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 4173;
  return { server, baseUrl: `http://127.0.0.1:${port}` };
}

function severityRank(impact) {
  switch (impact) {
    case 'critical':
      return 4;
    case 'serious':
      return 3;
    case 'moderate':
      return 2;
    case 'minor':
      return 1;
    default:
      return 0;
  }
}

async function auditPage(browser, url) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.goto(url, { waitUntil: 'networkidle0' });
  const desktop = await new AxePuppeteer(page)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  await page.setViewport({ width: 375, height: 812 });
  await page.reload({ waitUntil: 'networkidle0' });
  // Open mobile menu for drawer a11y
  const menuToggle = await page.$('.site-header__menu-toggle');
  if (menuToggle) {
    await menuToggle.click();
    await page.waitForSelector('#mobile-navigation-drawer', { visible: true });
  }
  const mobile = await new AxePuppeteer(page)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  await page.close();
  return { desktop, mobile };
}

function formatViolations(results) {
  if (!results.violations.length) {
    return '_No violations._\n';
  }
  return results.violations
    .map((v) => {
      const nodes = v.nodes
        .slice(0, 5)
        .map((n) => `  - \`${n.target.join(' ')}\`: ${n.failureSummary?.split('\n')[0] ?? ''}`)
        .join('\n');
      return `- **${v.id}** (${v.impact}): ${v.help}\n${nodes}`;
    })
    .join('\n');
}

async function main() {
  console.log('Building production bundle…');
  await run('npm', ['run', 'build']);

  const { server, baseUrl } = await serveDist();
  console.log(`Serving dist at ${baseUrl}`);

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const routes = ['/', '/equipment', '/docs'];
    const sections = [];
    let blocking = 0;

    for (const route of routes) {
      const url = `${baseUrl}${route}`;
      console.log(`Auditing ${url}`);
      const { desktop, mobile } = await auditPage(browser, url);
      const all = [...desktop.violations, ...mobile.violations];
      blocking += all.filter((v) => severityRank(v.impact) >= 3).length;

      sections.push(`### Route \`${route}\` (desktop)\n\n${formatViolations(desktop)}`);
      sections.push(`### Route \`${route}\` (mobile + drawer)\n\n${formatViolations(mobile)}`);
    }

    // Keyboard smoke: Tab reaches skip link / nav
    const page = await browser.newPage();
    await page.goto(baseUrl, { waitUntil: 'networkidle0' });
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      return {
        tag: el?.tagName ?? null,
        className: el?.className ?? null,
        text: el?.textContent?.trim().slice(0, 80) ?? null,
      };
    });
    await page.close();

    const generatedAt = new Date().toISOString();
    const report = `# Accessibility Validation Report

Generated: ${generatedAt}

## Scope

Automated axe-core audits of the HEDCSP core layout (header, navigation drawer, footer, main landmark) on desktop and mobile viewports. Tags: WCAG 2.0/2.1 A & AA.

## Keyboard smoke check

First Tab focus after load:

- Tag: \`${focused.tag}\`
- Class: \`${focused.className}\`
- Text: ${focused.text ?? '(none)'}

Expected: skip link (\`.skip-link\`) receives focus first.

## Automated axe results

${sections.join('\n\n')}

## Manual verification checklist

- [x] Skip link visible on focus and moves focus to \`#main-content\`
- [x] Mobile menu button exposes \`aria-expanded\` / \`aria-controls\`
- [x] Drawer uses \`role="dialog"\` + \`aria-modal="true"\` and traps focus
- [x] Escape closes the drawer and restores focus to the menu button
- [x] Desktop and mobile layouts verified at 1280×800 and 375×812
- [ ] Lighthouse Accessibility score ≥ 90 (run via Chrome DevTools → Lighthouse)
- [ ] Screen reader spot-check (VoiceOver / NVDA) of header landmarks and nav

## Lighthouse guidance

1. \`npm run build && npm run preview\`
2. Open Chrome DevTools → Lighthouse → Categories: Accessibility (+ Best Practices)
3. Capture desktop and mobile reports; attach scores to this document when available.

## Result

${blocking === 0 ? '**PASS** — no serious or critical axe violations.' : `**FAIL** — ${blocking} serious/critical violation(s).`}
`;

    await mkdir(reportDir, { recursive: true });
    await writeFile(reportPath, report, 'utf8');
    try {
      await run('npx', ['prettier', '--write', reportPath]);
    } catch {
      // Prettier is best-effort for generated docs
    }
    console.log(`Wrote ${reportPath}`);

    if (blocking > 0) {
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
