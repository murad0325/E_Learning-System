const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const {
    summarizeContent,
    generateQuiz,
    getRecommendations
} = require('../controllers/aiController');

// All routes require authentication
router.use(auth);

// Summarize content - accessible by all authenticated users
router.post('/summarize', summarizeContent);

// Generate quiz - accessible by instructors and admins
router.post('/generate-quiz', roleCheck('instructor', 'admin'), generateQuiz);

// Get recommendations - accessible by students
router.get('/recommendations', getRecommendations);

module.exports = router;
