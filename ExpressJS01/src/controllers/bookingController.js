const {
    createBookingService,
    getUserBookingsService,
    getBookingDetailService,
    cancelBookingService,
    updateBookingStatusService
} = require("../services/bookingService");

// Tạo booking mới
const createBooking = async (req, res) => {
    const { tourId, quantity, numberOfPeople, notes, startDate } = req.body;
    const userEmail = req.user.email;
    const userName = req.user.name;
    const userId = req.user.email; // Sử dụng email làm ID

    if (!tourId || !quantity) {
        return res.status(400).json({
            EC: 1,
            EM: "tourId và quantity là bắt buộc"
        });
    }

    const data = await createBookingService(
        userId,
        userEmail,
        userName,
        tourId,
        quantity,
        numberOfPeople,
        notes,
        startDate
    );
    return res.status(200).json(data);
};

// Lấy danh sách booking của user
const getUserBookings = async (req, res) => {
    const userEmail = req.user.email;
    const { page = 1, limit = 10 } = req.query;

    const data = await getUserBookingsService(userEmail, page, limit);
    return res.status(200).json(data);
};

// Lấy chi tiết booking
const getBookingDetail = async (req, res) => {
    const { bookingId } = req.params;
    const userEmail = req.user.email;

    const data = await getBookingDetailService(bookingId, userEmail);
    return res.status(200).json(data);
};

// Hủy booking
const cancelBooking = async (req, res) => {
    const { bookingId } = req.params;
    const userEmail = req.user.email;

    const data = await cancelBookingService(bookingId, userEmail);
    return res.status(200).json(data);
};

// Cập nhật status booking (Admin only)
const updateBookingStatus = async (req, res) => {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!status) {
        return res.status(400).json({
            EC: 1,
            EM: "Status là bắt buộc"
        });
    }

    const data = await updateBookingStatusService(bookingId, status);
    return res.status(200).json(data);
};

module.exports = {
    createBooking,
    getUserBookings,
    getBookingDetail,
    cancelBooking,
    updateBookingStatus
};

