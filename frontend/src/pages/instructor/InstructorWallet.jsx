import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiDollarSign, FiClock, FiCheckCircle, FiTrendingUp, FiDownload, FiX, FiCreditCard } from 'react-icons/fi';
import { toast } from 'react-toastify';

const InstructorWallet = () => {
    const [loading, setLoading] = useState(true);
    const [earningsData, setEarningsData] = useState({
        totalEarnings: 0,
        totalSales: 0,
        payments: []
    });
    const [payoutRequests, setPayoutRequests] = useState([]);
    const [pendingAmount, setPendingAmount] = useState(0);
    const [withdrawnAmount, setWithdrawnAmount] = useState(0);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        amount: '',
        paymentMethod: 'bkash',
        accountNumber: '',
        accountName: '',
        bankName: '',
        branchName: '',
        routingNumber: ''
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [earningsRes, requestsRes] = await Promise.all([
                api.get('/payments/instructor/earnings'),
                api.get('/payouts/my-requests').catch(() => ({ data: { data: [] } }))
            ]);

            setEarningsData(earningsRes.data.data);
            setPayoutRequests(requestsRes.data.data || []);

            // Calculate withdrawn amount (for available balance)
            const withdrawn = (requestsRes.data.data || [])
                .filter(r => ['pending', 'approved', 'completed'].includes(r.status))
                .reduce((sum, r) => sum + r.amount, 0);
            setWithdrawnAmount(withdrawn);
            console.log('Wallet Debug:', { withdrawn, pending: 0 }); // Debug log

            // Calculate pending amount (for display)
            const pending = (requestsRes.data.data || [])
                .filter(r => ['pending', 'approved'].includes(r.status))
                .reduce((sum, r) => sum + r.amount, 0);
            setPendingAmount(pending);

        } catch (error) {
            console.error('Error fetching earnings:', error);
            toast.error('Failed to load earnings data');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await api.post('/payouts/request', formData);
            toast.success('Payout request submitted successfully!');
            setShowModal(false);
            setFormData({
                amount: '',
                paymentMethod: 'bkash',
                accountNumber: '',
                accountName: '',
                bankName: '',
                branchName: '',
                routingNumber: ''
            });
            fetchData();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    const availableBalance = earningsData.totalEarnings - withdrawnAmount;

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Wallet & Earnings</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your earnings and payouts</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Earnings</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ৳{earningsData.totalEarnings.toLocaleString()}
                            </p>
                            <p className="text-xs text-green-600 flex items-center mt-2">
                                <FiTrendingUp className="mr-1" /> Lifetime earnings
                            </p>
                        </div>
                        <div className="p-4 bg-green-100 dark:bg-green-900/30 rounded-full text-green-600">
                            <FiDollarSign size={28} />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Available Balance</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ৳{availableBalance.toLocaleString()}
                            </p>
                            <p className="text-xs text-blue-600 flex items-center mt-2">
                                <FiCheckCircle className be="mr-1" /> Ready to withdraw
                            </p>
                        </div>
                        <div className="p-4 bg-blue-100 dark:bg-blue-900/30 rounded-full text-blue-600">
                            <FiCheckCircle size={28} />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Payout</p>
                            <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                                ৳{pendingAmount.toLocaleString()}
                            </p>
                            <p className="text-xs text-orange-600 flex items-center mt-2">
                                <FiClock className="mr-1" /> Processing
                            </p>
                        </div>
                        <div className="p-4 bg-orange-100 dark:bg-orange-900/30 rounded-full text-orange-600">
                            <FiClock size={28} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Bar */}
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">Payout Requests</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
                >
                    <FiDownload className="mr-2" /> Request Payout
                </button>
            </div>

            {/* Payout Requests Table */}
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden mb-8">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Method</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Account</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {payoutRequests.map((request) => (
                                <tr key={request._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(request.createdAt).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-gray-900 dark:text-white">
                                        ৳{request.amount.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500 uppercase">
                                        {request.paymentMethod}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {request.accountNumber}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs rounded-full font-semibold
                                            ${request.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                request.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                                        'bg-blue-100 text-blue-800'}`}>
                                            {request.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {payoutRequests.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        No payout requests yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Transaction History */}
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Sales History</h2>
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Your Earning</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {earningsData.payments && earningsData.payments.map((payment) => (
                                <tr key={payment._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {new Date(payment.paymentDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                                        {payment.course?.title || 'N/A'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {payment.student?.name || 'Anonymous'}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-bold text-green-600">
                                        +৳{payment.instructorEarning}
                                    </td>
                                </tr>
                            ))}
                            {(!earningsData.payments || earningsData.payments.length === 0) && (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500">
                                        No sales yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Payout Request Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Request Payout</h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                <FiX size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Amount (৳)
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="10"
                                    max={availableBalance}
                                    value={formData.amount}
                                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                    placeholder={`Max: ৳${availableBalance}`}
                                />
                                <p className="text-xs text-gray-500 mt-1">Available: ৳{availableBalance.toLocaleString()}</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Payment Method
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['bkash', 'nagad', 'rocket', 'bank'].map((method) => (
                                        <button
                                            key={method}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, paymentMethod: method })}
                                            className={`p-3 rounded-lg border-2 text-center capitalize transition-colors
                                                ${formData.paymentMethod === method
                                                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700'
                                                    : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'}`}
                                        >
                                            <FiCreditCard className="mx-auto mb-1" />
                                            <span className="text-sm">{method}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    {formData.paymentMethod === 'bank' ? 'Account Number' : 'Mobile Number'}
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.accountNumber}
                                    onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                    placeholder={formData.paymentMethod === 'bank' ? 'Enter account number' : '01XXXXXXXXX'}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Account Holder Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.accountName}
                                    onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                    placeholder="Enter name as registered"
                                />
                            </div>

                            {formData.paymentMethod === 'bank' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Bank Name
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.bankName}
                                            onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className be="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                            Branch Name
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.branchName}
                                            onChange={(e) => setFormData({ ...formData, branchName: e.target.value })}
                                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                                        />
                                    </div>
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-primary-600 hover:bg-primary-700 text-white py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {submitting ? 'Submitting...' : 'Submit Request'}
                            </button>
                            {availableBalance < 10 && (
                                <p className="text-xs text-orange-500 text-center mt-2">
                                    ⚠️ Minimum payout is ৳10. Your available balance is ৳{availableBalance.toLocaleString()}
                                </p>
                            )}
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InstructorWallet;
