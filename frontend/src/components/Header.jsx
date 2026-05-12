import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'

export default function Header() {
  const { user, cartCount } = useApp()

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="logo">RetailCo</Link>
        <nav className="header-nav">
          <Link to="/orders" className="nav-link">My Orders</Link>
          <Link to="/cart" className="cart-link">
            <span className="cart-icon">🛒</span>
            {cartCount > 0 && (
              <span className="cart-badge" data-testid="cart-count">{cartCount}</span>
            )}
            {cartCount === 0 && (
              <span className="cart-badge cart-badge-zero" data-testid="cart-count">0</span>
            )}
          </Link>
          {user && (
            <span className="user-email" data-testid="user-email">{user.email}</span>
          )}
        </nav>
      </div>
    </header>
  )
}
