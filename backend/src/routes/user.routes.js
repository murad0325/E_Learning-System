const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/userController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const upload = require('../config/multer');

router.use(auth);

// Profile
router.put('/profile', upload.single('avatar'), updateProfile);
router.get('/search', searchUsers);

// Admin User Management
router.get('/pending-instructors', roleCheck('admin'), getPendingInstructors);
router.post('/', roleCheck('admin'), createUser);
router.put('/:id', roleCheck('admin'), updateUser);
router.delete('/:id', roleCheck('admin'), deleteUser);
router.get('/:id/activity', roleCheck('admin'), getUserActivity);
router.put('/:id/approve-instructor', roleCheck('admin'), approveInstructor);
router.put('/:id/suspend', roleCheck('admin'), suspendUser);
router.put('/:id/unsuspend', roleCheck('admin'), unsuspendUser);

module.exports = router;
