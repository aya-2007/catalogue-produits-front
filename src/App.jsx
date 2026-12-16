import { lazy, Suspense } from 'react'
import {
  BrowserRouter,
  Routes,
  Route
} from 'react-router-dom'

import Navbar from './components/Navbar'
import ErrorBoundary from './components/ErrorBoundary'
import ProtectedRoute from './components/ProtectedRoute'

const AdminStats = lazy(() => import('./pages/AdminStats'))
const Home = lazy(() => import('./pages/Home'))
const Products = lazy(() => import('./pages/Products'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const Cart = lazy(() => import('./pages/Cart'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const Orders = lazy(() => import('./pages/Orders'))
const Admin = lazy(() => import('./pages/Admin'))
const Favorites = lazy(() => import('./pages/Favorites'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>

        <Navbar />

        <Suspense
          fallback={
            <main className="page">
              <p>Chargement...</p>
            </main>
          }
        >

          <Routes>

            <Route path="/" element={<Home />} />

            <Route
              path="/produits"
              element={<Products />}
            />

            <Route
              path="/produits/:id"
              element={<ProductDetails />}
            />

            <Route
              path="/panier"
              element={<Cart />}
            />

            <Route
              path="/login"
              element={<Login />}
            />

            <Route
              path="/register"
              element={<Register />}
            />

            <Route
              path="/favoris"
              element={
                <ProtectedRoute>
                  <Favorites />
                </ProtectedRoute>
              }
            />

            <Route
              path="/commandes"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <Admin />
                </ProtectedRoute>
              }
            />

            <Route
  path="/admin/stats"
  element={
    <ProtectedRoute role="admin">
      <AdminStats />
    </ProtectedRoute>
  }
/>
            <Route
              path="*"
              element={<NotFound />}
            />

          </Routes>

        </Suspense>

      </BrowserRouter>
    </ErrorBoundary>
  )
}