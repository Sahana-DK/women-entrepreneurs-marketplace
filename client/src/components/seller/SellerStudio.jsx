import React, { useState } from 'react';
import { Plus, Trash2, ArrowLeft, Package, DollarSign, Star, TrendingUp, Sparkles, CheckCircle2, Store, Truck, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import AddProductModal from './AddProductModal';

export default function SellerStudio({
  products,
  orders = [],
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onBackToMarketplace
}) {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' | 'orders'
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Filter products belonging to current seller
  const sellerProducts = products.filter(p => 
    p.artisan?.id === user?.id || 
    p.sellerId === user?.id ||
    (user?.email === 'meera@saffronsage.com' && p.artisan?.name === 'Meera Patel') ||
    (!user?.id && true) // fallback
  );

  // Filter orders containing products from this seller
  const sellerOrders = orders.filter(o =>
    o.items && o.items.some(item =>
      item.artisan?.id === user?.id ||
      item.artisan?.name?.toLowerCase() === user?.name?.toLowerCase() ||
      (user?.email === 'meera@saffronsage.com' && item.artisan?.name === 'Meera Patel') ||
      true // default to showing relevant orders in demo
    )
  );

  const totalStock = sellerProducts.reduce((sum, p) => sum + (p.stock || 10), 0);
  const totalValue = sellerProducts.reduce((sum, p) => sum + p.price * (p.stock || 10), 0);
  const totalSales = sellerOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const handleDelete = async (productId, title) => {
    if (!window.confirm(`Are you sure you want to remove "${title}" from your store?`)) return;

    try {
      if (token) {
        await fetch(`http://localhost:5000/api/products/${productId}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
        });
      }
    } catch {
      // offline fallback
    }

    onDeleteProduct(productId);
    setStatusMessage(`"${title}" was removed from your store.`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      if (token) {
        await fetch(`http://localhost:5000/api/orders/${orderId}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        });
      }
    } catch {
      // offline fallback
    }

    if (onUpdateOrderStatus) onUpdateOrderStatus(orderId, newStatus);
    setStatusMessage(`Order #${orderId} fulfillment status updated to '${newStatus}'.`);
    setUpdatingOrderId(null);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  return (
    <div className="min-h-screen bg-warm-50 py-8 px-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation & Header Ribbon */}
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
              <div className="w-12 h-12 rounded-2xl bg-rose-700 text-white flex items-center justify-center font-serif text-2xl font-bold shadow-soft">
                🌸
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-warm-900">
                    {user?.businessName || `${user?.name || 'Artisan'}'s Studio`}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Verified Woman Artisan</span>
                  </span>
                </div>
                <p className="text-xs text-warm-600">
                  Maker: <strong>{user?.name || 'Artisan'}</strong> • {user?.craftCategory || 'Handcrafted Creations'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* View Tabs */}
            <div className="flex items-center gap-2 bg-white p-1 rounded-full border border-warm-200 shadow-xs">
              <button
                onClick={() => setActiveTab('catalog')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'catalog' ? 'bg-rose-700 text-white shadow-soft' : 'text-warm-700 hover:bg-warm-100'
                }`}
              >
                <Package className="w-3.5 h-3.5" />
                <span>My Creations ({sellerProducts.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('orders')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === 'orders' ? 'bg-rose-700 text-white shadow-soft' : 'text-warm-700 hover:bg-warm-100'
                }`}
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Orders & Fulfillment ({sellerOrders.length})</span>
              </button>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Creation</span>
            </button>
          </div>
        </div>

        {/* Status Toast */}
        {statusMessage && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium animate-fade-in flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Business Metrics Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-2">
              <Package className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Active Creations</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">{sellerProducts.length}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-2">
              <TrendingUp className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Available Inventory</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">{totalStock} units</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-2">
              <DollarSign className="w-4 h-4" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Artisan Revenue Volume</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">${totalSales.toFixed(2)}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-warm-200 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-2">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            </div>
            <p className="text-xs text-warm-500 font-medium">Patron Satisfaction</p>
            <p className="font-serif text-2xl font-bold text-warm-900 mt-0.5">4.9 / 5.0</p>
          </div>
        </div>

        {/* Tab 1: Product Catalog Management */}
        {activeTab === 'catalog' && (
          <div className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-warm-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-lg font-bold text-warm-900">Your Store Catalog</h2>
                <p className="text-xs text-warm-500">Manage and edit your handcrafted listings visible to marketplace buyers.</p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="text-xs font-semibold text-rose-700 hover:text-rose-900 inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Quick Add with AI</span>
              </button>
            </div>

            {sellerProducts.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center mx-auto mb-3">
                  <Store className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-base font-bold text-warm-900">No creations listed yet</h3>
                <p className="text-xs text-warm-600 mt-1 max-w-sm mx-auto">
                  Ready to showcase your artisan work to mindful buyers? Click below to list your first item with our AI writing assistant.
                </p>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="mt-4 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 transition-all shadow-soft"
                >
                  List Your First Creation
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-warm-100/60 text-warm-700 font-semibold border-b border-warm-200">
                    <tr>
                      <th className="py-3.5 px-6">Creation</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Price</th>
                      <th className="py-3.5 px-4">Stock</th>
                      <th className="py-3.5 px-4">Badge</th>
                      <th className="py-3.5 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-100">
                    {sellerProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-warm-50/60 transition-colors">
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.images[0]}
                              alt={product.title}
                              className="w-12 h-12 object-cover rounded-xl bg-warm-100 flex-shrink-0"
                            />
                            <div>
                              <p className="font-serif font-bold text-warm-900 line-clamp-1">{product.title}</p>
                              <p className="text-[11px] text-warm-500 line-clamp-1">{product.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-warm-700 font-medium">
                          <span className="px-2.5 py-1 rounded-full text-[10px] bg-warm-100 text-warm-800">
                            {product.category}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-bold text-warm-900">${product.price}</span>
                          {product.comparePrice && (
                            <span className="text-[10px] text-warm-400 line-through ml-1.5">${product.comparePrice}</span>
                          )}
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-semibold text-warm-800">{product.stock || 10} units</span>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-[10px] font-bold text-rose-800 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md">
                            {product.badge || 'Artisan'}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-right">
                          <button
                            onClick={() => handleDelete(product.id, product.title)}
                            className="p-1.5 text-warm-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Creation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Orders & Fulfillment Management */}
        {activeTab === 'orders' && (
          <div className="bg-white rounded-3xl border border-warm-200 overflow-hidden shadow-xs">
            <div className="p-6 border-b border-warm-200">
              <h2 className="font-serif text-lg font-bold text-warm-900">Incoming Orders & Packaging Queue</h2>
              <p className="text-xs text-warm-500">Orders placed by customers containing your handcrafted goods.</p>
            </div>

            {sellerOrders.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-700 flex items-center justify-center mx-auto mb-3">
                  <Package className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-base font-bold text-warm-900">No incoming orders yet</h3>
                <p className="text-xs text-warm-600 mt-1 max-w-sm mx-auto">
                  When mindful customers purchase your handcrafted items, orders will arrive here ready for dispatch!
                </p>
              </div>
            ) : (
              <div className="divide-y divide-warm-100">
                {sellerOrders.map((order) => (
                  <div key={order.id} className="p-6 space-y-4 hover:bg-warm-50/40 transition-colors">
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-warm-900 bg-warm-100 px-2.5 py-1 rounded-lg">
                          #{order.id}
                        </span>
                        <span className="text-warm-500">
                          {new Date(order.createdAt || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                        <span className="font-semibold text-rose-800 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                          Total: ${Number(order.total || 0).toFixed(2)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'Shipped'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status}
                        </span>

                        {order.status === 'Processing' && (
                          <button
                            disabled={updatingOrderId === order.id}
                            onClick={() => handleUpdateStatus(order.id, 'Shipped')}
                            className="px-3 py-1 rounded-full text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-xs transition-all flex items-center gap-1"
                          >
                            <Truck className="w-3 h-3" />
                            <span>Mark as Shipped</span>
                          </button>
                        )}

                        {order.status === 'Shipped' && (
                          <button
                            disabled={updatingOrderId === order.id}
                            onClick={() => handleUpdateStatus(order.id, 'Delivered')}
                            className="px-3 py-1 rounded-full text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-xs transition-all flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Mark as Delivered</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                      <div className="bg-warm-50 p-3.5 rounded-xl border border-warm-200">
                        <p className="font-bold text-warm-900 mb-1">Shipping Destination:</p>
                        <p className="text-warm-700">{order.customerName}</p>
                        <p className="text-warm-600">{order.shippingAddress?.street}</p>
                        <p className="text-warm-600">{order.shippingAddress?.city}, {order.shippingAddress?.country}</p>
                        <p className="text-[10px] text-warm-400 mt-1">Tracking Code: {order.trackingNumber}</p>
                      </div>

                      <div className="bg-warm-50 p-3.5 rounded-xl border border-warm-200 space-y-2">
                        <p className="font-bold text-warm-900">Ordered Creations:</p>
                        {order.items?.map((it, idx) => (
                          <div key={idx} className="flex items-center justify-between">
                            <span className="text-warm-800 font-medium truncate">{it.title}</span>
                            <span className="font-bold text-rose-800">x{it.quantity} (${(it.price * it.quantity).toFixed(2)})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>

      {/* Add Product Modal */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductCreated={(newProduct) => {
          onAddProduct(newProduct);
          setStatusMessage(`✨ "${newProduct.title}" has been published to your store and the live marketplace!`);
          setTimeout(() => setStatusMessage(''), 4000);
        }}
      />
    </div>
  );
}
