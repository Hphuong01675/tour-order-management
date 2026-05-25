require("dotenv").config();
const nodemailer = require("nodemailer");

// Cấu hình transporter
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD,
    },
});

// Hàm gửi email OTP
const sendOTPEmail = async (email, otp, type = "registration") => {
    try {
        let subject = "";
        let htmlContent = "";

        if (type === "registration") {
            subject = "Xác nhận đăng ký tài khoản - Mã OTP";
            htmlContent = `
                <h2>Xác nhận đăng ký tài khoản</h2>
                <p>Mã OTP của bạn là:</p>
                <h1 style="color: #007bff; letter-spacing: 2px;">${otp}</h1>
                <p>Mã này sẽ hết hạn trong 5 phút.</p>
                <p style="color: #999; font-size: 12px;">Nếu bạn không yêu cầu mã này, vui lòng bỏ qua thông báo này.</p>
            `;
        } else if (type === "password_reset") {
            subject = "Đặt lại mật khẩu - Mã OTP";
            htmlContent = `
                <h2>Đặt lại mật khẩu</h2>
                <p>Mã OTP để đặt lại mật khẩu là:</p>
                <h1 style="color: #007bff; letter-spacing: 2px;">${otp}</h1>
                <p>Mã này sẽ hết hạn trong 5 phút.</p>
                <p style="color: #999; font-size: 12px;">Nếu bạn không yêu cầu mã này, vui lòng bỏ qua thông báo này.</p>
            `;
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: subject,
            html: htmlContent,
        };

        const result = await transporter.sendMail(mailOptions);
        console.log("Email sent successfully:", result.response);
        return true;
    } catch (error) {
        console.log("Error sending email:", error);
        return false;
    }
};

module.exports = {
    sendOTPEmail,
};

