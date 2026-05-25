const redis = require('redis');
const client = redis.createClient();

const addToCart = async (userId, tourId, quantity) => {
    await client.hSet(`cart:${userId}`, tourId, quantity);
    return { EC: 0, EM: "Đã thêm vào giỏ hàng" };
};

const getCart = async (userId) => {
    return await client.hGetAll(`cart:${userId}`);
};

module.exports = { addToCart, getCart };