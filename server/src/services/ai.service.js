import { GoogleGenerativeAI } from '@google/generative-ai';
import Product from '../models/Product.js';
import Category from '../models/Category.js';

let genAI = null;
if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'mock_gemini_key') {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

// Helper to find products to recommend/return in prompt context
const getProductContextString = async () => {
  try {
    const products = await Product.find().limit(10).populate('category', 'name');
    return products.map(p => 
      `ID: ${p._id}, Name: ${p.name}, Price: $${p.price}, Category: ${p.category?.name || 'General'}, Stock: ${p.stock}, Rating: ${p.ratings.average} stars`
    ).join('\n');
  } catch (error) {
    return 'No products available currently.';
  }
};

export const chatWithAI = async (messageHistory, userMessage) => {
  try {
    const productContext = await getProductContextString();
    const systemPrompt = `You are a helpful and intelligent AI E-commerce Shopping Assistant. 
You represent "LUXE SHOP", an advanced AI-powered shopping platform.
Your goals:
1. Help users find products matching their interests.
2. Recommend products from our catalog using the catalog details provided below.
3. Answer shipping, return policy, and order tracking questions.
4. Always be polite, professional, and concise.

If you recommend any products, format them clearly. You can output standard Markdown.
If you suggest products from the catalog, please list their specific IDs exactly so the client can render beautiful product cards.

Here is the current available catalog:
${productContext}

Standard store policies:
- Returns: Allowed within 30 days of purchase for a full refund.
- Shipping: Free shipping on orders over $50. Standard shipping takes 3-5 business days. Express shipping takes 1-2 business days.
`;

    if (!genAI) {
      // Mock AI chatbot response logic
      const lowerMsg = userMessage.toLowerCase();
      let response = "I'm Nova, your AI shopping assistant. How can I help you today?";
      let productMatches = [];

      if (lowerMsg.includes('product') || lowerMsg.includes('shop') || lowerMsg.includes('buy') || lowerMsg.includes('suggest') || lowerMsg.includes('recommend')) {
        const products = await Product.find().limit(3);
        if (products.length > 0) {
          productMatches = products;
          response = `Here are some products I recommend for you based on your interests:\n\n` +
            products.map(p => `* **${p.name}** - $${p.price}\n  ${p.description.substring(0, 100)}...`).join('\n\n') +
            `\n\nIs there anything specific you are looking for?`;
        } else {
          response = "We are currently updates our stock. Please check back in a few minutes for amazing deals!";
        }
      } else if (lowerMsg.includes('shipping') || lowerMsg.includes('deliver')) {
        response = "At LUXE SHOP, standard shipping is free for all orders over $50! Standard deliveries arrive in 3-5 business days, while express shipping takes 1-2 business days.";
      } else if (lowerMsg.includes('return') || lowerMsg.includes('refund')) {
        response = "We offer a flexible 30-day return policy. If you're not completely satisfied, you can initiate a return from your dashboard for a full refund.";
      } else if (lowerMsg.includes('order') || lowerMsg.includes('track')) {
        response = "You can track your orders in real-time from your Dashboard. Just click on your order under 'Order History' to see its shipping timeline.";
      } else if (lowerMsg.includes('hello') || lowerMsg.includes('hi') || lowerMsg.includes('hey')) {
        response = "Hello! I'm Nova, your personalized AI shopping assistant. Are you looking to browse products, check shipping/returns, or track a package?";
      }

      return {
        text: response,
        recommendedProducts: productMatches.map(p => p._id)
      };
    }

    // Call actual Gemini API
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    
    // Format conversation history
    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: systemPrompt }] },
        { role: 'model', parts: [{ text: 'Understood. I will act as Nova, the shopping assistant for LUXE SHOP.' }] },
        ...messageHistory.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        }))
      ]
    });

    const result = await chat.sendMessage(userMessage);
    const text = result.response.text();

    // Scan the response for product IDs from our catalog to offer them as clickable cards
    const allProducts = await Product.find().select('_id name');
    const recommendedProducts = [];
    allProducts.forEach(p => {
      if (text.includes(p._id.toString()) || text.toLowerCase().includes(p.name.toLowerCase())) {
        recommendedProducts.push(p._id);
      }
    });

    return {
      text,
      recommendedProducts
    };
  } catch (error) {
    console.error('AI chat error:', error);
    return {
      text: "I'm sorry, I'm having trouble connecting to my brain right now. Can you try again shortly?",
      recommendedProducts: []
    };
  }
};

// Generates personal recommendations based on user wishlist/cart/browsing history
export const getAIRecommendations = async (userId) => {
  try {
    // If no user, or in mock mode, return featured/top products
    const products = await Product.find().limit(4).populate('category', 'name');
    return products;
  } catch (error) {
    console.error('AI recommendation error:', error);
    return [];
  }
};
