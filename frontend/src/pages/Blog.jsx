import { useState, useEffect } from 'react';
import api from '../services/api';
import { FiUser, FiCalendar, FiMessageSquare, FiArrowRight, FiSearch, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { getFileUrl } from '../utils/urlUtils';

const Blog = () => {
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

    const categories = ['All', 'Technology', 'Education', 'News', 'Tips & Tricks', 'Announcements'];

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            fetchBlogs(1);
        }, 500); // Debounce search
        return () => clearTimeout(timeoutId);
    }, [search, category]);

    const fetchBlogs = async (page = 1) => {
        try {
            setLoading(true);
            const params = new URLSearchParams({
                page,
                limit: 9
            });

            if (category !== 'All') params.append('category', category);
            if (search) params.append('search', search);

            const response = await api.get(`/blogs?${params.toString()}`);
            setBlogs(response.data.data);
            console.log('Blogs data:', response.data.data); // Debug log
            setPagination(response.data.pagination);
        } catch (error) {
            console.error('Error fetching blogs:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.pages) {
            fetchBlogs(newPage);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header & Controls */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Latest Updates</h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">News, tips, and insights from our team</p>

                    {/* Search & Filter */}
                    <div className="max-w-4xl mx-auto space-y-6">
                        <div className="relative max-w-lg mx-auto">
                            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search articles..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 rounded-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-card dark:text-white focus:ring-2 focus:ring-primary-500 shadow-sm"
                            />
                        </div>

                        <div className="flex flex-wrap justify-center gap-2">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${category === cat
                                        ? 'bg-primary-600 text-white'
                                        : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-700'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="animate-pulse bg-white dark:bg-dark-card rounded-xl h-96"></div>
                        ))}
                    </div>
                ) : blogs.length > 0 ? (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
                            {blogs.map((blog) => (
                                <article key={blog._id} className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1">
                                    <div className="relative h-48 overflow-hidden">
                                        <img
                                            src={getFileUrl(blog.thumbnail) || 'https://via.placeholder.com/400x200'}
                                            alt={blog.title}
                                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                                        />
                                        <div className="absolute top-4 left-4">
                                            <span className="px-3 py-1 bg-white/90 dark:bg-black/70 backdrop-blur-sm text-primary-600 text-xs font-bold rounded-full shadow-sm">
                                                {blog.category}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-4">
                                            <FiCalendar className="mr-1" />
                                            <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                                            <span className="mx-2">•</span>
                                            <span>{blog.views} views</span>
                                        </div>

                                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 line-clamp-2 hover:text-primary-600 transition-colors">
                                            <Link to={`/blogs/${blog._id}`}>{blog.title}</Link>
                                        </h2>

                                        <p className="text-gray-600 dark:text-gray-300 mb-4 line-clamp-3 text-sm">
                                            {blog.excerpt || blog.content.replace(/<[^>]*>/g, '').substring(0, 120)}...
                                        </p>

                                        <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                                            <div className="flex items-center">
                                                <img
                                                    src={getFileUrl(blog.author?.profile?.avatar) || 'https://via.placeholder.com/32'}
                                                    alt={blog.author?.name}
                                                    className="w-8 h-8 rounded-full mr-2 ring-2 ring-gray-100 dark:ring-gray-700"
                                                />
                                                <span className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[100px]">
                                                    {blog.author?.name}
                                                </span>
                                            </div>
                                            <Link
                                                to={`/blogs/${blog._id}`}
                                                className="text-primary-600 hover:text-primary-700 flex items-center text-sm font-semibold group"
                                            >
                                                Read More <FiArrowRight className="ml-1 transform group-hover:translate-x-1 transition-transform" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {/* Pagination */}
                        {pagination.pages > 1 && (
                            <div className="flex justify-center items-center gap-4">
                                <button
                                    onClick={() => handlePageChange(pagination.page - 1)}
                                    disabled={pagination.page === 1}
                                    className="p-2 rounded-full border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <FiChevronLeft />
                                </button>
                                <span className="text-gray-600 dark:text-gray-400 font-medium">
                                    Page {pagination.page} of {pagination.pages}
                                </span>
                                <button
                                    onClick={() => handlePageChange(pagination.page + 1)}
                                    disabled={pagination.page === pagination.pages}
                                    className="p-2 rounded-full border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <FiChevronRight />
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-20 bg-white dark:bg-dark-card rounded-2xl border border-dashed border-gray-300 dark:border-gray-700">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                            <FiSearch className="text-3xl text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No blogs found</h3>
                        <p className="text-gray-500 dark:text-gray-400">Try adjusting your search or category filter</p>
                        <button
                            onClick={() => { setSearch(''); setCategory('All'); }}
                            className="mt-6 text-primary-600 hover:text-primary-700 font-medium"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Blog;
