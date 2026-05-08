<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Vendor;
use App\Models\Product;
use App\Models\Order;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function dashboard()
    {
        $stats = [
            'total_sales' => Order::where('status', 'completed')->sum('total_amount'),
            'total_commission' => Order::where('status', 'completed')->sum('commission_amount'),
            'counts' => [
                'vendors' => Vendor::count(),
                'customers' => User::where('role', 'customer')->count(),
                'products' => Product::count(),
                'pending_vendors' => Vendor::where('status', 'pending')->count(),
                'pending_products' => Product::where('status', 'pending')->count(),
            ],
            'recent_revenue' => Order::select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(commission_amount) as revenue')
            )
            ->where('status', 'completed')
            ->groupBy('date')
            ->orderBy('date', 'desc')
            ->limit(7)
            ->get()
        ];

        return response()->json(['data' => $stats]);
    }

    public function getVendors(Request $request)
    {
        $query = Vendor::with('user');
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        $vendors = $query->latest()->paginate(15);
        return response()->json($vendors);
    }

    public function approveVendor($id)
    {
        $vendor = Vendor::findOrFail($id);
        $vendor->update(['status' => 'active']);
        return response()->json(['message' => 'Vendor approved successfully', 'status' => 'active']);
    }

    public function suspendVendor($id)
    {
        $vendor = Vendor::findOrFail($id);
        $vendor->update(['status' => 'suspended']);
        return response()->json(['message' => 'Vendor suspended']);
    }

    public function getCustomers()
    {
        $customers = User::where('role', 'customer')->latest()->paginate(15);
        return response()->json($customers);
    }

    public function getAllProducts(Request $request)
    {
        $query = Product::with(['vendor', 'category']);
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        $products = $query->latest()->paginate(20);
        return response()->json($products);
    }

    public function approveProduct($id)
    {
        $product = Product::findOrFail($id);
        $product->update(['status' => 'active', 'is_active' => true]);
        return response()->json(['message' => 'Product approved']);
    }

    public function suspendProduct($id)
    {
        $product = Product::findOrFail($id);
        $product->update(['status' => 'suspended', 'is_active' => false]);
        return response()->json(['message' => 'Product suspended']);
    }

    public function getSalesReport(Request $request)
    {
        $orders = Order::with(['user', 'items.product', 'vendor'])
            ->when($request->status, fn($q) => $q->where('status', $request->status))
            ->latest()
            ->paginate(15);
        return response()->json($orders);
    }

    public function getCommissionRules()
    {
        return response()->json(['data' => DB::table('commission_rules')->get()]);
    }

    public function setCommissionRules(Request $request)
    {
        $validated = $request->validate([
            'category_id' => 'nullable|exists:categories,id',
            'rate' => 'required|numeric|min:0|max:100',
        ]);

        DB::table('commission_rules')->updateOrInsert(
            ['category_id' => $validated['category_id'] ?? null],
            ['rate' => $validated['rate'], 'updated_at' => now()]
        );

        return response()->json(['message' => 'Commission rules updated successfully']);
    }
}