const {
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
} = require("../services/tourService");

// Lấy tất cả tour
const getAllTours = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    const data = await getAllToursService(page, limit);
    return res.status(200).json(data);
}

// Lấy tour nổi bật
const getFeaturedTours = async (req, res) => {
    const { limit = 6 } = req.query;
    const data = await getFeaturedToursService(limit);
    return res.status(200).json(data);
}

// Lấy tour bán chạy nhất
const getHotSellingTours = async (req, res) => {
    const { limit = 6 } = req.query;
    const data = await getHotSellingToursService(limit);
    return res.status(200).json(data);
}

// Lấy tour khuyến mãi
const getDiscountedTours = async (req, res) => {
    const { limit = 6 } = req.query;
    const data = await getDiscountedToursService(limit);
    return res.status(200).json(data);
}

// Tìm kiếm tour
const searchTours = async (req, res) => {
    const { searchTerm, page = 1, limit = 10 } = req.query;

    if (!searchTerm) {
        return res.status(400).json({
            EC: 1,
            EM: "Search term is required"
        });
    }

    const data = await searchToursByNameService(searchTerm, page, limit);
    return res.status(200).json(data);
}

// Lọc tour
const filterTours = async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    const filters = {
        minPrice: req.body.minPrice,
        maxPrice: req.body.maxPrice,
        minDays: req.body.minDays,
        maxDays: req.body.maxDays,
        category: req.body.category,
        services: req.body.services,
        minRating: req.body.minRating,
        searchTerm: req.body.searchTerm,
        sortBy: req.body.sortBy
    };

    const data = await filterToursService(filters, page, limit);
    return res.status(200).json(data);
}

// Lấy chi tiết tour
const getTourDetail = async (req, res) => {
    const { tourId } = req.params;
    const data = await getTourDetailService(tourId);
    return res.status(200).json(data);
}

// Lấy tour tương tự
const getSimilarTours = async (req, res) => {
    const { tourId } = req.params;
    const { limit = 4 } = req.query;
    const data = await getSimilarToursService(tourId, limit);
    return res.status(200).json(data);
}

// Lấy danh sách danh mục
const getCategories = async (req, res) => {
    const data = await getCategoriesService();
    return res.status(200).json(data);
}

// Lấy danh sách dịch vụ
const getServices = async (req, res) => {
    const data = await getServicesService();
    return res.status(200).json(data);
}

// Lấy tour theo danh mục với lazy loading
const getToursByCategory = async (req, res) => {
    const { category } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const data = await getToursByCategoryService(category, page, limit);
    return res.status(200).json(data);
}

// Lấy top 10 tour bán chạy nhất
const getTopSellingTours = async (req, res) => {
    const { page = 1, limit = 5 } = req.query;
    const data = await getTopSellingToursService(page, limit);
    return res.status(200).json(data);
}

// Lấy top 10 tour xem nhiều nhất
const getTopViewedTours = async (req, res) => {
    const { page = 1, limit = 5 } = req.query;
    const data = await getTopViewedToursService(page, limit);
    return res.status(200).json(data);
}

module.exports = {
    getAllTours,
    getFeaturedTours,
    getHotSellingTours,
    getDiscountedTours,
    searchTours,
    filterTours,
    getTourDetail,
    getSimilarTours,
    getCategories,
    getServices,
    getToursByCategory,
    getTopSellingTours,
    getTopViewedTours
}

