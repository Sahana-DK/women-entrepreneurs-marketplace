import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    price: { type: Number, required: true },
    comparePrice: { type: Number },
    category: { type: String, required: true },
    categorySlug: { type: String },
    badge: { type: String },
    rating: { type: Number, default: 5.0 },
    reviewCount: { type: Number, default: 1 },
    description: { type: String, required: true },
    story: { type: String },
    details: [{ type: String }],
    tags: [{ type: String }],
    images: [{ type: String }],
    stock: { type: Number, default: 10 },
    inStock: { type: Boolean, default: true },
    sellerId: { type: String },
    artisan: {
      id: { type: String },
      name: { type: String },
      brand: { type: String },
      businessName: { type: String },
      location: { type: String },
      avatar: { type: String },
      craft: { type: String },
      verified: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
