import bcrypt from 'bcryptjs';

// Pre-hashed password generator helper
const salt = bcrypt.genSaltSync(10);

export const users = [
  {
    id: "usr-customer-1",
    name: "Aria Montgomery",
    email: "customer@shecommerce.com",
    passwordHash: bcrypt.hashSync("customer123", salt),
    role: "customer",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    wishlist: ["prod-1", "prod-3"],
    cart: [],
    shippingAddresses: [],
    createdAt: new Date().toISOString()
  },
  {
    id: "usr-seller-1",
    name: "Meera Patel",
    email: "meera@saffronsage.com",
    passwordHash: bcrypt.hashSync("seller123", salt),
    role: "seller",
    businessName: "Saffron & Sage Botanicals",
    craftCategory: "Natural Skincare",
    bio: "Formulating wild-harvested Ayurvedic botanicals that nourish skin and support rural women harvesters.",
    isVerified: true,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    wishlist: [],
    cart: [],
    shippingAddresses: [],
    createdAt: new Date().toISOString()
  },
  {
    id: "usr-admin-1",
    name: "Kavita Rao",
    email: "admin@shecommerce.com",
    passwordHash: bcrypt.hashSync("admin123", salt),
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    wishlist: [],
    cart: [],
    shippingAddresses: [],
    createdAt: new Date().toISOString()
  }
];

export const findUserByEmail = (email) => {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  return users.find(u => u.email.toLowerCase() === normalized) || null;
};

export const findUserById = (id) => {
  if (!id) return null;
  return users.find(u => u.id === id) || null;
};

export const upsertMemoryUser = (userObj) => {
  if (!userObj || !userObj.id) return null;
  const plain = userObj.toObject ? userObj.toObject() : { ...userObj };
  const idx = users.findIndex(u => u.id === plain.id);
  const normalized = {
    wishlist: [],
    cart: [],
    shippingAddresses: [],
    ...plain
  };
  if (idx >= 0) {
    users[idx] = { ...users[idx], ...normalized };
    return users[idx];
  }
  users.push(normalized);
  return normalized;
};

export const updateMemoryUserState = (id, updates) => {
  const user = findUserById(id);
  if (!user) return null;
  if (Array.isArray(updates.wishlist)) user.wishlist = updates.wishlist;
  if (Array.isArray(updates.cart)) user.cart = updates.cart;
  if (Array.isArray(updates.shippingAddresses)) user.shippingAddresses = updates.shippingAddresses;
  return user;
};

export const createUser = ({ name, email, password, role = 'customer', businessName, craftCategory }) => {
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  const newUser = {
    id: `usr-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
    name: normalizedName,
    email: normalizedEmail,
    passwordHash: bcrypt.hashSync(password, 10),
    role,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(normalizedName)}&backgroundColor=e11d48`,
    wishlist: [],
    cart: [],
    shippingAddresses: [],
    createdAt: new Date().toISOString()
  };

  if (role === 'seller') {
    newUser.businessName = (businessName && businessName.trim()) || `${normalizedName}'s Studio`;
    newUser.craftCategory = craftCategory || 'Handcrafted Goods';
    newUser.isVerified = false; // New sellers start as unverified until Admin approves
  }

  users.push(newUser);
  return newUser;
};
