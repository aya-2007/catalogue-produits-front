import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

import ProtectedRoute from '../components/ProtectedRoute'
import { useAuth } from '../context/AuthContext'

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn()
}))

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/admin/stats']}>
      <Routes>

        <Route
          path="/admin/stats"
          element={
            <ProtectedRoute role="admin">
              <h1>Tableau de bord</h1>
            </ProtectedRoute>
          }
        />

        <Route
          path="/login"
          element={<h1>Connexion</h1>}
        />

      </Routes>
    </MemoryRouter>
  )
}

beforeEach(() => {
  vi.resetAllMocks()
})

describe('Protection des statistiques', () => {

  it('refuse un utilisateur normal', () => {
    useAuth.mockReturnValue({
      user: {
        id: 'u1',
        role: 'user'
      },
      loading: false
    })

    renderPage()

    expect(
      screen.getByRole('heading', {
        name: /accès refusé/i
      })
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Tableau de bord')
    ).not.toBeInTheDocument()
  })

  it('autorise un administrateur', () => {
    useAuth.mockReturnValue({
      user: {
        id: 'a1',
        role: 'admin'
      },
      loading: false
    })

    renderPage()

    expect(
      screen.getByText('Tableau de bord')
    ).toBeInTheDocument()
  })

  it('redirige un visiteur vers la connexion', () => {
    useAuth.mockReturnValue({
      user: null,
      loading: false
    })

    renderPage()

    expect(
      screen.getByText('Connexion')
    ).toBeInTheDocument()
  })

})