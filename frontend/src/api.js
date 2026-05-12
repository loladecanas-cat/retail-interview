const BASE = 'http://localhost:3001/api'

async function req(method, path, body, params) {
  let url = `${BASE}${path}`
  if (params) {
    const qs = new URLSearchParams(params).toString()
    url += `?${qs}`
  }
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' },
  }
  if (body !== undefined) {
    opts.body = JSON.stringify(body)
  }
  const res = await fetch(url, opts)
  if (!res.ok) {
    let detail = `HTTP ${res.status}`
    try {
      const data = await res.json()
      detail = data.detail || detail
    } catch (_) {}
    const err = new Error(detail)
    err.status = res.status
    throw err
  }
  if (res.status === 204) return null
  return res.json()
}

export function createUser(email) {
  return req('POST', '/users', { email })
}

export function getProducts(params = {}) {
  return req('GET', '/products', undefined, params)
}

export function getProduct(id) {
  return req('GET', `/products/${id}`)
}

export function getCart(userId) {
  return req('GET', '/cart', undefined, { user_id: userId })
}

export function addToCart(userId, productId, qty = 1) {
  return req('POST', '/cart/items', { product_id: productId, qty }, { user_id: userId })
}

export function updateCartItem(userId, productId, qty) {
  return req('PUT', `/cart/items/${productId}`, { qty }, { user_id: userId })
}

export function removeCartItem(userId, productId) {
  return req('DELETE', `/cart/items/${productId}`, undefined, { user_id: userId })
}

export function clearCart(userId) {
  return req('DELETE', '/cart', undefined, { user_id: userId })
}

export function checkout(userId, payment) {
  return req('POST', '/orders', { user_id: userId, payment })
}

export function getOrders(userId) {
  return req('GET', '/orders', undefined, { user_id: userId })
}

export function getOrder(id) {
  return req('GET', `/orders/${id}`)
}

export function advanceOrder(id) {
  return req('POST', `/orders/${id}/advance`)
}
