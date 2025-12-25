const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { v4: uuidv4 } = require('uuid');

exports.issueCertificate = async (req, res, next) => {
    try {
        const { courseId } = req.body;
        const userId = req.user._id;

        // 1. Verify Enrollment and Progress
        const enrollment = await Enrollment.findOne({
            course: courseId,
            student: userId
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: 'No enrollment found for this course'
            });
        }

        if (enrollment.progress < 100 && !enrollment.completed) {
            return res.status(400).json({
                success: false,
                message: 'Course not completed yet'
            });
        }

        // 2. Check if already issued
        let certificate = await Certificate.findOne({
            course: courseId,
            user: userId
        });

        if (certificate) {
            return res.status(200).json({
                success: true,
                message: 'Certificate already issued',
                data: certificate
            });
        }

        // 3. Issue new certificate
        const certificateId = `CERT-${uuidv4().substring(0, 8).toUpperCase()}-${Date.now().toString().substring(8)}`;

        certificate = await Certificate.create({
            user: userId,
            course: courseId,
            certificateId,
            completionDate: enrollment.completedAt || Date.now()
        });

        res.status(201).json({
            success: true,
            message: 'Certificate issued successfully',
            data: certificate
        });

    } catch (error) {
        next(error);
    }
};

exports.getCertificate = async (req, res, next) => {
    try {
        const { courseId } = req.params;
        const userId = req.user._id;

        const certificate = await Certificate.findOne({
            course: courseId,
            user: userId
        })
            .populate({
                path: 'course',
                select: 'title instructor',
                populate: {
                    path: 'instructor',
                    select: 'name email'
                }
            })
            .populate('user', 'name');

        if (!certificate) {
            return res.status(404).json({
                success: false,
                message: 'Certificate not found'
            });
        }

        res.status(200).json({
            success: true,
            data: certificate
        });

    } catch (error) {
        next(error);
    }
};
