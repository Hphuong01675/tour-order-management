import React, { useContext, useState } from 'react';
import {
    UsergroupAddOutlined,
    HomeOutlined,
    SettingOutlined,
    ShoppingOutlined,
    SearchOutlined,
    HistoryOutlined // Thêm icon lịch sử
} from '@ant-design/icons';
import { Menu, Input, Badge } from 'antd';
import { Link, useNavigate } from 'react-router-dom';

import { AuthContext } from '../context/auth.context';
import { CartContext } from '../context/cart.context';
import './header.css';

const Header = () => {
    const navigate = useNavigate();
    const { auth, setAuth } = useContext(AuthContext);
    const cartContext = useContext(CartContext);
    const totalItems = cartContext?.totalItems || 0;
    const [searchValue, setSearchValue] = useState('');
    console.log(">>> check auth: ", auth)

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchValue.trim()) {
            navigate(`/tours-search?q=${encodeURIComponent(searchValue)}`);
            setSearchValue('');
        }
    };

    const items = [
        {
            label: <Link to={"/"}>Trang chủ</Link>,
            key: 'home',
            icon: <HomeOutlined />,
        },
        {
            label: <Link to={"/cart"}>Giỏ hàng</Link>,
            key: 'cart',
            icon: <Badge count={totalItems || 0} offset={[0, 0]}>
                <ShoppingOutlined />
            </Badge>,
        },
        {
            label: "Tours",
            key: 'tours',
            icon: <ShoppingOutlined />,
            children: [
                {
                    label: <Link to={"/tours"}>Tìm kiếm & Lọc</Link>,
                    key: 'tours-search',
                },
                {
                    label: <Link to={"/all-tours"}>Tất cả Tours (Lazy Load)</Link>,
                    key: 'all-tours',
                },
                {
                    label: <Link to={"/tours-by-category"}>Tours Theo Danh Mục (Lazy Load)</Link>,
                    key: 'tours-by-category',
                },
            ]
        },
        ...(auth.isAuthenticated ? [{
            label: <Link to={"/user"}>Người dùng</Link>,
            key: 'user',
            icon: <UsergroupAddOutlined />,
        }] : []),
        {
            label: auth.isAuthenticated
                ? `Xin chào ${auth?.user?.name || auth?.user?.email || "User"}`
                : "Tài khoản",
            key: 'SubMenu',
            icon: <SettingOutlined />,
            children: [
                ...(auth.isAuthenticated ? [
                    // Thêm Lịch sử mua hàng vào đây
                    {
                        label: <Link to={"/my-bookings"}>Lịch sử mua hàng</Link>,
                        key: 'my-bookings',
                        icon: <HistoryOutlined />
                    },
                    {
                        label: <span onClick={() => {
                            localStorage.removeItem("access_token");
                            setAuth({
                                isAuthenticated: false,
                                user: {
                                    email: "",
                                    name: ""
                                }
                            })
                            navigate("/");
                        }}>Đăng xuất</span>,
                        key: 'logout',
                    }
                ] : [
                    {
                        label: <Link to={"/login"}>Đăng nhập</Link>,
                        key: 'login',
                    },
                    {
                        label: <Link to={"/register"}>Đăng ký</Link>,
                        key: 'register',
                    },
                ]),
            ],
        },
    ];

    const [current, setCurrent] = useState('home');

    const onClick = (e) => {
        setCurrent(e.key);
    };

    return (
        <div className="header-container">
            <Menu onClick={onClick} selectedKeys={[current]} mode="horizontal" items={items} />
            <div className="search-container">
                <Input
                    size="large"
                    placeholder="Tìm kiếm tour..."
                    prefix={<SearchOutlined />}
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onKeyDown={handleSearch}
                    style={{ width: '300px' }}
                />
            </div>
        </div>
    );
};

export default Header;