import { create } from 'zustand';
import { sessionAPI } from '../api/axios';

const useSessionStore = create((set, get) => ({
  sessions: [],
  currentSession: null,
  isLoading: false,
  error: null,

  // Fetch sessions
  fetchSessions: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await sessionAPI.getSessions(params);
      set({ sessions: response.data.data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Fetch single session
  fetchSession: async (id) => {
    set({ isLoading: true });
    try {
      const response = await sessionAPI.getSession(id);
      set({ currentSession: response.data.data, isLoading: false });
      return response.data.data;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  // Create session request
  createSession: async (data) => {
    set({ isLoading: true });
    try {
      const response = await sessionAPI.createSession(data);
      set((state) => ({
        sessions: [response.data.data, ...state.sessions],
        isLoading: false,
      }));
      return { success: true, data: response.data.data };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Accept session
  acceptSession: async (id, data = {}) => {
    try {
      const response = await sessionAPI.acceptSession(id, data);
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s._id === id ? response.data.data : s
        ),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Reject session
  rejectSession: async (id, data = {}) => {
    try {
      await sessionAPI.rejectSession(id, data);
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s._id === id ? { ...s, status: 'rejected' } : s
        ),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Complete session
  completeSession: async (id) => {
    try {
      const response = await sessionAPI.completeSession(id);
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s._id === id ? response.data.data : s
        ),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Cancel session
  cancelSession: async (id, reason = '') => {
    try {
      await sessionAPI.cancelSession(id, { reason });
      set((state) => ({
        sessions: state.sessions.map((s) =>
          s._id === id ? { ...s, status: 'cancelled' } : s
        ),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Update session in store (for socket updates)
  updateSession: (session) => {
    set((state) => ({
      sessions: state.sessions.map((s) =>
        s._id === session._id ? session : s
      ),
    }));
  },
}));

export default useSessionStore;