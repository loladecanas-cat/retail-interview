import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getProduct, addToCart } from '../api'

export default function ProductPage() {
  const { id } = useParams()
  const { user, refreshCart } = useApp()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [adding, setAdding] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const data = await getProduct(id)
        setProduct(data)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  async function handleAddToCart() {
    if (!user) {
      navigate('/')
      return
    }
    setAdding(true)
    setError('')
    setSuccess(false)
    try {
      await addToCart(user.id, id, qty)
      setSuccess(true)
      await refreshCart()
    } catch (e) {
      setError(e.message || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <div className="page"><p className="loading">Loading...</p></div>
  if (!product) return <div className="page"><p className="error-text">{error || 'Product not found'}</p></div>

  const outOfStock = product.stock === 0

  return (
    <div className="page">
      <button className="btn btn-secondary back-btn" onClick={() => navigate(-1)}>← Back</button>
      <div className="product-detail">
        <div className="product-detail-info">
          <span className="product-category-badge" data-testid="product-category">{product.category}</span>
          <h1 data-testid="product-name">{product.name}</h1>
          <p className="product-detail-price" data-testid="product-price">${product.price}</p>
          <p data-testid="product-description" className="product-detail-desc">{product.description}</p>
          <p data-testid="product-stock" className="product-detail-stock">
            {outOfStock ? 'Out of stock' : `In stock: ${product.stock}`}
          </p>

          {outOfStock ? (
            <p data-testid="out-of-stock" className="out-of-stock-msg">This product is currently out of stock.</p>
          ) : (
            <div className="add-to-cart-row">
              <label htmlFor="qty-input">Qty:</label>
              <input
                id="qty-input"
                data-testid="qty-input"
                type="number"
                min="1"
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                className="qty-input"
              />
              <button
                data-testid="btn-add-to-cart"
                className="btn btn-primary"
                onClick={handleAddToCart}
                disabled={adding || outOfStock}
              >
                {adding ? 'Adding...' : 'Add to Cart'}
              </button>
            </div>
          )}

          {success && (
            <p data-testid="add-success" className="success-text">Added to cart!</p>
          )}
          {error && (
            <p className="error-text">{error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
