import express from 'express';
import { handleAIChat, getPersonalizedRecommendations, getChatHistory } from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect);

router.post('/chat', handleAIChat);
router.get('/chat/history', getChatHistory);
router.get('/recommendations', getPersonalizedRecommendations);

export default router;
