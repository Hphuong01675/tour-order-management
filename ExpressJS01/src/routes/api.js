const express = require('express');
const { createUser, handleLogin, getUser,
    getAccount, sendOTPRegistration, verifyOTPRegistration,
    sendOTPPasswordReset, verifyOTPPasswordReset, resetPassword
} = require('../controllers/userController');
const {
    getAllTours, getFeaturedTours, getHotSellingTours, getDiscountedTours,
    searchTours, filterTours, getTourDetail, getSimilarTours,
    getCategories, getServices, getToursByCategory, getTopSellingTours, getTopViewedTours
} = require('../controllers/tourController');
const {
    createBooking, getUserBookings, getBookingDetail, cancelBooking, updateBookingStatus
} = require('../controllers/bookingController');
// Import mới cho Giỏ hàng
const { getCart, addToCart, removeFromCart } = require('../controllers/cartController');

const auth = require('../middleware/auth');

const routerAPI = express.Router();
const { createOrder } = require('../controllers/checkoutController');
// Routes that don't require auth
routerAPI.post("/register", createUser);
routerAPI.post("/login", handleLogin);
routerAPI.post("/send-otp-registration", sendOTPRegistration);
routerAPI.post("/verify-otp-registration", verifyOTPRegistration);
routerAPI.post("/send-otp-password-reset", sendOTPPasswordReset);
routerAPI.post("/verify-otp-password-reset", verifyOTPPasswordReset);
routerAPI.post("/reset-password", resetPassword);

// Routes that require auth
routerAPI.get("/", auth, (req, res) => {
    const name = req?.user?.name ?? "Guest";
    return res.status(200).json(`${name}! Hello world! HomePage API`);
});

routerAPI.get("/user", auth, getUser);
routerAPI.get("/account", auth, getAccount);

// ======================== CART ROUTES (Redis) ========================
routerAPI.get("/cart", auth, getCart);
routerAPI.post("/cart/add", auth, addToCart);
routerAPI.delete("/cart/remove/:tourId", auth, removeFromCart);

// ======================== TOUR ROUTES - Public ========================
routerAPI.get("/tours-categories", getCategories);
routerAPI.get("/tours-services", getServices);
routerAPI.get("/tours/featured", getFeaturedTours);
routerAPI.get("/tours/hot-selling", getHotSellingTours);
routerAPI.get("/tours/top-selling", getTopSellingTours);
routerAPI.get("/tours/top-viewed", getTopViewedTours);
routerAPI.get("/tours/discounted", getDiscountedTours);
routerAPI.get("/tours/search", searchTours);
routerAPI.post("/tours/filter", filterTours);
routerAPI.get("/tours/category/:category", getToursByCategory);
routerAPI.get("/tours", getAllTours);
routerAPI.get("/tours/:tourId/similar", getSimilarTours);
routerAPI.get("/tours/:tourId", getTourDetail);

// ======================== BOOKING ROUTES - Protected ========================
routerAPI.get("/user/bookings", auth, getUserBookings);
routerAPI.post("/tours/:tourId/book", auth, createBooking);
routerAPI.get("/bookings/:bookingId", auth, getBookingDetail);


// Thêm vào routerAPI:
routerAPI.post("/checkout", auth, createOrder);
// Hủy booking (Bao gồm logic kiểm tra trước 30 phút đã cập nhật trong Service)
routerAPI.put("/bookings/:bookingId/cancel", auth, cancelBooking);

// Cập nhật status booking (Dùng cho theo dõi đơn hàng)
routerAPI.put("/bookings/:bookingId/status", auth, updateBookingStatus);
routerAPI.post("/cart/add", auth, addToCart);
routerAPI.get("/cart", auth, getCart);
routerAPI.post("/checkout", auth, createOrder);
module.exports = routerAPI;