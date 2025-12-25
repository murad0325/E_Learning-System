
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
