import { useState, useEffect } from 'react';
import api from '../../services/api';
import { Link } from 'react-router-dom';
import {
    FiPlus, FiUsers, FiBookOpen, FiStar, FiEdit, FiTrash2,
    FiTrendingUp, FiDollarSign, FiActivity, FiClock, FiCheckCircle, FiFolder, FiFileText
} from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getFileUrl } from '../../utils/urlUtils';

const InstructorDashboard = () => {
    const [loading, setLoading] = useState(true);
    const [courses, setCourses] = useState([]);
    const [earningsData, setEarningsData] = useState({
        totalEarnings: 0,
        totalSales: 0,
        recentPayments: []
    });
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalCourses: 0,
        averageRating: 0,
        activeStudents: 0
    });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [coursesRes, earningsRes] = await Promise.all([
                api.get('/courses/instructor/my-courses'),
                api.get('/payments/instructor/earnings').catch(() => ({ data: { data: { totalEarnings: 0, totalSales: 0, payments: [] } } }))
            ]);

            const coursesData = coursesRes.data.data;
            setCourses(coursesData);
            setEarningsData(earningsRes.data.data);

            // Calculate stats
            const totalStudents = coursesData.reduce((acc, curr) => acc + curr.enrollmentCount, 0);
            const avgRating = coursesData.length > 0
                ? coursesData.reduce((acc, curr) => acc + curr.rating, 0) / coursesData.length
                : 0;

            setStats({
                totalStudents,
                totalCourses: coursesData.length,
                averageRating: avgRating.toFixed(1),
                activeStudents: Math.round(totalStudents * 0.7) // Mocked for now, or could be real if endpoint supported
            });

        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCourse = async (id) => {
        if (window.confirm('Are you sure you want to delete this course?')) {
            try {
                await api.delete(`/courses/${id}`);
                toast.success('Course deleted successfully');
                fetchDashboardData();
            } catch (error) {
                toast.error('Failed to delete course');
            }
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Instructor Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Welcome back! Here's what's happening today.</p>
                </div>
                <div className="flex gap-3">

                    <Link
                        to="/instructor/create-course"
                        className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors shadow-lg shadow-primary-500/30"
                    >
                        <FiPlus className="mr-2" /> Create New Course
                    </Link>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Earnings */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Earnings</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                ৳{earningsData.totalEarnings.toLocaleString()}
                            </p>
                            <p className="text-xs text-green-600 flex items-center mt-1">
                                <FiTrendingUp className="mr-1" /> +{earningsData.totalSales} Sales
                            </p>
                        </div>
                        <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400">
                            <FiDollarSign size={24} />
                        </div>
                    </div>
                </div>

                {/* Active Students */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Students</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                {stats.totalStudents}
                            </p>
                            <p className="text-xs text-blue-600 flex items-center mt-1">
                                <FiActivity className="mr-1" /> {stats.activeStudents} Active Now
                            </p>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                            <FiUsers size={24} />
                        </div>
                    </div>
                </div>

                {/* Total Courses */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Courses</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                {stats.totalCourses}
                            </p>
                            <p className="text-xs text-purple-600 flex items-center mt-1">
                                <FiCheckCircle className="mr-1" /> 100% Published
                            </p>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                            <FiBookOpen size={24} />
                        </div>
                    </div>
                </div>

                {/* Rating */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Overall Rating</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                {stats.averageRating}
                            </p>
                            <div className="flex text-yellow-400 text-xs mt-1">
                                {[...Array(5)].map((_, i) => (
                                    <FiStar key={i} className={i < Math.round(stats.averageRating) ? "fill-current" : "text-gray-300"} />
                                ))}
                            </div>
                        </div>
                        <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-600 dark:text-yellow-400">
                            <FiStar size={24} />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content: Course List */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Courses</h2>
                            <Link to="/instructor/courses" className="text-sm text-primary-600 hover:text-primary-700">View All</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Course</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Students</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {courses.slice(0, 5).map((course) => (
                                        <tr key={course._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <img className="h-10 w-12 rounded object-cover" src={getFileUrl(course.thumbnail) || 'https://via.placeholder.com/64x48'} alt="" />
                                                    <div className="ml-3">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white max-w-[150px] truncate">{course.title}</div>
                                                        <div className="text-xs text-gray-500">{course.category?.name}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                                    ${course.status === 'approved' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                                                        course.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                                            'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'}`}>
                                                    {course.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                                {course.enrollmentCount}
                                            </td>
                                            <td className="px-6 py-4 text-right text-sm font-medium">
                                                <div className="flex justify-end gap-2">
                                                    <Link to={`/instructor/edit-course/${course._id}`} className="text-gray-400 hover:text-primary-600">
                                                        <FiEdit size={16} />
                                                    </Link>
                                                    <Link to={`/instructor/analytics/${course._id}`} className="text-gray-400 hover:text-blue-600">
                                                        <FiTrendingUp size={16} />
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {courses.length === 0 && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                                No courses found. Start creating one!
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Sidebar: Recent Sales & Quick Actions */}
                <div className="space-y-6">
                    {/* Quick Actions */}
                    <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl shadow-lg p-6 text-white">
                        <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Link to="/instructor/create-course" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg text-center transition-colors">
                                <FiPlus className="mx-auto text-xl mb-2" />
                                <span className="text-xs">New Course</span>
                            </Link>
                            <Link to="/instructor/students" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg text-center transition-colors">
                                <FiUsers className="mx-auto text-xl mb-2" />
                                <span className="text-xs">Students</span>
                            </Link>
                            <Link to="/instructor/reviews" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg text-center transition-colors">
                                <FiStar className="mx-auto text-xl mb-2" />
                                <span className="text-xs">Reviews</span>
                            </Link>
                            <Link to="/instructor/wallet" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg text-center transition-colors">
                                <FiDollarSign className="mx-auto text-xl mb-2" />
                                <span className="text-xs">Wallet</span>
                            </Link>
                            <Link to="/instructor/library" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg text-center transition-colors">
                                <FiFolder className="mx-auto text-xl mb-2" />
                                <span className="text-xs">Library</span>
                            </Link>
                            <Link to="/instructor/blogs" className="bg-white/10 hover:bg-white/20 p-3 rounded-lg text-center transition-colors">
                                <FiFileText className="mx-auto text-xl mb-2" />
                                <span className="text-xs">Blogs</span>
                            </Link>
                        </div>
                    </div>

                    {/* Recent Sales */}
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Sales</h3>
                        <div className="space-y-4">
                            {earningsData.payments && earningsData.payments.slice(0, 5).map((payment) => (
                                <div key={payment._id} className="flex items-center justify-between pb-4 border-b border-gray-50 dark:border-gray-800 last:border-0 last:pb-0">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg">
                                            <FiDollarSign size={16} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{payment.course?.title}</p>
                                            <p className="text-xs text-gray-500">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <span className="text-sm font-bold text-green-600">
                                        +৳{payment.instructorEarning}
                                    </span>
                                </div>
                            ))}
                            {(!earningsData.payments || earningsData.payments.length === 0) && (
                                <p className="text-sm text-gray-500 text-center py-4">No recent sales</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InstructorDashboard;
