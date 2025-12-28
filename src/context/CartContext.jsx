import React, { createContext, useState, useContext, useEffect } from 'react'
import toast from 'react-hot-toast'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([])
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)

  // Load from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart')
    const savedRestaurant = localStorage.getItem('selectedRestaurant')
    
    if (savedCart) {
      setCart(JSON.parse(savedCart))
    }
    if (savedRestaurant) {
      setSelectedRestaurant(JSON.parse(savedRestaurant))
    }
  }, [])

  // Save to localStorage on changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (selectedRestaurant) {
      localStorage.setItem('selectedRestaurant', JSON.stringify(selectedRestaurant))
    } else {
      localStorage.removeItem('selectedRestaurant')
    }
  }, [selectedRestaurant])

  const addToCart = (item) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id)
      
      if (existingItem) {
        toast.success(`Added another ${item.name}`)
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      }
      
      toast.success(`${item.name} added to cart`)
      return [...prevCart, { ...item, quantity: 1 }]
    })
  }

  const removeFromCart = (itemId) => {
    const item = cart.find(cartItem => cartItem.id === itemId)
    if (item) {
      toast.success(`${item.name} removed from cart`)
    }
    setCart(prevCart => prevCart.filter(item => item.id !== itemId))
  }

  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId)
      return
    }
    
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => {
    setCart([])
    setSelectedRestaurant(null)
    localStorage.removeItem('cart')
    localStorage.removeItem('selectedRestaurant')
  }

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const getCartItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0)
  }

  const value = {
    cart,
    selectedRestaurant,
    setSelectedRestaurant,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemCount
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}