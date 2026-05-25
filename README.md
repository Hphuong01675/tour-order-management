# Full Stack Node.js Project - Tour Booking System

- Trường: HCM-UTE
- Môn: Các công nghệ phần mềm mới
- Tác giả: Huỳnh Hoài Phương - 23110289

Bài tập này là một ứng dụng Full Stack sử dụng:
- Backend: Node.js + Express + MongoDB + JWT + bcrypt + Nodemailer
- Frontend: React + Vite + Ant Design + Axios + React Router

## 🎯 Mục tiêu

Xây dựng hệ thống đặt tour du lịch trực tuyến với các chức năng:
- ✅ Quản lý người dùng (Đăng ký, login, OTP, quên mật khẩu)
- ✅ Danh sách tours với phân trang
- ✅ Tìm kiếm tour
- ✅ Lọc tour theo: giá, ngày, danh mục, dịch vụ, đánh giá
- ✅ Xem chi tiết tour (hình ảnh, services, stock)
- ✅ Tours tương tự (same category)
- ✅ Responsive design (Mobile, Tablet, Desktop)

## 📊 Cấu trúc dự án

```
FullStackNodeJS01/
  ├─ ExpressJS01/                    # Backend Express
  │    ├─ src/
  │    │    ├─ config/
  │    │    ├─ controllers/
  │    │    │    ├─ userController.js
  │    │    │    └─ tourController.js       # ✨ NEW
  │    │    ├─ middleware/
  │    │    ├─ models/
  │    │    │    ├─ user.js
  │    │    │    └─ tour.js                 # ✨ NEW
  │    │    ├─ routes/
  │    │    │    └─ api.js                  # 📝 UPDATED
  │    │    ├─ services/
  │    │    │    ├─ userService.js
  │    │    │    └─ tourService.js          # ✨ NEW
  │    │    ├─ server.js
  │    │    └─ seed.js                      # ✨ NEW
  │    └─ package.json
  ├─ ReactJS01/reactjs01/            # Frontend React
  │    ├─ src/
  │    │    ├─ components/
  │    │    │    └─ layout/
  │    │    │         ├─ header.jsx         # 📝 UPDATED
  │    │    │         └─ header.css         # ✨ NEW
  │    │    ├─ pages/
  │    │    │    ├─ home.jsx                # 📝 UPDATED
  │    │    │    ├─ home.css                # ✨ NEW
  │    │    │    ├─ tours-search.jsx        # ✨ NEW
  │    │    │    ├─ tours-search.css        # ✨ NEW
  │    │    │    ├─ tour-detail.jsx         # ✨ NEW
  │    │    │    └─ tour-detail.css         # ✨ NEW
  │    │    ├─ util/
  │    │    │    └─ axios.customize.js      # 📝 UPDATED
  │    │    ├─ App.jsx
  │    │    └─ main.jsx                     # 📝 UPDATED
  │    └─ package.json
  ├─ API_TOUR_GUIDE.md                      # ✨ NEW
  ├─ SETUP_GUIDE.md                         # ✨ NEW
  └─ CHANGELOG.md                           # ✨ NEW
```

## Backend - ExpressJS01

### Công nghệ chính
- `express` ^5.2
- `mongoose` ^9.6
- `jsonwebtoken` ^9.0
- `bcrypt` ^6.0
- `dotenv` ^17.4
- `nodemailer` ^8.0
- `cors` ^2.8

### 👥 API - Xác thực người dùng
- `POST /v1/api/register` - Đăng ký
- `POST /v1/api/login` - Đăng nhập
- `POST /v1/api/send-otp-registration` - Gửi OTP đăng ký
- `POST /v1/api/verify-otp-registration` - Xác thực OTP đăng ký
- `POST /v1/api/send-otp-password-reset` - Gửi OTP quên mật khẩu
- `POST /v1/api/verify-otp-password-reset` - Xác thực OTP quên mật khẩu
- `POST /v1/api/reset-password` - Đặt lại mật khẩu
- `GET /v1/api/user` - Lấy thông tin người dùng (cần token)
- `GET /v1/api/account` - Lấy dữ liệu account (cần token)

### 🏖️ API - Tours (NEW)
- `GET /v1/api/tours-categories` - Danh sách danh mục
- `GET /v1/api/tours-services` - Danh sách dịch vụ
- `GET /v1/api/tours` - Danh sách tour (phân trang)
- `GET /v1/api/tours/featured` - Tours nổi bật
- `GET /v1/api/tours/hot-selling` - Tours bán chạy
- `GET /v1/api/tours/discounted` - Tours khuyến mãi
- `GET /v1/api/tours/search` - Tìm kiếm
- `POST /v1/api/tours/filter` - Lọc nâng cao
- `GET /v1/api/tours/:tourId` - Chi tiết tour
- `GET /v1/api/tours/:tourId/similar` - Tours tương tự

## Frontend - ReactJS01/reactjs01

### Công nghệ chính
- `react` ^19.2
- `react-dom` ^19.2
- `react-router-dom` ^7.15
- `antd` ^6.3 (Ant Design)
- `axios` ^1.16
- `vite` ^8.0

### 🎨 Tính năng giao diện
**Xác thực:**
- Trang đăng ký với OTP
- Trang đăng nhập
- Trang quên mật khẩu
- Trang đặt lại mật khẩu bằng OTP
- Trang xác nhận OTP
- Trang thông tin người dùng

**Tours:**
- Home page với tours nổi bật, bán chạy, khuyến mãi
- Trang tìm kiếm & lọc tours
- Trang chi tiết tour (hình ảnh, services, similar)
- Header with search bar
- Responsive navigation

## 🚀 Cài đặt và chạy dự án

### 1. Backend

```bash
cd ExpressJS01
npm install
```

Tạo file `.env` trong thư mục `ExpressJS01`:

```env
PORT=8888
MONGO_DB_URL=mongodb+srv://username:password@cluster.mongodb.net/tour_booking
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
```

Seed dữ liệu mẫu (8 tours):

```bash
npm run seed
```

Chạy backend:

```bash
npm run dev
```

✅ Backend chạy trên: http://localhost:8888

### 2. Frontend

```bash
cd ReactJS01/reactjs01
npm install
```

Tạo file `.env.local`:

```env
VITE_BACKEND_URL=http://localhost:8888
```

Chạy frontend:

```bash
npm run dev
```

✅ Frontend chạy trên: http://localhost:5173

## ⚙️ Lưu ý

- Backend mặc định chạy trên cổng `8888`.
- Frontend kếtEE nối tới backend url được cấu hình trong `.env.local` hoặc mặc định `8888`.
- MongoDB Atlas: Cần thêm IP whitelist & bật App Password cho Nodemailer.
- Seeds tự động thêm 8 tours mẫu vào database.

## ⭐ Features Chính

### ✅ Xác thực & Bảo mật
- Đăng ký tài khoản
- Xác thực OTP qua email
- Đăng nhập với JWT
- Quên mật khẩu + reset OTP
- Bcrypt password hashing

### ✅ Tour Booking
- **Danh sách tours** với phân trang (12 tours/trang)
- **Tìm kiếm** theo tên tour
- **Lọc nâng cao:**
  - Khoảng giá (0 - 10M VND)
  - Số ngày (1 - 30 ngày)
  - Danh mục (Hạ Long, Miền Trung, ...)
  - Dịch vụ (Tàu, khách sạn, ...)
  - Đánh giá (4+, 4.5+, 5 sao)
- **Trang chủ** với tours nổi bật, bán chạy, khuyến mãi
- **Chi tiết tour:**
  - Hình ảnh gallery
  - Services đi kèm
  - Giá, khuyến mãi, stock
  - Tours tương tự
  - Booking

### ✅ UI/UX
- Responsive design (Mobile/Tablet/Desktop)
- Ant Design components
- Header with search
- User menu with logout
- Dark/Light theme support

### ✅ Performance
- Pagination on backend
- Search optimization with regex
- Advanced filtering with MongoDB
- Fast image loading

---

## 📦 Sample Data

8 tours mẫu trong database:
1. Hà Nội - Hạ Long 3 ngày 2 đêm (2.5M VND)
2. Đà Nẵng - Hội An - Huế 4 ngày 3 đêm (3.2M VND)
3. Sapa - Fansipan 2 ngày 1 đêm (1.8M VND)
4. Phú Quốc - Thái Lan 5 ngày 4 đêm (4.5M VND)
5. Mù Cang Chải 3 ngày 2 đêm (1.5M VND)
6. Cát Bà - Hạ Long 2 ngày 1 đêm (1.2M VND)
7. Đồng Văn - Mèo Vạc 3 ngày 2 đêm (1.6M VND)
8. Ninh Bình - Tam Cốc 2 ngày 1 đêm (900K VND)

---

## 📚 Hướng dẫn & TL

- **`SETUP_GUIDE.md`** - Hướng dẫn cài đặt chi tiết
- **`API_TOUR_GUIDE.md`** - Tài liệu API endpoints
- **`CHANGELOG.md`** - Danh sách thay đổi & features

---

## 🛠️ Stack Công nghệ

**Backend:**
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- Bcrypt Password Hash
- Nodemailer (OTP Email)
- CORS

**Frontend:**
- React 19
- React Router
- Ant Design
- Axios HTTP Client
- Vite Build Tool
- CSS3 (Responsive)

---

## 🔄 Cải tiến

Các tính năng được thêm tối đa:
- ✅ Tours search & filter
- ✅ Image gallery
- ✅ Similar tours
- ✅ Responsive design
- ✅ Responsive header search
- ✅ Filter drawer on mobile
- ✅ Sample data
- ✅ Full documentation

---

### Người thực hiện
