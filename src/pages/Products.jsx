import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { getProducts, getCategories } from '../services/api'

export default function Products() {
  const [result, setResult] = useState({
    data: [],
    page: 1,
    total: 0,
    pages: 1
  })

  const [categories, setCategories] = useState([])
  const [page, setPage] = useState(1)
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('')
  const [search, setSearch] = useState('')
  const [q, setQ] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  // Délai avant de lancer la recherche
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    let cancelled = false

    setLoading(true)

    getProducts({
      page,
      limit: 12,
      category,
      q,
      sort
    })
      .then((data) => {
        if (!cancelled) {
          setResult(data)
          setError('')
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, category, q, sort])

  return (
    <main className="page">
      <h1>Produits</h1>

      <div className="filters">

        <input
          type="search"
          placeholder="Rechercher un produit..."
          aria-label="Rechercher"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          aria-label="Catégorie"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value)
            setPage(1)
          }}
        >
          <option value="">Toutes les catégories</option>

          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>

        <select
          aria-label="Tri"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value)
            setPage(1)
          }}
        >
          <option value="">Plus récents</option>
          <option value="price">Prix croissant</option>
          <option value="-price">Prix décroissant</option>
          <option value="rating">Mieux notés</option>
        </select>

      </div>

      {error && <p className="error">{error}</p>}

      {loading && <p>Chargement des produits...</p>}

      {!loading && !error && result.data.length === 0 && (
        <p>Aucun produit trouvé.</p>
      )}

      <div className="product-grid">
        {result.data.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {result.pages > 1 && (
        <div className="pagination">

          <button
            className="button secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Précédent
          </button>

          <span>
            Page {result.page} / {result.pages}
            ({result.total} produits)
          </span>

          <button
            className="button secondary"
            disabled={page >= result.pages}
            onClick={() => setPage(page + 1)}
          >
            Suivant
          </button>

        </div>
      )}
    </main>
  )
}