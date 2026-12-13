import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <main className="page">
      <h1>Erreur 404</h1>
      <p>Cette page n’existe pas.</p>
      <Link className="button" to="/">Retour à l’accueil</Link>
    </main>
  )
}
