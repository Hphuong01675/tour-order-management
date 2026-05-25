const mongoose = require('mongoose');

const otpSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
        },
        otp: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ['registration', 'password_reset'],
            default: 'registration',
        },
        createdAt: {
            type: Date,
            default: Date.now,
            expires: 300, // Auto delete after 5 minutes
        },
    },
    { timestamps: false }
);

const OTP = mongoose.model('OTP', otpSchema);
module.exports = OTP;

