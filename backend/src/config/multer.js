const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create upload directories if they don't exist
const uploadDirs = ['videos', 'pdfs', 'thumbnails', 'resources', 'library'];
uploadDirs.forEach(dir => {
    const dirPath = path.join(__dirname, '../../uploads', dir);
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
});

// Storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        let uploadPath = 'uploads/';

        if (file.fieldname === 'video') {
            uploadPath += 'videos/';
        } else if (file.fieldname === 'pdf') {
            uploadPath += 'pdfs/';
        } else if (file.fieldname === 'thumbnail' || file.fieldname === 'image') {
            uploadPath += 'thumbnails/';
        } else if (file.fieldname === 'libraryFile') {
            uploadPath += 'library/';
        } else {
            uploadPath += 'resources/';
        }

        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedVideoTypes = /mp4|avi|mov|wmv|flv/;
    const allowedPdfTypes = /pdf/;
    const allowedImageTypes = /jpeg|jpg|png|gif|webp/;

    const extname = path.extname(file.originalname).toLowerCase();
    const ext = extname.substring(1);

    if (file.fieldname === 'video') {
        if (allowedVideoTypes.test(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only video files are allowed (mp4, avi, mov, wmv, flv)'));
        }
    } else if (file.fieldname === 'pdf') {
        if (allowedPdfTypes.test(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed'));
        }
    } else if (file.fieldname === 'thumbnail' || file.fieldname === 'image') {
        if (allowedImageTypes.test(ext)) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
        }
    } else {
        cb(null, true);
    }
};

// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: process.env.MAX_FILE_SIZE_VIDEO || 524288000 // 500MB default
    }
});

module.exports = upload;
