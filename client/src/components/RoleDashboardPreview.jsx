
import React, { useState } from 'react';
import {
  Store,
  Shield,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Package
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config/api';

export default function RoleDashboardPreview({ currentView, onSwitchView }) {
  const { user, token, logout, loginAsDemo } = useAuth();
  const [apiResponse, setApiResponse] = useState(null);
  const [testingEndpoint, setTestingEndpoint] = useState(false);

  if (!user) return null;

  const testApiAccess = async (endpoint) => {
    setTestingEndpoint(true);
    setApiResponse(null);

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/${endpoint}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();

      setApiResponse({
        status: res.status,
        success: res.ok,
        message: data.message || JSON.stringify(data)
      });
    } catch {
      setApiResponse({
        status: 'Offline',
        success: false,
        message: 'Could not reach the backend server.'
      });
    } finally {
      setTestingEndpoint(false);
    }
  };

  return (
    <div className="bg-gradient-to-r from-warm-100 via-rose-50 to-warm-100 border-b border-rose-200/80 py-3.5 px-4 sm:px-6 lg:px-8 text-warm-900 transition-all animate-fade-in">

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">

        {/* Left: Role Info & User greeting */}
        <div className="flex items-center gap-3">

          <div className="relative">
            <img
              src={
                user.avatar ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`
              }
              alt={user.name}
              className="w-10 h-10 rounded-full border-2 border-white shadow-soft object-cover"
            />

            <span className="absolute -bottom-1 -right-1 text-xs">
              {user.role === 'seller'
                ? '🌸'
                : user.role === 'admin'
                ? '👑'
                : '🛍️'}
            </span>
          </div>

          <div>

            <div className="flex items-center gap-2">

              <span className="font-serif font-bold text-sm sm:text-base text-warm-900">
                {user.name}
              </span>

              {/* Role Badge */}
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  user.role === 'seller'
                    ? 'bg-rose-700 text-white shadow-xs'
                    : user.role === 'admin'
                    ? 'bg-warm-900 text-amber-300 shadow-xs'
                    : 'bg-warm-200 text-warm-800'
                }`}
              >
                {user.role === 'seller'
                  ? 'Woman Entrepreneur'
                  : user.role === 'admin'
                  ? 'Platform Admin'
                  : 'Buyer'}
              </span>

              {user.role === 'seller' && user.isVerified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>Verified Maker</span>
                </span>
              )}

            </div>

            <p className="text-xs text-warm-600">
              {user.role === 'seller'
                ? `${user.businessName || 'Artisan Studio'} • ${user.craftCategory || 'Handcrafted'}`
                : user.role === 'admin'
                ? 'SheCommerce Platform Oversight & Verification Queue'
                : 'Empowering independent women-owned businesses'}
            </p>

          </div>
        </div>

        {/* Right: Actions, Studio Switcher, and API Tester */}
        <div className="flex flex-wrap items-center gap-2">

          {/* Customer Dashboard Toggle */}
          {user.role === 'customer' && (
            <button
              onClick={() =>
                onSwitchView(
                  currentView === 'customer-dashboard'
                    ? 'marketplace'
                    : 'customer-dashboard'
                )
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-soft flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5 ${
                currentView === 'customer-dashboard'
                  ? 'bg-warm-900 text-white hover:bg-warm-800'
                  : 'bg-rose-700 text-white hover:bg-rose-800'
              }`}
            >
              {currentView === 'customer-dashboard' ? (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Back to Marketplace</span>
                </>
              ) : (
                <>
                  <Package className="w-3.5 h-3.5" />
                  <span>My Orders & Account</span>
                </>
              )}
            </button>
          )}

          {/* Admin Dashboard Toggle */}
          {user.role === 'admin' && (
            <button
              onClick={() =>
                onSwitchView(
                  currentView === 'admin-dashboard'
                    ? 'marketplace'
                    : 'admin-dashboard'
                )
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-soft flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5 ${
                currentView === 'admin-dashboard'
                  ? 'bg-warm-900 text-white hover:bg-warm-800'
                  : 'bg-warm-900 text-amber-300 hover:bg-rose-950'
              }`}
            >
              {currentView === 'admin-dashboard' ? (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Back to Marketplace</span>
                </>
              ) : (
                <>
                  <Shield className="w-3.5 h-3.5 text-amber-300" />
                  <span>Admin Hub & Governance 👑</span>
                </>
              )}
            </button>
          )}

          {/* Seller Studio Toggle */}
          {(user.role === 'seller' || user.role === 'admin') && (
            <button
              onClick={() =>
                onSwitchView(
                  currentView === 'seller-studio'
                    ? 'marketplace'
                    : 'seller-studio'
                )
              }
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-soft flex items-center gap-1.5 transition-all transform hover:-translate-y-0.5 ${
                currentView === 'seller-studio'
                  ? 'bg-warm-900 text-white hover:bg-warm-800'
                  : 'bg-rose-700 text-white hover:bg-rose-800'
              }`}
            >
              {currentView === 'seller-studio' ? (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Back to Marketplace</span>
                </>
              ) : (
                <>
                  <Store className="w-3.5 h-3.5" />
                  <span>Open Seller Studio 🌸</span>
                </>
              )}
            </button>
          )}

          {/* Live RBAC Verification Button */}
          {user.role === 'seller' && (
            <button
              onClick={() => testApiAccess('seller-zone')}
              disabled={testingEndpoint}
              className="px-3 py-1.5 rounded-full bg-white border border-rose-300 hover:border-rose-500 text-rose-800 text-xs font-semibold shadow-xs hover:bg-rose-50 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3 text-rose-600" />
              <span>
                {testingEndpoint ? 'Verifying...' : 'Test RBAC'}
              </span>
            </button>
          )}

          {/* Quick Demo Role Switcher */}
          <div className="flex items-center gap-1 bg-white/80 p-1 rounded-full border border-warm-200">

            <span className="text-[10px] text-warm-500 font-semibold px-2">
              Role:
            </span>

            <button
              onClick={async () => {
                await loginAsDemo('customer');
                onSwitchView('marketplace');
              }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                user.role === 'customer'
                  ? 'bg-warm-800 text-white'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              Buyer
            </button>

            <button
              onClick={async () => {
                await loginAsDemo('seller');
                onSwitchView('seller-studio');
              }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                user.role === 'seller'
                  ? 'bg-rose-700 text-white'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              Seller
            </button>

            <button
              onClick={async () => {
                await loginAsDemo('admin');
                onSwitchView('admin-dashboard');
              }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                user.role === 'admin'
                  ? 'bg-warm-900 text-amber-300'
                  : 'text-warm-700 hover:bg-warm-100'
              }`}
            >
              Admin
            </button>

          </div>

          {/* Log Out */}
          <button
            onClick={() => {
              logout();
              onSwitchView('marketplace');
            }}
            className="text-xs text-warm-600 hover:text-rose-700 font-medium px-2 py-1 underline"
          >
            Sign Out
          </button>

        </div>
      </div>

      {/* Live API Tester Result Pill */}
      {apiResponse && (
        <div className="max-w-7xl mx-auto mt-2 text-xs flex items-center gap-2 p-2 rounded-xl bg-white border border-rose-200 animate-fade-in shadow-xs">

          <span
            className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${
              apiResponse.success
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            HTTP {apiResponse.status}
          </span>

          <span className="text-warm-800 flex-1">
            {apiResponse.message}
          </span>

          <button
            onClick={() => setApiResponse(null)}
            className="text-warm-400 hover:text-warm-700 text-xs px-1"
          >
            ✕
          </button>

        </div>
      )}

    </div>
  );
}
