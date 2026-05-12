import { test, expect } from '@playwright/test'
import { loginAs } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.request.post('http://localhost:3001/api/reset')
})

test('shows all 10 products on home page', async ({ page }) => {
  await page.goto('/')
  const cards = page.locator('[data-testid^="product-card-"]')
  await expect(cards).toHaveCount(10)
})

test('filters products by category Electronics shows 4 products', async ({ page }) => {
  await page.goto('/')
  await page.click('[data-testid="filter-electronics"]')
  const cards = page.locator('[data-testid^="product-card-"]')
  await expect(cards).toHaveCount(4)
})

test('search for "yoga" returns Yoga Mat', async ({ page }) => {
  await page.goto('/')
  await page.fill('[data-testid="search-input"]', 'yoga')
  const cards = page.locator('[data-testid^="product-card-"]')
  await expect(cards).toHaveCount(1)
  await expect(page.locator('[data-testid="product-card-p9"]')).toBeVisible()
})

test('search with no results shows empty state', async ({ page }) => {
  await page.goto('/')
  await page.fill('[data-testid="search-input"]', 'xyzzy-not-a-product')
  await expect(page.locator('[data-testid="no-results"]')).toBeVisible()
})
