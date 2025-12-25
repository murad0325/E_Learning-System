import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiFlag, FiCheckCircle, FiXCircle, FiEye, FiEyeOff, FiAlertTriangle, FiRefreshCw, FiSearch, FiFilter, FiMessageSquare, FiTrash2 } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';
import { getFileUrl } from '../../utils/urlUtils';

const ContentReview = () => {
    const [flaggedCourses, setFlaggedCourses] = useState([]);
    const [allCourses, setAllCourses] = useState([]);
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('flagged');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [showFlagModal, setShowFlagModal] = useState(false);
    const [flagData, setFlagData] = useState({ type: 'inappropriate', reason: '' });

    useEffect(() => {
        fetchContent();
    }, [activeTab]);

    const fetchContent = async () => {
        setLoading(true);
        try {
            if (activeTab === 'flagged') {
                const response = await api.get('/content/flagged');
                setFlaggedCourses(response.data.data || []);
            } else if (activeTab === 'all') {
                const response = await api.get('/admin/courses');
                setAllCourses(response.data.data || []);
            } else if (activeTab === 'reports') {
                // Mock reports for now - would come from a reports endpoint
                setReports([]);
            }
        } catch (error) {
            console.error('Error fetching content:', error);
            toast.error('Failed to load content');
        } finally {
            setLoading(false);
        }
    };

    const handleResolveFlag = async (courseId, flagId) => {
        try {
            await api.put(`/content/flag/${courseId}/${flagId}/resolve`);
            toast.success('Flag resolved successfully');
            fetchContent();
        } catch (error) {
            toast.error('Failed to resolve flag');
        }
    };

    const handleVisibilityChange = async (courseId, visibility) => {
        try {
            await api.put(`/content/visibility/${courseId}`, { visibility });
            toast.success(`Course visibility changed to ${visibility}`);
            fetchContent();
        } catch (error) {
            toast.error('Failed to update visibility');
        }
    };

    const handleFlagCourse = async () => {
        if (!selectedCourse || !flagData.reason) {
            toast.error('Please provide a reason');
            return;
        }
        try {
            await api.post(`/content/flag/${selectedCourse._id}`, flagData);
            toast.success('Course flagged successfully');
            setShowFlagModal(false);
            setFlagData({ type: 'inappropriate', reason: '' });
            setSelectedCourse(null);
            fetchContent();
        } catch (error) {
            toast.error('Failed to flag course');
        }
    };

    const handleDeleteCourse = async (courseId) => {
        if (!window.confirm('Are you sure you want to delete this course? This cannot be undone.')) return;
        try {
            await api.delete(`/courses/${courseId}`);
            toast.success('Course deleted');
            fetchContent();
        } catch (error) {
            toast.error('Failed to delete course');
        }
    };

    const getFlagTypeStyle = (type) => {
        const styles = {
            copyright: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
            inappropriate: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
            quality: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
            spam: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
            other: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
        };
        return styles[type] || styles.other;
    };

    const getVisibilityStyle = (visibility) => {
        const styles = {
            public: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            private: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
            unlisted: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
        };
        return styles[visibility] || styles.unlisted;
    };

    // Filter courses by search
    const filteredFlagged = flaggedCourses.filter(course =>
        course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.instructor?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredAll = allCourses.filter(course =>
        course.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        course.instructor?.name?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Content Review</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Review flagged content and manage course visibility</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchContent}
                        className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                    >
                        <FiRefreshCw />
                    </button>
                    <Link to="/admin/dashboard" className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                        Dashboard
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                            <FiFlag className="text-red-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Flagged Content</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">{flaggedCourses.length}</p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                            <FiAlertTriangle className="text-orange-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Unresolved Flags</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {flaggedCourses.reduce((acc, c) => acc + (c.contentFlags?.filter(f => !f.resolved)?.length || 0), 0)}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                            <FiEyeOff className="text-red-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Private Courses</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {allCourses.filter(c => c.visibility === 'private').length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                            <FiCheckCircle className="text-green-600" size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-500">Public Courses</p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {allCourses.filter(c => c.visibility === 'public').length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
                <nav className="flex gap-6">
                    <button
                        onClick={() => setActiveTab('flagged')}
                        className={`py-3 px-1 border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'flagged'
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                            }`}
                    >
                        <FiFlag /> Flagged Content
                        {flaggedCourses.length > 0 && (
                            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{flaggedCourses.length}</span>
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('all')}
                        className={`py-3 px-1 border-b-2 transition-colors ${activeTab === 'all'
                            ? 'border-primary-600 text-primary-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
                            }`}
                    >
                        All Courses
                    </button>
                </nav>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 mb-6">
                <div className="relative">
                    <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search courses or instructors..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg w-full bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <>
                    {/* Flagged Content Tab */}
                    {activeTab === 'flagged' && (
                        <>
                            {filteredFlagged.length === 0 ? (
                                <div className="bg-white dark:bg-dark-card rounded-xl p-12 text-center">
                                    <FiCheckCircle size={48} className="mx-auto text-green-500 mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">All Clear!</h3>
                                    <p className="text-gray-500 dark:text-gray-400 mt-2">No flagged content to review.</p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {filteredFlagged.map((course) => (
                                        <div
                                            key={course._id}
                                            className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
                                        >
                                            <div className="p-6">
                                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                                                    <div className="flex items-start gap-4">
                                                        <img
                                                            src={getFileUrl(course.thumbnail) || 'https://via.placeholder.com/120'}
                                                            alt={course.title}
                                                            className="w-24 h-24 object-cover rounded-lg flex-shrink-0"
                                                        />
                                                        <div>
                                                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                                                {course.title}
                                                            </h3>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                                                by {course.instructor?.name || 'Unknown'}
                                                            </p>
                                                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getVisibilityStyle(course.visibility)}`}>
                                                                    {course.visibility || 'public'}
                                                                </span>
                                                                <span className="text-xs text-gray-500">
                                                                    Version {course.contentVersion || 1}
                                                                </span>
                                                                <span className="text-xs text-gray-500">
                                                                    {course.enrolledStudents?.length || 0} students
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-wrap gap-2">
                                                        <Link
                                                            to={`/courses/${course._id}`}
                                                            className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center gap-1 text-sm"
                                                        >
                                                            <FiEye size={14} /> View
                                                        </Link>
                                                        <button
                                                            onClick={() => handleVisibilityChange(course._id, 'private')}
                                                            className="px-3 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 flex items-center gap-1 text-sm"
                                                        >
                                                            <FiEyeOff size={14} /> Make Private
                                                        </button>
                                                        <button
                                                            onClick={() => handleVisibilityChange(course._id, 'public')}
                                                            className="px-3 py-1 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 flex items-center gap-1 text-sm"
                                                        >
                                                            <FiEye size={14} /> Make Public
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteCourse(course._id)}
                                                            className="px-3 py-1 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 flex items-center gap-1 text-sm"
                                                        >
                                                            <FiTrash2 size={14} /> Delete
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Flags Section */}
                                                <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                                                    <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                                        <FiFlag className="text-red-500" />
                                                        Content Flags ({course.contentFlags?.filter(f => !f.resolved)?.length || 0} unresolved)
                                                    </h4>
                                                    <div className="space-y-3">
                                                        {course.contentFlags
                                                            ?.filter(flag => !flag.resolved)
                                                            .map((flag) => (
                                                                <div
                                                                    key={flag._id}
                                                                    className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                                                                >
                                                                    <div className="flex-1">
                                                                        <div className="flex flex-wrap items-center gap-2 mb-2">
                                                                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getFlagTypeStyle(flag.type)}`}>
                                                                                {flag.type}
                                                                            </span>
                                                                            <span className="text-xs text-gray-500">
                                                                                by {flag.flaggedBy?.name || 'Unknown'}
                                                                            </span>
                                                                            <span className="text-xs text-gray-400">
                                                                                {new Date(flag.createdAt).toLocaleDateString()}
                                                                            </span>
                                                                        </div>
                                                                        <p className="text-sm text-gray-700 dark:text-gray-300">
                                                                            {flag.reason}
                                                                        </p>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => handleResolveFlag(course._id, flag._id)}
                                                                        className="px-4 py-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 flex items-center gap-1 whitespace-nowrap"
                                                                    >
                                                                        <FiCheckCircle size={16} /> Resolve
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        {(!course.contentFlags || course.contentFlags.filter(f => !f.resolved).length === 0) && (
                                                            <p className="text-sm text-gray-500 text-center py-4">No unresolved flags</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* All Courses Tab */}
                    {activeTab === 'all' && (
                        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Course</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Instructor</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Visibility</th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flags</th>
                                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                        {filteredAll.map((course) => (
                                            <tr key={course._id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center">
                                                        <img
                                                            className="h-10 w-14 rounded object-cover"
                                                            src={getFileUrl(course.thumbnail) || 'https://via.placeholder.com/56x40'}
                                                            alt=""
                                                        />
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900 dark:text-white max-w-xs truncate">
                                                                {course.title}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-500">
                                                    {course.instructor?.name || 'Unknown'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${course.status === 'approved' ? 'bg-green-100 text-green-800' :
                                                        course.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                        {course.status || 'draft'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getVisibilityStyle(course.visibility)}`}>
                                                        {course.visibility || 'public'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {course.contentFlags?.filter(f => !f.resolved)?.length > 0 ? (
                                                        <span className="text-red-600 flex items-center gap-1">
                                                            <FiFlag size={14} />
                                                            {course.contentFlags.filter(f => !f.resolved).length}
                                                        </span>
                                                    ) : (
                                                        <span className="text-green-600">✓</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 text-right space-x-2">
                                                    <Link
                                                        to={`/courses/${course._id}`}
                                                        className="text-blue-600 hover:text-blue-900"
                                                    >
                                                        View
                                                    </Link>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedCourse(course);
                                                            setShowFlagModal(true);
                                                        }}
                                                        className="text-orange-600 hover:text-orange-900"
                                                    >
                                                        Flag
                                                    </button>
                                                    <button
                                                        onClick={() => handleVisibilityChange(course._id, course.visibility === 'public' ? 'private' : 'public')}
                                                        className="text-gray-600 hover:text-gray-900"
                                                    >
                                                        {course.visibility === 'public' ? 'Hide' : 'Show'}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {filteredAll.length === 0 && (
                                <div className="p-8 text-center text-gray-500">
                                    No courses found
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}

            {/* Flag Modal */}
            {showFlagModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-dark-card rounded-xl shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Flag Course: {selectedCourse?.title}
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Flag Type
                                </label>
                                <select
                                    value={flagData.type}
                                    onChange={(e) => setFlagData({ ...flagData, type: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                                >
                                    <option value="inappropriate">Inappropriate Content</option>
                                    <option value="copyright">Copyright Violation</option>
                                    <option value="quality">Quality Issues</option>
                                    <option value="spam">Spam</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Reason
                                </label>
                                <textarea
                                    value={flagData.reason}
                                    onChange={(e) => setFlagData({ ...flagData, reason: e.target.value })}
                                    rows={3}
                                    placeholder="Describe the issue..."
                                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-card text-gray-900 dark:text-white"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setShowFlagModal(false);
                                    setSelectedCourse(null);
                                    setFlagData({ type: 'inappropriate', reason: '' });
                                }}
                                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleFlagCourse}
                                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                            >
                                Submit Flag
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContentReview;
