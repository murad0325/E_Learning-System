import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiPlay, FiCheck, FiChevronLeft, FiChevronRight, FiList, FiX, FiAward, FiStar, FiMessageSquare, FiLock, FiUnlock, FiClock, FiCalendar } from 'react-icons/fi';
import QuizViewer from '../../components/student/QuizViewer';
import ChatBox from '../../components/chat/ChatBox';
import { getFileUrl } from '../../utils/urlUtils';

const CourseLearning = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [course, setCourse] = useState(null);
    const [lectures, setLectures] = useState([]);
    const [quizzes, setQuizzes] = useState([]);
    const [currentLecture, setCurrentLecture] = useState(null);
    const [currentQuiz, setCurrentQuiz] = useState(null);
    const [enrollment, setEnrollment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showSidebar, setShowSidebar] = useState(true);
    const [progress, setProgress] = useState(0);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');



    const lastProgressUpdate = useRef(0);

    const updateVideoProgress = async (currentTime, duration) => {
        const now = Date.now();
        if (now - lastProgressUpdate.current < 5000) return; // Throttle 5s

        lastProgressUpdate.current = now;

        try {
            await api.post('/analytics/video-progress', {
                courseId: id,
                lectureId: currentLecture._id,
                position: currentTime,
                duration: duration
            });
        } catch (error) {
            console.error('Progress update failed', error);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-900">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-600"></div>
            </div>
        );
    }

    const currentIndex = lectures.findIndex(l => l._id === currentLecture?._id);

    return (
        <div className="flex h-screen bg-gray-900 overflow-hidden">
            {/* Sidebar */}
            {/* Mobile Sidebar Backdrop */}
            {showSidebar && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={() => setShowSidebar(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`
                fixed inset-y-0 left-0 z-30 w-80 bg-gray-800 transition-transform duration-300 transform 
                ${showSidebar ? 'translate-x-0' : '-translate-x-full'}
                lg:relative lg:translate-x-0 lg:transition-all lg:duration-300 lg:flex flex-col border-r border-gray-700
                ${showSidebar ? 'lg:w-80' : 'lg:w-0 lg:overflow-hidden'}
            `}>
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <div>
                        <h2 className="text-white font-bold truncate max-w-[200px]">{course?.title}</h2>
                        <div className="mt-2">
                            <div className="flex justify-between text-sm text-gray-400 mb-1">
                                <span>Progress</span>
                                <span>{progress}%</span>
                            </div>
                            <div className="w-full bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                    {/* Mobile Close Button */}
                    <button
                        onClick={() => setShowSidebar(false)}
                        className="lg:hidden text-gray-400 hover:text-white"
                    >
                        <FiX size={24} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {lectures.map((lecture, index) => {
                        const isLocked = !lecture.isAvailable;
                        const isActive = currentLecture?._id === lecture._id;

                        return (
                            <button
                                key={lecture._id}
                                onClick={() => {
                                    if (!isLocked) {
                                        setCurrentLecture(lecture);
                                        // On mobile, close sidebar after selection
                                        if (window.innerWidth < 1024) setShowSidebar(false);
                                    }
                                }}
                                disabled={isLocked}
                                className={`w-full p-4 text-left flex items-start gap-3 transition-colors border-b border-gray-700 
                                    ${isActive ? 'bg-gray-700 border-l-4 border-l-primary-600' : 'hover:bg-gray-750'}
                                    ${isLocked ? 'opacity-70 cursor-not-allowed bg-gray-800/50' : 'cursor-pointer'}
                                `}
                            >
                                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${index < currentIndex && !isLocked ? 'bg-green-600' :
                                    isActive ? 'bg-primary-600' :
                                        isLocked ? 'bg-gray-700' : 'bg-gray-600'
                                    }`}>
                                    {isLocked ? (
                                        <FiLock className="text-gray-400" size={14} />
                                    ) : index < currentIndex ? (
                                        <FiCheck className="text-white" size={14} />
                                    ) : (
                                        <span className="text-white text-sm">{index + 1}</span>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <p className={`text-sm font-medium truncate ${isActive ? 'text-white' : 'text-gray-300'}`}>
                                            {lecture.title}
                                        </p>
                                        {isLocked && (
                                            <FiClock className="text-gray-500 flex-shrink-0 mt-1" size={12} />
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-500">{lecture.duration} min</p>

                                    {isLocked && lecture.releaseDate && (
                                        <p className="text-[10px] text-orange-400 mt-1 flex items-center gap-1">
                                            Available: {new Date(lecture.releaseDate).toLocaleDateString()}
                                        </p>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                <div className="p-4 border-t border-gray-700">
                    <button
                        onClick={() => navigate(`/courses/${id}`)}
                        className="w-full py-2 text-gray-400 hover:text-white text-sm flex items-center justify-center gap-2"
                    >
                        <FiChevronLeft size={16} />
                        Back to Course
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Bar */}
                <div className="bg-gray-800 p-3 flex items-center justify-between border-b border-gray-700">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowSidebar(!showSidebar)}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg"
                        >
                            {showSidebar ? <FiX size={20} /> : <FiList size={20} />}
                        </button>
                        <span className="text-white font-medium">
                            {currentIndex + 1} / {lectures.length}: {currentLecture?.title}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={goToPrevLecture}
                            disabled={currentIndex === 0}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FiChevronLeft size={20} />
                        </button>
                        <button
                            onClick={goToNextLecture}
                            disabled={currentIndex === lectures.length - 1}
                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <FiChevronRight size={20} />
                        </button>
                    </div>
                </div>

                {/* Video Player */}
                <div className="flex-1 bg-black flex items-center justify-center overflow-hidden bg-gray-100 dark:bg-gray-900">
                    {currentQuiz ? (
                        <div className="w-full h-full overflow-y-auto p-4 md:p-8 bg-gray-50 dark:bg-gray-900">
                            <div className="max-w-4xl mx-auto">
                                <QuizViewer
                                    quiz={currentQuiz}
                                    onComplete={handleQuizComplete}
                                />
                            </div>
                        </div>
                    ) : !currentLecture?.isAvailable ? (
                        <div className="flex flex-col items-center justify-center text-center p-8 text-gray-400">
                            <div className="bg-gray-800 p-6 rounded-full mb-6">
                                <FiLock size={48} className="text-orange-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Content Locked</h2>
                            <p className="max-w-md mb-6">
                                This content is part of a scheduled release and is not yet available.
                            </p>
                            {currentLecture?.releaseDate && (
                                <div className="bg-gray-800 px-6 py-3 rounded-lg border border-gray-700">
                                    <p className="text-sm text-gray-400 mb-1">Available on</p>
                                    <p className="text-lg font-bold text-white flex items-center justify-center gap-2">
                                        <FiCalendar className="text-primary-500" />
                                        {new Date(currentLecture.releaseDate).toLocaleDateString(undefined, {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            )}
                        </div>
                    ) : currentLecture?.type === 'video' && (currentLecture?.fileUrl || currentLecture?.url) ? (
                        <video
                            key={currentLecture._id}
                            src={getFileUrl(currentLecture.fileUrl || currentLecture.url)}
                            controls
                            autoPlay
                            className="w-full h-full object-contain bg-black"
                            onTimeUpdate={(e) => updateVideoProgress(e.target.currentTime, e.target.duration)}
                        />
                    ) : currentLecture?.type === 'pdf' ? (
                        <div className="w-full h-full p-4">
                            <iframe
                                src={getFileUrl(currentLecture.fileUrl || currentLecture.url)}
                                className="w-full h-full rounded-lg bg-white"
                                title="PDF Viewer"
                            />
                        </div>
                    ) : currentLecture?.type === 'resource' ? (
                        <div className="w-full h-full flex items-center justify-center p-8">
                            <div className="text-center">
                                <p className="text-white text-lg mb-4">Resource File</p>
                                <a
                                    href={getFileUrl(currentLecture.fileUrl || currentLecture.url)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn btn-primary"
                                    download
                                >
                                    Download Resource
                                </a>
                            </div>
                        </div>
                    ) : currentLecture?.type === 'quiz' && currentLecture.quiz ? (
                        <div className="w-full h-full overflow-y-auto p-4 md:p-8">
                            <div className="max-w-4xl mx-auto">
                                <QuizViewer
                                    quiz={currentLecture.quiz}
                                    onComplete={handleQuizComplete}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="text-center text-gray-400">
                            <FiPlay size={64} className="mx-auto mb-4 opacity-50" />
                            <p>Content not available</p>
                        </div>
                    )}
                </div>

                {/* Bottom Bar */}
                <div className="bg-gray-800 p-4 border-t border-gray-700">
                    <div className="flex items-center justify-between max-w-4xl mx-auto">
                        <div>
                            <h3 className="text-white font-bold text-lg">{currentLecture?.title}</h3>
                            <p className="text-gray-400 text-sm">{currentLecture?.description}</p>
                        </div>
                        <div className="flex items-center gap-3">

                            <button
                                onClick={() => setShowReviewModal(true)}
                                className="px-4 py-2 border border-gray-500 text-gray-300 hover:text-white hover:border-white rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <FiMessageSquare />
                                Write Review
                            </button>
                            {progress === 100 ? (
                                <button
                                    onClick={() => navigate(`/student/certificate/${id}`)}
                                    className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg flex items-center gap-2"
                                >
                                    <FiAward size={18} />
                                    Get Certificate
                                </button>
                            ) : (
                                <button
                                    onClick={handleLectureComplete}
                                    className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg flex items-center gap-2"
                                >
                                    <FiCheck size={18} />
                                    Mark Complete
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>



            {/* Chat Box */}
            <ChatBox courseId={id} user={user} />

            {/* Review Modal */}
            {showReviewModal && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-dark-card rounded-2xl w-full max-w-lg p-6 relative">
                        <button
                            onClick={() => setShowReviewModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                            <FiX size={24} />
                        </button>

                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Rate this Course</h2>

                        <form onSubmit={handleReviewSubmit}>
                            <div className="mb-6 flex justify-center gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setReviewRating(star)}
                                        className={`p-2 transition-transform hover:scale-110 ${star <= reviewRating ? 'text-yellow-400' : 'text-gray-300'
                                            }`}
                                    >
                                        <FiStar size={32} fill={star <= reviewRating ? 'currentColor' : 'none'} />
                                    </button>
                                ))}
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Your Review
                                </label>
                                <textarea
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-2 focus:ring-primary-500 min-h-[120px]"
                                    placeholder="Tell us what you think..."
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                            >
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CourseLearning;
