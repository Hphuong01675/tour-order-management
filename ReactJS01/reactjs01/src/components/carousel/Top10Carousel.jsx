import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Spin, Empty, Space, Tag } from 'antd';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axios from '../../util/axios.customize';
import './top10carousel.css';

const Top10Carousel = ({ title, icon, apiEndpoint, type = 'selling' }) => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [allTours, setAllTours] = useState([]);
    const [displayedTours, setDisplayedTours] = useState([]);
    const [totalPages, setTotalPages] = useState(0);

    const PAGE_SIZE = 5;

    useEffect(() => {
        fetchTours();
    }, [apiEndpoint]);

    useEffect(() => {
        // Update displayed tours when page changes
        const startIdx = (currentPage - 1) * PAGE_SIZE;
        const endIdx = startIdx + PAGE_SIZE;
        setDisplayedTours(allTours.slice(startIdx, endIdx));
    }, [currentPage, allTours]);

    const fetchTours = async () => {
        try {
            setLoading(true);
            const response = await axios.get(apiEndpoint);

            if (response?.EC === 0) {
                // Get all 10 products
                const tours = response.allTours || response.data || [];
                setAllTours(tours);
                setTotalPages(Math.ceil(tours.length / PAGE_SIZE));
                setCurrentPage(1);
            }
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    };

    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    const TourCard = ({ tour }) => (
        <Card
            hoverable
            className="top10-tour-card"
            onClick={() => navigate(`/tours/${tour._id}`)}
            cover={
                <div className="top10-tour-image-wrapper">
                    <img
                        alt={tour.name}
                        src={tour.images?.[0] || 'https://via.placeholder.com/300x200'}
                        className="top10-tour-image"
                    />
                    {tour.discount > 0 && (
                        <Tag color="red" className="top10-discount-tag">
                            -<strong>{tour.discount}%</strong>
                        </Tag>
                    )}
                </div>
            }
        >
            <h4 className="top10-tour-name">{tour.name}</h4>
            <Space direction="vertical" style={{ width: '100%' }}>
                <div className="top10-tour-meta">
                    <span>📅 {tour.days} ngày</span>
                    <span>⭐ {tour.rating || 0}</span>
                </div>
                <div className="top10-tour-category">
                    <Tag color="blue">{tour.category}</Tag>
                </div>
                <div className="top10-tour-price">
                    <strong>{tour.price.toLocaleString('vi-VN')} đ</strong>
                </div>
                <div className="top10-tour-stock">
                    {tour.stock > 0 ? (
                        <span style={{ color: '#5cb85c', fontSize: '12px' }}>
                            ✓ Còn {tour.stock} chỗ
                        </span>
                    ) : (
                        <span style={{ color: '#d9534f', fontSize: '12px' }}>
                            ✗ Hết chỗ
                        </span>
                    )}
                </div>
            </Space>
        </Card>
    );

    return (
        <div className="top10-carousel-section">
            <div className="top10-section-header">
                <div className="top10-header-title">
                    {icon && <span className="top10-section-icon">{icon}</span>}
                    <h2>{title}</h2>
                </div>
                <div className="top10-pagination-controls">
                    <Button
                        type="text"
                        icon={<LeftOutlined />}
                        onClick={handlePrevPage}
                        disabled={currentPage === 1}
                        className="top10-nav-btn"
                    />
                    <span className="top10-page-indicator">
                        {currentPage} / {totalPages || 1}
                    </span>
                    <Button
                        type="text"
                        icon={<RightOutlined />}
                        onClick={handleNextPage}
                        disabled={currentPage === totalPages}
                        className="top10-nav-btn"
                    />
                </div>
            </div>

            <Spin spinning={loading} size="large">
                {displayedTours.length > 0 ? (
                    <Row gutter={[16, 16]} className="top10-carousel-content">
                        {displayedTours.map((tour) => (
                            <Col key={tour._id} xs={24} sm={12} md={8} lg={4.8}>
                                <TourCard tour={tour} />
                            </Col>
                        ))}
                    </Row>
                ) : (
                    <Empty
                        description="Không có sản phẩm"
                        style={{ marginTop: '30px', marginBottom: '30px' }}
                    />
                )}
            </Spin>
        </div>
    );
};

export default Top10Carousel;

