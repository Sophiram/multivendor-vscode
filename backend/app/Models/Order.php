<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Coupon;

class Order extends Model
{
    protected $fillable = ['user_id', 'coupon_id', 'subtotal_amount', 'discount_amount', 'total_amount', 'status', 'shipping_address', 'payment_method'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function coupon()
    {
        return $this->belongsTo(Coupon::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }
}
