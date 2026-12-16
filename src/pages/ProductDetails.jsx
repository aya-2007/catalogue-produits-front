import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import FavoriteButton from '../components/FavoriteButton'

import {
  getProduct,
  getReviews,
  createReview
} from '../services/api'

import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function ProductDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { addToCart } = useCart()
  const { user } = useAuth()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [reviews, setReviews] = useState([])
  const [nextCursor, setNextCursor] = useState(null)

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [success, setSuccess] = useState('')
  const [sending, setSending] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')
      setReviewError('')
      setSuccess('')
      setReviews([])
      setNextCursor(null)

      try {
        const [productData, reviewData] =
          await Promise.all([
            getProduct(id),
            getReviews(id)
          ])

        if (!active) return

        setProduct(productData)
        setReviews(reviewData.data)
        setNextCursor(reviewData.nextCursor)

      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [id])

  async function loadMore() {
    if (!nextCursor || loadingMore) return

    setLoadingMore(true)
    setReviewError('')

    try {
      const result = await getReviews(id, nextCursor)

      setReviews(previous => [
        ...previous,
        ...result.data
      ])

      setNextCursor(result.nextCursor)

    } catch (err) {
      setReviewError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  async function handleReview(e) {
    e.preventDefault()

    setReviewError('')
    setSuccess('')

    if (!user) {
      navigate('/login')
      return
    }

    setSending(true)

    try {
      await createReview(id, {
        rating: Number(rating),
        comment
      })

      setComment('')
      setRating(5)
      setSuccess('Votre avis a été publié.')

      const [productData, reviewData] =
        await Promise.all([
          getProduct(id),
          getReviews(id)
        ])

      setProduct(productData)
      setReviews(reviewData.data)
      setNextCursor(reviewData.nextCursor)

    } catch (err) {
      if (err.status === 409) {
        setReviewError(
          'Vous avez déjà noté ce produit.'
        )
      } else if (err.status === 401) {
        navigate('/login')
      } else {
        setReviewError(err.message)
      }
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <main className="page">
        <p>Chargement...</p>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="page">
        <p className="error">
          {error || 'Produit introuvable'}
        </p>
      </main>
    )
  }

  return (
    <main className="page">

      <div className="details">

        <img
          src={product.thumbnail}
          alt={product.title}
        />

        <section>

          <p className="category">
            {product.category}
          </p>

          <h1>{product.title}</h1>

          <p>{product.description}</p>

          <p className="detail-price">
            {product.price} €
          </p>

          <p className="rating-summary">
            ⭐ {Number(product.rating || 0).toFixed(1)}
            {' / 5 '}
            ({product.ratingCount || 0} avis)
          </p>

          <p>
            {product.stock > 0
              ? `En stock : ${product.stock}`
              : 'Rupture de stock'}
          </p>

          <div className="detail-actions">

  <button
    className="button"
    disabled={product.stock <= 0}
    onClick={() => addToCart(product)}
  >
    Ajouter au panier
  </button>

  <FavoriteButton product={product} />

</div>

          <Link className="back-link" to="/produits">
            Retour au catalogue
          </Link>

        </section>
      </div>

      <section className="reviews-section">

        <h2>Avis des clients</h2>

        {reviews.length === 0 && (
          <p>Aucun avis pour ce produit.</p>
        )}

        {reviews.map(review => (
          <article
            className="review-card"
            key={review.id || review._id}
          >
            <strong>
              {review.user?.nom || 'Utilisateur'}
            </strong>

            <p className="review-stars">
              {'★'.repeat(review.rating)}
              {'☆'.repeat(5 - review.rating)}
              {' '} {review.rating}/5
            </p>

            <small>
              {new Date(
                review.createdAt
              ).toLocaleDateString('fr-FR')}
            </small>

            <p>{review.comment}</p>
          </article>
        ))}

        {nextCursor && (
          <button
            className="button"
            onClick={loadMore}
            disabled={loadingMore}
          >
            {loadingMore
              ? 'Chargement...'
              : 'Charger plus'}
          </button>
        )}

        <h2>Donner votre avis</h2>

        {reviewError && (
          <p className="error">{reviewError}</p>
        )}

        {success && (
          <p className="review-success">{success}</p>
        )}

        {user ? (
          <form
            className="review-form"
            onSubmit={handleReview}
          >

            <label htmlFor="rating">Votre note</label>

            <select
              id="rating"
              value={rating}
              onChange={e => setRating(e.target.value)}
            >
              <option value="5">5 - Excellent</option>
              <option value="4">4 - Très bien</option>
              <option value="3">3 - Bien</option>
              <option value="2">2 - Moyen</option>
              <option value="1">1 - Mauvais</option>
            </select>

            <label htmlFor="comment">
              Commentaire
            </label>

            <textarea
              id="comment"
              value={comment}
              maxLength={500}
              onChange={e => setComment(e.target.value)}
              placeholder="Votre avis sur ce produit..."
            />

            <small>{comment.length}/500</small>

            <button
              className="button"
              disabled={sending}
              type="submit"
            >
              {sending
                ? 'Publication...'
                : 'Publier mon avis'}
            </button>

          </form>
        ) : (
          <p>
            <Link to="/login">Connectez-vous</Link>
            {' pour publier un avis.'}
          </p>
        )}

      </section>

    </main>
  )
}