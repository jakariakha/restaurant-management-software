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
                    ->selectRaw('SUM((order_items.profit)) as profit')
                    ->value('profit');

        // Calculate today's total expense
        $todaysExpense = DB::table('expenses')
                    ->whereDate('created_at', $today)
                    ->sum('amount');

        // Calculate today's stock value (as an expense)
        $todaysStockValue = DB::table('stocks')
                    ->whereDate('created_at', $today)
                    ->sum('price');

        // Net profit after subtracting expenses
        $todaysNetProfit = $todaysProfit - ($todaysExpense + $todaysStockValue);

        // Last 7 days sales data
        $sales = DB::table('orders')
        ->join('order_items', 'orders.id', '=', 'order_items.order_id')
        ->whereDate('orders.created_at', '>=', $today->copy()->subDays(6))
        ->selectRaw('
            DATE(orders.created_at) as date,
            SUM(orders.total) as sales')
        ->groupBy('date')
        ->orderBy('date', 'ASC')
        ->get();

        // dd($sales);

        // Last 7 days expense data
        $expenses = DB::table('expenses')
            ->whereDate('created_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('
                DATE(date) as date,
                SUM(amount) as expense')
            ->groupBy('date')
            ->orderBy('date', 'ASC')
            ->get();

        // dd($expenses);
        
        // Last 7 days stock data
        $stock = DB::table('stocks')
            ->whereDate('created_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('
                DATE(created_at) as date,
                SUM(price) as stock_value')
            ->groupBy('date')
            ->orderBy('date', 'ASC')
            ->get();
        // dd($stock);
        // Last 7 days profit
        $profit = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereDate('order_items.created_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('
                DATE(order_items.created_at) as date,
                SUM(order_items.profit) as profit')
            ->groupBy('date')
            ->orderBy('date', 'ASC')
            ->get();
        // dd($profit);
        // Last 7 days net profit after cost (profit-expense+stock)`
        

        // Prepare chart data
     // Prepare chart data with net profit
$chartData = collect();

for ($i = 6; $i >= 0; $i--) {
    $date = $today->copy()->subDays($i)->toDateString();

    $saleRecord = $sales->firstWhere('date', $date);
    $expenseRecord = $expenses->firstWhere('date', $date);
    $stockRecord = $stock->firstWhere('date', $date);
    $profitRecord = $profit->firstWhere('date', $date);

    $salesProfit = $profitRecord->profit ?? 0; // Profit from sales
    $totalExpense = ($expenseRecord->expense ?? 0) + ($stockRecord->stock_value ?? 0); // Expense + stock

    $netProfit = $salesProfit - $totalExpense;

    $chartData->push([
        'date'       => $date,
        'day'        => \Carbon\Carbon::parse($date)->format('D'),
        'sales'      => $saleRecord->sales ?? 0,
        'cost'      => $totalExpense,
        'stock'      => $stockRecord->stock_value ?? 0,
        'profit'     => $salesProfit,
        'net_profit' => $netProfit,
    ]);
}


        return inertia('Dashboard', [
            'items' => [
                'total' => $totalItems,
                'inStock' => $inStockItems,
                'lowStock' => $lowStockItems,
                'todaysOrders' => $todaysOrders,
                'todaysSales' => $todaysSales,
                'todaysNetProfit' => $todaysNetProfit,
                'chartData' => $chartData,
            ],
        ]);
    }
}
