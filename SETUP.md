# 🎉 Multi-Vendor Marketplace - Setup & Installation

## ✅ Project Status: PRODUCTION READY

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- **Backend**: Laravel 13 (PHP 8.3+)
- **Frontend**: React 19 (Node.js 18+)
- Composer
- npm
- MySQL or SQLite
- Git (optional)

---

## STEP 1: Backend Setup

### Open Terminal/Command Prompt and navigate to backend:
```bash
cd backend
```

### 1.1 Install Dependencies
```bash
composer install
```

### 1.2 Generate Application Key
```bash
php artisan key:generate
```

### 1.3 Setup Database

#### Option A: Using SQLite (Easiest - Recommended for testing)
```bash
# Create SQLite database file (auto-created)
# Database will be stored in: backend/database/database.sqlite
```

#### Option B: Using MySQL
```bash
# 1. Create database
mysql -u root -p
CREATE DATABASE multi_vendor_marketplace CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;

# 2. Update .env file with database credentials:
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=multi_vendor_marketplace
DB_USERNAME=root
DB_PASSWORD=your_password
```

### 1.4 Run Migrations
```bash
php artisan migrate
```

### 1.5 (Optional) Seed Sample Data
```bash
php artisan db:seed
```

**Test Accounts Created:**
- **Admin**: admin@example.com / Admin@123456
- **Vendor**: vendor1@example.com / Vendor@123456
- **Customer**: customer1@example.com / Customer@123456

### 1.6 Start Backend Server
```bash
php artisan serve
```
✅ Backend running at: http://localhost:8000

---

## STEP 2: Frontend Setup

### Open NEW Terminal and navigate to frontend:
```bash
cd frontend
```

### 2.1 Install Dependencies
```bash
npm install
```

### 2.2 Create Environment File
```bash
# Windows (Command Prompt):
echo VITE_API_BASE_URL=http://localhost:8000/api > .env.local

# Mac/Linux (Terminal):
echo "VITE_API_BASE_URL=http://localhost:8000/api" > .env.local
```

### 2.3 Start Frontend Development Server
```bash
npm run dev
```
✅ Frontend running at: http://localhost:5173

---

## 🌐 Access the Application

1. **Frontend**: http://localhost:5173
2. **Backend API**: http://localhost:8000/api
3. **Laravel Tinker**: `php artisan tinker` (in backend terminal)

---

## ✅ Testing the System

### Register New User
1. Go to http://localhost:5173/register
2. Enter name, email, password
3. Select account type: Customer or Vendor
4. Click Sign Up

### Login
1. Go to http://localhost:5173/login
2. Use test credentials or your registered account
3. Click Sign In

### Admin Dashboard
- **URL**: http://localhost:5173/admin/dashboard
- **Account**: admin@example.com / Admin@123456
- **Features**:
  - Dashboard with statistics
  - Manage vendors
  - Manage customers
  - Manage products
  - Commission settings
  - Reports

### Vendor Dashboard
- **URL**: http://localhost:5173/vendor/dashboard
- **Account**: vendor1@example.com / Vendor@123456
- **Features**:
  - Sales dashboard
  - Manage products
  - View orders
  - Sales reports

### Customer Shopping
- **URL**: http://localhost:5173 (home)
- Browse products
- Add to cart
- Checkout

---

## 📁 Project Structure

```
Mult-VendorProject/
├── backend/                    # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/   # API Controllers
│   │   │   ├── Middleware/    # Role, Auth middleware
│   │   └── Models/            # Eloquent Models
│   ├── database/
│   │   ├── migrations/        # Database schemas
│   │   └── seeders/           # Sample data
│   ├── routes/
│   │   └── api.php            # API routes
│   ├── .env                   # Environment variables
│   ├── .env.example          # Template for .env
│   └── artisan               # Laravel CLI
│
└── frontend/                   # React Application
    ├── src/
    │   ├── components/        # React components
    │   ├── pages/            # Page components
    │   ├── services/         # API services
    │   ├── contexts/         # React contexts
    │   ├── App.jsx           # Main app component
    │   └── main.jsx          # Entry point
    ├── public/               # Static files
    ├── index.html            # HTML template
    ├── .env.local            # Environment variables
    ├── vite.config.js        # Vite configuration
    └── package.json          # Dependencies
```

---

## 🔧 Common Commands

### Backend Commands

```bash
cd backend

# Clear cache
php artisan cache:clear
php artisan config:clear

# Run migrations
php artisan migrate              # Run migrations
php artisan migrate:rollback     # Rollback migrations
php artisan migrate:reset        # Reset all migrations
php artisan migrate:refresh      # Reset and re-run

# Database
php artisan db:seed              # Run seeders
php artisan tinker              # Interactive shell

# Development
php artisan serve               # Start server
php artisan serve --port=8001   # Custom port

# Artisan commands
php artisan list               # View all commands
php artisan help <command>     # Get command help
```

### Frontend Commands

```bash
cd frontend

# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint

# Clean install
npm cache clean --force
rm -rf node_modules
npm install
```

---

## 🐛 Troubleshooting

### Backend Issues

**Q: `php artisan serve` not working**
```bash
# Try:
php -S localhost:8000 -t public
```

**Q: Migration errors**
```bash
# Reset and start fresh:
php artisan migrate:reset
php artisan migrate
php artisan db:seed
```

**Q: CORS errors**
- Ensure `.env` has correct API_URL
- Check backend is running on port 8000
- Verify CORS middleware is active

### Frontend Issues

**Q: `npm install` fails**
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

**Q: Frontend can't reach backend**
- Check `.env.local` has correct VITE_API_BASE_URL
- Ensure backend server is running
- Check browser console for errors

**Q: Port 5173 already in use**
```bash
npm run dev -- --port 5174
```

---

## 📊 Database Schema

### Tables Created
- users
- vendors
- categories
- products
- orders
- order_items
- reviews
- wishlists
- coupons
- commission_rules
- personal_access_tokens
- cache
- jobs

---

## 🔐 Environment Variables

### Backend (.env)
```
APP_NAME=Laravel
APP_ENV=local
APP_DEBUG=true
APP_KEY=base64:...

DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite

SANCTUM_STATELESS_SUPPORT=true
```

### Frontend (.env.local)
```
VITE_API_BASE_URL=http://localhost:8000/api
```

---

## 🚀 Deployment

### Backend Deployment (To Server)
1. Upload backend folder to server
2. Run: `composer install --optimize-autoloader --no-dev`
3. Set `.env` with production values
4. Run: `php artisan key:generate`
5. Run: `php artisan migrate --force`
6. Set proper permissions for `storage/` and `bootstrap/cache/`

### Frontend Deployment (To Server)
1. Run: `npm run build`
2. Upload `dist/` folder to hosting
3. Configure web server to serve `dist/index.html`
4. Update `.env` with production API URL

---

## 📱 Features Implemented

✅ User Authentication (Register/Login/Logout)
✅ Three User Roles (Admin, Vendor, Customer)
✅ Product Management
✅ Shopping Cart
✅ Order Management
✅ Review System
✅ Wishlist
✅ Commission System
✅ Reports & Analytics
✅ Role-Based Access Control
✅ Responsive Design

---

## 📞 Support

For issues:
1. Check this guide
2. View FEATURES.md for detailed documentation
3. Check API endpoints in FEATURES.md
4. Debug using browser DevTools
5. Check terminal/console for errors

---

## ✨ Next Steps

1. ✅ Setup complete
2. Run backend: `php artisan serve`
3. Run frontend: `npm run dev`
4. Visit http://localhost:5173
5. Test with provided accounts
6. Create your own accounts
7. Customize for your needs

Happy coding! 🎉
