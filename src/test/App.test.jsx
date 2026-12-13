import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import ProductCard from '../components/ProductCard'
import { CartProvider } from '../context/CartContext'
import { BrowserRouter } from 'react-router-dom'

describe('ProductCard', () => {
  it('affiche le nom et le prix du produit', () => {
    const product = { id: 1, title: 'Téléphone', price: 500, thumbnail: '', category: 'Téléphones' }

    render(
      <BrowserRouter>
        <CartProvider>
          <ProductCard product={product} />
        </CartProvider>
      </BrowserRouter>
    )

    expect(screen.getByText('Téléphone')).toBeInTheDocument()
    expect(screen.getByText('500 €')).toBeInTheDocument()
  })
})
