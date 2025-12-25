import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiBook, FiAward, FiUsers, FiMonitor, FiArrowRight, FiCheckCircle } from 'react-icons/fi';

const LandingPage = () => {
    const fadeIn = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    const stagger = {
        animate: {
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-gray-900">
            {/* Hero Section */}
            <section className="relative overflow-hidden pt-20 pb-32 lg:pt-32 lg:pb-40">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-primary-50 to-white dark:from-gray-800 dark:to-gray-900 -z-10" />

                {/* Decorative blobs */}
                <div className="absolute top-20 right-0 w-96 h-96 bg-primary-200 dark:bg-primary-900/20 rounded-full blur-3xl opacity-50 -z-10" />
                <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-200 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -z-10" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <motion.div
                        initial="initial"
                        animate="animate"
                        variants={stagger}
                        className="max-w-3xl mx-auto"
                    >
                        <motion.h1
                            variants={fadeIn}
                            className="text-5xl md:text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight mb-6"
                        >
                            Unlock Your Potential with <span className="text-primary-600">E-Learning</span>
                        </motion.h1>

                        <motion.p
                            variants={fadeIn}
                            className="text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed"
                        >
                            Master new skills with our expert-led courses. From coding to design,
                            business to marketing — start your journey today.
                        </motion.p>

                        <motion.div
                            variants={fadeIn}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4"
                        >
                            <Link
                                to="/courses"
                                className="px-8 py-4 bg-primary-600 text-white rounded-full font-semibold text-lg hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl flex items-center"
                            >
                                Browse Courses <FiArrowRight className="ml-2" />
                            </Link>
                            <Link
                                to="/register"
                                className="px-8 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 rounded-full font-semibold text-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                            >
                                Get Started
                            </Link>
                        </motion.div>
                    </motion.div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-12 bg-primary-600">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
                        <div>
                            <div className="text-4xl font-bold mb-2">100+</div>
                            <div className="text-primary-100">Active Students</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold mb-2">500+</div>
                            <div className="text-primary-100">Courses</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold mb-2">100+</div>
                            <div className="text-primary-100">Expert Instructors</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold mb-2">4.8</div>
                            <div className="text-primary-100">Average Rating</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-24 bg-gray-50 dark:bg-gray-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Why Choose Us?</h2>
                        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            We provide the best learning experience with top-notch features designed for your success.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard
                            icon={<FiMonitor className="w-8 h-8" />}
                            title="Learn Anywhere"
                            description="Access your courses from any device, anytime. Learn at your own pace without limits."
                        />
                        <FeatureCard
                            icon={<FiUsers className="w-8 h-8" />}
                            title="Expert Instructors"
                            description="Learn from industry professionals who are passionate about teaching and mentoring."
                        />
                        <FeatureCard
                            icon={<FiAward className="w-8 h-8" />}
                            title="Get Certified"
                            description="Earn certificates upon completion to showcase your skills to potential employers."
                        />
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-24 bg-white dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Top Categories</h2>
                            <p className="text-gray-600 dark:text-gray-400">Explore our most popular learning paths</p>
                        </div>
                        <Link to="/courses" className="text-primary-600 font-semibold hover:text-primary-700 hidden md:flex items-center">
                            View All <FiArrowRight className="ml-2" />
                        </Link>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                        <CategoryCard title="Development" count="150+ Courses" color="bg-blue-100 text-blue-600" />
                        <CategoryCard title="Business" count="80+ Courses" color="bg-green-100 text-green-600" />
                        <CategoryCard title="Design" count="120+ Courses" color="bg-purple-100 text-purple-600" />
                        <CategoryCard title="Marketing" count="90+ Courses" color="bg-orange-100 text-orange-600" />
                        <CategoryCard title="Data Science" count="60+ Courses" color="bg-red-100 text-red-600" />
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-24 bg-gray-900 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-72 h-72 bg-blue-600 rounded-full blur-3xl opacity-20 translate-y-1/2 -translate-x-1/2" />

                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-4xl font-bold mb-6">Ready to Start Your Learning Journey?</h2>
                    <p className="text-xl text-gray-300 mb-10">
                        Join thousands of students already learning on our platform.
                        Start today and transform your career.
                    </p>
                    <Link
                        to="/register"
                        className="px-8 py-4 bg-primary-600 text-white rounded-full font-semibold text-lg hover:bg-primary-700 transition-all shadow-lg hover:shadow-xl inline-flex items-center"
                    >
                        Join for Free <FiArrowRight className="ml-2" />
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-50 dark:bg-gray-800 py-12 border-t border-gray-200 dark:border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
                        <div className="col-span-1 md:col-span-2">
                            <Link to="/" className="text-2xl font-bold text-primary-600 mb-4 block">E-Learning</Link>
                            <p className="text-gray-500 dark:text-gray-400 max-w-sm">
                                Empowering learners worldwide with high-quality courses and expert instruction.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Platform</h4>
                            <ul className="space-y-2 text-gray-500 dark:text-gray-400">
                                <li><Link to="/courses" className="hover:text-primary-600">Browse Courses</Link></li>
                                <li><Link to="/login" className="hover:text-primary-600">Login</Link></li>
                                <li><Link to="/register" className="hover:text-primary-600">Register</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Support</h4>
                            <ul className="space-y-2 text-gray-500 dark:text-gray-400">
                                <li><a href="#" className="hover:text-primary-600">Help Center</a></li>
                                <li><a href="#" className="hover:text-primary-600">Terms of Service</a></li>
                                <li><a href="#" className="hover:text-primary-600">Privacy Policy</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="pt-8 border-t border-gray-200 dark:border-gray-700 text-center text-gray-500 dark:text-gray-400 text-sm">
                        © {new Date().getFullYear()} E-Learning System. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="bg-white dark:bg-dark-card p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
        <div className="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center text-primary-600 mb-6">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400 leading-relaxed">{description}</p>
    </div>
);

const CategoryCard = ({ title, count, color }) => (
    <Link to={`/courses?category=${title.toLowerCase()}`} className="group block">
        <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 hover:border-primary-500 transition-colors text-center">
            <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-4 ${color}`}>
                <FiBook className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-1 group-hover:text-primary-600 transition-colors">{title}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{count}</p>
        </div>
    </Link>
);

export default LandingPage;
