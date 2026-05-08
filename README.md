# Multi-Vendor Marketplace E-Commerce Platform

A production-ready, full-stack e-commerce platform enabling multiple vendors to sell products on a single marketplace. Built with **Laravel 13** backend, **React 19** frontend, and **MySQL/SQLite** database.

🎯 **Perfect for**: Freelance projects, learning, small business, custom enterprise solutions

---

## ✨ Key Features

### 🔐 Three User Roles
- **Admin**: Complete system control
- **Vendor**: Store management and sales
- **Customer**: Shopping experience

### 📊 Admin Dashboard
- Real-time statistics and analytics
- Vendor management (approve/suspend)
- Customer management and tracking
- Product catalog management
- Commission rule configuration
- Sales and revenue reports

### 🏪 Vendor Dashboard
- Store profile management
- Product CRUD operations
- Order management with status updates
- Sales analytics and reports
- Commission tracking

### 🛍️ Customer Features
- Advanced product search & filtering
- Multi-vendor shopping cart
- Secure checkout & payment
- Order tracking
- Product reviews & ratings
- Wishlist management
- Account management

---

## 🛠 Technology Stack

### Backend
- **Framework**: Laravel 13
- **Language**: PHP 8.3+
- **Database**: MySQL 8.0+ / SQLite
- **Authentication**: Laravel Sanctum (API)
- **ORM**: Eloquent
- **Package Manager**: Composer

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Icons**: Lucide Icons
- **Package Manager**: npm

---

## 📋 Project Structure

```
Mult-VendorProject/
├── backend/                           # Laravel API Backend
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/           # API Controllers
│   │   │   │   ├── AdminController.php
│   │   │   │   ├── VendorController.php
│   │   │   │   ├── ProductController.php
│   │   │   │   ├── OrderController.php
│   │   │   │   └── ...
│   │   │   └── Middleware/
│   │   │       └── RoleMiddleware.php
│   │   ├── Models/                    # Eloquent Models
│   │   │   ├── User.php
│   │   │   ├── Vendor.php
│   │   │   ├── Product.php
│   │   │   ├── Order.php
│   │   │   ├── Category.php
│   │   │   ├── Review.php
│   │   │   ├── Coupon.php
│   │   │   ├── CommissionRule.php
│   │   │   └── ...
│   │   └── Providers/
│   ├── database/
│   │   ├── migrations/                # Database schemas
│   │   └── seeders/
│   │       └── DatabaseSeeder.php     # Test data
│   ├── routes/
│   │   └── api.php                    # API routes
│   ├── .env                           # Environment config
│   ├── composer.json
│   └── artisan
│
├── frontend/                          # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── ...
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── VendorDashboard.jsx
│   │   │   └── ...
│   │   ├── services/
│   │   │   └── api.js                 # API client
│   │   ├── contexts/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── .env.local
│   ├── vite.config.js
│   └── package.json
│
├── SETUP.md                           # Setup guide
├── FEATURES.md                        # Complete features list
└── README.md                          # This file
```

---

## 🚀 Quick Start

### Prerequisites
- PHP 8.3+
- Composer
- Node.js 16+
- npm
- MySQL/SQLite

### Backend Setup (5 min)
```bash
cd backend

# Install dependencies
composer install

# Generate app key
php artisan key:generate

# Run migrations
php artisan migrate

# (Optional) Seed test data
php artisan db:seed

# Start server
php artisan serve
# ➜ http://localhost:8000
```

### Frontend Setup (5 min)
```bash
cd frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env.local

# Start dev server
npm run dev
# ➜ http://localhost:5173
```

---

## 👥 Test Accounts

After running `php artisan db:seed`:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | Admin@123456 |
| Vendor | vendor1@example.com | Vendor@123456 |
| Customer | customer1@example.com | Customer@123456 |

---

## 📚 Complete Documentation

- **[SETUP.md](SETUP.md)** - Detailed installation and configuration guide
- **[FEATURES.md](FEATURES.md)** - Complete feature list and API documentation

---

## 🎯 Main Features Checklist

### Admin Capabilities ✅
- [x] Dashboard with KPIs and statistics
- [x] Vendor management system
- [x] Customer management
- [x] Product approval workflow
- [x] Commission rule management
- [x] Sales and revenue reports
- [x] User role management

### Vendor Capabilities ✅
- [x] Store registration and profile
- [x] Product management (CRUD)
- [x] Stock management
- [x] Order management
- [x] Order status updates
- [x] Sales dashboard
- [x] Performance reports

### Customer Capabilities ✅
- [x] User registration and authentication
- [x] Product browsing and search
- [x] Advanced filtering (price, category, ratings)
- [x] Shopping cart functionality
- [x] Checkout process
- [x] Order placement
- [x] Order history and tracking
- [x] Product reviews and ratings
- [x] Wishlist management
- [x] Coupon/discount application

---

## 🔌 API Routes Overview

### Public Routes
```
GET    /api/products              - List products
GET    /api/products/:id          - Product details
GET    /api/categories            - List categories
GET    /api/vendors               - List vendors
```

### Protected Routes (All users)
```
POST   /api/login                 - User login
POST   /api/register              - User registration
POST   /api/logout                - Logout
GET    /api/profile               - User profile
PUT    /api/profile               - Update profile
```

### Admin Routes
```
GET    /api/admin/dashboard       - Dashboard stats
GET    /api/admin/vendors         - Manage vendors
GET    /api/admin/customers       - Manage customers
GET    /api/admin/products        - Manage products
POST   /api/admin/commission-rules - Set commissions
GET    /api/admin/reports/sales   - Sales reports
```

### Vendor Routes
```
GET    /api/vendor/dashboard      - Vendor dashboard
GET    /api/vendor/orders         - Vendor orders
PUT    /api/vendor/orders/:id     - Update order status
GET    /api/vendor/reports/sales  - Sales report
```

---

## 💾 Database Models

- **User**: Authentication and profile
- **Vendor**: Store information
- **Product**: Product catalog
- **Category**: Product categories
- **Order**: Customer orders
- **OrderItem**: Order details
- **Review**: Product reviews
- **Wishlist**: Saved items
- **Coupon**: Discount codes
- **CommissionRule**: Vendor commissions
- **PersonalAccessToken**: API tokens

---

## 🔐 Security Features

✅ Password hashing (bcrypt)
✅ Token-based authentication (Laravel Sanctum)
✅ Role-based access control (RBAC)
✅ CORS protection
✅ SQL injection prevention (Eloquent ORM)
✅ CSRF protection
✅ Input validation
✅ Secure session management

---

## 📱 Responsive Design

- Mobile-first approach
- Fully responsive UI
- Works on all devices (phone, tablet, desktop)
- Optimized performance
- Fast loading times

---

## 🧪 Testing

### Manual Testing
1. Register as customer
2. Browse and add products to cart
3. Checkout and place order
4. Register as vendor
5. Create products
6. View vendor orders
7. Login as admin
8. Manage users, products, commissions

---

## 🚀 Deployment

### Backend Deployment
1. Upload to server
2. Run `composer install --optimize-autoloader --no-dev`
3. Configure `.env` for production
4. Run migrations: `php artisan migrate --force`
5. Set permissions for storage/bootstrap folders

### Frontend Deployment
1. Build: `npm run build`
2. Upload `dist/` folder to hosting
3. Configure web server for SPA routing
4. Update API URL in `.env`

---

## 📞 Support & Documentation

- Check [SETUP.md](SETUP.md) for installation help
- Review [FEATURES.md](FEATURES.md) for feature details
- Inspect source code for implementation examples
- Check browser console for debugging

---

## 🎓 Learning Resources

This project demonstrates:
- Laravel architecture and best practices
- React hooks and state management
- RESTful API design
- Database design and relationships
- Authentication and authorization
- Component-based UI architecture
- Responsive design with Tailwind CSS

---

## 📝 License

This project is provided as-is for educational and commercial use.

---

## 🌟 Credits

Built with passion for e-commerce solutions.

---

## 🎉 Ready to Get Started?

1. Read [SETUP.md](SETUP.md) for detailed installation
2. Start both servers
3. Visit http://localhost:5173
4. Create your account
5. Start selling or shopping!

**Happy coding!** 🚀
- **Vendor**: Vendor store information
- **Product**: Product details and inventory
- **Category**: Product categories
- **Order**: Customer orders
- **OrderItem**: Individual items in an order

## Installation

### Prerequisites
- PHP 8.1+
- Node.js 16+
- MySQL 8.0+
- Composer
- npm

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install PHP dependencies:
```bash
composer install
```

3. Configure environment:
```bash
cp .env.example .env
php artisan key:generate
```

4. Configure database in `.env`:
```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=multi_vendor_marketplace
DB_USERNAME=root
DB_PASSWORD=
```

5. Run migrations:
```bash
php artisan migrate
```

6. Start the Laravel development server:
```bash
php artisan serve
```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Database Schema

### Users Table
- id, name, email, password, role, timestamps

### Vendors Table
- id, user_id, store_name, description, logo, banner, is_active, timestamps

### Categories Table
- id, name, description, image, is_active, timestamps

### Products Table
- id, vendor_id, category_id, name, description, price, stock, images (JSON), is_active, timestamps

### Orders Table
- id, user_id, total_amount, status, shipping_address, payment_method, timestamps

### OrderItems Table
- id, order_id, product_id, quantity, price, timestamps

## API Endpoints (To be implemented)

### Authentication
- POST `/api/register`
- POST `/api/login`
- POST `/api/logout`

### Products
- GET `/api/products`
- GET `/api/products/{id}`
- POST `/api/products` (Vendor)
- PUT `/api/products/{id}` (Vendor)
- DELETE `/api/products/{id}` (Vendor)

### Vendors
- GET `/api/vendors`
- GET `/api/vendors/{id}`
- POST `/api/vendors` (Register as vendor)

### Orders
- GET `/api/orders` (User orders)
- POST `/api/orders` (Create order)
- GET `/api/orders/{id}`

### Categories
- GET `/api/categories`

## Next Steps

1. **API Development**
   - Create API controllers for all models
   - Implement CRUD operations
   - Add authentication with Sanctum

2. **Frontend Development**
   - Create product listing page
   - Add product detail page
   - Implement shopping cart
   - Create checkout flow
   - Add vendor dashboard
   - Create user authentication pages

3. **Additional Features**
   - Payment integration (Stripe/PayPal)
   - Email notifications
   - Product reviews and ratings
   - Wishlist functionality
   - Admin dashboard

## Technology Stack

- **Backend**: Laravel 13, PHP 8.1+
- **Frontend**: React 18, Vite
- **Styling**: Tailwind CSS
- **Database**: MySQL 8.0+
- **HTTP Client**: Fetch API

## Development Notes

- API base URL is set to `http://localhost:8000/api` in the frontend
- Update this in `frontend/src/services/api.js` if your backend is running on a different port
- Use Laravel's CORS middleware to allow requests from the React frontend
- Implement proper authentication tokens for API requests

## License

MIT License