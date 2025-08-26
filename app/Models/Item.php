<?php

namespace App\Models;

use App\Models\OrderItem;
use Illuminate\Database\Eloquent\Model;
use App\Traits\LogsHistory;    // To log Histories

class Item extends Model
{
    // Use the LogsHistory trait to log item Histories
    use LogsHistory;
    
    // Fillable attributes
    protected $fillable = [
        'name',
        'image',
        'menu_id',
        'category_id',
        'cost_price',
        'selling_price',
        'quantity',
        'description',
    ];

    // Define relationships
    public function menu()
    {
        return $this->belongsTo(Menu::class);
    }
    public function category()
    {
        return $this->belongsTo(Category::class);
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

    public static function baseQuery($filterQuery = null, $searchQuery = null) {
        return self::with(['menu', 'category'])
            ->when($filterQuery, fn($q) =>
                $q->whereHas('menu', fn($q2) => $q2->where('name', $filterQuery))
            )
            ->when($searchQuery, fn($q) =>
                $q->where('name', 'like', "%{$searchQuery}%")
            );
    }
}
