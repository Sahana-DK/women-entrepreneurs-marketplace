import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Categories from './components/Categories';
import FeaturedProducts from './components/FeaturedProducts';
import EntrepreneurSpotlight from './components/EntrepreneurSpotlight';
import ImpactBanner from './components/ImpactBanner';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import RoleDashboardPreview from './components/RoleDashboardPreview';
import SellerStudio from './components/seller/SellerStudio';
import PublicStorefront from './components/storefront/PublicStorefront';
import ProductDetail from './components/ProductDetail';
import CheckoutModal from './components/checkout/CheckoutModal';
import CustomerDashboard from './components/customer/CustomerDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { API_BASE_URL } from './config/api';
import {
  initialProducts,
  categories as initialCategories,
  entrepreneursSpotlight as initialSpotlight
} from './data/mockData';
import { Wifi, WifiOff } from 'lucide-react';

const getScopeKey = (user) => (user?.id ? `user_${user.id}` : 'guest');

const readScopedStorage = (prefix, scopeKey, fallback = []) => {
  try {
    const raw = localStorage.getItem(`${prefix}_${scopeKey}`);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

const writeScopedStorage = (prefix, scopeKey, value) => {
  try {
    localStorage.setItem(`${prefix}_${scopeKey}`, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
};

function MarketplaceApp() {
  const { user, token, loading: authLoading, updateStoredUser } = useAuth();

  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [spotlight, setSpotlight] = useState(initialSpotlight);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [currentView, setCurrentView] = useState('marketplace');
  const [selectedSellerId, setSelectedSellerId] = useState(null);
  const [selectedProductId, setSelectedProductId] = useState(null);

  const [cart, setCart] = useState(() => readScopedStorage('shecommerce_cart', 'guest', []));
  const [wishlist, setWishlist] = useState(() => readScopedStorage('shecommerce_wishlist', 'guest', []));
  const [savedAddresses, setSavedAddresses] = useState(() => readScopedStorage('shecommerce_addresses', 'guest', []));
  const [orders, setOrders] = useState([]);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');

  const [apiStatus, setApiStatus] = useState('checking');
  const [apiMessage, setApiMessage] = useState('');
  const [apiDatabase, setApiDatabase] = useState('');

  // Connect to backend using the configured API URL
  useEffect(() => {
    async function checkBackend() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/health`);

        if (res.ok) {
          const data = await res.json();
          setApiStatus('connected');
          setApiMessage(data.message || 'Connected to Express');
          if (data.database) {
            setApiDatabase(data.database);
          }

          const [prodRes, catRes, sellerRes] = await Promise.all([
            fetch(`${API_BASE_URL}/api/products`),
            fetch(`${API_BASE_URL}/api/categories`),
            fetch(`${API_BASE_URL}/api/sellers`)
          ]);

          if (prodRes.ok) {
            const prodData = await prodRes.json();
            if (prodData.data && prodData.data.length > 0) {
              setProducts(prodData.data);
            }
          }

          if (catRes.ok) {
            const catData = await catRes.json();
            if (catData.data && catData.data.length > 0) {
              setCategories(catData.data);
            }
          }

          if (sellerRes.ok) {
            const sellerData = await sellerRes.json();
            if (sellerData.data && sellerData.data.length > 0) {
              setSpotlight(sellerData.data);
            }
          }
        } else {
          setApiStatus('offline');
        }
      } catch {
        setApiStatus('offline');
      }
    }

    checkBackend();
  }, []);

  // Load account-specific cart, wishlist, saved addresses, and orders whenever user changes
  useEffect(() => {
    if (authLoading) return;

    const scopeKey = getScopeKey(user);

    if (!user) {
      setCart(readScopedStorage('shecommerce_cart', 'guest', []));
      setWishlist(readScopedStorage('shecommerce_wishlist', 'guest', []));
      setSavedAddresses(readScopedStorage('shecommerce_addresses', 'guest', []));
      setOrders([]);

      // Never allow unauthenticated access to private dashboards
      if (
        currentView === 'customer-dashboard' ||
        currentView === 'seller-studio' ||
        currentView === 'admin-dashboard'
      ) {
        setCurrentView('marketplace');
      }
      return;
    }

    // Enforce view-level RBAC when switching accounts
    if (currentView === 'admin-dashboard' && user.role !== 'admin') {
      setCurrentView('marketplace');
    } else if (
      currentView === 'seller-studio' &&
      user.role !== 'seller' &&
      user.role !== 'admin'
    ) {
      setCurrentView('marketplace');
    }

    const isRealAuth = Boolean(token && !token.startsWith('mock_jwt_'));

    // Initialize from backend user object if available (real auth), else per-user localStorage cache
    const initialUserCart = Array.isArray(user.cart)
      ? user.cart
      : readScopedStorage('shecommerce_cart', scopeKey, []);
    const initialUserWishlist = Array.isArray(user.wishlist)
      ? user.wishlist
      : readScopedStorage('shecommerce_wishlist', scopeKey, []);
    const initialUserAddresses = Array.isArray(user.shippingAddresses)
      ? user.shippingAddresses
      : readScopedStorage('shecommerce_addresses', scopeKey, []);

    setCart(initialUserCart);
    setWishlist(initialUserWishlist);
    setSavedAddresses(initialUserAddresses);

    writeScopedStorage('shecommerce_cart', scopeKey, initialUserCart);
    writeScopedStorage('shecommerce_wishlist', scopeKey, initialUserWishlist);
    writeScopedStorage('shecommerce_addresses', scopeKey, initialUserAddresses);

    // Fetch role-scoped orders for this exact user
    let cancelled = false;
    async function loadUserOrders() {
      if (!isRealAuth) {
        const offlineOrders = readScopedStorage('shecommerce_orders', scopeKey, []);
        if (!cancelled) setOrders(offlineOrders);
        return;
      }

      const endpoint =
        user.role === 'admin'
          ? `${API_BASE_URL}/api/orders/admin`
          : user.role === 'seller'
          ? `${API_BASE_URL}/api/orders/seller`
          : `${API_BASE_URL}/api/orders/my`;

      try {
        const res = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          const fetchedOrders = Array.isArray(data.data) ? data.data : [];
          if (!cancelled) {
            setOrders(fetchedOrders);
            writeScopedStorage('shecommerce_orders', scopeKey, fetchedOrders);
          }
          return;
        }
      } catch {
        // Fallback to cached orders for this specific user only
      }

      if (!cancelled) {
        setOrders(readScopedStorage('shecommerce_orders', scopeKey, []));
      }
    }

    loadUserOrders();
    return () => {
      cancelled = true;
    };
  }, [user?.id, user?.role, token, authLoading]);

  const persistCart = useCallback(
    async (nextCart) => {
      const scopeKey = getScopeKey(user);
      writeScopedStorage('shecommerce_cart', scopeKey, nextCart);

      if (user) {
        updateStoredUser({ cart: nextCart });
      }

      if (token && !token.startsWith('mock_jwt_')) {
        try {
          await fetch(`${API_BASE_URL}/api/auth/cart`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ cart: nextCart })
          });
        } catch {
          // Scoped localStorage remains updated
        }
      }
    },
    [user, token, updateStoredUser]
  );

  const persistWishlist = useCallback(
    async (nextWishlist) => {
      const scopeKey = getScopeKey(user);
      writeScopedStorage('shecommerce_wishlist', scopeKey, nextWishlist);

      if (user) {
        updateStoredUser({ wishlist: nextWishlist });
      }

      if (token && !token.startsWith('mock_jwt_')) {
        try {
          await fetch(`${API_BASE_URL}/api/auth/wishlist`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ wishlist: nextWishlist })
          });
        } catch {
          // Scoped localStorage remains updated
        }
      }
    },
    [user, token, updateStoredUser]
  );

  const persistAddresses = useCallback(
    async (nextAddresses) => {
      const scopeKey = getScopeKey(user);
      writeScopedStorage('shecommerce_addresses', scopeKey, nextAddresses);

      if (user) {
        updateStoredUser({ shippingAddresses: nextAddresses });
      }

      if (token && !token.startsWith('mock_jwt_')) {
        try {
          await fetch(`${API_BASE_URL}/api/auth/addresses`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ shippingAddresses: nextAddresses })
          });
        } catch {
          // Scoped localStorage remains updated
        }
      }
    },
    [user, token, updateStoredUser]
  );

  const handleSaveAddress = (addressData) => {
    if (!addressData?.street || !addressData?.city) return;

    const normalizedStreet = addressData.street.trim().toLowerCase();
    const normalizedCity = addressData.city.trim().toLowerCase();

    const filtered = savedAddresses
      .filter(
        a =>
          a.id !== addressData.id &&
          !(
            a.street?.trim().toLowerCase() === normalizedStreet &&
            a.city?.trim().toLowerCase() === normalizedCity
          )
      )
      .map(a => ({ ...a, isDefault: false }));

    const newEntry = {
      id: addressData.id || `addr-${Date.now()}`,
      label: addressData.label || 'Default',
      name: addressData.name || user?.name || '',
      email: addressData.email || user?.email || '',
      street: addressData.street.trim(),
      city: addressData.city.trim(),
      state: (addressData.state || '').trim(),
      postalCode: (addressData.postalCode || '').trim(),
      country: (addressData.country || '').trim(),
      isDefault: true
    };

    const next = [newEntry, ...filtered];
    setSavedAddresses(next);
    persistAddresses(next);
  };

  const handleDeleteAddress = (addressId) => {
    const remaining = savedAddresses.filter(a => a.id !== addressId);
    const next = remaining.map((a, idx) =>
      idx === 0 && !remaining.some(r => r.isDefault) ? { ...a, isDefault: true } : a
    );
    setSavedAddresses(next);
    persistAddresses(next);
  };

  const handleAddProduct = (newProduct) => {
    setProducts(prev => [newProduct, ...prev]);
  };

  const handleDeleteProduct = (productId) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  };

  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(prev => {
      const next = prev.map(o => (o.id === orderId ? { ...o, status: newStatus } : o));
      if (user) {
        writeScopedStorage('shecommerce_orders', getScopeKey(user), next);
      }
      return next;
    });
  };

  const handleViewStore = (sellerId) => {
    setSelectedSellerId(sellerId);
    setCurrentView('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewProduct = (productId) => {
    setSelectedProductId(productId);
    setCurrentView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    const next = existing
      ? cart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      : [...cart, { ...product, quantity: 1 }];
    setCart(next);
    persistCart(next);
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    const next = cart.map(item =>
      item.id === productId ? { ...item, quantity: newQuantity } : item
    );
    setCart(next);
    persistCart(next);
  };

  const handleRemoveItem = (productId) => {
    const next = cart.filter(item => item.id !== productId);
    setCart(next);
    persistCart(next);
  };

  const handleToggleWishlist = (productId) => {
    const next = wishlist.includes(productId)
      ? wishlist.filter(id => id !== productId)
      : [...wishlist, productId];
    setWishlist(next);
    persistWishlist(next);
  };

  const handleOpenAuth = (tab = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const handleOrderSuccess = (newOrder) => {
    setCart([]);
    persistCart([]);
    setOrders(prev => {
      const next = [newOrder, ...prev];
      if (user) {
        writeScopedStorage('shecommerce_orders', getScopeKey(user), next);
      }
      return next;
    });
  };

  const navigateProtectedView = (targetView) => {
    if (!user) {
      handleOpenAuth('login');
      return;
    }
    if (targetView === 'admin-dashboard' && user.role !== 'admin') {
      return;
    }
    if (
      targetView === 'seller-studio' &&
      user.role !== 'seller' &&
      user.role !== 'admin'
    ) {
      return;
    }
    setCurrentView(targetView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-warm-50 text-warm-900 flex flex-col font-sans selection:bg-rose-200 selection:text-rose-900">

      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuthModal={handleOpenAuth}
        onOpenStudio={() => navigateProtectedView('seller-studio')}
        onOpenCustomerDashboard={() => navigateProtectedView('customer-dashboard')}
        onOpenAdminDashboard={() => navigateProtectedView('admin-dashboard')}
      />

      <RoleDashboardPreview
        currentView={currentView}
        onSwitchView={(view) => {
          if (view === 'marketplace') {
            setCurrentView('marketplace');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            setCurrentView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      {currentView === 'seller-studio' && user && (user.role === 'seller' || user.role === 'admin') ? (
        <SellerStudio
          products={products}
          orders={orders}
          onAddProduct={handleAddProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBackToMarketplace={() => setCurrentView('marketplace')}
        />
      ) : currentView === 'customer-dashboard' && user ? (
        <CustomerDashboard
          orders={orders}
          wishlist={wishlist}
          products={products}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          onBackToMarketplace={() => setCurrentView('marketplace')}
          onViewProduct={handleViewProduct}
        />
      ) : currentView === 'admin-dashboard' && user && user.role === 'admin' ? (
        <AdminDashboard
          orders={orders}
          products={products}
          sellers={spotlight}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBackToMarketplace={() => setCurrentView('marketplace')}
        />
      ) : currentView === 'storefront' ? (
        <PublicStorefront
          seller={spotlight.find(s => s.id === selectedSellerId) || null}
          products={products}
          onAddToCart={handleAddToCart}
          wishlist={wishlist}
          onToggleWishlist={handleToggleWishlist}
          onBackToMarketplace={() => setCurrentView('marketplace')}
          onViewProduct={handleViewProduct}
        />
      ) : currentView === 'product-detail' ? (
        (() => {
          const prod = products.find(p => p.id === selectedProductId) || null;
          const makerSeller = prod
            ? spotlight.find(
                s =>
                  s.id === prod.artisan?.id ||
                  s.name?.toLowerCase() === prod.artisan?.name?.toLowerCase()
              ) || null
            : null;

          return (
            <ProductDetail
              product={prod}
              seller={makerSeller}
              wishlist={wishlist}
              onToggleWishlist={handleToggleWishlist}
              onAddToCart={handleAddToCart}
              onBack={() => setCurrentView('marketplace')}
              onViewStore={handleViewStore}
            />
          );
        })()
      ) : (
        <main className="flex-1">
          <Hero />

          <Categories
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <FeaturedProducts
            products={products}
            onAddToCart={handleAddToCart}
            wishlist={wishlist}
            onToggleWishlist={handleToggleWishlist}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onViewProduct={handleViewProduct}
          />

          <EntrepreneurSpotlight
            entrepreneurs={spotlight}
            onViewStore={handleViewStore}
          />

          <ImpactBanner />
        </main>
      )}

      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        savedAddresses={savedAddresses}
        onSaveAddress={handleSaveAddress}
        onDeleteAddress={handleDeleteAddress}
        onOrderSuccess={handleOrderSuccess}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authModalTab}
      />

      {/* Frontend and backend connection status */}
      <div className="fixed bottom-4 left-4 z-30">
        <div className="bg-white/95 backdrop-blur-md border border-warm-300 shadow-card rounded-full px-3.5 py-1.5 flex items-center gap-2 text-xs text-warm-800">
          {apiStatus === 'connected' ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-medium text-emerald-900">
                Backend API Connected
              </span>
              {apiDatabase && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                  {apiDatabase.includes('MongoDB') ? '🍃 MongoDB' : '⚡ Memory Fallback'}
                </span>
              )}
            </>
          ) : (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <WifiOff className="w-3.5 h-3.5 text-amber-600" />
              <span className="font-medium text-amber-900">
                Standalone Mode (Sample Data)
              </span>
            </>
          )}
        </div>
      </div>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MarketplaceApp />
    </AuthProvider>
  );
}
