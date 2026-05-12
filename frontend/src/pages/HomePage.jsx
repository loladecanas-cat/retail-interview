import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { createUser, getProducts } from '../api'

const CATEGORIES = [
  { label: 'All', testid: 'filter-all', value: '' },
  { label: 'Electronics', testid: 'filter-electronics', value: 'Electronics' },
  { label: 'Clothing', testid: 'filter-clothing', value: 'Clothing' },
  { label: 'Home & Garden', testid: 'filter-home', value: 'Home & Garden' },
  { label: 'Sports', testid: 'filter-sports', value: 'Sports' },
]

export default function HomePage() {
  const { user, setUser } = useApp()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [loginError, setLoginError] = useState('')

  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category])

  async function loadProducts() {
    setLoading(true)
    try {
      const params = {}
      if (category) params.category = category
      const data = await getProducts(params)
      setProducts(data)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  async function handleLogin(e) {
    e.preventDefault()
    setLoginError('')
    try {
      const u = await createUser(email.trim())
      setUser(u)
    } catch (err) {
      setLoginError(err.message || 'Login failed')
    }
  }

  const filteredProducts = products.filter((p) => {
    if (!search) return true
    const q = search.toLowerCase()
    return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
  })

  return (
    <div className="page">
      {!user && (
        <div className="login-banner">
          <form className="login-form" onSubmit={handleLogin}>
            <h2>Sign in to shop</h2>
            <div className="form-row">
              <input
                data-testid="email-input"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <button data-testid="btn-login" type="submit">Sign In</button>
            </div>
            {loginError && <p className="error-text">{loginError}</p>}
          </form>
        </div>
      )}

      <div className="catalog-controls">
        <input
          data-testid="search-input"
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <div className="category-filters">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              data-testid={cat.testid}
              className={`filter-btn ${category === cat.value ? 'active' : ''}`}
              onClick={() => setCategory(cat.value)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="loading">Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p data-testid="no-results" className="empty-state">No products found.</p>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((p) => (
            <div key={p.id} className="product-card" data-testid={`product-card-${p.id}`}>
              <div className="product-card-body">
                <span className="product-category-badge">{p.category}</span>
                <h3 className="product-card-name">{p.name}</h3>
                <p className="product-card-price">${p.price}</p>
                <p className="product-card-stock">In stock: {p.stock}</p>
              </div>
              <div className="product-card-footer">
                <button
                  data-testid={`btn-view-${p.id}`}
                  className="btn btn-primary"
                  onClick={() => navigate(`/products/${p.id}`)}
                >
                  View
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
