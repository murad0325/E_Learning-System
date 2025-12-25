import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import { FiMenu, FiX, FiUser, FiLogOut, FiBook, FiGrid, FiAward, FiSend } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-sm dark:bg-dark-card sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex-shrink-0 flex items-center">
                            <span className="text-2xl font-bold text-primary-600">E-Learning</span>
                        </Link>
                        <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                            <Link to="/courses" className="text-gray-900 dark:text-gray-100 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium">
                                Courses
                            </Link>
                            <Link to="/library" className="text-gray-900 dark:text-gray-100 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium">
                                Library
                            </Link>
                            <Link to="/blogs" className="text-gray-900 dark:text-gray-100 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium">
                                Blog
                            </Link>
                            <Link to="/community-chat" className="text-gray-900 dark:text-gray-100 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium">
                                Community
                            </Link>
                        </div>
                    </div>

                    <div className="hidden sm:ml-6 sm:flex sm:items-center">
                        {isAuthenticated ? (
                            <div className="ml-3 relative flex items-center space-x-4">
                                <Link
                                    to={user.role === 'admin' ? '/admin/dashboard' : user.role === 'instructor' ? '/instructor/dashboard' : '/student/dashboard'}
                                    className="text-gray-700 dark:text-gray-200 hover:text-primary-600 flex items-center"
                                >
                                    <FiGrid className="mr-1" /> Dashboard
                                </Link>
                                {user.role === 'student' && (
                                    <Link
                                        to="/student/gamification"
                                        className="text-gray-700 dark:text-gray-200 hover:text-primary-600 flex items-center"
                                    >
                                        <FiAward className="mr-1" /> Achievements
                                    </Link>
                                )}
                                <Link
                                    to="/profile"
                                    className="text-gray-700 dark:text-gray-200 hover:text-primary-600 flex items-center"
                                >
                                    <FiUser className="mr-1" /> Profile
                                </Link>
                                <Link
                                    to="/messages"
                                    className="text-gray-700 dark:text-gray-200 hover:text-primary-600 flex items-center"
                                >
                                    <FiSend className="mr-1" /> Messages
                                </Link>
                                <div className="flex items-center space-x-2">
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{user.name}</span>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2 rounded-full text-gray-500 hover:text-red-600 focus:outline-none"
                                    >
                                        <FiLogOut size={20} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex space-x-4">
                                <Link to="/login" className="text-gray-700 dark:text-gray-200 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium">
                                    Login
                                </Link>
                                <Link to="/register" className="bg-primary-600 text-white hover:bg-primary-700 px-4 py-2 rounded-md text-sm font-medium">
                                    Register
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="-mr-2 flex items-center sm:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary-500"
                        >
                            {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="sm:hidden overflow-hidden bg-white dark:bg-dark-card border-b border-gray-200 dark:border-gray-700 shadow-lg"
                    >
                        <div className="pt-2 pb-3 space-y-1 px-2">
                            <Link to="/courses" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800">
                                Courses
                            </Link>
                            <Link to="/library" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800">
                                Library
                            </Link>
                            <Link to="/blogs" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800">
                                Blog
                            </Link>
                            <Link to="/community-chat" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800">
                                Community
                            </Link>
                        </div>
                        <div className="pt-4 pb-4 border-t border-gray-200 dark:border-gray-700">
                            {isAuthenticated ? (
                                <div className="px-4 space-y-3">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0">
                                            <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold">
                                                {user.name.charAt(0)}
                                            </div>
                                        </div>
                                        <div className="ml-3">
                                            <div className="text-base font-medium text-gray-800 dark:text-white">{user.name}</div>
                                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">{user.email}</div>
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <Link
                                            to={user.role === 'admin' ? '/admin/dashboard' : user.role === 'instructor' ? '/instructor/dashboard' : '/student/dashboard'}
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                                        >
                                            Dashboard
                                        </Link>
                                        <Link
                                            to="/profile"
                                            className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                                        >
                                            Profile
                                        </Link>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-red-600 hover:bg-gray-50 dark:hover:bg-gray-800"
                                        >
                                            Logout
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-3 space-y-1 px-2">
                                    <Link to="/login" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-primary-600 hover:bg-gray-50 dark:hover:bg-gray-800">
                                        Login
                                    </Link>
                                    <Link to="/register" className="block px-3 py-2 rounded-md text-base font-medium text-primary-600 hover:text-primary-700 hover:bg-gray-50 dark:hover:bg-gray-800">
                                        Register
                                    </Link>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        </nav>
    );
};

export default Navbar;
