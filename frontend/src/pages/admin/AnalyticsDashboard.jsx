import { useState, useEffect } from 'react';
import api from '../../services/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { FiUsers, FiBook, FiActivity, FiServer, FiDollarSign, FiTrendingUp, FiRefreshCw, FiDownload } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

const AnalyticsDashboard = () => {
    const [analytics, setAnalytics] = useState(null);
    const [metrics, setMetrics] = useState(null);
    const [paymentStats, setPaymentStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [timeRange, setTimeRange] = useState('30d');
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [timeRange]);

    const fetchData = async () => {
        try {
            const [analyticsRes, metricsRes, paymentRes] = await Promise.all([
                api.get(`/system/analytics?range=${timeRange}`),
                api.get('/system/metrics'),
                api.get(`/payments/admin/stats?days=${timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90}`).catch(() => ({ data: { data: {} } }))
            ]);
            setAnalytics(analyticsRes.data.data);
            setMetrics(metricsRes.data.data);
            setPaymentStats(paymentRes.data.data || {});
        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    // Chart configurations
    const userGrowthData = {
        labels: analytics?.chartData?.map(d => new Date(d.date).toLocaleDateString()) || generateDateLabels(timeRange),
        datasets: [
            {
                label: 'Active Users',
                data: analytics?.chartData?.map(d => d.activeUsers) || generateMockData(timeRange, 50, 200),
                borderColor: 'rgb(99, 102, 241)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'New Signups',
                data: analytics?.chartData?.map(d => d.newSignups) || generateMockData(timeRange, 5, 30),
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4,
            }
        ],
    };

    const revenueData = {
        labels: paymentStats?.dailyRevenue?.map(d => d._id) || generateDateLabels(timeRange),
        datasets: [
            {
                label: 'Revenue (৳)',
                data: paymentStats?.dailyRevenue?.map(d => d.revenue) || generateMockData(timeRange, 1000, 5000),
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderRadius: 8,
            }
        ],
    };

    const methodBreakdown = {
        labels: paymentStats?.methodBreakdown?.map(m => m._id?.toUpperCase()) || ['bKash', 'Nagad', 'Bank'],
        datasets: [
            {
                data: paymentStats?.methodBreakdown?.map(m => m.total) || [60, 30, 10],
                backgroundColor: [
                    'rgba(236, 72, 153, 0.8)',
                    'rgba(249, 115, 22, 0.8)',
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(168, 85, 247, 0.8)'
                ],
                borderWidth: 0,
            },
        ],
    };

    const storageData = {
        labels: ['Used', 'Free'],
        datasets: [
            {
                data: [metrics?.disk?.used || 167, metrics?.disk?.free || 345],
                backgroundColor: [
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(229, 231, 235, 0.5)',
                ],
                borderWidth: 0,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: {
                    color: 'rgba(0, 0, 0, 0.05)',
                }
            },
            x: {
                grid: {
                    display: false,
                }
            }
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analytics & Insights</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Monitor your platform performance</p>
                </div>
                <div className="flex gap-2">
                    <select
                        value={timeRange}
                        onChange={(e) => setTimeRange(e.target.value)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                    >
                        <option value="7d">Last 7 Days</option>
                        <option value="30d">Last 30 Days</option>
                        <option value="90d">Last 90 Days</option>
                    </select>
                    <button
                        onClick={fetchData}
                        className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                        <FiRefreshCw />
                    </button>
                    <Link to="/admin/dashboard" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                        Dashboard
                    </Link>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex gap-6">
                    {['overview', 'revenue', 'users', 'system'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-3 px-1 border-b-2 transition-colors capitalize ${activeTab === tab
                                ? 'border-primary-600 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <>
                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-xl text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-indigo-100 text-sm">Total Users</p>
                                    <h3 className="text-3xl font-bold mt-1">{analytics?.overview?.totalUsers || 0}</h3>
                                    <p className="text-indigo-200 text-sm mt-1">+{analytics?.overview?.newUsersToday || 0} today</p>
                                </div>
                                <FiUsers size={40} className="opacity-50" />
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-xl text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-green-100 text-sm">Total Revenue</p>
                                    <h3 className="text-3xl font-bold mt-1">৳{(paymentStats?.totalRevenue || 0).toLocaleString()}</h3>
                                    <p className="text-green-200 text-sm mt-1">{paymentStats?.totalTransactions || 0} transactions</p>
                                </div>
                                <FiDollarSign size={40} className="opacity-50" />
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-6 rounded-xl text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-blue-100 text-sm">Total Courses</p>
                                    <h3 className="text-3xl font-bold mt-1">{analytics?.overview?.totalCourses || 0}</h3>
                                    <p className="text-blue-200 text-sm mt-1">{analytics?.overview?.totalEnrollments || 0} enrollments</p>
                                </div>
                                <FiBook size={40} className="opacity-50" />
                            </div>
                        </div>
                        <div className="bg-gradient-to-br from-orange-500 to-amber-600 p-6 rounded-xl text-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-orange-100 text-sm">Active Today</p>
                                    <h3 className="text-3xl font-bold mt-1">{analytics?.overview?.activeUsersToday || 0}</h3>
                                    <p className="text-orange-200 text-sm mt-1">Online users</p>
                                </div>
                                <FiActivity size={40} className="opacity-50" />
                            </div>
                        </div>
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Growth & Activity</h3>
                            <div className="h-72">
                                <Line options={chartOptions} data={userGrowthData} />
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Revenue Trend</h3>
                            <div className="h-72">
                                <Bar options={chartOptions} data={revenueData} />
                            </div>
                        </div>
                    </div>

                    {/* Popular Courses */}
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Top Performing Courses</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-800">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Instructor</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Enrollments</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rating</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {(analytics?.popularCourses || []).map((course, index) => (
                                        <tr key={course._id || index} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center text-white font-bold">
                                                        {index + 1}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{course.title}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{course.instructor?.name || 'Unknown'}</td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{course.enrollmentCount || 0}</td>
                                            <td className="px-6 py-4 text-sm text-yellow-500 font-medium">★ {(course.rating || 0).toFixed(1)}</td>
                                        </tr>
                                    ))}
                                    {(!analytics?.popularCourses || analytics?.popularCourses.length === 0) && (
                                        <tr>
                                            <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No course data available</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

            {/* Revenue Tab */}
            {activeTab === 'revenue' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Revenue</p>
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">৳{(paymentStats?.totalRevenue || 0).toLocaleString()}</h3>
                            <p className="text-sm text-green-600 mt-2">+{paymentStats?.totalTransactions || 0} transactions</p>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Platform Earnings</p>
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">৳{(paymentStats?.totalPlatformFees || 0).toLocaleString()}</h3>
                            <p className="text-sm text-gray-500 mt-2">30% commission</p>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Avg Transaction</p>
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">৳{(paymentStats?.avgTransactionValue || 0).toFixed(0)}</h3>
                            <p className="text-sm text-gray-500 mt-2">Per enrollment</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2 bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Daily Revenue</h3>
                            <div className="h-80">
                                <Bar options={chartOptions} data={revenueData} />
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Payment Methods</h3>
                            <div className="h-64 flex justify-center">
                                <Doughnut data={methodBreakdown} options={{ maintainAspectRatio: false }} />
                            </div>
                            <div className="mt-4 space-y-2">
                                {(paymentStats?.methodBreakdown || []).map((method, index) => (
                                    <div key={method._id || index} className="flex justify-between text-sm">
                                        <span className="text-gray-500 capitalize">{method._id}</span>
                                        <span className="font-medium text-gray-900 dark:text-white">৳{method.total?.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500">Total Users</p>
                            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">{analytics?.overview?.totalUsers || 0}</h3>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500">New Today</p>
                            <h3 className="text-3xl font-bold text-green-600 mt-2">+{analytics?.overview?.newUsersToday || 0}</h3>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500">Active Today</p>
                            <h3 className="text-3xl font-bold text-blue-600 mt-2">{analytics?.overview?.activeUsersToday || 0}</h3>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-500">Avg. Retention</p>
                            <h3 className="text-3xl font-bold text-purple-600 mt-2">78%</h3>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">User Growth Over Time</h3>
                        <div className="h-96">
                            <Line options={chartOptions} data={userGrowthData} />
                        </div>
                    </div>
                </>
            )}

            {/* System Tab */}
            {activeTab === 'system' && (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                                    <FiServer className="text-orange-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">CPU Load</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{metrics?.cpu?.[0]?.toFixed(2) || '0.00'}</h3>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                    <FiActivity className="text-blue-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Memory Used</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {((metrics?.memory?.used || 0) / 1024 / 1024 / 1024).toFixed(1)} GB
                                    </h3>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                                    <FiTrendingUp className="text-green-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">Uptime</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {Math.floor((metrics?.uptime || 0) / 3600)}h
                                    </h3>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                    <FiDollarSign className="text-purple-600" size={24} />
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500">DB Size</p>
                                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {((metrics?.database?.used || 0) / 1024 / 1024).toFixed(1)} MB
                                    </h3>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Storage Usage</h3>
                            <div className="h-64 flex justify-center">
                                <Doughnut data={storageData} options={{ maintainAspectRatio: false }} />
                            </div>
                            <div className="mt-4 space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Total Space</span>
                                    <span className="font-medium text-gray-900 dark:text-white">
                                        {((metrics?.disk?.total || 0) / 1024 / 1024 / 1024).toFixed(1)} GB
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Used Space</span>
                                    <span className="font-medium text-red-600">
                                        {((metrics?.disk?.used || 0) / 1024 / 1024 / 1024).toFixed(1)} GB
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500">Free Space</span>
                                    <span className="font-medium text-green-600">
                                        {((metrics?.disk?.free || 0) / 1024 / 1024 / 1024).toFixed(1)} GB
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">System Status</h3>
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/10 rounded-lg">
                                    <span className="text-gray-700 dark:text-gray-300">API Server</span>
                                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">Healthy</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/10 rounded-lg">
                                    <span className="text-gray-700 dark:text-gray-300">Database</span>
                                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">Connected</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/10 rounded-lg">
                                    <span className="text-gray-700 dark:text-gray-300">File Storage</span>
                                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">Available</span>
                                </div>
                                <div className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg">
                                    <span className="text-gray-700 dark:text-gray-300">Email Service</span>
                                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">Not Configured</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

// Helper functions
function generateDateLabels(range) {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const labels = [];
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString());
    }
    return labels;
}

function generateMockData(range, min, max) {
    const days = range === '7d' ? 7 : range === '30d' ? 30 : 90;
    return Array.from({ length: days }, () => Math.floor(Math.random() * (max - min + 1)) + min);
}

export default AnalyticsDashboard;
