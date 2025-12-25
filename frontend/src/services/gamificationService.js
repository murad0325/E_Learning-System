import api from './api';

const gamificationService = {
    getMyProfile: async () => {
        const response = await api.get('/gamification/my-profile');
        return response.data;
    },

    getLeaderboard: async () => {
        const response = await api.get('/gamification/leaderboard');
        return response.data;
    },

    getAllBadges: async () => {
        const response = await api.get('/gamification/badges');
        return response.data;
    }
};

export default gamificationService;
