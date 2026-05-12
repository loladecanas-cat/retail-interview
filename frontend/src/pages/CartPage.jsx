import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getCart, updateCartItem, removeCartItem } from '../api'

export default function CartPage() {
  const { user, refreshCart } = useApp()
  const navigate = useNavigate()

  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    loadCart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  async function loadCart() {
    setLoading(true)
    try {
      const data = await getCart(user.id)
      setCart(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleQtyChange(productId, newQty) {
    const qty = Math.max(0, parseInt(newQty) || 0)
    try {
      if (qty === 0) {
        const updated = await removeCartItem(user.id, productId)
        setCart(updated)
      } else {
        const updated = await updateCartItem(user.id, productId, qty)
        setCart(updated)
      }
      await refreshCart()
    } catch (e) {
      setError(e.message)
    }
  }

  async function handleRemove(productId) {
    try {
      const updated = await removeCartItem(user.id, productId)
      setCart(updated)
      await refreshCart()
    } catch (e) {
      setError(e.message)
    }
  }

  if (!user) {
    return (
      <div className="page">
        <p>Please <Link to="/">sign in</Link> to view your cart.</p>
      </div>
    )
  }

  if (loading) return <div className="page"><p className="loading">Loading cart...</p></div>

  const isEmpty = !cart || cart.items.length === 0

  return (
    <div className="page">
      <h1>Your Cart</h1>
      {error && <p className="error-text">{error}</p>}

      {isEmpty ? (
        <div data-testid="cart-empty" className="empty-state">
          <p>Your cart is empty.</p>
          <Link to="/" className="btn btn-primary">Continue Shopping</Link>
        </div>
      ) : (
        <>
          <div className="cart-table">
            <div className="cart-header">
              <span>Product</span>
              <span>Price</span>
              <span>Qty</span>
              <span>Subtotal</span>
              <span></span>
            </div>
            {cart.items.map((item) => (
              <div key={item.product_id} className="cart-row" data-testid={`cart-item-${item.product_id}`}>
                <span className="cart-item-name">{item.name}</span>
                <span className="cart-item-price">${item.price}</span>
                <span className="cart-item-qty">
                  <input
                    data-testid={`qty-${item.product_id}`}
                    type="number"
                    min="1"
                    value={item.qty}
                    onChange={(e) => handleQtyChange(item.product_id, e.target.value)}
                    className="qty-input"
                  />
                </span>
                <span className="cart-item-subtotal">${item.subtotal}</span>
                <span>
                  <button
                    data-testid={`btn-remove-${item.product_id}`}
                    className="btn btn-danger btn-sm"
                    onClick={() => handleRemove(item.product_id)}
                  >
                    Remove
                  </button>
                </span>
              </div>
            ))}
          </div>

          <div className="cart-footer">
            <div className="cart-total">
              <strong>Total: </strong>
              <span data-testid="cart-total">${cart.total}</span>
            </div>
            <button
              data-testid="btn-checkout"
              className="btn btn-primary btn-lg"
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
          </div>
        </>
      )}
    </div>
  )
}
