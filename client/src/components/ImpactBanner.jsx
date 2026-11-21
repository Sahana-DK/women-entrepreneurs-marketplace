import React from 'react';
import { DollarSign, Users, Globe2, Sparkles } from 'lucide-react';

export default function ImpactBanner() {
  const stats = [
    {
      icon: DollarSign,
      number: "$1.4M+",
      label: "Directed to Women Founders",
      desc: "Zero hidden intermediary cuts."
    },
    {
      icon: Users,
      number: "850+",
      label: "Independent Artisans",
      desc: "Micro-enterprises empowered online."
    },
    {
      icon: Globe2,
      number: "14",
      label: "Countries Represented",
      desc: "Preserving global cultural crafts."
    },
    {
      icon: Sparkles,
      number: "100%",
      label: "Ethical & Sustainable",
      desc: "Conscious small-batch production."
    }
  ];

  return (
    <section id="impact" className="py-16 md:py-20 bg-gradient-to-r from-warm-900 via-warm-800 to-warm-900 text-white relative overflow-hidden">
      {/* Decorative rose glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-rose-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-widest font-bold text-rose-300">
            Commerce with Purpose
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold mt-2">
            Closing the Digital Visibility Gap
          </h2>
          <p className="text-sm text-warm-200 mt-2 font-light">
            Women run over 30% of small craft businesses worldwide, yet receive less than 5% of digital retail prominence. We are changing that equation.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="bg-white/5 border border-white/10 backdrop-blur-xs rounded-2xl p-6 text-center hover:bg-white/10 transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-rose-500/20 text-rose-300 flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-2xl sm:text-3xl font-serif font-bold text-white mb-1">
                  {stat.number}
                </div>
                <div className="text-xs font-semibold text-rose-200">
                  {stat.label}
                </div>
                <div className="text-[11px] text-warm-300 mt-1 font-light">
                  {stat.desc}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

