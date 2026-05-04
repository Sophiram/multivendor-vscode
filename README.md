# Multi-Vendor Marketplace E-commerce Project

A full-stack e-commerce platform that enables multiple vendors to sell products on a single marketplace. Built with Laravel 13 backend, React frontend, and MySQL database.

## Project Structure

```
Mult-VendorProject/
├── backend/                    # Laravel API
│   ├── app/
│   │   └── Models/            # Eloquent Models
│   │       ├── User.php
│   │       ├── Vendor.php
│   │       ├── Product.php
│   │       ├── Category.php
│   │       ├── Order.php
│   │       └── OrderItem.php
│   ├── database/
│   │   └── migrations/        # Database migrations
│   ├── routes/
│   │   └── api.php           # API routes
│   └── ...
└── frontend/                   # React Application
    ├── src/
    │   ├── components/        # Reusable components
    │   │   ├── Header.jsx
    │   │   ├── Footer.jsx
    │   │   └── ProductCard.jsx
    │   ├── pages/            # Page components
    │   │   └── Home.jsx
    │   ├── services/         # API services
    │   │   └── api.js
    │   ├── App.jsx
    │   └── index.css
    ├── tailwind.config.js    # Tailwind CSS config
    └── package.json
```

## Features

### Core Functionality
- **Multi-Vendor Support**: Multiple vendors can register and sell products
- **Product Management**: Vendors can list and manage their products
- **Categories**: Products organized by categories
- **Shopping Cart**: Customers can add products to cart
- **Order Management**: Complete order lifecycle
- **User Roles**: Buyer, Vendor, Admin roles

### Database Models
- **User**: Registered users with roles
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