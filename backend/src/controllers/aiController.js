/**
 * AI Controller
 * Handles AI-powered features: Summarization, Quiz Generation, Recommendations
 */

const geminiService = require('../utils/geminiService');
const Course = require('../models/Course');
const Lecture = require('../models/Lecture');
const Enrollment = require('../models/Enrollment');

/**
 * @desc    Summarize content using AI
 * @route   POST /api/ai/summarize
 * @access  Private
 */
const summarizeContent = async (req, res, next) => {
    try {
        const { text } = req.body;

        if (!text || text.trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: 'Please provide text with at least 10 characters to summarize'
            });
        }

        const summary = await geminiService.summarizeContent(text);

        res.status(200).json({
            success: true,
            data: {
                summary
            }
        });
    } catch (error) {
        console.error('AI Summarization Error:', error);
        next(error);
    }
};

/**
 * @desc    Generate quiz questions from course content
 * @route   POST /api/ai/generate-quiz
 * @access  Private (Instructor)
 */
const generateQuiz = async (req, res, next) => {
    try {
        const { courseId, numQuestions = 5 } = req.body;

        // Get course and its lectures
        const course = await Course.findById(courseId);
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
                message: 'Not authorized to generate quiz for this course'
            });
        }

        // Get lecture content
        const lectures = await Lecture.find({ course: courseId });

        // Build content from course and lectures
        let content = `Course: ${course.title}\n\nDescription: ${course.description}\n\n`;
        content += `Learning Outcomes:\n${(course.learningOutcomes || []).join('\n')}\n\n`;
        content += `Lectures:\n`;
        lectures.forEach(lecture => {
            content += `- ${lecture.title}: ${lecture.description || 'No description'}\n`;
        });

        if (content.length < 100) {
            return res.status(400).json({
                success: false,
                message: 'Not enough course content to generate meaningful questions. Please add more lecture descriptions.'
            });
        }

        const questions = await geminiService.generateQuizQuestions(content, numQuestions);

        res.status(200).json({
            success: true,
            data: {
                courseId,
                courseTitle: course.title,
                questions
            }
        });
    } catch (error) {
        console.error('AI Quiz Generation Error:', error);
        next(error);
    }
};

/**
 * @desc    Get personalized course recommendations
 * @route   GET /api/ai/recommendations
 * @access  Private (Student)
 */
const getRecommendations = async (req, res, next) => {
    try {
        // Get user's enrolled courses
        const enrollments = await Enrollment.find({ student: req.user._id })
            .populate({
                path: 'course',
                populate: { path: 'category', select: 'name' }
            });

        const enrolledCourses = enrollments.map(e => e.course).filter(Boolean);
        const enrolledIds = enrolledCourses.map(c => c._id.toString());

        // Get all approved courses NOT enrolled by user
        const availableCourses = await Course.find({
            status: 'approved',
            _id: { $nin: enrolledIds }
        }).populate('category', 'name').limit(20);

        if (availableCourses.length === 0) {
            return res.status(200).json({
                success: true,
                data: [],
                message: 'No more courses available for recommendations'
            });
        }

        // Get AI recommendations
        const recommendedIds = await geminiService.getRecommendations(enrolledCourses, availableCourses);

        // Fetch recommended courses
        const recommendedCourses = await Course.find({
            _id: { $in: recommendedIds }
        })
            .populate('instructor', 'name profile.avatar')
            .populate('category', 'name')
            .limit(5);

        // If AI didn't return good results, fallback to popular courses
        if (recommendedCourses.length === 0) {
            const fallbackCourses = await Course.find({
                status: 'approved',
                _id: { $nin: enrolledIds }
            })
                .populate('instructor', 'name profile.avatar')
                .populate('category', 'name')
                .sort({ enrollmentCount: -1 })
                .limit(5);

            return res.status(200).json({
                success: true,
                data: fallbackCourses,
                source: 'popular'
            });
        }

        res.status(200).json({
            success: true,
            data: recommendedCourses,
            source: 'ai'
        });
    } catch (error) {
        console.error('AI Recommendations Error:', error);
        next(error);
    }
};

module.exports = {
    summarizeContent,
    generateQuiz,
    getRecommendations
};
