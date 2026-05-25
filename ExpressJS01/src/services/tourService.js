const Tour = require("../models/tour");

// Lấy danh sách tất cả tour với phân trang
const getAllToursService = async (page = 1, limit = 10) => {
    try {
        const skip = (page - 1) * limit;
        const result = await Tour.find({})
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Tour.countDocuments();

        return {
            EC: 0,
            EM: "All tours fetched successfully",
            data: result,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching all tours"
        };
    }
}

// Lấy tour nổi bật (featured)
const getFeaturedToursService = async (limit = 6) => {
    try {
        const result = await Tour.find({ isFeatured: true })
            .limit(limit)
            .sort({ createdAt: -1 });

        return {
            EC: 0,
            EM: "Featured tours fetched successfully",
            data: result
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching featured tours"
        };
    }
}

// Lấy tour bán chạy nhất (hot selling)
const getHotSellingToursService = async (limit = 6) => {
    try {
        const result = await Tour.find({ isHotSelling: true })
            .limit(limit)
            .sort({ sold: -1 });

        return {
            EC: 0,
            EM: "Hot selling tours fetched successfully",
            data: result
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching hot selling tours"
        };
    }
}

// Lấy tour khuyến mãi (discount)
const getDiscountedToursService = async (limit = 6) => {
    try {
        const result = await Tour.find({ discount: { $gt: 0 } })
            .limit(limit)
            .sort({ discount: -1, createdAt: -1 });

        return {
            EC: 0,
            EM: "Discounted tours fetched successfully",
            data: result
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching discounted tours"
        };
    }
}

// Tìm kiếm tour theo tên
const searchToursByNameService = async (searchTerm, page = 1, limit = 10) => {
    try {
        const skip = (page - 1) * limit;
        const regex = new RegExp(searchTerm, "i");

        const result = await Tour.find({
            $or: [
                { name: { $regex: regex } },
                { description: { $regex: regex } }
            ]
        })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Tour.countDocuments({
            $or: [
                { name: { $regex: regex } },
                { description: { $regex: regex } }
            ]
        });

        return {
            EC: 0,
            EM: "Search results fetched successfully",
            data: result,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error searching tours"
        };
    }
}

// Lọc tour theo nhiều điều kiện
const filterToursService = async (filters, page = 1, limit = 10) => {
    try {
        const skip = (page - 1) * limit;
        let query = {};

        // Lọc theo giá
        if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            query.price = {};
            if (filters.minPrice) query.price.$gte = filters.minPrice;
            if (filters.maxPrice) query.price.$lte = filters.maxPrice;
        }

        // Lọc theo số ngày
        if (filters.minDays !== undefined || filters.maxDays !== undefined) {
            query.days = {};
            if (filters.minDays) query.days.$gte = filters.minDays;
            if (filters.maxDays) query.days.$lte = filters.maxDays;
        }

        // Lọc theo danh mục
        if (filters.category) {
            query.category = filters.category;
        }

        // Lọc theo dịch vụ
        if (filters.services && filters.services.length > 0) {
            query.services = { $in: filters.services };
        }

        // Lọc theo rating
        if (filters.minRating) {
            query.rating = { $gte: filters.minRating };
        }

        // Tìm kiếm theo tên
        if (filters.searchTerm) {
            const regex = new RegExp(filters.searchTerm, "i");
            query.$or = [
                { name: { $regex: regex } },
                { description: { $regex: regex } }
            ];
        }

        const result = await Tour.find(query)
            .skip(skip)
            .limit(limit)
            .sort(filters.sortBy || { createdAt: -1 });

        const total = await Tour.countDocuments(query);

        return {
            EC: 0,
            EM: "Tours filtered successfully",
            data: result,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error filtering tours"
        };
    }
}

// Lấy chi tiết tour
const getTourDetailService = async (tourId) => {
    try {
        const result = await Tour.findById(tourId);

        if (!result) {
            return {
                EC: 1,
                EM: "Tour not found"
            };
        }

        return {
            EC: 0,
            EM: "Tour detail fetched successfully",
            data: result
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching tour detail"
        };
    }
}

// Lấy tour tương tự (cùng danh mục)
const getSimilarToursService = async (tourId, limit = 4) => {
    try {
        const tour = await Tour.findById(tourId);

        if (!tour) {
            return {
                EC: 1,
                EM: "Tour not found"
            };
        }

        const result = await Tour.find({
            category: tour.category,
            _id: { $ne: tourId }
        })
            .limit(limit)
            .sort({ createdAt: -1 });

        return {
            EC: 0,
            EM: "Similar tours fetched successfully",
            data: result
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching similar tours"
        };
    }
}

// Lấy danh sách danh mục
const getCategoriesService = async () => {
    try {
        const categories = await Tour.distinct('category');

        return {
            EC: 0,
            EM: "Categories fetched successfully",
            data: categories
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching categories"
        };
    }
}

// Lấy danh sách dịch vụ
const getServicesService = async () => {
    try {
        const tours = await Tour.find({}, { services: 1 });
        const allServices = new Set();

        tours.forEach(tour => {
            if (tour.services && tour.services.length > 0) {
                tour.services.forEach(service => {
                    allServices.add(service);
                });
            }
        });

        return {
            EC: 0,
            EM: "Services fetched successfully",
            data: Array.from(allServices)
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching services"
        };
    }
}

// Lấy tour theo danh mục với phân trang (lazy loading)
const getToursByCategoryService = async (category, page = 1, limit = 10) => {
    try {
        const skip = (page - 1) * limit;
        const result = await Tour.find({ category })
            .skip(skip)
            .limit(limit)
            .sort({ createdAt: -1 });

        const total = await Tour.countDocuments({ category });

        return {
            EC: 0,
            EM: "Tours by category fetched successfully",
            data: result,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching tours by category"
        };
    }
}

// Lấy top 10 tour bán chạy nhất với phân trang
const getTopSellingToursService = async (page = 1, limit = 5) => {
    try {
        const skip = (page - 1) * limit;
        const result = await Tour.find({})
            .sort({ sold: -1 })
            .limit(10)
            .lean();

        // Chia thành các trang cho carousel pagination
        const paginatedResult = result.slice(skip, skip + limit);

        return {
            EC: 0,
            EM: "Top selling tours fetched successfully",
            data: paginatedResult,
            allTours: result,
            pagination: {
                total: Math.min(result.length, 10),
                page,
                limit,
                totalPages: Math.ceil(Math.min(result.length, 10) / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching top selling tours"
        };
    }
}

// Lấy top 10 tour xem nhiều nhất với phân trang
const getTopViewedToursService = async (page = 1, limit = 5) => {
    try {
        const skip = (page - 1) * limit;
        const result = await Tour.find({})
            .sort({ views: -1 })
            .limit(10)
            .lean();

        // Chia thành các trang cho carousel pagination
        const paginatedResult = result.slice(skip, skip + limit);

        return {
            EC: 0,
            EM: "Top viewed tours fetched successfully",
            data: paginatedResult,
            allTours: result,
            pagination: {
                total: Math.min(result.length, 10),
                page,
                limit,
                totalPages: Math.ceil(Math.min(result.length, 10) / limit)
            }
        };
    } catch (error) {
        console.log(error);
        return {
            EC: -1,
            EM: error.message || "Error fetching top viewed tours"
        };
    }
}

module.exports = {
    getAllToursService,
    getFeaturedToursService,
    getHotSellingToursService,
    getDiscountedToursService,
    searchToursByNameService,
    filterToursService,
    getTourDetailService,
    getSimilarToursService,
    getCategoriesService,
    getServicesService,
    getToursByCategoryService,
    getTopSellingToursService,
    getTopViewedToursService
}

