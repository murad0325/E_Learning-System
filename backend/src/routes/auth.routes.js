const express = require('express');
const router = express.Router();
const {
    register,
    login,
    refreshAccessToken,
    getCurrentUser,
    verifyIdentity,
    forgotPassword,
    resetPassword,
    logout
} = require('../controllers/authController');
const auth = require('../middleware/auth');
const { validate, registerRules, loginRules } = require('../middleware/validation');

router.post('/register', validate(registerRules), register);
router.post('/login', validate(loginRules), login);
router.post('/refresh', refreshAccessToken);
router.get('/me', auth, getCurrentUser);
router.post('/verify-identity', verifyIdentity);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', auth, logout);

module.exports = router;
