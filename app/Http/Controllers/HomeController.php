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
        $filterQuery = str_replace('_', ' ', $request->query('filter'));

        $searchQuery = str_replace('_', ' ', $request->query('search'));

        // Fetch menus for the home page
        $menus = Menu::all();

        // Fetch the latest 5 items based on the query
        $newItems = Item::baseQuery($filterQuery, $searchQuery)
            ->where('quantity', '>', 0)
            ->latest()
            ->take(4)
            ->get();
        
        // Fetch all items
        $items = Item::baseQuery($filterQuery, $searchQuery)
            ->where('quantity', '>', 0)
            ->paginate(10);

        // Fetch all staff
        $staffs = User::role('staff')->get(['id', 'name']);

        return inertia('Home', [
            'menus' => $menus,
            'newItems' => ItemResource::collection($newItems),
            'items'    => ItemResource::collection($items),
            'meta' => [
                'from' => $items->firstItem(),
                'to' => $items->lastItem(),
                'prev_page_url' => $items->previousPageUrl(),
                'next_page_url' => $items->nextPageUrl(),
                'current_page' => $items->currentPage(),
                'last_page' => $items->lastPage(),
            ],
            'staffs' => $staffs
        ]);
    }


}
