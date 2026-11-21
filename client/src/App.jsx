import React, { useState, useEffect } from 'react';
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
import { initialProducts, categories as initialCategories, entrepreneursSpotlight as initialSpotlight } from './data/mockData';
import { Wifi, WifiOff } from 'lucide-react';

const initialOrdersList = [
  {
    id: 'ord-1001',
    userId: 'user-customer-1',
    customerName: 'Ananya Sharma',
    customerEmail: 'ananya@example.com',
    shippingAddress: {
      street: '42 Lotus Boulevard, Apt 4B',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302001',
      country: 'India'
    },
    items: [
      {
        id: 'prod-1',
        title: 'Hand-Woven Pashmina Silk Shawl',
        price: 185,
        quantity: 1,
        images: ['https://images.pexels.com/photos/6195129/pexels-photo-6195129.jpeg?auto=compress&cs=tinysrgb&w=800'],
        artisan: {
          id: 'artisan-meera',
          name: 'Meera Patel',
          businessName: 'Saffron & Sage Textiles'
        }
      }
    ],
    total: 185,
    status: 'Shipped',
    paymentMethod: 'Credit Card (Processed)',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    trackingNumber: 'WB-IN-98231'
  },
  {
    id: 'ord-1002',
    userId: 'user-customer-1',
    customerName: 'Ananya Sharma',
    customerEmail: 'ananya@example.com',
    shippingAddress: {
      street: '42 Lotus Boulevard, Apt 4B',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302001',
      country: 'India'
    },
    items: [
      {
        id: 'prod-3',
        title: 'Terracotta Artisanal Tea Set',
        price: 78,
        quantity: 1,
        images: ['https://images.pexels.com/photos/2162938/pexels-photo-2162938.jpeg?auto=compress&cs=tinysrgb&w=800'],
        artisan: {
          id: 'artisan-leila',
          name: 'Leila Mahmoud',
          businessName: 'Oasis Earth Pottery'
        }
      }
    ],
    total: 78,
    status: 'Processing',
    paymentMethod: 'UPI / Direct Bank',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    trackingNumber: 'WB-IN-14782'
  }
];

function MarketplaceApp() {
  const { user } = useAuth();

  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [spotlight, setSpotlight] = useState(initialSpotlight);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // View mode: 'marketplace' | 'seller-studio' | 'storefront' | 'product-detail' | 'customer-dashboard' | 'admin-dashboard'
  const [currentView, setCurrentView] = useState('marketplace');

  // Selected seller for storefront view
  const [selectedSellerId, setSelectedSellerId] = useState(null);

  // Selected product for detail view
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Interactive state
  const [cart, setCart] = useState([
    { ...initialProducts[0], quantity: 1 }
  ]);
  const [wishlist, setWishlist] = useState(['prod-1', 'prod-3']);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orders, setOrders] = useState(initialOrdersList);

  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');

  // Backend connection status indicator
  const [apiStatus, setApiStatus] = useState('checking'); // 'connected' | 'offline' | 'checking'
  const [apiMessage, setApiMessage] = useState('');
  const [apiDatabase, setApiDatabase] = useState('');

  // Attempt fetching from local Express backend if running
  useEffect(() => {
    async function checkBackend() {
      try {
        const res = await fetch('http://localhost:5000/api/health');
        if (res.ok) {
          const data = await res.json();
          setApiStatus('connected');
          setApiMessage(data.message || 'Connected to Express');
          if (data.database) setApiDatabase(data.database);

          // Fetch fresh products and categories from backend
          const prodRes = await fetch('http://localhost:5000/api/products');
          if (prodRes.ok) {
            const prodData = await prodRes.json();
            if (prodData.data && prodData.data.length > 0) {
              setProducts(prodData.data);
            }
          }

          const catRes = await fetch('http://localhost:5000/api/categories');
          if (catRes.ok) {
            const catData = await catRes.json();
            if (catData.data && catData.data.length > 0) {
              setCategories(catData.data);
            }
          }

          const sellerRes = await fetch('http://localhost:5000/api/sellers');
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

  // Product management operations (synced between studio & marketplace)
  const handleAddProduct = (newProduct) => {
    setProducts(prev => [newProduct, ...prev]);
  };

  const handleDeleteProduct = (productId) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  };

  // Update order status across application
  const handleUpdateOrderStatus = (orderId, newStatus) => {
    setOrders(prev =>
      prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    );
  };

  // Navigate to a seller's public storefront
  const handleViewStore = (sellerId) => {
    setSelectedSellerId(sellerId);
    setCurrentView('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Navigate to a product detail page
  const handleViewProduct = (productId) => {
    setSelectedProductId(productId);
    setCurrentView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart operations
  const handleAddToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }
    setCart(prev =>
      prev.map(item => item.id === productId ? { ...item, quantity: newQuantity } : item)
    );
  };

  const handleRemoveItem = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  // Wishlist operations
  const handleToggleWishlist = (productId) => {
    setWishlist(prev =>
      prev.includes(productId)
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const handleOpenAuth = (tab = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const handleOrderSuccess = (newOrder) => {
    setCart([]);
    setOrders(prev => [newOrder, ...prev]);
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-warm-50 text-warm-900 flex flex-col font-sans selection:bg-rose-200 selection:text-rose-900">
      
      {/* Navigation Header */}
      <Navbar
        cartCount={totalCartCount}
        wishlistCount={wishlist.length}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenAuthModal={handleOpenAuth}
        onOpenStudio={() => {
          setCurrentView('seller-studio');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenCustomerDashboard={() => {
          setCurrentView('customer-dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdminDashboard={() => {
          setCurrentView('admin-dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Role-Based Dashboard Ribbon (with Studio & RBAC switchers) */}
      <RoleDashboardPreview
        currentView={currentView}
        onSwitchView={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* View Switcher: Seller Studio / Storefront / Product Detail / Customer Dashboard / Admin Dashboard / Marketplace */}
      {currentView === 'seller-studio' ? (
        <SellerStudio
          products={products}
          orders={orders}
          onAddProduct={handleAddProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBackToMarketplace={() => setCurrentView('marketplace')}
        />
      ) : currentView === 'customer-dashboard' ? (
        <CustomerDashboard
          orders={orders}
          wishlist={wishlist}
          products={products}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          onBackToMarketplace={() => setCurrentView('marketplace')}
          onViewProduct={handleViewProduct}
        />
      ) : currentView === 'admin-dashboard' ? (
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
            ? spotlight.find(s =>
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

          <EntrepreneurSpotlight entrepreneurs={spotlight} onViewStore={handleViewStore} />

          <ImpactBanner />
        </main>
      )}

      {/* Footer */}
      <Footer />

      {/* Interactive Cart Slide-Over Drawer */}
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

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authModalTab}
      />

      {/* Development Indicator: Frontend <-> Backend Bridge */}
      <div className="fixed bottom-4 left-4 z-30">
        <div className="bg-white/95 backdrop-blur-md border border-warm-300 shadow-card rounded-full px-3.5 py-1.5 flex items-center gap-2 text-xs text-warm-800">
          {apiStatus === 'connected' ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <Wifi className="w-3.5 h-3.5 text-emerald-600" />
              <span className="font-medium text-emerald-900">Backend API Connected (:5000)</span>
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
              <span className="font-medium text-amber-900">Standalone Mode (Sample Data)</span>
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
