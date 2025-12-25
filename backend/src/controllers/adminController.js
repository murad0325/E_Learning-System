const User = require('../models/User');
const Course = require('../models/Course');
const Category = require('../models/Category');
const ActivityLog = require('../models/ActivityLog');
const Settings = require('../models/Settings');

// @desc    Get system settings
// @route   GET /api/admin/settings
// @access  Private (Admin)
const getSettings = async (req, res, next) => {
    try {
        const settings = await Settings.getSettings();
        res.status(200).json({
            success: true,
            data: settings
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update system settings
// @route   PUT /api/admin/settings
// @access  Private (Admin)
const updateSettings = async (req, res, next) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create(req.body);
        } else {
            Object.assign(settings, req.body);
            await settings.save();
        }

        res.status(200).json({
            success: true,
            data: settings
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Admin)
const getAllUsers = async (req, res, next) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: users.length,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Block/Unblock user
// @route   PUT /api/admin/users/:id/block
// @access  Private (Admin)
const toggleBlockUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Cannot block admin
        if (user.role === 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Cannot block admin users'
            });
        }

        user.isBlocked = !user.isBlocked;
        await user.save();

        await ActivityLog.create({
            user: req.user._id,
            action: user.isBlocked ? 'USER_BLOCKED' : 'USER_UNBLOCKED',
            resource: 'user',
            resourceId: user._id,
            details: `User ${user.name} was ${user.isBlocked ? 'blocked' : 'unblocked'}`
        });

        res.status(200).json({
            success: true,
            data: { isBlocked: user.isBlocked }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Approve/Reject course
// @route   PUT /api/admin/courses/:id/approve
// @access  Private (Admin)
const approveCourse = async (req, res, next) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        course.status = status;
        await course.save();

        await ActivityLog.create({
            user: req.user._id,
            action: `COURSE_${status.toUpperCase()}`,
            resource: 'course',
            resourceId: course._id,
            details: `Course ${course.title} was ${status}`
        });

        res.status(200).json({
            success: true,
            data: { status: course.status }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Manage categories
// @route   POST /api/admin/categories
// @access  Private (Admin)
const createCategory = async (req, res, next) => {
    try {
        const category = await Category.create(req.body);

        res.status(201).json({
            success: true,
            data: category
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get system logs
// @route   GET /api/admin/logs
// @access  Private (Admin)
const getSystemLogs = async (req, res, next) => {
    try {
        const logs = await ActivityLog.find()
            .populate('user', 'name email role')
            .sort({ createdAt: -1 })
            .limit(100);

        res.status(200).json({
            success: true,
            count: logs.length,
            data: logs
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get pending courses
// @route   GET /api/admin/courses/pending
// @access  Private (Admin)
const getPendingCourses = async (req, res, next) => {
    try {
        const courses = await Course.find({ status: 'pending' })
            .populate('instructor', 'name email')
            .populate('category', 'name')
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

// @desc    Get all courses (Admin)
// @route   GET /api/admin/courses
// @access  Private (Admin)
const getAllCourses = async (req, res, next) => {
    try {
        const courses = await Course.find()
            .populate('instructor', 'name email')
            .populate('category', 'name')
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

// @desc    Archive course
// @route   PUT /api/admin/courses/:id/archive
// @access  Private (Admin)
const archiveCourse = async (req, res, next) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                success: false,
                message: 'Course not found'
            });
        }

        course.status = 'archived';
        await course.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'COURSE_ARCHIVED',
            resource: 'course',
            resourceId: course._id,
            details: `Course ${course.title} was archived`
        });

        res.status(200).json({
            success: true,
            data: { status: course.status }
        });
    } catch (error) {
        next(error);
    }
};



// @desc    Get all categories with subcategories
// @route   GET /api/admin/categories/all
// @access  Private (Admin)
const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find()
            .populate('parentCategory', 'name')
            .sort({ order: 1, name: 1 });

        // Organize into tree structure
        const tree = categories
            .filter(cat => !cat.parentCategory)
            .map(parent => ({
                ...parent.toObject(),
                subcategories: categories.filter(cat =>
                    cat.parentCategory && cat.parentCategory._id.toString() === parent._id.toString()
                )
            }));

        res.status(200).json({
            success: true,
            count: categories.length,
            data: tree
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update category
// @route   PUT /api/admin/categories/:id
// @access  Private (Admin)
const updateCategory = async (req, res, next) => {
    try {
        const { name, description, icon, parentCategory, order, isActive } = req.body;

        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        if (name) category.name = name;
        if (description !== undefined) category.description = description;
        if (icon !== undefined) category.icon = icon;
        if (parentCategory !== undefined) category.parentCategory = parentCategory;
        if (order !== undefined) category.order = order;
        if (isActive !== undefined) category.isActive = isActive;

        await category.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'CATEGORY_UPDATED',
            resource: 'category',
            resourceId: category._id,
            details: `Category "${category.name}" updated`
        });

        res.status(200).json({
            success: true,
            data: category
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete category
// @route   DELETE /api/admin/categories/:id
// @access  Private (Admin)
const deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                success: false,
                message: 'Category not found'
            });
        }

        // Check if category has courses
        const courseCount = await Course.countDocuments({ category: category._id });

        if (courseCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category with ${courseCount} associated courses`
            });
        }

        // Check if category has subcategories
        const subcategoryCount = await Category.countDocuments({ parentCategory: category._id });

        if (subcategoryCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete category with ${subcategoryCount} subcategories`
            });
        }

        await category.deleteOne();

        await ActivityLog.create({
            user: req.user._id,
            action: 'CATEGORY_DELETED',
            resource: 'category',
            resourceId: category._id,
            details: `Category "${category.name}" deleted`
        });

        res.status(200).json({
            success: true,
            message: 'Category deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Reorder categories
// @route   PUT /api/admin/categories/reorder
// @access  Private (Admin)
const reorderCategories = async (req, res, next) => {
    try {
        const { categoryOrders } = req.body; // Array of { id, order }

        if (!Array.isArray(categoryOrders)) {
            return res.status(400).json({
                success: false,
                message: 'categoryOrders must be an array'
            });
        }

        // Update orders in bulk
        const updatePromises = categoryOrders.map(({ id, order }) =>
            Category.findByIdAndUpdate(id, { order })
        );

        await Promise.all(updatePromises);

        await ActivityLog.create({
            user: req.user._id,
            action: 'CATEGORIES_REORDERED',
            resource: 'category',
            details: `${categoryOrders.length} categories reordered`
        });

        res.status(200).json({
            success: true,
            message: 'Categories reordered successfully'
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllUsers,
    toggleBlockUser,
    approveCourse,
    createCategory,
    getSystemLogs,
    getPendingCourses,
    getAllCourses,
    archiveCourse,
    getAllCategories,
    updateCategory,
    deleteCategory,
    reorderCategories,
    getSettings,
    updateSettings
};
