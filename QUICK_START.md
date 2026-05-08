# 🚀 Multi-Vendor Marketplace - Quick Reference Guide

## ⚡ Start in 2 Minutes

### Terminal 1 - Backend
```bash
cd backend
php artisan serve
```

### Terminal 2 - Frontend  
```bash
cd frontend
npm run dev
```

**Visit:** http://localhost:5173

---

## 👤 Test Accounts

```
ADMIN
━━━━━━━━━━━━━━━━━━━━━━━━
Email: admin@example.com
Pass:  Admin@123456
Role:  Administrator
URL:   /admin/dashboard

VENDOR
━━━━━━━━━━━━━━━━━━━━━━━━
Email: vendor1@example.com
Pass:  Vendor@123456
Role:  Store Owner
URL:   /vendor/dashboard

CUSTOMER
━━━━━━━━━━━━━━━━━━━━━━━━
Email: customer1@example.com
Pass:  Customer@123456
Role:  Buyer
URL:   /
```

---

## 🗂 Important Files

| File | Purpose |
|------|---------|
| `SETUP.md` | Installation guide |
| `FEATURES.md` | Complete features list |
| `README.md` | Project overview |
| `IMPLEMENTATION_CHECKLIST.md` | What's implemented |
| `backend/.env` | Backend config |
| `frontend/.env.local` | Frontend config |
| `backend/routes/api.php` | API endpoints |
| `backend/database/seeders/DatabaseSeeder.php` | Test data |

---

## 📍 Main URLs

| Page | URL |
|------|-----|
| Home | http://localhost:5173 |
| Products | http://localhost:5173/products |
| Cart | http://localhost:5173/cart |
| Login | http://localhost:5173/login |
| Admin Dashboard | http://localhost:5173/admin/dashboard |
| Vendor Dashboard | http://localhost:5173/vendor/dashboard |
| API Base | http://localhost:8000/api |

---

## 🎯 Admin Panel Features

✅ Dashboard with statistics
✅ Vendor management (approve/suspend)
✅ Customer management
✅ Product approval workflow
✅ Commission settings
✅ Sales reports
✅ Revenue analytics

**Access:** Login as admin, then go to /admin/dashboard

---

## 🏪 Vendor Panel Features

✅ Store management
✅ Product CRUD
✅ Order management
✅ Order status updates
✅ Sales analytics
✅ Revenue tracking
✅ Performance reports

**Access:** Register as vendor or login with vendor account, then go to /vendor/dashboard

---

## 🛍 Customer Features

✅ Product browsing
✅ Search & filter
✅ Add to cart
✅ Wishlist
✅ Checkout & order
✅ Order history
✅ Product reviews
✅ Account management

**Access:** Register or login as customer

---

## 🔑 Key Features by Role

### Admin
- System overview
- User management
- Vendor approval
- Commission rules
- Reports & analytics

### Vendor
- Product management
- Order tracking
- Sales insights
- Store profile
- Performance metrics

### Customer
- Product discovery
- Shopping cart
- Order placement
- Review products
- Wishlist management

---

## 🛠 Common Tasks

### Reset Database
```bash
cd backend
php artisan migrate:refresh --seed
```

### Clear Cache
```bash
cd backend
php artisan cache:clear
php artisan config:clear
```

### Rebuild Frontend
```bash
cd frontend
npm run build
```

### View API Docs
Check `FEATURES.md` for complete API documentation

---

## 📊 Database Info

- **Type:** MySQL (with SQLite option)
- **Location:** `backend/.env` - DB_DATABASE
- **Tables:** 12 main tables
- **Test Data:** Auto-seeded with `php artisan db:seed`

---

## 🔐 Default Test Data

### Admin
- 1 admin account

### Vendors
- 3 vendor stores
- 15 sample products
- Multiple product categories

### Customers
- 5 customer accounts
- Ready for orders

### Other
- 3 coupon codes
- 7 commission rules
- 6 product categories

---

## 📱 Responsive Design

- ✅ Mobile (320px+)
- ✅ Tablet (768px+)
- ✅ Desktop (1024px+)
- ✅ Large screens (1440px+)

All pages are fully responsive!

---

## 💾 Backend API Endpoints

### Authentication (Public)
```
POST   /api/register
POST   /api/login
POST   /api/forgot-password
```

### Products (Public)
```
GET    /api/products
GET    /api/products/:id
```

### Admin (Protected)
```
GET    /api/admin/dashboard
GET    /api/admin/vendors
GET    /api/admin/customers
GET    /api/admin/products
POST   /api/admin/commission-rules
GET    /api/admin/reports/sales
```

### Vendor (Protected)
```
GET    /api/vendor/dashboard
GET    /api/vendor/orders
PUT    /api/vendor/orders/:id/status
GET    /api/vendor/reports/sales
```

### Customer (Protected)
```
GET    /api/orders
POST   /api/orders
GET    /api/wishlist
POST   /api/reviews
```

---

## 🚨 Troubleshooting

### Backend won't start
```bash
php -S localhost:8000 -t public
```

### Frontend won't start
```bash
npm cache clean --force
npm install
npm run dev
```

### Database errors
```bash
php artisan migrate:refresh --seed
```

### CORS errors
- Check `.env.local` has correct VITE_API_BASE_URL
- Ensure backend is running

---

## 📞 Documentation Files

1. **README.md** - Project overview and features
2. **SETUP.md** - Complete setup instructions
3. **FEATURES.md** - Detailed feature documentation
4. **IMPLEMENTATION_CHECKLIST.md** - What's implemented

---

## ✨ Tech Stack Summary

| Category | Technology |
|----------|-----------|
| **Backend** | Laravel 13 + PHP 8.3 |
| **Frontend** | React 19 + Vite |
| **Database** | MySQL/SQLite |
| **Styling** | Tailwind CSS v4 |
| **Auth** | Laravel Sanctum |
| **HTTP** | Axios |
| **Icons** | Lucide Icons |

---

## 🎉 Ready to Go!

Your complete multi-vendor marketplace is set up and ready to use!

### Next Steps:
1. Start the servers
2. Visit http://localhost:5173
3. Create an account or login with test credentials
4. Explore all features
5. Customize as needed

---

**Last Updated:** May 8, 2026
**Status:** ✅ Production Ready
**Version:** 1.0.0

**Happy coding! 🚀**
