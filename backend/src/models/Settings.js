const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
    siteName: { type: String, default: 'E-Learning Platform' },
    siteDescription: { type: String, default: 'Learn anything, anytime, anywhere' },
    contactEmail: { type: String, default: 'support@elearning.com' },
    currency: { type: String, default: 'BDT' },
    currencySymbol: { type: String, default: '৳' },
    paymentMethods: { type: [String], default: ['bkash', 'nagad'] },
    instructorCommission: { type: Number, default: 70, min: 0, max: 100 },
    minCoursePrice: { type: Number, default: 100 },
    maxCoursePrice: { type: Number, default: 50000 },
    requireCourseApproval: { type: Boolean, default: true },
    requireInstructorApproval: { type: Boolean, default: true },
    allowStudentRegistration: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false }
}, { timestamps: true });

// Ensure only one settings document exists
settingsSchema.statics.getSettings = async function () {
    let settings = await this.findOne();
    if (!settings) {
        settings = await this.create({});
    }
    return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);
