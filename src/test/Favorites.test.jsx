import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'

import {
  FavoritesProvider,
  useFavorites
} from '../context/FavoritesContext'

import FavoriteButton from '../components/FavoriteButton'
import * as api from '../services/api'

vi.mock('../services/api', () => ({
  getFavorites: vi.fn(),
  addFavorite: vi.fn(),
  removeFavorite: vi.fn()
}))

vi.mock('../context/AuthContext', () => {
  const user = {
    id: 'user1',
    nom: 'Client',
    role: 'user'
  }

  return {
    useAuth: () => ({ user })
  }
})

const product = {
  id: 'p1',
  title: 'Produit Test',
  price: 100,
  thumbnail: '/test.png'
}

function TestComponent() {
  const { favorites } = useFavorites()

  return (
    <>
      <FavoriteButton product={product} />

      <p>Nombre de favoris : {favorites.length}</p>
    </>
  )
}

function renderPage() {
  return render(
    <MemoryRouter>
      <FavoritesProvider>
        <TestComponent />
      </FavoritesProvider>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.resetAllMocks()

  api.getFavorites.mockResolvedValue([])
  api.addFavorite.mockResolvedValue({})
  api.removeFavorite.mockResolvedValue(null)
})

describe('Gestion des favoris', () => {

  it('ajoute un produit aux favoris', async () => {
    renderPage()

    const button = screen.getByRole('button', {
      name: /ajouter aux favoris/i
    })

    await waitFor(() => {
      expect(button).toBeEnabled()
    })

    fireEvent.click(button)

    expect(
      await screen.findByText('Nombre de favoris : 1')
    ).toBeInTheDocument()

    expect(api.addFavorite).toHaveBeenCalledWith('p1')
  })

  it('retire un produit des favoris', async () => {
    api.getFavorites.mockResolvedValue([product])

    renderPage()

    const button = await screen.findByRole('button', {
      name: /retirer des favoris/i
    })

    await waitFor(() => {
      expect(button).toBeEnabled()
    })

    fireEvent.click(button)

    expect(
      await screen.findByText('Nombre de favoris : 0')
    ).toBeInTheDocument()

    expect(api.removeFavorite).toHaveBeenCalledWith('p1')
  })

})