import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiUsers, FiBook, FiActivity, FiAlertCircle, FiDollarSign, FiTrendingUp, FiSearch, FiSettings, FiGrid, FiFilter, FiDownload, FiRefreshCw, FiMessageSquare } from 'react-icons/fi';
import { toast } from 'react-toastify';
import UserModal from '../../components/admin/UserModal';
import SuspendModal from '../../components/admin/SuspendModal';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        users: [],
        logs: [],
        pendingCourses: [],
        pendingInstructors: [],
        totalRevenue: 0,
        totalEnrollments: 0,
        totalCourses: 0,
        recentPayments: []
    });
    const [loading, setLoading] = useState(true);
    const [showUserModal, setShowUserModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [showSuspendModal, setShowSuspendModal] = useState(false);
    const [suspendingUser, setSuspendingUser] = useState(null);
    const [userFilter, setUserFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTab, setActiveTab] = useState('overview');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [usersRes, logsRes, pendingRes, instructorsRes, analyticsRes, paymentsRes] = await Promise.all([
                api.get('/admin/users'),
                api.get('/admin/logs'),
                api.get('/admin/courses/pending'),
                api.get('/users/pending-instructors'),
                api.get('/analytics/dashboard').catch(() => ({ data: { data: {} } })),
                api.get('/payments/admin/all').catch(() => ({ data: { data: [] } }))
            ]);

            const analytics = analyticsRes.data.data || {};

            setStats({
                users: usersRes.data.data || [],
                logs: logsRes.data.data || [],
                pendingCourses: pendingRes.data.data || [],
                pendingInstructors: instructorsRes.data.data || [],
                totalRevenue: analytics.totalRevenue || 0,
                totalEnrollments: analytics.totalEnrollments || 0,
                totalCourses: analytics.totalCourses || 0,
                recentPayments: paymentsRes.data.data?.slice(0, 5) || []
            });
        } catch (error) {
            console.error('Error fetching admin data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleBlockUser = async (userId) => {
        try {
            await api.put(`/admin/users/${userId}/block`);
            toast.success('User status updated');
            fetchData();
        } catch (error) {
            toast.error('Failed to update user status');
        }
    };

    const handleApproveCourse = async (courseId, status) => {
        try {
            await api.put(`/admin/courses/${courseId}/approve`, { status });
            toast.success(`Course ${status} successfully`);
            fetchData();
        } catch (error) {
            toast.error(`Failed to ${status} course`);
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/users/${userId}`);
                toast.success('User deleted successfully');
                fetchData();
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    const handleUserSubmit = async (userData) => {
        try {
            if (editingUser) {
                await api.put(`/users/${editingUser._id}`, userData);
                toast.success('User updated successfully');
            } else {
                await api.post('/users', userData);
                toast.success('User created successfully');
            }
            setShowUserModal(false);
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        }
    };

    const handleApproveInstructor = async (userId, status) => {
        try {
            await api.put(`/users/${userId}/approve-instructor`, { status });
            toast.success(`Instructor ${status} successfully`);
            fetchData();
        } catch (error) {
            toast.error(`Failed to ${status} instructor`);
        }
    };

    const handleSuspendUser = async (reason, duration) => {
        try {
            await api.put(`/users/${suspendingUser._id}/suspend`, { reason, duration });
            toast.success('User suspended successfully');
            setShowSuspendModal(false);
            setSuspendingUser(null);
            fetchData();
        } catch (error) {
            toast.error('Failed to suspend user');
        }
    };

    const handleUnsuspendUser = async (userId) => {
        try {
            await api.put(`/users/${userId}/unsuspend`);
            toast.success('User unsuspended successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed to unsuspend user');
        }
    };

    // Filter and search users
    const filteredUsers = stats.users.filter(user => {
        const matchesFilter = userFilter === 'all' || user.role === userFilter;
        const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    const pendingCount = stats.pendingCourses.length + stats.pendingInstructors.length;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your e-learning platform</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={fetchData}
                        className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                        <FiRefreshCw size={18} /> Refresh
                    </button>
                    <Link to="/admin/analytics" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiTrendingUp size={18} /> Analytics
                    </Link>
                    <Link to="/admin/courses" className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiBook size={18} /> Courses
                    </Link>
                    <Link to="/admin/payments" className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiDollarSign size={18} /> Payments
                    </Link>
                    <Link to="/admin/payouts" className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiDollarSign size={18} /> Payouts
                    </Link>
                    <Link to="/admin/content-review" className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiAlertCircle size={18} /> Content
                    </Link>
                    <Link to="/admin/categories" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiGrid size={18} /> Categories
                    </Link>
                    <Link to="/admin/settings" className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiSettings size={18} /> Settings
                    </Link>
                    <Link to="/admin/library" className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiDownload size={18} /> Library
                    </Link>
                    <Link to="/admin/blogs" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiBook size={18} /> Blogs
                    </Link>
                    <Link to="/admin/chat-logs" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2">
                        <FiMessageSquare size={18} /> Chat Logs
                    </Link>
                </div>
            </div>
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <FiUsers className="text-blue-600 dark:text-blue-400" size={20} />
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stats.users.length}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Users</p>
                </div>

                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <FiBook className="text-green-600 dark:text-green-400" size={20} />
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stats.totalCourses || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Courses</p>
                </div>

                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <FiTrendingUp className="text-purple-600 dark:text-purple-400" size={20} />
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stats.totalEnrollments || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Enrollments</p>
                </div>

                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                            <FiDollarSign className="text-emerald-600 dark:text-emerald-400" size={20} />
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Total</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">৳{stats.totalRevenue?.toLocaleString() || 0}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Revenue</p>
                </div>

                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                            <FiAlertCircle className="text-yellow-600 dark:text-yellow-400" size={20} />
                        </div>
                        {pendingCount > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{pendingCount}</span>}
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stats.pendingCourses.length}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Pending Courses</p>
                </div>

                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                            <FiActivity className="text-indigo-600 dark:text-indigo-400" size={20} />
                        </div>
                        <span className="text-xs text-gray-500 dark:text-gray-400">Recent</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">{stats.logs.length}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Activities</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex gap-4">
                    {['overview', 'users', 'activity'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-3 px-1 border-b-2 transition-colors ${activeTab === tab
                                ? 'border-primary-600 text-primary-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                                }`}
                        >
                            {tab.charAt(0).toUpperCase() + tab.slice(1)}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <>
                    {/* Pending Courses */}
                    {stats.pendingCourses.length > 0 && (
                        <div className="mb-8 bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-yellow-50 dark:bg-yellow-900/10">
                                <h2 className="text-lg font-semibold text-yellow-800 dark:text-yellow-500 flex items-center">
                                    <FiAlertCircle className="mr-2" /> Pending Course Approvals ({stats.pendingCourses.length})
                                </h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Course</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Instructor</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Price</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                                        {stats.pendingCourses.map((course) => (
                                            <tr key={course._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <img className="h-10 w-14 rounded object-cover" src={course.thumbnail || 'https://via.placeholder.com/56x40'} alt="" />
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{course.title}</div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">{course.lectures?.length || 0} lectures</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{course.instructor?.name || 'Unknown'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{course.category?.name || 'Uncategorized'}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">৳{course.price}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                                                    <button
                                                        onClick={() => handleApproveCourse(course._id, 'approved')}
                                                        className="text-green-600 hover:text-green-900 bg-green-100 hover:bg-green-200 px-3 py-1 rounded-full"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleApproveCourse(course._id, 'rejected')}
                                                        className="text-red-600 hover:text-red-900 bg-red-100 hover:bg-red-200 px-3 py-1 rounded-full"
                                                    >
                                                        Reject
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* Pending Instructors */}
                    {stats.pendingInstructors.length > 0 && (
                        <div className="mb-8 bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/10">
                                <h2 className="text-lg font-semibold text-blue-800 dark:text-blue-500 flex items-center">
                                    <FiUsers className="mr-2" /> Pending Instructor Approvals ({stats.pendingInstructors.length})
                                </h2>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Instructor</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Email</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Bio</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Registered</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                                        {stats.pendingInstructors.map((instructor) => (
                                            <tr key={instructor._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                                                            {instructor.name.charAt(0)}
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{instructor.name}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{instructor.email}</td>
                                                <td className="px-6 py-4 max-w-xs truncate text-sm text-gray-500 dark:text-gray-400">
                                                    {instructor.profile?.bio || 'No bio provided'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                    {new Date(instructor.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                                                    <button
                                                        onClick={() => handleApproveInstructor(instructor._id, 'approved')}
                                                        className="text-green-600 hover:text-green-900 bg-green-100 hover:bg-green-200 px-3 py-1 rounded-full"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleApproveInstructor(instructor._id, 'rejected')}
                                                        className="text-red-600 hover:text-red-900 bg-red-100 hover:bg-red-200 px-3 py-1 rounded-full"
                                                    >
                                                        Reject
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* No Pending Items */}
                    {stats.pendingCourses.length === 0 && stats.pendingInstructors.length === 0 && (
                        <div className="bg-green-50 dark:bg-green-900/10 rounded-xl p-8 text-center mb-8">
                            <div className="text-green-600 dark:text-green-400 text-5xl mb-4">✓</div>
                            <h3 className="text-lg font-semibold text-green-800 dark:text-green-400">All caught up!</h3>
                            <p className="text-green-600 dark:text-green-500">No pending approvals at the moment.</p>
                        </div>
                    )}

                    {/* Recent Activity */}
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                <FiActivity className="mr-2" /> Recent Activity
                            </h2>
                            <span className="text-sm text-gray-500 dark:text-gray-400">Last 10 activities</span>
                        </div>
                        <div className="divide-y divide-gray-100 dark:divide-gray-700">
                            {stats.logs.slice(0, 10).map((log, index) => (
                                <div key={index} className="px-6 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${log.action?.includes('LOGIN') ? 'bg-green-500' :
                                            log.action?.includes('CREATE') ? 'bg-blue-500' :
                                                log.action?.includes('DELETE') ? 'bg-red-500' : 'bg-gray-500'
                                            }`}></div>
                                        <div>
                                            <p className="text-sm text-gray-900 dark:text-white">{log.action}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{log.user?.name || 'System'}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-400">{new Date(log.timestamp || log.createdAt).toLocaleString()}</span>
                                </div>
                            ))}
                            {stats.logs.length === 0 && (
                                <div className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                    No recent activity
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">User Management</h2>
                            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                                <div className="relative flex-1 sm:flex-none">
                                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search users..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full sm:w-64 bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                                    />
                                </div>
                                <select
                                    value={userFilter}
                                    onChange={(e) => setUserFilter(e.target.value)}
                                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                                >
                                    <option value="all">All Roles</option>
                                    <option value="student">Students</option>
                                    <option value="instructor">Instructors</option>
                                    <option value="admin">Admins</option>
                                </select>
                                <button
                                    onClick={() => {
                                        setEditingUser(null);
                                        setShowUserModal(true);
                                    }}
                                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg text-sm whitespace-nowrap"
                                >
                                    + Add User
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">User</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Role</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Joined</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredUsers.map((user) => (
                                    <tr key={user._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className={`h-10 w-10 rounded-full flex items-center justify-center text-white font-bold ${user.role === 'admin' ? 'bg-gradient-to-br from-purple-500 to-pink-600' :
                                                    user.role === 'instructor' ? 'bg-gradient-to-br from-blue-500 to-cyan-600' :
                                                        'bg-gradient-to-br from-green-500 to-emerald-600'
                                                    }`}>
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">{user.name}</div>
                                                    <div className="text-xs text-gray-500 dark:text-gray-400">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' :
                                                user.role === 'instructor' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' :
                                                    'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {user.isBlocked ? (
                                                <span className="px-3 py-1 inline-flex text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                                                    Suspended
                                                </span>
                                            ) : (
                                                <span className="px-3 py-1 inline-flex text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                                    Active
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                                            <button
                                                onClick={() => {
                                                    setEditingUser(user);
                                                    setShowUserModal(true);
                                                }}
                                                className="text-blue-600 hover:text-blue-900 dark:text-blue-400"
                                            >
                                                Edit
                                            </button>
                                            {user.role !== 'admin' && (
                                                <>
                                                    {user.isBlocked ? (
                                                        <button
                                                            onClick={() => handleUnsuspendUser(user._id)}
                                                            className="text-green-600 hover:text-green-900 dark:text-green-400"
                                                        >
                                                            Unsuspend
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                setSuspendingUser(user);
                                                                setShowSuspendModal(true);
                                                            }}
                                                            className="text-orange-600 hover:text-orange-900 dark:text-orange-400"
                                                        >
                                                            Suspend
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDeleteUser(user._id)}
                                                        className="text-red-600 hover:text-red-900 dark:text-red-400"
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {filteredUsers.length === 0 && (
                        <div className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                            No users found matching your criteria
                        </div>
                    )}
                    <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {filteredUsers.length} of {stats.users.length} users
                        </p>
                    </div>
                </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">System Activity Log</h2>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{stats.logs.length} total activities</span>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[600px] overflow-y-auto">
                        {stats.logs.map((log, index) => (
                            <div key={index} className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start gap-3">
                                        <div className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${log.action?.includes('LOGIN') ? 'bg-green-500' :
                                            log.action?.includes('CREATE') ? 'bg-blue-500' :
                                                log.action?.includes('UPDATE') ? 'bg-yellow-500' :
                                                    log.action?.includes('DELETE') ? 'bg-red-500' : 'bg-gray-500'
                                            }`}></div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{log.action}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                {log.user?.name || 'System'} • {log.details || 'No details'}
                                            </p>
                                            {log.ipAddress && (
                                                <p className="text-xs text-gray-400 mt-1">IP: {log.ipAddress}</p>
                                            )}
                                        </div>
                                    </div>
                                    <span className="text-xs text-gray-400 whitespace-nowrap">{new Date(log.timestamp || log.createdAt).toLocaleString()}</span>
                                </div>
                            </div>
                        ))}
                        {stats.logs.length === 0 && (
                            <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                <FiActivity className="mx-auto text-4xl mb-4 opacity-50" />
                                <p>No activity logs yet</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Modals */}
            <UserModal
                isOpen={showUserModal}
                onClose={() => setShowUserModal(false)}
                onSubmit={handleUserSubmit}
                user={editingUser}
            />

            <SuspendModal
                isOpen={showSuspendModal}
                onClose={() => {
                    setShowSuspendModal(false);
                    setSuspendingUser(null);
                }}
                onSubmit={handleSuspendUser}
                user={suspendingUser}
            />
        </div>
    );
};

export default AdminDashboard;
