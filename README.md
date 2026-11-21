# 🌸 SheCommerce — Women Entrepreneurs Marketplace

SheCommerce is a full-stack e-commerce marketplace exclusively designed to showcase and sell products from independent women-owned small businesses, artisans, and makers.

---

## 🏗️ Phase 2 Milestone: Seller Studio, Product Management & AI Copywriter

### What has been built:
1. **Frontend (`client/`)**:
   * **Seller Studio Dashboard (`SellerStudio.jsx`)**:
     - Real-time entrepreneur metrics: Active Creations, Available Stock Units, Catalog Value ($), Patron Satisfaction.
     - Live catalog table with price, stock, category pills, and delete actions.
     - Toggle between **Seller Studio Mode** and **Public Marketplace Mode** so artisans can see exactly what shoppers see.
   * **Add Creation Modal with AI Assistant (`AddProductModal.jsx`)**:
     - **AI Storyteller Assistant**: Enter simple keywords or ingredients (e.g. *wild rose, saffron, cold-pressed jojoba*) and select a tone (*Artisanal & Poetic*, *Modern Luxury*, *Eco-Conscious*).
     - Clicking **"Generate with AI 🪄"** automatically generates a title, poetic storytelling description, and marketing tags.
     - 1-Click photo presets (Skincare, Ceramics, Jewelry, Candles, Textiles) plus support for custom image URLs.
     - Immediate two-way synchronization: newly created items appear on the public homepage immediately.
   * **Role Dashboard Preview Ribbon (`RoleDashboardPreview.jsx`)**:
     - Displays studio name, artisan name, and "Verified Woman Artisan" badge.
     - "Open Seller Studio & AI Hub 🌸" shortcut button.
     - Live RBAC tester buttons (`/api/auth/seller-zone` and `/api/auth/admin-zone`).
     - Quick 1-click test role switcher.
   * **Interactive Marketplace Components**:
     - Cart drawer, live wishlist toggling, category filtering, search, impact metrics, and footer.

2. **Backend (`server/`)**:
   * **Product CRUD Routes & Controllers (`/api/products`)**:
     - `GET /api/products`: Public catalog with search & category filtering.
     - `GET /api/products/:id`: Public single-product view.
     - `GET /api/products/seller/my-products`: Protected (returns only the logged-in entrepreneur's products).
     - `POST /api/products`: Protected (creates and publishes new artisan product with ownership tag).
     - `PUT /api/products/:id`: Protected (ownership verified: only the owner or admin can edit).
     - `DELETE /api/products/:id`: Protected (ownership verified: only the owner or admin can delete).
   * **AI Description Generator (`/api/ai/generate-description`)**:
     - Protected: Accessible to authenticated sellers and admins.
     - Supports **Google Gemini API** when `GEMINI_API_KEY` is present.
     - Features an intelligent **Artisan AI Engine fallback** that crafts evocative, category-specific product stories and tags offline.
   * **JWT Authentication & RBAC**:
     - `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
     - Seeded demo accounts for Customer, Seller, and Admin.

---

## 🔑 Pre-Seeded Demo Accounts for Testing

| Role | Name | Email | Password | Allowed Access |
| :--- | :--- | :--- | :--- | :--- |
| **🛍️ Buyer (Customer)** | Aria Montgomery | `customer@shecommerce.com` | `customer123` | Marketplace, Cart, Wishlist |
| **🌸 Woman Entrepreneur** | Meera Patel | `meera@saffronsage.com` | `seller123` | Marketplace, Seller Studio, AI Generator, Product CRUD |
| **👑 Platform Admin** | Kavita Rao | `admin@shecommerce.com` | `admin123` | All Seller tools, Admin Console, Moderation |

*You can also click the quick-login pills at the top of the Auth Modal or the Switcher in the top dashboard ribbon to instantly test each role with a single click.*

---

## 📁 Project Structure

```text
women-entrepreneurs-marketplace/
├── client/                     # Frontend (React + Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/
│   │   │   ├── seller/         # SellerStudio.jsx, AddProductModal.jsx (with AI panel)
│   │   │   ├── AuthModal.jsx
│   │   │   ├── CartDrawer.jsx
│   │   │   ├── Categories.jsx
│   │   │   ├── EntrepreneurSpotlight.jsx
│   │   │   ├── FeaturedProducts.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── ImpactBanner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── RoleDashboardPreview.jsx
│   │   ├── context/            # AuthContext (JWT management & RBAC state)
│   │   ├── data/               # Client mock data fallback
│   │   ├── App.jsx             # Main application wrapped in AuthProvider
│   │   └── index.css
│   └── package.json
│
├── server/                     # Backend (Node.js + Express.js)
│   ├── src/
│   │   ├── controllers/        # authController.js, productController.js, aiController.js
│   │   ├── middleware/         # authMiddleware.js (verifyToken, requireRole)
│   │   ├── routes/             # authRoutes.js, productRoutes.js, aiRoutes.js
│   │   ├── data/               # userData.js, sampleData.js
│   │   └── server.js           # Express API and routes
│   ├── .env                    # Port 5000, JWT_SECRET, optional GEMINI_API_KEY
│   └── package.json
│
├── package.json                # Root convenience scripts
└── README.md
```

---

## 🚀 How to Run the Project Locally

### 1. Start the Backend API (Port 5000)
Open a terminal in the project root:
```powershell
npm run dev:server
```
* Backend health check: [http://localhost:5000/api/health](http://localhost:5000/api/health)
* Sample products API: [http://localhost:5000/api/products](http://localhost:5000/api/products)

### 2. Start the Frontend (Port 5173)
Open a second terminal in the project root:
```powershell
npm run dev:client
```
Visit: [http://localhost:5173](http://localhost:5173) in your browser!

---

## 🗺️ Next Steps (Upcoming Phase 3)
* Customer product detail page (with interactive photo zoom, reviews & maker story).
* Customer checkout & order placement simulation.
* Order management module (Seller order fulfillment & status tracking).
* Women entrepreneur stories / journal section.
