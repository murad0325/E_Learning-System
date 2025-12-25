import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiSearch, FiX, FiImage, FiSave } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getFileUrl } from '../../utils/urlUtils';

const BlogManagement = () => {
    const { user } = useAuth();
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingBlog, setEditingBlog] = useState(null);
    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const contentRef = useRef(null);

    const [formData, setFormData] = useState({
        title: '',
        content: '',
        excerpt: '',
        category: 'General',
        tags: '',
        thumbnail: '',
        status: 'draft'
    });

    const categories = ['General', 'Technology', 'Education', 'News', 'Tips & Tricks', 'Announcements'];

    useEffect(() => {
        fetchBlogs();
    }, [filter]);

    const fetchBlogs = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            if (filter !== 'all') params.append('status', filter);

            const response = await api.get(`/blogs/admin/all?${params.toString()}`);
            setBlogs(response.data.data || []);
        } catch (error) {
            console.error('Error fetching blogs:', error);
            toast.error('Failed to fetch blogs');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const resetForm = () => {
        setFormData({
            title: '',
            content: '',
            excerpt: '',
            category: 'General',
            tags: '',
            thumbnail: '',
            status: 'draft'
        });
        setEditingBlog(null);
    };

    const openCreateModal = () => {
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (blog) => {
        setEditingBlog(blog);
        setFormData({
            title: blog.title,
            content: blog.content,
            excerpt: blog.excerpt || '',
            category: blog.category,
            tags: blog.tags?.join(', ') || '',
            thumbnail: blog.thumbnail || '',
            status: blog.status
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim() || !formData.content.trim()) {
            toast.error('Title and content are required');
            return;
        }

        setSubmitting(true);
        try {
            const formDataObj = new FormData();
            formDataObj.append('title', formData.title);
            formDataObj.append('content', formData.content);
            formDataObj.append('excerpt', formData.excerpt);
            formDataObj.append('category', formData.category);
            formDataObj.append('status', formData.status);

            // Handle tags
            const tags = formData.tags.split(',').map(t => t.trim()).filter(t => t);
            tags.forEach(tag => formDataObj.append('tags', tag));

            // Handle file upload
            if (formData.thumbnailFile) {
                formDataObj.append('thumbnail', formData.thumbnailFile);
            } else if (formData.thumbnail) {
                // Keep existing URL if no new file
                formDataObj.append('thumbnail', formData.thumbnail);
            }

            if (editingBlog) {
                await api.put(`/blogs/${editingBlog._id}`, formDataObj);
                toast.success('Blog updated successfully');
            } else {
                await api.post('/blogs', formDataObj);
                toast.success('Blog created successfully');
            }

            setShowModal(false);
            resetForm();
            fetchBlogs();
        } catch (error) {
            console.error('Submission error:', error);
            if (error.response?.data?.errors) {
                console.log('Validation errors:', error.response.data.errors);
                error.response.data.errors.forEach(err => {
                    const field = err.path || err.param || 'Error';
                    const msg = err.msg || err.message || 'Validation failed';
                    toast.error(`${field}: ${msg}`);
                });
            } else {
                toast.error(error.response?.data?.message || 'Failed to save blog');
            }
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this blog?')) return;

        try {
            await api.delete(`/blogs/${id}`);
            toast.success('Blog deleted successfully');
            fetchBlogs();
        } catch (error) {
            toast.error('Failed to delete blog');
        }
    };

    const togglePublish = async (blog) => {
        const newStatus = blog.status === 'published' ? 'draft' : 'published';
        try {
            await api.put(`/blogs/${blog._id}`, { status: newStatus });
            toast.success(`Blog ${newStatus === 'published' ? 'published' : 'unpublished'}`);
            fetchBlogs();
        } catch (error) {
            toast.error('Failed to update status');
        }
    };

    const filteredBlogs = blogs.filter(blog =>
        blog.title.toLowerCase().includes(search.toLowerCase()) ||
        blog.category.toLowerCase().includes(search.toLowerCase())
    );

    const getStatusBadge = (status) => {
        const styles = {
            published: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            draft: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            pending: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
        };
        return styles[status] || styles.draft;
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    // Simple rich text toolbar actions
    const insertFormat = (tag) => {
        const textarea = contentRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = formData.content.substring(start, end);

        let newText = '';
        switch (tag) {
            case 'bold':
                newText = `<strong>${selectedText}</strong>`;
                break;
            case 'italic':
                newText = `<em>${selectedText}</em>`;
                break;
            case 'h2':
                newText = `<h2>${selectedText}</h2>`;
                break;
            case 'h3':
                newText = `<h3>${selectedText}</h3>`;
                break;
            case 'ul':
                newText = `<ul><li>${selectedText}</li></ul>`;
                break;
            case 'link':
                const url = prompt('Enter URL:');
                if (url) newText = `<a href="${url}">${selectedText || url}</a>`;
                else return;
                break;
            default:
                return;
        }

        const newContent = formData.content.substring(0, start) + newText + formData.content.substring(end);
        setFormData(prev => ({ ...prev, content: newContent }));
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Blog Management</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">Create and manage blog posts</p>
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                    >
                        <FiPlus />
                        Create New Blog
                    </button>
                </div>

                {/* Filters */}
                <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search blogs..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                            />
                        </div>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                        >
                            <option value="all">All Status</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                            <option value="pending">Pending</option>
                        </select>
                    </div>
                </div>

                {/* Blog List */}
                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                    </div>
                ) : filteredBlogs.length === 0 ? (
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-12 text-center">
                        <p className="text-gray-500 dark:text-gray-400">No blogs found</p>
                        <button
                            onClick={openCreateModal}
                            className="mt-4 text-primary-600 hover:text-primary-700 font-medium"
                        >
                            Create your first blog
                        </button>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-800">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Blog</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Category</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Stats</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {filteredBlogs.map((blog) => (
                                    <tr key={blog._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                {blog.thumbnail ? (
                                                    <img src={getFileUrl(blog.thumbnail)} alt="" className="w-12 h-12 rounded-lg object-cover" />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                                        <FiImage className="text-gray-400" />
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="font-medium text-gray-900 dark:text-white line-clamp-1">{blog.title}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">{blog.author?.name}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-600 dark:text-gray-300">{blog.category}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => togglePublish(blog)}
                                                className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(blog.status)}`}
                                            >
                                                {blog.status}
                                            </button>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-600 dark:text-gray-300">
                                                <span>{blog.views || 0} views</span>
                                                <span className="mx-2">•</span>
                                                <span>{blog.likes?.length || 0} likes</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-600 dark:text-gray-300">{formatDate(blog.createdAt)}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <a
                                                    href={`/blogs/${blog._id}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                                                    title="View"
                                                >
                                                    <FiEye />
                                                </a>
                                                <button
                                                    onClick={() => openEditModal(blog)}
                                                    className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(blog._id)}
                                                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Create/Edit Modal */}
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white dark:bg-dark-card rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
                            <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
                                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                    {editingBlog ? 'Edit Blog' : 'Create New Blog'}
                                </h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    <FiX size={24} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
                                <div className="space-y-6">
                                    {/* Title */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Title *
                                        </label>
                                        <input
                                            type="text"
                                            name="title"
                                            value={formData.title}
                                            onChange={handleInputChange}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                                            placeholder="Enter blog title"
                                            required
                                        />
                                    </div>

                                    {/* Content with toolbar */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Content * (HTML supported)
                                        </label>
                                        <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
                                            <div className="flex flex-wrap gap-1 p-2 bg-gray-50 dark:bg-gray-800 border-b border-gray-300 dark:border-gray-600">
                                                <button type="button" onClick={() => insertFormat('bold')} className="px-3 py-1 text-sm font-bold hover:bg-gray-200 dark:hover:bg-gray-700 rounded">B</button>
                                                <button type="button" onClick={() => insertFormat('italic')} className="px-3 py-1 text-sm italic hover:bg-gray-200 dark:hover:bg-gray-700 rounded">I</button>
                                                <button type="button" onClick={() => insertFormat('h2')} className="px-3 py-1 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 rounded">H2</button>
                                                <button type="button" onClick={() => insertFormat('h3')} className="px-3 py-1 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 rounded">H3</button>
                                                <button type="button" onClick={() => insertFormat('ul')} className="px-3 py-1 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 rounded">• List</button>
                                                <button type="button" onClick={() => insertFormat('link')} className="px-3 py-1 text-sm hover:bg-gray-200 dark:hover:bg-gray-700 rounded">🔗 Link</button>
                                            </div>
                                            <textarea
                                                ref={contentRef}
                                                name="content"
                                                value={formData.content}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 dark:bg-gray-800 dark:text-white focus:outline-none min-h-[300px] font-mono text-sm"
                                                placeholder="Write your blog content here... HTML tags are supported."
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Excerpt */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Excerpt (Short description)
                                            </label>
                                            <textarea
                                                name="excerpt"
                                                value={formData.excerpt}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                                                rows={3}
                                                placeholder="Brief summary of the blog"
                                            />
                                        </div>

                                        {/* Thumbnail */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Thumbnail Image
                                            </label>
                                            <div className="border border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                                                <input
                                                    type="file"
                                                    onChange={(e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            setFormData(prev => ({
                                                                ...prev,
                                                                thumbnailFile: file,
                                                                thumbnailPreview: URL.createObjectURL(file)
                                                            }));
                                                        }
                                                    }}
                                                    className="w-full text-sm text-gray-500
                                                    file:mr-4 file:py-2 file:px-4
                                                    file:rounded-full file:border-0
                                                    file:text-sm file:font-semibold
                                                    file:bg-primary-50 file:text-primary-700
                                                    hover:file:bg-primary-100 dark:file:bg-gray-700 dark:file:text-white"
                                                    accept="image/*"
                                                />
                                                {(formData.thumbnailPreview || formData.thumbnail) && (
                                                    <div className="mt-4 relative inline-block">
                                                        <img
                                                            src={formData.thumbnailPreview || formData.thumbnail}
                                                            alt="Preview"
                                                            className="h-32 rounded-lg object-cover"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setFormData(prev => ({ ...prev, thumbnailFile: null, thumbnailPreview: '', thumbnail: '' }))}
                                                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                                        >
                                                            <FiX size={12} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                        {/* Category */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Category
                                            </label>
                                            <select
                                                name="category"
                                                value={formData.category}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                                            >
                                                {categories.map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Tags */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Tags (comma separated)
                                            </label>
                                            <input
                                                type="text"
                                                name="tags"
                                                value={formData.tags}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                                                placeholder="react, javascript, web"
                                            />
                                        </div>

                                        {/* Status */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Status
                                            </label>
                                            <select
                                                name="status"
                                                value={formData.status}
                                                onChange={handleInputChange}
                                                className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500"
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="pending">Pending Review</option>
                                                <option value="published">Published</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Submit */}
                                <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100 dark:border-gray-700">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 transition-colors"
                                    >
                                        <FiSave />
                                        {submitting ? 'Saving...' : (editingBlog ? 'Update Blog' : 'Create Blog')}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlogManagement;
