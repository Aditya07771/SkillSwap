import { create } from 'zustand';
import { chatAPI } from '../api/axios';

const useChatStore = create((set, get) => ({
  messages: [],
  recentChats: [],
  unreadCount: 0,
  isLoading: false,
  typingUsers: {},

  // Fetch chat history
  fetchMessages: async (sessionId) => {
    set({ isLoading: true });
    try {
      const response = await chatAPI.getChatHistory(sessionId);
      set({ messages: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  // Fetch recent chats
  fetchRecentChats: async () => {
    try {
      const response = await chatAPI.getRecentChats();
      set({ recentChats: response.data.data });
    } catch (error) {
      console.error('Failed to fetch recent chats:', error);
    }
  },

  // Fetch unread count
  fetchUnreadCount: async () => {
    try {
      const response = await chatAPI.getUnreadCount();
      set({ unreadCount: response.data.data.unreadCount });
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
    }
  },

  // Add message (from socket)
  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  // Set typing user
  setTypingUser: (sessionId, userId, isTyping) => {
    set((state) => ({
      typingUsers: {
        ...state.typingUsers,
        [sessionId]: isTyping ? userId : null,
      },
    }));
  },

  // Clear messages
  clearMessages: () => {
    set({ messages: [] });
  },

  // Decrease unread count
  decreaseUnread: (count = 1) => {
    set((state) => ({
      unreadCount: Math.max(0, state.unreadCount - count),
    }));
  },
}));

export default useChatStore;