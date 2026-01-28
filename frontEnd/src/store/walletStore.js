import { create } from 'zustand';
import { walletAPI } from '../api/axios';

const useWalletStore = create((set) => ({
  balance: 0,
  transactions: [],
  summary: null,
  isLoading: false,
  pagination: {
    currentPage: 1,
    totalPages: 1,
  },

  // Fetch balance
  fetchBalance: async () => {
    try {
      const response = await walletAPI.getBalance();
      set({ balance: response.data.data.credits });
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  },

  // Fetch transactions
  fetchTransactions: async (params = {}) => {
    set({ isLoading: true });
    try {
      const response = await walletAPI.getTransactions(params);
      set({
        transactions: response.data.data,
        pagination: response.data.pagination,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  // Fetch summary
  fetchSummary: async () => {
    set({ isLoading: true });
    try {
      const response = await walletAPI.getSummary();
      set({ summary: response.data.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },
}));

export default useWalletStore;