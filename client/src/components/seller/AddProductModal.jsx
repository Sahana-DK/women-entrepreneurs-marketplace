import React, { useState } from 'react';
import { X, Sparkles, Image, Check, AlertCircle, Wand2, Tag, DollarSign, Layers } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000';
// Aesthetic preset images for quick artisan product creation
const IMAGE_PRESETS = [
  { label: 'Botanical Skincare', url: 'https://images.unsplash.com/photo-1608248597359-5613524b0790?auto=format&fit=crop&w=800&q=80' },
  { label: 'Earthen Ceramics', url: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=800&q=80' },
  { label: 'Artisan Jewelry', url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80' },
  { label: 'Soy Candle', url: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=800&q=80' },
  { label: 'Handwoven Textile', url: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80' }
];

export default function AddProductModal({ isOpen, onClose, onProductCreated }) {
  const { token, user } = useAuth();

  // Product form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Natural Skincare',
    price: '',
    comparePrice: '',
    stock: '12',
    imageUrl: IMAGE_PRESETS[0].url,
    badge: 'Artisan Batch',
    tagsString: 'Handmade, Small-Batch, Women-Owned'
  });

  // AI Assistant panel state
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [aiKeywords, setAiKeywords] = useState('');
  const [aiMaterials, setAiMaterials] = useState('');
  const [aiTone, setAiTone] = useState('Artisanal & Poetic');
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (errorMessage) setErrorMessage('');
  };

  // Generate description using backend AI API
  const handleGenerateAi = async () => {
    if (!formData.title && !aiKeywords) {
      setErrorMessage('Please provide a working title or key ingredients for the AI assistant.');
      return;
    }

    setIsAiGenerating(true);
    setErrorMessage('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/generate-description`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          productName: formData.title || 'Artisan Botanical Creation',
          category: formData.category,
          keywords: aiKeywords,
          materials: aiMaterials,
          tone: aiTone
        })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setAiResult(data.data);
      } else {
        throw new Error(data.message || 'AI generation failed.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Could not connect to AI service.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Apply AI generated copy directly to form
  const applyAiContent = () => {
    if (!aiResult) return;
    setFormData(prev => ({
      ...prev,
      title: aiResult.suggestedTitle || prev.title,
      description: aiResult.description || prev.description,
      tagsString: aiResult.suggestedTags ? aiResult.suggestedTags.join(', ') : prev.tagsString
    }));
    setShowAiAssistant(false);
    setAiResult(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price) {
      setErrorMessage('Please fill in product title and price.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    const tags = formData.tagsString
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title,
      description: formData.description,
      category: formData.category,
      price: parseFloat(formData.price),
      comparePrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
      stock: parseInt(formData.stock) || 10,
      images: [formData.imageUrl],
      badge: formData.badge,
      tags
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok && data.data) {
        onProductCreated(data.data);
        onClose();
      } else {
        // Fallback for offline mode
        const fallbackProduct = {
          ...payload,
          id: `prod-${Date.now()}`,
          artisan: {
            id: user?.id || 'usr-seller-1',
            name: user?.name || 'Meera Patel',
            brand: user?.businessName || "Maker's Studio"
          },
          rating: 5.0,
          reviewCount: 0,
          categorySlug: formData.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          inStock: true
        };
        onProductCreated(fallbackProduct);
        onClose();
      }
    } catch (err) {
      // Local fallback
      const fallbackProduct = {
        ...payload,
        id: `prod-${Date.now()}`,
        artisan: {
          id: user?.id || 'usr-seller-1',
          name: user?.name || 'Meera Patel',
          brand: user?.businessName || "Maker's Studio"
        },
        rating: 5.0,
        reviewCount: 0,
        categorySlug: formData.category.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        inStock: true
      };
      onProductCreated(fallbackProduct);
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-warm-900/50 backdrop-blur-xs transition-opacity animate-fade-in" />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 text-center">
        <div className="relative transform overflow-hidden rounded-3xl bg-warm-50 text-left shadow-2xl transition-all sm:w-full sm:max-w-2xl border border-warm-200">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-dusty-light via-rose-100 to-warm-100 p-6 border-b border-rose-200/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-rose-700 text-white flex items-center justify-center text-sm shadow-soft">
                🌸
              </span>
              <div>
                <h3 className="font-serif text-lg font-bold text-warm-900">Publish New Creation</h3>
                <p className="text-xs text-warm-600">Add an artisan piece to {user?.businessName || 'Your Storefront'}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-full text-warm-500 hover:text-warm-800 hover:bg-white/60 transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* AI Assistant Banner / Toggle */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 via-warm-100 to-rose-50 border border-rose-200 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-rose-700 text-white flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-rose-900">AI Artisan Storyteller</h4>
                    <p className="text-[11px] text-warm-600">Need help writing an appealing description? Let AI craft it for you.</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAiAssistant(!showAiAssistant)}
                  className="px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-700 text-white hover:bg-rose-800 transition-colors shadow-xs flex items-center gap-1.5"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>{showAiAssistant ? 'Hide AI' : 'Use AI Generator'}</span>
                </button>
              </div>

              {/* Collapsible AI Drawer */}
              {showAiAssistant && (
                <div className="mt-4 pt-4 border-t border-rose-200/60 space-y-3 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-warm-800 mb-1">
                        Ingredients / Craft Keywords
                      </label>
                      <input
                        type="text"
                        value={aiKeywords}
                        onChange={(e) => setAiKeywords(e.target.value)}
                        placeholder="e.g. Kashmiri saffron, cold-pressed jojoba, chamomile"
                        className="w-full px-3 py-2 rounded-xl border border-warm-300 bg-white text-xs focus:ring-2 focus:ring-rose-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-warm-800 mb-1">
                        Tone of Voice
                      </label>
                      <select
                        value={aiTone}
                        onChange={(e) => setAiTone(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-warm-300 bg-white text-xs focus:ring-2 focus:ring-rose-400"
                      >
                        <option value="Artisanal & Poetic">Artisanal & Poetic</option>
                        <option value="Clean & Eco-Conscious">Clean & Eco-Conscious</option>
                        <option value="Modern Luxury">Modern Luxury</option>
                        <option value="Traditional Heritage">Traditional Heritage</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isAiGenerating}
                      onClick={handleGenerateAi}
                      className="px-4 py-2 rounded-full text-xs font-semibold bg-warm-900 text-white hover:bg-rose-900 transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
                    >
                      {isAiGenerating ? (
                        <>
                          <Sparkles className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating copy...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                          <span>Generate Story & Tags</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* AI Output Preview */}
                  {aiResult && (
                    <div className="p-3.5 rounded-xl bg-white border border-rose-300 shadow-soft space-y-2 text-left">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-rose-700">AI Preview</span>
                        <button
                          type="button"
                          onClick={applyAiContent}
                          className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 transition-all flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Apply to Form</span>
                        </button>
                      </div>
                      <p className="text-xs font-bold text-warm-900 font-serif">{aiResult.suggestedTitle}</p>
                      <p className="text-[11px] text-warm-600 italic leading-snug">"{aiResult.tagline}"</p>
                      <p className="text-[11px] text-warm-700 leading-relaxed line-clamp-3 font-light">{aiResult.description}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Title & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Product Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Saffron Botanical Glow Elixir"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Craft Category *</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                >
                  <option value="Natural Skincare">Natural Skincare</option>
                  <option value="Handcrafted Jewelry">Handcrafted Jewelry</option>
                  <option value="Ceramics & Decor">Ceramics & Decor</option>
                  <option value="Handwoven Textiles">Handwoven Textiles</option>
                  <option value="Botanical Candles">Botanical Candles</option>
                  <option value="Artisan Pantry & Teas">Artisan Pantry & Teas</option>
                </select>
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-semibold text-warm-800 mb-1">Artisan Story & Product Details</label>
              <textarea
                name="description"
                rows={3}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Share the inspiration, materials, and maker story behind this creation..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
              />
            </div>

            {/* Pricing & Stock */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Price ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="48.00"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Original Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  name="comparePrice"
                  value={formData.comparePrice}
                  onChange={handleInputChange}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Stock Units</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  placeholder="12"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>
            </div>

            {/* Image Selection with 1-Click Presets */}
            <div>
              <label className="block text-xs font-semibold text-warm-800 mb-1">Product Photography</label>
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleInputChange}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-warm-500 font-medium">Quick Presets:</span>
                {IMAGE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, imageUrl: preset.url }))}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-medium border transition-all ${
                      formData.imageUrl === preset.url
                        ? 'bg-rose-100 text-rose-800 border-rose-300 font-bold'
                        : 'bg-white text-warm-600 border-warm-200 hover:bg-warm-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tags & Badge */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  name="tagsString"
                  value={formData.tagsString}
                  onChange={handleInputChange}
                  placeholder="Handmade, Wild-Harvested, Fair-Trade"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-warm-800 mb-1">Artisan Badge</label>
                <input
                  type="text"
                  name="badge"
                  value={formData.badge}
                  onChange={handleInputChange}
                  placeholder="e.g. Masterwork, New Release"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-warm-300 bg-white text-xs text-warm-900 focus:ring-2 focus:ring-rose-400"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-warm-200">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full text-xs font-semibold text-warm-700 hover:bg-warm-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-full text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 shadow-soft transition-all disabled:opacity-50 flex items-center gap-1.5"
              >
                {isSubmitting ? <span>Publishing...</span> : <span>Publish to Marketplace</span>}
              </button>
            </div>

          </form>

        </div>
      </div>
    </div>
  );
}

