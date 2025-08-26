<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Menu;
use App\Models\User;
use App\Models\Order;
use Illuminate\Http\Request;

use App\Http\Resources\ItemResource;
use LogsActivity; // To log activities

class HomeController extends Controller
{
    //
    public function index(Request $request)
    {
        $filterQuery = $request->query('menu');

        $searchQuery = $request->query('search');

        $orderId = $request->query('order_id');

        // Render the home page with menus, new items, and all items

        // Fetch menus for the home page
        $menus = Menu::all();

        // Fetch the latest 5 items based on the query
        $newItems = Item::baseQuery($filterQuery, $searchQuery)
            ->latest()
            ->take(5)
            ->get();
        
        // Fetch all items
        $items = Item::baseQuery($filterQuery, $searchQuery)
            ->paginate(10);

        // Fetch all staff
        $staffs = User::role('staff')->get(['id', 'name']);

        // Fetch order
        $order = Order::select('id', 'staff_id', 'customer_mobile_number', 'payment_method', 'total', 'date')
                ->with([
                    'staff:id,name',
                    'orderItems:id,order_id,item_id,quantity,price,total',
                    'orderItems.item:id,name,selling_price'
                ]);

        return inertia('Home', [
            'menus' => $menus,
            'newItems' => ItemResource::collection($newItems),
            'items' => ItemResource::collection($items),
            'staffs' => $staffs,
            'order' => $order,
        ]);
    }


}
