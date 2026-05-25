require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const redis = require('redis');
const configViewEngine = require('./config/viewEngine');
const apiRoutes = require('./routes/api');
const connection = require('./config/database');
const { getHomepage } = require('./controllers/homeController');
const Booking = require('./models/booking');

const app = express();
const port = process.env.PORT || 8888;

// 1. Cấu hình Redis an toàn
const redisClient = redis.createClient({
    url: process.env.REDIS_URL || 'redis://localhost:6379'
});

// Thêm sự kiện lắng nghe lỗi để server không bị crash
redisClient.on('error', (err) => console.log('>>> Redis Client Error', err));

(async () => {
    try {
        await redisClient.connect();
        console.log(">>> Connected to Redis successfully!");
        app.set('redis', redisClient);
    } catch (error) {
        console.log(">>> Redis connection failed. Giỏ hàng sẽ không hoạt động (ignore if not needed).");
    }
})();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

configViewEngine(app);

// 2. Khai báo Routes
const webAPI = express.Router();
webAPI.get("/", getHomepage);
app.use('/', webAPI);
app.use('/v1/api/', apiRoutes);

// 3. Cron Job
cron.schedule('* * * * *', async () => {
    const thirtyMinsAgo = new Date(Date.now() - 30 * 60 * 1000);
    try {
        await Booking.updateMany(
            { status: 1, createdAt: { $lt: thirtyMinsAgo } },
            {
                status: 2,
                $push: { history: { status: 2, note: "Tự động xác nhận sau 30 phút" } }
            }
        );
    } catch (error) {
        console.error(">>> Cron Job Error:", error);
    }
});

// 4. Khởi chạy server
(async () => {
    try {
        await connection();
        app.listen(port, () => {
            console.log(`Backend Nodejs App listening on port ${port}`);
        });
    } catch (error) {
        console.log(">>> Error connect to DB: ", error);
    }
})();