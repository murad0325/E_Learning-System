import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import CourseForm from '../../components/instructor/CourseForm';
import QuizForm from '../../components/instructor/QuizForm';
import DripContentSettings from '../../components/instructor/DripContentSettings';
import BulkUpload from '../../components/instructor/BulkUpload';
import api from '../../services/api';
import { toast } from 'react-toastify';

const EditCourse = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [course, setCourse] = useState(null);
    const [lectures, setLectures] = useState([]);
    const [showQuizForm, setShowQuizForm] = useState(false);
    const [quizzes, setQuizzes] = useState([]);
    const [activeTab, setActiveTab] = useState('details'); // 'details', 'quizzes', 'drip'

    useEffect(() => {
        fetchCourseData();
        fetchQuizzes();
    }, [id]);

    const fetchQuizzes = async () => {
        try {
            const response = await api.get(`/quizzes/course/${id}`);
            setQuizzes(response.data.data);
        } catch (error) {
            console.error('Error fetching quizzes:', error);
        }
    };

    const fetchCourseData = async () => {
        try {
            const [courseRes, lecturesRes] = await Promise.all([
                api.get(`/courses/${id}`),
                api.get(`/lectures/course/${id}`)
            ]);
            setCourse(courseRes.data.data);
            setLectures(lecturesRes.data.data);
        } catch (error) {
            console.error('Error fetching course:', error);
            toast.error('Failed to load course data');
            navigate('/instructor/dashboard');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (courseData, updatedLectures) => {
        setSubmitting(true);
        try {
            // 1. Update Course
            await api.put(`/courses/${id}`, courseData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Course updated successfully!');

            // 2. Handle Lectures (Create/Update/Delete)
            // This is complex. For simplicity, we'll just create new ones for now or update existing if logic allows.
            // A proper implementation would track added/removed/modified lectures.
            // For this MVP, let's assume we only add new lectures or update titles of existing ones.

            // Filter out lectures that need to be created (have tempId but no _id) or updated
            // Since CourseForm uses tempId = _id for existing, we can check that.

            // NOTE: A full sync logic is required here. 
            // For now, let's just handle NEW lectures added during edit.

            const newLectures = updatedLectures.filter(l => typeof l.tempId === 'number'); // tempId is timestamp for new ones

            if (newLectures.length > 0) {
                const uploadPromises = newLectures.map(async (lecture, index) => {
                    const lectureData = new FormData();
                    lectureData.append('course', id);
                    lectureData.append('title', lecture.title);
                    lectureData.append('type', lecture.type);
                    lectureData.append('order', lectures.length + index); // Append to end
                    lectureData.append('isPreview', lecture.isPreview);
                    if (lecture.file) {
                        lectureData.append('file', lecture.file);
                    }
                    if (lecture.type === 'quiz' && lecture.quiz) {
                        lectureData.append('quiz', lecture.quiz);
                    }

                    return api.post('/lectures', lectureData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                });
                await Promise.all(uploadPromises);
                toast.success('New lectures added!');
            }

            navigate('/instructor/dashboard');
        } catch (error) {
            console.error('Error updating course:', error);
            toast.error(error.response?.data?.message || 'Failed to update course');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Edit Course</h1>

            {/* Tabs */}
            <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
                <nav className="flex space-x-8">
                    <button
                        onClick={() => setActiveTab('details')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'details'
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Course Details
                    </button>
                    <button
                        onClick={() => setActiveTab('quizzes')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'quizzes'
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Quizzes
                    </button>
                    <button
                        onClick={() => setActiveTab('drip')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'drip'
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Drip Content
                    </button>
                    <button
                        onClick={() => setActiveTab('bulk')}
                        className={`py-4 px-1 border-b-2 font-medium text-sm ${activeTab === 'bulk'
                            ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Bulk Upload
                    </button>
                </nav>
            </div>

            {/* Course Details Tab */}
            {activeTab === 'details' && (
                <div className="mb-8">
                    <CourseForm
                        initialData={course}
                        initialLectures={lectures}
                        quizzes={quizzes}
                        onSubmit={handleSubmit}
                        loading={submitting}
                    />
                </div>
            )}


            {/* Quizzes Tab */}
            {activeTab === 'quizzes' && (
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Course Quizzes</h2>
                        <button
                            onClick={() => setShowQuizForm(true)}
                            className="btn btn-secondary"
                        >
                            Add Quiz
                        </button>
                    </div>

                    {quizzes.length === 0 ? (
                        <p className="text-gray-500 dark:text-gray-400 text-center py-4">No quizzes added yet.</p>
                    ) : (
                        <div className="space-y-4">
                            {quizzes.map(quiz => (
                                <div key={quiz._id} className="flex justify-between items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div>
                                        <h3 className="font-medium text-gray-900 dark:text-white">{quiz.title}</h3>
                                        <p className="text-sm text-gray-500">{quiz.questions.length} Questions • {quiz.passingScore}% Passing Score</p>
                                    </div>
                                    <span className="text-green-600 text-sm font-medium">Active</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Drip Content Tab */}
            {activeTab === 'drip' && (
                <DripContentSettings courseId={id} lectures={lectures} />
            )}

            {/* Bulk Upload Tab */}
            {activeTab === 'bulk' && (
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Bulk Upload Lectures</h2>
                    <BulkUpload
                        courseId={id}
                        onSuccess={() => {
                            fetchCourseData();
                            toast.success('Lectures uploaded successfully');
                            setActiveTab('details');
                        }}
                    />
                </div>
            )}

            {showQuizForm && (
                <QuizForm
                    courseId={id}
                    onClose={() => setShowQuizForm(false)}
                    onSuccess={fetchQuizzes}
                />
            )}
        </div>
    );
};

export default EditCourse;
