<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Product::with(['vendor.user', 'category'])
            ->published();

        // Search functionality
        if ($request->filled('search')) {
            $query->where(function ($subQuery) use ($request) {
                $subQuery->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        // Category filter
        if ($request->filled('category_id') || $request->filled('category')) {
            $categoryId = $request->get('category_id', $request->category);
            $query->where('category_id', $categoryId);
        }

        // Vendor filter
        if ($request->filled('vendor_id') || $request->filled('vendor')) {
            $vendorId = $request->get('vendor_id', $request->vendor);
            $query->where('vendor_id', $vendorId);
        }

        // Price range filter
        if ($request->has('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->has('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        // Sorting
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $products = $query->paginate(12);

        return response()->json($products);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        // Check if user is vendor or admin
        if ($user->role !== 'vendor' && $user->role !== 'admin') {
            return response()->json([
                'message' => 'Only vendors can create products'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'description' => 'required|string',
            'price' => 'required|numeric|min:0',
            'stock' => 'required|integer|min:0',
            'category_id' => 'required|exists:categories,id',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            'attributes' => 'nullable|json',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['name', 'description', 'price', 'stock', 'category_id', 'attributes']);

        // Set vendor_id based on user role
        if ($user->role === 'vendor') {
            if (!$user->vendor) {
                return response()->json([
                    'message' => 'Vendor profile required'
                ], 400);
            }
            $data['vendor_id'] = $user->vendor->id;
        } elseif ($user->role === 'admin') {
            $data['vendor_id'] = $request->vendor_id ?? $user->vendor?->id;
        }

        // Handle image uploads
        if ($request->hasFile('images')) {
            $imagePaths = [];
            foreach ($request->file('images') as $image) {
                $path = $image->store('products', 'public');
                $imagePaths[] = $path;
            }
            $data['images'] = json_encode($imagePaths);
        }

        $product = Product::create($data);

        return response()->json([
            'message' => 'Product created successfully',
            'product' => $product->load(['vendor.user', 'category'])
        ], 201);
    }

    public function show(Product $product)
    {
        return response()->json($product->load(['vendor.user', 'category', 'orderItems']));
    }

    public function update(Request $request, Product $product)
    {
        $user = $request->user();

        // Check permissions
        if ($user->role !== 'admin' && $product->vendor_id !== $user->vendor?->id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'sometimes|string|max:255',
            'description' => 'sometimes|string',
            'price' => 'sometimes|numeric|min:0',
            'stock' => 'sometimes|integer|min:0',
            'category_id' => 'sometimes|exists:categories,id',
            'images' => 'nullable|array',
            'images.*' => 'image|mimes:jpeg,png,jpg,gif|max:2048',
            'attributes' => 'nullable|json',
            'is_active' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors()
            ], 422);
        }

        $data = $request->only(['name', 'description', 'price', 'stock', 'category_id', 'attributes', 'is_active']);

        // Handle image uploads
        if ($request->hasFile('images')) {
            $imagePaths = [];
            foreach ($request->file('images') as $image) {
                $path = $image->store('products', 'public');
                $imagePaths[] = $path;
            }
            $data['images'] = json_encode($imagePaths);
        }

        $product->update($data);

        return response()->json([
            'message' => 'Product updated successfully',
            'product' => $product->load(['vendor.user', 'category'])
        ]);
    }

    public function destroy(Product $product)
    {
        $user = request()->user();

        // Check permissions
        if ($user->role !== 'admin' && $product->vendor_id !== $user->vendor?->id) {
            return response()->json([
                'message' => 'Unauthorized'
            ], 403);
        }

        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully'
        ]);
    }
}
