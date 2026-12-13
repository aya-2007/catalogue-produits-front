import { Link } from 'react-router-dom'

export default function Home() {
  return (
    <main className="home">
      <section className="home-content">
        <p className="eyebrow">Nouvelle collection</p>
        <h1>Des produits utiles pour votre quotidien</h1>
        <p className="home-description">
          Découvrez une sélection moderne de produits, comparez leurs prix
          et composez facilement votre panier.
        </p>
        <div className="home-actions">
          <Link className="button home-button" to="/produits">Découvrir le catalogue</Link>
          <Link className="button secondary" to="/panier">Voir mon panier</Link>
        </div>
      </section>

      <section className="home-showcase" aria-label="Présentation du catalogue">
        <div className="showcase-circle"><span>NEW</span></div>
        <article className="showcase-card card-one">
          <span>Large choix</span>
          <strong>+100 produits</strong>
        </article>
        <article className="showcase-card card-two">
          <span>Livraison</span>
          <strong>Simple & rapide</strong>
        </article>
      </section>
    </main>
  )
}
