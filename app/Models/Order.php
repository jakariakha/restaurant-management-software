<?php

namespace App\Models;

use App\Models\User;
use App\Models\Member;
use App\Models\OrderItem;
use Illuminate\Database\Eloquent\Model;
use App\Traits\LogsHistory;    // To log Histories

class Order extends Model
{
    // Use the LogsHistory trait to log order Histories
    use LogsHistory;
    
    //
    protected $fillable = [
        'id',
        'customer_mobile',
        'member_id',
        'created_by',
        'staff_id',
        'total',
        'payment_method',
    ];

    // Define relationships
    public function member()
    {
        return $this->belongsTo(Member::class);
    }
    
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
