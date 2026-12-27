import { create } from 'zustand';
import axios from '../utils/axios.js';

const useCompanyStore = create((set) => ({
    company: null,
    dashboard: null,
    applicants: null,
    isLoading: false,
    error: null,

    createCompany: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const { data: res } = await axios.post('/companies', data);
            set({ company: res.company, isLoading: false });
            return { success: true };
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed', isLoading: false });
            return { success: false };
        }
    },

    updateCompany: async (data) => {
        set({ isLoading: true, error: null });
        try {
            const { data: res } = await axios.put('/companies', data);
            set({ company: res.company, isLoading: false });
            return { success: true };
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed', isLoading: false });
            return { success: false };
        }
    },

    getMyCompany: async () => {
        set({ isLoading: true });
        try {
            const { data } = await axios.get('/companies/my/company');
            set({ company: data.company, isLoading: false });
        } catch {
            set({ company: null, isLoading: false });
        }
    },

    getDashboard: async () => {
        set({ isLoading: true });
        try {
            const { data } = await axios.get('/companies/my/dashboard');
            set({ dashboard: data, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed', isLoading: false });
        }
    },

    getApplicants: async (jobId) => {
        set({ isLoading: true });
        try {
            const { data } = await axios.get(`/companies/my/applicants/${jobId}`);
            set({ applicants: data, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed', isLoading: false });
        }
    },

    updateStatus: async (jobId, applicantId, status) => {
        try {
            await axios.put(`/companies/application/${jobId}/${applicantId}`, { status });
            return { success: true };
        } catch (error) {
            return { success: false };
        }
    },
}));

export default useCompanyStore;