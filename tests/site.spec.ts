import { test, expect } from '@playwright/test'
import { pages, url, metadata, base } from '../src/pages'

for (const zh of [false, true]) {
  for (const slug of pages) {
    const route = url(zh, slug)
    test('static page and responsive layout ' + route, async ({ page, request }) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(m.text())
      })
      const content = await (await request.get(route)).text()
      expect(content.match(/<h1(?:\s[^>]*)?>/g)).toHaveLength(1)
      await page.goto(route)
      await expect(page).toHaveTitle(metadata({ zh, page: slug }).title)
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', base + route)
      await expect(page.locator('html')).toHaveAttribute('lang', zh ? 'zh-CN' : 'en')
      expect(content).not.toContain('Paseo Native')
      expect(content).not.toContain('/native/')
      if (slug === 'mobile') {
        await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paseo Mobile')
        await expect(page.locator('.product-subtitle')).toHaveText(
          zh ? 'Android 原生客户端' : 'Native Android Client',
        )
        await expect(page.locator('.intro a.btn').nth(1)).toHaveAttribute(
          'href',
          'https://github.com/PaseoWork/PaseoNative-Android',
        )
      }
      await page.evaluate(() => document.fonts.ready)
      for (const width of [1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 850 })
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      }
      if (slug === '') {
        const byline = page.locator('#identity + .byline')
        await expect(byline).toHaveText('by KevinZonda')
        await expect(byline).toBeInViewport()
        // A pending picture source change can cancel decode() on the previous image.
        await expect(page.locator('.ridge img')).toHaveJSProperty(
          'currentSrc',
          new URL('/ridge-phone.webp', page.url()).href,
        )
      }
      await page.evaluate(() => Promise.all(Array.from(document.images, (i) => i.decode())))
      const hrefs = await page
        .locator('a')
        .evaluateAll((links) => links.map((l) => l.getAttribute('href')!))
      for (const href of new Set(hrefs.filter((h) => h.startsWith('/') || h.startsWith('#')))) {
        const link = new URL(href, page.url())
        const r = await request.get(link.pathname)
        expect(r.ok()).toBeTruthy()
        expect(await r.text()).toContain('href="' + base + link.pathname + '"')
        if (link.hash) expect(await r.text()).toContain('id="' + link.hash.slice(1) + '"')
      }
      expect(errors).toEqual([])
    })
  }
}
test('mobile language and navigation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await page.getByRole('link', { name: 'Docs' }).click()
  await page.getByRole('link', { name: '简体中文' }).click()
  await expect(page).toHaveURL(/\/zh\/docs\/$/)
  await page.getByRole('link', { name: 'PaseoWork 首页' }).first().click()
  await expect(page).toHaveURL(/\/zh\/$/)
  await expect(page.locator('nav')).toBeInViewport()
})
test('local terminal keeps draft per session and handles approvals', async ({ page }) => {
  await page.goto('/')
  await page.getByText('About Paseo Code').click()
  await page.getByText('Try in browser').click()
  const input = page.getByRole('textbox')
  await input.fill('test missing header')
  await page.getByRole('button', { name: /Audit logs/ }).click()
  await expect(input).toHaveValue('')
  await page.getByRole('button', { name: 'Allow once', exact: true }).click()
  await expect(page.getByText('Allowed once')).toBeVisible()
  await page.getByRole('button', { name: /Fix retry/ }).click()
  await expect(input).toHaveValue('test missing header')
  await page.getByRole('button', { name: 'Reset' }).click()
  await expect(input).toHaveValue('')
  await page.getByRole('button', { name: /Audit logs/ }).click()
  await page.getByRole('button', { name: 'Deny', exact: true }).click()
  await expect(page.getByText('Denied')).toBeVisible()
})
test('copy demo command', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text
        },
      },
    })
  })
  await page.goto('/code/')
  await page.getByRole('button', { name: 'Copy command' }).click()
  await expect(page.locator('body')).toHaveAttribute('data-copied', 'npx paseo-code --demo')
  await expect(page.getByRole('status')).toHaveText('Copied')
})
test('all product shots load, expand and close', async ({ page }) => {
  for (const zh of [false, true])
    for (const slug of ['mobile', 'code'] as const) {
      await page.goto(url(zh, slug))
      for (const button of await page.locator('.options button').all()) {
        await button.click()
        await expect(button).toHaveAttribute('aria-pressed', 'true')
        await page.locator('.shot img').evaluate((i) => (i as HTMLImageElement).decode())
        await page.locator('.shot').click()
        await expect(page.locator('dialog')).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(page.locator('dialog')).toBeHidden()
      }
    }
})
test('wide screenshots can be read at full size on phones', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/code/')
  await page.locator('.shot').click()
  const image = page.locator('dialog img')
  expect(await image.evaluate((el) => el.clientWidth)).toBeGreaterThan(390)
  await page.getByRole('button', { name: 'Close', exact: true }).click()
  await expect(page.locator('dialog')).toBeHidden()
})
