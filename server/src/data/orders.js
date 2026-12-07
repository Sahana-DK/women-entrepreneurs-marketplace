// In-memory order management store with initial mock data
export const orders = [
  {
    id: 'ord-1001',
    userId: 'user-customer-1',
    customerName: 'Ananya Sharma',
    customerEmail: 'ananya@example.com',
    shippingAddress: {
      street: '42 Lotus Boulevard, Apt 4B',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302001',
      country: 'India'
    },
    items: [
      {
        id: 'prod-1',
        title: 'Hand-Woven Pashmina Silk Shawl',
        price: 185,
        quantity: 1,
        images: ['https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=800&auto=format&fit=crop&q=80'],
        artisan: {
          id: 'artisan-meera',
          name: 'Meera Patel',
          businessName: 'Saffron & Sage Textiles'
        }
      }
    ],
    total: 185,
    status: 'Shipped',
    paymentMethod: 'Credit Card (Processed)',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    trackingNumber: 'WB-IN-98231'
  },
  {
    id: 'ord-1002',
    userId: 'user-customer-1',
    customerName: 'Ananya Sharma',
    customerEmail: 'ananya@example.com',
    shippingAddress: {
      street: '42 Lotus Boulevard, Apt 4B',
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302001',
      country: 'India'
    },
    items: [
      {
        id: 'prod-3',
        title: 'Terracotta Artisanal Tea Set',
        price: 78,
        quantity: 1,
        images: ['https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&auto=format&fit=crop&q=80'],
        artisan: {
          id: 'artisan-leila',
          name: 'Leila Mahmoud',
          businessName: 'Oasis Earth Pottery'
        }
      }
    ],
    total: 78,
    status: 'Processing',
    paymentMethod: 'UPI / Direct Bank',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    trackingNumber: 'WB-IN-14782'
  }
];

let nextId = 1003;

export function createOrder(orderData) {
  const newOrder = {
    id: `ord-${nextId++}`,
    status: 'Processing',
    trackingNumber: `WB-IN-${Math.floor(10000 + Math.random() * 90000)}`,
    createdAt: new Date().toISOString(),
    ...orderData
  };
  orders.unshift(newOrder);
  return newOrder;
}

export function findOrdersByUser(userId) {
  if (!userId) return [];
  return orders.filter(o => o.userId === userId);
}

export function findOrdersBySeller(sellerId, sellerName) {
  if (!sellerId) return [];
  return orders.filter(o =>
    o.items && o.items.some(item =>
      item.artisan?.id === sellerId ||
      (sellerId === 'usr-seller-1' && item.artisan?.name === 'Meera Patel') ||
      (sellerName && item.artisan?.name?.toLowerCase() === sellerName.toLowerCase())
    )
  );
}

export function findOrderById(orderId) {
  return orders.find(o => o.id === orderId);
}

export function updateOrderStatusInDb(orderId, newStatus) {
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = newStatus;
    order.updatedAt = new Date().toISOString();
    return order;
  }
  return null;
}

export function getAllOrders() {
  return orders;
}
