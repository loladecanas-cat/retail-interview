import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getOrders } from '../api'

export default function OrdersPage() {
  const { user } = useApp()
  const navigate = useNavigate()

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    async function load() {
      try {
        const data = await getOrders(user.id)
        setOrders(data)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [user])

  if (!user) {
    return (
      <div className="page">
        <p>Please <Link to="/">sign in</Link> to view your orders.</p>
      </div>
    )
  }

  if (loading) return <div className="page"><p className="loading">Loading orders...</p></div>

  return (
    <div className="page">
      <h1>My Orders</h1>
      {error && <p className="error-text">{error}</p>}

      {orders.length === 0 ? (
        <div data-testid="orders-empty" className="empty-state">
          <p>You have no orders yet.</p>
          <Link to="/" className="btn btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="orders-table">
          <div className="orders-header">
            <span>Order ID</span>
            <span>Date</span>
            <span>Total</span>
            <span>Status</span>
            <span></span>
          </div>
          {orders.map((order) => (
            <div key={order.id} className="order-row" data-testid={`order-row-${order.id}`}>
              <span className="order-id">{order.id}</span>
              <span className="order-date">{new Date(order.created_at).toLocaleDateString()}</span>
              <span className="order-total">${order.total}</span>
              <span>
                <span
                  data-testid={`status-${order.id}`}
                  className={`status-badge status-${order.status}`}
                >
                  {order.status}
                </span>
              </span>
              <span>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => navigate(`/orders/${order.id}`)}
                >
                  View
                </button>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
