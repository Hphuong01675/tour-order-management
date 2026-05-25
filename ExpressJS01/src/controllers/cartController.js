// controllers/cartController.js

/**
 * Lấy danh sách sản phẩm trong giỏ hàng từ Redis
 * Key lưu trữ: cart:${userId}
 */
const getCart = async (req, res) => {
    try {
        const userId = req.user.email; // Sử dụng email làm ID người dùng
        const redisClient = req.app.get('redis');

        // Lấy tất cả các cặp field-value (tourId-quantity) trong Hash
        const cart = await redisClient.hGetAll(`cart:${userId}`);

        // Kiểm tra nếu giỏ hàng rỗng
        if (!cart || Object.keys(cart).length === 0) {
            return res.status(200).json({
                EC: 0,
                EM: "Giỏ hàng hiện đang trống",
                data: {}
            });
        }

        return res.status(200).json({
            EC: 0,
            EM: "Lấy giỏ hàng thành công",
            data: cart
        });
    } catch (error) {
        console.error(">>> Error getCart:", error);
        return res.status(500).json({ EC: -1, EM: "Lỗi khi lấy giỏ hàng từ server" });
    }
};

/**
 * Thêm sản phẩm vào giỏ hàng
 */
const addToCart = async (req, res) => {
    try {
        const userId = req.user.email;
        const { tourId, quantity } = req.body;
        const redisClient = req.app.get('redis');

        if (!tourId || !quantity) {
            return res.status(400).json({ EC: 1, EM: "Thiếu thông tin tourId hoặc quantity" });
        }

        // Lưu vào Redis dạng hash: key = cart:email, field = tourId, value = quantity
        await redisClient.hSet(`cart:${userId}`, tourId, quantity.toString());

        return res.status(200).json({
            EC: 0,
            EM: "Đã thêm tour vào giỏ hàng"
        });
    } catch (error) {
        console.error(">>> Error addToCart:", error);
        return res.status(500).json({ EC: -1, EM: "Lỗi khi thêm vào giỏ hàng" });
    }
};

/**
 * Xóa sản phẩm khỏi giỏ hàng
 */
const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.email;
        const { tourId } = req.params;
        const redisClient = req.app.get('redis');

        await redisClient.hDel(`cart:${userId}`, tourId);

        return res.status(200).json({
            EC: 0,
            EM: "Đã xóa sản phẩm khỏi giỏ hàng"
        });
    } catch (error) {
        console.error(">>> Error removeFromCart:", error);
        return res.status(500).json({ EC: -1, EM: "Lỗi khi xóa sản phẩm" });
    }
};

module.exports = {
    getCart,
    addToCart,
    removeFromCart
};