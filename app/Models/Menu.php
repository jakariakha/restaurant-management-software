<?php

namespace App\Models;

use App\Models\Item;
use App\Models\Category;
use App\Traits\LogsHistory;    // To log Histories
use Illuminate\Database\Eloquent\Model;

class Menu extends Model
{
    // Use the LogsHistory trait to log menu Histories
    use LogsHistory;
    
    // Fillable attributes
    protected $fillable = ['name'];

    // Define relationships
    public function items()
    {
        return $this->hasMany(Item::class);
    }
    public function categories()
    {
        return $this->hasMany(Category::class);
    }

}
