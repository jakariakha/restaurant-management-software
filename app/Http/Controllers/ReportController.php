<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    // Display sales report
    public function sales(Request $request)
    {   
        [$startDate, $endDate] = getDateRange(
            $request->input('start_date'),
            $request->input('end_date')
        );

        // Total orders count in date range
        $totalOrders = DB::table('orders')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->count();

        // Total sales in date range
        $totalSales = DB::table('orders')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->sum('total');

        // Total profit in date range
        $totalProfit = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id') // join with orders to filter by order date
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->selectRaw('SUM(order_items.profit) as profit')
            ->value('profit');
        
        // Total expenses in date range
        $totalExpenses = DB::table('expenses')
            ->whereBetween('date', [$startDate, $endDate])
            ->sum('amount');
        
        // Total stock cost in date range
        $totalStockCost = DB::table('stocks')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->sum('price');
        
        // Net profit
        $totalNetProfit = $totalProfit - ($totalExpenses + $totalStockCost);

        // Total items sold in date range
        $totalItemsSold = DB::table('order_items')
            ->join('orders', 'order_items.order_id', '=', 'orders.id') // join with orders to filter by order date
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->sum('order_items.quantity');
        
        // Fetch items sold in date range
       $itemsSold = DB::table('order_items')
            ->join('items', 'order_items.item_id', '=', 'items.id')
            ->join('orders', 'order_items.order_id', '=', 'orders.id')
            ->whereBetween('orders.created_at', [$startDate, $endDate])
            ->select(
                'items.id',
                'items.name',
                DB::raw('SUM(order_items.quantity) as total_quantity_per_item'),
                DB::raw('SUM(order_items.total) as total_per_item'),
                DB::raw('SUM((order_items.selling_price - items.cost_price) * order_items.quantity) as profit_per_item'),
            )
            ->groupBy('items.id', 'items.name')
            ->orderByDesc('total_per_item')
            ->paginate(26);


        // Total cash payments
        $totalCashPayments = DB::table('orders')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->where('payment_method', 'cash')
            ->sum('total');

        // Total mobile banking payments
        $totalMobileBankingPayments = DB::table('orders')
            ->whereBetween('created_at', [$startDate, $endDate])
            ->whereIn('payment_method', ['bkash', 'nagad', 'rocket'])
            ->sum('total');
            
        $salesData = [
            'totalSales' => $totalSales,
            'totalProfit' => $totalProfit,
            'totalNetProfit' => $totalNetProfit,
            'totalOrders' => $totalOrders,
            'totalItemsSold' => $totalItemsSold,
            'totalCashPayments' => $totalCashPayments,
            'totalMobileBankingPayments' => $totalMobileBankingPayments,
            'itemsSold' => $itemsSold,
        ];

        return inertia('Reports/SalesReport', [
            'salesData' => $salesData,
        ]);
    }

    // Display expenses report
    public function expenses(Request $request)
    {
        // Total expenses in date range
        [$startDate, $endDate] = getDateRange(
            $request->input('start_date'),
            $request->input('end_date')
        );

        // Total expenses in date range
        $totalExpenses = DB::table('expenses')
            ->whereBetween('date', [$startDate, $endDate])
            ->sum('amount');
        
        // Fetch expenses in date range
        $expenses = DB::table('expenses')
            ->whereBetween('date', [$startDate, $endDate])
            ->latest()
            ->paginate(26);

        $expenseData = [
            'totalExpenses' => $totalExpenses,
            'expenses' => $expenses
        ];

        return inertia('Reports/ExpensesReport', [
            'expensesData' => $expenseData,
        ]);
    }
}
