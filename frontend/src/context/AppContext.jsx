import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { getCart } from '../api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUserState] = useState(() => {
    try {
      const stored = localStorage.getItem('rt_user')
      return stored ? JSON.parse(stored) : null
    } catch (_) {
      return null
    }
  })
  const [cartCount, setCartCount] = useState(0)

  const setUser = useCallback((u) => {
    setUserState(u)
    if (u) {
      localStorage.setItem('rt_user', JSON.stringify(u))
    } else {
      localStorage.removeItem('rt_user')
    }
  }, [])

  const refreshCart = useCallback(async () => {
    const u = user
    if (!u) {
      setCartCount(0)
      return
    }
    try {
      const cart = await getCart(u.id)
      const count = cart.items.reduce((sum, item) => sum + item.qty, 0)
      setCartCount(count)
    } catch (_) {
      setCartCount(0)
    }
  }, [user])

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  return (
    <AppContext.Provider value={{ user, setUser, cartCount, refreshCart }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}
