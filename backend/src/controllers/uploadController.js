const { getFileSizeInMB } = require('../utils/fileHelper');

// @desc    Upload video
// @route   POST /api/upload/video
// @access  Private (Instructor/Admin)
const uploadVideo = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No video file uploaded'
            });
        }

        const fileUrl = `/uploads/videos/${req.file.filename}`;
        const sizeMB = getFileSizeInMB(req.file.size);

        res.status(200).json({
            success: true,
            message: 'Video uploaded successfully',
            data: {
                url: fileUrl,
                filename: req.file.filename,
                size: `${sizeMB} MB`,
                mimetype: req.file.mimetype
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Upload PDF
// @route   POST /api/upload/pdf
// @access  Private (Instructor/Admin)
const uploadPDF = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No PDF file uploaded'
            });
        }

        const fileUrl = `/uploads/pdfs/${req.file.filename}`;
        const sizeMB = getFileSizeInMB(req.file.size);

        res.status(200).json({
            success: true,
            message: 'PDF uploaded successfully',
            data: {
                url: fileUrl,
                filename: req.file.filename,
                size: `${sizeMB} MB`
            }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Upload Image
// @route   POST /api/upload/image
// @access  Private
const uploadImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No image file uploaded'
            });
        }

        const fileUrl = `/uploads/thumbnails/${req.file.filename}`;

        res.status(200).json({
            success: true,
            message: 'Image uploaded successfully',
            data: {
                url: fileUrl,
                filename: req.file.filename
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadVideo,
    uploadPDF,
    uploadImage
};
