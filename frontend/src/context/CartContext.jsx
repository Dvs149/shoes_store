import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) || [] } catch { return [] }
  })

  useEffect(() => { localStorage.setItem('cart', JSON.stringify(cart)) }, [cart])

  const addToCart = (product, size, color, quantity = 1) => {
    setCart(prev => {
      const key = `${product.id}-${size}-${color}`
      const exists = prev.find(i => `${i.id}-${i.size}-${i.color}` === key)
      if (exists) return prev.map(i => `${i.id}-${i.size}-${i.color}` === key ? { ...i, quantity: i.quantity + quantity } : i)
      return [...prev, { ...product, size, color, quantity, cartKey: key }]
    })
  }

  const removeFromCart = cartKey => setCart(prev => prev.filter(i => i.cartKey !== cartKey))

  const updateQuantity = (cartKey, quantity) => {
    if (quantity < 1) return removeFromCart(cartKey)
    setCart(prev => prev.map(i => i.cartKey === cartKey ? { ...i, quantity } : i))
  }

  const clearCart = () => setCart([])

  const total = cart.reduce((sum, i) => sum + parseFloat(i.sale_price ?? i.price) * i.quantity, 0)
  const count = cart.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, total, count }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
