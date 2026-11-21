export const categories = [
  {
    id: "jewelry",
    name: "Handcrafted Jewelry",
    slug: "jewelry",
    description: "Ethically sourced silver, brass, and semi-precious stone pieces.",
    image: "https://images.pexels.com/photos/1395306/pexels-photo-1395306.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 42
  },
  {
    id: "skincare",
    name: "Natural Skincare",
    slug: "skincare",
    description: "Pure botanical formulations, zero toxic chemicals, small-batch.",
    image: "https://images.pexels.com/photos/3737586/pexels-photo-3737586.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 38
  },
  {
    id: "textiles",
    name: "Handwoven Textiles",
    slug: "textiles",
    description: "Artisanal throws, organic cotton scarves, and linen homewares.",
    image: "https://images.pexels.com/photos/6195129/pexels-photo-6195129.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 29
  },
  {
    id: "pottery",
    name: "Ceramics & Decor",
    slug: "pottery",
    description: "Wheel-thrown earthenware and hand-poured sculptural vessels.",
    image: "https://images.pexels.com/photos/2162938/pexels-photo-2162938.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 34
  },
  {
    id: "botanical-candles",
    name: "Botanical Candles",
    slug: "botanical-candles",
    description: "Clean-burning soy wax infused with pure therapeutic grade oils.",
    image: "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 25
  },
  {
    id: "gourmet",
    name: "Artisan Pantry & Teas",
    slug: "gourmet",
    description: "Single-origin herbal teas, chai blends, and raw flower honey.",
    image: "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 19
  }
];

export const entrepreneursSpotlight = [
  {
    id: "ent-1",
    name: "Meera Patel",
    businessName: "Saffron & Sage Botanicals",
    location: "Jaipur, India",
    craft: "Ayurvedic Herbal Formulator",
    story: "After 12 years in corporate biochemistry, Meera returned to her roots to formulate wild-harvested botanicals that directly employ 18 rural women harvesters.",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=800",
    productsCount: 14,
    badge: "Master Formulator"
  },
  {
    id: "ent-2",
    name: "Elena Vasquez",
    businessName: "TerraViva Ceramics",
    location: "Oaxaca & Santa Fe",
    craft: "Studio Potter & Clay Sculptor",
    story: "Elena creates earthy tableware using volcanic clays and natural ash glazes. Every cup carries the tactile imprint of meditative slow-crafting.",
    avatar: "https://images.unsplash.com/photo-1580894732444-8ecded7900cd?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.pexels.com/photos/2162938/pexels-photo-2162938.jpeg?auto=compress&cs=tinysrgb&w=800",
    productsCount: 22,
    badge: "Eco Pioneer"
  },
  {
    id: "ent-3",
    name: "Amina Al-Mansoor",
    businessName: "Heritage Loom Studio",
    location: "Amman & Seattle",
    craft: "Textile Artisan & Natural Dyer",
    story: "Amina preserves thousand-year-old geometric weaving traditions. Her blankets are hand-dyed with pomegranate rinds, madder root, and organic indigo.",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
    coverImage: "https://images.pexels.com/photos/6195129/pexels-photo-6195129.jpeg?auto=compress&cs=tinysrgb&w=800",
    productsCount: 19,
    badge: "Heritage Keeper"
  }
];

export const initialProducts = [
  {
    id: "prod-1",
    title: "Golden Hour Botanical Glow Elixir",
    description: "Cold-pressed rosehip seed oil infused with saffron, sandalwood, and bakuchiol for radiant morning skin.",
    price: 48,
    comparePrice: 58,
    category: "Natural Skincare",
    categorySlug: "skincare",
    artisan: {
      id: "ent-1",
      name: "Meera Patel",
      brand: "Saffron & Sage"
    },
    images: [
      "https://images.pexels.com/photos/3737586/pexels-photo-3737586.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/4041392/pexels-photo-4041392.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    rating: 4.9,
    reviewCount: 128,
    badge: "Best Seller",
    tags: ["Organic", "Cruelty-Free", "Small Batch"],
    inStock: true
  },
  {
    id: "prod-2",
    title: "Fluted Ochre Stoneware Mug",
    description: "Wheel-thrown stoneware with a tactile fluted exterior and silky satin cream interior. Microwave and dishwasher safe.",
    price: 36,
    comparePrice: null,
    category: "Ceramics & Decor",
    categorySlug: "pottery",
    artisan: {
      id: "ent-2",
      name: "Elena Vasquez",
      brand: "TerraViva"
    },
    images: [
      "https://images.pexels.com/photos/2162938/pexels-photo-2162938.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/1565982/pexels-photo-1565982.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    rating: 4.8,
    reviewCount: 94,
    badge: "Artisan Pick",
    tags: ["Handmade", "Non-Toxic", "Wheel Thrown"],
    inStock: true
  },
  {
    id: "prod-3",
    title: "Raw Brass & Moonstone Horizon Ring",
    description: "Hand-sculpted using recycled jeweler's brass set with an ethereal luminous rainbow moonstone. Adjustable.",
    price: 64,
    comparePrice: 75,
    category: "Handcrafted Jewelry",
    categorySlug: "jewelry",
    artisan: {
      id: "ent-4",
      name: "Chloe Dupont",
      brand: "Atelier Solenne"
    },
    images: [
      "https://images.pexels.com/photos/1395306/pexels-photo-1395306.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/691046/pexels-photo-691046.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    rating: 5.0,
    reviewCount: 76,
    badge: "New Release",
    tags: ["Recycled Brass", "Natural Stone", "Fair Trade"],
    inStock: true
  },
  {
    id: "prod-4",
    title: "Wild Rose & Cedar Aromatherapy Candle",
    description: "Poured by hand in vintage amber glass with wooden crackling wicks. Damask rose, cedarwood, and bergamot.",
    price: 32,
    comparePrice: 38,
    category: "Botanical Candles",
    categorySlug: "botanical-candles",
    artisan: {
      id: "ent-5",
      name: "Sara Lindholm",
      brand: "Nordic Wildflower"
    },
    images: [
      "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/3270223/pexels-photo-3270223.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    rating: 4.9,
    reviewCount: 112,
    badge: "Trending",
    tags: ["100% Soy Wax", "Essential Oils", "Clean Burn"],
    inStock: true
  },
  {
    id: "prod-5",
    title: "Heritage Indigo Handwoven Throw Blanket",
    description: "Organic handspun cotton woven on traditional handlooms, naturally dip-dyed three times in pure indigo.",
    price: 115,
    comparePrice: 140,
    category: "Handwoven Textiles",
    categorySlug: "textiles",
    artisan: {
      id: "ent-3",
      name: "Amina Al-Mansoor",
      brand: "Heritage Loom"
    },
    images: [
      "https://images.pexels.com/photos/6195129/pexels-photo-6195129.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/4056462/pexels-photo-4056462.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    rating: 5.0,
    reviewCount: 53,
    badge: "Featured",
    tags: ["Organic Cotton", "Natural Indigo", "Heirloom Quality"],
    inStock: true
  },
  {
    id: "prod-6",
    title: "Himalayan Pink Rose White Tea",
    description: "Delicate spring-plucked silver needles blended with wild fragrant pink rose petals. Rich in natural antioxidants.",
    price: 24,
    comparePrice: null,
    category: "Artisan Pantry & Teas",
    categorySlug: "gourmet",
    artisan: {
      id: "ent-6",
      name: "Rhea Thapa",
      brand: "Cloud Mist Teas"
    },
    images: [
      "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    rating: 4.8,
    reviewCount: 88,
    badge: "Organic",
    tags: ["Direct Trade", "Loose Leaf", "Biodegradable Pouch"],
    inStock: true
  }
];

