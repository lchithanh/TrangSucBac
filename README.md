# TrangSucBac - Website Thương Mại Điện Tử Trang Sức Bạc

> Dự án Fullstack E-Commerce bán trang sức bạc với Frontend React và Backend Spring Boot.

---

## 1. Tổng quan

**TrangSucBac** là một nền tảng thương mại điện tử chuyên biệt cho việc bán các sản phẩm trang sức bạc. Hệ thống được xây dựng theo kiến trúc phân tách rõ ràng giữa Frontend và Backend, hỗ trợ đầy đủ các luồng nghiệp vụ từ quản lý sản phẩm, giỏ hàng, đặt hàng đến quản trị hệ thống.

---

## 2. Công nghệ sử dụng

### Frontend

| Công nghệ | Phiên bản | Mô tả |
|-----------|-----------|-------|
| React | ^19.2.5 | Thư viện UI chính |
| Vite | ^8.0.9 | Build tool & dev server |
| React Router DOM | ^7.14.2 | Quản lý routing SPA |
| Tailwind CSS | ^3.4.19 | Framework CSS utility-first |
| Axios | ^1.15.2 | HTTP Client |
| React Hot Toast | ^2.6.0 | Hiển thị thông báo toast |
| React Toastify | ^11.1.0 | Thông báo bổ sung |

### Backend

| Công nghệ | Phiên bản | Mô tả |
|-----------|-----------|-------|
| Spring Boot | 3.0.2 | Framework Java Backend |
| Spring Security | - | Bảo mật & Phân quyền |
| Spring Data JPA | - | ORM & Truy vấn CSDL |
| Spring Validation | - | Validate request DTO |
| MySQL Connector/J | - | Driver JDBC MySQL |
| JJWT | 0.11.5 | Tạo & xác thực JWT Token |
| BCrypt | - | Mã hóa mật khẩu |

### Database

- **MySQL 8** với schema `trangsucbac`
- **Hibernate DDL Auto:** `update`
- **Dialect:** `MySQL8Dialect`

---

## 3. Cấu trúc dự án

```
d:/TrangSucBac/
├── React/TrangSuc_FE/              # React Frontend
│   ├── src/api/                    # API service modules
│   │   ├── authApi.js
│   │   ├── cartApi.js
│   │   ├── categoryApi.js
│   │   ├── orderApi.js
│   │   ├── productApi.js
│   │   ├── subcategoryApi.js
│   │   ├── supplierApi.js
│   │   └── userApi.js
│   ├── src/components/
│   │   ├── cart/                   # CartItem component
│   │   ├── common/                 # Button, Input, Pagination
│   │   ├── layout/                 # Header, Footer, MainLayout, AdminLayout, SideBar
│   │   ├── product/                # ProductCard, ProductItem
│   │   └── routing/                # RequireAuth, RequireAdmin
│   ├── src/context/
│   │   └── AuthContext.jsx         # Global auth state management
│   ├── src/hooks/
│   │   ├── useAuth.js
│   │   └── usePagination.js
│   ├── src/pages/
│   │   ├── auth/                   # LoginPage, RegisterPage
│   │   ├── cart/                   # CartPage
│   │   ├── order/                  # CheckoutPage, OrderHistoryPage
│   │   ├── product/                # ProductListPage, ProductDetailPage
│   │   └── admin/                  # Dashboard, CategoryManager, SubcategoryManager,
│   │                               # SupplierManager, ProductManager, OrderManager, UserManager
│   ├── src/routes/
│   │   └── AppRoutes.jsx           # Route definitions
│   ├── src/utils/
│   │   ├── axiosClient.jsx         # Axios instance + interceptors
│   │   └── imageUrl.js             # Helper đường dẫn ảnh
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
│
├── SpringBoot/TrangSucBac-Springboot-1/   # Spring Boot Backend
│   ├── src/main/java/com/example/TrangSucBac/
│   │   ├── TrangSucBacSpringboot1Application.java
│   │   ├── config/                 # SecurityConfig, JwtFilter, CorsConfig, RoleConverter, WebConfig
│   │   ├── controller/             # REST API Controllers
│   │   │   ├── AuthController.java
│   │   │   ├── CartController.java
│   │   │   ├── CategoryController.java
│   │   │   ├── OrderController.java
│   │   │   ├── ProductController.java
│   │   │   ├── SubcategoryController.java
│   │   │   ├── SupplierController.java
│   │   │   └── UserController.java
│   │   ├── service/                # Business logic layer
│   │   ├── repository/             # JPA Repositories + Specifications
│   │   ├── model/                  # JPA Entities
│   │   │   ├── User.java
│   │   │   ├── Category.java
│   │   │   ├── Subcategory.java
│   │   │   ├── Supplier.java
│   │   │   ├── Product.java
│   │   │   ├── ProductVariant.java
│   │   │   ├── ProductImage.java
│   │   │   ├── Cart.java
│   │   │   ├── CartItem.java
│   │   │   ├── Order.java
│   │   │   ├── OrderItem.java
│   │   │   └── OrderLog.java
│   │   ├── request/                # DTO Request
│   │   └── response/               # DTO Response
│   ├── src/main/resources/
│   │   └── application.properties  # Cấu hình ứng dụng
│   ├── uploads/                    # Thư mục lưu ảnh upload
│   └── pom.xml
│
├── images/                         # Image assets
├── trangsucbac (1).sql            # Database dump
└── README.md                       # File này
```

---

## 4. Các tính năng chính

### 4.1. Xác thực & Phân quyền (Authentication & Authorization)

- Đăng ký tài khoản mới (`/api/auth/register`)
- Đăng nhập & nhận JWT Token (`/api/auth/login`)
- Phân quyền 2 cấp:
  - **USER:** Xem sản phẩm, quản lý giỏ hàng, đặt hàng, xem lịch sử đơn hàng
  - **ADMIN:** Toàn quyền quản trị (CRUD sản phẩm, danh mục, đơn hàng, người dùng)
- Token được lưu tại `localStorage`, tự động đính kèm vào mọi request qua Axios Interceptor
- Xử lý tự động logout khi token hết hạn (401)

### 4.2. Quản lý Sản phẩm

- Danh sách sản phẩm với **phân trang, tìm kiếm, lọc theo danh mục, khoảng giá, sắp xếp**
- Chi tiết sản phẩm hiển thị thông tin, biến thể (variant), ảnh
- **Biến thể sản phẩm (ProductVariant):** Mỗi sản phẩm có thể có nhiều biến thể khác nhau về giá, tồn kho
- **Upload ảnh:** Hỗ trợ upload multiple images cho sản phẩm
- Admin có thể tạo, cập nhật, xóa sản phẩm và ảnh

### 4.3. Danh mục (Category & Subcategory)

- Phân cấp 2 tầng: **Category → Subcategory**
- Ví dụ: Nhẫn → Nhẫn bạc nam, Nhẫn bạc nữ
- Lọc sản phẩm theo danh mục và danh mục con

### 4.4. Nhà cung cấp (Supplier)

- Quản lý thông tin nhà cung cấp: tên, số điện thoại, email, địa chỉ
- Liên kết với sản phẩm

### 4.5. Giỏ hàng (Cart)

- Thêm sản phẩm vào giỏ hàng (yêu cầu đăng nhập)
- Cập nhật số lượng, xóa sản phẩm khỏi giỏ
- Tính tổng tiền tự động

### 4.6. Đặt hàng (Order)

- Tạo đơn hàng từ giỏ hàng
- Quản lý trạng thái đơn hàng:
  ```
  PENDING → CONFIRMED → SHIPPING → COMPLETED
                        ↘ CANCELLED
  ```
- Xem lịch sử đơn hàng cá nhân (USER)
- Admin xem toàn bộ đơn hàng, cập nhật trạng thái, tìm kiếm/lọc theo ngày

### 4.7. Bảng điều khiển Admin

- Dashboard tổng quan
- Quản lý **Danh mục** (CategoryManager)
- Quản lý **Danh mục con** (SubcategoryManager)
- Quản lý **Nhà cung cấp** (SupplierManager)
- Quản lý **Sản phẩm** (ProductManager)
- Quản lý **Đơn hàng** (OrderManager)
- Quản lý **Người dùng** (UserManager)

### 4.8. Giao diện Người dùng (Storefront)

- Trang chủ / Danh sách sản phẩm
- Chi tiết sản phẩm với chọn biến thể
- Giỏ hàng
- Thanh toán (Checkout)
- Lịch sử đơn hàng
- Đăng nhập / Đăng ký

---

## 5. Yêu cầu hệ thống

### Backend

| Yêu cầu | Chi tiết |
|---------|----------|
| Java | 17+ |
| Maven | 3.8+ |
| MySQL | 8.0+ |
| Port | 8080 |

### Frontend

| Yêu cầu | Chi tiết |
|---------|----------|
| Node.js | 18+ |
| npm | 9+ |
| Port | 5173 (Vite default) |

---

## 6. Hướng dẫn cài đặt

### Bước 1: Clone & chuẩn bị Database

```bash
# 1. Tạo database MySQL
create database trangsucbac;

# 2. Import schema (nếu có file SQL)
mysql -u root -p trangsucbac < "trangsucbac (1).sql"
```

### Bước 2: Cấu hình Backend

File cấu hình: `SpringBoot/TrangSucBac-Springboot-1/src/main/resources/application.properties`

```properties
# Database
spring.datasource.url=jdbc:mysql://localhost:3306/trangsucbac
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect

# Server
server.port=8080

# JWT
jwt.secret=trangsucbac_secret_key_2024_very_long_key
jwt.expiration=86400000

# Upload
spring.servlet.multipart.max-file-size=10MB
spring.servlet.multipart.max-request-size=20MB
```

Chạy Backend:

```bash
cd SpringBoot/TrangSucBac-Springboot-1
./mvnw spring-boot:run

# Hoặc trên Windows:
mvnw.cmd spring-boot:run
```

### Bước 3: Cấu hình & chạy Frontend

```bash
cd React/TrangSuc_FE
npm install
npm run dev
```

Frontend sẽ chạy tại: `http://localhost:5173`

Backend API: `http://localhost:8080/api`

---

## 7. API Endpoints

### 7.1. Auth (`/api/auth`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Đăng ký tài khoản | Public |
| POST | `/api/auth/login` | Đăng nhập, nhận JWT | Public |

### 7.2. Products (`/api/products`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products` | Danh sách sản phẩm (phân trang, filter, sort) | Public |
| GET | `/api/products/all` | Tất cả sản phẩm (Admin) | Public |
| GET | `/api/products/{id}` | Chi tiết sản phẩm | Public |
| POST | `/api/products` | Tạo sản phẩm mới | ADMIN |
| PUT | `/api/products/{id}` | Cập nhật sản phẩm | ADMIN |
| DELETE | `/api/products/{id}` | Xóa sản phẩm | ADMIN |
| DELETE | `/api/products/{id}/images/{imageId}` | Xóa ảnh sản phẩm | ADMIN |

**Query Parameters (GET /api/products):**
- `keyword`: Tìm kiếm theo tên
- `categoryId`: Lọc theo danh mục
- `subcategoryId`: Lọc theo danh mục con
- `minPrice`, `maxPrice`: Khoảng giá
- `sortBy`: Sắp xếp
- `page`, `size`: Phân trang (default: page=0, size=8)

### 7.3. Categories (`/api/categories`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/categories` | Danh sách danh mục | Public |
| POST | `/api/categories` | Tạo danh mục | ADMIN |
| PUT | `/api/categories/{id}` | Cập nhật danh mục | ADMIN |
| DELETE | `/api/categories/{id}` | Xóa danh mục | ADMIN |

### 7.4. Subcategories (`/api/subcategories`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/subcategories` | Danh sách danh mục con | Public |
| POST | `/api/subcategories` | Tạo danh mục con | ADMIN |
| PUT | `/api/subcategories/{id}` | Cập nhật | ADMIN |
| DELETE | `/api/subcategories/{id}` | Xóa | ADMIN |

### 7.5. Suppliers (`/api/suppliers`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/suppliers` | Danh sách nhà cung cấp | Public |
| POST | `/api/suppliers` | Tạo nhà cung cấp | ADMIN |
| PUT | `/api/suppliers/{id}` | Cập nhật | ADMIN |
| DELETE | `/api/suppliers/{id}` | Xóa | ADMIN |

### 7.6. Cart (`/api/cart`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/cart` | Xem giỏ hàng | Authenticated |
| POST | `/api/cart/items` | Thêm vào giỏ | Authenticated |
| PUT | `/api/cart/items/{id}` | Cập nhật số lượng | Authenticated |
| DELETE | `/api/cart/items/{id}` | Xóa khỏi giỏ | Authenticated |
| DELETE | `/api/cart` | Xóa toàn bộ giỏ | Authenticated |

### 7.7. Orders (`/api/orders`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/orders` | Admin: Danh sách đơn hàng | ADMIN |
| POST | `/api/orders/{userId}` | Tạo đơn hàng | Authenticated |
| GET | `/api/orders/user/{userId}` | Xem đơn hàng của user | Authenticated |
| PUT | `/api/orders/{id}/status` | Cập nhật trạng thái đơn | ADMIN |

### 7.8. Users (`/api/users`)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users` | Danh sách người dùng | ADMIN |
| DELETE | `/api/users/{id}` | Xóa người dùng | ADMIN |

---

## 8. Database Schema

### 8.1. Các Entity chính

| Entity | Bảng | Mối quan hệ |
|--------|------|-------------|
| **User** | `users` | 1-N với Order, Cart |
| **Category** | `categories` | 1-N với Subcategory, Product |
| **Subcategory** | `subcategories` | N-1 với Category; 1-N với Product |
| **Supplier** | `suppliers` | 1-N với Product |
| **Product** | `products` | N-1 với Category, Subcategory, Supplier; 1-N với ProductVariant, ProductImage, CartItem, OrderItem |
| **ProductVariant** | `product_variants` | N-1 với Product |
| **ProductImage** | `product_images` | N-1 với Product |
| **Cart** | `carts` | 1-N với CartItem; N-1 với User |
| **CartItem** | `cart_items` | N-1 với Cart, Product |
| **Order** | `orders` | 1-N với OrderItem, OrderLog; N-1 với User |
| **OrderItem** | `order_items` | N-1 với Order, Product |
| **OrderLog** | `order_logs` | N-1 với Order |

### 8.2. Mô tả Fields

#### User (`users`)
| Field | Type | Mô tả |
|-------|------|-------|
| `id` | BIGINT (PK) | ID tự tăng |
| `name` | VARCHAR | Tên người dùng |
| `email` | VARCHAR (unique) | Email đăng nhập |
| `password` | VARCHAR | Mật khẩu (BCrypt) |
| `phone` | VARCHAR | Số điện thoại |
| `address` | VARCHAR | Địa chỉ giao hàng |
| `role` | ENUM (ADMIN/USER) | Vai trò |
| `created_at` | TIMESTAMP | Thời gian tạo |
| `updated_at` | TIMESTAMP | Thời gian cập nhật |

#### Product (`products`)
| Field | Type | Mô tả |
|-------|------|-------|
| `id` | BIGINT (PK) | ID tự tăng |
| `name` | VARCHAR | Tên sản phẩm |
| `description` | TEXT | Mô tả chi tiết |
| `category_id` | BIGINT (FK) | Danh mục |
| `subcategory_id` | BIGINT (FK) | Danh mục con |
| `supplier_id` | BIGINT (FK) | Nhà cung cấp |
| `created_at` | TIMESTAMP | Thời gian tạo |
| `updated_at` | TIMESTAMP | Thời gian cập nhật |

#### ProductVariant (`product_variants`)
| Field | Type | Mô tả |
|-------|------|-------|
| `id` | BIGINT (PK) | ID tự tăng |
| `product_id` | BIGINT (FK) | Sản phẩm |
| `name` | VARCHAR | Tên biến thể (vd: Size M, Màu bạc) |
| `price` | DECIMAL | Giá của biến thể |
| `stock` | INT | Số lượng tồn kho |
| `active` | BOOLEAN | Trạng thái kích hoạt |

#### Order (`orders`)
| Field | Type | Mô tả |
|-------|------|-------|
| `id` | BIGINT (PK) | ID tự tăng |
| `order_code` | VARCHAR (unique) | Mã đơn hàng |
| `user_id` | BIGINT (FK) | Người đặt |
| `total_price` | DECIMAL | Tổng tiền |
| `status` | ENUM | PENDING / CONFIRMED / SHIPPING / COMPLETED / CANCELLED |
| `shipping_address` | TEXT | Địa chỉ giao hàng |
| `phone` | VARCHAR | Số điện thoại nhận hàng |
| `created_at` | TIMESTAMP | Thời gian tạo |
| `updated_at` | TIMESTAMP | Thời gian cập nhật |

---

## 9. Phân quyền & Bảo mật

### 9.1. Spring Security Config
- **CORS:** Cho phép request từ Frontend (`http://localhost:5173`)
- **CSRF:** Tắt (stateless JWT)
- **Session:** STATELESS
- **JWT Filter:** Kiểm tra token trước `UsernamePasswordAuthenticationFilter`

### 9.2. Phân quyền theo Role

| Role | Quyền hạn |
|------|-----------|
| **PUBLIC** | Xem sản phẩm, danh mục, nhà cung cấp, đăng nhập/đăng ký |
| **USER** | Giỏ hàng, tạo đơn hàng, xem lịch sử đơn hàng của mình |
| **ADMIN** | Toàn quyền CRUD sản phẩm, danh mục, đơn hàng, người dùng |

### 9.3. JWT
- **Secret Key:** `trangsucbac_secret_key_2024_very_long_key`
- **Expiration:** 24 giờ (86400000ms)
- **Storage:** `localStorage` (Frontend)
- **Auto-logout:** Khi response trả về 401, Frontend tự động xóa token và redirect về `/login`

---

## 10. Ghi chú bổ sung

### 10.1. Upload ảnh
- Sản phẩm hỗ trợ upload multiple images qua `MultipartFile`
- **Thư mục lưu ảnh:** `uploads/` (tương đối với thư mục chạy Spring Boot)
  - Ví dụ đường dẫn thực tế: `SpringBoot/TrangSucBac-Springboot-1/uploads/`
- **Cấu trúc tên file:** `{UUID}_{tên-gốc}` (vd: `a1b2c3d4_Screenshot.png`)
- **Truy cập ảnh:** `http://localhost:8080/uploads/{filename}`
- **Serve static:** Được cấu hình trong `WebConfig.java` qua `ResourceHandler` ánh xạ `/uploads/**`
- **Bảo mật:** URL `/uploads/**` được phép truy cập public (không cần JWT)
- Giới hạn file: 10MB, request: 20MB

### 10.2. Axios Interceptor (Frontend)
```javascript
// Tự động đính token vào header
token ? Authorization: Bearer {token} : skip

// Tự động logout khi 401
status 401 → clear localStorage → redirect /login

// Xử lý FormData
FormData → auto-remove Content-Type (browser tự set boundary)
```

### 10.3. Lỗi thường gặp
| Lỗi | Nguyên nhân | Cách fix |
|-----|-------------|----------|
| CORS Error | Backend chưa config CORS | Kiểm tra `CorsConfig.java` |
| 401 Unauthorized | Token hết hạn/không hợp lệ | Đăng nhập lại |
| 403 Forbidden | Không đủ quyền | Kiểm tra role của user |
| MySQL Connection | Sai thông tin DB | Kiểm tra `application.properties` |
| Upload fail | Vượt quá kích thước | Giảm kích thước ảnh hoặc tăng `max-file-size` |

### 10.4. Scripts hữu ích
```bash
# Chạy Backend
cd SpringBoot/TrangSucBac-Springboot-1
./mvnw spring-boot:run

# Build Backend
cd SpringBoot/TrangSucBac-Springboot-1
./mvnw clean package

# Chạy Frontend
cd React/TrangSuc_FE
npm run dev

# Build Frontend
cd React/TrangSuc_FE
npm run build
```

---

**Dự án được xây dựng phục vụ mục đích học tập và phát triển kỹ năng Fullstack với React + Spring Boot.**

