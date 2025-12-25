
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
