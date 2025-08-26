<?php

namespace App\Models;

use App\Models\Menu;
use App\Traits\LogsHistory;   // To log Histories
use Illuminate\Database\Eloquent\Model;

class Category extends Model
{
    // Use the LogsHistory trait to log category Histories
    use LogsHistory;
    
    // Fillable attributes
    protected $fillable = ['name'];

    // Define relationships
    public function items()
    {
        return $this->hasMany(Item::class);
    }
    public function menus()
    {
        return $this->belongsToMany(Menu::class);
    }
}
