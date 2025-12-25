const DripSchedule = require('../models/DripSchedule');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Lecture = require('../models/Lecture');

// @desc    Set drip schedule for a lecture
// @route   POST /api/drip/schedule/:lectureId
// @access  Private (Instructor)
const setLectureSchedule = async (req, res, next) => {
    try {
        const { lectureId } = req.params;
        const { releaseType, releaseDate, releaseDays } = req.body;

        // Get lecture and verify ownership
        const lecture = await Lecture.findById(lectureId).populate('course');
        if (!lecture) {
            return res.status(404).json({
                success: false,
                message: 'Lecture not found'
            });
        }

        // Verify instructor owns the course
        if (lecture.course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to modify this course'
            });
        }

        // Validate release type
        if (releaseType === 'date' && !releaseDate) {
            return res.status(400).json({
                success: false,
                message: 'Release date is required for date-based scheduling'
            });
        }

        if (releaseType === 'days_after_enrollment' && !releaseDays) {
            return res.status(400).json({
                success: false,
                message: 'Release days is required for enrollment-based scheduling'
            });
        }

        // Create or update drip schedule
        let schedule = await DripSchedule.findOne({
            course: lecture.course._id,
            lecture: lectureId
        });

        if (schedule) {
            schedule.releaseType = releaseType;
            schedule.releaseDate = releaseDate;
            schedule.releaseDays = releaseDays;
            await schedule.save();
        } else {
            schedule = await DripSchedule.create({
                course: lecture.course._id,
                lecture: lectureId,
                releaseType,
                releaseDate,
                releaseDays
            });
        }

        res.status(200).json({
            success: true,
            data: schedule
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get available lectures for a student
// @route   GET /api/drip/available/:courseId
// @access  Private (Student)
const getAvailableLectures = async (req, res, next) => {
    try {
        const { courseId } = req.params;

        // Check if student is enrolled
        const enrollment = await Enrollment.findOne({
            course: courseId,
            student: req.user._id
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: 'You are not enrolled in this course'
            });
        }

        // Get course and check if drip content is enabled
        const course = await Course.findById(courseId);
        if (!course.dripContent.enabled) {
            // If drip content is disabled, return all lectures
            const lectures = await Lecture.find({ course: courseId }).sort({ order: 1 });
            return res.status(200).json({
                success: true,
                data: lectures,
                allAvailable: true
            });
        }

        // Get all lectures
        const lectures = await Lecture.find({ course: courseId }).sort({ order: 1 });

        // Get drip schedules
        const schedules = await DripSchedule.find({ course: courseId });

        // Determine which lectures are available
        const now = new Date();
        const enrollmentDate = enrollment.createdAt;

        const availableLectures = lectures.map(lecture => {
            const schedule = schedules.find(s => s.lecture.toString() === lecture._id.toString());

            if (!schedule) {
                // No schedule = immediately available
                return {
                    ...lecture.toObject(),
                    isAvailable: true
                };
            }

            let isAvailable = false;
            let releaseDate = null;

            if (schedule.releaseType === 'date') {
                isAvailable = now >= new Date(schedule.releaseDate);
                releaseDate = schedule.releaseDate;
            } else if (schedule.releaseType === 'days_after_enrollment') {
                const daysEnrolled = Math.floor((now - enrollmentDate) / (1000 * 60 * 60 * 24));
                isAvailable = daysEnrolled >= schedule.releaseDays;

                // Calculate actual release date
                releaseDate = new Date(enrollmentDate);
                releaseDate.setDate(releaseDate.getDate() + schedule.releaseDays);
            }

            return {
                ...lecture.toObject(),
                isAvailable,
                releaseDate,
                releaseType: schedule.releaseType
            };
        });

        res.status(200).json({
            success: true,
            data: availableLectures,
            allAvailable: false
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update drip content settings for course
// @route   PUT /api/drip/settings/:courseId
// @access  Private (Instructor)
const updateDripSettings = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const { enabled, scheduleType } = req.body;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Verify instructor owns the course
        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to modify this course'
            });
        }

        course.dripContent.enabled = enabled;
        if (scheduleType) {
            course.dripContent.scheduleType = scheduleType;
        }

        await course.save();

        res.status(200).json({
            success: true,
            data: course
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get drip schedules for a course
// @route   GET /api/drip/schedules/:courseId
// @access  Private (Instructor)
const getCourseSchedules = async (req, res, next) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Verify instructor owns the course
        if (course.instructor.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this course'
            });
        }

        const schedules = await DripSchedule.find({ course: courseId })
            .populate('lecture', 'title order');

        res.status(200).json({
            success: true,
            data: schedules
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    setLectureSchedule,
    getAvailableLectures,
    updateDripSettings,
    getCourseSchedules
};
