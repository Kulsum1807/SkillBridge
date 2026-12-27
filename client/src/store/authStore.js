import { create } from 'zustand';
import axios from '../utils/axios.js';

const useAuthStore = create((set) => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    isNewUser: false,
    error: null,

    // ── Register ──
    register: async (formData) => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await axios.post('/auth/register', formData);
            set({
                user: data.user,
                isAuthenticated: true,
                isNewUser: true,
                isLoading: false,
            });
            return { success: true };
        } catch (error) {
            set({
                error: error.response?.data?.message || 'Registration failed',
                isLoading: false,
            });
            return { success: false };
        }
    },

    // ── Login ──
    login: async (formData) => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await axios.post('/auth/login', formData);
            set({
                user: data.user,
                isAuthenticated: true,
                isNewUser: false,
                isLoading: false,
            });
            return { success: true };
        } catch (error) {
            set({
                error: error.response?.data?.message || 'Login failed',
                isLoading: false,
            });
            return { success: false };
        }
    },

    // ── Logout ──
    logout: async () => {
        await axios.post('/auth/logout');
        set({ user: null, isAuthenticated: false });
    },

    // ── Get current user ──
    getMe: async () => {
        try {
            const { data } = await axios.get('/auth/me');
            set({ user: data.user, isAuthenticated: true });
        } catch {
            set({ user: null, isAuthenticated: false });
        }
    },

    clearError: () => set({ error: null }),
}));

export default useAuthStore;