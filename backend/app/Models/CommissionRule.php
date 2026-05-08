<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CommissionRule extends Model
{
    protected $fillable = [
        'vendor_id',
        'category_id',
        'commission_percentage',
        'fixed_amount',
        'min_order_value',
        'description',
        'is_active'
    ];

    protected $casts = [
        'commission_percentage' => 'float',
        'fixed_amount' => 'float',
        'min_order_value' => 'float',
        'is_active' => 'boolean'
    ];

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }

    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    // Calculate commission for an order
    public static function calculateCommission($amount, $vendorId = null, $categoryId = null)
    {
        $query = self::where('is_active', true);

        if ($vendorId) {
            $query->where('vendor_id', $vendorId);
        }

        if ($categoryId) {
            $query->where('category_id', $categoryId);
        }

        $rule = $query->first();

        if (!$rule) {
            return 0; // Default commission if no rule found
        }

        $commission = 0;
        if ($rule->commission_percentage) {
            $commission += ($amount * $rule->commission_percentage) / 100;
        }

        if ($rule->fixed_amount && $amount >= $rule->min_order_value) {
            $commission += $rule->fixed_amount;
        }

        return $commission;
    }
}
