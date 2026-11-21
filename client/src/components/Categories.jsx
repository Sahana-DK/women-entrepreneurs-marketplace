import React from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function Categories({ categories, selectedCategory, onSelectCategory }) {

  const handleCategoryClick = (slug) => {
    const newSlug = selectedCategory === slug ? 'all' : slug;
    onSelectCategory(newSlug);
    // Scroll to products section smoothly
    setTimeout(() => {
      const productsSection = document.getElementById('products');
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  return (
    <section id="categories" className="py-16 md:py-24 bg-warm-50 border-b border-warm-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <span className="text-xs uppercase tracking-widest font-bold text-rose-700">
              Curated Collections
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-warm-900 mt-1">
              Explore by Craft Category
            </h2>
          </div>
          <p className="text-sm text-warm-600 max-w-md mt-2 md:mt-0 font-light">
            Each category represents independent women-led studios dedicated to sustainable materials and traditional arts.
          </p>
        </div>

        {/* Category Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`group text-left rounded-2xl overflow-hidden border transition-all duration-300 relative flex flex-col cursor-pointer ${
                  isSelected 
                    ? 'border-rose-600 ring-2 ring-rose-400 shadow-card bg-rose-50/50' 
                    : 'border-warm-200 bg-white hover:border-rose-300 hover:shadow-card'
                }`}
              >
                {/* Category Image */}
                <div className="relative aspect-square overflow-hidden bg-warm-100">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      // Fallback gradient if image fails
                      e.target.style.display = 'none';
                      e.target.parentElement.style.background = 'linear-gradient(135deg, #fce7f3 0%, #fdf2f8 100%)';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-warm-900/60 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity" />
                  
                  {/* Selected Check Badge */}
                  {isSelected ? (
                    <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-rose-600 flex items-center justify-center shadow-soft">
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    </div>
                  ) : (
                    <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-warm-800 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                  )}

                  {/* Item Count Badge */}
                  <span className="absolute bottom-2.5 left-2.5 text-[11px] font-medium text-white/95 px-2 py-0.5 rounded-full bg-black/40 backdrop-blur-xs">
                    {cat.itemCount} items
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                  <h3 className={`font-serif text-sm sm:text-base font-semibold group-hover:text-rose-700 transition-colors ${
                    isSelected ? 'text-rose-700 font-bold' : 'text-warm-900'
                  }`}>
                    {cat.name}
                  </h3>
                  <span className="text-[11px] text-warm-500 mt-1 line-clamp-1 capitalize">
                    {cat.slug.replace(/-/g, ' ')}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Clear filter indicator if selected */}
        {selectedCategory !== 'all' && (
          <div className="mt-6 text-center animate-fade-in">
            <span className="text-xs text-warm-600 mr-2">
              Filtering by: <strong className="text-rose-700">{categories.find(c => c.slug === selectedCategory)?.name}</strong>
            </span>
            <button
              onClick={() => onSelectCategory('all')}
              className="text-xs font-semibold text-rose-700 hover:text-rose-900 underline"
            >
              Reset category filter (Showing all)
            </button>
          </div>
        )}

      </div>
    </section>
  );
}
