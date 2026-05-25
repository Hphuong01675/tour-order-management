import React, { useState, useEffect } from 'react';
import { Button, Col, Divider, Form, Input, notification, Row, InputNumber } from 'antd';
import { verifyOTPRegistrationApi, sendOTPRegistrationApi } from '../util/api';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

const VerifyOTPPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [countdown, setCountdown] = useState(0);
    const [form] = Form.useForm();

    // Lấy email từ state được truyền từ register page
    const email = location.state?.email;

    useEffect(() => {
        if (!email) {
            navigate("/register");
        }
    }, [email, navigate]);

    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);

    const onFinish = async (values) => {
        try {
            const { otp } = values;

            const res = await verifyOTPRegistrationApi(email, otp.toString());

            if (res && res.EC === 0) {
                notification.success({
                    message: "VERIFY OTP",
                    description: "OTP verified successfully! Redirecting to register..."
                });

                // Chuyển hướng trở lại trang đăng ký với thông tin đã xác nhận
                setTimeout(() => {
                    navigate("/register", { state: { verifiedEmail: email } });
                }, 1500);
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

    const handleResendOTP = async () => {
        try {
            const res = await sendOTPRegistrationApi(email);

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
                    <legend>Xác nhận OTP</legend>
                    <p style={{ textAlign: "center", color: "#666", marginBottom: "20px" }}>
                        Chúng tôi đã gửi mã OTP đến <strong>{email}</strong>
                    </p>
                    <Form
                        form={form}
                        name="otp-form"
                        onFinish={onFinish}
                        autoComplete="off"
                        layout='vertical'
                    >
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
                    </Form>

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

                    <Divider />

                    <Link to={"/register"}><ArrowLeftOutlined /> Quay lại đăng ký</Link>
                </fieldset>
            </Col>
        </Row>
    );
};

export default VerifyOTPPage;

