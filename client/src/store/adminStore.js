import { create } from 'zustand';
import axios from '../utils/axios.js';

const useAdminStore = create((set) => ({
    stats: null,
    users: [],
    jobs: [],
    pagination: null,
    isLoading: false,
    error: null,

    getStats: async () => {
        set({ isLoading: true });
        try {
            const { data } = await axios.get('/admin/stats');
            set({ stats: data, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message, isLoading: false });
        }
    },

    getUsers: async (params = {}) => {
        set({ isLoading: true });
        try {
            const query = new URLSearchParams(params).toString();
            const { data } = await axios.get(`/admin/users?${query}`);
            set({ users: data.users, pagination: data.pagination, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message, isLoading: false });
        }
    },

    updateUser: async (id, updateData) => {
        try {
            await axios.put(`/admin/users/${id}`, updateData);
            return { success: true };
        } catch (error) {
            return { success: false };
        }
    },

    deleteUser: async (id) => {
        try {
            await axios.delete(`/admin/users/${id}`);
            return { success: true };
        } catch (error) {
            return { success: false };
        }
    },

    getJobs: async (params = {}) => {
        set({ isLoading: true });
        try {
            const query = new URLSearchParams(params).toString();
            const { data } = await axios.get(`/admin/jobs?${query}`);
            set({ jobs: data.jobs, pagination: data.pagination, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message, isLoading: false });
        }
    },

    toggleJobStatus: async (id) => {
        try {
            await axios.put(`/admin/jobs/${id}/toggle`);
            return { success: true };
        } catch (error) {
            return { success: false };
        }
    },
}));

export default useAdminStore;