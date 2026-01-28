import { create } from 'zustand';
import { skillAPI } from '../api/axios';

const useSkillStore = create((set, get) => ({
  skills: [],
  mySkills: [],
  currentSkill: null,
  isLoading: false,
  error: null,
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  },
  filters: {
    search: '',
    category: '',
    level: '',
    sortBy: 'createdAt',
    order: 'desc',
  },

  // Fetch all skills
  fetchSkills: async (params = {}) => {
    set({ isLoading: true });
    try {
      const { filters } = get();
      const response = await skillAPI.getSkills({ ...filters, ...params });
      set({
        skills: response.data.data,
        pagination: response.data.pagination,
        isLoading: false,
      });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Fetch single skill
  fetchSkill: async (id) => {
    set({ isLoading: true });
    try {
      const response = await skillAPI.getSkill(id);
      set({ currentSkill: response.data.data, isLoading: false });
      return response.data.data;
    } catch (error) {
      set({ error: error.message, isLoading: false });
      return null;
    }
  },

  // Fetch my skills
  fetchMySkills: async () => {
    set({ isLoading: true });
    try {
      const response = await skillAPI.getMySkills();
      set({ mySkills: response.data.data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  // Create skill
  createSkill: async (data) => {
    set({ isLoading: true });
    try {
      const response = await skillAPI.createSkill(data);
      set((state) => ({
        mySkills: [response.data.data, ...state.mySkills],
        isLoading: false,
      }));
      return { success: true, data: response.data.data };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Update skill
  updateSkill: async (id, data) => {
    set({ isLoading: true });
    try {
      const response = await skillAPI.updateSkill(id, data);
      set((state) => ({
        mySkills: state.mySkills.map((s) =>
          s._id === id ? response.data.data : s
        ),
        isLoading: false,
      }));
      return { success: true };
    } catch (error) {
      set({ isLoading: false });
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Delete skill
  deleteSkill: async (id) => {
    try {
      await skillAPI.deleteSkill(id);
      set((state) => ({
        mySkills: state.mySkills.filter((s) => s._id !== id),
      }));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message };
    }
  },

  // Set filters
  setFilters: (newFilters) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters },
    }));
  },

  // Clear filters
  clearFilters: () => {
    set({
      filters: {
        search: '',
        category: '',
        level: '',
        sortBy: 'createdAt',
        order: 'desc',
      },
    });
  },
}));

export default useSkillStore;