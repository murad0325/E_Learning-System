import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FiSearch, FiFilter, FiStar, FiUser, FiClock } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { getFileUrl } from '../../utils/urlUtils';

const CourseList = () => {
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        search: '',
        category: '',
        level: '',
        sort: 'newest'
    });
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        fetchCourses();
        fetchCategories();
    }, [filters]);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/courses/categories');
            setCategories(response.data.data || []);
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories([]);
        }
    };

    const fetchCourses = async () => {
        try {
            const params = new URLSearchParams();
            if (filters.search) params.append('search', filters.search);
            if (filters.category) params.append('category', filters.category);
            if (filters.level) params.append('level', filters.level);
            if (filters.sort) params.append('sort', filters.sort);

            const response = await api.get(`/courses?${params.toString()}`);
            setCourses(response.data.data);
        } catch (error) {
            console.error('Error fetching courses:', error);
            // Fallback to mock courses
            toast.error('Failed to load courses');
            setCourses([]);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Explore Our Courses</h1>
                <p className="text-xl text-gray-600 dark:text-gray-400">Find the perfect course to upgrade your skills</p>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-dark-card p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-8">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="relative">
                        <FiSearch className="absolute left-3 top-3 text-gray-400" />
                        <input
                            type="text"
                            name="search"
                            placeholder="Search courses..."
                            className="pl-10 w-full rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                            value={filters.search}
                            onChange={handleFilterChange}
                        />
                    </div>

                    <select
                        name="category"
                        className="rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                        value={filters.category}
                        onChange={handleFilterChange}
                    >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                            <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                    </select>

                    <select
                        name="level"
                        className="rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                        value={filters.level}
                        onChange={handleFilterChange}
                    >
                        <option value="">All Levels</option>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                    </select>

                    <select
                        name="sort"
                        className="rounded-lg border-gray-300 dark:bg-gray-800 dark:border-gray-600 dark:text-white focus:ring-primary-500 focus:border-primary-500"
                        value={filters.sort}
                        onChange={handleFilterChange}
                    >
                        <option value="newest">Newest First</option>
                        <option value="popular">Most Popular</option>
                        <option value="rating">Highest Rated</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                    </select>
                </div>
            </div>

            {/* Course Grid */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {courses.map((course) => (
                        <Link to={`/courses/${course._id}`} key={course._id} className="group">
                            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
                                <div className="relative h-48 overflow-hidden">
                                    <img
                                        src={getFileUrl(course.thumbnail) || 'https://via.placeholder.com/400x200'}
                                        alt={course.title}
                                        className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                                    />
                                    <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 px-2 py-1 rounded-lg text-xs font-bold text-gray-900 dark:text-white shadow-sm">
                                        {course.level}
                                    </div>
                                </div>

                                <div className="p-5">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-medium px-2 py-1 bg-primary-50 dark:bg-primary-900/20 text-primary-600 rounded">
                                            {course.category.name}
                                        </span>
                                        <div className="flex items-center text-yellow-400 text-sm">
                                            <FiStar className="fill-current" />
                                            <span className="ml-1 text-gray-600 dark:text-gray-400">{course.rating}</span>
                                        </div>
                                    </div>

                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
                                        {course.title}
                                    </h3>

                                    <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
                                        <FiUser className="mr-1" />
                                        <span className="mr-4">{course.instructor.name}</span>
                                        <FiClock className="mr-1" />
                                        <span>{Math.round(course.duration / 60)}h {course.duration % 60}m</span>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                                        <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                            {course.price === 0 ? 'Free' : `৳${course.price}`}
                                        </span>
                                        <span className="text-sm text-primary-600 font-medium group-hover:translate-x-1 transition-transform">
                                            View Details &rarr;
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {!loading && courses.length === 0 && (
                <div className="text-center py-12">
                    <p className="text-gray-500 dark:text-gray-400 text-lg">No courses found matching your criteria.</p>
                </div>
            )}
        </div>
    );
};

export default CourseList;
