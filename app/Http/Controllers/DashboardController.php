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

        // Calculate today's total expense
        $todaysExpense = DB::table('expenses')
                    ->whereDate('created_at', $today)
                    ->sum('amount');

        // Calculate today's stock value (as an expense)
        $todaysStockValue = DB::table('stocks')
                    ->whereDate('created_at', $today)
                    ->sum('price');
        
        // Calculate today's total item cost (cost price of sold items)
        $todaysSoldItemsCost = DB::table('items')
                    ->join('order_items', 'items.id', '=', 'order_items.item_id')
                    ->whereDate('order_items.created_at', $today)
                    ->selectRaw('SUM(items.cost_price) as cost')
                    ->value('cost');
        // dd($todaysSoldItemsCost);

        // Net profit after subtracting expenses
        $todaysNetProfit = $todaysSales - ($todaysExpense + $todaysStockValue + $todaysSoldItemsCost);
        // dd($todaysNetProfit);

        // Last 7 days sales data
        $sales = DB::table('orders')
            ->whereDate('created_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('
                DATE(created_at) as date,
                SUM(total) as sales')
            ->groupBy('date')
            ->orderBy('date', 'ASC')
            ->get();

        // Last 7 days item cost data
        $soldItemCosts = DB::table('items')
        ->join('order_items', 'items.id', '=', 'order_items.item_id')
        ->whereDate('order_items.created_at', '>=', $today->copy()->subDays(6))
        ->selectRaw('
            DATE(order_items.created_at) as date,
            SUM(items.cost_price) as cost')
        ->groupBy('date')
        ->orderBy('date', 'ASC')
        ->get();

        // Last 7 days expense data
        $expenses = DB::table('expenses')
            ->whereDate('created_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('
                DATE(date) as date,
                SUM(amount) as expense')
            ->groupBy('date')
            ->orderBy('date', 'ASC')
            ->get();

        // Last 7 days stock data
        $stock = DB::table('stocks')
            ->whereDate('created_at', '>=', $today->copy()->subDays(6))
            ->selectRaw('
                DATE(created_at) as date,
                SUM(price) as stock_value')
            ->groupBy('date')
            ->orderBy('date', 'ASC')
            ->get();

        $chartData = collect();

        for ($i = 6; $i >= 0; $i--) {
            $date = $today->copy()->subDays($i)->toDateString();

            $itemCostRecord = $soldItemCosts->firstWhere('date', $date);
            $expenseRecord = $expenses->firstWhere('date', $date);
            $stockRecord = $stock->firstWhere('date', $date);

            $saleRecord = $sales->firstWhere('date', $date);

            $totalCost = ($expenseRecord->expense ?? 0) + ($stockRecord->stock_value ?? 0) + ($itemCostRecord->cost ?? 0); // Expense + stock + cost

            $netProfit = ($saleRecord->sales ?? 0) - $totalCost;


            $chartData->push([
                'date'       => $date,
                'day'        => Carbon::parse($date)->format('D'),
                'sales'      => $saleRecord->sales ?? 0,
                'cost'       => $totalCost,
                'net profit' => $netProfit < 0 ? 0 : $netProfit, // Ensure net profit is not negative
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
