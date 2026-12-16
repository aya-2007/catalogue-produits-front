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

  // Nouveaux filtres
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [inStock, setInStock] = useState(false)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {})
  }, [])

  // Recherche avec debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim())
      setPage(1)
    }, 350)

    return () => clearTimeout(timer)
  }, [search])

  // Chargement des produits
  useEffect(() => {
    let cancelled = false

    // Validation des prix
    if (
      (minPrice !== '' && Number(minPrice) < 0) ||
      (maxPrice !== '' && Number(maxPrice) < 0)
    ) {
      setError('Les prix doivent être positifs ou nuls.')
      setLoading(false)
      return
    }

    if (
      minPrice !== '' &&
      maxPrice !== '' &&
      Number(minPrice) > Number(maxPrice)
    ) {
      setError(
        'Le prix minimum doit être inférieur ou égal au prix maximum.'
      )
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    getProducts({
      page,
      limit: 12,
      category,
      q,
      sort,
      minPrice,
      maxPrice,
      inStock
    })
      .then(data => {
        if (!cancelled) {
          setResult(data)
          setError('')
        }
      })
      .catch(err => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [
    page,
    category,
    q,
    sort,
    minPrice,
    maxPrice,
    inStock
  ])

  // Réinitialisation des filtres
  function resetFilters() {
    setSearch('')
    setQ('')
    setCategory('')
    setSort('')
    setMinPrice('')
    setMaxPrice('')
    setInStock(false)
    setPage(1)
  }

  return (
    <main className="page">

      <div className="catalog-header">
        <p className="category">Notre collection</p>
        <h1>Explorer les produits</h1>
        <p>
          Découvrez et trouvez les produits
          qui vous correspondent.
        </p>
      </div>

      <section className="catalog-filters">

        <div className="filters-header">
          <h2>Filtrer les produits</h2>

          <button
            type="button"
            className="reset-filters"
            onClick={resetFilters}
          >
            Réinitialiser
          </button>
        </div>

        <div className="filter-grid">

          <div className="filter-field search-field">

            <label htmlFor="search">
              Recherche
            </label>

            <input
              id="search"
              type="search"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <div className="filter-field">

            <label htmlFor="category">
              Catégorie
            </label>

            <select
              id="category"
              value={category}
              onChange={e => {
                setCategory(e.target.value)
                setPage(1)
              }}
            >
              <option value="">
                Toutes les catégories
              </option>

              {categories.map(c => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

          </div>

          <div className="filter-field">

            <label htmlFor="sort">Trier par</label>

            <select
              id="sort"
              value={sort}
              onChange={e => {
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

          <div className="filter-field">

            <label htmlFor="minPrice">
              Prix minimum (€)
            </label>

            <input
              id="minPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="0"
              value={minPrice}
              onChange={e => {
                setMinPrice(e.target.value)
                setPage(1)
              }}
            />

          </div>

          <div className="filter-field">

            <label htmlFor="maxPrice">
              Prix maximum (€)
            </label>

            <input
              id="maxPrice"
              type="number"
              min="0"
              step="0.01"
              placeholder="1000"
              value={maxPrice}
              onChange={e => {
                setMaxPrice(e.target.value)
                setPage(1)
              }}
            />

          </div>

        </div>

        <label className="stock-filter">

          <input
            type="checkbox"
            checked={inStock}
            onChange={e => {
              setInStock(e.target.checked)
              setPage(1)
            }}
          />

          En stock uniquement

        </label>

      </section>

      {error && (
        <p className="error">{error}</p>
      )}

      {loading && (
        <p>Chargement des produits...</p>
      )}

      {!loading && !error && (
        <>
          <div className="results-header">
            <strong>
              {result.total} produit(s) trouvé(s)
            </strong>
          </div>

          {result.data.length === 0 && (
            <div className="empty-favorites">

              <h2>Aucun produit trouvé</h2>

              <p>
                Essayez de modifier vos filtres.
              </p>

              <button
                className="button"
                onClick={resetFilters}
              >
                Voir tous les produits
              </button>

            </div>
          )}

          <div className="product-grid">

            {result.data.map(product => (
              <ProductCard
                key={product.id || product._id}
                product={product}
              />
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
        </>
      )}

    </main>
  )
}