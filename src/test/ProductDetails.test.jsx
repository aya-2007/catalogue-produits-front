import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProductDetails from '../pages/ProductDetails'
import * as api from '../services/api'

vi.mock('../services/api', () => ({
  getProduct: vi.fn(),
  getReviews: vi.fn(),
  createReview: vi.fn()
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'user1', nom: 'Client', role: 'user' }
  })
}))

vi.mock('../context/CartContext', () => ({
  useCart: () => ({
    addToCart: vi.fn()
  })
}))

vi.mock('../components/FavoriteButton', () => ({
  default: () => null
}))

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/produits/p1']}>
      <Routes>
        <Route
          path="/produits/:id"
          element={<ProductDetails />}
        />
      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.resetAllMocks()

  api.getProduct.mockResolvedValue({
    id: 'p1',
    title: 'Produit Test',
    description: 'Description test',
    price: 100,
    stock: 10,
    rating: 4,
    ratingCount: 1,
    category: 'beauty',
    thumbnail: '/test.png'
  })

  api.getReviews.mockResolvedValue({
    data: [
      {
        id: 'r1',
        user: { nom: 'Sara' },
        rating: 4,
        comment: 'Très bon produit',
        createdAt: '2026-12-01'
      }
    ],
    nextCursor: null
  })
})

describe('Avis clients', () => {

  it('affiche les avis du produit', async () => {
    renderPage()

    expect(
      await screen.findByText('Très bon produit')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Sara')
    ).toBeInTheDocument()
  })

  it('permet de publier un avis', async () => {
    api.createReview.mockResolvedValue({
      id: 'r2',
      rating: 5
    })

    renderPage()

    const comment = await screen.findByLabelText(
      /commentaire/i
    )

    fireEvent.change(comment, {
      target: { value: 'Excellent produit' }
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: /publier mon avis/i
      })
    )

    await waitFor(() => {
      expect(api.createReview).toHaveBeenCalledWith(
        'p1',
        {
          rating: 5,
          comment: 'Excellent produit'
        }
      )
    })
  })

  it('affiche une erreur pour un avis en double', async () => {
    api.createReview.mockRejectedValue({
      status: 409,
      message: 'Avis déjà existant'
    })

    renderPage()

    const comment = await screen.findByLabelText(
      /commentaire/i
    )

    fireEvent.change(comment, {
      target: { value: 'Deuxième avis' }
    })

    fireEvent.click(
      screen.getByRole('button', {
        name: /publier mon avis/i
      })
    )

    expect(
      await screen.findByText(
        /vous avez déjà noté ce produit/i
      )
    ).toBeInTheDocument()
  })

})