import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../services/api'

const emptyForm = {
  title: '',
  category: '',
  price: '',
  stock: '',
  description: '',
  thumbnail: ''
}

export default function Admin() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [products, setProducts] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = useCallback(async (targetPage) => {
    setLoading(true)

    try {
      const result = await getProducts({
        page: targetPage,
        limit: 10
      })

      setProducts(result.data)
      setPages(result.pages)
      setPage(result.page)

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProducts(1)
  }, [loadProducts])

  async function deconnecter() {
  const success = await logout()

  if (success) {
    navigate('/login')
  }
}

  function changerChamp(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    })
  }

  async function enregistrer(event) {
    event.preventDefault()
    setError('')

    const product = {
      ...form,
      price: Number(form.price),
      stock: form.stock === '' ? 0 : Number(form.stock)
    }

    try {
      if (editingId) {
        await updateProduct(editingId, product)
      } else {
        await createProduct(product)
      }

      setForm(emptyForm)
      setEditingId(null)

      await loadProducts(editingId ? page : 1)

    } catch (err) {
      setError(err.message)
    }
  }

  function modifier(product) {
    setEditingId(product.id)

    setForm({
      title: product.title,
      category: product.category,
      price: String(product.price),
      stock: String(product.stock ?? 0),
      description: product.description || '',
      thumbnail: product.thumbnail || ''
    })
  }

  function annulerModification() {
    setEditingId(null)
    setForm(emptyForm)
  }

  async function supprimer(id) {
    setError('')

    try {
      await deleteProduct(id)

      await loadProducts(
        products.length === 1 && page > 1
          ? page - 1
          : page
      )

    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="page">

      <div className="admin-header">
        <div>
          <h1>Administration</h1>
          <p>Bienvenue {user?.nom}</p>
        </div>

        <button className="button" onClick={deconnecter}>
          Déconnexion
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <form className="admin-form" onSubmit={enregistrer}>

        <h2>
          {editingId ? 'Modifier un produit' : 'Ajouter un produit'}
        </h2>

        <input
          name="title"
          placeholder="Nom du produit"
          value={form.title}
          onChange={changerChamp}
          required
        />

        <input
          name="category"
          placeholder="Catégorie"
          value={form.category}
          onChange={changerChamp}
          required
        />

        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Prix"
          value={form.price}
          onChange={changerChamp}
          required
        />

        <input
          name="stock"
          type="number"
          min="0"
          step="1"
          placeholder="Stock"
          value={form.stock}
          onChange={changerChamp}
        />

        <input
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={changerChamp}
        />

        <input
          name="thumbnail"
          placeholder="URL de l’image"
          value={form.thumbnail}
          onChange={changerChamp}
        />

        <div className="admin-form-actions">

          <button className="button" type="submit">
            {editingId ? 'Modifier' : 'Ajouter'}
          </button>

          {editingId && (
            <button
              className="button secondary"
              type="button"
              onClick={annulerModification}
            >
              Annuler
            </button>
          )}

        </div>
      </form>

      {loading && <p>Chargement des produits...</p>}

      {!loading && (
        <section className="admin-products">

          <h2>Liste des produits</h2>

          <div className="admin-table">

            {products.map((product) => (
              <article className="admin-product" key={product.id}>

                {product.thumbnail && (
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                  />
                )}

                <div>
                  <strong>{product.title}</strong>
                  <p>
                    {product.category} — {product.price} €
                    — stock : {product.stock}
                  </p>
                </div>

                <div className="admin-product-actions">

                  <button
                    className="edit-button"
                    onClick={() => modifier(product)}
                  >
                    Modifier
                  </button>

                  <button
                    className="remove"
                    onClick={() => supprimer(product.id)}
                  >
                    Supprimer
                  </button>

                </div>
              </article>
            ))}

          </div>

          {pages > 1 && (
            <div className="pagination">

              <button
                className="button secondary"
                disabled={page <= 1}
                onClick={() => loadProducts(page - 1)}
              >
                Précédent
              </button>

              <span>Page {page} / {pages}</span>

              <button
                className="button secondary"
                disabled={page >= pages}
                onClick={() => loadProducts(page + 1)}
              >
                Suivant
              </button>

            </div>
          )}

        </section>
      )}

    </main>
  )
}