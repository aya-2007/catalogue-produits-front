import {
  render,
  screen,
  waitFor
} from '@testing-library/react'

import { describe, it, expect, vi } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import Products from '../pages/Products'
import { CartProvider } from '../context/CartContext'

vi.mock('../components/FavoriteButton', () => ({
  default: () => null
}))


vi.mock('../services/api', () => ({

  getCategories: vi.fn().mockResolvedValue([
    'phones',
    'laptops'
  ]),

  getProducts: vi.fn().mockResolvedValue({
    data: [
      {
        id: 'a1',
        title: 'iPhone',
        price: 999,
        category: 'phones',
        thumbnail: '/test.png'
      }
    ],
    page: 1,
    total: 30,
    pages: 3
  })
}))

describe('Page Produits', () => {

  it('affiche les produits de l’API, les catégories et la pagination', async () => {

    render(
      <BrowserRouter>
        <CartProvider>
          <Products />
        </CartProvider>
      </BrowserRouter>
    )

    expect(
      await screen.findByText('iPhone')
    ).toBeInTheDocument()

    await waitFor(() =>
      expect(
        screen.getByRole('option', { name: 'laptops' })
      ).toBeInTheDocument()
    )

    expect(
      screen.getByText(/Page 1 \/ 3/)
    ).toBeInTheDocument()

    expect(
      screen.getByRole('button', { name: 'Précédent' })
    ).toBeDisabled()
  })
})