const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'

// Access token conserve uniquement en memoire
let accessToken = null
let refreshPromise = null

// Supprimer l'ancien token stocke avant le bonus
localStorage.removeItem('token')

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

export const getToken = () => accessToken

export const setToken = (token) => {
  accessToken = token
}

export const clearToken = () => {
  accessToken = null
}

// Messages selon le code HTTP
function messageFor(status, data) {
  if (status === 400) {
    const details = (data?.errors || [])
      .map((e) => e.message)
      .join(' · ')

    return details || data?.message || 'Données invalides.'
  }

  if (status === 401)
    return data?.message || 'Session expirée, veuillez vous reconnecter.'

  if (status === 403)
    return 'Accès refusé : vous n’avez pas les droits nécessaires.'

  if (status === 404)
    return data?.message || 'Ressource introuvable.'

  if (status === 409)
    return data?.message || 'Cette ressource existe déjà.'

  return data?.message || 'Erreur du serveur, réessayez plus tard.'
}

// Renouvellement automatique du token
export async function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const data = await request('/auth/refresh', {
        method: 'POST',
        auth: false
      })

      setToken(data.token)

      return data
    })().finally(() => {
      refreshPromise = null
    })
  }

  return refreshPromise
}

// Fonction principale des requetes API
async function request(
  path,
  {
    method = 'GET',
    body,
    auth = true,
    retry = true
  } = {}
) {
  const headers = {}

  if (body !== undefined)
    headers['Content-Type'] = 'application/json'

  const token = getToken()

  if (auth && token)
    headers.Authorization = `Bearer ${token}`

  let response

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,

      // Autoriser les cookies HttpOnly
      credentials: 'include',

      body: body !== undefined
        ? JSON.stringify(body)
        : undefined
    })
  } catch {
    throw new ApiError(
      0,
      'Impossible de joindre le serveur.'
    )
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => null)

  // Si le token a expire, essayer de le renouveler
  if (response.status === 401 && auth && retry) {
    try {
      // Eviter un renouvellement inutile si une autre
      // requete a deja obtenu un nouveau token
      if (!getToken() || getToken() === token) {
        await refreshSession()
      }
    } catch (err) {
      if (err.status === 401) {
        clearToken()

        window.dispatchEvent(
          new Event('auth:unauthorized')
        )
      }

      throw err
    }

    // Relancer la requete une seule fois
    return request(path, {
      method,
      body,
      auth,
      retry: false
    })
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearToken()

      window.dispatchEvent(
        new Event('auth:unauthorized')
      )
    }

    throw new ApiError(
      response.status,
      messageFor(response.status, data),
      data?.errors
    )
  }

  return data
}

// ---- Authentification

export const login = (email, password) =>
  request('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false
  })

export const register = (nom, email, password) =>
  request('/auth/register', {
    method: 'POST',
    body: { nom, email, password },
    auth: false
  })

export const getMe = () =>
  request('/auth/me')

export async function logout() {
  // Attendre un renouvellement deja en cours
  if (refreshPromise) {
    await refreshPromise.catch(() => {})
  }

  try {
    return await request('/auth/logout', {
      method: 'POST',
      auth: false
    })
  } finally {
    clearToken()
  }
}

// ---- Produits

export function getProducts({
  page = 1,
  limit = 12,
  category = '',
  q = '',
  sort = '',
  minPrice = '',
  maxPrice = '',
  inStock = false
} = {}) {
  const params = new URLSearchParams({
    page,
    limit
  })

  if (category) params.set('category', category)
  if (q) params.set('q', q)
  if (sort) params.set('sort', sort)

  if (minPrice !== '')
    params.set('minPrice', minPrice)

  if (maxPrice !== '')
    params.set('maxPrice', maxPrice)

  if (inStock)
    params.set('inStock', 'true')

  return request(`/products?${params}`, {
    auth: false
  })
}

export const getProduct = (id) =>
  request(`/products/${id}`, {
    auth: false
  })

export async function getCategories() {
  return (
    await request('/products/categories', {
      auth: false
    })
  ).data
}

export const createProduct = (product) =>
  request('/products', {
    method: 'POST',
    body: product
  })

export const updateProduct = (id, product) =>
  request(`/products/${id}`, {
    method: 'PUT',
    body: product
  })

export const deleteProduct = (id) =>
  request(`/products/${id}`, {
    method: 'DELETE'
  })

// ---- Commandes

export const createOrder = (items) =>
  request('/orders', {
    method: 'POST',
    body: { items }
  })

export async function getOrders() {
  return (await request('/orders')).data
}
// ---- Avis

export function getReviews(id, cursor = null) {
  const params = new URLSearchParams({
    limit: 10
  })

  if (cursor) params.set('cursor', cursor)

  return request(`/products/${id}/reviews?${params}`, {
    auth: false
  })
}

export const createReview = (id, review) =>
  request(`/products/${id}/reviews`, {
    method: 'POST',
    body: review
  })

export const deleteReview = (id) =>
  request(`/reviews/${id}`, {
    method: 'DELETE'
  })

// ---- Favoris

export async function getFavorites() {
  return (await request('/users/me/favorites')).data
}

export const addFavorite = (productId) =>
  request(`/users/me/favorites/${productId}`, {
    method: 'POST'
  })

export const removeFavorite = (productId) =>
  request(`/users/me/favorites/${productId}`, {
    method: 'DELETE'
  })

// ---- Statistiques

export const getTopCustomers = () =>
  request('/stats/top-customers')

export const getSalesByCategory = () =>
  request('/stats/sales-by-category')

export const getMonthlyRevenue = () =>
  request('/stats/monthly-revenue')