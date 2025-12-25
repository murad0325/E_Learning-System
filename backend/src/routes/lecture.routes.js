const express = require('express');
const router = express.Router();
const {
    getCourseLectures,
    createLecture,
    updateLecture,
    deleteLecture,
    bulkCreateLectures
} = require('../controllers/lectureController');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const validators = require('../middleware/validator');

router.use(auth);

const upload = require('../config/multer');

router.get('/course/:courseId', getCourseLectures);
router.post('/bulk/:courseId', roleCheck('instructor'), upload.array('files'), bulkCreateLectures);
router.post('/', roleCheck('instructor'), upload.single('file'), validators.createLecture, createLecture);
router.put('/:id', roleCheck('instructor', 'admin'), upload.single('file'), validators.validateId, updateLecture);
router.delete('/:id', roleCheck('instructor', 'admin'), validators.validateId, deleteLecture);

module.exports = router;
