<?php

namespace App\Models;

use App\Models\User;
use App\Models\OrderItem;
use App\Traits\LogsHistory;    // To log Histories
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    // Use the LogsHistory trait to log order Histories
    use LogsHistory;
    
    //
    protected $fillable = [
        'id',
        'created_by',
        'staff_id',
        'customer_mobile_number',
        'total',
        'payment_method',
    ];

    // Define relationships
    public function createdBy()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function staff()
    {
        return $this->belongsTo(User::class, 'staff_id');
    }

    public function orderItems()
    {
        return $this->hasMany(OrderItem::class);
    }

}
