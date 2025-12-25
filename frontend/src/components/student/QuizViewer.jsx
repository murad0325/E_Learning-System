import { useState, useEffect } from 'react';
import api from '../../services/api';
import { toast } from 'react-toastify';
import { FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';

const QuizViewer = ({ quiz, onComplete }) => {
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [timeLeft, setTimeLeft] = useState(quiz.duration ? quiz.duration * 60 : null); // in seconds

    useEffect(() => {
        if (submitted || !timeLeft) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmit(true); // Auto-submit
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [submitted, timeLeft]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    };

    const handleOptionSelect = (questionId, optionIndex) => {
        if (submitted) return;
        setAnswers(prev => ({
            ...prev,
            [questionId]: quiz.questions.find(q => q._id === questionId).options[optionIndex]
        }));
    };

    const handleSubmit = async (autoSubmit = false) => {
        // Validation: Check if all questions are answered (skip if auto-submit)
        if (!autoSubmit && Object.keys(answers).length < quiz.questions.length) {
            toast.warning('Please answer all questions before submitting');
            return;
        }

        if (!autoSubmit && !window.confirm('Are you sure you want to submit? You cannot change answers after submission.')) {
            return;
        }

        setLoading(true);
        try {
            const response = await api.post(`/quizzes/${quiz._id}/submit`, {
                answers,
                timeSpent: quiz.duration ? (quiz.duration * 60) - timeLeft : 0
            });

            setResult(response.data.data);
            setSubmitted(true);
            toast.success(autoSubmit ? 'Time up! Quiz submitted automatically.' : 'Quiz submitted successfully!');
            if (onComplete) onComplete(response.data.data);
        } catch (error) {
            console.error('Error submitting quiz:', error);
            toast.error(error.response?.data?.message || 'Failed to submit quiz');
        } finally {
            setLoading(false);
        }
    };

    if (submitted && result) {
        return (
            <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 text-center">
                <div className={`inline-flex p-4 rounded-full mb-6 ${result.passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {result.passed ? <FiCheckCircle size={48} /> : <FiXCircle size={48} />}
                </div>

                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {result.passed ? 'Congratulations! You Passed!' : 'Keep Practicing!'}
                </h2>

                <p className="text-gray-600 dark:text-gray-300 mb-8">
                    You scored <span className="font-bold">{result.score}</span> out of {result.totalPoints} ({result.percentage.toFixed(1)}%)
                </p>

                <div className="text-left space-y-6">
                    <h3 className="font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">Review</h3>
                    {quiz.questions.map((q, index) => {
                        const userAnswer = answers[q._id];
                        return (
                            <div key={q._id} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                <p className="font-medium text-gray-900 dark:text-white mb-2">{index + 1}. {q.text}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Your Answer: <span className="font-medium">{userAnswer || 'Not answered'}</span>
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-dark-card rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 relative">
            {/* Timer */}
            {timeLeft !== null && (
                <div className={`absolute top-6 right-6 flex items-center px-3 py-1 rounded-full font-mono font-bold ${timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                    }`}>
                    <FiClock className="mr-2" />
                    {formatTime(timeLeft)}
                </div>
            )}

            <div className="mb-8 border-b border-gray-200 dark:border-gray-700 pb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white pr-24">{quiz.title}</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Passing Score: {quiz.passingScore}% • Total Points: {quiz.questions.reduce((acc, q) => acc + q.points, 0)}
                </p>
            </div>

            <div className="space-y-8">
                {quiz.questions.map((q, qIndex) => (
                    <div key={q._id} className="space-y-4">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {qIndex + 1}. {q.text} <span className="text-sm font-normal text-gray-500">({q.points} points)</span>
                        </h3>
                        <div className="space-y-2 pl-4">
                            {q.options.map((option, oIndex) => (
                                <label
                                    key={oIndex}
                                    className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors
                                        ${answers[q._id] === option
                                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                                            : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                                        }`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${q._id}`}
                                        checked={answers[q._id] === option}
                                        onChange={() => handleOptionSelect(q._id, oIndex)}
                                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
                                    />
                                    <span className="ml-3 text-gray-700 dark:text-gray-300">{option}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                    onClick={() => handleSubmit(false)}
                    disabled={loading}
                    className="btn btn-primary px-8"
                >
                    {loading ? 'Submitting...' : 'Submit Quiz'}
                </button>
            </div>
        </div>
    );
};

export default QuizViewer;
