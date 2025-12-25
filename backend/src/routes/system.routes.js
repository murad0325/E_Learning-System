const express = require('express');
const router = express.Router();
const { getSystemHealth, getDashboardStats, getAnalytics, getServerMetrics } = require('../controllers/systemController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);
router.use(roleCheck('admin'));

router.get('/health', getSystemHealth);
router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/metrics', getServerMetrics);

module.exports = router;
