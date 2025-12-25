import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { FiTrendingUp, FiClock, FiUsers, FiVideo, FiDollarSign, FiStar, FiArrowLeft, FiBarChart2, FiPieChart, FiActivity, FiAward } from 'react-icons/fi';
import { toast } from 'react-toastify';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const CourseAnalytics = () => {
    const { id } = useParams();
    const [lectures, setLectures] = useState([]);
    const [selectedLecture, setSelectedLecture] = useState(null);
    const [analyticsData, setAnalyticsData] = useState(null);
    const [course, setCourse] = useState(null);
    const [enrollments, setEnrollments] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchAllData();
    }, [id]);

    const fetchAllData = async () => {
        try {
            const [courseRes, lecturesRes, enrollmentsRes, reviewsRes, paymentsRes] = await Promise.all([
                api.get(`/courses/${id}`),
                api.get(`/lectures/course/${id}`),
                api.get(`/enrollments/course/${id}/students`).catch(() => ({ data: { data: [] } })),
                api.get(`/courses/${id}/reviews`).catch(() => ({ data: { data: [] } })),
                api.get(`/payments/instructor/earnings`).catch(() => ({ data: { data: { payments: [] } } }))
            ]);

            setCourse(courseRes.data.data);
            const videoLectures = (lecturesRes.data.data || []).filter(l => l.type === 'video');
            setLectures(videoLectures);
            if (videoLectures.length > 0) setSelectedLecture(videoLectures[0]);
            setEnrollments(enrollmentsRes.data.data || []);
            setReviews(reviewsRes.data.data || []);

            // Filter payments for this course
            const coursePayments = (paymentsRes.data.data?.payments || [])
                .filter(p => p.course?._id === id);
            setPayments(coursePayments);

        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error(error.response?.data?.message || error.message || 'Failed to load analytics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedLecture) fetchRetention(selectedLecture._id);
    }, [selectedLecture]);

    const fetchRetention = async (lectureId) => {
        try {
            const res = await api.get(`/analytics/retention/${lectureId}`);
            setAnalyticsData(res.data.data);
        } catch (error) {
            setAnalyticsData(null);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    // Calculate stats
    const totalRevenue = payments.reduce((sum, p) => sum + (p.instructorEarning || 0), 0);
    const avgRating = reviews.length > 0
        ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
        : 0;
    const completionRate = enrollments.length > 0
        ? Math.round(enrollments.filter(e => e.progress >= 100).length / enrollments.length * 100)
        : 0;
    const avgProgress = enrollments.length > 0
        ? Math.round(enrollments.reduce((sum, e) => sum + (e.progress || 0), 0) / enrollments.length)
        : 0;

    // Chart data: Enrollment trend (last 7 days)
    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toLocaleDateString('en', { weekday: 'short' });
    });

    const enrollmentTrendData = {
        labels: last7Days,
        datasets: [{
            label: 'Enrollments',
            data: last7Days.map((_, i) => {
                const d = new Date();
                d.setDate(d.getDate() - (6 - i));
                return enrollments.filter(e => {
                    const enrollDate = new Date(e.enrolledAt);
                    return enrollDate.toDateString() === d.toDateString();
                }).length;
            }),
            borderColor: 'rgb(99, 102, 241)',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    // Rating distribution
    const ratingDistribution = {
        labels: ['5 Stars', '4 Stars', '3 Stars', '2 Stars', '1 Star'],
        datasets: [{
            data: [5, 4, 3, 2, 1].map(r => reviews.filter(rev => rev.rating === r).length),
            backgroundColor: ['#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'],
            borderWidth: 0
        }]
    };

    // Progress distribution
    const progressRanges = ['0-25%', '26-50%', '51-75%', '76-99%', '100%'];
    const progressData = {
        labels: progressRanges,
        datasets: [{
            label: 'Students',
            data: [
                enrollments.filter(e => e.progress <= 25).length,
                enrollments.filter(e => e.progress > 25 && e.progress <= 50).length,
                enrollments.filter(e => e.progress > 50 && e.progress <= 75).length,
                enrollments.filter(e => e.progress > 75 && e.progress < 100).length,
                enrollments.filter(e => e.progress >= 100).length,
            ],
            backgroundColor: ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e']
        }]
    };

    // Retention chart
    const retentionData = {
        labels: ['0%', '10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', '100%'],
        datasets: [{
            label: 'Audience Retention',
            data: analyticsData ? [100, ...analyticsData.retention] : [],
            borderColor: 'rgb(99, 102, 241)',
            backgroundColor: 'rgba(99, 102, 241, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <Link to="/instructor/dashboard" className="text-primary-600 hover:text-primary-700 flex items-center gap-2 mb-2">
                        <FiArrowLeft /> Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{course?.title}</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Course Performance Analytics</p>
                </div>
                <div className="flex gap-2">
                    <Link to={`/instructor/courses/${id}/edit`} className="px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600">
                        Edit Course
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <FiDollarSign className="text-green-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Revenue</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">৳{totalRevenue.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <FiUsers className="text-blue-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Enrollments</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{course?.enrollmentCount || 0}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                            <FiStar className="text-yellow-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Rating</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{avgRating} ⭐</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <FiAward className="text-purple-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Completion</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{completionRate}%</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                            <FiActivity className="text-indigo-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Avg Progress</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{avgProgress}%</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-pink-100 dark:bg-pink-900/30 rounded-lg">
                            <FiVideo className="text-pink-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Lectures</p>
                            <p className="text-lg font-bold text-gray-900 dark:text-white">{lectures.length}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex gap-6">
                    {['overview', 'engagement', 'reviews', 'retention'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-3 px-1 border-b-2 transition-colors capitalize flex items-center gap-2 ${activeTab === tab
                                ? 'border-primary-600 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                                }`}
                        >
                            {tab === 'overview' && <FiBarChart2 />}
                            {tab === 'engagement' && <FiActivity />}
                            {tab === 'reviews' && <FiStar />}
                            {tab === 'retention' && <FiVideo />}
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Enrollment Trend (Last 7 Days)</h3>
                        <Line data={enrollmentTrendData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
                    </div>
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Student Progress Distribution</h3>
                        <Bar data={progressData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
                    </div>
                </div>
            )}

            {activeTab === 'engagement' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Top Performing Lectures</h3>
                        <div className="space-y-3">
                            {lectures.slice(0, 5).map((lecture, index) => (
                                <div key={lecture._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <span className="w-6 h-6 bg-primary-100 dark:bg-primary-900/30 text-primary-600 rounded-full flex items-center justify-center text-sm font-bold">
                                            {index + 1}
                                        </span>
                                        <span className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">{lecture.title}</span>
                                    </div>
                                    <span className="text-sm text-gray-500">{lecture.duration || 0} min</span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Enrollments</h3>
                        <div className="space-y-3">
                            {enrollments.slice(0, 5).map((enrollment) => (
                                <div key={enrollment._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{enrollment.student?.name || 'Student'}</p>
                                        <p className="text-xs text-gray-500">{new Date(enrollment.enrolledAt).toLocaleDateString()}</p>
                                    </div>
                                    <div className="w-20">
                                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                            <div className="bg-primary-600 h-2 rounded-full" style={{ width: `${enrollment.progress || 0}%` }}></div>
                                        </div>
                                        <p className="text-xs text-right text-gray-500 mt-1">{enrollment.progress || 0}%</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'reviews' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Rating Distribution</h3>
                        <div className="h-64">
                            <Doughnut data={ratingDistribution} options={{ responsive: true, maintainAspectRatio: false }} />
                        </div>
                        <p className="text-center mt-4 text-2xl font-bold text-gray-900 dark:text-white">{avgRating} / 5.0</p>
                        <p className="text-center text-sm text-gray-500">{reviews.length} Reviews</p>
                    </div>
                    <div className="lg:col-span-2 bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Reviews</h3>
                        <div className="space-y-4 max-h-96 overflow-y-auto">
                            {reviews.length === 0 ? (
                                <p className="text-center text-gray-500 py-8">No reviews yet</p>
                            ) : (
                                reviews.slice(0, 10).map((review) => (
                                    <div key={review._id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-gray-900 dark:text-white">{review.student?.name}</span>
                                            <span className="text-yellow-500">{'⭐'.repeat(review.rating)}</span>
                                        </div>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
                                        <p className="text-xs text-gray-400 mt-2">{new Date(review.createdAt).toLocaleDateString()}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'retention' && (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 h-fit">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Select Lecture</h3>
                        <div className="space-y-2 max-h-96 overflow-y-auto">
                            {lectures.map(lecture => (
                                <button
                                    key={lecture._id}
                                    onClick={() => setSelectedLecture(lecture)}
                                    className={`w-full p-3 rounded-lg text-left transition-colors flex items-center gap-2 ${selectedLecture?._id === lecture._id
                                        ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20'
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'
                                        }`}
                                >
                                    <FiVideo size={14} />
                                    <span className="text-sm truncate">{lecture.title}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="lg:col-span-3 bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                            Video Retention: {selectedLecture?.title || 'Select a lecture'}
                        </h3>
                        {analyticsData ? (
                            <>
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.totalViewers}</p>
                                        <p className="text-xs text-gray-500">Total Views</p>
                                    </div>
                                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{Math.round(analyticsData.averageWatchTime)}s</p>
                                        <p className="text-xs text-gray-500">Avg Watch Time</p>
                                    </div>
                                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                        <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {analyticsData.retention.length > 0 ? analyticsData.retention[analyticsData.retention.length - 1] : 0}%
                                        </p>
                                        <p className="text-xs text-gray-500">Completion Rate</p>
                                    </div>
                                </div>
                                <Line data={retentionData} options={{ responsive: true }} />
                            </>
                        ) : (
                            <div className="h-64 flex items-center justify-center text-gray-400">
                                No retention data available for this lecture
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseAnalytics;
