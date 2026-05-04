<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Sample products data for testing
        $products = [
            [
                'id' => 1,
                'name' => 'Sample Product 1',
                'description' => 'This is a sample product description',
                'price' => 29.99,
                'images' => ['https://via.placeholder.com/300x200?text=Product+1'],
                'vendor_id' => 1,
                'category_id' => 1,
            ],
            [
                'id' => 2,
                'name' => 'Sample Product 2',
                'description' => 'Another sample product description',
                'price' => 49.99,
                'images' => ['https://via.placeholder.com/300x200?text=Product+2'],
                'vendor_id' => 1,
                'category_id' => 2,
            ],
        ];

        return response()->json($products);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
