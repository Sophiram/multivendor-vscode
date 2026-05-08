<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'vendor') {
            // Vendors see orders for their products
            $orders = Order::whereHas('orderItems.product', function ($query) use ($user) {
                $query->where('vendor_id', $user->vendor->id);
            })->with(['orderItems.product', 'user'])->paginate(10);
        } elseif ($user->role === 'admin') {
            // Admins see all orders
            $orders = Order::with(['orderItems.product.vendor', 'user'])->paginate(10);
        } else {
            // Customers see their own orders
            $orders = $user->orders()->with('orderItems.product')->paginate(10);
        }

        return response()->json($orders);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'items' => 'required|array|min:1',
            'items.*.product_id' => 'required|exists:products,id',
            'items.*.quantity' => 'required|integer|min:1',
            'shipping_address' => 'required|string',
            'payment_method' => 'required|string|in:cod,bank_transfer,card',
            'coupon_code' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $items = $request->items;
        $subtotalAmount = 0;
        $discountAmount = 0;
        $coupon = null;

        // Calculate subtotal and validate stock
        foreach ($items as $item) {
            $product = Product::find($item['product_id']);

            if (!$product->is_active) {
                return response()->json([
                    'message' => 'Product is not available'
                ], 400);
            }

            if ($product->stock < $item['quantity']) {
                return response()->json([
                    'message' => 'Insufficient stock for product: ' . $product->name
                ], 400);
            }

            $subtotalAmount += $product->price * $item['quantity'];
        }

        if ($request->filled('coupon_code')) {
            $coupon = Coupon::where('code', $request->coupon_code)->first();

            if (!$coupon || !$coupon->isValid($subtotalAmount)) {
                return response()->json([
                    'message' => 'Coupon is not valid for this order'
                ], 400);
            }

            $discountAmount = $coupon->calculateDiscount($subtotalAmount);
        }

        $totalAmount = max(0, $subtotalAmount - $discountAmount);

        $order = DB::transaction(function () use ($user, $items, $subtotalAmount, $totalAmount, $discountAmount, $request, $coupon) {
            // Create order
            $orderData = [
                'user_id' => $user->id,
                'subtotal_amount' => $subtotalAmount,
                'discount_amount' => $discountAmount,
                'total_amount' => $totalAmount,
                'status' => 'pending',
                'shipping_address' => $request->shipping_address,
                'payment_method' => $request->payment_method,
            ];

            if ($coupon) {
                $orderData['coupon_id'] = $coupon->id;
            }

            $order = Order::create($orderData);

            // Create order items and update stock
            foreach ($items as $item) {
                $product = Product::find($item['product_id']);

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'quantity' => $item['quantity'],
                    'price' => $product->price,
                ]);

                // Reduce stock
                $product->decrement('stock', $item['quantity']);
            }

            if ($coupon) {
                $coupon->increment('used_count');
            }

            return $order;
        });

        return response()->json([
            'message' => 'Order created successfully',
            'order' => $order->load(['orderItems.product.vendor', 'coupon'])
        ], 201);
    }

    public function show(Order $order)
    {
        $user = request()->user();

        // Check permissions
        if ($user->role !== 'admin' &&
            $user->id !== $order->user_id &&
            ($user->role !== 'vendor' || !$order->orderItems()->whereHas('product', function ($query) use ($user) {
                $query->where('vendor_id', $user->vendor->id);
            })->exists())) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        return response()->json($order->load(['orderItems.product.vendor', 'user', 'coupon']));
    }

    public function update(Request $request, Order $order)
    {
        $user = $request->user();

        // Only vendors and admins can update orders
        if ($user->role === 'customer') {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        // Vendors can only update orders containing their products
        if ($user->role === 'vendor' &&
            !$order->orderItems()->whereHas('product', function ($query) use ($user) {
                $query->where('vendor_id', $user->vendor->id);
            })->exists()) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'sometimes|string|in:pending,processing,shipped,delivered,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $order->update($request->only(['status']));

        return response()->json([
            'message' => 'Order updated successfully',
            'order' => $order
        ]);
    }

    public function destroy(Order $order)
    {
        $user = request()->user();

        // Only admins can delete orders
        if ($user->role !== 'admin') {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        // Restore stock before deleting
        foreach ($order->orderItems as $item) {
            $item->product->increment('stock', $item->quantity);
        }

        $order->delete();

        return response()->json([
            'message' => 'Order deleted successfully'
        ]);
    }

    public function cancel(Order $order)
    {
        $user = request()->user();

        // Only order owner or admin can cancel
        if ($user->role !== 'admin' && $user->id !== $order->user_id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        if (!in_array($order->status, ['pending', 'processing'])) {
            return response()->json([
                'message' => 'Order cannot be cancelled at this stage'
            ], 400);
        }

        DB::transaction(function () use ($order) {
            // Restore stock
            foreach ($order->orderItems as $item) {
                $item->product->increment('stock', $item->quantity);
            }

            $order->update(['status' => 'cancelled']);
        });

        return response()->json([
            'message' => 'Order cancelled successfully'
        ]);
    }
}
