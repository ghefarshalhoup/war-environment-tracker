import { expect, test, type Page } from '@playwright/test'

// The globe, the front page, against the REAL FastAPI backend (see playwright.config.ts).
// The imagery tiles are answered empty to stay hermetic: the drawn continents stay underneath.
test.beforeEach(async ({ page }) => {
  await page.route('https://gibs.earthdata.nasa.gov/**', (route) => route.fulfill({ status: 204 }))
  // Without motion the camera jumps instead of flying, so nothing here waits for a flight.
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

async function open(page: Page) {
  await page.goto('/')
  await expect(page.getByTestId('earth-map')).toHaveAttribute('data-ready', 'true', { timeout: 30_000 })
}

async function openEastFront(page: Page) {
  await open(page)
  await page.getByTestId('go-ukraine').click()
  await page.getByTestId('place-donbas_kharkiv_east').click()
}

test('the globe is the front page, and its pin opens the Ukraine case', async ({ page }) => {
  await open(page)
  await expect(page.getByTestId('investigate')).toBeDisabled()
  await page.getByTestId('case-pin').click()
  await expect(page.getByTestId('nav-ukraine')).toHaveAttribute('aria-current', 'page')
  for (const id of ['kyiv_no2_box', 'kyiv_north_belt', 'donbas_kharkiv_east', 'south_steppe_belt', 'central_interior_cand', 'west_ukraine_cand', 'kharkiv_city', 'poland_krakow']) {
    await expect(page.getByTestId(`place-${id}`)).toBeVisible()
  }
})

test('compare a front region with Prague: the test and the 2022 change stay apart', async ({ page }) => {
  await openEastFront(page)
  await page.getByTestId('compare-czechia_prague').click()
  await page.getByTestId('investigate').click()
  const card = page.getByTestId('card-no2_mean_molec_cm2')
  await expect(card.getByTestId('card-verdict')).toContainText('No significant trend')
  await expect(card.getByTestId('card-change')).toContainText('−8.2% vs 2015–2019')
  await expect(card.getByTestId('card-change')).toContainText('not a test')

  await page.getByTestId('expand-evidence').click()
  await expect(card.getByRole('row', { name: /Prague/ })).toContainText('Significant fall')
  await expect(card.getByRole('row', { name: /East front/ })).toContainText('No significant trend')

  // Escape steps back: cards to compact, cards closed, place, Ukraine, Earth.
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('cards')).toHaveAttribute('data-expanded', 'false')
  await page.keyboard.press('Escape')
  await expect(page.getByTestId('cards')).toHaveCount(0)
})

test('every way back from the expanded cards keeps the globe alive', async ({ page }) => {
  await openEastFront(page)
  const investigateAndExpand = async () => {
    await page.getByTestId('investigate').click()
    await page.getByTestId('expand-evidence').click()
  }
  await investigateAndExpand()
  await page.getByTestId('nav-ukraine').click()
  await expect(page.getByTestId('cards')).toHaveCount(0)
  await page.getByTestId('place-kyiv_no2_box').click()
  await investigateAndExpand()
  // A new place with the cards still open.
  await page.getByTestId('place-kharkiv_city').click()
  await expect(page.getByTestId('cards')).toHaveAttribute('aria-label', 'Evidence for Kharkiv city')
  await page.getByTestId('nav-earth').click()
  await expect(page.getByTestId('go-ukraine')).toBeVisible()
  await expect(page.getByTestId('case-pin')).toBeVisible()
})

test('hovering reads every place; dragging zooms and Full record returns', async ({ page }) => {
  await openEastFront(page)
  await page.getByTestId('compare-kyiv_no2_box').click()
  await page.getByTestId('investigate').click()
  const chart = page.getByTestId('glass-chart').first()
  const box = (await chart.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5)
  await expect(page.getByTestId('cards').getByRole('status')).toContainText('Kyiv city')
  await page.mouse.down()
  await page.mouse.move(box.x + box.width * 0.85, box.y + box.height * 0.5, { steps: 5 })
  await page.mouse.up()
  await page.getByTestId('zoom-reset').click()
  await expect(page.getByTestId('zoom-reset')).toHaveCount(0)
})

test('phone: the menu never covers the cards and nothing overflows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openEastFront(page)
  await page.getByTestId('investigate').click()
  await page.getByTestId('expand-evidence').click()
  await expect.poll(async () => {
    const nav = (await page.getByRole('navigation', { name: 'Investigation' }).boundingBox())!
    const cards = (await page.getByTestId('cards').boundingBox())!
    return cards.y - (nav.y + nav.height)
  }).toBeGreaterThanOrEqual(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})

test('a failed place list can be retried', async ({ page }) => {
  let down = true
  await page.route('**/api/variables', (route) => (down ? route.abort('connectionrefused') : route.continue()))
  await open(page)
  await page.getByTestId('go-ukraine').click()
  await expect(page.getByRole('alert')).toContainText('The study places did not load.')
  down = false
  await page.getByRole('alert').getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByTestId('place-kyiv_no2_box')).toBeVisible()
})
