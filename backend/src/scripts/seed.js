const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Category = require('../models/Category');
const Course = require('../models/Course');

dotenv.config();

const seedDatabase = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/elearning');
        console.log('Connected to MongoDB...');

        // Clear existing data
        await User.deleteMany({});
        await Category.deleteMany({});
        await Course.deleteMany({});
        console.log('Cleared existing data...');

        // Create Admin User
        const admin = await User.create({
            name: 'System Admin',
            email: 'admin@gmail.com',
            password: 'admin123',
            role: 'admin',
            isVerified: true,
            profile: {
                phone: '1234567890',
                bio: 'System Administrator'
            }
        });
        console.log('Admin user created: admin@gmail.com / admin123 / Phone: 1234567890');

        // Create Instructor
        const instructor = await User.create({
            name: 'John Instructor',
            email: 'instructor@example.com',
            password: 'instructor123',
            role: 'instructor',
            isVerified: true,
            instructorStatus: 'approved',
            profile: {
                phone: '9876543210',
                bio: 'Expert Web Developer with 10 years of experience.'
            }
        });
        console.log('Instructor created: instructor@example.com / instructor123 / Phone: 9876543210');

        // Create Student
        const student = await User.create({
            name: 'Jane Student',
            email: 'student@example.com',
            password: 'student123',
            role: 'student',
            isVerified: true,
            profile: {
                phone: '5555555555',
                bio: 'Enthusiastic learner'
            }
        });
        console.log('Student created: student@example.com / student123 / Phone: 5555555555');

        // Create Categories
        const categories = await Category.insertMany([
            { name: 'Development', slug: 'development', description: 'Software development courses' },
            { name: 'Business', slug: 'business', description: 'Business and entrepreneurship' },
            { name: 'Design', slug: 'design', description: 'Graphic and UI/UX design' },
            { name: 'Marketing', slug: 'marketing', description: 'Digital marketing and SEO' },
            { name: 'Data Science', slug: 'data-science', description: 'Data analysis and machine learning' }
        ]);
        console.log('Categories created...');

        console.log('Database seeded successfully!');
        console.log('\nNOTE: No demo courses created. Instructors can create courses which require admin approval.');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
