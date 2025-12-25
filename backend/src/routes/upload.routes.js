const express = require('express');
const router = express.Router();
const {
    uploadVideo,
    uploadPDF,
    uploadImage
} = require('../controllers/uploadController');
const auth = require('../middleware/auth');
const upload = require('../config/multer');

router.use(auth);

router.post('/video', upload.single('video'), uploadVideo);
router.post('/pdf', upload.single('pdf'), uploadPDF);
router.post('/image', upload.single('image'), uploadImage);

module.exports = router;
