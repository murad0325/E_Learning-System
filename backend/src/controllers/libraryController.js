const LibraryResource = require('../models/LibraryResource');
const ActivityLog = require('../models/ActivityLog');
const path = require('path');

// @desc    Get all resources
// @route   GET /api/library
// @access  Public
const getResources = async (req, res, next) => {
    try {
        const { category, search, type, page = 1, limit = 12 } = req.query;

        let query = {};

        // If user is not logged in, only show public resources
        if (!req.user) {
            query.isPublic = true;
        }

        if (category && category !== 'all') query.category = category;
        if (type && type !== '') query.fileType = type;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const skip = (Number(page) - 1) * Number(limit);
        const total = await LibraryResource.countDocuments(query);

        const resources = await LibraryResource.find(query)
            .populate('uploadedBy', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit));

        res.status(200).json({
            success: true,
            count: resources.length,
            total,
            page: Number(page),
            pages: Math.ceil(total / Number(limit)),
            data: resources
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all resources (Admin - includes private)
// @route   GET /api/library/admin
// @access  Private (Admin)
const getAllResources = async (req, res, next) => {
    try {
        const { category, search, type } = req.query;

        let query = {};

        if (category && category !== 'all') query.category = category;
        if (type && type !== '') query.fileType = type;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } }
            ];
        }

        const resources = await LibraryResource.find(query)
            .populate('uploadedBy', 'name email')
            .sort({ createdAt: -1 });

        // Get stats
        const stats = {
            total: resources.length,
            totalDownloads: resources.reduce((acc, r) => acc + r.downloads, 0),
            byType: {}
        };

        resources.forEach(r => {
            stats.byType[r.fileType] = (stats.byType[r.fileType] || 0) + 1;
        });

        res.status(200).json({
            success: true,
            count: resources.length,
            stats,
            data: resources
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get unique categories
// @route   GET /api/library/categories
// @access  Public
const getCategories = async (req, res, next) => {
    try {
        const categories = await LibraryResource.distinct('category');
        res.status(200).json({
            success: true,
            data: categories.filter(c => c) // Remove null/empty
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add resource
// @route   POST /api/library
// @access  Private (Admin/Instructor)
const addResource = async (req, res, next) => {
    try {
        req.body.uploadedBy = req.user._id;

        const resource = await LibraryResource.create(req.body);

        await ActivityLog.create({
            user: req.user._id,
            action: 'RESOURCE_ADDED',
            resource: 'library',
            resourceId: resource._id,
            details: `Resource added: ${resource.title}`
        });

        res.status(201).json({
            success: true,
            data: resource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Upload and create resource
// @route   POST /api/library/upload
// @access  Private (Admin/Instructor)
const uploadResource = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const { title, description, category, tags, isPublic } = req.body;

        // Determine file type from extension
        const ext = path.extname(req.file.originalname).toLowerCase().slice(1);
        let fileType = 'other';
        if (['pdf'].includes(ext)) fileType = 'pdf';
        else if (['doc', 'docx'].includes(ext)) fileType = 'doc';
        else if (['ppt', 'pptx'].includes(ext)) fileType = 'ppt';
        else if (['mp4', 'webm', 'mov', 'avi'].includes(ext)) fileType = 'video';
        else if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) fileType = 'image';

        const fileUrl = `/uploads/library/${req.file.filename}`;

        const resource = await LibraryResource.create({
            title: title || req.file.originalname,
            description: description || '',
            fileUrl,
            fileType,
            fileSize: req.file.size,
            category: category || 'General',
            tags: tags ? tags.split(',').map(t => t.trim()) : [],
            isPublic: isPublic === 'true' || isPublic === true,
            uploadedBy: req.user._id
        });

        await ActivityLog.create({
            user: req.user._id,
            action: 'RESOURCE_UPLOADED',
            resource: 'library',
            resourceId: resource._id,
            details: `Resource uploaded: ${resource.title}`
        });

        res.status(201).json({
            success: true,
            data: resource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update resource
// @route   PUT /api/library/:id
// @access  Private (Admin/Uploader)
const updateResource = async (req, res, next) => {
    try {
        let resource = await LibraryResource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        // Only admin or uploader can update
        if (req.user.role !== 'admin' && resource.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const { title, description, category, tags, isPublic } = req.body;

        resource = await LibraryResource.findByIdAndUpdate(
            req.params.id,
            {
                title: title || resource.title,
                description: description !== undefined ? description : resource.description,
                category: category || resource.category,
                tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : resource.tags,
                isPublic: isPublic !== undefined ? isPublic : resource.isPublic
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            data: resource
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete resource
// @route   DELETE /api/library/:id
// @access  Private (Admin)
const deleteResource = async (req, res, next) => {
    try {
        const resource = await LibraryResource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }

        // Only admin or uploader can delete
        if (req.user.role !== 'admin' && resource.uploadedBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        await LibraryResource.findByIdAndDelete(req.params.id);

        await ActivityLog.create({
            user: req.user._id,
            action: 'RESOURCE_DELETED',
            resource: 'library',
            resourceId: req.params.id,
            details: `Resource deleted: ${resource.title}`
        });

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Download resource (track downloads)
// @route   GET /api/library/:id/download
// @access  Private
const downloadResource = async (req, res, next) => {
    try {
        const resource = await LibraryResource.findById(req.params.id);

        if (!resource) {
            return res.status(404).json({
                success: false,
                message: 'Resource not found'
            });
        }



        // Increment download count
        resource.downloads += 1;
        await resource.save();

        res.status(200).json({
            success: true,
            downloadUrl: resource.fileUrl
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getResources,
    getAllResources,
    getCategories,
    addResource,
    uploadResource,
    updateResource,
    deleteResource,
    downloadResource
};

