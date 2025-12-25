import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { FiDownload, FiFile, FiSearch, FiFilm, FiImage, FiBook, FiFolder, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { toast } from 'react-toastify';

const Library = () => {
    const { user } = useAuth();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [type, setType] = useState('');
    const [category, setCategory] = useState('');
    const [categories, setCategories] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    useEffect(() => {
        fetchCategories();
    }, []);

    useEffect(() => {
        fetchResources();
    }, [search, type, category, page]);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/library/categories');
            setCategories(response.data.data || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const fetchResources = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (search) params.append('search', search);
            if (type) params.append('type', type);
            if (category) params.append('category', category);
            params.append('page', page);
            params.append('limit', 12);

            const response = await api.get(`/library?${params.toString()}`);
            setResources(response.data.data || []);
            setTotalPages(response.data.pages || 1);
            setTotal(response.data.total || 0);
        } catch (error) {
            console.error('Error fetching resources:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (id, filename) => {
        try {
            const response = await api.get(`/library/${id}/download`);
            const url = `http://localhost:5000${response.data.downloadUrl}`;

            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            toast.success('Download started!');
        } catch (error) {
            toast.error('Download failed. Please try again.');
        }
    };

    const getFileIcon = (fileType) => {
        switch (fileType) {
            case 'pdf':
            case 'doc':
            case 'ppt':
                return <FiBook className="text-red-500" size={28} />;
            case 'video':
                return <FiFilm className="text-purple-500" size={28} />;
            case 'image':
                return <FiImage className="text-green-500" size={28} />;
            default:
                return <FiFile className="text-gray-500" size={28} />;
        }
    };

    const getFileTypeColor = (fileType) => {
        switch (fileType) {
            case 'pdf': return 'bg-red-100 dark:bg-red-900/30';
            case 'doc': return 'bg-blue-100 dark:bg-blue-900/30';
            case 'ppt': return 'bg-orange-100 dark:bg-orange-900/30';
            case 'video': return 'bg-purple-100 dark:bg-purple-900/30';
            case 'image': return 'bg-green-100 dark:bg-green-900/30';
            default: return 'bg-gray-100 dark:bg-gray-700';
        }
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 B';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Header */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl mb-4">
                        <FiFolder className="text-primary-600 dark:text-primary-400" size={32} />
                    </div>
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                        Resource Library
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        Download study materials, guides, videos, and more to enhance your learning
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white dark:bg-dark-card p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
                    <div className="flex flex-col lg:flex-row gap-4">
                        <div className="flex-1 relative">
                            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search resources by title, description, or tags..."
                                className="pl-12 w-full h-12 rounded-xl border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                value={search}
                                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                            />
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <select
                                className="h-12 px-4 rounded-xl border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                value={type}
                                onChange={(e) => { setType(e.target.value); setPage(1); }}
                            >
                                <option value="">All Types</option>
                                <option value="pdf">📄 PDF Documents</option>
                                <option value="doc">📝 Documents</option>
                                <option value="video">🎬 Videos</option>
                                <option value="image">🖼️ Images</option>
                                <option value="other">📁 Other</option>
                            </select>
                            <select
                                className="h-12 px-4 rounded-xl border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                                value={category}
                                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                            >
                                <option value="">All Categories</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {(search || type || category) && (
                        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                            <span>Showing {total} results</span>
                            <button
                                onClick={() => { setSearch(''); setType(''); setCategory(''); setPage(1); }}
                                className="text-primary-600 hover:text-primary-700 font-medium"
                            >
                                Clear filters
                            </button>
                        </div>
                    )}
                </div>

                {/* Resource Grid */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : resources.length === 0 ? (
                    <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-16 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full mb-6">
                            <FiFolder className="text-gray-400" size={40} />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                            No resources found
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                            {search || type || category
                                ? "Try adjusting your search filters to find what you're looking for."
                                : "Resources will appear here once they're added by instructors."}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {resources.map((resource) => (
                                <div
                                    key={resource._id}
                                    className="bg-white dark:bg-dark-card rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 hover:shadow-lg hover:border-primary-200 dark:hover:border-primary-800 transition-all duration-300 group"
                                >
                                    <div className="flex items-start gap-4 mb-4">
                                        <div className={`p-4 rounded-xl ${getFileTypeColor(resource.fileType)}`}>
                                            {getFileIcon(resource.fileType)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 group-hover:text-primary-600 transition-colors">
                                                {resource.title}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs font-medium px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                                                    {resource.fileType.toUpperCase()}
                                                </span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {formatFileSize(resource.fileSize)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 mb-4 min-h-[40px]">
                                        {resource.description || 'No description available'}
                                    </p>

                                    {resource.tags && resource.tags.length > 0 && (
                                        <div className="flex flex-wrap gap-1 mb-4">
                                            {resource.tags.slice(0, 3).map((tag, idx) => (
                                                <span
                                                    key={idx}
                                                    className="text-xs px-2 py-0.5 bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 rounded-full"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-2 py-1 rounded">
                                                {resource.category}
                                            </span>
                                            <span className="text-xs text-gray-400 dark:text-gray-500">
                                                {resource.downloads} downloads
                                            </span>
                                        </div>
                                        {resource.isPublic && !user ? (
                                            <span className="flex items-center gap-2 text-gray-400 dark:text-gray-500 font-medium text-sm px-3 py-1.5 cursor-not-allowed">
                                                View Only
                                            </span>
                                        ) : (
                                            <button
                                                onClick={() => handleDownload(resource._id, resource.title)}
                                                className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium text-sm bg-primary-50 dark:bg-primary-900/20 px-3 py-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                                            >
                                                <FiDownload size={16} />
                                                Download
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-2 mt-10">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="flex items-center gap-1 px-4 py-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    <FiChevronLeft size={18} />
                                    Previous
                                </button>
                                <div className="flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                                        let pageNum;
                                        if (totalPages <= 5) {
                                            pageNum = i + 1;
                                        } else if (page <= 3) {
                                            pageNum = i + 1;
                                        } else if (page >= totalPages - 2) {
                                            pageNum = totalPages - 4 + i;
                                        } else {
                                            pageNum = page - 2 + i;
                                        }
                                        return (
                                            <button
                                                key={pageNum}
                                                onClick={() => setPage(pageNum)}
                                                className={`w-10 h-10 rounded-lg font-medium transition-colors ${page === pageNum
                                                    ? 'bg-primary-600 text-white'
                                                    : 'bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                                                    }`}
                                            >
                                                {pageNum}
                                            </button>
                                        );
                                    })}
                                </div>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="flex items-center gap-1 px-4 py-2 bg-white dark:bg-dark-card border border-gray-200 dark:border-gray-700 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Next
                                    <FiChevronRight size={18} />
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Library;

