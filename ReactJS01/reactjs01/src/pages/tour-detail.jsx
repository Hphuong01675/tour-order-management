import React, { useEffect, useState, useContext } from 'react';
import {
    Row, Col, Card, Button, Spin, Space, Tag, Divider, Empty, Image,
    InputNumber, message, Drawer
} from 'antd';
import {
    StarOutlined, FireOutlined, ShoppingCartOutlined, ArrowLeftOutlined,
    TeamOutlined, QrcodeOutlined, CalendarOutlined, DollarOutlined, CheckCircleOutlined
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../util/axios.customize';
import './tour-detail.css';
import { CartContext } from '../components/context/cart.context.jsx';

const TourDetailPage = () => {
    const { tourId } = useParams();
    const navigate = useNavigate();
    const [tour, setTour] = useState(null);
    const [similarTours, setSimilarTours] = useState([]);
    const [loading, setLoading] = useState(false);
    const [quantity, setQuantity] = useState(1);
    const [imageDrawerVisible, setImageDrawerVisible] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        fetchTourDetail();
    }, [tourId]);

    useEffect(() => {
        if (tour) {
            fetchSimilarTours();
        }
    }, [tour]);

    const fetchTourDetail = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/v1/api/tours/${tourId}`);
            if (response?.EC === 0) {
                setTour(response.data);
            } else {
                message.error('Không tìm thấy tour này');
                navigate('/tours');
            }
        } catch (error) {
            console.error('Error fetching tour detail:', error);
            message.error('Lỗi khi tải thông tin tour');
        } finally {
            setLoading(false);
        }
    };

    const fetchSimilarTours = async () => {
        try {
            const response = await axios.get(`/v1/api/tours/${tourId}/similar?limit=4`);
            if (response?.EC === 0) {
                setSimilarTours(response.data);
            }
        } catch (error) {
            console.error('Error fetching similar tours:', error);
        }
    };

    const { addToCart } = useContext(CartContext);

    const discountedPrice = tour?.discount > 0
        ? Math.round(tour.price * (1 - tour.discount / 100))
        : tour?.price || 0;

    const savingAmount = tour ? tour.price - discountedPrice : 0;

    const handleBooking = () => {
        if (quantity > tour.stock) {
            message.error('Số lượng vượt quá hàng tồn kho');
            return;
        }
        addToCart({
            _id: tour._id,
            name: tour.name,
            price: discountedPrice,
            images: tour.images
        }, quantity);
        message.success(`Đã thêm ${quantity} tour vào giỏ hàng!`);
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px 20px' }}>
                <Spin size="large" />
            </div>
        );
    }

    if (!tour) {
        return (
            <div style={{ padding: '50px 20px' }}>
                <Empty description="Tour không tìm thấy" />
            </div>
        );
    }

    const SimilarTourCard = ({ similarTour }) => (
        <Card
            hoverable
            className="similar-tour-card"
            onClick={() => navigate(`/tours/${similarTour._id}`)}
            cover={
                <div className="similar-tour-image">
                    <img
                        alt={similarTour.name}
                        src={similarTour.images?.[0] || 'https://via.placeholder.com/300x200'}
                    />
                </div>
            }
        >
            <h4>{similarTour.name}</h4>
            <div className="similar-tour-info">
                <div>⭐ {similarTour.rating || 0}</div>
                <div style={{ color: '#d9534f', fontWeight: 'bold' }}>
                    {similarTour.price.toLocaleString('vi-VN')} đ
                </div>
            </div>
        </Card>
    );

    return (
        <div className="tour-detail-page">
            {/* Back Button */}
            <div className="back-button-container">
                <Button
                    type="text"
                    icon={<ArrowLeftOutlined />}
                    onClick={() => navigate(-1)}
                    className="back-button"
                >
                    Quay lại
                </Button>
            </div>

            <Row gutter={[24, 24]} className="tour-detail-container">
                {/* Left Column - Images & Description */}
                <Col xs={24} lg={14}>
                    {/* Main Image Gallery */}
                    <Card className="images-card">
                        <div className="main-image-container">
                            <Image
                                src={tour.images?.[currentImageIndex]}
                                alt={tour.name}
                                className="main-image"
                                preview={false}
                                onClick={() => setImageDrawerVisible(true)}
                                style={{ cursor: 'pointer' }}
                                // 👇 THÊM THUỘC TÍNH NÀY: Nếu link die, tự động hiện ảnh placeholder sạch sẽ 👇
                                fallback="https://via.placeholder.com/600x400?text=Hinh+Anh+Tour"
                            />
                        </div>

                        {/* Thumbnail Gallery */}
                        {tour.images && tour.images.length > 1 && (
                            <div className="image-thumbnails">
                                {tour.images.map((img, idx) => (
                                    <div
                                        key={idx}
                                        className={`thumbnail ${idx === currentImageIndex ? 'active' : ''}`}
                                        onClick={() => setCurrentImageIndex(idx)}
                                    >
                                        <img
                                            src={img}
                                            alt={`${tour.name} ${idx + 1}`}
                                            // 👇 Chống vỡ khung cho cả các thumbnail nhỏ 👇
                                            onError={(e) => { e.target.src = "https://via.placeholder.com/80x60?text=No+Image" }}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>

                    {/* Full Screen Image Drawer */}
                    <Drawer
                        title={tour.name}
                        onClose={() => setImageDrawerVisible(false)}
                        open={imageDrawerVisible}
                        width="80vw"
                        styles={{ body: { padding: 0 } }} // Cập nhật đúng chuẩn antd mới, fix lỗi bodyStyle khuyên dùng cũ
                        className="image-drawer"
                    >
                        <Image
                            src={tour.images?.[currentImageIndex] || 'https://via.placeholder.com/600x400'}
                            alt={tour.name}
                            width="100%"
                            preview={false}
                        />
                    </Drawer>

                    {/* Description */}
                    <Card className="description-card" title="Mô tả chi tiết">
                        <p className="description-text">{tour.description}</p>
                    </Card>

                    {/* Services */}
                    {tour.services && tour.services.length > 0 && (
                        <Card className="services-card" title="Dịch vụ bao gồm">
                            <Space wrap>
                                {tour.services.map((service, idx) => (
                                    <Tag key={idx} icon={<CheckCircleOutlined />} color="success">
                                        {service}
                                    </Tag>
                                ))}
                            </Space>
                        </Card>
                    )}
                </Col>

                {/* Right Column - Info & Booking */}
                <Col xs={24} lg={10}>
                    {/* Title & Category */}
                    <Card className="info-card">
                        <h1 className="tour-title">{tour.name}</h1>
                        <Space>
                            <Tag color="blue">{tour.category}</Tag>
                            {tour.isFeatured && <Tag color="gold">Nổi bật</Tag>}
                            {tour.isHotSelling && <Tag color="red">Bán chạy</Tag>}
                        </Space>

                        <Divider />

                        {/* Rating */}
                        <div className="rating-section">
                            <div>
                                <StarOutlined className="star-icon" />
                                <span className="rating-value">{tour.rating || 0}</span>
                                <span className="reviews-count">({tour.reviews || 0} đánh giá)</span>
                            </div>
                            <div style={{ marginTop: '10px' }}>
                                <FireOutlined className="hot-icon" />
                                <span> {tour.sold} lượt đặt</span>
                            </div>
                        </div>

                        <Divider />

                        {/* Price Section */}
                        <div className="price-section">
                            <div className="price-display">
                                {tour.discount > 0 ? (
                                    <>
                                        <div className="original-price">
                                            {tour.price.toLocaleString('vi-VN')} đ
                                        </div>
                                        <div className="discounted-price">
                                            {discountedPrice.toLocaleString('vi-VN')} đ
                                        </div>
                                        <div className="discount-badge">
                                            Tiết kiệm {savingAmount.toLocaleString('vi-VN')} đ ({tour.discount}%)
                                        </div>
                                    </>
                                ) : (
                                    <div className="current-price">
                                        {tour.price.toLocaleString('vi-VN')} đ
                                    </div>
                                )}
                            </div>
                        </div>

                        <Divider />

                        {/* Key Info Grid */}
                        <div className="key-info-grid">
                            <div className="info-item">
                                <CalendarOutlined className="info-icon" />
                                <div>
                                    <div className="info-label">Thời gian</div>
                                    <div className="info-value">{tour.days} ngày</div>
                                </div>
                            </div>
                            <div className="info-item">
                                <TeamOutlined className="info-icon" />
                                <div>
                                    <div className="info-label">Còn lại</div>
                                    <div className="info-value">{tour.stock} chỗ</div>
                                </div>
                            </div>
                            <div className="info-item">
                                <QrcodeOutlined className="info-icon" />
                                <div>
                                    <div className="info-label">Đã bán</div>
                                    <div className="info-value">{tour.sold}</div>
                                </div>
                            </div>
                        </div>

                        <Divider />

                        {/* Quantity & Booking */}
                        <div className="booking-section">
                            <Space direction="vertical" style={{ width: '100%' }}>
                                <div className="quantity-section">
                                    <label className="quantity-label">Số lượng:</label>
                                    <InputNumber
                                        min={1}
                                        max={tour.stock}
                                        value={quantity}
                                        onChange={setQuantity}
                                        disabled={tour.stock === 0}
                                        style={{ width: '100%' }}
                                    />
                                </div>

                                <Button
                                    type="primary"
                                    size="large"
                                    block
                                    icon={<ShoppingCartOutlined />}
                                    onClick={handleBooking}
                                    disabled={tour.stock === 0}
                                    className="booking-button"
                                >
                                    {tour.stock > 0 ? 'Đặt Tour Ngay' : 'Hết chỗ'}
                                </Button>

                                <Button
                                    block
                                    size="large"
                                >
                                    Liên hệ tư vấn viên
                                </Button>
                            </Space>
                        </div>

                        {/* Stock Warning */}
                        {tour.stock < 5 && tour.stock > 0 && (
                            <div className="stock-warning">
                                ⚠️ Chỉ còn {tour.stock} chỗ! Hãy nhanh lên
                            </div>
                        )}
                    </Card>
                </Col>
            </Row>

            {/* Similar Tours Section */}
            {similarTours.length > 0 && (
                <div className="similar-tours-section">
                    <h2>Tours tương tự</h2>
                    <Row gutter={[16, 16]}>
                        {similarTours.map(similarTour => (
                            <Col key={similarTour._id} xs={24} sm={12} md={8} lg={6}>
                                <SimilarTourCard similarTour={similarTour} />
                            </Col>
                        ))}
                    </Row>
                </div>
            )}
        </div>
    );
};

export default TourDetailPage;