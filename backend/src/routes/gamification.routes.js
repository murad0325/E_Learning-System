const express = require('express');
const {
    getMyProfile,
    getLeaderboard,
    getAllBadges,
    createBadge
} = require('../controllers/gamificationController');

const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

const router = express.Router();

router.use(auth);

router.get('/my-profile', getMyProfile);
router.get('/leaderboard', getLeaderboard);
router.get('/badges', getAllBadges);

router.post('/badges', roleCheck(['admin']), createBadge);

module.exports = router;
