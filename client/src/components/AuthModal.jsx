import React, { useState } from 'react';
import { X, Sparkles, User, Store, Shield, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal({ isOpen, onClose, initialTab = 'login' }) {
  const { login, register, loginAsDemo, error, setError } = useAuth();
  
  const [activeTab, setActiveTab] = useState(initialTab); // 'login' | 'register-customer' | 'register-seller'
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    businessName: '',
    craftCategory: 'Handcrafted Jewelry'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError(null);
  };

  const handleTabSwitch = (tab) => {
    setActiveTab(tab);
    setError(null);
    setSuccessMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage('');

    try {
      if (activeTab === 'login') {
        const res = await login(formData.email, formData.password);
        if (res.success) {
          onClose();
        }
      } else {
        const isSeller = activeTab === 'register-seller';
        const payload = {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: isSeller ? 'seller' : 'customer',
          businessName: isSeller ? formData.businessName : undefined,
          craftCategory: isSeller ? formData.craftCategory : undefined
        };

        const res = await register(payload);
        if (res.success) {
          setSuccessMessage(res.message || 'Account created successfully!');
          setTimeout(() => {
            onClose();
          }, 1200);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoClick = async (role) => {
    setIsSubmitting(true);
    await loginAsDemo(role);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-warm-900/50 backdrop-blur-xs transition-opacity animate-fade-in"
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
        <div className="relative transform overflow-hidden rounded-3xl bg-warm-50 text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-lg border border-warm-200">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-dusty-light via-rose-100 to-warm-100 p-6 pb-5 border-b border-rose-200/80 relative">
            <button
              onClick={onClose}
              className="absolute top-5 right-5 p-1.5 rounded-full text-warm-500 hover:text-warm-800 hover:bg-white/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-8 rounded-full bg-rose-700 text-white flex items-center justify-center text-sm font-bold shadow-xs">
                🌸
              </span>
              <span className="font-serif text-xl font-bold text-warm-900">SheCommerce</span>
            </div>
            <h3 className="font-serif text-lg font-bold text-warm-900">
              Welcome to the Women's Artisan Marketplace
            </h3>
            <p className="text-xs text-warm-600 mt-0.5">
              Support women-owned small businesses and explore conscious creations.
            </p>

            {/* Quick Demo Login Bar */}
            <div className="mt-4 pt-3 border-t border-rose-200/60">
              <div className="flex items-center justify-between text-[11px] font-semibold text-rose-900 mb-1.5">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                  <span>One-Click Test Accounts:</span>
                </span>
                <span className="text-[10px] text-warm-500 font-normal">Click to test roles</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleDemoClick('customer')}
                  className="px-2.5 py-1.5 rounded-xl bg-white border border-rose-200 hover:border-rose-400 hover:bg-rose-50 text-[11px] font-semibold text-warm-800 transition-all shadow-xs flex items-center justify-center gap-1"
                >
                  <User className="w-3 h-3 text-warm-600" />
                  <span>Buyer</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoClick('seller')}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-[11px] font-semibold text-white transition-all shadow-xs flex items-center justify-center gap-1"
                >
                  <Store className="w-3 h-3 text-rose-200" />
                  <span>Entrepreneur</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoClick('admin')}
                  className="px-2.5 py-1.5 rounded-xl bg-warm-900 hover:bg-warm-800 text-[11px] font-semibold text-white transition-all shadow-xs flex items-center justify-center gap-1"
                >
                  <Shield className="w-3 h-3 text-amber-400" />
                  <span>Admin</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex border-b border-warm-200 bg-white">
            <button
              onClick={() => handleTabSwitch('login')}
              className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'login'
                  ? 'border-rose-700 text-rose-800 bg-warm-50/50'
                  : 'border-transparent text-warm-500 hover:text-warm-800'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => handleTabSwitch('register-customer')}
              className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'register-customer'
                  ? 'border-rose-700 text-rose-800 bg-warm-50/50'
                  : 'border-transparent text-warm-500 hover:text-warm-800'
              }`}
            >
              Buyer Sign Up
            </button>
            <button
              onClick={() => handleTabSwitch('register-seller')}
              className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all ${
                activeTab === 'register-seller'
                  ? 'border-rose-700 text-rose-800 bg-warm-50/50'
                  : 'border-transparent text-warm-500 hover:text-warm-800'
              }`}
            >
              Sell with Us 🌸
            </button>
          </div>

          {/* Form Content */}
          <div className="p-6">
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Name field (for registration) */}
              {activeTab !== 'login' && (
                <div>
                  <label className="block text-xs font-semibold text-warm-700 mb-1">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g., Meera Patel"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                </div>
              )}

              {/* Seller-specific fields */}
              {activeTab === 'register-seller' && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-warm-700 mb-1">
                      Business / Studio Name
                    </label>
                    <input
                      type="text"
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleChange}
                      placeholder="e.g., Saffron & Sage Botanicals"
                      required
                      className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-warm-700 mb-1">
                      Primary Craft Category
                    </label>
                    <select
                      name="craftCategory"
                      value={formData.craftCategory}
                      onChange={handleChange}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    >
                      <option value="Handcrafted Jewelry">Handcrafted Jewelry</option>
                      <option value="Natural Skincare">Natural Skincare</option>
                      <option value="Handwoven Textiles">Handwoven Textiles</option>
                      <option value="Ceramics & Decor">Ceramics & Decor</option>
                      <option value="Botanical Candles">Botanical Candles</option>
                      <option value="Artisan Pantry & Teas">Artisan Pantry & Teas</option>
                    </select>
                  </div>
                </>
              )}

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-warm-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={activeTab === 'login' ? 'e.g., meera@saffronsage.com' : 'you@example.com'}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-warm-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:outline-none focus:ring-2 focus:ring-rose-400"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 transition-all shadow-soft flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <span>
                      {activeTab === 'login' 
                        ? 'Sign In to SheCommerce' 
                        : activeTab === 'register-seller' 
                        ? 'Submit Entrepreneur Application' 
                        : 'Create Buyer Account'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>

            </form>

            {/* Quick credentials hint */}
            {activeTab === 'login' && (
              <div className="mt-4 p-2.5 rounded-xl bg-warm-100 text-[11px] text-warm-600 text-center">
                <span>Demo Passwords: <strong>customer123</strong>, <strong>seller123</strong>, <strong>admin123</strong></span>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

