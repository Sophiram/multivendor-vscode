<?php

namespace App\Http\Controllers;

use App\Models\Coupon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CouponController extends Controller
{
    public function index(Request $request)
    {
        $query = Coupon::where('is_active', true);

        if ($request->has('vendor_id')) {
            $query->where('vendor_id', $request->vendor_id);
        }

        $coupons = $query->paginate(10);

        return response()->json($coupons);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->role !== 'vendor') {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'code' => 'required|string|max:50|unique:coupons',
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'type' => 'required|in:percentage,fixed',
            'value' => 'required|numeric|min:0',
            'min_order_amount' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:0',
            'expires_at' => 'nullable|date',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only([
            'code',
            'name',
            'description',
            'type',
            'value',
            'min_order_amount',
            'max_discount',
            'usage_limit',
            'expires_at',
            'is_active',
        ]);

        if ($user->role === 'vendor') {
            if (!$user->vendor) {
                return response()->json([
                    'message' => 'Vendor profile required'
                ], 400);
            }
            $data['vendor_id'] = $user->vendor->id;
        }

        $coupon = Coupon::create($data);

        return response()->json([
            'message' => 'Coupon created successfully',
            'coupon' => $coupon
        ], 201);
    }

    public function show(Coupon $coupon)
    {
        return response()->json($coupon);
    }

    public function update(Request $request, Coupon $coupon)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $coupon->vendor_id !== $user->vendor?->id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'type' => 'sometimes|in:percentage,fixed',
            'value' => 'sometimes|numeric|min:0',
            'min_order_amount' => 'nullable|numeric|min:0',
            'max_discount' => 'nullable|numeric|min:0',
            'usage_limit' => 'nullable|integer|min:0',
            'expires_at' => 'nullable|date',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $coupon->update($request->only([
            'name',
            'description',
            'type',
            'value',
            'min_order_amount',
            'max_discount',
            'usage_limit',
            'expires_at',
            'is_active',
        ]));

        return response()->json([
            'message' => 'Coupon updated successfully',
            'coupon' => $coupon
        ]);
    }

    public function destroy(Coupon $coupon)
    {
        $user = request()->user();

        if ($user->role !== 'admin' && $coupon->vendor_id !== $user->vendor?->id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $coupon->delete();

        return response()->json([
            'message' => 'Coupon deleted successfully'
        ]);
    }

    public function validateCoupon(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'code' => 'required|string',
            'order_amount' => 'required|numeric|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $coupon = Coupon::where('code', $request->code)->first();

        if (!$coupon || !$coupon->isValid($request->order_amount)) {
            return response()->json([
                'message' => 'Coupon is not valid'
            ], 400);
        }

        return response()->json([
            'message' => 'Coupon is valid',
            'discount' => $coupon->calculateDiscount($request->order_amount),
            'coupon' => $coupon
        ]);
    }
}
