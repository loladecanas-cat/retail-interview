import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getCart, checkout } from '../api'

export default function CheckoutPage() {
  const { user, refreshCart } = useApp()
  const navigate = useNavigate()

  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [placing, setPlacing] = useState(false)
  const [paymentError, setPaymentError] = useState('')

  const [cardName, setCardName] = useState('')
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvv, setCardCvv] = useState('')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    async function load() {
      try {
        const data = await getCart(user.id)
        setCart(data)
      } catch (e) {
        setPaymentError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  function validate() {
    if (!cardName.trim()) return 'Card name is required'
    if (cardNumber.replace(/\s|-/g, '').length < 16) return 'Please enter a valid 16-digit card number'
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) return 'Expiry must be in MM/YY format'
    if (!cardCvv.trim()) return 'Card CVV is required'
    return null
  }

  async function handlePlaceOrder(e) {
    e.preventDefault()
    setPaymentError('')

    const validationError = validate()
    if (validationError) {
      setPaymentError(validationError)
      return
    }

    setPlacing(true)
    try {
      const order = await checkout(user.id, {
        card_name: cardName,
        card_number: cardNumber,
        card_expiry: cardExpiry,
        card_cvv: cardCvv,
      })
      await refreshCart()
      navigate(`/orders/${order.id}`)
    } catch (err) {
      setPaymentError(err.message || 'Payment failed')
    } finally {
      setPlacing(false)
    }
  }

  if (!user) {
    return (
      <div className="page">
        <p>Please <Link to="/">sign in</Link> to checkout.</p>
      </div>
    )
  }

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>

  if (!cart || cart.items.length === 0) {
    return (
      <div className="page">
        <p>Your cart is empty. <Link to="/">Continue shopping</Link>.</p>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>Checkout</h1>
      <div className="checkout-layout">
        <div className="checkout-summary" data-testid="order-summary">
          <h2>Order Summary</h2>
          {cart.items.map((item) => (
            <div key={item.product_id} className="summary-row">
              <span>{item.name} × {item.qty}</span>
              <span>${item.subtotal}</span>
            </div>
          ))}
          <div className="summary-total">
            <strong>Total</strong>
            <strong>${cart.total}</strong>
          </div>
        </div>

        <form className="checkout-form" onSubmit={handlePlaceOrder}>
          <h2>Payment Details</h2>

          <div className="form-group">
            <label>Email</label>
            <input
              data-testid="guest-email"
              type="email"
              value={user.email}
              readOnly
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Name on Card</label>
            <input
              data-testid="card-name"
              type="text"
              placeholder="Jane Smith"
              value={cardName}
              onChange={(e) => setCardName(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label>Card Number</label>
            <input
              data-testid="card-number"
              type="text"
              placeholder="4111 1111 1111 6767"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-row-half">
            <div className="form-group">
              <label>Expiry</label>
              <input
                data-testid="card-expiry"
                type="text"
                placeholder="MM/YY"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label>CVV</label>
              <input
                data-testid="card-cvv"
                type="text"
                placeholder="123"
                value={cardCvv}
                onChange={(e) => setCardCvv(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {paymentError && (
            <p data-testid="payment-error" className="error-text">{paymentError}</p>
          )}

          <button
            data-testid="btn-place-order"
            type="submit"
            className="btn btn-primary btn-lg full-width"
            disabled={placing}
          >
            {placing ? 'Processing...' : 'Place Order'}
          </button>
        </form>
      </div>
    </div>
  )
}
