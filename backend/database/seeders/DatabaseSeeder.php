<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Vendor;
use App\Models\Category;
use App\Models\Product;
use App\Models\Coupon;
use App\Models\CommissionRule;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin User
        $admin = User::create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => Hash::make('Admin@123456'),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        // Create Vendors
        $vendorUsers = [];
        for ($i = 1; $i <= 3; $i++) {
            $user = User::create([
                'name' => "Vendor $i",
                'email' => "vendor$i@example.com",
                'password' => Hash::make('Vendor@123456'),
                'role' => 'vendor',
                'email_verified_at' => now(),
            ]);
            $vendorUsers[] = $user;

            Vendor::create([
                'user_id' => $user->id,
                'store_name' => "Premium Store $i",
                'description' => "High-quality products from our store. We specialize in premium items.",
                'is_active' => true,
            ]);
        }

        // Create Categories
        $categories = [];
        $categoryNames = ['Electronics', 'Fashion', 'Home & Kitchen', 'Sports', 'Books', 'Beauty'];
        foreach ($categoryNames as $name) {
            $categories[] = Category::create([
                'name' => $name,
                'description' => "$name products of excellent quality",
            ]);
        }

        // Create Products
        $productNames = [
            'Wireless Headphones',
            'Smart Watch',
            'USB-C Cable',
            'Phone Case',
            'Screen Protector',
            'Power Bank',
            'Laptop Stand',
            'Desk Lamp',
            'Keyboard',
            'Mouse',
            'Monitor',
            'Webcam',
            'Microphone',
            'Speaker',
            'Phone Mount',
        ];

        $descriptions = [
            'High-quality product with excellent sound and comfort',
            'Feature-rich device with long battery life',
            'Durable and fast charging cable',
            'Protective case with premium materials',
            'Premium glass screen protector',
            'High-capacity power bank with fast charging',
            'Adjustable aluminum laptop stand',
            'LED desk lamp with USB charging',
            'Mechanical keyboard with RGB lighting',
            'Ergonomic wireless mouse',
            '4K display monitor',
            'Full HD webcam with auto-focus',
            'Professional studio microphone',
            'Wireless Bluetooth speaker',
            'Universal phone mount holder',
        ];

        foreach ($productNames as $index => $name) {
            $vendor = $vendorUsers[$index % count($vendorUsers)];
            $category = $categories[$index % count($categories)];

            Product::create([
                'vendor_id' => $vendor->vendor->id,
                'category_id' => $category->id,
                'name' => $name,
                'description' => $descriptions[$index],
                'price' => rand(1000, 50000) / 10,
                'stock' => rand(10, 100),
                'images' => json_encode([]),
                'is_active' => true,
            ]);
        }

        // Create Customers
        for ($i = 1; $i <= 5; $i++) {
            User::create([
                'name' => "Customer $i",
                'email' => "customer$i@example.com",
                'password' => Hash::make('Customer@123456'),
                'role' => 'customer',
                'email_verified_at' => now(),
            ]);
        }

        // Create Coupons
        Coupon::create([
            'code' => 'WELCOME10',
            'name' => 'Welcome 10% Off',
            'description' => 'Get 10% off on your first purchase',
            'type' => 'percentage',
            'value' => 10,
            'usage_limit' => 100,
            'used_count' => 0,
            'expires_at' => now()->addMonths(3),
            'min_order_amount' => 50,
            'is_active' => true,
        ]);

        Coupon::create([
            'code' => 'SAVE20',
            'name' => 'Save 20%',
            'description' => 'Get 20% off on orders over $200',
            'type' => 'percentage',
            'value' => 20,
            'usage_limit' => 50,
            'used_count' => 0,
            'expires_at' => now()->addMonths(1),
            'min_order_amount' => 200,
            'is_active' => true,
        ]);

        Coupon::create([
            'code' => 'FIXED50',
            'name' => 'Flat $50 Off',
            'description' => 'Get $50 off on orders over $300',
            'type' => 'fixed',
            'value' => 50,
            'usage_limit' => 25,
            'used_count' => 0,
            'expires_at' => now()->addMonths(2),
            'min_order_amount' => 300,
            'is_active' => true,
        ]);

        // Create Commission Rules
        CommissionRule::create([
            'commission_percentage' => 10,
            'fixed_amount' => 0,
            'min_order_value' => 0,
            'description' => 'Default commission rate for all products',
            'is_active' => true,
        ]);

        // Category-specific commission rates
        foreach ($categories as $category) {
            CommissionRule::create([
                'category_id' => $category->id,
                'commission_percentage' => rand(5, 15),
                'fixed_amount' => 0,
                'min_order_value' => 0,
                'description' => "Commission rate for {$category->name}",
                'is_active' => true,
            ]);
        }

        $this->command->info('✅ Database seeded successfully!');
        $this->command->info('');
        $this->command->info('📝 Test Accounts:');
        $this->command->info('  Admin:    admin@example.com / Admin@123456');
        $this->command->info('  Vendor:   vendor1@example.com / Vendor@123456');
        $this->command->info('  Customer: customer1@example.com / Customer@123456');
    }
}
