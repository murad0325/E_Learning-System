const Course = require('../models/Course');
const Category = require('../models/Category');
const ActivityLog = require('../models/ActivityLog');
const { awardPoints } = require('./gamificationController');

// @desc    Get all courses
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res, next) => {
    try {
        const { category, level, search, sort, page = 1, limit = 10 } = req.query;

        // Build query
        let query = { status: 'approved' };

        if (category) {
            query.category = category;
        }

        if (level) {
            query.level = level;
        }

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // Sort options
        let sortOption = { createdAt: -1 };
        if (sort === 'price-asc') sortOption = { price: 1 };
        if (sort === 'price-desc') sortOption = { price: -1 };
        if (sort === 'rating') sortOption = { rating: -1 };
        if (sort === 'popular') sortOption = { enrollmentCount: -1 };

        // Pagination
        const skip = (page - 1) * limit;

        const courses = await Course.find(query)
            .populate('instructor', 'name profile.avatar')
            .populate('category', 'name')
            .sort(sortOption)
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Course.countDocuments(query);

        res.status(200).json({
            success: true,
            count: courses.length,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            },
            data: courses
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Public
const getCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id)
            .populate('instructor', 'name profile bio')
            .populate('category', 'name')
            .populate({
                path: 'reviews.user',
                select: 'name profile.avatar'
            });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        res.status(200).json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create new course
// @route   POST /api/courses
// @access  Private (Instructor)
const createCourse = async (req, res, next) => {
    try {
        req.body.instructor = req.user._id;

        if (req.file) {
            req.body.thumbnail = req.file.path.replace(/\\/g, '/');
        }

        const course = await Course.create(req.body);

        // Log activity
        await ActivityLog.create({
            user: req.user._id,
            action: 'COURSE_CREATED',
            resource: 'course',
            resourceId: course._id,
            details: `Course created: ${course.title}`
        });

        res.status(201).json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update course
// @route   PUT /api/courses/:id
// @access  Private (Instructor)
const updateCourse = async (req, res, next) => {
    try {
        let course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Make sure user is course owner
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this course'
            });
        }

        if (req.file) {
            req.body.thumbnail = req.file.path.replace(/\\/g, '/');
        }

        course = await Course.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete course
// @route   DELETE /api/courses/:id
// @access  Private (Instructor/Admin)
const deleteCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Make sure user is course owner
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this course'
            });
        }

        await course.remove();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get instructor courses
// @route   GET /api/courses/instructor/my-courses
// @access  Private (Instructor)
const getInstructorCourses = async (req, res, next) => {
    try {
        const courses = await Course.find({ instructor: req.user._id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: courses.length,
            data: courses
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add review
// @route   POST /api/courses/:id/reviews
// @access  Private (Student)
const addReview = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if already reviewed
        const alreadyReviewed = course.reviews.find(
            r => r.user.toString() === req.user._id.toString()
        );

        if (alreadyReviewed) {
            return res.status(400).json({
                success: false,
                message: 'Course already reviewed'
            });
        }

        const review = {
            user: req.user._id,
            rating: Number(rating),
            comment
        };

        course.reviews.push(review);
        course.calculateAverageRating();
        await course.save();

        // Award points for review
        await awardPoints(req.user._id, 20, 'REVIEW_ADDED', `Reviewed course: ${course.title}`);

        res.status(201).json({
            success: true,
            message: 'Review added'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all categories
// @route   GET /api/courses/categories
// @access  Public
const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find({ isActive: true }).sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: categories.length,
            data: categories
        });
    } catch (error) {
        next(error);
    }
};


// @desc    Get reviews for instructor's courses
// @route   GET /api/courses/instructor/reviews
// @access  Private (Instructor)
const getInstructorReviews = async (req, res, next) => {
    try {
        const courses = await Course.find({ instructor: req.user._id })
            .select('title reviews')
            .populate({
                path: 'reviews.user',
                select: 'name profile.avatar'
            });

        let allReviews = [];
        courses.forEach(course => {
            if (course.reviews && course.reviews.length > 0) {
                course.reviews.forEach(review => {
                    allReviews.push({
                        _id: review._id,
                        courseId: course._id,
                        courseTitle: course.title,
                        user: review.user,
                        rating: review.rating,
                        comment: review.comment,
                        reply: review.reply,
                        repliedAt: review.repliedAt,
                        createdAt: review.createdAt
                    });
                });
            }
        });

        // Sort by newest
        allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.status(200).json({
            success: true,
            count: allReviews.length,
            data: allReviews
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get reviews for a specific course
// @route   GET /api/courses/:id/reviews
// @access  Private (Instructor/Admin)
const getCourseReviews = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id)
            .select('reviews title instructor')
            .populate({
                path: 'reviews.user',
                select: 'name profile.avatar'
            });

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

        // Sort by newest
        const reviews = [...course.reviews].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.status(200).json({
            success: true,
            count: reviews.length,
            data: reviews
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reply to review
// @route   POST /api/courses/:id/reviews/:reviewId/reply
// @access  Private (Instructor)
const replyToReview = async (req, res, next) => {
    try {
        const { reply } = req.body;
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check ownership
        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const review = course.reviews.id(req.params.reviewId);
        if (!review) {
            return res.status(404).json({
                success: false,
                message: 'Review not found'
            });
        }

        review.reply = reply;
        review.repliedAt = new Date();

        await course.save();

        res.status(200).json({
            success: true,
            data: review
        });
    } catch (error) {
        next(error);
    }
};

const addDummyReview = async (req, res) => {
    const Course = require('../models/Course');
    const course = await Course.findOne({ instructor: req.user._id });
    if (!course) return res.status(404).json({ message: 'No course found' });

    course.reviews.push({
        user: req.user._id,
        rating: 5,
        comment: 'Browser automation test review',
        createdAt: new Date()
    });
    await course.save();
    return res.json({ message: 'Review added' });
};

module.exports = {
    getCourses,
    getCourse,
    createCourse,
    updateCourse,
    deleteCourse,
    getInstructorCourses,
    addReview,
    getCategories,
    getInstructorReviews,
    getCourseReviews,
    replyToReview,
    addDummyReview
};
