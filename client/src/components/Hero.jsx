import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck, HeartHandshake, Leaf } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-warm-100/70 via-warm-50 to-warm-50 py-12 md:py-20 border-b border-warm-200">
      {/* Subtle background decorative shapes */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-rose-200/30 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 rounded-full bg-amber-100/40 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headline and Call-to-Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Pill tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200/80 text-rose-800 text-xs sm:text-sm font-medium shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-rose-600" />
              <span>Exclusively Empowering Women-Owned Small Businesses</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-warm-900 leading-[1.15]">
              Crafted with Soul by <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-700 via-rose-600 to-warm-800 italic">
                Women Entrepreneurs
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-warm-700 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light">
              Step into an intimate marketplace of handcrafted jewelry, organic botanicals, and slow-crafted home decor. Every purchase puts direct income into the hands of visionary female artisans.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-2">
              <a
                href="#products"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft hover:shadow-card transition-all transform hover:-translate-y-0.5"
              >
                <span>Shop Artisanal Collections</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#spotlight"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-sm font-semibold text-warm-800 bg-white border border-warm-300 hover:border-rose-300 hover:bg-warm-100 transition-all"
              >
                <span>Meet the Makers</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="pt-8 grid grid-cols-3 gap-4 border-t border-warm-200/80 text-left">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-5 h-5 text-rose-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-warm-900">100% Verified</p>
                  <p className="text-[11px] text-warm-500">Women-owned ventures</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <HeartHandshake className="w-5 h-5 text-rose-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-warm-900">Fair Trade</p>
                  <p className="text-[11px] text-warm-500">Direct artisan payout</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Leaf className="w-5 h-5 text-rose-700 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-warm-900">Mindful Craft</p>
                  <p className="text-[11px] text-warm-500">Eco-conscious small batches</p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Visual Composition */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Main Feature Image */}
              <div className="relative rounded-3xl overflow-hidden shadow-card border-4 border-white bg-warm-200 aspect-[4/5]">
                <img
                  src="https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80"
                  alt="Woman artisan in her ceramics and botanical studio"
                  className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-warm-900/60 via-transparent to-transparent" />
                
                {/* Floating Bottom Caption */}
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="text-xs font-semibold tracking-wider uppercase text-rose-200">Featured Artisan</p>
                  <h3 className="text-lg font-serif font-bold">Meera Patel</h3>
                  <p className="text-xs text-warm-100 opacity-90">Founder of Saffron & Sage Botanicals • Jaipur</p>
                </div>
              </div>

              {/* Floating Review / Accent Card */}
              <div className="absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-card border border-warm-200 max-w-[220px] hidden sm:block animate-fade-in">
                <div className="flex items-center gap-1 text-amber-500 text-xs mb-1">
                  {"★".repeat(5)}
                </div>
                <p className="text-xs font-medium text-warm-800 leading-snug">
                  "Every piece tells a story of perseverance and artisan heritage."
                </p>
                <p className="text-[10px] text-rose-700 font-semibold mt-1">— Verified Patron</p>
              </div>

              {/* Floating Impact Pill */}
              <div className="absolute -top-4 -right-4 bg-rose-50 border border-rose-200 px-4 py-2 rounded-2xl shadow-soft text-center hidden sm:block">
                <span className="block text-rose-800 font-serif font-bold text-lg">1,200+</span>
                <span className="text-[10px] uppercase tracking-wider text-rose-600 font-medium">Handmade Creations</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

