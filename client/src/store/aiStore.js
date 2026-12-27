import { create } from 'zustand';
import axios from '../utils/axios.js';

const useAiStore = create((set) => ({
    analysis: null,
    interview: null,
    atsAnalysis: null,
    isLoading: false,
    error: null,

    // ── Skill Gap Analysis ──
    analyzeSkillGap: async (jobId) => {
        set({ isLoading: true, error: null, analysis: null });
        try {
            const { data } = await axios.get(`/ai/skill-gap/${jobId}`);
            set({ analysis: data.analysis, isLoading: false });
            return { success: true };
        } catch (error) {
            set({
                error: error.response?.data?.message || 'Analysis failed',
                isLoading: false,
            });
            return { success: false };
        }
    },

    // ── Mock Interview ──
    generateMockInterview: async (jobId) => {
        set({ isLoading: true, error: null, interview: null });
        try {
            const { data } = await axios.get(`/ai/mock-interview/${jobId}`);
            set({ interview: data.interview, isLoading: false });
            return { success: true };
        } catch (error) {
            set({
                error: error.response?.data?.message || 'Failed to generate interview',
                isLoading: false,
            });
            return { success: false };
        }
    },

    // ── ATS Check ──
    checkATS: async (jobId) => {
        set({ isLoading: true, error: null, atsAnalysis: null });
        try {
            const { data } = await axios.get(`/ai/ats-check/${jobId}`);
            set({ atsAnalysis: data.atsAnalysis, isLoading: false });
            return { success: true };
        } catch (error) {
            set({
                error: error.response?.data?.message || 'ATS check failed',
                isLoading: false,
            });
            return { success: false };
        }
    },

    clearAnalysis: () => set({ analysis: null, interview: null, atsAnalysis: null, error: null }),
}));

export default useAiStore;