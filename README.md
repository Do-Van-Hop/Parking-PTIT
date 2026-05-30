# PTIT Smart Parking

Hệ thống quản lý bãi đỗ xe thông minh cho trường Học viện Công nghệ Bưu chính Viễn thông (PTIT), xây dựng trên nền tảng React + Express + SQLite.

> **Repository:** https://github.com/Do-Van-Hop/Parking-PTIT

---

## Giới thiệu

PTIT Smart Parking là ứng dụng web full-stack giúp quản lý hoạt động đỗ xe trong khuôn viên trường. Hệ thống cung cấp giao diện SPA (Single Page Application) dành cho bảo vệ và quản trị viên, tích hợp REST API phía backend. Các tính năng chính bao gồm: theo dõi 30 chỗ đỗ trên 2 tầng, quy trình check-in/check-out phương tiện, và bảng phân tích thống kê dành cho admin. Giao diện chủ yếu bằng tiếng Việt, thiết kế cho môi trường triển khai nội bộ.

---

## Công nghệ sử dụng

### Frontend

| Thư viện                   | Phiên bản       |
| -------------------------- | --------------- |
| React + TypeScript         | ^19.2.6         |
| Vite                       | ^8.0.12         |
| react-router-dom           | ^7.16.0         |
| Tailwind CSS               | ^3.4.19         |
| axios                      | ^1.16.1         |
| chart.js + react-chartjs-2 | ^4.5.1 / ^5.3.1 |
| lucide-react               | ^1.17.0         |
| react-hot-toast            | ^2.6.0          |

### Backend

| Thư viện                     | Phiên bản |
| ---------------------------- | --------- |
| Node.js (CommonJS) + Express | ^4.18.2   |
| better-sqlite3               | ^12.10.0  |
| jsonwebtoken                 | ^9.0.2    |
| bcrypt                       | ^5.1.1    |
| cors                         | ^2.8.5    |
| dotenv                       | ^16.3.1   |
| nodemon (dev)                | ^3.0.1    |

### Cơ sở dữ liệu & Hạ tầng

- **Database:** SQLite (file-based via `better-sqlite3`), không dùng ORM — SQL trực tiếp trong route handlers
- **Auth:** JWT Bearer token (8h), mật khẩu hash bcrypt, phân quyền theo role (`admin` / `guard`)
- **Hạ tầng:** Phát triển local với Vite dev server (:5173) + Node.js (:5000); chưa có CI/CD hay hosting production

---

## Tính năng

- **Đăng nhập & phân quyền** — Xác thực bằng username/password, trả về JWT và điều hướng theo role: bảo vệ → trang check-in, admin → dashboard.
- **Bản đồ chỗ đỗ real-time** — Hiển thị lưới 30 chỗ trên 2 tầng; bảo vệ chọn chỗ trống để check-in, admin có thể thay đổi trạng thái thủ công.
- **Check-in phương tiện** — Chọn chỗ trống, nhập biển số và tên chủ xe (tùy chọn), tạo bản ghi đỗ xe và đánh dấu chỗ là "đã có xe".
- **Check-out phương tiện** — Xem danh sách xe đang đỗ, bấm checkout để hoàn tất phiên, giải phóng chỗ đỗ.
- **Lịch sử đỗ xe** — Xem các phiên đã hoàn thành và đang hoạt động trong ngày, kèm thời lượng đỗ tính bằng phút.
- **Dashboard thống kê (Admin)** — Thẻ tóm tắt (tổng chỗ, còn trống, đã có xe, xe trong ngày), biểu đồ đường check-in theo giờ và biểu đồ cột tỷ lệ lấp đầy 7 ngày, dùng màu thương hiệu PTIT.
- **Ghi đè chỗ thủ công (Admin)** — Admin có thể click trực tiếp vào bất kỳ chỗ nào để đổi trạng thái, dùng cho bảo trì hoặc hiệu chỉnh.

---

## Kiến trúc hệ thống

Mô hình **Client–Server monolith** chia thành 2 đơn vị độc lập (React SPA + Express API), đơn giản và dễ phát triển local mà không cần microservice.

```
┌─────────────┐         ┌─────────────┐
│  React SPA  │◄───────►│ Express API │
│  (Vite)     │  /api   │  (Node.js)  │
│  :5173      │  proxy  │  :5000      │
└─────────────┘         └─────────────┘
       │                      │
       │ localStorage         │ better-sqlite3
       │ (JWT token)          │ (each route)
       │                      ▼
       │               ┌─────────────┐
       │               │  SQLite DB  │
       │               │ parking.db  │
       │               └─────────────┘
       ▼
┌─────────────┐
│   Browser   │
└─────────────┘
```

### Luồng xử lý request

1. Người dùng submit credentials tại `/login` → frontend gọi `POST /api/auth/login`.
2. Backend xác minh mật khẩu bằng bcrypt, trả về JWT (8h) chứa id, username, role.
3. Frontend lưu token vào `localStorage`, điều hướng theo role (guard → `/checkin`, admin → `/dashboard`).
4. Các request tiếp theo đính kèm token qua Axios interceptor (`Authorization: Bearer <token>`).
5. Bảo vệ chọn chỗ trống và submit check-in với biển số + slot ID → `POST /api/checkin`.
6. Backend kiểm tra chỗ trống, upsert bản ghi xe, tạo `parking_log` active, đánh dấu slot `occupied`.
7. Frontend hiển thị toast thành công và làm mới danh sách chỗ đỗ; bảo vệ checkout xe qua danh sách active để hoàn tất log và giải phóng chỗ.

---

## Mô hình dữ liệu

```
  user              vehicle
  ───────           ───────
  id (PK)           id (PK)
  username          plate_number
  role              vehicle_type
  ───────           ────────▲
                            │
             ┌──────────────┴────────┐
             │      parking_log      │
             ├───────────────────────┤
             │ id (PK)               │
             │ vehicle_id ───────────┘
             │ slot_id ────┐
             │ status      │
             └─────────────┘
                   ▲
                   │
             ┌─────┴──────┐
             │parking_slot│
             ├────────────┤
             │ id (PK) ◄──┘
             │ status     │
             └────────────┘
```

| Bảng           | Các cột chính                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| `user`         | `id`, `username` (unique), `password` (bcrypt), `role` (admin\|guard), `created_at`                    |
| `parking_slot` | `id`, `slot_name`, `status` (available\|occupied), `floor`                                             |
| `vehicle`      | `id`, `plate_number` (unique), `owner_name`, `vehicle_type`                                            |
| `parking_log`  | `id`, `vehicle_id` (FK), `slot_id` (FK), `checkin_time`, `checkout_time`, `status` (active\|completed) |

**Quy ước:** `INTEGER PRIMARY KEY AUTOINCREMENT`, không dùng soft delete (trạng thái hoàn thành qua `status = 'completed'`), tên bảng và cột dùng `snake_case` số ít.

---

## API Endpoints

Base path: `/api` | Auth: Bearer JWT trong header `Authorization`

| Method | Endpoint                | Auth                     | Mô tả                                   |
| ------ | ----------------------- | ------------------------ | --------------------------------------- |
| GET    | `/api/health`           | Không                    | Health check                            |
| POST   | `/api/auth/login`       | Không                    | Đăng nhập, trả về JWT kèm role          |
| POST   | `/api/auth/logout`      | Bearer JWT               | Đăng xuất                               |
| GET    | `/api/auth/me`          | Bearer JWT               | Thông tin user hiện tại                 |
| GET    | `/api/slots`            | Bearer JWT               | Danh sách tất cả chỗ đỗ                 |
| PATCH  | `/api/slots/:id/status` | Bearer JWT (Admin)       | Thay đổi trạng thái chỗ thủ công        |
| POST   | `/api/checkin`          | Bearer JWT (Guard/Admin) | Check-in phương tiện                    |
| POST   | `/api/checkout/:logId`  | Bearer JWT (Guard/Admin) | Check-out phương tiện                   |
| GET    | `/api/vehicles/active`  | Bearer JWT               | Danh sách xe đang đỗ                    |
| GET    | `/api/vehicles/history` | Bearer JWT               | Lịch sử đỗ xe hôm nay (kèm thời lượng)  |
| GET    | `/api/stats/summary`    | Bearer JWT               | Số liệu tóm tắt                         |
| GET    | `/api/stats/hourly`     | Bearer JWT (Admin)       | Phân bổ check-in theo giờ (06:00–18:00) |
| GET    | `/api/stats/occupancy`  | Bearer JWT (Admin)       | Tỷ lệ lấp đầy 7 ngày qua                |

---

## Biến môi trường

```bash
# Backend (.env)
PORT=5000                  # Cổng HTTP server (mặc định 5000)
JWT_SECRET=your_secret     # Khóa ký JWT — bắt buộc, không có giá trị mặc định

# Frontend (.env)
VITE_API_BASE_URL=/api     # Base URL cho Axios (mặc định /api; Vite proxy xử lý khi dev)
```

---

## Hướng dẫn cài đặt & chạy

### Yêu cầu

- Node.js >= 18
- npm >= 9

### Bước 1 — Clone và cài đặt

```bash
git clone https://github.com/Do-Van-Hop/Parking-PTIT.git
cd Parking-PTIT

# Cài backend
cd backend
npm install better-sqlite3@latest
npm install
node db/init.js (chạy 1 lần khi vừa clone dự án)
node db/seed.js (chạy 1 lần khi vừa clone dự án)

# Cài frontend
cd ../frontend
npm install
npm install react-router-dom axios chart.js react-chartjs-2 react-hot-toast
npm install -D tailwindcss@3 postcss autoprefixer
```

### Bước 2 — Cấu hình môi trường

Tạo file `backend/.env`:

```bash
PORT=5000
JWT_SECRET=your_strong_random_secret_here
```

Tạo file `frontend/.env` (tùy chọn):

```bash
VITE_API_BASE_URL=/api
```

### Bước 3 — Khởi động

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

Truy cập ứng dụng tại: **http://localhost:5173**

Tài khoản mặc định:
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | (xem seed script) |
| Bảo vệ | `guard1` | (xem seed script) |

---

## Hướng dẫn rebuild từ đầu

### Phase 1 — Scaffold dự án

- Tạo thư mục gốc với 2 thư mục con `backend/` và `frontend/`.
- Backend: `npm init` + cài các dependency theo danh sách trên.
- Frontend: scaffold Vite + React TypeScript, cài thêm các package còn lại.

### Phase 2 — Backend & Database

- Viết script khởi tạo SQLite: tạo schema 4 bảng, seed 30 chỗ đỗ trên 2 tầng, thêm user `admin` và `guard1` với mật khẩu bcrypt bằng `INSERT OR IGNORE`; tự chạy khi Node khởi động.
- Cấu hình Express: CORS cho `http://localhost:5173`, JSON body parsing, mount routes dưới `/api`.
- Implement JWT login (8h token), middleware xác thực Bearer token và kiểm tra role.
- Xây dựng endpoint check-in (validate chỗ trống, upsert vehicle, reject duplicate log active, tạo log, mark slot occupied) và check-out (complete log, ghi checkout time, free slot).

### Phase 3 — Tích hợp & hoàn thiện

- Cấu hình Vite proxy `/api` → `http://localhost:5000`.
- Mở rộng Tailwind với màu thương hiệu PTIT: `ptit-red` (`#D51C39`), `ptit-lightRed` (`#FF6060`), `ptit-darkRed` (`#760031`) và font `Inter`, `Be Vietnam Pro`.
- Tạo auth context: lưu JWT/role/username vào `localStorage`, Axios interceptor đính Bearer token, khôi phục session khi refresh, điều hướng theo role.
- Implement 6 trang (Login, Dashboard, Slot Map, Check-In, Check-Out, Vehicle List) với route guards theo role; badge xanh/đỏ cho trạng thái chỗ, Chart.js line + bar chart trên dashboard, UI tiếng Việt.
- Kiểm tra end-to-end: luồng đăng nhập, check-in → check-out, cập nhật real-time slot map, thống kê dashboard admin.
