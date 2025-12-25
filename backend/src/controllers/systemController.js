const User = require('../models/User');
const Course = require('../models/Course');
const ActivityLog = require('../models/ActivityLog');
const os = require('os');

// @desc    Get system health and performance stats
// @route   GET /api/system/health
// @access  Private (Admin)
const getSystemHealth = async (req, res, next) => {
    try {
        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();
        const osLoad = os.loadavg();
        const totalMem = os.totalmem();
        const freeMem = os.freemem();

        res.status(200).json({
            success: true,
            data: {
                uptime,
                timestamp: new Date(),
                memory: {
                    rss: memoryUsage.rss,
                    heapTotal: memoryUsage.heapTotal,
                    heapUsed: memoryUsage.heapUsed,
                    external: memoryUsage.external,
                    systemTotal: totalMem,
                    systemFree: freeMem
                },
                loadAverage: osLoad,
                platform: process.platform,
                nodeVersion: process.version
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get dashboard aggregated stats
// @route   GET /api/system/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res, next) => {
    try {
        const [
            totalUsers,
            activeUsers,
            totalCourses,
            pendingCourses,
            totalLogs
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ isBlocked: false }),
            Course.countDocuments(),
            Course.countDocuments({ status: 'pending' }),
            ActivityLog.countDocuments()
        ]);

        // Get recent activity
        const recentActivity = await ActivityLog.find()
            .sort({ createdAt: -1 })
            .limit(10)
            .populate('user', 'name email role');

        res.status(200).json({
            success: true,
            data: {
                users: {
                    total: totalUsers,
                    active: activeUsers,
                    blocked: totalUsers - activeUsers
                },
                courses: {
                    total: totalCourses,
                    pending: pendingCourses
                },
                logs: {
                    total: totalLogs
                },
                recentActivity
            }
        });
    } catch (error) {
        next(error);
    }
};

const Analytics = require('../models/Analytics');

// @desc    Get advanced analytics
// @route   GET /api/system/analytics
// @access  Private (Admin)
const getAnalytics = async (req, res, next) => {
    try {
        const { range = '7d' } = req.query; // 7d, 30d, 90d

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        if (range === '30d') startDate.setDate(endDate.getDate() - 30);
        else if (range === '90d') startDate.setDate(endDate.getDate() - 90);
        else startDate.setDate(endDate.getDate() - 7);

        // Get aggregated stats
        const analyticsData = await Analytics.find({
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        // Real-time stats
        const [
            totalUsers,
            newUsersToday,
            activeUsersToday,
            totalCourses,
            totalEnrollments
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ createdAt: { $gte: new Date().setHours(0, 0, 0, 0) } }),
            User.countDocuments({ lastLoginAt: { $gte: new Date().setHours(0, 0, 0, 0) } }),
            Course.countDocuments(),
            Course.aggregate([{ $group: { _id: null, total: { $sum: '$enrollmentCount' } } }])
        ]);

        // Popular courses
        const popularCourses = await Course.find()
            .sort({ enrollmentCount: -1 })
            .limit(5)
            .select('title enrollmentCount rating thumbnail instructor')
            .populate('instructor', 'name');

        res.status(200).json({
            success: true,
            data: {
                overview: {
                    totalUsers,
                    newUsersToday,
                    activeUsersToday,
                    totalCourses,
                    totalEnrollments: totalEnrollments[0]?.total || 0
                },
                chartData: analyticsData,
                popularCourses
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get server metrics (mocked for demo where actual system access is limited)
// @route   GET /api/system/metrics
// @access  Private (Admin)
const getServerMetrics = async (req, res, next) => {
    try {
        // In a real app, use 'check-disk-space' or similar
        const diskSpace = {
            total: 512 * 1024 * 1024 * 1024, // 512 GB
            free: 345 * 1024 * 1024 * 1024,  // 345 GB
            used: 167 * 1024 * 1024 * 1024   // 167 GB
        };

        // Mock DB size (would normally query DB stats)
        const dbSize = {
            total: 1024 * 1024 * 1024, // 1 GB
            used: 45 * 1024 * 1024     // 45 MB
        };

        res.status(200).json({
            success: true,
            data: {
                cpu: os.loadavg(),
                memory: {
                    total: os.totalmem(),
                    free: os.freemem(),
                    used: os.totalmem() - os.freemem()
                },
                disk: diskSpace,
                database: dbSize,
                uptime: process.uptime()
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSystemHealth,
    getDashboardStats,
    getAnalytics,
    getServerMetrics
};
