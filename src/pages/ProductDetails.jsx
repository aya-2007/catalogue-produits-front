import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProduct } from '../services/api'
import { useCart } from '../context/CartContext'

export default function ProductDetails() {
  const { id } = useParams()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const { addToCart } = useCart()

  useEffect(() => {
    async function loadProduct() {
      try {
        setProduct(await getProduct(id))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [id])

  if (loading) {
    return (
      <main className="page">
        <p>Chargement...</p>
      </main>
    )
  }

  if (error) {
    return (
      <main className="page">
        <p className="error">{error}</p>
      </main>
    )
  }

  return (
    <main className="page details">

      <img
        src={product.thumbnail}
        alt={product.title}
      />

      <section>

        <p className="category">{product.category}</p>

        <h1>{product.title}</h1>

        <p>{product.description}</p>

        <p className="detail-price">
          {product.price} €
        </p>

        <p>Note : {product.rating} / 5</p>

        <p>
          {product.stock > 0
            ? `En stock : ${product.stock}`
            : 'Rupture de stock'}
        </p>

        <button
          className="button"
          disabled={product.stock <= 0}
          onClick={() => addToCart(product)}
        >
          Ajouter au panier
        </button>

        <Link className="back-link" to="/produits">
          Retour au catalogue
        </Link>

      </section>
    </main>
  )
}