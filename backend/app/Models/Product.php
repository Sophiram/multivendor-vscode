<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = ['vendor_id', 'category_id', 'name', 'description', 'price', 'stock', 'images', 'is_active'];

    protected $casts = [
        'images' => 'array',
    ];

    protected $appends = [
        'average_rating',
        'review_count',
        'discount_price',
    ];

    public function scopePublished($query)
    {
        return $query->where('is_active', true);
    }

    public function getAverageRatingAttribute(): float
    {
        return round($this->reviews()->avg('rating') ?: 0, 1);
    }

    public function getReviewCountAttribute(): int
    {
        return $this->reviews()->count();
    }

    public function getDiscountPriceAttribute(): float
    {
        return $this->attributes['price'] ?? 0.0;
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function averageRating()
    {
        return $this->reviews()->avg('rating') ?? 0;
    }

    public function wishlists()
    {
        return $this->hasMany(Wishlist::class);
    }
}
