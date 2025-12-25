const path = require('path');
const fs = require('fs').promises;

// Validate file type
const validateFileType = (filename, allowedTypes) => {
    const ext = path.extname(filename).toLowerCase().substring(1);
    return allowedTypes.includes(ext);
};

// Get file size in MB
const getFileSizeInMB = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2);
};

// Delete file
const deleteFile = async (filePath) => {
    try {
        await fs.unlink(filePath);
        return true;
    } catch (error) {
        console.error('Error deleting file:', error);
        return false;
    }
};

// Sanitize filename
const sanitizeFilename = (filename) => {
    return filename.replace(/[^a-zA-Z0-9.-]/g, '_');
};

module.exports = {
    validateFileType,
    getFileSizeInMB,
    deleteFile,
    sanitizeFilename
};
