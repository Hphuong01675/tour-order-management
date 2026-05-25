import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles/global.css';

import { createBrowserRouter, RouterProvider, Navigate, Link } from "react-router-dom";
import { AuthWrapper, AuthContext } from './components/context/auth.context.jsx';
import { CartWrapper } from './components/context/cart.context.jsx';
import { useContext } from 'react';
import { Result, Button } from 'antd'; // Tải thêm component cho trang 404

// Pages
import RegisterPage from './pages/register.jsx';
import UserPage from './pages/user.jsx';
import HomePage from './pages/home.jsx';
import LoginPage from './pages/login.jsx';
import VerifyOTPPage from './pages/verify-otp.jsx';
import ForgotPasswordPage from './pages/forgot-password.jsx';
import ResetPasswordPage from './pages/reset-password.jsx';
import ToursSearchPage from './pages/tours-search.jsx';
import TourDetailPage from './pages/tour-detail.jsx';
import ToursLazyLoadPage from './pages/category-lazy-load.jsx';
import AllToursLazyLoadPage from './pages/all-tours-lazy-load.jsx';
import CartPage from './pages/CartPage.jsx';
import CheckoutPage from './pages/CheckoutPage.jsx';
import MyBookingsPage from './pages/my-bookings.jsx'; // Import trang lịch sử mua hàng

// Tạo Component 404 Not Found hiển thị khi gõ sai đường dẫn
const NotFoundPage = () => {
    return (
        <Result
            status="404"
            title="404"
            subTitle="Xin lỗi, trang bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ."
            extra={
                <Button type="primary">
                    <Link to="/">Quay lại Trang chủ</Link>
                </Button>
            }
        />
    );
};

// Component bảo vệ Route
const ProtectedRoute = ({ children }) => {
    const { auth } = useContext(AuthContext);
    if (!auth.isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        errorElement: <NotFoundPage />, // Gắn màn hình lỗi 404 vào đây
        children: [
            { index: true, element: <HomePage /> },
            { path: "tours", element: <ToursSearchPage /> },
            { path: "tours-search", element: <ToursSearchPage /> },
            { path: "tours-by-category", element: <ToursLazyLoadPage /> },
            { path: "all-tours", element: <AllToursLazyLoadPage /> },
            { path: "tours/:tourId", element: <TourDetailPage /> },
            // Các trang cần đăng nhập
            {
                path: "user",
                element: <ProtectedRoute><UserPage /></ProtectedRoute>,
            },
            {
                path: "cart",
                element: <ProtectedRoute><CartPage /></ProtectedRoute>,
            },
            {
                path: "checkout",
                element: <ProtectedRoute><CheckoutPage /></ProtectedRoute>,
            },
            // Thêm route Lịch sử mua hàng
            {
                path: "my-bookings",
                element: <ProtectedRoute><MyBookingsPage /></ProtectedRoute>,
            },
        ],
    },
    { path: "register", element: <RegisterPage /> },
    { path: "login", element: <LoginPage /> },
    { path: "verify-otp", element: <VerifyOTPPage /> },
    { path: "forgot-password", element: <ForgotPasswordPage /> },
    { path: "reset-password", element: <ResetPasswordPage /> },
]);

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <AuthWrapper>
            <CartWrapper>
                <RouterProvider router={router} />
            </CartWrapper>
        </AuthWrapper>
    </React.StrictMode>,
)