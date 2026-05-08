<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Vendor;
use App\Models\Product;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    // Dashboard with statistics
    public function dashboard()
    {
        $stats = [
            'total_users' => User::count(),
            'total_vendors' => Vendor::count(),
            'total_customers' => User::where('role', 'customer')->count(),
            'total_products' => Product::count(),
            'total_orders' => Order::count(),
            'total_revenue' => Order::where('status', 'delivered')->sum('total_amount'),
            'pending_orders' => Order::where('status', 'pending')->count(),
            'recent_orders' => Order::with(['user', 'orderItems.product'])
                ->latest()
                ->take(5)
                ->get()
        ];

        return response()->json([
            'message' => 'Admin dashboard data retrieved successfully',
            'data' => $stats
        ]);
    }

    // Manage Vendors
    public function getVendors(Request $request)
    {
        $query = Vendor::with(['user', 'products']);

        if ($request->has('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        $vendors = $query->paginate(15);

        return response()->json([
            'message' => 'Vendors retrieved successfully',
            'data' => $vendors
        ]);
    }

    public function approveVendor($id)
    {
        $vendor = Vendor::findOrFail($id);
        $vendor->update(['is_active' => true]);

        return response()->json([
            'message' => 'Vendor approved successfully',
            'data' => $vendor
        ]);
    }

    public function suspendVendor($id)
    {
        $vendor = Vendor::findOrFail($id);
        $vendor->update(['is_active' => false]);

        return response()->json([
            'message' => 'Vendor suspended successfully',
            'data' => $vendor
        ]);
    }

    // Manage Customers
    public function getCustomers(Request $request)
    {
        $query = User::where('role', 'customer')
            ->with(['orders', 'reviews']);

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%')
                ->orWhere('email', 'like', '%' . $request->search . '%');
        }

        $customers = $query->paginate(15);

        return response()->json([
            'message' => 'Customers retrieved successfully',
            'data' => $customers
        ]);
    }

    public function getCustomerDetails($id)
    {
        $customer = User::where('role', 'customer')
            ->with(['orders.orderItems.product', 'reviews.product', 'wishlists.product'])
            ->findOrFail($id);

        return response()->json([
            'message' => 'Customer details retrieved successfully',
            'data' => $customer
        ]);
    }

    // Manage Products (Admin can manage all products)
    public function getAllProducts(Request $request)
    {
        $query = Product::with(['vendor.user', 'category', 'reviews']);

        if ($request->has('vendor_id')) {
            $query->where('vendor_id', $request->vendor_id);
        }

        if ($request->has('category_id')) {
            $query->where('category_id', $request->category_id);
        }

        if ($request->has('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        if ($request->has('search')) {
            $query->where('name', 'like', '%' . $request->search . '%')
                ->orWhere('description', 'like', '%' . $request->search . '%');
        }

        $products = $query->paginate(15);

        return response()->json([
            'message' => 'All products retrieved successfully',
            'data' => $products
        ]);
    }

    public function approveProduct($id)
    {
        $product = Product::findOrFail($id);
        $product->update(['is_active' => true]);

        return response()->json([
            'message' => 'Product approved successfully',
            'data' => $product
        ]);
    }

    public function suspendProduct($id)
    {
        $product = Product::findOrFail($id);
        $product->update(['is_active' => false]);

        return response()->json([
            'message' => 'Product suspended successfully',
            'data' => $product
        ]);
    }

    // Commission Management
    public function setCommissionRules(Request $request)
    {
        $request->validate([
            'default_commission_rate' => 'required|numeric|min:0|max:100',
            'category_commission_rates' => 'sometimes|array',
            'category_commission_rates.*.category_id' => 'required|exists:categories,id',
            'category_commission_rates.*.rate' => 'required|numeric|min:0|max:100'
        ]);

        // Store commission settings (you might want to create a settings table)
        $settings = [
            'default_commission_rate' => $request->default_commission_rate,
            'category_commission_rates' => $request->category_commission_rates ?? []
        ];

        // For now, store in config or database
        // You can create a settings table for this

        return response()->json([
            'message' => 'Commission rules updated successfully',
            'data' => $settings
        ]);
    }

    public function getCommissionRules()
    {
        // Return current commission settings
        $settings = [
            'default_commission_rate' => 10.0, // Default 10%
            'category_commission_rates' => []
        ];

        return response()->json([
            'message' => 'Commission rules retrieved successfully',
            'data' => $settings
        ]);
    }

    // Reports and Analytics
    public function getSalesReport(Request $request)
    {
        $startDate = $request->get('start_date', now()->startOfMonth());
        $endDate = $request->get('end_date', now()->endOfMonth());

        $report = [
            'total_sales' => Order::whereBetween('created_at', [$startDate, $endDate])
                ->where('status', 'delivered')
                ->sum('total_amount'),

            'total_orders' => Order::whereBetween('created_at', [$startDate, $endDate])->count(),

            'orders_by_status' => Order::whereBetween('created_at', [$startDate, $endDate])
                ->select('status', DB::raw('count(*) as count'))
                ->groupBy('status')
                ->get(),

            'top_products' => OrderItem::with('product')
                ->select('product_id', DB::raw('SUM(quantity) as total_quantity'), DB::raw('SUM(price * quantity) as total_revenue'))
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->whereBetween('orders.created_at', [$startDate, $endDate])
                ->where('orders.status', 'delivered')
                ->groupBy('product_id')
                ->orderBy('total_revenue', 'desc')
                ->take(10)
                ->get(),

            'top_vendors' => Vendor::with('user')
                ->select('vendors.id', 'vendors.store_name',
                    DB::raw('SUM(order_items.price * order_items.quantity) as total_revenue'),
                    DB::raw('COUNT(DISTINCT orders.id) as total_orders'))
                ->join('products', 'vendors.id', '=', 'products.vendor_id')
                ->join('order_items', 'products.id', '=', 'order_items.product_id')
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->whereBetween('orders.created_at', [$startDate, $endDate])
                ->where('orders.status', 'delivered')
                ->groupBy('vendors.id', 'vendors.store_name')
                ->orderBy('total_revenue', 'desc')
                ->take(10)
                ->get()
        ];

        return response()->json([
            'message' => 'Sales report generated successfully',
            'data' => $report,
            'period' => [
                'start_date' => $startDate,
                'end_date' => $endDate
            ]
        ]);
    }

    public function getRevenueReport(Request $request)
    {
        $period = $request->get('period', 'monthly'); // daily, weekly, monthly, yearly

        $query = Order::where('status', 'delivered')
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(total_amount) as revenue'),
                DB::raw('COUNT(*) as orders_count')
            )
            ->groupBy('date')
            ->orderBy('date');

        if ($period === 'weekly') {
            $query = Order::where('status', 'delivered')
                ->select(
                    DB::raw('YEAR(created_at) as year'),
                    DB::raw('WEEK(created_at) as week'),
                    DB::raw('SUM(total_amount) as revenue'),
                    DB::raw('COUNT(*) as orders_count')
                )
                ->groupBy('year', 'week')
                ->orderBy('year', 'week');
        } elseif ($period === 'monthly') {
            $query = Order::where('status', 'delivered')
                ->select(
                    DB::raw('YEAR(created_at) as year'),
                    DB::raw('MONTH(created_at) as month'),
                    DB::raw('SUM(total_amount) as revenue'),
                    DB::raw('COUNT(*) as orders_count')
                )
                ->groupBy('year', 'month')
                ->orderBy('year', 'month');
        }

        $data = $query->get();

        return response()->json([
            'message' => 'Revenue report generated successfully',
            'data' => $data,
            'period' => $period
        ]);
    }

    // User Management
    public function updateUserRole(Request $request, $id)
    {
        $request->validate([
            'role' => 'required|in:customer,vendor,admin'
        ]);

        $user = User::findOrFail($id);
        $user->update(['role' => $request->role]);

        return response()->json([
            'message' => 'User role updated successfully',
            'data' => $user
        ]);
    }

    public function suspendUser($id)
    {
        $user = User::findOrFail($id);
        // You might want to add an 'is_active' field to users table
        // For now, we'll just mark them as inactive in some way
        $user->update(['role' => 'suspended']); // Or add is_active field

        return response()->json([
            'message' => 'User suspended successfully',
            'data' => $user
        ]);
    }
}