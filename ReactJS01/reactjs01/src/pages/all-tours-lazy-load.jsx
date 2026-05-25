import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Row, Col, Card, Button, Spin, Empty, Space, Tag, Skeleton } from 'antd';
import { useNavigate } from 'react-router-dom';
import axios from '../util/axios.customize';
import './all-tours-lazy-load.css';

const AllToursLazyLoadPage = () => {
    const navigate = useNavigate();
    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalTours, setTotalTours] = useState(0);
    const observerTarget = useRef(null);

    const PAGE_SIZE = 12;

    // Load initial data
    useEffect(() => {
        fetchInitialTours();
    }, []);

    const fetchInitialTours = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`/v1/api/tours?page=1&limit=${PAGE_SIZE}`);

            if (response?.EC === 0) {
                setTours(response.data);
                const { pagination } = response;
                setTotalTours(pagination.total);
                setCurrentPage(1);
                setHasMore(pagination.page < pagination.totalPages);
            }
        } catch (error) {
            console.error('Error fetching initial tours:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchMoreTours = useCallback(async (nextPage) => {
        if (loading || !hasMore) return;

        try {
            setLoading(true);
            const response = await axios.get(
                `/v1/api/tours?page=${nextPage}&limit=${PAGE_SIZE}`
            );

            if (response?.EC === 0) {
                setTours(prev => [...prev, ...response.data]);
                const { pagination } = response;
                setCurrentPage(nextPage);
                setHasMore(nextPage < pagination.totalPages);
            }
        } catch (error) {
            console.error('Error fetching more tours:', error);
        } finally {
            setLoading(false);
        }
    }, [loading, hasMore]);

    // Setup Intersection Observer
    useEffect(() => {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0].isIntersecting && !loading && hasMore) {
                    fetchMoreTours(currentPage + 1);
                }
            },
            { threshold: 0.1 }
        );

        if (observerTarget.current) {
            observer.observe(observerTarget.current);
        }

        return () => {
            if (observerTarget.current) {
                observer.unobserve(observerTarget.current);
            }
        };
    }, [currentPage, loading, hasMore, fetchMoreTours]);

    const TourCard = ({ tour }) => (
        <Card
            hoverable
            className="all-tours-card"
            onClick={() => navigate(`/tours/${tour._id}`)}
            cover={
                <div className="all-tours-image-wrapper">
                    <img
                        alt={tour.name}
                        src={tour.images?.[0] || 'https://via.placeholder.com/300x200'}
                        className="all-tours-image"
                    />
                    {tour.discount > 0 && (
                        <Tag color="red" className="all-tours-discount-tag">
                            -<strong>{tour.discount}%</strong>
                        </Tag>
                    )}
                    {tour.isHotSelling && (
                        <Tag color="orange" className="all-tours-hot-selling-tag">
                            🔥 Bán chạy
                        </Tag>
                    )}
                </div>
            }
        >
            <h3 className="all-tours-name">{tour.name}</h3>
            <Space direction="vertical" style={{ width: '100%' }}>
                <div className="all-tours-meta">
                    <span>📅 {tour.days} ngày</span>
                    <span>⭐ {tour.rating || 0}</span>
                    <span>👥 {tour.sold || 0}</span>
                </div>
                <div className="all-tours-category">
                    <Tag color="blue">{tour.category}</Tag>
                </div>
                {tour.services && tour.services.length > 0 && (
                    <div className="all-tours-services">
                        {tour.services.slice(0, 2).map((service, idx) => (
                            <Tag key={idx}>
                                {service}
                            </Tag>
                        ))}
                        {tour.services.length > 2 && (
                            <Tag>+{tour.services.length - 2}</Tag>
                        )}
                    </div>
                )}
                <div className="all-tours-price">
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

    const TourCardSkeleton = () => (
        <Card className="all-tours-card">
            <Skeleton active avatar />
        </Card>
    );

    return (
        <div className="all-tours-lazy-load-page">
            {/* Header */}
            <div className="all-tours-header">
                <Row justify="center" align="middle" style={{ minHeight: '160px', padding: '40px 20px' }}>
                    <Col xs={24} md={16} lg={14} style={{ textAlign: 'center' }}>
                        <h1 className="all-tours-title">🌍 Tất Cả Tours</h1>
                        <p className="all-tours-subtitle">
                            {totalTours > 0 ? `${tours.length} / ${totalTours} tours được tải` : 'Đang tải...'}
                        </p>
                        <p className="all-tours-hint">Cuộn xuống để tải thêm sản phẩm</p>
                    </Col>
                </Row>
            </div>

            {/* Tours Grid */}
            <div className="all-tours-container">
                <Row gutter={[16, 16]} justify="center" style={{ padding: '20px' }}>
                    {tours.length > 0 && tours.map(tour => (
                        <Col key={tour._id} xs={24} sm={12} md={8} lg={6}>
                            <TourCard tour={tour} />
                        </Col>
                    ))}

                    {/* Loading Skeleton */}
                    {loading && Array.from({ length: 4 }).map((_, idx) => (
                        <Col key={`skeleton-${idx}`} xs={24} sm={12} md={8} lg={6}>
                            <TourCardSkeleton />
                        </Col>
                    ))}
                </Row>

                {/* Empty State */}
                {!loading && tours.length === 0 && (
                    <Empty
                        description="Không có sản phẩm"
                        style={{ marginTop: '50px', marginBottom: '50px' }}
                    />
                )}

                {/* Loading Text */}
                {loading && tours.length > 0 && (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                        <Spin size="small" tip="Đang tải sản phẩm..." />
                    </div>
                )}

                {/* Lazy Load Observer Target */}
                {hasMore && (
                    <div
                        ref={observerTarget}
                        style={{
                            height: '60px',
                            marginTop: '40px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            color: '#666',
                            fontSize: '14px'
                        }}
                    >
                        {tours.length > 0 && !loading && (
                            <span>👇 Cuộn để tải thêm...</span>
                        )}
                    </div>
                )}

                {/* End of List */}
                {!hasMore && tours.length > 0 && (
                    <div style={{
                        textAlign: 'center',
                        padding: '40px 20px',
                        color: '#999',
                        fontSize: '14px',
                        marginTop: '20px'
                    }}>
                        <div style={{ fontSize: '24px', marginBottom: '10px' }}>✓</div>
                        <div>Bạn đã xem tất cả {tours.length} sản phẩm</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AllToursLazyLoadPage;

