
import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Heart,
  ShoppingBag,
  CheckCircle2,
  Truck,
  CreditCard,
  Banknote,
  Trash2,
  Plus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { API_BASE_URL } from '../../config/api';

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  savedAddresses = [],
  onSaveAddress,
  onDeleteAddress,
  onOrderSuccess
}) {
  const { user, token } = useAuth();

  const getDefaultForm = () => {
    const defaultAddr =
      savedAddresses.find(a => a.isDefault) || savedAddresses[0] || null;
    return {
      addressId: defaultAddr?.id || '',
      name: defaultAddr?.name || user?.name || '',
      email: defaultAddr?.email || user?.email || '',
      street: defaultAddr?.street || '',
      city: defaultAddr?.city || '',
      state: defaultAddr?.state || '',
      postalCode: defaultAddr?.postalCode || '',
      country: defaultAddr?.country || '',
      paymentMethod: 'card',
      paymentOutcome: 'success'
    };
  };

  const [formData, setFormData] = useState(getDefaultForm);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(null);

  // Sync user-specific details & saved address only when modal opens or user switches
  // (Exclude savedAddresses so saving an address on checkout never clears orderConfirmed)
  useEffect(() => {
    if (isOpen) {
      setOrderConfirmed(null);
      setError('');
      setFormData(getDefaultForm());
    }
  }, [isOpen, user?.id]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const shipping = subtotal > 75 ? 0 : 9.99;
  const total = subtotal + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const payload = {
      userId: user?.id || 'guest-user',
      customerName: formData.name,
      customerEmail: formData.email,
      shippingAddress: {
        street: formData.street,
        city: formData.city,
        state: formData.state,
        postalCode: formData.postalCode,
        country: formData.country
      },
      items: cartItems.map(item => ({
        id: item.id,
        title: item.title,
        price: item.price,
        quantity: item.quantity,
        images: item.images,
        artisan: item.artisan
      })),
      total: Number(total.toFixed(2)),
      paymentMethod:
        formData.paymentMethod === 'card'
          ? 'Credit Card (Test Mode)'
          : formData.paymentMethod === 'upi'
          ? 'UPI / Direct Bank (Test Mode)'
          : 'Cash on Delivery',
      paymentOutcome:
        formData.paymentMethod === 'cod' ? 'cod' : formData.paymentOutcome
    };

    try {
      const headers = {
        'Content-Type': 'application/json'
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/orders/place`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        if (onSaveAddress) {
          onSaveAddress({
            id: formData.addressId || undefined,
            name: formData.name,
            email: formData.email,
            street: formData.street,
            city: formData.city,
            state: formData.state,
            postalCode: formData.postalCode,
            country: formData.country
          });
        }
        setOrderConfirmed(data.data);
        onOrderSuccess(data.data);
      } else {
        const errorData = await res.json().catch(() => ({}));
        setError(
          errorData.message ||
          'Unable to place your order. Please try again.'
        );
      }
    } catch {
      setError(
        'Could not connect to the server. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-warm-900/60 backdrop-blur-xs flex items-center justify-center p-4">

      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-warm-200 overflow-hidden animate-fade-in my-8">

        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-dusty-light via-rose-50 to-warm-50 border-b border-rose-200/60 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-10 h-10 rounded-full bg-rose-700 text-white flex items-center justify-center shadow-soft">
              <ShoppingBag className="w-5 h-5" />
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-warm-900">
                {orderConfirmed
                  ? 'Order Confirmed!'
                  : 'Secure Artisan Checkout'}
              </h2>

              <p className="text-xs text-warm-600">
                {orderConfirmed
                  ? 'Your purchase is on its way to creation.'
                  : 'Direct financial empowerment for women artisans.'}
              </p>
            </div>

          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full text-warm-400 hover:text-warm-700 hover:bg-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

        {/* Content Body */}
        {orderConfirmed ? (

          <div className="p-8 text-center space-y-6">

            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                Order #{orderConfirmed.id}
              </span>

              <h3 className="font-serif text-2xl font-bold text-warm-900 mt-3">
                Thank you, {orderConfirmed.customerName}!
              </h3>

              <p className="text-xs text-warm-600 max-w-md mx-auto mt-2">
                We’ve received your order. 100% of the proceeds will be
                disbursed directly to the independent women artisans who
                crafted your items.
              </p>
            </div>

            {/* Tracking box */}
            <div className="max-w-md mx-auto p-4 rounded-2xl bg-warm-50 border border-warm-200 text-left space-y-2 text-xs">

              <div className="flex justify-between items-center">
                <span className="text-warm-500 font-medium">
                  Tracking Number:
                </span>
                <span className="font-mono font-bold text-warm-900">
                  {orderConfirmed.trackingNumber}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-warm-500 font-medium">
                  Fulfillment Status:
                </span>
                <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  {orderConfirmed.status}
                </span>
              </div>

              {orderConfirmed.paymentStatus && (
                <div className="flex justify-between items-center">
                  <span className="text-warm-500 font-medium">
                    Payment Status:
                  </span>
                  <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    {orderConfirmed.paymentStatus}
                  </span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span className="text-warm-500 font-medium">
                  Total Paid:
                </span>
                <span className="font-bold text-rose-800">
                  ${Number(orderConfirmed.total).toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-warm-500 font-medium">
                  Delivery Destination:
                </span>
                <span className="text-warm-800 text-right">
                  {orderConfirmed.shippingAddress?.street},{' '}
                  {orderConfirmed.shippingAddress?.city}
                </span>
              </div>

            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
              <button
                onClick={onClose}
                className="px-6 py-3 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all"
              >
                Continue Exploring Marketplace
              </button>
            </div>

          </div>

        ) : (

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">

            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* Left Column: Shipping & Payment Details */}
              <div className="lg:col-span-7 space-y-5">

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h3 className="font-serif text-sm font-bold text-warm-900 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-rose-700" />
                      <span>Shipping Destination</span>
                    </h3>
                    <div className="flex items-center gap-1.5">
                      {savedAddresses.length > 0 && (
                        <select
                          aria-label="Saved shipping addresses"
                          value={formData.addressId || ''}
                          onChange={(e) => {
                            const selected = savedAddresses.find(a => a.id === e.target.value);
                            if (selected) {
                              setFormData(prev => ({
                                ...prev,
                                addressId: selected.id,
                                name: selected.name || prev.name,
                                email: selected.email || prev.email,
                                street: selected.street || '',
                                city: selected.city || '',
                                state: selected.state || '',
                                postalCode: selected.postalCode || '',
                                country: selected.country || ''
                              }));
                            }
                          }}
                          className="text-[11px] px-2 py-1 rounded-lg border border-warm-300 bg-warm-50 text-warm-800 focus:outline-none focus:ring-2 focus:ring-rose-400 max-w-[160px]"
                        >
                          <option value="">-- New Address --</option>
                          {savedAddresses.map(addr => (
                            <option key={addr.id} value={addr.id}>
                              {addr.street}, {addr.city}
                            </option>
                          ))}
                        </select>
                      )}
                      {formData.addressId && onDeleteAddress && (
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteAddress(formData.addressId);
                            setFormData(prev => ({
                              ...prev,
                              addressId: '',
                              street: '',
                              city: '',
                              state: '',
                              postalCode: '',
                              country: ''
                            }));
                          }}
                          title="Delete selected address"
                          className="p-1.5 rounded-lg border border-warm-200 text-warm-500 hover:text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {savedAddresses.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFormData(prev => ({
                              ...prev,
                              addressId: '',
                              street: '',
                              city: '',
                              state: '',
                              postalCode: '',
                              country: ''
                            }))
                          }
                          title="Add new address"
                          className="p-1.5 rounded-lg border border-warm-200 text-warm-600 hover:text-rose-700 hover:bg-rose-50"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">

                    <div>
                      <label className="block text-warm-700 font-medium mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={e =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-warm-700 font-medium mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={e =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-warm-700 font-medium mb-1">
                        Street Address
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.street}
                        onChange={e =>
                          setFormData({ ...formData, street: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-warm-700 font-medium mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.city}
                        onChange={e =>
                          setFormData({ ...formData, city: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-warm-700 font-medium mb-1">
                        State / Province
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.state}
                        onChange={e =>
                          setFormData({ ...formData, state: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-warm-700 font-medium mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.postalCode}
                        onChange={e =>
                          setFormData({ ...formData, postalCode: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-warm-700 font-medium mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.country}
                        onChange={e =>
                          setFormData({ ...formData, country: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-warm-300 focus:ring-2 focus:ring-rose-400 focus:outline-none"
                      />
                    </div>

                  </div>
                </div>

                {/* Payment Options */}
                <div>
                  <h3 className="font-serif text-sm font-bold text-warm-900 mb-3 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-rose-700" />
                    <span>Payment Method</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">

                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, paymentMethod: 'card' })
                      }
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        formData.paymentMethod === 'card'
                          ? 'border-rose-600 bg-rose-50/60 ring-2 ring-rose-200'
                          : 'border-warm-200 bg-white hover:bg-warm-50'
                      }`}
                    >
                      <CreditCard className={`w-4 h-4 mb-2 ${
                        formData.paymentMethod === 'card'
                          ? 'text-rose-700'
                          : 'text-warm-500'
                      }`} />
                      <span className="font-bold text-warm-900">Card</span>
                      <span className="text-[10px] text-warm-500">
                        Secure Instant
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, paymentMethod: 'upi' })
                      }
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        formData.paymentMethod === 'upi'
                          ? 'border-rose-600 bg-rose-50/60 ring-2 ring-rose-200'
                          : 'border-warm-200 bg-white hover:bg-warm-50'
                      }`}
                    >
                      <Banknote className={`w-4 h-4 mb-2 ${
                        formData.paymentMethod === 'upi'
                          ? 'text-rose-700'
                          : 'text-warm-500'
                      }`} />
                      <span className="font-bold text-warm-900">UPI / QR</span>
                      <span className="text-[10px] text-warm-500">
                        Direct Artisan
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, paymentMethod: 'cod' })
                      }
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                        formData.paymentMethod === 'cod'
                          ? 'border-rose-600 bg-rose-50/60 ring-2 ring-rose-200'
                          : 'border-warm-200 bg-white hover:bg-warm-50'
                      }`}
                    >
                      <Truck className={`w-4 h-4 mb-2 ${
                        formData.paymentMethod === 'cod'
                          ? 'text-rose-700'
                          : 'text-warm-500'
                      }`} />
                      <span className="font-bold text-warm-900">
                        Pay on Arrival
                      </span>
                      <span className="text-[10px] text-warm-500">
                        Upon Delivery
                      </span>
                    </button>

                  </div>

                  {formData.paymentMethod !== 'cod' && (
                    <div className="mt-3 p-2.5 rounded-xl bg-warm-50 border border-warm-200 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-warm-600 font-medium">
                        Test Mode Outcome:
                      </span>
                      <select
                        aria-label="Test mode payment outcome"
                        value={formData.paymentOutcome}
                        onChange={e =>
                          setFormData({ ...formData, paymentOutcome: e.target.value })
                        }
                        className="px-2 py-1 rounded-lg border border-warm-300 bg-white text-warm-800 font-semibold focus:outline-none focus:ring-2 focus:ring-rose-400"
                      >
                        <option value="success">Success (Paid)</option>
                        <option value="pending">Pending Confirmation</option>
                        <option value="failed">Simulate Failed Payment</option>
                        <option value="cancelled">Simulate Cancelled</option>
                      </select>
                    </div>
                  )}
                </div>

              </div>

              {/* Right Column: Order Summary & Impact */}
              <div className="lg:col-span-5 bg-warm-50/80 p-5 rounded-2xl border border-warm-200 space-y-4">

                <h3 className="font-serif text-sm font-bold text-warm-900">
                  Order Summary ({cartItems.length} items)
                </h3>

                <div className="max-h-48 overflow-y-auto space-y-2.5 pr-1 divide-y divide-warm-200/60">

                  {cartItems.map(item => (
                    <div
                      key={item.id}
                      className="pt-2 flex items-center justify-between text-xs gap-3"
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <img
                          src={item.images?.[0]}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover bg-warm-200 flex-shrink-0"
                        />

                        <div className="truncate">
                          <p className="font-medium text-warm-900 truncate">
                            {item.title}
                          </p>
                          <p className="text-[10px] text-rose-700">
                            Qty: {item.quantity} • By {item.artisan?.name}
                          </p>
                        </div>
                      </div>

                      <span className="font-bold text-warm-900 whitespace-nowrap">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}

                </div>

                <div className="border-t border-warm-200 pt-3 space-y-1.5 text-xs text-warm-600">

                  <div className="flex justify-between">
                    <span>Items Subtotal</span>
                    <span className="font-medium text-warm-900">
                      ${subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span>
                      {shipping === 0
                        ? <strong className="text-emerald-700">FREE</strong>
                        : `$${shipping.toFixed(2)}`}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm font-bold text-warm-900 pt-2 border-t border-warm-200">
                    <span>Total Due</span>
                    <span className="font-serif text-base text-rose-800">
                      ${total.toFixed(2)}
                    </span>
                  </div>

                </div>

                {/* Direct Impact Badge */}
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2">
                  <Heart className="w-4 h-4 text-rose-600 fill-rose-600 flex-shrink-0 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    <strong>100% of the profits</strong> from this order go
                    directly to the artisan women makers.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-6 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {loading
                      ? 'Processing Order...'
                      : `Place Order • $${total.toFixed(2)}`}
                  </span>
                </button>

              </div>

            </div>
          </form>

        )}

      </div>
    </div>
  );
}
