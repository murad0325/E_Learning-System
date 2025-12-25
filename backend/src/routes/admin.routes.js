const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);
router.use(roleCheck('admin'));

router.get('/users', getAllUsers);
router.put('/users/:id/block', toggleBlockUser);
router.get('/courses/pending', getPendingCourses);
router.put('/courses/:id/approve', approveCourse);
router.put('/courses/:id/archive', archiveCourse);
router.get('/courses', getAllCourses);
router.post('/categories', createCategory);
router.get('/categories', getAllCategories);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);
router.put('/categories/reorder', reorderCategories);
router.get('/logs', getSystemLogs);
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

module.exports = router;
