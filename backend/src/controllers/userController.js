const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');

// @desc    Search users (public/protected)
// @route   GET /api/users/search
// @access  Private
const searchUsers = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ success: false, message: 'Query required' });
        }

        const users = await User.find({
            name: { $regex: q, $options: 'i' },
            _id: { $ne: req.user.id } // Exclude self
        })
            .select('name email role profile.avatar')
            .limit(10);

        res.status(200).json({
            success: true,
            data: users
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
    try {
        const { name, bio, phone, address } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        // Update fields
        if (name) user.name = name;
        if (bio) user.profile.bio = bio;
        if (phone) user.profile.phone = phone;
        if (address) user.profile.address = address;

        // Handle avatar upload
        if (req.file) {
            user.profile.avatar = req.file.path.replace(/\\/g, '/');
        }

        await user.save();

        // Log activity
        await ActivityLog.create({
            user: user._id,
            action: 'PROFILE_UPDATED',
            resource: 'user',
            resourceId: user._id,
            details: 'User updated their profile'
        });

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    profile: user.profile
                }
            }
        });
    } catch (error) {
        next(error);
    }
};



// @desc    Create new user (Admin)
// @route   POST /api/users
// @access  Private (Admin)
const createUser = async (req, res, next) => {
    try {
        const { name, email, password, role, bio } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists'
            });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: role || 'student',
            isVerified: true,
            profile: {
                bio: bio || ''
            }
        });

        await ActivityLog.create({
            user: req.user._id,
            action: 'USER_CREATED',
            resource: 'user',
            resourceId: user._id,
            details: `Created user: ${user.email} (${user.role})`
        });

        res.status(201).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update user (Admin)
// @route   PUT /api/users/:id
// @access  Private (Admin)
const updateUser = async (req, res, next) => {
    try {
        const { name, email, role, isBlocked } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (name) user.name = name;
        if (email) user.email = email;
        if (role) user.role = role;
        if (typeof isBlocked === 'boolean') user.isBlocked = isBlocked;

        await user.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'USER_UPDATED',
            resource: 'user',
            resourceId: user._id,
            details: `Updated user: ${user.email}`
        });

        res.status(200).json({
            success: true,
            data: user
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete user (Admin)
// @route   DELETE /api/users/:id
// @access  Private (Admin)
const deleteUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        await user.deleteOne();

        await ActivityLog.create({
            user: req.user._id,
            action: 'USER_DELETED',
            resource: 'user',
            resourceId: req.params.id,
            details: `Deleted user: ${user.email}`
        });

        res.status(200).json({
            success: true,
            message: 'User deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get user activity logs
// @route   GET /api/users/:id/activity
// @access  Private (Admin)
const getUserActivity = async (req, res, next) => {
    try {
        const logs = await ActivityLog.find({ user: req.params.id })
            .sort({ createdAt: -1 })
            .limit(50);

        res.status(200).json({
            success: true,
            count: logs.length,
            data: logs
        });
    } catch (error) {
        next(error);
    }
};



// @desc    Approve instructor registration
// @route   PUT /api/users/:id/approve-instructor
// @access  Private (Admin)
const approveInstructor = async (req, res, next) => {
    try {
        const { status } = req.body; // 'approved' or 'rejected'

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be "approved" or "rejected"'
            });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role !== 'instructor') {
            return res.status(400).json({
                success: false,
                message: 'User is not an instructor'
            });
        }

        user.instructorStatus = status;
        await user.save();

        await ActivityLog.create({
            user: req.user._id,
            action: `INSTRUCTOR_${status.toUpperCase()}`,
            resource: 'user',
            resourceId: user._id,
            details: `Instructor ${user.name} was ${status}`
        });

        res.status(200).json({
            success: true,
            message: `Instructor ${status} successfully`,
            data: {
                instructorStatus: user.instructorStatus
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Suspend user account
// @route   PUT /api/users/:id/suspend
// @access  Private (Admin)
const suspendUser = async (req, res, next) => {
    try {
        const { reason, duration } = req.body; // duration in days

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role === 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Cannot suspend admin users'
            });
        }

        user.isBlocked = true;
        user.suspensionReason = reason || 'No reason provided';

        if (duration) {
            const suspendedUntil = new Date();
            suspendedUntil.setDate(suspendedUntil.getDate() + parseInt(duration));
            user.suspendedUntil = suspendedUntil;
        }

        await user.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'USER_SUSPENDED',
            resource: 'user',
            resourceId: user._id,
            details: `User ${user.name} suspended. Reason: ${user.suspensionReason}`
        });

        res.status(200).json({
            success: true,
            message: 'User suspended successfully',
            data: {
                isBlocked: user.isBlocked,
                suspensionReason: user.suspensionReason,
                suspendedUntil: user.suspendedUntil
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Unsuspend user account
// @route   PUT /api/users/:id/unsuspend
// @access  Private (Admin)
const unsuspendUser = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        user.isBlocked = false;
        user.suspensionReason = '';
        user.suspendedUntil = null;

        await user.save();

        await ActivityLog.create({
            user: req.user._id,
            action: 'USER_UNSUSPENDED',
            resource: 'user',
            resourceId: user._id,
            details: `User ${user.name} unsuspended`
        });

        res.status(200).json({
            success: true,
            message: 'User unsuspended successfully',
            data: {
                isBlocked: user.isBlocked
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get pending instructors
// @route   GET /api/users/pending-instructors
// @access  Private (Admin)
const getPendingInstructors = async (req, res, next) => {
    try {
        const instructors = await User.find({
            role: 'instructor',
            instructorStatus: 'pending'
        }).select('-password').sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: instructors.length,
            data: instructors
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    updateProfile,
    createUser,
    updateUser,
    deleteUser,
    getUserActivity,
    approveInstructor,
    suspendUser,
    unsuspendUser,
    getPendingInstructors,
    searchUsers
};
