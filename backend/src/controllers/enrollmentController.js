const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lecture = require('../models/Lecture');
const ActivityLog = require('../models/ActivityLog');
const Payment = require('../models/Payment');

// @desc    Enroll in a course
// @route   POST /api/enrollments
// @access  Private (Student)
const enrollCourse = async (req, res, next) => {
    try {
        const { courseId, paymentMethod, transactionId } = req.body;

        const course = await Course.findById(courseId).populate('instructor');
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if already enrolled
        const existingEnrollment = await Enrollment.findOne({
            student: req.user._id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: 'Already enrolled in this course'
            });
        }

        // Determine payment status
        let paymentStatus = 'completed';
        if (course.price > 0) {
            if (!transactionId || !paymentMethod) {
                return res.status(400).json({
                    success: false,
                    message: 'Payment details required for paid course'
                });
            }
            paymentStatus = 'pending';
        }

        // Create enrollment
        const enrollment = await Enrollment.create({
            student: req.user._id,
            course: courseId,
            paymentStatus,
            paymentMethod: course.price > 0 ? paymentMethod : 'free',
            transactionId: course.price > 0 ? transactionId : undefined,
            paymentDate: course.price > 0 ? Date.now() : undefined
        });

        // Create Payment record for paid courses (so admin can see in Payment Management)
        if (course.price > 0) {
            await Payment.create({
                student: req.user._id,
                course: courseId,
                instructor: course.instructor._id || course.instructor,
                amount: course.price,
                paymentMethod,
                transactionId,
                status: 'pending',
                paymentDate: new Date(),
                enrollment: enrollment._id
            });
        }

        // Increment course enrollment count
        course.enrollmentCount += 1;
        await course.save();

        // Log activity
        await ActivityLog.create({
            user: req.user._id,
            action: 'COURSE_ENROLLMENT',
            resource: 'course',
            resourceId: course._id,
            details: `Enrolled in: ${course.title}`
        });

        res.status(201).json({
            success: true,
            data: enrollment
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get my enrolled courses
// @route   GET /api/enrollments/my-courses
// @access  Private (Student)
const getMyCourses = async (req, res, next) => {
    try {
        const enrollments = await Enrollment.find({ student: req.user._id })
            .populate({
                path: 'course',
                select: 'title thumbnail instructor progress category',
                populate: {
                    path: 'instructor',
                    select: 'name'
                }
            })
            .sort({ lastAccessedAt: -1 });

        res.status(200).json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        next(error);
    }
};

const { awardPoints } = require('./gamificationController');

// ... (existing imports)

// @desc    Update progress
// @route   PUT /api/enrollments/:id/progress
// @access  Private (Student)
const updateProgress = async (req, res, next) => {
    try {
        const { lectureId } = req.body;

        const enrollment = await Enrollment.findById(req.params.id);
        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        // Verify ownership
        if (enrollment.student.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Add lecture to completed list if not already there
        if (!enrollment.completedLectures.includes(lectureId)) {
            enrollment.completedLectures.push(lectureId);

            // Recalculate progress
            await enrollment.calculateProgress();

            // Update last accessed
            enrollment.lastAccessedAt = Date.now();

            // Check for Course Completion (First time)
            if (enrollment.progress === 100 && !enrollment.completedAt) {
                enrollment.completedAt = new Date();
                await awardPoints(req.user._id, 100, 'COURSE_COMPLETED', `Completed course: ${enrollment.course}`);
            }

            await enrollment.save();

            // Award points for completing a lecture
            await awardPoints(req.user._id, 10, 'LECTURE_COMPLETED', `Completed lecture in course`);

            // Check for "First Step" badge (1 lecture) and others
            // This is handled inside awardPoints -> checkBadges
        }

        res.status(200).json({
            success: true,
            data: {
                progress: enrollment.progress,
                completedLectures: enrollment.completedLectures,
                completedAt: enrollment.completedAt
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get course students
// @route   GET /api/enrollments/course/:courseId/students
// @access  Private (Instructor)
const getCourseStudents = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.courseId);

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

        const enrollments = await Enrollment.find({ course: req.params.courseId })
            .populate('student', 'name email profile.avatar')
            .sort({ enrolledAt: -1 });

        res.status(200).json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Approve payment
// @route   POST /api/enrollments/:id/approve-payment
// @access  Private (Admin)
const approvePayment = async (req, res, next) => {
    try {
        const enrollment = await Enrollment.findById(req.params.id);

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'Enrollment not found'
            });
        }

        enrollment.paymentStatus = 'completed';
        await enrollment.save();

        res.status(200).json({
            success: true,
            data: enrollment
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get pending payments
// @route   GET /api/enrollments/pending-payments
// @access  Private (Admin)
const getPendingPayments = async (req, res, next) => {
    try {
        const enrollments = await Enrollment.find({ paymentStatus: 'pending' })
            .populate('student', 'name email')
            .populate('course', 'title price')
            .sort({ createdAt: -1 });


        res.status(200).json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Check enrollment status
// @route   GET /api/enrollments/check/:courseId
// @access  Private
const checkEnrollment = async (req, res, next) => {
    try {
        const enrollment = await Enrollment.findOne({
            student: req.user._id,
            course: req.params.courseId
        });

        if (!enrollment) {
            return res.status(200).json({
                success: true,
                data: { status: 'not_enrolled' }
            });
        }

        // Determine status based on payment
        let status = 'not_enrolled';
        if (enrollment.paymentStatus === 'completed') {
            status = 'active';
        } else if (enrollment.paymentStatus === 'pending') {
            status = 'pending';
        }

        res.status(200).json({
            success: true,
            data: {
                status,
                enrollmentId: enrollment._id,
                progress: enrollment.progress
            }
        });
    } catch (error) {
        next(error);
    }
};


// @desc    Get all students enrolled in instructor's courses
// @route   GET /api/enrollments/instructor/students
// @access  Private (Instructor)
const getInstructorStudents = async (req, res, next) => {
    try {
        // 1. Find all courses by this instructor
        const courses = await Course.find({ instructor: req.user._id }).select('_id title');
        const courseIds = courses.map(c => c._id);

        if (courseIds.length === 0) {
            return res.status(200).json({
                success: true,
                count: 0,
                data: []
            });
        }

        // 2. Find all enrollments for these courses
        const enrollments = await Enrollment.find({ course: { $in: courseIds } })
            .populate('student', 'name email profile.avatar')
            .populate('course', 'title')
            .sort({ enrolledAt: -1 });

        res.status(200).json({
            success: true,
            count: enrollments.length,
            data: enrollments
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    enrollCourse,
    getMyCourses,
    updateProgress,
    getCourseStudents,
    approvePayment,
    getPendingPayments,
    checkEnrollment,
    getInstructorStudents
};
