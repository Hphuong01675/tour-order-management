import React, { useEffect, useState, useContext } from 'react';
import {
    Row, Col, Card, Button, Spin, Space, Tag, Empty, message, Popconfirm,
    Divider, Drawer, Steps, List, Typography
} from 'antd';
import {
    EyeOutlined, CalendarOutlined, DollarOutlined, CreditCardOutlined,
    ClockCircleOutlined, InfoCircleOutlined, UserOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../components/context/auth.context';
import axios from '../util/axios.customize';
import './my-bookings.css';

const { Text } = Typography;

const MyBookingsPage = () => {
    const navigate = useNavigate();
    const { auth } = useContext(AuthContext);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [detailDrawer, setDetailDrawer] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

    useEffect(() => {
        if (!auth.isAuthenticated) {
            message.warning('Vui lòng đăng nhập để xem đơn hàng');
            navigate('/login');
            return;
        }
        fetchBookings();
    }, [auth.isAuthenticated, pagination.current]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/v1/api/user/bookings?page=${pagination.current}&limit=${pagination.pageSize}`);
            if (response?.EC === 0) {
                setBookings(response.data);
                setPagination(prev => ({ ...prev, total: response.pagination.total }));
            }
        } catch (error) {
            message.error('Lỗi khi tải danh sách đơn hàng');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async (bookingId) => {
        try {
            const res = await axios.put(`/v1/api/bookings/${bookingId}/cancel`);
            if (res?.EC === 0) {
                message.success(res.EM || 'Thực hiện thao tác thành công!');
                fetchBookings();
                setDetailDrawer(false);
            } else {
                message.error(res?.EM || 'Lỗi khi xử lý hủy đơn');
            }
        } catch (error) {
            message.error('Lỗi kết nối đến máy chủ');
        }
    };

    // Component Timeline hiển thị trạng thái đơn hàng (1 đến 5)
    const OrderTimeline = ({ status }) => {
        if (status === 6) return <Tag color="red" style={{ fontSize: '13px', padding: '4px 8px' }}>❌ Đã hủy đơn hàng</Tag>;
        if (status === 7) return <Tag color="orange" style={{ fontSize: '13px', padding: '4px 8px' }}>⏳ Đang chờ Shop duyệt hủy</Tag>;

        const stepItems = [
            { title: 'Mới' },
            { title: 'Đã xác nhận' },
            { title: 'Chuẩn bị hàng' },
            { title: 'Đang giao' },
            { title: 'Hoàn tất' }
        ];
        return (
            <Steps
                size="small"
                current={status - 1}
                items={stepItems}
                style={{ marginTop: '15px', marginBottom: '15px' }}
            />
        );
    };

    // Hàm lấy nhãn Text hiển thị trạng thái bằng màu sắc tương ứng
    const getStatusTag = (status) => {
        switch (status) {
            case 1: return <Tag color="blue">Đơn hàng mới</Tag>;
            case 2: return <Tag color="cyan">Đã xác nhận</Tag>;
            case 3: return <Tag color="purple">Đang chuẩn bị hàng</Tag>;
            case 4: return <Tag color="warning">Đang giao hàng</Tag>;
            case 5: return <Tag color="success">Giao thành công</Tag>;
            case 6: return <Tag color="error">Đã hủy</Tag>;
            case 7: return <Tag color="orange">Chờ duyệt hủy</Tag>;
            default: return <Tag>Không rõ</Tag>;
        }
    };

    const BookingCard = ({ booking }) => (
        <Card
            className="booking-card"
            title={<span style={{ fontWeight: 'bold', color: '#1890ff' }}>{booking.tourName}</span>}
            hoverable
            style={{ marginBottom: '16px', borderRadius: '8px' }}
        >
            <div style={{ marginBottom: '12px' }}>{getStatusTag(booking.status)}</div>
            <p><CalendarOutlined /> <strong>Ngày đặt:</strong> {new Date(booking.createdAt).toLocaleString('vi-VN')}</p>
            <p><DollarOutlined /> <strong>Tổng tiền:</strong> <span style={{ color: '#d9534f', fontWeight: 'bold' }}>{booking.totalPrice?.toLocaleString('vi-VN')} đ</span></p>
            <p><strong>Số lượng:</strong> {booking.quantity} chỗ</p>

            <Divider style={{ margin: '12px 0' }} />

            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                <Button
                    type="primary"
                    ghost
                    icon={<EyeOutlined />}
                    onClick={() => { setSelectedBooking(booking); setDetailDrawer(true); }}
                >
                    Theo dõi & Chi tiết
                </Button>
            </Space>
        </Card>
    );

    return (
        <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 'bold' }}>🛒 Lịch sử mua hàng & Theo dõi đơn hàng</h1>
                <p style={{ color: '#666' }}>Quản lý tiến độ cập nhật đơn đặt tour trực tuyến của bạn</p>
            </div>

            <Spin spinning={loading} size="large">
                {bookings.length > 0 ? (
                    <Row gutter={[16, 16]}>
                        {bookings.map(b => (
                            <Col key={b._id} xs={24} md={12} lg={8}>
                                <BookingCard booking={b} />
                            </Col>
                        ))}
                    </Row>
                ) : (
                    <Empty description="Bạn chưa có lịch sử mua hàng nào." />
                )}
            </Spin>

            {/* Drawer chi tiết tiến độ đơn hàng */}
            <Drawer
                title="Chi tiết & Trạng thái vận chuyển"
                width={450}
                open={detailDrawer}
                onClose={() => setDetailDrawer(false)}
                destroyOnClose
            >
                {selectedBooking && (
                    <Space direction="vertical" style={{ width: '100%' }} size="large">
                        <div>
                            <Text type="secondary">Tiến độ hiện tại:</Text>
                            <OrderTimeline status={selectedBooking.status} />
                        </div>

                        <Card size="small" title="Thông tin đơn hàng" style={{ borderRadius: '6px', backgroundColor: '#fafafa' }}>
                            <p style={{ margin: '6px 0' }}><strong>Mã Tour:</strong> {selectedBooking.tourId?._id || selectedBooking.tourId}</p>
                            <p style={{ margin: '6px 0' }}><strong>Tên Tour:</strong> {selectedBooking.tourName}</p>
                            <p style={{ margin: '6px 0' }}><strong>Đơn giá:</strong> {selectedBooking.tourPrice?.toLocaleString('vi-VN')} đ</p>
                            <p style={{ margin: '6px 0' }}><strong>Số lượng đặt:</strong> {selectedBooking.quantity} người</p>
                            <p style={{ margin: '6px 0' }}><CreditCardOutlined /> <strong>Thanh toán:</strong> <Tag color="blue">{selectedBooking.paymentMethod}</Tag></p>
                            <p style={{ margin: '6px 0' }}><DollarOutlined /> <strong>Tổng thanh toán:</strong> <span style={{ color: '#d9534f', fontWeight: 'bold', fontSize: '16px' }}>{selectedBooking.totalPrice?.toLocaleString('vi-VN')} đ</span></p>
                            {selectedBooking.notes && <p style={{ margin: '6px 0' }}><InfoCircleOutlined /> <strong>Ghi chú đơn:</strong> {selectedBooking.notes}</p>}
                        </Card>

                        {/* Nhật ký hành trình cập nhật đơn hàng */}
                        <div>
                            <div style={{ fontWeight: 'bold', marginBottom: '8px' }}><ClockCircleOutlined /> Nhật ký đơn hàng:</div>
                            <List
                                size="small"
                                bordered
                                dataSource={selectedBooking.history || []}
                                renderItem={h => (
                                    <List.Item>
                                        <div style={{ width: '100%' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                {getStatusTag(h.status)}
                                                <Text type="secondary" style={{ fontSize: '11px' }}>{new Date(h.updatedAt).toLocaleString('vi-VN')}</Text>
                                            </div>
                                            <div style={{ marginTop: '4px', fontSize: '13px', color: '#555' }}>{h.note}</div>
                                        </div>
                                    </List.Item>
                                )}
                            />
                        </div>

                        {/* Nút bấm xử lý Hủy đơn phân cấp theo quy tắc nghiệp vụ */}
                        <div style={{ marginTop: '10px' }}>
                            {(selectedBooking.status === 1 || selectedBooking.status === 2) && (
                                <Popconfirm
                                    title="Bạn chỉ có thể tự hủy đơn trong vòng 30 phút kể từ lúc đặt thành công. Xác nhận hủy?"
                                    onConfirm={() => handleCancelBooking(selectedBooking._id)}
                                    okText="Xác nhận hủy"
                                    cancelText="Đóng"
                                >
                                    <Button danger block size="large">Hủy đơn hàng này</Button>
                                </Popconfirm>
                            )}

                            {selectedBooking.status === 3 && (
                                <Popconfirm
                                    title="Đơn hàng đang chuẩn bị, hệ thống sẽ chuyển yêu cầu hủy đơn cho Shop phê duyệt. Xác nhận gửi?"
                                    onConfirm={() => handleCancelBooking(selectedBooking._id)}
                                    okText="Gửi yêu cầu"
                                    cancelText="Đóng"
                                >
                                    <Button type="primary" danger block size="large">
                                        Gửi Yêu cầu hủy đơn cho Shop
                                    </Button>
                                </Popconfirm>
                            )}

                            {(selectedBooking.status === 4 || selectedBooking.status === 5 || selectedBooking.status === 6 || selectedBooking.status === 7) && (
                                <Button disabled block size="large" icon={<InfoCircleOutlined />}>
                                    {selectedBooking.status === 7 ? "Đang chờ shop phản hồi yêu cầu hủy" : "Không thể thực hiện hủy ở trạng thái này"}
                                </Button>
                            )}
                        </div>
                    </Space>
                )}
            </Drawer>
        </div>
    );
};

export default MyBookingsPage;