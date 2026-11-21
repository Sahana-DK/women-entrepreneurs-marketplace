// Creative artisan copywriter templates for offline fallback
const ARTISAN_VIBES = {
  skincare: {
    adjectives: ["pure botanical", "nutrient-rich", "small-batch", "wild-harvested", "cold-pressed", "revitalizing"],
    taglines: ["Nourish your skin with nature's purest restorative botanicals.", "Ancient Ayurvedic wisdom, bottled for modern self-care rituals."],
    storyThemes: "Crafted in solar-powered micro-batches using organically cultivated plants, this formulation absorbs effortlessly to replenish your skin barrier while honoring ancient herbal traditions."
  },
  jewelry: {
    adjectives: ["hand-forged", "ethereal", "heirloom-quality", "recycled metal", "tactile", "sculptural"],
    taglines: ["Sculpted by hand to honor the raw beauty of natural stones.", "A modern talisman for mindful everyday elegance."],
    storyThemes: "Handcrafted using recycled metals and ethically sourced stones. Each piece carries subtle organic textures, celebrating the timeless art of meditative slow metalsmithing."
  },
  textiles: {
    adjectives: ["handspun", "naturally dyed", "heritage-loomed", "breathable", "sustainable linen", "artisan-woven"],
    taglines: ["Heritage weaving traditions passed down through generations.", "Consciously woven warmth for your sanctuary."],
    storyThemes: "Woven on wooden handlooms by skilled women artisans using unbleached organic fibers and plant-based indigo and madder dyes. Made to be cherished for generations."
  },
  pottery: {
    adjectives: ["wheel-thrown", "tactile stoneware", "earthy ceramic", "food-safe glazed", "organic form"],
    taglines: ["Slow-made ceramics that turn everyday sips into mindful rituals.", "Earthen vessels carrying the fingerprints of slow-craft."],
    storyThemes: "Wheel-thrown from sustainable regional stoneware clay and finished with custom ash and mineral glazes. Fired slowly to ensure strength and tactile warmth."
  },
  default: {
    adjectives: ["handcrafted", "ethically made", "sustainable", "small-batch", "artisan-made"],
    taglines: ["Consciously crafted by women entrepreneurs.", "Celebrate the warmth of intentional, slow-made goods."],
    storyThemes: "Every piece is thoughtfully designed and handcrafted in small batches, placing empowerment, fair trade, and environmental sustainability at the heart of creation."
  }
};

export const generateProductDescription = async (req, res) => {
  const { productName, category, keywords = '', materials = '', tone = 'Artisanal & Poetic' } = req.body;

  if (!productName) {
    return res.status(400).json({
      success: false,
      message: 'Product name or concept is required to generate a description.'
    });
  }

  // Check if GEMINI_API_KEY is configured
  const apiKey = process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const prompt = `You are a world-class luxury artisan copywriter for "SheCommerce", an ethical marketplace exclusively for women-owned small businesses.
Write an enticing, elegant, and high-converting product listing in JSON format.
Product Name: "${productName}"
Category: "${category || 'Handcrafted Goods'}"
Keywords / Ingredients: "${keywords}"
Materials / Technique: "${materials}"
Tone: "${tone}"

Respond with ONLY valid JSON with this exact structure:
{
  "suggestedTitle": "Evocative refined product title",
  "tagline": "One-line catchy poetic hook",
  "description": "2-3 rich paragraphs celebrating the maker's craft, sensory details, and sustainability.",
  "highlights": ["Bullet point 1", "Bullet point 2", "Bullet point 3"],
  "suggestedTags": ["Tag1", "Tag2", "Tag3", "Tag4"]
}`;

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });

      if (response.ok) {
        const result = await response.json();
        const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return res.status(200).json({
            success: true,
            provider: 'Gemini AI',
            data: parsed
          });
        }
      }
    } catch (err) {
      console.warn('Gemini API call failed, falling back to intelligent generator:', err.message);
    }
  }

  // Intelligent Artisan Engine Fallback (Guaranteed to work offline / without API key)
  const categoryKey = category?.toLowerCase().includes('skin') ? 'skincare'
    : category?.toLowerCase().includes('jewel') ? 'jewelry'
    : category?.toLowerCase().includes('textil') ? 'textiles'
    : category?.toLowerCase().includes('potter') || category?.toLowerCase().includes('ceramic') ? 'pottery'
    : 'default';

  const theme = ARTISAN_VIBES[categoryKey] || ARTISAN_VIBES.default;
  const userWords = keywords.split(',').map(s => s.trim()).filter(Boolean);
  const primaryWord = userWords[0] || 'botanical';
  const secondaryWord = userWords[1] || 'natural';

  const suggestedTitle = `${productName.replace(/(^\w|\s\w)/g, m => m.toUpperCase())}`;
  const tagline = theme.taglines[Math.floor(Math.random() * theme.taglines.length)];
  
  const description = `${theme.storyThemes}

Infused with notes of ${primaryWord}${secondaryWord ? ` and ${secondaryWord}` : ''}, each batch is lovingly shaped by hand in our studio. We believe in slow commerce that honors both the artisan and the earth, offering you an intentional companion for your everyday lifestyle.

Because each piece is handmade in limited quantities, subtle variations in texture and finish naturally occur, making your item singularly yours.`;

  const highlights = [
    `Handcrafted in small batches with ${materials || 'ethically sourced materials'}`,
    `Features notes of ${primaryWord || 'botanicals'}`,
    "Supports independent women-owned studios with 100% fair trade compensation",
    "Eco-conscious and plastic-free packaging"
  ];

  const suggestedTags = [
    "Women-Owned",
    "Handmade",
    categoryKey === 'skincare' ? "Cruelty-Free" : "Ethical Craft",
    primaryWord ? primaryWord.replace(/\s+/g, '-') : "Small-Batch",
    "Sustainable"
  ];

  res.status(200).json({
    success: true,
    provider: 'Artisan AI Engine',
    data: {
      suggestedTitle,
      tagline,
      description,
      highlights,
      suggestedTags
    }
  });
};

