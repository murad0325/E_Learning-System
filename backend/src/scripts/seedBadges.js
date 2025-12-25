const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Badge = require('../models/Badge');

// Load environment variables
dotenv.config();

const badges = [
    {
        name: 'Course Champion',
        description: 'Completed your first course! Keep it up!',
        icon: 'FiAward',
        criteria: {
            type: 'courses_completed',
            threshold: 1
        },
        points: 50,
        isActive: true
    },
    {
        name: 'Quiz Master',
        description: 'Passed 5 quizzes with flying colors.',
        icon: 'FiCheckCircle',
        criteria: {
            type: 'quizzes_passed',
            threshold: 5
        },
        points: 100,
        isActive: true
    },
    {
        name: 'Critic',
        description: 'Left 3 helpful reviews on courses.',
        icon: 'FiMessageSquare',
        criteria: {
            type: 'reviews_written',
            threshold: 3
        },
        points: 30,
        isActive: true
    },
    {
        name: 'High Flyer',
        description: 'Earned 500 points on the platform.',
        icon: 'FiTrendingUp',
        criteria: {
            type: 'points_earned',
            threshold: 500
        },
        points: 0,
        isActive: true
    }
];

const seedBadges = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/elearning');
        console.log('MongoDB Connected');

        // Clear existing badges (optional, or just upsert)
        // await Badge.deleteMany({}); 

        for (const badge of badges) {
            await Badge.findOneAndUpdate(
                { name: badge.name },
                badge,
                { upsert: true, new: true }
            );
            console.log(`Seeded badge: ${badge.name}`);
        }

        console.log('Badges seeded successfully');
        process.exit();
    } catch (error) {
        console.error('Error seeding badges:', error);
        process.exit(1);
    }
};

seedBadges();
