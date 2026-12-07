
import React, { useState, useEffect } from 'react';
import {
  Shield,
  Package,
  Users,
  DollarSign,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  RefreshCw,
  Filter,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/api';

export default function AdminDashboard({
  orders = [],
  products = [],
  sellers = [],
  onUpdateOrderStatus,
  onBackToMarketplace
}) {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('orders');
  const [allOrders, setAllOrders] = useState(orders);
  const [registeredSellers, setRegisteredSellers] = useState(sellers);
  const [orderFilter, setOrderFilter] = useState('all');
  const [statusMessage, setStatusMessage] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [verifyingSellerId, setVerifyingSellerId] = useState(null);

  // Fetch all orders & registered sellers from backend (Admin only)
  useEffect(() => {
    async function fetchAdminData() {
      if (!user || user.role !== 'admin' || !token || token.startsWith('mock_jwt_')) return;

      try {
        const [ordersRes, sellersRes] = await Promise.all([
          fetch(`${API_BASE_URL}/api/orders/admin`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${API_BASE_URL}/api/sellers/admin/all`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setAllOrders(Array.isArray(data.data) ? data.data : []);
        }

        if (sellersRes.ok) {
          const sData = await sellersRes.json();
          if (Array.isArray(sData.data)) {
            setRegisteredSellers(sData.data);
          }
        }
      } catch {
        // Fallback to prop data
      }
    }

    fetchAdminData();
  }, [user?.id, user?.role, token]);

  useEffect(() => {
    setAllOrders(orders);
  }, [orders]);

  const handleToggleSellerVerification = async (seller) => {
    const nextVerified = !seller.isVerified;
    setVerifyingSellerId(seller.id);
    try {
      const res = await fetch(`${API_BASE_URL}/api/sellers/admin/${seller.id}/verify`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isVerified: nextVerified })
      });
      if (res.ok) {
        const data = await res.json();
        setRegisteredSellers(prev =>
          prev.map(s => (s.id === seller.id ? data.data : s))
        );
        setStatusMessage(data.message || 'Seller verification updated.');
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch {
      // Ignore network error
    } finally {
      setVerifyingSellerId(null);
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-warm-50 py-16 px-4 text-center">
        <p className="font-serif text-xl font-bold text-warm-900">Administrator access required</p>
        <button
          onClick={onBackToMarketplace}
          className="mt-4 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700"
        >
          Back to Marketplace Shop
        </button>
      </div>
    );
  }

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);

    try {
      if (token) {
        await fetch(`${API_BASE_URL}/api/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        });
      }
    } catch {
      // Offline fallback
    }

    setAllOrders(prev =>
      prev.map(o =>
        o.id === orderId ? { ...o, status: newStatus } : o
      )
    );

    if (onUpdateOrderStatus) {
      onUpdateOrderStatus(orderId, newStatus);
    }

    setStatusMessage(`Order #${orderId} marked as ${newStatus}`);
    setUpdatingId(null);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const totalGMV = allOrders.reduce(
    (sum, o) => sum + (Number(o.total) || 0),
    0
  );

  const filteredOrders = allOrders.filter(o =>
    orderFilter === 'all'
      ? true
      : o.status?.toLowerCase() === orderFilter.toLowerCase()
  );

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
              <div className="w-12 h-12 rounded-2xl bg-warm-900 text-amber-300 flex items-center justify-center font-serif text-2xl font-bold shadow-soft">
                👑
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-warm-900">
                    Platform Administration Hub
                  </h1>

                  <span className="text-[10px] font-bold uppercase tracking-wider bg-warm-900 text-amber-300 px-2 py-0.5 rounded-full">
                    Admin Clearance
                  </span>
                </div>

                <p className="text-xs text-warm-600">
                  Global governance, artisan verification queue, and real-time transaction oversight.
                </p>
              </div>
            </div>
          </div>

          {/* Quick Tab Switcher */}
          <div className="flex items-center gap-2 bg-white p-1 rounded-full border border-warm-200 shadow-xs">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'orders'
                  ? 'bg-warm-900 text-amber-300 shadow-soft'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              <Package className="w-3.5 h-3.5" />
              <span>All Orders ({allOrders.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('sellers')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'sellers'
                  ? 'bg-warm-900 text-amber-300 shadow-soft'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Artisans & Sellers</span>
            </button>

            <button
              onClick={() => setActiveTab('catalog')}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeTab === 'catalog'
                  ? 'bg-warm-900 text-amber-300 shadow-soft'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Catalog ({products.length})</span>
            </button>
          </div>
        </div>

        {/* Global KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2">
              <DollarSign className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Platform GMV (Volume)</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">
              ${totalGMV.toFixed(2)}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-2">
              <Package className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Total Orders Handled</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">
              {allOrders.length}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center mb-2">
              <Users className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Verified Entrepreneurs</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">
              {registeredSellers.filter(s => s.isVerified !== false).length}
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-2">
              <Sparkles className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Active Creations</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">
              {products.length} Items
            </p>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium animate-fade-in flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Tab 1: Orders Management */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-warm-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-warm-900">
                  Platform Orders & Fulfillment
                </h2>
                <p className="text-xs text-warm-500">
                  Live order pipeline with real-time status management.
                </p>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2 text-xs">
                <Filter className="w-3.5 h-3.5 text-warm-400" />
                <span className="text-warm-500 font-medium">Filter:</span>

                {['all', 'processing', 'shipped', 'delivered'].map(filter => (
                  <button
                    key={filter}
                    onClick={() => setOrderFilter(filter)}
                    className={`px-3 py-1 rounded-full capitalize font-semibold transition-all ${
                      orderFilter === filter
                        ? 'bg-rose-700 text-white'
                        : 'bg-warm-100 text-warm-700 hover:bg-warm-200'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-warm-100/60 text-warm-700 font-semibold border-b border-warm-200">
                  <tr>
                    <th className="py-3.5 px-6">Order ID</th>
                    <th className="py-3.5 px-4">Patron (Customer)</th>
                    <th className="py-3.5 px-4">Items & Artisan</th>
                    <th className="py-3.5 px-4">Total</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-6 text-right">Update Fulfillment</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-warm-100">
                  {filteredOrders.map(order => (
                    <tr key={order.id} className="hover:bg-warm-50/60 transition-colors">
                      <td className="py-4 px-6">
                        <span className="font-mono font-bold text-warm-900 bg-warm-100 px-2 py-0.5 rounded-md">
                          #{order.id}
                        </span>
                        <p className="text-[10px] text-warm-400 mt-1">
                          {order.trackingNumber}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <p className="font-bold text-warm-900">{order.customerName}</p>
                        <p className="text-[10px] text-warm-500">{order.customerEmail}</p>
                        <p className="text-[10px] text-warm-500">
                          {order.shippingAddress?.city}, {order.shippingAddress?.country}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <div className="space-y-1 max-w-xs">
                          {order.items?.map((it, idx) => (
                            <div key={idx} className="flex items-center gap-1.5 text-[11px]">
                              <span className="font-medium text-warm-900 truncate">
                                {it.title}
                              </span>
                              <span className="text-[10px] text-rose-700 font-semibold">
                                x{it.quantity}
                              </span>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="py-4 px-4 font-bold text-warm-900">
                        ${Number(order.total || 0).toFixed(2)}
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            order.status === 'Delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.status === 'Shipped'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={e => handleStatusChange(order.id, e.target.value)}
                          className="px-2.5 py-1 rounded-lg border border-warm-300 text-xs font-semibold bg-white text-warm-800 focus:outline-none focus:ring-2 focus:ring-rose-400"
                        >
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 2: Artisans & Verification */}
        {activeTab === 'sellers' && (
          <div className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-warm-200">
              <h2 className="font-serif text-lg font-bold text-warm-900">
                Women Artisan Verification Queue
              </h2>
              <p className="text-xs text-warm-500">
                Ensure fair-trade, authentic, and women-led verified badge standards.
              </p>
            </div>

            <div className="divide-y divide-warm-100">
              {registeredSellers.map(seller => (
                <div
                  key={seller.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-warm-50/40 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-800 flex items-center justify-center font-serif font-bold text-sm">
                      {seller.name.charAt(0)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-serif font-bold text-sm text-warm-900">
                          {seller.name}
                        </p>

                        {seller.isVerified !== false ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Verified Artisan</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            <AlertCircle className="w-3 h-3 text-amber-600" />
                            <span>Pending Verification</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-warm-600">
                        {seller.businessName} • {seller.craftCategory || seller.craft} ({seller.email || seller.location})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={verifyingSellerId === seller.id}
                      onClick={() => handleToggleSellerVerification(seller)}
                      className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition-all disabled:opacity-50 ${
                        seller.isVerified !== false
                          ? 'text-warm-700 bg-warm-50 border-warm-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                          : 'text-white bg-rose-700 border-rose-700 hover:bg-rose-800 shadow-soft'
                      }`}
                    >
                      {verifyingSellerId === seller.id
                        ? 'Updating...'
                        : seller.isVerified !== false
                        ? 'Revoke Badge'
                        : 'Approve & Verify'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Catalog Moderation */}
        {activeTab === 'catalog' && (
          <div className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-warm-200">
              <h2 className="font-serif text-lg font-bold text-warm-900">
                Platform Product Catalog
              </h2>
              <p className="text-xs text-warm-500">
                Live products published by women entrepreneurs across all categories.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-warm-100/60 text-warm-700 font-semibold border-b border-warm-200">
                  <tr>
                    <th className="py-3.5 px-6">Product</th>
                    <th className="py-3.5 px-4">Artisan Maker</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Badge</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-warm-100">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-warm-50/60 transition-colors">
                      <td className="py-4 px-6 flex items-center gap-3">
                        <img
                          src={p.images?.[0]}
                          alt={p.title}
                          className="w-10 h-10 object-cover rounded-lg bg-warm-100"
                        />
                        <span className="font-bold text-warm-900">{p.title}</span>
                      </td>

                      <td className="py-4 px-4 text-warm-700">
                        {p.artisan?.name}
                      </td>

                      <td className="py-4 px-4">
                        <span className="bg-warm-100 px-2 py-0.5 rounded-full text-[10px]">
                          {p.category}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-bold text-warm-900">
                        ${p.price}
                      </td>

                      <td className="py-4 px-4">
                        <span className="text-rose-700 font-semibold">
                          {p.badge}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
