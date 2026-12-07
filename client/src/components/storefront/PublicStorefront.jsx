import React, { useState } from 'react';
import { ArrowLeft, MapPin, Award, CheckCircle2, Star, ShoppingBag, Heart, Sparkles, MessageCircle, Share2, Check, ShieldCheck, HeartHandshake, Leaf } from 'lucide-react';

export default function PublicStorefront({
  seller,
  products = [],
  onAddToCart,
  wishlist = [],
  onToggleWishlist,
  onBackToMarketplace,
  onViewProduct,
}) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('creations'); // 'creations' | 'story' | 'reviews'
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryText, setInquiryText] = useState('');

  if (!seller) return null;

  // Filter products by this seller
  const sellerProducts = products.filter(p => 
    p.artisan?.id === seller.id || 
    p.sellerId === seller.id ||
    (seller.name && p.artisan?.name?.toLowerCase() === seller.name.toLowerCase())
  );

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendInquiry = (e) => {
    e.preventDefault();
    if (!inquiryText) return;
    setInquirySent(true);
    setTimeout(() => {
      setInquirySent(false);
      setInquiryOpen(false);
      setInquiryText('');
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-warm-50 pb-20 animate-fade-in font-sans">
      
      {/* Top Breadcrumb Bar */}
      <div className="bg-white/80 backdrop-blur-md border-b border-warm-200 py-3 px-4 sm:px-6 lg:px-8 sticky top-20 z-30">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <button
            onClick={onBackToMarketplace}
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 hover:text-rose-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Marketplace</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-warm-300 bg-white hover:bg-warm-100 text-xs font-semibold text-warm-700 transition-all shadow-xs"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Share Store'}</span>
            </button>

            <button
              onClick={() => setInquiryOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold shadow-soft transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Contact Maker</span>
            </button>
          </div>
        </div>
      </div>

      {/* Hero Studio Banner */}
      <div className="relative">
        <div className="h-64 sm:h-80 w-full overflow-hidden bg-warm-200 relative">
          <img
            src={seller.coverImage || "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=1400&q=80"}
            alt={seller.businessName}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-warm-950/80 via-warm-900/40 to-transparent" />
        </div>

        {/* Profile Card Floating Over Banner */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-20">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-warm-200 shadow-card flex flex-col md:flex-row md:items-end justify-between gap-6">
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Founder Avatar */}
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-4 border-white shadow-soft bg-warm-100 flex-shrink-0 -mt-12 sm:-mt-16">
                <img
                  src={seller.avatar || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80"}
                  alt={seller.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="font-serif text-2xl sm:text-3xl font-bold text-warm-900">
                    {seller.businessName}
                  </h1>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified Woman Artisan</span>
                  </span>
                </div>

                <p className="text-sm text-warm-600 font-medium">
                  Founded & Curated by <strong className="text-warm-900">{seller.name}</strong>
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-warm-500 mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-600" />
                    <span>{seller.location || "Jaipur & Bangalore, India"}</span>
                  </span>
                  <span className="flex items-center gap-1 font-medium text-warm-700">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>{seller.craft || "Ayurvedic Herbal Formulator"}</span>
                  </span>
                  <span className="flex items-center gap-1 text-amber-600 font-bold">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span>4.9 (128 reviews)</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Metrics Pill */}
            <div className="flex items-center gap-3 border-t md:border-t-0 md:border-l border-warm-200 pt-4 md:pt-0 md:pl-6">
              <div className="text-center px-3">
                <span className="block font-serif text-xl font-bold text-warm-900">{sellerProducts.length}</span>
                <span className="text-[10px] uppercase tracking-wider text-warm-500">Creations</span>
              </div>
              <div className="text-center px-3">
                <span className="block font-serif text-xl font-bold text-rose-700">100%</span>
                <span className="text-[10px] uppercase tracking-wider text-warm-500">Direct Pay</span>
              </div>
              <div className="text-center px-3">
                <span className="block font-serif text-xl font-bold text-emerald-700">18</span>
                <span className="text-[10px] uppercase tracking-wider text-warm-500">Women Employed</span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex border-b border-warm-200 space-x-8 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('creations')}
            className={`pb-3 border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'creations'
                ? 'border-rose-700 text-rose-800'
                : 'border-transparent text-warm-500 hover:text-warm-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-rose-600" />
            <span>Store Creations ({sellerProducts.length})</span>
          </button>
          
          <button
            onClick={() => setActiveTab('story')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'story'
                ? 'border-rose-700 text-rose-800'
                : 'border-transparent text-warm-500 hover:text-warm-800'
            }`}
          >
            Her Story & Craft Heritage
          </button>

          <button
            onClick={() => setActiveTab('reviews')}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === 'reviews'
                ? 'border-rose-700 text-rose-800'
                : 'border-transparent text-warm-500 hover:text-warm-800'
            }`}
          >
            Patron Reviews (128)
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        
        {/* Tab 1: Creations Grid */}
        {activeTab === 'creations' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-xl font-bold text-warm-900">
                Handcrafted by {seller.name}
              </h2>
              <span className="text-xs text-warm-500">All batches shipped directly from the artisan's studio</span>
            </div>

            {sellerProducts.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-3xl border border-warm-200 p-8">
                <span className="text-4xl">🌸</span>
                <h3 className="font-serif text-base font-bold text-warm-900 mt-2">New batch currently in progress</h3>
                <p className="text-xs text-warm-600 mt-1">This entrepreneur is preparing their next handcrafted drop.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {sellerProducts.map((product) => {
                  const isWishlisted = wishlist.includes(product.id);
                  return (
                    <div
                      key={product.id}
                      className="group bg-white rounded-2xl overflow-hidden border border-warm-200/90 hover:border-rose-300 hover:shadow-card transition-all duration-300 flex flex-col"
                    >
                      <div
                        className="relative aspect-square overflow-hidden bg-warm-100 cursor-pointer"
                        onClick={() => onViewProduct && onViewProduct(product.id)}
                      >
                        <img
                          src={product.images?.[0] || ''}
                          alt={product.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        {product.badge && (
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wide bg-rose-50 text-rose-800 border border-rose-200">
                            {product.badge}
                          </span>
                        )}
                        <button
                          onClick={() => onToggleWishlist(product.id)}
                          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                            isWishlisted
                              ? 'bg-rose-600 text-white shadow-soft'
                              : 'bg-white/90 text-warm-700 hover:text-rose-600 shadow-xs'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-xs text-rose-700 font-semibold mb-1">{product.category}</p>
                          <h3
                            className="font-serif text-lg font-bold text-warm-900 group-hover:text-rose-800 transition-colors leading-snug line-clamp-1 cursor-pointer hover:text-rose-700"
                            onClick={() => onViewProduct && onViewProduct(product.id)}
                          >
                            {product.title}
                          </h3>
                          <p className="text-xs text-warm-600 mt-1.5 line-clamp-2 leading-relaxed font-light">
                            {product.description}
                          </p>
                        </div>

                        <div className="pt-4 mt-4 border-t border-warm-100 flex items-center justify-between">
                          <div>
                            <span className="text-lg font-bold text-warm-900">${product.price}</span>
                            {product.comparePrice && (
                              <span className="text-xs text-warm-400 line-through ml-2">${product.comparePrice}</span>
                            )}
                          </div>
                          <button
                            onClick={() => onAddToCart(product)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-warm-900 hover:bg-rose-700 text-white transition-all shadow-soft"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Story & Heritage */}
        {activeTab === 'story' && (
          <div className="max-w-3xl bg-white rounded-3xl p-8 border border-warm-200 shadow-xs space-y-6">
            <div>
              <span className="text-xs uppercase tracking-widest font-bold text-rose-700">Artisan Narrative</span>
              <h2 className="font-serif text-3xl font-bold text-warm-900 mt-1">
                The Heritage of {seller.businessName}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-warm-700 leading-relaxed font-light">
              "{seller.story}"
            </p>

            <div className="p-6 rounded-2xl bg-rose-50/60 border border-rose-200/80 space-y-3">
              <h4 className="font-serif text-base font-bold text-rose-900">Social & Economic Impact</h4>
              <p className="text-xs sm:text-sm text-warm-700 leading-relaxed">
                By ordering directly from {seller.name}, 100% of the proceeds flow into sustaining her independent studio and employing 18 local women harvesters, preserving endangered traditional botanical methods.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-warm-200 text-center">
              <div>
                <ShieldCheck className="w-6 h-6 text-rose-700 mx-auto mb-1" />
                <span className="text-xs font-bold text-warm-900 block">Pure Sourcing</span>
                <span className="text-[11px] text-warm-500">Zero synthetic shortcuts</span>
              </div>
              <div>
                <HeartHandshake className="w-6 h-6 text-rose-700 mx-auto mb-1" />
                <span className="text-xs font-bold text-warm-900 block">Fair Compensation</span>
                <span className="text-[11px] text-warm-500">Living artisan wages</span>
              </div>
              <div>
                <Leaf className="w-6 h-6 text-rose-700 mx-auto mb-1" />
                <span className="text-xs font-bold text-warm-900 block">Eco Conscious</span>
                <span className="text-[11px] text-warm-500">Compostable packaging</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Reviews */}
        {activeTab === 'reviews' && (
          <div className="max-w-3xl space-y-4">
            <h2 className="font-serif text-xl font-bold text-warm-900">What Patrons Are Saying</h2>
            {[
              {
                name: "Clara Vance",
                rating: 5,
                comment: "The Golden Hour Elixir smells divine and leaves my skin glowing all day. Knowing it supports rural women makes every morning ritual feel special.",
                date: "2 weeks ago"
              },
              {
                name: "Sophie Laurent",
                rating: 5,
                comment: "Exquisite craftsmanship and fast international delivery. The packaging even included a handwritten note from Meera!",
                date: "1 month ago"
              }
            ].map((rev, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-warm-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-bold text-sm text-warm-900">{rev.name}</span>
                  <span className="text-[11px] text-warm-400">{rev.date}</span>
                </div>
                <div className="flex text-amber-500 text-xs">{"★".repeat(rev.rating)}</div>
                <p className="text-xs text-warm-700 leading-relaxed font-light">"{rev.comment}"</p>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Contact Maker Modal */}
      {inquiryOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div onClick={() => setInquiryOpen(false)} className="fixed inset-0 bg-warm-900/50 backdrop-blur-xs transition-opacity" />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-warm-50 rounded-3xl p-6 sm:p-8 max-w-md w-full border border-warm-200 shadow-2xl">
              <button onClick={() => setInquiryOpen(false)} className="absolute top-5 right-5 text-warm-400 hover:text-warm-700">
                ✕
              </button>
              <h3 className="font-serif text-lg font-bold text-warm-900">
                Send a Message to {seller.name}
              </h3>
              <p className="text-xs text-warm-600 mt-1">
                Inquire about custom batch orders, ingredient details, or personalized gift commissions.
              </p>

              {inquirySent ? (
                <div className="mt-4 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs text-center">
                  ✨ Your message was delivered directly to {seller.name}'s studio inbox!
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} className="mt-4 space-y-3">
                  <textarea
                    rows={4}
                    value={inquiryText}
                    onChange={(e) => setInquiryText(e.target.value)}
                    placeholder="Write your note to the artisan..."
                    required
                    className="w-full p-3 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 transition-all shadow-soft"
                  >
                    Send Note to Artisan
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

