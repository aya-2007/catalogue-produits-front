import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  getProducts,
  createOrder,
  setToken,
  clearToken,
  login
} from '../services/api'

const jsonResponse = (status, body) =>
  Promise.resolve({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body)
  })

describe('services/api', () => {

  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('construit la requête de liste avec pagination, recherche et tri', async () => {

    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockReturnValue(jsonResponse(200, {
        data: [],
        page: 2,
        total: 0,
        pages: 1
      }))

    await getProducts({
      page: 2,
      limit: 12,
      category: 'phones',
      q: 'iphone',
      sort: 'price'
    })

    const url = fetchMock.mock.calls[0][0]

    expect(url).toContain('/products?')
    expect(url).toContain('page=2')
    expect(url).toContain('category=phones')
    expect(url).toContain('q=iphone')
    expect(url).toContain('sort=price')
  })

  it('ajoute automatiquement l’en-tête Authorization', async () => {

    setToken('abc')

    const fetchMock = vi.spyOn(globalThis, 'fetch')
      .mockReturnValue(jsonResponse(201, { id: '1' }))

    await createOrder([
      { productId: '1', quantity: 2 }
    ])

    expect(
      fetchMock.mock.calls[0][1].headers.Authorization
    ).toBe('Bearer abc')
  })

  it('401 avec jeton : supprime le jeton et émet auth:unauthorized', async () => {

    setToken('expire')

    const listener = vi.fn()

    window.addEventListener('auth:unauthorized', listener)

    vi.spyOn(globalThis, 'fetch')
      .mockReturnValue(jsonResponse(401, {
        message: 'Jeton expiré'
      }))

    await expect(createOrder([]))
      .rejects.toMatchObject({ status: 401 })

    expect(localStorage.getItem('token')).toBeNull()

    expect(listener).toHaveBeenCalled()

    window.removeEventListener('auth:unauthorized', listener)
  })

  it('401 au login : pas de déconnexion automatique', async () => {

    const listener = vi.fn()

    window.addEventListener('auth:unauthorized', listener)

    vi.spyOn(globalThis, 'fetch')
      .mockReturnValue(jsonResponse(401, {
        message: 'Email ou mot de passe incorrect'
      }))

    await expect(login('a@b.c', 'x'))
      .rejects.toThrow('Email ou mot de passe incorrect')

    expect(listener).not.toHaveBeenCalled()

    window.removeEventListener('auth:unauthorized', listener)
  })

  it('403 : message d’accès refusé, 400 : liste des erreurs', async () => {

    const fetchMock = vi.spyOn(globalThis, 'fetch')

    fetchMock.mockReturnValueOnce(
      jsonResponse(403, { message: 'x' })
    )

    await expect(createOrder([]))
      .rejects.toThrow(/Accès refusé/)

    fetchMock.mockReturnValueOnce(
      jsonResponse(400, {
        errors: [
          { message: 'Prix invalide' },
          { message: 'Titre requis' }
        ]
      })
    )

    await expect(createOrder([]))
      .rejects.toThrow('Prix invalide · Titre requis')

    clearToken()
  })
})