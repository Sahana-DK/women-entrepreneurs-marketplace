import React, { useState } from 'react';
import { Send, Heart, Sparkles } from 'lucide-react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="bg-warm-100 border-t border-warm-300 text-warm-800 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-warm-200">
          
          {/* Brand & Mission (2 cols on lg) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-400 to-rose-700 flex items-center justify-center text-white text-lg">
                🌸
              </div>
              <span className="font-serif text-2xl font-bold tracking-tight text-warm-900">
                SheCommerce
              </span>
            </div>
            <p className="text-xs sm:text-sm text-warm-600 max-w-sm leading-relaxed font-light">
              SheCommerce is a dedicated digital marketplace empowering women entrepreneurs, master craftswomen, and sustainable brands with direct access to mindful global buyers.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-rose-800 font-medium">
              <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
              <span>100% of proceeds support independent women founders.</span>
            </div>
          </div>

          {/* Column: Marketplace */}
          <div>
            <h4 className="font-serif text-sm font-bold text-warm-900 uppercase tracking-wider mb-4">
              Explore
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-warm-600">
              <li><a href="#categories" className="hover:text-rose-700 transition-colors">Handcrafted Jewelry</a></li>
              <li><a href="#categories" className="hover:text-rose-700 transition-colors">Botanical Skincare</a></li>
              <li><a href="#categories" className="hover:text-rose-700 transition-colors">Artisan Ceramics</a></li>
              <li><a href="#categories" className="hover:text-rose-700 transition-colors">Heritage Textiles</a></li>
              <li><a href="#products" className="hover:text-rose-700 transition-colors">Featured Goods</a></li>
            </ul>
          </div>

          {/* Column: For Artisans */}
          <div>
            <h4 className="font-serif text-sm font-bold text-warm-900 uppercase tracking-wider mb-4">
              For Entrepreneurs
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-warm-600">
              <li>
                <button 
                  onClick={() => alert("✨ Seller Portal: Phase 2 will feature registration, storefront setup, and AI listing tools!")}
                  className="hover:text-rose-700 transition-colors text-left"
                >
                  Apply to Sell
                </button>
              </li>
              <li>
                <button 
                  onClick={() => alert("🤖 AI Tooling: Coming in Phase 2 for automatic product descriptions!")}
                  className="hover:text-rose-700 transition-colors text-left"
                >
                  AI Listing Assistant
                </button>
              </li>
              <li><a href="#spotlight" className="hover:text-rose-700 transition-colors">Artisan Spotlights</a></li>
              <li><a href="#impact" className="hover:text-rose-700 transition-colors">Seller Standards & Ethics</a></li>
            </ul>
          </div>

          {/* Column: Newsletter */}
          <div>
            <h4 className="font-serif text-sm font-bold text-warm-900 uppercase tracking-wider mb-4">
              Join Our Circle
            </h4>
            <p className="text-xs text-warm-600 mb-3 font-light">
              Receive artisan stories, new collection drops, and exclusive maker interviews.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="w-full bg-white text-xs px-3.5 py-2.5 rounded-full border border-warm-300 focus:outline-none focus:ring-2 focus:ring-rose-400 placeholder:text-warm-400"
                  required
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1 p-1.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white transition-colors"
                  aria-label="Subscribe"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              {subscribed && (
                <p className="text-[11px] text-emerald-700 font-semibold animate-fade-in">
                  ✨ Welcome to the SheCommerce sisterhood!
                </p>
              )}
            </form>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-warm-500 gap-4">
          <p>© {new Date().getFullYear()} SheCommerce Inc. Dedicated to women entrepreneurs globally.</p>
          <div className="flex items-center space-x-6">
            <a href="#" className="hover:text-rose-700 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-rose-700 transition-colors">Terms of Fair Trade</a>
            <a href="#" className="hover:text-rose-700 transition-colors">Artisan Code of Ethics</a>
          </div>
        </div>

      </div>
    </footer>
  );
}

