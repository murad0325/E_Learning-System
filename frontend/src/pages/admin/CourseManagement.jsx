import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiBook, FiSearch, FiFilter, FiEye, FiEdit, FiTrash2, FiCheck, FiX, FiArchive, FiRefreshCw } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const CourseManagement = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [categoryFilter, setCategoryFilter] = useState('all');
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [coursesRes, categoriesRes] = await Promise.all([
                api.get('/admin/courses'),
                api.get('/admin/categories/all').catch(() => ({ data: { data: [] } }))
            ]);
            setCourses(coursesRes.data.data || []);
            setCategories(categoriesRes.data.data || []);
        } catch (error) {
            console.error('Error fetching courses:', error);
            toast.error('Failed to load courses');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (courseId) => {
        try {
            await api.put(`/admin/courses/${courseId}/approve`, { status: 'approved' });
            toast.success('Course approved successfully');
            fetchData();
        } catch (error) {
            toast.error('Failed to approve course');
        }
    };

    const handleReject = async (courseId) => {
        if (window.confirm('Are you sure you want to reject this course?')) {
            try {
                await api.put(`/admin/courses/${courseId}/approve`, { status: 'rejected' });
                toast.success('Course rejected');
                fetchData();
            } catch (error) {
                toast.error('Failed to reject course');
            }
        }
    };

    const handleArchive = async (courseId) => {
        if (window.confirm('Are you sure you want to archive this course?')) {
            try {
                await api.put(`/admin/courses/${courseId}/archive`);
                toast.success('Course archived');
                fetchData();
            } catch (error) {
                toast.error('Failed to archive course');
            }
        }
    };

    const handleDelete = async (courseId) => {
        if (window.confirm('Are you sure you want to permanently delete this course? This cannot be undone.')) {
            try {
                await api.delete(`/courses/${courseId}`);
                toast.success('Course deleted');
                fetchData();
            } catch (error) {
                toast.error('Failed to delete course');
            }
        }
    };

    // Filter courses
    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.instructor?.name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesStatus = statusFilter === 'all' || course.status === statusFilter;
        const matchesCategory = categoryFilter === 'all' || course.category?._id === categoryFilter;
        return matchesSearch && matchesStatus && matchesCategory;
    });

    const getStatusBadge = (status) => {
        const styles = {
            approved: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
            draft: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400',
            archived: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
        };
        return styles[status] || styles.draft;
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
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Course Management</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage all courses on the platform</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchData}
                        className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                        <FiRefreshCw size={18} /> Refresh
                    </button>
                    <Link to="/admin/dashboard" className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg">
                        Back to Dashboard
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                {['all', 'approved', 'pending', 'rejected', 'archived'].map((status) => {
                    const count = status === 'all'
                        ? courses.length
                        : courses.filter(c => c.status === status).length;
                    return (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`p-4 rounded-xl border transition-all ${statusFilter === status
                                ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-500'
                                : 'bg-white dark:bg-dark-card border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                                }`}
                        >
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{count}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{status}</p>
                        </button>
                    );
                })}
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search courses or instructors..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                        />
                    </div>
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                    >
                        <option value="all">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Courses Table */}
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Course</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Instructor</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Price</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Students</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-dark-card divide-y divide-gray-200 dark:divide-gray-700">
                            {filteredCourses.map((course) => (
                                <tr key={course._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <img
                                                className="h-12 w-16 rounded object-cover"
                                                src={getFileUrl(course.thumbnail) || 'https://via.placeholder.com/64x48'}
                                                alt=""
                                            />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white max-w-xs truncate">
                                                    {course.title}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    {course.lectures?.length || 0} lectures • {course.level}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm text-gray-900 dark:text-white">{course.instructor?.name || 'Unknown'}</div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{course.instructor?.email}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {course.category?.name || 'Uncategorized'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                                        ৳{course.price}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {course.enrolledStudents?.length || 0}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-3 py-1 inline-flex text-xs font-semibold rounded-full ${getStatusBadge(course.status)}`}>
                                            {course.status || 'draft'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                to={`/courses/${course._id}`}
                                                className="p-2 text-gray-600 hover:text-primary-600 dark:text-gray-400"
                                                title="View"
                                            >
                                                <FiEye size={16} />
                                            </Link>
                                            {course.status === 'pending' && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(course._id)}
                                                        className="p-2 text-green-600 hover:text-green-900"
                                                        title="Approve"
                                                    >
                                                        <FiCheck size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(course._id)}
                                                        className="p-2 text-red-600 hover:text-red-900"
                                                        title="Reject"
                                                    >
                                                        <FiX size={16} />
                                                    </button>
                                                </>
                                            )}
                                            {course.status !== 'archived' && (
                                                <button
                                                    onClick={() => handleArchive(course._id)}
                                                    className="p-2 text-purple-600 hover:text-purple-900"
                                                    title="Archive"
                                                >
                                                    <FiArchive size={16} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(course._id)}
                                                className="p-2 text-red-600 hover:text-red-900"
                                                title="Delete"
                                            >
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {filteredCourses.length === 0 && (
                    <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                        <FiBook className="mx-auto text-4xl mb-4 opacity-50" />
                        <p>No courses found matching your criteria</p>
                    </div>
                )}
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Showing {filteredCourses.length} of {courses.length} courses
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CourseManagement;
