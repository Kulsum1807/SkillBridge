import { create } from 'zustand';
import axios from '../utils/axios.js';

const useJobStore = create((set, get) => ({
    jobs: [],
    currentJob: null,
    isLoading: false,
    error: null,
    pagination: null,
    filters: {
        search: '',
        jobType: '',
        workMode: '',
        location: '',
        skills: '',
        page: 1,
    },

    // ── Get All Jobs ──
    getAllJobs: async (filters = {}) => {
        set({ isLoading: true, error: null });
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, val]) => {
                if (val) params.append(key, val);
            });

            const { data } = await axios.get(`/jobs?${params.toString()}`);
            set({
                jobs: data.jobs,
                pagination: data.pagination,
                isLoading: false,
            });
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed to fetch jobs', isLoading: false });
        }
    },

    // ── Get Single Job ──
    getJobById: async (id) => {
        set({ isLoading: true, error: null, currentJob: null });
        try {
            const { data } = await axios.get(`/jobs/${id}`);
            set({ currentJob: data.job, isLoading: false });
        } catch (error) {
            set({ error: 'Failed to fetch job', isLoading: false });
        }
    },

    // ── Apply for Job ──
    applyForJob: async (id) => {
        try {
            const { data } = await axios.post(`/jobs/${id}/apply`);
            return { success: true, message: data.message };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Failed to apply' };
        }
    },

    // ── Toggle Save Job ──
    toggleSaveJob: async (id) => {
        try {
            const { data } = await axios.post(`/jobs/${id}/save`);
            return { success: true, message: data.message, isSaved: data.isSaved };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Failed to save job' };
        }
    },

    // ── Set Filters ──
    setFilters: (newFilters) => {
        set((state) => ({
            filters: { ...state.filters, ...newFilters, page: 1 },
        }));
    },

    clearCurrentJob: () => set({ currentJob: null }),
}));

export default useJobStore;