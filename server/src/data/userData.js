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
    createdAt: new Date().toISOString()
  },
  {
    id: "usr-admin-1",
    name: "Kavita Rao",
    email: "admin@shecommerce.com",
    passwordHash: bcrypt.hashSync("admin123", salt),
    role: "admin",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    createdAt: new Date().toISOString()
  }
];

export const findUserByEmail = (email) => {
  return users.find(u => u.email.toLowerCase() === email.toLowerCase());
};

export const findUserById = (id) => {
  return users.find(u => u.id === id);
};

export const createUser = ({ name, email, password, role = 'customer', businessName, craftCategory }) => {
  const newUser = {
    id: `usr-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    role,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=e11d48`,
    createdAt: new Date().toISOString()
  };

  if (role === 'seller') {
    newUser.businessName = businessName || `${name}'s Studio`;
    newUser.craftCategory = craftCategory || 'Handcrafted Goods';
    newUser.isVerified = false; // New sellers start as unverified until Admin approves
  }

  users.push(newUser);
  return newUser;
};
