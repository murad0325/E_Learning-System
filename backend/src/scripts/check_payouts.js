const mongoose = require('mongoose');
const dotenv = require('dotenv');
const PayoutRequest = require('../models/PayoutRequest');
const User = require('../models/User');

dotenv.config({ path: '../../.env' });

const checkPayouts = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/elearning');
        console.log('✅ Connected to MongoDB');

        console.log('\n--- 🔍 Checking Payout Requests ---');
        const payouts = await PayoutRequest.find().populate('instructor', 'name email');

        if (payouts.length === 0) {
            console.log('No payout requests found.');
        } else {
            payouts.forEach((p, i) => {
                console.log(`\n📄 Request #${i + 1}:`);
                console.log(`   - ID: ${p._id}`);
                console.log(`   - Instructor: ${p.instructor?.name} (${p.instructor?.email})`);
                console.log(`   - Amount: ৳${p.amount}`);
                console.log(`   - Status: ${p.status}`);
                console.log(`   - Transaction ID: ${p.transactionId || 'N/A'}`);
                console.log(`   - Created At: ${p.createdAt}`);
                console.log(`   - Processed At: ${p.processedAt || 'Pending'}`);
            });
        }

        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkPayouts();
