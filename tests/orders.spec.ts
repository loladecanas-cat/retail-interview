import { test, expect } from '@playwright/test'
import { loginAs, addProductToCart, placeOrder, PRODUCTS } from './fixtures'

test.beforeEach(async ({ page }) => {
  await page.request.post('http://localhost:3001/api/reset')
})

test('shows order in my orders list after checkout', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  await addProductToCart(page, user.id, PRODUCTS.yogaMat, 1)
  const order = await placeOrder(page, user.id)

  await page.goto('/orders')
  await expect(page.locator(`[data-testid="order-row-${order.id}"]`)).toBeVisible()
})

test('order starts in pending status', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  await addProductToCart(page, user.id, PRODUCTS.waterBottle, 1)
  const order = await placeOrder(page, user.id)

  await page.goto('/orders')
  await expect(page.locator(`[data-testid="status-${order.id}"]`)).toHaveText('pending')
})

test('advancing order status changes it to processing then dispatched then delivered', async ({ page }) => {
  await page.goto('/')
  const user = await loginAs(page)
  await addProductToCart(page, user.id, PRODUCTS.hoodie, 1)
  const order = await placeOrder(page, user.id)

  // Advance to processing
  await page.request.post(`http://localhost:3001/api/orders/${order.id}/advance`)
  await page.goto(`/orders/${order.id}`)
  await expect(page.locator('[data-testid="order-status"]')).toHaveText('processing')

  // Advance to dispatched
  await page.request.post(`http://localhost:3001/api/orders/${order.id}/advance`)
  await page.reload()
  await expect(page.locator('[data-testid="order-status"]')).toHaveText('dispatched')

  // Advance to delivered
  await page.request.post(`http://localhost:3001/api/orders/${order.id}/advance`)
  await page.reload()
  await expect(page.locator('[data-testid="order-status"]')).toHaveText('delivered')
})

test('my orders page shows empty state when no orders', async ({ page }) => {
  await page.goto('/')
  await loginAs(page)
  await page.goto('/orders')
  await expect(page.locator('[data-testid="orders-empty"]')).toBeVisible()
})
