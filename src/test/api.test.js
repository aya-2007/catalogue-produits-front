import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from '../services/api'

function mockResponse(status, data) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => data
  }
}

beforeEach(() => {
  vi.restoreAllMocks()
  api.clearToken()
  localStorage.clear()
  globalThis.fetch = vi.fn()
})

describe('Service API', () => {

  it('Envoie les parametres de pagination et recherche', async () => {
    fetch.mockResolvedValue(
      mockResponse(200, { data: [] })
    )

    await api.getProducts({
      page: 2,
      limit: 12,
      q: 'phone'
    })

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('page=2&limit=12&q=phone'),
      expect.any(Object)
    )
  })

  it('Envoie le token Bearer et autorise les cookies', async () => {
    api.setToken('abc')

    fetch.mockResolvedValue(
      mockResponse(200, { user: {} })
    )

    await api.getMe()

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/me'),
      expect.objectContaining({
        credentials: 'include',
        headers: {
          Authorization: 'Bearer abc'
        }
      })
    )

    expect(localStorage.getItem('token')).toBeNull()
  })

  it('Renouvelle automatiquement un token expire', async () => {
    api.setToken('ancien-token')

    fetch
      .mockResolvedValueOnce(
        mockResponse(401, { message: 'Token expire' })
      )
      .mockResolvedValueOnce(
        mockResponse(200, {
          token: 'nouveau-token',
          user: { nom: 'Ali' }
        })
      )
      .mockResolvedValueOnce(
        mockResponse(200, {
          user: { nom: 'Ali' }
        })
      )

    const result = await api.getMe()

    expect(result.user.nom).toBe('Ali')
    expect(api.getToken()).toBe('nouveau-token')
    expect(fetch).toHaveBeenCalledTimes(3)

    expect(fetch).toHaveBeenNthCalledWith(
      2,
      expect.stringContaining('/auth/refresh'),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include'
      })
    )
  })

  it('Supprime la session si le refresh echoue', async () => {
    api.setToken('token-expire')

    const listener = vi.fn()

    window.addEventListener(
      'auth:unauthorized',
      listener
    )

    fetch
      .mockResolvedValueOnce(
        mockResponse(401, {})
      )
      .mockResolvedValueOnce(
        mockResponse(401, {
          message: 'Session invalide'
        })
      )

    try {
      await expect(api.getMe()).rejects.toMatchObject({
        status: 401
      })

      expect(api.getToken()).toBeNull()
      expect(listener).toHaveBeenCalledTimes(1)
    } finally {
      window.removeEventListener(
        'auth:unauthorized',
        listener
      )
    }
  })

  it('Ne renouvelle pas le token si le login echoue', async () => {
    fetch.mockResolvedValue(
      mockResponse(401, {
        message: 'Identifiants incorrects'
      })
    )

    await expect(
      api.login('ali@example.com', 'incorrect')
    ).rejects.toMatchObject({
      status: 401
    })

    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('Gere les erreurs 403 et 400', async () => {
    fetch.mockResolvedValueOnce(
      mockResponse(403, {})
    )

    await expect(
      api.createProduct({})
    ).rejects.toMatchObject({
      status: 403
    })

    fetch.mockResolvedValueOnce(
      mockResponse(400, {
        errors: [{ message: 'Prix invalide' }]
      })
    )

    await expect(
      api.createProduct({})
    ).rejects.toMatchObject({
      status: 400,
      message: 'Prix invalide'
    })
  })

  it('Deconnecte et supprime le token en memoire', async () => {
    api.setToken('abc')

    fetch.mockResolvedValue(
      mockResponse(200, {
        message: 'Deconnexion reussie'
      })
    )

    await api.logout()

    expect(api.getToken()).toBeNull()

    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/auth/logout'),
      expect.objectContaining({
        method: 'POST',
        credentials: 'include'
      })
    )
  })
})