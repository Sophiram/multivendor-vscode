# Multi-Vendor Marketplace - Complete Setup & Features Guide

## Overview
A production-ready multi-vendor e-commerce marketplace with three user roles: Admin, Vendor, and Customer.

---

## ✅ SYSTEM FEATURES

### **ADMIN ROLE - Complete Control**

#### Dashboard & Analytics
- **Overview Dashboard**: Real-time statistics
  - Total users, vendors, customers, products
  - Total revenue and pending orders
  - Recent orders list
  - Quick action buttons

- **Vendor Management**
  - View all vendors with status
  - Approve/Suspend vendor accounts
  - Track products per vendor
  - Performance metrics

- **Customer Management**
  - View all customers
  - Search customers by name/email
  - View customer order history
  - Customer spending analytics

- **Product Management**
  - View all products across all vendors
  - Filter by vendor, category, status
  - Approve/Suspend products
  - Search and bulk actions

- **Commission Settings**
  - Set default commission percentage
  - Category-specific commission rules
  - Fixed amount + percentage options
  - Minimum order value thresholds

- **Reports & Analytics**
  - Sales reports (daily/weekly/monthly/yearly)
  - Revenue reports with trending
  - Top products by sales
  - Top vendors by revenue
  - Order status breakdown

---

### **VENDOR ROLE - Store Management**

#### Vendor Registration & Profile
- Register shop/store on platform
- Upload store logo and banner
- Write store description
- Edit profile anytime

#### Dashboard Analytics
- **Key Metrics**
  - Total products count
  - Active products
  - Total orders
  - Total revenue
  - Sales graphs

#### Product Management
- **CRUD Operations**
  - Create new products
  - Edit existing products
  - Upload product images (multiple)
  - Manage stock levels
  - Toggle product visibility
  - Bulk import/export

- **Product Information**
  - Product name, description, price
  - Category assignment
  - SKU management
  - Stock tracking
  - Product variants support

#### Order Management
- **View Orders**
  - List all orders containing vendor's products
  - Filter by status (pending, processing, shipped, delivered)
  - Pagination and search

- **Order Operations**
  - Update order status
  - Add tracking information
  - Generate shipping labels
  - Process refunds

#### Sales Reports
- Daily/weekly/monthly sales
- Revenue breakdown
- Best selling products
- Customer demographics
- Repeat customer analytics

---

### **CUSTOMER ROLE - Shopping Features**

#### Authentication & Account
- User registration with email
- Secure login/logout
- Profile management
- Password reset
- Address management

#### Shopping Experience

**Product Discovery**
- Browse all products
- Advanced search functionality
  - Search by keyword
  - Filter by category
  - Price range filter
  - Ratings filter
  - Free shipping filter
- Category browsing
- Vendor browsing
- Product comparison

**Product Details**
- Product description
- High-quality images gallery
- Customer reviews & ratings
- Vendor information
- Stock availability
- Shipping information
- Related products

**Shopping Cart**
- Add/remove products
- Update quantities
- Persistent cart (localStorage)
- Grouped by vendor
- Price calculation
- Save for later feature

**Checkout Process**
- Shipping address entry
- Shipping method selection
- Coupon code application
- Order summary
- Payment method selection (COD, Card, Bank Transfer)
- Order confirmation

**Order Management**
- View order history
- Track order status
- Download invoices
- Cancel orders (if eligible)
- Request refunds

**Product Reviews**
- Submit reviews & ratings
- Add product photos to review
- Edit own reviews
- View helpful reviews
- Reviewer verification badge

**Wishlist**
- Add products to wishlist
- Wishlist sharing
- Move to cart from wishlist
- Price drop notifications

---

## 🚀 QUICK START

### Backend Setup

```bash
cd backend

# 1. Install dependencies
composer install

# 2. Generate app key
php artisan key:generate

# 3. Configure database (.env file)
# Update: DB_CONNECTION, DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD

# 4. Run migrations
php artisan migrate

# 5. (Optional) Seed sample data
php artisan db:seed

# 6. Start server
php artisan serve
# Server runs at: http://localhost:8000
```

### Frontend Setup

```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Create .env.local file
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env.local

# 3. Start dev server
npm run dev
# Frontend runs at: http://localhost:5173
```

---

## 📝 API ENDPOINTS

### Authentication
```
POST   /api/register              - Register new user
POST   /api/login                 - User login
POST   /api/logout                - User logout (protected)
GET    /api/profile               - Get user profile (protected)
PUT    /api/profile               - Update profile (protected)
POST   /api/change-password       - Change password (protected)
POST   /api/forgot-password       - Request password reset
```

### Products
```
GET    /api/products              - List all products (searchable)
GET    /api/products/:id          - Get product details
POST   /api/products              - Create product (vendor)
PUT    /api/products/:id          - Update product (vendor)
DELETE /api/products/:id          - Delete product (vendor)
```

### Categories
```
GET    /api/categories            - List categories
GET    /api/categories/:id        - Get category details
POST   /api/categories            - Create category (admin)
PUT    /api/categories/:id        - Update category (admin)
DELETE /api/categories/:id        - Delete category (admin)
```

### Vendors
```
GET    /api/vendors               - List active vendors
GET    /api/vendors/:id           - Get vendor details
POST   /api/vendors               - Create/register vendor (user)
PUT    /api/vendors/:id           - Update vendor profile (vendor)
GET    /api/vendor/dashboard      - Vendor dashboard (vendor)
GET    /api/vendor/orders         - Vendor's orders (vendor)
PUT    /api/vendor/orders/:id     - Update order status (vendor)
GET    /api/vendor/reports/sales  - Vendor sales report (vendor)
```

### Orders
```
GET    /api/orders                - List orders (role-based)
GET    /api/orders/:id            - Get order details
POST   /api/orders                - Create order (customer)
PUT    /api/orders/:id            - Update order (customer)
POST   /api/orders/:id/cancel     - Cancel order (customer)
```

### Reviews
```
GET    /api/reviews               - List product reviews
POST   /api/reviews               - Create review (customer)
PUT    /api/reviews/:id           - Update review (customer)
DELETE /api/reviews/:id           - Delete review (customer)
```

### Wishlist
```
GET    /api/wishlist              - Get user wishlist
POST   /api/wishlist              - Add to wishlist
DELETE /api/wishlist/:product     - Remove from wishlist
POST   /api/wishlist/toggle       - Toggle wishlist item
```

### Admin Routes
```
GET    /api/admin/dashboard              - Admin dashboard
GET    /api/admin/vendors                - List vendors (paginated)
POST   /api/admin/vendors/:id/approve    - Approve vendor
POST   /api/admin/vendors/:id/suspend    - Suspend vendor
GET    /api/admin/customers              - List customers
GET    /api/admin/customers/:id          - Customer details
GET    /api/admin/products               - All products (filterable)
POST   /api/admin/products/:id/approve   - Approve product
POST   /api/admin/products/:id/suspend   - Suspend product
GET    /api/admin/commission-rules       - Commission settings
POST   /api/admin/commission-rules       - Set commission rules
GET    /api/admin/reports/sales          - Sales report
GET    /api/admin/reports/revenue        - Revenue report
```

---

## 🔐 USER ROLES & PERMISSIONS

### Admin
- View system dashboard
- Manage vendors (approve/suspend)
- Manage customers
- Manage all products
- Set commission rules
- View reports
- **URL**: /admin/dashboard

### Vendor
- Register store
- Manage products
- View customer orders
- Update order status
- View sales reports
- **URL**: /vendor/dashboard

### Customer (Default)
- Browse products
- Search/filter products
- Add to cart & wishlist
- Checkout & pay
- View orders
- Leave reviews
- **URL**: / (home)

---

## 💾 DATABASE MODELS

### User
- id, name, email, password, role, email_verified_at, remember_token, timestamps

### Vendor
- id, user_id, store_name, description, logo, banner, is_active, timestamps

### Category
- id, name, description, image, timestamps

### Product
- id, vendor_id, category_id, name, description, price, stock, images (JSON), is_active, timestamps

### Order
- id, user_id, subtotal_amount, discount_amount, total_amount, status, shipping_address, payment_method, coupon_code, timestamps

### OrderItem
- id, order_id, product_id, quantity, price, timestamps

### Review
- id, user_id, product_id, rating, comment, images (JSON), timestamps

### Wishlist
- id, user_id, product_id, timestamps

### Coupon
- id, code, discount_type, discount_value, max_uses, current_uses, start_date, end_date, min_order_amount, timestamps

### CommissionRule
- id, vendor_id (nullable), category_id (nullable), commission_percentage, fixed_amount, min_order_value, description, is_active, timestamps

---

## 🧪 TESTING THE SYSTEM

### Create Test Accounts

1. **Admin Account**
   - Email: admin@example.com
   - Password: Admin@123456
   - Role: admin

2. **Vendor Account**
   - Email: vendor@example.com
   - Password: Vendor@123456
   - Role: vendor
   - Store: Vendor Store

3. **Customer Account**
   - Email: customer@example.com
   - Password: Customer@123456
   - Role: customer

### Test Workflow

1. **Admin Flow**
   - Login as admin
   - Go to /admin/dashboard
   - Review statistics
   - Approve vendors
   - Manage products
   - Set commission rules

2. **Vendor Flow**
   - Register as vendor
   - Go to /vendor/dashboard
   - Create products
   - View orders
   - Check sales reports

3. **Customer Flow**
   - Register as customer
   - Browse products
   - Add to cart
   - Checkout
   - View orders
   - Leave reviews

---

## 📱 RESPONSIVE DESIGN
- Mobile-first approach
- Fully responsive UI
- Tailwind CSS for styling
- Works on all screen sizes

---

## 🛠 TECH STACK

**Backend:**
- Laravel 13
- PHP 8.3+
- MySQL/SQLite
- Laravel Sanctum (Authentication)
- Composer

**Frontend:**
- React 19
- Vite
- Tailwind CSS
- React Router v7
- Axios
- Lucide Icons

---

## 🔒 SECURITY FEATURES
- Password hashing with bcrypt
- Token-based authentication (Sanctum)
- CORS protection
- Role-based access control
- Input validation & sanitization
- SQL injection prevention (Eloquent ORM)
- CSRF protection

---

## 📊 COMMISSION SYSTEM

**How it works:**
- Admin sets default commission percentage (e.g., 10%)
- Different commission rates can be set per category
- Commissions calculated automatically on each order
- Vendor receives: Total - Commission
- Admin receives: Commission amount

---

## 📞 SUPPORT & HELP

For issues or questions:
- Check /help page
- Contact us via /contact
- Check API documentation above

---

## ✨ FUTURE ENHANCEMENTS

- Payment gateway integration (Stripe, PayPal)
- Advanced analytics dashboard
- Bulk SMS/Email notifications
- Inventory management system
- Subscription products
- Abandoned cart recovery
- AI product recommendations
- Live chat support
- Multi-language support
- Mobile app (React Native)

