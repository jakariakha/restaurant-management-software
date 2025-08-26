<?php

namespace App\Models;

use App\Models\Item;
use App\Models\Order;
use App\Traits\LogsHistory;    // To log Histories
use Illuminate\Database\Eloquent\Model;


class OrderItem extends Model
{
    // Use the LogsHistory trait to log order item Histories
    use LogsHistory;
    
    //
    protected $fillable = [
        'order_id',
        'item_id',
        'quantity',
        'selling_price',
        'total',
        'profit',
    ];

    // Define relationships
    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function item()
    {
        return $this->belongsTo(Item::class);
    }
}
