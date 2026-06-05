import Chat from '../models/Chat.js';
import Product from '../models/Product.js';
import { chatWithAI, getAIRecommendations } from '../services/ai.service.js';

export const handleAIChat = async (req, res, next) => {
  const { message, sessionId } = req.body;
  try {
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    let chatSession;
    if (sessionId) {
      chatSession = await Chat.findById(sessionId);
    }

    if (!chatSession) {
      chatSession = await Chat.create({
        user: req.user.id,
        messages: []
      });
    }

    // Call AI Service
    const aiResult = await chatWithAI(chatSession.messages, message);

    // Save message history
    chatSession.messages.push({ role: 'user', content: message });
    chatSession.messages.push({ role: 'model', content: aiResult.text });
    await chatSession.save();

    // Fetch product details for recommended IDs
    let products = [];
    if (aiResult.recommendedProducts.length > 0) {
      products = await Product.find({ _id: { $in: aiResult.recommendedProducts } }).populate('category', 'name');
    }

    res.status(200).json({
      success: true,
      sessionId: chatSession._id,
      response: aiResult.text,
      recommendedProducts: products
    });
  } catch (error) {
    next(error);
  }
};

export const getPersonalizedRecommendations = async (req, res, next) => {
  try {
    const products = await getAIRecommendations(req.user.id);
    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

export const getChatHistory = async (req, res, next) => {
  try {
    const sessions = await Chat.find({ user: req.user.id }).sort({ updatedAt: -1 });
    res.status(200).json({ success: true, sessions });
  } catch (error) {
    next(error);
  }
};
