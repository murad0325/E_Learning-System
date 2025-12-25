import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiCheck, FiX, FiRefreshCw, FiSearch, FiFilter, FiDownload, FiDollarSign, FiClock, FiXCircle, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const PaymentRequests = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [activeTab, setActiveTab] = useState('pending');
    const [stats, setStats] = useState({});
    const [filters, setFilters] = useState({
        status: 'all',
        method: 'all',
        search: ''
    });
    const [pagination, setPagination] = useState({
        page: 1,
        total: 0,
        pages: 0
    });

    useEffect(() => {
        fetchPayments();
        fetchStats();
    }, [activeTab, filters.status, filters.method, pagination.page]);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const status = activeTab === 'pending' ? 'pending' : filters.status;
            const endpoint = activeTab === 'pending' ? '/payments/pending' : '/payments/admin/all';

            const params = new URLSearchParams();
            if (status !== 'all') params.append('status', status);
            if (filters.method !== 'all') params.append('method', filters.method);
            params.append('page', pagination.page);
            params.append('limit', 20);

            const res = await api.get(`${endpoint}?${params.toString()}`);
            setPayments(res.data.data || []);
            if (res.data.pagination) {
                setPagination(prev => ({ ...prev, ...res.data.pagination }));
            }
        } catch (error) {
            console.error('Error fetching payments:', error);
            toast.error('Failed to load payments');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const res = await api.get('/payments/admin/stats');
            setStats(res.data.data || {});
        } catch (error) {
            console.log('Stats not available');
        }
    };

    const handleApprove = async (id) => {
        try {
            setProcessingId(id);
            await api.post(`/payments/approve/${id}`);
            toast.success('Payment approved successfully');
            setPayments(payments.filter(req => req._id !== id));
            fetchStats();
        } catch (error) {
            console.error('Error approving payment:', error);
            toast.error('Failed to approve payment');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (id) => {
        const reason = window.prompt('Enter rejection reason:');
        if (reason === null) return;

        try {
            setProcessingId(id);
            await api.post(`/payments/reject/${id}`, { reason });
            toast.success('Payment rejected');
            setPayments(payments.filter(req => req._id !== id));
            fetchStats();
        } catch (error) {
            console.error('Error rejecting payment:', error);
            toast.error('Failed to reject payment');
        } finally {
            setProcessingId(null);
        }
    };

    const handleRefund = async (id) => {
        const reason = window.prompt('Enter refund reason:');
        if (reason === null) return;

        try {
            setProcessingId(id);
            await api.post(`/payments/refund/${id}`, { reason });
            toast.success('Payment refunded');
            fetchPayments();
            fetchStats();
        } catch (error) {
            console.error('Error refunding payment:', error);
            toast.error('Failed to refund payment');
        } finally {
            setProcessingId(null);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
            refunded: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
            failed: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
        };
        return styles[status] || styles.pending;
    };

    const getMethodBadge = (method) => {
        const styles = {
            bkash: 'bg-pink-100 text-pink-800',
            nagad: 'bg-orange-100 text-orange-800',
            rocket: 'bg-purple-100 text-purple-800',
            bank: 'bg-blue-100 text-blue-800',
            card: 'bg-indigo-100 text-indigo-800',
            free: 'bg-gray-100 text-gray-800'
        };
        return styles[method] || styles.bank;
    };

    // Filter payments by search
    const filteredPayments = payments.filter(payment => {
        if (!filters.search) return true;
        const search = filters.search.toLowerCase();
        return (
            payment.student?.name?.toLowerCase().includes(search) ||
            payment.student?.email?.toLowerCase().includes(search) ||
            payment.course?.title?.toLowerCase().includes(search) ||
            payment.transactionId?.toLowerCase().includes(search)
        );
    });

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Payment Management</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage all payment transactions</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => { fetchPayments(); fetchStats(); }}
                        className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                        <FiRefreshCw />
                    </button>
                    <Link to="/admin/dashboard" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                        Dashboard
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <FiDollarSign className="text-green-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Total Revenue</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">৳{(stats.totalRevenue || 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                            <FiCheckCircle className="text-blue-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Transactions</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.totalTransactions || 0}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                            <FiClock className="text-yellow-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Pending</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.pendingCount || 0}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                            <FiDollarSign className="text-purple-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Platform Fees</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">৳{(stats.totalPlatformFees || 0).toLocaleString()}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex gap-6">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`py-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'pending'
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                            }`}
                    >
                        <FiClock /> Pending
                        {stats.pendingCount > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{stats.pendingCount}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`py-3 px-1 border-b-2 transition-colors ${activeTab === 'history'
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                            }`}
                    >
                        All Transactions
                    </button>
                </nav>
            </div>

            {/* Filters (for history tab) */}
            {activeTab === 'history' && (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="relative flex-1">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by student, course, or transaction ID..."
                                value={filters.search}
                                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                            />
                        </div>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                        >
                            <option value="all">All Status</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="refunded">Refunded</option>
                        </select>
                        <select
                            value={filters.method}
                            onChange={(e) => setFilters({ ...filters, method: e.target.value })}
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                        >
                            <option value="all">All Methods</option>
                            <option value="bkash">bKash</option>
                            <option value="nagad">Nagad</option>
                            <option value="rocket">Rocket</option>
                            <option value="bank">Bank</option>
                        </select>
                    </div>
                </div>
            )}

            {/* Payments Table */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : filteredPayments.length === 0 ? (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm p-12 text-center">
                    <FiDollarSign className="mx-auto text-4xl text-gray-400 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">
                        {activeTab === 'pending' ? 'No pending payments' : 'No payments found'}
                    </p>
                </div>
            ) : (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Student</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Course</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Method</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Transaction ID</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredPayments.map((payment) => (
                                    <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{payment.student?.name}</div>
                                            <div className="text-xs text-gray-500">{payment.student?.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 dark:text-white max-w-xs truncate">{payment.course?.title}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-gray-900 dark:text-white">৳{(payment.amount || payment.course?.price || 0).toLocaleString()}</div>
                                            {payment.discount > 0 && (
                                                <div className="text-xs text-green-600">-৳{payment.discount} off</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full ${getMethodBadge(payment.paymentMethod)}`}>
                                                {payment.paymentMethod?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-mono text-gray-900 dark:text-white">{payment.transactionId}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusBadge(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(payment.paymentDate || payment.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            {payment.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(payment._id)}
                                                        disabled={processingId === payment._id}
                                                        className="text-green-600 hover:text-green-900 disabled:opacity-50"
                                                        title="Approve"
                                                    >
                                                        <FiCheck size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(payment._id)}
                                                        disabled={processingId === payment._id}
                                                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                                        title="Reject"
                                                    >
                                                        <FiX size={18} />
                                                    </button>
                                                </>
                                            )}
                                            {payment.status === 'approved' && (
                                                <button
                                                    onClick={() => handleRefund(payment._id)}
                                                    disabled={processingId === payment._id}
                                                    className="text-purple-600 hover:text-purple-900 disabled:opacity-50 text-xs"
                                                    title="Refund"
                                                >
                                                    Refund
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    {pagination.pages > 1 && (
                        <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <p className="text-sm text-gray-500">
                                Page {pagination.page} of {pagination.pages} ({pagination.total} total)
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
                                    disabled={pagination.page <= 1}
                                    className="px-3 py-1 border rounded disabled:opacity-50"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
                                    disabled={pagination.page >= pagination.pages}
                                    className="px-3 py-1 border rounded disabled:opacity-50"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Recent Transactions Preview */}
            {activeTab === 'pending' && stats.recentPayments?.length > 0 && (
                <div className="mt-8 bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Approved Payments</h3>
                    </div>
                    <div className="divide-y divide-gray-100 dark:divide-gray-700">
                        {stats.recentPayments.map((payment, index) => (
                            <div key={index} className="px-6 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                        <FiCheckCircle className="text-green-600" size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{payment.student?.name}</p>
                                        <p className="text-xs text-gray-500">{payment.course?.title}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-bold text-green-600">৳{payment.amount?.toLocaleString()}</p>
                                    <p className="text-xs text-gray-500">{new Date(payment.paymentDate).toLocaleDateString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PaymentRequests;
