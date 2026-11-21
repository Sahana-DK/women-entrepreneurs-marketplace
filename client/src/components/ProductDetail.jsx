import React, { useState } from 'react';
import {
  ArrowLeft, Star, Heart, ShoppingBag, Check, Shield, Truck,
  RefreshCw, Sparkles, ChevronLeft, ChevronRight, ExternalLink, Award, MapPin
} from 'lucide-react';

export default function ProductDetail({
  product,
  seller,           // seller object from spotlight data (if found)
  wishlist = [],
  onToggleWishlist,
  onAddToCart,
  onBack,           // go back (to marketplace or storefront)
  onViewStore,      // navigate to seller's storefront
}) {
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState('description'); // 'description' | 'details' | 'reviews'

  if (!product) return null;

  const images = product.images || [];
  const isWishlisted = wishlist.includes(product.id);

  const savings = product.comparePrice
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : null;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      onAddToCart(product);
    }
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const prevImage = () => setActiveImage(i => (i === 0 ? images.length - 1 : i - 1));
  const nextImage = () => setActiveImage(i => (i === images.length - 1 ? 0 : i + 1));

  // Static review mock data
  const reviews = [
    {
      name: 'Clara Vance',
      rating: 5,
      date: '2 weeks ago',
      comment: 'Absolutely stunning quality — far beyond expectations. The packaging alone made it feel like an unwrapping ceremony. Will order again!'
    },
    {
      name: 'Sophie Laurent',
      rating: 5,
      date: '1 month ago',
      comment: 'Beautiful craftsmanship. You can feel the care that went into making this. Received a handwritten note from the maker too!'
    },
    {
      name: 'Priya Nair',
      rating: 4,
      date: '6 weeks ago',
      comment: 'Lovely product, exactly as described. Delivery was quick and eco-friendly packaging was a nice touch.'
    }
  ];

  return (
    <div className="min-h-screen bg-warm-50 pb-20 animate-fade-in font-sans">

      {/* Breadcrumb Bar */}
      <div className="bg-white/80 backdrop-blur-md border-b border-warm-200 py-3 px-4 sm:px-6 lg:px-8 sticky top-20 z-30">
        <div className="max-w-7xl mx-auto flex items-center gap-2 text-xs text-warm-500">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 font-semibold text-rose-700 hover:text-rose-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span>/</span>
          <span className="text-warm-400">{product.category}</span>
          <span>/</span>
          <span className="text-warm-700 font-medium truncate max-w-xs">{product.title}</span>
        </div>
      </div>

      {/* Main Product Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">

          {/* ─── LEFT: Image Gallery ─────────────────────────────── */}
          <div className="space-y-4">

            {/* Hero Image with navigation arrows */}
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-warm-100 group shadow-card">
              <img
                src={images[activeImage]}
                alt={product.title}
                className="w-full h-full object-cover object-center transition-all duration-500"
              />

              {/* Badge */}
              {product.badge && (
                <span className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wide bg-rose-50 text-rose-800 border border-rose-200 shadow-xs">
                  {product.badge}
                </span>
              )}

              {/* Wishlist button */}
              <button
                onClick={() => onToggleWishlist(product.id)}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center shadow-soft transition-all ${
                  isWishlisted
                    ? 'bg-rose-600 text-white'
                    : 'bg-white/90 text-warm-700 hover:text-rose-600'
                }`}
                aria-label="Save to wishlist"
              >
                <Heart className={`w-4.5 h-4.5 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>

              {/* Savings ribbon */}
              {savings && (
                <div className="absolute bottom-4 left-4 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-soft">
                  Save {savings}%
                </div>
              )}

              {/* Arrow nav — only if multiple images */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-xs flex items-center justify-center shadow-soft opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                  >
                    <ChevronLeft className="w-4 h-4 text-warm-800" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-xs flex items-center justify-center shadow-soft opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                  >
                    <ChevronRight className="w-4 h-4 text-warm-800" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${
                      activeImage === i
                        ? 'border-rose-600 shadow-soft'
                        : 'border-warm-200 hover:border-rose-300'
                    }`}
                  >
                    <img src={img} alt={`view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              {[
                { icon: Shield, label: 'Secure Checkout', sub: '256-bit SSL' },
                { icon: Truck, label: 'Free Shipping', sub: 'Orders over $50' },
                { icon: RefreshCw, label: 'Easy Returns', sub: '30-day policy' }
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center text-center bg-white p-3 rounded-2xl border border-warm-200">
                  <Icon className="w-4 h-4 text-rose-600 mb-1" />
                  <span className="text-[11px] font-semibold text-warm-900 leading-tight">{label}</span>
                  <span className="text-[10px] text-warm-500">{sub}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ─── RIGHT: Product Info ──────────────────────────────── */}
          <div className="flex flex-col gap-6">

            {/* Category + Rating Row */}
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-rose-700">
                <Sparkles className="w-3.5 h-3.5" />
                {product.category}
              </span>
              <div className="flex items-center gap-1.5">
                {[1,2,3,4,5].map(star => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${star <= Math.round(product.rating) ? 'text-amber-500 fill-amber-500' : 'text-warm-300'}`}
                  />
                ))}
                <span className="text-sm font-bold text-warm-900 ml-1">{product.rating}</span>
                <span className="text-xs text-warm-500">({product.reviewCount} reviews)</span>
              </div>
            </div>

            {/* Title */}
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-warm-900 leading-tight">
              {product.title}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-warm-900">${product.price}</span>
              {product.comparePrice && (
                <span className="text-lg text-warm-400 line-through">${product.comparePrice}</span>
              )}
              {savings && (
                <span className="text-sm font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                  {savings}% off
                </span>
              )}
            </div>

            {/* Tags */}
            {product.tags && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="text-xs px-3 py-1 rounded-full bg-warm-100 text-warm-700 border border-warm-200 font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Quantity + Add to Cart */}
            <div className="bg-white rounded-3xl p-5 border border-warm-200 space-y-4 shadow-xs">
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-warm-700">Quantity</span>
                <div className="flex items-center border border-warm-300 rounded-full overflow-hidden">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-warm-700 hover:bg-warm-100 transition-colors text-lg font-bold"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-warm-900">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-9 h-9 flex items-center justify-center text-warm-700 hover:bg-warm-100 transition-colors text-lg font-bold"
                  >
                    +
                  </button>
                </div>
                {product.inStock ? (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    ✓ In Stock
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
                    Out of Stock
                  </span>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                  className={`flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-2xl text-sm font-semibold transition-all shadow-soft ${
                    added
                      ? 'bg-emerald-600 text-white'
                      : product.inStock
                        ? 'bg-warm-900 hover:bg-rose-700 text-white hover:shadow-card'
                        : 'bg-warm-300 text-warm-500 cursor-not-allowed'
                  }`}
                >
                  {added ? (
                    <><Check className="w-4 h-4" /><span>Added to Cart!</span></>
                  ) : (
                    <><ShoppingBag className="w-4 h-4" /><span>Add to Cart</span></>
                  )}
                </button>

                <button
                  onClick={() => onToggleWishlist(product.id)}
                  className={`w-14 rounded-2xl flex items-center justify-center border transition-all ${
                    isWishlisted
                      ? 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white text-warm-600 border-warm-300 hover:border-rose-400 hover:text-rose-600'
                  }`}
                  aria-label="Save to wishlist"
                >
                  <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>

            {/* ── Meet the Maker Mini-Card ── */}
            {seller ? (
              <div className="bg-rose-50/70 border border-rose-200/80 rounded-3xl p-5 flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-warm-100 flex-shrink-0 shadow-xs">
                  <img src={seller.avatar} alt={seller.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase tracking-widest font-bold text-rose-600 mb-0.5">Handcrafted by</p>
                  <p className="font-serif font-bold text-warm-900 text-base leading-tight">{seller.name}</p>
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-warm-600">
                    <span className="font-semibold text-rose-700">{seller.businessName}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-0.5">
                      <MapPin className="w-3 h-3 text-rose-500" />{seller.location}
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 text-xs text-warm-600 mt-0.5">
                    <Award className="w-3 h-3 text-amber-600" />
                    <span>{seller.craft}</span>
                  </div>
                </div>
                <button
                  onClick={() => onViewStore && onViewStore(seller.id)}
                  className="flex-shrink-0 inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-900 transition-colors"
                >
                  <span className="hidden sm:inline">Visit Store</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              // Artisan info when no spotlight data found
              <div className="bg-warm-100 border border-warm-200 rounded-3xl p-4">
                <p className="text-[10px] uppercase tracking-widest font-bold text-rose-600 mb-0.5">Handcrafted by</p>
                <p className="font-serif font-bold text-warm-900">{product.artisan?.name}</p>
                <p className="text-xs text-warm-600">{product.artisan?.brand}</p>
              </div>
            )}

          </div>
        </div>

        {/* ── Tabs: Description / Details / Reviews ── */}
        <div className="mt-14">
          <div className="flex border-b border-warm-200 gap-8 text-sm font-semibold mb-8">
            {[
              { id: 'description', label: 'Description' },
              { id: 'details', label: 'Craft & Materials' },
              { id: 'reviews', label: `Reviews (${product.reviewCount || reviews.length})` }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`pb-3 border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-rose-700 text-rose-800'
                    : 'border-transparent text-warm-500 hover:text-warm-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Description Tab */}
          {activeTab === 'description' && (
            <div className="max-w-3xl space-y-4">
              <p className="text-base text-warm-700 leading-relaxed font-light">
                {product.description}
              </p>
              <p className="text-sm text-warm-600 leading-relaxed font-light">
                Every piece is handcrafted in small batches, ensuring each item receives the full attention of the artisan. 
                Natural materials are ethically sourced and the process is environmentally conscious — from studio to your doorstep.
              </p>
              <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-5">
                <p className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-2">Why Choose Artisan?</p>
                <ul className="text-sm text-warm-700 space-y-1.5 font-light">
                  <li>✦ 100% of revenue goes directly to the maker</li>
                  <li>✦ Zero synthetic shortcuts or mass production</li>
                  <li>✦ Each purchase supports women's economic independence</li>
                  <li>✦ Compostable, plastic-free packaging</li>
                </ul>
              </div>
            </div>
          )}

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="max-w-3xl">
              <div className="bg-white rounded-3xl border border-warm-200 divide-y divide-warm-100 overflow-hidden">
                {[
                  { label: 'Category', value: product.category },
                  { label: 'Artisan', value: product.artisan?.name },
                  { label: 'Brand / Studio', value: product.artisan?.brand },
                  { label: 'Tags', value: product.tags?.join(', ') || '—' },
                  { label: 'Availability', value: product.inStock ? 'In Stock' : 'Out of Stock' },
                  { label: 'Batch Size', value: 'Small batch — limited quantities' },
                  { label: 'Packaging', value: 'Compostable & plastic-free' },
                  { label: 'Origin', value: seller?.location || 'Artisan\'s Studio' }
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-start px-6 py-3 gap-4">
                    <span className="w-36 text-xs font-semibold text-warm-500 uppercase tracking-wide flex-shrink-0 pt-0.5">{label}</span>
                    <span className="text-sm text-warm-800">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="max-w-3xl space-y-5">
              {/* Rating summary */}
              <div className="bg-white rounded-3xl border border-warm-200 p-6 flex items-center gap-8">
                <div className="text-center">
                  <span className="font-serif text-5xl font-bold text-warm-900">{product.rating}</span>
                  <div className="flex justify-center gap-0.5 mt-1">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={`w-4 h-4 ${s <= Math.round(product.rating) ? 'text-amber-500 fill-amber-500' : 'text-warm-200'}`} />
                    ))}
                  </div>
                  <p className="text-xs text-warm-500 mt-1">{product.reviewCount} reviews</p>
                </div>
                <div className="flex-1 space-y-1.5">
                  {[5,4,3,2,1].map(star => (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-xs w-4 text-warm-600 font-medium">{star}</span>
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <div className="flex-1 h-1.5 bg-warm-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full"
                          style={{ width: star === 5 ? '78%' : star === 4 ? '15%' : star === 3 ? '5%' : '1%' }}
                        />
                      </div>
                      <span className="text-xs text-warm-400 w-8 text-right">
                        {star === 5 ? '78%' : star === 4 ? '15%' : star === 3 ? '5%' : '1%'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Individual reviews */}
              {reviews.map((rev, i) => (
                <div key={i} className="bg-white rounded-2xl border border-warm-200 p-6 space-y-2 shadow-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-serif font-bold text-warm-900">{rev.name}</span>
                    <span className="text-xs text-warm-400">{rev.date}</span>
                  </div>
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= rev.rating ? 'text-amber-500 fill-amber-500' : 'text-warm-200'}`} />
                    ))}
                  </div>
                  <p className="text-sm text-warm-700 leading-relaxed font-light">"{rev.comment}"</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

