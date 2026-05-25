require('dotenv').config();
const mongoose = require('mongoose');
const Tour = require('./models/tour'); // Đảm bảo mô hình tour được import chính xác
const connection = require('./config/database'); // Import cấu hình kết nối database của dự án

const sampleTours = [
    {
        name: "Tour Hà Nội - Vịnh Hạ Long 3 ngày 2 đêm",
        description: "Khám phá kỳ quan thiên nhiên thế giới Vịnh Hạ Long.",
        price: 2500000,
        discount: 15,
        days: 3,
        category: "Hạ Long",
        images: [
            "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1493558103817-58b2924bce98?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Du thuyền", "Khách sạn", "Ăn uống"],
        stock: 50,
        sold: 120,
        rating: 4.8,
        reviews: 245,
        isFeatured: true,
        isHotSelling: true
    },

    {
        name: "Tour Sapa - Fansipan 2 ngày 1 đêm",
        description: "Chinh phục đỉnh Fansipan và khám phá Tây Bắc.",
        price: 1800000,
        discount: 10,
        days: 2,
        category: "Sapa",
        images: [
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Cáp treo", "Homestay", "HDV"],
        stock: 30,
        sold: 78,
        rating: 4.6,
        reviews: 156,
        isFeatured: false,
        isHotSelling: true
    },

    {
        name: "Tour Ninh Bình - Tràng An 2 ngày 1 đêm",
        description: "Khám phá Tràng An và Hang Múa tuyệt đẹp.",
        price: 1100000,
        discount: 12,
        days: 2,
        category: "Ninh Bình",
        images: [
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Xe đưa đón", "Buffet", "Vé tham quan"],
        stock: 60,
        sold: 189,
        rating: 4.7,
        reviews: 241,
        isFeatured: true,
        isHotSelling: true
    },

    {
        name: "Tour Đà Nẵng - Hội An - Bà Nà Hills 4 ngày 3 đêm",
        description: "Check-in Cầu Vàng và phố cổ Hội An.",
        price: 3500000,
        discount: 5,
        days: 4,
        category: "Đà Nẵng",
        images: [
            "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1493558103817-58b2924bce98?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Khách sạn", "Cáp treo", "Ăn sáng"],
        stock: 45,
        sold: 312,
        rating: 4.9,
        reviews: 420,
        isFeatured: true,
        isHotSelling: true
    },

    {
        name: "Tour Phú Quốc 3 ngày 2 đêm",
        description: "Thiên đường biển đảo nghỉ dưỡng cao cấp.",
        price: 4200000,
        discount: 20,
        days: 3,
        category: "Phú Quốc",
        images: [
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1493558103817-58b2924bce98?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Resort", "Lặn san hô", "Hải sản"],
        stock: 40,
        sold: 215,
        rating: 4.8,
        reviews: 198,
        isFeatured: true,
        isHotSelling: false
    },

    {
        name: "Tour Đà Lạt Ngàn Hoa 3 ngày 2 đêm",
        description: "Thành phố mộng mơ với khí hậu se lạnh.",
        price: 2200000,
        discount: 8,
        days: 3,
        category: "Đà Lạt",
        images: [
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["BBQ", "Khách sạn", "Check-in"],
        stock: 35,
        sold: 142,
        rating: 4.7,
        reviews: 175,
        isFeatured: false,
        isHotSelling: true
    },

    {
        name: "Tour Nha Trang 3 ngày 2 đêm",
        description: "Biển xanh cát trắng và vui chơi VinWonders.",
        price: 3200000,
        discount: 18,
        days: 3,
        category: "Nha Trang",
        images: [
            "https://images.unsplash.com/photo-1493558103817-58b2924bce98?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["VinWonders", "Buffet", "Resort"],
        stock: 55,
        sold: 201,
        rating: 4.8,
        reviews: 267,
        isFeatured: true,
        isHotSelling: true
    },

    {
        name: "Tour Huế Cố Đô 2 ngày 1 đêm",
        description: "Khám phá Đại Nội và ẩm thực Huế.",
        price: 1700000,
        discount: 7,
        days: 2,
        category: "Huế",
        images: [
            "https://images.unsplash.com/photo-1521295121783-8a321d551ad2?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Khách sạn", "Ăn đặc sản", "Vé tham quan"],
        stock: 25,
        sold: 90,
        rating: 4.5,
        reviews: 110,
        isFeatured: false,
        isHotSelling: false
    },

    {
        name: "Tour Cần Thơ Miền Tây 2 ngày 1 đêm",
        description: "Trải nghiệm chợ nổi và văn hóa miền sông nước.",
        price: 1500000,
        discount: 9,
        days: 2,
        category: "Miền Tây",
        images: [
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Tàu chợ nổi", "Ăn trái cây", "Homestay"],
        stock: 45,
        sold: 132,
        rating: 4.6,
        reviews: 143,
        isFeatured: true,
        isHotSelling: true
    },

    {
        name: "Tour Mộc Châu 3 ngày 2 đêm",
        description: "Khám phá đồi chè và thiên nhiên Tây Bắc.",
        price: 2100000,
        discount: 11,
        days: 3,
        category: "Mộc Châu",
        images: [
            "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1433086966358-54859d0ed716?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=800&q=80"
        ],
        services: ["Xe du lịch", "BBQ", "Homestay"],
        stock: 38,
        sold: 118,
        rating: 4.7,
        reviews: 159,
        isFeatured: true,
        isHotSelling: false
    }
];

const seedDatabase = async () => {
    try {
        if (typeof connection === 'function') {
            await connection();
        } else {
            await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/tour_booking');
        }
        console.log(">>> Đã kết nối tới MongoDB thành công (Seed Mode)");

        // 1. Xóa toàn bộ dữ liệu tours cũ
        await Tour.deleteMany({});
        console.log(">>> Đã dọn dẹp sạch toàn bộ danh sách Tour cũ");

        // 2. Insert mảng dữ liệu mẫu ảnh tĩnh CDN mới
        const result = await Tour.insertMany(sampleTours);
        console.log(`>>> Nạp dữ liệu hoàn tất! Khởi tạo thành công ${result.length} Tour du lịch đa hình ảnh.`);

        process.exit(0);
    } catch (error) {
        console.error(">>> Thao tác chạy lệnh Seed thất bại: ", error);
        process.exit(1);
    }
};

seedDatabase();