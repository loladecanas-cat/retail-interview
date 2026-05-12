import { test, expect } from '@playwright/test'
import { loginAs, addProductToCart, PRODUCTS } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.request.post('http://localhost:3001/api/reset')
})

test('adds a product to cart and updates cart count badge', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  await page.reload()

  await page.click(`[data-testid="btn-view-${PRODUCTS.headphones}"]`)
  await page.waitForSelector('[data-testid="btn-add-to-cart"]')
  await page.click('[data-testid="btn-add-to-cart"]')
  await expect(page.locator('[data-testid="add-success"]')).toBeVisible()
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText('1')
})

test('updates quantity in cart', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  await addProductToCart(page, user.id, PRODUCTS.headphones, 1)
  await page.goto('/cart')

  const qtyInput = page.locator(`[data-testid="qty-${PRODUCTS.headphones}"]`)
  await qtyInput.fill('3')
  await qtyInput.press('Tab')
  await expect(page.locator('[data-testid="cart-total"]')).toHaveText('$897')
})

test('removes item from cart', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  await addProductToCart(page, user.id, PRODUCTS.headphones, 1)
  await page.goto('/cart')

  await page.click(`[data-testid="btn-remove-${PRODUCTS.headphones}"]`)
  await expect(page.locator('[data-testid="cart-empty"]')).toBeVisible()
})

test('cart shows empty state when no items', async ({ page }) => {
  await page.goto('/')
  await loginAs(page)
  await page.goto('/cart')
  await expect(page.locator('[data-testid="cart-empty"]')).toBeVisible()
})

test('cart total reflects quantities and prices', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  // Headphones $299 x2 = $598, Water Bottle $39 x1 = $39 => total $637
  await addProductToCart(page, user.id, PRODUCTS.headphones, 2)
  await addProductToCart(page, user.id, PRODUCTS.waterBottle, 1)
  await page.goto('/cart')
  await expect(page.locator('[data-testid="cart-total"]')).toHaveText('$637')
})
