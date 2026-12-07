
import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  Heart,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/api';

export default function CustomerDashboard({
  orders = [],
  wishlist = [],
  products = [],
  onAddToCart,
  onToggleWishlist,
  onBackToMarketplace,
  onViewProduct
}) {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [customerOrders, setCustomerOrders] = useState(orders);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Fetch updated orders strictly for the logged-in user
  useEffect(() => {
    async function fetchOrders() {
      if (!user || !token || token.startsWith('mock_jwt_')) {
        setCustomerOrders(orders);
        return;
      }

      setLoadingOrders(true);

      try {
        const res = await fetch(`${API_BASE_URL}/api/orders/my`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setCustomerOrders(Array.isArray(data.data) ? data.data : []);
        }
      } catch {
        // Keep user-scoped orders if offline
      } finally {
        setLoadingOrders(false);
      }
    }

    fetchOrders();
  }, [user?.id, token]);

  // Sync whenever user-scoped orders prop updates (including empty list)
  useEffect(() => {
    setCustomerOrders(orders);
  }, [orders]);

  const wishlistProducts = products.filter(p =>
    wishlist.includes(p.id)
  );

  // Calculate impact metrics
  const totalSpent = customerOrders.reduce(
    (sum, order) => sum + (Number(order.total) || 0),
    0
  );

  const supportedMakers = new Set();

  customerOrders.forEach(order => {
    order.items?.forEach(item => {
      if (item.artisan?.name) {
        supportedMakers.add(item.artisan.name);
      }
    });
  });

  const getStatusBadge = status => {
    switch (status) {
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Delivered</span>
          </span>
        );

      case 'Shipped':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
            <Truck className="w-3 h-3 text-blue-600" />
            <span>Shipped (In Transit)</span>
          </span>
        );

      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Processing Order</span>
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-warm-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Header Ribbon */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-warm-200">
          <div>
            <button
              onClick={onBackToMarketplace}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-900 transition-colors mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Marketplace Shop</span>
            </button>

            <div className="flex items-center gap-3">
              <img
                src={
                  user?.avatar ||
                  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(
                    user?.name || 'Customer'
                  )}`
                }
                alt={user?.name}
                className="w-12 h-12 rounded-full border-2 border-white shadow-soft object-cover"
              />

              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-bold text-warm-900">
                  {user?.name || 'Valued Patron'}&apos;s Dashboard
                </h1>

                <p className="text-xs text-warm-600">
                  Mindful Consumer • Supporting Independent Women Artisans
                </p>
              </div>
            </div>
          </div>

          {/* Quick Tabs */}
          <div className="flex items-center gap-2 bg-white p-1 rounded-full border border-warm-200 shadow-xs">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'bg-rose-700 text-white shadow-soft'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>My Orders ({customerOrders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('wishlist')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'wishlist'
                  ? 'bg-rose-700 text-white shadow-soft'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Wishlist ({wishlistProducts.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('impact')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'impact'
                  ? 'bg-rose-700 text-white shadow-soft'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>My Impact</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Orders */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-serif text-lg font-bold text-warm-900">
                  Your Order History
                </h2>
                <p className="text-xs text-warm-500">
                  Track and view previous purchases from women entrepreneurs.
                </p>
              </div>

              <span className="text-xs bg-rose-50 text-rose-800 font-bold px-3 py-1 rounded-full border border-rose-200">
                {customerOrders.length} Orders Placed
              </span>
            </div>

            {loadingOrders && (
              <p className="text-xs text-warm-500">Loading your orders...</p>
            )}

            {customerOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-warm-200">
                <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center mx-auto mb-3">
                  <ShoppingBag className="w-7 h-7" />
                </div>

                <h3 className="font-serif text-base font-bold text-warm-900">
                  No orders placed yet
                </h3>

                <p className="text-xs text-warm-500 mt-1 max-w-sm mx-auto">
                  When you purchase handcrafted items, your orders and real-time tracking will appear right here.
                </p>

                <button
                  onClick={onBackToMarketplace}
                  className="mt-4 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all"
                >
                  Explore Marketplace Collections
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {customerOrders.map(order => (
                  <div
                    key={order.id}
                    className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs hover:border-warm-300 transition-all"
                  >
                    {/* Order Header */}
                    <div className="p-4 sm:p-5 bg-warm-50/70 border-b border-warm-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-warm-900 bg-white px-2.5 py-1 rounded-lg border border-warm-200">
                          #{order.id}
                        </span>

                        <span className="text-warm-500">
                          Placed on{' '}
                          {new Date(
                            order.createdAt || Date.now()
                          ).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        {getStatusBadge(order.status)}

                        <span className="font-bold text-rose-800 text-sm">
                          ${Number(order.total || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    {/* Order Details */}
                    <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">

                      {/* Items Column */}
                      <div className="md:col-span-8 space-y-3">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-warm-500">
                          Items in this Package
                        </h4>

                        <div className="space-y-3">
                          {order.items?.map((item, idx) => (
                            <div
                              key={idx}
                              className="flex items-center gap-3 p-2.5 rounded-xl bg-warm-50/40 border border-warm-100"
                            >
                              <img
                                src={
                                  item.images?.[0] ||
                                  'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=200'
                                }
                                alt={item.title}
                                className="w-14 h-14 rounded-lg object-cover bg-warm-200 flex-shrink-0"
                              />

                              <div className="flex-1 min-w-0">
                                <p className="font-serif font-bold text-xs text-warm-900 truncate">
                                  {item.title}
                                </p>

                                <p className="text-[11px] text-rose-700 font-medium">
                                  Crafted by{' '}
                                  {item.artisan?.name ||
                                    item.artisan?.businessName ||
                                    'Artisan Maker'}
                                </p>

                                <p className="text-[10px] text-warm-500">
                                  Qty: {item.quantity || 1} • ${item.price} each
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Shipping & Tracking Column */}
                      <div className="md:col-span-4 bg-warm-50/60 p-4 rounded-2xl border border-warm-200 text-xs space-y-3 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-warm-900 flex items-center gap-1.5 mb-2">
                            <Truck className="w-3.5 h-3.5 text-rose-700" />
                            <span>Shipment & Tracking</span>
                          </h4>

                          <p className="text-[11px] text-warm-600">
                            <strong>Carrier Code:</strong>{' '}
                            {order.trackingNumber || 'Pending Courier'}
                          </p>

                          <div className="mt-2 text-[11px] text-warm-600">
                            <p className="font-medium text-warm-800">
                              Delivering to:
                            </p>
                            <p>{order.shippingAddress?.street}</p>
                            <p>
                              {order.shippingAddress?.city},{' '}
                              {order.shippingAddress?.state || ''}{' '}
                              {order.shippingAddress?.postalCode || ''}
                            </p>
                          </div>
                        </div>

                        <div className="pt-2 border-t border-warm-200 space-y-1">
                          <p className="text-[10px] text-warm-500">
                            Payment: {order.paymentMethod || 'Confirmed'}
                          </p>
                          {order.paymentStatus && (
                            <p className="text-[10px] font-semibold text-warm-700">
                              Payment Status: {order.paymentStatus}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Wishlist */}
        {activeTab === 'wishlist' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-warm-900">
                Your Saved Wishlist
              </h2>
              <p className="text-xs text-warm-500">
                Creations you&apos;ve curated from independent women entrepreneurs.
              </p>
            </div>

            {wishlistProducts.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-warm-200">
                <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center mx-auto mb-3">
                  <Heart className="w-7 h-7" />
                </div>

                <h3 className="font-serif text-base font-bold text-warm-900">
                  Your wishlist is currently empty
                </h3>

                <p className="text-xs text-warm-500 mt-1 max-w-sm mx-auto">
                  Click the heart icon on any handcrafted product card to save it for later.
                </p>

                <button
                  onClick={onBackToMarketplace}
                  className="mt-4 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all"
                >
                  Discover Creations
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlistProducts.map(product => (
                  <div
                    key={product.id}
                    className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs hover:shadow-card transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-square">
                        <img
                          src={product.images?.[0] || ''}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />

                        <button
                          onClick={() => onToggleWishlist(product.id)}
                          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-rose-600 hover:scale-110 transition-transform shadow-xs"
                          title="Remove from wishlist"
                        >
                          <Heart className="w-4 h-4 fill-rose-600 text-rose-600" />
                        </button>
                      </div>

                      <div className="p-4 space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">
                          {product.category}
                        </p>

                        <h4 className="font-serif font-bold text-sm text-warm-900 line-clamp-1">
                          {product.title}
                        </h4>

                        <p className="text-xs text-warm-500">
                          By {product.artisan?.name}
                        </p>

                        <p className="font-serif font-bold text-base text-warm-900 mt-2">
                          ${product.price}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 pt-0">
                      <button
                        onClick={() => onAddToCart(product)}
                        className="w-full py-2.5 px-4 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Move to Basket</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Patron Impact */}
        {activeTab === 'impact' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-serif text-lg font-bold text-warm-900">
                Your Direct Economic Impact
              </h2>
              <p className="text-xs text-warm-500">
                Every dollar you spend directly strengthens women-led micro-enterprises.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-warm-200 shadow-xs">
                <p className="text-xs font-medium text-warm-500">
                  Total Direct Capital Contributed
                </p>

                <p className="font-serif text-3xl font-bold text-rose-800 mt-1">
                  ${totalSpent.toFixed(2)}
                </p>

                <p className="text-[11px] text-emerald-700 font-semibold mt-2">
                  ✓ 100% disbursed to artisans
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-warm-200 shadow-xs">
                <p className="text-xs font-medium text-warm-500">
                  Women Entrepreneurs Supported
                </p>

                <p className="font-serif text-3xl font-bold text-warm-900 mt-1">
                  {supportedMakers.size} Makers
                </p>

                <p className="text-[11px] text-warm-500 mt-2">
                  Across handcraft & heritage guilds
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-warm-200 shadow-xs">
                <p className="text-xs font-medium text-warm-500">
                  Fair Trade & Heritage Preservation
                </p>

                <p className="font-serif text-3xl font-bold text-amber-700 mt-1">
                  Certified
                </p>

                <p className="text-[11px] text-warm-500 mt-2">
                  Sustainable & ethical production
                </p>
              </div>
            </div>

            <div className="bg-gradient-to-r from-rose-50 via-dusty-light to-warm-100 p-8 rounded-3xl border border-rose-200/80 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <h3 className="font-serif text-xl font-bold text-warm-900">
                  Thank you for championing female founders
                </h3>

                <p className="text-xs text-warm-700 max-w-xl leading-relaxed">
                  By bypassing commercial middle-men and purchasing directly through SheCommerce, you enable women artisans to invest in family healthcare, local raw material sustainability, and community skill-training cooperatives.
                </p>
              </div>

              <button
                onClick={onBackToMarketplace}
                className="px-6 py-3 rounded-full text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all whitespace-nowrap"
              >
                Continue Empowering Makers
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
