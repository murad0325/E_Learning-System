import { useState, useEffect } from 'react';
import gamificationService from '../../services/gamificationService';
import { FiAward, FiStar, FiTrendingUp, FiLock } from 'react-icons/fi';
import * as Icons from 'react-icons/fi';

const GamificationDashboard = () => {
    const [profile, setProfile] = useState(null);
    const [leaderboard, setLeaderboard] = useState([]);
    const [allBadges, setAllBadges] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [profileRes, leaderboardRes, badgesRes] = await Promise.all([
                gamificationService.getMyProfile(),
                gamificationService.getLeaderboard(),
                gamificationService.getAllBadges()
            ]);

            setProfile(profileRes.data);
            setLeaderboard(leaderboardRes.data);
            setAllBadges(badgesRes.data);
        } catch (error) {
            console.error('Error fetching gamification data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!profile) return <div className="p-8 text-center">Failed to load gamification profile.</div>;

    const renderIcon = (iconName, className) => {
        const IconComponent = Icons[iconName] || FiAward;
        return <IconComponent className={className} />;
    };

    const currentLevelBasePoints = 100 * Math.pow(profile.level - 1, 2);
    const nextLevelPoints = 100 * Math.pow(profile.level, 2);
    const progressPercent = Math.min(100, Math.max(0, ((profile.totalPoints - currentLevelBasePoints) / (nextLevelPoints - currentLevelBasePoints)) * 100));

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold opacity-90">My Level</h3>
                        <FiTrendingUp className="w-6 h-6 opacity-75" />
                    </div>
                    <div className="text-4xl font-bold mb-2">{profile.level}</div>
                    <div className="w-full bg-white/20 rounded-full h-2 mb-2">
                        <div
                            className="bg-white rounded-full h-2 transition-all duration-500"
                            style={{ width: `${progressPercent}%` }}
                        ></div>
                    </div>
                    <p className="text-xs opacity-75">{profile.totalPoints} / {nextLevelPoints} points to Level {profile.level + 1}</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Total Points</h3>
                        <FiStar className="w-6 h-6 text-yellow-500" />
                    </div>
                    <div className="text-4xl font-bold text-gray-900 dark:text-white">{profile.totalPoints}</div>
                    <p className="text-sm text-gray-500 mt-2">Keep learning to earn more!</p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200">Badges Earned</h3>
                        <FiAward className="w-6 h-6 text-primary-500" />
                    </div>
                    <div className="text-4xl font-bold text-gray-900 dark:text-white">{profile.badges.length}</div>
                    <p className="text-sm text-gray-500 mt-2">Out of {allBadges.length} available badges</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                        <FiAward className="mr-2 text-primary-600" /> Achievements
                    </h2>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                        {allBadges?.map(badge => {
                            const isEarned = profile.badges?.some(b => b.badge?._id === badge._id);
                            return (
                                <div
                                    key={badge._id}
                                    className={`relative p-4 rounded-xl border flex flex-col items-center text-center transition-all ${isEarned
                                        ? 'bg-primary-50 border-primary-200 dark:bg-primary-900/10 dark:border-primary-800'
                                        : 'bg-gray-50 border-gray-200 dark:bg-gray-800/50 dark:border-gray-700 opacity-60 grayscale'
                                        }`}
                                >
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${isEarned ? 'bg-white text-primary-600 shadow-sm' : 'bg-gray-200 text-gray-400'
                                        }`}>
                                        {renderIcon(badge.icon, "w-6 h-6")}
                                    </div>
                                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-1">{badge.name}</h3>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{badge.description}</p>

                                    {!isEarned && (
                                        <div className="absolute top-2 right-2 text-gray-400">
                                            <FiLock className="w-3 h-3" />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
                        <FiTrendingUp className="mr-2 text-green-500" /> Leaderboard
                    </h2>

                    <div className="space-y-4">
                        {leaderboard.map((entry, index) => (
                            <div key={entry._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                <div className="flex items-center space-x-3">
                                    <div className={`w-8 h-8 flex items-center justify-center rounded-full font-bold text-sm ${index === 0 ? 'bg-yellow-100 text-yellow-700' :
                                        index === 1 ? 'bg-gray-100 text-gray-700' :
                                            index === 2 ? 'bg-orange-100 text-orange-700' :
                                                'text-gray-500'
                                        }`}>
                                        {index + 1}
                                    </div>
                                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                                        {entry.user?.profile?.avatar ? (
                                            <img src={entry.user.profile.avatar} alt={entry.user.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-primary-100 text-primary-600 font-bold">
                                                {entry.user?.name?.charAt(0) || '?'}
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <div className="font-medium text-gray-900 dark:text-white">{entry.user?.name || 'Unknown User'}</div>
                                        <div className="text-xs text-gray-500">Level {entry.level}</div>
                                    </div>
                                </div>
                                <div className="font-bold text-primary-600">{entry.totalPoints} pts</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GamificationDashboard;
