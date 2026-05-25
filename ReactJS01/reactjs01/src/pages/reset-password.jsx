import React, { useState, useEffect } from 'react';
import { Button, Col, Divider, Form, Input, InputNumber, notification, Row, Steps } from 'antd';
import { verifyOTPPasswordResetApi, resetPasswordApi, sendOTPPasswordResetApi } from '../util/api';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [form] = Form.useForm();
    const [step, setStep] = useState(0); // 0: OTP verification, 1: Reset password
    const [countdown, setCountdown] = useState(0);
    const [email, setEmail] = useState(location.state?.email || '');

    useEffect(() => {
        if (!email) {
            navigate("/forgot-password");
        }
    }, []);

    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);

    const handleVerifyOTP = async (values) => {
        try {
            const { otp } = values;

            const res = await verifyOTPPasswordResetApi(email, otp.toString());

            if (res && res.EC === 0) {
                notification.success({
                    message: "VERIFY OTP",
                    description: "OTP verified! Now set your new password"
                });
                setStep(1); // Move to password reset step
                form.resetFields();
            } else {
                notification.error({
                    message: "VERIFY OTP",
                    description: res?.EM || "Invalid or expired OTP"
                })
            }
        } catch (error) {
            console.log("OTP verification error:", error);
            notification.error({
                message: "VERIFY OTP",
                description: error?.message || "An error occurred"
            })
        }
    };

    const handleResetPassword = async (values) => {
        try {
            const { newPassword, confirmPassword } = values;

            if (newPassword !== confirmPassword) {
                notification.error({
                    message: "RESET PASSWORD",
                    description: "Passwords do not match"
                });
                return;
            }

            const res = await resetPasswordApi(email, newPassword);

            if (res && res.EC === 0) {
                notification.success({
                    message: "RESET PASSWORD",
                    description: "Password reset successfully! Redirecting to login..."
                });

                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                notification.error({
                    message: "RESET PASSWORD",
                    description: res?.EM || "Error resetting password"
                })
            }
        } catch (error) {
            console.log("Reset password error:", error);
            notification.error({
                message: "RESET PASSWORD",
                description: error?.message || "An error occurred"
            })
        }
    };

    const handleResendOTP = async () => {
        try {
            const res = await sendOTPPasswordResetApi(email);

            if (res && res.EC === 0) {
                notification.success({
                    message: "RESEND OTP",
                    description: "OTP sent successfully to your email"
                });
                setCountdown(60);
            } else {
                notification.error({
                    message: "RESEND OTP",
                    description: res?.EM || "Error sending OTP"
                })
            }
        } catch (error) {
            console.log("Resend OTP error:", error);
            notification.error({
                message: "RESEND OTP",
                description: error?.message || "An error occurred"
            })
        }
    };

    return (
        <Row justify={"center"} style={{ marginTop: "30px" }}>
            <Col xs={24} md={16} lg={8}>
                <fieldset style={{
                    padding: "15px",
                    margin: "5px",
                    border: "1px solid #ccc",
                    borderRadius: "5px"
                }}>
                    <legend>Đặt Lại Mật Khẩu</legend>

                    <Steps
                        current={step}
                        items={[
                            { title: 'Xác nhận OTP' },
                            { title: 'Mật khẩu mới' }
                        ]}
                        style={{ marginBottom: "20px" }}
                    />

                    <Form
                        form={form}
                        name="reset-password"
                        onFinish={step === 0 ? handleVerifyOTP : handleResetPassword}
                        autoComplete="off"
                        layout='vertical'
                    >
                        {step === 0 ? (
                            <>
                                <p style={{ textAlign: "center", color: "#666", marginBottom: "20px" }}>
                                    Chúng tôi đã gửi mã OTP đến <strong>{email}</strong>
                                </p>
                                <Form.Item
                                    label="Mã OTP (6 chữ số)"
                                    name="otp"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Vui lòng nhập mã OTP!',
                                        },
                                        {
                                            pattern: /^\d{6}$/,
                                            message: 'Mã OTP phải có 6 chữ số!',
                                        }
                                    ]}
                                >
                                    <InputNumber
                                        placeholder="000000"
                                        maxLength={6}
                                        style={{ width: "100%" }}
                                    />
                                </Form.Item>

                                <Form.Item>
                                    <Button type="primary" htmlType="submit" style={{ width: "100%" }}>
                                        Xác nhận OTP
                                    </Button>
                                </Form.Item>

                                <Divider />

                                <div style={{ textAlign: "center" }}>
                                    <Button
                                        type="link"
                                        onClick={handleResendOTP}
                                        disabled={countdown > 0}
                                        style={{ padding: 0 }}
                                    >
                                        {countdown > 0 ? `Gửi lại OTP (${countdown}s)` : "Gửi lại OTP"}
                                    </Button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Form.Item
                                    label="Mật Khẩu Mới"
                                    name="newPassword"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Vui lòng nhập mật khẩu mới!',
                                        },
                                        {
                                            min: 6,
                                            message: 'Mật khẩu phải có ít nhất 6 ký tự!',
                                        }
                                    ]}
                                >
                                    <Input.Password placeholder="••••••" />
                                </Form.Item>

                                <Form.Item
                                    label="Xác Nhận Mật Khẩu"
                                    name="confirmPassword"
                                    rules={[
                                        {
                                            required: true,
                                            message: 'Vui lòng xác nhận mật khẩu!',
                                        }
                                    ]}
                                >
                                    <Input.Password placeholder="••••••" />
                                </Form.Item>

                                <Form.Item>
                                    <Button type="primary" htmlType="submit" style={{ width: "100%" }}>
                                        Đặt Lại Mật Khẩu
                                    </Button>
                                </Form.Item>
                            </>
                        )}
                    </Form>

                    <Divider />

                    <Link to={"/login"}><ArrowLeftOutlined /> Quay lại đăng nhập</Link>
                </fieldset>
            </Col>
        </Row>
    );
};

export default ResetPasswordPage;

