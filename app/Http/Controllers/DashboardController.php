<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use App\Models\Item;
use App\Models\Order;
use App\Models\OrderItem;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    // Show the dashboard page
    public function index()
    {
        $today = Carbon::today();
        
        $totalItems = Item::all()->count();
        $inStockItems = Item::where('quantity', '>', 0)->count();
        $lowStockItems = Item::where('quantity', '<=', 5)->count();

        // Fetch today's orders count
        $todaysOrders = DB::table('orders')
                    ->whereDate('created_at', $today)
                    ->count();

        // Calculate today's total sales and profit
        $todaysSales = DB::table('orders')
                    ->whereDate('created_at', $today)
                    ->sum('total');

        // Calculate today's total profit
        $todaysProfit = DB::table('order_items')
                    ->join('items', 'order_items.item_id', '=', 'items.id')
                    ->whereDate('order_items.created_at', $today)
                    ->selectRaw('SUM((order_items.selling_price - items.cost_price) * order_items.quantity) as profit')
                    ->value('profit');
                    
        return inertia('Dashboard', [ 
            'items' => [
                'total' => $totalItems,
                'inStock' => $inStockItems,
                'lowStock' => $lowStockItems,
                'todaysOrders' => $todaysOrders,
                'todaysSales' => $todaysSales,
                'todaysProfit' => $todaysProfit,
            ],
        ]);
    }
}
