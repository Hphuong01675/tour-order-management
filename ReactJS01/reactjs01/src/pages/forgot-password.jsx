import React, { useState } from 'react';
import { Button, Col, Divider, Form, Input, notification, Row } from 'antd';
import { sendOTPPasswordResetApi } from '../util/api';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

const ForgotPasswordPage = () => {
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        try {
            setLoading(true);
            const { email } = values;

            const res = await sendOTPPasswordResetApi(email);

            if (res && res.EC === 0) {
                notification.success({
                    message: "SEND OTP",
                    description: "OTP sent successfully to your email"
                });

                // Chuyển hướng đến trang reset password
                navigate("/reset-password", { state: { email } });
            } else {
                notification.error({
                    message: "SEND OTP",
                    description: res?.EM || "Error sending OTP"
                })
            }
        } catch (error) {
            console.log("Forgot password error:", error);
            notification.error({
                message: "SEND OTP",
                description: error?.message || "An error occurred"
            })
        } finally {
            setLoading(false);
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
                    <legend>Quên Mật Khẩu</legend>
                    <p style={{ textAlign: "center", color: "#666", marginBottom: "20px" }}>
                        Nhập email của bạn để nhận mã OTP
                    </p>
                    <Form
                        form={form}
                        name="forgot-password"
                        onFinish={onFinish}
                        autoComplete="off"
                        layout='vertical'
                    >
                        <Form.Item
                            label="Email"
                            name="email"
                            rules={[
                                {
                                    required: true,
                                    message: 'Vui lòng nhập email!',
                                },
                                {
                                    type: 'email',
                                    message: 'Email không hợp lệ!',
                                }
                            ]}
                        >
                            <Input placeholder="your@email.com" />
                        </Form.Item>

                        <Form.Item>
                            <Button
                                type="primary"
                                htmlType="submit"
                                style={{ width: "100%" }}
                                loading={loading}
                            >
                                Gửi OTP
                            </Button>
                        </Form.Item>
                    </Form>

                    <Divider />

                    <div style={{ textAlign: "center" }}>
                        <Link to={"/login"}><ArrowLeftOutlined /> Quay lại đăng nhập</Link>
                    </div>
                </fieldset>
            </Col>
        </Row>
    );
};

export default ForgotPasswordPage;

