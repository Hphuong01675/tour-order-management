import React from 'react';
import { Button, Col, Divider, Form, Input, notification, Row } from 'antd';
import { createUserApi, sendOTPRegistrationApi } from '../util/api';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';

const RegisterPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [form] = Form.useForm();
    const verifiedEmail = location.state?.verifiedEmail;

    const onFinish = async (values) => {
        try {
            const { name, email, password } = values;

            // Nếu email đã được verify OTP, thực hiện đăng ký
            if (verifiedEmail && verifiedEmail === email) {
                const res = await createUserApi(name, email, password);

                if (res && res.EC === 0) {
                    notification.success({
                        message: "CREATE USER",
                        description: res.EM || "User created successfully"
                    });
                    navigate("/login");
                } else {
                    notification.error({
                        message: "CREATE USER",
                        description: res?.EM || "Error creating user"
                    })
                }
            } else {
                // Gửi OTP trước khi đăng ký
                const res = await sendOTPRegistrationApi(email);

                if (res && res.EC === 0) {
                    notification.success({
                        message: "SEND OTP",
                        description: "OTP sent to your email. Please verify!"
                    });
                    // Chuyển hướng đến trang verify OTP
                    navigate("/verify-otp", { state: { email } });
                } else {
                    notification.error({
                        message: "SEND OTP",
                        description: res?.EM || "Error sending OTP"
                    })
                }
            }
        } catch (error) {
            console.log("Register error:", error);
            notification.error({
                message: "CREATE USER",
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
                    <legend>Đăng Ký Tài Khoản</legend>
                    <Form
                        form={form}
                        name="basic"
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
                                    message: 'Please input your email!',
                                },
                                {
                                    type: 'email',
                                    message: 'Please input a valid email!',
                                }
                            ]}
                        >
                            <Input />
                        </Form.Item>

                        <Form.Item
                            label="Password"
                            name="password"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please input your password!',
                                },
                                {
                                    min: 6,
                                    message: 'Password must be at least 6 characters!',
                                }
                            ]}
                        >
                            <Input.Password />
                        </Form.Item>

                        <Form.Item
                            label="Name"
                            name="name"
                            rules={[
                                {
                                    required: true,
                                    message: 'Please input your name!',
                                },
                            ]}
                        >
                            <Input />
                        </Form.Item>

                        <Form.Item>
                            <Button type="primary" htmlType="submit" style={{ width: "100%" }}>
                                {verifiedEmail ? 'Complete Registration' : 'Send OTP'}
                            </Button>
                        </Form.Item>
                    </Form>
                    <Link to={"/"}><ArrowLeftOutlined /> Quay lại trang chủ</Link>
                    <Divider />
                    <div style={{ textAlign: "center" }}>
                        Đã có tài khoản? <Link to={"/login"}>Đăng nhập</Link>
                    </div>
                </fieldset>
            </Col>
        </Row>
    );
};

export default RegisterPage;