import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getOrders } from '../services/api'

const STATUS = {
  pending: 'En attente',
  paid: 'Payée',
  shipped: 'Expédiée'
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const navigate = useNavigate()

  useEffect(() => {
    getOrders()
      .then(setOrders)
      .catch((err) =>
        err.status === 401
          ? navigate('/login')
          : setError(err.message)
      )
      .finally(() => setLoading(false))
  }, [navigate])

  if (loading) {
    return (
      <main className="page">
        <p>Chargement...</p>
      </main>
    )
  }

  return (
    <main className="page">

      <h1>Mes commandes</h1>

      {error && <p className="error">{error}</p>}

      {!error && orders.length === 0 && (
        <p>Vous n’avez pas encore passé de commande.</p>
      )}

      <div className="orders">

        {orders.map((order) => (
          <article className="order" key={order.id}>

            <header>

              <strong>
                Commande du {
                  new Date(order.createdAt)
                    .toLocaleDateString('fr-FR')
                }
              </strong>

              <span className="badge">
                {STATUS[order.status] || order.status}
              </span>

            </header>

            <ul>
              {order.items.map((item) => (
                <li key={item.product}>
                  {item.quantity} × {item.title}
                  — {item.price.toFixed(2)} €
                </li>
              ))}
            </ul>

            <p className="total">
              Total : {order.total.toFixed(2)} €
            </p>

          </article>
        ))}

      </div>
    </main>
  )
}