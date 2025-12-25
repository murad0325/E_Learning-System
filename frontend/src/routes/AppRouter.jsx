import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../utils/ProtectedRoute';

// Auth Pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';
import LandingPage from '../pages/LandingPage';

// Dashboard Pages
import StudentDashboard from '../pages/student/StudentDashboard';
import GamificationDashboard from '../pages/student/GamificationDashboard';
import CertificatePage from '../pages/student/CertificatePage';
import InstructorDashboard from '../pages/instructor/InstructorDashboard';
import CreateCourse from '../pages/instructor/CreateCourse';
import EditCourse from '../pages/instructor/EditCourse';
import CourseAnalytics from '../pages/instructor/CourseAnalytics';
import Profile from '../pages/common/Profile';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AnalyticsDashboard from '../pages/admin/AnalyticsDashboard';
import PaymentRequests from '../pages/admin/PaymentRequests';
import PayoutManagement from '../pages/admin/PayoutManagement';
import ContentReview from '../pages/admin/ContentReview';
import CategoryManagement from '../pages/admin/CategoryManagement';
import CourseManagement from '../pages/admin/CourseManagement';
import SystemSettings from '../pages/admin/SystemSettings';
import LibraryManagement from '../pages/admin/LibraryManagement';

import InstructorWallet from '../pages/instructor/InstructorWallet';
import InstructorStudents from '../pages/instructor/InstructorStudents';
import InstructorReviews from '../pages/instructor/InstructorReviews';


// Course Pages
import CourseList from '../pages/courses/CourseList';
import CourseDetail from '../pages/courses/CourseDetail';
import CourseLearning from '../pages/courses/CourseLearning';

// Other Pages
import Library from '../pages/Library';
import Blog from '../pages/Blog';
import BlogDetail from '../pages/BlogDetail';
import BlogManagement from '../pages/admin/BlogManagement';
import CommunityChat from '../pages/common/CommunityChat';
import PrivateChat from '../pages/common/PrivateChat';
import ChatMonitoring from '../pages/admin/ChatMonitoring';

const AppRouter = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/" element={<LandingPage />} />
            <Route path="/courses" element={<CourseList />} />
            <Route path="/courses/:id" element={<CourseDetail />} />
            <Route path="/course/:id/learn" element={<CourseLearning />} />
            <Route path="/library" element={<Library />} />
            <Route path="/blogs" element={<Blog />} />
            <Route path="/blogs/:id" element={<BlogDetail />} />
            <Route path="/community-chat" element={
                <ProtectedRoute>
                    <CommunityChat />
                </ProtectedRoute>
            } />
            <Route path="/messages" element={
                <ProtectedRoute>
                    <PrivateChat />
                </ProtectedRoute>
            } />

            {/* Student Routes */}
            <Route
                path="/student/dashboard"
                element={
                    <ProtectedRoute roles={['student']}>
                        <StudentDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/student/certificate/:courseId"
                element={
                    <ProtectedRoute roles={['student']}>
                        <CertificatePage />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/student/gamification"
                element={
                    <ProtectedRoute roles={['student']}>
                        <GamificationDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Instructor Routes */}
            <Route
                path="/instructor/dashboard"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <InstructorDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/create-course"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <CreateCourse />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/edit-course/:id"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <EditCourse />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/analytics/:id"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <CourseAnalytics />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/wallet"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <InstructorWallet />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/students"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <InstructorStudents />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/reviews"
                element={
                    <ProtectedRoute roles={['instructor']}>
                        <InstructorReviews />
                    </ProtectedRoute>
                }
            />


            {/* Protected Routes */}
            <Route
                path="/profile"
                element={
                    <ProtectedRoute>
                        <Profile />
                    </ProtectedRoute>
                }
            />

            {/* Admin Routes */}
            <Route
                path="/admin/dashboard"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/analytics"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <AnalyticsDashboard />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/payments"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <PaymentRequests />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/payouts"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <PayoutManagement />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/content-review"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <ContentReview />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/categories"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <CategoryManagement />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/courses"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <CourseManagement />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/settings"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <SystemSettings />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/library"
                element={
                    <ProtectedRoute roles={['admin', 'instructor']}>
                        <LibraryManagement />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/library"
                element={
                    <ProtectedRoute roles={['instructor', 'admin']}>
                        <LibraryManagement />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/admin/blogs"
                element={
                    <ProtectedRoute roles={['admin', 'instructor']}>
                        <BlogManagement />
                    </ProtectedRoute>
                }
            />
            <Route
                path="/instructor/blogs"
                element={
                    <ProtectedRoute roles={['instructor', 'admin']}>
                        <BlogManagement />
                    </ProtectedRoute>
                }
            />

            <Route
                path="/admin/chat-logs"
                element={
                    <ProtectedRoute roles={['admin']}>
                        <ChatMonitoring />
                    </ProtectedRoute>
                }
            />
        </Routes>
    );
};

export default AppRouter;
