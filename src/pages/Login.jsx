import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  async function submit(event) {
    event.preventDefault()
    setError('')

    try {
      const user = await login(email, password)

      navigate(
        location.state?.from ||
        (user.role === 'admin' ? '/admin' : '/produits'),
        { replace: true }
      )
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="login-page">
      <form className="login-form" onSubmit={submit}>
        <p className="eyebrow">Mon compte</p>
        <h1>Connexion</h1>

        {error && <p className="error">{error}</p>}

        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>

        <label>
          Mot de passe
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        <button className="button" type="submit">
          Se connecter
        </button>

        <p className="login-help">
          Pas de compte ? <Link to="/register">Inscrivez-vous</Link>
        </p>
      </form>
    </main>
  )
}