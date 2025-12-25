const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');

// Default MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/elearning';
const EXPORT_DIR = path.join(__dirname, '../../db-exports');

// Create export directory if it doesn't exist
if (!fs.existsSync(EXPORT_DIR)) {
    fs.mkdirSync(EXPORT_DIR, { recursive: true });
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
const exportPath = path.join(EXPORT_DIR, `elearning-db-${timestamp}`);

console.log('🗄️  Starting database export...');
console.log(`📍 MongoDB URI: ${MONGODB_URI.replace(/\/\/.*@/, '//<credentials>@')}`);
console.log(`📁 Export path: ${exportPath}\n`);

const command = `mongodump --uri="${MONGODB_URI}" --out="${exportPath}"`;

exec(command, (error, stdout, stderr) => {
    if (error) {
        console.error('❌ Export failed:', error.message);
        console.error('\n💡 Make sure MongoDB tools are installed:');
        console.error('   Windows: Download from https://www.mongodb.com/try/download/database-tools');
        console.error('   Mac: brew install mongodb-database-tools');
        console.error('   Linux: sudo apt-get install mongodb-database-tools\n');
        return;
    }

    if (stderr) {
        console.log('⚠️  Warnings:', stderr);
    }

    console.log('✅ Database export completed successfully!');
    console.log(`📦 Export location: ${exportPath}`);
    console.log('\n📋 To import this database later, use:');
    console.log(`   mongorestore --uri="YOUR_MONGODB_URI" "${exportPath}"`);
    console.log('\n📌 Files included in export:');

    // List exported collections
    const dbName = MONGODB_URI.split('/').pop().split('?')[0];
    const dbPath = path.join(exportPath, dbName);
    if (fs.existsSync(dbPath)) {
        const files = fs.readdirSync(dbPath);
        files.forEach(file => {
            if (file.endsWith('.bson')) {
                const stats = fs.statSync(path.join(dbPath, file));
                const sizeInMB = (stats.size / (1024 * 1024)).toFixed(2);
                console.log(`   - ${file.replace('.bson', '')}: ${sizeInMB} MB`);
            }
        });
    }
});
