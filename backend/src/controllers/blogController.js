const Blog = require('../models/Blog');

// @desc    Get all blogs
// @route   GET /api/blogs
// @access  Public
const getBlogs = async (req, res, next) => {
    try {
        const { category, search, page = 1, limit = 10 } = req.query;

        let query = { status: 'published' };
        if (category && category !== 'All') query.category = category;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { content: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const blogs = await Blog.find(query)
            .populate('author', 'name profile.avatar')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Blog.countDocuments(query);

        res.status(200).json({
            success: true,
            count: blogs.length,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit)
            },
            data: blogs
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get single blog
// @route   GET /api/blogs/:id
// @access  Public
const getBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate('author', 'name profile.avatar bio')
            .populate('comments.user', 'name profile.avatar');

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Increment views
        blog.views += 1;
        await blog.save();

        res.status(200).json({
            success: true,
            data: blog
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Create blog
// @route   POST /api/blogs
// @access  Private (Instructor/Admin)
const createBlog = async (req, res, next) => {
    try {
        console.log('Create Blog Request Body:', req.body);
        console.log('Create Blog Request File:', req.file);

        req.body.author = req.user._id;

        if (req.file) {
            req.body.thumbnail = req.file.path.replace(/\\/g, '/');
        } else {
            // Ensure thumbnail is handled if no file
            if (typeof req.body.thumbnail === 'object') {
                console.log('WARNING: req.body.thumbnail is an object. Resetting to empty string.');
                req.body.thumbnail = '';
            }
        }

        const blog = await Blog.create(req.body);

        res.status(201).json({
            success: true,
            data: blog
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Update blog
// @route   PUT /api/blogs/:id
// @access  Private (Owner/Admin)
const updateBlog = async (req, res, next) => {
    try {
        let blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Check ownership
        // Check ownership
        if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        if (req.file) {
            req.body.thumbnail = req.file.path.replace(/\\/g, '/');
        }

        blog = await Blog.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            data: blog
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete blog
// @route   DELETE /api/blogs/:id
// @access  Private (Owner/Admin)
const deleteBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        // Check ownership
        if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        await blog.remove();

        res.status(200).json({
            success: true,
            data: {}
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Like/Unlike blog
// @route   POST /api/blogs/:id/like
// @access  Private
const likeBlog = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        const likeIndex = blog.likes.indexOf(req.user._id);

        if (likeIndex > -1) {
            // Unlike
            blog.likes.splice(likeIndex, 1);
        } else {
            // Like
            blog.likes.push(req.user._id);
        }

        await blog.save();

        res.status(200).json({
            success: true,
            data: { likes: blog.likes }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Add comment to blog
// @route   POST /api/blogs/:id/comment
// @access  Private
const addComment = async (req, res, next) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: 'Blog not found'
            });
        }

        const newComment = {
            user: req.user._id,
            text: req.body.text,
            createdAt: new Date()
        };

        blog.comments.push(newComment);
        await blog.save();

        // Populate the new comment's user
        await blog.populate('comments.user', 'name profile.avatar');

        res.status(201).json({
            success: true,
            data: { comments: blog.comments }
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Get all blogs for admin
// @route   GET /api/blogs/admin
// @access  Private (Admin/Instructor)
const getAdminBlogs = async (req, res, next) => {
    try {
        const { status, category } = req.query;

        let query = {};
        if (status) query.status = status;
        if (category) query.category = category;

        const blogs = await Blog.find(query)
            .populate('author', 'name email profile.avatar')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: blogs.length,
            data: blogs
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getBlogs,
    getBlog,
    createBlog,
    updateBlog,
    deleteBlog,
    likeBlog,
    addComment,
    getAdminBlogs
};
