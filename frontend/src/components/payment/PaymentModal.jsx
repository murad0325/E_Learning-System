import { useState } from 'react';
import { FiX, FiCheck } from 'react-icons/fi';

const PaymentModal = ({ course, onClose, onSubmit, loading }) => {
    const [paymentMethod, setPaymentMethod] = useState('bkash');
    const [transactionId, setTransactionId] = useState('');
    const [senderPhone, setSenderPhone] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit({
            paymentMethod,
            transactionId,
            senderPhone // Note: Backend doesn't explicitly save senderPhone in Enrollment schema yet, but good to collect. 
            // We might want to add it to schema or just put it in transactionId field like "TrxID (Phone)"
            // For now, let's just send what the controller expects. 
            // Controller expects: courseId, paymentMethod, transactionId.
        });
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                    <div className="absolute inset-0 bg-gray-500 opacity-75" onClick={onClose}></div>
                </div>

                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                <div className="inline-block align-bottom bg-white dark:bg-dark-card rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                    <div className="bg-white dark:bg-dark-card px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <div className="flex justify-between items-start">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-white" id="modal-title">
                                Complete Payment
                            </h3>
                            <button onClick={onClose} className="text-gray-400 hover:text-gray-500">
                                <FiX size={24} />
                            </button>
                        </div>

                        <div className="mt-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md mb-6">
                                <p className="text-sm text-blue-700 dark:text-blue-300 mb-2">
                                    To enroll in <strong>{course.title}</strong>, please send <strong>৳{course.price}</strong> to one of the numbers below:
                                </p>
                                <ul className="list-disc list-inside text-sm text-blue-600 dark:text-blue-400 space-y-1">
                                    <li><strong>bKash (Personal):</strong> 01737817957</li>
                                    <li><strong>Nagad (Personal):</strong> 01800000000</li>
                                </ul>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Payment Method
                                    </label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('bkash')}
                                            className={`p-3 border rounded-md flex items-center justify-center ${paymentMethod === 'bkash'
                                                ? 'border-pink-500 bg-pink-50 text-pink-700 ring-1 ring-pink-500'
                                                : 'border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            <span className="font-bold">bKash</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPaymentMethod('nagad')}
                                            className={`p-3 border rounded-md flex items-center justify-center ${paymentMethod === 'nagad'
                                                ? 'border-orange-500 bg-orange-50 text-orange-700 ring-1 ring-orange-500'
                                                : 'border-gray-300 hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700'
                                                }`}
                                        >
                                            <span className="font-bold">Nagad</span>
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Transaction ID (TrxID)
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={transactionId}
                                        onChange={(e) => setTransactionId(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g. 8N7A6D5..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Sender Phone Number
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={senderPhone}
                                        onChange={(e) => setSenderPhone(e.target.value)}
                                        className="input-field"
                                        placeholder="01XXXXXXXXX"
                                    />
                                </div>

                                <div className="mt-5 sm:mt-6">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="btn btn-primary w-full flex justify-center items-center"
                                    >
                                        {loading ? 'Verifying...' : 'Submit Payment Details'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
