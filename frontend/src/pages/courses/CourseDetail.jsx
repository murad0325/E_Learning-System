import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiClock, FiBook, FiAward, FiCheck, FiPlay, FiLock, FiAlertCircle, FiHelpCircle } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';
import PaymentModal from '../../components/payment/PaymentModal';
import { getFileUrl } from '../../utils/urlUtils';

const CourseDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [lectures, setLectures] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [enrollmentStatus, setEnrollmentStatus] = useState(null); // 'enrolled', 'pending', 'not_enrolled'
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [processingPayment, setProcessingPayment] = useState(false);
    const [dripStatus, setDripStatus] = useState({});

    useEffect(() => {
        fetchCourseDetails();
    }, [id]);

    const fetchCourseDetails = async () => {
        try {
            const token = localStorage.getItem('accessToken');
            const headers = token ? { Authorization: `Bearer ${token}` } : {};

            const [courseRes, lecturesRes, quizzesRes] = await Promise.all([
                api.get(`/courses/${id}`, { headers }),
                api.get(`/lectures/course/${id}`, { headers }),
                api.get(`/quizzes/course/${id}`, { headers })
            ]);

            setCourse(courseRes.data.data);
            setLectures(lecturesRes.data.data || []);
            setQuizzes(quizzesRes.data.data || []);

            // Check enrollment status if user is logged in
            if (token) {
                try {
                    const enrollmentRes = await api.get(`/enrollments/check/${id}`, { headers });
                    setEnrollmentStatus(enrollmentRes.data.data.status);

                    // If enrolled, fetch drip availability
                    if (enrollmentRes.data.data.status === 'active') {
                        const dripRes = await api.get(`/drip/available/${id}`);
                        if (dripRes.data.success) {
                            const statusMap = {};
                            dripRes.data.data.forEach(item => {
                                statusMap[item.lectureId] = item;
                            });
                            setDripStatus(statusMap);
                        }
                    }
                } catch (err) {
                    console.error('Error checking enrollment:', err);
                    setEnrollmentStatus('not_enrolled');
                }
            } else {
                setEnrollmentStatus('not_enrolled');
            }

            setLoading(false);
        } catch (error) {
            console.error('Error fetching course details:', error);
            toast.error('Failed to load course details');
            setLoading(false);
        }
    };

    const handleEnroll = () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
            toast.info('Please login to enroll in this course');
            navigate('/login', { state: { from: `/courses/${id}` } });
            return;
        }
        setShowPaymentModal(true);
    };

    const submitEnrollment = async (paymentData) => {
        setProcessingPayment(true);
        try {
            await api.post('/enrollments', {
                courseId: id,
                paymentMethod: paymentData.paymentMethod,
                transactionId: paymentData.transactionId,
                senderNumber: paymentData.senderPhone
            });

            toast.success('Enrollment request submitted! Waiting for admin approval.');
            setShowPaymentModal(false);
            setEnrollmentStatus('pending');
        } catch (error) {
            console.error('Error enrolling:', error);
            toast.error(error.response?.data?.message || 'Failed to enroll');
        } finally {
            setProcessingPayment(false);
        }
    };

    const handleLectureClick = (lecture) => {
        if (enrollmentStatus !== 'active') {
            toast.info('Please enroll to view lectures');
            return;
        }

        // Check drip availability
        if (dripStatus[lecture._id] && !dripStatus[lecture._id].isUnlocked) {
            toast.info(`This lecture will be available on ${new Date(dripStatus[lecture._id].releaseDate).toLocaleDateString()}`);
            return;
        }

        if (lecture.type === 'video') {
            navigate(`/course/${id}/learn`, { state: { lectureId: lecture._id } });
        } else {
            window.open(lecture.url, '_blank');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (!course) {
        return (
            <div className="text-center py-12">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Course not found</h2>
                <button
                    onClick={() => navigate('/courses')}
                    className="mt-4 text-primary-600 hover:text-primary-700"
                >
                    Back to Courses
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Hero Section */}
            <div className="bg-white dark:bg-dark-card rounded-2xl shadow-sm overflow-hidden mb-8">
                <div className="relative h-64 md:h-80">
                    <img
                        src={getFileUrl(course.thumbnail) || 'https://via.placeholder.com/1200x400'}
                        alt={course.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                        {course.videoPreview && (
                            <button className="bg-white bg-opacity-20 hover:bg-opacity-30 backdrop-blur-sm p-4 rounded-full transition-all transform hover:scale-110">
                                <FiPlay className="w-12 h-12 text-white ml-1" />
                            </button>
                        )}
                    </div>
                </div>

                <div className="p-8">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                        <div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className={`px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300`}>
                                    {course.category?.name || course.category || 'General'}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-sm">
                                    Last updated {new Date(course.updatedAt).toLocaleDateString()}
                                </span>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                                {course.title}
                            </h1>
                            <p className="text-gray-600 dark:text-gray-300 text-lg max-w-3xl">
                                {course.description}
                            </p>
                        </div>

                        <div className="flex flex-col items-end gap-4">
                            <div className="text-3xl font-bold text-primary-600 dark:text-primary-400">
                                {course.price === 0 ? 'Free' : `৳${course.price}`}
                            </div>
                            {enrollmentStatus === 'active' ? (
                                <button
                                    onClick={() => navigate(`/course/${id}/learn`)}
                                    className="btn btn-primary px-8 py-3 text-lg"
                                >
                                    Continue Learning
                                </button>
                            ) : enrollmentStatus === 'pending' ? (
                                <button disabled className="btn bg-yellow-500 text-white px-8 py-3 text-lg cursor-not-allowed flex items-center gap-2">
                                    <span className="animate-pulse">⏳</span> Pending Course
                                </button>
                            ) : (
                                <button
                                    onClick={handleEnroll}
                                    className="btn btn-primary px-8 py-3 text-lg"
                                >
                                    Enroll Now
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                <FiBook className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="font-semibold text-gray-900 dark:text-white">{lectures.length} Lectures</div>
                                <div className="text-sm text-gray-500">Total content</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                                <FiClock className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="font-semibold text-gray-900 dark:text-white">{course.duration} Minutes</div>
                                <div className="text-sm text-gray-500">Total duration</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                                <FiAward className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="font-semibold text-gray-900 dark:text-white">Certificate</div>
                                <div className="text-sm text-gray-500">On completion</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="p-3 rounded-lg bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400">
                                <FiCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <div className="font-semibold text-gray-900 dark:text-white">{course.level}</div>
                                <div className="text-sm text-gray-500">All levels</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Course Content */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Learning Outcomes */}
                    <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">What you'll learn</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {course.learningOutcomes?.map((outcome, index) => (
                                <div key={index} className="flex items-start gap-3">
                                    <FiCheck className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-600 dark:text-gray-300">{outcome}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Curriculum */}
                    <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Course Content</h3>
                        <div className="space-y-4">
                            {lectures.map((lecture, index) => {
                                const isLocked = dripStatus[lecture._id] && !dripStatus[lecture._id].isUnlocked;
                                const releaseDate = dripStatus[lecture._id]?.releaseDate;

                                return (
                                    <div
                                        key={lecture._id}
                                        className={`flex items-center p-4 rounded-lg border transition-colors ${isLocked
                                            ? 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700 opacity-75'
                                            : 'bg-white border-gray-200 hover:border-primary-300 dark:bg-dark-card dark:border-gray-700 dark:hover:border-primary-700 cursor-pointer'
                                            }`}
                                        onClick={() => !isLocked && handleLectureClick(lecture)}
                                    >
                                        <div className={`p-2 rounded-full mr-4 ${isLocked
                                            ? 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                            : 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400'
                                            }`}>
                                            {isLocked ? <FiLock size={20} /> : <FiPlay size={20} />}
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                                {index + 1}. {lecture.title}
                                                {isLocked && (
                                                    <span className="text-xs font-normal px-2 py-0.5 bg-gray-200 text-gray-600 rounded-full dark:bg-gray-700 dark:text-gray-400">
                                                        Available {new Date(releaseDate).toLocaleDateString()}
                                                    </span>
                                                )}
                                            </h4>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{lecture.duration} mins</p>
                                        </div>
                                        {!isLocked && (
                                            <div className="text-sm text-primary-600 font-medium">
                                                {lecture.isPreview ? 'Preview' : 'Start'}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quizzes Section */}
                    {quizzes.length > 0 && (
                        <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Quizzes</h3>
                            <div className="space-y-4">
                                {quizzes.map((quiz, index) => {
                                    const isScheduled = quiz.scheduling?.enabled;
                                    const isOpen = quiz.isOpen !== false;

                                    return (
                                        <div
                                            key={quiz._id}
                                            onClick={() => {
                                                if (enrollmentStatus === 'active' && isOpen) {
                                                    navigate(`/course/${id}/learn`, { state: { quizId: quiz._id } });
                                                } else if (enrollmentStatus !== 'active') {
                                                    toast.info('Please enroll to take quizzes');
                                                }
                                            }}
                                            className={`flex items-center p-4 rounded-lg border transition-colors ${!isOpen
                                                ? 'bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700 opacity-75'
                                                : 'bg-white border-gray-200 hover:border-primary-300 dark:bg-dark-card dark:border-gray-700 dark:hover:border-primary-700 cursor-pointer'
                                                }`}
                                        >
                                            <div className={`p-2 rounded-full mr-4 ${!isOpen
                                                ? 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
                                                : 'bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400'
                                                }`}>
                                                <FiHelpCircle size={20} />
                                            </div>
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                                    {index + 1}. {quiz.title}
                                                    {isScheduled && !isOpen && (
                                                        <span className="text-xs font-normal px-2 py-0.5 bg-yellow-100 text-yellow-800 rounded-full dark:bg-yellow-900/30 dark:text-yellow-300">
                                                            Scheduled
                                                        </span>
                                                    )}
                                                </h4>
                                                <div className="flex items-center gap-4 mt-1">
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        {quiz.questions?.length || 0} questions
                                                    </p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                                        Passing: {quiz.passingScore}%
                                                    </p>
                                                </div>
                                            </div>
                                            {enrollmentStatus === 'active' && isOpen && (
                                                <div className="text-sm text-primary-600 font-medium">
                                                    Take Quiz
                                                </div>
                                            )}
                                            {enrollmentStatus !== 'active' && (
                                                <div className="text-sm text-gray-400">
                                                    <FiLock size={16} />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-dark-card rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 sticky top-24">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">This course includes:</h3>
                        <div className="space-y-4 text-gray-600 dark:text-gray-300">
                            <div className="flex items-center justify-between">
                                <span className="flex items-center"><FiPlay className="mr-2" /> Lectures</span>
                                <span>{lectures.length}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center"><FiClock className="mr-2" /> Duration</span>
                                <span>{course.duration}m</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center"><FiHelpCircle className="mr-2" /> Quizzes</span>
                                <span>{quizzes.length}</span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="flex items-center"><FiCheck className="mr-2" /> Level</span>
                                <span className="capitalize">{course.level}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showPaymentModal && (
                <PaymentModal
                    course={course}
                    onClose={() => setShowPaymentModal(false)}
                    onSubmit={submitEnrollment}
                    loading={processingPayment}
                />
            )}
        </div>
    );
};

export default CourseDetail;
