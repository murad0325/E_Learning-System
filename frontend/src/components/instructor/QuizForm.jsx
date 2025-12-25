import { useState } from 'react';
import { FiPlus, FiTrash2, FiSave, FiX } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const QuizForm = ({ courseId, onClose, onSuccess }) => {
    const [title, setTitle] = useState('');
    const [passingScore, setPassingScore] = useState(70);
    const [scheduling, setScheduling] = useState({
        enabled: false,
        startDate: '',
        endDate: ''
    });
    const [questions, setQuestions] = useState([
        {
            text: '',
            options: ['', '', '', ''],
            correctAnswer: 0, // Index of correct option
            points: 10
        }
    ]);
    const [loading, setLoading] = useState(false);

    const handleQuestionChange = (index, field, value) => {
        const newQuestions = [...questions];
        newQuestions[index][field] = value;
        setQuestions(newQuestions);
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const newQuestions = [...questions];
        newQuestions[qIndex].options[oIndex] = value;
        setQuestions(newQuestions);
    };

    const addQuestion = () => {
        setQuestions([
            ...questions,
            {
                text: '',
                options: ['', '', '', ''],
                correctAnswer: 0,
                points: 10
            }
        ]);
    };

    const removeQuestion = (index) => {
        setQuestions(questions.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!title) {
            toast.error('Quiz title is required');
            return;
        }

        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            if (!q.text) {
                toast.error(`Question ${i + 1} text is missing`);
                return;
            }
            if (q.options.some(o => !o)) {
                toast.error(`All options for Question ${i + 1} must be filled`);
                return;
            }
        }

        setLoading(true);
        try {
            // Format data for backend
            const quizData = {
                course: courseId,
                title,
                passingScore: Number(passingScore),
                scheduling: scheduling.enabled ? {
                    enabled: true,
                    startDate: new Date(scheduling.startDate),
                    endDate: new Date(scheduling.endDate)
                } : { enabled: false },
                questions: questions.map(q => ({
                    question: q.text,
                    type: 'mcq',
                    options: q.options,
                    correctAnswer: q.options[q.correctAnswer], // Send the actual string value
                    points: Number(q.points)
                }))
            };

            await api.post('/quizzes', quizData);
            toast.success('Quiz created successfully');
            onSuccess();
            onClose();
        } catch (error) {
            console.error('Error creating quiz:', error);
            toast.error(error.response?.data?.message || 'Failed to create quiz');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center sticky top-0 bg-white dark:bg-dark-card z-10">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Create Quiz</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400">
                        <FiX size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Quiz Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                className="input-field"
                                placeholder="e.g. Module 1 Assessment"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Passing Score (%)</label>
                            <input
                                type="number"
                                value={passingScore}
                                onChange={(e) => setPassingScore(e.target.value)}
                                className="input-field"
                                min="0"
                                max="100"
                            />
                        </div>
                    </div>

                    {/* Scheduling Section */}
                    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-medium text-gray-900 dark:text-white">Scheduling</h3>
                            <label className="flex items-center cursor-pointer">
                                <div className="relative">
                                    <input
                                        type="checkbox"
                                        className="sr-only"
                                        checked={scheduling.enabled}
                                        onChange={(e) => setScheduling({ ...scheduling, enabled: e.target.checked })}
                                    />
                                    <div className={`block w-10 h-6 rounded-full transition-colors ${scheduling.enabled ? 'bg-primary-600' : 'bg-gray-400'}`}></div>
                                    <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${scheduling.enabled ? 'transform translate-x-4' : ''}`}></div>
                                </div>
                                <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300">Enable Scheduling</span>
                            </label>
                        </div>

                        {scheduling.enabled && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Start Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        value={scheduling.startDate}
                                        onChange={(e) => setScheduling({ ...scheduling, startDate: e.target.value })}
                                        className="input-field"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">End Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        value={scheduling.endDate}
                                        onChange={(e) => setScheduling({ ...scheduling, endDate: e.target.value })}
                                        className="input-field"
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-6">
                        {questions.map((question, qIndex) => (
                            <div key={qIndex} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="font-medium text-gray-900 dark:text-white">Question {qIndex + 1}</h3>
                                    {questions.length > 1 && (
                                        <button type="button" onClick={() => removeQuestion(qIndex)} className="text-red-500 hover:text-red-700">
                                            <FiTrash2 />
                                        </button>
                                    )}
                                </div>

                                <div className="mb-4">
                                    <input
                                        type="text"
                                        value={question.text}
                                        onChange={(e) => handleQuestionChange(qIndex, 'text', e.target.value)}
                                        className="input-field"
                                        placeholder="Enter question text"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                    {question.options.map((option, oIndex) => (
                                        <div key={oIndex} className="flex items-center">
                                            <input
                                                type="radio"
                                                name={`correct-${qIndex}`}
                                                checked={question.correctAnswer === oIndex}
                                                onChange={() => handleQuestionChange(qIndex, 'correctAnswer', oIndex)}
                                                className="mr-2 h-4 w-4 text-primary-600 focus:ring-primary-500"
                                            />
                                            <input
                                                type="text"
                                                value={option}
                                                onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                                className="input-field text-sm"
                                                placeholder={`Option ${oIndex + 1}`}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="flex justify-end">
                                    <div className="w-32">
                                        <label className="block text-xs font-medium text-gray-500 mb-1">Points</label>
                                        <input
                                            type="number"
                                            value={question.points}
                                            onChange={(e) => handleQuestionChange(qIndex, 'points', e.target.value)}
                                            className="input-field py-1 text-sm"
                                            min="1"
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button type="button" onClick={addQuestion} className="btn btn-secondary w-full flex justify-center items-center">
                        <FiPlus className="mr-2" /> Add Question
                    </button>

                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-4">
                        <button type="button" onClick={onClose} className="btn btn-secondary">Cancel</button>
                        <button type="submit" disabled={loading} className="btn btn-primary flex items-center">
                            <FiSave className="mr-2" /> {loading ? 'Creating...' : 'Create Quiz'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuizForm;
