import { create } from 'zustand';
import axios from '../utils/axios.js';

const useUserStore = create((set) => ({
    profile: null,
    isLoading: false,
    error: null,
    uploadProgress: null,

    // ── Get Profile ──
    getProfile: async () => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await axios.get('/users/profile');
            set({ profile: data.user, isLoading: false });
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed to fetch profile', isLoading: false });
        }
    },

    // ── Update Profile ──
    updateProfile: async (formData) => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await axios.put('/users/profile', formData);
            set({ profile: data.user, isLoading: false });
            return { success: true };
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed to update profile', isLoading: false });
            return { success: false };
        }
    },

    // ── Upload Resume ──
    uploadResume: async (file) => {
        set({ isLoading: true, error: null });
        try {
            // FormData is used for file uploads — not JSON!
            const formData = new FormData();
            formData.append('resume', file);

            const { data } = await axios.post('/users/resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            set((state) => ({
                profile: { ...state.profile, resumeUrl: data.resumeUrl, skills: data.extractedSkills },
                isLoading: false,
            }));

            return { success: true, extractedSkills: data.extractedSkills };
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed to upload resume', isLoading: false });
            return { success: false };
        }
    },

    // ── Upload Profile Picture ──
    uploadProfilePic: async (file) => {
        set({ isLoading: true, error: null });
        try {
            const formData = new FormData();
            formData.append('profilePic', file);

            const { data } = await axios.post('/users/profile-pic', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            set((state) => ({
                profile: { ...state.profile, profilePic: data.profilePic },
                isLoading: false,
            }));

            return { success: true };
        } catch (error) {
            set({ error: error.response?.data?.message || 'Failed to upload picture', isLoading: false });
            return { success: false };
        }
    },

    clearError: () => set({ error: null }),
}));

export default useUserStore;