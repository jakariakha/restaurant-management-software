<?php

namespace App\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class History extends Model
{
    //
     protected $fillable = [
        'action',
        'model_type',
        'model_id',
        'user_id',
    ];

    // Define relationships
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function model()
    {
        
    }
}
