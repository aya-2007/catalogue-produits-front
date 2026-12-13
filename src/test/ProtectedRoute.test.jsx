import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import ProtectedRoute from '../components/ProtectedRoute'

let mockAuth

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuth
}))

function renderAdmin() {
  return render(
    <MemoryRouter initialEntries={['/admin']}>

      <Routes>

        <Route
          path="/login"
          element={<p>Page de connexion</p>}
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <p>Zone admin</p>
            </ProtectedRoute>
          }
        />

      </Routes>

    </MemoryRouter>
  )
}

describe('ProtectedRoute', () => {

  it('redirige vers /login si non connecté', () => {

    mockAuth = {
      user: null,
      loading: false
    }

    renderAdmin()

    expect(
      screen.getByText('Page de connexion')
    ).toBeInTheDocument()
  })

  it('affiche « Accès refusé » pour un simple user', () => {

    mockAuth = {
      user: { role: 'user' },
      loading: false
    }

    renderAdmin()

    expect(
      screen.getByText('Accès refusé')
    ).toBeInTheDocument()
  })

  it('autorise un admin', () => {

    mockAuth = {
      user: { role: 'admin' },
      loading: false
    }

    renderAdmin()

    expect(
      screen.getByText('Zone admin')
    ).toBeInTheDocument()
  })
})