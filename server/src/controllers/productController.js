import { products } from '../data/sampleData.js';
import { Product } from '../models/Product.js';
import { isMongoConnected } from '../config/db.js';

const ownsProduct = (product, user) => {
  if (!product || !user) return false;
  if (user.role === 'admin') return true;
  return (
    product.sellerId === user.id ||
    product.artisan?.id === user.id ||
    (user.id === 'usr-seller-1' && product.artisan?.name === 'Meera Patel')
  );
};

// Get all products (Public)
export const getProducts = async (req, res) => {
  const { category, search, limit, sellerId } = req.query;

  if (isMongoConnected()) {
    try {
      const andClauses = [];
      if (category && category !== 'all') {
        andClauses.push({
          $or: [{ categorySlug: category }, { category: new RegExp(`^${category}$`, 'i') }]
        });
      }
      if (sellerId) {
        andClauses.push({ $or: [{ 'artisan.id': sellerId }, { sellerId }] });
      }
      if (search) {
        andClauses.push({
          $or: [
            { title: new RegExp(search, 'i') },
            { description: new RegExp(search, 'i') },
            { 'artisan.name': new RegExp(search, 'i') }
          ]
        });
      }

      const query = andClauses.length > 0 ? { $and: andClauses } : {};
      let mongoProducts = await Product.find(query).sort({ createdAt: -1 });
      if (limit) {
        mongoProducts = mongoProducts.slice(0, parseInt(limit, 10));
      }

      return res.status(200).json({
        success: true,
        count: mongoProducts.length,
        data: mongoProducts
      });
    } catch {
      // Fallback to memory
    }
  }

  let filtered = [...products];

  if (category && category !== 'all') {
    filtered = filtered.filter(p =>
      p.categorySlug === category || p.category?.toLowerCase() === category.toLowerCase()
    );
  }

  if (sellerId) {
    filtered = filtered.filter(p => p.artisan?.id === sellerId || p.sellerId === sellerId);
  }

  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.artisan?.name?.toLowerCase().includes(q) ||
      p.artisan?.brand?.toLowerCase().includes(q)
    );
  }

  if (limit) {
    filtered = filtered.slice(0, parseInt(limit, 10));
  }

  return res.status(200).json({
    success: true,
    count: filtered.length,
    data: filtered
  });
};

// Get single product (Public)
export const getProductById = async (req, res) => {
  if (isMongoConnected()) {
    try {
      const mongoProduct = await Product.findOne({ id: req.params.id });
      if (mongoProduct) {
        return res.status(200).json({
          success: true,
          data: mongoProduct
        });
      }
      return res.status(404).json({
        success: false,
        message: `Product with ID '${req.params.id}' not found.`
      });
    } catch {
      // Fallback to memory
    }
  }

  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({
      success: false,
      message: `Product with ID '${req.params.id}' not found.`
    });
  }

  return res.status(200).json({
    success: true,
    data: product
  });
};

// Get logged-in seller's products (Protected: Seller / Admin)
export const getMyProducts = async (req, res) => {
  const sellerId = req.user.id;

  if (isMongoConnected()) {
    try {
      const orClauses = [{ 'artisan.id': sellerId }, { sellerId }];
      if (sellerId === 'usr-seller-1') {
        orClauses.push({ 'artisan.name': 'Meera Patel' });
      }
      const mongoProducts = await Product.find({ $or: orClauses }).sort({ createdAt: -1 });
      return res.status(200).json({
        success: true,
        count: mongoProducts.length,
        data: mongoProducts
      });
    } catch {
      // Fallback
    }
  }

  const myProducts = products.filter(p => ownsProduct(p, { ...req.user, role: 'seller' }));

  return res.status(200).json({
    success: true,
    count: myProducts.length,
    data: myProducts
  });
};

// Create a new product (Protected: Seller / Admin)
export const createProduct = async (req, res) => {
  const {
    title,
    description,
    price,
    comparePrice,
    category,
    images = [],
    tags = [],
    stock = 10,
    badge
  } = req.body;

  if (!title || !price || !category) {
    return res.status(400).json({
      success: false,
      message: 'Title, price, and category are required.'
    });
  }

  const categorySlug = category.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const defaultImages = [
    'https://images.pexels.com/photos/3737586/pexels-photo-3737586.jpeg?auto=compress&cs=tinysrgb&w=800'
  ];

  const newProduct = {
    id: `prod-${Date.now()}`,
    sellerId: req.user.id,
    title,
    description: description || 'Handcrafted with intention by a woman-owned small business.',
    price: parseFloat(price),
    comparePrice: comparePrice ? parseFloat(comparePrice) : null,
    category,
    categorySlug,
    artisan: {
      id: req.user.id,
      name: req.user.name,
      brand: req.user.businessName || `${req.user.name}'s Studio`
    },
    images: images.length > 0 ? images : defaultImages,
    rating: 5.0,
    reviewCount: 0,
    badge: badge || 'New Artisan Creation',
    tags: tags.length > 0 ? tags : ['Handmade', 'Small-Batch', 'Women-Owned'],
    stock: parseInt(stock, 10) || 10,
    inStock: true,
    createdAt: new Date().toISOString()
  };

  if (isMongoConnected()) {
    try {
      await Product.create(newProduct);
    } catch (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to save product: ' + err.message
      });
    }
  }

  products.unshift(newProduct);

  return res.status(201).json({
    success: true,
    message: `✨ "${newProduct.title}" has been published to your store!`,
    data: newProduct
  });
};

// Update an existing product (Protected: Owner or Admin)
export const updateProduct = async (req, res) => {
  let existing = null;

  if (isMongoConnected()) {
    try {
      const mongoDoc = await Product.findOne({ id: req.params.id });
      if (mongoDoc) existing = mongoDoc.toObject();
    } catch {
      // Fallback
    }
  }

  const productIndex = products.findIndex(p => p.id === req.params.id);
  if (!existing && productIndex !== -1) {
    existing = products[productIndex];
  }

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Product with ID '${req.params.id}' not found.`
    });
  }

  if (!ownsProduct(existing, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: You can only edit your own products.'
    });
  }

  const updatedProduct = {
    ...existing,
    ...req.body,
    id: existing.id,
    sellerId: existing.sellerId,
    updatedAt: new Date().toISOString()
  };

  if (productIndex !== -1) {
    products[productIndex] = updatedProduct;
  }

  if (isMongoConnected()) {
    try {
      await Product.findOneAndUpdate({ id: req.params.id }, updatedProduct, { new: true });
    } catch {
      // Fallback
    }
  }

  return res.status(200).json({
    success: true,
    message: `Product '${updatedProduct.title}' updated successfully.`,
    data: updatedProduct
  });
};

// Delete a product (Protected: Owner or Admin)
export const deleteProduct = async (req, res) => {
  let existing = null;

  if (isMongoConnected()) {
    try {
      const mongoDoc = await Product.findOne({ id: req.params.id });
      if (mongoDoc) existing = mongoDoc.toObject();
    } catch {
      // Fallback
    }
  }

  const productIndex = products.findIndex(p => p.id === req.params.id);
  if (!existing && productIndex !== -1) {
    existing = products[productIndex];
  }

  if (!existing) {
    return res.status(404).json({
      success: false,
      message: `Product with ID '${req.params.id}' not found.`
    });
  }

  if (!ownsProduct(existing, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'Access denied: You can only delete your own products.'
    });
  }

  if (productIndex !== -1) {
    products.splice(productIndex, 1);
  }

  if (isMongoConnected()) {
    try {
      await Product.findOneAndDelete({ id: req.params.id });
    } catch {
      // Fallback
    }
  }

  return res.status(200).json({
    success: true,
    message: `Product '${existing.title}' deleted successfully.`
  });
};
