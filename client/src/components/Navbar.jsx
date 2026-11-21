import React, { useState } from 'react';
import { ShoppingBag, Heart, Search, Menu, X, Sparkles, User, ChevronRight, LogOut, Shield, Store, Package } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ 
  cartCount = 0, 
  wishlistCount = 0, 
  onOpenCart, 
  onSearchChange,
  searchQuery = '',
  onOpenAuthModal,
  onOpenStudio,
  onOpenCustomerDashboard,
  onOpenAdminDashboard
}) {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-warm-50/90 backdrop-blur-md border-b border-warm-200">
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-dusty-light via-rose-100 to-warm-100 text-rose-900 text-xs sm:text-sm py-2 px-4 text-center font-medium border-b border-rose-200/60 flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-rose-600 animate-pulse hidden sm:inline" />
        <span>Empowering <strong>500+ Women Entrepreneurs</strong> across 14 countries. Free shipping on orders over $75.</span>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-warm-700 hover:text-rose-700 focus:outline-none"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Brand Logo */}
          <div className="flex-shrink-0 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-400 to-rose-700 flex items-center justify-center text-white shadow-soft font-serif text-xl font-bold">
              🌸
            </div>
            <div>
              <a href="#" className="font-serif text-2xl font-bold tracking-tight text-warm-900 hover:text-rose-800 transition-colors">
                SheCommerce
              </a>
              <p className="text-[10px] tracking-widest uppercase font-semibold text-rose-700 -mt-1">
                Women-Owned Marketplace
              </p>
            </div>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden lg:flex flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search handcrafted jewelry, skincare, ceramics..."
                className="w-full bg-white pl-10 pr-4 py-2.5 rounded-full border border-warm-300 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 focus:border-transparent transition-all placeholder:text-warm-400 shadow-sm"
              />
              <Search className="w-4 h-4 text-warm-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium text-warm-700">
            <a href="#categories" className="hover:text-rose-700 transition-colors">Categories</a>
            <a href="#products" className="hover:text-rose-700 transition-colors">Featured Goods</a>
            <a href="#spotlight" className="hover:text-rose-700 transition-colors">Meet Artisans</a>
            <a href="#impact" className="hover:text-rose-700 transition-colors">Our Mission</a>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            {/* Become a Seller Badge / Studio Button */}
            {user?.role !== 'seller' ? (
              <button
                onClick={() => onOpenAuthModal('register-seller')}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-rose-800 bg-rose-50 border border-rose-200 hover:bg-rose-100 hover:border-rose-300 transition-all shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                <span>Sell With Us</span>
              </button>
            ) : (
              <button
                onClick={onOpenStudio}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-rose-700 hover:bg-rose-800 shadow-xs transition-all transform hover:-translate-y-0.5"
              >
                <Store className="w-3.5 h-3.5" />
                <span>My Studio 🌸</span>
              </button>
            )}

            {/* Wishlist Icon -> Opens Customer Dashboard Wishlist */}
            <button
              onClick={onOpenCustomerDashboard}
              className="relative p-2 text-warm-700 hover:text-rose-700 transition-colors rounded-full hover:bg-warm-100"
              aria-label="Wishlist"
              title="View Wishlist & Orders"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-fade-in">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Bag Icon with Drawer Trigger */}
            <button
              onClick={onOpenCart}
              className="relative p-2 text-warm-700 hover:text-rose-700 transition-colors rounded-full hover:bg-warm-100"
              aria-label="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-fade-in">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Account / Profile Button */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1 pl-2 pr-3 rounded-full bg-white border border-warm-300 hover:border-rose-400 transition-all shadow-xs"
                >
                  <img
                    src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
                    alt={user.name}
                    className="w-7 h-7 rounded-full object-cover bg-rose-100"
                  />
                  <span className="text-xs font-semibold text-warm-900 max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <span className="text-[10px] text-warm-500">▼</span>
                </button>

                {/* Dropdown Menu */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white shadow-xl border border-warm-200 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-warm-100">
                      <p className="text-xs font-bold text-warm-900">{user.name}</p>
                      <p className="text-[11px] text-warm-500 truncate">{user.email}</p>
                      <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        user.role === 'seller' ? 'bg-rose-100 text-rose-800' : user.role === 'admin' ? 'bg-warm-900 text-amber-300' : 'bg-warm-100 text-warm-700'
                      }`}>
                        {user.role === 'seller' ? '🌸 Entrepreneur' : user.role === 'admin' ? '👑 Admin' : '🛍️ Buyer'}
                      </span>
                    </div>

                    <div className="py-1 border-b border-warm-100 text-xs">
                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          onOpenCustomerDashboard();
                        }}
                        className="w-full text-left px-4 py-2 text-warm-700 hover:bg-rose-50 hover:text-rose-900 flex items-center gap-2 transition-colors"
                      >
                        <Package className="w-3.5 h-3.5 text-rose-600" />
                        <span>My Orders & Wishlist</span>
                      </button>

                      {user.role === 'seller' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            onOpenStudio();
                          }}
                          className="w-full text-left px-4 py-2 text-warm-700 hover:bg-rose-50 hover:text-rose-900 flex items-center gap-2 transition-colors"
                        >
                          <Store className="w-3.5 h-3.5 text-rose-600" />
                          <span>Seller Studio & Orders</span>
                        </button>
                      )}

                      {user.role === 'admin' && (
                        <button
                          onClick={() => {
                            setUserDropdownOpen(false);
                            onOpenAdminDashboard();
                          }}
                          className="w-full text-left px-4 py-2 text-warm-700 hover:bg-rose-50 hover:text-rose-900 flex items-center gap-2 transition-colors"
                        >
                          <Shield className="w-3.5 h-3.5 text-amber-600" />
                          <span>Admin Governance Hub</span>
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-4 py-2 text-xs text-rose-700 hover:bg-rose-50 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => onOpenAuthModal('login')}
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-warm-900 hover:bg-rose-900 transition-colors shadow-soft"
              >
                <User className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}

          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-warm-200 bg-warm-50 px-4 py-4 space-y-3 animate-fade-in">
          <div className="relative w-full mb-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search marketplace..."
              className="w-full bg-white pl-9 pr-4 py-2 rounded-full border border-warm-300 text-xs focus:outline-none focus:ring-2 focus:ring-rose-400 shadow-xs"
            />
            <Search className="w-3.5 h-3.5 text-warm-400 absolute left-3 top-2.5" />
          </div>

          <div className="space-y-2 text-sm font-medium text-warm-800">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenCustomerDashboard();
              }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-warm-100 flex items-center justify-between"
            >
              <span>My Orders & Wishlist</span>
              <ChevronRight className="w-4 h-4 text-warm-400" />
            </button>

            {user?.role === 'seller' && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenStudio();
                }}
                className="w-full text-left py-2 px-3 rounded-lg bg-rose-50 text-rose-800 font-bold flex items-center justify-between"
              >
                <span>🌸 Seller Studio & Orders</span>
                <ChevronRight className="w-4 h-4 text-rose-600" />
              </button>
            )}

            {user?.role === 'admin' && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdminDashboard();
                }}
                className="w-full text-left py-2 px-3 rounded-lg bg-warm-900 text-amber-300 font-bold flex items-center justify-between"
              >
                <span>👑 Admin Governance Hub</span>
                <ChevronRight className="w-4 h-4 text-amber-300" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
