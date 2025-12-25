import { useState, useEffect } from 'react';
import api from '../../services/api';
import gamificationService from '../../services/gamificationService';
import { Link } from 'react-router-dom';
import { FiBook, FiClock, FiAward, FiPlayCircle } from 'react-icons/fi';
import { getFileUrl } from '../../utils/urlUtils';

const StudentDashboard = () => {
    const [enrollments, setEnrollments] = useState([]);
    const [gamification, setGamification] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [enrollmentsRes, gamificationRes] = await Promise.all([
                    api.get('/enrollments/my-courses'),
                    gamificationService.getMyProfile()
                ]);

                setEnrollments(enrollmentsRes.data.data);
                setGamification(gamificationRes.data);
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return <div className="flex justify-center items-center h-64">Loading...</div>;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">My Learning Dashboard</h1>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="p-3 bg-primary-100 rounded-full text-primary-600">
                            <FiBook size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Enrolled Courses</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{enrollments.length}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="p-3 bg-green-100 rounded-full text-green-600">
                            <FiAward size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Certificates Earned</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {enrollments.filter(e => e.progress === 100).length}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="p-3 bg-purple-100 rounded-full text-purple-600">
                            <FiAward size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Gamification</p>
                            <div className="flex items-center space-x-2">
                                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {gamification?.totalPoints || 0} pts
                                </span>
                                <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded-full">
                                    Level {gamification?.level || 1}
                                </span>
                            </div>
                            <Link to="/student/gamification" className="text-xs text-primary-600 hover:underline mt-1 block">
                                View Leaderboard
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enrolled Courses */}
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">Continue Learning</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {enrollments.map((enrollment) => (
                    <div key={enrollment._id} className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow">
                        <div className="relative h-48">
                            <img
                                src={getFileUrl(enrollment.course.thumbnail) || 'https://via.placeholder.com/400x200'}
                                alt={enrollment.course.title}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                                <Link
                                    to={`/courses/${enrollment.course._id}`}
                                    className="bg-white text-gray-900 px-4 py-2 rounded-full font-medium flex items-center hover:bg-gray-100"
                                >
                                    <FiPlayCircle className="mr-2" /> Continue
                                </Link>
                            </div>
                        </div>
                        <div className="p-5">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-1">
                                {enrollment.course.title}
                            </h3>
                            <div className="flex items-center justify-between mb-4">
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                    {enrollment.course.instructor.name}
                                </span>
                                <span className="text-xs font-medium px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300">
                                    {enrollment.course.category.name}
                                </span>
                            </div>

                            {/* Progress Bar */}
                            <div className="mb-2">
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-gray-500 dark:text-gray-400">Progress</span>
                                    <span className="font-medium text-primary-600">{enrollment.progress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div
                                        className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                                        style={{ width: `${enrollment.progress}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {enrollments.length === 0 && (
                    <div className="col-span-full text-center py-12 bg-white dark:bg-dark-card rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                        <FiBook className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No courses enrolled</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by browsing our catalog.</p>
                        <div className="mt-6">
                            <Link
                                to="/courses"
                                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                            >
                                Browse Courses
                            </Link>
                        </div>
                    </div>
                )}
            </div>


        </div>
    );
};

export default StudentDashboard;
