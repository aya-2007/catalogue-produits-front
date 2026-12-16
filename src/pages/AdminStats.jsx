import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import {
  getTopCustomers,
  getSalesByCategory,
  getMonthlyRevenue
} from '../services/api'

const money = value =>
  Number(value || 0).toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  })

function extractData(result) {
  return Array.isArray(result)
    ? result
    : result.data || []
}

export default function AdminStats() {
  const [customers, setCustomers] = useState([])
  const [categories, setCategories] = useState([])
  const [monthly, setMonthly] = useState([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadStats() {
      try {
        const [clients, sales, revenue] =
          await Promise.all([
            getTopCustomers(),
            getSalesByCategory(),
            getMonthlyRevenue()
          ])

        if (!active) return

        setCustomers(extractData(clients))
        setCategories(extractData(sales))
        setMonthly(extractData(revenue))

      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }

    loadStats()

    return () => {
      active = false
    }
  }, [])

  const totalRevenue = monthly.reduce(
    (sum, item) => sum + Number(item.revenue || 0),
    0
  )

  const totalOrders = monthly.reduce(
    (sum, item) => sum + Number(item.orderCount || 0),
    0
  )

  if (loading) {
    return (
      <main className="page">
        <p>Chargement des statistiques...</p>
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
    <main className="page stats-page">

      <header className="admin-header">

        <div>
          <p className="category">
            Espace administrateur
          </p>

          <h1>Tableau de bord</h1>

          <p>
            Analyse des ventes et performances
            du catalogue.
          </p>
        </div>

        <Link
          className="button secondary"
          to="/admin"
        >
          Retour à l'administration
        </Link>

      </header>

      <div className="admin-cards">

        <article>
          <span>Chiffre d'affaires</span>
          <strong>{money(totalRevenue)}</strong>
          <p>Commandes payées et expédiées</p>
        </article>

        <article>
          <span>Commandes</span>
          <strong>{totalOrders}</strong>
          <p>Commandes payées et expédiées</p>
        </article>

        <article>
          <span>Meilleurs clients</span>
          <strong>{customers.length}</strong>
          <p>Classement par montant dépensé</p>
        </article>

      </div>

      <div className="stats-grid">

        <section className="stats-card">

          <h2>Chiffre d'affaires mensuel</h2>

          <p className="stats-description">
            Évolution des ventes par mois.
          </p>

          <div className="chart-container">

            <ResponsiveContainer
              width="100%"
              height={320}
            >
              <BarChart data={monthly}>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />

                <XAxis dataKey="month" />

                <YAxis />

                <Tooltip
                  formatter={value => [
                    money(value),
                    'Chiffre d’affaires'
                  ]}
                />

                <Bar
                  dataKey="revenue"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                />

              </BarChart>
            </ResponsiveContainer>

          </div>

        </section>

        <section className="stats-card">

          <h2>Ventes par catégorie</h2>

          <p className="stats-description">
            Répartition du chiffre d'affaires.
          </p>

          <div className="chart-container">

            <ResponsiveContainer
              width="100%"
              height={320}
            >
              <BarChart
                data={categories}
                layout="vertical"
                margin={{ left: 25, right: 20 }}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                />

                <XAxis type="number" />

                <YAxis
                  type="category"
                  dataKey="category"
                  width={100}
                />

                <Tooltip
                  formatter={value => [
                    money(value),
                    'Ventes'
                  ]}
                />

                <Bar
                  dataKey="revenue"
                  fill="#0d9488"
                  radius={[0, 6, 6, 0]}
                />

              </BarChart>
            </ResponsiveContainer>

          </div>

        </section>

        <section className="stats-card">

          <h2>Top 5 des meilleurs clients</h2>

          <p className="stats-description">
            Clients classés selon leurs dépenses.
          </p>

          <table className="stats-table">

            <thead>
              <tr>
                <th>Rang</th>
                <th>Client</th>
                <th>Email</th>
                <th>Commandes</th>
                <th>Total dépensé</th>
              </tr>
            </thead>

            <tbody>

              {customers.map((client, index) => (
                <tr key={client.userId || index}>

                  <td>
                    <span className="rank-number">
                      {index + 1}
                    </span>
                  </td>

                  <td>{client.nom}</td>

                  <td>{client.email}</td>

                  <td>{client.orderCount}</td>

                  <td>
                    <strong>
                      {money(client.totalSpent)}
                    </strong>
                  </td>

                </tr>
              ))}

            </tbody>

          </table>

          {customers.length === 0 && (
            <p>Aucun client trouvé.</p>
          )}

        </section>

      </div>

    </main>
  )
}