import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({
    nom: '',
    email: '',
    password: ''
  })

  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const change = (e) =>
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })

  async function submit(event) {
    event.preventDefault()
    setError('')

    try {
      await register(form.nom, form.email, form.password)
      navigate('/produits', { replace: true })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="login-page">
      <form className="login-form" onSubmit={submit}>

        <p className="eyebrow">Nouveau client</p>
        <h1>Inscription</h1>

        {error && <p className="error">{error}</p>}

        <label>
          Nom
          <input
            name="nom"
            value={form.nom}
            onChange={change}
            required
          />
        </label>

        <label>
          Email
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={change}
            required
          />
        </label>

        <label>
          Mot de passe (8 caractères minimum)
          <input
            name="password"
            type="password"
            minLength={8}
            value={form.password}
            onChange={change}
            required
          />
        </label>

        <button className="button" type="submit">
          Créer mon compte
        </button>

        <p className="login-help">
          Déjà inscrit ? <Link to="/login">Connexion</Link>
        </p>

      </form>
    </main>
  )
}