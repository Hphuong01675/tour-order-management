const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true },
    userName: { type: String, required: true },
    tourId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'tour' },
    tourName: { type: String, required: true },
    tourPrice: { type: Number, required: true },
    quantity: { type: Number, default: 1 },
    totalPrice: { type: Number, required: true },

    // CẬP NHẬT MỚI:
    status: {
        type: Number, // 1: Mới, 2: Xác nhận, 3: Chuẩn bị, 4: Giao hàng, 5: Hoàn tất, 6: Hủy
        default: 1
    },
    paymentMethod: { type: String, enum: ['COD', 'VNPAY'], default: 'COD' },
    history: [{
        status: Number,
        updatedAt: { type: Date, default: Date.now },
        note: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('booking', bookingSchema);