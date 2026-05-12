import { test, expect } from '@playwright/test'
import { loginAs, addProductToCart, PRODUCTS } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.request.post('http://localhost:3001/api/reset')
})

async function setupCartAndGoToCheckout(page: any) {
  await page.goto('/')
  const user = await loginAs(page)
  await addProductToCart(page, user.id, PRODUCTS.headphones, 1)
  await page.goto('/checkout')
  return user
}

test('happy path: add to cart, checkout, confirm shows ORD- reference', async ({ page }) => {
  await setupCartAndGoToCheckout(page)

  await page.fill('[data-testid="card-name"]', 'Jane Smith')
  await page.fill('[data-testid="card-number"]', '4111111111116767')
  await page.fill('[data-testid="card-expiry"]', '12/26')
  await page.fill('[data-testid="card-cvv"]', '123')
  await page.click('[data-testid="btn-place-order"]')

  await page.waitForURL(/\/orders\/ORD-/)
  const orderId = page.locator('[data-testid="order-id"]')
  await expect(orderId).toContainText('ORD-')
})

test('declines card not ending in 6767', async ({ page }) => {
  await setupCartAndGoToCheckout(page)

  await page.fill('[data-testid="card-name"]', 'Jane Smith')
  await page.fill('[data-testid="card-number"]', '4111111111111234')
  await page.fill('[data-testid="card-expiry"]', '12/26')
  await page.fill('[data-testid="card-cvv"]', '123')
  await page.click('[data-testid="btn-place-order"]')

  await expect(page.locator('[data-testid="payment-error"]')).toContainText('declined')
})

test('shows error when card name missing', async ({ page }) => {
  await setupCartAndGoToCheckout(page)

  await page.fill('[data-testid="card-number"]', '4111111111116767')
  await page.fill('[data-testid="card-expiry"]', '12/26')
  await page.fill('[data-testid="card-cvv"]', '123')
  await page.click('[data-testid="btn-place-order"]')

  await expect(page.locator('[data-testid="payment-error"]')).toBeVisible()
})

test('shows error for short card number', async ({ page }) => {
  await setupCartAndGoToCheckout(page)

  await page.fill('[data-testid="card-name"]', 'Jane Smith')
  await page.fill('[data-testid="card-number"]', '1234')
  await page.fill('[data-testid="card-expiry"]', '12/26')
  await page.fill('[data-testid="card-cvv"]', '123')
  await page.click('[data-testid="btn-place-order"]')

  await expect(page.locator('[data-testid="payment-error"]')).toBeVisible()
})

test('shows error for invalid expiry', async ({ page }) => {
  await setupCartAndGoToCheckout(page)

  await page.fill('[data-testid="card-name"]', 'Jane Smith')
  await page.fill('[data-testid="card-number"]', '4111111111116767')
  await page.fill('[data-testid="card-cvv"]', '123')
  // Leave expiry empty
  await page.click('[data-testid="btn-place-order"]')

  await expect(page.locator('[data-testid="payment-error"]')).toBeVisible()
})

test('shows error for missing CVV', async ({ page }) => {
  await setupCartAndGoToCheckout(page)

  await page.fill('[data-testid="card-name"]', 'Jane Smith')
  await page.fill('[data-testid="card-number"]', '4111111111116767')
  await page.fill('[data-testid="card-expiry"]', '12/26')
  // Leave CVV empty
  await page.click('[data-testid="btn-place-order"]')

  await expect(page.locator('[data-testid="payment-error"]')).toBeVisible()
})

test('reduces stock after successful order', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)

  // Get stock before
  const beforeRes = await page.request.get('http://localhost:3001/api/products/p1')
  const before = await beforeRes.json()
  const stockBefore = before.stock

  await addProductToCart(page, user.id, PRODUCTS.headphones, 2)
  await page.goto('/checkout')
  await page.fill('[data-testid="card-name"]', 'Jane Smith')
  await page.fill('[data-testid="card-number"]', '4111111111116767')
  await page.fill('[data-testid="card-expiry"]', '12/26')
  await page.fill('[data-testid="card-cvv"]', '123')
  await page.click('[data-testid="btn-place-order"]')
  await page.waitForURL(/\/orders\/ORD-/)

  // Get stock after
  const afterRes = await page.request.get('http://localhost:3001/api/products/p1')
  const after = await afterRes.json()
  expect(after.stock).toBe(stockBefore - 2)
})
