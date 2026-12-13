const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1'
const TOKEN_KEY = 'token'

export class ApiError extends Error {
  constructor(status, message, errors = []) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

// Message clair selon le code HTTP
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

async function request(path, { method = 'GET', body, auth = true } = {}) {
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
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Impossible de joindre le serveur.')
  }

  if (response.status === 204) return null

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    // Session expirée : déconnexion automatique
    if (response.status === 401 && auth && token) {
      clearToken()
      window.dispatchEvent(new Event('auth:unauthorized'))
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

export const getMe = () => request('/auth/me')

// ---- Produits

export function getProducts({
  page = 1,
  limit = 12,
  category = '',
  q = '',
  sort = ''
} = {}) {
  const params = new URLSearchParams({ page, limit })

  if (category) params.set('category', category)
  if (q) params.set('q', q)
  if (sort) params.set('sort', sort)

  return request(`/products?${params}`, { auth: false })
}

export const getProduct = (id) =>
  request(`/products/${id}`, { auth: false })

export async function getCategories() {
  return (await request('/products/categories', {
    auth: false
  })).data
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