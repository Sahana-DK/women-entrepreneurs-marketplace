import React, { useState } from 'react';
import { Star, Heart, ShoppingBag, Check, Sparkles } from 'lucide-react';

export default function FeaturedProducts({
  products,
  onAddToCart,
  wishlist,
  onToggleWishlist,
  selectedCategory,
  searchQuery,
  onViewProduct,
}) {
  const [filterTab, setFilterTab] = useState('all');
  const [addedId, setAddedId] = useState(null);

  // Filter based on selected category
  let displayed = [...products];

  if (selectedCategory && selectedCategory !== 'all') {
    displayed = displayed.filter(p =>
      p.categorySlug === selectedCategory ||
      p.category?.toLowerCase().replace(/[^a-z0-9]+/g, '-') === selectedCategory
    );
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    displayed = displayed.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.artisan.name.toLowerCase().includes(q) ||
      p.artisan.brand.toLowerCase().includes(q)
    );
  }

  if (filterTab === 'bestsellers') {
    displayed = displayed.filter(p => p.badge?.includes('Best Seller') || p.rating >= 4.9);
  } else if (filterTab === 'under50') {
    displayed = displayed.filter(p => p.price < 50);
  }

  const handleAdd = (product) => {
    onAddToCart(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1500);
  };

  return (
    <section id="products" className="py-16 md:py-24 bg-warm-100/40 border-b border-warm-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header & Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest font-bold text-rose-700 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Conscious Artisan Goods</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-warm-900">
              Featured Creations
            </h2>
            <p className="text-sm text-warm-600 mt-1 font-light">
              Handmade in limited batches with natural, sustainably sourced materials.
            </p>
          </div>

          {/* Quick Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'bestsellers', label: 'Most Loved' },
              { id: 'under50', label: 'Under $50' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setFilterTab(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                  filterTab === tab.id
                    ? 'bg-rose-700 text-white shadow-soft'
                    : 'bg-white text-warm-700 border border-warm-300 hover:border-rose-300 hover:bg-warm-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Empty state if search or filter returns zero */}
        {displayed.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-warm-300 p-8">
            <span className="text-4xl">🔍</span>
            <h3 className="text-lg font-serif font-bold text-warm-900 mt-3">No creations found</h3>
            <p className="text-sm text-warm-600 mt-1 max-w-sm mx-auto">
              We couldn't find any items matching your search or filters. Try adjusting your keywords.
            </p>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {displayed.map((product) => {
              const isWishlisted = wishlist.includes(product.id);
              const isJustAdded = addedId === product.id;

              return (
                <div
                  key={product.id}
                  className="group bg-white rounded-2xl overflow-hidden border border-warm-200/90 hover:border-rose-300 hover:shadow-card transition-all duration-300 flex flex-col"
                >
                  {/* Product Image Box */}
                  <div
                    className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-warm-100 cursor-pointer"
                    onClick={() => onViewProduct && onViewProduct(product.id)}
                  >
                    <img
                      src={product.images?.[0] || ''}
                      alt={product.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.style.background = 'linear-gradient(135deg, #fce7f3 0%, #fdf2f8 100%)';
                      }}
                    />

                    {/* Badge */}
                    {product.badge && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-rose-50 text-rose-800 border border-rose-200 shadow-xs">
                        {product.badge}
                      </span>
                    )}

                    {/* Wishlist Heart Toggle */}
                    <button
                      onClick={() => onToggleWishlist(product.id)}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                        isWishlisted
                          ? 'bg-rose-600 text-white shadow-soft'
                          : 'bg-white/90 text-warm-700 hover:text-rose-600 hover:bg-white shadow-xs'
                      }`}
                      aria-label="Save to wishlist"
                    >
                      <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                    </button>

                    {/* Hover Quick View / Category Tag */}
                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-warm-900/70 text-white backdrop-blur-xs">
                        {product.category}
                      </span>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Maker / Artisan attribution */}
                      <p className="text-xs text-rose-700 font-semibold mb-1 flex items-center gap-1">
                        <span>By {product.artisan?.name || 'Artisan Maker'}</span>
                        <span className="text-warm-300">•</span>
                        <span className="text-warm-500 font-normal">{product.artisan?.brand || ''}</span>
                      </p>

                      {/* Title */}
                      <h3
                        className="font-serif text-lg font-bold text-warm-900 group-hover:text-rose-800 transition-colors leading-snug line-clamp-1 cursor-pointer hover:text-rose-700"
                        onClick={() => onViewProduct && onViewProduct(product.id)}
                      >
                        {product.title}
                      </h3>

                      {/* Description */}
                      <p className="text-xs text-warm-600 mt-1.5 line-clamp-2 leading-relaxed font-light">
                        {product.description}
                      </p>

                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {(product.tags || []).map((tag, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-warm-100 text-warm-700 border border-warm-200"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Pricing & Action */}
                    <div className="pt-4 mt-4 border-t border-warm-200/70 flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-bold text-warm-900">${product.price}</span>
                          {product.comparePrice && (
                            <span className="text-xs text-warm-400 line-through">
                              ${product.comparePrice}
                            </span>
                          )}
                        </div>
                        {/* Rating */}
                        <div className="flex items-center gap-1 mt-0.5">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          <span className="text-xs font-bold text-warm-800">{product.rating}</span>
                          <span className="text-[11px] text-warm-500">({product.reviewCount})</span>
                        </div>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => handleAdd(product)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold transition-all ${
                          isJustAdded
                            ? 'bg-emerald-700 text-white shadow-soft'
                            : 'bg-warm-900 hover:bg-rose-700 text-white shadow-soft hover:shadow-card'
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Added!</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </>
                        )}
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}

