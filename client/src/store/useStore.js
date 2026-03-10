import { create } from 'zustand';
import api from '../api/axios';

const useStore = create((set, get) => ({
    user: null,
    token: localStorage.getItem('token') || null,
    isAuthenticated: !!localStorage.getItem('token'),

    team: null,

    loading: false,
    error: null,

    register: async (name, email, password) => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.post('/auth/register', { name, email, password });
            localStorage.setItem('token', data.token);
            set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
            return data;
        } catch (err) {
            set({ loading: false, error: err.response?.data?.message || 'Registration failed' });
            throw err;
        }
    },

    login: async (email, password) => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.post('/auth/login', { email, password });
            localStorage.setItem('token', data.token);
            set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
            return data;
        } catch (err) {
            set({ loading: false, error: err.response?.data?.message || 'Login failed' });
            throw err;
        }
    },

    fetchUser: async () => {
        try {
            const { data } = await api.get('/auth/me');
            set({ user: data.user, isAuthenticated: true });
            if (data.user.teamId) {
                get().fetchTeam(data.user.teamId);
            }
        } catch {
            set({ user: null, isAuthenticated: false });
            localStorage.removeItem('token');
        }
    },

    logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false, team: null });
    },

    fetchTeam: async (teamId) => {
        try {
            const { data } = await api.get(`/teams/${teamId}`);
            set({ team: data.team });
        } catch (err) {
            console.error('Failed to fetch team:', err);
        }
    },

    createTeam: async (name) => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.post('/teams', { name });
            set({ loading: false });
            await get().fetchUser();
            return data;
        } catch (err) {
            set({ loading: false, error: err.response?.data?.message || 'Failed to create team' });
            throw err;
        }
    },

    joinTeam: async (inviteCode) => {
        set({ loading: true, error: null });
        try {
            const { data } = await api.post('/teams/join', { inviteCode });
            set({ loading: false });
            await get().fetchUser();
            return data;
        } catch (err) {
            set({ loading: false, error: err.response?.data?.message || 'Failed to join team' });
            throw err;
        }
    },

    clearError: () => set({ error: null })
}));

export default useStore;
