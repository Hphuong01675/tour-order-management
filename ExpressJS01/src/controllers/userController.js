const { createUserService, loginService, getUserService, getCurrentUserService, resetPasswordService } = require("../services/userService");
const { sendOTP, verifyOTP } = require("../services/otpService");

const createUser = async (req, res) => {
    const { name, email, password } = req.body;
    const data = await createUserService(name, email, password);
    return res.status(200).json(data)
}

const handleLogin = async (req, res) => {
    const { email, password } = req.body;
    const data = await loginService(email, password);
    return res.status(200).json(data)
}

const getUser = async (req, res) => {
    const data = await getCurrentUserService(req.user.email);
    return res.status(200).json(data)
}

const getAccount = async (req, res) => {
    return res.status(200).json({
        EC: 0,
        data: req.user
    })
}

// Send OTP for registration
const sendOTPRegistration = async (req, res) => {
    const { email } = req.body;
    const data = await sendOTP(email, "registration");
    return res.status(200).json(data)
}

// Verify OTP for registration
const verifyOTPRegistration = async (req, res) => {
    const { email, otp } = req.body;
    const data = await verifyOTP(email, otp, "registration");
    return res.status(200).json(data)
}

// Send OTP for password reset
const sendOTPPasswordReset = async (req, res) => {
    const { email } = req.body;
    const data = await sendOTP(email, "password_reset");
    return res.status(200).json(data)
}

// Verify OTP for password reset
const verifyOTPPasswordReset = async (req, res) => {
    const { email, otp } = req.body;
    const data = await verifyOTP(email, otp, "password_reset");
    return res.status(200).json(data)
}

// Reset password
const resetPassword = async (req, res) => {
    const { email, newPassword } = req.body;
    const data = await resetPasswordService(email, newPassword);
    return res.status(200).json(data)
}

module.exports = {
    createUser, handleLogin, getUser, getAccount,
    sendOTPRegistration, verifyOTPRegistration,
    sendOTPPasswordReset, verifyOTPPasswordReset,
    resetPassword
}