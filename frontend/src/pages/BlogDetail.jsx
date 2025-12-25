import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiArrowLeft, FiCalendar, FiEye, FiHeart, FiMessageCircle, FiShare2, FiSend } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getFileUrl } from '../utils/urlUtils';

const BlogDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchBlog();
    }, [id]);

    const fetchBlog = async () => {
        try {
            const response = await api.get(`/blogs/${id}`);
            setBlog(response.data.data);
        } catch (error) {
            console.error('Error fetching blog:', error);
            toast.error('Blog not found');
            navigate('/blogs');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        if (!user) {
            toast.info('Please login to like this post');
            return;
        }
        try {
            const response = await api.post(`/blogs/${id}/like`);
            setBlog(prev => ({
                ...prev,
                likes: response.data.data.likes
            }));
        } catch (error) {
            toast.error('Failed to like post');
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!user) {
            toast.info('Please login to comment');
            return;
        }
        if (!comment.trim()) return;

        setSubmitting(true);
        try {
            const response = await api.post(`/blogs/${id}/comment`, { text: comment });
            setBlog(prev => ({
                ...prev,
                comments: response.data.data.comments
            }));
            setComment('');
            toast.success('Comment added!');
        } catch (error) {
            toast.error('Failed to add comment');
        } finally {
            setSubmitting(false);
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard!');
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!blog) {
        return (
            <div className="min-h-screen flex justify-center items-center">
                <p className="text-gray-500">Blog not found</p>
            </div>
        );
    }

    const isLiked = user && blog.likes?.includes(user._id);

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Back Button */}
                <Link
                    to="/blogs"
                    className="inline-flex items-center text-gray-600 dark:text-gray-400 hover:text-primary-600 mb-6"
                >
                    <FiArrowLeft className="mr-2" />
                    Back to Blog
                </Link>

                {/* Blog Header */}
                <article className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                    {/* Thumbnail */}
                    {blog.thumbnail && (
                        <img
                            src={getFileUrl(blog.thumbnail)}
                            alt={blog.title}
                            className="w-full h-64 md:h-96 object-cover"
                        />
                    )}

                    <div className="p-6 md:p-10">
                        {/* Category & Meta */}
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                            <span className="px-3 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded-full font-medium">
                                {blog.category}
                            </span>
                            <span className="flex items-center">
                                <FiCalendar className="mr-1" />
                                {formatDate(blog.createdAt)}
                            </span>
                            <span className="flex items-center">
                                <FiEye className="mr-1" />
                                {blog.views} views
                            </span>
                        </div>

                        {/* Title */}
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                            {blog.title}
                        </h1>

                        {/* Author */}
                        <div className="flex items-center mb-8 pb-8 border-b border-gray-100 dark:border-gray-700">
                            <img
                                src={getFileUrl(blog.author?.profile?.avatar) || 'https://via.placeholder.com/48'}
                                alt={blog.author?.name}
                                className="w-12 h-12 rounded-full mr-4"
                            />
                            <div>
                                <p className="font-semibold text-gray-900 dark:text-white">
                                    {blog.author?.name}
                                </p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Author
                                </p>
                            </div>
                        </div>

                        {/* Content */}
                        <div
                            className="prose prose-lg dark:prose-invert max-w-none mb-8"
                            dangerouslySetInnerHTML={{ __html: blog.content }}
                        />

                        {/* Tags */}
                        {blog.tags && blog.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-8">
                                {blog.tags.map((tag, idx) => (
                                    <span
                                        key={idx}
                                        className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full text-sm"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center gap-4 pt-6 border-t border-gray-100 dark:border-gray-700">
                            <button
                                onClick={handleLike}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isLiked
                                    ? 'bg-red-50 text-red-600 dark:bg-red-900/20'
                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                                    }`}
                            >
                                <FiHeart className={isLiked ? 'fill-current' : ''} />
                                {blog.likes?.length || 0}
                            </button>
                            <button
                                onClick={() => document.getElementById('comments-section').scrollIntoView({ behavior: 'smooth' })}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                                <FiMessageCircle />
                                {blog.comments?.length || 0}
                            </button>
                            <button
                                onClick={handleShare}
                                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                            >
                                <FiShare2 />
                                Share
                            </button>
                        </div>
                    </div>
                </article>

                {/* Comments Section */}
                <section id="comments-section" className="mt-8 bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:p-8">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Comments ({blog.comments?.length || 0})
                    </h2>

                    {/* Add Comment Form */}
                    {user ? (
                        <form onSubmit={handleComment} className="mb-8">
                            <div className="flex gap-4">
                                <img
                                    src={getFileUrl(user.profile?.avatar) || 'https://via.placeholder.com/40'}
                                    alt={user.name}
                                    className="w-10 h-10 rounded-full"
                                />
                                <div className="flex-1">
                                    <textarea
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Write a comment..."
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                                        rows={3}
                                    />
                                    <button
                                        type="submit"
                                        disabled={submitting || !comment.trim()}
                                        className="mt-3 flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        <FiSend />
                                        {submitting ? 'Posting...' : 'Post Comment'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    ) : (
                        <div className="mb-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl text-center">
                            <p className="text-gray-600 dark:text-gray-400">
                                <Link to="/login" className="text-primary-600 hover:underline">Login</Link> to leave a comment
                            </p>
                        </div>
                    )}

                    {/* Comments List */}
                    <div className="space-y-6">
                        {blog.comments && blog.comments.length > 0 ? (
                            blog.comments.map((comment, idx) => (
                                <div key={idx} className="flex gap-4">
                                    <img
                                        src={getFileUrl(comment.user?.profile?.avatar) || 'https://via.placeholder.com/40'}
                                        alt={comment.user?.name}
                                        className="w-10 h-10 rounded-full"
                                    />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-semibold text-gray-900 dark:text-white">
                                                {comment.user?.name || 'Anonymous'}
                                            </span>
                                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                                {formatDate(comment.createdAt)}
                                            </span>
                                        </div>
                                        <p className="text-gray-600 dark:text-gray-300">
                                            {comment.text}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                                No comments yet. Be the first to comment!
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default BlogDetail;
