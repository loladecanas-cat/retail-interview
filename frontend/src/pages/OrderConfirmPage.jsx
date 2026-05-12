import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getOrder } from '../api'

export default function OrderConfirmPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const data = await getOrder(id)
        setOrder(data)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <div className="page"><p className="loading">Loading order...</p></div>
  if (error || !order) return <div className="page"><p className="error-text">{error || 'Order not found'}</p></div>

  return (
    <div className="page">
      <div className="order-confirm">
        <div className="confirm-header">
          <div className="confirm-icon">✓</div>
          <h1>Order Confirmed!</h1>
          <p>Thank you for your purchase.</p>
        </div>

        <div className="confirm-details">
          <div className="confirm-row">
            <span className="confirm-label">Order ID</span>
            <span data-testid="order-id" className="confirm-value order-id-value">{order.id}</span>
          </div>
          <div className="confirm-row">
            <span className="confirm-label">Status</span>
            <span data-testid="order-status" className={`status-badge status-${order.status}`}>{order.status}</span>
          </div>
        </div>

        <div className="order-summary-card" data-testid="order-summary">
          <h2>Order Summary</h2>
          {order.items.map((item) => (
            <div key={item.product_id} className="summary-row">
              <span>{item.name} × {item.qty}</span>
              <span>${item.subtotal}</span>
            </div>
          ))}
          <div className="summary-total">
            <strong>Total</strong>
            <strong>${order.total}</strong>
          </div>
        </div>

        <div className="confirm-actions">
          <button
            data-testid="btn-continue-shopping"
            className="btn btn-secondary"
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </button>
          <button
            data-testid="btn-my-orders"
            className="btn btn-primary"
            onClick={() => navigate('/orders')}
          >
            My Orders
          </button>
        </div>
      </div>
    </div>
  )
}
