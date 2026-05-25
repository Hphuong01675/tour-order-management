const Booking = require('../models/booking');
const Tour = require('../models/tour');

const createOrder = async (req, res) => {
    try {
        // items lấy từ frontend: [{_id, name, price, images, quantity}]
        const { paymentMethod, notes, items } = req.body;
        const userId = req.user.email;
        const userEmail = req.user.email;
        const userName = req.user.name;

        if (!items || items.length === 0) {
            return res.status(400).json({ EC: 1, EM: "Giỏ hàng trống" });
        }

        const bookingsToCreate = [];

        // Lặp qua từng item trong giỏ hàng để tạo đơn và trừ số lượng tồn kho
        for (const item of items) {
            bookingsToCreate.push({
                userId,
                userEmail,
                userName,
                tourId: item._id, // Lấy ID của tour từ item
                tourName: item.name,
                tourPrice: item.price,
                quantity: item.quantity,
                totalPrice: item.price * item.quantity,
                status: 1, // 1: Mới
                paymentMethod: paymentMethod || 'COD',
                notes: notes || ''
            });

            // Trừ stock (số chỗ còn lại) và cộng dồn số lượng đã bán (sold)
            await Tour.findByIdAndUpdate(item._id, {
                $inc: { stock: -item.quantity, sold: +item.quantity }
            });
        }

        // Lưu tất cả các booking vào Database
        const newBookings = await Booking.insertMany(bookingsToCreate);

        return res.status(200).json({
            EC: 0,
            EM: "Đặt hàng thành công",
            data: newBookings
        });

    } catch (error) {
        console.error(">>> Lỗi khi checkout:", error);
        return res.status(500).json({
            EC: -1,
            EM: "Lỗi hệ thống khi thanh toán"
        });
    }
};

module.exports = { createOrder };