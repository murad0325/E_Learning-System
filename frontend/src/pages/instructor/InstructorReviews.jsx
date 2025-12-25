import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiStar, FiMessageSquare, FiFilter, FiCornerDownRight, FiSend, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

const InstructorReviews = () => {
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [filteredReviews, setFilteredReviews] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState('all');
    const [courses, setCourses] = useState([]); // Unique courses for filter
    const [stats, setStats] = useState({
        totalReviews: 0,
        averageRating: 0
    });

    // Reply state
    const [replyingTo, setReplyingTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [submittingReply, setSubmittingReply] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, []);

    useEffect(() => {
        filterReviews();
    }, [selectedCourse, reviews]);

    const fetchReviews = async () => {
        try {
            const res = await api.get('/courses/instructor/reviews');
            const data = res.data.data;
            setReviews(data);

            // Extract unique courses for filter
            const uniqueCourses = [...new Map(data.map(item => [item.courseId, { _id: item.courseId, title: item.courseTitle }])).values()];
            setCourses(uniqueCourses);

            // Calculate stats
            const totalRating = data.reduce((sum, r) => sum + r.rating, 0);
            setStats({
                totalReviews: data.length,
                averageRating: data.length > 0 ? (totalRating / data.length).toFixed(1) : 0
            });

        } catch (error) {
            console.error('Error fetching reviews:', error);
            toast.error('Failed to load reviews');
        } finally {
            setLoading(false);
        }
    };

    const filterReviews = () => {
        if (selectedCourse === 'all') {
            setFilteredReviews(reviews);
        } else {
            setFilteredReviews(reviews.filter(r => r.courseId === selectedCourse));
        }
    };

    const handleReply = async (reviewId, courseId) => {
        if (!replyText.trim()) return;
        setSubmittingReply(true);

        try {
            const res = await api.post(`/courses/${courseId}/reviews/${reviewId}/reply`, { reply: replyText });

            // Update local state
            setReviews(prev => prev.map(r =>
                r._id === reviewId ? { ...r, reply: res.data.data.reply, repliedAt: res.data.data.repliedAt } : r
            ));

            toast.success('Reply submitted');
            setReplyingTo(null);
            setReplyText('');
        } catch (error) {
            console.error('Error replying:', error);
            toast.error('Failed to submit reply');
        } finally {
            setSubmittingReply(false);
        }
    };

    const renderStars = (rating) => {
        return [...Array(5)].map((_, i) => (
            <FiStar
                key={i}
                className={i < rating ? 'fill-current text-yellow-400' : 'text-gray-300'}
                size={16}
            />
        ));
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
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Course Reviews</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">See what students are saying about your courses</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-600">
                            <FiStar size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Average Rating</p>
                            <div className="flex items-center gap-2">
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.averageRating}</p>
                                <div className="flex">{renderStars(Math.round(stats.averageRating))}</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center">
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600">
                            <FiMessageSquare size={24} />
                        </div>
                        <div className="ml-4">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total Reviews</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalReviews}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Filter */}
            <div className="mb-6">
                <div className="relative inline-block">
                    <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <select
                        value={selectedCourse}
                        onChange={(e) => setSelectedCourse(e.target.value)}
                        className="pl-10 pr-8 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
                    >
                        <option value="all">All Courses</option>
                        {courses.map(course => (
                            <option key={course._id} value={course._id}>{course.title}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
                {filteredReviews.map((review) => (
                    <div key={review._id} className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                        <div className="flex justify-between items-start">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 font-bold overflow-hidden">
                                    {review.user?.profile?.avatar ? (
                                        <img src={review.user.profile.avatar} alt={review.user.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="uppercase">{review.user?.name?.charAt(0) || '?'}</span>
                                    )}
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white">
                                        {review.user?.name || 'Anonymous Student'}
                                    </p>
                                    <p className="text-xs text-gray-500">{review.courseTitle}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="flex">{renderStars(review.rating)}</div>
                                <span className="text-sm text-gray-500">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>

                        <p className="mt-4 text-gray-700 dark:text-gray-300">{review.comment}</p>

                        {/* Existing Reply */}
                        {review.reply && (
                            <div className="mt-4 ml-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border-l-4 border-primary-500">
                                <div className="flex items-center mb-1">
                                    <span className="text-sm font-bold text-gray-900 dark:text-white mr-2">Your Reply</span>
                                    <span className="text-xs text-gray-500">
                                        {review.repliedAt ? new Date(review.repliedAt).toLocaleDateString() : ''}
                                    </span>
                                </div>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{review.reply}</p>
                            </div>
                        )}

                        {/* Reply Action */}
                        {!review.reply && (
                            <div className="mt-4">
                                {replyingTo === review._id ? (
                                    <div className="mt-2 animate-fade-in">
                                        <textarea
                                            value={replyText}
                                            onChange={(e) => setReplyText(e.target.value)}
                                            placeholder="Write your reply..."
                                            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500"
                                            rows="3"
                                        />
                                        <div className="flex justify-end mt-2 gap-2">
                                            <button
                                                onClick={() => {
                                                    setReplyingTo(null);
                                                    setReplyText('');
                                                }}
                                                className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={() => handleReply(review._id, review.courseId)}
                                                disabled={!replyText.trim() || submittingReply}
                                                className="px-4 py-1 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center"
                                            >
                                                {submittingReply ? 'Sending...' : <><FiSend className="mr-1" /> Reply</>}
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setReplyingTo(review._id)}
                                        className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center"
                                    >
                                        <FiCornerDownRight className="mr-1" /> Reply
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                ))}
                {filteredReviews.length === 0 && (
                    <div className="bg-white dark:bg-dark-card p-8 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 text-center">
                        <FiMessageSquare className="mx-auto text-gray-400 mb-4" size={48} />
                        <p className="text-gray-500">No reviews found.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InstructorReviews;
