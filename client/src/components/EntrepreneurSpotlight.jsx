import React from 'react';
import { MapPin, Award, ArrowRight, Sparkles } from 'lucide-react';

export default function EntrepreneurSpotlight({ entrepreneurs, onViewStore }) {
  return (
    <section id="spotlight" className="py-16 md:py-24 bg-warm-50 border-b border-warm-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-rose-600" />
            <span>Her Story • Her Craft</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-warm-900">
            Meet the Visionary Makers
          </h2>
          <p className="text-sm sm:text-base text-warm-600 mt-2 font-light">
            Every product on SheCommerce begins with an entrepreneur's dream. Learn about the women creating generational wealth and preserving cultural crafts.
          </p>
        </div>

        {/* Entrepreneurs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {entrepreneurs.map((maker) => (
            <div
              key={maker.id}
              className="group bg-white rounded-3xl overflow-hidden border border-warm-200 hover:border-rose-300 hover:shadow-card transition-all duration-300 flex flex-col"
            >
              {/* Studio Banner Image */}
              <div className="relative h-44 overflow-hidden bg-warm-200">
                <img
                  src={maker.coverImage}
                  alt={maker.businessName}
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-warm-950/60 via-transparent to-transparent" />
                
                {/* Badge */}
                <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/90 text-rose-800 backdrop-blur-xs shadow-xs">
                  {maker.badge}
                </span>

                {/* Overlapping Avatar */}
                <div className="absolute -bottom-6 left-6">
                  <div className="w-16 h-16 rounded-full border-4 border-white overflow-hidden shadow-soft bg-warm-100">
                    <img
                      src={maker.avatar}
                      alt={maker.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Founder Details */}
              <div className="pt-8 p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-serif text-xl font-bold text-warm-900 group-hover:text-rose-800 transition-colors">
                        {maker.name}
                      </h3>
                      <p className="text-xs font-semibold text-rose-700">{maker.businessName}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-warm-500 mt-2">
                    <MapPin className="w-3.5 h-3.5 text-rose-500" />
                    <span>{maker.location}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-warm-700 font-medium mt-1">
                    <Award className="w-3.5 h-3.5 text-amber-600" />
                    <span>{maker.craft}</span>
                  </div>

                  <p className="text-xs text-warm-600 mt-4 leading-relaxed line-clamp-3 font-light">
                    "{maker.story}"
                  </p>
                </div>

                {/* Bottom Storefront Link */}
                <div className="pt-5 mt-6 border-t border-warm-100 flex items-center justify-between">
                  <span className="text-xs text-warm-500">
                    <strong>{maker.productsCount}</strong> creations listed
                  </span>
                  
                  <button
                    onClick={() => onViewStore && onViewStore(maker.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-900 group/link"
                  >
                    <span>View Store</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover/link:translate-x-1 transition-transform" />
                  </button>
                </div>

              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

