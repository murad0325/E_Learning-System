const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');

// Import routes
const authRoutes = require('./routes/auth.routes');
const courseRoutes = require('./routes/course.routes');
const lectureRoutes = require('./routes/lecture.routes');
const enrollmentRoutes = require('./routes/enrollment.routes');
const quizRoutes = require('./routes/quiz.routes');
const libraryRoutes = require('./routes/library.routes');
const blogRoutes = require('./routes/blog.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/user.routes');
const uploadRoutes = require('./routes/upload.routes');
const gamificationRoutes = require('./routes/gamification.routes');

const app = express();

const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

// Middleware
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" }
})); // Security headers
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:5174',
        process.env.FRONTEND_URL
    ].filter(Boolean),
    credentials: true
}));

app.use(morgan('dev')); // Logging
app.use(express.json()); // Parse JSON bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Rate limiting
app.use('/api', rateLimiter);

// Serve static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Root route
app.get('/', (req, res) => {
    res.send('E-Learning API is running');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lectures', lectureRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/analytics', require('./routes/analytics.routes'));
app.use('/api/payments', require('./routes/payment.routes'));
app.use('/api/drip', require('./routes/dripContent.routes'));
app.use('/api/system', require('./routes/system.routes')); // Added for Analytics Dashboard
app.use('/api/content', require('./routes/content.routes')); // Added for Content Review
app.use('/api/payouts', require('./routes/payout.routes')); // Instructor Payout Requests
app.use('/api/chat', require('./routes/chat.routes')); // Real-time Chat History
app.use('/api/certificate', require('./routes/certificate.routes')); // Certificate System


// Error handling middleware
app.use(errorHandler);

module.exports = app;
