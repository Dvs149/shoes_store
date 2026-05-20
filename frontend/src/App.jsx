import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { WishlistProvider } from './context/WishlistContext'
import { ProtectedRoute, AdminRoute } from './components/common/ProtectedRoute'
import Navbar from './components/common/Navbar'
import Footer from './components/common/Footer'
import AdminLayout from './components/admin/AdminLayout'

// Store pages
import HomePage from './pages/store/HomePage'
import ProductsPage from './pages/store/ProductsPage'
import ProductDetailPage from './pages/store/ProductDetailPage'
import CartPage from './pages/store/CartPage'
import CheckoutPage from './pages/store/CheckoutPage'
import LoginPage from './pages/store/LoginPage'
import RegisterPage from './pages/store/RegisterPage'
import OrdersPage from './pages/store/OrdersPage'
import OrderDetailPage from './pages/store/OrderDetailPage'
import ProfilePage from './pages/store/ProfilePage'
import AboutPage from './pages/store/AboutPage'
import CareersPage from './pages/store/CareersPage'
import ContactPage from './pages/store/ContactPage'
import BlogPage from './pages/store/BlogPage'

// Admin pages
import DashboardPage from './pages/admin/DashboardPage'
import ProductsAdminPage from './pages/admin/ProductsAdminPage'
import OrdersAdminPage from './pages/admin/OrdersAdminPage'
import CustomersAdminPage from './pages/admin/CustomersAdminPage'
import CategoriesAdminPage from './pages/admin/CategoriesAdminPage'

function StoreLayout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
        <WishlistProvider>
          <Toaster position="top-right" toastOptions={{
            style: { borderRadius: '12px', fontFamily: 'inherit', fontSize: '14px', fontWeight: '500' },
            success: { iconTheme: { primary: '#F97316', secondary: '#fff' } },
          }} />
          <Routes>
            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Store */}
            <Route path="/" element={<StoreLayout><HomePage /></StoreLayout>} />
            <Route path="/products" element={<StoreLayout><ProductsPage /></StoreLayout>} />
            <Route path="/products/:id" element={<StoreLayout><ProductDetailPage /></StoreLayout>} />
            <Route path="/cart" element={<StoreLayout><CartPage /></StoreLayout>} />
            <Route path="/checkout" element={<ProtectedRoute><StoreLayout><CheckoutPage /></StoreLayout></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><StoreLayout><OrdersPage /></StoreLayout></ProtectedRoute>} />
            <Route path="/orders/:id" element={<ProtectedRoute><StoreLayout><OrderDetailPage /></StoreLayout></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><StoreLayout><ProfilePage /></StoreLayout></ProtectedRoute>} />
            <Route path="/about" element={<StoreLayout><AboutPage /></StoreLayout>} />
            <Route path="/careers" element={<StoreLayout><CareersPage /></StoreLayout>} />
            <Route path="/contact" element={<StoreLayout><ContactPage /></StoreLayout>} />
            <Route path="/blog" element={<StoreLayout><BlogPage /></StoreLayout>} />

            {/* Admin */}
            <Route path="/admin" element={<AdminRoute><AdminLayout><DashboardPage /></AdminLayout></AdminRoute>} />
            <Route path="/admin/products" element={<AdminRoute><AdminLayout><ProductsAdminPage /></AdminLayout></AdminRoute>} />
            <Route path="/admin/orders" element={<AdminRoute><AdminLayout><OrdersAdminPage /></AdminLayout></AdminRoute>} />
            <Route path="/admin/customers" element={<AdminRoute><AdminLayout><CustomersAdminPage /></AdminLayout></AdminRoute>} />
            <Route path="/admin/categories" element={<AdminRoute><AdminLayout><CategoriesAdminPage /></AdminLayout></AdminRoute>} />
          </Routes>
        </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
