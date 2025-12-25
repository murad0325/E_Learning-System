const Quiz = require('../models/Quiz');
const QuizSubmission = require('../models/QuizSubmission');
const Course = require('../models/Course');
const { awardPoints } = require('./gamificationController');

// ... (existing createQuiz and getCourseQuizzes)

// @desc    Create quiz
// @route   POST /api/quizzes
// @access  Private (Instructor)
const createQuiz = async (req, res, next) => {
    try {
        const course = await Course.findById(req.body.course);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check ownership
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const quiz = await Quiz.create(req.body);

        res.status(201).json({
            success: true,
            data: quiz
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get course quizzes
// @route   GET /api/quizzes/course/:courseId
// @access  Private
const getCourseQuizzes = async (req, res, next) => {
    try {
        const query = { course: req.params.courseId };

        // If student, only show active quizzes
        if (req.user.role === 'student') {
            query.isActive = true;
        }

        const quizzes = await Quiz.find(query)
            .select('-questions.correctAnswer'); // Don't send answers to client

        // For students, add availability status based on schedule
        const quizzesWithStatus = quizzes.map(quiz => {
            const quizObj = quiz.toObject();
            if (req.user.role === 'student' && quiz.scheduling?.enabled) {
                const now = new Date();
                const startDate = new Date(quiz.scheduling.startDate);
                const endDate = new Date(quiz.scheduling.endDate);

                quizObj.isScheduled = true;
                quizObj.isOpen = now >= startDate && now <= endDate;
                quizObj.nextOpen = now < startDate ? startDate : null;
                quizObj.closed = now > endDate;
            } else {
                quizObj.isOpen = true;
            }
            return quizObj;
        });

        res.status(200).json({
            success: true,
            count: quizzesWithStatus.length,
            data: quizzesWithStatus
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Submit quiz
// @route   POST /api/quizzes/:id/submit
// @access  Private (Student)
const submitQuiz = async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: 'Quiz not found'
            });
        }

        // Check scheduling
        if (quiz.scheduling?.enabled) {
            const now = new Date();
            const startDate = new Date(quiz.scheduling.startDate);
            const endDate = new Date(quiz.scheduling.endDate);

            if (now < startDate) {
                return res.status(400).json({
                    success: false,
                    message: 'Quiz is not yet open'
                });
            }

            if (now > endDate) {
                return res.status(400).json({
                    success: false,
                    message: 'Quiz has ended'
                });
            }
        }

        const { answers, timeSpent } = req.body;

        // Calculate score
        let score = 0;
        let totalPoints = quiz.getTotalPoints();

        quiz.questions.forEach((question, index) => {
            // Simple string comparison for now. Can be enhanced for different types.
            if (answers[question._id] === question.correctAnswer) {
                score += question.points;
            }
        });

        const percentage = (score / totalPoints) * 100;
        const passed = percentage >= quiz.passingScore;

        // Check previous attempts
        const attempts = await QuizSubmission.countDocuments({
            student: req.user._id,
            quiz: quiz._id
        });

        if (attempts >= quiz.maxAttempts) {
            return res.status(400).json({
                success: false,
                message: 'Maximum attempts reached'
            });
        }

        const submission = await QuizSubmission.create({
            student: req.user._id,
            quiz: quiz._id,
            answers,
            score,
            totalPoints,
            percentage,
            passed,
            attemptNumber: attempts + 1,
            timeSpent
        });

        // GAMIFICATION: Award points if passed and first time passing
        if (passed) {
            // Check if already passed before
            const previousPass = await QuizSubmission.findOne({
                student: req.user._id,
                quiz: quiz._id,
                passed: true,
                _id: { $ne: submission._id } // Exclude current submission
            });

            if (!previousPass) {
                await awardPoints(req.user._id, 50, 'QUIZ_PASSED', `Passed quiz: ${quiz.title}`);
            }
        }

        res.status(200).json({
            success: true,
            data: {
                score,
                totalPoints,
                percentage,
                passed,
                submissionId: submission._id
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get quiz results
// @route   GET /api/quizzes/:id/results
// @access  Private (Student)
const getQuizResults = async (req, res, next) => {
    try {
        const submissions = await QuizSubmission.find({
            student: req.user._id,
            quiz: req.params.id
        }).sort({ submittedAt: -1 });

        res.status(200).json({
            success: true,
            count: submissions.length,
            data: submissions
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createQuiz,
    getCourseQuizzes,
    submitQuiz,
    getQuizResults
};

