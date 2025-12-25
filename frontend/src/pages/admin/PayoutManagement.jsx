import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiCheck, FiX, FiRefreshCw, FiSearch, FiDollarSign, FiClock, FiCheckCircle } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const PayoutManagement = () => {
    const [payouts, setPayouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [activeTab, setActiveTab] = useState('pending');
    const [filters, setFilters] = useState({
        status: 'all',
        search: ''
    });

    useEffect(() => {
        fetchPayouts();
    }, [activeTab, filters.status]);

    const fetchPayouts = async () => {
        try {
            setLoading(true);
            const status = activeTab === 'pending' ? 'pending' : filters.status;

            // If active tab is pending, ignore the filter status dropdown and force pending
            const queryStatus = activeTab === 'pending' ? 'pending' : status;

            const params = new URLSearchParams();
            if (queryStatus !== 'all') params.append('status', queryStatus);

            const res = await api.get(`/payouts/admin/all?${params.toString()}`);
            setPayouts(res.data.data || []);
        } catch (error) {
            console.error('Error fetching payouts:', error);
            toast.error('Failed to load payout requests');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (id) => {
        const transactionId = window.prompt('Enter Transaction ID for this payout:');
        if (!transactionId) return;

        try {
            setProcessingId(id);
            await api.post(`/payouts/admin/approve/${id}`, { transactionId });
            toast.success('Payout request approved successfully');
            fetchPayouts();
        } catch (error) {
            console.error('Error approving payout:', error);
            toast.error(error.response?.data?.message || 'Failed to approve payout');
        } finally {
            setProcessingId(null);
        }
    };

    const handleReject = async (id) => {
        const reason = window.prompt('Enter rejection reason:');
        if (reason === null) return; // User cancelled

        try {
            setProcessingId(id);
            await api.post(`/payouts/admin/reject/${id}`, { reason });
            toast.success('Payout request rejected');
            fetchPayouts();
        } catch (error) {
            console.error('Error rejecting payout:', error);
            toast.error(error.response?.data?.message || 'Failed to reject payout');
        } finally {
            setProcessingId(null);
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            completed: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
        };
        return styles[status] || styles.pending;
    };

    // Filter payouts by search
    const filteredPayouts = payouts.filter(payout => {
        if (!filters.search) return true;
        const search = filters.search.toLowerCase();
        return (
            payout.instructor?.name?.toLowerCase().includes(search) ||
            payout.instructor?.email?.toLowerCase().includes(search) ||
            payout.accountNumber?.includes(search)
        );
    });

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Payout Management</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage instructor withdrawal requests</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchPayouts}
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
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`py-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'pending'
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                            }`}
                    >
                        <FiClock /> Pending Requests
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`py-3 px-1 border-b-2 transition-colors ${activeTab === 'history'
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                            }`}
                    >
                        All History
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
                                placeholder="Search instructor or account number..."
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
                            <option value="completed">Completed</option>
                            <option value="rejected">Rejected</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                </div>
            )}

            {/* Payouts Table */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : filteredPayouts.length === 0 ? (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm p-12 text-center">
                    <FiDollarSign className="mx-auto text-4xl text-gray-400 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">
                        {activeTab === 'pending' ? 'No pending payout requests' : 'No payout history found'}
                    </p>
                </div>
            ) : (
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Instructor</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Amount</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Method Details</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredPayouts.map((payout) => (
                                    <tr key={payout._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white">{payout.instructor?.name}</div>
                                            <div className="text-xs text-gray-500">{payout.instructor?.email}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-gray-900 dark:text-white">৳{payout.amount?.toLocaleString()}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 dark:text-white font-medium capitalize">{payout.paymentMethod}</div>
                                            <div className="text-xs text-gray-500">{payout.accountNumber}</div>
                                            {payout.bankName && <div className="text-xs text-gray-500">{payout.bankName}</div>}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(payout.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusBadge(payout.status)}`}>
                                                {payout.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            {payout.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(payout._id)}
                                                        disabled={processingId === payout._id}
                                                        className="text-green-600 hover:text-green-900 disabled:opacity-50"
                                                        title="Approve"
                                                    >
                                                        <FiCheck size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(payout._id)}
                                                        disabled={processingId === payout._id}
                                                        className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                                        title="Reject"
                                                    >
                                                        <FiX size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PayoutManagement;
