const VideoProgress = require('../models/VideoProgress');
const Course = require('../models/Course');
const Lecture = require('../models/Lecture');

// @desc    Update video progress
// @route   POST /api/analytics/video-progress
// @access  Private (Student)
const updateVideoProgress = async (req, res, next) => {
    try {
        const { courseId, lectureId, position, duration } = req.body;

        // Find or create progress record
        let progress = await VideoProgress.findOne({
            user: req.user._id,
            lecture: lectureId
        });

        if (!progress) {
            progress = new VideoProgress({
                user: req.user._id,
                course: courseId,
                lecture: lectureId
            });
        }

        // Update basic stats
        progress.lastPosition = position;
        progress.maxPosition = Math.max(progress.maxPosition, position);
        progress.lastWatchedAt = Date.now();

        // Add to watch history (for heatmaps)
        // Only add if position changed significantly (> 5 seconds) or it's a new session
        const lastHistory = progress.watchHistory[progress.watchHistory.length - 1];
        if (!lastHistory || (Date.now() - lastHistory.timestamp > 60000)) { // New entry every minute max
            progress.watchHistory.push({
                start: Math.max(0, position - 5),
                end: position,
                timestamp: Date.now()
            });
        } else {
            // Update last entry
            lastHistory.end = Math.max(lastHistory.end, position);
        }

        // Check completion (if watched > 90%)
        if (!progress.completed && duration > 0 && position > duration * 0.9) {
            progress.completed = true;
        }

        await progress.save();

        res.status(200).json({ success: true });
    } catch (error) {
        next(error);
    }
};

// @desc    Get lecture retention data
// @route   GET /api/analytics/retention/:lectureId
// @access  Private (Instructor/Admin)
const getLectureRetention = async (req, res, next) => {
    try {
        const { lectureId } = req.params;

        // Verify ownership
        const lecture = await Lecture.findById(lectureId);
        if (!lecture) {
            return res.status(404).json({ message: 'Lecture not found' });
        }

        const course = await Course.findById(lecture.course);
        if (course.instructor.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Aggregate watch history
        const progressData = await VideoProgress.find({ lecture: lectureId });

        // Calculate retention buckets (e.g., every 10% of duration)
        // Since we might not have duration here, we'll use maxPosition from all users as proxy or 100 segments
        const duration = lecture.duration || 600; // Default 10 mins if not set
        const buckets = new Array(10).fill(0);

        progressData.forEach(p => {
            // Simple retention: if maxPosition >= bucket start, count it
            const maxPos = p.maxPosition;
            for (let i = 0; i < 10; i++) {
                if (maxPos >= (duration * (i / 10))) {
                    buckets[i]++;
                }
            }
        });

        // Convert to percentage
        const totalViewers = progressData.length;
        const retention = buckets.map(count => totalViewers > 0 ? Math.round((count / totalViewers) * 100) : 0);

        res.status(200).json({
            success: true,
            data: {
                totalViewers,
                retention, // [100, 80, 60, ...] percentages
                averageWatchTime: progressData.reduce((acc, curr) => acc + curr.maxPosition, 0) / (totalViewers || 1)
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    updateVideoProgress,
    getLectureRetention
};
