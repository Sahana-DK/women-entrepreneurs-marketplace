import React from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';

export default function CartDrawer({ isOpen, onClose, cartItems, onUpdateQuantity, onRemoveItem, onProceedToCheckout }) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-warm-900/40 backdrop-blur-xs transition-opacity animate-fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          
          {/* Header */}
          <div className="p-6 border-b border-warm-200 flex items-center justify-between bg-warm-50">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-rose-700" />
              <h2 className="font-serif text-lg font-bold text-warm-900">Your Basket</h2>
              <span className="text-xs bg-rose-100 text-rose-800 font-semibold px-2 py-0.5 rounded-full">
                {cartItems.reduce((acc, item) => acc + item.quantity, 0)} items
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-warm-400 hover:text-warm-700 hover:bg-warm-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
                  <ShoppingBag className="w-8 h-8 opacity-60" />
                </div>
                <h3 className="font-serif text-base font-bold text-warm-900">Your basket is empty</h3>
                <p className="text-xs text-warm-500 mt-1 max-w-xs mx-auto">
                  Discover handcrafted treasures from independent women artisans to fill your cart.
                </p>
                <button
                  onClick={onClose}
                  className="mt-5 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 transition-all"
                >
                  Start Exploring
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 rounded-2xl border border-warm-200 bg-warm-50/40"
                >
                  <img
                    src={item.images?.[0] || ''}
                    alt={item.title}
                    className="w-18 h-18 w-20 h-20 object-cover rounded-xl bg-warm-100"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-serif font-bold text-warm-900 line-clamp-1">
                          {item.title}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-warm-400 hover:text-rose-600 transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-rose-700 font-medium">By {item.artisan?.name || 'Artisan Maker'}</p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm font-bold text-warm-900">${item.price}</span>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center border border-warm-300 rounded-full bg-white px-2 py-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="p-1 text-warm-600 hover:text-rose-700 disabled:opacity-40"
                          disabled={item.quantity <= 1}
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-2 text-warm-900">{item.quantity}</span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-warm-600 hover:text-rose-700"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Subtotal & Checkout */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-warm-200 bg-warm-50 space-y-4">
              <div className="space-y-1.5 text-xs text-warm-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-warm-900">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Direct Artisan Contribution</span>
                  <span className="text-emerald-700 font-semibold">100%</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-warm-900 pt-2 border-t border-warm-200">
                  <span>Total Due</span>
                  <span className="font-serif text-lg text-rose-800">${subtotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={onProceedToCheckout}
                className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

