import { test, expect } from '@playwright/test'

test('liquid glass stays aligned with controls and the scrolling gallery', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 })
  await page.goto('/mobile/')
  const checkGlass = async (selector: string) => {
    const surface = page.locator(selector)
    const glass = surface.locator('.glass__warp')
    await expect(glass).toHaveCSS('filter', /url\(/)
    const bounds = (await surface.boundingBox())!
    const layer = (await glass.boundingBox())!
    for (const key of ['x', 'y', 'width', 'height'] as const)
      expect(Math.abs(bounds[key] - layer[key])).toBeLessThan(1)
  }
  await page.evaluate(() => document.fonts.ready)
  await checkGlass('.showcase .segment-shell')
  await page.setViewportSize({ width: 360, height: 800 })
  const row = page.locator('.options .segments')
  await row.evaluate((el) => (el.scrollLeft = el.scrollWidth))
  expect(await row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0)
  await checkGlass('.options .segment-shell')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.glass-layer')).toHaveCount(0)
})

test('switch preview devices and use the keyboard with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/mobile/')
  const group = page.getByRole('group', { name: 'Preview device' })
  await group.getByText('Phone').click()
  await expect(page.locator('.stage .phone')).toHaveCount(2)
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.stage .tablet')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(page.locator('.stage .transcript')).toBeVisible()
  await expect(group.getByRole('button', { name: 'Terminal' })).toBeFocused()
})
test('theme survives navigation and can be restored', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'graphite')
  await page.getByLabel('Toggle theme').click()
  await page.getByText('About Paseo Mobile', { exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'daylight')
  await page.getByLabel('Toggle theme').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'graphite')
})
test('mobile interaction from diff to tablet', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.goto('/zh/code/#demo')
  await page.getByText('src/retry.ts').click()
  await expect(page.locator('.sim pre')).toBeHidden()
  await page.getByText('src/retry.ts').click()
  await expect(page.locator('.sim pre')).toBeVisible()
  await page.goto('/zh/mobile/')
  await page.getByText('在手机上确认操作').click()
  await expect(page.locator('.workflow .phone:visible')).toHaveCount(2)
  await page.getByText('在平板上审阅').click()
  await expect(page.locator('.workflow .tablet')).toBeVisible()
  await page.getByRole('link', { name: '项目', exact: true }).click()
  await expect(page.locator('#projects')).toBeInViewport()
})

test('drag the lens between preview devices without changing sessions on a plain tap', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/mobile/')
  const group = page.getByRole('group', { name: 'Preview device' })
  const tab = group.getByRole('button', { name: 'Tablet' })
  await group.scrollIntoViewIfNeeded()
  const start = await group.getByRole('button', { name: 'Terminal' }).boundingBox()
  const end = await tab.boundingBox()
  if (!start || !end) throw new Error('off-screen lens')
  await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
  await page.mouse.down()
  await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 8 })
  await expect(group).toHaveAttribute('data-dragging', '')
  await page.mouse.up()
  await expect(tab).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.stage .tablet')).toBeVisible()
  await group.getByRole('button', { name: 'Phone' }).click()
  await expect(page.locator('.stage .phone')).toHaveCount(2)
})
test('reduced transparency keeps navigation opaque and disables gallery refraction', async ({
  page,
}) => {
  const client = await page.context().newCDPSession(page)
  await client.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }],
  })
  await page.goto('/mobile/')
  await expect(page.locator('header')).toHaveCSS('backdrop-filter', 'none')
  await expect(page.locator('.glass-layer')).toHaveCount(0)
  await expect(page.locator('nav')).toBeVisible()
  await expect(page.getByRole('link', { name: '简体中文' })).toBeVisible()
})

for (const [width, height] of [
  [390, 844],
  [1366, 768],
  [1920, 820],
]) {
  test('the first view introduces PaseoWork at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('PaseoWork')
    await expect(page.locator('.hero .showcase, .hero .btn, .hero .hardware')).toHaveCount(0)
    expect((await page.locator('#projects').boundingBox())!.y).toBeGreaterThanOrEqual(height - 1)
    const ridge = page.locator('.hero picture img')
    await ridge.evaluate((img: HTMLImageElement) => img.decode())
    expect(await ridge.evaluate((img: HTMLImageElement) => img.currentSrc)).toContain('/ridge-')
    await expect(page.locator('.hero .sim,.hero .btn,header .glass-layer, .hero .command')).toHaveCount(
      0,
    )
    await expect(page.locator('nav a')).toHaveCount(4)
    await page.getByRole('link', { name: 'Projects', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Paseo Code', exact: true })).toBeInViewport()
    await page.getByRole('link', { name: 'About', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'About PaseoWork' })).toBeInViewport()
  })
}
