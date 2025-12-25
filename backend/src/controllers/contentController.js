const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');

// @desc    Flag course content
// @route   POST /api/content/flag/:courseId
// @access  Private (Admin)
const flagContent = async (req, res, next) => {
    try {
        const { reason, type } = req.body;

        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        course.contentFlags.push({
            flaggedBy: req.user._id,
            reason,
            type,
            resolved: false
        });

        await course.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'CONTENT_FLAGGED',
            resource: 'course',
            resourceId: course._id,
            details: `Course "${course.title}" flagged for ${type}: ${reason}`
        });

        res.status(200).json({
            success: true,
            message: 'Content flagged successfully',
            data: course.contentFlags
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Resolve content flag
// @route   PUT /api/content/flag/:flagId/resolve
// @access  Private (Admin)
const resolveFlag = async (req, res, next) => {
    try {
        const { courseId, flagId } = req.params;

        const course = await Course.findById(courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        const flag = course.contentFlags.id(flagId);

        if (!flag) {
            return res.status(404).json({
                success: false,
                message: 'Flag not found'
            });
        }

        flag.resolved = true;
        await course.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'CONTENT_FLAG_RESOLVED',
            resource: 'course',
            resourceId: course._id,
            details: `Content flag resolved for "${course.title}"`
        });

        res.status(200).json({
            success: true,
            message: 'Flag resolved successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get flagged content
// @route   GET /api/content/flagged
// @access  Private (Admin)
const getFlaggedContent = async (req, res, next) => {
    try {
        const courses = await Course.find({
            'contentFlags.0': { $exists: true },
            'contentFlags.resolved': false
        })
            .populate('instructor', 'name email')
            .populate('contentFlags.flaggedBy', 'name email')
            .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            count: courses.length,
            data: courses
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update course visibility
// @route   PUT /api/content/visibility/:courseId
// @access  Private (Instructor/Admin)
const updateVisibility = async (req, res, next) => {
    try {
        const { visibility } = req.body;

        if (!['public', 'private', 'unlisted'].includes(visibility)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid visibility option'
            });
        }

        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is instructor or admin
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this course'
            });
        }

        course.visibility = visibility;
        await course.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'COURSE_VISIBILITY_UPDATED',
            resource: 'course',
            resourceId: course._id,
            details: `Course "${course.title}" visibility changed to ${visibility}`
        });

        res.status(200).json({
            success: true,
            message: 'Visibility updated successfully',
            data: { visibility: course.visibility }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Increment course version
// @route   PUT /api/content/version/:courseId
// @access  Private (Instructor/Admin)
const incrementVersion = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check if user is instructor or admin
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this course'
            });
        }

        course.contentVersion += 1;
        await course.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'COURSE_VERSION_UPDATED',
            resource: 'course',
            resourceId: course._id,
            details: `Course "${course.title}" updated to version ${course.contentVersion}`
        });

        res.status(200).json({
            success: true,
            message: 'Course version incremented',
            data: { contentVersion: course.contentVersion }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    flagContent,
    resolveFlag,
    getFlaggedContent,
    updateVisibility,
    incrementVersion
};
