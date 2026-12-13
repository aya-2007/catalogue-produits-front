import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { createOrder } from '../services/api'

export default function Cart() {
  const {
    cart,
    removeFromCart,
    changeQuantity,
    clearCart,
    totalPrice
  } = useCart()

  const { user } = useAuth()
  const navigate = useNavigate()

  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)
  const [sending, setSending] = useState(false)

  async function validerCommande() {
    if (!user) {
      return navigate('/login', {
        state: { from: '/panier' }
      })
    }

    setError('')
    setSending(true)

    try {
      const order = await createOrder(
        cart.map((i) => ({
          productId: i.id,
          quantity: i.quantity
        }))
      )

      clearCart()
      setSuccess(order)

    } catch (err) {
      if (err.status === 401) {
        return navigate('/login', {
          state: { from: '/panier' }
        })
      }

      setError(err.message)

    } finally {
      setSending(false)
    }
  }

  if (success) {
    return (
      <main className="page">
        <h1>Commande enregistrée</h1>

        <p className="success">
          Merci ! Total : {success.total.toFixed(2)} €
        </p>

        <Link className="button" to="/commandes">
          Voir mes commandes
        </Link>
      </main>
    )
  }

  return (
    <main className="page">

      <h1>Panier</h1>

      {error && <p className="error">{error}</p>}

      {cart.length === 0 ? (
        <p>Votre panier est vide.</p>
      ) : (
        <>
          <div className="cart-list">

            {cart.map((item) => (
              <article className="cart-item" key={item.id}>

                <img src={item.thumbnail} alt="" />

                <h3>{item.title}</h3>

                <input
                  aria-label={`Quantité de ${item.title}`}
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(event) =>
                    changeQuantity(
                      item.id,
                      Number(event.target.value)
                    )
                  }
                />

                <strong>
                  {(item.price * item.quantity).toFixed(2)} €
                </strong>

                <button
                  className="remove"
                  onClick={() => removeFromCart(item.id)}
                >
                  Supprimer
                </button>

              </article>
            ))}

          </div>

          <p className="total">
            Total : {totalPrice.toFixed(2)} €
          </p>

          <button
            className="button"
            onClick={validerCommande}
            disabled={sending}
          >
            {sending
              ? 'Envoi...'
              : user
                ? 'Valider la commande'
                : 'Se connecter pour commander'}
          </button>

        </>
      )}
    </main>
  )
}