import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, default: 1, min: 1 },
    images: [{ type: String }],
    category: { type: String },
    artisan: {
      id: { type: String },
      name: { type: String },
      brand: { type: String },
      businessName: { type: String }
    }
  },
  { _id: false }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, default: 'Default' },
    name: { type: String, required: true },
    email: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    country: { type: String, default: '' },
    isDefault: { type: Boolean, default: false }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'seller', 'admin'], default: 'customer' },
    avatar: { type: String },
    businessName: { type: String },
    craftCategory: { type: String },
    location: { type: String },
    isVerified: { type: Boolean, default: false },
    wishlist: [{ type: String }],
    cart: [cartItemSchema],
    shippingAddresses: [shippingAddressSchema]
  },
  { timestamps: true }
);

export const User = mongoose.models.User || mongoose.model('User', userSchema);
