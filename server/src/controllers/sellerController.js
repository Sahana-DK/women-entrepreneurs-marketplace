import { entrepreneursSpotlight, products } from '../data/sampleData.js';
import { users } from '../data/userData.js';

// Get all sellers
export const getAllSellers = (req, res) => {
  res.status(200).json({
    success: true,
    count: entrepreneursSpotlight.length,
    data: entrepreneursSpotlight
  });
};

// Get single seller storefront by ID (e.g. 'ent-1' or 'usr-seller-1')
export const getSellerById = (req, res) => {
  const { id } = req.params;

  // Search in spotlight data
  let seller = entrepreneursSpotlight.find(e => e.id === id);

  // If not found in spotlight, search in user database (for newly registered sellers)
  if (!seller) {
    const user = users.find(u => u.id === id && u.role === 'seller');
    if (user) {
      seller = {
        id: user.id,
        name: user.name,
        businessName: user.businessName || `${user.name}'s Studio`,
        location: "Artisan Studio",
        craft: user.craftCategory || "Handcrafted Goods",
        story: user.bio || `${user.name} is an independent woman entrepreneur crafting ethical creations in small batches.`,
        avatar: user.avatar,
        coverImage: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80",
        badge: "Verified Artisan",
        isVerified: user.isVerified || false
      };
    }
  }

  // Fallback to Meera Patel if id matches demo seller
  if (!seller && (id === 'meera' || id === 'usr-seller-1')) {
    seller = entrepreneursSpotlight[0];
  }

  if (!seller) {
    return res.status(404).json({
      success: false,
      message: `Storefront for seller ID '${id}' not found.`
    });
  }

  // Find all creations by this seller
  const sellerProducts = products.filter(p => 
    p.artisan?.id === seller.id ||
    p.sellerId === seller.id ||
    (seller.name && p.artisan?.name?.toLowerCase() === seller.name.toLowerCase())
  );

  res.status(200).json({
    success: true,
    data: {
      ...seller,
      productsCount: sellerProducts.length,
      products: sellerProducts
    }
  });
};

