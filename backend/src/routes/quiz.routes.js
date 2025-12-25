const express = require('express');
const router = express.Router();
const {
    createQuiz,
    getCourseQuizzes,
    submitQuiz,
    getQuizResults
} = require('../controllers/quizController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validators = require('../middleware/validator');

router.use(auth);

router.post('/', roleCheck('instructor'), validators.createQuiz, createQuiz);
router.get('/course/:courseId', getCourseQuizzes);
router.post('/:id/submit', roleCheck('student'), validators.validateId, submitQuiz);
router.get('/:id/results', roleCheck('student'), validators.validateId, getQuizResults);

module.exports = router;
