<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\VendorController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\WishlistController;
use App\Http\Controllers\AdminController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Authentication routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);

// Public routes
Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
Route::apiResource('vendors', VendorController::class)->only(['index', 'show']);
Route::apiResource('products', ProductController::class)->only(['index', 'show']);
Route::apiResource('coupons', CouponController::class)->only(['index', 'show']);
Route::get('/reviews', [ReviewController::class, 'index']);
Route::get('/reviews/{review}', [ReviewController::class, 'show']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Vendor routes
    Route::apiResource('vendors', VendorController::class)->except(['index', 'show']);
    Route::get('/vendor/dashboard', [VendorController::class, 'dashboard']);
    Route::get('/vendor/orders', [VendorController::class, 'getVendorOrders']);
    Route::put('/vendor/orders/{orderId}/status', [VendorController::class, 'updateOrderStatus']);
    Route::get('/vendor/reports/sales', [VendorController::class, 'getSalesReport']);

    // Product management (vendors and admins)
    Route::apiResource('products', ProductController::class)->except(['index', 'show']);
    Route::apiResource('coupons', CouponController::class)->except(['index', 'show']);
    Route::post('/coupons/validate', [CouponController::class, 'validateCoupon']);

    Route::get('/wishlist', [WishlistController::class, 'index']);
    Route::post('/wishlist', [WishlistController::class, 'store']);
    Route::delete('/wishlist/{product}', [WishlistController::class, 'destroy']);
    Route::post('/wishlist/toggle', [WishlistController::class, 'toggle']);
    Route::apiResource('reviews', ReviewController::class)->only(['store', 'update', 'destroy']);

    // Order management
    Route::apiResource('orders', OrderController::class);
    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel']);

    // Admin only routes
    Route::middleware('role:admin')->group(function () {
        Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);

        // Admin Dashboard
        Route::get('/admin/dashboard', [AdminController::class, 'dashboard']);

        // Admin Vendor Management
        Route::get('/admin/vendors', [AdminController::class, 'getVendors']);
        Route::post('/admin/vendors/{id}/approve', [AdminController::class, 'approveVendor']);
        Route::post('/admin/vendors/{id}/suspend', [AdminController::class, 'suspendVendor']);

        // Admin Customer Management
        Route::get('/admin/customers', [AdminController::class, 'getCustomers']);
        Route::get('/admin/customers/{id}', [AdminController::class, 'getCustomerDetails']);

        // Admin Product Management (all products)
        Route::get('/admin/products', [AdminController::class, 'getAllProducts']);
        Route::post('/admin/products/{id}/approve', [AdminController::class, 'approveProduct']);
        Route::post('/admin/products/{id}/suspend', [AdminController::class, 'suspendProduct']);

        // Admin User Management
        Route::put('/admin/users/{id}/role', [AdminController::class, 'updateUserRole']);
        Route::post('/admin/users/{id}/suspend', [AdminController::class, 'suspendUser']);

        // Commission Management
        Route::get('/admin/commission-rules', [AdminController::class, 'getCommissionRules']);
        Route::post('/admin/commission-rules', [AdminController::class, 'setCommissionRules']);

        // Reports and Analytics
        Route::get('/admin/reports/sales', [AdminController::class, 'getSalesReport']);
        Route::get('/admin/reports/revenue', [AdminController::class, 'getRevenueReport']);
    });
});