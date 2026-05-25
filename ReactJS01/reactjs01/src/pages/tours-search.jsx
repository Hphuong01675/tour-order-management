import React, { useEffect, useState } from 'react';
import {
    Row, Col, Card, Input, Button, Slider, Select, Checkbox, Spin, Pagination,
    Space, Empty, Tag, Drawer
} from 'antd';
import { FilterOutlined, ClearOutlined } from '@ant-design/icons';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from '../util/axios.customize';
import './tours-search.css';

const ToursSearchPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const initialSearchTerm = searchParams.get('q') || '';

    const [tours, setTours] = useState([]);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [services, setServices] = useState([]);
    const [drawerVisible, setDrawerVisible] = useState(false);

    // State đệm cho Input tìm kiếm
    const [localSearch, setLocalSearch] = useState(initialSearchTerm);

    const [filters, setFilters] = useState({
        searchTerm: initialSearchTerm,
        minPrice: 0,
        maxPrice: 10000000,
        minDays: 1,
        maxDays: 30,
        category: undefined,
        services: [],
        minRating: 0,
        sortBy: { createdAt: -1 }
    });

    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 12,
        total: 0
    });

    useEffect(() => {
        fetchCategoriesAndServices();
    }, []);

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            setFilters(prev => ({ ...prev, searchTerm: localSearch }));
            setPagination(prev => ({ ...prev, current: 1 }));
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [localSearch]);

    useEffect(() => {
        fetchTours();
    }, [filters, pagination.current]);

    const fetchCategoriesAndServices = async () => {
        try {
            const [categoriesRes, servicesRes] = await Promise.all([
                axios.get('/v1/api/tours-categories'),
                axios.get('/v1/api/tours-services')
            ]);

            if (categoriesRes?.EC === 0) setCategories(categoriesRes.data);
            if (servicesRes?.EC === 0) setServices(servicesRes.data);
        } catch (error) {
            console.error('Error fetching categories/services:', error);
        }
    };

    const fetchTours = async () => {
        try {
            setLoading(true);
            const response = await axios.post(
                `/v1/api/tours/filter?page=${pagination.current}&limit=${pagination.pageSize}`,
                filters
            );

            if (response?.EC === 0) {
                setTours(response.data);
                setPagination(prev => ({
                    ...prev,
                    total: response.pagination.total
                }));
            }
        } catch (error) {
            console.error('Error fetching tours:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handlePriceChange = (range) => {
        handleFilterChange('minPrice', range[0]);
        handleFilterChange('maxPrice', range[1]);
    };

    const handleDaysChange = (range) => {
        handleFilterChange('minDays', range[0]);
        handleFilterChange('maxDays', range[1]);
    };

    const handleServiceToggle = (service) => {
        setFilters(prev => {
            const newServices = prev.services.includes(service)
                ? prev.services.filter(s => s !== service)
                : [...prev.services, service];
            return { ...prev, services: newServices };
        });
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const handleResetFilters = () => {
        setLocalSearch('');
        setFilters({
            searchTerm: '',
            minPrice: 0,
            maxPrice: 10000000,
            minDays: 1,
            maxDays: 30,
            category: undefined,
            services: [],
            minRating: 0,
            sortBy: { createdAt: -1 }
        });
        setPagination(prev => ({ ...prev, current: 1 }));
    };

    const TourCard = ({ tour }) => (
        <Card
            hoverable
            className="tour-card-search"
            onClick={() => navigate(`/tours/${tour._id}`)}
            cover={
                <div className="tour-image-wrapper-search">
                    <img
                        alt={tour.name}
                        src={tour.images?.[0] || 'https://via.placeholder.com/300x200'}
                        className="tour-image-search"
                    />
                    {tour.discount > 0 && (
                        <Tag color="red" className="discount-tag-search">
                            -<strong>{tour.discount}%</strong>
                        </Tag>
                    )}
                </div>
            }
        >
            <h3 className="tour-name-search">{tour.name}</h3>
            <div className="tour-info-search">
                <div className="tour-meta">
                    <span>📅 {tour.days} ngày</span>
                    <span>⭐ {tour.rating || 0}</span>
                    <span>👥 {tour.sold} lượt đặt</span>
                </div>
                <div className="tour-category">
                    <Tag color="blue">{tour.category}</Tag>
                </div>
                <div className="tour-services">
                    {tour.services?.slice(0, 2).map((service, idx) => (
                        <Tag key={idx} style={{ marginTop: '4px' }}>
                            {service}
                        </Tag>
                    ))}
                    {tour.services?.length > 2 && (
                        <Tag>+{tour.services.length - 2}</Tag>
                    )}
                </div>
                <div className="tour-price-search">
                    <div className="price">
                        <strong>{tour.price.toLocaleString('vi-VN')} đ</strong>
                    </div>
                    <div className="stock">
                        {tour.stock > 0 ? (
                            <span style={{ color: '#5cb85c' }}>Còn {tour.stock} chỗ</span>
                        ) : (
                            <span style={{ color: '#d9534f' }}>Hết chỗ</span>
                        )}
                    </div>
                </div>
            </div>
        </Card>
    );

    // 🌟 SỬA TẠI ĐÂY: Biến FilterSidebar thành một biến chứa JSX thay vì một Component function
    const filterSidebarContent = (
        <div className="filter-sidebar">
            <div className="filter-group">
                <label className="filter-title">Tìm Kiếm</label>
                <Input
                    placeholder="Tour, địa điểm..."
                    value={localSearch}
                    onChange={(e) => setLocalSearch(e.target.value)}
                    className="filter-input"
                />
            </div>

            <div className="filter-group">
                <label className="filter-title">Giá ({filters.minPrice.toLocaleString('vi-VN')} - {filters.maxPrice.toLocaleString('vi-VN')}đ)</label>
                <Slider
                    range
                    min={0}
                    max={10000000}
                    step={100000}
                    value={[filters.minPrice, filters.maxPrice]}
                    onChange={handlePriceChange}
                    marks={{ 0: '0đ', 10000000: '10M' }}
                />
            </div>

            <div className="filter-group">
                <label className="filter-title">Số Ngày ({filters.minDays} - {filters.maxDays} ngày)</label>
                <Slider
                    range
                    min={1}
                    max={30}
                    step={1}
                    value={[filters.minDays, filters.maxDays]}
                    onChange={handleDaysChange}
                    marks={{ 1: '1', 30: '30' }}
                />
            </div>

            <div className="filter-group">
                <label className="filter-title">Danh Mục</label>
                <Select
                    allowClear
                    placeholder="Chọn danh mục"
                    value={filters.category}
                    onChange={(value) => handleFilterChange('category', value)}
                    options={categories.map(cat => ({ value: cat, label: cat }))}
                    style={{ width: '100%' }}
                />
            </div>

            <div className="filter-group">
                <label className="filter-title">Dịch Vụ</label>
                <div className="services-list">
                    {services.map(service => (
                        <Checkbox
                            key={service}
                            checked={filters.services.includes(service)}
                            onChange={() => handleServiceToggle(service)}
                        >
                            {service}
                        </Checkbox>
                    ))}
                </div>
            </div>

            <div className="filter-group">
                <label className="filter-title">Đánh Giá Tối Thiểu</label>
                <Select
                    value={filters.minRating}
                    onChange={(value) => handleFilterChange('minRating', value)}
                    options={[
                        { value: 0, label: 'Tất cả' },
                        { value: 4, label: '⭐ 4+' },
                        { value: 4.5, label: '⭐ 4.5+' },
                        { value: 5, label: '⭐ 5' }
                    ]}
                    style={{ width: '100%' }}
                />
            </div>

            <Button
                block
                danger
                icon={<ClearOutlined />}
                onClick={handleResetFilters}
                style={{ marginTop: '20px' }}
            >
                Xóa Bộ Lọc
            </Button>
        </div>
    );

    return (
        <div className="tours-search-page">
            <Row gutter={[20, 20]} style={{ padding: '20px 20px' }}>
                {/* Desktop Filter Sidebar */}
                <Col xs={0} md={6} lg={5}>
                    {/* 🌟 Gọi biến JSX ra thay vì dùng thẻ Component */}
                    {filterSidebarContent}
                </Col>

                {/* Main Content */}
                <Col xs={24} md={18} lg={19}>
                    {/* Mobile Filter Button */}
                    <div className="mobile-filter-header">
                        <Button
                            icon={<FilterOutlined />}
                            onClick={() => setDrawerVisible(true)}
                            style={{ width: '100%', display: 'none' }}
                            className="mobile-filter-btn"
                        >
                            Bộ Lọc
                        </Button>
                    </div>

                    {/* Mobile Filter Drawer */}
                    <Drawer
                        title="Lọc Tours"
                        onClose={() => setDrawerVisible(false)}
                        open={drawerVisible}
                        placement="left"
                        className="filter-drawer"
                    >
                        {/* 🌟 Gọi biến JSX ra thay vì dùng thẻ Component */}
                        {filterSidebarContent}
                    </Drawer>

                    {/* Results Header */}
                    <div className="results-header">
                        <h2>
                            Kết quả tìm kiếm
                            {filters.searchTerm && ` cho "${filters.searchTerm}"`}
                        </h2>
                        <p>Tìm thấy {pagination.total} tour</p>
                    </div>

                    {/* Tours Grid */}
                    <Spin spinning={loading} size="large">
                        {tours.length > 0 ? (
                            <>
                                <Row gutter={[16, 16]}>
                                    {tours.map(tour => (
                                        <Col key={tour._id} xs={24} sm={12} lg={8}>
                                            <TourCard tour={tour} />
                                        </Col>
                                    ))}
                                </Row>

                                {/* Pagination */}
                                <div style={{ textAlign: 'center', marginTop: '30px' }}>
                                    <Pagination
                                        current={pagination.current}
                                        pageSize={pagination.pageSize}
                                        total={pagination.total}
                                        onChange={(page) => setPagination(prev => ({ ...prev, current: page }))}
                                        showSizeChanger={false}
                                    />
                                </div>
                            </>
                        ) : (
                            <Empty
                                description="Không tìm thấy tour phù hợp"
                                style={{ marginTop: '50px' }}
                            />
                        )}
                    </Spin>
                </Col>
            </Row>
        </div>
    );
};

export default ToursSearchPage;