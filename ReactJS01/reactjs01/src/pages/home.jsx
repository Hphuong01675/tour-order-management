import { CrownOutlined, StarOutlined, FireOutlined, GiftOutlined, ThunderboltOutlined, EyeOutlined } from '@ant-design/icons';
import { Result, Button, Row, Col, Card, Spin, Space, Tag, Carousel } from 'antd';
import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../components/context/auth.context';
import { useNavigate } from 'react-router-dom';
import axios from '../util/axios.customize';
import Top10Carousel from '../components/carousel/Top10Carousel';
import './home.css';

const HomePage = () => {
    const { auth } = useContext(AuthContext);
    const navigate = useNavigate();
    const [featuredTours, setFeaturedTours] = useState([]);
    const [hotSellingTours, setHotSellingTours] = useState([]);
    const [discountedTours, setDiscountedTours] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchToursData();
    }, []);

    const fetchToursData = async () => {
        try {
            setLoading(true);
            const [featured, hotSelling, discounted] = await Promise.all([
                axios.get('/v1/api/tours/featured?limit=6'),
                axios.get('/v1/api/tours/hot-selling?limit=6'),
                axios.get('/v1/api/tours/discounted?limit=6')
            ]);

            if (featured?.EC === 0) setFeaturedTours(featured.data);
            if (hotSelling?.EC === 0) setHotSellingTours(hotSelling.data);
            if (discounted?.EC === 0) setDiscountedTours(discounted.data);
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!auth.isAuthenticated) {
        return (
            <div style={{ padding: 20 }}>
                <Row justify="center" align="middle" style={{ minHeight: "calc(100vh - 200px)" }}>
                    <Col xs={24} md={16} lg={12} style={{ textAlign: "center" }}>
                        <h1 style={{ fontSize: 32, marginBottom: 20 }}>Chào mừng đến với Tour Booking</h1>
                        <p style={{ fontSize: 16, marginBottom: 30 }}>Đặt tour du lịch tuyệt vời với giá tốt nhất. Hãy đăng nhập để tiếp tục.</p>
                        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                            <Button type="primary" size="large" onClick={() => navigate("/login")}>
                                Đăng Nhập
                            </Button>
                            <Button size="large" onClick={() => navigate("/register")}>
                                Đăng Ký
                            </Button>
                        </div>
                    </Col>
                </Row>
            </div>
        )
    }

    const TourCard = ({ tour }) => (
        <Card
            hoverable
            className="tour-card"
            onClick={() => navigate(`/tours/${tour._id}`)}
            cover={
                <div className="tour-image-wrapper">
                    <img
                        alt={tour.name}
                        src={tour.images?.[0] || 'https://via.placeholder.com/300x200'}
                        className="tour-image"
                    />
                    {tour.discount > 0 && (
                        <Tag color="red" className="discount-tag">
                            -<strong>{tour.discount}%</strong>
                        </Tag>
                    )}
                </div>
            }
        >
            <h3 style={{ fontSize: '14px', fontWeight: 'bold' }}>{tour.name}</h3>
            <Space direction="vertical" style={{ width: '100%' }}>
                <div>
                    <span style={{ color: '#999', fontSize: '12px' }}>
                        {tour.days} ngày
                    </span>
                    <span style={{ color: '#999', fontSize: '12px', marginLeft: '10px' }}>
                        ⭐ {tour.rating || 0}
                    </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <div style={{ fontSize: '14px', color: '#d9534f', fontWeight: 'bold' }}>
                            {tour.price.toLocaleString('vi-VN')} đ
                        </div>
                        {tour.stock > 0 ? (
                            <span style={{ fontSize: '12px', color: '#5cb85c' }}>
                                Còn {tour.stock} chỗ
                            </span>
                        ) : (
                            <span style={{ fontSize: '12px', color: '#d9534f' }}>
                                Hết chỗ
                            </span>
                        )}
                    </div>
                </div>
            </Space>
        </Card>
    );

    return (
        <div className="homepage">
            {/* Welcome Section */}
            <div className="welcome-section">
                <Row justify="center" align="middle">
                    <Col xs={24} md={20} lg={18}>
                        <h1 className="welcome-title">Xin chào, {auth?.user?.name}! 👋</h1>
                        <p className="welcome-subtitle">Khám phá những tour du lịch tuyệt vời</p>
                        <Button
                            type="primary"
                            size="large"
                            onClick={() => navigate('/tours-search')}
                        >
                            🔍 Tìm kiếm & Lọc Tours
                        </Button>
                    </Col>
                </Row>
            </div>

            {/* Tours Sections */}
            <Spin spinning={loading}>
                <div className="tours-container">
                    {/* Featured Tours */}
                    {featuredTours.length > 0 && (
                        <div className="tours-section">
                            <div className="section-header">
                                <StarOutlined className="section-icon" />
                                <h2>Tours Nổi Bật</h2>
                            </div>
                            <Row gutter={[16, 16]}>
                                {featuredTours.map((tour) => (
                                    <Col key={tour._id} xs={24} sm={12} md={8} lg={6}>
                                        <TourCard tour={tour} />
                                    </Col>
                                ))}
                            </Row>
                        </div>
                    )}

                    {/* Hot Selling Tours */}
                    {hotSellingTours.length > 0 && (
                        <div className="tours-section">
                            <div className="section-header">
                                <FireOutlined className="section-icon" />
                                <h2>Tours Bán Chạy</h2>
                            </div>
                            <Row gutter={[16, 16]}>
                                {hotSellingTours.map((tour) => (
                                    <Col key={tour._id} xs={24} sm={12} md={8} lg={6}>
                                        <TourCard tour={tour} />
                                    </Col>
                                ))}
                            </Row>
                        </div>
                    )}

                    {/* Discounted Tours */}
                    {discountedTours.length > 0 && (
                        <div className="tours-section">
                            <div className="section-header">
                                <GiftOutlined className="section-icon" />
                                <h2>Tours Khuyến Mãi</h2>
                            </div>
                            <Row gutter={[16, 16]}>
                                {discountedTours.map((tour) => (
                                    <Col key={tour._id} xs={24} sm={12} md={8} lg={6}>
                                        <TourCard tour={tour} />
                                    </Col>
                                ))}
                            </Row>
                        </div>
                    )}

                    {/* Top 10 Best Selling Tours Carousel */}
                    <Top10Carousel
                        title="Top 10 Tours Bán Chạy Nhất"
                        icon={<ThunderboltOutlined />}
                        apiEndpoint="/v1/api/tours/top-selling?page=1&limit=5"
                        type="selling"
                    />

                    {/* Top 10 Most Viewed Tours Carousel */}
                    <Top10Carousel
                        title="Top 10 Tours Xem Nhiều Nhất"
                        icon={<EyeOutlined />}
                        apiEndpoint="/v1/api/tours/top-viewed?page=1&limit=5"
                        type="viewed"
                    />

                    {/* Category Browsing with Lazy Load */}
                    <div className="tours-section" style={{ marginTop: 30 }}>
                        <div className="section-header">
                            <CrownOutlined className="section-icon" />
                            <h2>Duyệt Tours Theo Danh Mục</h2>
                        </div>
                        <Row gutter={[16, 16]} justify="center">
                            <Col xs={24} sm={20} md={16} lg={12}>
                                <Button
                                    type="primary"
                                    size="large"
                                    block
                                    onClick={() => navigate('/tours-by-category')}
                                    style={{
                                        height: 50,
                                        fontSize: 16,
                                        borderRadius: 8,
                                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                        border: 'none',
                                        marginBottom: 12
                                    }}
                                >
                                    🎯 Khám Phá Tours Theo Danh Mục (Lazy Loading)
                                </Button>
                            </Col>
                            <Col xs={24} sm={20} md={16} lg={12}>
                                <Button
                                    type="primary"
                                    size="large"
                                    block
                                    onClick={() => navigate('/all-tours')}
                                    style={{
                                        height: 50,
                                        fontSize: 16,
                                        borderRadius: 8,
                                        background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                        border: 'none'
                                    }}
                                >
                                    🌍 Xem Tất Cả Tours (Lazy Loading)
                                </Button>
                            </Col>
                        </Row>
                    </div>
                </div>
            </Spin>
        </div>
    )
}

export default HomePage;