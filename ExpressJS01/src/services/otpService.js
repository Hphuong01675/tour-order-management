require("dotenv").config();
const OTP = require("../models/otp");
const { sendOTPEmail } = require("./emailService");

// Hàm generate OTP (6 số)
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

// Hàm gửi OTP
const sendOTP = async (email, type = "registration") => {
    try {
        // Xóa OTP cũ nếu tồn tại
        await OTP.deleteOne({ email, type });

        // Generate OTP
        const otp = generateOTP();

        // Lưu OTP vào database
        const otpDoc = new OTP({
            email,
            otp,
            type,
        });

        await otpDoc.save();

        // Gửi email
        const emailSent = await sendOTPEmail(email, otp, type);

        if (!emailSent) {
            await OTP.deleteOne({ email, type });
            return {
                EC: 1,
                EM: "Error sending email",
            };
        }

        return {
            EC: 0,
            EM: "OTP sent successfully",
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error sending OTP",
        };
    }
};

// Hàm verify OTP
const verifyOTP = async (email, otp, type = "registration") => {
    try {
        const otpDoc = await OTP.findOne({ email, type });

        if (!otpDoc) {
            return {
                EC: 1,
                EM: "OTP not found or expired",
            };
        }

        if (otpDoc.otp !== otp) {
            return {
                EC: 2,
                EM: "Invalid OTP",
            };
        }

        // OTP hợp lệ, xóa từ database
        await OTP.deleteOne({ email, type });

        return {
            EC: 0,
            EM: "OTP verified successfully",
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error verifying OTP",
        };
    }
};

module.exports = {
    sendOTP,
    verifyOTP,
};

