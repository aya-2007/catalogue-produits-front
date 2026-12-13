import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()

  return (
    <article className="product-card">
      <img src={product.thumbnail} alt={product.title} />
      <h3>{product.title}</h3>
      <p className="category">{product.category}</p>
      <p className="price">{product.price} €</p>
      <div className="card-actions">
        <Link className="button secondary" to={`/produits/${product.id}`}>Détails</Link>
        <button className="button" onClick={() => addToCart(product)}>Ajouter</button>
      </div>
    </article>
  )
}
