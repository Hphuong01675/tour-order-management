import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Row, Col, Card, Button, Spin, Empty, Space, Tag, Select } from 'antd';
import { useNavigate } from 'react-router-dom';
import { InboxOutlined } from '@ant-design/icons';
import axios from '../util/axios.customize';
import './category-lazy-load.css';

const ToursLazyLoadPage = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const observerTarget = useRef(null);
    const observerRef = useRef(null);

    const PAGE_SIZE = 12;

    // Fetch categories on mount
    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await axios.get('/v1/api/tours-categories');
            if (response?.EC === 0) {
                setCategories(response.data);
                if (response.data.length > 0) {
                    setSelectedCategory(response.data[0]);
                }
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    // Fetch tours whenever category changes
    useEffect(() => {
        if (selectedCategory) {
            setTours([]);
            setCurrentPage(1);
            setHasMore(true);
            fetchMoreTours(1);
        }
    }, [selectedCategory]);

    const fetchMoreTours = useCallback(async (page) => {
        if (loading || !hasMore) return;

        try {
            setLoading(true);
            const response = await axios.get(
                `/v1/api/tours/category/${selectedCategory}?page=${page}&limit=${PAGE_SIZE}`
            );

            if (response?.EC === 0) {
                if (page === 1) {
                    setTours(response.data);
                } else {
                    setTours(prev => [...prev, ...response.data]);
                }

                const { pagination } = response;
                setCurrentPage(page);
                setHasMore(page < pagination.totalPages);
            }
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    }, [selectedCategory, loading, hasMore]);

    // Setup Intersection Observer for infinite scroll
    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting && !loading && hasMore) {
                fetchMoreTours(currentPage + 1);
            }
        }, { threshold: 0.1 });

        observerRef.current = observer;

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => {
            if (observerTarget.current) {
                observer.unobserve(observerTarget.current);
            }
        };
    }, [currentPage, loading, hasMore, fetchMoreTours]);

    const handleCategoryChange = (value) => {
        setSelectedCategory(value);
    };

    const TourCard = ({ tour }) => (
        <Card
            hoverable
            className="category-tour-card"
            onClick={() => navigate(`/tours/${tour._id}`)}
            cover={
                <div className="category-tour-image-wrapper">
                    <img
                        alt={tour.name}
                        src={tour.images?.[0] || 'https://via.placeholder.com/300x200'}
                        className="category-tour-image"
                    />
                    {tour.discount > 0 && (
                        <Tag color="red" className="category-discount-tag">
                            -<strong>{tour.discount}%</strong>
                        </Tag>
                    )}
                    {tour.isHotSelling && (
                        <Tag color="orange" className="category-hot-selling-tag">
                            🔥 Bán chạy
                        </Tag>
                    )}
                </div>
            }
        >
            <h3 className="category-tour-name">{tour.name}</h3>
            <Space direction="vertical" style={{ width: '100%' }}>
                <div className="category-tour-meta">
                    <span>📅 {tour.days} ngày</span>
                    <span>⭐ {tour.rating || 0}</span>
                    <span>👥 {tour.sold || 0} lượt</span>
                </div>
                <div className="category-tour-category">
                    <Tag color="blue">{tour.category}</Tag>
                </div>
                {tour.services && tour.services.length > 0 && (
                    <div className="category-tour-services">
                        {tour.services.slice(0, 2).map((service, idx) => (
                            <Tag key={idx} style={{ marginRight: '4px', marginTop: '4px' }}>
                                {service}
                            </Tag>
                        ))}
                        {tour.services.length > 2 && (
                            <Tag>+{tour.services.length - 2}</Tag>
                        )}
                    </div>
                )}
                <div className="category-tour-price">
                    <div style={{ fontSize: '14px', color: '#d9534f', fontWeight: 'bold' }}>
                        {tour.price.toLocaleString('vi-VN')} đ
                    </div>
                    {tour.stock > 0 ? (
                        <span style={{ fontSize: '12px', color: '#5cb85c' }}>
                            ✓ Còn {tour.stock} chỗ
                        </span>
                    ) : (
                        <span style={{ fontSize: '12px', color: '#d9534f' }}>
                            ✗ Hết chỗ
                        </span>
                    )}
                </div>
            </Space>
        </Card>
    );

    return (
        <div className="tours-lazy-load-page">
            {/* Header */}
            <div className="lazy-load-header">
                <Row justify="center" align="middle" style={{ minHeight: '180px', padding: '40px 20px' }}>
                    <Col xs={24} md={16} lg={14} style={{ textAlign: 'center' }}>
                        <h1 className="lazy-load-title">✨ Khám Phá Tours Theo Danh Mục</h1>
                        <p className="lazy-load-subtitle">Cuộn xuống để tải thêm sản phẩm</p>
                    </Col>
                </Row>
            </div>

            {/* Category Selector */}
            <div className="category-selector-wrapper">
                <Row justify="center">
                    <Col xs={24} sm={20} md={16} lg={12}>
                        <div className="category-selector">
                            <label>Chọn Danh Mục:</label>
                            <Select
                                value={selectedCategory}
                                onChange={handleCategoryChange}
                                options={categories.map(cat => ({ value: cat, label: cat }))}
                                placeholder="Chọn danh mục"
                                size="large"
                                style={{ width: '100%' }}
                            />
                        </div>
                    </Col>
                </Row>
            </div>

            {/* Tours Grid */}
            <div className="tours-lazy-load-container">
                <Row gutter={[16, 16]} justify="center" style={{ padding: '20px' }}>
                    {tours.length > 0 && tours.map(tour => (
                        <Col key={tour._id} xs={24} sm={12} md={8} lg={6}>
                            <TourCard tour={tour} />
                        </Col>
                    ))}
                </Row>

                {/* Empty State */}
                {!loading && tours.length === 0 && (
                    <Empty
                        description="Không có sản phẩm trong danh mục này"
                        style={{ marginTop: '50px', marginBottom: '50px' }}
                    />
                )}

                {/* Loading Indicator */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                        <Spin size="large" tip="Đang tải sản phẩm..." />
                    </div>
                )}

                {/* Lazy Load Observer Target */}
                {hasMore && (
                    <div
                        ref={observerTarget}
                        style={{
                            height: '50px',
                            marginTop: '40px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: '#666'
                        }}
                    >
                        {!loading && tours.length > 0 && (
                            <span>👇 Cuộn để tải thêm...</span>
                        )}
                    </div>
                )}

                {/* End of List Message */}
                {!hasMore && tours.length > 0 && (
                    <div style={{
                        textAlign: 'center',
                        padding: '30px 20px',
                        color: '#999',
                        fontSize: '14px'
                    }}>
                        ✓ Bạn đã xem tất cả sản phẩm trong danh mục này
                    </div>
                )}
            </div>
        </div>
    );
};

export default ToursLazyLoadPage;

