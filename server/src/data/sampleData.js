export const categories = [
  {
    id: "jewelry",
    name: "Handcrafted Jewelry",
    slug: "jewelry",
    description: "Ethically sourced silver, brass, and semi-precious stone pieces crafted by independent jewelers.",
    image: "https://images.pexels.com/photos/1395306/pexels-photo-1395306.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 42
  },
  {
    id: "skincare",
    name: "Natural Skincare",
    slug: "skincare",
    description: "Pure botanical formulations, zero toxic chemicals, handmade in small batches.",
    image: "https://images.pexels.com/photos/3737586/pexels-photo-3737586.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 38
  },
  {
    id: "textiles",
    name: "Handwoven Textiles",
    slug: "textiles",
    description: "Artisanal throws, organic cotton scarves, and linen homewares woven with heritage techniques.",
    image: "https://images.pexels.com/photos/6195129/pexels-photo-6195129.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 29
  },
  {
    id: "pottery",
    name: "Ceramics & Home Decor",
    slug: "pottery",
    description: "Wheel-thrown earthenware and hand-poured sculptural vessels made with sustainable clay.",
    image: "https://images.pexels.com/photos/2162938/pexels-photo-2162938.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 34
  },
  {
    id: "botanical-candles",
    name: "Botanical Candles",
    slug: "botanical-candles",
    description: "Clean-burning soy and coconut wax infused with pure therapeutic grade essential oils.",
    image: "https://images.pexels.com/photos/4219863/pexels-photo-4219863.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 25
  },
  {
    id: "gourmet",
    name: "Artisan Pantry & Teas",
    slug: "gourmet",
    description: "Single-origin herbal infusions, hand-blended chai, and small-batch raw honey preserves.",
    image: "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg?auto=compress&cs=tinysrgb&w=600",
    itemCount: 19
  }
];

export const entrepreneursSpotlight = [
  {
    id: "ent-1",
    name: "Meera Patel",
    businessName: "Saffron & Sage Botanicals",
    location: "Jaipur & Bangalore, India",
    craft: "Ayurvedic Herbal Formulator",
    story: "After 12 years in corporate biochemistry, Meera returned to her grandmother's ancient medicinal gardens to craft wild-harvested face elixirs that nourish skin while employing 18 rural women harvesters.",
    avatar: "https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=400",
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
    story: "Elena creates earthy tableware using volcanic clays and natural ash glazes. Every cup and bowl carries the natural fingerprints of meditative slow-crafting.",
    avatar: "https://images.pexels.com/photos/3758105/pexels-photo-3758105.jpeg?auto=compress&cs=tinysrgb&w=400",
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
    story: "Amina preserves thousand-year-old geometric weaving traditions. Her handspun merino wool blankets are naturally dyed with pomegranate rinds, madder root, and indigo.",
    avatar: "https://images.pexels.com/photos/3769021/pexels-photo-3769021.jpeg?auto=compress&cs=tinysrgb&w=400",
    coverImage: "https://images.pexels.com/photos/6195129/pexels-photo-6195129.jpeg?auto=compress&cs=tinysrgb&w=800",
    productsCount: 19,
    badge: "Heritage Keeper"
  }
];

export const products = [
  {
    id: "prod-1",
    title: "Golden Hour Botanical Glow Elixir",
    description: "Cold-pressed rosehip seed oil infused with saffron, sandalwood, and bakuchiol for radiant, deeply hydrated morning skin.",
    price: 48,
    comparePrice: 58,
    category: "Natural Skincare",
    categorySlug: "skincare",
    artisan: {
      id: "ent-1",
      name: "Meera Patel",
      brand: "Saffron & Sage Botanicals"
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
    category: "Ceramics & Home Decor",
    categorySlug: "pottery",
    artisan: {
      id: "ent-2",
      name: "Elena Vasquez",
      brand: "TerraViva Ceramics"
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
    description: "Sculpted by hand using recycled jeweler's brass set with an ethereal luminous rainbow moonstone. Adjustable band.",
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
    title: "Wild Rose & Cedar Soy Aromatherapy Candle",
    description: "Poured by hand in vintage amber glass with wooden crackling wicks. Notes of garden damask rose, smoked cedarwood, and bergamot.",
    price: 32,
    comparePrice: 38,
    category: "Botanical Candles",
    categorySlug: "botanical-candles",
    artisan: {
      id: "ent-5",
      name: "Sara Lindholm",
      brand: "Nordic Wildflower Co."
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
    description: "Organic handspun cotton woven on traditional handlooms, naturally dip-dyed three times in fermented indigo vats.",
    price: 115,
    comparePrice: 140,
    category: "Handwoven Textiles",
    categorySlug: "textiles",
    artisan: {
      id: "ent-3",
      name: "Amina Al-Mansoor",
      brand: "Heritage Loom Studio"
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
    title: "Single-Estate Himalayan Rose White Tea",
    description: "Delicate spring-plucked silver needles blended with fragrant wild Himalayan pink rose petals. Low caffeine and high antioxidants.",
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
