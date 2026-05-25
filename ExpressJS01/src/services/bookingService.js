const Booking = require("../models/booking");
const Tour = require("../models/tour");

// Tạo booking mới (User đặt tour)
const createBookingService = async (userId, userEmail, userName, tourId, quantity, numberOfPeople, notes, startDate) => {
    try {
        // Kiểm tra tour tồn tại
        const tour = await Tour.findById(tourId);
        if (!tour) {
            return {
                EC: 1,
                EM: "Tour không tìm thấy"
            };
        }

        // Kiểm tra stock
        if (tour.stock < quantity) {
            return {
                EC: 1,
                EM: `Không đủ chỗ. Chỉ còn ${tour.stock} chỗ`
            };
        }

        // Tính tổng giá
        const totalPrice = tour.price * quantity;

        // Tạo booking với trạng thái mặc định là 1 (Mới) và lưu lịch sử khởi tạo
        const booking = await Booking.create({
            userId,
            userEmail,
            userName,
            tourId: tourId,
            tourName: tour.name,
            tourPrice: tour.price,
            quantity,
            totalPrice,
            numberOfPeople: numberOfPeople || quantity,
            notes,
            startDate: startDate || new Date(),
            status: 1,
            history: [{ status: 1, note: "Đơn hàng được đặt thành công" }]
        });

        // Cập nhật stock tour
        await Tour.findByIdAndUpdate(tourId, {
            $inc: { stock: -quantity, sold: +quantity }
        });

        return {
            EC: 0,
            EM: "Đặt tour thành công!",
            data: booking
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Lỗi khi đặt tour"
        };
    }
};

// Lấy danh sách tour đã đặt của user
const getUserBookingsService = async (userEmail, page = 1, limit = 10) => {
    try {
        const skip = (page - 1) * limit;

        const bookings = await Booking.find({ userEmail })
            .populate('tourId', 'name description category images')
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 }); // Ưu tiên hiển thị đơn mới nhất lên đầu

        const total = await Booking.countDocuments({ userEmail });

        return {
            EC: 0,
            EM: "Danh sách booking của user",
            data: bookings,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Lỗi khi lấy danh sách booking"
        };
    }
};

// Lấy chi tiết booking
const getBookingDetailService = async (bookingId, userEmail) => {
    try {
        const booking = await Booking.findOne({
            _id: bookingId,
            userEmail
        }).populate('tourId');

        if (!booking) {
            return {
                EC: 1,
                EM: "Booking không tìm thấy"
            };
        }

        return {
            EC: 0,
            EM: "Chi tiết booking",
            data: booking
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Lỗi khi lấy chi tiết booking"
        };
    }
};

// Hủy booking theo logic thời gian và phân cấp trạng thái
const cancelBookingService = async (bookingId, userEmail) => {
    try {
        const booking = await Booking.findOne({
            _id: bookingId,
            userEmail
        });

        if (!booking) {
            return {
                EC: 1,
                EM: "Booking không tìm thấy"
            };
        }

        // 1. Kiểm tra giới hạn thời gian hủy (30 phút)
        const now = new Date();
        const createdTime = new Date(booking.createdAt);
        const timeDiffInMinutes = (now - createdTime) / (1000 * 60);

        if (timeDiffInMinutes > 30) {
            return {
                EC: 1,
                EM: "Đã quá hạn 30 phút kể từ lúc đặt đơn. Vui lòng liên hệ shop để được hỗ trợ."
            };
        }

        // 2. Chặn các trạng thái không được phép tác động thêm
        if (booking.status === 6) {
            return { EC: 1, EM: "Booking đã được hủy trước đó" };
        }
        if (booking.status === 7) {
            return { EC: 1, EM: "Đơn hàng đang trong trạng thái chờ duyệt hủy" };
        }
        if (booking.status === 4 || booking.status === 5) {
            return { EC: 1, EM: "Đơn hàng đang giao hoặc đã hoàn tất, không thể hủy." };
        }

        // 3. Nếu đang ở trạng thái 3 (Chuẩn bị hàng), chỉ ghi nhận yêu cầu (Trạng thái 7)
        if (booking.status === 3) {
            await Booking.updateOne(
                { _id: bookingId },
                {
                    status: 7,
                    $push: { history: { status: 7, note: "Gửi yêu cầu hủy đơn cho shop (do đang chuẩn bị hàng)" } }
                }
            );
            return { EC: 0, EM: "Đã gửi yêu cầu hủy đơn cho shop giải quyết!" };
        }

        // 4. Các trường hợp còn lại (1, 2) cho phép hủy trực tiếp
        // Hoàn lại stock
        await Tour.findByIdAndUpdate(booking.tourId, {
            $inc: { stock: +booking.quantity, sold: -booking.quantity }
        });

        // Cập nhật status sang 6 (Hủy) và lưu lịch sử
        await Booking.updateOne(
            { _id: bookingId },
            {
                status: 6,
                $push: { history: { status: 6, note: "Người dùng tự hủy đơn hàng thành công" } }
            }
        );

        return {
            EC: 0,
            EM: "Hủy booking thành công"
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Lỗi khi hủy booking"
        };
    }
};

// Cập nhật status booking (Admin only)
const updateBookingStatusService = async (bookingId, newStatus) => {
    try {
        const statusNum = Number(newStatus);
        const validStatuses = [1, 2, 3, 4, 5, 6, 7]; // 1: Mới, 2: Xác nhận, 3: Chuẩn bị, 4: Giao, 5: Hoàn tất, 6: Hủy, 7: Chờ duyệt hủy

        if (!validStatuses.includes(statusNum)) {
            return {
                EC: 1,
                EM: "Status không hợp lệ"
            };
        }

        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return { EC: 1, EM: "Không tìm thấy đơn hàng" };
        }

        // Cập nhật stock nếu Admin duyệt yêu cầu hủy (từ 7 sang 6)
        if (booking.status === 7 && statusNum === 6) {
            await Tour.findByIdAndUpdate(booking.tourId, {
                $inc: { stock: +booking.quantity, sold: -booking.quantity }
            });
        }

        // Ghi log chi tiết
        let note = `Trạng thái cập nhật: ${statusNum}`;
        if (statusNum === 2) note = "Đơn hàng đã được xác nhận";
        if (statusNum === 3) note = "Shop đang chuẩn bị hàng";
        if (statusNum === 4) note = "Bắt đầu giao hàng";
        if (statusNum === 5) note = "Giao hàng thành công";
        if (statusNum === 6) note = "Đơn hàng đã bị hủy bỏ";

        await Booking.updateOne(
            { _id: bookingId },
            {
                status: statusNum,
                $push: { history: { status: statusNum, note: note } }
            }
        );

        return {
            EC: 0,
            EM: "Cập nhật status thành công"
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Lỗi khi cập nhật status"
        };
    }
};

module.exports = {
    createBookingService,
    getUserBookingsService,
    getBookingDetailService,
    cancelBookingService,
    updateBookingStatusService
};