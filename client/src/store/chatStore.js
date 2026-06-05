import { create } from 'zustand';
import api from './api.js';

export const useChatStore = create((set, get) => ({
  messages: [],
  sessionId: null,
  loading: false,
  isOpen: false,

  toggleChat: () => set({ isOpen: !get().isOpen }),
  setOpen: (open) => set({ isOpen: open }),

  sendMessage: async (text) => {
    if (!text.trim()) return;
    
    // Add user message locally first
    const userMsg = { role: 'user', content: text, timestamp: new Date() };
    set({
      messages: [...get().messages, userMsg],
      loading: true
    });

    try {
      const res = await api.post('/ai/chat', {
        message: text,
        sessionId: get().sessionId
      });

      const { response, sessionId, recommendedProducts } = res.data;

      const modelMsg = {
        role: 'model',
        content: response,
        recommendedProducts: recommendedProducts || [],
        timestamp: new Date()
      };

      set({
        messages: [...get().messages, modelMsg],
        sessionId,
        loading: false
      });
    } catch (err) {
      console.error('Chat error:', err);
      const errMsg = {
        role: 'model',
        content: "Sorry, I encountered an error communicating with my server. Please check your connection and try again.",
        timestamp: new Date()
      };
      set({
        messages: [...get().messages, errMsg],
        loading: false
      });
    }
  },

  getHistory: async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      const res = await api.get('/ai/chat/history');
      if (res.data.sessions && res.data.sessions.length > 0) {
        // Load messages from latest session
        const latestSession = res.data.sessions[0];
        set({
          sessionId: latestSession._id,
          messages: latestSession.messages || []
        });
      } else {
        // Initial intro message
        set({
          messages: [{
            role: 'model',
            content: "Hi! I'm Nova, your AI shopping assistant. Ask me anything about our products, store policies, or tracking orders!",
            timestamp: new Date()
          }]
        });
      }
    } catch (err) {
      console.error('Chat history error:', err);
    }
  },

  clearChat: () => {
    set({ messages: [], sessionId: null });
  }
}));
