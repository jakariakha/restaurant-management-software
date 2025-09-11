<?php

namespace App\Models;

use App\Models\Order;
use Illuminate\Database\Eloquent\Model;

class Member extends Model
{
    //
    protected $fillable = [
        'id',
        'member_id',
        'name',
        'email',
        'mobile_number',
        'address',
    ];

    // Define relationships
    public function orders()
    {
        return $this->hasMany(Order::class);
    }
}
