import { Page } from '@playwright/test'

export const PRODUCTS = {
  headphones: 'p1',
  watch: 'p2',
  speaker: 'p3',
  hoodie: 'p5',
  yogaMat: 'p9',
  waterBottle: 'p10',
}

let counter = 0

export function uniqueEmail(): string {
  counter++
  return `test_${Date.now()}_${counter}@example.com`
}

export async function loginAs(page: Page, email?: string): Promise<{ id: string; email: string; created_at: string }> {
  const userEmail = email || uniqueEmail()
  const response = await page.request.post('http://localhost:3001/api/users', {
    data: { email: userEmail },
  })
  const user = await response.json()
  await page.evaluate((u) => {
    localStorage.setItem('rt_user', JSON.stringify(u))
  }, user)
  return user
}

export async function addProductToCart(
  page: Page,
  userId: string,
  productId: string,
  qty: number = 1
): Promise<void> {
  await page.request.post(`http://localhost:3001/api/cart/items?user_id=${userId}`, {
    data: { product_id: productId, qty },
  })
}

export async function placeOrder(
  page: Page,
  userId: string
): Promise<{ id: string; status: string; total: number; items: any[] }> {
  const response = await page.request.post('http://localhost:3001/api/orders', {
    data: {
      user_id: userId,
      payment: {
        card_name: 'Test User',
        card_number: '4111111111116767',
        card_expiry: '12/26',
        card_cvv: '123',
      },
    },
  })
  return response.json()
}
