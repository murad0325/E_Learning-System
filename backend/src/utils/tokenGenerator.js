const crypto = require('crypto');

// Generate random token
const generateToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Hash token
const hashToken = (token) => {
    return crypto.createHash('sha256').update(token).digest('hex');
};

module.exports = {
    generateToken,
    hashToken
};
