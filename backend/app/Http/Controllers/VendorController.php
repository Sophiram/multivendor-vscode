<?php

namespace App\Http\Controllers;

use App\Models\Vendor;
use App\Models\User;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class VendorController extends Controller
{
    public function index()
    {
        $vendors = Vendor::with('user')->where('is_active', true)->get();
        return response()->json($vendors);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'store_name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'banner' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();

        // Check if user already has a vendor profile
        if ($user->vendor) {
            return response()->json([
                'message' => 'User already has a vendor profile'
            ], 400);
        }

        $data = $request->only(['store_name', 'description']);

        if ($request->hasFile('logo')) {
            $logoPath = $request->file('logo')->store('vendors/logos', 'public');
            $data['logo'] = $logoPath;
        }

        if ($request->hasFile('banner')) {
            $bannerPath = $request->file('banner')->store('vendors/banners', 'public');
            $data['banner'] = $bannerPath;
        }

        $data['user_id'] = $user->id;

        $vendor = Vendor::create($data);

        // Update user role to vendor
        $user->update(['role' => 'vendor']);

        return response()->json([
            'message' => 'Vendor profile created successfully',
            'vendor' => $vendor->load('user')
        ], 201);
    }

    public function show(Vendor $vendor)
    {
        return response()->json($vendor->load(['user', 'products']));
    }

    public function update(Request $request, Vendor $vendor)
    {
        // Check if user owns this vendor profile
        if ($request->user()->id !== $vendor->user_id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'store_name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'logo' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'banner' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['store_name', 'description', 'is_active']);

        if ($request->hasFile('logo')) {
            $logoPath = $request->file('logo')->store('vendors/logos', 'public');
            $data['logo'] = $logoPath;
        }

        if ($request->hasFile('banner')) {
            $bannerPath = $request->file('banner')->store('vendors/banners', 'public');
            $data['banner'] = $bannerPath;
        }

        $vendor->update($data);

        return response()->json([
            'message' => 'Vendor profile updated successfully',
            'vendor' => $vendor
        ]);
    }

    public function destroy(Vendor $vendor)
    {
        // Check if user owns this vendor profile
        if (request()->user()->id !== $vendor->user_id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $vendor->delete();

        return response()->json([
            'message' => 'Vendor profile deleted successfully'
        ]);
    }

    public function dashboard(Request $request)
    {
        $vendor = $request->user()->vendor;

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor profile not found'
            ], 404);
        }

        $stats = [
            'total_products' => $vendor->products()->count(),
            'active_products' => $vendor->products()->where('is_active', true)->count(),
            'total_orders' => $vendor->products()->with('orderItems.order')->get()
                ->pluck('orderItems')->flatten()->pluck('order')->unique()->count(),
            'total_revenue' => $vendor->products()->with('orderItems')->get()
                ->pluck('orderItems')->flatten()->sum(function ($item) {
                    return $item->quantity * $item->price;
                }),
        ];

        return response()->json([
            'vendor' => $vendor,
            'stats' => $stats
        ]);
    }

    // Vendor Order Management
    public function getVendorOrders(Request $request)
    {
        $vendor = $request->user()->vendor;

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor profile not found'
            ], 404);
        }

        $query = Order::with(['user', 'orderItems.product'])
            ->whereHas('orderItems.product', function ($q) use ($vendor) {
                $q->where('vendor_id', $vendor->id);
            });

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $orders = $query->orderBy('created_at', 'desc')->paginate(15);

        return response()->json([
            'message' => 'Vendor orders retrieved successfully',
            'data' => $orders
        ]);
    }

    public function updateOrderStatus(Request $request, $orderId)
    {
        $request->validate([
            'status' => 'required|in:pending,processing,shipped,delivered,cancelled'
        ]);

        $vendor = $request->user()->vendor;

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor profile not found'
            ], 404);
        }

        $order = Order::findOrFail($orderId);

        // Check if vendor has products in this order
        $hasVendorProducts = $order->orderItems()
            ->whereHas('product', function ($q) use ($vendor) {
                $q->where('vendor_id', $vendor->id);
            })
            ->exists();

        if (!$hasVendorProducts) {
            return response()->json([
                'message' => 'Unauthorized - Order does not contain your products'
            ], 403);
        }

        $order->update(['status' => $request->status]);

        return response()->json([
            'message' => 'Order status updated successfully',
            'data' => $order->load(['user', 'orderItems.product'])
        ]);
    }

    // Vendor Sales Reports
    public function getSalesReport(Request $request)
    {
        $vendor = $request->user()->vendor;

        if (!$vendor) {
            return response()->json([
                'message' => 'Vendor profile not found'
            ], 404);
        }

        $startDate = $request->get('start_date', now()->startOfMonth());
        $endDate = $request->get('end_date', now()->endOfMonth());

        $report = [
            'total_sales' => OrderItem::whereHas('product', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->id);
                })
                ->whereHas('order', function ($q) use ($startDate, $endDate) {
                    $q->whereBetween('created_at', [$startDate, $endDate])
                      ->where('status', 'delivered');
                })
                ->sum(DB::raw('quantity * price')),

            'total_orders' => Order::whereHas('orderItems.product', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->id);
                })
                ->whereBetween('created_at', [$startDate, $endDate])
                ->distinct()
                ->count('id'),

            'orders_by_status' => Order::whereHas('orderItems.product', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->id);
                })
                ->whereBetween('created_at', [$startDate, $endDate])
                ->select('status', DB::raw('count(*) as count'))
                ->groupBy('status')
                ->get(),

            'top_products' => OrderItem::with('product')
                ->whereHas('product', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->id);
                })
                ->whereHas('order', function ($q) use ($startDate, $endDate) {
                    $q->whereBetween('created_at', [$startDate, $endDate])
                      ->where('status', 'delivered');
                })
                ->select('product_id', DB::raw('SUM(quantity) as total_quantity'), DB::raw('SUM(price * quantity) as total_revenue'))
                ->groupBy('product_id')
                ->orderBy('total_revenue', 'desc')
                ->take(10)
                ->get(),

            'monthly_revenue' => OrderItem::whereHas('product', function ($q) use ($vendor) {
                    $q->where('vendor_id', $vendor->id);
                })
                ->whereHas('order', function ($q) {
                    $q->where('status', 'delivered');
                })
                ->select(
                    DB::raw('YEAR(orders.created_at) as year'),
                    DB::raw('MONTH(orders.created_at) as month'),
                    DB::raw('SUM(order_items.price * order_items.quantity) as revenue')
                )
                ->join('orders', 'order_items.order_id', '=', 'orders.id')
                ->groupBy('year', 'month')
                ->orderBy('year', 'desc')
                ->orderBy('month', 'desc')
                ->take(12)
                ->get()
        ];

        return response()->json([
            'message' => 'Vendor sales report generated successfully',
            'data' => $report,
            'period' => [
                'start_date' => $startDate,
                'end_date' => $endDate
            ]
        ]);
    }
}
