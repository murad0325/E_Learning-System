const Lecture = require('../models/Lecture');
const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');

// @desc    Get course lectures
// @route   GET /api/lectures/course/:courseId
// @access  Private
const getCourseLectures = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.courseId);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        // Check access (instructor, admin, or enrolled student)
        // Note: Enrollment check should be done in route middleware or here

        const lectures = await Lecture.find({ course: req.params.courseId })
            .populate('quiz')
            .sort({ order: 1 });

        res.status(200).json({
            success: true,
            count: lectures.length,
            data: lectures
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create lecture
// @route   POST /api/lectures
// @access  Private (Instructor)
const createLecture = async (req, res, next) => {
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
                message: 'Not authorized to add lectures to this course'
            });
        }

        // Set order if not provided
        if (!req.body.order) {
            const count = await Lecture.countDocuments({ course: req.body.course });
            req.body.order = count + 1;
        }

        if (req.file) {
            req.body.fileUrl = req.file.path.replace(/\\/g, '/');
        }

        const lecture = await Lecture.create(req.body);

        // Update course duration if video
        if (req.body.type === 'video' && req.body.duration) {
            course.duration += Math.round(req.body.duration / 60); // Convert seconds to minutes
            await course.save();
        }

        // Log activity
        await ActivityLog.create({
            user: req.user._id,
            action: 'LECTURE_CREATED',
            resource: 'course',
            resourceId: course._id,
            details: `Lecture added: ${lecture.title}`
        });

        res.status(201).json({
            success: true,
            data: lecture
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update lecture
// @route   PUT /api/lectures/:id
// @access  Private (Instructor)
const updateLecture = async (req, res, next) => {
    try {
        let lecture = await Lecture.findById(req.params.id);

        if (!lecture) {
            return res.status(404).json({
                success: false,
                message: 'Lecture not found'
            });
        }

        const course = await Course.findById(lecture.course);

        // Check ownership
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this lecture'
            });
        }

        if (req.file) {
            req.body.fileUrl = req.file.path.replace(/\\/g, '/');
        }

        lecture = await Lecture.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: lecture
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete lecture
// @route   DELETE /api/lectures/:id
// @access  Private (Instructor)
const deleteLecture = async (req, res, next) => {
    try {
        const lecture = await Lecture.findById(req.params.id);

        if (!lecture) {
            return res.status(404).json({
                success: false,
                message: 'Lecture not found'
            });
        }

        const course = await Course.findById(lecture.course);

        // Check ownership
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this lecture'
            });
        }

        await lecture.remove();

        // Decrease course duration if video
        if (lecture.type === 'video' && lecture.duration) {
            course.duration = Math.max(0, course.duration - Math.round(lecture.duration / 60));
            await course.save();
        }

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Bulk create lectures
// @route   POST /api/lectures/bulk/:courseId
// @access  Private (Instructor)
const bulkCreateLectures = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const lecturesData = JSON.parse(req.body.lectures); // Expecting JSON string of lecture metadata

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
                message: 'Not authorized to add lectures to this course'
            });
        }

        // Get current lecture count for ordering
        const currentCount = await Lecture.countDocuments({ course: courseId });

        const createdLectures = [];
        const files = req.files || []; // Array of uploaded files

        // Process each lecture
        for (let i = 0; i < lecturesData.length; i++) {
            const data = lecturesData[i];
            const file = files[i]; // Assuming files map 1:1 to lecturesData if provided

            const lecture = await Lecture.create({
                course: courseId,
                title: data.title,
                description: data.description,
                type: data.type || 'video',
                fileUrl: file ? file.path.replace(/\\/g, '/') : data.url,
                duration: data.duration || 0,
                order: currentCount + i,
                isPreview: data.isPreview || false
            });

            createdLectures.push(lecture);

            // Update course duration if video
            if (lecture.type === 'video' && lecture.duration) {
                course.duration += Math.round(lecture.duration / 60);
            }
        }

        await course.save();

        // Log activity
        await ActivityLog.create({
            user: req.user._id,
            action: 'bulk_create_lectures',
            resourceType: 'Course',
            resourceId: course._id,
            details: `Bulk added ${createdLectures.length} lectures`
        });

        res.status(201).json({
            success: true,
            count: createdLectures.length,
            data: createdLectures
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCourseLectures,
    createLecture,
    updateLecture,
    deleteLecture,
    bulkCreateLectures
};
