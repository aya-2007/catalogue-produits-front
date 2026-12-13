import { createContext, useContext, useState } from 'react'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])

  function addToCart(product) {
    setCart((items) => {
      const existing = items.find((item) => item.id === product.id)

      if (existing) {
        return items.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      return [...items, { ...product, quantity: 1 }]
    })
  }

  function removeFromCart(id) {
    setCart((items) => items.filter((item) => item.id !== id))
  }

  function changeQuantity(id, quantity) {
    if (quantity < 1) {
      removeFromCart(id)
      return
    }

    setCart((items) =>
      items.map((item) =>
        item.id === id ? { ...item, quantity } : item
      )
    )
  }
//anier ytferregh automatiquement après validation de la commande.
  function clearCart() {
    setCart([])
  }

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity, 0
  )

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity, 0
  )

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        changeQuantity,
        clearCart,
        totalItems,
        totalPrice
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  return useContext(CartContext)
}