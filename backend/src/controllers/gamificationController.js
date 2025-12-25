const GamificationProfile = require('../models/GamificationProfile');
const Badge = require('../models/Badge');
const User = require('../models/User');

// @desc    Get my gamification profile
// @route   GET /api/gamification/my-profile
// @access  Private
const getMyProfile = async (req, res, next) => {
    try {
        let profile = await GamificationProfile.findOne({ user: req.user._id })
            .populate('badges.badge');

        if (!profile) {
            profile = await GamificationProfile.create({ user: req.user._id });
        }

        res.status(200).json({
            success: true,
            data: profile
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get leaderboard
// @route   GET /api/gamification/leaderboard
// @access  Private
const getLeaderboard = async (req, res, next) => {
    try {
        const leaderboard = await GamificationProfile.find()
            .sort({ totalPoints: -1 })
            .limit(10)
            .populate('user', 'name profile.avatar');

        res.status(200).json({
            success: true,
            data: leaderboard
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all available badges
// @route   GET /api/gamification/badges
// @access  Private
const getAllBadges = async (req, res, next) => {
    try {
        const badges = await Badge.find({ isActive: true });
        res.status(200).json({
            success: true,
            data: badges
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create a badge (Admin)
// @route   POST /api/gamification/badges
// @access  Private (Admin)
const createBadge = async (req, res, next) => {
    try {
        const badge = await Badge.create(req.body);
        res.status(201).json({
            success: true,
            data: badge
        });
    } catch (error) {
        next(error);
    }
};

// --- Internal Helper Functions ---

// Award points to a user
const awardPoints = async (userId, points, action, details) => {
    try {
        let profile = await GamificationProfile.findOne({ user: userId });
        if (!profile) {
            profile = await GamificationProfile.create({ user: userId });
        }

        profile.totalPoints += points;
        profile.pointHistory.push({
            action,
            points,
            details
        });

        const leveledUp = profile.calculateLevel();
        await profile.save();

        // Check for badges after points update
        await checkBadges(userId);

        return { profile, leveledUp };
    } catch (error) {
        console.error('Error awarding points:', error);
    }
};

// Check and award badges
const checkBadges = async (userId) => {
    try {
        const profile = await GamificationProfile.findOne({ user: userId });
        if (!profile) return;

        const badges = await Badge.find({ isActive: true });
        const earnedBadgeIds = profile.badges.map(b => b.badge.toString());

        // Pre-fetch stats to avoid repeated queries
        const Enrollment = require('../models/Enrollment');
        const Course = require('../models/Course'); // For reviews
        const QuizSubmission = require('../models/QuizSubmission');
        const Lecture = require('../models/Lecture');

        // Stats cache
        let stats = {
            coursesCompleted: -1,
            reviewsWritten: -1,
            quizzesPassed: -1,
            lecturesCompleted: -1 // Needs complex query if not stored on profile
        };

        for (const badge of badges) {
            if (earnedBadgeIds.includes(badge._id.toString())) continue;

            let earned = false;
            const threshold = badge.criteria.threshold;

            switch (badge.criteria.type) {
                case 'points_earned':
                    if (profile.totalPoints >= threshold) earned = true;
                    break;
                case 'courses_completed':
                    if (stats.coursesCompleted === -1) {
                         // Enrollment completed ifprogress=100 OR completedAt exists
                        stats.coursesCompleted = await Enrollment.countDocuments({
                            student: userId,
                            progress: 100
                        });
                    }
                    if (stats.coursesCompleted >= threshold) earned = true;
                    break;
                case 'quizzes_passed':
                    if (stats.quizzesPassed === -1) {
                        // distinct quizzes passed
                        const passed = await QuizSubmission.distinct('quiz', {
                            student: userId,
                            passed: true
                        });
                        stats.quizzesPassed = passed.length;
                    }
                    if (stats.quizzesPassed >= threshold) earned = true;
                    break;
                case 'reviews_written':
                    if (stats.reviewsWritten === -1) {
                        // Count reviews by user across all courses
                        const coursesWithReviews = await Course.find({
                            'reviews.user': userId
                        }).select('reviews');
                        stats.reviewsWritten = coursesWithReviews.reduce((acc, course) => {
                            return acc + course.reviews.filter(r => r.user.toString() === userId.toString()).length;
                        }, 0);
                    }
                    if (stats.reviewsWritten >= threshold) earned = true;
                    break;
                 // Add 'lectures_completed' if needed via checking all enrollments completedLectures length
            }

            if (earned) {
                profile.badges.push({ badge: badge._id });
                // Award bonus points for badge
                if (badge.points > 0) {
                    profile.totalPoints += badge.points;
                    profile.pointHistory.push({
                        action: 'BADGE_EARNED',
                        points: badge.points,
                        details: `Earned badge: ${badge.name}`
                    });
                }
                await profile.save();
            }
        }
    } catch (error) {
        console.error('Error checking badges:', error);
    }
};

module.exports = {
    getMyProfile,
    getLeaderboard,
    getAllBadges,
    createBadge,
    awardPoints, 
    checkBadges
};
